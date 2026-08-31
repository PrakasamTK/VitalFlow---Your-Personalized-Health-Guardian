import { useState, useEffect } from 'react';
import { profileAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { FiUser, FiHeart, FiActivity, FiUsers, FiSave, FiCheck } from 'react-icons/fi';

const Profile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('health');
  
  // Health Profile
  const [healthProfile, setHealthProfile] = useState({
    age: '',
    gender: '',
    height: '',
    weight: '',
    bloodGroup: ''
  });

  // Lifestyle Habits
  const [lifestyle, setLifestyle] = useState({
    sleepDuration: 7,
    exerciseFrequency: 'rarely',
    waterIntake: 8,
    stressLevel: 'moderate',
    screenTime: 4,
    smokingHabit: 'never',
    alcoholConsumption: 'never'
  });

  // Food Habits
  const [foodHabits, setFoodHabits] = useState({
    dietType: 'non-vegetarian',
    junkFoodFrequency: 'weekly',
    sugarIntake: 'moderate',
    oilConsumption: 'moderate',
    mealsPerDay: 3
  });

  // Family History
  const [familyHistory, setFamilyHistory] = useState({
    diabetes: { exists: false, relation: [] },
    heartDisease: { exists: false, relation: [] },
    hypertension: { exists: false, relation: [] },
    cancer: { exists: false, relation: [] },
    thyroid: { exists: false, relation: [] }
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await profileAPI.getCompleteProfile();
      const { profile } = response.data;
      
      if (profile.health) {
        setHealthProfile({
          age: profile.health.age || '',
          gender: profile.health.gender || '',
          height: profile.health.height || '',
          weight: profile.health.weight || '',
          bloodGroup: profile.health.bloodGroup || ''
        });
      }

      if (profile.lifestyle) {
        setLifestyle(prev => ({ ...prev, ...profile.lifestyle }));
      }

      if (profile.food) {
        setFoodHabits(prev => ({ ...prev, ...profile.food }));
      }

      if (profile.family) {
        setFamilyHistory(prev => ({ ...prev, ...profile.family }));
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveHealth = async () => {
    if (!healthProfile.age || !healthProfile.gender || !healthProfile.height || !healthProfile.weight) {
      toast.error('Please fill all required fields');
      return;
    }

    setSaving(true);
    try {
      await profileAPI.upsertHealthProfile(healthProfile);
      toast.success('Health profile saved!');
    } catch (error) {
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveLifestyle = async () => {
    setSaving(true);
    try {
      await profileAPI.upsertLifestyleHabits(lifestyle);
      toast.success('Lifestyle habits saved!');
    } catch (error) {
      toast.error('Failed to save lifestyle habits');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFood = async () => {
    setSaving(true);
    try {
      await profileAPI.upsertFoodHabits(foodHabits);
      toast.success('Food habits saved!');
    } catch (error) {
      toast.error('Failed to save food habits');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFamily = async () => {
    setSaving(true);
    try {
      await profileAPI.upsertFamilyHistory(familyHistory);
      toast.success('Family history saved!');
    } catch (error) {
      toast.error('Failed to save family history');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading profile..." />;
  }

  const tabs = [
    { id: 'health', label: 'Health Profile', icon: FiUser },
    { id: 'lifestyle', label: 'Lifestyle', icon: FiActivity },
    { id: 'food', label: 'Food Habits', icon: FiHeart },
    { id: 'family', label: 'Family History', icon: FiUsers }
  ];

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Health Profile</h1>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white shadow text-primary-700 font-medium'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon size={18} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Health Profile Tab */}
      {activeTab === 'health' && (
        <div className="card animate-fadeIn">
          <h2 className="text-lg font-semibold mb-4">Basic Health Information</h2>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age *</label>
              <input
                type="number"
                value={healthProfile.age}
                onChange={(e) => setHealthProfile({...healthProfile, age: e.target.value})}
                className="input"
                placeholder="Enter your age"
                min="1"
                max="120"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
              <select
                value={healthProfile.gender}
                onChange={(e) => setHealthProfile({...healthProfile, gender: e.target.value})}
                className="input"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Height (cm) *</label>
              <input
                type="number"
                value={healthProfile.height}
                onChange={(e) => setHealthProfile({...healthProfile, height: e.target.value})}
                className="input"
                placeholder="e.g., 170"
                min="50"
                max="300"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg) *</label>
              <input
                type="number"
                value={healthProfile.weight}
                onChange={(e) => setHealthProfile({...healthProfile, weight: e.target.value})}
                className="input"
                placeholder="e.g., 70"
                min="10"
                max="500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
              <select
                value={healthProfile.bloodGroup}
                onChange={(e) => setHealthProfile({...healthProfile, bloodGroup: e.target.value})}
                className="input"
              >
                <option value="">Select blood group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>

            {healthProfile.height && healthProfile.weight && (
              <div className="bg-primary-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Calculated BMI</p>
                <p className="text-2xl font-bold text-primary-700">
                  {(healthProfile.weight / Math.pow(healthProfile.height / 100, 2)).toFixed(1)}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={handleSaveHealth}
            disabled={saving}
            className="btn-primary mt-6 flex items-center space-x-2"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <FiSave />
                <span>Save Health Profile</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Lifestyle Tab */}
      {activeTab === 'lifestyle' && (
        <div className="card animate-fadeIn">
          <h2 className="text-lg font-semibold mb-4">Lifestyle Habits</h2>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sleep Duration (hours/day)
              </label>
              <input
                type="number"
                value={lifestyle.sleepDuration}
                onChange={(e) => setLifestyle({...lifestyle, sleepDuration: Number(e.target.value)})}
                className="input"
                min="0"
                max="24"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Exercise Frequency
              </label>
              <select
                value={lifestyle.exerciseFrequency}
                onChange={(e) => setLifestyle({...lifestyle, exerciseFrequency: e.target.value})}
                className="input"
              >
                <option value="never">Never</option>
                <option value="rarely">Rarely</option>
                <option value="1-2 times/week">1-2 times/week</option>
                <option value="3-4 times/week">3-4 times/week</option>
                <option value="daily">Daily</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Water Intake (glasses/day)
              </label>
              <input
                type="number"
                value={lifestyle.waterIntake}
                onChange={(e) => setLifestyle({...lifestyle, waterIntake: Number(e.target.value)})}
                className="input"
                min="0"
                max="20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stress Level
              </label>
              <select
                value={lifestyle.stressLevel}
                onChange={(e) => setLifestyle({...lifestyle, stressLevel: e.target.value})}
                className="input"
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
                <option value="very high">Very High</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Screen Time (hours/day)
              </label>
              <input
                type="number"
                value={lifestyle.screenTime}
                onChange={(e) => setLifestyle({...lifestyle, screenTime: Number(e.target.value)})}
                className="input"
                min="0"
                max="24"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Smoking Habit
              </label>
              <select
                value={lifestyle.smokingHabit}
                onChange={(e) => setLifestyle({...lifestyle, smokingHabit: e.target.value})}
                className="input"
              >
                <option value="never">Never</option>
                <option value="former">Former Smoker</option>
                <option value="occasional">Occasional</option>
                <option value="regular">Regular</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Alcohol Consumption
              </label>
              <select
                value={lifestyle.alcoholConsumption}
                onChange={(e) => setLifestyle({...lifestyle, alcoholConsumption: e.target.value})}
                className="input"
              >
                <option value="never">Never</option>
                <option value="occasional">Occasional</option>
                <option value="moderate">Moderate</option>
                <option value="heavy">Heavy</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleSaveLifestyle}
            disabled={saving}
            className="btn-primary mt-6 flex items-center space-x-2"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <FiSave />
                <span>Save Lifestyle Habits</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Food Habits Tab */}
      {activeTab === 'food' && (
        <div className="card animate-fadeIn">
          <h2 className="text-lg font-semibold mb-4">Food Habits</h2>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Diet Type
              </label>
              <select
                value={foodHabits.dietType}
                onChange={(e) => setFoodHabits({...foodHabits, dietType: e.target.value})}
                className="input"
              >
                <option value="vegetarian">Vegetarian</option>
                <option value="non-vegetarian">Non-Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="eggetarian">Eggetarian</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Junk Food Frequency
              </label>
              <select
                value={foodHabits.junkFoodFrequency}
                onChange={(e) => setFoodHabits({...foodHabits, junkFoodFrequency: e.target.value})}
                className="input"
              >
                <option value="never">Never</option>
                <option value="rarely">Rarely</option>
                <option value="weekly">Weekly</option>
                <option value="2-3 times/week">2-3 times/week</option>
                <option value="daily">Daily</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sugar Intake
              </label>
              <select
                value={foodHabits.sugarIntake}
                onChange={(e) => setFoodHabits({...foodHabits, sugarIntake: e.target.value})}
                className="input"
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Oil Consumption
              </label>
              <select
                value={foodHabits.oilConsumption}
                onChange={(e) => setFoodHabits({...foodHabits, oilConsumption: e.target.value})}
                className="input"
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Meals Per Day
              </label>
              <input
                type="number"
                value={foodHabits.mealsPerDay}
                onChange={(e) => setFoodHabits({...foodHabits, mealsPerDay: Number(e.target.value)})}
                className="input"
                min="1"
                max="6"
              />
            </div>
          </div>

          <button
            onClick={handleSaveFood}
            disabled={saving}
            className="btn-primary mt-6 flex items-center space-x-2"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <FiSave />
                <span>Save Food Habits</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Family History Tab */}
      {activeTab === 'family' && (
        <div className="card animate-fadeIn">
          <h2 className="text-lg font-semibold mb-4">Family Medical History</h2>
          <p className="text-gray-600 mb-4">
            Check if any of these conditions exist in your immediate family (parents, siblings, grandparents).
          </p>
          
          <div className="space-y-4">
            {[
              { key: 'diabetes', label: 'Diabetes' },
              { key: 'heartDisease', label: 'Heart Disease' },
              { key: 'hypertension', label: 'Hypertension (High Blood Pressure)' },
              { key: 'cancer', label: 'Cancer' },
              { key: 'thyroid', label: 'Thyroid Disorders' }
            ].map((condition) => (
              <div key={condition.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-700">{condition.label}</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={familyHistory[condition.key]?.exists || false}
                    onChange={(e) => setFamilyHistory({
                      ...familyHistory,
                      [condition.key]: { ...familyHistory[condition.key], exists: e.target.checked }
                    })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
            ))}
          </div>

          <button
            onClick={handleSaveFamily}
            disabled={saving}
            className="btn-primary mt-6 flex items-center space-x-2"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <FiSave />
                <span>Save Family History</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default Profile;
