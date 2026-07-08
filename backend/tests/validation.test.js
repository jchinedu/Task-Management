const request = require('supertest');
const { registerAndLogin } = require('./helpers');
const app = require('../src/app');
const pool = require('../src/config/db');

afterAll(async () => { await pool.end(); });

describe('Validation', () => {
  let token;
  beforeAll(async () => { ({ token } = await registerAndLogin(app)); });

  test('rejects invalid email on register', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'not-an-email', password: 'password123' });
    expect(res.status).toBe(400);
  });

  test('rejects invalid priority on task creation', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Bad priority', priority: 'urgent' });
    expect(res.status).toBe(400);
  });

  test('rejects invalid status filter on task list', async () => {
    const res = await request(app)
      .get('/api/tasks?status=notarealstatus')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
  });

  test('rejects invalid due_date format', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Bad date', due_date: 'not-a-date' });
    expect(res.status).toBe(400);
  });

  test('ignores unknown fields instead of rejecting', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Has extra field', someRandomField: 'ignored' });
    expect(res.status).toBe(201);
  });
});
