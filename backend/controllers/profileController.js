const { HealthProfile, LifestyleHabits, FoodHabits, MedicalHistory, FamilyHistory, User } = require('../models');

// @desc    Create/Update health profile
// @route   POST /api/profile/health
exports.upsertHealthProfile = async (req, res) => {
  try {
    const { dateOfBirth, age, gender, height, weight, bloodType, bloodGroup } = req.body;
    
    let profile = await HealthProfile.findOne({ userId: req.userId });
    
    if (profile) {
      if (dateOfBirth) profile.dateOfBirth = dateOfBirth;
      if (age) profile.age = age;
      profile.gender = gender;
      profile.height = height;
      profile.weight = weight;
      if (bloodType) profile.bloodType = bloodType;
      if (bloodGroup) profile.bloodGroup = bloodGroup;
      await profile.save();
    } else {
      profile = new HealthProfile({
        userId: req.userId,
        dateOfBirth,
        age,
        gender,
        height,
        weight,
        bloodType,
        bloodGroup
      });
      await profile.save();
    }

    res.json({ success: true, profile });
  } catch (error) {
    console.error('Health profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get health profile
// @route   GET /api/profile/health
exports.getHealthProfile = async (req, res) => {
  try {
    const profile = await HealthProfile.findOne({ userId: req.userId });
    res.json({ success: true, profile });
  } catch (error) {
    console.error('Get health profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create/Update lifestyle habits
// @route   POST /api/profile/lifestyle
exports.upsertLifestyleHabits = async (req, res) => {
  try {
    const data = { ...req.body, userId: req.userId, updatedAt: new Date() };
    
    const habits = await LifestyleHabits.findOneAndUpdate(
      { userId: req.userId },
      data,
      { new: true, upsert: true }
    );

    res.json({ success: true, habits });
  } catch (error) {
    console.error('Lifestyle habits error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get lifestyle habits
// @route   GET /api/profile/lifestyle
exports.getLifestyleHabits = async (req, res) => {
  try {
    const habits = await LifestyleHabits.findOne({ userId: req.userId });
    res.json({ success: true, habits });
  } catch (error) {
    console.error('Get lifestyle habits error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create/Update food habits
// @route   POST /api/profile/food
exports.upsertFoodHabits = async (req, res) => {
  try {
    const data = { ...req.body, userId: req.userId, updatedAt: new Date() };
    
    const habits = await FoodHabits.findOneAndUpdate(
      { userId: req.userId },
      data,
      { new: true, upsert: true }
    );

    res.json({ success: true, habits });
  } catch (error) {
    console.error('Food habits error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get food habits
// @route   GET /api/profile/food
exports.getFoodHabits = async (req, res) => {
  try {
    const habits = await FoodHabits.findOne({ userId: req.userId });
    res.json({ success: true, habits });
  } catch (error) {
    console.error('Get food habits error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create/Update medical history
// @route   POST /api/profile/medical
exports.upsertMedicalHistory = async (req, res) => {
  try {
    const data = { ...req.body, userId: req.userId, updatedAt: new Date() };
    
    const history = await MedicalHistory.findOneAndUpdate(
      { userId: req.userId },
      data,
      { new: true, upsert: true }
    );

    res.json({ success: true, history });
  } catch (error) {
    console.error('Medical history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get medical history
// @route   GET /api/profile/medical
exports.getMedicalHistory = async (req, res) => {
  try {
    const history = await MedicalHistory.findOne({ userId: req.userId });
    res.json({ success: true, history });
  } catch (error) {
    console.error('Get medical history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create/Update family history
// @route   POST /api/profile/family
exports.upsertFamilyHistory = async (req, res) => {
  try {
    const data = { ...req.body, userId: req.userId, updatedAt: new Date() };
    
    const history = await FamilyHistory.findOneAndUpdate(
      { userId: req.userId },
      data,
      { new: true, upsert: true }
    );

    // Mark onboarding as complete
    await User.findByIdAndUpdate(req.userId, { onboardingComplete: true });

    res.json({ success: true, history, onboardingComplete: true });
  } catch (error) {
    console.error('Family history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get family history
// @route   GET /api/profile/family
exports.getFamilyHistory = async (req, res) => {
  try {
    const history = await FamilyHistory.findOne({ userId: req.userId });
    res.json({ success: true, history });
  } catch (error) {
    console.error('Get family history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get complete profile
// @route   GET /api/profile/complete
exports.getCompleteProfile = async (req, res) => {
  try {
    const [healthProfile, lifestyleHabits, foodHabits, medicalHistory, familyHistory] = await Promise.all([
      HealthProfile.findOne({ userId: req.userId }),
      LifestyleHabits.findOne({ userId: req.userId }),
      FoodHabits.findOne({ userId: req.userId }),
      MedicalHistory.findOne({ userId: req.userId }),
      FamilyHistory.findOne({ userId: req.userId })
    ]);

    res.json({
      success: true,
      profile: {
        health: healthProfile,
        lifestyle: lifestyleHabits,
        food: foodHabits,
        medical: medicalHistory,
        family: familyHistory
      }
    });
  } catch (error) {
    console.error('Get complete profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
