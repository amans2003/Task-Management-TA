'use strict';

const userService = require('../services/user.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');

/**
 * User controller - exposes the read-only user lists the admin UI needs.
 */
const userController = {
  /**
   * @route  GET /api/users/members
   * @desc   List all Team Members (for the task-assignee dropdown).
   * @access Private (admin only)
   */
  listMembers: asyncHandler(async (_req, res) => {
    const members = await userService.listMembers();
    return sendSuccess(res, 200, 'Members fetched', { members });
  }),

  /**
   * @route  GET /api/users
   * @desc   List every user (admins + members).
   * @access Private (admin only)
   */
  listAll: asyncHandler(async (_req, res) => {
    const users = await userService.listAll();
    return sendSuccess(res, 200, 'Users fetched', { users });
  }),
};

module.exports = userController;
