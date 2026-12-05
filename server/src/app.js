import express from 'express';
import cookieParser from 'cookie-parser';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.js';
import eventRoutes from './routes/events.js';
import meRoutes from './routes/me.js';

const clientDistPath = fileURLToPath(new URL('../../client/dist/', import.meta.url));
const clientIndexPath = fileURLToPath(new URL('../../client/dist/index.html', import.meta.url));

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(cookieParser());

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/me', meRoutes);

  if (existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));

    app.get('*', (request, response, next) => {
      if (request.path.startsWith('/api/')) return next();
      return response.sendFile(clientIndexPath, (error) => {
        if (error) next(error);
      });
    });
  }

  app.use((_request, response) => {
    response.status(404).json({ error: 'Not found' });
  });

  app.use((error, _request, response, _next) => {
    console.error(error);
    response.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
