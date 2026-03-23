/**
 * AI Prompt Templates – isolated in one place.
 * Change prompts here without touching service logic.
 */

const SYSTEM_INSTRUCTION =
  'You are an expert AI customer support analyst. Return ONLY valid JSON. No explanation. No markdown. No extra text.';

/**
 * Builds the analysis prompt for a given message.
 * @param {string} message
 */
const buildAnalyzePrompt = (message) =>
  `Analyze the following customer support message and return JSON with EXACTLY these fields:
{
  "severity": "LOW" | "MEDIUM" | "HIGH",
  "category": "Billing" | "Technical" | "Account" | "General",
  "emotion": "Calm" | "Neutral" | "Frustrated" | "Angry",
  "aiSummary": "1 sentence brief",
  "reason": "Why this category/severity was assigned",
  "replyDraft": "1-2 sentence professional autoreply draft",
  "suggestedAction": "short phrase describing next action",
  "isL1": true only if this is a simple informational self-service query, otherwise false
}

Message: "${message}"

Return ONLY JSON.`;

/**
 * Hardcoded stubs for the 3 memorized demo inputs.
 * Key: lowercase substring to match against.
 * Guarantees reliable, perfectly structured output during demo.
 */
const DEMO_STUBS = {
  'how to reset password': {
    severity: 'LOW',
    category: 'Technical',
    emotion: 'Neutral',
    aiSummary: "User is asking how to reset their password — a common L1 self-service query.",
    reason: 'Password reset is available via the self-service Forgot Password link.',
    replyDraft: "Please use the 'Forgot Password' link on the login page to reset your password instantly.",
    suggestedAction: 'Direct to self-service link',
    isL1: true,
  },
  'where is my refund': {
    severity: 'HIGH',
    category: 'Billing',
    emotion: 'Frustrated',
    aiSummary: 'Customer has not received their expected refund — urgent agent review required.',
    reason: 'Delayed refund requires manual verification by the billing team.',
    replyDraft: "We sincerely apologize for the delay. I'm escalating your case to our billing team right now.",
    suggestedAction: 'Escalate to billing team',
    isL1: false,
  },
  'my account is hacked': {
    severity: 'HIGH',
    category: 'Account',
    emotion: 'Angry',
    aiSummary: 'User reports account compromise — immediate security response required.',
    reason: 'Account security breach requires critical escalation to security team.',
    replyDraft: "We're treating this as a critical security incident. Our security team will contact you within the hour.",
    suggestedAction: 'Security team escalation',
    isL1: false,
  },
  'hi': {
    severity: 'LOW',
    category: 'General',
    emotion: 'Calm',
    aiSummary: 'User sent a greeting — no specific support issue detected.',
    reason: 'Generic greeting with no actionable support request.',
    replyDraft: 'Hello! Welcome to EchoDesk support. How can I help you today?',
    suggestedAction: 'Await user query',
    isL1: true,
  },
};

module.exports = { SYSTEM_INSTRUCTION, buildAnalyzePrompt, DEMO_STUBS };
