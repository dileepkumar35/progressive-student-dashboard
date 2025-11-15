const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const activityController = require('../controllers/activityController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

// Validation for activity recording
const recordActivityValidation = [
  body('lessonId')
    .notEmpty().withMessage('Lesson ID is required')
    .isMongoId().withMessage('Invalid lesson ID'),
  body('eventType')
    .notEmpty().withMessage('Event type is required')
    .isIn(['lesson_started', 'lesson_completed', 'study_session'])
    .withMessage('Invalid event type'),
  body('sessionSeconds')
    .optional()
    .isInt({ min: 0 }).withMessage('Session seconds must be a positive number'),
  body('score')
    .optional()
    .isFloat({ min: 0, max: 100 }).withMessage('Score must be between 0 and 100')
];

// Routes
router.post('/', authenticate, recordActivityValidation, validate, activityController.recordActivity);
router.get('/', authenticate, activityController.getActivityHistory);
router.get('/export', authenticate, activityController.exportActivityData);

module.exports = router;
