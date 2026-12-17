import app from './src/app.js';
import { env } from './src/config/env.js';

const server = app.listen(env.port, '0.0.0.0', () => {
  console.log(`
========================================
  LumiHome Media Server
========================================
  Environment: ${env.nodeEnv}
  Port:        ${env.port}
  URL:         http://localhost:${env.port}
  Health:      http://localhost:${env.port}/health
========================================
  `);
});

const shutdown = (signal) => {
  console.log(`\n${signal} received. Shutting down...`);

  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
