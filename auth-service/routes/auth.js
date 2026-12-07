require('dotenv').config();
const router = require('express').Router();
const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET;
const TOKEN_TTL_SECONDS = 24 * 60 * 60;
// Case-insensitive match, so accounts created before emails were normalised still work.
const CI = { locale: 'en', strength: 2 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', async (req, res) => {
  const username = req.body?.username?.trim();
  const email = req.body?.email?.trim().toLowerCase();
  const password = req.body?.password;

  if (!username || username.length < 3 || username.length > 30) {
    return res.status(400).json({ msg: 'Username must be 3–30 characters' });
  }
  if (!email || !EMAIL_RE.test(email)) {
    return res.status(400).json({ msg: 'Enter a valid email address' });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ msg: 'Password must be at least 6 characters' });
  }

  if (await User.exists({ email }).collation(CI)) {
    return res.status(409).json({ msg: 'An account with this email already exists' });
  }
  if (await User.exists({ username })) {
    return res.status(409).json({ msg: 'That username is taken' });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ username, email, password: hashed });
  // Never send the password hash back.
  res.status(201).json({ _id: user._id, username: user.username, email: user.email });
});

router.post('/login', async (req, res) => {
  const email = req.body?.email?.trim().toLowerCase();
  const password = req.body?.password;
  if (!email || typeof password !== 'string') {
    return res.status(400).json({ msg: 'Email and password are required' });
  }

  const user = await User.findOne({ email }).collation(CI);
  if (!user) return res.status(401).json({ msg: 'Invalid email or password' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ msg: 'Invalid email or password' });

  const token = jwt.sign(
    { sub: user._id.toString(), username: user.username },
    SECRET,
    { expiresIn: TOKEN_TTL_SECONDS },
  );

  res
    .cookie('token', token, {
      path: '/',
      maxAge: TOKEN_TTL_SECONDS * 1000,
      httpOnly: false,
      sameSite: 'Lax',
      secure: false,
    })
    .json({ token });
});

module.exports = router;
