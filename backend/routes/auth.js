const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '');
const sign = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const publicUser = (u) => ({
  id: u._id, name: u.name, email: u.email, gradYear: u.gradYear, skills: u.skills, qualification: u.qualification,
});

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, gradYear, skills } = req.body || {};
    const errors = {};
    if (!name || !name.trim()) errors.name = 'Enter your full name.';
    if (!emailOk(email)) errors.email = 'Enter a valid email address.';
    if (!password || password.length < 8) errors.password = 'Password must be at least 8 characters.';
    if (!gradYear) errors.gradYear = 'Enter a graduation year.';
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please fix the highlighted fields.', errors });

    if (await User.findOne({ email: email.toLowerCase() })) {
      return res.status(409).json({ message: 'This email is already registered.', errors: { email: 'This email is already registered.' } });
    }
    const list = Array.isArray(skills) ? skills : String(skills || '').split(',');
    const user = await User.create({
      name: name.trim(),
      email,
      password: await bcrypt.hash(password, 10),
      gradYear: Number(gradYear),
      skills: list.map((s) => s.trim()).filter(Boolean),
    });
    res.status(201).json({ token: sign(user), user: publicUser(user) });
  } catch (err) { next(err); }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!emailOk(email) || !password) return res.status(400).json({ message: 'Enter your email and password.' });
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }
    res.json({ token: sign(user), user: publicUser(user) });
  } catch (err) { next(err); }
});

module.exports = router;
