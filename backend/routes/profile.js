const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Health Profile
router.post('/health', profileController.upsertHealthProfile);
router.get('/health', profileController.getHealthProfile);

// Lifestyle Habits
router.post('/lifestyle', profileController.upsertLifestyleHabits);
router.get('/lifestyle', profileController.getLifestyleHabits);

// Food Habits
router.post('/food', profileController.upsertFoodHabits);
router.get('/food', profileController.getFoodHabits);

// Medical History
router.post('/medical', profileController.upsertMedicalHistory);
router.get('/medical', profileController.getMedicalHistory);

// Family History
router.post('/family', profileController.upsertFamilyHistory);
router.get('/family', profileController.getFamilyHistory);

// Complete Profile
router.get('/complete', profileController.getCompleteProfile);

module.exports = router;
