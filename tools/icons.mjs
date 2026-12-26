// Custom minimalist geometric icon for Buy vs Rent Calc:
// Deep forest sage tile, architectural roofline, rising crossover line, and brass intersection dot.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([u32(data.length), input, u32(crc32(input))]);
}

function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay;
  const wx = px - ax, wy = py - ay;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(px - ax, py - ay);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - bx, py - by);
  const t = c1 / c2;
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

function blend(bg, fg, alpha) {
  const inv = 1 - alpha;
  return [
    Math.round(bg[0] * inv + fg[0] * alpha),
    Math.round(bg[1] * inv + fg[1] * alpha),
    Math.round(bg[2] * inv + fg[2] * alpha)
  ];
}

const BG = [0x28, 0x54, 0x44];
const BG_TOP = [0x31, 0x62, 0x50];
const IVORY = [0xf6, 0xf3, 0xec];
const BRASS = [0xd9, 0x9b, 0x4e];

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const stroke = n * 0.052;
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    const ny = (y + 0.5) / n;
    const grad = Math.max(0, Math.min(1, 1 - ny));
    const base = blend(BG, BG_TOP, grad * 0.65);
    const rowOff = y * (n * 3 + 1) + 1;
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;
      let col = base;

      // Minimalist house roofline + side walls.
      const roofD = Math.min(
        distToSegment(u, v, 0.21, 0.49, 0.50, 0.25),
        distToSegment(u, v, 0.50, 0.25, 0.79, 0.49),
        distToSegment(u, v, 0.30, 0.45, 0.30, 0.74),
        distToSegment(u, v, 0.70, 0.45, 0.70, 0.74),
        distToSegment(u, v, 0.24, 0.74, 0.76, 0.74)
      );
      const houseAlpha = Math.max(0, Math.min(1, (stroke * 0.5 - roofD / 1 * n + 0.75)));
      if (houseAlpha > 0) col = blend(col, IVORY, houseAlpha);

      // Rising crossover trend line inside the house.
      const lineD = Math.min(
        distToSegment(u, v, 0.37, 0.64, 0.52, 0.53),
        distToSegment(u, v, 0.52, 0.53, 0.64, 0.44)
      );
      const lineAlpha = Math.max(0, Math.min(1, (stroke * 0.36 - lineD * n + 0.75)));
      if (lineAlpha > 0) col = blend(col, BRASS, lineAlpha);

      // Crossover marker dot.
      const dotD = Math.hypot(u - 0.52, v - 0.53) * n;
      const dotAlpha = Math.max(0, Math.min(1, (n * 0.052 - dotD + 0.75)));
      if (dotAlpha > 0) col = blend(col, BRASS, dotAlpha);

      const p = rowOff + x * 3;
      data[p] = col[0];
      data[p + 1] = col[1];
      data[p + 2] = col[2];
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(n), u32(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync(`icons/app-${n}.png`, png);
}
console.log('Generated custom icons: 180, 192, 512');
