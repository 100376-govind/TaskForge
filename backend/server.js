// 1. Load Environment Variables at the VERY TOP before requiring any other module
const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const telemetryRoutes = require('./routes/telemetryRoutes');
const telemetryMiddleware = require('./middleware/telemetryMiddleware');

// Require DB & config modules after dotenv.config()
const { connectDB } = require('./config/db');
const validateEnv = require('./config/envValidation');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const { checkDbConnection, notFound, errorHandler } = require('./middleware/errorMiddleware');

// 2. Validate Startup Environment Variables
validateEnv();

const app = express();

// 3. Security HTTP Headers via Helmet
app.use(helmet());

// 4. Body Parsers with payload size limits
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 5. Telemetry & Failure Injection Middleware (must run before routes and simulations)
app.use(telemetryMiddleware);

// 6. OpsForge Telemetry Routes (Mounted at both / and /api/ for flexible base URL access)
app.use('/', telemetryRoutes);
app.use('/api', telemetryRoutes);

// 7. Rate Limiting Middlewares for Application API
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// 8. CORS Configuration
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:5173',
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV !== 'production') {
        callback(null, true);
      } else {
        callback(new Error('Access blocked by CORS security policy'));
      }
    },
    credentials: true,
  })
);

// 9. API Routes with PostgreSQL Connectivity Guard
app.use('/api/auth', checkDbConnection, authRoutes);
app.use('/api/tasks', checkDbConnection, taskRoutes);

// 9. Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

/**
 * 10. Start Server ONLY after successful PostgreSQL Database Connection
 */
const startServer = async () => {
  try {
    // Connect to Database FIRST
    await connectDB();

    // Start Express Server ONLY after DB connection succeeds
    const server = app.listen(PORT, () => {
      console.log(`[TaskForge Backend] Server successfully listening on port ${PORT}`);
      console.log(`[Health Check] http://localhost:${PORT}/api/health\n`);
    });

    // Handle EADDRINUSE (Port occupied) error gracefully
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`[Server Error] Port ${PORT} is already occupied by another process.`);
        console.error(`[Fix Hint] Run 'npx kill-port ${PORT}' or change PORT in backend/.env`);
        process.exit(1);
      } else {
        console.error('[Server Error]', err);
      }
    });
  } catch (error) {
    console.error(`[Server Startup Aborted] Database connection failed. Express server will not start.`);
    console.error(`[Resolution] Please fix the database connection issue above and restart the server.\n`);
  }
};

startServer();

module.exports = app;
