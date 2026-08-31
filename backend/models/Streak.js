const mongoose = require('mongoose');

const streakSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  sleepStreak: {
    current: { type: Number, default: 0 },
    best: { type: Number, default: 0 },
    lastUpdated: Date
  },
  exerciseStreak: {
    current: { type: Number, default: 0 },
    best: { type: Number, default: 0 },
    lastUpdated: Date
  },
  healthyEatingStreak: {
    current: { type: Number, default: 0 },
    best: { type: Number, default: 0 },
    lastUpdated: Date
  },
  hydrationStreak: {
    current: { type: Number, default: 0 },
    best: { type: Number, default: 0 },
    lastUpdated: Date
  },
  loggingStreak: {
    current: { type: Number, default: 0 },
    best: { type: Number, default: 0 },
    lastUpdated: Date
  },
  totalPoints: {
    type: Number,
    default: 0
  },
  badges: [{
    name: String,
    earnedAt: Date,
    description: String
  }],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Streak', streakSchema);
