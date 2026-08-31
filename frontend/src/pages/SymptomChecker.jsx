import { useState } from 'react';
import { predictionsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { FiSearch, FiX, FiAlertTriangle, FiCheckCircle, FiInfo } from 'react-icons/fi';

const SymptomChecker = () => {
  const [symptoms, setSymptoms] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);

  const allSymptoms = [
    // General
    { id: 'fatigue', name: 'Fatigue', category: 'General' },
    { id: 'fever', name: 'Fever', category: 'General' },
    { id: 'chills', name: 'Chills', category: 'General' },
    { id: 'weakness', name: 'Weakness', category: 'General' },
    { id: 'weight_loss', name: 'Unexplained Weight Loss', category: 'General' },
    { id: 'weight_gain', name: 'Unexplained Weight Gain', category: 'General' },
    { id: 'night_sweats', name: 'Night Sweats', category: 'General' },
    
    // Head & Neurological
    { id: 'headache', name: 'Headache', category: 'Head' },
    { id: 'dizziness', name: 'Dizziness', category: 'Head' },
    { id: 'confusion', name: 'Confusion', category: 'Head' },
    { id: 'memory_loss', name: 'Memory Problems', category: 'Head' },
    { id: 'blurred_vision', name: 'Blurred Vision', category: 'Head' },
    
    // Respiratory
    { id: 'cough', name: 'Cough', category: 'Respiratory' },
    { id: 'shortness_breath', name: 'Shortness of Breath', category: 'Respiratory' },
    { id: 'wheezing', name: 'Wheezing', category: 'Respiratory' },
    { id: 'chest_tightness', name: 'Chest Tightness', category: 'Respiratory' },
    { id: 'sore_throat', name: 'Sore Throat', category: 'Respiratory' },
    
    // Cardiovascular
    { id: 'chest_pain', name: 'Chest Pain', category: 'Cardiovascular' },
    { id: 'palpitations', name: 'Heart Palpitations', category: 'Cardiovascular' },
    { id: 'swelling_legs', name: 'Swollen Legs/Ankles', category: 'Cardiovascular' },
    { id: 'high_bp', name: 'High Blood Pressure', category: 'Cardiovascular' },
    
    // Digestive
    { id: 'nausea', name: 'Nausea', category: 'Digestive' },
    { id: 'vomiting', name: 'Vomiting', category: 'Digestive' },
    { id: 'abdominal_pain', name: 'Abdominal Pain', category: 'Digestive' },
    { id: 'bloating', name: 'Bloating', category: 'Digestive' },
    { id: 'constipation', name: 'Constipation', category: 'Digestive' },
    { id: 'diarrhea', name: 'Diarrhea', category: 'Digestive' },
    { id: 'loss_appetite', name: 'Loss of Appetite', category: 'Digestive' },
    
    // Musculoskeletal
    { id: 'joint_pain', name: 'Joint Pain', category: 'Musculoskeletal' },
    { id: 'muscle_pain', name: 'Muscle Pain', category: 'Musculoskeletal' },
    { id: 'back_pain', name: 'Back Pain', category: 'Musculoskeletal' },
    { id: 'stiffness', name: 'Stiffness', category: 'Musculoskeletal' },
    
    // Skin
    { id: 'rash', name: 'Skin Rash', category: 'Skin' },
    { id: 'itching', name: 'Itching', category: 'Skin' },
    { id: 'dry_skin', name: 'Dry Skin', category: 'Skin' },
    { id: 'bruising', name: 'Easy Bruising', category: 'Skin' },
    
    // Mental Health
    { id: 'anxiety', name: 'Anxiety', category: 'Mental Health' },
    { id: 'depression', name: 'Depression', category: 'Mental Health' },
    { id: 'insomnia', name: 'Insomnia', category: 'Mental Health' },
    { id: 'mood_swings', name: 'Mood Swings', category: 'Mental Health' },
    
    // Other
    { id: 'frequent_urination', name: 'Frequent Urination', category: 'Other' },
    { id: 'excessive_thirst', name: 'Excessive Thirst', category: 'Other' },
    { id: 'increased_hunger', name: 'Increased Hunger', category: 'Other' },
    { id: 'numbness', name: 'Numbness/Tingling', category: 'Other' }
  ];

  const categories = [...new Set(allSymptoms.map(s => s.category))];

  const filteredSymptoms = allSymptoms.filter(symptom =>
    symptom.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    symptom.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedSymptoms = categories.reduce((acc, category) => {
    acc[category] = filteredSymptoms.filter(s => s.category === category);
    return acc;
  }, {});

  const toggleSymptom = (symptom) => {
    if (symptoms.find(s => s.id === symptom.id)) {
      setSymptoms(symptoms.filter(s => s.id !== symptom.id));
    } else {
      setSymptoms([...symptoms, symptom]);
    }
  };

  const removeSymptom = (symptomId) => {
    setSymptoms(symptoms.filter(s => s.id !== symptomId));
  };

  const analyzeSymptoms = async () => {
    if (symptoms.length === 0) {
      toast.error('Please select at least one symptom');
      return;
    }

    setAnalyzing(true);
    try {
      const response = await predictionsAPI.analyzeSymptoms(symptoms.map(s => s.id));
      setResults(response.data.analysis);
      toast.success('Analysis complete!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to analyze symptoms');
    } finally {
      setAnalyzing(false);
    }
  };

  const clearAll = () => {
    setSymptoms([]);
    setResults(null);
    setSearchTerm('');
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-fadeIn">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Symptom Checker</h1>
        <p className="text-gray-600 mt-1">
          Select your symptoms for AI-powered health analysis
        </p>
      </div>

      {/* Disclaimer */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 flex items-start space-x-3">
        <FiAlertTriangle className="text-yellow-600 text-xl flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-yellow-800 font-medium">Medical Disclaimer</p>
          <p className="text-yellow-700 text-sm">
            This tool is for informational purposes only and does not provide medical diagnosis.
            If you're experiencing severe symptoms, please seek immediate medical attention.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Symptom Selection */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search */}
          <div className="card">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search symptoms..."
                className="input pl-10"
              />
            </div>
          </div>

          {/* Selected Symptoms */}
          {symptoms.length > 0 && (
            <div className="card">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-gray-700">Selected Symptoms ({symptoms.length})</h2>
                <button onClick={clearAll} className="text-sm text-red-600 hover:text-red-700">
                  Clear All
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {symptoms.map(symptom => (
                  <span
                    key={symptom.id}
                    className="inline-flex items-center px-3 py-1 rounded-full bg-primary-100 text-primary-700"
                  >
                    {symptom.name}
                    <button
                      onClick={() => removeSymptom(symptom.id)}
                      className="ml-2 hover:text-primary-900"
                    >
                      <FiX size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Symptom Categories */}
          <div className="space-y-4">
            {categories.map(category => {
              const categorySymptoms = groupedSymptoms[category];
              if (categorySymptoms.length === 0) return null;

              return (
                <div key={category} className="card">
                  <h3 className="font-semibold text-gray-700 mb-3">{category}</h3>
                  <div className="flex flex-wrap gap-2">
                    {categorySymptoms.map(symptom => {
                      const isSelected = symptoms.find(s => s.id === symptom.id);
                      return (
                        <button
                          key={symptom.id}
                          onClick={() => toggleSymptom(symptom)}
                          className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                            isSelected
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {symptom.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Analysis Panel */}
        <div className="lg:col-span-1">
          <div className="card sticky top-4">
            <h2 className="font-semibold text-gray-900 mb-4">Analysis</h2>

            {!results ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FiSearch className="text-2xl text-gray-400" />
                </div>
                <p className="text-gray-600 mb-4">
                  Select symptoms and click analyze to get AI-powered insights
                </p>
                <button
                  onClick={analyzeSymptoms}
                  disabled={symptoms.length === 0 || analyzing}
                  className="btn-primary w-full flex items-center justify-center space-x-2"
                >
                  {analyzing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <FiSearch />
                      <span>Analyze Symptoms</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Possible Conditions */}
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-3">Possible Conditions</h3>
                  <div className="space-y-3">
                    {results.possibleConditions?.map((condition, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">{condition.name}</span>
                          <span className={`text-xs px-2 py-1 rounded-full ${getSeverityColor(condition.severity)}`}>
                            {condition.probability}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              condition.probability > 70 ? 'bg-red-500' :
                              condition.probability > 40 ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${condition.probability}%` }}
                          />
                        </div>
                        {condition.description && (
                          <p className="text-xs text-gray-500 mt-2">{condition.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommendations */}
                {results.recommendations && results.recommendations.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-3">Recommendations</h3>
                    <ul className="space-y-2">
                      {results.recommendations.map((rec, index) => (
                        <li key={index} className="flex items-start text-sm text-gray-600">
                          <FiCheckCircle className="text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Urgency Level */}
                {results.urgencyLevel && (
                  <div className={`p-3 rounded-lg ${
                    results.urgencyLevel === 'high' ? 'bg-red-50 border border-red-200' :
                    results.urgencyLevel === 'medium' ? 'bg-yellow-50 border border-yellow-200' :
                    'bg-green-50 border border-green-200'
                  }`}>
                    <p className={`font-medium ${
                      results.urgencyLevel === 'high' ? 'text-red-700' :
                      results.urgencyLevel === 'medium' ? 'text-yellow-700' :
                      'text-green-700'
                    }`}>
                      {results.urgencyLevel === 'high' ? '⚠️ Seek Medical Attention' :
                       results.urgencyLevel === 'medium' ? '🔔 Schedule a Doctor Visit' :
                       '✓ Monitor Your Symptoms'}
                    </p>
                  </div>
                )}

                {/* Re-analyze Button */}
                <button
                  onClick={analyzeSymptoms}
                  disabled={analyzing}
                  className="btn-outline w-full flex items-center justify-center space-x-2"
                >
                  {analyzing ? (
                    <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <FiSearch />
                      <span>Re-analyze</span>
                    </>
                  )}
                </button>

                {/* Clear Results */}
                <button
                  onClick={() => setResults(null)}
                  className="text-sm text-gray-500 hover:text-gray-700 w-full text-center"
                >
                  Clear Results
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SymptomChecker;
