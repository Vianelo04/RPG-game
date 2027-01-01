const fs = require('fs'), path = require('path'), zlib = require('zlib');
const n = 512, out = path.resolve(__dirname, '..', '..', 'assets', 'terr', 'fx', 'ruido.png');
const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const val = (x, y, c, s) => { const g = n / c, X = x / c, Y = y / c, a = Math.floor(X), b = Math.floor(Y), f = X - a, h = Y - b, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), q = (i, j) => hash(i % g, j % g, s); return (q(a, b) * (1 - u) + q(a + 1, b) * u) * (1 - v) + (q(a, b + 1) * (1 - u) + q(a + 1, b + 1) * u) * v; };
const fbm = (x, y, s) => val(x, y, 128, s) * 0.42 + val(x, y, 64, s + 1) * 0.28 + val(x, y, 32, s + 2) * 0.18 + val(x, y, 16, s + 3) * 0.12;
const norm = (a) => { let lo = 9, hi = -9; for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); } return a.map((v) => (v - lo) / (hi - lo)); };
const R = new Float32Array(n * n), V = new Float32Array(n * n), B = new Float32Array(n * n), c = 64, g = n / c;
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
  R[y * n + x] = fbm(x, y, 3); V[y * n + x] = fbm(x, y, 23);
  const a = Math.floor(x / c), b = Math.floor(y / c); let d1 = 1e9, d2 = 1e9;
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const u = ((a + i) % g + g) % g, v = ((b + j) % g + g) % g, d = Math.hypot((a + i + 0.12 + hash(u, v, 51) * 0.76) * c - x, (b + j + 0.12 + hash(u, v, 52) * 0.76) * c - y); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
  B[y * n + x] = Math.min(1, (d2 - d1) / c);
}
const r = norm(R), v = norm(V), raw = Buffer.alloc(n * (n * 3 + 1));
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = y * (n * 3 + 1) + 1 + x * 3; raw[o] = r[y * n + x] * 255; raw[o + 1] = v[y * n + x] * 255; raw[o + 2] = B[y * n + x] * 255; }
const crc = (b) => { let k = ~0; for (const q of b) { k ^= q; for (let i = 0; i < 8; i++) k = (k >>> 1) ^ (k & 1 ? 0xedb88320 : 0); } return ~k >>> 0; };
const ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]); };
const ih = Buffer.alloc(13); ih.writeUInt32BE(n, 0); ih.writeUInt32BE(n, 4); ih[8] = 8; ih[9] = 2;
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', ih), ch('IDAT', zlib.deflateSync(raw, { level: 9 })), ch('IEND', Buffer.alloc(0))]));
