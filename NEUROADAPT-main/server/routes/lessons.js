const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Lesson = require('../models/Lesson');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');

// Middleware to check database connection
const checkDb = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ 
      message: 'Database is currently offline. Please ensure MongoDB is started on your laptop.' 
    });
  }
  next();
};

// GET /api/lessons - Get all lessons
router.get('/', checkDb, async (req, res) => {
  try {
    const lessons = await Lesson.find().populate('createdBy', 'username role');
    res.json(lessons);
  } catch (err) {
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

// GET /api/lessons/:id - Get specific lesson details
router.get('/:id', checkDb, async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.id).populate('createdBy', 'username role');
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    res.json(lesson);
  } catch (err) {
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

// POST /api/lessons - Create a new lesson (EDUCATOR or PARENT only)
router.post('/', checkDb, authMiddleware, upload.single('media'), async (req, res) => {
  try {
    const { role } = req.user;
    if (role !== 'EDUCATOR' && role !== 'PARENT') {
      return res.status(403).json({ message: 'Access denied: Only educators or parents can create lessons' });
    }

    const { title, description, difficulty, type, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    let mediaUrl = null;
    if (req.file) {
      mediaUrl = `/uploads/${req.file.filename}`;
    }

    const newLesson = new Lesson({
      title,
      description,
      difficulty: Number(difficulty) || 1,
      type: type || 'standard',
      content,
      mediaUrl,
      createdBy: req.user.id
    });

    const savedLesson = await newLesson.save();
    res.status(201).json(savedLesson);
  } catch (err) {
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

module.exports = router;
