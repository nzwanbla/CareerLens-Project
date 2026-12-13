const NodeCache = require('node-cache');

/**
 * Creates an in-memory fixed-window rate limiter middleware.
 * @param {object} options
 * @param {number} options.windowMs - Time window in milliseconds.
 * @param {number} options.max - Maximum requests allowed per key in the window.
 * @param {string} options.message - Error message returned when limit is exceeded.
 * @param {(req: import('express').Request) => string} [options.keyGenerator] - Custom key generator.
 */
function createRateLimiter({ windowMs, max, message, keyGenerator }) {
  const ttlSeconds = Math.max(1, Math.ceil(windowMs / 1000));
  const store = new NodeCache({ stdTTL: ttlSeconds, checkperiod: Math.min(60, ttlSeconds) });

  return (req, res, next) => {
    if (process.env.DISABLE_RATE_LIMIT === 'true') {
      return next();
    }

    const clientIp =
      req.ip ||
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      'unknown';

    const key = keyGenerator ? keyGenerator(req, clientIp) : clientIp;
    const current = store.get(key) || { count: 0, resetAt: Date.now() + windowMs };

    if (current.count >= max) {
      const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - Date.now()) / 1000));
      res.set('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        status: 'error',
        message: message || 'Terlalu banyak permintaan. Silakan coba lagi nanti.'
      });
    }

    current.count += 1;
    const remainingTtl = Math.max(1, Math.ceil((current.resetAt - Date.now()) / 1000));
    store.set(key, current, remainingTtl);

    res.set('X-RateLimit-Limit', String(max));
    res.set('X-RateLimit-Remaining', String(Math.max(0, max - current.count)));
    return next();
  };
}

const apiRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_API_MAX || '120', 10),
  message: 'Terlalu banyak permintaan ke API. Silakan tunggu 1 menit sebelum mencoba lagi.'
});

const predictRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_PREDICT_MAX || '30', 10),
  message: 'Batas permintaan analisis tercapai. Silakan tunggu sebentar sebelum menganalisis ulang.'
});

const pdfEmailRateLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_EMAIL_MAX || '5', 10),
  message: 'Terlalu banyak permintaan pengiriman email PDF. Silakan tunggu beberapa menit.',
  keyGenerator: (req, clientIp) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    return email ? `${clientIp}:${email}` : clientIp;
  }
});

const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_AUTH_MAX || '20', 10),
  message: 'Terlalu banyak percobaan autentikasi. Silakan tunggu beberapa menit sebelum mencoba lagi.'
});

const authEmailRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_AUTH_EMAIL_MAX || '5', 10),
  message: 'Terlalu banyak permintaan email akun. Silakan tunggu beberapa menit sebelum meminta ulang.',
  keyGenerator: (req, clientIp) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    return email ? `${clientIp}:${email}` : clientIp;
  }
});

module.exports = {
  createRateLimiter,
  apiRateLimiter,
  predictRateLimiter,
  pdfEmailRateLimiter,
  authRateLimiter,
  authEmailRateLimiter
};
