import { AppError } from '../utils/AppError.js';
import { isValidTimezone } from '../utils/time.js';

/** Chooses the zone for times in the response. Must run after authenticate. */
export function displayTimezone(req, res, next) {
  const header = req.get('X-Timezone');
  if (header && !isValidTimezone(header)) {
    throw new AppError(
      400,
      'INVALID_TIMEZONE',
      'The X-Timezone header must be an IANA time zone, for example Asia/Kolkata.',
    );
  }
  req.timezone = header || req.user.timezone || 'UTC';
  next();
}
