const mongoose = require('mongoose');

const familyHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  diabetes: {
    type: Boolean,
    default: false
  },
  heartDisease: {
    type: Boolean,
    default: false
  },
  hypertension: {
    type: Boolean,
    default: false
  },
  cancer: {
    type: Boolean,
    default: false
  },
  thyroid: {
    type: Boolean,
    default: false
  },
  obesity: {
    type: Boolean,
    default: false
  },
  mentalHealth: {
    type: Boolean,
    default: false
  },
  otherConditions: [{
    name: String,
    relation: [String]
  }],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('FamilyHistory', familyHistorySchema);
