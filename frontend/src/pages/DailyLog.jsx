import { useState, useEffect } from 'react';
import { logsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { FiMoon, FiDroplet, FiActivity, FiSmile, FiSave, FiPlus, FiTrash2 } from 'react-icons/fi';

const DailyLog = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [todayLog, setTodayLog] = useState({
    sleepHours: '',
    sleepQuality: 'good',
    meals: [],
    exercise: {
      type: 'none',
      duration: 0,
      intensity: 'moderate'
    },
    waterIntake: 8,
    mood: 'good',
    symptoms: [],
    notes: ''
  });

  const [newMeal, setNewMeal] = useState({
    type: 'breakfast',
    description: '',
    calories: ''
  });

  const [newSymptom, setNewSymptom] = useState({
    name: '',
    severity: 'mild'
  });

  useEffect(() => {
    fetchTodayLog();
  }, []);

  const fetchTodayLog = async () => {
    try {
      const response = await logsAPI.getTodayLog();
      if (response.data.log) {
        setTodayLog(prev => ({ ...prev, ...response.data.log }));
      }
    } catch (error) {
      console.error('Error fetching today log:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await logsAPI.createLog(todayLog);
      toast.success('Daily log saved successfully!');
    } catch (error) {
      toast.error('Failed to save daily log');
    } finally {
      setSaving(false);
    }
  };

  const addMeal = () => {
    if (!newMeal.description) {
      toast.error('Please enter meal description');
      return;
    }
    setTodayLog(prev => ({
      ...prev,
      meals: [...prev.meals, { ...newMeal, time: new Date().toLocaleTimeString() }]
    }));
    setNewMeal({ type: 'breakfast', description: '', calories: '' });
  };

  const removeMeal = (index) => {
    setTodayLog(prev => ({
      ...prev,
      meals: prev.meals.filter((_, i) => i !== index)
    }));
  };

  const addSymptom = () => {
    if (!newSymptom.name) {
      toast.error('Please enter symptom');
      return;
    }
    setTodayLog(prev => ({
      ...prev,
      symptoms: [...prev.symptoms, newSymptom]
    }));
    setNewSymptom({ name: '', severity: 'mild' });
  };

  const removeSymptom = (index) => {
    setTodayLog(prev => ({
      ...prev,
      symptoms: prev.symptoms.filter((_, i) => i !== index)
    }));
  };

  if (loading) {
    return <LoadingSpinner text="Loading today's log..." />;
  }

  const moodOptions = [
    { value: 'very bad', emoji: '😢', label: 'Very Bad' },
    { value: 'bad', emoji: '😕', label: 'Bad' },
    { value: 'neutral', emoji: '😐', label: 'Neutral' },
    { value: 'good', emoji: '😊', label: 'Good' },
    { value: 'excellent', emoji: '😄', label: 'Excellent' }
  ];

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Daily Health Log</h1>
          <p className="text-gray-600">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex items-center space-x-2"
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <FiSave />
              <span>Save Log</span>
            </>
          )}
        </button>
      </div>

      <div className="space-y-6">
        {/* Sleep Section */}
        <div className="card">
          <div className="flex items-center space-x-3 mb-4">
            <FiMoon className="text-blue-600 text-xl" />
            <h2 className="text-lg font-semibold">Sleep</h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sleep Duration (hours)
              </label>
              <input
                type="number"
                value={todayLog.sleepHours}
                onChange={(e) => setTodayLog({...todayLog, sleepHours: Number(e.target.value)})}
                className="input"
                placeholder="e.g., 7.5"
                min="0"
                max="24"
                step="0.5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sleep Quality
              </label>
              <select
                value={todayLog.sleepQuality}
                onChange={(e) => setTodayLog({...todayLog, sleepQuality: e.target.value})}
                className="input"
              >
                <option value="poor">Poor</option>
                <option value="fair">Fair</option>
                <option value="good">Good</option>
                <option value="excellent">Excellent</option>
              </select>
            </div>
          </div>
        </div>

        {/* Water Intake */}
        <div className="card">
          <div className="flex items-center space-x-3 mb-4">
            <FiDroplet className="text-cyan-600 text-xl" />
            <h2 className="text-lg font-semibold">Water Intake</h2>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Glasses of water: {todayLog.waterIntake}
            </label>
            <input
              type="range"
              value={todayLog.waterIntake}
              onChange={(e) => setTodayLog({...todayLog, waterIntake: Number(e.target.value)})}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
              min="0"
              max="15"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0</span>
              <span>5</span>
              <span>10</span>
              <span>15</span>
            </div>
          </div>
        </div>

        {/* Exercise */}
        <div className="card">
          <div className="flex items-center space-x-3 mb-4">
            <FiActivity className="text-green-600 text-xl" />
            <h2 className="text-lg font-semibold">Exercise</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type
              </label>
              <select
                value={todayLog.exercise.type}
                onChange={(e) => setTodayLog({
                  ...todayLog, 
                  exercise: {...todayLog.exercise, type: e.target.value}
                })}
                className="input"
              >
                <option value="none">None</option>
                <option value="walking">Walking</option>
                <option value="running">Running</option>
                <option value="gym">Gym</option>
                <option value="yoga">Yoga</option>
                <option value="sports">Sports</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Duration (minutes)
              </label>
              <input
                type="number"
                value={todayLog.exercise.duration}
                onChange={(e) => setTodayLog({
                  ...todayLog, 
                  exercise: {...todayLog.exercise, duration: Number(e.target.value)}
                })}
                className="input"
                min="0"
                max="300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Intensity
              </label>
              <select
                value={todayLog.exercise.intensity}
                onChange={(e) => setTodayLog({
                  ...todayLog, 
                  exercise: {...todayLog.exercise, intensity: e.target.value}
                })}
                className="input"
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
        </div>

        {/* Meals */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">🍽️ Meals</h2>
          
          {/* Existing meals */}
          {todayLog.meals.length > 0 && (
            <div className="space-y-2 mb-4">
              {todayLog.meals.map((meal, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <span className="badge badge-blue capitalize mr-2">{meal.type}</span>
                    <span className="text-gray-700">{meal.description}</span>
                    {meal.calories && (
                      <span className="text-gray-500 ml-2">({meal.calories} cal)</span>
                    )}
                  </div>
                  <button
                    onClick={() => removeMeal(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Add new meal */}
          <div className="grid md:grid-cols-4 gap-3">
            <select
              value={newMeal.type}
              onChange={(e) => setNewMeal({...newMeal, type: e.target.value})}
              className="input"
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snack">Snack</option>
            </select>
            <input
              type="text"
              value={newMeal.description}
              onChange={(e) => setNewMeal({...newMeal, description: e.target.value})}
              className="input md:col-span-2"
              placeholder="What did you eat?"
            />
            <button
              onClick={addMeal}
              className="btn-outline flex items-center justify-center space-x-1"
            >
              <FiPlus /> <span>Add</span>
            </button>
          </div>
        </div>

        {/* Mood */}
        <div className="card">
          <div className="flex items-center space-x-3 mb-4">
            <FiSmile className="text-yellow-600 text-xl" />
            <h2 className="text-lg font-semibold">Mood</h2>
          </div>
          
          <div className="flex flex-wrap gap-3">
            {moodOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setTodayLog({...todayLog, mood: option.value})}
                className={`flex flex-col items-center p-3 rounded-lg border-2 transition-all ${
                  todayLog.mood === option.value
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className="text-2xl mb-1">{option.emoji}</span>
                <span className="text-sm text-gray-600">{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Symptoms */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">🩺 Symptoms (if any)</h2>
          
          {/* Existing symptoms */}
          {todayLog.symptoms.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {todayLog.symptoms.map((symptom, index) => (
                <span
                  key={index}
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                    symptom.severity === 'severe' ? 'bg-red-100 text-red-700' :
                    symptom.severity === 'moderate' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-700'
                  }`}
                >
                  {symptom.name} ({symptom.severity})
                  <button
                    onClick={() => removeSymptom(index)}
                    className="ml-2 hover:text-red-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Add new symptom */}
          <div className="grid md:grid-cols-3 gap-3">
            <input
              type="text"
              value={newSymptom.name}
              onChange={(e) => setNewSymptom({...newSymptom, name: e.target.value})}
              className="input"
              placeholder="Symptom name"
            />
            <select
              value={newSymptom.severity}
              onChange={(e) => setNewSymptom({...newSymptom, severity: e.target.value})}
              className="input"
            >
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>
            <button
              onClick={addSymptom}
              className="btn-outline flex items-center justify-center space-x-1"
            >
              <FiPlus /> <span>Add Symptom</span>
            </button>
          </div>
        </div>

        {/* Notes */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">📝 Additional Notes</h2>
          <textarea
            value={todayLog.notes}
            onChange={(e) => setTodayLog({...todayLog, notes: e.target.value})}
            className="input min-h-[100px]"
            placeholder="Any other observations about your health today..."
          />
        </div>

        {/* Save Button */}
        <div className="flex justify-center">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary px-8 py-3 flex items-center space-x-2"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <FiSave />
                <span>Save Today's Log</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DailyLog;
