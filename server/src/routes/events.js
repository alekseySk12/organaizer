const { z } = require('zod');
const crudRouter = require('./crudRouter');
const makeController = require('../controllers/crudController');
const makeService = require('../services/entityService');
const { eventSchema, listQuery } = require('../validators/entities');

const eventListQuery = listQuery.extend({ limit: z.coerce.number().int().min(1).max(200).optional() });

module.exports = crudRouter(makeController(makeService(require('../repositories/eventsRepo'), { checksCategory: true })), {
  listSchema: eventListQuery,
  bodySchema: eventSchema
});
