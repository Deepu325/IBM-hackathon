/**
 * Ticket Controller – Ticket Module
 * THIN. Only handles req/res. All logic is in ticket.service.js.
 */

const ticketService = require('./ticket.service');

/**
 * GET /api/tickets
 * Returns all tickets with stats. NEVER returns 500.
 */
const getTickets = async (req, res, next) => {
  try {
    const data = await ticketService.getTickets();
    return res.status(200).json(data);
  } catch (err) {
    next(err); // escalates to global error middleware
  }
};

/**
 * POST /api/tickets/:id/resolve
 * Resolves a ticket by ID, returns updated ticket + stats.
 */
const resolveTicket = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data   = await ticketService.resolveTicket(id);
    return res.status(200).json({
      ticket: {
        id:        data.ticket.id,
        status:    data.ticket.status,
        updatedAt: data.ticket.updatedAt || new Date().toISOString(),
      },
      stats: data.stats,
    });
  } catch (err) {
    if (err.message === 'Ticket not found') {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    next(err);
  }
};

module.exports = { getTickets, resolveTicket };
