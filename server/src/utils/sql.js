// Экранирование спецсимволов шаблона LIKE, чтобы «%» и «_» из поиска искались как обычные символы
const escapeLike = (s) => s.replace(/[\\%_]/g, '\\$&');

const pageParams = (q) => {
  const page = q.page || 1;
  const limit = Math.min(q.limit || 10, 50);
  return { page, limit, offset: (page - 1) * limit };
};

const pageMeta = (page, limit, total) => ({
  page,
  limit,
  total,
  pages: Math.max(1, Math.ceil(total / limit))
});

module.exports = { escapeLike, pageParams, pageMeta };
