'use strict';

const { Model, DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

/**
 * The number of bcrypt salt rounds. 10 is a sensible balance between security
 * and login latency for an assessment-scale application.
 */
const SALT_ROUNDS = 10;

/**
 * User model factory.
 *
 * @param {import('sequelize').Sequelize} sequelize - shared connection.
 * @returns {typeof Model} the initialised User model.
 */
module.exports = (sequelize) => {
  class User extends Model {
    /**
     * Declare relationships. Called by `models/index.js` after every model
     * has been registered.
     * @param {Record<string, typeof Model>} models
     */
    static associate(models) {
      // Tasks this user (an admin) has authored.
      User.hasMany(models.Task, { as: 'createdTasks', foreignKey: 'created_by' });
      // Tasks assigned to this user (a member).
      User.belongsToMany(models.Task, {
        through: 'task_assignees',
        as: 'assignedTasks',
        foreignKey: 'user_id',
        otherKey: 'task_id',
      });
    }

    /**
     * Compare a plaintext candidate against this user's stored hash.
     * @param {string} candidate - the plaintext password to verify.
     * @returns {Promise<boolean>} true when the password matches.
     */
    async comparePassword(candidate) {
      return bcrypt.compare(candidate, this.password);
    }

    /**
     * Serialise a safe representation, guaranteeing the password hash never
     * leaves the service layer. Sequelize calls this automatically on
     * `JSON.stringify`.
     * @returns {object} the user without sensitive fields.
     */
    toJSON() {
      const { password, ...safe } = { ...this.get() };
      return safe;
    }
  }

  User.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(120),
        allowNull: false,
        validate: { notEmpty: true },
      },
      email: {
        type: DataTypes.STRING(180),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM('admin', 'member'),
        allowNull: false,
        defaultValue: 'member',
      },
    },
    {
      sequelize,
      modelName: 'User',
      tableName: 'users',
      hooks: {
        // Transparently hash the password whenever it is set or changed.
        beforeSave: async (user) => {
          if (user.changed('password')) {
            user.password = await bcrypt.hash(user.password, SALT_ROUNDS);
          }
        },
      },
    }
  );

  return User;
};
