import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { analyticsAPI, logsAPI, predictionsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  FiActivity, FiHeart, FiDroplet, FiMoon, 
  FiTrendingUp, FiAlertCircle, FiArrowRight, FiZap
} from 'react-icons/fi';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [streaks, setStreaks] = useState(null);
  const [riskSummary, setRiskSummary] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [analyticsRes, streaksRes, predictionsRes] = await Promise.all([
        analyticsAPI.getDashboard(),
        logsAPI.getStreaks(),
        predictionsAPI.getPredictionSummary()
      ]);

      setAnalytics(analyticsRes.data.analytics);
      setStreaks(streaksRes.data.streak);
      setRiskSummary(predictionsRes.data.summary);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  const getRiskColor = (level) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-50';
      case 'moderate': return 'text-yellow-600 bg-yellow-50';
      case 'high': return 'text-orange-600 bg-orange-50';
      case 'very high': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatDiseaseType = (type) => {
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  // Chart data for health score trend
  const healthScoreChartData = {
    labels: analytics?.trends?.healthScore?.map(item => 
      new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' })
    ) || [],
    datasets: [
      {
        label: 'Health Score',
        data: analytics?.trends?.healthScore?.map(item => item.value) || [],
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        grid: { color: 'rgba(0,0,0,0.05)' }
      },
      x: {
        grid: { display: false }
      }
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-primary-100 rounded-lg">
              <FiActivity className="text-primary-600 text-xl" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Health Score</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics?.averages?.healthScore || 0}
                <span className="text-sm font-normal text-gray-500">/100</span>
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-100 rounded-lg">
              <FiMoon className="text-blue-600 text-xl" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Avg Sleep</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics?.averages?.sleep || 0}
                <span className="text-sm font-normal text-gray-500">hrs</span>
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-cyan-100 rounded-lg">
              <FiDroplet className="text-cyan-600 text-xl" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Avg Water</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics?.averages?.water || 0}
                <span className="text-sm font-normal text-gray-500">gl</span>
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-orange-100 rounded-lg">
              <FiZap className="text-orange-600 text-xl" />
            </div>
            <div>
              <p className="text-sm text-gray-500">BMI</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics?.profile?.bmi?.toFixed(1) || '--'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Health Score Chart */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Health Score Trend</h2>
            <Link to="/analytics" className="text-primary-600 text-sm hover:underline flex items-center">
              View Details <FiArrowRight className="ml-1" />
            </Link>
          </div>
          {analytics?.trends?.healthScore?.length > 0 ? (
            <Line data={healthScoreChartData} options={chartOptions} />
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-500">
              <p>Start logging daily to see your health trends</p>
            </div>
          )}
        </div>

        {/* Streaks */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Streaks</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">📝</span>
                <span className="text-gray-700">Logging</span>
              </div>
              <div className="text-right">
                <span className="text-xl font-bold text-primary-600">
                  {streaks?.loggingStreak?.current || 0}
                </span>
                <span className="text-sm text-gray-500 ml-1">days</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">😴</span>
                <span className="text-gray-700">Sleep</span>
              </div>
              <div className="text-right">
                <span className="text-xl font-bold text-blue-600">
                  {streaks?.sleepStreak?.current || 0}
                </span>
                <span className="text-sm text-gray-500 ml-1">days</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">🏃</span>
                <span className="text-gray-700">Exercise</span>
              </div>
              <div className="text-right">
                <span className="text-xl font-bold text-green-600">
                  {streaks?.exerciseStreak?.current || 0}
                </span>
                <span className="text-sm text-gray-500 ml-1">days</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">💧</span>
                <span className="text-gray-700">Hydration</span>
              </div>
              <div className="text-right">
                <span className="text-xl font-bold text-cyan-600">
                  {streaks?.hydrationStreak?.current || 0}
                </span>
                <span className="text-sm text-gray-500 ml-1">days</span>
              </div>
            </div>

            <div className="pt-3 border-t">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Total Points</span>
                <span className="text-xl font-bold text-primary-600">
                  {streaks?.totalPoints || 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Risk Predictions */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Disease Risk Overview</h2>
          <Link to="/predictions" className="text-primary-600 text-sm hover:underline flex items-center">
            View All Predictions <FiArrowRight className="ml-1" />
          </Link>
        </div>

        {riskSummary.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {riskSummary.map((prediction) => (
              <div key={prediction.type} className={`p-4 rounded-lg ${getRiskColor(prediction.riskLevel)}`}>
                <div className="flex items-center space-x-2 mb-2">
                  <FiHeart />
                  <span className="font-medium">{formatDiseaseType(prediction.type)}</span>
                </div>
                <p className="text-2xl font-bold">{prediction.riskScore}%</p>
                <p className="text-sm capitalize">{prediction.riskLevel} Risk</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <FiAlertCircle className="mx-auto text-4xl text-gray-400 mb-3" />
            <p className="text-gray-600">No predictions yet</p>
            <Link to="/predictions" className="text-primary-600 hover:underline text-sm">
              Get your first risk assessment
            </Link>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/daily-log" className="card card-hover text-center">
          <span className="text-3xl mb-2 block">📝</span>
          <span className="font-medium text-gray-700">Log Today</span>
        </Link>
        <Link to="/symptoms" className="card card-hover text-center">
          <span className="text-3xl mb-2 block">🩺</span>
          <span className="font-medium text-gray-700">Check Symptoms</span>
        </Link>
        <Link to="/diet-plan" className="card card-hover text-center">
          <span className="text-3xl mb-2 block">🥗</span>
          <span className="font-medium text-gray-700">Diet Plan</span>
        </Link>
        <Link to="/profile" className="card card-hover text-center">
          <span className="text-3xl mb-2 block">👤</span>
          <span className="font-medium text-gray-700">Update Profile</span>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
