const crudRouter = require('./crudRouter');
const makeController = require('../controllers/crudController');
const makeService = require('../services/entityService');
const { tagSchema } = require('../validators/entities');

module.exports = crudRouter(makeController(makeService(require('../repositories/tagsRepo'))), {
  bodySchema: tagSchema,
  methods: ['list', 'create']
});
