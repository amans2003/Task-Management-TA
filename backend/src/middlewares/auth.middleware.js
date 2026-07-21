'use strict';

const { verifyToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');
const { User } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Authentication guard.
 *
 * Reads the `Authorization: Bearer <token>` header, verifies the JWT, loads
 * the corresponding user, and attaches it to `req.user`. Rejects with 401 if
 * the header is missing/malformed or the user no longer exists.
 */
const authenticate = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw ApiError.unauthorized('Authentication required. Provide a Bearer token.');
  }

  const decoded = verifyToken(token);

  // Re-load the user so revoked/deleted accounts cannot keep acting on a
  // still-valid token, and so downstream code sees the current role.
  const user = await User.findByPk(decoded.id);
  if (!user) {
    throw ApiError.unauthorized('The user for this token no longer exists');
  }

  req.user = user;
  next();
});

module.exports = authenticate;
