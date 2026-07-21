'use strict';

const userRepository = require('../repositories/user.repository');
const { signToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');

/**
 * Authentication service - owns the signup/login business rules and token
 * issuance. Controllers stay thin by delegating here.
 */
const authService = {
  /**
   * Register a new account and return the user plus a signed JWT.
   *
   * @param {{ name: string, email: string, password: string, role?: string }} input
   * @returns {Promise<{ user: object, token: string }>}
   * @throws {ApiError} 409 when the email is already taken.
   */
  async signup(input) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw ApiError.conflict('An account with this email already exists');
    }

    const user = await userRepository.create(input);
    const token = signToken({ id: user.id, role: user.role });

    // user.toJSON() strips the password hash.
    return { user: user.toJSON(), token };
  },

  /**
   * Verify credentials and return the user plus a signed JWT.
   *
   * @param {{ email: string, password: string }} input
   * @returns {Promise<{ user: object, token: string }>}
   * @throws {ApiError} 401 on any credential mismatch (message intentionally
   *   generic to avoid user enumeration).
   */
  async login({ email, password }) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const passwordMatches = await user.comparePassword(password);
    if (!passwordMatches) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const token = signToken({ id: user.id, role: user.role });
    return { user: user.toJSON(), token };
  },

  /**
   * Return the current user's profile (used by GET /auth/me).
   * @param {object} user - the authenticated user instance from req.user.
   * @returns {object}
   */
  getProfile(user) {
    return user.toJSON();
  },
};

module.exports = authService;
