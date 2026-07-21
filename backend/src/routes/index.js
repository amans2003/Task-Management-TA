'use strict';

const { Router } = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const taskRoutes = require('./task.routes');

const router = Router();

/**
 * API router - aggregates every feature router under a single mount point
 * (`/api`). Add new domains here to keep `app.js` clean.
 */

// Lightweight liveness probe.
router.get('/health', (_req, res) =>
  res.json({ success: true, message: 'API is healthy', data: { uptime: process.uptime() } })
);

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/tasks', taskRoutes);

module.exports = router;
