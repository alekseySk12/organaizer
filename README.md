# Органайзер

Веб-приложение (SPA) для личного планирования: **задачи**, **календарь событий** и **заметки** с категориями и тегами,
регистрацией и входом по JWT, ролями (гость / пользователь / администратор) и админ-панелью.
Курсовая работа по теме «Разработка веб-приложения органайзера».

**Стек:** React 18 (Vite) · Node.js 20 + Express 4 · PostgreSQL 16 · JWT + bcrypt · zod · Swagger (OpenAPI 3) · Jest + Supertest · Docker.

## Быстрый запуск в Docker

```bash
docker compose up --build
```

- приложение: http://localhost:5173
- API: http://localhost:4000/api, документация Swagger UI: http://localhost:4000/api/docs

Миграции и тестовые данные применяются автоматически при старте сервера (они идемпотентны).
Для запуска не в учебных целях задайте свой секрет: `JWT_SECRET=... docker compose up --build`.

## Локальный запуск без Docker

Нужны Node.js 20+, npm 10+ и PostgreSQL 16+.

```bash
# 1. база данных
createdb organizer            # либо создайте базу в pgAdmin / psql

# 2. сервер
cd server
cp .env.example .env          # заполните DATABASE_URL и JWT_SECRET
npm install
npm run migrate               # создать таблицы
npm run seed                  # тестовые данные и учётные записи
npm run dev                   # http://localhost:4000

# 3. клиент (в другом терминале)
cd client
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173
```

## Переменные окружения

| Переменная | Где | Пример | Назначение |
|---|---|---|---|
| PORT | server | 4000 | Порт API |
| DATABASE_URL | server | postgres://organizer:secret@localhost:5432/organizer | Подключение к PostgreSQL |
| TEST_DATABASE_URL | server | postgres://organizer:secret@localhost:5432/organizer_test | База для автотестов (**пересоздаётся при каждом запуске тестов**) |
| JWT_SECRET | server | длинная случайная строка | Секрет подписи токенов (обязателен) |
| JWT_EXPIRES_IN | server | 2h | Срок жизни токена |
| BCRYPT_ROUNDS | server | 12 | Сложность хеширования паролей |
| CORS_ORIGIN | server | http://localhost:5173 | Разрешённый адрес клиента |
| VITE_API_URL | client | http://localhost:4000/api | Адрес API |

## Тестовые учётные записи (после `npm run seed`)

| Роль | Email | Пароль |
|---|---|---|
| Администратор | admin@example.com | Admin123! |
| Пользователь | user@example.com | User12345 |

## Тесты

```bash
cd server
createdb organizer_test       # один раз; затем задайте TEST_DATABASE_URL в .env
npm test                      # все тесты
npm run test:cov              # с отчётом о покрытии
```

Скриншоты ключевых сценариев делаются автоматически (при запущенных сервере и клиенте):

```bash
cd e2e && npm install && npm run install:browser && npm run screenshots   # файлы появятся в screenshots/
```

Нагрузочный прогон (k6): `k6 run -e TOKEN=<jwt> docs/load.js`.

## Структура репозитория

```
client/        React SPA (Vite)
server/        REST API: routes → controllers → services → repositories
  migrations/  SQL-миграции схемы (001_init.sql, 002_indexes.sql)
  seeds/       тестовые данные (seed.js, seed.sql)
  tests/       Jest + Supertest
  openapi.yaml описание API (Swagger UI на /api/docs)
docs/          ER-диаграмма, Postman-коллекция, нагрузочный тест
screenshots/   скриншоты ключевых сценариев (вне кода проекта)
e2e/           скрипт Playwright для автоматических скриншотов
docker-compose.yml
```

## Документация

- API: `server/openapi.yaml` и Swagger UI по адресу `/api/docs`; Postman — `docs/organizer.postman_collection.json`
  (Import → переменная `baseUrl`; запрос *Auth / Login* сам сохраняет токен в `token`).
- База данных: `docs/er-diagram.png`, `docs/er-diagram.mmd` (Mermaid), SQL — `server/migrations/`.

## Безопасность

Пароли — bcrypt; SQL — только параметризованные запросы; валидация zod + ограничения БД (NOT NULL, UNIQUE, CHECK, FK);
helmet, CORS по белому списку, ограничение неудачных попыток входа; доступ к записям всегда фильтруется по владельцу;
админ-маршруты закрыты ролью; React экранирует вывод (XSS), JWT передаётся в заголовке, а не в cookie (CSRF).
