const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const enrollmentController = require('../controllers/enrollmentController');

// All routes require authentication
router.use(authenticate);

// Student-only routes
router.post('/', authorize('student'), enrollmentController.enrollInCourse);
router.get('/', authorize('student'), enrollmentController.getMyEnrollments);
router.get('/stats', authorize('student'), enrollmentController.getEnrollmentStats);
router.get('/:id', authorize('student'), enrollmentController.getEnrollmentById);
router.put('/:id/status', authorize('student'), enrollmentController.updateEnrollmentStatus);
router.post('/:id/complete-lesson', authorize('student'), enrollmentController.completeLesson);
router.post('/:id/review', authorize('student'), enrollmentController.submitReview);
router.post('/:id/track-time', authorize('student'), enrollmentController.trackStudyTime);

module.exports = router;
