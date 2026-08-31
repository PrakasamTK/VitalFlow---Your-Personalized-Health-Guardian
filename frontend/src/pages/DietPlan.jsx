import { useState, useEffect } from 'react';
import { dietAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { FiRefreshCw, FiCoffee, FiSun, FiMoon, FiStar, FiAlertCircle, FiCheck, FiClock, FiInfo } from 'react-icons/fi';

const DietPlan = () => {
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [dietPlan, setDietPlan] = useState(null);
  const [activeTab, setActiveTab] = useState('meals');

  useEffect(() => {
    fetchDietPlan();
  }, []);

  const fetchDietPlan = async () => {
    try {
      const response = await dietAPI.getCurrentPlan();
      setDietPlan(response.data.dietPlan);
    } catch (error) {
      console.error('Error fetching diet plan:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateNewPlan = async () => {
    setGenerating(true);
    try {
      const response = await dietAPI.generatePlan();
      setDietPlan(response.data.dietPlan);
      toast.success('New diet plan generated!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate diet plan');
    } finally {
      setGenerating(false);
    }
  };

  const getMealIcon = (mealType) => {
    switch (mealType) {
      case 'breakfast': return <FiCoffee className="text-orange-500" />;
      case 'lunch': return <FiSun className="text-yellow-500" />;
      case 'dinner': return <FiMoon className="text-indigo-500" />;
      case 'snacks': return <FiStar className="text-pink-500" />;
      default: return <FiCoffee />;
    }
  };

  const getMealTime = (mealType) => {
    switch (mealType) {
      case 'breakfast': return '7:00 - 9:00 AM';
      case 'lunch': return '12:00 - 2:00 PM';
      case 'dinner': return '6:00 - 8:00 PM';
      case 'snacks': return 'Between meals';
      default: return '';
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading diet plan..." />;
  }

  return (
    <div className="max-w-6xl mx-auto animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Personalized Diet Plan</h1>
          <p className="text-gray-600 mt-1">
            AI-generated meal recommendations based on your health profile
          </p>
        </div>
        <button
          onClick={generateNewPlan}
          disabled={generating}
          className="btn-primary flex items-center justify-center space-x-2"
        >
          {generating ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Generating...</span>
            </>
          ) : (
            <>
              <FiRefreshCw />
              <span>{dietPlan ? 'Generate New Plan' : 'Generate Diet Plan'}</span>
            </>
          )}
        </button>
      </div>

      {!dietPlan ? (
        <div className="card text-center py-12">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">🥗</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Diet Plan Yet</h2>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Generate a personalized diet plan based on your health profile, lifestyle, and goals.
            Make sure to complete your health profile for better recommendations.
          </p>
          <button
            onClick={generateNewPlan}
            disabled={generating}
            className="btn-primary mx-auto flex items-center space-x-2"
          >
            {generating ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <span>🍽️</span>
                <span>Generate My Diet Plan</span>
              </>
            )}
          </button>
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
            <button
              onClick={() => setActiveTab('meals')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                activeTab === 'meals'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              🍽️ Meals
            </button>
            <button
              onClick={() => setActiveTab('nutrition')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                activeTab === 'nutrition'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              📊 Nutrition
            </button>
            <button
              onClick={() => setActiveTab('tips')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                activeTab === 'tips'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              💡 Tips
            </button>
          </div>

          {/* Meals Tab */}
          {activeTab === 'meals' && (
            <div className="space-y-6">
              {/* Daily Calories */}
              {dietPlan.dailyCalories && (
                <div className="card bg-gradient-to-r from-green-50 to-blue-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Daily Calorie Target</p>
                      <p className="text-3xl font-bold text-gray-900">{dietPlan.dailyCalories} <span className="text-lg font-normal text-gray-500">kcal</span></p>
                    </div>
                    <div className="text-5xl">🔥</div>
                  </div>
                </div>
              )}

              {/* Meals Grid */}
              <div className="grid md:grid-cols-2 gap-6">
                {['breakfast', 'lunch', 'dinner', 'snacks'].map((mealType) => {
                  const meal = dietPlan.meals?.[mealType];
                  if (!meal) return null;

                  return (
                    <div key={mealType} className="card">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xl">
                            {getMealIcon(mealType)}
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 capitalize">{mealType}</h3>
                            <p className="text-sm text-gray-500 flex items-center">
                              <FiClock className="mr-1" size={12} />
                              {getMealTime(mealType)}
                            </p>
                          </div>
                        </div>
                        {meal.calories && (
                          <span className="text-sm font-medium text-gray-500">
                            {meal.calories} kcal
                          </span>
                        )}
                      </div>

                      <ul className="space-y-2">
                        {meal.items?.map((item, index) => (
                          <li key={index} className="flex items-start">
                            <FiCheck className="text-green-500 mr-2 mt-1 flex-shrink-0" />
                            <div>
                              <span className="text-gray-700">{item.name}</span>
                              {item.portion && (
                                <span className="text-sm text-gray-500 ml-2">({item.portion})</span>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              {/* Foods to Avoid */}
              {dietPlan.foodsToAvoid && dietPlan.foodsToAvoid.length > 0 && (
                <div className="card border-red-200 bg-red-50">
                  <div className="flex items-center space-x-2 mb-4">
                    <FiAlertCircle className="text-red-500" />
                    <h3 className="font-semibold text-red-700">Foods to Avoid</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {dietPlan.foodsToAvoid.map((food, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm"
                      >
                        {food}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Nutrition Tab */}
          {activeTab === 'nutrition' && (
            <div className="space-y-6">
              {/* Macros */}
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">Daily Macronutrients</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <span className="text-3xl">🥩</span>
                    <p className="text-2xl font-bold text-blue-700 mt-2">
                      {dietPlan.macros?.protein || 0}g
                    </p>
                    <p className="text-sm text-blue-600">Protein</p>
                  </div>
                  <div className="text-center p-4 bg-yellow-50 rounded-lg">
                    <span className="text-3xl">🍞</span>
                    <p className="text-2xl font-bold text-yellow-700 mt-2">
                      {dietPlan.macros?.carbs || 0}g
                    </p>
                    <p className="text-sm text-yellow-600">Carbohydrates</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <span className="text-3xl">🥑</span>
                    <p className="text-2xl font-bold text-green-700 mt-2">
                      {dietPlan.macros?.fats || 0}g
                    </p>
                    <p className="text-sm text-green-600">Healthy Fats</p>
                  </div>
                </div>
              </div>

              {/* Hydration */}
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">💧 Hydration Goal</h3>
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div>
                    <p className="text-lg font-medium text-gray-700">Daily Water Intake</p>
                    <p className="text-sm text-gray-500">Stay hydrated throughout the day</p>
                  </div>
                  <p className="text-3xl font-bold text-blue-600">
                    {dietPlan.hydration || 8} <span className="text-lg">glasses</span>
                  </p>
                </div>
              </div>

              {/* Fiber & Other */}
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">Other Nutrients</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Fiber</p>
                    <p className="text-xl font-semibold text-gray-700">
                      {dietPlan.fiber || 25}g <span className="text-sm font-normal">/ day</span>
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Sodium Limit</p>
                    <p className="text-xl font-semibold text-gray-700">
                      {dietPlan.sodiumLimit || 2300}mg <span className="text-sm font-normal">/ day</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tips Tab */}
          {activeTab === 'tips' && (
            <div className="space-y-6">
              {/* General Tips */}
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">🌟 Health Tips</h3>
                <div className="space-y-3">
                  {(dietPlan.tips || [
                    'Eat slowly and mindfully to improve digestion',
                    'Include a variety of colorful vegetables in each meal',
                    'Limit processed foods and added sugars',
                    'Plan and prepare meals in advance'
                  ]).map((tip, index) => (
                    <div key={index} className="flex items-start p-3 bg-gray-50 rounded-lg">
                      <FiInfo className="text-primary-500 mr-3 mt-0.5 flex-shrink-0" />
                      <p className="text-gray-700">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Meal Timing */}
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">⏰ Optimal Meal Timing</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border-l-4 border-orange-400 bg-orange-50">
                    <div className="flex items-center space-x-3">
                      <FiCoffee className="text-orange-500" />
                      <span className="font-medium text-gray-700">Breakfast</span>
                    </div>
                    <span className="text-gray-600">7:00 - 9:00 AM</span>
                  </div>
                  <div className="flex items-center justify-between p-3 border-l-4 border-yellow-400 bg-yellow-50">
                    <div className="flex items-center space-x-3">
                      <FiSun className="text-yellow-500" />
                      <span className="font-medium text-gray-700">Lunch</span>
                    </div>
                    <span className="text-gray-600">12:00 - 2:00 PM</span>
                  </div>
                  <div className="flex items-center justify-between p-3 border-l-4 border-pink-400 bg-pink-50">
                    <div className="flex items-center space-x-3">
                      <FiStar className="text-pink-500" />
                      <span className="font-medium text-gray-700">Snack</span>
                    </div>
                    <span className="text-gray-600">3:00 - 4:00 PM</span>
                  </div>
                  <div className="flex items-center justify-between p-3 border-l-4 border-indigo-400 bg-indigo-50">
                    <div className="flex items-center space-x-3">
                      <FiMoon className="text-indigo-500" />
                      <span className="font-medium text-gray-700">Dinner</span>
                    </div>
                    <span className="text-gray-600">6:00 - 8:00 PM</span>
                  </div>
                </div>
              </div>

              {/* Special Notes */}
              {dietPlan.specialNotes && (
                <div className="card bg-primary-50 border-primary-200">
                  <h3 className="font-semibold text-primary-800 mb-3">📝 Personalized Notes</h3>
                  <p className="text-primary-700">{dietPlan.specialNotes}</p>
                </div>
              )}
            </div>
          )}

          {/* Plan Info */}
          <div className="mt-6 text-center text-sm text-gray-500">
            Plan generated: {new Date(dietPlan.createdAt).toLocaleDateString()} • 
            Valid for 7 days
          </div>
        </>
      )}
    </div>
  );
};

export default DietPlan;
