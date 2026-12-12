const request = require('supertest');
const app = require('../app');
const db = require('./helpers/db');
const { createUserWithToken } = require('./helpers/auth');
const { User } = require('../models');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

describe('Health profile', () => {
  it('creates a profile and calculates BMI', async () => {
    const { headers } = await createUserWithToken();

    const res = await request(app)
      .post('/api/profile/health')
      .set(headers)
      .send({ gender: 'male', height: 180, weight: 81, age: 30 });

    expect(res.status).toBe(200);
    expect(res.body.profile.bmi).toBe(25);
  });

  it('returns the saved profile', async () => {
    const { headers } = await createUserWithToken();
    await request(app)
      .post('/api/profile/health')
      .set(headers)
      .send({ gender: 'female', height: 160, weight: 55, age: 28 });

    const res = await request(app).get('/api/profile/health').set(headers);

    expect(res.status).toBe(200);
    expect(res.body.profile).toMatchObject({ gender: 'female', height: 160, weight: 55 });
  });
});

describe('Profile sections', () => {
  it('returns every section from /api/profile/complete', async () => {
    const { headers } = await createUserWithToken();
    await request(app)
      .post('/api/profile/health')
      .set(headers)
      .send({ gender: 'male', height: 175, weight: 70, age: 40 });
    await request(app)
      .post('/api/profile/lifestyle')
      .set(headers)
      .send({ stressLevel: 'high' });

    const res = await request(app).get('/api/profile/complete').set(headers);

    expect(res.status).toBe(200);
    expect(res.body.profile.health.weight).toBe(70);
    expect(res.body.profile.lifestyle.stressLevel).toBe('high');
    expect(res.body.profile.food).toBeNull();
  });

  it('marks onboarding complete when family history is saved', async () => {
    const { user, headers } = await createUserWithToken();

    const res = await request(app)
      .post('/api/profile/family')
      .set(headers)
      .send({ diabetes: true });

    expect(res.status).toBe(200);
    expect(res.body.onboardingComplete).toBe(true);
    const updated = await User.findById(user._id);
    expect(updated.onboardingComplete).toBe(true);
  });
});

describe('Data isolation between users', () => {
  it('does not expose one user\'s profile to another user', async () => {
    const alice = await createUserWithToken();
    const bob = await createUserWithToken();
    await request(app)
      .post('/api/profile/health')
      .set(alice.headers)
      .send({ gender: 'female', height: 165, weight: 60, age: 33 });

    const res = await request(app).get('/api/profile/health').set(bob.headers);

    expect(res.status).toBe(200);
    expect(res.body.profile).toBeNull();
  });
});
