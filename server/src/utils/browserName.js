// Order matters: Edge also says "Chrome", and Chrome also says "Safari".
const BROWSERS = [
  ['Edge', /Edg(e|A|iOS)?\//],
  ['Firefox', /(Firefox|FxiOS)\//],
  ['Chrome', /(Chrome|CriOS)\//],
  ['Safari', /Safari\//],
];

export const UNKNOWN_BROWSER = 'another browser';

export function getBrowserName(userAgent = '') {
  const match = BROWSERS.find(([, pattern]) => pattern.test(userAgent));
  return match ? match[0] : UNKNOWN_BROWSER;
}
