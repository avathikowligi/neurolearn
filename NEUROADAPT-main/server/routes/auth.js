const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'neurolearn_jwt_secret_key';

// Middleware to check if database is connected
const checkDbConnection = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ 
      message: 'Database is currently offline. Please ensure MongoDB is started on your laptop.' 
    });
  }
  next();
};

// POST /api/auth/signup - Register new user
router.post('/signup', checkDbConnection, async (req, res) => {
  try {
    const { username, password, role, theme, fontSize, animationSpeed, soundEnabled, soundVolume } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const newUser = new User({
      username,
      password: hashedPassword,
      role: role || 'LEARNER',
      theme,
      fontSize,
      animationSpeed,
      soundEnabled,
      soundVolume
    });

    const savedUser = await newUser.save();

    // Generate JWT
    const token = jwt.sign(
      { id: savedUser._id, username: savedUser.username, role: savedUser.role },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({
      token,
      user: {
        id: savedUser._id,
        username: savedUser.username,
        role: savedUser.role,
        theme: savedUser.theme,
        fontSize: savedUser.fontSize,
        animationSpeed: savedUser.animationSpeed,
        soundEnabled: savedUser.soundEnabled,
        soundVolume: savedUser.soundVolume
      }
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error during registration', error: err.message });
  }
});

// POST /api/auth/login - User login
router.post('/login', checkDbConnection, async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
        theme: user.theme,
        fontSize: user.fontSize,
        animationSpeed: user.animationSpeed,
        soundEnabled: user.soundEnabled,
        soundVolume: user.soundVolume
      }
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error during login', error: err.message });
  }
});

module.exports = router;
