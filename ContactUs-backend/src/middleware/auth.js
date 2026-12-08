const { verifyAccessToken } = require('../config/jwt');
const Admin = require('../models/Admin');

/**
 * Extracts the JWT from either the httpOnly cookie (preferred) or a
 * Bearer Authorization header (useful for API testing via Postman).
 *
 * The admin dashboard's actual login flow runs against the separate
 * "projects-backend" service, which sets its own cookie
 * (`sdevworks_admin_token`) instead of this service's `token` cookie. Both
 * services share the same JWT_SECRET, so we also accept that cookie here to
 * let an admin who is signed in once use every backend.
 */
function extractToken(req) {
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }

  if (req.cookies && req.cookies.sdevworks_admin_token) {
    return req.cookies.sdevworks_admin_token;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice('Bearer '.length).trim();
  }

  return null;
}

/**
 * Protects a route: requires a valid, non-expired JWT belonging to an
 * existing Admin account. Attaches the admin document (minus password) to
 * req.admin for downstream handlers.
 */
async function protect(req, res, next) {
  try {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in as an admin.',
      });
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session. Please log in again.',
      });
    }

    // Token issued by this service's own /api/auth/login flow.
    if (decoded.sub) {
      const admin = await Admin.findById(decoded.sub);
      if (!admin) {
        return res.status(401).json({
          success: false,
          message: 'Admin account no longer exists.',
        });
      }

      req.admin = admin;
      return next();
    }

    // Token issued by the central projects-backend admin login. It lives in
    // a different database, so we trust the shared-secret signature instead
    // of looking the admin up locally.
    if (decoded.adminId && decoded.role === 'admin') {
      req.admin = { _id: decoded.adminId, role: 'admin', external: true };
      return next();
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { protect };
