const { body, validationResult } = require('express-validator');

/**
 * Handle express-validator validation errors
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((err) => err.msg);
    res.status(400);
    return next(new Error(errorMessages.join('. ')));
  }
  next();
};

/**
 * User Registration Validation Rules
 */
const validateRegister = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address'),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),

  validate,
];

/**
 * User Login Validation Rules
 */
const validateLogin = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address'),

  body('password').notEmpty().withMessage('Password is required'),

  validate,
];

/**
 * Task Creation & Update Validation Rules
 */
const validateTask = [
  body('title')
    .optional({ checkFalsy: true })
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Task title cannot exceed 120 characters'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),

  body('status')
    .optional()
    .isIn(['pending', 'in-progress', 'completed'])
    .withMessage('Status must be pending, in-progress, or completed'),

  validate,
];

module.exports = {
  validateRegister,
  validateLogin,
  validateTask,
};
