// Uses the real database with temporary rows, and a temporary folder for photos.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { sequelize } from '../src/config/database.js';
import { Category, Event, EventMedia, User } from '../src/models/index.js';
import { CategoriesRepository } from '../src/modules/categories/categories.repository.js';
import { PermanentDelete, TemporaryDelete } from '../src/modules/events/deleteStrategies.js';
import { EventsRepository } from '../src/modules/events/events.repository.js';
import { EventsService } from '../src/modules/events/events.service.js';
import { listEventsSchemas } from '../src/modules/events/events.validation.js';
import { PhotoStorage } from '../src/modules/events/photoStorage.js';

const PHOTO = { buffer: Buffer.from('photo'), originalname: 'a.png', mimetype: 'image/png', size: 5 };

describe('events', { timeout: 20_000 }, () => {
  const testName = `test-${crypto.randomUUID().slice(0, 8)}`;
  const eventsRepository = new EventsRepository({ Event, EventMedia, Category, User });
  let directory;
  let service;
  let user;
  let category;

  before(async () => {
    directory = await fs.mkdtemp(path.join(os.tmpdir(), 'event-portal-'));
    const photoStorage = new PhotoStorage({ directory });
    service = new EventsService({
      eventsRepository,
      categoriesRepository: new CategoriesRepository({ Category }),
      photoStorage,
      deleteStrategies: {
        temporary: new TemporaryDelete({ eventsRepository }),
        permanent: new PermanentDelete({ eventsRepository, photoStorage }),
      },
    });
    user = await User.create({ name: 'Test', username: testName, passwordHash: '-' });
    category = await Category.create({ name: testName });
  });

  after(async () => {
    if (user) await Event.destroy({ where: { userId: user.id }, force: true });
    await category?.destroy();
    await user?.destroy();
    await sequelize.close();
    await fs.rm(directory, { recursive: true, force: true });
  });

  const createEvent = (fields = {}) =>
    service.create({
      title: 'Test event',
      description: 'Test',
      categoryId: category.id,
      userId: user.id,
      publishAt: '2026-01-15T10:30',
      timezone: 'UTC',
      displayZone: 'UTC',
      photos: [PHOTO, PHOTO],
      ...fields,
    });

  const countFiles = async () => (await fs.readdir(directory)).length;

  it('accepts only a valid "after" value, and works without it', () => {
    const parse = (query) => listEventsSchemas.query.safeParse(query);

    assert.deepEqual(parse({}).data, { page: 1, limit: 10 });
    assert.deepEqual(parse({ after: '2026-01-15T05:00:00.000Z_12' }).data.after, {
      publishAt: new Date('2026-01-15T05:00:00.000Z'),
      id: 12,
    });
    const invalid = ['', '12', '2026-01-15_12', '2026-13-45T05:00:00.000Z_12', '2026-01-15T05:00:00.000Z_0'];
    for (const after of invalid) assert.equal(parse({ after }).success, false, after);
  });

  it('publishes an event exactly at its publish time', async () => {
    // 2099 is later than all other data, so these events are first in the list.
    const { id } = await createEvent({ publishAt: '2099-01-01T10:00' });

    const findIds = async (status, now) => {
      const { rows } = await eventsRepository.findPage({
        status,
        now: new Date(now),
        page: 1,
        limit: 50,
      });
      return rows.map((event) => event.id);
    };

    const before = '2099-01-01T09:59:59Z';
    const exactly = '2099-01-01T10:00:00Z';
    assert.equal((await findIds('published', before)).includes(id), false);
    assert.equal((await findIds('unpublished', before)).includes(id), true);
    assert.equal((await findIds('published', exactly)).includes(id), true);
    assert.equal((await findIds('unpublished', exactly)).includes(id), false);
  });

  it('scrolls with "after" without repeating or skipping events while the list changes', async () => {
    const createAt = async (publishAt) => (await createEvent({ publishAt })).id;
    // Three of these share a publish time.
    const ids = [];
    for (const day of ['01', '02', '03', '03', '03', '04', '05']) {
      ids.push(await createAt(`2098-01-${day}T10:00`));
    }
    const now = new Date('2098-12-31T00:00:00Z');
    const seen = [];
    let after;

    for (let batch = 1; batch <= 4; batch++) {
      const { rows } = await eventsRepository.findPage({
        status: 'published', now, page: 1, limit: 2, after,
      });
      seen.push(...rows.map((event) => event.id));
      after = rows.at(-1);

      // Changes above the reader's position, which would shift page numbers.
      if (batch === 1) await service.deleteAsAdmin(seen[0], 'permanent');
      if (batch === 2) await service.deleteAsAdmin(seen.at(-1), 'temporary');
      if (batch === 3) await createAt('2098-06-01T10:00');
    }

    assert.deepEqual(seen.slice(0, ids.length), ids.toReversed());
  });

  it('temporary delete keeps the row, media and files', async () => {
    const { id } = await createEvent();
    const filesBefore = await countFiles();
    await service.deleteAsAdmin(id, 'temporary');

    assert.equal(await eventsRepository.findById(id), null);
    const event = await eventsRepository.findByIdWithDeleted(id);
    assert.ok(event.deletedAt);
    assert.equal(event.media.length, 2);
    assert.equal(await countFiles(), filesBefore);
  });

  for (const firstDeleteTemporarily of [false, true]) {
    const state = firstDeleteTemporarily ? 'a temporarily deleted' : 'an active';
    it(`permanent delete removes ${state} event, its media and files`, async () => {
      const filesBefore = await countFiles();
      const { id } = await createEvent();
      if (firstDeleteTemporarily) await service.deleteAsAdmin(id, 'temporary');
      await service.deleteAsAdmin(id, 'permanent');

      assert.equal(await eventsRepository.findByIdWithDeleted(id), null);
      assert.equal(await EventMedia.count({ where: { eventId: id } }), 0);
      assert.equal(await countFiles(), filesBefore);
    });
  }

  it('leaves no files or rows when the database save fails', async () => {
    const filesBefore = await countFiles();
    const eventsBefore = await Event.count({ where: { userId: user.id }, paranoid: false });

    // The media row is saved after the event row, so this also proves the rollback.
    const brokenPhoto = { ...PHOTO, size: -1 };
    await assert.rejects(createEvent({ photos: [PHOTO, brokenPhoto] }));

    assert.equal(await countFiles(), filesBefore);
    const eventsAfter = await Event.count({ where: { userId: user.id }, paranoid: false });
    assert.equal(eventsAfter, eventsBefore);
  });
});
