const crudRouter = require('./crudRouter');
const makeController = require('../controllers/crudController');
const makeService = require('../services/entityService');
const { categorySchema } = require('../validators/entities');

module.exports = crudRouter(makeController(makeService(require('../repositories/categoriesRepo'))), {
  bodySchema: categorySchema,
  methods: ['list', 'create', 'update', 'remove']
});
