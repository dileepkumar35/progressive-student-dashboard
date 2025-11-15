const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');

// Student dashboard
router.get('/', authenticate, authorize('student'), dashboardController.getStudentDashboard);

// Mentor dashboard
router.get('/mentor', authenticate, authorize('mentor'), dashboardController.getMentorDashboard);

// Mentor - view individual student timeline
router.get('/mentor/student/:studentId', authenticate, authorize('mentor'), dashboardController.getStudentTimeline);

module.exports = router;
