const mongoose = require('mongoose');

const activityEventSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required'],
    index: true
  },
  lesson: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson',
    required: false,
    index: true
  },
  eventType: {
    type: String,
    enum: ['lesson_started', 'lesson_completed', 'study_session'],
    required: [true, 'Event type is required'],
    index: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    required: true,
    index: true
  },
  sessionSeconds: {
    type: Number, // duration in seconds
    min: [0, 'Session duration cannot be negative'],
    default: 0
  },
  score: {
    type: Number,
    min: [0, 'Score cannot be negative'],
    max: [100, 'Score cannot exceed 100']
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
activityEventSchema.index({ user: 1, timestamp: -1 });
activityEventSchema.index({ user: 1, lesson: 1, eventType: 1 });
activityEventSchema.index({ user: 1, eventType: 1, timestamp: -1 });

module.exports = mongoose.model('ActivityEvent', activityEventSchema);
