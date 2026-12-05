import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

import { db } from './db/database.js';
import {
  telemetryAndTimeoutMiddleware,
  rateLimiter,
  getServerMetrics
} from './middleware/performance.js';

// Routes & Auth Context
import authRoutes, { authContextMiddleware } from './routes/authRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import atsRoutes from './routes/atsRoutes.js';
import careerRoutes from './routes/careerRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import recruiterRoutes from './routes/recruiterRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import googleRoutes from './routes/googleRoutes.js';
import trustRoutes from './routes/trustRoutes.js';
import developerRoutes from './routes/developerRoutes.js';
import monitorRoutes from './routes/monitorRoutes.js';
import { monitorService } from './services/monitorService.js';
import { queueService } from './services/queueService.js';
import { geminiCircuitBreaker } from './services/resilience.js';
import { logger } from './utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';

  const allowedOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  app.use(cors(
    allowedOrigins.length > 0
      ? { origin: allowedOrigins, credentials: true }
      : { origin: true, credentials: true }
  ));

  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://generativelanguage.googleapis.com https://oauth2.googleapis.com https://www.googleapis.com;"
    );
    if (isProd && (req.secure || req.headers['x-forwarded-proto'] === 'https')) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Per-request session resolution + performance telemetry
  app.use('/api', authContextMiddleware);
  app.use('/api', telemetryAndTimeoutMiddleware(15000));
  app.use('/api', rateLimiter({
    windowMs: 60000,
    maxRequests: Number(process.env.RATE_LIMIT_MAX || 25000)
  }));

  // Ensure uploads folder exists
  const uploadsDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir, { maxAge: '1d' }));

  // Core Production API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/resumes', resumeRoutes);
  app.use('/api/ats', atsRoutes);
  app.use('/api/career', careerRoutes);
  app.use('/api/interview', interviewRoutes);
  app.use('/api/recruiter', recruiterRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/google', googleRoutes);
  app.use('/api/trust', trustRoutes);
  app.use('/api/monitor', monitorRoutes);

  // Developer routes excluded in production unless explicitly enabled
  if (!isProd || process.env.ENABLE_DEV_ENDPOINTS === 'true') {
    app.use('/api/developer', developerRoutes);
  }

  // Liveness health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      environment: process.env.NODE_ENV || 'development',
      platform: 'Job Nexa Platform API',
      version: '2.1.0',
      timestamp: new Date().toISOString()
    });
  });

  // Readiness check (DB integrity, monitor status, cache backend status)
  app.get('/api/health/ready', (req, res) => {
    const integrity = db.verifyIntegrity();
    const backups = db.listBackups();
    const redisConfigured = Boolean(process.env.REDIS_URL);

    res.status(integrity.healthy ? 200 : 503).json({
      ready: integrity.healthy,
      environment: process.env.NODE_ENV || 'development',
      database: {
        status: 'connected',
        integrity,
        backupCount: backups.length
      },
      monitor: {
        isActive: monitorService.isActive,
        lastRunAt: monitorService.lastRunAt,
        intervalMinutes: monitorService.intervalMinutes
      },
      queue: queueService.getMetrics(),
      circuitBreakers: [geminiCircuitBreaker.status()],
      cache: {
        mode: redisConfigured ? 'redis_configured' : 'in_memory_ttl',
        redisConfigured
      },
      timestamp: new Date().toISOString()
    });
  });

  // Real-time Performance, Cache, and Database Telemetry
  app.get('/api/metrics', (req, res) => {
    res.json({
      server: getServerMetrics(),
      database: db.getStats(),
      integrity: db.verifyIntegrity(),
      queue: queueService.getMetrics(),
      circuitBreakers: [geminiCircuitBreaker.status()],
      timestamp: new Date().toISOString()
    });
  });

  // Automated DB Backup & Verified Restoration
  app.get('/api/system/backups', (req, res) => {
    res.json({ backups: db.listBackups() });
  });

  app.post('/api/system/backup', (req, res) => {
    const result = db.createBackup();
    res.status(result.success ? 200 : 500).json(result);
  });

  app.post('/api/system/restore', (req, res) => {
    if (isProd && process.env.ALLOW_SYSTEM_RESTORE !== 'true') {
      return res.status(403).json({ error: 'Runtime database restore via HTTP is restricted in production. Use CLI backupRestore script.' });
    }
    const { fileName } = req.body || {};
    const result = db.restoreBackup(fileName);
    res.status(result.success ? 200 : 400).json(result);
  });

  // Direct browser download for packaged Job Nexa ZIP archive
  app.get('/download/job-nexa-app.zip', (req, res) => {
    const bundlePath = path.resolve(__dirname, '../../../job-nexa-app.zip');
    if (!fs.existsSync(bundlePath)) {
      return res.status(404).json({ error: 'Packaged bundle job-nexa-app.zip not found on server.' });
    }
    return res.download(bundlePath, 'job-nexa-app.zip');
  });

  // Serve frontend dist cleanly: cache hashed /assets immutably, never cache index.html
  const clientDistPath = path.join(__dirname, '../../client/dist');
  if (fs.existsSync(clientDistPath)) {
    app.use('/assets', express.static(path.join(clientDistPath, 'assets'), {
      maxAge: '30d',
      immutable: true
    }));
    app.use(express.static(clientDistPath, { maxAge: '1h', index: false }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads') || req.path.startsWith('/download')) {
        return next();
      }
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }

  // Global error handler (secret-redacted structured logging)
  app.use((err, req, res, next) => {
    logger.error('Unhandled Server Error', { path: req.path, method: req.method, error: err?.message });
    res.status(err.status || 500).json({
      error: isProd ? 'Internal Server Error' : (err.message || 'Internal Server Error'),
      message: isProd ? 'An unexpected server error occurred.' : err.message
    });
  });

  return app;
}

// Start standalone HTTP server when executed directly
const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMainModule) {
  const PORT = process.env.PORT || 5000;
  const app = createApp();

  // Automated startup backup & 24/7 background IT job monitor
  db.createBackup();
  monitorService.start();

  const server = app.listen(PORT, '0.0.0.0', 4096, () => {
    console.log(`🚀 NexCareer AI Backend Server listening on http://localhost:${PORT}`);
    console.log(`📋 API Health: http://localhost:${PORT}/api/health`);
  });

  server.maxConnections = 20000;
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;

  const gracefulShutdown = (signal) => {
    console.log(`🛑 Received ${signal}, flushing DB & shutting down gracefully...`);
    monitorService.pause();
    db.saveSync();
    server.close(() => {
      console.log('✅ HTTP server closed cleanly.');
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 5000).unref();
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}
