import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

export class PhotoStorage {
  constructor({ directory }) {
    this.directory = directory;
  }

  /** Writes validated photos and returns the rows for event_media. */
  async save(photos) {
    const media = photos.map(({ buffer, originalname, mimetype, size }) => ({
      // Random, so names cannot be guessed, clash, or contain a path from the user.
      fileName: `${crypto.randomUUID()}.${mimetype.split('/')[1]}`,
      originalName: originalname.slice(0, 255),
      mimeType: mimetype,
      size,
      buffer,
    }));

    try {
      for (const { fileName, buffer } of media) await fs.writeFile(this.pathOf(fileName), buffer);
    } catch (error) {
      await this.remove(media);
      throw error;
    }
    return media.map(({ fileName, originalName, mimeType, size }) => ({
      fileName, originalName, mimeType, size,
    }));
  }

  /** Never throws: a file that cannot be removed must not hide the result of the request. */
  async remove(media) {
    for (const { fileName } of media) {
      try {
        await fs.rm(this.pathOf(fileName), { force: true });
      } catch (error) {
        console.error(`Could not remove photo ${fileName}:`, error.message);
      }
    }
  }

  pathOf(fileName) {
    return path.join(this.directory, fileName);
  }
}
