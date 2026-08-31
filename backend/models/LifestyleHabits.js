const mongoose = require('mongoose');

const lifestyleHabitsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  sleepDuration: {
    type: Number,
    min: 0,
    max: 24,
    default: 7
  },
  sleepHours: {
    type: Number,
    min: 0,
    max: 24,
    default: 7
  },
  exerciseFrequency: {
    type: String,
    enum: ['never', 'rarely', '1-2 times/week', '3-4 times/week', 'daily', 'sedentary', 'light', 'moderate', 'active', 'athlete'],
    default: 'moderate'
  },
  waterIntake: {
    type: Number,
    min: 0,
    max: 20,
    default: 8
  },
  stressLevel: {
    type: String,
    enum: ['low', 'moderate', 'high', 'very high'],
    default: 'moderate'
  },
  screenTime: {
    type: Number,
    min: 0,
    max: 24,
    default: 4
  },
  smokingHabit: {
    type: String,
    enum: ['never', 'former', 'occasional', 'regular'],
    default: 'never'
  },
  smokingStatus: {
    type: String,
    enum: ['never', 'former', 'occasional', 'regular'],
    default: 'never'
  },
  alcoholConsumption: {
    type: String,
    enum: ['never', 'none', 'occasional', 'moderate', 'heavy'],
    default: 'none'
  },
  occupation: {
    type: String,
    default: ''
  },
  workStyle: {
    type: String,
    enum: ['sedentary', 'light', 'moderate', 'active'],
    default: 'sedentary'
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('LifestyleHabits', lifestyleHabitsSchema);
