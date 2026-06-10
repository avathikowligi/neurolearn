const mongoose = require('mongoose');

const behavioralLogSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  lessonId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Lesson' 
  },
  eventType: { 
    type: String, 
    required: true 
  }, // "focus_drop" | "pause" | "incorrect_attempt" | "help_requested" | "completion" | "tab_switch"
  durationMs: { 
    type: Number, 
    default: 0 
  },
  metadata: { 
    type: mongoose.Schema.Types.Mixed 
  } // Arbitrary telemetry data (clicks, text highlights, speed)
}, { timestamps: true });

module.exports = mongoose.model('BehavioralLog', behavioralLogSchema);
