'use strict';

require('dotenv').config();

const createApp = require('./app');
const { sequelize } = require('./models');

const PORT = Number(process.env.PORT) || 5000;

/**
 * Boot sequence: verify the database connection first (fail fast on a bad
 * config) and only then start accepting HTTP traffic.
 */
const start = async () => {
  try {
    await sequelize.authenticate();
    // eslint-disable-next-line no-console
    console.log('✓ Database connection established');

    const app = createApp();
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`✓ API server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('✗ Failed to start server:', err.message);
    process.exit(1);
  }
};

// Surface unexpected async failures instead of dying silently.
process.on('unhandledRejection', (reason) => {
  // eslint-disable-next-line no-console
  console.error('Unhandled promise rejection:', reason);
});

start();
