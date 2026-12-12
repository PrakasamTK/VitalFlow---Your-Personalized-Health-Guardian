const axios = require('axios');
const { Prediction, HealthProfile, LifestyleHabits, FoodHabits, MedicalHistory, FamilyHistory } = require('../models');

const { parseBoundedInt } = require('../utils/validation');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';

const DISEASE_TYPES = ['diabetes', 'heart_disease', 'obesity', 'sleep_disorder'];
const PREDICTION_TYPES = [...DISEASE_TYPES, 'symptom_analysis'];
const MAX_SYMPTOMS = 50;

// @desc    Get disease risk prediction
// @route   POST /api/predictions/disease
exports.getDiseasePrediction = async (req, res) => {
  try {
    const { diseaseType } = req.body; // diabetes, heart_disease, obesity, sleep_disorder

    if (!DISEASE_TYPES.includes(diseaseType)) {
      return res.status(400).json({
        message: `diseaseType must be one of: ${DISEASE_TYPES.join(', ')}`
      });
    }

    // Gather all user data
    const [healthProfile, lifestyleHabits, foodHabits, medicalHistory, familyHistory] = await Promise.all([
      HealthProfile.findOne({ userId: req.userId }),
      LifestyleHabits.findOne({ userId: req.userId }),
      FoodHabits.findOne({ userId: req.userId }),
      MedicalHistory.findOne({ userId: req.userId }),
      FamilyHistory.findOne({ userId: req.userId })
    ]);

    if (!healthProfile) {
      return res.status(400).json({ message: 'Please complete your health profile first' });
    }

    // Prepare data for ML service
    const inputData = {
      age: healthProfile.age,
      gender: healthProfile.gender,
      bmi: healthProfile.bmi,
      height: healthProfile.height,
      weight: healthProfile.weight,
      sleepDuration: lifestyleHabits?.sleepDuration || 7,
      exerciseFrequency: lifestyleHabits?.exerciseFrequency || 'rarely',
      stressLevel: lifestyleHabits?.stressLevel || 'moderate',
      smokingHabit: lifestyleHabits?.smokingHabit || 'never',
      alcoholConsumption: lifestyleHabits?.alcoholConsumption || 'never',
      dietType: foodHabits?.dietType || 'non-vegetarian',
      junkFoodFrequency: foodHabits?.junkFoodFrequency || 'weekly',
      sugarIntake: foodHabits?.sugarIntake || 'moderate',
      // FamilyHistory stores each condition as a Boolean
      familyDiabetes: familyHistory?.diabetes === true,
      familyHeartDisease: familyHistory?.heartDisease === true,
      familyHypertension: familyHistory?.hypertension === true,
      diseaseType
    };

    let prediction;
    
    try {
      // Call ML service
      const response = await axios.post(`${ML_SERVICE_URL}/predict/disease`, inputData);
      prediction = response.data;
    } catch (mlError) {
      // Fallback to rule-based prediction if ML service is unavailable
      prediction = generateRuleBasedPrediction(inputData, diseaseType);
    }

    // Save prediction
    const savedPrediction = new Prediction({
      userId: req.userId,
      type: diseaseType,
      riskLevel: prediction.riskLevel,
      riskScore: prediction.riskScore,
      probability: prediction.probability,
      factors: prediction.factors,
      recommendations: prediction.recommendations,
      inputData
    });
    await savedPrediction.save();

    res.json({ success: true, prediction: savedPrediction });
  } catch (error) {
    console.error('Disease prediction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Analyze symptoms
// @route   POST /api/predictions/symptoms
exports.analyzeSymptoms = async (req, res) => {
  try {
    const { symptoms } = req.body; // Array of symptoms

    if (!Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({ message: 'Please provide symptoms' });
    }

    if (symptoms.length > MAX_SYMPTOMS) {
      return res.status(400).json({ message: `A maximum of ${MAX_SYMPTOMS} symptoms is allowed` });
    }

    if (!symptoms.every(s => typeof s === 'string' && s.trim() !== '')) {
      return res.status(400).json({ message: 'Each symptom must be a non-empty string' });
    }

    const healthProfile = await HealthProfile.findOne({ userId: req.userId });

    const inputData = {
      symptoms,
      age: healthProfile?.age || 30,
      gender: healthProfile?.gender || 'male'
    };

    let prediction;

    try {
      // Call ML service
      const response = await axios.post(`${ML_SERVICE_URL}/predict/symptoms`, inputData);
      prediction = response.data;
    } catch (mlError) {
      // Fallback to rule-based symptom analysis
      prediction = generateSymptomAnalysis(symptoms);
    }

    // Save prediction
    const savedPrediction = new Prediction({
      userId: req.userId,
      type: 'symptom_analysis',
      possibleConditions: prediction.possibleConditions,
      recommendations: prediction.recommendations,
      inputData
    });
    await savedPrediction.save();

    res.json({ success: true, prediction: savedPrediction });
  } catch (error) {
    console.error('Symptom analysis error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all predictions for user
// @route   GET /api/predictions
exports.getPredictions = async (req, res) => {
  try {
    const { type } = req.query;
    const limit = parseBoundedInt(req.query.limit, { defaultValue: 10, min: 1, max: 100 });
    
    const query = { userId: req.userId };
    if (type !== undefined) {
      // Reject non-string values such as ?type[$ne]=x (query operator injection)
      if (typeof type !== 'string' || !PREDICTION_TYPES.includes(type)) {
        return res.status(400).json({
          message: `type must be one of: ${PREDICTION_TYPES.join(', ')}`
        });
      }
      query.type = type;
    }

    const predictions = await Prediction.find(query)
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json({ success: true, predictions });
  } catch (error) {
    console.error('Get predictions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get latest predictions summary
// @route   GET /api/predictions/summary
exports.getPredictionSummary = async (req, res) => {
  try {
    const latestPredictions = await Promise.all(
      DISEASE_TYPES.map(type =>
        Prediction.findOne({ userId: req.userId, type })
          .sort({ createdAt: -1 })
          .select('type riskLevel riskScore probability createdAt')
      )
    );

    const summary = latestPredictions.filter(p => p !== null);

    res.json({ success: true, summary });
  } catch (error) {
    console.error('Get prediction summary error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Rule-based prediction fallback
function generateRuleBasedPrediction(data, diseaseType) {
  let riskScore = 0;
  const factors = [];
  const recommendations = [];

  // Common risk factors
  if (data.bmi > 30) {
    riskScore += 20;
    factors.push({ name: 'BMI', impact: 'high', value: data.bmi });
    recommendations.push('Consider a weight management program');
  } else if (data.bmi > 25) {
    riskScore += 10;
    factors.push({ name: 'BMI', impact: 'moderate', value: data.bmi });
  }

  if (data.smokingHabit === 'regular') {
    riskScore += 15;
    factors.push({ name: 'Smoking', impact: 'high', value: 'Regular smoker' });
    recommendations.push('Consider smoking cessation programs');
  }

  if (data.exerciseFrequency === 'never' || data.exerciseFrequency === 'rarely') {
    riskScore += 10;
    factors.push({ name: 'Exercise', impact: 'moderate', value: data.exerciseFrequency });
    recommendations.push('Increase physical activity to at least 150 minutes per week');
  }

  if (data.stressLevel === 'high' || data.stressLevel === 'very high') {
    riskScore += 10;
    factors.push({ name: 'Stress', impact: 'moderate', value: data.stressLevel });
    recommendations.push('Practice stress management techniques like meditation');
  }

  // Disease-specific factors
  switch (diseaseType) {
    case 'diabetes':
      if (data.familyDiabetes) {
        riskScore += 15;
        factors.push({ name: 'Family History', impact: 'high', value: 'Diabetes in family' });
      }
      if (data.sugarIntake === 'high') {
        riskScore += 10;
        factors.push({ name: 'Sugar Intake', impact: 'moderate', value: 'High' });
        recommendations.push('Reduce sugar consumption');
      }
      if (data.age > 45) {
        riskScore += 10;
        factors.push({ name: 'Age', impact: 'moderate', value: data.age });
      }
      break;

    case 'heart_disease':
      if (data.familyHeartDisease) {
        riskScore += 15;
        factors.push({ name: 'Family History', impact: 'high', value: 'Heart disease in family' });
      }
      if (data.familyHypertension) {
        riskScore += 10;
        factors.push({ name: 'Family History', impact: 'moderate', value: 'Hypertension in family' });
      }
      if (data.alcoholConsumption === 'heavy') {
        riskScore += 10;
        factors.push({ name: 'Alcohol', impact: 'moderate', value: 'Heavy consumption' });
        recommendations.push('Reduce alcohol consumption');
      }
      break;

    case 'obesity':
      if (data.junkFoodFrequency === 'daily' || data.junkFoodFrequency === '2-3 times/week') {
        riskScore += 15;
        factors.push({ name: 'Junk Food', impact: 'high', value: data.junkFoodFrequency });
        recommendations.push('Reduce junk food consumption');
      }
      break;

    case 'sleep_disorder':
      if (data.sleepDuration < 6 || data.sleepDuration > 9) {
        riskScore += 15;
        factors.push({ name: 'Sleep Duration', impact: 'high', value: `${data.sleepDuration} hours` });
        recommendations.push('Aim for 7-9 hours of sleep per night');
      }
      if (data.stressLevel === 'high' || data.stressLevel === 'very high') {
        riskScore += 10;
      }
      break;
  }

  // Normalize score
  riskScore = Math.min(100, riskScore);

  // Determine risk level
  let riskLevel;
  if (riskScore < 25) riskLevel = 'low';
  else if (riskScore < 50) riskLevel = 'moderate';
  else if (riskScore < 75) riskLevel = 'high';
  else riskLevel = 'very high';

  // Add general recommendations
  if (recommendations.length === 0) {
    recommendations.push('Maintain a balanced diet');
    recommendations.push('Stay physically active');
    recommendations.push('Get regular health check-ups');
  }

  return {
    riskLevel,
    riskScore,
    probability: riskScore,
    factors,
    recommendations
  };
}

// Symptom analysis fallback
function generateSymptomAnalysis(symptoms) {
  const symptomConditions = {
    'fever': ['Flu', 'Viral Infection', 'COVID-19', 'Bacterial Infection'],
    'headache': ['Tension Headache', 'Migraine', 'Dehydration', 'Stress'],
    'chest pain': ['Muscle Strain', 'Acid Reflux', 'Anxiety', 'Cardiac Issues'],
    'fatigue': ['Sleep Deprivation', 'Anemia', 'Thyroid Issues', 'Stress Fatigue'],
    'dizziness': ['Low Blood Pressure', 'Dehydration', 'Inner Ear Issues', 'Anemia'],
    'breathing issues': ['Asthma', 'Anxiety', 'Respiratory Infection', 'Allergies'],
    'cough': ['Common Cold', 'Allergies', 'Bronchitis', 'Acid Reflux'],
    'nausea': ['Food Poisoning', 'Gastritis', 'Migraine', 'Anxiety'],
    'body ache': ['Flu', 'Viral Infection', 'Fibromyalgia', 'Over Exertion'],
    'sore throat': ['Common Cold', 'Strep Throat', 'Allergies', 'Acid Reflux']
  };

  const conditionScores = {};

  symptoms.forEach(symptom => {
    const normalizedSymptom = symptom.toLowerCase();
    const conditions = symptomConditions[normalizedSymptom] || ['General Illness'];
    
    conditions.forEach((condition, index) => {
      const score = 30 - (index * 5);
      conditionScores[condition] = (conditionScores[condition] || 0) + score;
    });
  });

  // Sort by score and get top conditions
  const sortedConditions = Object.entries(conditionScores)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const totalScore = sortedConditions.reduce((sum, [, score]) => sum + score, 0);

  const possibleConditions = sortedConditions.map(([name, score]) => ({
    name,
    probability: Math.round((score / totalScore) * 100)
  }));

  const recommendations = [
    'Consult a healthcare professional for accurate diagnosis',
    'Rest and stay hydrated',
    'Monitor your symptoms and note any changes',
    'Avoid self-medication without professional advice'
  ];

  return {
    possibleConditions,
    recommendations
  };
}
