import * as taskService from '../services/taskService.js';

// @desc    Create a new task
// @route   POST /api/v1/tasks
// @access  Private
export const createTask = async (req, res, next) => {
  try {
    const { title, description, status } = req.body;
    const userId = req.user._id;

    const task = await taskService.createTask(title, description, status, userId);

    res.status(201).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all tasks with pagination and filtering
// @route   GET /api/v1/tasks
// @access  Private
export const getTasks = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;
    const queryParams = {
      status: req.query.status,
      page: req.query.page,
      limit: req.query.limit,
      userIdQuery: req.query.userId, // for admins to query other users' tasks
    };

    const result = await taskService.getTasks(userId, userRole, queryParams);

    res.status(200).json({
      success: true,
      data: result.tasks,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task
// @route   GET /api/v1/tasks/:id
// @access  Private
export const getTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const userId = req.user._id;
    const userRole = req.user.role;

    const task = await taskService.getTaskById(taskId, userId, userRole);

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task
// @route   PUT /api/v1/tasks/:id
// @access  Private
export const updateTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const updateData = {
      title: req.body.title,
      description: req.body.description,
      status: req.body.status,
    };
    const userId = req.user._id;
    const userRole = req.user.role;

    // Remove undefined fields
    Object.keys(updateData).forEach(
      (key) => updateData[key] === undefined && delete updateData[key]
    );

    const task = await taskService.updateTask(taskId, updateData, userId, userRole);

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/v1/tasks/:id
// @access  Private
export const deleteTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const userId = req.user._id;
    const userRole = req.user.role;

    const result = await taskService.deleteTask(taskId, userId, userRole);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
