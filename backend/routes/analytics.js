const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Analytics
router.get('/dashboard', analyticsController.getDashboardAnalytics);
router.get('/trends', analyticsController.getHealthTrends);
router.get('/weekly-report', analyticsController.getWeeklyReport);

module.exports = router;
