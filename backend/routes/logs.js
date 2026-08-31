const express = require('express');
const router = express.Router();
const dailyLogController = require('../controllers/dailyLogController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Daily Logs
router.post('/', dailyLogController.createDailyLog);
router.get('/', dailyLogController.getLogsByDateRange);
router.get('/today', dailyLogController.getTodayLog);
router.get('/streaks', dailyLogController.getStreaks);
router.get('/health-scores', dailyLogController.getHealthScores);
router.get('/:date', dailyLogController.getLogByDate);
router.put('/:id', dailyLogController.updateDailyLog);

module.exports = router;
