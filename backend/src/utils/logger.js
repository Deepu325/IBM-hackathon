/**
 * Structured logger utility.
 * Pure function – no side effects beyond console output.
 */
const logger = {
  info:    (msg) => console.log(`[EchoDeskAI] ℹ️  ${msg}`),
  warn:    (msg) => console.warn(`[EchoDeskAI] ⚠️  ${msg}`),
  error:   (msg) => console.error(`[EchoDeskAI] ❌ ${msg}`),
  success: (msg) => console.log(`[EchoDeskAI] ✅ ${msg}`),
};

module.exports = logger;
