import { Router } from 'express';
import { displayTimezone } from '../../middlewares/displayTimezone.js';
import { uploadPhotos } from '../../middlewares/upload.js';
import { validate } from '../../middlewares/validate.js';
import {
  createEventSchemas,
  deleteAdminEventSchemas,
  deleteEventSchemas,
  listAdminEventsSchemas,
  listEventsSchemas,
} from './events.validation.js';

export function createEventsRoutes({ eventsController, authenticate }) {
  const router = Router();
  router.use(authenticate);

  router.get('/', displayTimezone, validate(listEventsSchemas), eventsController.listPublished);
  router.post(
    '/',
    displayTimezone,
    uploadPhotos,
    validate(createEventSchemas),
    eventsController.create,
  );
  router.delete('/:id', validate(deleteEventSchemas), eventsController.deleteOwn);

  return router;
}

/** Mounted under /api/admin, where app.js already requires the admin role. */
export function createAdminEventsRoutes({ eventsController }) {
  const router = Router();

  router.get('/', displayTimezone, validate(listAdminEventsSchemas), eventsController.listForAdmin);
  router.delete('/:id', validate(deleteAdminEventSchemas), eventsController.deleteAsAdmin);

  return router;
}
