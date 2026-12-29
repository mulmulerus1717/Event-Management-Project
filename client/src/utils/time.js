// Some browsers still report the old name of this zone.
const RENAMED_ZONES = { 'Asia/Calcutta': 'Asia/Kolkata' };
const currentName = (zone) => RENAMED_ZONES[zone] ?? zone;

export const browserTimezone = currentName(Intl.DateTimeFormat().resolvedOptions().timeZone);

export function getTimezones() {
  const zones = Intl.supportedValuesOf('timeZone').map(currentName);
  return [...new Set([...zones, browserTimezone, 'UTC'])].sort();
}

/** "15 Jan 2026, 10:30 (Asia/Kolkata)", in the zone the server used for this event. */
export function formatPublishTime({ publishAtUtc, timezone }) {
  const text = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: timezone,
  }).format(new Date(publishAtUtc));
  return `${text} (${timezone})`;
}
