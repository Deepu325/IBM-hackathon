/**
 * Database Connection
 * Connects to MongoDB. Never crashes the server on connection failure.
 * The app continues running and uses in-memory state as fallback.
 */

const mongoose = require('mongoose');
const env      = require('./env');
const logger   = require('../utils/logger');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.MONGO_URI);
    logger.success(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    logger.error(`MongoDB connection failed: ${err.message}`);
    logger.warn('Running in degraded mode (no DB persistence). Fallbacks active.');
    // Do NOT process.exit() – demo must continue regardless of DB state
  }
};

module.exports = connectDB;
