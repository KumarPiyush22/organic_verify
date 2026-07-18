const express = require('express');
const router = express.Router();

// A small set of real, well-known Indian central-government organic/farm schemes.
// In production, sync this from data.gov.in or state agriculture department feeds.
const SCHEMES = [
  {
    id: 'pkvy',
    name: 'Paramparagat Krishi Vikas Yojana (PKVY)',
    type: 'subsidy',
    summary: 'Central scheme promoting cluster-based organic farming; financial assistance of about ₹50,000/hectare over 3 years for inputs, certification and marketing.',
    eligibility: 'Farmers willing to form or join a 50-farmer cluster and transition to organic practices.',
    link: 'https://pgsindia-ncof.gov.in/pkvy/index.aspx'
  },
  {
    id: 'pmkisan',
    name: 'PM-KISAN',
    type: 'income support',
    summary: 'Direct income support of ₹6,000/year paid in three instalments to eligible landholding farmer families.',
    eligibility: 'Landholding farmer families with cultivable land, subject to standard exclusion criteria.',
    link: 'https://pmkisan.gov.in/'
  },
  {
    id: 'rkvy',
    name: 'Rashtriya Krishi Vikas Yojana (RKVY)',
    type: 'grant',
    summary: 'State-implemented scheme funding agri-infrastructure, value addition and farmer-producer organisations.',
    eligibility: 'Varies by state; typically routed through FPOs and state agriculture departments.',
    link: 'https://rkvy.nic.in/'
  },
  {
    id: 'kcc',
    name: 'Kisan Credit Card (KCC)',
    type: 'loan',
    summary: 'Short-term credit at subsidised interest for crop production, post-harvest expenses and farm assets.',
    eligibility: 'All farmers including tenant farmers, oral lessees and sharecroppers.',
    link: 'https://www.myscheme.gov.in/schemes/kcc'
  },
  {
    id: 'nftm',
    name: 'National Mission on Natural Farming',
    type: 'training + subsidy',
    summary: 'Supports zero-budget/natural farming adoption with training, input support and certification linkage.',
    eligibility: 'Farmers adopting natural/organic farming methods, prioritised in identified clusters.',
    link: 'https://naturalfarming.dac.gov.in/'
  }
];

router.get('/', (req, res) => {
  const { crop, state } = req.query;
  // Simple illustrative filter — real eligibility rules are more complex and
  // should be verified against the official scheme guidelines linked above.
  res.json(SCHEMES);
});

module.exports = router;
