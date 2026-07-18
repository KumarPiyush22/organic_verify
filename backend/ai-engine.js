// Rule-based "AI" verification engine.
// This is a transparent, deterministic stand-in for a real ML model so the
// whole platform works end-to-end without external API keys. Swap the body
// of verifyLog() for a call to a real vision/LLM model (see README) when ready.

const BANNED_TERMS = [
  'urea', 'dap', 'npk', 'chemical fertilizer', 'synthetic fertilizer',
  'glyphosate', 'endosulfan', 'chlorpyrifos', 'synthetic pesticide',
  'chemical pesticide', 'monocrotophos', 'malathion'
];

const GOOD_TERMS = [
  'compost', 'vermicompost', 'cow dung', 'neem', 'panchagavya',
  'jeevamrutha', 'bio-pesticide', 'biopesticide', 'organic manure',
  'green manure', 'mulching', 'crop rotation', 'trichoderma'
];

function scanText(text = '') {
  const lower = text.toLowerCase();
  const bannedHits = BANNED_TERMS.filter(t => lower.includes(t));
  const goodHits = GOOD_TERMS.filter(t => lower.includes(t));
  return { bannedHits, goodHits };
}

function verifyLog(entry) {
  let score = 100;
  const flags = [];

  const fields = [
    ['seed_used', entry.seed_used],
    ['fertilizer', entry.fertilizer],
    ['irrigation', entry.irrigation],
  ];
  fields.forEach(([field, val]) => {
    if (!val || !val.trim()) {
      score -= 10;
      flags.push(`Missing ${field.replace('_', ' ')} entry`);
    }
  });

  const combinedText = [entry.seed_used, entry.fertilizer, entry.pesticide, entry.irrigation].join(' ');
  const { bannedHits, goodHits } = scanText(combinedText);

  if (bannedHits.length) {
    score -= 35 * bannedHits.length;
    flags.push(`Non-organic input detected: ${bannedHits.join(', ')}`);
  }
  if (goodHits.length) {
    score += Math.min(10, goodHits.length * 3);
  }

  if (!entry.has_photo) {
    score -= 10;
    flags.push('No field photo attached for this entry');
  }
  if (!entry.has_bill) {
    score -= 5;
    flags.push('No input purchase bill attached');
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  let verdict = 'compliant';
  if (score < 50) verdict = 'non_compliant';
  else if (score < 75) verdict = 'needs_review';

  return { score, verdict, flags };
}

// Simple recommendation generator used by the AI assistant chat
function assistantReply(question = '') {
  const q = question.toLowerCase();
  if (q.includes('pest') || q.includes('insect')) {
    return 'For natural pest control, try neem oil spray (5ml/litre water) every 7-10 days, or a garlic-chili extract. Yellow sticky traps work well against aphids and whiteflies. Avoid synthetic pesticides — they will disqualify your organic verification score.';
  }
  if (q.includes('fertilizer') || q.includes('manure')) {
    return 'Good organic options: vermicompost (2-3 tonnes/acre), Jeevamrutha (fermented cow dung + urine + jaggery + gram flour, applied every 15 days), and green manuring with dhaincha or sunhemp before the main crop.';
  }
  if (q.includes('harvest')) {
    return 'Harvest readiness depends on your crop, but general signs are: leaf yellowing/drying at the base, firm produce that separates easily from the stem, and grain moisture below ~20% for cereals. Log the harvest date so it appears on your compliance report.';
  }
  if (q.includes('scheme') || q.includes('subsidy')) {
    return 'Check the Schemes tab on your dashboard — it filters live by your state and crop. Common ones for organic peri-urban farmers include PKVY (Paramparagat Krishi Vikas Yojana) and PM-KISAN. Your eligibility depends on land records and existing certification status.';
  }
  if (q.includes('price') || q.includes('sell')) {
    return 'Price your produce roughly 15-30% above conventional mandi rates for the same crop, since verified-organic buyers pay a premium for trust. Check the Marketplace tab to see what similar verified farmers near you are charging.';
  }
  return "I can help with organic fertilizers, natural pest control, harvest timing, government schemes, and pricing. Try asking something like 'which organic fertilizer should I use for tomatoes?'";
}

module.exports = { verifyLog, assistantReply, BANNED_TERMS, GOOD_TERMS };
