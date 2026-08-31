const express = require('express');
const router = express.Router();
const predictionController = require('../controllers/predictionController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Disease Prediction
router.post('/disease', predictionController.getDiseasePrediction);

// Symptom Analysis
router.post('/symptoms', predictionController.analyzeSymptoms);

// Get Predictions
router.get('/', predictionController.getPredictions);
router.get('/summary', predictionController.getPredictionSummary);

module.exports = router;
