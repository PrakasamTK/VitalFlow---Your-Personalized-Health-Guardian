const request = require('supertest');
const app = require('../app');
const db = require('./helpers/db');
const { createUserWithToken } = require('./helpers/auth');
const { DailyLog, HealthScore } = require('../models');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const healthyDay = {
  sleepHours: 8,
  sleepQuality: 'excellent',
  meals: [
    { type: 'breakfast', description: 'Oats', calories: 500 },
    { type: 'lunch', description: 'Rice and dal', calories: 700 },
    { type: 'dinner', description: 'Soup', calories: 600 }
  ],
  exercise: { type: 'running', duration: 30, intensity: 'high' },
  waterIntake: 8,
  mood: 'good',
  symptoms: []
};

describe('POST /api/logs', () => {
  it('creates today\'s log for the authenticated user', async () => {
    const { user, headers } = await createUserWithToken();

    const res = await request(app).post('/api/logs').set(headers).send(healthyDay);

    expect(res.status).toBe(200);
    expect(res.body.log.userId).toBe(user._id.toString());
    expect(res.body.log.sleepHours).toBe(8);
  });

  it('updates the existing log instead of creating a second one on the same day', async () => {
    const { user, headers } = await createUserWithToken();

    await request(app).post('/api/logs').set(headers).send({ sleepHours: 6 });
    await request(app).post('/api/logs').set(headers).send({ sleepHours: 7 });

    const logs = await DailyLog.find({ userId: user._id });
    expect(logs).toHaveLength(1);
    expect(logs[0].sleepHours).toBe(7);
  });

  it('scores a healthy day at the maximum in every category', async () => {
    const { user, headers } = await createUserWithToken();

    await request(app).post('/api/logs').set(headers).send(healthyDay);

    const score = await HealthScore.findOne({ userId: user._id });
    expect(score).toMatchObject({
      sleepScore: 25,
      dietScore: 25,
      exerciseScore: 25,
      symptomsScore: 25
    });
  });

  it('applies the documented deductions for a poor day', async () => {
    const { user, headers } = await createUserWithToken();

    await request(app).post('/api/logs').set(headers).send({
      sleepHours: 7.5,
      sleepQuality: 'poor', // 25 - 5
      meals: [{ type: 'lunch', description: 'Sandwich', calories: 300 }], // 1 meal * 6
      exercise: { type: 'walking', duration: 15, intensity: 'low' }, // 10-19 min
      waterIntake: 2, // no hydration bonus
      symptoms: [
        { name: 'headache', severity: 'severe' }, // -10
        { name: 'cough', severity: 'mild' } // -2
      ]
    });

    const score = await HealthScore.findOne({ userId: user._id });
    expect(score).toMatchObject({
      sleepScore: 20,
      dietScore: 6,
      exerciseScore: 15,
      symptomsScore: 13
    });
  });

  it('rejects values outside the schema limits', async () => {
    const { headers } = await createUserWithToken();

    const res = await request(app).post('/api/logs').set(headers).send({ sleepHours: 30 });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(await DailyLog.countDocuments()).toBe(0);
  });
});

describe('Streaks', () => {
  it('starts every qualifying streak at 1 after the first log', async () => {
    const { headers } = await createUserWithToken();
    await request(app).post('/api/logs').set(headers).send(healthyDay);

    const res = await request(app).get('/api/logs/streaks').set(headers);

    expect(res.status).toBe(200);
    expect(res.body.streak.loggingStreak.current).toBe(1);
    expect(res.body.streak.sleepStreak.current).toBe(1);
    expect(res.body.streak.exerciseStreak.current).toBe(1);
    expect(res.body.streak.hydrationStreak.current).toBe(1);
    // 1*10 (sleep) + 1*15 (exercise) + 1*5 (hydration) + 1*5 (logging)
    expect(res.body.streak.totalPoints).toBe(35);
  });

  it('does not double-count when logging twice on the same day', async () => {
    const { headers } = await createUserWithToken();
    await request(app).post('/api/logs').set(headers).send(healthyDay);
    await request(app).post('/api/logs').set(headers).send(healthyDay);

    const res = await request(app).get('/api/logs/streaks').set(headers);

    expect(res.body.streak.loggingStreak.current).toBe(1);
  });
});

describe('Reading logs', () => {
  it('returns today\'s log', async () => {
    const { headers } = await createUserWithToken();
    await request(app).post('/api/logs').set(headers).send({ sleepHours: 8 });

    const res = await request(app).get('/api/logs/today').set(headers);

    expect(res.status).toBe(200);
    expect(res.body.log.sleepHours).toBe(8);
  });

  it('returns health scores for the requested period', async () => {
    const { headers } = await createUserWithToken();
    await request(app).post('/api/logs').set(headers).send(healthyDay);

    const res = await request(app).get('/api/logs/health-scores?days=7').set(headers);

    expect(res.status).toBe(200);
    expect(res.body.scores).toHaveLength(1);
  });

  it('only lists the requesting user\'s logs', async () => {
    const alice = await createUserWithToken();
    const bob = await createUserWithToken();
    await request(app).post('/api/logs').set(alice.headers).send({ sleepHours: 8 });

    const res = await request(app).get('/api/logs').set(bob.headers);

    expect(res.status).toBe(200);
    expect(res.body.logs).toHaveLength(0);
  });

  it('returns 404 when updating another user\'s log', async () => {
    const alice = await createUserWithToken();
    const bob = await createUserWithToken();
    const created = await request(app).post('/api/logs').set(alice.headers).send({ sleepHours: 8 });

    const res = await request(app)
      .put(`/api/logs/${created.body.log._id}`)
      .set(bob.headers)
      .send({ notes: 'not mine' });

    expect(res.status).toBe(404);
    const unchanged = await DailyLog.findById(created.body.log._id);
    expect(unchanged.notes).toBeUndefined();
  });
});
