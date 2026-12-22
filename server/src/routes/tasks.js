const express = require('express');
const { validate } = require('../middleware/validate');
const { taskSchema, statusSchema, taskListQuery } = require('../validators/task');
const idParam = require('./idParam');
const c = require('../controllers/tasksController');

const router = express.Router();
idParam(router);
router.get('/', validate(taskListQuery, 'query'), c.list);
router.post('/', validate(taskSchema), c.create);
router.get('/:id', c.get);
router.put('/:id', validate(taskSchema), c.update);
router.patch('/:id/status', validate(statusSchema), c.setStatus);
router.delete('/:id', c.remove);

module.exports = router;
