import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { DateTime } from 'luxon';
import { sequelize } from '../src/config/database.js';
import { uploadsDir } from '../src/config/env.js';
import { Category, Event, EventMedia, User } from '../src/models/index.js';
import { createSampleImage } from './sampleImage.js';

const USERS = [
  { name: 'Portal Admin', username: 'admin', password: 'Admin@123', role: 'admin', timezone: 'UTC' },
  { name: 'Asha Patil', username: 'asha', password: 'User@123', role: 'user', timezone: 'Asia/Kolkata' },
  { name: 'John Miller', username: 'john', password: 'User@123', role: 'user', timezone: 'America/New_York' },
];

const CATEGORY_TREE = {
  Technology: { Programming: { JavaScript: {}, Python: {} }, 'Cloud Computing': {} },
  Music: { Concerts: { Rock: {}, Classical: {} }, Workshops: {} },
  Sports: { Cricket: {}, Running: {} },
};

const COLORS = [
  [59, 130, 246], [16, 185, 129], [245, 158, 11], [239, 68, 68],
  [139, 92, 246], [236, 72, 153], [20, 184, 166], [249, 115, 22],
];

// "days" is relative to the moment of seeding: negative is published, positive is not yet.
const EVENTS = [
  { title: 'JavaScript Meetup', category: 'JavaScript', user: 'asha', days: -1, photos: 2 },
  { title: 'City Marathon', category: 'Running', user: 'john', days: -2, photos: 1 },
  { title: 'Rock Night Live', category: 'Rock', user: 'asha', days: -3, photos: 3 },
  { title: 'Cloud Basics Workshop', category: 'Cloud Computing', user: 'john', days: -5, photos: 1 },
  { title: 'Weekend Cricket Cup', category: 'Cricket', user: 'asha', days: -7, photos: 2 },
  { title: 'Python for Beginners', category: 'Python', user: 'john', days: -9, photos: 1 },
  { title: 'Classical Evening', category: 'Classical', user: 'asha', days: -12, photos: 1 },
  { title: 'Guitar Workshop', category: 'Workshops', user: 'john', days: -15, photos: 1 },
  { title: 'Open Source Day', category: 'Programming', user: 'asha', days: -20, photos: 1 },
  { title: 'Tech Career Fair', category: 'Technology', user: 'john', days: -30, photos: 1 },
  { title: 'Cancelled Concert', category: 'Concerts', user: 'john', days: -4, photos: 1, deleted: true },
  // More than a year away, so they are still unpublished when database/dump.sql gets old.
  { title: 'Node.js Conference', category: 'JavaScript', user: 'asha', days: 400, photos: 1 },
  { title: 'Summer Music Festival', category: 'Music', user: 'john', days: 500, photos: 2 },
  { title: 'Future Sports Gala', category: 'Sports', user: 'asha', days: 3650, photos: 1 },
];

export async function seed() {
  const media = await createSampleFiles();

  await sequelize.transaction(async (transaction) => {
    const userIds = await seedUsers(transaction);
    const categoryIds = await seedCategories(transaction);

    for (const [index, item] of EVENTS.entries()) {
      const event = await Event.create(
        {
          title: item.title,
          description: `${item.title} is a sample event. Join us and bring your friends!`,
          categoryId: categoryIds.get(item.category),
          userId: userIds.get(item.user),
          publishAt: DateTime.utc().plus({ days: item.days }).startOf('hour').toJSDate(),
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
      count += 1;
      const fileName = `sample-${String(count).padStart(2, '0')}.png`;
      const image = createSampleImage(COLORS[count % COLORS.length]);
      await fs.writeFile(path.join(uploadsDir, fileName), image);
      rows.push({ fileName, originalName: fileName, mimeType: 'image/png', size: image.length });
    }
    mediaByEvent.push(rows);
  }
  return mediaByEvent;
}
