const Admin = require('../models/Admin');
const { signAccessToken, getAuthCookieOptions } = require('../config/jwt');

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

function publicAdmin(admin) {
  return {
    id: admin._id,
    username: admin.username,
    email: admin.email,
    role: admin.role,
    lastLoginAt: admin.lastLoginAt,
  };
}

async function login(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const rememberMe = req.body.rememberMe === true;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const admin = await Admin.findOne({ email }).select('+password +failedLoginAttempts +lockUntil');
    const invalid = () => res.status(401).json({ success: false, message: 'Invalid email or password.' });

    if (!admin) return invalid();
    if (admin.isLocked()) {
      return res.status(423).json({ success: false, message: 'Account temporarily locked. Try again later.' });
    }

    if (!(await admin.comparePassword(password))) {
      admin.failedLoginAttempts += 1;
      if (admin.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        admin.failedLoginAttempts = 0;
        admin.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
      }
      await admin.save();
      return invalid();
    }

    admin.failedLoginAttempts = 0;
    admin.lockUntil = null;
    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signAccessToken(admin);
    res.cookie('token', token, getAuthCookieOptions(rememberMe));
    return res.json({ success: true, message: 'Logged in successfully.', data: publicAdmin(admin) });
  } catch (error) {
    return next(error);
  }
}

function logout(_req, res) {
  res.clearCookie('token', { ...getAuthCookieOptions(), maxAge: 0 });
  return res.json({ success: true, message: 'Logged out successfully.' });
}

function me(req, res) {
  return res.json({ success: true, data: publicAdmin(req.admin) });
}

module.exports = { login, logout, me };
