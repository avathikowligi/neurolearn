const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true
  },
  password: { 
    type: String, 
    required: true 
  },
  role: { 
    type: String, 
    enum: ['LEARNER', 'EDUCATOR', 'PARENT'], 
    default: 'LEARNER' 
  },
  
  // Sensory & UI Preferences stored directly in User for simplicity
  theme: { 
    type: String, 
    default: 'light' // "light" | "dark" | "pastel-calm"
  }, 
  fontSize: { 
    type: String, 
    default: 'medium' // "small" | "medium" | "large" | "dyslexic-friendly"
  }, 
  animationSpeed: { 
    type: Number, 
    default: 1.0 // 0.0 to disable animations
  }, 
  soundEnabled: { 
    type: Boolean, 
    default: true 
  },
  soundVolume: { 
    type: Number, 
    default: 0.5 
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
