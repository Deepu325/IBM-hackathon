/**
 * Express App Configuration
 * Pure setup – no business logic, no routes defined here.
 * Middleware → Routes → Error handler.
 */

const express            = require('express');
const cors               = require('cors');
const routes             = require('./routes');
const { errorMiddleware } = require('./middleware/error.middleware');
const connectDB          = require('./config/db');

const app = express();

// ── Database (non-blocking – server starts regardless) ───────────────────────
connectDB();

// ── Core Middleware ───────────────────────────────────────────────────────────
app.use(express.json());
app.use(cors());

// ── Liveness probe ────────────────────────────────────────────────────────────
app.get('/health', (req, res) =>
  res.status(200).json({ status: 'ok', uptime: process.uptime() })
);

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api', routes);

// ── Global Error Handler (must be LAST) ──────────────────────────────────────
app.use(errorMiddleware);

module.exports = app;
