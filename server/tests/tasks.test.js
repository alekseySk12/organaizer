const { app, request, register, login, bearer } = require('./helpers');
const db = require('../src/config/db');

afterAll(() => db.pool.end());

describe('Tasks API', () => {
  let token;
  beforeAll(async () => {
    token = await login('user@example.com', 'User12345');
  });

  test('создание и получение задачи', async () => {
    const created = await request(app).post('/api/tasks').set(bearer(token))
      .send({ title: 'Подготовить отчёт', priority: 3, tags: ['важно'] });
    expect(created.status).toBe(201);
    const got = await request(app).get(`/api/tasks/${created.body.id}`).set(bearer(token));
    expect(got.body.title).toBe('Подготовить отчёт');
    expect(got.body.tags).toEqual(['важно']);
  });

  test('запрос без токена возвращает 401', async () => {
    expect((await request(app).get('/api/tasks')).status).toBe(401);
  });

  test('задача без названия — 400', async () => {
    const r = await request(app).post('/api/tasks').set(bearer(token)).send({ title: '' });
    expect(r.status).toBe(400);
    expect(r.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('обновление, смена статуса и удаление', async () => {
    const { body: t } = await request(app).post('/api/tasks').set(bearer(token)).send({ title: 'Черновик' });
    const upd = await request(app).put(`/api/tasks/${t.id}`).set(bearer(token))
      .send({ title: 'Готово к правке', priority: 1, tags: [] });
    expect(upd.body.priority).toBe(1);
    const st = await request(app).patch(`/api/tasks/${t.id}/status`).set(bearer(token)).send({ status: 'done' });
    expect(st.body.status).toBe('done');
    expect((await request(app).delete(`/api/tasks/${t.id}`).set(bearer(token))).status).toBe(204);
    expect((await request(app).get(`/api/tasks/${t.id}`).set(bearer(token))).status).toBe(404);
  });

  test('пагинация, поиск и фильтры', async () => {
    const u = await register();
    for (let i = 1; i <= 12; i++) {
      await request(app).post('/api/tasks').set(bearer(u.token))
        .send({ title: `Задача ${i}`, priority: (i % 3) + 1 });
    }
    const p2 = await request(app).get('/api/tasks?page=2&limit=10').set(bearer(u.token));
    expect(p2.body.meta).toMatchObject({ page: 2, limit: 10, total: 12, pages: 2 });
    expect(p2.body.data).toHaveLength(2);

    const found = await request(app).get('/api/tasks?search=' + encodeURIComponent('Задача 7')).set(bearer(u.token));
    expect(found.body.data).toHaveLength(1);

    const high = await request(app).get('/api/tasks?priority=3').set(bearer(u.token));
    expect(high.body.data.every((t) => t.priority === 3)).toBe(true);
  });

  test('чужая задача недоступна: 404 на чтение, изменение и удаление', async () => {
    const owner = await register();
    const stranger = await register();
    const { body: t } = await request(app).post('/api/tasks').set(bearer(owner.token)).send({ title: 'Секрет' });
    expect((await request(app).get(`/api/tasks/${t.id}`).set(bearer(stranger.token))).status).toBe(404);
    expect((await request(app).put(`/api/tasks/${t.id}`).set(bearer(stranger.token)).send({ title: 'X' })).status).toBe(404);
    expect((await request(app).delete(`/api/tasks/${t.id}`).set(bearer(stranger.token))).status).toBe(404);
    expect((await request(app).get('/api/tasks').set(bearer(stranger.token))).body.meta.total).toBe(0);
  });

  test('чужая категория нельзя назначить задаче', async () => {
    const a = await register();
    const b = await register();
    const { body: cat } = await request(app).post('/api/categories').set(bearer(a.token)).send({ name: 'Моя' });
    const r = await request(app).post('/api/tasks').set(bearer(b.token)).send({ title: 'T', categoryId: cat.id });
    expect(r.status).toBe(400);
  });

  test('SQL-инъекция в поиске обрабатывается как обычный текст', async () => {
    const r = await request(app).get('/api/tasks?search=' + encodeURIComponent("' OR '1'='1")).set(bearer(token));
    expect(r.status).toBe(200);
    expect(r.body.meta.total).toBe(0);
  });

  test('некорректный параметр сортировки не попадает в SQL', async () => {
    const r = await request(app).get('/api/tasks?sort=' + encodeURIComponent('id; DROP TABLE tasks')).set(bearer(token));
    expect(r.status).toBe(400);
  });

  test('XSS-строка сохраняется как текст без изменений', async () => {
    const title = '<script>alert(1)</script>';
    const r = await request(app).post('/api/tasks').set(bearer(token)).send({ title });
    expect(r.body.title).toBe(title); // экранирование выполняется при выводе в React
  });
});
