import { useState, useEffect } from 'react';
import { analyticsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { FiCalendar, FiTrendingUp, FiTrendingDown, FiMinus, FiActivity, FiDroplet, FiMoon, FiHeart } from 'react-icons/fi';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('week');
  const [trends, setTrends] = useState(null);
  const [report, setReport] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [trendsRes, reportRes] = await Promise.all([
        analyticsAPI.getTrends(period),
        analyticsAPI.getWeeklyReport()
      ]);
      setTrends(trendsRes.data.trends);
      setReport(reportRes.data.report);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend) => {
    if (trend > 0) return <FiTrendingUp className="text-green-500" />;
    if (trend < 0) return <FiTrendingDown className="text-red-500" />;
    return <FiMinus className="text-gray-500" />;
  };

  const getTrendColor = (trend, inverse = false) => {
    if (trend > 0) return inverse ? 'text-red-500' : 'text-green-500';
    if (trend < 0) return inverse ? 'text-green-500' : 'text-red-500';
    return 'text-gray-500';
  };

  // Sleep Chart Data
  const sleepChartData = {
    labels: trends?.sleep?.labels || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Sleep Hours',
        data: trends?.sleep?.data || [7, 6.5, 8, 7.5, 6, 9, 8],
        fill: true,
        borderColor: 'rgb(139, 92, 246)',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        tension: 0.4
      }
    ]
  };

  // Water Chart Data
  const waterChartData = {
    labels: trends?.water?.labels || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Glasses of Water',
        data: trends?.water?.data || [6, 8, 5, 7, 8, 6, 7],
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderRadius: 6
      }
    ]
  };

  // Exercise Chart Data
  const exerciseChartData = {
    labels: trends?.exercise?.labels || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Exercise Minutes',
        data: trends?.exercise?.data || [30, 45, 0, 60, 30, 90, 45],
        fill: true,
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.4
      }
    ]
  };

  // Mood Distribution Data
  const moodChartData = {
    labels: ['Excellent', 'Good', 'Okay', 'Bad', 'Very Bad'],
    datasets: [
      {
        data: trends?.mood?.data || [15, 40, 30, 10, 5],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(251, 191, 36, 0.8)',
          'rgba(249, 115, 22, 0.8)',
          'rgba(239, 68, 68, 0.8)'
        ],
        borderWidth: 0
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      }
    },
    cutout: '60%'
  };

  if (loading) {
    return <LoadingSpinner text="Loading analytics..." />;
  }

  return (
    <div className="max-w-7xl mx-auto animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Health Analytics</h1>
          <p className="text-gray-600 mt-1">Track your health trends and progress over time</p>
        </div>

        {/* Period Selector */}
        <div className="flex items-center space-x-2 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setPeriod('week')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              period === 'week'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Week
          </button>
          <button
            onClick={() => setPeriod('month')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              period === 'month'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Month
          </button>
          <button
            onClick={() => setPeriod('year')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              period === 'year'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Year
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <FiMoon className="text-purple-500 text-xl" />
            {getTrendIcon(trends?.sleepTrend)}
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {trends?.avgSleep || '7.2'}h
          </p>
          <p className="text-sm text-gray-500">Avg Sleep</p>
          <p className={`text-xs mt-1 ${getTrendColor(trends?.sleepTrend)}`}>
            {trends?.sleepTrend > 0 ? '+' : ''}{trends?.sleepTrend || 0}% from last {period}
          </p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <FiDroplet className="text-blue-500 text-xl" />
            {getTrendIcon(trends?.waterTrend)}
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {trends?.avgWater || '6.8'}
          </p>
          <p className="text-sm text-gray-500">Avg Glasses/Day</p>
          <p className={`text-xs mt-1 ${getTrendColor(trends?.waterTrend)}`}>
            {trends?.waterTrend > 0 ? '+' : ''}{trends?.waterTrend || 0}% from last {period}
          </p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <FiActivity className="text-green-500 text-xl" />
            {getTrendIcon(trends?.exerciseTrend)}
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {trends?.avgExercise || '45'}m
          </p>
          <p className="text-sm text-gray-500">Avg Exercise</p>
          <p className={`text-xs mt-1 ${getTrendColor(trends?.exerciseTrend)}`}>
            {trends?.exerciseTrend > 0 ? '+' : ''}{trends?.exerciseTrend || 0}% from last {period}
          </p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <FiHeart className="text-red-500 text-xl" />
            {getTrendIcon(trends?.scoreTrend)}
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {trends?.healthScore || '75'}
          </p>
          <p className="text-sm text-gray-500">Health Score</p>
          <p className={`text-xs mt-1 ${getTrendColor(trends?.scoreTrend)}`}>
            {trends?.scoreTrend > 0 ? '+' : ''}{trends?.scoreTrend || 0}% from last {period}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Sleep Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">😴 Sleep Pattern</h3>
            <span className="text-sm text-gray-500">Hours per night</span>
          </div>
          <div className="h-64">
            <Line data={sleepChartData} options={chartOptions} />
          </div>
        </div>

        {/* Water Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">💧 Hydration</h3>
            <span className="text-sm text-gray-500">Glasses per day</span>
          </div>
          <div className="h-64">
            <Bar data={waterChartData} options={chartOptions} />
          </div>
        </div>

        {/* Exercise Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">🏃 Exercise Activity</h3>
            <span className="text-sm text-gray-500">Minutes per day</span>
          </div>
          <div className="h-64">
            <Line data={exerciseChartData} options={chartOptions} />
          </div>
        </div>

        {/* Mood Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">😊 Mood Distribution</h3>
            <span className="text-sm text-gray-500">This {period}</span>
          </div>
          <div className="h-64">
            <Doughnut data={moodChartData} options={doughnutOptions} />
          </div>
        </div>
      </div>

      {/* Weekly Report */}
      {report && (
        <div className="card">
          <div className="flex items-center space-x-3 mb-6">
            <FiCalendar className="text-primary-600 text-xl" />
            <h2 className="text-xl font-semibold text-gray-900">Weekly Health Report</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Achievements */}
            <div>
              <h3 className="font-medium text-gray-700 mb-3">🏆 Achievements</h3>
              <ul className="space-y-2">
                {(report.achievements || [
                  'Maintained sleep schedule 5/7 days',
                  'Hit hydration goal 4 times',
                  'Exercised 3+ days this week'
                ]).map((achievement, index) => (
                  <li key={index} className="flex items-center text-sm text-gray-600">
                    <span className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-2 text-xs">
                      ✓
                    </span>
                    {achievement}
                  </li>
                ))}
              </ul>
            </div>

            {/* Areas to Improve */}
            <div>
              <h3 className="font-medium text-gray-700 mb-3">📈 Areas to Improve</h3>
              <ul className="space-y-2">
                {(report.improvements || [
                  'Increase water intake on weekdays',
                  'Add more vegetables to meals',
                  'Try to sleep earlier'
                ]).map((improvement, index) => (
                  <li key={index} className="flex items-center text-sm text-gray-600">
                    <span className="w-6 h-6 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center mr-2 text-xs">
                      !
                    </span>
                    {improvement}
                  </li>
                ))}
              </ul>
            </div>

            {/* Next Week Goals */}
            <div>
              <h3 className="font-medium text-gray-700 mb-3">🎯 Goals for Next Week</h3>
              <ul className="space-y-2">
                {(report.goals || [
                  'Sleep 7+ hours every night',
                  'Drink 8 glasses of water daily',
                  'Exercise at least 30 mins/day'
                ]).map((goal, index) => (
                  <li key={index} className="flex items-center text-sm text-gray-600">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-2 text-xs">
                      →
                    </span>
                    {goal}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Overall Summary */}
          {report.summary && (
            <div className="mt-6 p-4 bg-gradient-to-r from-primary-50 to-secondary-50 rounded-lg">
              <h3 className="font-medium text-gray-700 mb-2">📝 Summary</h3>
              <p className="text-gray-600">{report.summary}</p>
            </div>
          )}
        </div>
      )}

      {/* Insights */}
      <div className="mt-6 grid md:grid-cols-2 gap-6">
        <div className="card bg-gradient-to-br from-purple-50 to-indigo-50">
          <h3 className="font-semibold text-gray-900 mb-3">💡 AI Insights</h3>
          <ul className="space-y-3">
            {(trends?.insights || [
              'Your sleep quality tends to improve on weekends',
              'Higher water intake correlates with better mood',
              'Morning exercise shows positive impact on energy levels'
            ]).map((insight, index) => (
              <li key={index} className="flex items-start text-sm text-gray-700">
                <span className="text-indigo-500 mr-2">•</span>
                {insight}
              </li>
            ))}
          </ul>
        </div>

        <div className="card bg-gradient-to-br from-green-50 to-emerald-50">
          <h3 className="font-semibold text-gray-900 mb-3">✨ Recommendations</h3>
          <ul className="space-y-3">
            {(trends?.recommendations || [
              'Try maintaining a consistent sleep schedule',
              'Set reminders to drink water throughout the day',
              'Consider adding variety to your exercise routine'
            ]).map((rec, index) => (
              <li key={index} className="flex items-start text-sm text-gray-700">
                <span className="text-green-500 mr-2">✓</span>
                {rec}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
