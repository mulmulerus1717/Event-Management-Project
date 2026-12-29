import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { DateTime } from 'luxon';
import { sequelize } from '../src/config/database.js';
import { uploadsDir } from '../src/config/env.js';
import { Category, Event, EventMedia, User } from '../src/models/index.js';
import { createSampleImage } from './sampleImage.js';
import { CATEGORY_TREE, EVENTS, USERS } from './seedData.js';

export async function seed() {
  const media = await createSampleFiles();

  await sequelize.transaction(async (transaction) => {
    const userIds = await seedUsers(transaction);
    const categoryIds = await seedCategories(transaction);

    for (const [index, item] of EVENTS.entries()) {
      const event = await Event.create(
        {
          title: item.title,
          description: item.description,
          categoryId: categoryIds.get(item.category),
          userId: userIds.get(item.user),
          publishAt: DateTime.utc().plus({ days: item.days }).startOf('day').set({ hour: item.hour }).toJSDate(),
          media: media[index],
        },
        { include: [{ model: EventMedia, as: 'media' }], transaction },
      );
      if (item.deleted) await event.destroy({ transaction });
    }
  });
}

async function seedUsers(transaction) {
  const ids = new Map();
  for (const { password, ...fields } of USERS) {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ ...fields, passwordHash }, { transaction });
    ids.set(user.username, user.id);
  }
  return ids;
}

/** Category names in CATEGORY_TREE are unique, so events can refer to them by name. */
async function seedCategories(transaction) {
  const ids = new Map();

  async function insertLevel(level, parentId) {
    for (const [name, children] of Object.entries(level)) {
      const category = await Category.create({ name, parentId }, { transaction });
      ids.set(name, category.id);
      await insertLevel(children, category.id);
    }
  }

  await insertLevel(CATEGORY_TREE, null);
  return ids;
}

/** Writes the images and returns the media rows of each event, in the order of EVENTS. */
async function createSampleFiles() {
  await fs.mkdir(uploadsDir, { recursive: true });
  let count = 0;

  const mediaByEvent = [];
  for (const { photos } of EVENTS) {
    const rows = [];
    for (let i = 0; i < photos; i++) {
      const image = createSampleImage(count);
      count += 1;
      const fileName = `sample-${String(count).padStart(2, '0')}.png`;
      await fs.writeFile(path.join(uploadsDir, fileName), image);
      rows.push({ fileName, originalName: fileName, mimeType: 'image/png', size: image.length });
    }
    mediaByEvent.push(rows);
  }
  return mediaByEvent;
}
