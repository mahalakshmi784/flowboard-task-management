const Project = require('../models/Project');
const Task = require('../models/Task');

exports.getProjects = async (req, res, next) => {
  try { res.json(await Project.find().sort('-createdAt')); } catch (e) { next(e); }
};

exports.createProject = async (req, res, next) => {
  try { res.status(201).json(await Project.create(req.body)); } catch (e) { next(e); }
};

exports.deleteProject = async (req, res, next) => {
  try {
    const p = await Project.findByIdAndDelete(req.params.id);
    if (!p) return res.status(404).json({ message: 'Project not found' });
    await Task.deleteMany({ project: p._id });
    res.json({ message: 'Project and its tasks deleted' });
  } catch (e) { next(e); }
};