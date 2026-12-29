import { AppError } from '../utils/AppError.js';

export function notFound(req, res, next) {
  next(new AppError(404, 'NOT_FOUND', `Route not found: ${req.method} ${req.path}`));
}

// Express recognises error middleware by its four parameters, so "next" must stay.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  const known = toAppError(error);
  if (!known) console.error(error);

  const { status, code, message, errors } =
    known ?? new AppError(500, 'INTERNAL_ERROR', 'Something went wrong. Please try again.');
  res.status(status).json({ success: false, code, message, errors });
}

function toAppError(error) {
  if (error instanceof AppError) return error;
  // Raised by express.json().
  if (error.type === 'entity.too.large') {
    return new AppError(413, 'PAYLOAD_TOO_LARGE', 'The request body is too large.');
  }
  if (error.type === 'entity.parse.failed') {
    return new AppError(400, 'INVALID_JSON', 'The request body is not valid JSON.');
  }
  return null;
}
