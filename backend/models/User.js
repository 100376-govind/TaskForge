/**
 * User Model Re-export
 * Retrieves the User model from the active Sequelize instance
 */
const getModels = require('./index');

module.exports = {
  get User() {
    return getModels().User;
  },
};
