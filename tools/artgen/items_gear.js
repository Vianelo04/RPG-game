const { mix, PAL, noise, curve, circle, flip, dome, bevel, forge, both } = require('./forge.js');
const { griffin, tools } = require('./items_forge.js');
const { grain, scratch, gem } = tools;

const side = (s) => (p) => (s ? flip(p) : p);
const line = (s, p) => (s ? p.map(([x, y]) => [128 - x, y]) : p);
const pal = (...c) => c;
const CREAM = pal('#3c2a30', '#6c5450', '#9c8470', '#c8b494', '#e4d4b4', '#f6ecd4', '#ffffff');
const GREEN = pal('#0e2424', '#1a4038', '#2a6448', '#44885a', '#6cb06c', '#a4d888', '#e4f8c4');
const TEAL = pal('#0c2430', '#144450', '#1e6a70', '#349490', '#5cbcac', '#a0e4cc', '#e8fff4');
const SUN = pal('#4a2410', '#80480c', '#b47410', '#dca020', '#f4c83c', '#ffe880', '#fffbd8');
const SILVER = PAL.white;
const sparks = (f, l, c) => l.forEach(([x, y, r]) => f.spark(x, y, r, '#ffffff', c));
const fold = (n, k, cy = 10) => (x, y) => { const a = Math.atan2(x - 64, y - cy), r = Math.hypot(x - 64, y - cy); return (Math.sin(a * n + Math.sin(r * 0.06) * 0.6) * k + Math.sin(a * n * 2.3) * k * 0.4) * Math.min(1, r / 60); };
const scene = (tier, glow, k = 0.28) => { const f = forge(); f.back(tier); f.glow(64, 62, 60, glow, k); return f; };
const line3 = (f, pts, w, p, o = {}) => f.add(curve(pts, false), { line: w, pal: p, h: dome(typeof w === 'function' ? 3 : w + 0.6), spec: o.spec || 0, gain: 4, ...o });
const stitched = (x, y, d) => (d > 2.4 && d < 3.5 ? ((x + y) % 5 < 3 ? 1.6 : -1) : 0);
const buckle = (f, x, y, w = 7, h = 6) => {
  f.add([[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]], { pal: PAL.gold, h: bevel(2.4), spec: 2, gain: 4 });
  f.add([[x - w + 3.4, y - h + 3.4], [x + w - 3.4, y - h + 3.4], [x + w - 3.4, y + h - 3.4], [x - w + 3.4, y + h - 3.4]], { pal: PAL.leather, h: () => 0, base: 1, drop: 0 });
  f.add([[x - 1, y - 1], [x + w - 1, y - 1], [x + w - 1, y + 1], [x - 1, y + 1]], { pal: PAL.gold, h: dome(1), ink: null, drop: 1 });
};
const metal = (s = 1, k = 0.9) => ({ gain: 4.2, spec: 2, tex: grain(k, s), shade: (x, y) => (noise((x + y) * 0.4, (x - y) * 0.05, s) > 0.74 ? 0.8 : 0) + (noise((x - y) * 0.5, (x + y) * 0.06, s + 4) > 0.86 ? -1 : 0) });
const hide = { gain: 3.9, tex: (x, y) => (noise(x * 0.34, y * 0.34, 3) - 0.5) * 1.5 };

function cuirass(o) {
  const f = scene(o.tier, o.halo), M = o.main, T = o.trim || PAL.gold, m = { ...metal(1), ...(o.skin || {}) };
  if (o.behind) o.behind(f);
  f.add(curve(both([[64, 18], [50, 20], [42, 29], [46, 42], [64, 46]])), { pal: PAL.dark, h: dome(9), base: 1, gain: 2.6 });
  for (const s of [0, 1]) {
    const q = side(s);
    for (let k = 2; k >= 0; k--) f.add(q(curve([[40, 78 + k * 12, 1], [30 - k, 82 + k * 12], [25 - k, 96 + k * 10], [34 - k, 101 + k * 10.5, 1], [56 - k * 2.4, 96 + k * 10, 1], [59 - k * 2, 82 + k * 11, 1]])), { pal: o.legs || M, h: dome(9), ...m });
  }
  f.add(curve(both([[64, 40, 1], [50, 34], [39, 30], [33, 42], [34, 58], [41, 74], [43, 88], [64, 92]])), { pal: M, h: dome(20), ...m, gain: 3.8 });
  if (o.chest) o.chest(f, M, T, m);
  f.add(curve(both([[64, 84], [46, 81], [38, 82], [37, 91], [46, 94], [64, 97]])), { pal: PAL.leather, h: dome(5), ...hide, shade: stitched });
  buckle(f, 64, 90, 8, 7);
  for (const s of [0, 1]) {
    const q = side(s);
    for (let k = 2; k >= 0; k--) {
      const y = 30 + k * 11, w = 21 - k * 2.5, cx = 24 - k;
      f.add(q(curve([[cx - w * 0.9, y + 15, 1], [cx - w * 0.92, y + 3], [cx - w * 0.3, y - 8], [cx + w * 0.55, y - 7], [cx + w * 0.9, y + 7], [cx + w * 0.55, y + 16], [cx, y + 19]])), { pal: o.arms || M, h: dome(12), ...m });
      f.add(q(curve([[cx - w * 0.9, y + 12, 1], [cx - w * 0.3, y + 16], [cx + w * 0.3, y + 15.5], [cx + w * 0.84, y + 8], [cx + w * 0.62, y + 16], [cx, y + 20], [cx - w * 0.6, y + 18.5]])), { pal: T, h: dome(2.4), spec: 2, drop: 1 });
    }
    f.stud(s ? 103 : 25, 33, 3.2, T);
  }
  f.add(curve(both([[64, 43, 1], [52, 35], [44, 25], [39, 28], [41, 36], [52, 46], [64, 54, 1]])), { pal: T, h: dome(4.5), spec: 2 });
  if (o.over) o.over(f, M, T);
  return f.g;
}

function robe(o) {
  const f = scene(o.tier, o.halo), M = o.main, T = o.trim, low = o.low || 117;
  const sleeve = o.sleeve || M;
  if (o.behind) o.behind(f);
  for (const s of [0, 1]) {
    const q = side(s), u = (x) => (s ? 128 - x : x);
    f.add(q(curve([[42, 29, 1], [31, 34], [22, 56], [10, 82, 1], [14, 92], [28, 97, 1], [37, 80], [46, 56, 1]])), { pal: sleeve, h: dome(13), gain: 3.7, tex: (x, y) => Math.sin((u(x) * 0.86 + y * 0.5) * 0.52 + Math.sin(y * 0.1)) * 1.5 + Math.sin(u(x) * 0.5 - y * 0.2) * 0.5, shade: o.sleeveShade });
    f.add(q(curve([[9, 77, 1], [18, 84], [32, 89, 1], [28, 99, 1], [14, 94], [6, 86, 1]])), { pal: T, h: dome(5), gain: 4, tex: (x, y) => Math.cos(u(x) * 1.25) * 0.7 });
  }
  f.add(curve(both([[64, 24], [50, 26], [38, 31], [42, 50], [41, 66], [33, 92], [25, low, 1], [36, low + 3], [50, low + 1], [64, low + 4]])), { pal: M, h: dome(15), gain: 3.7, tex: fold(17, 3, 12), shade: (x, y, d) => (64 - x) * 0.012 + (o.bodyShade ? o.bodyShade(x, y, d) : 0), paint: o.paint });
  if (o.hem !== false) f.add(curve(both([[64, low - 5], [48, low - 7], [36, low - 5], [27, low - 8, 1], [25, low, 1], [36, low + 3], [50, low + 1], [64, low + 4]])), { pal: T, h: dome(4), gain: 4, drop: 1, tex: (x) => (Math.cos(x * 0.785) > 0.3 ? 0.9 : 0), shade: (x) => Math.sin(x * 0.3) * 0.6 });
  if (o.front) o.front(f, M, T);
  if (o.belt) f.add(curve(both([[64, 63], [50, 61], [40, 62], [39, 69], [50, 71], [64, 73]])), { pal: o.belt, h: dome(4.5), ...hide, shade: stitched });
  if (o.hood) {
    f.add(curve(both([[64, 7], [50, 9], [39, 19], [36, 32], [46, 40], [64, 50, 1]])), { pal: o.hood, h: dome(10), gain: 3.6, tex: fold(22, 1.8, -8) });
    f.add(curve(both([[64, 15], [54, 17], [47, 25], [51, 34], [64, 41]])), { pal: PAL.dark, h: dome(5), base: 1, gain: 2, drop: 0 });
  } else {
    f.add(curve(both([[64, 20], [54, 20], [48, 25], [54, 32], [64, 40, 1]])), { pal: PAL.dark, h: dome(5), base: 1, gain: 2, drop: 0 });
  }
  if (o.over) o.over(f, M, T);
  return f.g;
}
const collar = (f, p, o = {}) => { for (const s of [0, 1]) f.add(side(s)(curve(o.pts || [[64, 56, 1], [52, 42], [46, 26], [39, 22, 1], [36, 36], [46, 50], [60, 62, 1]])), { pal: p, h: dome(5), gain: 4, tex: o.tex || grain(0.8, 5), spec: o.spec || 0 }); };
const wing = (f, p, n, x, y, len, o = {}) => {
  for (const s of [0, 1]) for (let i = n - 1; i >= 0; i--) {
    const a = (o.a || -2.75) - i * (o.step || 0.24), l = len - i * (o.fall || 4), X = x - i * 0.6, Y = y + i * (o.gap || 7), ux = Math.cos(a), uy = Math.sin(a), w = o.w || 6;
    const pts = [[X, Y], [X + ux * l * 0.5 - uy * w, Y + uy * l * 0.5 + ux * w], [X + ux * l, Y + uy * l, 1], [X + ux * l * 0.55 + uy * w * 0.8, Y + uy * l * 0.55 - ux * w * 0.8]];
    f.add(side(s)(curve(pts)), { pal: p, h: dome(5), gain: 3.8, shade: (px, py) => { const qx = (s ? 128 - px : px) - X, qy = py - Y, v = -qx * uy + qy * ux, t = qx * ux + qy * uy; return Math.abs(v) < 0.7 ? 1.2 : (t - Math.abs(v) * 1.2) % 5 < 1 ? -0.9 : 0; } });
  }
};

const leathervest = () => {
  const f = scene('common', '#ccd4ec', 0.2);
  f.add(curve(both([[64, 22], [50, 24], [44, 34], [50, 50], [64, 56]])), { pal: PAL.dark, h: dome(8), base: 1 });
  f.add(curve(both([[64, 34, 1], [56, 40, 1], [54, 80], [54, 114, 1], [64, 116]])), { pal: CREAM, h: dome(6), base: 2, tex: (x, y) => Math.sin(x * 0.7) * 0.7 });
  for (const s of [0, 1]) {
    const q = side(s);
    f.add(q(curve([[43, 14, 1], [32, 16], [25, 24, 1], [30, 46], [24, 64], [22, 84], [24, 114, 1], [42, 119], [58, 115, 1], [57, 80], [58, 52], [50, 34]])), { pal: PAL.leather, h: dome(13), ...hide, shade: (x, y, d) => stitched(x, y, d) + (noise(x * 0.08, y * 0.12, 8) > 0.66 ? -0.7 : 0) });
    f.add(q(curve([[43, 13, 1], [32, 15], [25, 24, 1], [31, 30], [40, 28], [47, 25]])), { pal: PAL.leather, h: dome(6), base: 2, ...hide, shade: stitched });
    for (const [x, y] of [[32, 23], [40, 21]]) f.stud(s ? 128 - x : x, y, 1.9, PAL.iron);
    f.add(q(curve([[29, 88, 1], [47, 88, 1], [48, 102], [38, 108], [29, 102]])), { pal: PAL.leather, h: dome(6), base: 3, ...hide, shade: stitched });
    f.stud(s ? 90 : 38, 97, 2, PAL.gold);
  }
  for (let i = 0; i < 4; i++) for (const s of [0, 1]) line3(f, line(s, [[56, 44 + i * 8], [64, 48 + i * 8], [72, 52 + i * 8]]), 1.3, CREAM, { drop: 1 });
  for (let i = 0; i < 5; i++) for (const x of [55, 73]) f.stud(x, 44 + i * 8, 1.6, PAL.iron);
  f.add(curve(both([[64, 76], [44, 74], [21, 75], [20, 84], [44, 85], [64, 86]])), { pal: PAL.leather, h: dome(5), base: 2, ...hide, shade: stitched });
  buckle(f, 64, 81, 8, 7);
  for (const x of [34, 42, 86, 94]) f.stud(x, 80, 1.5, PAL.gold);
  return f.g;
};

const mail = (k) => ({ gain: 3.6, shade: (x, y) => { const r = Math.floor(y / 4), u = ((x + (r % 2) * 2.5) % 5) - 2.5, v = (y % 4) - 2, d = Math.hypot(u, v); return d > 2.1 ? -1.7 : d > 1.1 ? (u + v < 0 ? 1.4 : 0) : -1; }, ...k });
function chainmail() {
  const f = scene('common', '#ccd4ec', 0.2);
  for (const s of [0, 1]) {
    const q = side(s);
    f.add(q(curve([[44, 22, 1], [30, 27], [16, 46], [5, 66, 1], [14, 76], [26, 78, 1], [34, 64], [42, 56, 1]])), { pal: PAL.iron, h: dome(13), ...mail() });
    f.add(q(curve([[4, 64, 1], [13, 70], [28, 74, 1], [26, 82, 1], [12, 79], [2, 70, 1]])), { pal: PAL.leather, h: dome(4), ...hide, shade: stitched });
  }
  const pts = [[64, 24], [50, 22], [38, 24], [35, 44], [36, 64], [30, 86], [28, 112, 1]];
  for (let i = 0; i < 4; i++) pts.push([33 + i * 9, 119, 1], [37.5 + i * 9, 113, 1]);
  f.add(curve(both(pts.slice(0, -1).concat([[64, 117, 1]]))), { pal: PAL.iron, h: dome(18), ...mail() });
  f.add(curve(both([[64, 26], [54, 22], [46, 20], [40, 24], [48, 38], [64, 54, 1]])), { pal: PAL.leather, h: dome(6), ...hide, shade: stitched });
  f.add(curve(both([[64, 24], [56, 22], [50, 24], [56, 33], [64, 42, 1]])), { pal: PAL.dark, h: dome(5), base: 1, drop: 0 });
  f.add(curve(both([[64, 72], [46, 70], [34, 70], [33, 79], [46, 81], [64, 83]])), { pal: PAL.leather, h: dome(5), ...hide, shade: stitched });
  line3(f, [[78, 80], [83, 92], [80, 104]], 3, PAL.leather, { ...hide });
  buckle(f, 64, 77, 8, 7);
  f.add(curve([[84, 76, 1], [100, 76, 1], [101, 92], [92, 97], [83, 91]]), { pal: PAL.leather, h: dome(6), ...hide, shade: stitched });
  f.stud(92, 85, 2.2, PAL.gold);
  return f.g;
}

const ironplate = () => cuirass({ tier: 'rare', halo: '#b4d4f8', main: PAL.steel, trim: PAL.gold,
  skin: { ...metal(1), shade: (x, y) => scratch([[46, 62, 54, 70], [80, 44, 74, 54], [18, 36, 26, 44]])(x, y) + (noise((x + y) * 0.4, (x - y) * 0.05, 1) > 0.76 ? 0.8 : 0) },
  chest: (f) => {
    line3(f, [[64, 50], [64, 84]], 1.6, PAL.steel, { spec: 2 });
    for (const s of [0, 1]) { line3(f, line(s, [[40, 46], [46, 62], [60, 68]]), 1.2, PAL.steel, { spec: 2, drop: 1 }); for (const [x, y] of [[40, 40], [42, 72]]) f.stud(s ? 128 - x : x, y, 1.8, PAL.gold); }
    f.add(curve([[64, 54, 1], [72, 62], [64, 76, 1], [56, 62]]), { pal: PAL.blue, h: bevel(3), gain: 3.6 });
  },
  over: (f) => sparks(f, [[20, 27, 4], [50, 50, 3], [104, 22, 2], [112, 104, 3]], '#cfe4ff') });

const crimson = () => cuirass({ tier: 'superrare', halo: '#ff9880', main: PAL.red, trim: PAL.gold, legs: PAL.red, skin: metal(3, 0.7),
  behind: (f) => { for (const s of [0, 1]) for (const [a, b, c, d, w] of [[22, 36, 4, 4, 9], [34, 32, 24, 2, 7]]) f.add(line(s, [[a, b], [c, d]]), { line: (t) => w * (1 - t * 0.94), pal: PAL.dark, h: dome(7), spec: 2, gain: 4.2 }); },
  chest: (f) => {
    for (const s of [0, 1]) for (let i = 0; i < 3; i++) f.add(side(s)(curve([[62, 62 + i * 8, 1], [48, 56 + i * 8], [39, 50 + i * 9, 1], [43, 62 + i * 8], [62, 70 + i * 8, 1]])), { pal: PAL.dark, h: dome(4), spec: 2, gain: 4 });
    f.add(curve(both([[64, 44, 1], [55, 54], [57, 68], [64, 80, 1]])), { pal: PAL.gold, h: dome(5), spec: 2 });
    gem(f, [[64, 49], [69, 56], [69, 65], [64, 73], [59, 65], [59, 56]], PAL.amber, 64, 61);
  },
  over: (f) => { f.glow(64, 61, 15, '#ffb040', 0.35); sparks(f, [[14, 34, 3], [66, 54, 3], [110, 100, 4], [116, 60, 2]], '#ffc0a0'); } });

const facets = { h: bevel(3, 1), gain: 3.8, spec: 1.6, shade: (x, y) => { const a = ((x * 0.8 + y * 0.6) % 21 + 21) % 21, b = ((x * 0.7 - y * 0.75) % 17 + 17) % 17; return (a < 8 ? 1 : a < 9 ? 2 : 0) + (b < 6 ? -1 : b < 7 ? 1 : 0); }, tex: null };
const crystal = () => {
  const V = PAL.violet, B = PAL.blue;
  const shard = (f, p, x0, y0, x1, y1, w) => { const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L * w, ny = (x1 - x0) / L * w, mx = x0 + (x1 - x0) * 0.66, my = y0 + (y1 - y0) * 0.66; const A = [x0 - nx * 0.6, y0 - ny * 0.6], C = [mx - nx, my - ny], T = [x1, y1], D = [mx + nx, my + ny], E = [x0 + nx * 0.6, y0 + ny * 0.6], k = Math.sign(-(nx + ny)) || 1;
    f.add([A, C, T, D, E], { pal: p, h: () => 0, raw: 1, paint: (x, y) => { const v = (x - x0) * nx + (y - y0) * ny, t = ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / L / L, q = v / w / w * k; return p[t > 0.66 ? (q > 0 ? 6 : 4) : q > 0.35 ? 5 : q > -0.1 ? 4 : q > -0.5 ? 3 : 2]; } }); };
  return cuirass({ tier: 'superrare', halo: '#a8d0ff', main: B, legs: V, arms: B, trim: SILVER, skin: facets,
    behind: (f) => { for (const s of [0, 1]) for (const [a, b, c, d, w, p] of [[20, 40, 2, 14, 7, V], [26, 36, 14, 2, 7, B], [36, 34, 32, 4, 6, V]]) { const [P0, P1] = line(s, [[a, b], [c, d]]); shard(f, p, P0[0], P0[1], P1[0], P1[1], w); } },
    chest: (f) => { for (const s of [0, 1]) { const q = line(s, [[60, 74], [42, 50]]); shard(f, V, q[0][0], q[0][1], q[1][0], q[1][1], 5); } shard(f, B, 64, 82, 64, 46, 8); },
    over: (f) => sparks(f, [[64, 52, 4], [22, 30, 3], [104, 40, 3], [44, 104, 2], [116, 100, 3]], '#b8dcff') });
};

const aurora = () => {
  const A = ['#8cf4c4', '#94e4fa', '#c0b0ff', '#ffb4e4'];
  return cuirass({ tier: 'divine', halo: '#c8fff0', main: SILVER, trim: PAL.gold, legs: SILVER, skin: metal(5, 0.5),
    behind: (f) => { wing(f, SILVER, 4, 30, 34, 36, { a: -2.5, step: 0.16, gap: 8, fall: 3, w: 6 }); },
    chest: (f, M, T) => {
      f.add(curve(both([[64, 92], [46, 90], [38, 104], [36, 122, 1], [44, 117], [52, 125], [58, 118], [64, 126, 1]])), { pal: TEAL, h: dome(12), gain: 3.4, tex: fold(20, 2.6, 20), paint: (x, y, d, t) => mix(mix(A[Math.max(0, Math.min(3, Math.floor((y - 92 + Math.sin(x * 0.2) * 4) / 8)))], '#ffffff', Math.max(0, t - 3) * 0.2), '#1c2050', Math.max(0, 3 - t) * 0.17) });
      for (const s of [0, 1]) line3(f, line(s, [[42, 44], [46, 60], [58, 70], [54, 78]]), 1.3, T, { spec: 2, drop: 1 });
      const S = Array.from({ length: 8 }, (_, i) => { const r = i % 2 ? 4 : i % 4 ? 11 : 16, a = i * Math.PI / 4 - Math.PI / 2; return [64 + Math.cos(a) * r, 64 + Math.sin(a) * r]; });
      f.glow(64, 64, 20, '#80ffe0', 0.4);
      f.add(S, { pal: TEAL, h: bevel(4, 1), base: 4, spec: 2 });
    },
    over: (f) => sparks(f, [[64, 58, 3], [12, 62, 4], [112, 70, 3], [108, 112, 3], [20, 108, 2], [66, 8, 3]], '#a0ffe8') });
};

const frost = () => cuirass({ tier: 'superrare', halo: '#b0e4ff', main: PAL.ice, arms: PAL.ice, legs: PAL.blue, trim: SILVER,
  skin: { ...metal(7, 1.6), shade: (x, y) => (noise((x + y) * 0.3, (x - y) * 0.04, 2) > 0.68 ? 1.2 : 0) },
  behind: (f) => { for (const s of [0, 1]) for (const [a, b, c, d, w] of [[16, 34, 6, 8, 5], [26, 30, 20, 2, 6], [36, 30, 36, 8, 4]]) f.add(line(s, [[a, b], [c, d]]), { line: (t) => w * (1 - t * 0.92), pal: PAL.ice, h: dome(5), base: 4, spec: 2 }); },
  chest: (f) => { f.glow(64, 64, 20, '#e0faff', 0.5); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6, c = Math.cos(a), n = Math.sin(a); f.add([[64, 64], [64 + c * 14, 64 + n * 14]], { line: 1.3, pal: SILVER, base: 5, h: dome(2), ink: '#28508c', drop: 0 }); for (const k of [-0.7, 0.7]) f.add([[64 + c * 8, 64 + n * 8], [64 + c * 8 + Math.cos(a + k) * 5, 64 + n * 8 + Math.sin(a + k) * 5]], { line: 1, pal: SILVER, base: 5, h: dome(2), ink: null, drop: 0 }); } },
  over: (f) => { for (const s of [0, 1]) for (const [x, y, l] of [[8, 68, 12], [15, 71, 17], [23, 72, 13], [31, 70, 9], [30, 124, 0], [44, 95, 12], [52, 97, 9]]) if (l) f.add(line(s, [[x, y], [x, y + l]]), { line: (t) => 2.6 * (1 - t * 0.9), pal: PAL.ice, h: dome(3), base: 5, spec: 2, drop: 1 }); sparks(f, [[24, 26, 4], [108, 46, 3], [112, 108, 3], [14, 100, 2]], '#a8e0ff'); } });

const hunter = () => {
  const f = scene('rare', '#c8e8b8', 0.24);
  const LE = PAL.leather;
  for (const s of [0, 1]) f.add(side(s)(curve([[42, 28, 1], [26, 34], [18, 54], [15, 74, 1], [26, 80], [36, 76, 1], [44, 54, 1]])), { pal: GREEN, h: dome(12), gain: 3.7, tex: (x, y) => Math.sin(y * 0.5 + Math.sin(x * 0.2)) * 1 });
  for (const s of [0, 1]) { f.add(side(s)(curve([[14, 66, 1], [26, 72], [38, 68, 1], [37, 82, 1], [26, 86], [12, 80, 1]])), { pal: LE, h: dome(5), ...hide, shade: stitched }); for (let i = 0; i < 2; i++) line3(f, line(s, [[17, 72 + i * 6], [26, 76 + i * 6], [34, 72 + i * 6]]), 1, CREAM, { drop: 0 }); }
  f.add(curve(both([[64, 30], [48, 28], [38, 32], [40, 54], [38, 74], [30, 100], [26, 114, 1], [34, 110], [40, 119, 1], [48, 111], [54, 121, 1], [64, 113]])), { pal: LE, h: dome(15), ...hide, tex: (x, y) => fold(15, 2, 12)(x, y) * (y > 72 ? 1 : 0.2) + (noise(x * 0.34, y * 0.34, 3) - 0.5) * 1.3, shade: stitched });
  line3(f, [[64, 46], [63, 62], [64, 74]], 0.9, PAL.dark, { drop: 0 });
  for (let i = 0; i < 3; i++) line3(f, [[58, 52 + i * 7], [70, 55 + i * 7]], 1.2, CREAM, { drop: 1 });
  line3(f, [[38, 42], [60, 62], [88, 80]], 4, GREEN, { tex: (x, y) => Math.cos((x + y) * 0.9) * 0.6 });
  for (const [x, y] of [[48, 48], [58, 57], [68, 65], [78, 71]]) f.add(curve([[x - 3, y - 6], [x + 3, y - 7], [x + 2, y + 2], [x - 1, y + 9, 1], [x - 4, y + 1]]), { pal: PAL.bone, h: dome(4), spec: 1 });
  f.add(curve(both([[64, 74], [48, 72], [37, 73], [36, 82], [48, 84], [64, 86]])), { pal: PAL.dark, h: dome(5), ...hide, shade: stitched });
  buckle(f, 64, 79, 8, 7);
  for (let i = 0; i < 2; i++) for (const s of [0, 1]) for (let k = 0; k < 9 - i * 2; k++) { const t = k / (8 - i * 2), x = 30 + 34 * t, y = 32 + i * -7 + Math.sin(t * 1.57) * 14, a = 1.57 + (1 - t) * 0.9, l = 14 - i; f.add(side(s)(curve([[x - 4, y - 4], [x + 4, y - 4], [x + Math.cos(a) * l + 2, y + Math.sin(a) * l - 3], [x + Math.cos(a) * l, y + Math.sin(a) * l, 1], [x + Math.cos(a) * l - 4, y + Math.sin(a) * l - 5]])), { pal: PAL.bone, h: dome(4), base: 3, drop: 1, tex: (px, py) => Math.sin(px * 1.3) * 0.5 }); }
  f.add(curve(both([[64, 20], [52, 20], [44, 26], [52, 34], [64, 38]])), { pal: PAL.dark, h: dome(5), base: 1, drop: 0 });
  sparks(f, [[108, 24, 3], [112, 100, 3]], '#c8f0b0');
  return f.g;
};

const apprentice = () => robe({ tier: 'common', halo: '#d4d8ec', main: CREAM, trim: CREAM, hem: false, low: 108,
  front: (f) => {
    f.add(curve(both([[64, 46], [50, 44, 1], [48, 66], [37, 72], [33, 96], [34, 117, 1], [64, 121]])), { pal: PAL.leather, h: dome(12), ...hide, shade: (x, y, d) => stitched(x, y, d) + (noise(x * 0.1, y * 0.1, 5) > 0.68 ? -1 : 0) });
    for (const s of [0, 1]) line3(f, line(s, [[52, 47], [48, 34], [46, 24]]), 2.8, PAL.leather, { ...hide });
    for (const x of [52, 76]) f.stud(x, 48, 2.4, PAL.gold);
    line3(f, [[78, 90], [84, 68]], 2, PAL.wood);
    f.add([[75, 62], [92, 66], [90, 74], [73, 70]], { pal: PAL.iron, h: bevel(2.4), ...metal(2) });
    line3(f, [[48, 92], [46, 72]], 1.6, PAL.iron, { spec: 2 });
    f.add(curve([[41, 84, 1], [87, 84, 1], [85, 102], [64, 107], [43, 102]]), { pal: PAL.leather, h: dome(7), base: 2, ...hide, shade: stitched });
    line3(f, [[64, 85], [64, 105]], 0.8, PAL.dark, { drop: 0 });
  }, belt: null, over: (f) => { for (const [x, y, r] of [[46, 112, 3.4], [80, 58, 2.6]]) f.add(circle(x, y, r), { pal: PAL.dark, h: () => 0, base: 1, ink: null, drop: 0 }); } });

const traveler = () => robe({ tier: 'common', halo: '#d4e4cc', main: GREEN, trim: PAL.leather, hood: PAL.leather, belt: PAL.leather, low: 114,
  front: (f) => { f.add(curve([[92, 92, 1], [102, 90, 1], [104, 102], [95, 103]]), { pal: GREEN, h: dome(4), base: 4, shade: stitched }); },
  over: (f) => {
    f.add(curve(both([[64, 46], [50, 40], [34, 36], [32, 44], [46, 52], [64, 64, 1]])), { pal: PAL.leather, h: dome(6), ...hide, shade: stitched });
    f.add(circle(64, 50, 5), { pal: PAL.gold, h: dome(4), spec: 2 }); f.stud(64, 50, 2, PAL.green || GREEN);
    buckle(f, 64, 67, 7, 6);
    line3(f, [[36, 44], [60, 66], [84, 84]], 2.2, PAL.leather, { ...hide });
    f.add(curve([[74, 76, 1], [98, 76, 1], [100, 92], [88, 99], [73, 94]]), { pal: PAL.leather, h: dome(8), ...hide, shade: stitched });
    f.add(curve([[73, 74, 1], [99, 74, 1], [97, 85], [86, 89], [75, 85]]), { pal: PAL.leather, h: dome(5), base: 4, ...hide, shade: stitched });
    f.stud(86, 85, 2.4, PAL.gold);
  } });

const priest = () => robe({ tier: 'superrare', halo: '#fff0c8', main: SILVER, trim: PAL.gold,
  front: (f) => {
    for (const s of [0, 1]) {
      f.add(side(s)(curve([[46, 30, 1], [57, 36, 1], [59, 70], [58, 100, 1], [51, 110, 1], [43, 102, 1], [46, 66]])), { pal: PAL.blue, h: dome(6), gain: 3.7, tex: (x) => Math.sin(x * 0.7) * 0.8, shade: (x, y, d) => (d > 1.4 && d < 2.6 ? 1.6 : 0) });
      const x = s ? 76.5 : 51.5;
      f.add([[x, 84], [x, 99]], { line: 1.3, pal: PAL.gold, h: dome(2), spec: 2, drop: 1 }); f.add([[x - 5, 89], [x + 5, 89]], { line: 1.3, pal: PAL.gold, h: dome(2), spec: 2, drop: 1 });
      for (const y of [72, 64]) f.stud(x, y, 1.7, PAL.gold);
    }
  },
  over: (f) => {
    collar(f, SILVER, { pts: [[64, 48, 1], [54, 38], [48, 24], [41, 21, 1], [40, 32], [50, 44], [62, 54, 1]] });
    for (const s of [0, 1]) line3(f, line(s, [[42, 30], [46, 46], [64, 58]]), 1.2, PAL.gold, { spec: 2, tex: (x, y, d, t) => Math.cos(t * 70) * 0.9 });
    const S = Array.from({ length: 8 }, (_, i) => { const r = i % 2 ? 3.6 : 11, a = i * Math.PI / 4 - Math.PI / 2; return [64 + Math.cos(a) * r, 66 + Math.sin(a) * r]; });
    f.glow(64, 66, 18, '#ffe890', 0.5);
    f.add(S, { pal: PAL.gold, h: bevel(4, 1), base: 4, spec: 2 }); f.stud(64, 66, 2.8, PAL.blue);
    sparks(f, [[64, 62, 3], [20, 26, 4], [110, 34, 3], [112, 110, 3], [14, 112, 2]], '#ffe8a0');
  } });

const noble = () => robe({ tier: 'superrare', halo: '#b8ffd8', main: TEAL, trim: PAL.gold, sleeve: TEAL,
  front: (f) => {
    f.add(curve(both([[64, 30], [53, 30], [54, 60], [52, 92], [55, 104, 1], [64, 98, 1]])), { pal: CREAM, h: dome(9), gain: 3.5, tex: (x, y) => Math.sin(x * 0.5) * 0.4, shade: (x, y) => (Math.round(x + y) % 9 === 0 || Math.round(x - y + 200) % 9 === 0 ? -0.8 : 0) });
    for (let i = 0; i < 4; i++) f.stud(64, 62 + i * 9, 1.8, PAL.gold);
    for (const s of [0, 1]) {
      f.add(side(s)(curve([[53, 32, 1], [56, 60], [54, 92], [46, 119, 1], [42, 119, 1], [50, 90], [52, 60], [49, 34, 1]])), { pal: PAL.gold, h: dome(2.4), spec: 2, tex: (x, y) => Math.cos(y * 0.8) * 0.5 });
      for (let i = 0; i < 3; i++) { const x = s ? 82 : 46, y = 66 + i * 10; line3(f, line(s, [[40, y], [50, y]]), 1, PAL.gold, { spec: 2, drop: 1 }); f.stud(x, y, 2.4, PAL.gold); }
      f.add(side(s)(curve([[33, 94, 1], [43, 92, 1], [42, 97, 1], [32, 99, 1]])), { pal: TEAL, h: dome(3), base: 4 });
    }
  },
  over: (f) => {
    f.add(curve(both([[64, 34], [58, 36], [56, 44], [54, 54], [64, 62, 1]])), { pal: SILVER, h: dome(6), base: 4, tex: (x, y) => Math.sin(y * 1.1 + Math.abs(x - 64) * 0.3) * 1.3 });
    collar(f, PAL.amber, { tex: (x, y) => Math.sin(x * 1.1 + Math.sin(y * 0.9) * 1.4) * 0.9, pts: [[60, 66, 1], [51, 46], [47, 26], [36, 16, 1], [28, 30], [38, 50], [54, 68, 1]] });
    gem(f, circle(64, 42, 4.6, 4.6, 6), PAL.red, 64, 42);
    for (const s of [0, 1]) for (let i = 0; i < 4; i++) line3(f, line(s, [[28 + i * 3, 37 - i], [26 + i * 3, 44 - i]]), 1.1, PAL.gold, { spec: 2, drop: 1 });
    sparks(f, [[18, 22, 3], [108, 26, 4], [114, 106, 3]], '#a8ffd8');
  } });

const gown = () => {
  const A = ['#9cf8d0', '#94e4fa', '#c0b0ff', '#ffb4e4', '#ffd4ec'];
  const tintA = (c, t) => mix(mix(c, '#ffffff', Math.max(0, t - 3) * 0.22), '#28205c', Math.max(0, 3 - t) * 0.17);
  const band = (y0, h) => (x, y, d, t) => tintA(A[Math.max(0, Math.min(4, Math.floor((y - y0 + Math.sin(x * 0.16) * 4) / h)))], t);
  const f = scene('divine', '#d4fff0', 0.3);
  for (const s of [0, 1]) f.add(side(s)(curve([[44, 32, 1], [30, 38], [14, 62], [2, 92, 1], [12, 92], [22, 100, 1], [34, 78], [45, 56, 1]])), { pal: SILVER, h: dome(12), gain: 3.5, tex: (x, y) => Math.sin(((s ? 128 - x : x) * 0.86 + y * 0.5) * 0.5) * 1.5, paint: band(36, 13) });
  for (let i = 2; i >= 0; i--) { const y = 72 + i * 17, w = 26 + i * 12, pts = [[64, 62], [48, 62], [64 - w * 0.7, y]]; for (let k = 0; k <= 6; k++) pts.push([64 - w + k * w / 6, y + 15 + (k % 2 ? 0 : 7) - (6 - k) * 0.4]); f.add(curve(both(pts)), { pal: SILVER, h: dome(12), gain: 3.5, tex: fold(19, 2.4, 30), paint: (x, yy, d, t) => tintA(d < 2.2 ? '#ffffff' : A[i + (d > 14 ? 0 : 1)], t) }); }
  f.add(curve(both([[64, 38, 1], [52, 32], [44, 30], [44, 46], [50, 64], [64, 68]])), { pal: SILVER, h: dome(12), gain: 3.5, base: 4 });
  for (const s of [0, 1]) { line3(f, line(s, [[46, 40], [54, 50], [62, 62]]), 1, PAL.gold, { spec: 2, drop: 1 }); f.add(side(s)(curve([[64, 52, 1], [53, 42], [46, 28], [39, 26, 1], [40, 36], [50, 48], [62, 58, 1]])), { pal: PAL.gold, h: dome(4), spec: 2 }); }
  f.add(curve(both([[64, 64], [50, 61], [48, 68], [64, 72]])), { pal: PAL.gold, h: dome(4), spec: 2, tex: (x) => Math.cos(x * 0.9) * 0.7 });
  f.add(circle(64, 53, 6), { pal: PAL.gold, h: dome(3), spec: 2 }); gem(f, circle(64, 53, 4.4, 4.4, 8), TEAL, 64, 53);
  line3(f, [[66, 70], [74, 84], [70, 98]], (t) => 2 + t, PAL.gold, { tex: (x, y) => Math.cos(x) * 0.5 });
  sparks(f, [[30, 20, 4], [100, 18, 3], [64, 14, 3], [14, 112, 3], [114, 112, 3], [50, 94, 2], [86, 110, 2], [20, 72, 2]], '#b0fff0');
  return f.g;
};

const raincoat = () => robe({ tier: 'rare', halo: '#ffe8a0', main: SUN, trim: SUN, hood: SUN, low: 112, sleeve: SUN,
  front: (f) => {
    line3(f, [[64, 44], [63, 80], [64, 114]], 1, PAL.leather, { drop: 0, base: 1 });
    for (const s of [0, 1]) f.add(side(s)(curve([[38, 84, 1], [54, 82, 1], [54, 88, 1], [37, 91, 1]])), { pal: SUN, h: dome(4), base: 4, shade: stitched });
    for (let i = 0; i < 3; i++) { const y = 58 + i * 17; line3(f, [[54, y], [74, y]], 1, CREAM, { drop: 1 }); line3(f, [[59, y], [69, y]], 2.4, PAL.wood); }
  },
  over: (f) => {
    for (const [x, y, l] of [[12, 30, 8], [22, 14, 7], [108, 20, 8], [118, 44, 7], [116, 100, 8], [8, 108, 7], [44, 64, 5], [82, 74, 5], [90, 40, 4]]) f.add([[x, y], [x - 2, y + l]], { line: (t) => 0.5 + t * 1.2, pal: PAL.blue, base: 5, h: dome(2), ink: '#2c54a0', drop: 0 });
    for (const [x, y] of [[50, 14], [44, 22], [34, 46]]) f.dot(x, y, '#ffffff');
  } });

const towershield = () => {
  const f = scene('superrare', '#d8b8ff', 0.3);
  const o = curve(both([[64, 4], [46, 6], [32, 14], [30, 30], [30, 100], [34, 115], [48, 123], [64, 125]])), i = curve(both([[64, 15], [50, 17], [42, 23], [41, 36], [41, 96], [44, 107], [52, 112], [64, 114]]));
  f.add(o, { pal: PAL.steel, h: dome(7), ...metal(2, 1.3) });
  f.add(i, { pal: PAL.violet, h: bevel(3, -0.9), drop: 0, gain: 3.6, tex: (x, y, d) => (d > 4 ? Math.sin((x + y) * 0.42) * Math.sin((x - y) * 0.42) * 1.5 : 0) + scratch([[48, 82, 58, 94], [78, 24, 84, 36]])(x, y), shade: (x, y, d) => (64 - x) * 0.02 - (d < 4 ? 0.8 : 0) });
  for (const y of [32, 92]) { f.add([[26, y - 6], [102, y - 6], [102, y + 6], [26, y + 6]], { pal: PAL.iron, h: (d) => Math.min(d, 2.4) - (d > 4 ? 0.8 : 0), ...metal(5) }); for (const x of [33, 48, 64, 80, 95]) f.stud(x, y, 2.5, PAL.gold); }
  f.glow(64, 62, 24, '#ffd880', 0.3);
  f.add(curve(both([[64, 42, 1], [56, 46], [46, 46, 1], [46, 60], [52, 72], [64, 83, 1]])), { pal: PAL.gold, h: (d) => Math.min(d, 3) * 1.1, spec: 2, gain: 4 });
  f.add(curve(both([[64, 49, 1], [58, 51], [52, 52, 1], [52, 60], [56, 68], [64, 75, 1]])), { pal: PAL.violet, h: bevel(3, -0.7), base: 2, drop: 0 });
  for (const s of [0, 1]) line3(f, line(s, [[64, 72], [58, 64], [59, 56], [63, 60]]), 1.2, PAL.gold, { spec: 2, drop: 0 });
  f.stud(64, 57, 3, PAL.red);
  for (const [x, y] of [[40, 10], [88, 10], [36, 62], [92, 62], [42, 119], [86, 119]]) f.stud(x, y, 2, PAL.gold);
  sparks(f, [[44, 12, 4], [14, 30, 3], [113, 74, 4], [16, 100, 2], [110, 20, 2]], '#dcc0ff');
  return f.g;
};

const gloves = () => {
  const f = scene('superrare', '#d8b0ff', 0.3);
  for (const s of [1, 0]) {
    const dx = s ? 32 : -32, dy = s ? -8 : 8, q = (p) => p.map(([x, y, k]) => [(s ? x : 128 - x) + dx, y + dy, k]), v = (p) => (s ? q(p) : q(p).reverse());
    const V = PAL.violet, fl = { h: dome(6), gain: 3.8, tex: (x, y) => Math.sin(y * 0.55) * 0.35 };
    f.add(q([[48, 72], [38, 62], [34, 50]]), { line: (t) => 6.4 - t * 1.2, pal: V, ...fl });
    [[51, 24], [60, 17], [69, 18], [78, 26]].forEach(([x, y], i) => { f.add(q([[52 + i * 8.4, 62], [x, y + 6]]), { line: (t) => 5.4 - t * 0.9, pal: V, ...fl }); f.add(q([[x - 3.4, y + 17], [x + 4.4, y + 17]]), { line: 0.7, pal: V, base: 1, h: () => 0, ink: null, drop: 0 }); });
    f.add(v(curve([[46, 56], [58, 51], [72, 51], [83, 58], [84, 76], [78, 92, 1], [52, 92, 1], [45, 76]])), { pal: V, h: dome(13), gain: 3.7, tex: (x, y) => Math.sin(x * 0.4 + y * 0.2) * 0.4, shade: stitched });
    f.add(v(curve([[50, 84, 1], [80, 84, 1], [87, 108, 1], [65, 113], [43, 108, 1]])), { pal: PAL.dark, h: dome(9), base: 3, gain: 3.8, tex: (x) => Math.sin(x * 0.6) * 0.7, shade: stitched });
    f.add(v([[49, 82], [81, 82], [82, 89], [48, 89]]), { pal: PAL.gold, h: dome(3.4), spec: 2, tex: (x) => Math.cos(x * 0.9) * 0.6 });
    const c = q([[65, 70]])[0];
    f.add(circle(c[0], c[1], 8.4), { pal: PAL.gold, h: dome(3.4), spec: 2 }); gem(f, circle(c[0], c[1], 5.8, 5.8, 6), PAL.red, c[0], c[1]);
  }
  sparks(f, [[20, 18, 4], [64, 10, 3], [112, 112, 3], [66, 116, 2]], '#e0c0ff');
  return f.g;
};

const coat = (a) => a;
const GR = {
  brisa: { tier: 'common', halo: '#b0ffe0', coat: coat(pal('#0e2c30', '#1a5048', '#2e7c64', '#4caa80', '#7cd4a0', '#b8f4c8', '#f0fff4')), crest: PAL.ice, crest2: TEAL, metal: SILVER, gem: TEAL, beak: PAL.gold },
  pardo: { tier: 'common', halo: '#e8d0b0', coat: coat(pal('#24141a', '#46282a', '#6c4034', '#925c40', '#b88054', '#dcac7c', '#f8dcb4')), head: CREAM, crest: PAL.wood, crest2: CREAM, metal: PAL.leather, gem: PAL.green || GREEN, beak: PAL.gold },
  tempestade: { tier: 'rare', halo: '#a0d0ff', coat: coat(pal('#121830', '#202e54', '#34487c', '#4c68a0', '#7090c4', '#a4c4e8', '#e8f6ff')), crest: PAL.amber, crest2: PAL.blue, metal: PAL.steel, gem: PAL.blue, eye: PAL.ice, beak: PAL.dark,
    extra: (f) => { for (const [x, y, k] of [[110, 88, 1], [14, 14, 0.8]]) { f.glow(x, y + 8, 16, '#fff0a0', 0.4); f.add([[x + 2 * k, y - 10 * k], [x + 9 * k, y - 10 * k], [x + 4 * k, y], [x + 10 * k, y], [x - 4 * k, y + 20 * k], [x, y + 5 * k], [x - 6 * k, y + 5 * k]], { pal: PAL.amber, h: bevel(2), base: 5 }); } } },
  neve: { tier: 'rare', halo: '#e0f4ff', coat: coat(pal('#343c5c', '#5c6c8c', '#8ca0b8', '#b8ccdc', '#dce8f0', '#f4fafc', '#ffffff')), crest: PAL.ice, crest2: SILVER, metal: SILVER, gem: PAL.blue, eye: PAL.blue, beak: pal('#20283c', '#384860', '#5c7088', '#8498ac', '#acc0cc', '#d8e8ec', '#ffffff'),
    extra: (f) => { for (const [x, y] of [[116, 22], [110, 92], [8, 12], [120, 116], [100, 78]]) { f.add(circle(x, y, 2), { pal: SILVER, base: 5, h: dome(2), ink: null, drop: 0 }); } } },
  rubi: { tier: 'superrare', halo: '#ffa890', coat: PAL.red, crest: PAL.amber, crest2: PAL.fire || PAL.feather, metal: PAL.gold, gem: PAL.red, beak: PAL.dark,
    extra: (f) => gem(f, [[58, 105], [64, 109], [64, 115], [58, 120], [52, 115], [52, 109]], PAL.red, 58, 112) },
  aurora: { tier: 'divine', halo: '#d8fff4', coat: coat(pal('#2c3460', '#545c94', '#8890c0', '#b8c4e0', '#dce8f4', '#f4fcff', '#ffffff')), crest: pal('#1c3c50', '#2c6c70', '#48a890', '#7cdcb4', '#a8f8d0', '#d8fff0', '#ffffff'), crest2: pal('#3c2860', '#6c4c9c', '#a078cc', '#ccA0ec'.toLowerCase(), '#f0b8f0', '#ffe0f8', '#ffffff'), metal: PAL.gold, gem: TEAL, eye: TEAL, beak: PAL.gold,
    extra: (f) => { f.add(curve([[50, 22, 1], [47, 6, 1], [54, 13, 1], [60, 2, 1], [67, 12, 1], [75, 4, 1], [75, 20, 1], [62, 25]], true, 3), { pal: PAL.gold, h: dome(4), spec: 2 }); for (const [x, p] of [[55, TEAL], [63, PAL.violet], [70, TEAL]]) f.stud(x, 19.5, 2, p); } }
};

module.exports = {
  couraca_couro: leathervest, cota_malha: chainmail, armadura_ferro: ironplate, armadura_rubra: crimson, armadura_cristal: crystal, armadura_aurora: aurora, couraca_geada: frost, gibao_cacador: hunter,
  roupa_aprendiz: apprentice, tunica_viajante: traveler, veste_sacerdotal: priest, sobretudo_nobre: noble, veste_aurora: gown, manto_salina: raincoat,
  escudo_torre: towershield, luvas_mao_leve: gloves,
  ...Object.fromEntries(Object.entries(GR).map(([k, v]) => ['grifo_' + k, () => griffin(v)]))
};
