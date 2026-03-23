/**
 * Central Route Registry
 * All API routes registered in ONE place.
 * app.js mounts this at /api – nothing else should touch routing.
 */

const express       = require('express');
const router        = express.Router();
const analyzeRoutes = require('../modules/analyze/analyze.routes');
const ticketRoutes  = require('../modules/ticket/ticket.routes');

// Feature routes
router.use('/analyze', analyzeRoutes);
router.use('/tickets', ticketRoutes);

// Health / ping (for cold-start mitigation and monitoring)
router.get('/ping', (req, res) =>
  res.status(200).json({ status: 'ok', ts: Date.now(), uptime: process.uptime() })
);

module.exports = router;
