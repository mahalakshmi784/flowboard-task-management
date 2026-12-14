const Task = require('../models/Task');
const Project = require('../models/Project');

const TRANSITIONS = {
  backlog: ['in_progress'],
  in_progress: ['backlog', 'review'],
  review: ['in_progress', 'done'],
  done: ['in_progress'],
};

exports.getTasks = async (req, res, next) => {
  try {
    const filter = {};
    ['project', 'status', 'priority'].forEach((k) => { if (req.query[k]) filter[k] = req.query[k]; });
    res.json(await Task.find(filter).populate('project', 'name').sort('-createdAt'));
  } catch (e) { next(e); }
};

exports.createTask = async (req, res, next) => {
  try {
    if (!(await Project.exists({ _id: req.body.project })))
      return res.status(404).json({ message: 'Project not found' });
    const { project, title, description, priority, assignee, dueDate } = req.body;
    const task = await Task.create({
      project, title, description, priority, assignee, dueDate,
      history: [{ from: null, to: 'backlog' }],
    });
    res.status(201).json(task);
  } catch (e) { next(e); }
};

exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    ['title', 'description', 'priority', 'assignee', 'dueDate'].forEach((f) => {
      if (req.body[f] !== undefined) task[f] = req.body[f];
    });
    await task.save();
    res.json(task);
  } catch (e) { next(e); }
};

exports.moveTask = async (req, res, next) => {
  try {
    const { status: to } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (!TRANSITIONS[task.status].includes(to))
      return res.status(400).json({
        message: `Cannot move from ${task.status} to ${to}. Allowed: ${TRANSITIONS[task.status].join(', ')}`,
      });

    task.history.push({ from: task.status, to });
    task.status = to;
    if (to === 'in_progress' && !task.startedAt) task.startedAt = new Date();
    if (to === 'done') task.completedAt = new Date();
    else task.completedAt = undefined;
    await task.save();
    res.json(task);
  } catch (e) { next(e); }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const t = await Task.findByIdAndDelete(req.params.id);
    if (!t) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (e) { next(e); }
};