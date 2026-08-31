const mongoose = require('mongoose');

const medicalHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  existingDiseases: [{
    name: String,
    diagnosedDate: Date,
    status: {
      type: String,
      enum: ['active', 'managed', 'cured'],
      default: 'active'
    }
  }],
  medications: [{
    name: String,
    dosage: String,
    frequency: String,
    startDate: Date
  }],
  previousSurgeries: [{
    name: String,
    date: Date,
    hospital: String
  }],
  allergies: [{
    type: String,
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe'],
      default: 'mild'
    }
  }],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('MedicalHistory', medicalHistorySchema);
