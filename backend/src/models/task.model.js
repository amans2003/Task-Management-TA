'use strict';

const { Model, DataTypes } = require('sequelize');

/** Allowed lifecycle states for a task. */
const TASK_STATUS = ['pending', 'in_progress', 'completed'];
/** Allowed urgency levels for a task. */
const TASK_PRIORITY = ['low', 'medium', 'high'];

/**
 * Task model factory.
 *
 * @param {import('sequelize').Sequelize} sequelize - shared connection.
 * @returns {typeof Model} the initialised Task model.
 */
module.exports = (sequelize) => {
  class Task extends Model {
    /**
     * Declare relationships. Called by `models/index.js`.
     * @param {Record<string, typeof Model>} models
     */
    static associate(models) {
      Task.belongsTo(models.User, { as: 'creator', foreignKey: 'created_by' });
      Task.belongsTo(models.User, { as: 'assignee', foreignKey: 'assigned_to' });
    }
  }

  Task.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      title: {
        type: DataTypes.STRING(180),
        allowNull: false,
        validate: { notEmpty: true },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(...TASK_STATUS),
        allowNull: false,
        defaultValue: 'pending',
      },
      priority: {
        type: DataTypes.ENUM(...TASK_PRIORITY),
        allowNull: false,
        defaultValue: 'medium',
      },
      dueDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        field: 'due_date',
      },
      createdBy: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: 'created_by',
      },
      assignedTo: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: 'assigned_to',
      },
    },
    {
      sequelize,
      modelName: 'Task',
      tableName: 'tasks',
    }
  );

  // Expose the enums so the service/validation layers share one source of truth.
  Task.STATUS = TASK_STATUS;
  Task.PRIORITY = TASK_PRIORITY;

  return Task;
};
