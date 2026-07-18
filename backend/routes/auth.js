const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuid } = require('uuid');
const db = require('../db');
const { SECRET } = require('../middleware/auth');

const router = express.Router();

router.post('/register', (req, res) => {
  const { role, name, email, password, phone, village, district, state, farm_size_acres, crops } = req.body;

  if (!role || !name || !email || !password) {
    return res.status(400).json({ error: 'role, name, email and password are required' });
  }
  if (!['farmer', 'customer'].includes(role)) {
    return res.status(400).json({ error: 'role must be farmer or customer' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(409).json({ error: 'An account with this email already exists' });

  const id = uuid();
  const password_hash = bcrypt.hashSync(password, 10);

  db.prepare(`INSERT INTO users (id, role, name, email, password_hash, phone) VALUES (?,?,?,?,?,?)`)
    .run(id, role, name, email, password_hash, phone || null);

  if (role === 'farmer') {
    db.prepare(`INSERT INTO farmer_profiles (user_id, village, district, state, farm_size_acres, crops)
                VALUES (?,?,?,?,?,?)`)
      .run(id, village || null, district || 'Anekal', state || 'Karnataka', farm_size_acres || null, crops || null);
  }

  const token = jwt.sign({ id, role, name }, SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: { id, role, name, email } });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password are required' });

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, role: user.role, name: user.name, email: user.email } });
});

module.exports = router;
