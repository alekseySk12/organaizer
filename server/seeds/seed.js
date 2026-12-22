// Тестовые данные: учётные записи (пароли хешируются) + seed.sql.
// Идемпотентен: учётные записи не дублируются, примеры записей добавляются один раз.
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const config = require('../src/config');
const db = require('../src/config/db');

async function createUser(email, name, role, password) {
  const hash = await bcrypt.hash(password, config.bcryptRounds);
  await db.query(
    `INSERT INTO users (email, password_hash, name, role)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO NOTHING`,
    [email, hash, name, role]
  );
}

async function seed() {
  await createUser('admin@example.com', 'Администратор', 'admin', 'Admin123!');
  await createUser('user@example.com', 'Анна Студентова', 'user', 'User12345');

  const { rows } = await db.query(
    `SELECT COUNT(*)::int AS n FROM tasks t JOIN users u ON u.id = t.user_id
      WHERE u.email = 'user@example.com'`);
  if (rows[0].n === 0) {
    await db.query(fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8'));
  }
}

module.exports = seed;

if (require.main === module) {
  seed()
    .then(() => {
      console.log('Тестовые данные загружены');
      return db.pool.end();
    })
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
