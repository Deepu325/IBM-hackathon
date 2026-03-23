/**
 * Server Bootstrap
 * Entry point. Loads env, starts HTTP server.
 * No app logic here.
 */

require('dotenv').config();
const app    = require('./app');
const env    = require('./config/env');
const logger = require('./utils/logger');

app.listen(env.PORT, () => {
  logger.success(`EchoDeskAI server running on port ${env.PORT} [${env.NODE_ENV}]`);
  logger.info('Endpoints:');
  logger.info(`  POST /api/analyze`);
  logger.info(`  GET  /api/tickets`);
  logger.info(`  POST /api/tickets/:id/resolve`);
  logger.info(`  GET  /api/ping`);
  logger.info(`  GET  /health`);
});
