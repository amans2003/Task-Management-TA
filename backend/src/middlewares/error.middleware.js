'use strict';

const { ValidationError, UniqueConstraintError, DatabaseError } = require('sequelize');
const ApiError = require('../utils/ApiError');

/**
 * 404 handler for unmatched routes. Registered after all routes so anything
 * that falls through becomes a clean "not found" instead of Express's default
 * HTML page.
 */
const notFoundHandler = (req, _res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

/**
 * Centralized error-handling middleware.
 *
 * Normalises every thrown/forwarded error into the standard JSON envelope:
 *
 *   { "success": false, "message": "...", "details": { ... } }
 *
 * Known error types (ApiError, Sequelize validation/constraint) are mapped to
 * the right status code; anything unrecognised becomes a safe 500 that never
 * leaks internals in production.
 *
 * @param {Error} err
 * @param {import('express').Request} _req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} _next
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  let statusCode = 500;
  let message = 'Something went wrong';
  let details;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err instanceof UniqueConstraintError) {
    statusCode = 409;
    message = 'A record with these details already exists';
    details = err.errors?.reduce((acc, e) => ({ ...acc, [e.path]: `${e.path} already in use` }), {});
  } else if (err instanceof ValidationError) {
    statusCode = 400;
    message = 'Validation failed';
    details = err.errors?.reduce((acc, e) => ({ ...acc, [e.path]: e.message }), {});
  } else if (err instanceof DatabaseError) {
    statusCode = 400;
    message = 'Invalid database operation';
  }

  // Log the full error server-side for diagnosis (swap for a real logger in prod).
  if (statusCode >= 500) {
    // eslint-disable-next-line no-console
    console.error('[error]', err);
  }

  const payload = { success: false, message };
  if (details) payload.details = details;
  // Expose the stack only in development to aid debugging.
  if (process.env.NODE_ENV === 'development' && statusCode >= 500) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
};

module.exports = { notFoundHandler, errorHandler };
