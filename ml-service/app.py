from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
import pickle
import os

app = Flask(__name__)
CORS(app)

# Initialize models with pre-trained weights (simulated)
class HealthPredictor:
    def __init__(self):
        self.models = {}
        self.initialize_models()
    
    def initialize_models(self):
        """Initialize ML models for different predictions"""
        # In production, these would be loaded from trained model files
        # For now, we use rule-based scoring with ML-like output
        pass
    
    def encode_features(self, data):
        """Encode categorical features to numerical values"""
        encodings = {
            'gender': {'male': 0, 'female': 1, 'other': 2},
            'exerciseFrequency': {
                'never': 0, 'rarely': 1, '1-2 times/week': 2,
                '3-4 times/week': 3, 'daily': 4
            },
            'stressLevel': {'low': 0, 'moderate': 1, 'high': 2, 'very high': 3},
            'smokingHabit': {'never': 0, 'former': 1, 'occasional': 2, 'regular': 3},
            'alcoholConsumption': {'never': 0, 'occasional': 1, 'moderate': 2, 'heavy': 3},
            'dietType': {'vegan': 0, 'vegetarian': 1, 'eggetarian': 2, 'non-vegetarian': 3},
            'junkFoodFrequency': {
                'never': 0, 'rarely': 1, 'weekly': 2,
                '2-3 times/week': 3, 'daily': 4
            },
            'sugarIntake': {'low': 0, 'moderate': 1, 'high': 2}
        }
        
        encoded = {}
        for key, value in data.items():
            if key in encodings and isinstance(value, str):
                encoded[key] = encodings[key].get(value.lower(), 0)
            elif isinstance(value, bool):
                encoded[key] = 1 if value else 0
            elif isinstance(value, (int, float)):
                encoded[key] = value
            else:
                encoded[key] = 0
        
        return encoded
    
    def predict_diabetes(self, data):
        """Predict diabetes risk"""
        encoded = self.encode_features(data)
        
        risk_score = 0
        factors = []
        
        # BMI factor
        bmi = encoded.get('bmi', 22)
        if bmi > 30:
            risk_score += 25
            factors.append({'name': 'Obesity (BMI > 30)', 'impact': 'high', 'value': bmi})
        elif bmi > 25:
            risk_score += 15
            factors.append({'name': 'Overweight (BMI > 25)', 'impact': 'moderate', 'value': bmi})
        
        # Age factor
        age = encoded.get('age', 30)
        if age > 45:
            risk_score += 15
            factors.append({'name': 'Age over 45', 'impact': 'moderate', 'value': age})
        elif age > 35:
            risk_score += 8
        
        # Family history
        if encoded.get('familyDiabetes', 0):
            risk_score += 20
            factors.append({'name': 'Family history of diabetes', 'impact': 'high', 'value': True})
        
        # Lifestyle factors
        if encoded.get('exerciseFrequency', 2) < 2:
            risk_score += 10
            factors.append({'name': 'Sedentary lifestyle', 'impact': 'moderate', 'value': 'Low exercise'})
        
        if encoded.get('sugarIntake', 1) == 2:
            risk_score += 15
            factors.append({'name': 'High sugar intake', 'impact': 'high', 'value': 'High'})
        
        if encoded.get('junkFoodFrequency', 2) >= 3:
            risk_score += 10
            factors.append({'name': 'Frequent junk food consumption', 'impact': 'moderate', 'value': 'Frequent'})
        
        # Normalize score
        risk_score = min(100, risk_score)
        
        # Determine risk level
        if risk_score < 25:
            risk_level = 'low'
        elif risk_score < 50:
            risk_level = 'moderate'
        elif risk_score < 75:
            risk_level = 'high'
        else:
            risk_level = 'very high'
        
        recommendations = self.get_diabetes_recommendations(risk_level, factors)
        
        return {
            'riskLevel': risk_level,
            'riskScore': risk_score,
            'probability': risk_score,
            'factors': factors,
            'recommendations': recommendations
        }
    
    def predict_heart_disease(self, data):
        """Predict heart disease risk"""
        encoded = self.encode_features(data)
        
        risk_score = 0
        factors = []
        
        # Age and gender factors
        age = encoded.get('age', 30)
        gender = encoded.get('gender', 0)
        
        if gender == 0 and age > 45:  # Male over 45
            risk_score += 15
            factors.append({'name': 'Male over 45', 'impact': 'moderate', 'value': f'{age} years'})
        elif gender == 1 and age > 55:  # Female over 55
            risk_score += 15
            factors.append({'name': 'Female over 55', 'impact': 'moderate', 'value': f'{age} years'})
        
        # BMI
        bmi = encoded.get('bmi', 22)
        if bmi > 30:
            risk_score += 20
            factors.append({'name': 'Obesity', 'impact': 'high', 'value': bmi})
        elif bmi > 25:
            risk_score += 10
        
        # Smoking
        smoking = encoded.get('smokingHabit', 0)
        if smoking >= 2:
            risk_score += 25
            factors.append({'name': 'Smoking habit', 'impact': 'high', 'value': 'Smoker'})
        
        # Family history
        if encoded.get('familyHeartDisease', 0):
            risk_score += 20
            factors.append({'name': 'Family history of heart disease', 'impact': 'high', 'value': True})
        
        if encoded.get('familyHypertension', 0):
            risk_score += 15
            factors.append({'name': 'Family history of hypertension', 'impact': 'moderate', 'value': True})
        
        # Lifestyle
        if encoded.get('exerciseFrequency', 2) < 2:
            risk_score += 15
            factors.append({'name': 'Lack of physical activity', 'impact': 'moderate', 'value': 'Sedentary'})
        
        if encoded.get('stressLevel', 1) >= 2:
            risk_score += 10
            factors.append({'name': 'High stress levels', 'impact': 'moderate', 'value': 'High stress'})
        
        # Normalize
        risk_score = min(100, risk_score)
        
        if risk_score < 25:
            risk_level = 'low'
        elif risk_score < 50:
            risk_level = 'moderate'
        elif risk_score < 75:
            risk_level = 'high'
        else:
            risk_level = 'very high'
        
        recommendations = self.get_heart_recommendations(risk_level, factors)
        
        return {
            'riskLevel': risk_level,
            'riskScore': risk_score,
            'probability': risk_score,
            'factors': factors,
            'recommendations': recommendations
        }
    
    def predict_obesity(self, data):
        """Predict obesity risk"""
        encoded = self.encode_features(data)
        
        risk_score = 0
        factors = []
        
        # Current BMI
        bmi = encoded.get('bmi', 22)
        if bmi > 30:
            risk_score += 40
            factors.append({'name': 'Currently obese', 'impact': 'high', 'value': bmi})
        elif bmi > 25:
            risk_score += 25
            factors.append({'name': 'Currently overweight', 'impact': 'moderate', 'value': bmi})
        elif bmi > 23:
            risk_score += 10
        
        # Diet habits
        junk = encoded.get('junkFoodFrequency', 2)
        if junk >= 4:
            risk_score += 25
            factors.append({'name': 'Daily junk food consumption', 'impact': 'high', 'value': 'Daily'})
        elif junk >= 3:
            risk_score += 15
            factors.append({'name': 'Frequent junk food', 'impact': 'moderate', 'value': '2-3x/week'})
        
        # Exercise
        exercise = encoded.get('exerciseFrequency', 2)
        if exercise < 2:
            risk_score += 20
            factors.append({'name': 'Insufficient exercise', 'impact': 'high', 'value': 'Low activity'})
        
        # Sugar intake
        if encoded.get('sugarIntake', 1) == 2:
            risk_score += 15
            factors.append({'name': 'High sugar consumption', 'impact': 'moderate', 'value': 'High'})
        
        # Sleep (can affect metabolism)
        sleep = encoded.get('sleepDuration', 7)
        if sleep < 6 or sleep > 9:
            risk_score += 10
            factors.append({'name': 'Irregular sleep pattern', 'impact': 'moderate', 'value': f'{sleep}h'})
        
        risk_score = min(100, risk_score)
        
        if risk_score < 25:
            risk_level = 'low'
        elif risk_score < 50:
            risk_level = 'moderate'
        elif risk_score < 75:
            risk_level = 'high'
        else:
            risk_level = 'very high'
        
        recommendations = self.get_obesity_recommendations(risk_level, factors)
        
        return {
            'riskLevel': risk_level,
            'riskScore': risk_score,
            'probability': risk_score,
            'factors': factors,
            'recommendations': recommendations
        }
    
    def predict_sleep_disorder(self, data):
        """Predict sleep disorder risk"""
        encoded = self.encode_features(data)
        
        risk_score = 0
        factors = []
        
        # Sleep duration
        sleep = encoded.get('sleepDuration', 7)
        if sleep < 5:
            risk_score += 30
            factors.append({'name': 'Severe sleep deprivation', 'impact': 'high', 'value': f'{sleep}h'})
        elif sleep < 6:
            risk_score += 20
            factors.append({'name': 'Insufficient sleep', 'impact': 'moderate', 'value': f'{sleep}h'})
        elif sleep > 10:
            risk_score += 15
            factors.append({'name': 'Excessive sleep', 'impact': 'moderate', 'value': f'{sleep}h'})
        
        # Stress
        stress = encoded.get('stressLevel', 1)
        if stress >= 3:
            risk_score += 25
            factors.append({'name': 'Very high stress', 'impact': 'high', 'value': 'Very high'})
        elif stress >= 2:
            risk_score += 15
            factors.append({'name': 'High stress levels', 'impact': 'moderate', 'value': 'High'})
        
        # Screen time (estimated from lifestyle)
        screen = encoded.get('screenTime', 4)
        if screen > 8:
            risk_score += 20
            factors.append({'name': 'Excessive screen time', 'impact': 'moderate', 'value': f'{screen}h'})
        
        # BMI (obesity can cause sleep apnea)
        bmi = encoded.get('bmi', 22)
        if bmi > 30:
            risk_score += 20
            factors.append({'name': 'Obesity risk for sleep apnea', 'impact': 'moderate', 'value': bmi})
        
        # Caffeine/alcohol (general factors)
        if encoded.get('alcoholConsumption', 0) >= 2:
            risk_score += 15
            factors.append({'name': 'Alcohol consumption', 'impact': 'moderate', 'value': 'Moderate+'})
        
        risk_score = min(100, risk_score)
        
        if risk_score < 25:
            risk_level = 'low'
        elif risk_score < 50:
            risk_level = 'moderate'
        elif risk_score < 75:
            risk_level = 'high'
        else:
            risk_level = 'very high'
        
        recommendations = self.get_sleep_recommendations(risk_level, factors)
        
        return {
            'riskLevel': risk_level,
            'riskScore': risk_score,
            'probability': risk_score,
            'factors': factors,
            'recommendations': recommendations
        }
    
    def analyze_symptoms(self, data):
        """Analyze symptoms and predict possible conditions"""
        symptoms = [s.lower() for s in data.get('symptoms', [])]
        age = data.get('age', 30)
        
        # Symptom-condition mapping with weights
        condition_scores = {}
        
        symptom_map = {
            'fever': {
                'Flu': 30, 'Viral Infection': 25, 'COVID-19': 20,
                'Bacterial Infection': 20, 'Malaria': 10
            },
            'headache': {
                'Tension Headache': 30, 'Migraine': 25, 'Dehydration': 20,
                'Stress': 15, 'Eye Strain': 15, 'Sinusitis': 10
            },
            'chest pain': {
                'Muscle Strain': 25, 'Acid Reflux': 25, 'Anxiety': 20,
                'Costochondritis': 15, 'Cardiac Issues': 10
            },
            'fatigue': {
                'Sleep Deprivation': 30, 'Anemia': 20, 'Thyroid Issues': 15,
                'Depression': 15, 'Chronic Fatigue': 15, 'Vitamin Deficiency': 15
            },
            'dizziness': {
                'Low Blood Pressure': 25, 'Dehydration': 25, 'Inner Ear Issues': 20,
                'Anemia': 15, 'Vertigo': 15, 'Low Blood Sugar': 15
            },
            'breathing issues': {
                'Asthma': 30, 'Anxiety': 20, 'Respiratory Infection': 20,
                'Allergies': 20, 'COPD': 10
            },
            'cough': {
                'Common Cold': 30, 'Allergies': 20, 'Bronchitis': 20,
                'Acid Reflux': 15, 'Asthma': 15
            },
            'nausea': {
                'Food Poisoning': 25, 'Gastritis': 25, 'Migraine': 15,
                'Anxiety': 15, 'Pregnancy': 10, 'Motion Sickness': 10
            },
            'body ache': {
                'Flu': 30, 'Viral Infection': 25, 'Fibromyalgia': 15,
                'Over Exertion': 20, 'Arthritis': 10
            },
            'sore throat': {
                'Common Cold': 30, 'Strep Throat': 25, 'Allergies': 15,
                'Acid Reflux': 15, 'Tonsillitis': 15
            },
            'stomach pain': {
                'Gastritis': 25, 'Food Poisoning': 20, 'IBS': 15,
                'Appendicitis': 10, 'Ulcer': 15, 'Indigestion': 20
            },
            'back pain': {
                'Muscle Strain': 30, 'Poor Posture': 25, 'Herniated Disc': 15,
                'Sciatica': 15, 'Kidney Issues': 10
            },
            'joint pain': {
                'Arthritis': 30, 'Gout': 20, 'Lupus': 10,
                'Injury': 25, 'Bursitis': 15
            },
            'skin rash': {
                'Allergic Reaction': 30, 'Eczema': 20, 'Fungal Infection': 15,
                'Contact Dermatitis': 20, 'Psoriasis': 10
            },
            'weight loss': {
                'Hyperthyroidism': 25, 'Diabetes': 20, 'Depression': 15,
                'Cancer': 10, 'Digestive Issues': 20
            }
        }
        
        for symptom in symptoms:
            if symptom in symptom_map:
                for condition, score in symptom_map[symptom].items():
                    condition_scores[condition] = condition_scores.get(condition, 0) + score
        
        # If no known symptoms, return general assessment
        if not condition_scores:
            return {
                'possibleConditions': [
                    {'name': 'General Malaise', 'probability': 50}
                ],
                'recommendations': [
                    'Monitor your symptoms for changes',
                    'Stay hydrated and rest',
                    'Consult a doctor if symptoms persist or worsen'
                ]
            }
        
        # Sort by score and get top conditions
        sorted_conditions = sorted(
            condition_scores.items(),
            key=lambda x: x[1],
            reverse=True
        )[:5]
        
        # Calculate probabilities
        total_score = sum(score for _, score in sorted_conditions)
        possible_conditions = [
            {
                'name': condition,
                'probability': round((score / total_score) * 100)
            }
            for condition, score in sorted_conditions
        ]
        
        recommendations = [
            'This is an AI-assisted analysis and not a medical diagnosis',
            'Consult a healthcare professional for accurate diagnosis',
            'Rest and stay hydrated',
            'Monitor your symptoms and note any changes',
            'Seek immediate medical attention if symptoms are severe'
        ]
        
        return {
            'possibleConditions': possible_conditions,
            'recommendations': recommendations
        }
    
    def get_diabetes_recommendations(self, risk_level, factors):
        recommendations = []
        
        if risk_level in ['high', 'very high']:
            recommendations.append('Schedule a blood glucose test with your doctor')
            recommendations.append('Consider consultation with an endocrinologist')
        
        recommendations.extend([
            'Reduce sugar and refined carbohydrate intake',
            'Include more fiber-rich foods in your diet',
            'Exercise for at least 30 minutes daily',
            'Maintain a healthy weight',
            'Monitor blood sugar levels regularly'
        ])
        
        return recommendations
    
    def get_heart_recommendations(self, risk_level, factors):
        recommendations = []
        
        if risk_level in ['high', 'very high']:
            recommendations.append('Get a comprehensive cardiac checkup')
            recommendations.append('Consider consulting a cardiologist')
        
        recommendations.extend([
            'Quit smoking if applicable',
            'Reduce sodium intake',
            'Exercise regularly (at least 150 min/week)',
            'Manage stress through meditation or yoga',
            'Include omega-3 rich foods in diet',
            'Monitor blood pressure regularly'
        ])
        
        return recommendations
    
    def get_obesity_recommendations(self, risk_level, factors):
        recommendations = []
        
        if risk_level in ['high', 'very high']:
            recommendations.append('Consider consulting a nutritionist')
            recommendations.append('Create a structured weight management plan')
        
        recommendations.extend([
            'Reduce portion sizes',
            'Limit junk food and sugary drinks',
            'Increase physical activity gradually',
            'Track your calorie intake',
            'Choose whole grains over refined foods',
            'Stay hydrated with water instead of sugary beverages'
        ])
        
        return recommendations
    
    def get_sleep_recommendations(self, risk_level, factors):
        recommendations = []
        
        if risk_level in ['high', 'very high']:
            recommendations.append('Consider a sleep study consultation')
            recommendations.append('Evaluate for sleep apnea if overweight')
        
        recommendations.extend([
            'Maintain a consistent sleep schedule',
            'Limit screen time 1 hour before bed',
            'Create a dark, quiet sleeping environment',
            'Avoid caffeine after 2 PM',
            'Practice relaxation techniques before sleep',
            'Limit alcohol consumption, especially before bed'
        ])
        
        return recommendations


# Initialize predictor
predictor = HealthPredictor()


@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'OK', 'message': 'ML Service is running'})


@app.route('/predict/disease', methods=['POST'])
def predict_disease():
    try:
        data = request.get_json()
        disease_type = data.get('diseaseType', 'diabetes')
        
        if disease_type == 'diabetes':
            result = predictor.predict_diabetes(data)
        elif disease_type == 'heart_disease':
            result = predictor.predict_heart_disease(data)
        elif disease_type == 'obesity':
            result = predictor.predict_obesity(data)
        elif disease_type == 'sleep_disorder':
            result = predictor.predict_sleep_disorder(data)
        else:
            return jsonify({'error': 'Unknown disease type'}), 400
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/predict/symptoms', methods=['POST'])
def predict_symptoms():
    try:
        data = request.get_json()
        result = predictor.analyze_symptoms(data)
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    # Debug mode enables the interactive Werkzeug debugger, which allows
    # arbitrary code execution, so it must never be on by default or exposed
    # on all interfaces. Opt in locally with FLASK_DEBUG=1.
    debug = os.environ.get('FLASK_DEBUG', '0').lower() in ('1', 'true', 'yes')
    host = os.environ.get('ML_HOST', '127.0.0.1')
    port = int(os.environ.get('ML_PORT', '5001'))
    app.run(host=host, port=port, debug=debug)
