const request = require('supertest');
const app = require('../app');

describe('GET /api/health', () => {
  it('reports the API as running', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('OK');
  });
});
