const express = require('express');
const { v4: uuid } = require('uuid');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, requireRole('customer'), (req, res) => {
  const { farmer_id, rating, comment } = req.body;
  if (!farmer_id || !rating) return res.status(400).json({ error: 'farmer_id and rating are required' });
  const id = uuid();
  db.prepare('INSERT INTO reviews (id, farmer_id, customer_id, rating, comment) VALUES (?,?,?,?,?)')
    .run(id, farmer_id, req.user.id, rating, comment || '');
  res.status(201).json({ id });
});

module.exports = router;
