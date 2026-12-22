const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');
const usersRepo = require('../repositories/usersRepo');

exports.register = asyncHandler(async (req, res) => res.status(201).json(await authService.register(req.body)));
exports.login = asyncHandler(async (req, res) => res.json(await authService.login(req.body)));
exports.me = asyncHandler(async (req, res) => res.json(await authService.me(req.user.id)));

exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await usersRepo.updateName(req.user.id, req.body.name);
  res.json(authService.publicUser(user));
});

exports.changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user.id, req.body);
  res.status(204).end();
});
