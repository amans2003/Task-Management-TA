'use strict';

const jwt = require('jsonwebtoken');
const ApiError = require('./ApiError');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

if (!JWT_SECRET) {
  // Fail fast at boot rather than silently signing with `undefined`.
  throw new Error('JWT_SECRET is not set. Define it in your .env file.');
}

/**
 * Sign a JWT for an authenticated user.
 *
 * @param {{ id: number, role: 'admin' | 'member' }} payload - minimal claims.
 * @returns {string} the signed token.
 */
const signToken = (payload) =>
  jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

/**
 * Verify and decode a JWT.
 *
 * @param {string} token - the raw bearer token.
 * @returns {{ id: number, role: 'admin' | 'member', iat: number, exp: number }}
 * @throws {ApiError} 401 when the token is missing, expired, or malformed.
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (_err) {
    throw ApiError.unauthorized('Invalid or expired authentication token');
  }
};

module.exports = { signToken, verifyToken };
