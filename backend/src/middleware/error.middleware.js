/**
 * Global Error Middleware
 * Last line of defence. Catches anything that slips through controllers.
 *
 * In development/demo: always returns 200 + fallback (never breaks the demo).
 * In production: returns proper HTTP status codes for observability.
 */

const env         = require('../config/env');
const logger      = require('../utils/logger');
const { getFallback } = require('../utils/fallback');

// eslint-disable-next-line no-unused-vars
const errorMiddleware = (err, req, res, next) => {
  logger.error(`Unhandled error [${err.status || 500}]: ${err.message}`);

  if (env.NODE_ENV === 'production') {
    return res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
  }

  // Demo / development: graceful degradation
  const message = req.body?.message || 'Unknown message';
  return res.status(200).json({
    ...getFallback(message),
    meta: { fallback: true, reason: 'Unexpected server error safely handled' },
  });
};

module.exports = { errorMiddleware };
