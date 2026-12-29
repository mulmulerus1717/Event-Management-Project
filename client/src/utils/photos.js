export const MAX_PHOTOS = 5;
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/**
 * Adds the usable files to the current photos and explains why others were left out.
 * The server repeats these checks; doing them here saves a useless upload.
 */
export function addPhotos(current, files) {
  const photos = [...current];
  const problems = [];

  for (const file of files) {
    if (!PHOTO_TYPES.includes(file.type)) {
      problems.push(`${file.name} is not a JPEG, PNG or WebP image.`);
    } else if (file.size > MAX_PHOTO_BYTES) {
      problems.push(`${file.name} is larger than 5 MB.`);
    } else if (photos.length === MAX_PHOTOS) {
      problems.push(`${file.name} was not added: the limit is ${MAX_PHOTOS} photos.`);
    } else {
      photos.push(file);
    }
  }
  return { photos, error: problems.join(' ') };
}
