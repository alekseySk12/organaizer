const db = require('../config/db');
const { pool } = db;
const HttpError = require('../utils/httpError');
const tasksRepo = require('../repositories/tasksRepo');
const categoriesRepo = require('../repositories/categoriesRepo');

// Теги создаются или переиспользуются; связи пересобираются в рамках той же транзакции
async function saveTags(client, userId, taskId, tags) {
  await client.query('DELETE FROM task_tags WHERE task_id = $1', [taskId]);
  for (const name of tags) {
    const { rows: [tag] } = await client.query(
      `INSERT INTO tags (user_id, name) VALUES ($1, $2)
       ON CONFLICT (user_id, name) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
      [userId, name]);
    await client.query(
      'INSERT INTO task_tags (task_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [taskId, tag.id]);
  }
}

async function create(userId, dto) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    if (dto.categoryId) await categoriesRepo.assertOwned(userId, dto.categoryId, client);
    const { rows: [task] } = await client.query(
      `INSERT INTO tasks (user_id, category_id, title, description, status, priority, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [userId, dto.categoryId ?? null, dto.title, dto.description ?? null,
       dto.status, dto.priority, dto.dueDate ?? null]);
    await saveTags(client, userId, task.id, dto.tags);
    await client.query('COMMIT');
    return task;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

async function update(userId, id, dto) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    if (dto.categoryId) await categoriesRepo.assertOwned(userId, dto.categoryId, client);
    const r = await client.query(
      `UPDATE tasks SET category_id = $1, title = $2, description = $3, status = $4,
                        priority = $5, due_date = $6, updated_at = now()
        WHERE id = $7 AND user_id = $8`,
      [dto.categoryId ?? null, dto.title, dto.description ?? null, dto.status,
       dto.priority, dto.dueDate ?? null, id, userId]);
    if (r.rowCount === 0) throw new HttpError(404, 'NOT_FOUND', 'Задача не найдена');
    await saveTags(client, userId, id, dto.tags);
    await client.query('COMMIT');
    return tasksRepo.getById(userId, id);
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

module.exports = {
  create,
  update,
  list: tasksRepo.list,
  get: tasksRepo.getById,
  setStatus: tasksRepo.setStatus,
  remove: tasksRepo.remove
};
