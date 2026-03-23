const ticketService = require('../services/ticketService');

/**
 * Controller to fetch all tickets and statistics.
 * NEVER returns 500 – gracefully degrades to empty list on DB failure.
 */
const getTickets = async (req, res) => {
  try {
    const data = await ticketService.getTickets();
    return res.status(200).json({
      tickets: data.tickets.map(tkt => ({
        id: tkt.id,
        message: tkt.message,
        severity: tkt.severity,
        category: tkt.category,
        emotion: tkt.emotion,
        aiSummary: tkt.aiSummary,
        status: tkt.status,
        createdAt: tkt.createdAt,
        copilot: tkt.copilot || null
      })),
      stats: data.stats
    });
  } catch (error) {
    // DB down: return safe empty state, never 500
    console.error("[EchoDeskAI] Get Tickets Error:", error.message);
    return res.status(200).json({
      tickets: [],
      stats: { total: 0, highPriority: 0, resolved: 0 },
      meta: { warning: "Database unavailable, showing empty state" }
    });
  }
};

/**
 * Controller to resolve a ticket by ID and fetch updated stats.
 */
const resolveTicket = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: "Ticket ID is required" });
    }

    const data = await ticketService.resolveTicket(id);

    return res.status(200).json({
      ticket: {
        id: data.ticket.id,
        status: data.ticket.status,
        updatedAt: data.ticket.updatedAt || new Date().toISOString()
      },
      stats: data.stats
    });
  } catch (error) {
    console.error("[EchoDeskAI] Resolve Ticket Error:", error.message);
    if (error.message === "Ticket not found") {
      return res.status(404).json({ error: "Ticket not found" });
    }
    // Graceful degradation – never 500 in demo
    return res.status(200).json({
      error: "Could not resolve ticket at this time",
      stats: { total: 0, highPriority: 0, resolved: 0 }
    });
  }
};

module.exports = { getTickets, resolveTicket };
