const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  enrolledAt: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'dropped'],
    default: 'active'
  },
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  completedLessons: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  }],
  totalTimeSpent: {
    type: Number,
    default: 0,
    min: 0,
    comment: 'Total study time in minutes'
  },
  lastAccessedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  },
  certificateIssued: {
    type: Boolean,
    default: false
  },
  certificateUrl: {
    type: String
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  review: {
    type: String
  }
}, {
  timestamps: true
});

// Compound index to ensure a student can only enroll in a course once
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

// Index for querying active enrollments
enrollmentSchema.index({ student: 1, status: 1 });

// Update last accessed timestamp
enrollmentSchema.methods.updateLastAccessed = function() {
  this.lastAccessedAt = new Date();
  return this.save();
};

// Mark lesson as completed
enrollmentSchema.methods.completeLesson = function(lessonId) {
  if (!this.completedLessons.includes(lessonId)) {
    this.completedLessons.push(lessonId);
  }
  return this.save();
};

// Calculate progress
enrollmentSchema.methods.calculateProgress = async function() {
  const Lesson = mongoose.model('Lesson');
  const totalLessons = await Lesson.countDocuments({ course: this.course });
  
  if (totalLessons === 0) {
    this.progress = 0;
  } else {
    this.progress = Math.round((this.completedLessons.length / totalLessons) * 100);
    
    // Auto-complete course if all lessons done
    if (this.progress === 100 && this.status === 'active') {
      this.status = 'completed';
      this.completedAt = new Date();
    }
  }
  
  return this.save();
};

module.exports = mongoose.model('Enrollment', enrollmentSchema);
