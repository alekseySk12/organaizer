const { app, request, register, login, bearer } = require('./helpers');
const db = require('../src/config/db');

afterAll(() => db.pool.end());

describe('Аутентификация', () => {
  test('регистрация возвращает токен и не раскрывает хеш пароля', async () => {
    const r = await request(app).post('/api/auth/register')
      .send({ email: 'new1@test.dev', name: 'Новый', password: 'Passw0rd!' });
    expect(r.status).toBe(201);
    expect(r.body.token).toBeTruthy();
    expect(r.body.user.password_hash).toBeUndefined();
    expect(r.body.user.role).toBe('user');
  });

  test('повторная регистрация с тем же email — 409', async () => {
    const body = { email: 'dup@test.dev', name: 'Дубль', password: 'Passw0rd!' };
    await request(app).post('/api/auth/register').send(body);
    const r = await request(app).post('/api/auth/register').send(body);
    expect(r.status).toBe(409);
  });

  test('короткий пароль — 400 с указанием поля', async () => {
    const r = await request(app).post('/api/auth/register')
      .send({ email: 'short@test.dev', name: 'A', password: '123' });
    expect(r.status).toBe(400);
    expect(r.body.error.details[0].field).toBe('password');
  });

  test('пароль в БД хранится как bcrypt-хеш', async () => {
    await register();
    const { rows } = await db.query('SELECT password_hash FROM users ORDER BY id DESC LIMIT 1');
    expect(rows[0].password_hash).toMatch(/^\$2[aby]\$/);
  });

  test('вход: верные данные — 200, неверный пароль — 401', async () => {
    const ok = await request(app).post('/api/auth/login')
      .send({ email: 'user@example.com', password: 'User12345' });
    expect(ok.status).toBe(200);
    const bad = await request(app).post('/api/auth/login')
      .send({ email: 'user@example.com', password: 'wrong-password' });
    expect(bad.status).toBe(401);
  });

  test('/auth/me без токена — 401, с токеном — данные пользователя', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    const token = await login('user@example.com', 'User12345');
    const r = await request(app).get('/api/auth/me').set(bearer(token));
    expect(r.body.email).toBe('user@example.com');
  });

  test('смена пароля требует верного текущего пароля', async () => {
    const { email, token } = await register();
    const bad = await request(app).patch('/api/users/me/password').set(bearer(token))
      .send({ currentPassword: 'nope-nope', newPassword: 'NewPassw0rd!' });
    expect(bad.status).toBe(400);
    const ok = await request(app).patch('/api/users/me/password').set(bearer(token))
      .send({ currentPassword: 'Passw0rd!', newPassword: 'NewPassw0rd!' });
    expect(ok.status).toBe(204);
    expect(await login(email, 'NewPassw0rd!')).toBeTruthy();
  });
});
