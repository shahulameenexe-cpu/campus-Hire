const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    type: { type: String, enum: ['Internship', 'Full-time'], required: true },
    location: { type: String, required: true },
    remote: { type: Boolean, default: false },
    stipend: { type: String, default: '' },
    track: { type: String, required: true },
    skills: { type: [String], default: [] },
    responsibilities: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);
