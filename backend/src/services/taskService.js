import Task from '../models/Task.js';
import ErrorResponse from '../utils/errorResponse.js';
import mongoose from 'mongoose';

// In-memory tasks database
const inMemoryTasks = [];

export const createTask = async (title, description, status, userId) => {
  if (process.env.USE_IN_MEMORY_DB === 'true') {
    const { findUserByIdInMemory } = await import('./authService.js');
    const user = findUserByIdInMemory(userId.toString());

    const newTask = {
      _id: new mongoose.Types.ObjectId().toString(),
      title,
      description: description || '',
      status: status || 'pending',
      userId: {
        _id: userId.toString(),
        name: user ? user.name : 'Unknown User',
        email: user ? user.email : '',
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    inMemoryTasks.push(newTask);
    return newTask;
  }

  const task = await Task.create({
    title,
    description,
    status,
    userId,
  });
  return task;
};

export const getTasks = async (userId, userRole, queryParams) => {
  const { status, page = 1, limit = 10, userIdQuery } = queryParams;

  if (process.env.USE_IN_MEMORY_DB === 'true') {
    let filtered = [...inMemoryTasks];

    // Filter by ownership: normal users only see their own tasks
    if (userRole !== 'admin') {
      filtered = filtered.filter((t) => {
        const tUserId = typeof t.userId === 'object' && t.userId !== null ? t.userId._id : t.userId;
        return tUserId === userId.toString();
      });
    } else if (userIdQuery) {
      filtered = filtered.filter((t) => {
        const tUserId = typeof t.userId === 'object' && t.userId !== null ? t.userId._id : t.userId;
        return tUserId === userIdQuery.toString();
      });
    }

    // Filter by status
    if (status) {
      filtered = filtered.filter((t) => t.status === status);
    }

    // Sort by createdAt descending
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Pagination
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const skip = (pageNumber - 1) * limitNumber;

    const paginatedTasks = filtered.slice(skip, skip + limitNumber);
    const total = filtered.length;

    return {
      tasks: paginatedTasks,
      pagination: {
        total,
        page: pageNumber,
        pages: Math.ceil(total / limitNumber),
        limit: limitNumber,
      },
    };
  }

  // Standard MongoDB execution
  const query = {};
  if (userRole === 'admin') {
    if (userIdQuery) {
      query.userId = userIdQuery;
    }
  } else {
    query.userId = userId;
  }

  if (status) {
    query.status = status;
  }

  const pageNumber = parseInt(page, 10);
  const limitNumber = parseInt(limit, 10);
  const skip = (pageNumber - 1) * limitNumber;

  const total = await Task.countDocuments(query);
  const tasks = await Task.find(query)
    .populate('userId', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNumber);

  return {
    tasks,
    pagination: {
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber),
      limit: limitNumber,
    },
  };
};

export const getTaskById = async (taskId, userId, userRole) => {
  if (process.env.USE_IN_MEMORY_DB === 'true') {
    const task = inMemoryTasks.find((t) => t._id === taskId.toString());

    if (!task) {
      throw new ErrorResponse(`Task not found with id of ${taskId}`, 404);
    }

    const taskUserId = typeof task.userId === 'object' && task.userId !== null ? task.userId._id : task.userId;
    if (taskUserId !== userId.toString() && userRole !== 'admin') {
      throw new ErrorResponse('Not authorized to access this task', 403);
    }

    return task;
  }

  // Standard MongoDB execution
  const task = await Task.findById(taskId).populate('userId', 'name email');

  if (!task) {
    throw new ErrorResponse(`Task not found with id of ${taskId}`, 404);
  }

  if (task.userId._id.toString() !== userId.toString() && userRole !== 'admin') {
    throw new ErrorResponse('Not authorized to access this task', 403);
  }

  return task;
};

export const updateTask = async (taskId, updateData, userId, userRole) => {
  if (process.env.USE_IN_MEMORY_DB === 'true') {
    const taskIndex = inMemoryTasks.findIndex((t) => t._id === taskId.toString());

    if (taskIndex === -1) {
      throw new ErrorResponse(`Task not found with id of ${taskId}`, 404);
    }

    const task = inMemoryTasks[taskIndex];
    const taskUserId = typeof task.userId === 'object' && task.userId !== null ? task.userId._id : task.userId;

    if (taskUserId !== userId.toString() && userRole !== 'admin') {
      throw new ErrorResponse('Not authorized to update this task', 403);
    }

    // Update fields
    const updatedTask = {
      ...task,
      ...updateData,
      updatedAt: new Date(),
    };

    inMemoryTasks[taskIndex] = updatedTask;
    return updatedTask;
  }

  // Standard MongoDB execution
  let task = await Task.findById(taskId);

  if (!task) {
    throw new ErrorResponse(`Task not found with id of ${taskId}`, 404);
  }

  if (task.userId.toString() !== userId.toString() && userRole !== 'admin') {
    throw new ErrorResponse('Not authorized to update this task', 403);
  }

  task = await Task.findByIdAndUpdate(taskId, updateData, {
    new: true,
    runValidators: true,
  });

  return task;
};

export const deleteTask = async (taskId, userId, userRole) => {
  if (process.env.USE_IN_MEMORY_DB === 'true') {
    const taskIndex = inMemoryTasks.findIndex((t) => t._id === taskId.toString());

    if (taskIndex === -1) {
      throw new ErrorResponse(`Task not found with id of ${taskId}`, 404);
    }

    const task = inMemoryTasks[taskIndex];
    const taskUserId = typeof task.userId === 'object' && task.userId !== null ? task.userId._id : task.userId;

    if (taskUserId !== userId.toString() && userRole !== 'admin') {
      throw new ErrorResponse('Not authorized to delete this task', 403);
    }

    inMemoryTasks.splice(taskIndex, 1);
    return { id: taskId };
  }

  // Standard MongoDB execution
  const task = await Task.findById(taskId);

  if (!task) {
    throw new ErrorResponse(`Task not found with id of ${taskId}`, 404);
  }

  if (task.userId.toString() !== userId.toString() && userRole !== 'admin') {
    throw new ErrorResponse('Not authorized to delete this task', 403);
  }

  await Task.findByIdAndDelete(taskId);

  return { id: taskId };
};
