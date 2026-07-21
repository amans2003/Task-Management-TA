'use strict';

const { ZodError } = require('zod');
const ApiError = require('../utils/ApiError');

/**
 * Build a middleware that validates one part of the request against a Zod
 * schema and replaces it with the parsed (typed, defaulted, trimmed) value.
 *
 * @param {import('zod').ZodSchema} schema - the schema to apply.
 * @param {'body' | 'query' | 'params'} [source='body'] - request part to check.
 * @returns {import('express').RequestHandler}
 */
const validate = (schema, source = 'body') => (req, _res, next) => {
  try {
    const parsed = schema.parse(req[source]);
    // Note: req.query is a getter in Express 5; assign only writable targets.
    if (source === 'query') {
      req.validatedQuery = parsed;
    } else {
      req[source] = parsed;
    }
    return next();
  } catch (err) {
    if (err instanceof ZodError) {
      // Flatten Zod issues into a `{ field: message }` map for the frontend.
      const details = err.issues.reduce((acc, issue) => {
        const key = issue.path.join('.') || '_';
        acc[key] = issue.message;
        return acc;
      }, {});
      return next(ApiError.badRequest('Validation failed', details));
    }
    return next(err);
  }
};

module.exports = validate;
