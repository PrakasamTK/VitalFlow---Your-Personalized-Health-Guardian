const request = require('supertest');
const app = require('../app');
const db = require('./helpers/db');
const { createUserWithToken } = require('./helpers/auth');
const { Prediction } = require('../models');

// ML_SERVICE_URL points at a closed port (see tests/setupEnv.js), so these
// tests exercise the backend's rule-based fallback.

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const createProfile = (headers, body) =>
  request(app).post('/api/profile/health').set(headers).send(body);

describe('POST /api/predictions/disease', () => {
  it('requires a health profile first', async () => {
    const { headers } = await createUserWithToken();

    const res = await request(app)
      .post('/api/predictions/disease')
      .set(headers)
      .send({ diseaseType: 'diabetes' });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/complete your health profile/i);
  });

  it('falls back to rule-based scoring when the ML service is unavailable', async () => {
    const { user, headers } = await createUserWithToken();
    // BMI 32.87 (> 30: +20), default exercise "rarely" (+10), age 50 (> 45: +10)
    await createProfile(headers, { gender: 'male', height: 170, weight: 95, age: 50 });

    const res = await request(app)
      .post('/api/predictions/disease')
      .set(headers)
      .send({ diseaseType: 'diabetes' });

    expect(res.status).toBe(200);
    expect(res.body.prediction).toMatchObject({
      type: 'diabetes',
      riskScore: 40,
      riskLevel: 'moderate'
    });
    expect(res.body.prediction.recommendations.length).toBeGreaterThan(0);
    expect(await Prediction.countDocuments({ userId: user._id })).toBe(1);
  });

  it('reports low risk for a healthy profile', async () => {
    const { headers } = await createUserWithToken();
    await createProfile(headers, { gender: 'female', height: 165, weight: 58, age: 28 });
    await request(app)
      .post('/api/profile/lifestyle')
      .set(headers)
      .send({ exerciseFrequency: 'daily', stressLevel: 'low' });

    const res = await request(app)
      .post('/api/predictions/disease')
      .set(headers)
      .send({ diseaseType: 'heart_disease' });

    expect(res.status).toBe(200);
    expect(res.body.prediction.riskLevel).toBe('low');
  });
});

describe('POST /api/predictions/symptoms', () => {
  it('rejects an empty symptom list', async () => {
    const { headers } = await createUserWithToken();

    const res = await request(app)
      .post('/api/predictions/symptoms')
      .set(headers)
      .send({ symptoms: [] });

    expect(res.status).toBe(400);
  });

  it('returns ranked possible conditions', async () => {
    const { headers } = await createUserWithToken();

    const res = await request(app)
      .post('/api/predictions/symptoms')
      .set(headers)
      .send({ symptoms: ['fever', 'headache'] });

    expect(res.status).toBe(200);
    const conditions = res.body.prediction.possibleConditions;
    expect(conditions.length).toBeGreaterThan(0);
    expect(conditions.length).toBeLessThanOrEqual(5);
    expect(conditions.map((c) => c.name)).toEqual(expect.arrayContaining(['Flu']));
    const probabilities = conditions.map((c) => c.probability);
    expect([...probabilities].sort((a, b) => b - a)).toEqual(probabilities);
  });
});

describe('GET /api/predictions', () => {
  it('lists predictions and the per-disease summary', async () => {
    const { headers } = await createUserWithToken();
    await createProfile(headers, { gender: 'male', height: 180, weight: 75, age: 35 });
    await request(app).post('/api/predictions/disease').set(headers).send({ diseaseType: 'obesity' });
    await request(app).post('/api/predictions/disease').set(headers).send({ diseaseType: 'diabetes' });

    const list = await request(app).get('/api/predictions?type=obesity').set(headers);
    const summary = await request(app).get('/api/predictions/summary').set(headers);

    expect(list.status).toBe(200);
    expect(list.body.predictions).toHaveLength(1);
    expect(list.body.predictions[0].type).toBe('obesity');
    expect(summary.status).toBe(200);
    expect(summary.body.summary.map((p) => p.type).sort()).toEqual(['diabetes', 'obesity']);
  });
});
