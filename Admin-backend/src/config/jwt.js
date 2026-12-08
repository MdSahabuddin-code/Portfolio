const jwt = require('jsonwebtoken');

function getSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in the environment.');
  }
  return process.env.JWT_SECRET;
}

function signAccessToken(admin) {
  return jwt.sign(
    { sub: admin._id.toString(), role: admin.role },
    getSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
}

function verifyAccessToken(token) {
  return jwt.verify(token, getSecret());
}

function getAuthCookieOptions(rememberMe = false) {
  const production = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: production,
    sameSite: production ? 'strict' : 'lax',
    maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 60 * 60 * 1000,
    path: '/',
  };
}

module.exports = { signAccessToken, verifyAccessToken, getAuthCookieOptions };
