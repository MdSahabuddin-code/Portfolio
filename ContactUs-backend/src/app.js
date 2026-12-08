const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const mongoose = require('mongoose');

const contactRoutes = require('./routes/contactRoutes');
const authRoutes = require('./routes/authRoutes');
const emailSettingsRoutes = require('./routes/emailSettingsRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Trust the first proxy hop (useful once deployed behind Nginx/Render/Heroku/etc.)
app.set('trust proxy', 1);

app.use(helmet());

// Only configured frontend and local dev origins may call this API with credentials.
const configuredOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);
const allowedOrigins = new Set([
  ...configuredOrigins,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
]);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize()); // strips any keys starting with "$" or containing "." to prevent NoSQL injection
app.use(hpp()); // guards against HTTP parameter pollution (duplicate query params)
app.use(morgan('dev'));

// Public, unauthenticated liveness/readiness probe — intentionally returns no
// sensitive data so it is safe for uptime monitors and the Admin System
// Check dashboard to poll without a session. Reports DB connectivity so a
// "server up but DB down" state is visible rather than looking healthy.
const DB_STATE_LABELS = ['disconnected', 'connected', 'connecting', 'disconnecting'];

app.get('/health', (_req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbConnected = dbState === 1;

  res.status(dbConnected ? 200 : 503).json({
    success: dbConnected,
    service: 'ContactUs-backend',
    message: dbConnected
      ? 'Backend is up and running'
      : 'Backend is running but the database is not connected',
    uptimeSeconds: Math.round(process.uptime()),
    database: {
      connected: dbConnected,
      state: DB_STATE_LABELS[dbState] || 'unknown',
    },
    timestamp: new Date().toISOString(),
  });
});

// Friendly public landing response so hitting the bare root in a browser doesn't look broken.
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Portfolio Contact Us API',
    endpoints: {
      health: 'GET /health (public)',
      submitContact: 'POST /api/contact (public)',
      listContacts: 'GET /api/contact (admin only)',
      createContactByAdmin: 'POST /api/contact/admin (admin only)',
      getContactById: 'GET /api/contact/:id (admin only)',
      updateContact: 'PATCH /api/contact/:id (admin only)',
      deleteContact: 'DELETE /api/contact/:id (admin only)',
      login: 'POST /api/auth/login (public)',
      logout: 'POST /api/auth/logout (public)',
      me: 'GET /api/auth/me (admin only)',
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/email-settings', emailSettingsRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
