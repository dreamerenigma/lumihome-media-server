import dotenv from 'dotenv';

dotenv.config();

const requiredEnv = ['YANDEX_DISK_ROOT'];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  clientOrigin: process.env.CLIENT_ORIGIN || '*',

  firebase: {
    serviceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json',
  },

  yandexDisk: {
    token: process.env.YANDEX_DISK_TOKEN || '',
    root: process.env.YANDEX_DISK_ROOT,
  },

  upload: {
    maxFiles: Number(process.env.MAX_FILES) || 10,
    maxFileSize: Number(process.env.MAX_FILE_SIZE_MB) || 100,
  },
};
