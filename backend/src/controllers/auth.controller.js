'use strict';

const authService = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');

/**
 * Auth controller. Controllers are deliberately thin: parse the request, call
 * the service, shape the response. All logic lives in the service layer.
 */
const authController = {
  /**
   * @route  POST /api/auth/signup
   * @desc   Register a new account (defaults to Team Member) and return a JWT.
   * @access Public
   * @body   { name: string, email: string, password: string, role?: 'admin'|'member' }
   */
  signup: asyncHandler(async (req, res) => {
    const result = await authService.signup(req.body);
    return sendSuccess(res, 201, 'Account created successfully', result);
  }),

  /**
   * @route  POST /api/auth/login
   * @desc   Authenticate with email + password and return a JWT.
   * @access Public
   * @body   { email: string, password: string }
   */
  login: asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);
    return sendSuccess(res, 200, 'Logged in successfully', result);
  }),

  /**
   * @route  GET /api/auth/me
   * @desc   Return the currently authenticated user's profile.
   * @access Private (any authenticated role)
   */
  me: asyncHandler(async (req, res) => {
    const user = authService.getProfile(req.user);
    return sendSuccess(res, 200, 'Profile fetched', { user });
  }),
};

module.exports = authController;
