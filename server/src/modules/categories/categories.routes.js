import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { createCategorySchemas } from './categories.validation.js';

export function createCategoriesRoutes({ categoriesController, authenticate }) {
  const router = Router();
  router.get('/', authenticate, categoriesController.getTree);
  return router;
}

/** Mounted under /api/admin, where app.js already requires the admin role. */
export function createAdminCategoriesRoutes({ categoriesController }) {
  const router = Router();
  router.post('/', validate(createCategorySchemas), categoriesController.create);
  return router;
}
