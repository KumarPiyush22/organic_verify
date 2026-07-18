const express = require('express');
const { v4: uuid } = require('uuid');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Public marketplace listing, with optional search/location filters
router.get('/', (req, res) => {
  const { q, district } = req.query;
  let sql = `
    SELECT p.*, u.name as farmer_name, fp.village, fp.district, fp.verification_score, fp.status
    FROM products p
    JOIN users u ON u.id = p.farmer_id
    JOIN farmer_profiles fp ON fp.user_id = p.farmer_id
    WHERE p.stock > 0
  `;
  const params = [];
  if (q) { sql += ' AND p.name LIKE ?'; params.push(`%${q}%`); }
  if (district) { sql += ' AND fp.district = ?'; params.push(district); }
  sql += ' ORDER BY fp.verification_score DESC, p.created_at DESC';
  res.json(db.prepare(sql).all(...params));
});

router.get('/mine', requireAuth, requireRole('farmer'), (req, res) => {
  res.json(db.prepare('SELECT * FROM products WHERE farmer_id = ? ORDER BY created_at DESC').all(req.user.id));
});

router.post('/', requireAuth, requireRole('farmer'), (req, res) => {
  const { name, description, price, unit, stock, image_emoji } = req.body;
  if (!name || price == null || stock == null) {
    return res.status(400).json({ error: 'name, price and stock are required' });
  }
  const id = uuid();
  db.prepare(`INSERT INTO products (id, farmer_id, name, description, price, unit, stock, image_emoji)
              VALUES (?,?,?,?,?,?,?,?)`)
    .run(id, req.user.id, name, description || '', price, unit || 'kg', stock, image_emoji || '🌾');
  res.status(201).json({ id });
});

router.delete('/:id', requireAuth, requireRole('farmer'), (req, res) => {
  const p = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!p || p.farmer_id !== req.user.id) return res.status(404).json({ error: 'Product not found' });
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
