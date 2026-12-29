import { utcToLocal } from '../../utils/time.js';

/** Builds the JSON of one event, with its publish time in the viewer's zone. */
export function toEventResponse(event, { timezone, now }) {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    category: event.category,
    user: event.user,
    media: event.media.map(({ id, fileName, originalName, mimeType, size }) => ({
      id,
      url: `/uploads/${fileName}`,
      originalName,
      mimeType,
      size,
    })),
    publishAtUtc: event.publishAt.toISOString(),
    publishAtLocal: utcToLocal(event.publishAt, timezone),
    timezone,
    status: getStatus(event, now),
  };
}

function getStatus(event, now) {
  if (event.deletedAt) return 'deleted';
  return event.publishAt <= now ? 'published' : 'unpublished';
}
