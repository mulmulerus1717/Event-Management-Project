import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env, uploadsDir } from './config/env.js';
import { authorize } from './middlewares/authorize.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';
import { createAuthRoutes } from './modules/auth/auth.routes.js';
import {
  createAdminCategoriesRoutes,
  createCategoriesRoutes,
} from './modules/categories/categories.routes.js';
import { createAdminEventsRoutes, createEventsRoutes } from './modules/events/events.routes.js';

export function createApp(container) {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGIN }));
  app.use(express.json());

  // Public on purpose: <img> tags cannot send a token. File names are random.
  app.use('/uploads', express.static(uploadsDir));

  app.use('/api/auth', createAuthRoutes(container));
  app.use('/api/categories', createCategoriesRoutes(container));
  app.use('/api/events', createEventsRoutes(container));

  // One guard for everything under /admin, so a new admin route cannot forget it.
  app.use('/api/admin', container.authenticate, authorize('admin'));
  app.use('/api/admin/categories', createAdminCategoriesRoutes(container));
  app.use('/api/admin/events', createAdminEventsRoutes(container));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
