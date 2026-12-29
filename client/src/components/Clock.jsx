import { useEffect, useState } from 'react';
import { browserTimezone } from '../utils/time.js';
import { Icon } from './Icon.jsx';

const REFRESH_MS = 10_000;

/** The viewer's current time and zone: the zone all event times are shown in. */
export function Clock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  const time = now.toLocaleTimeString(undefined, {
    timeStyle: 'short',
    timeZone: browserTimezone,
  });
  return (
    <span className="clock">
      <Icon name="clock" />
      {time} ({browserTimezone})
    </span>
  );
}
