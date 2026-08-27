'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const hash = (plain) => bcrypt.hashSync(plain, 10);

    await queryInterface.bulkInsert('users', [
      {
        name: 'Alex Morgan',
        email: 'admin@techalphenic.com',
        password: hash('Admin123'),
        role: 'admin',
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Sarah Chen',
        email: 'sarah@techalphenic.com',
        password: hash('Member123'),
        role: 'member',
        created_at: now,
        updated_at: now,
      },
      {
        name: 'James Patel',
        email: 'james@techalphenic.com',
        password: hash('Member123'),
        role: 'member',
        created_at: now,
        updated_at: now,
      },
    ]);

    const [users] = await queryInterface.sequelize.query(
      "SELECT id, email FROM users WHERE email IN ('admin@techalphenic.com','sarah@techalphenic.com','james@techalphenic.com')"
    );
    const idByEmail = users.reduce((acc, u) => ({ ...acc, [u.email]: u.id }), {});
    const adminId = idByEmail['admin@techalphenic.com'];
    const sarahId = idByEmail['sarah@techalphenic.com'];
    const jamesId = idByEmail['james@techalphenic.com'];

    await queryInterface.bulkInsert('tasks', [
      {
        title: 'Design the onboarding flow',
        description: 'Wireframe and prototype the new user onboarding experience.',
        status: 'in_progress',
        priority: 'high',
        due_date: '2026-08-01',
        created_by: adminId,
        created_at: now,
        updated_at: now,
      },
      {
        title: 'Set up CI/CD pipeline',
        description: 'Configure GitHub Actions for automated tests and deployment.',
        status: 'pending',
        priority: 'medium',
        due_date: '2026-08-10',
        created_by: adminId,
        created_at: now,
        updated_at: now,
      },
      {
        title: 'Write API documentation',
        description: 'Document every REST endpoint with request/response examples.',
        status: 'completed',
        priority: 'low',
        due_date: '2026-07-15',
        created_by: adminId,
        created_at: now,
        updated_at: now,
      },
      {
        title: 'Refactor authentication module',
        description: 'Extract JWT logic into a reusable, well-tested service.',
        status: 'pending',
        priority: 'high',
        due_date: '2026-08-05',
        created_by: adminId,
        created_at: now,
        updated_at: now,
      },
    ]);

    const [tasks] = await queryInterface.sequelize.query("SELECT id, title FROM tasks");
    const idByTitle = tasks.reduce((acc, t) => ({ ...acc, [t.title]: t.id }), {});

    await queryInterface.bulkInsert('task_assignees', [
      { task_id: idByTitle['Design the onboarding flow'], user_id: sarahId, created_at: now, updated_at: now },
      { task_id: idByTitle['Set up CI/CD pipeline'], user_id: jamesId, created_at: now, updated_at: now },
      { task_id: idByTitle['Write API documentation'], user_id: sarahId, created_at: now, updated_at: now },
      { task_id: idByTitle['Refactor authentication module'], user_id: jamesId, created_at: now, updated_at: now },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('task_assignees', null, {});
    await queryInterface.bulkDelete('tasks', null, {});
    await queryInterface.bulkDelete('users', null, {});
  },
};
