/**
 * Model Loader — Returns User and Task models from the active Sequelize instance.
 * Models are registered during connectDB() in config/db.js.
 */
const getModels = () => {
  const { sequelize } = require('../config/db');
  if (!sequelize) {
    throw new Error('Database not initialized. Call connectDB() first.');
  }
  return {
    User: sequelize.models.User,
    Task: sequelize.models.Task,
  };
};

module.exports = getModels;
