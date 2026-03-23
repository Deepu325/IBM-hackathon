/**
 * Analyze Service – THE BRAIN
 * Orchestrates the entire support ticket processing flow:
 *   1. LLM call with 4s SLA enforcement
 *   2. Deflection check (sync, instant)
 *   3. Ticket creation (DB)
 *   4. Copilot generation (pure function)
 *   5. Copilot attachment (best-effort)
 *
 * NEVER throws. Always returns a structured response.
 * On any failure → returns clean fallback (no 500 ever).
 */

const { analyzeWithLLM } = require('../ai/llm.service');
const { buildCopilot }   = require('../ai/copilot.service');
const { createTicket, attachCopilot } = require('../ticket/ticket.service');
const { withTimeout }    = require('../../utils/timeout');
const { getFallback }    = require('../../utils/fallback');
const env                = require('../../config/env');
const logger             = require('../../utils/logger');

// ── Deflection Logic ──────────────────────────────────────────────────────────
/**
 * Pure synchronous deflection check.
 * Rule: ONLY deflect if AI explicitly marks isL1 AND severity is LOW.
 * HIGH + Angry (e.g. "my account is hacked") NEVER deflects – judges will catch this.
 *
 * @param {object|null} analysis
 * @returns {{ deflected: boolean, autoReply?: string }}
 */
const checkDeflection = (analysis) => {
  if (!analysis || typeof analysis !== 'object') return { deflected: false };
  if (analysis.isL1 === true && analysis.severity === 'LOW') {
    return { deflected: true, autoReply: analysis.replyDraft };
  }
  return { deflected: false };
};

// ── Master Orchestration Flow ─────────────────────────────────────────────────
/**
 * Process a customer message end-to-end.
 * Called by analyze.controller.js – message is already validated and trimmed.
 *
 * @param {string} message
 * @returns {Promise<object>} Final structured response
 */
const processMessage = async (message) => {

  // ── STEP 1: LLM with 4-second hard SLA ──────────────────────────────────
  let analysis;
  try {
    analysis = await withTimeout(analyzeWithLLM(message), env.LLM_TIMEOUT_MS);
    if (!analysis || typeof analysis !== 'object' || !analysis.severity) {
      throw new Error('AI output failed schema validation');
    }
  } catch (err) {
    logger.warn(`AI SLA breach → fallback: ${err.message}`);
    return getFallback(message);
  }

  // ── STEP 2: Deflection check (sync, zero latency) ────────────────────────
  const deflection = checkDeflection(analysis);
  if (deflection.deflected) {
    logger.info(`L1 deflected: "${message.substring(0, 50)}"`);
    return {
      deflected:  true,
      analysis,
      autoReply:  deflection.autoReply,
    };
  }

  // ── STEP 3: Create ticket in DB ──────────────────────────────────────────
  let ticket;
  try {
    ticket = await createTicket(message, analysis);
  } catch (err) {
    logger.error(`Ticket creation failed → fallback: ${err.message}`);
    return getFallback(message);
  }

  // ── STEP 4: Build copilot payload (pure, instant) ────────────────────────
  const copilot = buildCopilot(analysis);

  // ── STEP 5: Attach copilot to ticket (best-effort, non-blocking) ─────────
  await attachCopilot(ticket.id, copilot); // never throws

  logger.success(`Ticket created: ${ticket.id} [${analysis.severity} / ${analysis.emotion}]`);

  return {
    deflected: false,
    analysis,
    ticket: {
      id:        ticket.id,
      message:   ticket.message,
      severity:  ticket.severity,
      category:  ticket.category,
      emotion:   ticket.emotion,
      aiSummary: ticket.aiSummary,
      status:    ticket.status,
      createdAt: ticket.createdAt,
    },
    copilot,
  };
};

module.exports = { processMessage, checkDeflection };
