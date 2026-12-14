const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const c = require('../controllers/taskController');

const createRules = [
  body('project').isMongoId().withMessage('Valid project is required'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('dueDate').optional({ checkFalsy: true }).isISO8601().withMessage('Invalid due date'),
];
const moveRules = [
  body('status').isIn(['backlog', 'in_progress', 'review', 'done']).withMessage('Invalid status'),
];

router.route('/').get(c.getTasks).post(createRules, validate, c.createTask);
router.route('/:id').put(c.updateTask).delete(c.deleteTask);
router.patch('/:id/move', moveRules, validate, c.moveTask);
module.exports = router;