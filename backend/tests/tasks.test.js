const request = require('supertest');
const { registerAndLogin } = require('./helpers');
const app = require('../src/app');
const pool = require('../src/config/db');

afterAll(async () => { await pool.end(); });

describe('Tasks CRUD', () => {
  let token;

  beforeAll(async () => {
    ({ token } = await registerAndLogin(app));
  });

  test('creates a task', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Write tests', priority: 'high', status: 'todo' });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Write tests');
    expect(res.body.priority).toBe('high');
  });

  test('rejects task creation without a title', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ priority: 'high' });
    expect(res.status).toBe(400);
  });

  test('lists tasks for the authenticated user', async () => {
    const res = await request(app).get('/api/tasks').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test('filters tasks by status and priority', async () => {
    await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`)
      .send({ title: 'Low priority done task', priority: 'low', status: 'done' });

    const res = await request(app)
      .get('/api/tasks?status=done&priority=low')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.every((t) => t.status === 'done' && t.priority === 'low')).toBe(true);
  });

  test('updates a task (partial)', async () => {
    const created = await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`)
      .send({ title: 'To be updated' });
    const id = created.body.id;

    const res = await request(app)
      .patch(`/api/tasks/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'inprogress' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('inprogress');
    expect(res.body.title).toBe('To be updated');
  });

  test('deletes a task', async () => {
    const created = await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`)
      .send({ title: 'To be deleted' });
    const id = created.body.id;

    const res = await request(app).delete(`/api/tasks/${id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);

    const getRes = await request(app).get(`/api/tasks/${id}`).set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(404);
  });

  test('returns 404 for a nonexistent task', async () => {
    const res = await request(app).get('/api/tasks/999999999').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
