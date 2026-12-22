const db = require('../config/db');
const HttpError = require('../utils/httpError');
const { escapeLike } = require('../utils/sql');

const SORT = {
  due: 't.due_date ASC NULLS LAST',
  priority: 't.priority DESC, t.due_date ASC NULLS LAST',
  created: 't.created_at DESC'
};

const SELECT = `
  SELECT t.*, c.name AS category_name, c.color AS category_color,
         COALESCE((SELECT json_agg(g.name ORDER BY g.name)
                     FROM task_tags tt JOIN tags g ON g.id = tt.tag_id
                    WHERE tt.task_id = t.id), '[]'::json) AS tags
    FROM tasks t LEFT JOIN categories c ON c.id = t.category_id`;

async function list(userId, f) {
  const where = ['t.user_id = $1'];
  const params = [userId];
  const add = (sql, value) => {
    params.push(value);
    where.push(sql.replaceAll('?', '$' + params.length));
  };
  if (f.status)     add('t.status = ?', f.status);
  if (f.priority)   add('t.priority = ?', f.priority);
  if (f.categoryId) add('t.category_id = ?', f.categoryId);
  if (f.from)       add('t.due_date >= ?', f.from);
  if (f.to)         add('t.due_date <= ?', f.to);
  if (f.tag)        add(`EXISTS (SELECT 1 FROM task_tags tt JOIN tags g ON g.id = tt.tag_id
                            WHERE tt.task_id = t.id AND g.name = ?)`, f.tag);
  if (f.search)     add('(t.title ILIKE ? OR t.description ILIKE ?)', `%${escapeLike(f.search)}%`);

  const whereSql = where.join(' AND ');
  const order = SORT[f.sort] || SORT.due;
  const total = (await db.query(
    `SELECT COUNT(*)::int AS n FROM tasks t WHERE ${whereSql}`, params)).rows[0].n;

  const limit = Math.min(f.limit || 10, 50);
  const offset = ((f.page || 1) - 1) * limit;
  const { rows } = await db.query(
    `${SELECT} WHERE ${whereSql} ORDER BY ${order} LIMIT ${limit} OFFSET ${offset}`, params);
  return {
    data: rows,
    meta: { page: f.page || 1, limit, total, pages: Math.max(1, Math.ceil(total / limit)) }
  };
}

async function getById(userId, id) {
  const { rows } = await db.query(`${SELECT} WHERE t.id = $1 AND t.user_id = $2`, [id, userId]);
  if (!rows[0]) throw new HttpError(404, 'NOT_FOUND', 'Задача не найдена');
  return rows[0];
}

async function setStatus(userId, id, status) {
  const r = await db.query(
    'UPDATE tasks SET status = $1, updated_at = now() WHERE id = $2 AND user_id = $3',
    [status, id, userId]
  );
  if (r.rowCount === 0) throw new HttpError(404, 'NOT_FOUND', 'Задача не найдена');
  return getById(userId, id);
}

async function remove(userId, id) {
  const r = await db.query('DELETE FROM tasks WHERE id = $1 AND user_id = $2', [id, userId]);
  if (r.rowCount === 0) throw new HttpError(404, 'NOT_FOUND', 'Задача не найдена');
}

module.exports = { list, getById, setStatus, remove };
