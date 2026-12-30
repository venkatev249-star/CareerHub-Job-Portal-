import app from './app';
import { env } from './config/env';
import { prisma } from './lib/prisma';

async function start() {
  const server = app.listen(env.PORT, () => {
    console.log(`[CareerHub API] Running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  try {
    await prisma.$connect();
    console.log('[CareerHub API] Connected to PostgreSQL database.');
  } catch (err) {
    console.warn(
      '[CareerHub API] Warning: Could not connect to PostgreSQL yet. Configure DATABASE_URL in backend/.env and run migrations.'
    );
    if (!env.IS_PROD && err instanceof Error) {
      console.warn(`[CareerHub API] Detail: ${err.message.split('\n')[0]}`);
    }
  }

  const shutdown = async () => {
    console.log('\n[CareerHub API] Shutting down gracefully...');
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
