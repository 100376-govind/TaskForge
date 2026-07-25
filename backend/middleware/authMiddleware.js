const jwt = require('jsonwebtoken');

/**
 * Authentication Middleware: Verify Bearer JWT in Authorization Header
 */
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'taskforge_super_secure_jwt_secret_key_2026_prod'
      );

      // Lazy-load User model from the active Sequelize instance
      const { User } = require('../models/User');

      req.user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password'] },
      });

      if (!req.user) {
        res.status(401);
        return res.json({
          success: false,
          message: 'Not authorized, user profile no longer exists.',
        });
      }

      return next();
    } catch (error) {
      console.error(`[Auth Middleware Error]: ${error.message}`);
      res.status(401);
      return res.json({
        success: false,
        message: 'Not authorized, token validation failed or expired.',
      });
    }
  }

  if (!token) {
    res.status(401);
    return res.json({
      success: false,
      message: 'Not authorized, no Bearer token provided.',
    });
  }
};

module.exports = { protect };
