const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Project name is required'], trim: true, unique: true, minlength: 2, maxlength: 60 },
  description: { type: String, trim: true, maxlength: 300 },
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);