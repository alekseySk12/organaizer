// Тонкий сервис для событий, заметок, категорий и тегов: проверяет принадлежность категории
const categoriesRepo = require('../repositories/categoriesRepo');

module.exports = function makeService(repo, { checksCategory = false } = {}) {
  const check = async (userId, dto) => {
    if (checksCategory && dto.categoryId) await categoriesRepo.assertOwned(userId, dto.categoryId);
  };
  return {
    list: repo.list,
    get: repo.get,
    remove: repo.remove,
    create: async (userId, dto) => {
      await check(userId, dto);
      return repo.create(userId, dto);
    },
    update: async (userId, id, dto) => {
      await check(userId, dto);
      return repo.update(userId, id, dto);
    }
  };
};
