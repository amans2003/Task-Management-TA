'use strict';

/**
 * Application-wide constants shared across layers. Centralising these keeps the
 * RBAC checks, validation schemas, and seeders in sync with one definition.
 */

/** RBAC roles. `admin` maps to "Team Lead", `member` to "Team Member". */
const ROLES = Object.freeze({
  ADMIN: 'admin',
  MEMBER: 'member',
});

/** Task lifecycle states. */
const TASK_STATUS = Object.freeze({
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
});

/** Task urgency levels. */
const TASK_PRIORITY = Object.freeze({
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
});

module.exports = {
  ROLES,
  ROLE_VALUES: Object.values(ROLES),
  TASK_STATUS,
  TASK_STATUS_VALUES: Object.values(TASK_STATUS),
  TASK_PRIORITY,
  TASK_PRIORITY_VALUES: Object.values(TASK_PRIORITY),
};
