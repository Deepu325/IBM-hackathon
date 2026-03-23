/**
 * Copilot Service – AI Module
 * Builds the structured copilot payload for the agent dashboard.
 * Pure function – no DB calls, no I/O. Only data transformation.
 */

const SEVERITY_COLORS = {
  LOW:    '#10B981', // green
  MEDIUM: '#F59E0B', // amber
  HIGH:   '#DC2626', // red
};

/**
 * Builds a copilot suggestion object from a normalized analysis result.
 * @param {object} analysis - Normalized analysis from LLM service
 * @returns {object} Copilot payload
 */
const buildCopilot = (analysis) => {
  const severity = analysis.severity || 'MEDIUM';
  const emotion  = analysis.emotion  || 'Neutral';
  const category = analysis.category || 'General';

  return {
    summary:         `Ticket auto-escalated: ${severity} severity, ${emotion} emotion detected.`,
    replyDraft:      analysis.replyDraft      || 'Our team will review your case and assist you shortly.',
    suggestedAction: severity === 'HIGH'        ? 'Immediate Manual Review' : 'Standard Review',
    severityBadge: {
      label: severity,
      color: SEVERITY_COLORS[severity] || SEVERITY_COLORS.MEDIUM,
    },
    emotionLabel: emotion,
    category,
  };
};

module.exports = { buildCopilot };
