const express = require('express');
const { body, query, param } = require('express-validator');
const taskController = require('../controllers/taskController');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = ['todo', 'inprogress', 'done'];

router.use(authenticate);

router.get(
  '/',
  [
    query('status').optional().isIn(STATUSES).withMessage('Invalid status filter'),
    query('priority').optional().isIn(PRIORITIES).withMessage('Invalid priority filter'),
  ],
  validate,
  asyncHandler(taskController.listTasks)
);

router.get(
  '/:id',
  [param('id').isInt().withMessage('Task id must be an integer')],
  validate,
  asyncHandler(taskController.getTask)
);

router.post(
  '/',
  [
    body('title').trim().isLength({ min: 1, max: 150 }).withMessage('Title is required (max 150 chars)'),
    body('description').optional({ nullable: true }).isLength({ max: 2000 }).withMessage('Description too long'),
    body('due_date').optional({ nullable: true }).isISO8601().withMessage('due_date must be a valid date (YYYY-MM-DD)'),
    body('priority').optional().isIn(PRIORITIES).withMessage('Invalid priority'),
    body('status').optional().isIn(STATUSES).withMessage('Invalid status'),
  ],
  validate,
  asyncHandler(taskController.createTaskHandler)
);

router.patch(
  '/:id',
  [
    param('id').isInt().withMessage('Task id must be an integer'),
    body('title').optional().trim().isLength({ min: 1, max: 150 }).withMessage('Title must be 1-150 chars'),
    body('description').optional({ nullable: true }).isLength({ max: 2000 }).withMessage('Description too long'),
    body('due_date').optional({ nullable: true }).isISO8601().withMessage('due_date must be a valid date (YYYY-MM-DD)'),
    body('priority').optional().isIn(PRIORITIES).withMessage('Invalid priority'),
    body('status').optional().isIn(STATUSES).withMessage('Invalid status'),
  ],
  validate,
  asyncHandler(taskController.updateTaskHandler)
);

router.delete(
  '/:id',
  [param('id').isInt().withMessage('Task id must be an integer')],
  validate,
  asyncHandler(taskController.deleteTaskHandler)
);

module.exports = router;
