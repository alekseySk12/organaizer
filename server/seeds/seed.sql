INSERT INTO categories (user_id, name, color)
SELECT u.id, v.name, v.color
  FROM users u,
       (VALUES ('Учёба', '#2563eb'), ('Работа', '#16a34a'), ('Дом', '#f59e0b')) AS v(name, color)
 WHERE u.email = 'user@example.com'
ON CONFLICT DO NOTHING;

INSERT INTO tags (user_id, name)
SELECT u.id, v.name
  FROM users u, (VALUES ('срочно'), ('важно'), ('дом')) AS v(name)
 WHERE u.email = 'user@example.com'
ON CONFLICT DO NOTHING;

INSERT INTO tasks (user_id, category_id, title, description, status, priority, due_date)
SELECT u.id,
       (SELECT c.id FROM categories c WHERE c.user_id = u.id AND c.name = t.cat),
       t.title, t.descr, t.status, t.priority, now() + t.shift
  FROM users u,
       (VALUES
         ('Учёба', 'Сдать курсовую работу',  'Подготовить пояснительную записку', 'in_progress', 3, INTERVAL '5 days'),
         ('Учёба', 'Подготовить презентацию', 'Слайды для защиты',                'todo',        2, INTERVAL '7 days'),
         ('Работа', 'Отправить отчёт',        'Недельный отчёт руководителю',      'todo',        3, INTERVAL '-1 day'),
         ('Дом',    'Купить продукты',        'Молоко, хлеб, овощи',               'done',        1, INTERVAL '-2 days'),
         ('Дом',    'Оплатить интернет',      NULL,                                'todo',        2, INTERVAL '2 days')
       ) AS t(cat, title, descr, status, priority, shift)
 WHERE u.email = 'user@example.com';

INSERT INTO task_tags (task_id, tag_id)
SELECT t.id, g.id
  FROM tasks t JOIN tags g ON g.user_id = t.user_id
 WHERE (t.title = 'Сдать курсовую работу' AND g.name IN ('срочно', 'важно'))
    OR (t.title = 'Купить продукты' AND g.name = 'дом');

INSERT INTO events (user_id, title, location, starts_at, ends_at)
SELECT u.id, v.title, v.loc, now() + v.s, now() + v.e
  FROM users u,
       (VALUES
         ('Консультация по курсовой', 'Ауд. 305',      INTERVAL '1 day 10 hours',  INTERVAL '1 day 11 hours'),
         ('Встреча с командой',       'Онлайн (Zoom)', INTERVAL '3 days 14 hours', INTERVAL '3 days 15 hours')
       ) AS v(title, loc, s, e)
 WHERE u.email = 'user@example.com';

INSERT INTO notes (user_id, title, content)
SELECT u.id, v.title, v.content
  FROM users u,
       (VALUES
         ('Идеи для проекта', 'Добавить напоминания и экспорт календаря'),
         ('Список литературы', 'Fielding, RFC 7519, OWASP Top 10')
       ) AS v(title, content)
 WHERE u.email = 'user@example.com';
