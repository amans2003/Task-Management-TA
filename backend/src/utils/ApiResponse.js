'use strict';

/**
 * Small helpers for a consistent success envelope across every endpoint:
 *
 *   { "success": true, "message": "...", "data": ... }
 *
 * Errors use the mirror shape (`success: false`) produced by the error
 * middleware, so the frontend can branch on a single `success` flag.
 */

/**
 * Send a standardized success response.
 *
 * @param {import('express').Response} res
 * @param {number} statusCode - HTTP status (200, 201, ...).
 * @param {string} message - short human-readable summary.
 * @param {*} [data] - the payload.
 */
const sendSuccess = (res, statusCode, message, data = null) =>
  res.status(statusCode).json({ success: true, message, data });

module.exports = { sendSuccess };
