import { Router } from 'express';
import { createLoginLimiter } from '../../middlewares/rateLimit.js';
import { validate } from '../../middlewares/validate.js';
import { loginSchemas } from './auth.validation.js';

export function createAuthRoutes({ authController, authenticate }) {
  const router = Router();

  router.post('/login', validate(loginSchemas), createLoginLimiter(), authController.login);
  router.post('/logout', authenticate, authController.logout);
  router.get('/me', authenticate, authController.me);

  return router;
}
