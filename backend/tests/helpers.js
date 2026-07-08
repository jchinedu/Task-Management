// Shared test setup: points env at the test database, provides a fresh
// app instance and a helper to register+login a user quickly.
process.env.NODE_ENV = 'test';
require('dotenv').config();

const request = require('supertest');

async function registerAndLogin(app, email = `user${Date.now()}${Math.random()}@example.com`, password = 'password123') {
  await request(app).post('/api/auth/register').send({ email, password });
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return { token: res.body.token, user: res.body.user, email, password };
}

module.exports = { registerAndLogin };
