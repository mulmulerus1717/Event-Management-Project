import { AppError } from '../utils/AppError.js';

/** Must run after authenticate, which sets req.user. */
export function authorize(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      throw new AppError(403, 'FORBIDDEN', 'You do not have permission to do this.');
    }
    next();
  };
}
