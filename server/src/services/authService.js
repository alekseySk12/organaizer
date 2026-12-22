const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config');
const HttpError = require('../utils/httpError');
const usersRepo = require('../repositories/usersRepo');

const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name, role: u.role });

const signToken = (u) =>
  jwt.sign({ sub: u.id, role: u.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

async function register({ email, name, password }) {
  if (await usersRepo.findByEmail(email)) {
    throw new HttpError(409, 'EMAIL_TAKEN', 'Email уже зарегистрирован');
  }
  const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
  const user = await usersRepo.create({ email, name, passwordHash });
  return { user: publicUser(user), token: signToken(user) };
}

async function login({ email, password }) {
  const user = await usersRepo.findByEmail(email);
  const ok = user && await bcrypt.compare(password, user.password_hash);
  if (!ok) throw new HttpError(401, 'BAD_CREDENTIALS', 'Неверный email или пароль');
  if (user.is_blocked) throw new HttpError(403, 'BLOCKED', 'Аккаунт заблокирован');
  return { user: publicUser(user), token: signToken(user) };
}

async function me(userId) {
  return publicUser(await usersRepo.findById(userId));
}

async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await usersRepo.findById(userId);
  if (!(await bcrypt.compare(currentPassword, user.password_hash))) {
    throw new HttpError(400, 'BAD_PASSWORD', 'Текущий пароль указан неверно');
  }
  await usersRepo.updatePassword(userId, await bcrypt.hash(newPassword, config.bcryptRounds));
}

module.exports = { register, login, me, changePassword, publicUser, signToken };
