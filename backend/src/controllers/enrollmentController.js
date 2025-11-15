const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const ActivityEvent = require('../models/ActivityEvent');
const mongoose = require('mongoose');

/**
 * Enroll in a course
 * POST /api/enrollments
 */
exports.enrollInCourse = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    const studentId = req.user._id;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'Already enrolled in this course'
      });
    }

    // Create enrollment
    const enrollment = await Enrollment.create({
      student: studentId,
      course: courseId
    });

    // Populate course details
    await enrollment.populate('course');

    res.status(201).json({
      success: true,
      message: 'Successfully enrolled in course',
      data: { enrollment }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all enrollments for current user
 * GET /api/enrollments
 */
exports.getMyEnrollments = async (req, res, next) => {
  try {
    const studentId = req.user._id;
    const { status } = req.query;

    const query = { student: studentId };
    if (status) {
      query.status = status;
    }

    const enrollments = await Enrollment.find(query)
      .populate('course')
      .sort({ enrolledAt: -1 });

    // Get lesson counts
    const enrichedEnrollments = await Promise.all(
      enrollments.map(async (enrollment) => {
        const totalLessons = await Lesson.countDocuments({ course: enrollment.course._id });
        return {
          ...enrollment.toObject(),
          totalLessons
        };
      })
    );

    res.json({
      success: true,
      data: { enrollments: enrichedEnrollments }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single enrollment details
 * GET /api/enrollments/:id
 */
exports.getEnrollmentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const studentId = req.user._id;

    const enrollment = await Enrollment.findOne({
      _id: id,
      student: studentId
    })
      .populate('course')
      .populate('completedLessons');

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Get all lessons for the course
    const allLessons = await Lesson.find({ course: enrollment.course._id }).sort({ order: 1 });

    res.json({
      success: true,
      data: {
        enrollment: {
          ...enrollment.toObject(),
          allLessons
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update enrollment status (drop, re-enroll)
 * PUT /api/enrollments/:id/status
 */
exports.updateEnrollmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const studentId = req.user._id;

    const enrollment = await Enrollment.findOne({
      _id: id,
      student: studentId
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // When re-enrolling (dropped -> active), preserve all progress
    if (enrollment.status === 'dropped' && status === 'active') {
      console.log('✅ Re-enrolling student - preserving progress:', {
        completedLessons: enrollment.completedLessons.length,
        progress: enrollment.progress,
        totalTimeSpent: enrollment.totalTimeSpent
      });
    }

    enrollment.status = status;
    enrollment.lastAccessedAt = new Date();
    await enrollment.save();

    res.json({
      success: true,
      message: status === 'active' && enrollment.status === 'dropped' 
        ? 'Successfully re-enrolled in course' 
        : 'Enrollment status updated',
      data: { enrollment }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark lesson as completed
 * POST /api/enrollments/:id/complete-lesson
 */
exports.completeLesson = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { lessonId, sessionSeconds = 0, score = null } = req.body;
    const studentId = req.user._id;

    const enrollment = await Enrollment.findOne({
      _id: id,
      student: studentId
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Verify lesson belongs to this course
    const lesson = await Lesson.findOne({
      _id: lessonId,
      course: enrollment.course
    });

    if (!lesson) {
      return res.status(400).json({
        success: false,
        message: 'Invalid lesson for this course'
      });
    }

    // Check if lesson is already completed
    const isAlreadyCompleted = enrollment.completedLessons.includes(lessonId);

    await enrollment.completeLesson(lessonId);
    await enrollment.calculateProgress();
    await enrollment.updateLastAccessed();

    // Automatically create ActivityEvent records when lesson is completed
    if (!isAlreadyCompleted) {
      try {
        // Create study session event (if sessionSeconds provided)
        if (sessionSeconds > 0) {
          await ActivityEvent.create({
            user: studentId,
            lesson: lessonId,
            eventType: 'study_session',
            sessionSeconds: sessionSeconds,
            timestamp: new Date()
          });
        }

        // Create lesson completed event
        await ActivityEvent.create({
          user: studentId,
          lesson: lessonId,
          eventType: 'lesson_completed',
          score: score,
          timestamp: new Date()
        });
      } catch (activityError) {
        console.error('Error creating activity event:', activityError.message);
        // Don't fail the enrollment completion if activity event creation fails
      }
    }

    res.json({
      success: true,
      message: 'Lesson marked as completed',
      data: { enrollment }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Submit course rating and review
 * POST /api/enrollments/:id/review
 */
exports.submitReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, review } = req.body;
    const studentId = req.user._id;

    const enrollment = await Enrollment.findOne({
      _id: id,
      student: studentId
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    enrollment.rating = rating;
    enrollment.review = review;
    await enrollment.save();

    res.json({
      success: true,
      message: 'Review submitted successfully',
      data: { enrollment }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get enrollment statistics for dashboard
 * GET /api/enrollments/stats
 */
exports.getEnrollmentStats = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    const stats = await Enrollment.aggregate([
      { $match: { student: studentId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          avgProgress: { $avg: '$progress' }
        }
      }
    ]);

    const total = await Enrollment.countDocuments({ student: studentId });
    const completed = await Enrollment.countDocuments({ student: studentId, status: 'completed' });
    const active = await Enrollment.countDocuments({ student: studentId, status: 'active' });

    res.json({
      success: true,
      data: {
        total,
        completed,
        active,
        byStatus: stats
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Track study time for an enrollment
 * POST /api/enrollments/:id/track-time
 */
exports.trackStudyTime = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { timeSpentMinutes, lessonId } = req.body;
    const studentId = req.user._id;

    console.log('📊 Track Study Time Request:', { 
      enrollmentId: id, 
      timeSpentMinutes, 
      lessonId,
      studentId: studentId.toString() 
    });

    // Validate input
    if (!timeSpentMinutes || timeSpentMinutes <= 0) {
      console.log('❌ Invalid time value:', timeSpentMinutes);
      return res.status(400).json({
        success: false,
        message: 'Invalid time spent value'
      });
    }

    // Find enrollment
    const enrollment = await Enrollment.findOne({
      _id: id,
      student: studentId
    }).populate('course');

    if (!enrollment) {
      console.log('❌ Enrollment not found:', { id, studentId });
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    console.log('✅ Enrollment found:', enrollment._id);

    // Update total time spent
    enrollment.totalTimeSpent = (enrollment.totalTimeSpent || 0) + timeSpentMinutes;
    enrollment.lastAccessedAt = new Date();
    await enrollment.save();

    console.log('✅ Time updated:', { 
      totalTimeSpent: enrollment.totalTimeSpent,
      sessionTime: timeSpentMinutes 
    });

    // Create activity event for study session
    const activityData = {
      user: studentId,
      eventType: 'study_session',
      sessionSeconds: timeSpentMinutes * 60 // Convert minutes to seconds
    };

    // If lessonId is provided, add lesson details
    if (lessonId) {
      activityData.lesson = lessonId;
    }

    await ActivityEvent.create(activityData);
    console.log('✅ Activity event created');

    res.json({
      success: true,
      message: 'Study time tracked successfully',
      data: {
        totalTimeSpent: enrollment.totalTimeSpent,
        sessionTime: timeSpentMinutes
      }
    });
  } catch (error) {
    console.error('❌ Track time error:', error);
    next(error);
  }
};

module.exports = exports;
