const request = require('supertest');
const { registerAndLogin } = require('./helpers');
const app = require('../src/app');
const pool = require('../src/config/db');

afterAll(async () => { await pool.end(); });

describe('Cross-user ownership isolation', () => {
  test('user B cannot read, update, or delete user A\'s task', async () => {
    const userA = await registerAndLogin(app);
    const userB = await registerAndLogin(app);

    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ title: 'Private task' });
    const taskId = created.body.id;

    const getRes = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${userB.token}`);
    expect(getRes.status).toBe(403);

    const patchRes = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ status: 'done' });
    expect(patchRes.status).toBe(403);

    const deleteRes = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${userB.token}`);
    expect(deleteRes.status).toBe(403);

    const stillThere = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${userA.token}`);
    expect(stillThere.status).toBe(200);
  });

  test('user B\'s task list never contains user A\'s tasks', async () => {
    const userA = await registerAndLogin(app);
    const userB = await registerAndLogin(app);

    await request(app).post('/api/tasks').set('Authorization', `Bearer ${userA.token}`)
      .send({ title: 'Only A should see this' });

    const listRes = await request(app).get('/api/tasks').set('Authorization', `Bearer ${userB.token}`);
    expect(listRes.body.every((t) => t.title !== 'Only A should see this')).toBe(true);
  });
});
