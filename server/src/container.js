import { EventEmitter } from 'node:events';
import { env } from './config/env.js';
import { createAuthenticate } from './middlewares/authenticate.js';
import { User } from './models/index.js';
import { AuthController } from './modules/auth/auth.controller.js';
import { AuthRepository } from './modules/auth/auth.repository.js';
import { AuthService } from './modules/auth/auth.service.js';

/** The only place where repositories, services and controllers are created and connected. */
export function createContainer() {
  const sessionEvents = new EventEmitter();

  const authRepository = new AuthRepository({ User });
  const authService = new AuthService({
    authRepository,
    sessionEvents,
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN,
  });

  return {
    sessionEvents,
    authService,
    authenticate: createAuthenticate({ authService }),
    authController: new AuthController({ authService }),
  };
}
