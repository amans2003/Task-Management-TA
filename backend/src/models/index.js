'use strict';

/**
 * Central Sequelize bootstrap.
 *
 * Creates a single shared connection from the environment config, wires every
 * model into it, and runs each model's `associate()` hook so relationships are
 * registered exactly once. Import the returned `db` object anywhere you need
 * models or the raw Sequelize instance:
 *
 *   const { User, Task, sequelize } = require('../models');
 */
const { Sequelize } = require('sequelize');
const configByEnv = require('../config/config');

const env = process.env.NODE_ENV || 'development';
const config = configByEnv[env];

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  {
    host: config.host,
    port: config.port,
    dialect: config.dialect,
    logging: config.logging,
    define: {
      // Use snake_case columns + timestamps to match the migrations.
      underscored: true,
      timestamps: true,
    },
  }
);

const db = { sequelize, Sequelize };

// Register models.
db.User = require('./user.model')(sequelize);
db.Task = require('./task.model')(sequelize);

// Wire associations after all models exist.
Object.values(db)
  .filter((model) => model && typeof model.associate === 'function')
  .forEach((model) => model.associate(db));

module.exports = db;
