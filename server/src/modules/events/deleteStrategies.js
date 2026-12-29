import { AppError } from '../../utils/AppError.js';

// Strategy pattern: both classes have the same execute(event) method, so the service can
// pick one by name without knowing how each kind of delete works.

export class TemporaryDelete {
  constructor({ eventsRepository }) {
    this.eventsRepository = eventsRepository;
  }

  async execute(event) {
    if (event.deletedAt) {
      throw new AppError(409, 'ALREADY_DELETED', 'This event is already temporarily deleted.');
    }
    await this.eventsRepository.softDelete(event.id);
  }
}

export class PermanentDelete {
  constructor({ eventsRepository, photoStorage }) {
    this.eventsRepository = eventsRepository;
    this.photoStorage = photoStorage;
  }

  async execute(event) {
    // Rows first: if this fails, the event still has its photos. The other order could
    // leave an event that points to missing files.
    await this.eventsRepository.hardDelete(event.id);
    await this.photoStorage.remove(event.media);
  }
}
