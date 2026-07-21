'use strict';

const { z } = require('zod');
const {
  TASK_STATUS_VALUES,
  TASK_PRIORITY_VALUES,
} = require('../utils/constants');

/**
 * Zod schemas for task endpoints.
 *
 * `createTaskSchema` requires the core fields; `updateTaskSchema` makes every
 * field optional (partial update) but requires at least one key to be present.
 * `taskQuerySchema` validates the list filters.
 */

// Accepts an ISO date string or empty; coerces to a `YYYY-MM-DD` friendly value.
const dueDateSchema = z
  .string()
  .trim()
  .refine((v) => v === '' || !Number.isNaN(Date.parse(v)), 'Enter a valid date')
  .transform((v) => (v === '' ? null : v))
  .nullable()
  .optional();

const createTaskSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(180, 'Title must be at most 180 characters'),
  description: z.string().trim().max(5000, 'Description is too long').optional().nullable(),
  status: z.enum(TASK_STATUS_VALUES).optional(),
  priority: z.enum(TASK_PRIORITY_VALUES).optional(),
  dueDate: dueDateSchema,
  assignedTo: z
    .coerce.number({ invalid_type_error: 'assignedTo must be a user id' })
    .int()
    .positive()
    .nullable()
    .optional(),
});

const updateTaskSchema = createTaskSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

/** Body schema for the member-facing "update status only" endpoint. */
const updateStatusSchema = z.object({
  status: z.enum(TASK_STATUS_VALUES, {
    required_error: 'Status is required',
    invalid_type_error: 'Invalid status',
  }),
});

const taskQuerySchema = z.object({
  status: z.enum(TASK_STATUS_VALUES).optional(),
  priority: z.enum(TASK_PRIORITY_VALUES).optional(),
  assignedTo: z.coerce.number().int().positive().optional(),
  search: z.string().trim().max(180).optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

module.exports = {
  createTaskSchema,
  updateTaskSchema,
  updateStatusSchema,
  taskQuerySchema,
};
