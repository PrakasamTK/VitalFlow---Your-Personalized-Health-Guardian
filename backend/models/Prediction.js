const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['diabetes', 'heart_disease', 'obesity', 'sleep_disorder', 'symptom_analysis'],
    required: true
  },
  riskLevel: {
    type: String,
    enum: ['low', 'moderate', 'high', 'very high']
  },
  riskScore: {
    type: Number,
    min: 0,
    max: 100
  },
  probability: {
    type: Number,
    min: 0,
    max: 100
  },
  factors: [{
    name: String,
    impact: String,
    value: mongoose.Schema.Types.Mixed
  }],
  recommendations: [String],
  possibleConditions: [{
    name: String,
    probability: Number
  }],
  inputData: {
    type: mongoose.Schema.Types.Mixed
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

predictionSchema.index({ userId: 1, type: 1, createdAt: -1 });

module.exports = mongoose.model('Prediction', predictionSchema);
