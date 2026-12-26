const S = 64;

const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const WINE = '#33142a';
const TIER = {
  common: ['#5b6078', '#4c5069', '#40435c', '#363850'],
  rare: ['#4c6488', '#3f5276', '#354464', '#2c3854'],
  superrare: ['#6c5486', '#584672', '#473a60', '#3a3050'],
  legendary: ['#806250', '#664e4c', '#503e48', '#3e3240']
};

function board() {
  const g = Array.from({ length: S }, () => Array(S).fill(null));
  const part = (f, ink) => {
    const l = Array.from({ length: S }, (_, y) => Array.from({ length: S }, (_, x) => f(x + 63 - y, x - 63 + y, x, y) || null));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (l[y][x]) { g[y][x] = l[y][x]; continue; }
      if (ink && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => l[y + j] && l[y + j][x + i])) g[y][x] = ink;
    }
  };
  const back = (c) => part((a, s, x, y) => {
    const d = Math.hypot(x - 31.5, y - 31.5);
    return c[d < 17 ? 0 : d < 27 ? 1 : d < 37 ? 2 : 3];
  });
  return { g, part, back };
}

function arc(p) {
  const n = 80, pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push([u * u * p[0] + 2 * u * t * p[2] + t * t * p[4], u * u * p[1] + 2 * u * t * p[3] + t * t * p[5]]);
  }
  return (x, y) => {
    let best = 1e9, k = 0;
    for (let i = 0; i <= n; i++) { const d = Math.hypot(x - pts[i][0], y - pts[i][1]); if (d < best) { best = d; k = i; } }
    const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n, k + 1)];
    const cr = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    return { t: k / n, s: cr < 0 ? -best : best };
  };
}

const at = (a, s) => [(a + s) / 2, 63 - (a - s) / 2];
const rot = (pts) => pts.map(([a, s]) => at(a, s));
const flip = (pts) => pts.map(([a, s]) => [a, -s]);
const mirror = (pts, c) => pts.map(([a, s]) => [2 * c - a, s]);
const bend = (p0, c, p1, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
});

function shape(part, pts, pal, o = {}) {
  const n = pts.length, bevel = o.bevel === undefined ? 1.5 : o.bevel, base = o.base === undefined ? 2 : o.base;
  part((a, s, x, y) => {
    const px = x + 0.5, py = y + 0.5;
    let inside = false, best = 1e9, nx = 0, ny = 0;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const [x0, y0] = pts[j], [x1, y1] = pts[i];
      if ((y1 > py) !== (y0 > py) && px < (x0 - x1) * (py - y1) / (y0 - y1) + x1) inside = !inside;
      const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L));
      const ex = px - x0 - dx * t, ey = py - y0 - dy * t, d = Math.hypot(ex, ey);
      if (d < best) { best = d; nx = -ex / (d || 1); ny = -ey / (d || 1); }
    }
    if (!inside) return;
    if (o.paint) { const c = o.paint(a, s, x, y, best); if (c) return c; }
    const l = -(nx + ny) * 0.707;
    if (best < bevel) return pal[l > 0.35 ? 4 : l < -0.35 ? 1 : 3];
    return pal[Math.max(0, Math.min(4, base + (l > 0.2 && best < bevel * 2.4 ? 1 : 0)))];
  }, o.ink === undefined ? WINE : o.ink);
}

function rod(part, pts, w, pal, o = {}) {
  const n = pts.length;
  part((a, s, x, y) => {
    const px = x + 0.5, py = y + 0.5;
    let best = 1e9, side = 0, at0 = 0;
    for (let i = 1; i < n; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L));
      const ex = px - x0 - dx * t, ey = py - y0 - dy * t, d = Math.hypot(ex, ey);
      if (d < best) { best = d; side = -(ex + ey) * 0.707; at0 = (i - 1 + t) / (n - 1); }
    }
    const h = typeof w === 'function' ? w(at0) : w;
    if (best > h) return;
    if (o.paint) { const c = o.paint(at0, side / h, x, y); if (c) return c; }
    return pal[side > h * 0.3 ? 4 - (o.dim || 0) : side > -h * 0.35 ? 3 - (o.dim || 0) : 1];
  }, o.ink === undefined ? WINE : o.ink);
}

function ball(part, x0, y0, r, pal, ink) {
  part((a, s, x, y) => {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0;
    if (Math.hypot(dx, dy) > r) return;
    const l = -(dx + dy) / r;
    if (r > 2.4 && Math.hypot(dx + r * 0.35, dy + r * 0.35) < r * 0.3) return pal[4];
    return pal[l > 0.45 ? 3 : l > -0.5 ? 2 : 1];
  }, ink || WINE);
}

const star = (cx, cy, r1, r2, n, a0 = -Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => {
  const r = i % 2 ? r2 : r1, t = a0 + i * Math.PI / n;
  return [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
});

const P = {
  wood: ['#3c2220', '#643a2a', '#8c5834', '#b07a46', '#d4a468'],
  dark: ['#1c1426', '#30263c', '#4a3c56', '#6c5c76', '#a08ea4'],
  iron: ['#2c2c3e', '#565a6e', '#868c9c', '#b0b6c2', '#e4e8ec'],
  steel: ['#2c3450', '#546488', '#8498b4', '#b4c8d8', '#f0faff'],
  gold: ['#5a2a26', '#a45e2c', '#d8943a', '#f4c458', '#fff2b4'],
  leather: ['#38201e', '#5c3628', '#80503a', '#a4704e', '#c89a70'],
  green: ['#143c34', '#24684a', '#46985a', '#84c868', '#d4f4a0'],
  blue: ['#1c2c60', '#2c54a0', '#4488d4', '#7cc0f0', '#dcf6ff'],
  teal: ['#14404c', '#207078', '#3caaa4', '#84dcc8', '#e4fff0'],
  violet: ['#2c1c50', '#54348c', '#865cc4', '#bc94ec', '#ecd8ff'],
  red: ['#4a1024', '#8a1c30', '#c43a38', '#ec6c4c', '#ffc09a'],
  bone: ['#5c4038', '#94765c', '#c8ae88', '#e8d8b4', '#fffae6'],
  amber: ['#6a2c14', '#b45818', '#ec9420', '#ffc848', '#fff4b4'],
  pale: ['#4c4a6c', '#8886a8', '#bcbed4', '#e2e6f0', '#ffffff'],
  fire: ['#7c1a1c', '#c8381c', '#f47c24', '#ffc03c', '#fff4b8']
};
TIER.divine = ['#48788c', '#3a6078', '#304a64', '#283850'];

function start(tier) {
  const b = board();
  b.back(TIER[tier]);
  return b;
}

function grip(part, a0, a1, w, pal, step) {
  part((a, s) => {
    if (a < a0 || a > a1 || Math.abs(s) > w) return;
    if (((a + s) % step + step) % step < step * 0.35) return pal[0];
    return s < -w * 0.3 ? pal[3] : s < w * 0.4 ? pal[2] : pal[1];
  }, WINE);
}

const sym = (pts, cx = 32) => [...pts.map(([x, y]) => [cx + x, y]), ...pts.slice().reverse().map(([x, y]) => [cx - x, y])];
const both = (f) => { f((p) => p.map(([x, y]) => [32 - x, y])); f((p) => p.map(([x, y]) => [32 + x, y])); };

const hoop = (part, cx, cy, r, w, pal, o = {}) => part((a, s, x, y) => {
  const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) / (o.flat || 1), d = Math.hypot(dx, dy);
  if (d > r || d < r - w) return;
  if (o.paint) { const c = o.paint(Math.atan2(dy, dx), d, x, y); if (c) return c; }
  const l = -(dx + dy) / r * (d > r - w / 2 ? 1 : -1);
  return pal[l > 0.5 ? 4 : l > -0.2 ? 3 : l > -0.8 ? 2 : 1];
}, o.ink || pal[0]);
const leaf = (part, x, y, u, v, w, pal, o = {}) => {
  const L = Math.hypot(u - x, v - y), nx = -(v - y) / L * w, ny = (u - x) / L * w, mx = x * 0.45 + u * 0.55 + (o.sag ? ny * o.sag : 0), my = y * 0.45 + v * 0.55 - (o.sag ? nx * o.sag : 0);
  shape(part, [...bend([x, y], [mx + nx, my + ny], [u, v]), ...bend([u, v], [mx - nx, my - ny], [x, y])], pal, { bevel: 1.3, base: 2, ...o });
};

const glassy = ['#3c4868', '#7c90b4', '#b4c8dc', '#dcecf4', '#ffffff'];
function flask(part, pts, liquid, level, o = {}) {
  shape(part, pts, glassy, { bevel: 1.5, paint: (a, s, x, y, d) => {
    if (d < 1.4) return null;
    const v = level + (o.wave ? Math.sin(x * 0.6) * 1 : 0);
    if (y < v) return glassy[x + y < 56 ? 3 : 2];
    if (y < v + 1.6) return liquid[4];
    const cx = o.cx || 32;
    return (x * 7 + y * 5) % 37 === 0 ? liquid[4] : x < cx - 4 ? liquid[3] : x < cx + 5 ? liquid[2] : liquid[1];
  } });
  const [hx, hy, h] = o.shine || [24, 36, 8];
  rod(part, [[hx, hy], [hx, hy + h]], 0.9, glassy, { ink: null, paint: () => '#ffffff' });
}
const round = (cx, cy, rx, ry = rx, n = 26) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * 2 * Math.PI / n) * rx, cy + Math.sin(i * 2 * Math.PI / n) * ry]);

const cord = ['#40282c', '#74483c', '#a87050', '#d0a070', '#f0cc9c'];
const AUR = ['#8cf4c4', '#94e4fa', '#c0b0ff', '#ffb4e4'];

module.exports = { S, hx, mix, WINE, TIER, board, arc, at, rot, flip, mirror, bend, shape, rod, ball, star, P, start, grip, sym, both, hoop, leaf, flask, round, glassy, cord, AUR };
