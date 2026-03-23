const { v4: uuidv4 } = require('uuid');
const Ticket = require('../models/Ticket');

class TicketService {
  async generateTicketId() {
    try {
      const count = await Ticket.countDocuments();
      const sequence = (count + 1).toString().padStart(3, '0');
      return `tkt_${sequence}`;
    } catch (err) {
      // Fallback to UUID-based ID if DB is unreachable
      return `tkt_${Date.now()}`;
    }
  }

  async createTicket(message, analysisResult) {
    try {
      if (message.includes('mock_db_fail')) {
        throw new Error("Simulated MongoDB Disconnection!");
      }

      const id = await this.generateTicketId();

      const ticketData = {
        id,
        message: message.substring(0, 120),
        severity: analysisResult.severity || "MEDIUM",
        category: analysisResult.category || "General",
        emotion: analysisResult.emotion || "Neutral",
        aiSummary: analysisResult.aiSummary || "Manual review needed.",
        replyDraft: analysisResult.replyDraft || "",
        reason: analysisResult.reason || "",
        status: "Open"
      };

      return await Ticket.create(ticketData);
    } catch (error) {
      console.error("[EchoDeskAI] DB Write Error:", error.message);
      throw new Error("DB Connection/Validation Error during Ticket Creation");
    }
  }

  async getTickets() {
    try {
      const tickets = await Ticket.find().sort({ createdAt: -1 });

      const total = tickets.length;
      const highPriority = tickets.filter(t => t.severity === "HIGH").length;
      const resolved = tickets.filter(t => t.status === "Resolved").length;

      return {
        tickets,
        stats: { total, highPriority, resolved }
      };
    } catch (error) {
      console.error("[EchoDeskAI] Database Read Error:", error.message);
      // Return safe empty state instead of throwing
      return {
        tickets: [],
        stats: { total: 0, highPriority: 0, resolved: 0 }
      };
    }
  }

  async resolveTicket(id) {
    try {
      const ticket = await Ticket.findOne({ id });
      if (!ticket) throw new Error("Ticket not found");

      ticket.status = "Resolved";
      await ticket.save();

      const ticketsData = await this.getTickets();

      return { ticket, stats: ticketsData.stats };
    } catch (error) {
      throw error;
    }
  }

  async attachCopilot(ticketId, copilotData) {
    // NEVER throw – copilot attachment is best-effort. Ticket is already created.
    try {
      const ticket = await Ticket.findOne({ id: ticketId });
      if (ticket) {
        ticket.copilot = copilotData;
        await ticket.save();
      }
      return ticket;
    } catch (err) {
      // Silent log only – caller must not receive an error from this
      console.warn("[EchoDeskAI] Copilot attachment failed (non-fatal):", err.message);
      return null;
    }
  }
}

module.exports = new TicketService();

