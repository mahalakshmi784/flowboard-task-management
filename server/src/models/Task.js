const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 500 },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  assignee: { type: String, trim: true },
  dueDate: Date,
  status: { type: String, enum: ['backlog', 'in_progress', 'review', 'done'], default: 'backlog' },
  startedAt: Date,
  completedAt: Date,
  history: [{ from: String, to: String, at: { type: Date, default: Date.now } }],
}, { timestamps: true });

taskSchema.virtual('isOverdue').get(function () {
  return !!this.dueDate && this.status !== 'done' && this.dueDate < new Date();
});
taskSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Task', taskSchema);