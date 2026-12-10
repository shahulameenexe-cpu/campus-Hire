const express = require('express');
const auth = require('../middleware/auth');
const Job = require('../models/Job');
const User = require('../models/User');
const { matchJobs } = require('../utils/matcher');
const { sendMatchNotification } = require('../utils/email');

const router = express.Router();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/jobs?q=react&location=remote&type=Internship
router.get('/', async (req, res, next) => {
  try {
    const { q, location, type } = req.query;
    const filter = {};
    if (type === 'Internship' || type === 'Full-time') filter.type = type;
    if (type === 'Remote') filter.remote = true;
    if (location) {
      const rx = new RegExp(esc(location), 'i');
      filter.$or = /remote/i.test(location) ? [{ remote: true }, { location: rx }] : [{ location: rx }];
    }
    if (q) {
      const rx = new RegExp(esc(q), 'i');
      filter.$and = [{ $or: [{ title: rx }, { company: rx }, { skills: rx }] }];
    }
    res.json(await Job.find(filter).sort({ createdAt: -1 }));
  } catch (err) { next(err); }
});

// GET /api/jobs/matches  (declared before /:id so "matches" is not read as an id)
router.get('/matches', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'Account not found.' });
    const matches = matchJobs(user, await Job.find());
    const previewUrl = matches.length ? await sendMatchNotification(user, matches) : null;
    res.json({ matches, notification: { simulated: true, previewUrl } });
  } catch (err) { next(err); }
});

// GET /api/jobs/:id
router.get('/:id', async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).catch(() => null);
    if (!job) return res.status(404).json({ message: 'Opening not found.' });
    res.json(job);
  } catch (err) { next(err); }
});

module.exports = router;
