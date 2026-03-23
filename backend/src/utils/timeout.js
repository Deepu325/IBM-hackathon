/**
 * Wraps a promise with a hard timeout.
 * If the promise does not settle within `ms` milliseconds, it rejects.
 *
 * @param {Promise<any>} promise - The async operation to time-limit
 * @param {number} ms - Timeout in milliseconds (default: 4000)
 * @returns {Promise<any>}
 */
const withTimeout = (promise, ms = 4000) => {
  const timer = new Promise((_, reject) =>
    setTimeout(() => reject(new Error(`Operation timed out after ${ms}ms`)), ms)
  );
  return Promise.race([promise, timer]);
};

module.exports = { withTimeout };
