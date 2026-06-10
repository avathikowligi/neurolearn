const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const BehavioralLog = require('../models/BehavioralLog');
const authMiddleware = require('../middleware/auth');

// Middleware to check database connection
const checkDb = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ 
      message: 'Database is currently offline. Please ensure MongoDB is started on your laptop.' 
    });
  }
  next();
};

// POST /api/behavior/logs - Record behavioral telemetry event
router.post('/logs', checkDb, authMiddleware, async (req, res) => {
  try {
    const { lessonId, eventType, durationMs, metadata } = req.body;

    if (!eventType) {
      return res.status(400).json({ message: 'Event type is required' });
    }

    const log = new BehavioralLog({
      userId: req.user.id,
      lessonId,
      eventType,
      durationMs: Number(durationMs) || 0,
      metadata: metadata || {}
    });

    const savedLog = await log.save();
    res.status(201).json(savedLog);
  } catch (err) {
    res.status(500).json({ message: 'Server Error saving log', error: err.message });
  }
});

// GET /api/behavior/logs - Retrieve logs for authenticated user
router.get('/logs', checkDb, authMiddleware, async (req, res) => {
  try {
    const logs = await BehavioralLog.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: 'Server Error retrieving logs', error: err.message });
  }
});

module.exports = router;
