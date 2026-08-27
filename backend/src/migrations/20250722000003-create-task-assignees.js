'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Create the junction table
    await queryInterface.createTable('task_assignees', {
      task_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'tasks', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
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

    await queryInterface.addIndex('task_assignees', ['task_id', 'user_id'], {
      unique: true,
      name: 'task_assignees_unique_idx',
    });
    
    // 2. Migrate existing assignments
    const tasks = await queryInterface.sequelize.query(
      `SELECT id, assigned_to FROM tasks WHERE assigned_to IS NOT NULL`,
      { type: Sequelize.QueryTypes.SELECT }
    );
    
    if (tasks.length > 0) {
      const records = tasks.map(t => ({
        task_id: t.id,
        user_id: t.assigned_to,
        created_at: new Date(),
        updated_at: new Date()
      }));
      await queryInterface.bulkInsert('task_assignees', records);
    }

    // 3. Drop the foreign key constraint and column
    // The foreign key name is often generated automatically. In the previous migration it was likely created automatically.
    // However, to drop a column with a foreign key in MySQL, we usually need to drop the constraint first.
    // Let's get the constraint name for assigned_to
    const constraints = await queryInterface.getForeignKeyReferencesForTable('tasks');
    const assignFk = constraints.find(c => c.columnName === 'assigned_to');
    
    if (assignFk && assignFk.constraintName) {
      await queryInterface.removeConstraint('tasks', assignFk.constraintName);
    }
    
    await queryInterface.removeColumn('tasks', 'assigned_to');
  },

  async down(queryInterface, Sequelize) {
    // Re-add the column
    await queryInterface.addColumn('tasks', 'assigned_to', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    // Migrate back the first assignee
    const assignments = await queryInterface.sequelize.query(
      `SELECT task_id, MIN(user_id) as user_id FROM task_assignees GROUP BY task_id`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    for (const assignment of assignments) {
      await queryInterface.sequelize.query(
        `UPDATE tasks SET assigned_to = ${assignment.user_id} WHERE id = ${assignment.task_id}`
      );
    }

    // Drop the junction table
    await queryInterface.dropTable('task_assignees');
  },
};
