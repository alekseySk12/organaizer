const asyncHandler = require('../utils/asyncHandler');
const dashboardRepo = require('../repositories/dashboardRepo');

exports.get = asyncHandler(async (req, res) => res.json(await dashboardRepo.get(req.user.id)));
