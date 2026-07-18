const express = require('express');
const { v4: uuid } = require('uuid');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, requireRole('customer'), (req, res) => {
  const { product_id, quantity } = req.body;
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(product_id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  if (quantity <= 0 || quantity > product.stock) {
    return res.status(400).json({ error: 'Requested quantity is not available in stock' });
  }

  const id = uuid();
  const total_price = +(product.price * quantity).toFixed(2);
  db.prepare(`INSERT INTO orders (id, product_id, customer_id, farmer_id, quantity, total_price)
              VALUES (?,?,?,?,?,?)`)
    .run(id, product_id, req.user.id, product.farmer_id, quantity, total_price);
  db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(quantity, product_id);

  res.status(201).json({ id, total_price, status: 'placed' });
});

router.get('/mine', requireAuth, (req, res) => {
  if (req.user.role === 'customer') {
    const rows = db.prepare(`
      SELECT o.*, p.name as product_name, u.name as farmer_name
      FROM orders o JOIN products p ON p.id = o.product_id JOIN users u ON u.id = o.farmer_id
      WHERE o.customer_id = ? ORDER BY o.created_at DESC
    `).all(req.user.id);
    return res.json(rows);
  }
  if (req.user.role === 'farmer') {
    const rows = db.prepare(`
      SELECT o.*, p.name as product_name, u.name as customer_name
      FROM orders o JOIN products p ON p.id = o.product_id JOIN users u ON u.id = o.customer_id
      WHERE o.farmer_id = ? ORDER BY o.created_at DESC
    `).all(req.user.id);
    return res.json(rows);
  }
  res.json([]);
});

router.put('/:id/status', requireAuth, requireRole('farmer'), (req, res) => {
  const { status } = req.body;
  if (!['confirmed', 'delivered', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order || order.farmer_id !== req.user.id) return res.status(404).json({ error: 'Order not found' });
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ ok: true });
});

module.exports = router;
