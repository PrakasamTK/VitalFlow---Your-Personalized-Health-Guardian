import pytest

RISK_LEVELS = {'low', 'moderate', 'high', 'very high'}
DISEASE_TYPES = ['diabetes', 'heart_disease', 'obesity', 'sleep_disorder']

HEALTHY_PROFILE = {
    'age': 30,
    'gender': 'female',
    'bmi': 22,
    'sleepDuration': 8,
    'exerciseFrequency': 'daily',
    'stressLevel': 'low',
    'smokingHabit': 'never',
    'alcoholConsumption': 'never',
    'dietType': 'vegetarian',
    'junkFoodFrequency': 'never',
    'sugarIntake': 'low',
    'familyDiabetes': False,
    'familyHeartDisease': False,
    'familyHypertension': False,
}


def test_health_check(client):
    res = client.get('/health')

    assert res.status_code == 200
    assert res.get_json()['status'] == 'OK'


@pytest.mark.parametrize('disease_type', DISEASE_TYPES)
def test_disease_prediction_response_shape(client, disease_type):
    res = client.post('/predict/disease', json={**HEALTHY_PROFILE, 'diseaseType': disease_type})

    assert res.status_code == 200
    body = res.get_json()
    assert body['riskLevel'] in RISK_LEVELS
    assert 0 <= body['riskScore'] <= 100
    assert isinstance(body['factors'], list)
    assert isinstance(body['recommendations'], list)
    assert body['recommendations'], 'expected at least one recommendation'


def test_unknown_disease_type_is_rejected(client):
    res = client.post('/predict/disease', json={**HEALTHY_PROFILE, 'diseaseType': 'flu'})

    assert res.status_code == 400
    assert 'error' in res.get_json()


def test_healthy_profile_has_low_diabetes_risk(health_predictor):
    result = health_predictor.predict_diabetes(HEALTHY_PROFILE)

    assert result['riskScore'] == 0
    assert result['riskLevel'] == 'low'


def test_high_risk_profile_has_very_high_diabetes_risk(health_predictor):
    profile = {
        **HEALTHY_PROFILE,
        'bmi': 32,                       # > 30: +25
        'age': 50,                       # > 45: +15
        'familyDiabetes': True,          # +20
        'exerciseFrequency': 'never',    # < 2: +10
        'sugarIntake': 'high',           # +15
        'junkFoodFrequency': 'daily',    # >= 3: +10
    }

    result = health_predictor.predict_diabetes(profile)

    assert result['riskScore'] == 95
    assert result['riskLevel'] == 'very high'
    factor_names = [f['name'] for f in result['factors']]
    assert 'Family history of diabetes' in factor_names


def test_diabetes_risk_increases_with_family_history(health_predictor):
    without = health_predictor.predict_diabetes(HEALTHY_PROFILE)['riskScore']
    with_history = health_predictor.predict_diabetes(
        {**HEALTHY_PROFILE, 'familyDiabetes': True}
    )['riskScore']

    assert with_history > without


def test_encode_features_maps_categories_and_booleans(health_predictor):
    encoded = health_predictor.encode_features({
        'exerciseFrequency': 'DAILY',   # case-insensitive
        'sugarIntake': 'unknown',       # unknown category -> 0
        'familyDiabetes': True,
        'bmi': 27.5,
    })

    assert encoded['exerciseFrequency'] == 4
    assert encoded['sugarIntake'] == 0
    assert encoded['familyDiabetes'] == 1
    assert encoded['bmi'] == 27.5


def test_symptom_analysis_ranks_conditions(client):
    res = client.post('/predict/symptoms', json={'symptoms': ['Fever', 'headache'], 'age': 30})

    assert res.status_code == 200
    conditions = res.get_json()['possibleConditions']
    assert 0 < len(conditions) <= 5
    probabilities = [c['probability'] for c in conditions]
    assert probabilities == sorted(probabilities, reverse=True)
    assert 'Flu' in [c['name'] for c in conditions]


def test_symptom_analysis_handles_unknown_symptoms(client):
    res = client.post('/predict/symptoms', json={'symptoms': ['glowing toes']})

    assert res.status_code == 200
    body = res.get_json()
    assert isinstance(body['possibleConditions'], list)
    assert body['recommendations']
