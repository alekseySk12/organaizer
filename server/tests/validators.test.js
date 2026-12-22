const { taskSchema } = require('../src/validators/task');
const { eventSchema } = require('../src/validators/entities');
const { registerSchema } = require('../src/validators/auth');

test('задача без названия отклоняется', () => {
  expect(taskSchema.safeParse({ title: '   ' }).success).toBe(false);
});

test('приоритет вне диапазона 1..3 отклоняется', () => {
  expect(taskSchema.safeParse({ title: 'A', priority: 5 }).success).toBe(false);
});

test('значения по умолчанию подставляются', () => {
  const r = taskSchema.parse({ title: 'A' });
  expect(r).toMatchObject({ status: 'todo', priority: 2, tags: [] });
});

test('неизвестный статус отклоняется', () => {
  expect(taskSchema.safeParse({ title: 'A', status: 'wat' }).success).toBe(false);
});

test('событие с окончанием раньше начала отклоняется', () => {
  const r = eventSchema.safeParse({
    title: 'E', startsAt: '2026-05-01T10:00:00Z', endsAt: '2026-05-01T09:00:00Z'
  });
  expect(r.success).toBe(false);
});

test('пароль короче 8 символов и некорректный email отклоняются', () => {
  expect(registerSchema.safeParse({ email: 'a@b.ru', name: 'A', password: '12345' }).success).toBe(false);
  expect(registerSchema.safeParse({ email: 'not-email', name: 'A', password: '12345678' }).success).toBe(false);
});

test('email приводится к нижнему регистру', () => {
  const r = registerSchema.parse({ email: ' User@Mail.RU ', name: 'A', password: '12345678' });
  expect(r.email).toBe('user@mail.ru');
});
