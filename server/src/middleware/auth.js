const jwt = require('jsonwebtoken');
const config = require('../config');
const HttpError = require('../utils/httpError');
const usersRepo = require('../repositories/usersRepo');

async function auth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const payload = jwt.verify(token, config.jwtSecret);
    const user = await usersRepo.findById(payload.sub);
    if (!user) throw new HttpError(401, 'UNAUTHORIZED', 'Требуется вход');
    if (user.is_blocked) throw new HttpError(403, 'BLOCKED', 'Аккаунт заблокирован');
    req.user = { id: user.id, role: user.role };
    next();
  } catch (e) {
    next(e instanceof HttpError ? e : new HttpError(401, 'UNAUTHORIZED', 'Недействительный токен'));
  }
}

const requireRole = (role) => (req, res, next) =>
  req.user.role === role ? next() : next(new HttpError(403, 'FORBIDDEN', 'Недостаточно прав'));

module.exports = { auth, requireRole };
