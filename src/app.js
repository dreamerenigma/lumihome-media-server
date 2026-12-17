import express from 'express';
import cors from 'cors';
import multer from 'multer';
import journalEntryRoutes from './routes/journal-entry.routes.js';
import userAvatarRoutes from './routes/user-avatar.routes.js';
import { env } from './config/env.js';
import { authMiddleware } from './middleware/auth.middleware.js';
import { yandexDiskService } from './services/yandex-disk.service.js';

const app = express();

app.use(cors({
  origin: env.clientOrigin === '*' ? '*' : env.clientOrigin.split(',').map(origin => origin.trim()),
  allowedHeaders: ['Content-Type', 'Authorization'],
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
}));

app.use(express.json({ limit: '1mb' }));

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'LumiHome Media Server is running',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/v1/auth/me', authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      uid: req.user.uid,
      email: req.user.email || null,
      emailVerified: req.user.email_verified,
    },
  });
});

app.use('/api/v1/journals', journalEntryRoutes);
app.use('/api/v1/users', userAvatarRoutes);

app.get('/api/v1/yandex-disk/status', authMiddleware, async (req, res) => {
  try {
    const diskInfo = await yandexDiskService.testConnection();
    const rootPath = await yandexDiskService.ensureRootDirectory();

    res.status(200).json({
      success: true,
      message: 'Yandex Disk connected successfully',
      disk: diskInfo,
      rootDirectory: rootPath,
    });
  } catch (error) {
    console.error('Yandex Disk error:', {status: error.response?.status, message: error.response?.data?.message || error.message});

    res.status(500).json({success: false, message: 'Yandex Disk connection failed'});
  }
});

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE: 'Image exceeds the maximum allowed size',
      LIMIT_FILE_COUNT: 'Too many images',
      LIMIT_UNEXPECTED_FILE: 'Unsupported image format or unexpected field',
    };

    return res.status(400).json({ success: false, message: messages[error.code] || error.message });
  }

  console.error('Unhandled server error:', error.message);

  return res.status(500).json({ success: false, message: 'Internal server error' });
});

export default app;
