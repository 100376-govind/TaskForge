const asyncHandler = require('../utils/asyncHandler');
const { Op } = require('sequelize');

/**
 * @desc    Get user tasks with search, filter, sorting, and pagination
 * @route   GET /api/tasks
 * @access  Private
 */
const getTasks = asyncHandler(async (req, res) => {
  const { Task } = require('../models/Task');
  const { sequelize } = require('../config/db');
  const { status, priority, category, search, sortBy, page = 1, limit = 50 } = req.query;

  const where = { userId: req.user.id };

  if (status && status !== 'all') where.status = status;
  if (priority && priority !== 'all') where.priority = priority;
  if (category && category !== 'all') where.category = category;

  // Dynamic search operator: iLike for Postgres, like for SQLite
  const isSqlite = sequelize.getDialect() === 'sqlite';
  const searchOp = isSqlite ? Op.like : Op.iLike;

  if (search && search.trim() !== '') {
    const searchPattern = `%${search.trim()}%`;
    where[Op.or] = [
      { title: { [searchOp]: searchPattern } },
      { description: { [searchOp]: searchPattern } },
    ];
  }

  let order = [['createdAt', 'DESC']];
  if (sortBy === 'oldest') order = [['createdAt', 'ASC']];
  else if (sortBy === 'dueDate') order = [['dueDate', 'ASC'], ['createdAt', 'DESC']];
  else if (sortBy === 'priority') order = [['priority', 'DESC'], ['createdAt', 'DESC']];
  else if (sortBy === 'title') order = [['title', 'ASC']];

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
  const offset = (pageNum - 1) * limitNum;

  const { count: totalTasks, rows: tasks } = await Task.findAndCountAll({
    where,
    order,
    limit: limitNum,
    offset,
  });

  const formattedTasks = tasks.map((t) => {
    const data = t.toJSON();
    data._id = data.id;
    return data;
  });

  const totalPages = Math.ceil(totalTasks / limitNum) || 1;

  res.status(200).json({
    success: true,
    count: formattedTasks.length,
    totalCount: totalTasks,
    page: pageNum,
    totalPages,
    hasMore: pageNum < totalPages,
    tasks: formattedTasks,
  });
});

/**
 * @desc    Get single task details by ID
 * @route   GET /api/tasks/:id
 * @access  Private
 */
const getTaskById = asyncHandler(async (req, res) => {
  const { Task } = require('../models/Task');

  const task = await Task.findOne({
    where: { id: req.params.id, userId: req.user.id },
  });

  if (!task) {
    res.status(404);
    throw new Error('Task not found or access unauthorized');
  }

  const formattedTask = task.toJSON();
  formattedTask._id = formattedTask.id;

  res.status(200).json({ success: true, task: formattedTask });
});

/**
 * @desc    Create a new task item
 * @route   POST /api/tasks
 * @access  Private
 */
const createTask = asyncHandler(async (req, res) => {
  const { Task } = require('../models/Task');
  const { title, description, priority, status, completed, category, dueDate } = req.body;

  if (!title || title.trim() === '') {
    res.status(400);
    throw new Error('Task title is required');
  }

  const task = await Task.create({
    userId: req.user.id,
    title: title.trim(),
    description: description ? description.trim() : '',
    priority: priority || 'medium',
    status: status || (completed ? 'completed' : 'pending'),
    completed: completed !== undefined ? completed : status === 'completed',
    category: category || 'General',
    dueDate: dueDate || null,
  });

  const formattedTask = task.toJSON();
  formattedTask._id = formattedTask.id;

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    task: formattedTask,
  });
});

/**
 * @desc    Update task details
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
const updateTask = asyncHandler(async (req, res) => {
  const { Task } = require('../models/Task');

  const task = await Task.findOne({
    where: { id: req.params.id, userId: req.user.id },
  });

  if (!task) {
    res.status(404);
    throw new Error('Task not found or access unauthorized');
  }

  const { title, description, priority, status, completed, category, dueDate } = req.body;

  if (title !== undefined) task.title = title.trim();
  if (description !== undefined) task.description = description.trim();
  if (priority !== undefined) task.priority = priority;
  if (status !== undefined) task.status = status;
  if (completed !== undefined) task.completed = completed;
  if (category !== undefined) task.category = category;
  if (dueDate !== undefined) task.dueDate = dueDate;

  await task.save();

  const formattedTask = task.toJSON();
  formattedTask._id = formattedTask.id;

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    task: formattedTask,
  });
});

/**
 * @desc    Delete task
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
const deleteTask = asyncHandler(async (req, res) => {
  const { Task } = require('../models/Task');

  const deletedCount = await Task.destroy({
    where: { id: req.params.id, userId: req.user.id },
  });

  if (!deletedCount) {
    res.status(404);
    throw new Error('Task not found or access unauthorized');
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    id: req.params.id,
  });
});

/**
 * @desc    Get task analytics statistics
 * @route   GET /api/tasks/stats
 * @access  Private
 */
const getTaskStats = asyncHandler(async (req, res) => {
  const { Task } = require('../models/Task');
  const userId = req.user.id;
  const userWhere = { userId };

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  const totalTasks = await Task.count({ where: userWhere });
  const completedTasks = await Task.count({ where: { ...userWhere, status: 'completed' } });
  const pendingTasks = await Task.count({ where: { ...userWhere, status: 'pending' } });
  const inProgressTasks = await Task.count({ where: { ...userWhere, status: 'in-progress' } });
  const highPriorityTasks = await Task.count({ where: { ...userWhere, priority: 'high' } });

  const overdueTasks = await Task.count({
    where: {
      ...userWhere,
      dueDate: { [Op.lt]: startOfToday },
      status: { [Op.ne]: 'completed' },
    },
  });

  const todaysTasks = await Task.count({
    where: {
      ...userWhere,
      dueDate: { [Op.between]: [startOfToday, endOfToday] },
    },
  });

  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const categoryRows = await Task.findAll({
    where: userWhere,
    attributes: ['category'],
    group: ['category'],
  });
  const categories = categoryRows.map((c) => c.category);

  const recentRows = await Task.findAll({
    where: userWhere,
    order: [['createdAt', 'DESC']],
    limit: 5,
    attributes: ['id', 'title', 'status', 'priority', 'category', 'dueDate', 'createdAt'],
  });

  const recentTasks = recentRows.map((t) => {
    const json = t.toJSON();
    json._id = json.id;
    return json;
  });

  res.status(200).json({
    success: true,
    stats: {
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      highPriorityTasks,
      overdueTasks,
      todaysTasks,
      completionRate,
      categories: categories.length > 0 ? categories : ['General'],
      recentTasks,
    },
  });
});

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats,
};
