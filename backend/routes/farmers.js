const express = require('express');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Public: list verified farmers (for marketplace / trust display)
router.get('/', (req, res) => {
  const rows = db.prepare(`
    SELECT u.id, u.name, fp.village, fp.district, fp.state, fp.crops, fp.certification,
           fp.verification_score, fp.status
    FROM users u JOIN farmer_profiles fp ON fp.user_id = u.id
    ORDER BY fp.verification_score DESC
  `).all();
  res.json(rows);
});

router.get('/me', requireAuth, requireRole('farmer'), (req, res) => {
  const profile = db.prepare(`
    SELECT u.name, u.email, u.phone, fp.* FROM users u
    JOIN farmer_profiles fp ON fp.user_id = u.id WHERE u.id = ?
  `).get(req.user.id);
  res.json(profile);
});

router.put('/me', requireAuth, requireRole('farmer'), (req, res) => {
  const { village, district, state, farm_size_acres, crops, certification } = req.body;
  db.prepare(`
    UPDATE farmer_profiles SET village=?, district=?, state=?, farm_size_acres=?, crops=?, certification=?
    WHERE user_id=?
  `).run(village, district, state, farm_size_acres, crops, certification, req.user.id);
  res.json({ ok: true });
});

router.get('/:id', (req, res) => {
  const profile = db.prepare(`
    SELECT u.id, u.name, fp.village, fp.district, fp.state, fp.crops, fp.certification,
           fp.verification_score, fp.status
    FROM users u JOIN farmer_profiles fp ON fp.user_id = u.id WHERE u.id = ?
  `).get(req.params.id);
  if (!profile) return res.status(404).json({ error: 'Farmer not found' });

  const reviews = db.prepare(`
    SELECT r.rating, r.comment, r.created_at, u.name as customer_name
    FROM reviews r JOIN users u ON u.id = r.customer_id
    WHERE r.farmer_id = ? ORDER BY r.created_at DESC
  `).all(req.params.id);

  res.json({ ...profile, reviews });
});

module.exports = router;
