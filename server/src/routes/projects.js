const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const c = require('../controllers/projectController');

const rules = [body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters')];

router.route('/').get(c.getProjects).post(rules, validate, c.createProject);
router.delete('/:id', c.deleteProject);
module.exports = router;