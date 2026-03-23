/**
 * Fallback response factory.
 * Called when AI fails, times out, or DB is unavailable.
 * Guarantees 100% system uptime – always returns a clean, structured response.
 *
 * @param {string} message - Original user message (for context)
 * @returns {object} Safe fallback payload
 */
const getFallback = (message = 'Unknown message') => ({
  deflected: false,
  meta: { fallback: true, reason: 'AI service temporarily unavailable' },
  analysis: {
    severity: 'HIGH',
    category: 'General',
    reason: 'Fallback due to AI failure — manual review required.',
    emotion: 'Neutral',
    aiSummary: 'Customer issue auto-handled: AI unavailable.',
    replyDraft: 'We are currently experiencing delays. Our team will assist you shortly.',
    suggestedAction: 'Manual Review',
    isL1: false,
  },
  ticket: {
    id: `tkt_fallback_${Date.now()}`,
    message: String(message).substring(0, 120),
    severity: 'HIGH',
    category: 'General',
    emotion: 'Neutral',
    status: 'Open',
    createdAt: new Date().toISOString(),
  },
  copilot: {
    summary: 'Fallback case — manual review required.',
    replyDraft: 'We are currently experiencing delays. Our team will assist you shortly.',
    suggestedAction: 'Manual Review',
    severityBadge: { label: 'HIGH', color: '#DC2626' },
    emotionLabel: 'Neutral',
    category: 'General',
  },
});

module.exports = { getFallback };
