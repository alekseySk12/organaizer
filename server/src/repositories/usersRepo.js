const db = require('../config/db');

const first = (r) => r.rows[0];

exports.findByEmail = async (email) =>
  first(await db.query('SELECT * FROM users WHERE email = $1', [email]));

exports.findById = async (id) =>
  first(await db.query('SELECT * FROM users WHERE id = $1', [id]));

exports.create = async ({ email, name, passwordHash }) =>
  first(
    await db.query(
      'INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3) RETURNING *',
      [email, name, passwordHash]
    )
  );

exports.updateName = async (id, name) =>
  first(await db.query('UPDATE users SET name = $1 WHERE id = $2 RETURNING *', [name, id]));

exports.updatePassword = async (id, passwordHash) =>
  db.query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, id]);
