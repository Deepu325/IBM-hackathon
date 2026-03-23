const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  message: {
    type: String,
    required: true,
    maxlength: 120
  },
  severity: {
    type: String,
    enum: ["LOW", "MEDIUM", "HIGH"],
    default: "MEDIUM"
  },
  category: {
    type: String,
    enum: ["Billing", "Technical", "Account", "General"],
    default: "General"
  },
  emotion: {
    type: String,
    enum: ["Calm", "Neutral", "Frustrated", "Angry"],
    default: "Neutral"
  },
  aiSummary: {
    type: String
  },
  reason: {
    type: String
  },
  replyDraft: {
    type: String
  },
  suggestedAction: {
    type: String
  },
  status: {
    type: String,
    enum: ["Open", "In Progress", "Resolved"],
    default: "Open"
  },
  copilot: {
    type: Object,
    required: false
  }
}, { timestamps: true });

module.exports = mongoose.model('Ticket', ticketSchema);

