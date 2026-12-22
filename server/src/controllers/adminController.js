const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const adminRepo = require('../repositories/adminRepo');

const notSelf = (req) => {
  if (+req.params.id === req.user.id) {
    throw new HttpError(400, 'SELF_ACTION', 'Нельзя выполнить это действие над собственной учётной записью');
  }
};

exports.listUsers = asyncHandler(async (req, res) => res.json(await adminRepo.listUsers(req.validQuery)));

exports.toggleBlock = asyncHandler(async (req, res) => {
  notSelf(req);
  res.json(await adminRepo.toggleBlock(+req.params.id));
});

exports.removeUser = asyncHandler(async (req, res) => {
  notSelf(req);
  await adminRepo.removeUser(+req.params.id);
  res.status(204).end();
});

exports.stats = asyncHandler(async (req, res) => res.json(await adminRepo.stats()));
