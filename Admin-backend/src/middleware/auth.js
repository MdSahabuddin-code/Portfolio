const { verifyAccessToken } = require('../config/jwt');
const Admin = require('../models/Admin');

/**
 * The admin dashboard's actual login flow runs against the separate
 * "projects-backend" service, which sets its own cookie
 * (`sdevworks_admin_token`) instead of this service's `token` cookie. Both
 * services share the same JWT_SECRET, so we also accept that cookie here to
 * let an admin who is signed in once use every backend.
 */
function extractToken(req) {
  if (req.cookies?.token) return req.cookies.token;
  if (req.cookies?.sdevworks_admin_token) return req.cookies.sdevworks_admin_token;
  const header = req.headers.authorization;
  return header && header.startsWith('Bearer ') ? header.slice(7).trim() : null;
}

async function protect(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      return res.status(401).json({ success: false, message: 'Invalid or expired session.' });
    }

    // Token issued by this service's own /api/auth/login flow.
    if (payload.sub) {
      const admin = await Admin.findById(payload.sub);
      if (!admin) {
        return res.status(401).json({ success: false, message: 'Admin account no longer exists.' });
      }

      req.admin = admin;
      return next();
    }

    // Token issued by the central projects-backend admin login. It lives in
    // a different database, so we trust the shared-secret signature instead
    // of looking the admin up locally.
    if (payload.adminId && payload.role === 'admin') {
      req.admin = { _id: payload.adminId, role: 'admin', external: true };
      return next();
    }

    return res.status(401).json({ success: false, message: 'Invalid authentication token.' });
  } catch (error) {
    return next(error);
  }
}

module.exports = { protect };
