import { DateTime, IANAZone } from 'luxon';
import { AppError } from './AppError.js';

export const LOCAL_TIME_FORMAT = "yyyy-MM-dd'T'HH:mm";

/** Only names such as "Asia/Kolkata" or "UTC". Fixed offsets like "+05:30" ignore DST. */
export function isValidTimezone(timezone) {
  return /^[a-z]/i.test(timezone) && IANAZone.isValidZone(timezone);
}

/** "2026-01-15T10:30" in the given zone -> the same moment as a Date (UTC). */
export function localToUtc(localTime, timezone) {
  const parsed = DateTime.fromISO(localTime, { zone: timezone });

  // When clocks go forward, one hour does not exist. Luxon silently moves such a time
  // to a real one, so a changed value means the input was not a real local time.
  if (!parsed.isValid || parsed.toFormat(LOCAL_TIME_FORMAT) !== localTime) {
    const message = `This time does not exist in ${timezone}. Please choose another time.`;
    throw new AppError(400, 'INVALID_LOCAL_TIME', message, { publishAt: message });
  }

  // When clocks go back, one hour happens twice. Always use the first one.
  const [first] = parsed.getPossibleOffsets().sort((a, b) => a.toMillis() - b.toMillis());
  return first.toJSDate();
}

/** A Date -> ISO text with the zone's offset, e.g. "2026-01-15T10:30:00+05:30". */
export function utcToLocal(date, timezone) {
  return DateTime.fromJSDate(date, { zone: timezone }).toISO({ suppressMilliseconds: true });
}
