import { useState, useEffect, useMemo } from 'react';
import { predictionsAPI, dietAPI, logsAPI, analyticsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { FiAlertTriangle, FiCheckCircle, FiCalendar, FiTrendingUp, FiClock, FiDroplet, FiMoon, FiActivity } from 'react-icons/fi';

const StreakHeatmap = ({ logs }) => {
  const today = new Date();
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - 364); // Last 365 days

  // Generate all dates
  const dates = useMemo(() => {
    const result = [];
    const current = new Date(startDate);
    while (current <= today) {
      result.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return result;
  }, []);

  // Create log map
  const logMap = useMemo(() => {
    const map = {};
    logs.forEach(log => {
      const dateKey = new Date(log.date).toISOString().split('T')[0];
      map[dateKey] = log;
    });
    return map;
  }, [logs]);

  // Calculate intensity based on completion
  const getIntensity = (date) => {
    const dateKey = date.toISOString().split('T')[0];
    const log = logMap[dateKey];
    if (!log) return 0;

    let score = 0;
    if (log.sleep?.hours >= 7) score += 1;
    if (log.waterIntake >= 6) score += 1;
    if (log.exercise?.duration > 0) score += 1;
    if (log.meals?.length >= 2) score += 1;
    return score;
  };

  const getColor = (intensity) => {
    switch (intensity) {
      case 0: return 'bg-gray-100';
      case 1: return 'bg-green-200';
      case 2: return 'bg-green-400';
      case 3: return 'bg-green-500';
      case 4: return 'bg-green-600';
      default: return 'bg-gray-100';
    }
  };

  // Group by weeks
  const weeks = useMemo(() => {
    const result = [];
    let week = [];
    
    // Pad start to align with Sunday
    const firstDayOfWeek = dates[0].getDay();
    for (let i = 0; i < firstDayOfWeek; i++) {
      week.push(null);
    }

    dates.forEach((date, index) => {
      week.push(date);
      if (week.length === 7) {
        result.push(week);
        week = [];
      }
    });

    if (week.length > 0) {
      while (week.length < 7) week.push(null);
      result.push(week);
    }

    return result;
  }, [dates]);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Calculate current streak
  const currentStreak = useMemo(() => {
    let streak = 0;
    const checkDate = new Date(today);
    
    while (streak < 365) {
      const dateKey = checkDate.toISOString().split('T')[0];
      const log = logMap[dateKey];
      
      if (log && getIntensity(checkDate) > 0) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (dateKey === today.toISOString().split('T')[0]) {
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [logMap, today]);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">🔥 Health Streak Tracker</h3>
          <p className="text-sm text-gray-500">Track your daily health activities</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold text-primary-600">{currentStreak}</p>
          <p className="text-sm text-gray-500">day streak</p>
        </div>
      </div>

      {/* Heatmap */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[800px]">
          {/* Month labels */}
          <div className="flex mb-1 ml-8">
            {weeks.map((week, weekIndex) => {
              const firstDateOfWeek = week.find(d => d !== null);
              if (!firstDateOfWeek) return null;
              if (firstDateOfWeek.getDate() <= 7) {
                return (
                  <span key={weekIndex} className="text-xs text-gray-500 w-3">
                    {months[firstDateOfWeek.getMonth()]}
                  </span>
                );
              }
              return <span key={weekIndex} className="w-3" />;
            })}
          </div>

          <div className="flex">
            {/* Day labels */}
            <div className="flex flex-col mr-2">
              {days.map((day, index) => (
                <span key={day} className="text-xs text-gray-500 h-3 leading-3">
                  {index % 2 === 1 ? day.charAt(0) : ''}
                </span>
              ))}
            </div>

            {/* Cells */}
            <div className="flex gap-[2px]">
              {weeks.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-[2px]">
                  {week.map((date, dayIndex) => (
                    <div
                      key={dayIndex}
                      className={`w-3 h-3 rounded-sm ${date ? getColor(getIntensity(date)) : 'bg-transparent'}`}
                      title={date ? `${date.toDateString()}: ${getIntensity(date)} activities` : ''}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center justify-end mt-3 space-x-2">
            <span className="text-xs text-gray-500">Less</span>
            {[0, 1, 2, 3, 4].map(i => (
              <div key={i} className={`w-3 h-3 rounded-sm ${getColor(i)}`} />
            ))}
            <span className="text-xs text-gray-500">More</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const MainDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [predictions, setPredictions] = useState([]);
  const [dietPlan, setDietPlan] = useState(null);
  const [logs, setLogs] = useState([]);
  const [weeklyReport, setWeeklyReport] = useState(null);
  const [todayLog, setTodayLog] = useState(null);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [predRes, dietRes, logsRes, reportRes] = await Promise.all([
        predictionsAPI.getPredictions(null, 10).catch(() => ({ data: { predictions: [] } })),
        dietAPI.getCurrentPlan().catch(() => ({ data: { dietPlan: null } })),
        logsAPI.getLogs().catch(() => ({ data: { logs: [] } })),
        analyticsAPI.getWeeklyReport().catch(() => ({ data: { report: null } }))
      ]);

      setPredictions(predRes.data?.predictions || []);
      setDietPlan(dietRes.data?.dietPlan || null);
      setLogs(logsRes.data?.logs || []);
      setWeeklyReport(reportRes.data?.report || null);

      // Check if logged today
      const today = new Date().toISOString().split('T')[0];
      const logToday = (logsRes.data?.logs || []).find(
        log => new Date(log.date).toISOString().split('T')[0] === today
      );
      setTodayLog(logToday || null);
    } catch (error) {
      console.error('Error fetching data:', error);
      // Set default values on error
      setPredictions([]);
      setDietPlan(null);
      setLogs([]);
      setWeeklyReport(null);
      setTodayLog(null);
    } finally {
      setLoading(false);
    }
  };

  const runAllPredictions = async () => {
    setAnalyzing(true);
    try {
      const types = ['diabetes', 'heart_disease', 'obesity', 'sleep_disorder'];
      const results = await Promise.all(
        types.map(type => predictionsAPI.getDiseasePrediction(type))
      );
      setPredictions(results.map(r => r.data.prediction));
      toast.success('Health analysis complete!');
    } catch (error) {
      toast.error('Failed to analyze health risks');
    } finally {
      setAnalyzing(false);
    }
  };

  const generateDietPlan = async () => {
    try {
      const response = await dietAPI.generatePlan();
      setDietPlan(response.data.dietPlan);
      toast.success('Diet plan generated!');
    } catch (error) {
      toast.error('Failed to generate diet plan');
    }
  };

  const getRiskBadge = (level) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-700 border-green-200';
      case 'moderate': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'high': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'very high': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const latestPredictions = useMemo(() => {
    const latest = {};
    predictions.forEach(pred => {
      if (!latest[pred.type]) {
        latest[pred.type] = pred;
      }
    });
    return Object.values(latest);
  }, [predictions]);

  if (loading) {
    return <LoadingSpinner text="Loading your health dashboard..." />;
  }

  return (
    <div className="max-w-7xl mx-auto animate-fadeIn space-y-6">
      {/* Header with Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your Health Dashboard</h1>
          <p className="text-gray-600">Monitor your health risks and follow your personalized plan</p>
        </div>
        <div className="flex space-x-3">
          <a href="/daily-log" className="btn-primary flex items-center space-x-2">
            <FiCalendar />
            <span>Log Today</span>
          </a>
        </div>
      </div>

      {/* Today's Status */}
      {!todayLog && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <FiAlertTriangle className="text-yellow-600 text-xl" />
            <div>
              <p className="font-medium text-yellow-800">You haven't logged today's activities</p>
              <p className="text-sm text-yellow-700">Keep your streak going by logging your daily health activities!</p>
            </div>
          </div>
          <a href="/daily-log" className="btn-primary text-sm">Log Now</a>
        </div>
      )}

      {/* Disease Risks Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">🏥 Disease Risk Analysis</h2>
            <p className="text-sm text-gray-500">AI-powered health risk predictions based on your profile</p>
          </div>
          <button
            onClick={runAllPredictions}
            disabled={analyzing}
            className="btn-outline flex items-center space-x-2"
          >
            {analyzing ? (
              <>
                <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <FiActivity />
                <span>Analyze All</span>
              </>
            )}
          </button>
        </div>

        {latestPredictions.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { type: 'diabetes', icon: '🩸', name: 'Diabetes' },
              { type: 'heart_disease', icon: '❤️', name: 'Heart Disease' },
              { type: 'obesity', icon: '⚖️', name: 'Obesity' },
              { type: 'sleep_disorder', icon: '😴', name: 'Sleep Disorder' }
            ].map(disease => {
              const prediction = latestPredictions.find(p => p.type === disease.type);
              return (
                <div
                  key={disease.type}
                  className={`p-4 rounded-lg border-2 ${
                    prediction ? getRiskBadge(prediction.riskLevel) : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-2xl">{disease.icon}</span>
                    <span className="font-medium text-gray-900">{disease.name}</span>
                  </div>
                  {prediction ? (
                    <>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm capitalize">{prediction.riskLevel} Risk</span>
                        <span className="text-2xl font-bold">{prediction.riskScore}%</span>
                      </div>
                      <div className="w-full bg-white/50 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            prediction.riskScore < 30 ? 'bg-green-500' :
                            prediction.riskScore < 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${prediction.riskScore}%` }}
                        />
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-gray-500">Not analyzed yet</p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">No health analysis yet. Run an analysis to see your disease risks.</p>
            <button onClick={runAllPredictions} disabled={analyzing} className="btn-primary">
              {analyzing ? 'Analyzing...' : 'Run Health Analysis'}
            </button>
          </div>
        )}

        {/* Recommendations */}
        {latestPredictions.some(p => p.recommendations?.length > 0) && (
          <div className="mt-6 pt-6 border-t">
            <h3 className="font-medium text-gray-900 mb-3">💡 Key Recommendations</h3>
            <div className="grid md:grid-cols-2 gap-3">
              {latestPredictions.flatMap(p => p.recommendations?.slice(0, 2) || [])
                .slice(0, 4)
                .map((rec, i) => (
                  <div key={i} className="flex items-start p-3 bg-green-50 rounded-lg">
                    <FiCheckCircle className="text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{rec}</span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Streak Heatmap */}
      <StreakHeatmap logs={logs} />

      {/* Diet Plan & Weekly Report */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Diet Plan */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">🥗 Your Diet Plan</h2>
            <button onClick={generateDietPlan} className="text-sm text-primary-600 hover:text-primary-700">
              {dietPlan ? 'Regenerate' : 'Generate Plan'}
            </button>
          </div>

          {dietPlan ? (
            <div className="space-y-4">
              {/* Daily Calories */}
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
                <span className="font-medium text-gray-700">Daily Target</span>
                <span className="text-xl font-bold text-primary-600">{dietPlan.dailyCalories || 2000} kcal</span>
              </div>

              {/* Meals */}
              <div className="space-y-3">
                {['breakfast', 'lunch', 'dinner', 'snacks'].map(meal => {
                  const mealData = dietPlan.meals?.[meal];
                  if (!mealData) return null;
                  return (
                    <div key={meal} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium capitalize text-gray-700">{meal}</span>
                        <span className="text-sm text-gray-500">{mealData.calories} kcal</span>
                      </div>
                      <ul className="space-y-1">
                        {mealData.items?.slice(0, 3).map((item, i) => (
                          <li key={i} className="text-sm text-gray-600 flex items-center">
                            <span className="text-green-500 mr-2">•</span>
                            {item.name} {item.portion && <span className="text-gray-400 ml-1">({item.portion})</span>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              {/* Foods to Avoid */}
              {dietPlan.foodsToAvoid?.length > 0 && (
                <div className="p-3 bg-red-50 rounded-lg">
                  <p className="font-medium text-red-700 mb-2">⚠️ Foods to Avoid</p>
                  <div className="flex flex-wrap gap-2">
                    {dietPlan.foodsToAvoid.map((food, i) => (
                      <span key={i} className="px-2 py-1 bg-red-100 text-red-600 rounded text-sm">{food}</span>
                    ))}
                  </div>
                </div>
              )}

              <a href="/diet-plan" className="block text-center text-primary-600 hover:text-primary-700 text-sm">
                View Full Diet Plan →
              </a>
            </div>
          ) : (
            <div className="text-center py-8">
              <span className="text-4xl mb-4 block">🍽️</span>
              <p className="text-gray-600 mb-4">Get a personalized diet plan based on your health profile</p>
              <button onClick={generateDietPlan} className="btn-primary">Generate Diet Plan</button>
            </div>
          )}
        </div>

        {/* Weekly Report */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">📊 Weekly Health Report</h2>
            <FiCalendar className="text-gray-400" />
          </div>

          {weeklyReport ? (
            <div className="space-y-4">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-purple-50 rounded-lg text-center">
                  <FiMoon className="mx-auto text-purple-500 mb-1" />
                  <p className="text-xl font-bold text-gray-900">{weeklyReport.avgSleep || '7.2'}h</p>
                  <p className="text-xs text-gray-500">Avg Sleep</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg text-center">
                  <FiDroplet className="mx-auto text-blue-500 mb-1" />
                  <p className="text-xl font-bold text-gray-900">{weeklyReport.avgWater || '6.5'}</p>
                  <p className="text-xs text-gray-500">Avg Glasses</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg text-center">
                  <FiActivity className="mx-auto text-green-500 mb-1" />
                  <p className="text-xl font-bold text-gray-900">{weeklyReport.avgExercise || '35'}m</p>
                  <p className="text-xs text-gray-500">Avg Exercise</p>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg text-center">
                  <FiTrendingUp className="mx-auto text-orange-500 mb-1" />
                  <p className="text-xl font-bold text-gray-900">{weeklyReport.completionRate || '71'}%</p>
                  <p className="text-xs text-gray-500">Completion</p>
                </div>
              </div>

              {/* Health Trend */}
              <div className={`p-4 rounded-lg ${
                weeklyReport.trend === 'improving' ? 'bg-green-50 border border-green-200' :
                weeklyReport.trend === 'maintained' ? 'bg-blue-50 border border-blue-200' :
                'bg-yellow-50 border border-yellow-200'
              }`}>
                <p className="font-medium mb-1">
                  {weeklyReport.trend === 'improving' ? '📈 Great Progress!' :
                   weeklyReport.trend === 'maintained' ? '✅ Staying Consistent' :
                   '💪 Room for Improvement'}
                </p>
                <p className="text-sm text-gray-600">{weeklyReport.summary || 'Keep up the good work! Your health metrics are on track.'}</p>
              </div>

              {/* Achievements */}
              {weeklyReport.achievements?.length > 0 && (
                <div>
                  <p className="font-medium text-gray-700 mb-2">🏆 This Week's Wins</p>
                  <ul className="space-y-1">
                    {weeklyReport.achievements.slice(0, 3).map((ach, i) => (
                      <li key={i} className="text-sm text-gray-600 flex items-center">
                        <FiCheckCircle className="text-green-500 mr-2" />
                        {ach}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <a href="/analytics" className="block text-center text-primary-600 hover:text-primary-700 text-sm">
                View Detailed Analytics →
              </a>
            </div>
          ) : (
            <div className="text-center py-8">
              <span className="text-4xl mb-4 block">📈</span>
              <p className="text-gray-600 mb-2">Start logging daily to see your weekly report</p>
              <p className="text-sm text-gray-500">Track your progress and see health improvements over time</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Log Today */}
      {todayLog && (
        <div className="card bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <FiCheckCircle className="text-green-500 text-2xl" />
              <div>
                <p className="font-medium text-green-800">Today's Log Complete!</p>
                <div className="flex items-center space-x-4 mt-1 text-sm text-green-700">
                  <span>😴 {todayLog.sleep?.hours || 0}h sleep</span>
                  <span>💧 {todayLog.waterIntake || 0} glasses</span>
                  <span>🏃 {todayLog.exercise?.duration || 0}m exercise</span>
                </div>
              </div>
            </div>
            <a href="/daily-log" className="text-green-700 hover:text-green-800 text-sm">Edit →</a>
          </div>
        </div>
      )}
    </div>
  );
};

export default MainDashboard;
