/**
 * Validate Middleware
 * Validates request inputs before they reach controllers.
 * Returns 400 with a clear message on validation failure.
 * Controllers can assume req.body.message is a clean, trimmed string.
 */

/**
 * Validates POST /api/analyze body.
 */
const validateAnalyze = (req, res, next) => {
  const { message } = req.body || {};

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'message field is required' });
  }
  if (!message.trim()) {
    return res.status(400).json({ error: 'message cannot be empty' });
  }
  if (message.length > 500) {
    return res.status(400).json({ error: 'message too long (max 500 characters)' });
  }

  // Sanitize in-place so controllers receive clean input
  req.body.message = message.trim();
  next();
};

module.exports = { validateAnalyze };
