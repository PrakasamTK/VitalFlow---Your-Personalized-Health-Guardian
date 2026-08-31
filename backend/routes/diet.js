const express = require('express');
const router = express.Router();
const dietController = require('../controllers/dietController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Diet Plan
router.post('/generate', dietController.generateDietPlan);
router.get('/today', dietController.getTodayDietPlan);
router.get('/history', dietController.getDietPlanHistory);

module.exports = router;
