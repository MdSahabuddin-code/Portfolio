const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const mongoose = require('mongoose');
const apiRoutes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(hpp());
app.use(morgan('dev'));

// Serves uploaded media (project thumbnails, media library files) so the
// admin frontend can render them directly by their stored path.
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Public, unauthenticated liveness/readiness probe — reports DB connectivity
// so a "server up but DB down" state is visible to the Admin System Check.
const DB_STATE_LABELS = ['disconnected', 'connected', 'connecting', 'disconnecting'];

app.get('/health', (_req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbConnected = dbState === 1;

  res.status(dbConnected ? 200 : 503).json({
    success: dbConnected,
    service: 'Admin-backend',
    message: dbConnected
      ? 'Admin API is up and running.'
      : 'Admin API is running but the database is not connected.',
    uptimeSeconds: Math.round(process.uptime()),
    database: {
      connected: dbConnected,
      state: DB_STATE_LABELS[dbState] || 'unknown',
    },
    timestamp: new Date().toISOString(),
  });
});
app.get('/', (_req, res) => res.json({
  success: true,
  message: 'Portfolio Admin API',
  endpoints: {
    auth: '/api/auth',
    dashboard: '/api/dashboard',
    projects: '/api/projects',
    categories: '/api/categories',
    team: '/api/team',
    media: '/api/media',
    emails: '/api/emails',
    settings: '/api/settings',
  },
}));
app.use('/api', apiRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
