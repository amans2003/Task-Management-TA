'use strict';

const { Router } = require('express');
const userController = require('../controllers/user.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorize = require('../middlewares/rbac.middleware');
const { ROLES } = require('../utils/constants');

const router = Router();

/**
 * User routes, mounted at /api/users. All routes require an authenticated
 * admin - members have no need to enumerate other users.
 */
router.use(authenticate, authorize(ROLES.ADMIN));

// GET /api/users/members - list Team Members for assignment.
router.get('/members', userController.listMembers);

// GET /api/users - list every user.
router.get('/', userController.listAll);

module.exports = router;
