import zlib from 'node:zlib';

const WIDTH = 640;
const HEIGHT = 360;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// Background, main shape and accent of each picture, as RGB.
const PALETTES = [
  [[222, 235, 247], [49, 99, 149], [240, 173, 78]],
  [[252, 239, 220], [178, 84, 60], [62, 78, 104]],
  [[224, 240, 230], [47, 117, 91], [235, 200, 110]],
  [[45, 55, 82], [120, 140, 190], [245, 190, 95]],
  [[240, 230, 242], [118, 76, 132], [232, 140, 120]],
  [[235, 235, 228], [84, 96, 88], [201, 92, 66]],
  [[30, 78, 88], [96, 170, 165], [246, 224, 170]],
  [[250, 228, 228], [172, 62, 88], [60, 60, 88]],
];

const distance = (x, y, centerX, centerY) => Math.hypot(x - centerX, y - centerY);

// Each motif returns the palette index (0, 1 or 2) of a point. x runs from 0 to 1.78 and
// y from 0 to 1, so circles stay round.
const MOTIFS = [
  // Sun behind hills
  (x, y) => {
    if (y > 0.72 + 0.1 * Math.sin(x * 4)) return 1;
    return distance(x, y, 1.2, 0.5) < 0.22 ? 2 : 0;
  },
  // Bars of an equaliser
  (x, y) => {
    const bar = Math.floor(x / 0.13);
    const height = 0.25 + 0.5 * Math.abs(Math.sin(bar * 1.7));
    if (x % 0.13 > 0.09 || 1 - y > height) return 0;
    return bar % 4 === 0 ? 2 : 1;
  },
  // Curved lanes
  (x, y) => {
    const lane = Math.floor(distance(x, y, 0, 1.2) / 0.16);
    return lane === 6 ? 2 : lane % 2;
  },
  // City with lit windows
  (x, y) => {
    const house = Math.floor(x / 0.3);
    if (y < 0.3 + 0.35 * Math.abs(Math.sin(house * 2.3 + 1))) return 0;
    const isWindow = x % 0.1 > 0.04 && x % 0.1 < 0.075 && y % 0.12 > 0.05 && y % 0.12 < 0.1;
    return isWindow ? 2 : 1;
  },
  // Rings
  (x, y) => {
    const radius = distance(x, y, 0.89, 0.5);
    if (radius < 0.1) return 2;
    return radius < 0.42 && radius % 0.16 > 0.08 ? 1 : 0;
  },
  // Mountains
  (x, y) => {
    if (y > 0.35 + Math.abs(x - 0.6) * 0.9) return 1;
    return y > 0.55 + Math.abs(x - 1.25) * 0.8 ? 2 : 0;
  },
  // Dots
  (x, y) => {
    const isDot = distance(x % 0.22, y % 0.22, 0.11, 0.11) < 0.06;
    if (!isDot) return 0;
    return (Math.floor(x / 0.22) + Math.floor(y / 0.22)) % 3 === 0 ? 2 : 1;
  },
  // Waves
  (x, y) => {
    const wave = Math.floor((y + 0.05 * Math.sin(x * 9)) / 0.18);
    return [0, 0, 2, 0, 1, 1][wave] ?? 1;
  },
];

/**
 * Draws a small flat picture as PNG, so the seed needs no image library, download or
 * licence. Numbers from 0 to 63 all give different pictures.
 */
export function createSampleImage(number) {
  const motif = MOTIFS[number % MOTIFS.length];
  const palette = PALETTES[(number * 3 + Math.floor(number / MOTIFS.length)) % PALETTES.length];

  // Each PNG row starts with a filter byte (0 = none), followed by RGB pixels.
  const rowLength = 1 + WIDTH * 3;
  const pixels = Buffer.alloc(rowLength * HEIGHT);
  for (let row = 0; row < HEIGHT; row++) {
    for (let column = 0; column < WIDTH; column++) {
      pixels.set(smoothColor(motif, palette, column, row), row * rowLength + 1 + column * 3);
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(WIDTH, 0);
  header.writeUInt32BE(HEIGHT, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8 bits per channel, RGB, default options

  return Buffer.concat([
    PNG_SIGNATURE,
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(pixels, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** Averages four points inside the pixel, which gives shapes smooth edges. */
function smoothColor(motif, palette, column, row) {
  const colors = [];
  for (const offsetY of [0.25, 0.75]) {
    for (const offsetX of [0.25, 0.75]) {
      colors.push(palette[motif((column + offsetX) / HEIGHT, (row + offsetY) / HEIGHT)]);
    }
  }
  return [0, 1, 2].map((channel) => colors.reduce((sum, color) => sum + color[channel], 0) / 4);
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(zlib.crc32(body));
  return Buffer.concat([length, body, checksum]);
}
