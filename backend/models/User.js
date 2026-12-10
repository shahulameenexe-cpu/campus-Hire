const mongoose = require('mongoose');

// Student account + career profile in one collection (Table 3.1, Fig 3.2)
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // bcryptjs hash, never plain text
    gradYear: { type: Number, required: true },
    qualification: { type: String, default: 'BCA' },
    skills: { type: [String], default: [] },
    experience: { type: String, default: '' },
    resume: { type: String, default: '' },
    // optional matching preferences (used by the interests / job type / location rules)
    interests: { type: [String], default: [] },
    preferredType: { type: String, enum: ['', 'Internship', 'Full-time'], default: '' },
    preferredLocation: { type: String, default: '' },
  },
  { timestamps: true } // createdAt, updatedAt
);

module.exports = mongoose.model('User', userSchema);
