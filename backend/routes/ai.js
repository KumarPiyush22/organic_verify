const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { assistantReply } = require('../ai-engine');

const router = express.Router();

router.post('/ask', requireAuth, (req, res) => {
  const { question } = req.body;
  if (!question || !question.trim()) return res.status(400).json({ error: 'question is required' });
  res.json({ answer: assistantReply(question) });
});

module.exports = router;
