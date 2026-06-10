const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = require('../models/User');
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

// GET /api/users/profile - Get profile of authenticated user
router.get('/profile', checkDb, authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

// PUT /api/users/profile - Update sensory preferences of authenticated user
router.put('/profile', checkDb, authMiddleware, async (req, res) => {
  try {
    const { theme, fontSize, animationSpeed, soundEnabled, soundVolume } = req.body;
    
    const updates = {};
    if (theme !== undefined) updates.theme = theme;
    if (fontSize !== undefined) updates.fontSize = fontSize;
    if (animationSpeed !== undefined) updates.animationSpeed = animationSpeed;
    if (soundEnabled !== undefined) updates.soundEnabled = soundEnabled;
    if (soundVolume !== undefined) updates.soundVolume = soundVolume;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

module.exports = router;
