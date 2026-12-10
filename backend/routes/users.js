const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();
const EDITABLE = ['name', 'gradYear', 'qualification', 'skills', 'experience', 'resume', 'interests', 'preferredType', 'preferredLocation'];

// GET /api/users/me
router.get('/me', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'Account not found.' });
    res.json(user);
  } catch (err) { next(err); }
});

// PUT /api/users/me
router.put('/me', auth, async (req, res, next) => {
  try {
    const update = {};
    const body = req.body || {};
    EDITABLE.forEach((k) => { if (body[k] !== undefined) update[k] = body[k]; });
    ['skills', 'interests'].forEach((k) => {
      if (typeof update[k] === 'string') update[k] = update[k].split(',').map((s) => s.trim()).filter(Boolean);
    });
    const user = await User.findByIdAndUpdate(req.userId, update, { returnDocument: 'after', runValidators: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'Account not found.' });
    res.json(user);
  } catch (err) { next(err); }
});

module.exports = router;
