const mongoose = require('mongoose');

const dailyLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  sleepHours: {
    type: Number,
    min: 0,
    max: 24
  },
  sleepQuality: {
    type: String,
    enum: ['poor', 'fair', 'good', 'excellent']
  },
  meals: [{
    type: {
      type: String,
      enum: ['breakfast', 'lunch', 'dinner', 'snack']
    },
    description: String,
    calories: Number,
    time: String
  }],
  exercise: {
    type: {
      type: String,
      enum: ['none', 'walking', 'running', 'gym', 'yoga', 'sports', 'other']
    },
    duration: Number,
    intensity: {
      type: String,
      enum: ['low', 'moderate', 'high']
    }
  },
  waterIntake: {
    type: Number,
    min: 0,
    max: 20
  },
  mood: {
    type: String,
    enum: ['very bad', 'bad', 'neutral', 'good', 'excellent']
  },
  symptoms: [{
    name: String,
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe']
    }
  }],
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for efficient querying
dailyLogSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('DailyLog', dailyLogSchema);
