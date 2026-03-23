/**
 * Database Seed Script
 * Pre-loads MongoDB with demo-ready tickets.
 * Run BEFORE every demo: npm run seed
 *
 * Seeds with the 3 perfect demo inputs the team has memorized,
 * plus one resolved ticket so the dashboard stats look good.
 */

require('dotenv').config({ path: '../.env' });
const mongoose  = require('mongoose');
const Ticket    = require('../src/modules/ticket/ticket.model');
const connectDB = require('../src/config/db');

const SEED_TICKETS = [
  {
    id:              'tkt_001',
    message:         'Where is my refund? It has been 5 days and I am furious!',
    severity:        'HIGH',
    category:        'Billing',
    emotion:         'Angry',
    aiSummary:       'Customer demands refund status after 5-day wait — urgent.',
    reason:          'Delayed refund requires manual verification by billing team.',
    replyDraft:      "We sincerely apologize for the delay. I'm escalating your case to our billing team right now.",
    suggestedAction: 'Escalate to billing team',
    status:          'Open',
    copilot: {
      summary:         'System auto-escalated: HIGH severity, Angry emotion.',
      replyDraft:      "I'm sorry for the delay! Let me check the refund status right now.",
      suggestedAction: 'Immediate Manual Review',
      severityBadge:   { label: 'HIGH', color: '#DC2626' },
      emotionLabel:    'Angry',
      category:        'Billing',
    },
  },
  {
    id:              'tkt_002',
    message:         'My account is hacked and I am very angry – change my email now!',
    severity:        'HIGH',
    category:        'Account',
    emotion:         'Angry',
    aiSummary:       'User reports account compromise — immediate security response required.',
    reason:          'Account security breach requires critical escalation.',
    replyDraft:      "We're treating this as a critical security incident. Our security team will contact you within the hour.",
    suggestedAction: 'Security team escalation',
    status:          'Open',
  },
  {
    id:              'tkt_003',
    message:         'App crashes every time I try to upload a file – 500 error.',
    severity:        'HIGH',
    category:        'Technical',
    emotion:         'Frustrated',
    aiSummary:       'User encounters 500 error on file upload — dev team escalation needed.',
    reason:          'Recurring server-side error on file upload.',
    replyDraft:      'We apologize for the trouble. Our engineering team has been notified and is investigating.',
    suggestedAction: 'Dev team escalation',
    status:          'Open',
  },
  {
    id:              'tkt_004',
    message:         'Do you offer enterprise plans?',
    severity:        'LOW',
    category:        'General',
    emotion:         'Calm',
    aiSummary:       'User inquires about enterprise pricing — informational query.',
    reason:          'Pricing inquiry is self-service/informational.',
    replyDraft:      'Yes! We offer enterprise plans with custom pricing. Please visit our pricing page or contact our sales team.',
    suggestedAction: 'Direct to pricing page',
    status:          'Resolved',
  },
];

const seed = async () => {
  console.log('\n🌱 EchoDesk AI – Database Seeder\n');
  await connectDB();

  // Wait briefly for connection to settle
  await new Promise((r) => setTimeout(r, 500));

  if (mongoose.connection.readyState !== 1) {
    console.error('❌ MongoDB not connected. Check MONGO_URI in .env');
    process.exit(1);
  }

  try {
    await Ticket.deleteMany();
    console.log('🗑️  Cleared existing tickets.');

    await Ticket.insertMany(SEED_TICKETS);
    console.log('✅ Seeded 4 demo tickets.\n');

    console.log('🎯 Demo inputs ready:');
    console.log('   1. "Where is my refund?"         → HIGH, Angry      → escalated');
    console.log('   2. "My account is hacked"        → HIGH, Angry      → escalated');
    console.log('   3. "App crashes on file upload"  → HIGH, Frustrated → escalated');
    console.log('   4. "How to reset password"       → LOW,  isL1       → deflected (no DB hit)');
    console.log('   5. "Hi"                          → LOW,  isL1       → deflected (no DB hit)');
    console.log('\n📊 Dashboard shows: 3 open | 3 HIGH priority | 1 resolved\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
