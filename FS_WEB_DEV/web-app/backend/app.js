const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const routes = require('./routes');
const recommendationController = require('./controllers/recommendation.controller');
const { sequelize } = require('./models');
const { sanitizeRequest, validatePredictRequest } = require('./middlewares/security.middleware');
const { apiRateLimiter, predictRateLimiter } = require('./middlewares/rateLimit.middleware');
const { optionalAuth } = require('./middlewares/auth.middleware');

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Mengamankan HTTP headers menggunakan Helmet
app.use(helmet());
// Menyiapkan origin CORS default (lokal)
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:5000'
];

// Menambahkan origin dinamis dari variabel environment untuk deployment (misal: Vercel)
if (process.env.CORS_ORIGIN) {
  const envOrigins = process.env.CORS_ORIGIN.split(',').map(o => o.trim()).filter(Boolean);
  allowedOrigins.push(...envOrigins);
}

const corsOptions = {
  origin(origin, callback) {
    // Requests without Origin (CLI/health checks) are allowed; browser origins must be allowlisted.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    const corsError = new Error('Origin tidak diizinkan oleh kebijakan CORS CareerLens.');
    corsError.status = 403;
    corsError.expose = true;
    return callback(corsError);
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Accept"],
  credentials: true
};
app.use(cors(corsOptions));

// Parsing cookie sesi HttpOnly dan body payload JSON dengan batas ukuran aman
app.use(cookieParser());
app.use(express.json({ limit: '512kb' }));
app.use(express.urlencoded({ extended: true, limit: '512kb' }));

// Sanitasi seluruh input (body, query, params)
app.use(sanitizeRequest);

// Menambahkan HTTP request logger
app.use(morgan(process.env.NODE_ENV === 'test' ? 'dev' : 'combined'));

app.get('/', (req, res) => {
  res.json({ message: 'CareerLens Backend API' });
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', service: 'careerlens-backend' });
});

app.get('/ready', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.status(200).json({ status: 'ready', database: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'not_ready', database: 'unavailable' });
  }
});

// Legacy endpoint for frontend compatibility (Direct prediction routing)
app.post('/predict', predictRateLimiter, optionalAuth, validatePredictRequest, (req, res, next) => {
  return recommendationController.predict(req, res, next);
});

// Daftarkan seluruh routing API di bawah awalan /api dengan rate limiter umum
app.use('/api', apiRateLimiter, routes);

// Middleware Catch 404: Jika rute tidak ditemukan, akan diarahkan ke error handler
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Endpoint tidak ditemukan.'
  });
});

app.use((err, req, res, next) => {
  // Tangani JSON payload tidak valid dari express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      status: 'error',
      message: 'Format JSON tidak valid.'
    });
  }

  const statusCode = Number.isInteger(err.status) && err.status >= 400 && err.status < 600
    ? err.status
    : 500;

  if (statusCode >= 500) {
    console.error('[Internal Error]', err.message);
  }

  const safeMessage = err.expose && statusCode < 500
    ? err.message
    : statusCode === 403
      ? 'Akses ditolak.'
      : statusCode === 400
        ? (err.message || 'Permintaan tidak valid.')
        : 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.';

  return res.status(statusCode).json({
    status: 'error',
    message: safeMessage
  });
});

module.exports = { app, sequelize };
