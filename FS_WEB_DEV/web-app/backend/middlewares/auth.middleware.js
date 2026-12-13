const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const NodeCache = require('node-cache');
const userRepository = require('../repositories/user.repository');

const SESSION_COOKIE_NAME = 'careerlens_session';
const SESSION_TTL_SECONDS = parseInt(process.env.JWT_EXPIRES_SECONDS || String(24 * 60 * 60), 10);

// In-memory revocation store for logged-out token JTIs until their natural expiry.
const revokedTokenStore = new NodeCache({ stdTTL: SESSION_TTL_SECONDS, checkperiod: 120 });

let fallbackDevSecret = null;

function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set (min 16 characters) in production.');
  }
  if (!fallbackDevSecret) {
    fallbackDevSecret = crypto
      .createHash('sha256')
      .update(`careerlens-dev-jwt-${process.env.DB_PASSWORD || 'local'}`)
      .digest('hex');
  }
  return fallbackDevSecret;
}

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  const secureCookie = process.env.COOKIE_SECURE === 'true' || (isProd && process.env.COOKIE_SECURE !== 'false');

  return {
    httpOnly: true,
    sameSite: process.env.COOKIE_SAMESITE || 'lax',
    secure: secureCookie,
    path: '/',
    maxAge: SESSION_TTL_SECONDS * 1000
  };
}

function issueSessionToken(user) {
  const jti = crypto.randomUUID();
  const token = jwt.sign(
    {
      sub: user.id,
      tv: user.token_version || 1,
      jti
    },
    getJwtSecret(),
    { expiresIn: SESSION_TTL_SECONDS }
  );
  return { token, jti };
}

function setSessionCookie(res, user) {
  const { token } = issueSessionToken(user);
  res.cookie(SESSION_COOKIE_NAME, token, getCookieOptions());
}

function clearSessionCookie(res) {
  const opts = getCookieOptions();
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: opts.httpOnly,
    sameSite: opts.sameSite,
    secure: opts.secure,
    path: opts.path
  });
}

function revokeToken(token) {
  if (!token) return;
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded?.jti) {
      const ttl = decoded.exp
        ? Math.max(1, decoded.exp - Math.floor(Date.now() / 1000))
        : SESSION_TTL_SECONDS;
      revokedTokenStore.set(decoded.jti, true, ttl);
    }
  } catch {
    // Token sudah invalid atau kadaluarsa
  }
}

async function resolveAuthenticatedUser(req) {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  if (!token || typeof token !== 'string') {
    return null;
  }

  let payload;
  try {
    payload = jwt.verify(token, getJwtSecret());
  } catch {
    return null;
  }

  if (!payload?.sub || !payload?.jti) {
    return null;
  }

  if (revokedTokenStore.get(payload.jti)) {
    return null;
  }

  const user = await userRepository.findById(payload.sub);
  if (!user || !user.is_registered) {
    return null;
  }

  if ((user.token_version || 1) !== (payload.tv || 1)) {
    return null;
  }

  return user;
}

async function optionalAuth(req, res, next) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user && req.cookies?.[SESSION_COOKIE_NAME]) {
      clearSessionCookie(res);
    }
    req.authUser = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

async function requireAuth(req, res, next) {
  try {
    const user = await resolveAuthenticatedUser(req);
    if (!user) {
      if (req.cookies?.[SESSION_COOKIE_NAME]) {
        clearSessionCookie(res);
      }
      return res.status(401).json({
        status: 'error',
        message: 'Silakan masuk ke akun Anda untuk mengakses fitur ini.'
      });
    }
    req.authUser = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

function requireSameUser(paramName = 'userId') {
  return (req, res, next) => {
    if (!req.authUser) {
      return res.status(401).json({
        status: 'error',
        message: 'Autentikasi diperlukan.'
      });
    }
    if (req.params[paramName] !== req.authUser.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Anda tidak memiliki izin untuk mengakses data pengguna lain.'
      });
    }
    return next();
  };
}

module.exports = {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  setSessionCookie,
  clearSessionCookie,
  revokeToken,
  optionalAuth,
  requireAuth,
  requireSameUser
};
