import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env, uploadsDir } from './config/env.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGIN }));
  app.use(express.json());

  // Public on purpose: <img> tags cannot send a token. File names are random.
  app.use('/uploads', express.static(uploadsDir));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
