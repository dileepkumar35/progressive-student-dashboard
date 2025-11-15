const ActivityEvent = require('../models/ActivityEvent');
const Lesson = require('../models/Lesson');

/**
 * Record a new activity event
 * POST /api/activity
 */
exports.recordActivity = async (req, res, next) => {
  try {
    const { lessonId, eventType, sessionSeconds, score } = req.body;
    const userId = req.user._id;

    // Verify lesson exists
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    // Create activity event
    const activityEvent = await ActivityEvent.create({
      user: userId,
      lesson: lessonId,
      eventType,
      sessionSeconds: sessionSeconds || 0,
      score: score || null,
      timestamp: new Date()
    });

    // Populate lesson and course data for response
    await activityEvent.populate({
      path: 'lesson',
      populate: { path: 'course' }
    });

    res.status(201).json({
      success: true,
      message: 'Activity recorded successfully',
      data: {
        activity: {
          id: activityEvent._id,
          eventType: activityEvent.eventType,
          lessonTitle: activityEvent.lesson.title,
          courseTitle: activityEvent.lesson.course.title,
          timestamp: activityEvent.timestamp,
          sessionSeconds: activityEvent.sessionSeconds,
          score: activityEvent.score
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's activity history
 * GET /api/activity
 */
exports.getActivityHistory = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { limit = 50, eventType } = req.query;

    const query = { user: userId };
    if (eventType) {
      query.eventType = eventType;
    }

    const activities = await ActivityEvent.find(query)
      .populate({
        path: 'lesson',
        populate: { path: 'course' }
      })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    const formattedActivities = activities.map(activity => ({
      id: activity._id,
      eventType: activity.eventType,
      lessonTitle: activity.lesson?.title || 'Unknown',
      courseTitle: activity.lesson?.course?.title || 'Unknown',
      timestamp: activity.timestamp,
      sessionSeconds: activity.sessionSeconds,
      score: activity.score
    }));

    res.json({
      success: true,
      data: {
        activities: formattedActivities,
        total: formattedActivities.length
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Export activity data as CSV
 * GET /api/activity/export
 */
exports.exportActivityData = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const activities = await ActivityEvent.find({ user: userId })
      .populate({
        path: 'lesson',
        populate: { path: 'course' }
      })
      .sort({ timestamp: 1 });

    // Generate CSV
    let csv = 'Date,Time,Event Type,Course,Lesson,Duration (minutes),Score\n';
    
    activities.forEach(activity => {
      const date = new Date(activity.timestamp);
      const dateStr = date.toLocaleDateString();
      const timeStr = date.toLocaleTimeString();
      const duration = Math.round(activity.sessionSeconds / 60);
      const score = activity.score !== null && activity.score !== undefined ? activity.score : '';
      
      csv += `${dateStr},${timeStr},${activity.eventType},`;
      csv += `"${activity.lesson?.course?.title || 'N/A'}",`;
      csv += `"${activity.lesson?.title || 'N/A'}",`;
      csv += `${duration},${score}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=activity-report.csv');
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
