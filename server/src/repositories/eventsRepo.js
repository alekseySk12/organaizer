const createCrud = require('./crud');

module.exports = createCrud({
  table: 'events',
  fields: {
    title: 'title',
    description: 'description',
    location: 'location',
    startsAt: 'starts_at',
    endsAt: 'ends_at',
    categoryId: 'category_id'
  },
  searchColumns: ['title', 'description', 'location'],
  rangeColumn: 'starts_at',
  order: 'starts_at ASC',
  maxLimit: 200
});
