'use strict';

/**
 * Migration: create the `tasks` table.
 *
 * Every task tracks its lifecycle (`status`), urgency (`priority`), the admin
 * who created it (`created_by`) and the member it is assigned to
 * (`assigned_to`). Both user references cascade-null on delete so removing a
 * user never orphans the row with a dangling foreign key.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('tasks', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      title: {
        type: Sequelize.STRING(180),
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM('pending', 'in_progress', 'completed'),
        allowNull: false,
        defaultValue: 'pending',
      },
      priority: {
        type: Sequelize.ENUM('low', 'medium', 'high'),
        allowNull: false,
        defaultValue: 'medium',
      },
      due_date: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },
      created_by: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      assigned_to: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Indexes tuned for the dashboard's most common filter/sort access patterns.
    await queryInterface.addIndex('tasks', ['assigned_to'], { name: 'tasks_assigned_to_idx' });
    await queryInterface.addIndex('tasks', ['status'], { name: 'tasks_status_idx' });
    await queryInterface.addIndex('tasks', ['priority'], { name: 'tasks_priority_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('tasks');
  },
};
