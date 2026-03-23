/**
 * Global Error Middleware
 * Last line of defence. Catches anything that slips through controllers.
 *
 * CRITICAL RULE: NEVER return HTTP 500 in demo.
 * All errors are swallowed here and return a clean 200 fallback.
 */

const logger      = require('../utils/logger');
const { getFallback } = require('../utils/fallback');

// Express requires exactly 4 args for error middleware
// eslint-disable-next-line no-unused-vars
const errorMiddleware = (err, req, res, next) => {
  logger.error(`Unhandled error caught by global handler: ${err.message}`);

  const message = req.body?.message || 'Unknown message';
  return res.status(200).json({
    ...getFallback(message),
    meta: { fallback: true, reason: 'Unexpected server error safely handled' },
  });
};

module.exports = { errorMiddleware };
