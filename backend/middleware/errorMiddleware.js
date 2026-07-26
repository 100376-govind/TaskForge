/**
 * Middleware: Verify Database Connectivity before processing requests.
 * Uses the ACTIVE sequelize instance (PostgreSQL or SQLite fallback).
 */
const checkDbConnection = async (req, res, next) => {
  try {
    const telemetryStore = require('../utils/telemetryStore');
    if (telemetryStore.simulations.dbTimeout) {
      res.status(503);
      return next(new Error('Database Connection Error: Simulated database timeout (connection pool exhausted / host unreachable).'));
    }

    const { sequelize } = require('../config/db');
    if (!sequelize) {
      res.status(503);
      return next(new Error('Database has not been initialized yet. Server is still starting up.'));
    }
    await sequelize.authenticate();
    next();
  } catch (error) {
    res.status(503);
    return next(
      new Error('Database Connection Error: The database is currently unreachable. Please try again shortly.')
    );
  }
};

/**
 * Middleware for 404 Route Not Found
 */
const notFound = (req, res, next) => {
  const error = new Error(`Resource Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Global Centralized Error Handler
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Internal Server Error';

  // Sequelize Unique Constraint (duplicate email, etc.)
  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 400;
    message = 'An account with this email address already exists.';
  }

  // Sequelize Validation Error
  if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    message = err.errors.map((e) => e.message).join('. ');
  }

  // Sequelize Database Error (e.g. invalid UUID)
  if (err.name === 'SequelizeDatabaseError') {
    if (err.message.includes('invalid input syntax for type uuid')) {
      statusCode = 404;
      message = 'Resource not found. Invalid ID format.';
    }
  }

  console.error(`[Error Handler] ${err.name || 'Error'} [${statusCode}]: ${message}`);

  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = { checkDbConnection, notFound, errorHandler };
