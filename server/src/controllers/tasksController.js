const asyncHandler = require('../utils/asyncHandler');
const tasksService = require('../services/tasksService');

exports.list = asyncHandler(async (req, res) => res.json(await tasksService.list(req.user.id, req.validQuery)));
exports.get = asyncHandler(async (req, res) => res.json(await tasksService.get(req.user.id, +req.params.id)));

exports.create = asyncHandler(async (req, res) => {
  const { id } = await tasksService.create(req.user.id, req.body);
  res.status(201).json(await tasksService.get(req.user.id, id));
});

exports.update = asyncHandler(async (req, res) =>
  res.json(await tasksService.update(req.user.id, +req.params.id, req.body)));

exports.setStatus = asyncHandler(async (req, res) =>
  res.json(await tasksService.setStatus(req.user.id, +req.params.id, req.body.status)));

exports.remove = asyncHandler(async (req, res) => {
  await tasksService.remove(req.user.id, +req.params.id);
  res.status(204).end();
});
