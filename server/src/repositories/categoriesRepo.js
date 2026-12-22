const db = require('../config/db');
const HttpError = require('../utils/httpError');
const createCrud = require('./crud');

const repo = createCrud({
  table: 'categories',
  fields: { name: 'name', color: 'color' },
  order: 'name ASC',
  paginated: false
});

// Проверка, что категория принадлежит пользователю (q — пул или клиент транзакции)
repo.assertOwned = async (userId, id, q = db) => {
  const r = await q.query('SELECT 1 FROM categories WHERE id = $1 AND user_id = $2', [id, userId]);
  if (!r.rowCount) throw new HttpError(400, 'BAD_CATEGORY', 'Категория не найдена');
};

module.exports = repo;
