const Course = require('../models/Course');
const Lesson = require('../models/Lesson');

/**
 * Get all courses
 * GET /api/courses
 */
exports.getAllCourses = async (req, res, next) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });

    // Get lesson count for each course
    const coursesWithLessonCount = await Promise.all(
      courses.map(async (course) => {
        const lessonCount = await Lesson.countDocuments({ course: course._id });
        return {
          ...course.toObject(),
          lessonCount
        };
      })
    );

    res.json({
      success: true,
      data: {
        courses: coursesWithLessonCount
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single course with lessons
 * GET /api/courses/:id
 */
exports.getCourseById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const lessons = await Lesson.find({ course: id }).sort({ order: 1 });

    res.json({
      success: true,
      data: {
        course: {
          ...course.toObject(),
          lessons
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new course (Admin only)
 * POST /api/courses
 */
exports.createCourse = async (req, res, next) => {
  try {
    const { title, description, difficulty, topics, estimatedDuration } = req.body;

    const course = await Course.create({
      title,
      description,
      difficulty,
      topics,
      estimatedDuration
    });

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: { course }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
