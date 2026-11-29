// Draws the app icon (an original hexagon mark) into public/icons/. Run once after changing it.
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const BG = [9, 13, 20], ACCENT = [63, 216, 194];

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

// Pointy-top hexagon distance: 1 on the edge.
const hex = (x, y) => Math.max(Math.abs(x) / 0.866, Math.abs(x) * 0.577 + Math.abs(y));

function png(size) {
  const rows = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = hex((x + 0.5) / size * 2 - 1, (y + 0.5) / size * 2 - 1);
      const lit = (d > 0.56 && d < 0.72) || d < 0.26; // ring and core, inside the maskable safe zone
      rows.set(lit ? ACCENT : BG, y * (size * 3 + 1) + 1 + x * 3);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8-bit RGB
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
}

mkdirSync('public/icons', { recursive: true });
for (const size of [180, 192, 512]) writeFileSync(`public/icons/icon-${size}.png`, png(size));
console.log('icons written');
