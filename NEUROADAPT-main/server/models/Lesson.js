const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true 
  },
  description: { 
    type: String 
  },
  difficulty: { 
    type: Number, 
    default: 1 
  }, // 1 to 5
  type: { 
    type: String, 
    default: 'standard' 
  }, // "sensory-friendly" | "game-like" | "standard"
  content: { 
    type: String, 
    required: true 
  }, // HTML or custom content format
  mediaUrl: { 
    type: String 
  }, // Path to uploaded audio/image/video
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  }
}, { timestamps: true });

module.exports = mongoose.model('Lesson', lessonSchema);
