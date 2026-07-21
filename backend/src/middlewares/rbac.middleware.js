'use strict';

const ApiError = require('../utils/ApiError');

/**
 * Role-Based Access Control guard factory.
 *
 * Must run *after* `authenticate` (which populates `req.user`). Returns a
 * middleware that allows the request only if the user's role is in the
 * allow-list.
 *
 * @param {...('admin' | 'member')} allowedRoles - roles permitted to proceed.
 * @returns {import('express').RequestHandler}
 *
 * @example
 *   router.post('/', authenticate, authorize(ROLES.ADMIN), controller.create);
 */
const authorize = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized('Authentication required'));
  }
  if (!allowedRoles.includes(req.user.role)) {
    return next(
      ApiError.forbidden('Your role does not have access to this resource')
    );
  }
  return next();
};

module.exports = authorize;
