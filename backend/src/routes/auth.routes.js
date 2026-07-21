'use strict';

const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const authenticate = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { signupSchema, loginSchema } = require('../validations/auth.validation');

const router = Router();

/**
 * Authentication routes, mounted at /api/auth.
 */

// POST /api/auth/signup - register a new account.
router.post('/signup', validate(signupSchema), authController.signup);

// POST /api/auth/login - exchange credentials for a JWT.
router.post('/login', validate(loginSchema), authController.login);

// GET /api/auth/me - fetch the authenticated user's profile.
router.get('/me', authenticate, authController.me);

module.exports = router;
