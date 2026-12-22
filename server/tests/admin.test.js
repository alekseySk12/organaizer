const { app, request, register, login, bearer } = require('./helpers');
const db = require('../src/config/db');

afterAll(() => db.pool.end());

describe('Админ-панель', () => {
  let adminToken;
  beforeAll(async () => {
    adminToken = await login('admin@example.com', 'Admin123!');
  });

  test('обычный пользователь не имеет доступа к /admin — 403', async () => {
    const u = await register();
    const r = await request(app).get('/api/admin/users').set(bearer(u.token));
    expect(r.status).toBe(403);
  });

  test('администратор видит пользователей и статистику', async () => {
    const list = await request(app).get('/api/admin/users?limit=5').set(bearer(adminToken));
    expect(list.status).toBe(200);
    expect(list.body.data[0].password_hash).toBeUndefined();
    const stats = await request(app).get('/api/admin/stats').set(bearer(adminToken));
    expect(stats.body.users).toBeGreaterThanOrEqual(2);
  });

  test('блокировка действует сразу и снимается повторным вызовом', async () => {
    const u = await register();
    const blocked = await request(app).patch(`/api/admin/users/${u.id}/block`).set(bearer(adminToken));
    expect(blocked.body.is_blocked).toBe(true);
    expect((await request(app).get('/api/tasks').set(bearer(u.token))).status).toBe(403);
    const login403 = await request(app).post('/api/auth/login').send({ email: u.email, password: 'Passw0rd!' });
    expect(login403.status).toBe(403);
    const unblocked = await request(app).patch(`/api/admin/users/${u.id}/block`).set(bearer(adminToken));
    expect(unblocked.body.is_blocked).toBe(false);
  });

  test('администратор не может заблокировать или удалить себя', async () => {
    const me = await request(app).get('/api/auth/me').set(bearer(adminToken));
    expect((await request(app).patch(`/api/admin/users/${me.body.id}/block`).set(bearer(adminToken))).status).toBe(400);
    expect((await request(app).delete(`/api/admin/users/${me.body.id}`).set(bearer(adminToken))).status).toBe(400);
  });

  test('удаление пользователя каскадно удаляет его данные', async () => {
    const u = await register();
    await request(app).post('/api/tasks').set(bearer(u.token)).send({ title: 'Исчезнет' });
    expect((await request(app).delete(`/api/admin/users/${u.id}`).set(bearer(adminToken))).status).toBe(204);
    const { rows } = await db.query('SELECT COUNT(*)::int AS n FROM tasks WHERE user_id = $1', [u.id]);
    expect(rows[0].n).toBe(0);
  });
});
