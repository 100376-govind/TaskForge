const jwt = require('jsonwebtoken');

/**
 * Generates signed JWT token with user ID payload
 * @param {string} id - User ObjectId string
 * @returns {string} Signed JWT Token string
 */
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'taskforge_super_secure_jwt_secret_key_2026_prod',
    {
      expiresIn: process.env.JWT_EXPIRE || '30d',
    }
  );
};

module.exports = generateToken;
