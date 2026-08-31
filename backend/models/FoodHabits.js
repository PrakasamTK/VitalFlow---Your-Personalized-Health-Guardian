const mongoose = require('mongoose');

const foodHabitsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  dietType: {
    type: String,
    enum: ['vegetarian', 'non-vegetarian', 'vegan', 'eggetarian', 'pescatarian'],
    default: 'non-vegetarian'
  },
  junkFoodFrequency: {
    type: String,
    enum: ['never', 'rarely', 'weekly', '2-3 times/week', 'daily'],
    default: 'weekly'
  },
  sugarIntake: {
    type: String,
    enum: ['low', 'moderate', 'high'],
    default: 'moderate'
  },
  oilConsumption: {
    type: String,
    enum: ['low', 'moderate', 'high'],
    default: 'moderate'
  },
  waterIntake: {
    type: Number,
    min: 0,
    max: 20,
    default: 8
  },
  caffeineIntake: {
    type: String,
    enum: ['none', 'low', 'moderate', 'high'],
    default: 'moderate'
  },
  snackingHabit: {
    type: String,
    enum: ['never', 'sometimes', 'often', 'always'],
    default: 'sometimes'
  },
  foodAllergies: [{
    type: String
  }],
  cuisinePreferences: [{
    type: String
  }],
  mealTimings: {
    breakfast: {
      type: String,
      default: '8:00 AM'
    },
    lunch: {
      type: String,
      default: '1:00 PM'
    },
    dinner: {
      type: String,
      default: '8:00 PM'
    }
  },
  mealsPerDay: {
    type: Number,
    min: 1,
    max: 6,
    default: 3
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('FoodHabits', foodHabitsSchema);
