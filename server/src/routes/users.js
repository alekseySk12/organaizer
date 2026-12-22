const express = require('express');
const { validate } = require('../middleware/validate');
const { profileSchema, passwordChangeSchema } = require('../validators/auth');
const c = require('../controllers/authController');

const router = express.Router();
router.patch('/me', validate(profileSchema), c.updateProfile);
router.patch('/me/password', validate(passwordChangeSchema), c.changePassword);

module.exports = router;
