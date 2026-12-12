const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const db = require('./helpers/db');
const { createUserWithToken } = require('./helpers/auth');
const { DailyLog } = require('../models');

// The frontend currently runs without a login screen, so the auth
// middleware deliberately falls back to a shared demo user when no valid
// token is sent. These tests pin that behaviour down.
const DEMO_USER_ID = '000000000000000000000001';

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

describe('auth middleware', () => {
  it('uses the demo user when no token is sent', async () => {
    const res = await request(app).post('/api/logs').send({ sleepHours: 8 });

    expect(res.status).toBe(200);
    expect(res.body.log.userId).toBe(DEMO_USER_ID);
  });

  it('uses the demo user when the token is invalid', async () => {
    const res = await request(app)
      .post('/api/logs')
      .set('Authorization', 'Bearer not-a-real-token')
      .send({ sleepHours: 8 });

    expect(res.body.log.userId).toBe(DEMO_USER_ID);
  });

  it('uses the demo user when the token is signed with a different secret', async () => {
    const forged = jwt.sign({ userId: '64b000000000000000000abc' }, 'some-other-secret');

    const res = await request(app)
      .post('/api/logs')
      .set('Authorization', `Bearer ${forged}`)
      .send({ sleepHours: 8 });

    expect(res.body.log.userId).toBe(DEMO_USER_ID);
  });

  it('uses the real user for a valid token', async () => {
    const { user, headers } = await createUserWithToken();

    const res = await request(app).post('/api/logs').set(headers).send({ sleepHours: 8 });

    expect(res.body.log.userId).toBe(user._id.toString());
    expect(await DailyLog.countDocuments({ userId: DEMO_USER_ID })).toBe(0);
  });
});
