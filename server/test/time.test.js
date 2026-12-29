import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isValidTimezone, localToUtc, utcToLocal } from '../src/utils/time.js';

const toUtcText = (localTime, timezone) => localToUtc(localTime, timezone).toISOString();

describe('time conversion', () => {
  it('converts local time to UTC, using the DST rule of that date', () => {
    assert.equal(toUtcText('2026-01-15T10:30', 'Asia/Kolkata'), '2026-01-15T05:00:00.000Z');
    assert.equal(toUtcText('2026-01-15T10:30', 'America/New_York'), '2026-01-15T15:30:00.000Z');
    assert.equal(toUtcText('2026-07-15T10:30', 'America/New_York'), '2026-07-15T14:30:00.000Z');
  });

  it('shows one moment as different local times', () => {
    const moment = new Date('2026-01-15T05:00:00Z');
    assert.equal(utcToLocal(moment, 'Asia/Kolkata'), '2026-01-15T10:30:00+05:30');
    assert.equal(utcToLocal(moment, 'America/New_York'), '2026-01-15T00:00:00-05:00');
  });

  it('rejects a time inside a DST gap', () => {
    // New York clocks jump from 02:00 to 03:00 on 8 March 2026.
    assert.throws(() => localToUtc('2026-03-08T02:30', 'America/New_York'), {
      status: 400,
      code: 'INVALID_LOCAL_TIME',
    });
    // The same clock time is fine in a zone without DST.
    assert.equal(toUtcText('2026-03-08T02:30', 'Asia/Kolkata'), '2026-03-07T21:00:00.000Z');
  });

  it('uses the first occurrence of a time that happens twice', () => {
    // 01:30 happens at UTC-4 and again at UTC-5 on 1 November 2026.
    assert.equal(toUtcText('2026-11-01T01:30', 'America/New_York'), '2026-11-01T05:30:00.000Z');
  });

  it('rejects dates that do not exist', () => {
    assert.throws(() => localToUtc('2026-02-30T10:00', 'UTC'), { code: 'INVALID_LOCAL_TIME' });
  });

  it('accepts only IANA time zones', () => {
    for (const zone of ['Asia/Kolkata', 'UTC']) assert.equal(isValidTimezone(zone), true, zone);
    for (const zone of ['', 'Mars/Base', '+05:30', 'local', 'system']) {
      assert.equal(isValidTimezone(zone), false, zone);
    }
  });
});
