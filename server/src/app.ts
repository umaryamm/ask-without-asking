import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AppConfig } from './config.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { createApiRouter } from './routes/index.js';
import type { DataStore } from './store/index.js';

export function createApp(store: DataStore, config: AppConfig) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: config.corsOrigins }));
  app.use(express.json({ limit: '10kb' }));
  // Log method, path and status only — never bodies or query strings with user input.
  morgan.token('path', (req) => (req as express.Request).path);
  if (config.env !== 'test') app.use(morgan(':method :path :status :response-time ms'));

  app.use('/api', createApiRouter(store, config));
  app.use('/api', notFound);

  // Optional: serve the built client from the same origin (single-process deployment).
  if (config.serveClient) {
    const here = path.dirname(fileURLToPath(import.meta.url));
    const clientDist = path.resolve(here, '../../client/dist');
    if (existsSync(clientDist)) {
      app.use(express.static(clientDist, { index: false, maxAge: '1h' }));
      app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
    }
  }

  app.use(errorHandler);
  return app;
}
