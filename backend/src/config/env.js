/**
 * Centralized environment configuration.
 * All process.env access goes through here – no scattered env reads.
 */
const env = {
  PORT: parseInt(process.env.PORT, 10) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/echodesk',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || null,
};

module.exports = env;
