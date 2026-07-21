'use strict';

const userRepository = require('../repositories/user.repository');
const { ROLES } = require('../utils/constants');

/**
 * User service - read-only user lookups needed by the UI (e.g. the assignee
 * picker). Kept separate from auth so responsibilities stay isolated.
 */
const userService = {
  /**
   * List the Team Members an admin can assign tasks to.
   * @returns {Promise<object[]>} members (password stripped by toJSON).
   */
  async listMembers() {
    const members = await userRepository.findAll(ROLES.MEMBER);
    return members.map((m) => m.toJSON());
  },

  /**
   * List every user (admins + members). Handy for an admin overview.
   * @returns {Promise<object[]>}
   */
  async listAll() {
    const users = await userRepository.findAll();
    return users.map((u) => u.toJSON());
  },
};

module.exports = userService;
