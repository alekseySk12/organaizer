const express = require('express');
const { validate } = require('../middleware/validate');
const { adminUsersQuery } = require('../validators/entities');
const idParam = require('./idParam');
const adminController = require('../controllers/adminController');

const router = express.Router();
idParam(router);
router.get('/users', validate(adminUsersQuery, 'query'), adminController.listUsers); // поиск и пагинация
router.patch('/users/:id/block', adminController.toggleBlock);  // не позволяет заблокировать себя
router.delete('/users/:id', adminController.removeUser);        // каскадно удаляет данные пользователя
router.get('/stats', adminController.stats);

module.exports = router;
