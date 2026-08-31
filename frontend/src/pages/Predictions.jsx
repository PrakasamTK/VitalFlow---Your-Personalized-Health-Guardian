import { useState, useEffect } from 'react';
import { predictionsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { FiHeart, FiActivity, FiMoon, FiAlertCircle, FiRefreshCw, FiInfo } from 'react-icons/fi';

const Predictions = () => {
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState('');
  const [predictions, setPredictions] = useState({
    diabetes: null,
    heart_disease: null,
    obesity: null,
    sleep_disorder: null
  });

  const diseaseTypes = [
    {
      id: 'diabetes',
      name: 'Diabetes',
      icon: '🩸',
      description: 'Analyzes blood sugar risk factors based on your lifestyle and family history',
      color: 'blue'
    },
    {
      id: 'heart_disease',
      name: 'Heart Disease',
      icon: '❤️',
      description: 'Evaluates cardiovascular health risks based on multiple factors',
      color: 'red'
    },
    {
      id: 'obesity',
      name: 'Obesity',
      icon: '⚖️',
      description: 'Assesses weight-related health risks based on BMI and habits',
      color: 'orange'
    },
    {
      id: 'sleep_disorder',
      name: 'Sleep Disorder',
      icon: '😴',
      description: 'Evaluates sleep quality and potential sleep-related issues',
      color: 'purple'
    }
  ];

  useEffect(() => {
    fetchPredictions();
  }, []);

  const fetchPredictions = async () => {
    try {
      const response = await predictionsAPI.getPredictions(null, 20);
      const latest = {};
      
      response.data.predictions.forEach(pred => {
        if (!latest[pred.type]) {
          latest[pred.type] = pred;
        }
      });

      setPredictions(prev => ({ ...prev, ...latest }));
    } catch (error) {
      console.error('Error fetching predictions:', error);
    } finally {
      setLoading(false);
    }
  };

  const runPrediction = async (diseaseType) => {
    setPredicting(diseaseType);
    try {
      const response = await predictionsAPI.getDiseasePrediction(diseaseType);
      setPredictions(prev => ({
        ...prev,
        [diseaseType]: response.data.prediction
      }));
      toast.success('Prediction completed!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to run prediction');
    } finally {
      setPredicting('');
    }
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'low': return { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200' };
      case 'moderate': return { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200' };
      case 'high': return { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' };
      case 'very high': return { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200' };
      default: return { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' };
    }
  };

  const getRiskProgress = (score) => {
    if (score < 25) return 'w-1/4 bg-green-500';
    if (score < 50) return 'w-1/2 bg-yellow-500';
    if (score < 75) return 'w-3/4 bg-orange-500';
    return 'w-full bg-red-500';
  };

  if (loading) {
    return <LoadingSpinner text="Loading predictions..." />;
  }

  return (
    <div className="max-w-6xl mx-auto animate-fadeIn">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Disease Risk Predictions</h1>
        <p className="text-gray-600 mt-1">
          AI-powered analysis of your potential health risks based on your profile and habits
        </p>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-start space-x-3">
        <FiInfo className="text-blue-600 text-xl flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-blue-800 font-medium">Important Disclaimer</p>
          <p className="text-blue-700 text-sm">
            These predictions are for informational purposes only and should not replace professional medical advice.
            Always consult with a healthcare provider for proper diagnosis and treatment.
          </p>
        </div>
      </div>

      {/* Disease Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {diseaseTypes.map((disease) => {
          const prediction = predictions[disease.id];
          const colors = prediction ? getRiskColor(prediction.riskLevel) : null;

          return (
            <div key={disease.id} className="card">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-3xl">{disease.icon}</span>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">{disease.name}</h2>
                    <p className="text-sm text-gray-500">{disease.description}</p>
                  </div>
                </div>
              </div>

              {/* Prediction Result */}
              {prediction ? (
                <div className="space-y-4">
                  {/* Risk Score */}
                  <div className={`p-4 rounded-lg ${colors.bg} border ${colors.border}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`font-semibold ${colors.text} capitalize`}>
                        {prediction.riskLevel} Risk
                      </span>
                      <span className={`text-2xl font-bold ${colors.text}`}>
                        {prediction.riskScore}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className={`h-2 rounded-full transition-all ${getRiskProgress(prediction.riskScore)}`} />
                    </div>
                  </div>

                  {/* Risk Factors */}
                  {prediction.factors && prediction.factors.length > 0 && (
                    <div>
                      <h3 className="font-medium text-gray-700 mb-2">Risk Factors</h3>
                      <ul className="space-y-1">
                        {prediction.factors.slice(0, 4).map((factor, index) => (
                          <li key={index} className="flex items-center text-sm text-gray-600">
                            <span className={`w-2 h-2 rounded-full mr-2 ${
                              factor.impact === 'high' ? 'bg-red-500' :
                              factor.impact === 'moderate' ? 'bg-yellow-500' : 'bg-green-500'
                            }`} />
                            {factor.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Recommendations */}
                  {prediction.recommendations && prediction.recommendations.length > 0 && (
                    <div>
                      <h3 className="font-medium text-gray-700 mb-2">Recommendations</h3>
                      <ul className="space-y-1">
                        {prediction.recommendations.slice(0, 3).map((rec, index) => (
                          <li key={index} className="flex items-start text-sm text-gray-600">
                            <span className="text-green-500 mr-2">✓</span>
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Last Updated */}
                  <p className="text-xs text-gray-400">
                    Last analyzed: {new Date(prediction.createdAt).toLocaleDateString()}
                  </p>

                  {/* Re-run Button */}
                  <button
                    onClick={() => runPrediction(disease.id)}
                    disabled={predicting === disease.id}
                    className="w-full btn-outline flex items-center justify-center space-x-2"
                  >
                    {predicting === disease.id ? (
                      <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <FiRefreshCw />
                        <span>Re-analyze</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                /* No Prediction Yet */
                <div className="text-center py-6">
                  <FiAlertCircle className="mx-auto text-4xl text-gray-400 mb-3" />
                  <p className="text-gray-600 mb-4">No prediction yet</p>
                  <button
                    onClick={() => runPrediction(disease.id)}
                    disabled={predicting === disease.id}
                    className="btn-primary flex items-center justify-center space-x-2 mx-auto"
                  >
                    {predicting === disease.id ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <FiActivity />
                        <span>Run Analysis</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tips Section */}
      <div className="mt-8 card bg-gradient-to-r from-primary-50 to-secondary-50">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">💡 Tips for Better Predictions</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="flex items-start space-x-3">
            <span className="text-2xl">👤</span>
            <div>
              <p className="font-medium text-gray-700">Complete Your Profile</p>
              <p className="text-sm text-gray-600">More data means more accurate predictions</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <span className="text-2xl">📝</span>
            <div>
              <p className="font-medium text-gray-700">Log Daily</p>
              <p className="text-sm text-gray-600">Regular logs help track changes over time</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <span className="text-2xl">👨‍👩‍👧</span>
            <div>
              <p className="font-medium text-gray-700">Add Family History</p>
              <p className="text-sm text-gray-600">Genetic factors are important indicators</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Predictions;
