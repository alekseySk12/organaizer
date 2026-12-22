const { app, request, register, bearer } = require('./helpers');
const db = require('../src/config/db');

afterAll(() => db.pool.end());

describe('События, заметки, категории', () => {
  let token;
  beforeAll(async () => {
    token = (await register()).token;
  });

  test('CRUD событий', async () => {
    const body = { title: 'Встреча', startsAt: '2026-06-01T10:00:00Z', endsAt: '2026-06-01T11:00:00Z' };
    const c = await request(app).post('/api/events').set(bearer(token)).send(body);
    expect(c.status).toBe(201);
    const u = await request(app).put(`/api/events/${c.body.id}`).set(bearer(token)).send({ ...body, location: 'Онлайн' });
    expect(u.body.location).toBe('Онлайн');
    const list = await request(app).get('/api/events?from=2026-06-01T00:00:00Z&to=2026-06-30T00:00:00Z').set(bearer(token));
    expect(list.body.data).toHaveLength(1);
    expect((await request(app).delete(`/api/events/${c.body.id}`).set(bearer(token))).status).toBe(204);
  });

  test('событие с окончанием раньше начала — 400', async () => {
    const r = await request(app).post('/api/events').set(bearer(token))
      .send({ title: 'X', startsAt: '2026-06-01T11:00:00Z', endsAt: '2026-06-01T10:00:00Z' });
    expect(r.status).toBe(400);
  });

  test('CRUD заметок и поиск', async () => {
    const c = await request(app).post('/api/notes').set(bearer(token)).send({ title: 'Идея', content: 'Купить молоко' });
    expect(c.status).toBe(201);
    const found = await request(app).get('/api/notes?search=молоко').set(bearer(token));
    expect(found.body.data).toHaveLength(1);
    const u = await request(app).put(`/api/notes/${c.body.id}`).set(bearer(token)).send({ title: 'Идея', content: 'Купить хлеб' });
    expect(u.body.content).toBe('Купить хлеб');
    expect((await request(app).delete(`/api/notes/${c.body.id}`).set(bearer(token))).status).toBe(204);
  });

  test('категория: уникальность имени и удаление сохраняет задачи', async () => {
    const cat = await request(app).post('/api/categories').set(bearer(token)).send({ name: 'Учёба', color: '#16a34a' });
    expect(cat.status).toBe(201);
    expect((await request(app).post('/api/categories').set(bearer(token)).send({ name: 'Учёба' })).status).toBe(409);
    const t = await request(app).post('/api/tasks').set(bearer(token)).send({ title: 'С категорией', categoryId: cat.body.id });
    await request(app).delete(`/api/categories/${cat.body.id}`).set(bearer(token));
    const after = await request(app).get(`/api/tasks/${t.body.id}`).set(bearer(token));
    expect(after.status).toBe(200);
    expect(after.body.category_id).toBeNull();
  });

  test('дашборд возвращает блоки', async () => {
    const r = await request(app).get('/api/dashboard').set(bearer(token));
    expect(Object.keys(r.body).sort()).toEqual(['overdue', 'today', 'upcomingEvents']);
  });
});
