'use strict';

const { z } = require('zod');
const { ROLE_VALUES, ROLES } = require('../utils/constants');

/**
 * Zod schemas for the authentication endpoints. Each schema validates the
 * request body; the `validate` middleware runs `.parse()` and turns any
 * failure into a 400 with structured field errors.
 */

const signupSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(120, 'Name must be at most 120 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Enter a valid email address'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(6, 'Password must be at least 6 characters')
    .max(72, 'Password must be at most 72 characters'),
  // Self-signup defaults to a Team Member; admins are provisioned via seed.
  role: z.enum(ROLE_VALUES).optional().default(ROLES.MEMBER),
});

const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Enter a valid email address'),
  password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required'),
});

module.exports = { signupSchema, loginSchema };
