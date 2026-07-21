'use strict';

const { Router } = require('express');
const taskController = require('../controllers/task.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorize = require('../middlewares/rbac.middleware');
const validate = require('../middlewares/validate.middleware');
const { ROLES } = require('../utils/constants');
const {
  createTaskSchema,
  updateTaskSchema,
  updateStatusSchema,
  taskQuerySchema,
} = require('../validations/task.validation');

const router = Router();

/**
 * Task routes, mounted at /api/tasks. Every route requires authentication;
 * write operations additionally require the admin role via `authorize`.
 */
router.use(authenticate);

// GET /api/tasks - list tasks (role-scoped inside the service).
router.get('/', validate(taskQuerySchema, 'query'), taskController.list);

// GET /api/tasks/:id - fetch one task.
router.get('/:id', taskController.getById);

// POST /api/tasks - create a task (admin only).
router.post(
  '/',
  authorize(ROLES.ADMIN),
  validate(createTaskSchema),
  taskController.create
);

// PUT /api/tasks/:id - full update (admin only).
router.put(
  '/:id',
  authorize(ROLES.ADMIN),
  validate(updateTaskSchema),
  taskController.update
);

// PATCH /api/tasks/:id/status - status-only update (admin or assigned member).
router.patch(
  '/:id/status',
  validate(updateStatusSchema),
  taskController.updateStatus
);

// DELETE /api/tasks/:id - delete a task (admin only).
router.delete('/:id', authorize(ROLES.ADMIN), taskController.remove);

module.exports = router;
