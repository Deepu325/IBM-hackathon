/**
 * Rate Limit Middleware
 * Protects the analyze endpoint from spam and cost explosion.
 * 10 requests per IP per minute → 429 Too Many Requests.
 */

const rateLimit = require('express-rate-limit');

const analyzeRateLimit = rateLimit({
  windowMs:        60 * 1000, // 1-minute window
  max:             10,        // max 10 requests per IP per window
  standardHeaders: true,
  legacyHeaders:   false,
  message:         { error: 'Too many requests – please slow down.' },
});

module.exports = { analyzeRateLimit };
