'use strict';

/**
 * Wrap an async Express handler so any rejected promise is forwarded to
 * `next()` (and therefore to the centralized error middleware). This removes
 * the need for a try/catch in every controller.
 *
 * @param {(req: import('express').Request, res: import('express').Response, next: import('express').NextFunction) => Promise<any>} fn
 * @returns {import('express').RequestHandler}
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
