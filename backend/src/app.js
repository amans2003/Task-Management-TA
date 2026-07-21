'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const apiRoutes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');

/**
 * Build and configure the Express application.
 *
 * Kept free of any `listen()` call so it can be imported by tests or a
 * serverless wrapper. The actual boot lives in `server.js`.
 *
 * @returns {import('express').Express}
 */
const createApp = () => {
  const app = express();

  // --- Global middleware ---------------------------------------------------
  app.use(helmet());
  app.use(
    cors({
      /**
       * Allow the configured client origin. In development we also accept any
       * localhost port so the app works regardless of which port Next.js picks
       * (3000/3001/...). In production, only CLIENT_ORIGIN is permitted.
       */
      origin(origin, callback) {
        const allowed = (process.env.CLIENT_ORIGIN || 'http://localhost:3000')
          .split(',')
          .map((o) => o.trim());
        const isDev = process.env.NODE_ENV !== 'production';
        const isLocalhost = origin && /^http:\/\/localhost:\d+$/.test(origin);

        // Non-browser clients (curl, same-origin) send no Origin header.
        if (!origin || allowed.includes(origin) || (isDev && isLocalhost)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  // --- Routes --------------------------------------------------------------
  app.use('/api', apiRoutes);

  // --- Error handling (must be last) --------------------------------------
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

module.exports = createApp;
