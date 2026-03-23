/**
 * Analyze Controller – Analyze Module
 * THIN. Only handles req/res. All logic lives in analyze.service.js.
 * Input is already validated by validate.middleware.js before this runs.
 */

const { processMessage } = require('./analyze.service');

/**
 * POST /api/analyze
 */
const analyze = async (req, res, next) => {
  try {
    const result = await processMessage(req.body.message);
    return res.status(200).json(result);
  } catch (err) {
    next(err); // escalates to error.middleware.js (last resort)
  }
};

module.exports = { analyze };
