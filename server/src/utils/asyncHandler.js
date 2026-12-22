// Передаёт ошибки async-обработчиков в общий errorHandler (Express 4 сам этого не делает)
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
