// Custom minimalist parcel-box & postal seal icon for es-correos-size (#f5f3ec lines on #254b6e postal slate).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.036;
  const dotR = n * 0.052;
  // Isometric parcel silhouette
  const top = [0.50, 0.18];
  const rightTop = [0.80, 0.34];
  const leftTop = [0.20, 0.34];
  const center = [0.50, 0.50];
  const bottom = [0.50, 0.82];
  const rightBot = [0.80, 0.66];
  const leftBot = [0.20, 0.66];
  const segments = [
    [top, rightTop], [rightTop, center], [center, leftTop], [leftTop, top],
    [leftTop, leftBot], [leftBot, bottom], [bottom, rightBot], [rightBot, rightTop],
    [center, bottom],
    // Subtle ruler/tape stripe across lid
    [[0.35, 0.26], [0.65, 0.42]]
  ];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      let minDist = Infinity;
      for (const [a, b] of segments) {
        const d = distToSegment(u, v, n * a[0], n * a[1], n * b[0], n * b[1]);
        if (d < minDist) minDist = d;
      }
      const dot = Math.hypot(u - n * 0.68, v - n * 0.58);
      const isLine = minDist < stroke;
      const isDot = dot < dotR;
      const color = isDot ? 0xd9a441 : isLine ? 0xf5f3ec : 0x254b6e;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
