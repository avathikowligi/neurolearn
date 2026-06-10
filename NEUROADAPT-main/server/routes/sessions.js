const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Session = require('../models/Session');

const JWT_SECRET = process.env.JWT_SECRET || 'neurolearn_jwt_secret_key';

// Helper middleware to optionally extract user information if token is present
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    } catch (err) {
      // Ignore invalid tokens for optional authentication, proceed as guest
      console.warn('Optional JWT verification failed:', err.message);
    }
  }
  next();
};

// GET /api/sessions — Return all sessions, newest first (filtered by user if logged in)
router.get('/', optionalAuth, async (req, res) => {
    try {
        // Fallback if MongoDB is not connected
        if (mongoose.connection.readyState !== 1) {
            console.log('⚠️ MongoDB offline: returning empty sessions list');
            return res.json([]);
        }

        const query = req.user ? { userId: req.user.id } : {};
        const sessions = await Session.find(query).sort({ createdAt: -1 });
        res.json(sessions);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// POST /api/sessions — Save a new session
router.post('/', optionalAuth, async (req, res) => {
    try {
        const { studentId, mode, triggers, timeSpent, score } = req.body;
        
        const sessionData = { 
          studentId, 
          mode, 
          triggers, 
          timeSpent, 
          score 
        };
        
        if (req.user) {
          sessionData.userId = req.user.id;
        }

        // Fallback if MongoDB is not connected (mock response)
        if (mongoose.connection.readyState !== 1) {
            console.log('⚠️ MongoDB offline: mock saving session data');
            return res.status(201).json({
                ...sessionData,
                _id: 'offline_' + Date.now(),
                createdAt: new Date(),
                updatedAt: new Date()
            });
        }

        const session = new Session(sessionData);
        const saved = await session.save();
        res.status(201).json(saved);
    } catch (err) {
        res.status(400).json({ message: 'Validation Error', error: err.message });
    }
});

module.exports = router;
