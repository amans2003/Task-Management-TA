'use strict';

const { User } = require('../models');

/**
 * User repository.
 *
 * The only layer that talks to the User model directly. Services depend on
 * these methods, never on Sequelize, so swapping the ORM would touch just this
 * file.
 */
const userRepository = {
  /**
   * Find a user by primary key.
   * @param {number} id
   * @returns {Promise<User|null>}
   */
  findById(id) {
    return User.findByPk(id);
  },

  /**
   * Find a user by email (used during login/signup).
   * @param {string} email
   * @returns {Promise<User|null>}
   */
  findByEmail(email) {
    return User.findOne({ where: { email } });
  },

  /**
   * Create a new user. Password hashing happens in the model's beforeSave hook.
   * @param {{ name: string, email: string, password: string, role?: string }} data
   * @returns {Promise<User>}
   */
  create(data) {
    return User.create(data);
  },

  /**
   * List users filtered by role, ordered by name. Used to populate the
   * "assignee" dropdown with Team Members.
   * @param {string} [role]
   * @returns {Promise<User[]>}
   */
  findAll(role) {
    return User.findAll({
      where: role ? { role } : undefined,
      order: [['name', 'ASC']],
    });
  },

  /**
   * Confirm a user exists and has the expected role.
   * @param {number} id
   * @param {string} role
   * @returns {Promise<User|null>}
   */
  findByIdAndRole(id, role) {
    return User.findOne({ where: { id, role } });
  },
};

module.exports = userRepository;
