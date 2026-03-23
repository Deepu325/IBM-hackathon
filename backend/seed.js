require('dotenv').config();
const mongoose = require('mongoose');
const Ticket = require('./src/models/Ticket');
const connectDB = require('./src/config/db');

const seedDatabase = async () => {
  await connectDB();
  
  if (mongoose.connection.readyState !== 1) {
    console.error("Unable to seed database. MongoDB connection not established.");
    process.exit(1);
  }

  try {
    // Clear existing data
    await Ticket.deleteMany();
    console.log("Cleared existing tickets.");

    const seedTickets = [
      // ── Pre-seeded Demo Tickets (Judges will see these immediately) ──
      {
        id: "tkt_001",
        message: "Where is my refund? It has been 5 days and I am very angry!",
        severity: "HIGH",
        category: "Billing",
        emotion: "Angry",
        aiSummary: "Customer demands refund status update after 5-day wait.",
        reason: "Delayed refund requires urgent manual verification by billing team.",
        replyDraft: "We sincerely apologize for the delay. I'm escalating your case to our billing team right now.",
        suggestedAction: "Escalate to billing",
        status: "Open",
        copilot: {
          summary: "System auto-escalated: HIGH severity + Angry emotion detected.",
          suggestedReply: "I'm sorry for the delay! Let me check the status of your refund right now.",
          suggestedAction: "Immediate Manual Review",
          severityBadge: { label: "HIGH", color: "#DC2626" },
          emotionLabel: "Angry"
        }
      },
      {
        id: "tkt_002",
        message: "My account is hacked and I'm very angry – change my email now!",
        severity: "HIGH",
        category: "Account",
        emotion: "Angry",
        aiSummary: "User reports account compromise — immediate security response required.",
        reason: "Account security breach is a critical escalation.",
        replyDraft: "We're so sorry to hear this. We're treating this as a critical security incident and our team will contact you within the hour.",
        suggestedAction: "Security team escalation",
        status: "Open"
      },
      {
        id: "tkt_003",
        message: "Your application is broken, I get a 500 error every time I try to upload a file.",
        severity: "HIGH",
        category: "Technical",
        emotion: "Frustrated",
        aiSummary: "User encountered a 500 error during file upload – dev escalation needed.",
        reason: "Recurring 500 error on upload indicates a server-side bug.",
        replyDraft: "We apologize for the trouble. Our engineering team has been notified and is investigating the upload issue.",
        suggestedAction: "Dev team escalation",
        status: "Open"
      },
      {
        id: "tkt_004",
        message: "Do you offer enterprise plans?",
        severity: "LOW",
        category: "General",
        emotion: "Calm",
        aiSummary: "User is inquiring about enterprise pricing — informational L1 query.",
        reason: "Pricing inquiry is a self-service/informational question.",
        replyDraft: "Yes! We offer enterprise plans with custom pricing. Please visit our pricing page or contact our sales team.",
        suggestedAction: "Direct to pricing page",
        status: "Resolved"
      }
    ];

    await Ticket.insertMany(seedTickets);
    console.log("✅ Database seeded successfully with 4 demo tickets.");
    console.log("🎯 Demo inputs ready:");
    console.log("   1. 'Where is my refund?' → HIGH, Angry, escalated");
    console.log("   2. 'My account is hacked' → HIGH, Angry, escalated");
    console.log("   3. 'Hi' or 'How to reset password' → LOW, L1 deflected");
    process.exit(0);
  } catch (error) {
    console.error(`Error with data import: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();

