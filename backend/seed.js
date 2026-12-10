// Loads the eight sample openings into MongoDB:  npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const Job = require('./models/Job');
const jobs = require('../js/data.js').JOBS;

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await Job.deleteMany({});
  await Job.insertMany(jobs.map(({ id, ...rest }) => rest));
  console.log(`Seeded ${jobs.length} openings`);
  await mongoose.disconnect();
})();
