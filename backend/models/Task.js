/**
 * Task Model Re-export
 * Retrieves the Task model from the active Sequelize instance
 */
const getModels = require('./index');

module.exports = {
  get Task() {
    return getModels().Task;
  },
};
