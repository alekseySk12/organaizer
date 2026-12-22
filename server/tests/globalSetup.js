// Пересоздаёт тестовую БД (TEST_DATABASE_URL), применяет миграции и seed
module.exports = async () => {
  process.env.NODE_ENV = 'test';
  require('dotenv').config();
  const db = require('../src/config/db');
  await db.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  await require('../scripts/migrate')();
  await require('../seeds/seed')();
  await db.pool.end();
};
