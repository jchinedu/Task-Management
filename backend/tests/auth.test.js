const request = require('supertest');
require('./helpers');
const app = require('../src/app');
const pool = require('../src/config/db');

afterAll(async () => { await pool.end(); });

describe('Auth', () => {
  const email = `auth${Date.now()}@example.com`;
  const password = 'password123';

  test('registers a new user', async () => {
    const res = await request(app).post('/api/auth/register').send({ email, password });
    expect(res.status).toBe(201);
    expect(res.body.email).toBe(email);
    expect(res.body.password).toBeUndefined();
    expect(res.body.password_hash).toBeUndefined();
  });

  test('rejects duplicate email registration', async () => {
    const res = await request(app).post('/api/auth/register').send({ email, password });
    expect(res.status).toBe(409);
  });

  test('rejects registration with short password', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: `short${Date.now()}@example.com`, password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.details.length).toBeGreaterThan(0);
  });

  test('logs in with correct credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ email, password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('rejects login with wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email, password: 'wrongpassword' });
    expect(res.status).toBe(401);
  });

  test('rejects login for nonexistent email with same generic error', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'whatever1' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid email or password');
  });

  test('rejects task access without a token', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(401);
  });

  test('logout invalidates the token', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({ email, password });
    const token = loginRes.body.token;

    const logoutRes = await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${token}`);
    expect(logoutRes.status).toBe(200);

    const afterLogout = await request(app).get('/api/tasks').set('Authorization', `Bearer ${token}`);
    expect(afterLogout.status).toBe(401);
  });
});
