import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { AppError } from '../utils/AppError.js';

const WINDOW_MINUTES = 15;
const MAX_FAILED_ATTEMPTS = 5;

/** Must run after validate(), because the key uses the validated username. */
export function createLoginLimiter() {
  return rateLimit({
    windowMs: WINDOW_MINUTES * 60 * 1000,
    limit: MAX_FAILED_ATTEMPTS,
    skipSuccessfulRequests: true,
    // Also makes the library send the Retry-After header (in seconds) when blocking.
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    // Lower case, because MySQL ignores case when it looks up the username.
    keyGenerator: (req) => `${ipKeyGenerator(req.ip)}|${req.valid.body.username.toLowerCase()}`,
    handler: (req, res, next) => {
      const minutes = Math.max(1, Math.ceil((req.rateLimit.resetTime - Date.now()) / 60_000));
      next(
        new AppError(
          429,
          'TOO_MANY_ATTEMPTS',
          `Too many failed login attempts. Please try again in ${minutes} minute(s).`,
        ),
      );
    },
  });
}
