const { mix, PAL, hash, noise, curve, circle, flip, both, dome, bevel, forge } = require('./forge.js');

const grain = (k, s = 1) => (x, y) => (noise(x * 0.22, y * 0.22, s) - 0.5) * k;
const scratch = (list) => (x, y) => {
  for (const [a, b, c, d] of list) {
    const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v)));
    const q = Math.hypot(x - a - u * t, y - b - v * t);
    if (q < 0.7) return -1.6;
    if (Math.hypot(x - a - u * t - 1, y - b - v * t - 1) < 0.7) return 1.2;
  }
  return 0;
};

function gem(f, pts, pal, cx, cy, k = 0.52) {
  const n = pts.length, inner = pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k - 1]);
  f.add(pts, { pal, h: () => 0, raw: 1, paint: (x, y) => {
    const a = Math.atan2(y - cy, x - cx);
    let best = 0, bd = 9;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], m = Math.atan2((p[1] + q[1]) / 2 - cy, (p[0] + q[0]) / 2 - cx);
      const d = Math.abs(Math.atan2(Math.sin(a - m), Math.cos(a - m)));
      if (d < bd) { bd = d; best = m; }
    }
    const l = Math.cos(best - Math.atan2(-0.65, -0.55));
    return pal[l > 0.75 ? 5 : l > 0.25 ? 4 : l > -0.3 ? 3 : l > -0.8 ? 1 : 2];
  } });
  f.add(inner, { pal, h: () => 0, ink: pal[5], drop: 0, raw: 1, paint: (x, y) => pal[(x - cx) + (y - cy) < -2 ? 4 : (x - cx) + (y - cy) < 5 ? 3 : 2] });
}

function ironshield() {
  const f = forge();
  f.back('rare');
  f.glow(64, 60, 58, '#a8ccf0', 0.28);
  const out = curve(both([[64, 6, 1], [50, 14], [30, 17], [15, 13, 1], [14, 40], [18, 70], [34, 98], [64, 121, 1]]), true, 7);
  const inn = curve(both([[64, 19, 1], [49, 25], [36, 27], [25, 25, 1], [25, 44], [29, 66], [42, 88], [64, 107, 1]]), true, 7);
  f.add(out, { pal: PAL.steel, h: dome(8), gain: 4.4, spec: 2, tex: grain(1.1), shade: (x, y) => (noise(x * 0.5, y * 0.12, 4) > 0.74 ? -0.8 : 0) });
  f.add(inn, { pal: PAL.blue, h: bevel(3, -0.9), gain: 3.6, drop: 0,
    tex: (x, y, d) => scratch([[30, 62, 41, 70], [78, 90, 92, 76], [80, 94, 88, 86]])(x, y) + (d > 3 ? Math.sin(x * 0.8) * Math.sin(y * 0.8) * 0.38 : 0),
    shade: (x, y, d) => (64 - x) * 0.022 + (54 - y) * 0.017 - (d < 4 ? 0.9 : 0) });
  const vine = (x, y) => {
    const u = Math.abs(x - 64), s = y < 50 ? [22, 36] : [17, 74], dx = u - s[0], dy = y - s[1], r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    return r < 8.4 && (Math.abs(r - 1 - (a + Math.PI) * 1.1) < 0.8 || (r > 6.4 && r < 8 && Math.abs(a + 0.8) < 0.22));
  };
  f.add(inn, { pal: PAL.gold, h: () => 0, ink: null, drop: 0, clip: (x, y) => vine(x, y), paint: (x, y) => PAL.gold[x + y < 112 ? 5 : x + y < 136 ? 4 : 3] });
  const arm = (p) => f.add(p, { pal: PAL.steel, h: (d) => Math.min(d, 2.6) * 1.1 - (d > 4.2 ? 1.1 : 0), gain: 4, spec: 1.6, tex: grain(0.8, 3) });
  arm(both([[64, 15, 1], [57, 20, 1], [57.5, 60, 1], [58, 99, 1], [64, 111, 1]]));
  arm([[18, 47], [110, 47], [109, 61], [19, 61]]);
  for (const [x, y] of [[22, 21], [19, 36], [20, 73], [30, 90], [46, 107]]) { f.stud(x, y, 2.5, PAL.gold); f.stud(128 - x, y, 2.5, PAL.gold); }
  for (const [x, y] of [[35, 54], [93, 54], [64, 32], [64, 84]]) f.stud(x, y, 2.6, PAL.iron);
  f.add(circle(64, 54, 15), { pal: PAL.gold, h: dome(5), gain: 4.4, spec: 2, tex: (x, y) => { const a = Math.atan2(y - 54, x - 64), r = Math.hypot(x - 64, y - 54); return r > 10 ? Math.cos(a * 12) * 0.9 : 0; } });
  gem(f, circle(64, 54, 8, 8, 8), PAL.red, 64, 54);
  f.add(curve([[13, 24, 1], [18, 27], [15, 31], [12, 33, 1]]), { pal: PAL.steel, h: bevel(1), base: 1, ink: null, drop: 0 });
  f.spark(28, 17, 5, '#ffffff', '#cfe0ea');
  f.spark(61, 50, 2);
  return f.g;
}

function dragonarmor() {
  const f = forge();
  f.back('legendary');
  f.glow(64, 58, 60, '#ffd898', 0.3);
  const scale = (w, h) => {
    const R = w * 0.62;
    return (x, y) => {
      const k = Math.floor(y / h);
      for (let n = k - 1; n <= k + 1; n++) {
        const o = n % 2 ? w / 2 : 0, c = Math.round((x - 64 - o) / w) * w + 64 + o, d = Math.hypot(x - c, (y - n * h) * 0.86);
        if (d < R) return { e: R - d, u: (x - c) / R, v: (y - n * h) / R };
      }
      return { e: 0, u: 0, v: 0 };
    };
  };
  const body = scale(10, 6.5);
  const plate = (x, y) => { const q = body(x, y); return q.v * 1.6 - q.u * q.u * 1.4; };
  const shd = (x, y) => { const q = body(x, y); return (q.e < 0.9 ? -1.9 : q.e < 2.1 && q.u < 0.5 ? 1.3 : q.v < 0.15 ? -0.9 : 0) + (64 - x) * 0.012; };
  const horn = (pts, w) => f.add(curve(pts, false, 10), { line: (t) => w * (1 - t * 0.93), pal: PAL.bone, h: dome(w), gain: 4.2, tex: (x, y, d, t) => Math.cos(t * 46) * 0.5, shade: (x, y, d, t) => (t < 0.18 ? -1 : t > 0.72 ? 0.7 : 0) });
  f.add(curve(both([[64, 20], [50, 22], [42, 30], [46, 42], [64, 46]])), { pal: PAL.dark, h: dome(9), base: 2 });
  for (const s of [0, 1]) {
    const m = (p) => (s ? flip(p) : p);
    f.add(m(curve([[43, 78, 1], [30, 82], [22, 104], [27, 117], [37, 123, 1], [47, 115], [56, 84, 1]])), { pal: PAL.ice, h: dome(14), tex: plate, shade: shd, gain: 3.6 });
    f.add(m(curve([[56, 84, 1], [51, 108], [37, 123, 1], [33, 120, 1], [46, 106], [51, 84, 1]])), { pal: PAL.gold, h: dome(3), spec: 2 });
  }
  f.add(curve(both([[64, 40, 1], [48, 32], [38, 30], [32, 42], [35, 60], [41, 76], [42, 88], [64, 94]])), { pal: PAL.ice, h: dome(20), tex: plate, shade: shd, gain: 3.5 });
  for (let i = 4; i >= 0; i--) {
    const y = 45 + i * 9.4, w = 15 - i * 1.4;
    f.add(curve(both([[64, y - 3], [64 - w * 0.7, y - 4], [64 - w, y, 1], [64 - w * 0.86, y + 8], [64, y + 13]])), { pal: PAL.gold, h: dome(6), gain: 4.2, spec: 1.6, drop: 1, tex: (x, yy) => (Math.abs(x - 64) < 0.8 ? -0.8 : 0) + (noise(x * 0.9, yy * 0.3, i) - 0.5) * 0.9 });
  }
  f.add(curve(both([[64, 86], [44, 82], [37, 84], [37, 91], [46, 94], [64, 98]])), { pal: PAL.leather, h: dome(5), gain: 3.8, tex: (x, y) => (Math.abs(y - 86 - ((x - 64) / 27) ** 2 * -3) < 0.6 && x % 4 < 2 ? 0.9 : 0) });
  for (const s of [0, 1]) {
    const m = (p) => (s ? flip(p) : p);
    horn(m([[24, 34], [14, 22], [13, 12], [19, 4]]).slice()[s ? 'reverse' : 'slice'](), 6);
    horn(m([[35, 29], [29, 17], [31, 9], [37, 3]])[s ? 'reverse' : 'slice'](), 5);
    for (let k = 2; k >= 0; k--) {
      const y = 30 + k * 12, w = 20 - k * 2.5, cx = 25 - k * 1.5;
      f.add(m(curve([[cx - w * 0.86, y + 14, 1], [cx - w * 0.9, y + 3], [cx - w * 0.3, y - 6], [cx + w * 0.55, y - 5], [cx + w * 0.86, y + 7], [cx + w * 0.55, y + 16], [cx, y + 19, 1]])), { pal: PAL.ice, h: dome(11), tex: (x, yy) => plate(x, yy) * 0.8, shade: shd, gain: 3.7 });
      f.add(m(curve([[cx - w * 0.9, y + 12, 1], [cx - w * 0.3, y + 15.5], [cx, y + 16], [cx + w * 0.55, y + 13], [cx + w * 0.8, y + 8], [cx + w * 0.66, y + 15], [cx, y + 20, 1], [cx - w * 0.5, y + 18]])), { pal: PAL.gold, h: dome(2.4), spec: 2, drop: 1 });
    }
    f.stud(s ? 128 - 27 : 27, 33, 3.4, PAL.gold);
  }
  f.add(curve(both([[64, 42, 1], [52, 33], [43, 24], [39, 28], [41, 35], [52, 45], [64, 54, 1]])), { pal: PAL.gold, h: dome(4.5), spec: 2, tex: (x, y) => Math.cos(Math.abs(x - 64) * 0.9) * 0.45 });
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i + 0.5) * Math.PI / 3; f.add(curve([[64 + Math.cos(a) * 15, 55 + Math.sin(a) * 15], [64 + Math.cos(a) * 7, 55 + Math.sin(a) * 7]], false), { line: (t) => 0.6 + t * 2.6, pal: PAL.bone, h: dome(3) }); }
  f.add(circle(64, 55, 10), { pal: PAL.gold, h: dome(4), spec: 2 });
  f.add(circle(64, 55, 6.8), { pal: PAL.blue, h: dome(7), gain: 3, base: 3, drop: 0, shade: (x, y) => (Math.hypot(x - 66, y - 58) < 3 ? 1.6 : 0) + (Math.abs(x - 64) < 1 ? -2.2 : 0), paint: (x, y) => (Math.hypot(x - 61.5, y - 52) < 1.5 ? '#ffffff' : null) });
  f.add(curve(both([[64, 82], [57, 83], [55, 89], [58, 96], [64, 98]])), { pal: PAL.gold, h: bevel(2.4), spec: 2, gain: 4 });
  f.add(circle(64, 90, 3.4), { pal: PAL.blue, h: dome(4) });
  for (const [x, y, r] of [[11, 31, 4], [46, 37, 3], [113, 72, 2], [30, 96, 3]]) f.spark(x, y, r, '#ffffff', '#d8f2f4');
  return f.g;
}

function magerobe() {
  const f = forge();
  f.back('rare');
  f.glow(64, 62, 60, '#a4b4ff', 0.3);
  const fold = (cx, cy, n, k, s = 0) => (x, y) => { const a = Math.atan2(x - cx, y - cy), r = Math.hypot(x - cx, y - cy); return (Math.sin(a * n + s + Math.sin(r * 0.06) * 0.6) * k + Math.sin(a * n * 2.3 + s * 2) * k * 0.4) * Math.min(1, r / 60); };
  for (const s of [0, 1]) {
    const m = (p) => (s ? flip(p) : p);
    const sl = m(curve([[42, 29, 1], [30, 34], [20, 56], [6, 84, 1], [10, 94], [26, 101, 1], [36, 82], [46, 56, 1]]));
    f.add(sl, { pal: PAL.indigo, h: dome(13), gain: 3.7, tex: (x, y) => { const u = s ? 128 - x : x; return Math.sin((u * 0.86 + y * 0.5) * 0.52 + Math.sin(y * 0.1)) * 1.5 + Math.sin(u * 0.5 - y * 0.2) * 0.5; } });
    f.add(m(curve([[6, 84, 1], [10, 94], [26, 101, 1], [23, 91], [12, 84]])), { pal: PAL.dark, h: dome(3), base: 1, drop: 0 });
    f.add(m(curve([[10, 76, 1], [16, 84], [30, 92, 1], [26, 101, 1], [12, 94], [5, 85, 1]])), { pal: PAL.gold, h: dome(5), gain: 4, spec: 1.4, clip: (x, y) => { const u = s ? 128 - x : x; return y < 101 - (26 - u) * 0.2 && !(u > 8 && u < 24 && y > 91 + (u - 16) * 0.35); }, tex: (x, y) => Math.cos((s ? 128 - x : x) * 1.25) * 0.8 });
  }
  f.add(curve(both([[64, 24], [50, 26], [38, 31], [42, 50], [41, 66], [32, 92], [22, 117, 1], [34, 121], [48, 118], [64, 122]])), { pal: PAL.indigo, h: dome(15), gain: 3.7, tex: fold(64, 12, 17, 3.1, 0.4), shade: (x, y) => (y > 70 ? 0.2 : 0) + (64 - x) * 0.012 });
  f.add(curve(both([[64, 112], [48, 109], [34, 112], [25, 108, 1], [22, 117, 1], [34, 121], [48, 118], [64, 122]])), { pal: PAL.gold, h: dome(4), gain: 4, spec: 1.2, drop: 1, tex: (x, y) => (Math.cos(x * 0.785) > 0.3 ? 0.9 : 0), shade: (x) => Math.sin(x * 0.3) * 0.6 });
  f.add(curve(both([[64, 26, 1], [53, 30], [54, 64], [51, 90], [48, 116], [64, 119]])), { pal: PAL.blue, h: dome(7), base: 2, gain: 3.5, tex: (x, y) => Math.sin(x * 0.55 + Math.sin(y * 0.07)) * 0.9 });
  for (const s of [0, 1]) f.add((s ? flip : (p) => p)(curve([[56, 32, 1], [57, 64], [54, 90], [51, 117, 1], [48, 117, 1], [51, 90], [54, 64], [53, 32, 1]])), { pal: PAL.gold, h: dome(2), spec: 1.6, drop: 1 });
  for (const [y, k] of [[82, 0], [96, 1], [109, 2]]) {
    f.glow(64, y, 11, '#58e0ff', 0.55);
    for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) {
      const r = Math.hypot(a, b), on = k === 0 ? r < 4.6 && Math.hypot(a - 2, b + 1) > 3.7 : k === 1 ? Math.abs(a) * Math.abs(b) < 1 && r < 4.6 || (Math.abs(a) === 1 && Math.abs(b) === 1) : Math.abs(r - 3.6) < 0.5 || r < 1.2;
      if (on) f.dot(64 + a, y + b, '#d4fbff');
    }
  }
  f.add(curve(both([[64, 62], [50, 60], [40, 61], [39, 69], [50, 71], [64, 73]])), { pal: PAL.red, h: dome(5), gain: 3.8, tex: (x, y) => Math.sin(y * 1.6 + x * 0.12) * 0.7 });
  f.add(curve([[84, 70], [91, 82], [88, 97]], false), { line: (t) => 2.6 + t * 1.2, pal: PAL.red, h: dome(4), tex: (x, y, d, t, s) => Math.cos(s * 1.8) * 0.5 });
  f.add(curve([[80, 70], [82, 80], [79, 89]], false), { line: (t) => 2.4 + t, pal: PAL.red, h: dome(4) });
  for (const [x, y] of [[88, 98], [79, 90]]) { f.stud(x, y, 2.4, PAL.gold); f.add([[x - 2.6, y + 2], [x + 2.6, y + 2], [x + 3.6, y + 9], [x - 3.6, y + 9]], { pal: PAL.gold, h: dome(3), tex: (a) => (Math.round(a) % 2 ? 1 : 0), drop: 1 }); }
  f.add(curve(both([[64, 7], [50, 9], [40, 18], [37, 31], [48, 37], [64, 42]])), { pal: PAL.indigo, h: dome(10), gain: 3.6, tex: fold(64, -8, 22, 1.8) });
  f.add(curve(both([[64, 16], [54, 18], [47, 26], [51, 35], [64, 41]])), { pal: PAL.dark, h: dome(5), base: 1, gain: 2, drop: 0 });
  for (const s of [0, 1]) f.add((s ? flip : (p) => p)(curve([[64, 48, 1], [50, 41], [38, 34], [31, 35, 1], [35, 46], [47, 55], [60, 59, 1]])), { pal: PAL.gold, h: dome(5), gain: 4, spec: 1.6, tex: (x, y) => { const u = s ? 128 - x : x; return Math.cos(u * 0.9 - y * 0.5) * 0.65; } });
  f.add(circle(64, 52, 8.4), { pal: PAL.gold, h: dome(3.6), spec: 2 });
  gem(f, circle(64, 52, 5.8, 5.8, 8), PAL.violet, 64, 52);
  for (const s of [0, 1]) for (const [x, y] of [[32, 48], [27, 62], [40, 98], [33, 104]]) f.spark(s ? 128 - x : x, y, 1, '#a8b8ff');
  for (const [x, y, r] of [[17, 30, 4], [110, 24, 3], [113, 110, 3], [12, 112, 2]]) f.spark(x, y, r, '#e8fcff', '#58c8f0');
  return f.g;
}

function rubyring() {
  const f = forge();
  f.back('rare');
  f.glow(64, 42, 56, '#ff7a70', 0.42);
  const ring = [...circle(64, 84, 34, 34, 64)];
  const hole = circle(64, 84, 23, 23, 64);
  const cut = (x, y) => Math.hypot(x - 64, y - 84) > 23.5;
  f.add(circle(64, 84, 27, 28), { pal: PAL.gold, h: (d) => -dome(5)(d), base: 2, clip: (x, y) => cut(x, y - 4), drop: 0 });
  f.add(ring, { pal: PAL.gold, clip: cut, gain: 4, spec: 2.4,
    h: (d) => { const t = (d - 5.3) / 5.3; return Math.abs(t) < 1 ? 5.5 * Math.sqrt(1 - t * t) : 0; },
    tex: (x, y, d) => { const a = Math.atan2(y - 84, x - 64); return d > 3 && d < 7.6 ? Math.max(0, Math.cos(a * 22 + (d - 5) * 0.9)) * 1.3 - 0.5 : d > 2 && d < 3.1 ? -1 : 0; } });
  for (let t = 0; t < 400; t++) { const a = t / 400 * 2 * Math.PI, x = Math.round(64 + Math.cos(a) * 23.3), y = Math.round(84 + Math.sin(a) * 23.3); f.dot(x, y, '#2a1024'); }
  for (const s of [0, 1]) {
    const m = (p) => (s ? flip(p) : p);
    f.add(m(curve([[56, 62, 1], [42, 66], [30, 78], [24, 74], [22, 62], [30, 54], [42, 54], [54, 56, 1]])), { pal: PAL.gold, h: dome(6), gain: 4.2, spec: 2 });
    f.add(curve(s ? [[92, 62], [104, 56], [110, 46], [104, 41], [99, 46]] : [[36, 62], [24, 56], [18, 46], [24, 41], [29, 46]], false), { line: (t) => 3.8 - t * 2.2, pal: PAL.gold, h: dome(4), spec: 2, gain: 4.2 });
    const q = s ? 96 : 32;
    f.add(circle(q, 65, 7), { pal: PAL.gold, h: dome(3), spec: 2, tex: (x, y) => Math.cos(Math.atan2(y - 65, x - q) * 10) * 0.6 });
    gem(f, circle(q, 65, 4.8, 4.8, 6), PAL.glass, q, 65);
  }
  f.add(curve(both([[64, 64], [50, 60], [40, 52], [46, 48], [64, 58]])), { pal: PAL.gold, h: dome(5), spec: 2 });
  const heart = curve(both([[64, 15, 1], [56, 7], [42, 6], [32, 15], [32, 29], [44, 45], [64, 63, 1]]), true, 8);
  f.add(curve(both([[64, 11, 1], [55, 3], [41, 2], [28, 13], [28, 30], [41, 48], [64, 67, 1]])), { pal: PAL.gold, h: dome(4), spec: 2, gain: 4.2, tex: (x, y) => Math.cos(Math.atan2(y - 32, x - 64) * 34) * 0.7 });
  const R = PAL.red;
  f.add(heart, { pal: R, raw: 1, h: () => 0, drop: 0, paint: (x, y, d) => {
    const u = Math.abs(x - 64), left = x < 64, a = Math.atan2(y - 28, x - 64), k = Math.floor((a + Math.PI) / (2 * Math.PI) * 14);
    if (d < 8) return R[[5, 5, 6, 5, 4, 3, 3, 2, 1, 1, 2, 1, 3, 4][(k + (d < 1.6 ? 1 : 0)) % 14]];
    if (Math.abs(d - 8) < 0.7) return R[left ? 6 : 4];
    const t = (x - 64) * 0.7 + (y - 28);
    if (y > 30 && Math.abs(u - (46 - y) * 0.5) < 0.8) return R[5];
    return R[t < -14 ? 5 : t < -4 ? 4 : t < 8 ? 3 : t < 16 ? 2 : 3];
  } });
  for (const [x, y, c] of [[43, 14, '#ffffff'], [44, 14, '#ffffff'], [43, 15, '#ffffff'], [42, 15, '#ffffff'], [41, 16, '#ffffff'], [41, 17, '#ffffff'], [42, 16, '#ffffff'], [45, 13, '#ffffff'], [76, 44, R[5]], [75, 45, R[5]], [74, 46, R[5]], [73, 47, R[5]]]) f.dot(x, y, c);
  for (const [x, y, a, b] of [[64, 10, 0, 7], [30, 20, 7, 1], [98, 20, -7, 1], [45, 50, 4, -5], [83, 50, -4, -5]]) f.add([[x, y], [x + a, y + b]], { line: (t) => 3 - t * 1.4, pal: PAL.gold, h: dome(3), spec: 2, drop: 1 });
  for (const [x, y, r] of [[36, 9, 6], [41, 108, 4], [106, 40, 3], [14, 24, 2], [112, 104, 2]]) f.spark(x, y, r, '#ffffff', '#ffc8b0');
  return f.g;
}

function supremepotion() {
  const f = forge();
  f.back('superrare');
  f.glow(64, 74, 62, '#ffcf60', 0.5);
  const body = curve(both([[64, 40, 1], [54, 41, 1], [40, 38], [22, 42], [11, 58], [16, 80], [36, 102], [64, 122, 1]]), true, 8);
  f.add(curve(both([[64, 118], [50, 112], [42, 117], [46, 124], [64, 126]])), { pal: PAL.gold, h: dome(5), spec: 2, tex: (x) => Math.cos(x * 0.8) * 0.6 });
  f.add(body, { pal: PAL.glass, h: dome(12), gain: 3, base: 3 });
  const liq = curve(both([[64, 46, 1], [52, 46], [40, 44], [26, 47], [17, 60], [21, 78], [40, 99], [64, 115, 1]]), true, 8);
  const A = PAL.amber;
  const top = (x) => 59 + Math.sin(x * 0.13) * 1.6;
  f.add(liq, { pal: A, ink: null, drop: 0, h: dome(22), gain: 2.2, clip: (x, y) => y > top(x),
    shade: (x, y, d) => { const r = Math.hypot(x - 64, (y - 80) * 1.1); return (r < 11 ? 2.2 : r < 20 ? 1.3 : r < 29 ? 0.5 : -0.3) + (d < 3 ? -1.1 : 0) + Math.sin(x * 0.18 + Math.sin(y * 0.16) * 2.2) * Math.sin(y * 0.15 + x * 0.05) * 1.15; } });
  f.add(liq, { pal: A, ink: null, drop: 0, raw: 1, h: () => 0, clip: (x, y) => y > top(x) - 3.6 && y <= top(x) + 1.4, paint: (x, y) => A[y < top(x) - 2.4 ? 3 : y > top(x) + 0.3 ? 6 : 5] });
  for (const [x, y, r] of [[38, 72, 2.6], [48, 88, 1.8], [84, 70, 3], [90, 82, 1.7], [70, 100, 2], [56, 66, 1.6], [76, 90, 1.5]]) {
    for (let t = 0; t < 40; t++) { const a = t / 40 * 6.283; f.dot(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), A[a > 2.4 && a < 5.4 ? 6 : 3]); }
  }
  const S = [[64, 71], [67, 78], [75, 79], [69, 84], [71, 92], [64, 87.5], [57, 92], [59, 84], [53, 79], [61, 78]];
  f.glow(64, 82, 17, '#fffbe0', 0.6);
  f.add(S, { pal: A, h: bevel(4, 0.9), base: 5, gain: 2.6, ink: A[1], drop: 0 });
  f.add(curve([[23, 77], [17, 66], [20, 53], [29, 47]], false), { line: (t) => 0.7 + Math.sin(t * Math.PI) * 1.7, pal: PAL.glass, ink: null, drop: 0, raw: 1, h: () => 0, paint: () => '#ffffff', alpha: 0.92 });
  f.add(curve([[27, 84], [32, 90]], false), { line: 1.1, pal: PAL.glass, ink: null, drop: 0, paint: () => '#ffffff', alpha: 0.9 });
  f.add(curve([[109, 56], [111, 68], [102, 84], [88, 97]], false), { line: (t) => 0.5 + Math.sin(t * Math.PI), pal: PAL.glass, ink: null, drop: 0, paint: () => '#fff0b8', alpha: 0.75 });
  for (const s of [0, 1]) {
    const m = (p) => (s ? flip(p).reverse() : p);
    f.add(curve(m([[50, 44], [36, 40], [20, 46], [9, 62], [14, 82], [32, 102], [52, 117]]), false), { line: 2.2, pal: PAL.gold, h: dome(2.4), spec: 2, gain: 4, tex: (x, y, d, t) => Math.cos(t * 120) * 0.5 });
    f.add(curve(m([[16, 84], [26, 82], [32, 89], [27, 94], [24, 90]]), false), { line: (t) => 2 - t, pal: PAL.gold, h: dome(2.4), spec: 2 });
    f.add(curve(m([[12, 54], [22, 52], [30, 56], [28, 62], [23, 60]]), false), { line: (t) => 2 - t, pal: PAL.gold, h: dome(2.4), spec: 2 });
    f.stud(s ? 118 : 10, 63, 3.6, PAL.red);
  }
  f.add(both([[64, 29, 1], [55, 29, 1], [54, 44, 1], [64, 44, 1]]), { pal: PAL.glass, h: dome(8), gain: 3.6, base: 3, spec: 2 });
  f.add(curve(both([[64, 39], [54, 39], [50, 42], [52, 48], [64, 50]])), { pal: PAL.gold, h: dome(4), spec: 2, tex: (x) => Math.cos(x * 1.05) * 0.8 });
  f.add(curve(both([[64, 7, 1], [60, 17, 1], [50, 10, 1], [51, 20, 1], [41, 16, 1], [47, 30, 1], [64, 33]]), true, 4), { pal: PAL.gold, h: dome(6), gain: 4, spec: 2, tex: (x, y) => grain(1.2, 9)(x, y) });
  f.add(curve(both([[64, 27], [50, 25], [46, 28], [48, 33], [64, 36]])), { pal: PAL.gold, h: dome(3.4), spec: 2, gain: 4.4 });
  for (const [x, y, p] of [[64, 31, PAL.red], [54, 30, PAL.blue], [74, 30, PAL.blue]]) gem(f, circle(x, y, 2.9, 2.9, 6), p, x, y);
  for (const [x, y] of [[64, 7], [50, 10], [78, 10], [41, 16], [87, 16]]) f.stud(x, y, 2.1, PAL.white);
  for (const [x, y, r] of [[24, 24, 5], [104, 30, 4], [110, 104, 3], [17, 106, 3], [98, 12, 2]]) f.spark(x, y, r, '#fffdf0', '#ffd468');
  return f.g;
}

function griffin(o = {}) {
  const f = forge();
  f.back(o.tier || 'legendary', o.tier ? {} : { rays: 12 });
  f.glow(62, 56, 62, o.halo || '#ffd070', o.tier ? 0.3 : 0.5);
  const quill = (x, y, a, len, w, pal, q = {}) => {
    const ux = Math.cos(a), uy = Math.sin(a), c = q.c || 0, pt = (t, s) => { const b = c * t * t * len; return [x + ux * t * len - uy * (s + b), y + uy * t * len + ux * (s + b)]; };
    f.add(curve([pt(0, -w * 0.5), pt(0.45, -w), pt(0.82, -w * 0.7), [...pt(1, 0), 1], pt(0.8, w * 0.72), pt(0.45, w), pt(0, w * 0.5)], true, 5), { pal, h: dome(w * 1.2), gain: 3.6, base: q.base, drop: 1,
      tex: (px, py) => { const dx = px - x, dy = py - y, t = (dx * ux + dy * uy) / len, s = -dx * uy + dy * ux - c * t * t * len; return Math.abs(s) < 0.6 && t < 0.86 ? 1.1 : Math.sin(t * len * 1.1 - Math.abs(s) * 1.2) * 0.4; },
      shade: (px, py) => { const t = ((px - x) * ux + (py - y) * uy) / len; return t > 0.78 ? (q.tip || 0) : t < 0.25 ? -0.8 : 0; } });
  };
  const F = o.coat || PAL.feather, W = o.crest || PAL.amber, W2 = o.crest2 || PAL.red, BEAK = o.beak || ['#1e1626', '#3a2a3c', '#5c4450', '#846468', '#b08c80', '#e0c0a4', '#fff6e4'], HEAD = o.head || F;
  for (let i = 0; i < 9; i++) quill(44 - i * 1.6, 34 + i * 8, -2.42 - i * 0.16 + (i > 5 ? -0.1 : 0), 38 - Math.abs(i - 3) * 1.8, 5.6, i % 2 ? W2 : W, { tip: 1.2, c: -0.12 });
  f.add(curve([[56, 18], [36, 30], [26, 58], [18, 92], [14, 127, 1], [100, 127, 1], [90, 104], [84, 80], [88, 50], [78, 24]]), { pal: F, h: dome(20), base: 2 });
  const rows = [[118, 22, 92, 8], [106, 22, 88, 8], [95, 25, 84, 7], [84, 27, 82, 7], [73, 29, 79, 6], [63, 31, 74, 6]];
  rows.forEach(([y, a, b, n], r) => { for (let i = 0; i < n; i++) { const t = (i + (r % 2 ? 0.5 : 0)) / (n - 0.5), x = a + (b - a) * t; quill(x, y - 8 + Math.sin(t * 3.1) * 3, 1.57 + (0.5 - t) * 0.75, 20, 5.8, F, { base: 3 + (t < 0.35 ? 1 : t > 0.8 ? -1 : 0), tip: 1 }); } });
  f.add(curve([[42, 30], [34, 46], [36, 62], [50, 70], [68, 68], [82, 62], [90, 48], [88, 32], [76, 20], [58, 18]]), { pal: HEAD, h: dome(18), base: 4, gain: 3.4, tex: (x, y) => Math.sin((x * 0.5 - y * 0.9) * 0.9 + Math.sin(x * 0.4)) * 0.8 });
  for (let i = 0; i < 7; i++) quill(37 + i * 1.5, 34 + i * 5, 2.7 - i * 0.17, 17, 4, HEAD, { base: 4, tip: 1 });
  for (let i = 0; i < 6; i++) quill(46 + i * 8, 62 + Math.sin(i * 0.6) * 4, 1.9 - i * 0.12, 15, 4.4, F, { base: 4, tip: 1 });
  f.add(curve([[54, 24], [46, 12], [34, 7], [28, 9, 1], [34, 15], [40, 28]]), { pal: F, h: dome(6), base: 3 });
  for (let i = 0; i < 5; i++) quill(70 - i * 7, 23 - (i < 3 ? i * 0.4 : -i * 0.5), -1.9 - i * 0.2, 21 - i, 4, i % 2 ? W2 : W, { tip: 1.5, c: -0.16 });
  f.add(curve([[80, 34], [92, 33], [106, 38], [115, 50], [115, 64], [110, 73, 1], [106, 62], [97, 57], [82, 58], [77, 46]]), { pal: BEAK, h: dome(11), gain: 3.8, spec: 2.2, base: 3, tex: (x, y) => Math.sin(x * 0.5 + y * 0.35) * 0.3 });
  f.add(curve([[79, 56], [92, 57], [101, 60], [102, 65], [92, 66], [80, 63]]), { pal: BEAK, h: dome(5), base: 2 });
  f.add(curve([[78, 54.5], [92, 54], [103, 58], [107, 64]], false), { line: 0.8, pal: PAL.dark, h: () => 0, ink: null, base: 0, drop: 0 });
  f.add(curve([[78, 33], [86, 32], [92, 38], [90, 50], [82, 55], [77, 48]]), { pal: PAL.amber, h: dome(5), base: 3 });
  f.add(curve([[86, 41], [91, 40], [92, 43], [87, 44]]), { pal: PAL.dark, h: dome(2), base: 0, ink: null, drop: 0 });
  f.add(curve([[58, 42, 1], [64, 37], [73, 38], [77, 45, 1], [70, 50], [62, 49]]), { pal: PAL.dark, h: () => 0, base: 0, drop: 0 });
  f.add(circle(69, 43.5, 4.6), { pal: o.eye || PAL.amber, h: dome(6), ink: null, drop: 0, base: 4, clip: (x, y) => y > 39 });
  f.add(circle(70, 43.5, 2), { pal: PAL.dark, h: () => 0, ink: null, drop: 0, base: 0 });
  f.dot(68, 41, '#ffffff'); f.dot(69, 41, '#ffffff'); f.dot(68, 42, '#ffffff'); f.dot(72, 46, '#ffe880');
  f.add(curve([[52, 37, 1], [64, 32], [76, 36], [82, 43, 1], [74, 40.5], [64, 38.5]]), { pal: HEAD, h: dome(3), base: 4, gain: 3.5 });
  const col = curve([[22, 97], [38, 106], [60, 108], [80, 103], [92, 94]], false);
  f.add(col, { line: 5.4, pal: (o.metal || PAL.gold), h: dome(5), spec: 2, gain: 4, tex: (x, y, d, t, s) => (Math.abs(s) > 3.2 ? 0.4 : Math.cos(t * 95) * 0.8) });
  for (const [x, y] of [[32, 103], [84, 101]]) f.stud(x, y, 3, o.gem || PAL.red);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; f.add([[58 + Math.cos(a) * 7, 112 + Math.sin(a) * 7], [58 + Math.cos(a) * (i % 2 ? 12 : 14.5), 112 + Math.sin(a) * (i % 2 ? 12 : 14.5)]], { line: (t) => 2.5 - t * 2.1, pal: (o.metal || PAL.gold), h: dome(2), spec: 2 }); }
  f.add(circle(58, 112, 8.4), { pal: (o.metal || PAL.gold), h: dome(4), spec: 2 });
  gem(f, circle(58, 112, 5.4, 5.4, 8), o.gem || PAL.amber, 58, 112);
  for (const [x, y, r] of [[106, 20, 4], [118, 88, 3], [12, 20, 3], [110, 112, 2], [99, 84, 1], [112, 30, 1]]) f.spark(x, y, r, '#fffbe0', o.halo || '#ffc43c');
  if (o.extra) o.extra(f, quill);
  f.spark(93, 38, 3);
  return f.g;
}

const solargriffin = () => griffin();

const DRAW = { escudo_ferro: ironshield, armadura_draconica: dragonarmor, manto_mago: magerobe, anel_rubi: rubyring, pocao_suprema: supremepotion, grifo_solar: solargriffin };
module.exports = { DRAW, griffin, tools: { grain, scratch, gem }, size: 128, ids: Object.keys(DRAW), draw: (id) => DRAW[id]() };
