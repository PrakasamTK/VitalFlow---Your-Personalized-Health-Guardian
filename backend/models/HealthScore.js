const mongoose = require('mongoose');

const healthScoreSchema = new mongoose.Schema({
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
  sleepScore: {
    type: Number,
    min: 0,
    max: 25,
    default: 0
  },
  dietScore: {
    type: Number,
    min: 0,
    max: 25,
    default: 0
  },
  exerciseScore: {
    type: Number,
    min: 0,
    max: 25,
    default: 0
  },
  symptomsScore: {
    type: Number,
    min: 0,
    max: 25,
    default: 0
  },
  totalScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  breakdown: {
    sleepDetails: String,
    dietDetails: String,
    exerciseDetails: String,
    symptomsDetails: String
  },
  trend: {
    type: String,
    enum: ['improving', 'stable', 'declining']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate total score before saving
healthScoreSchema.pre('save', function(next) {
  this.totalScore = this.sleepScore + this.dietScore + this.exerciseScore + this.symptomsScore;
  next();
});

healthScoreSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('HealthScore', healthScoreSchema);
