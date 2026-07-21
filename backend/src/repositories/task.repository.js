'use strict';

const { Op } = require('sequelize');
const { Task, User } = require('../models');

/**
 * The associated-user attributes we expose on task responses. Password is
 * excluded by the User model's `toJSON`, but we also trim to just what the UI
 * needs (id/name/email) to keep payloads lean.
 */
const USER_PUBLIC_ATTRS = ['id', 'name', 'email', 'role'];

/** Standard eager-load config so every read returns creator + assignee. */
const withUsers = [
  { model: User, as: 'creator', attributes: USER_PUBLIC_ATTRS },
  { model: User, as: 'assignee', attributes: USER_PUBLIC_ATTRS },
];

/**
 * Task repository - the sole owner of Task persistence logic.
 */
const taskRepository = {
  /**
   * Create a task.
   * @param {object} data - task fields (already validated).
   * @returns {Promise<Task>}
   */
  async create(data) {
    const task = await Task.create(data);
    return taskRepository.findById(task.id);
  },

  /**
   * Find a single task by id, with creator and assignee eager-loaded.
   * @param {number} id
   * @returns {Promise<Task|null>}
   */
  findById(id) {
    return Task.findByPk(id, { include: withUsers });
  },

  /**
   * Paginated, filtered task list.
   *
   * @param {object} options
   * @param {object} options.where - a Sequelize `where` clause.
   * @param {number} options.page - 1-based page number.
   * @param {number} options.limit - page size.
   * @returns {Promise<{ rows: Task[], count: number }>}
   */
  findAndCount({ where, page, limit }) {
    return Task.findAndCountAll({
      where,
      include: withUsers,
      order: [
        // High priority and newest first - a sensible dashboard default.
        ['created_at', 'DESC'],
      ],
      offset: (page - 1) * limit,
      limit,
      distinct: true,
    });
  },

  /**
   * Persist changes to an existing task instance.
   * @param {Task} task - a loaded model instance.
   * @param {object} data - fields to update.
   * @returns {Promise<Task>}
   */
  async update(task, data) {
    await task.update(data);
    return taskRepository.findById(task.id);
  },

  /**
   * Delete a task instance.
   * @param {Task} task
   * @returns {Promise<void>}
   */
  async remove(task) {
    await task.destroy();
  },

  /**
   * Build a Sequelize `where` clause from validated query filters.
   * Kept here so the query-shape knowledge stays in the data layer.
   *
   * @param {object} filters
   * @param {string} [filters.status]
   * @param {string} [filters.priority]
   * @param {number} [filters.assignedTo]
   * @param {string} [filters.search]
   * @param {number} [restrictToAssignee] - when set, force assigned_to = this id.
   * @returns {object} a Sequelize where clause.
   */
  buildWhere(filters, restrictToAssignee = null) {
    const where = {};

    if (filters.status) where.status = filters.status;
    if (filters.priority) where.priority = filters.priority;

    // Members are hard-restricted to their own tasks regardless of query.
    if (restrictToAssignee != null) {
      where.assigned_to = restrictToAssignee;
    } else if (filters.assignedTo) {
      where.assigned_to = filters.assignedTo;
    }

    if (filters.search) {
      where.title = { [Op.like]: `%${filters.search}%` };
    }

    return where;
  },
};

module.exports = taskRepository;
