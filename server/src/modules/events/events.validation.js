import { z } from 'zod';
import { detectImageType } from '../../utils/imageType.js';
import { isValidTimezone } from '../../utils/time.js';

const MAX_PAGE_SIZE = 50;

const requiredText = (label, maxLength) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(maxLength, `${label} must be at most ${maxLength} characters`);

// Ids arrive as text in URLs and multipart forms.
const id = (message) => z.coerce.number({ error: message }).int(message).positive(message);

const idParams = z.object({ id: id('Event id must be a positive number') });

const pagination = {
  page: id('Page must be a positive number').default(1),
  limit: id('Limit must be a positive number')
    .max(MAX_PAGE_SIZE, `Limit can be at most ${MAX_PAGE_SIZE}`)
    .default(10),
};

const isRealImage = (photo) => detectImageType(photo.buffer) === photo.mimetype;

export const createEventSchemas = {
  body: z.object({
    title: requiredText('Title', 150),
    description: requiredText('Description', 5000),
    categoryId: id('Please choose a category'),
    publishAt: z
      .string({ error: 'Publish time is required' })
      .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, 'Use the format 2026-01-15T10:30')
      .refine((value) => value >= '1970' && value < '2100', 'Year must be from 1970 to 2099'),
    timezone: z
      .string({ error: 'Time zone is required' })
      .refine(isValidTimezone, 'Use an IANA time zone, for example Asia/Kolkata'),
  }),
  photos: z
    .array(z.any())
    .min(1, 'Add at least one photo')
    .refine((photos) => photos.every(isRealImage), 'Only real JPEG, PNG or WebP images are allowed'),
};

const INVALID_AFTER = 'After must be "<publishAtUtc>_<id>" of the last event you received';

/** "2026-01-15T05:00:00.000Z_12" -> { publishAt: Date, id: 12 } */
const afterEvent = z.string({ error: INVALID_AFTER }).transform((value, context) => {
  const [, time, eventId] = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z)_([1-9]\d{0,9})$/.exec(value) ?? [];
  const publishAt = new Date(time);
  if (Number.isNaN(publishAt.getTime())) {
    context.addIssue({ code: 'custom', message: INVALID_AFTER });
    return z.NEVER;
  }
  return { publishAt, id: Number(eventId) };
});

export const listEventsSchemas = {
  query: z.object({ ...pagination, after: afterEvent.optional() }),
};

export const listAdminEventsSchemas = {
  query: z.object({
    ...pagination,
    status: z
      .enum(['all', 'published', 'unpublished', 'deleted'], {
        error: 'Status must be all, published, unpublished or deleted',
      })
      .default('all'),
  }),
};

export const deleteEventSchemas = { params: idParams };

export const deleteAdminEventSchemas = {
  params: idParams,
  // Required on purpose: the server never guesses how something should be deleted.
  query: z.object({
    mode: z.enum(['temporary', 'permanent'], { error: 'Mode must be temporary or permanent' }),
  }),
};
