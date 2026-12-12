const request = require('supertest');
const app = require('../app');
const db = require('./helpers/db');
const { createUserWithToken } = require('./helpers/auth');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

describe('Diet plans', () => {
  it('requires a health profile before generating a plan', async () => {
    const { headers } = await createUserWithToken();

    const res = await request(app).post('/api/diet/generate').set(headers);

    expect(res.status).toBe(400);
  });

  it('generates a plan with a calorie target and returns it as today\'s plan', async () => {
    const { headers } = await createUserWithToken();
    await request(app)
      .post('/api/profile/health')
      .set(headers)
      .send({ gender: 'female', height: 165, weight: 60, age: 30 });

    const generated = await request(app).post('/api/diet/generate').set(headers);
    const today = await request(app).get('/api/diet/today').set(headers);

    expect(generated.status).toBe(200);
    expect(generated.body.dietPlan.targetCalories).toBeGreaterThan(0);
    expect(today.status).toBe(200);
    expect(today.body.dietPlan._id).toBe(generated.body.dietPlan._id);
  });
});

describe('Analytics', () => {
  it('returns dashboard analytics for a user with logs', async () => {
    const { headers } = await createUserWithToken();
    await request(app).post('/api/logs').set(headers).send({ sleepHours: 8, waterIntake: 6 });

    const res = await request(app).get('/api/analytics/dashboard').set(headers);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('returns a weekly report', async () => {
    const { headers } = await createUserWithToken();

    const res = await request(app).get('/api/analytics/weekly-report').set(headers);

    expect(res.status).toBe(200);
  });
});
