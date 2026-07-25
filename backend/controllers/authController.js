const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Register a new user account
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = asyncHandler(async (req, res) => {
  const { User } = require('../models/User');
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please fill in all required fields (name, email, password)');
  }

  if (password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters long');
  }

  const normalizedEmail = email.toLowerCase().trim();

  const userExists = await User.findOne({ where: { email: normalizedEmail } });
  if (userExists) {
    res.status(400);
    throw new Error('An account with this email address already exists');
  }

  const defaultAvatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`;

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    avatar: defaultAvatar,
  });

  if (user) {
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      user: {
        _id: user.id,
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        createdAt: user.createdAt,
      },
      token: generateToken(user.id),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user payload data received');
  }
});

/**
 * @desc    Authenticate user credentials & issue JWT access token
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = asyncHandler(async (req, res) => {
  const { User } = require('../models/User');
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide both email and password');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ where: { email: normalizedEmail } });

  if (user && (await user.matchPassword(password))) {
    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      user: {
        _id: user.id,
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        createdAt: user.createdAt,
      },
      token: generateToken(user.id),
    });
  } else {
    res.status(401);
    throw new Error('Invalid email address or password credentials');
  }
});

/**
 * @desc    Get currently authenticated user details
 * @route   GET /api/auth/profile (and GET /api/auth/me)
 * @access  Private
 */
const getUserProfile = asyncHandler(async (req, res) => {
  const { User } = require('../models/User');
  const user = await User.findByPk(req.user.id, {
    attributes: { exclude: ['password'] },
  });

  if (!user) {
    res.status(404);
    throw new Error('User record not found');
  }

  res.status(200).json({
    success: true,
    user: {
      _id: user.id,
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  });
});

/**
 * @desc    Log out user session
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logoutUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'User logged out successfully.',
  });
});

/**
 * @desc    Update user profile details
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateUserProfile = asyncHandler(async (req, res) => {
  const { User } = require('../models/User');
  const user = await User.findByPk(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User record not found');
  }

  user.name = req.body.name || user.name;
  user.email = req.body.email ? req.body.email.toLowerCase().trim() : user.email;

  if (req.body.password) {
    if (req.body.password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters long');
    }
    user.password = req.body.password;
  }

  if (req.body.avatar) {
    user.avatar = req.body.avatar;
  }

  await user.save();

  res.status(200).json({
    success: true,
    user: {
      _id: user.id,
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    token: generateToken(user.id),
  });
});

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  logoutUser,
  updateUserProfile,
};
