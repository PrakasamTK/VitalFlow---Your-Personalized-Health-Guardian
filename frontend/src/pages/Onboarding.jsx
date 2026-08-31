import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiUser, FiActivity, FiHeart, FiUsers, FiCheck, FiArrowRight, FiArrowLeft } from 'react-icons/fi';

const Onboarding = () => {
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    // Health Profile
    dateOfBirth: '',
    gender: '',
    height: '',
    weight: '',
    bloodType: '',
    
    // Lifestyle
    smokingStatus: 'never',
    alcoholConsumption: 'none',
    exerciseFrequency: 'moderate',
    sleepHours: 7,
    stressLevel: 'moderate',
    occupation: '',
    workStyle: 'sedentary',
    
    // Food Habits
    dietType: 'non-vegetarian',
    mealsPerDay: 3,
    waterIntake: 8,
    caffeineIntake: 'moderate',
    snackingHabit: 'sometimes',
    foodAllergies: [],
    cuisinePreferences: [],
    
    // Medical History
    existingConditions: [],
    currentMedications: [],
    pastSurgeries: [],
    allergies: [],
    
    // Family History
    diabetesHistory: false,
    heartDiseaseHistory: false,
    cancerHistory: false,
    hypertensionHistory: false,
    obesityHistory: false,
    mentalHealthHistory: false
  });

  const steps = [
    { id: 'health', title: 'Health Profile', icon: FiUser, description: 'Basic health information' },
    { id: 'lifestyle', title: 'Lifestyle', icon: FiActivity, description: 'Daily habits and activities' },
    { id: 'food', title: 'Food Habits', icon: FiHeart, description: 'Dietary preferences' },
    { id: 'family', title: 'Family History', icon: FiUsers, description: 'Genetic risk factors' }
  ];

  const foodAllergyOptions = ['Dairy', 'Gluten', 'Nuts', 'Seafood', 'Eggs', 'Soy', 'None'];
  const cuisineOptions = ['Indian', 'Chinese', 'Italian', 'Mexican', 'Japanese', 'Mediterranean', 'American'];
  const conditionOptions = ['Diabetes', 'Hypertension', 'Heart Disease', 'Asthma', 'Thyroid', 'PCOS/PCOD', 'None'];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleArrayToggle = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }));
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Save health profile
      await profileAPI.upsertHealthProfile({
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        height: parseFloat(formData.height),
        weight: parseFloat(formData.weight),
        bloodType: formData.bloodType
      });

      // Save lifestyle
      await profileAPI.upsertLifestyleHabits({
        smokingStatus: formData.smokingStatus,
        alcoholConsumption: formData.alcoholConsumption,
        exerciseFrequency: formData.exerciseFrequency,
        sleepHours: formData.sleepHours,
        stressLevel: formData.stressLevel,
        occupation: formData.occupation,
        workStyle: formData.workStyle
      });

      // Save food habits
      await profileAPI.upsertFoodHabits({
        dietType: formData.dietType,
        mealsPerDay: formData.mealsPerDay,
        waterIntake: formData.waterIntake,
        caffeineIntake: formData.caffeineIntake,
        snackingHabit: formData.snackingHabit,
        foodAllergies: formData.foodAllergies.filter(a => a !== 'None'),
        cuisinePreferences: formData.cuisinePreferences
      });

      // Save family history
      await profileAPI.upsertFamilyHistory({
        diabetes: formData.diabetesHistory,
        heartDisease: formData.heartDiseaseHistory,
        cancer: formData.cancerHistory,
        hypertension: formData.hypertensionHistory,
        obesity: formData.obesityHistory,
        mentalHealth: formData.mentalHealthHistory
      });

      // Update user to mark onboarding complete
      updateUser({ onboardingComplete: true });
      
      toast.success('Profile setup complete! Analyzing your health...');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Health Profile
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                <select name="gender" value={formData.gender} onChange={handleChange} className="input" required>
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Height (cm) *</label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleChange}
                  placeholder="170"
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg) *</label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  placeholder="70"
                  className="input"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Blood Type</label>
              <select name="bloodType" value={formData.bloodType} onChange={handleChange} className="input">
                <option value="">Select blood type</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Existing Health Conditions</label>
              <div className="flex flex-wrap gap-2">
                {conditionOptions.map(condition => (
                  <button
                    key={condition}
                    type="button"
                    onClick={() => handleArrayToggle('existingConditions', condition)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      formData.existingConditions.includes(condition)
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {condition}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 1: // Lifestyle
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Smoking Status</label>
                <select name="smokingStatus" value={formData.smokingStatus} onChange={handleChange} className="input">
                  <option value="never">Never Smoked</option>
                  <option value="former">Former Smoker</option>
                  <option value="occasional">Occasional</option>
                  <option value="regular">Regular Smoker</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alcohol Consumption</label>
                <select name="alcoholConsumption" value={formData.alcoholConsumption} onChange={handleChange} className="input">
                  <option value="none">None</option>
                  <option value="occasional">Occasional</option>
                  <option value="moderate">Moderate</option>
                  <option value="heavy">Heavy</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Exercise Frequency</label>
                <select name="exerciseFrequency" value={formData.exerciseFrequency} onChange={handleChange} className="input">
                  <option value="sedentary">Sedentary (No exercise)</option>
                  <option value="light">Light (1-2 days/week)</option>
                  <option value="moderate">Moderate (3-4 days/week)</option>
                  <option value="active">Active (5+ days/week)</option>
                  <option value="athlete">Athlete level</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Work Style</label>
                <select name="workStyle" value={formData.workStyle} onChange={handleChange} className="input">
                  <option value="sedentary">Desk Job (Sedentary)</option>
                  <option value="light">Light Activity</option>
                  <option value="moderate">Moderate Activity</option>
                  <option value="active">Physically Active Job</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Average Sleep Hours: <span className="text-primary-600 font-semibold">{formData.sleepHours} hours</span>
              </label>
              <input
                type="range"
                name="sleepHours"
                min="4"
                max="12"
                value={formData.sleepHours}
                onChange={handleChange}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>4 hrs</span>
                <span>8 hrs</span>
                <span>12 hrs</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stress Level</label>
              <div className="flex space-x-2">
                {['low', 'moderate', 'high', 'very high'].map(level => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, stressLevel: level }))}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium capitalize transition-all ${
                      formData.stressLevel === level
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
              <input
                type="text"
                name="occupation"
                value={formData.occupation}
                onChange={handleChange}
                placeholder="e.g., Software Engineer, Teacher, etc."
                className="input"
              />
            </div>
          </div>
        );

      case 2: // Food Habits
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Diet Type</label>
                <select name="dietType" value={formData.dietType} onChange={handleChange} className="input">
                  <option value="vegetarian">Vegetarian</option>
                  <option value="vegan">Vegan</option>
                  <option value="non-vegetarian">Non-Vegetarian</option>
                  <option value="eggetarian">Eggetarian</option>
                  <option value="pescatarian">Pescatarian</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meals Per Day</label>
                <select name="mealsPerDay" value={formData.mealsPerDay} onChange={handleChange} className="input">
                  <option value="2">2 meals</option>
                  <option value="3">3 meals</option>
                  <option value="4">4 meals</option>
                  <option value="5">5+ meals</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Daily Water Intake: <span className="text-primary-600 font-semibold">{formData.waterIntake} glasses</span>
              </label>
              <input
                type="range"
                name="waterIntake"
                min="2"
                max="15"
                value={formData.waterIntake}
                onChange={handleChange}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>2 glasses</span>
                <span>8 glasses</span>
                <span>15 glasses</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Caffeine Intake</label>
                <select name="caffeineIntake" value={formData.caffeineIntake} onChange={handleChange} className="input">
                  <option value="none">None</option>
                  <option value="low">Low (1 cup/day)</option>
                  <option value="moderate">Moderate (2-3 cups)</option>
                  <option value="high">High (4+ cups)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Snacking Habit</label>
                <select name="snackingHabit" value={formData.snackingHabit} onChange={handleChange} className="input">
                  <option value="never">Never</option>
                  <option value="sometimes">Sometimes</option>
                  <option value="often">Often</option>
                  <option value="always">Always</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Food Allergies</label>
              <div className="flex flex-wrap gap-2">
                {foodAllergyOptions.map(allergy => (
                  <button
                    key={allergy}
                    type="button"
                    onClick={() => handleArrayToggle('foodAllergies', allergy)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      formData.foodAllergies.includes(allergy)
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {allergy}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cuisine Preferences</label>
              <div className="flex flex-wrap gap-2">
                {cuisineOptions.map(cuisine => (
                  <button
                    key={cuisine}
                    type="button"
                    onClick={() => handleArrayToggle('cuisinePreferences', cuisine)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      formData.cuisinePreferences.includes(cuisine)
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {cuisine}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 3: // Family History
        return (
          <div className="space-y-6">
            <p className="text-gray-600 text-sm">
              Select conditions that run in your family. This helps us assess your genetic risk factors.
            </p>
            
            <div className="space-y-4">
              {[
                { key: 'diabetesHistory', label: 'Diabetes', icon: '🩸', description: 'Type 1 or Type 2 diabetes' },
                { key: 'heartDiseaseHistory', label: 'Heart Disease', icon: '❤️', description: 'Heart attacks, coronary artery disease' },
                { key: 'hypertensionHistory', label: 'Hypertension', icon: '💓', description: 'High blood pressure' },
                { key: 'obesityHistory', label: 'Obesity', icon: '⚖️', description: 'Significant weight issues' },
                { key: 'cancerHistory', label: 'Cancer', icon: '🎗️', description: 'Any form of cancer' },
                { key: 'mentalHealthHistory', label: 'Mental Health', icon: '🧠', description: 'Depression, anxiety, etc.' }
              ].map(({ key, label, icon, description }) => (
                <label
                  key={key}
                  className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    formData[key]
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    name={key}
                    checked={formData[key]}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <span className="text-2xl mr-4">{icon}</span>
                  <div className="flex-1">
                    <span className="font-medium text-gray-900">{label}</span>
                    <p className="text-sm text-gray-500">{description}</p>
                  </div>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    formData[key]
                      ? 'border-primary-500 bg-primary-500'
                      : 'border-gray-300'
                  }`}>
                    {formData[key] && <FiCheck className="text-white text-sm" />}
                  </div>
                </label>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome! Let's Set Up Your Profile</h1>
          <p className="text-gray-600">Help us understand your health to provide personalized recommendations</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className={`flex flex-col items-center ${index <= currentStep ? 'text-primary-600' : 'text-gray-400'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                  index < currentStep
                    ? 'bg-primary-600 text-white'
                    : index === currentStep
                    ? 'bg-primary-100 text-primary-600 border-2 border-primary-600'
                    : 'bg-gray-100 text-gray-400'
                }`}>
                  {index < currentStep ? <FiCheck /> : <step.icon />}
                </div>
                <span className="text-xs font-medium hidden md:block">{step.title}</span>
              </div>
              {index < steps.length - 1 && (
                <div className={`w-12 md:w-24 h-1 mx-2 rounded ${
                  index < currentStep ? 'bg-primary-600' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900">{steps[currentStep].title}</h2>
            <p className="text-gray-500">{steps[currentStep].description}</p>
          </div>

          {renderStepContent()}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t">
            <button
              onClick={prevStep}
              disabled={currentStep === 0}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${
                currentStep === 0
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FiArrowLeft />
              <span>Back</span>
            </button>

            {currentStep < steps.length - 1 ? (
              <button
                onClick={nextStep}
                className="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-all"
              >
                <span>Continue</span>
                <FiArrowRight />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Setting up...</span>
                  </>
                ) : (
                  <>
                    <span>Complete Setup</span>
                    <FiCheck />
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Skip Option */}
        <p className="text-center mt-4 text-sm text-gray-500">
          You can update these details later in your profile settings
        </p>
      </div>
    </div>
  );
};

export default Onboarding;
