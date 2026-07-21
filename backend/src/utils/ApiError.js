'use strict';

/**
 * A typed, operational error carrying an HTTP status code.
 *
 * Throwing an `ApiError` anywhere in the service/controller layers lets the
 * centralized error handler translate it into a clean JSON response without
 * leaking stack traces. Use the static factories for the common cases.
 */
class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status to return.
   * @param {string} message - human-readable, client-safe message.
   * @param {object} [details] - optional structured detail (e.g. field errors).
   */
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    // Marks this as an expected, handled error (vs. a programming bug).
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  /** 400 Bad Request. */
  static badRequest(message = 'Bad request', details) {
    return new ApiError(400, message, details);
  }

  /** 401 Unauthorized. */
  static unauthorized(message = 'Unauthorized') {
    return new ApiError(401, message);
  }

  /** 403 Forbidden. */
  static forbidden(message = 'You do not have permission to perform this action') {
    return new ApiError(403, message);
  }

  /** 404 Not Found. */
  static notFound(message = 'Resource not found') {
    return new ApiError(404, message);
  }

  /** 409 Conflict. */
  static conflict(message = 'Resource already exists') {
    return new ApiError(409, message);
  }
}

module.exports = ApiError;
