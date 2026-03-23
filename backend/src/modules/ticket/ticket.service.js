/**
 * Ticket Service – Ticket Module
 * All DB operations for tickets live here.
 * Controllers call this. Analyze service calls this. Nothing else.
 */

const { v4: uuidv4 } = require('uuid');
const Ticket = require('./ticket.model');
const logger = require('../../utils/logger');

// ── ID generation ─────────────────────────────────────────────────────────────
// UUID-based: collision-proof under concurrent load and after deletions
const generateId = () => `tkt_${uuidv4()}`;

// ── Create ─────────────────────────────────────────────────────────────────────
/**
 * Creates and persists a new ticket from an analysis result.
 * Throws on DB failure (caller decides fallback strategy).
 */
const createTicket = async (message, analysis) => {
  // ── Test hook for DB failure simulation ──
  if (message.includes('__mock_db_fail__')) {
    throw new Error('Simulated MongoDB disconnection (test hook)');
  }

  const id = generateId();
  return await Ticket.create({
    id,
    message:         message.substring(0, 150),
    severity:        analysis.severity        || 'MEDIUM',
    category:        analysis.category        || 'General',
    emotion:         analysis.emotion         || 'Neutral',
    aiSummary:       analysis.aiSummary       || 'Manual review needed.',
    reason:          analysis.reason          || '',
    replyDraft:      analysis.replyDraft      || '',
    suggestedAction: analysis.suggestedAction || 'Manual Review',
    status:          'Open',
  });
};

// ── Read ───────────────────────────────────────────────────────────────────────
/**
 * Returns all tickets (newest first) with computed stats.
 * Falls back to empty state on DB failure – never throws.
 */
const getTickets = async () => {
  try {
    const tickets = await Ticket.find().sort({ createdAt: -1 }).lean();
    return {
      tickets,
      stats: {
        total:        tickets.length,
        highPriority: tickets.filter((t) => t.severity === 'HIGH').length,
        resolved:     tickets.filter((t) => t.status   === 'Resolved').length,
      },
    };
  } catch (err) {
    logger.error(`getTickets DB failure: ${err.message}`);
    return { tickets: [], stats: { total: 0, highPriority: 0, resolved: 0 } };
  }
};

// ── Update – Resolve ───────────────────────────────────────────────────────────
/**
 * Resolves a ticket by custom ID.
 * Throws if ticket not found (caller returns 404).
 * Stats computed via aggregation — no second full-collection fetch.
 */
const resolveTicket = async (id) => {
  const ticket = await Ticket.findOneAndUpdate(
    { id },
    { status: 'Resolved' },
    { new: true }
  );
  if (!ticket) throw new Error('Ticket not found');

  const [agg] = await Ticket.aggregate([
    {
      $facet: {
        total:        [{ $count: 'n' }],
        highPriority: [{ $match: { severity: 'HIGH' } }, { $count: 'n' }],
        resolved:     [{ $match: { status: 'Resolved' } }, { $count: 'n' }],
      },
    },
  ]);
  const stats = {
    total:        agg.total[0]?.n        || 0,
    highPriority: agg.highPriority[0]?.n || 0,
    resolved:     agg.resolved[0]?.n     || 0,
  };

  return { ticket, stats };
};

// ── Update – Copilot ──────────────────────────────────────────────────────────
/**
 * Attaches copilot data to a ticket.
 * Best-effort: NEVER throws. A copilot attachment failure must NOT affect the response.
 */
const attachCopilot = async (id, copilot) => {
  try {
    await Ticket.findOneAndUpdate({ id }, { copilot }, { new: true });
  } catch (err) {
    logger.warn(`attachCopilot skipped (non-fatal): ${err.message}`);
  }
};

module.exports = { createTicket, getTickets, resolveTicket, attachCopilot };
