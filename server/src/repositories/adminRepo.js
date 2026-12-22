const db = require('../config/db');
const HttpError = require('../utils/httpError');
const { escapeLike, pageParams, pageMeta } = require('../utils/sql');

const COLS = 'id, email, name, role, is_blocked, created_at';

async function listUsers(q) {
  const params = [];
  let where = 'TRUE';
  if (q.search) {
    params.push(`%${escapeLike(q.search)}%`);
    where = '(email ILIKE $1 OR name ILIKE $1)';
  }
  const { page, limit, offset } = pageParams(q);
  const total = (await db.query(`SELECT COUNT(*)::int AS n FROM users WHERE ${where}`, params)).rows[0].n;
  const { rows } = await db.query(
    `SELECT ${COLS} FROM users WHERE ${where} ORDER BY id LIMIT ${limit} OFFSET ${offset}`, params);
  return { data: rows, meta: pageMeta(page, limit, total) };
}

async function toggleBlock(id) {
  const { rows } = await db.query(
    `UPDATE users SET is_blocked = NOT is_blocked WHERE id = $1 RETURNING ${COLS}`, [id]);
  if (!rows[0]) throw new HttpError(404, 'NOT_FOUND', 'Пользователь не найден');
  return rows[0];
}

async function removeUser(id) {
  const r = await db.query('DELETE FROM users WHERE id = $1', [id]);
  if (r.rowCount === 0) throw new HttpError(404, 'NOT_FOUND', 'Пользователь не найден');
}

async function stats() {
  const { rows } = await db.query(
    `SELECT (SELECT COUNT(*) FROM users)::int  AS users,
            (SELECT COUNT(*) FROM users WHERE is_blocked)::int AS blocked_users,
            (SELECT COUNT(*) FROM tasks)::int  AS tasks,
            (SELECT COUNT(*) FROM events)::int AS events,
            (SELECT COUNT(*) FROM notes)::int  AS notes`);
  return rows[0];
}

module.exports = { listUsers, toggleBlock, removeUser, stats };
