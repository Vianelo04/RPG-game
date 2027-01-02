const hd = require('./items_hd.js');
const { WINE, TIER } = require('./hd_kit.js');

const SIZE = 32;
const lum = (c) => [1, 3, 5].reduce((n, i, k) => n + parseInt(c.slice(i, i + 2), 16) * [0.3, 0.6, 0.1][k], 0);
const BACK = new Set(Object.values(TIER).flat());

function cut(id) {
  const full = hd.draw(id), back = full.back ? new Set(full.back) : BACK;
  const g = full.map((r) => r.map((c) => (back.has(c) ? null : c)));
  let x0 = 64, x1 = 0, y0 = 64, y1 = 0;
  const seen = g.map((r) => r.map(() => 0));
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    if (!g[y][x] || seen[y][x]) continue;
    const q = [[x, y]];
    seen[y][x] = 1;
    for (let i = 0; i < q.length; i++) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const a = q[i][0] + u, b = q[i][1] + v;
      if (g[b] && g[b][a] && !seen[b][a]) { seen[b][a] = 1; q.push([a, b]); }
    }
    if (q.length < 60) { for (const [a, b] of q) g[b][a] = null; continue; }
    for (const [a, b] of q) { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
  }
  return { g, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

function mini(id) {
  const { g, x0, y0, w, h } = cut(id);
  const z = Math.max(w, h) / (SIZE - 1), ox = (SIZE - w / z) / 2, oy = (SIZE - h / z) / 2;
  const out = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  const N = 6;
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const n = new Map();
    let full = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const c = (g[Math.floor(y0 + (y + (j + 0.5) / N - oy) * z)] || [])[Math.floor(x0 + (x + (i + 0.5) / N - ox) * z)];
      if (c) { full++; n.set(c, (n.get(c) || 0) + 1); }
    }
    if (full < N * N * 0.45) continue;
    const ink = [...n].filter(([c]) => lum(c) < 46).reduce((a, [, k]) => a + k, 0);
    const pick = [...n].filter(([c]) => (ink > full * 0.6) === (lum(c) < 46));
    out[y][x] = pick.sort((a, b) => b[1] - a[1] || lum(b[0]) - lum(a[0]))[0][0];
  }
  const solid = (x, y) => out[y] && out[y][x];
  const edge = [];
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    if (!out[y][x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => solid(x + i, y + j) && lum(solid(x + i, y + j)) >= 46)) edge.push([x, y]);
  }
  for (const [x, y] of edge) out[y][x] = WINE;
  return out;
}

module.exports = { size: SIZE, ids: hd.ids, draw: mini };
