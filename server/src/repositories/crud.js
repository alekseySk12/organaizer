// Универсальный репозиторий для сущностей, принадлежащих пользователю.
// Имена таблиц и столбцов берутся только из кода (не из запроса), значения — только параметрами.
const db = require('../config/db');
const HttpError = require('../utils/httpError');
const { escapeLike, pageMeta } = require('../utils/sql');

function createCrud({
  table,
  fields, // { ключДТО: столбец }
  order,
  searchColumns = [],
  rangeColumn,
  paginated = true,
  maxLimit = 50,
  hasUpdatedAt = false
}) {
  const keys = Object.keys(fields);
  const notFound = () => new HttpError(404, 'NOT_FOUND', 'Запись не найдена');

  async function list(userId, q = {}) {
    const where = ['user_id = $1'];
    const params = [userId];
    if (q.search && searchColumns.length) {
      params.push(`%${escapeLike(q.search)}%`);
      where.push('(' + searchColumns.map((c) => `${c} ILIKE $${params.length}`).join(' OR ') + ')');
    }
    if (rangeColumn && q.from) {
      params.push(q.from);
      where.push(`${rangeColumn} >= $${params.length}`);
    }
    if (rangeColumn && q.to) {
      params.push(q.to);
      where.push(`${rangeColumn} <= $${params.length}`);
    }
    const whereSql = where.join(' AND ');

    if (!paginated) {
      const { rows } = await db.query(`SELECT * FROM ${table} WHERE ${whereSql} ORDER BY ${order}`, params);
      return { data: rows };
    }
    const page = q.page || 1;
    const limit = Math.min(q.limit || 10, maxLimit);
    const offset = (page - 1) * limit;
    const total = (await db.query(`SELECT COUNT(*)::int AS n FROM ${table} WHERE ${whereSql}`, params)).rows[0].n;
    const { rows } = await db.query(
      `SELECT * FROM ${table} WHERE ${whereSql} ORDER BY ${order} LIMIT ${limit} OFFSET ${offset}`,
      params
    );
    return { data: rows, meta: pageMeta(page, limit, total) };
  }

  async function get(userId, id) {
    const { rows } = await db.query(`SELECT * FROM ${table} WHERE id = $1 AND user_id = $2`, [id, userId]);
    if (!rows[0]) throw notFound();
    return rows[0];
  }

  async function create(userId, dto) {
    const used = keys.filter((k) => dto[k] !== undefined);
    const cols = ['user_id', ...used.map((k) => fields[k])];
    const params = [userId, ...used.map((k) => dto[k])];
    const marks = params.map((_, i) => `$${i + 1}`);
    const { rows } = await db.query(
      `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${marks.join(', ')}) RETURNING *`,
      params
    );
    return rows[0];
  }

  async function update(userId, id, dto) {
    const sets = [];
    const params = [];
    for (const k of keys) {
      if (dto[k] !== undefined) {
        params.push(dto[k]);
        sets.push(`${fields[k]} = $${params.length}`);
      }
    }
    if (hasUpdatedAt) sets.push('updated_at = now()');
    if (!sets.length) return get(userId, id);
    params.push(id, userId);
    const { rows } = await db.query(
      `UPDATE ${table} SET ${sets.join(', ')} WHERE id = $${params.length - 1} AND user_id = $${params.length} RETURNING *`,
      params
    );
    if (!rows[0]) throw notFound();
    return rows[0];
  }

  async function remove(userId, id) {
    const r = await db.query(`DELETE FROM ${table} WHERE id = $1 AND user_id = $2`, [id, userId]);
    if (r.rowCount === 0) throw notFound();
  }

  return { list, get, create, update, remove };
}

module.exports = createCrud;
