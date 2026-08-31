const mongoose = require('mongoose');

const dietPlanSchema = new mongoose.Schema({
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
  targetCalories: {
    type: Number,
    default: 2000
  },
  meals: {
    breakfast: {
      items: [String],
      calories: Number,
      time: String,
      nutrients: {
        protein: Number,
        carbs: Number,
        fat: Number,
        fiber: Number
      }
    },
    morningSnack: {
      items: [String],
      calories: Number,
      time: String
    },
    lunch: {
      items: [String],
      calories: Number,
      time: String,
      nutrients: {
        protein: Number,
        carbs: Number,
        fat: Number,
        fiber: Number
      }
    },
    eveningSnack: {
      items: [String],
      calories: Number,
      time: String
    },
    dinner: {
      items: [String],
      calories: Number,
      time: String,
      nutrients: {
        protein: Number,
        carbs: Number,
        fat: Number,
        fiber: Number
      }
    }
  },
  foodsToAvoid: [String],
  healthTips: [String],
  basedOn: {
    bmi: Number,
    age: Number,
    healthConditions: [String],
    dietType: String,
    riskFactors: [String]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

dietPlanSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('DietPlan', dietPlanSchema);
