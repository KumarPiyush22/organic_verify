const express = require('express');
const { v4: uuid } = require('uuid');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');
const { verifyLog } = require('../ai-engine');

const router = express.Router();

router.get('/', requireAuth, requireRole('farmer'), (req, res) => {
  const rows = db.prepare('SELECT * FROM logs WHERE farmer_id = ? ORDER BY log_date DESC').all(req.user.id);
  res.json(rows.map(r => ({ ...r, ai_flags: JSON.parse(r.ai_flags || '[]') })));
});

router.post('/', requireAuth, requireRole('farmer'), (req, res) => {
  const { log_date, seed_used, fertilizer, pesticide, irrigation, weather_notes, has_photo, has_bill } = req.body;
  if (!log_date) return res.status(400).json({ error: 'log_date is required' });

  const entry = { seed_used, fertilizer, pesticide, irrigation, has_photo: !!has_photo, has_bill: !!has_bill };
  const { score, verdict, flags } = verifyLog(entry);

  const id = uuid();
  db.prepare(`
    INSERT INTO logs (id, farmer_id, log_date, seed_used, fertilizer, pesticide, irrigation,
      weather_notes, has_photo, has_bill, ai_flags, ai_score, ai_verdict)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(id, req.user.id, log_date, seed_used, fertilizer, pesticide, irrigation,
    weather_notes, has_photo ? 1 : 0, has_bill ? 1 : 0, JSON.stringify(flags), score, verdict);

  // recompute farmer's rolling verification score as the average of last 20 logs
  const recent = db.prepare('SELECT ai_score FROM logs WHERE farmer_id = ? ORDER BY log_date DESC LIMIT 20').all(req.user.id);
  const avg = Math.round(recent.reduce((s, r) => s + r.ai_score, 0) / recent.length);
  const status = avg >= 75 ? 'verified' : avg >= 50 ? 'pending' : 'flagged';
  db.prepare('UPDATE farmer_profiles SET verification_score = ?, status = ? WHERE user_id = ?')
    .run(avg, status, req.user.id);

  res.status(201).json({ id, score, verdict, flags, rolling_score: avg, status });
});

module.exports = router;
