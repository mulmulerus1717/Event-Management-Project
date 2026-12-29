import { EventEmitter } from 'node:events';
import { env, uploadsDir } from './config/env.js';
import { createAuthenticate } from './middlewares/authenticate.js';
import { Category, Event, EventMedia, User } from './models/index.js';
import { AuthController } from './modules/auth/auth.controller.js';
import { AuthRepository } from './modules/auth/auth.repository.js';
import { AuthService } from './modules/auth/auth.service.js';
import { CategoriesController } from './modules/categories/categories.controller.js';
import { CategoriesRepository } from './modules/categories/categories.repository.js';
import { CategoriesService } from './modules/categories/categories.service.js';
import { PermanentDelete, TemporaryDelete } from './modules/events/deleteStrategies.js';
import { EventsController } from './modules/events/events.controller.js';
import { EventsRepository } from './modules/events/events.repository.js';
import { EventsService } from './modules/events/events.service.js';
import { PhotoStorage } from './modules/events/photoStorage.js';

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

  const categoriesRepository = new CategoriesRepository({ Category });
  const categoriesService = new CategoriesService({ categoriesRepository });

  const photoStorage = new PhotoStorage({ directory: uploadsDir });
  const eventsRepository = new EventsRepository({ Event, EventMedia, Category, User });
  const eventsService = new EventsService({
    eventsRepository,
    categoriesRepository,
    photoStorage,
    deleteStrategies: {
      temporary: new TemporaryDelete({ eventsRepository }),
      permanent: new PermanentDelete({ eventsRepository, photoStorage }),
    },
  });

  return {
    sessionEvents,
    authService,
    authenticate: createAuthenticate({ authService }),
    authController: new AuthController({ authService }),
    categoriesController: new CategoriesController({ categoriesService }),
    eventsController: new EventsController({ eventsService }),
  };
}
