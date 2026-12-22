const request = require('supertest');
const app = require('../src/app');

let counter = 0;
const uniqueEmail = () => `t${Date.now()}${counter++}@test.dev`;

async function register(name = 'Тест') {
  const email = uniqueEmail();
  const r = await request(app).post('/api/auth/register').send({ email, name, password: 'Passw0rd!' });
  return { email, token: r.body.token, id: r.body.user.id };
}

async function login(email, password) {
  const r = await request(app).post('/api/auth/login').send({ email, password });
  return r.body.token;
}

const bearer = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { app, request, register, login, bearer };
