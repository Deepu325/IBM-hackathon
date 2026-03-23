const express    = require('express');
const router     = express.Router();
const { analyze }          = require('./analyze.controller');
const { analyzeRateLimit } = require('../../middleware/rateLimit.middleware');
const { validateAnalyze }  = require('../../middleware/validate.middleware');

// Rate limit → validate → analyze (three-stage pipeline)
router.post('/', analyzeRateLimit, validateAnalyze, analyze);

// All other methods → 405
router.all('/', (req, res) => res.status(405).json({ error: 'Method not allowed' }));

module.exports = router;
