const express = require('express');
const { validate } = require('../middleware/validate');
const idParam = require('./idParam');

// Собирает маршруты для сущности; methods ограничивает набор операций
module.exports = function crudRouter(controller, { listSchema, bodySchema, methods = ['list', 'get', 'create', 'update', 'remove'] }) {
  const router = express.Router();
  idParam(router);
  const has = (m) => methods.includes(m);
  if (has('list')) router.get('/', listSchema ? validate(listSchema, 'query') : (q, s, n) => n(), controller.list);
  if (has('create')) router.post('/', validate(bodySchema), controller.create);
  if (has('get')) router.get('/:id', controller.get);
  if (has('update')) router.put('/:id', validate(bodySchema), controller.update);
  if (has('remove')) router.delete('/:id', controller.remove);
  return router;
};
