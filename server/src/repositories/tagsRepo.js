const createCrud = require('./crud');

module.exports = createCrud({
  table: 'tags',
  fields: { name: 'name' },
  order: 'name ASC',
  paginated: false
});
