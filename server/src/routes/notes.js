const crudRouter = require('./crudRouter');
const makeController = require('../controllers/crudController');
const makeService = require('../services/entityService');
const { noteSchema, listQuery } = require('../validators/entities');

module.exports = crudRouter(makeController(makeService(require('../repositories/notesRepo'), { checksCategory: true })), {
  listSchema: listQuery,
  bodySchema: noteSchema
});
