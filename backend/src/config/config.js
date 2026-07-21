/**
 * Sequelize CLI configuration.
 *
 * The sequelize-cli tool (migrations/seeders) requires a CommonJS module that
 * exports plain objects per environment - it cannot consume the Sequelize
 * instance itself. Runtime code should use `src/models/index.js` instead,
 * which wraps this same config into an actual connection.
 */
require('dotenv').config();

const base = {
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'mini_task_manager',
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  dialect: process.env.DB_DIALECT || 'mysql',
  logging: false,
};

module.exports = {
  development: base,
  test: { ...base, database: `${base.database}_test` },
  production: { ...base, logging: false },
};
