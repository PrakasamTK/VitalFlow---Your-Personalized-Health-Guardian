const request = require('supertest');
const app = require('../app');
const db = require('./helpers/db');
const { User } = require('../models');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const newUser = { name: 'Asha', email: 'asha@example.com', password: 'secret123' };

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send(newUser);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Asha', email: 'asha@example.com' });
    expect(res.body.user.password).toBeUndefined();
  });

  it('stores a bcrypt hash, never the plain-text password', async () => {
    await request(app).post('/api/auth/register').send(newUser);
    const stored = await User.findOne({ email: newUser.email });

    expect(stored.password).not.toBe(newUser.password);
    expect(stored.password).toMatch(/^\$2[aby]\$/);
    await expect(stored.comparePassword(newUser.password)).resolves.toBe(true);
  });

  it('rejects a duplicate email', async () => {
    await request(app).post('/api/auth/register').send(newUser);
    const res = await request(app).post('/api/auth/register').send(newUser);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('User already exists');
  });

  it.each([
    ['missing name', { ...newUser, name: '' }],
    ['invalid email', { ...newUser, email: 'not-an-email' }],
    ['short password', { ...newUser, password: '123' }]
  ])('rejects %s with 400', async (_label, body) => {
    const res = await request(app).post('/api/auth/register').send(body);

    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(expect.any(Array));
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(newUser);
  });

  it('returns a token for valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: newUser.email, password: newUser.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it('rejects a wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: newUser.email, password: 'wrong-password' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid credentials');
  });

  it('rejects an unknown email with the same message', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'secret123' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid credentials');
  });
});

describe('GET /api/auth/me', () => {
  it('returns the logged-in user without the password', async () => {
    const reg = await request(app).post('/api/auth/register').send(newUser);
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${reg.body.token}`);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(newUser.email);
    expect(res.body.user.password).toBeUndefined();
  });
});
