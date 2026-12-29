import multer from 'multer';
import { AppError } from '../utils/AppError.js';

const MAX_PHOTOS = 5;
const MAX_PHOTO_MB = 5;

// Photos stay in memory until everything is validated, so a rejected request never
// leaves a file on disk. The limits keep this to 25 MB per request.
const parsePhotos = multer({
  storage: multer.memoryStorage(),
  limits: { files: MAX_PHOTOS, fileSize: MAX_PHOTO_MB * 1024 * 1024 },
  defParamCharset: 'utf8',
}).array('photos');

const UPLOAD_ERRORS = {
  LIMIT_FILE_SIZE: [413, 'FILE_TOO_LARGE', `Each photo can be at most ${MAX_PHOTO_MB} MB.`],
  LIMIT_FILE_COUNT: [400, 'TOO_MANY_FILES', `You can upload at most ${MAX_PHOTOS} photos.`],
  LIMIT_UNEXPECTED_FILE: [400, 'UNEXPECTED_FILE', 'Send files only in the "photos" field.'],
};

export function uploadPhotos(req, res, next) {
  parsePhotos(req, res, (error) => {
    if (error) return next(toUploadError(error));
    req.photos = req.files ?? [];
    next();
  });
}

function toUploadError(error) {
  // Nothing here touches the disk or database, so any other error is a malformed request.
  const [status, code, message] = UPLOAD_ERRORS[error.code] ?? [
    400,
    'INVALID_UPLOAD',
    'The upload could not be read. Please try again.',
  ];
  return new AppError(status, code, message, { photos: message });
}
