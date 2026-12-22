const HttpError = require('../utils/httpError');
const config = require('../config');

const DB_ERRORS = {
  '23505': [409, 'CONFLICT', 'Запись уже существует'],
  '23503': [400, 'BAD_REFERENCE', 'Связанная запись не найдена'],
  '23514': [400, 'CONSTRAINT_FAILED', 'Данные нарушают ограничения'],
  '22P02': [400, 'BAD_INPUT', 'Некорректное значение параметра']
};

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      error: { code: err.code, message: err.message, details: err.details }
    });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'BAD_JSON', message: 'Некорректный JSON' } });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: { code: 'TOO_LARGE', message: 'Слишком большой запрос' } });
  }
  if (DB_ERRORS[err.code]) {
    const [status, code, message] = DB_ERRORS[err.code];
    return res.status(status).json({ error: { code, message } });
  }
  if (config.env !== 'test') console.error(err);
  res.status(500).json({ error: { code: 'INTERNAL', message: 'Внутренняя ошибка сервера' } });
}

module.exports = errorHandler;
