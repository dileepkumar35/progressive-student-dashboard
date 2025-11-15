const ActivityEvent = require('../models/ActivityEvent');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const User = require('../models/User');
const mongoose = require('mongoose');

/**
 * Get dashboard data for student
 * GET /api/dashboard
 */
exports.getStudentDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get all courses with their lessons
    const courses = await Course.find().populate('lessons');

    // Get all activity events for the user
    const activityEvents = await ActivityEvent.find({ user: userId })
      .populate({
        path: 'lesson',
        populate: { path: 'course' }
      })
      .sort({ timestamp: -1 });

    // Calculate completed lessons
    const completedLessonIds = activityEvents
      .filter(event => event.eventType === 'lesson_completed')
      .map(event => event.lesson._id.toString());

    const uniqueCompletedLessons = [...new Set(completedLessonIds)];

    // Calculate total study time
    const totalStudyTime = activityEvents
      .filter(event => event.sessionSeconds > 0)
      .reduce((sum, event) => sum + event.sessionSeconds, 0);

    // Calculate progress per course
    const courseProgress = await Promise.all(courses.map(async (course) => {
      const courseLessons = await Lesson.find({ course: course._id });
      const totalLessons = courseLessons.length;

      if (totalLessons === 0) {
        return {
          courseId: course._id,
          courseTitle: course.title,
          totalLessons: 0,
          completedLessons: 0,
          percentComplete: 0,
          timeSpent: 0
        };
      }

      const completedInCourse = courseLessons.filter(lesson =>
        uniqueCompletedLessons.includes(lesson._id.toString())
      ).length;

      const timeSpentInCourse = activityEvents
        .filter(event => 
          event.lesson && 
          event.lesson.course && 
          event.lesson.course._id.toString() === course._id.toString() &&
          event.sessionSeconds > 0
        )
        .reduce((sum, event) => sum + event.sessionSeconds, 0);

      return {
        courseId: course._id,
        courseTitle: course.title,
        totalLessons,
        completedLessons: completedInCourse,
        percentComplete: Math.round((completedInCourse / totalLessons) * 100),
        timeSpent: timeSpentInCourse
      };
    }));

    // Get time-series data (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const timeSeriesData = await ActivityEvent.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          timestamp: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$timestamp' }
          },
          totalTime: { $sum: '$sessionSeconds' },
          completedLessons: {
            $sum: {
              $cond: [{ $eq: ['$eventType', 'lesson_completed'] }, 1, 0]
            }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get recent activity (last 10 events)
    const recentActivity = activityEvents.slice(0, 10).map(event => ({
      eventType: event.eventType,
      lessonTitle: event.lesson ? event.lesson.title : 'Unknown',
      courseTitle: event.lesson && event.lesson.course ? event.lesson.course.title : 'Unknown',
      timestamp: event.timestamp,
      sessionSeconds: event.sessionSeconds,
      score: event.score
    }));

    // Calculate adaptive recommendations
    const recommendations = await generateRecommendations(userId, courseProgress, activityEvents);

    res.json({
      success: true,
      data: {
        summary: {
          totalCourses: courses.length,
          completedLessons: uniqueCompletedLessons.length,
          totalStudyTime: Math.round(totalStudyTime / 60), // Convert to minutes
          averageProgress: Math.round(
            courseProgress.reduce((sum, c) => sum + c.percentComplete, 0) / courses.length
          )
        },
        courseProgress,
        timeSeriesData: timeSeriesData.map(item => ({
          date: item._id,
          studyTime: Math.round(item.totalTime / 60), // minutes
          completedLessons: item.completedLessons
        })),
        recentActivity,
        recommendations
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get mentor dashboard with roster and class metrics
 * GET /api/dashboard/mentor
 */
exports.getMentorDashboard = async (req, res, next) => {
  try {
    // Get all students
    const students = await User.find({ role: 'student' }).select('-password');

    // Get all courses
    const courses = await Course.find();

    // Get activity data for all students
    const studentMetrics = await Promise.all(students.map(async (student) => {
      const activityEvents = await ActivityEvent.find({ user: student._id })
        .populate('lesson')
        .sort({ timestamp: -1 });

      const completedLessons = activityEvents
        .filter(event => event.eventType === 'lesson_completed')
        .map(event => event.lesson?._id.toString())
        .filter((id, index, arr) => arr.indexOf(id) === index).length;

      const totalStudyTime = activityEvents
        .filter(event => event.sessionSeconds > 0)
        .reduce((sum, event) => sum + event.sessionSeconds, 0);

      const lastActivity = activityEvents.length > 0 ? activityEvents[0].timestamp : null;

      return {
        studentId: student._id,
        studentName: student.name,
        studentEmail: student.email,
        completedLessons,
        totalStudyTime: Math.round(totalStudyTime / 60),
        lastActivity,
        isActive: lastActivity && (new Date() - new Date(lastActivity)) < 7 * 24 * 60 * 60 * 1000
      };
    }));

    // Calculate class-wide metrics
    const totalStudents = students.length;
    const activeStudents = studentMetrics.filter(s => s.isActive).length;
    const avgCompletedLessons = Math.round(
      studentMetrics.reduce((sum, s) => sum + s.completedLessons, 0) / totalStudents
    );
    const avgStudyTime = Math.round(
      studentMetrics.reduce((sum, s) => sum + s.totalStudyTime, 0) / totalStudents
    );

    // Get overall progress distribution
    const progressDistribution = await ActivityEvent.aggregate([
      { $match: { eventType: 'lesson_completed' } },
      {
        $lookup: {
          from: 'lessons',
          localField: 'lesson',
          foreignField: '_id',
          as: 'lessonData'
        }
      },
      { $unwind: '$lessonData' },
      {
        $group: {
          _id: '$lessonData.course',
          completions: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'courses',
          localField: '_id',
          foreignField: '_id',
          as: 'courseData'
        }
      },
      { $unwind: '$courseData' },
      {
        $project: {
          courseTitle: '$courseData.title',
          completions: 1
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        classMetrics: {
          totalStudents,
          activeStudents,
          inactiveStudents: totalStudents - activeStudents,
          avgCompletedLessons,
          avgStudyTime,
          totalCourses: courses.length
        },
        studentRoster: studentMetrics.sort((a, b) => b.completedLessons - a.completedLessons),
        progressDistribution
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get individual student timeline for mentor
 * GET /api/dashboard/mentor/student/:studentId
 */
exports.getStudentTimeline = async (req, res, next) => {
  try {
    const { studentId } = req.params;

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const activityEvents = await ActivityEvent.find({ user: studentId })
      .populate({
        path: 'lesson',
        populate: { path: 'course' }
      })
      .sort({ timestamp: -1 })
      .limit(100);

    const timeline = activityEvents.map(event => ({
      eventType: event.eventType,
      lessonTitle: event.lesson?.title || 'Unknown',
      courseTitle: event.lesson?.course?.title || 'Unknown',
      timestamp: event.timestamp,
      sessionSeconds: event.sessionSeconds,
      score: event.score
    }));

    res.json({
      success: true,
      data: {
        student: {
          id: student._id,
          name: student.name,
          email: student.email
        },
        timeline
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Generate adaptive recommendations based on user activity
 */
async function generateRecommendations(userId, courseProgress, activityEvents) {
  const recommendations = [];

  // Check for low-performing courses
  for (const course of courseProgress) {
    if (course.percentComplete > 0 && course.percentComplete < 70) {
      recommendations.push({
        type: 'improve',
        priority: 'high',
        message: `Consider reviewing ${course.courseTitle} - current progress is ${course.percentComplete}%`,
        courseId: course.courseId
      });
    }
  }

  // Check for inactivity
  const lastActivity = activityEvents[0];
  if (lastActivity) {
    const daysSinceLastActivity = Math.floor(
      (new Date() - new Date(lastActivity.timestamp)) / (1000 * 60 * 60 * 24)
    );

    if (daysSinceLastActivity > 7) {
      recommendations.push({
        type: 'engagement',
        priority: 'high',
        message: `You haven't studied in ${daysSinceLastActivity} days. Keep the momentum going!`
      });
    }
  }

  // Find courses not started
  const notStartedCourses = courseProgress.filter(c => c.completedLessons === 0);
  if (notStartedCourses.length > 0) {
    recommendations.push({
      type: 'new_course',
      priority: 'medium',
      message: `Start learning ${notStartedCourses[0].courseTitle} to expand your knowledge`,
      courseId: notStartedCourses[0].courseId
    });
  }

  // Celebrate achievements
  const completedCourses = courseProgress.filter(c => c.percentComplete === 100);
  if (completedCourses.length > 0) {
    recommendations.push({
      type: 'achievement',
      priority: 'low',
      message: `Congratulations on completing ${completedCourses.length} course(s)!`
    });
  }

  return recommendations.slice(0, 5); // Return top 5 recommendations
}

module.exports = exports;
