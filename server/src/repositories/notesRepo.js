const createCrud = require('./crud');

module.exports = createCrud({
  table: 'notes',
  fields: { title: 'title', content: 'content', categoryId: 'category_id' },
  searchColumns: ['title', 'content'],
  order: 'updated_at DESC',
  hasUpdatedAt: true
});
