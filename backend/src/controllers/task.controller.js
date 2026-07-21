'use strict';

const taskService = require('../services/task.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');

/**
 * Task controller. Every handler pulls the acting user from `req.user`
 * (populated by the auth middleware) and defers all decisions to the service.
 */
const taskController = {
  /**
   * @route  POST /api/tasks
   * @desc   Create and assign a new task.
   * @access Private (admin only)
   * @body   { title, description?, status?, priority?, dueDate?, assignedTo? }
   */
  create: asyncHandler(async (req, res) => {
    const task = await taskService.createTask(req.user, req.body);
    return sendSuccess(res, 201, 'Task created successfully', { task });
  }),

  /**
   * @route  GET /api/tasks
   * @desc   List tasks. Admins see all; members see only their own.
   * @access Private (any authenticated role)
   * @query  { status?, priority?, assignedTo?, search?, page?, limit? }
   */
  list: asyncHandler(async (req, res) => {
    // validate middleware writes the parsed query to req.validatedQuery.
    const result = await taskService.listTasks(req.user, req.validatedQuery);
    return sendSuccess(res, 200, 'Tasks fetched', result);
  }),

  /**
   * @route  GET /api/tasks/:id
   * @desc   Fetch a single task by id (ownership enforced for members).
   * @access Private (any authenticated role)
   * @param  {number} id - task id.
   */
  getById: asyncHandler(async (req, res) => {
    const task = await taskService.getTaskById(req.user, Number(req.params.id));
    return sendSuccess(res, 200, 'Task fetched', { task });
  }),

  /**
   * @route  PUT /api/tasks/:id
   * @desc   Full update of a task's fields.
   * @access Private (admin only)
   * @param  {number} id - task id.
   * @body   partial of { title, description, status, priority, dueDate, assignedTo }
   */
  update: asyncHandler(async (req, res) => {
    const task = await taskService.updateTask(
      req.user,
      Number(req.params.id),
      req.body
    );
    return sendSuccess(res, 200, 'Task updated successfully', { task });
  }),

  /**
   * @route  PATCH /api/tasks/:id/status
   * @desc   Update only the status. Admin or the assigned member.
   * @access Private (admin, or member who owns the task)
   * @param  {number} id - task id.
   * @body   { status: 'pending' | 'in_progress' | 'completed' }
   */
  updateStatus: asyncHandler(async (req, res) => {
    const task = await taskService.updateStatus(
      req.user,
      Number(req.params.id),
      req.body.status
    );
    return sendSuccess(res, 200, 'Task status updated', { task });
  }),

  /**
   * @route  DELETE /api/tasks/:id
   * @desc   Delete a task.
   * @access Private (admin only)
   * @param  {number} id - task id.
   */
  remove: asyncHandler(async (req, res) => {
    await taskService.deleteTask(req.user, Number(req.params.id));
    return sendSuccess(res, 200, 'Task deleted successfully', null);
  }),
};

module.exports = taskController;
