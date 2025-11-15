const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const courseController = require('../controllers/courseController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

// Validation for course creation
const createCourseValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Course title is required'),
  body('description')
    .trim()
    .notEmpty().withMessage('Course description is required'),
  body('difficulty')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid difficulty level')
];

// Routes - all users can view courses
router.get('/', authenticate, courseController.getAllCourses);
router.get('/:id', authenticate, courseController.getCourseById);

// Only mentors can create courses (admin feature)
router.post('/', authenticate, authorize('mentor'), createCourseValidation, validate, courseController.createCourse);

module.exports = router;
