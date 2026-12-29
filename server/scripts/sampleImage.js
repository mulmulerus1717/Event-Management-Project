import zlib from 'node:zlib';

const WIDTH = 480;
const HEIGHT = 270;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Builds a small gradient PNG, so the seed needs no image library or download. */
export function createSampleImage([red, green, blue]) {
  // Each PNG row starts with a filter byte (0 = none), followed by RGB pixels.
  const rowLength = 1 + WIDTH * 3;
  const pixels = Buffer.alloc(rowLength * HEIGHT);

  for (let y = 0; y < HEIGHT; y++) {
    const brightness = 1 - (y / HEIGHT) * 0.6;
    for (let x = 0; x < WIDTH; x++) {
      const offset = y * rowLength + 1 + x * 3;
      pixels[offset] = red * brightness;
      pixels[offset + 1] = green * brightness;
      pixels[offset + 2] = blue * brightness;
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(WIDTH, 0);
  header.writeUInt32BE(HEIGHT, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8 bits per channel, RGB, default options

  return Buffer.concat([
    PNG_SIGNATURE,
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(pixels)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(zlib.crc32(body));
  return Buffer.concat([length, body, checksum]);
}
