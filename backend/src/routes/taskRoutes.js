import express from 'express';
import {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';
import { validateTask, validateTaskUpdate } from '../middleware/validator.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Protect all routes in this router
router.use(protect);

router
  .route('/')
  .post(validateTask, createTask)
  .get(getTasks);

router
  .route('/:id')
  .get(getTask)
  .put(validateTaskUpdate, updateTask)
  .delete(deleteTask);

export default router;
