/**
 * LLM Service – AI Module
 * ONLY responsibility: communicate with the LLM and return a normalized analysis object.
 * No business logic. No DB calls. No deflection. Just AI I/O.
 */

const { OpenAI } = require('openai');
const env = require('../../config/env');
const { withTimeout } = require('../../utils/timeout');
const logger = require('../../utils/logger');
const { SYSTEM_INSTRUCTION, buildAnalyzePrompt, DEMO_STUBS } = require('./prompt.templates');

// ── Schema enforcement ───────────────────────────────────────────────────────
const VALID_SEVERITIES  = ['LOW', 'MEDIUM', 'HIGH'];
const VALID_CATEGORIES  = ['Billing', 'Technical', 'Account', 'General'];
const VALID_EMOTIONS    = ['Calm', 'Neutral', 'Frustrated', 'Angry'];

/**
 * Normalizes raw AI output into a guaranteed-safe analysis object.
 * Every field is validated and defaulted – no undefined/null ever leaks out.
 */
const normalize = (raw) => {
  if (!raw || typeof raw !== 'object') return null;
  return {
    severity:        VALID_SEVERITIES.includes(raw.severity) ? raw.severity : 'MEDIUM',
    category:        VALID_CATEGORIES.includes(raw.category) ? raw.category : 'General',
    emotion:         VALID_EMOTIONS.includes(raw.emotion)   ? raw.emotion   : 'Neutral',
    aiSummary:       typeof raw.aiSummary       === 'string' ? raw.aiSummary       : 'Manual review needed.',
    reason:          typeof raw.reason          === 'string' ? raw.reason          : '',
    replyDraft:      typeof raw.replyDraft      === 'string' ? raw.replyDraft      : 'Our team will assist you shortly.',
    suggestedAction: typeof raw.suggestedAction === 'string' ? raw.suggestedAction : 'Manual Review',
    isL1:            typeof raw.isL1            === 'boolean' ? raw.isL1           : false,
  };
};

// ── Demo stub lookup ─────────────────────────────────────────────────────────
const getStub = (message) => {
  const lower = message.toLowerCase();
  for (const [key, value] of Object.entries(DEMO_STUBS)) {
    if (lower.includes(key)) return value;
  }
  return null;
};

// ── Test simulation hooks (for system_tests.js) ──────────────────────────────
const simulateTestBehavior = async (message) => {
  if (message.includes('__mock_fail__')) {
    throw new Error('Simulated LLM failure (test hook)');
  }
  if (message.includes('__mock_timeout__')) {
    // Wait 6s – withTimeout(4s) will interrupt this
    await new Promise((r) => setTimeout(r, 6000));
    return { severity: 'LOW', category: 'General', emotion: 'Calm', aiSummary: 'should not appear', reason: '', replyDraft: '', suggestedAction: '', isL1: true };
  }
  return null; // No simulation
};

// ── Main exported function ────────────────────────────────────────────────────
/**
 * Analyzes a customer message using OpenAI.
 * Returns a normalized analysis object.
 * Throws on unrecoverable AI errors (caller handles fallback).
 *
 * @param {string} message
 * @returns {Promise<object>} Normalized analysis
 */
const analyzeWithLLM = async (message) => {
  // 1. Test simulation hooks
  const simResult = await simulateTestBehavior(message);
  if (simResult !== null) return simResult;

  // 2. Demo stubs (reliable for presentation)
  const stub = getStub(message);
  if (stub) {
    logger.info(`Demo stub matched: "${message.substring(0, 40)}"`);
    return stub;
  }

  // 3. Live AI call
  if (!env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY not configured');
  }

  const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [
      { role: 'system', content: SYSTEM_INSTRUCTION },
      { role: 'user',   content: buildAnalyzePrompt(message) },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.2,
    max_tokens: 512,
  });

  const raw = JSON.parse(response.choices[0].message.content);
  const normalized = normalize(raw);
  if (!normalized) throw new Error('AI returned unrecognizable output');
  return normalized;
};

module.exports = { analyzeWithLLM };
