const F = require('./forge.js');
const { mix, hx, noise, hash, WINE } = F;
const S = 64;
const TIER = F.TIER;
const HALO = { common: ['#c4cce4', 0.1], rare: ['#a4ccff', 0.14], superrare: ['#dcb0ff', 0.14], legendary: ['#ffd488', 0.18], divine: ['#c4fff0', 0.16] };

const now = { tier: 'common', mat: 'plain', f: null };
const use = (o) => Object.assign(now, { mat: 'plain' }, o);

const at = (a, s) => [(a + s) / 2, 63 - (a - s) / 2];
const rot = (pts) => pts.map(([a, s]) => at(a, s));
const flip = (pts) => pts.map(([a, s]) => [a, -s]);
const mirror = (pts, c) => pts.map(([a, s]) => [2 * c - a, s]);
const bend = (p0, c, p1, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
});
const star = (cx, cy, r1, r2, n, a0 = -Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => {
  const r = i % 2 ? r2 : r1, t = a0 + i * Math.PI / n;
  return [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
});
const sym = (pts, cx = 32) => [...pts.map(([x, y]) => [cx + x, y]), ...pts.slice().reverse().map(([x, y]) => [cx - x, y])];
const both = (f) => { f((p) => p.map(([x, y]) => [32 - x, y])); f((p) => p.map(([x, y]) => [32 + x, y])); };
const round = (cx, cy, rx, ry = rx, n = 26) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * 2 * Math.PI / n) * rx, cy + Math.sin(i * 2 * Math.PI / n) * ry]);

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
const glassy = ['#3c4868', '#7c90b4', '#b4c8dc', '#dcecf4', '#ffffff'];
const cord = ['#40282c', '#74483c', '#a87050', '#d0a070', '#f0cc9c'];
const AUR = ['#8cf4c4', '#94e4fa', '#c0b0ff', '#ffb4e4'];

const OWN = new Map([[P.wood, 'wood'], [P.leather, 'leather'], [P.iron, 'iron'], [P.steel, 'steel'], [P.gold, 'gold'], [P.bone, 'bone'], [P.fire, 'fire'], [glassy, 'glass'], [cord, 'rope']]);
const ramps = new Map();
const ramp = (q) => {
  const p = q.length === 5 ? q : Array.from({ length: 5 }, (_, i) => { const t = i * (q.length - 1) / 4, k = Math.min(q.length - 2, Math.floor(t)); return mix(q[k], q[k + 1], t - k); });
  if (!ramps.has(q)) ramps.set(q, [mix(p[0], '#12081c', 0.35), mix(p[0], p[1], 0.55), mix(p[1], p[2], 0.35), p[2], p[3], p[4], mix(p[4], '#ffffff', 0.65)]);
  return ramps.get(q);
};
const tint = (c, v) => (typeof c !== 'string' ? null : v === 3 ? c : v > 3 ? mix(c, '#ffffff', (v - 3) * 0.15) : mix(c, '#1c0c2c', (3 - v) * 0.2));
const big = (p) => p.map(([x, y]) => [x * 2, y * 2]);
const soft = (k, lim = 18) => (d, x, y, top) => F.dome(Math.max(2, Math.min(lim, top * 0.95)))(d) * k;
const hard = (w, lip = 0.9) => (d, x, y, top) => Math.min(d, w) * lip + F.dome(Math.max(3, Math.min(20, top)))(d) * 0.3;

function facet(x, y, z = 11) {
  const i = Math.floor(x / z), j = Math.floor(y / z);
  let a = 9e9, b = 9e9, h = 0;
  for (let v = j - 1; v <= j + 1; v++) for (let u = i - 1; u <= i + 1; u++) {
    const d = Math.hypot(x - (u + hash(u, v, 1)) * z, y - (v + hash(u, v, 2)) * z);
    if (d < a) { b = a; a = d; h = hash(u, v, 3); } else if (d < b) b = d;
  }
  return b - a < 0.9 ? 1.5 : h * 2.4 - 1.2;
}

const stitch = (x, y, d, top, k = 5) => (top > 9 && d > 2.6 && d < 3.6 ? ((x + y) % k < k * 0.6 ? 1.5 : -1) : 0);
const MAT = {
  plain: (b) => ({ h: b > 1.2 ? hard(b * 2) : soft(0.6, 8), gain: 3.9, shade: (x, y, d, t, s, top) => (top > 8 ? (64 - x) * 0.008 + (noise((x - y) * 0.22, (x + y) * 0.03, 3) > 0.74 ? 0.7 : 0) + (d > 3.4 && d < 4.3 ? -0.5 : 0) : 0) }),
  wood: (b, v) => ({ h: hard(b * 1.7), gain: 3.9, shade: (x, y, d, t, s) => {
    const a = t === null || t === undefined ? (v ? x : y) : s, c = t === null || t === undefined ? (v ? y : x) : t * 90, n = noise(a * 0.62 + noise(a * 0.1, c * 0.07, 5) * 2.4, c * 0.055, 7);
    return n > 0.7 ? -1.1 : n < 0.22 ? 0.7 : 0;
  } }),
  leather: (b) => ({ h: soft(0.62, 12), gain: 3.9, tex: (x, y) => (noise(x * 0.34, y * 0.34, 3) - 0.5) * 1.7, shade: (x, y, d, t, s, top) => stitch(x, y, d, top) + (noise(x * 0.09, y * 0.12, 8) > 0.68 ? -0.6 : 0) }),
  iron: (b) => ({ h: hard(b * 2, 1), gain: 4.2, spec: 1.2, tex: (x, y) => (noise(x * 0.2, y * 0.2, 4) - 0.5) * 1.1, shade: (x, y) => (noise((x + y) * 0.36, (x - y) * 0.06, 6) > 0.74 ? 0.7 : 0) + (noise((x - y) * 0.46, (x + y) * 0.08, 8) > 0.86 ? -0.8 : 0) + ((x * 2 + y * 3) % 47 < 1 && noise(x * 0.1, y * 0.1, 9) > 0.5 ? 1.3 : 0) }),
  steel: (b) => ({ h: hard(b * 2, 1), gain: 4.3, spec: 1.8, tex: (x, y) => (noise(x * 0.2, y * 0.2, 1) - 0.5) * 0.9, shade: (x, y) => (noise((x + y) * 0.42, (x - y) * 0.05, 4) > 0.72 ? 0.8 : 0) + (noise((x - y) * 0.5, (x + y) * 0.07, 11) > 0.84 ? -0.9 : 0) }),
  gold: (b) => ({ h: (d, x, y, top) => (top > 10 ? hard(3.4, 1)(d, x, y, top) : soft(0.85, 7)(d, x, y, top)), gain: 4.2, spec: 2, tex: (x, y, d, t, s, top) => (noise(x * 0.3, y * 0.3, 5) - 0.5) * (top > 10 ? 0.35 : 0.9), shade: (x, y, d, t, s, top) => (top > 10 ? (d > 4.6 && d < 5.6 ? -1.2 : d >= 5.6 && d < 6.4 ? 0.9 : 0) + (noise((x - y) * 0.3, (x + y) * 0.04, 2) > 0.72 ? 0.7 : 0) : 0) }),
  bone: (b) => ({ h: soft(0.8, 10), gain: 3.9, tex: (x, y) => (noise(x * 0.16, y * 0.4, 6) - 0.5) * 1.5 }),
  fire: (b) => ({ h: soft(0.6, 10), gain: 3.4, shade: (x, y, d, t, s, top) => (d > top * 0.62 ? 1.6 : d > top * 0.34 ? 0.7 : -0.4) + Math.sin(x * 0.3 + Math.sin(y * 0.2) * 2) * 0.5 }),
  glass: (b) => ({ h: soft(0.8, 12), gain: 3.4, spec: 2, base: 0.3 }),
  rope: (b) => ({ h: soft(0.8, 9), gain: 3.9, tex: (x, y, d, t, s) => (t === null || t === undefined ? Math.sin(x * 0.45 + Math.sin(y * 0.12) * 1.4) * 0.8 + (noise(x * 0.3, y * 0.3, 2) - 0.5) : Math.cos(t * 62 + s * 0.9) * 0.9) }),
  cloth: (b) => ({ h: soft(0.7, 14), gain: 3.7, tex: (x, y, d, t, s, top) => Math.min(1, top / 9) * (Math.sin(x * 0.34 + (x - 64) * (64 - y) * 0.0022 + Math.sin(y * 0.06) * 1.5) * 1.7 + Math.sin(x * 0.83 + y * 0.09) * 0.45) }),
  crystal: (b) => ({ h: hard(b * 1.6), gain: 3.6, spec: 1.4, shade: (x, y) => facet(x, y, 13) }),
  paper: (b) => ({ h: soft(0.35, 9), gain: 3.4, tex: (x, y) => (noise(x * 0.14, y * 0.14, 3) - 0.5) * 2.2, shade: (x, y, d) => (d < 4 && noise(x * 0.3, y * 0.3, 7) > 0.45 ? -0.9 : 0) + (noise(x * 0.6, y * 0.6, 4) > 0.86 ? -0.7 : 0) }),
  cloud: (b) => ({ h: soft(0.8, 20), gain: 3.4, tex: (x, y) => (noise(x * 0.16, y * 0.16, 2) - 0.5) * 5 + Math.sin(x * 0.3 + Math.sin(y * 0.24) * 2) * 0.7 }),
  orb: (b) => ({ h: soft(0.9, 30), gain: 3.5, spec: 2.4 }),
  scale: (b) => ({ h: soft(0.6, 14), gain: 3.6, shade: (x, y) => { const k = Math.floor(y / 5), u = ((x + (k % 2) * 3.5) % 7) - 3.5, v = y - k * 5 - Math.sqrt(Math.max(0, 12.3 - u * u)) * 0.9; return Math.abs(v) < 0.7 ? -1.5 : Math.abs(v + 1.2) < 0.7 ? 1 : 0; } })
};

function look(pal, b, o, tall) {
  const name = o.mat || OWN.get(pal) || now.mat, m = MAT[name](b, tall);
  const lift = o.base === undefined ? 0 : o.base - 2;
  return { pal: ramp(pal), ink: o.ink === undefined ? WINE : o.ink, ...m, base: 3 + lift + (m.base || 0) - (o.dim || 0) };
}

function board() {
  const f = F.forge();
  now.f = f;
  const part = (fn, ink) => {
    const col = Array.from({ length: F.N }, (_, y) => Array.from({ length: F.N }, (_, x) => { const u = x / 2, v = y / 2, c = fn(u + 63 - v, u - 63 + v, u, v); return typeof c === 'string' ? c : null; }));
    const o = { mask: col, pal: F.PAL.steel, paint: (x, y, d, t) => (ink ? tint(col[y][x], t) : col[y][x]), ink: ink || null, h: ink ? soft(0.55, 9) : () => 0, gain: 3.4, drop: ink ? 2 : 0 };
    f.add([], o);
  };
  part.f = f;
  return { g: f.g, part, back: () => f.back(now.tier) };
}

function start(tier) {
  now.tier = tier;
  const b = board();
  b.part.f.back(tier);
  b.part.f.glow(64, 64, 62, HALO[tier][0], HALO[tier][1]);
  return b;
}

const wrap = (o, x, y, d, t) => { const a = x / 2, b = y / 2, c = o.paint(a + 63 - b, a - 63 + b, a, b, d / 2); return c ? tint(c, t) : null; };

function shape(part, pts, pal, o = {}) {
  const b = o.bevel === undefined ? 1.5 : o.bevel, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const wide = Math.max(...xs) - Math.min(...xs), high = Math.max(...ys) - Math.min(...ys), m = look(pal, b, o, high > wide * 1.15 || Math.abs(high - wide) < 12);
  const old = m.tex;
  if (o.vein) {
    const [x0, y0, x1, y1] = o.vein.map((v) => v * 2), L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    m.shade = (x, y) => { const t = (x - x0) * ux + (y - y0) * uy, s = -(x - x0) * uy + (y - y0) * ux; return Math.abs(s) < 0.7 ? 1.5 : Math.abs((t - Math.abs(s) * 1.1) % 6) < 1 ? -0.8 : 0; };
    m.tex = null;
  }
  part.f.add(big(pts), { ...m, tex: m.tex || (o.vein ? null : old), paint: o.paint ? (x, y, d, t) => wrap(o, x, y, d, t) : null, drop: o.ink === null ? 0 : 2 });
}

function rod(part, pts, w, pal, o = {}) {
  const m = look(pal, 1.5, o), W = typeof w === 'function' ? (t) => Math.max(0.5, w(t) * 2) : w * 2;
  const flat = o.ink === null && o.paint;
  part.f.add(big(pts), { ...m, line: W, h: flat ? () => 0 : F.dome(Math.max(2, (typeof w === 'function' ? w(0.3) : w) * 2)), paint: o.paint ? (x, y, d, t, k) => { const c = o.paint(k, (t - 3) / 3, x / 2, y / 2); return c ? (flat ? c : tint(c, t)) : null; } : null, drop: o.ink === null ? 0 : 2 });
}

function ball(part, x0, y0, r, pal, ink, puff) {
  const name = OWN.get(pal), m = look(pal, 1.5, { mat: puff ? 'cloud' : r < 3 ? 'orb' : name && name !== 'fire' ? name : 'orb', ink: ink || WINE });
  part.f.add(big(round(x0, y0, r, r, 30)), { ...m, h: F.dome(r * 2), gain: r < 3 ? 4.4 : 3.6, spec: puff ? 0 : 2.2 });
  if (r > 4 && !puff) part.f.spark(Math.round(x0 * 2 - r * 0.8), Math.round(y0 * 2 - r * 0.9), 1);
}

function grip(part, a0, a1, w, pal, step) {
  const m = look(pal, 1.5, { mat: 'plain' });
  part.f.add(big(rot([[a0, -w], [a1, -w], [a1, w], [a0, w]])), { ...m, h: F.dome(w * 1.6), gain: 4, tex: null, shade: (x, y) => { const a = (x - y) / 2 + 63, s = (x + y) / 2 - 63, k = (((a + s * 0.8) % step) + step) % step / step; return k < 0.22 ? -2 : k < 0.45 ? 0.9 : 0; } });
}

function hoop(part, cx, cy, r, w, pal, o = {}) {
  const m = look(pal, 1.5, o), k = o.flat || 1, rad = (x, y) => Math.hypot(x / 2 - cx, (y / 2 - cy) / k);
  part.f.add(big(round(cx, cy, r, r * k, 60)), { ...m, ink: o.ink || WINE, rim: 1, clip: (x, y) => rad(x, y) > r - w, gain: 4.1, spec: 2,
    h: (d, x, y) => { const t = (r - rad(x, y) - w / 2) / (w / 2); return Math.abs(t) < 1 ? w * Math.sqrt(1 - t * t) : 0; },
    paint: o.paint ? (x, y, d, t) => { const c = o.paint(Math.atan2(y / 2 - cy, x / 2 - cx), rad(x, y), x / 2, y / 2); return c ? tint(c, t) : null; } : null });
}

const leaf = (part, x, y, u, v, w, pal, o = {}) => {
  const L = Math.hypot(u - x, v - y), nx = -(v - y) / L * w, ny = (u - x) / L * w, mx = x * 0.45 + u * 0.55 + (o.sag ? ny * o.sag : 0), my = y * 0.45 + v * 0.55 - (o.sag ? nx * o.sag : 0);
  shape(part, [...bend([x, y], [mx + nx, my + ny], [u, v]), ...bend([u, v], [mx - nx, my - ny], [x, y])], pal, { bevel: 1.3, base: 2, vein: [x, y, u, v], ...o });
};

function flask(part, pts, liquid, level, o = {}) {
  const f = part.f, p = big(pts), L = ramp(liquid), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  const cx = (o.cx || 32) * 2, y0 = level * 2, bot = Math.max(...ys), cy = (y0 + bot) / 2 + 2, R = Math.max(8, Math.min(Math.max(...xs) - cx, (bot - y0)) * 0.9);
  f.add(p, { pal: F.PAL.glass, h: F.dome(9), gain: 3.2, base: 3, spec: 1.5 });
  const top = (x) => y0 + Math.sin(x * 0.2) * (o.wave ? 2 : 0.9);
  const m = { pal: L, ink: null, drop: 0, inset: 3.4 };
  f.add(p, { ...m, h: soft(0.5, 16), gain: 2.4, clip: (x, y) => y > top(x), shade: (x, y, d) => {
    const r = Math.hypot(x - cx, y - cy) / R;
    return (r < 0.35 ? 1.5 : r < 0.62 ? 0.8 : r < 0.9 ? 0.1 : -0.5) + (d < 2 ? -0.9 : 0) + Math.sin(x * 0.19 + Math.sin(y * 0.17) * 2) * Math.sin(y * 0.16 + x * 0.05) * 1.1;
  } });
  f.add(p, { ...m, raw: 1, h: () => 0, clip: (x, y) => y > top(x) - 3.2 && y <= top(x) + 1.2, paint: (x, y) => L[y < top(x) - 2 ? 2 : y > top(x) ? 6 : 5] });
  for (let i = 0; i < 9; i++) {
    const x = cx + (hash(i, level, 4) - 0.5) * R * 1.7, y = y0 + 5 + hash(i, level, 5) * (bot - y0 - 12), r = 1 + hash(i, 3, 6) * 1.7;
    if (f.field(p, x, y) < 7) continue;
    for (let t = 0; t < 30; t++) { const a = t / 30 * 6.283; f.dot(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), L[a > 2.4 && a < 5.4 ? 6 : 2]); }
  }
  const [hx0, hy0, h] = o.shine || [24, 36, 8];
  f.add([[hx0 * 2, hy0 * 2], [hx0 * 2, (hy0 + h) * 2]], { line: (t) => 0.7 + Math.sin(t * Math.PI) * 1.1, pal: F.PAL.glass, ink: null, drop: 0, h: () => 0, paint: () => '#ffffff', alpha: 0.9 });
}

const SPARKS = { common: 0, rare: 2, superrare: 4, legendary: 5, divine: 7 };
function finish(id) {
  const f = now.f, c = HALO[now.tier][0], n = SPARKS[now.tier];
  let s = 0;
  const put = [];
  for (const k of id) s = (s * 31 + k.charCodeAt(0)) % 9973;
  for (let i = 0, k = 0; i < 160 && k < n; i++) {
    const x = Math.round(9 + hash(i, s, 1) * 110), y = Math.round(9 + hash(i, s, 2) * 110), r = k === 0 ? 4 : k < 3 ? 3 : 2;
    let free = put.every(([a, b]) => Math.hypot(a - x, b - y) > 20);
    for (let v = -r - 2; v <= r + 2; v++) for (let u = -r - 2; u <= r + 2; u++) if (!f.own[y + v] || f.own[y + v][x + u] !== 0) free = false;
    if (!free) continue;
    f.spark(x, y, r, '#ffffff', c);
    put.push([x, y]);
    k++;
  }
  return f.g;
}

module.exports = { S, hx, mix, WINE, TIER, use, finish, board, at, rot, flip, mirror, bend, shape, rod, ball, star, P, start, grip, sym, both, hoop, leaf, flask, round, glassy, cord, AUR, MAT, arc: require('./hd_arc.js') };
