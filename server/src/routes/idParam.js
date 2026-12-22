const HttpError = require('../utils/httpError');

// Параметр :id должен быть положительным целым в диапазоне INT; иначе — 404
module.exports = (router) =>
  router.param('id', (req, res, next, id) =>
    /^\d{1,9}$/.test(id) && +id > 0 ? next() : next(new HttpError(404, 'NOT_FOUND', 'Запись не найдена')));
