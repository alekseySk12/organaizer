// Автоматически делает скриншоты ключевых сценариев в ../screenshots
// Перед запуском должны работать сервер (4000) и клиент (5173) с тестовыми данными (npm run seed).
//   cd e2e && npm install && npm run install:browser && npm run screenshots
import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const WEB = process.env.WEB_URL || 'http://localhost:5173';
const API = process.env.API_URL || 'http://localhost:4000/api';
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
fs.mkdirSync(OUT, { recursive: true });

const USER = { email: 'user@example.com', password: 'User12345' };
const ADMIN = { email: 'admin@example.com', password: 'Admin123!' };

const shot = (page, name, opts = {}) => page.screenshot({ path: path.join(OUT, name), ...opts });

async function login(page, creds) {
  await page.goto(`${WEB}/login`);
  await page.getByLabel('Email').fill(creds.email);
  await page.getByLabel('Пароль').fill(creds.password);
}
async function submitLogin(page) {
  await page.getByRole('button', { name: 'Войти' }).click();
  await page.waitForURL(`${WEB}/`);
}
const logout = async (page) => {
  await page.getByRole('button', { name: 'Выйти' }).click();
  await page.waitForURL('**/login');
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'ru-RU' });
const page = await ctx.newPage();

// 01. Регистрация: сначала ошибки валидации, затем успешная регистрация
await page.goto(`${WEB}/register`);
await page.getByLabel('Имя').fill('Демо Пользователь');
await page.getByLabel('Email').fill(`demo${Date.now()}@example.com`);
await page.getByLabel(/Пароль/).fill('123');
await page.getByRole('button', { name: 'Зарегистрироваться' }).click();
await page.getByRole('alert').first().waitFor();
await shot(page, '01-register.png');
await page.getByLabel(/Пароль/).fill('Passw0rd!');
await page.getByRole('button', { name: 'Зарегистрироваться' }).click();
await page.waitForURL(`${WEB}/`);
await logout(page);

// 02. Вход
await login(page, USER);
await shot(page, '02-login.png');
await submitLogin(page);

// Добавляем задачи через API, чтобы на снимках была пагинация
const token = await page.evaluate(() => sessionStorage.getItem('token'));
for (let i = 1; i <= 10; i++) {
  await fetch(`${API}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ title: `Пример задачи ${i}`, priority: (i % 3) + 1, tags: i % 2 ? ['пример'] : [] })
  });
}

// 03. Главный экран
await page.goto(`${WEB}/`);
await page.getByRole('heading', { name: /Здравствуйте/ }).waitFor();
await shot(page, '03-dashboard.png');

// 04. Список задач: фильтры и пагинация
await page.goto(`${WEB}/tasks`);
await page.getByText('Страница 1 из').waitFor();
await shot(page, '04-tasks-list.png');

// 05. Создание задачи
await page.getByRole('button', { name: 'Новая задача' }).click();
await page.getByLabel('Название').fill('Подготовить защиту курсовой');
await page.getByLabel('Описание').fill('Слайды и доклад на 7 минут');
await page.getByLabel('Теги через запятую').fill('учёба, срочно');
await shot(page, '05-task-create.png');
await page.getByRole('button', { name: 'Сохранить' }).click();
await page.getByText('Подготовить защиту курсовой').first().waitFor();

// 06. Удаление (диалог подтверждения)
await page.getByRole('button', { name: 'Удалить' }).first().click();
await page.getByRole('dialog').waitFor();
await shot(page, '06-task-edit-delete.png');
await page.getByRole('dialog').getByRole('button', { name: 'Удалить' }).click();

// 07. Календарь
await page.goto(`${WEB}/calendar`);
await page.locator('.cal-grid').waitFor();
await shot(page, '07-calendar.png');

// 08. Заметки
await page.goto(`${WEB}/notes`);
await page.locator('.card').first().waitFor();
await shot(page, '08-notes.png');

// 09–10. Админ-панель
await logout(page);
await login(page, ADMIN);
await submitLogin(page);
await page.goto(`${WEB}/admin`);
await page.locator('table tbody tr').first().waitFor();
await shot(page, '09-admin-users.png');
await shot(page, '10-admin-stats.png', { clip: { x: 0, y: 0, width: 1280, height: 330 } });

// 11. Мобильная версия
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ru-RU', deviceScaleFactor: 2 });
const m = await mobile.newPage();
await login(m, USER);
await submitLogin(m);
await m.goto(`${WEB}/tasks`);
await m.getByText('Страница 1 из').waitFor();
await shot(m, '11-mobile.png');

// 12. Swagger UI
await page.goto(`${API}/docs`);
await page.locator('.swagger-ui').waitFor();
await shot(page, '12-swagger.png');

await browser.close();
console.log('Готово: скриншоты сохранены в', OUT);
