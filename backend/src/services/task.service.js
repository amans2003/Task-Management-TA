'use strict';

const taskRepository = require('../repositories/task.repository');
const userRepository = require('../repositories/user.repository');
const ApiError = require('../utils/ApiError');
const { ROLES } = require('../utils/constants');

/**
 * Task service - the heart of the app's authorization logic.
 *
 * Every method receives the acting user (`actor`) and enforces the RBAC rules:
 *   - Admin (Team Lead): full CRUD over all tasks.
 *   - Member (Team Member): read tasks assigned to them, update only status.
 */
const taskService = {
  /**
   * Create a task (admin only). Validates the assignee is a real Team Member.
   *
   * @param {object} actor - the authenticated admin (req.user).
   * @param {object} input - validated task fields.
   * @returns {Promise<object>} the created task with relations.
   */
  async createTask(actor, input) {
    if (input.assigneeIds && input.assigneeIds.length > 0) {
      await Promise.all(
        input.assigneeIds.map((id) => taskService.assertAssigneeIsMember(id))
      );
    }

    const task = await taskRepository.create({
      ...input,
      createdBy: actor.id,
    });
    return task.toJSON();
  },

  /**
   * List tasks with filters + pagination, scoped by role.
   *
   * @param {object} actor - the authenticated user.
   * @param {object} filters - validated query filters.
   * @returns {Promise<{ items: object[], pagination: object }>}
   */
  async listTasks(actor, filters) {
    // Members can only ever see their own tasks; admins see everything.
    const restrictToAssignee = actor.role === ROLES.MEMBER ? actor.id : null;
    const where = taskRepository.buildWhere(filters, restrictToAssignee);

    const { rows, count } = await taskRepository.findAndCount({
      where,
      page: filters.page,
      limit: filters.limit,
    });

    return {
      items: rows.map((t) => t.toJSON()),
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total: count,
        totalPages: Math.max(1, Math.ceil(count / filters.limit)),
      },
    };
  },

  /**
   * Fetch a single task, enforcing that members can only read their own.
   *
   * @param {object} actor
   * @param {number} taskId
   * @returns {Promise<object>}
   * @throws {ApiError} 404 if missing, 403 if a member accesses another's task.
   */
  async getTaskById(actor, taskId) {
    const task = await taskRepository.findById(taskId);
    if (!task) {
      throw ApiError.notFound('Task not found');
    }
    taskService.assertCanView(actor, task);
    return task.toJSON();
  },

  /**
   * Full update of a task (admin only).
   *
   * @param {object} actor
   * @param {number} taskId
   * @param {object} input - validated partial fields.
   * @returns {Promise<object>}
   */
  async updateTask(actor, taskId, input) {
    const task = await taskRepository.findById(taskId);
    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    if (input.assigneeIds && input.assigneeIds.length > 0) {
      await Promise.all(
        input.assigneeIds.map((id) => taskService.assertAssigneeIsMember(id))
      );
    }

    const updated = await taskRepository.update(task, input);
    return updated.toJSON();
  },

  /**
   * Update only the status of a task. Allowed for the admin, or for the member
   * the task is assigned to. This powers the Team Member workflow.
   *
   * @param {object} actor
   * @param {number} taskId
   * @param {string} status - validated new status.
   * @returns {Promise<object>}
   * @throws {ApiError} 403 when a member updates a task that isn't theirs.
   */
  async updateStatus(actor, taskId, status) {
    const task = await taskRepository.findById(taskId);
    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    const isOwnerMember =
      actor.role === ROLES.MEMBER &&
      task.assignees.some((a) => a.id === actor.id);
    const isAdmin = actor.role === ROLES.ADMIN;

    if (!isAdmin && !isOwnerMember) {
      throw ApiError.forbidden('You can only update status on tasks assigned to you');
    }

    const updated = await taskRepository.update(task, { status });
    return updated.toJSON();
  },

  /**
   * Delete a task (admin only).
   *
   * @param {object} actor
   * @param {number} taskId
   * @returns {Promise<void>}
   */
  async deleteTask(actor, taskId) {
    const task = await taskRepository.findById(taskId);
    if (!task) {
      throw ApiError.notFound('Task not found');
    }
    await taskRepository.remove(task);
  },

  // --- Internal guards -----------------------------------------------------

  /**
   * Ensure `req.user` may view a given task.
   * @param {object} actor
   * @param {object} task
   * @throws {ApiError} 403 when a member views another member's task.
   */
  assertCanView(actor, task) {
    if (actor.role === ROLES.ADMIN) return;
    if (!task.assignees.some((a) => a.id === actor.id)) {
      throw ApiError.forbidden('You do not have access to this task');
    }
  },

  /**
   * Ensure a target user id exists and is a Team Member before assignment.
   * @param {number} userId
   * @throws {ApiError} 400 when the id is not a valid member.
   */
  async assertAssigneeIsMember(userId) {
    const member = await userRepository.findByIdAndRole(userId, ROLES.MEMBER);
    if (!member) {
      throw ApiError.badRequest('Assignee must be an existing Team Member');
    }
  },
};

module.exports = taskService;
