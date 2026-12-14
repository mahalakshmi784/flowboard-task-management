const Task = require('../models/Task');

exports.getStats = async (req, res, next) => {
  try {
    const filter = req.query.project ? { project: req.query.project } : {};
    const tasks = await Task.find(filter);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const byStatus = { backlog: 0, in_progress: 0, review: 0, done: 0 };
    tasks.forEach((t) => { byStatus[t.status] += 1; });

    const finished = tasks.filter((t) => t.status === 'done' && t.startedAt && t.completedAt);
    const avgCycleHours = finished.length
      ? Math.round((finished.reduce((s, t) => s + (t.completedAt - t.startedAt), 0) / finished.length / 3600000) * 10) / 10
      : 0;

    res.json({
      total: tasks.length,
      byStatus,
      overdue: tasks.filter((t) => t.isOverdue).length,
      doneLast7Days: tasks.filter((t) => t.completedAt && t.completedAt >= weekAgo).length,
      avgCycleHours,
    });
  } catch (e) { next(e); }
};