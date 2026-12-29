import { AppError } from '../../utils/AppError.js';
import { localToUtc } from '../../utils/time.js';
import { toEventResponse } from './toEventResponse.js';

export class EventsService {
  constructor({ eventsRepository, categoriesRepository, photoStorage, deleteStrategies }) {
    this.eventsRepository = eventsRepository;
    this.categoriesRepository = categoriesRepository;
    this.photoStorage = photoStorage;
    this.deleteStrategies = deleteStrategies;
  }

  async list({ status, page, limit, after, timezone }) {
    // One "now" for the query and the status labels, so they can never disagree.
    const now = new Date();
    const { rows, count } = await this.eventsRepository.findPage({
      status, now, page, limit, after,
    });
    return {
      events: rows.map((event) => toEventResponse(event, { timezone, now })),
      meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
    };
  }

  async create({ title, description, categoryId, publishAt, timezone, photos, userId, displayZone }) {
    const publishAtUtc = localToUtc(publishAt, timezone);
    await this.assertCategoryExists(categoryId);

    const media = await this.photoStorage.save(photos);
    try {
      const fields = { title, description, categoryId, userId, publishAt: publishAtUtc };
      const event = await this.eventsRepository.create(fields, media);
      return toEventResponse(event, { timezone: displayZone, now: new Date() });
    } catch (error) {
      await this.photoStorage.remove(media);
      throw error;
    }
  }

  /** For owners and admins. Always temporary. */
  async deleteOwn(id, user) {
    const event = await this.eventsRepository.findById(id);
    if (!event) throw eventNotFound();
    if (event.userId !== user.id && user.role !== 'admin') {
      throw new AppError(403, 'FORBIDDEN', 'You can delete only your own events.');
    }
    await this.deleteStrategies.temporary.execute(event);
  }

  async deleteAsAdmin(id, mode) {
    const event = await this.eventsRepository.findByIdWithDeleted(id);
    if (!event) throw eventNotFound();
    await this.deleteStrategies[mode].execute(event);
  }

  async assertCategoryExists(categoryId) {
    if (!(await this.categoriesRepository.findById(categoryId))) {
      const message = 'The selected category does not exist.';
      throw new AppError(400, 'CATEGORY_NOT_FOUND', message, { categoryId: message });
    }
  }
}

function eventNotFound() {
  return new AppError(404, 'EVENT_NOT_FOUND', 'Event not found.');
}
