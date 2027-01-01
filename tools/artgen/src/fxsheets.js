(function () {
  const G = window.G = window.G || {};
  const F = G.FxSheets = {};
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const eOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const eIn = (t) => clamp(t, 0, 1) * clamp(t, 0, 1);
  const bell = (t) => Math.sin(clamp(t, 0, 1) * Math.PI);
  const seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

  function hash(x, y, s) {
    let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = h ^ (h >>> 16);
    return (h >>> 0) / 4294967296;
  }
  function vnoise(x, y, s) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi, s);
    const b = hash(xi + 1, yi, s);
    const c = hash(xi, yi + 1, s);
    const d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, s) {
    return vnoise(x, y, s) * 0.55 + vnoise(x * 2.1, y * 2.1, s + 7) * 0.3 + vnoise(x * 4.3, y * 4.3, s + 13) * 0.15;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const RAMP = {
    fire: ['#2a0a10', '#7a1a14', '#c8381a', '#f0701e', '#ffb02e', '#ffe070', '#fffbe0'],
    ice: ['#0e1a3a', '#1e4a8a', '#3a8ad8', '#6ac8f0', '#b0ecff', '#f0ffff'],
    thunder: ['#2a1a08', '#8a6a10', '#e0c020', '#fff060', '#ffffe0', '#ffffff'],
    holy: ['#3a2410', '#a0701a', '#e0b84a', '#ffe08a', '#fff6d0', '#ffffff'],
    dark: ['#0a0414', '#2a0e46', '#5a1e8a', '#9a4ad8', '#d0a0ff', '#f4e0ff'],
    poison: ['#0e1a08', '#2e5a12', '#5a9a1e', '#a8e04a', '#e8ff9a'],
    heal: ['#0a2a14', '#1e7a3a', '#3ac860', '#8af0a0', '#e0fff0', '#ffffff'],
    steel: ['#141a2e', '#4a5a7a', '#a0b0d0', '#e0e8ff', '#ffffff'],
    blood: ['#2a0408', '#7a0e16', '#c82a2a', '#ff6a5a', '#ffd0c0'],
    earth: ['#1e140a', '#4a3018', '#7a5430', '#b08a50', '#e0c890'],
    smoke: ['#1a1824', '#3a3848', '#6a6878', '#a8a6b4', '#e0dee8'],
    wind: ['#0a2a1a', '#1e7a4a', '#4ac880', '#a0f0c0', '#f0fff4'],
    sand: ['#2a1a08', '#7a5420', '#c89a4a', '#f0d08a', '#fff4d0'],
    water: ['#08142a', '#1a4a8a', '#3a8ad0', '#8ad0f0', '#e8fbff'],
    crystal: ['#1a0e3a', '#4a3a9a', '#8a7ae0', '#c8b8ff', '#f8f0ff'],
    red: ['#2a0408', '#8a1010', '#e0301e', '#ff7a3a', '#ffd08a', '#fff4e0'],
    gold: ['#3a2008', '#b07010', '#f0b020', '#ffe050', '#fffbd0', '#ffffff'],
    blue: ['#0a1440', '#2a4ad0', '#5a9aff', '#a8e0ff', '#ffffff'],
    green: ['#0a2a14', '#1e7a3a', '#3ac860', '#8af0a0', '#e8fff0'],
    purple: ['#0a0414', '#3a0e5a', '#7a2ab8', '#b870ff', '#ecd8ff'],
    white: ['#2a2a3a', '#6a6a80', '#a8a8bc', '#dcdce8', '#ffffff'],
    pink: ['#2a0a1a', '#8a2a5a', '#e060a0', '#ffa8d0', '#fff0f8']
  };

  function buf(w, h) {
    const P = { w: w, h: h, v: new Float32Array(w * h), solid: new Array(w * h).fill(null) };
    P.put = function (x, y, val) {
      x |= 0; y |= 0;
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const i = y * w + x;
      if (val > P.v[i]) P.v[i] = val;
    };
    P.add = function (x, y, val) {
      x |= 0; y |= 0;
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const i = y * w + x;
      P.v[i] = Math.min(1, P.v[i] + val);
    };
    P.sub = function (x, y, val) {
      x |= 0; y |= 0;
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const i = y * w + x;
      P.v[i] = Math.max(0, P.v[i] - val);
    };
    P.pix = function (x, y, col) {
      x |= 0; y |= 0;
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      P.solid[y * w + x] = col;
    };
    P.field = function (fn) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const val = fn(x + 0.5, y + 0.5);
        if (val > 0) P.put(x, y, val);
      }
    };
    P.disc = function (cx, cy, r, val, soft, sy) {
      const ys = sy || 1;
      const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
      const y0 = Math.floor(cy - r * ys - 1), y1 = Math.ceil(cy + r * ys + 1);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) / ys);
        if (d <= r) P.put(x, y, soft ? val * (1 - Math.pow(d / Math.max(r, 0.001), soft)) : val);
      }
    };
    P.ring = function (cx, cy, r, th, val, sy) {
      const ys = sy || 1;
      const R = r + th;
      for (let y = Math.floor(cy - R * ys - 1); y <= cy + R * ys + 1; y++) for (let x = Math.floor(cx - R - 1); x <= cx + R + 1; x++) {
        const d = Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) / ys);
        const e = Math.abs(d - r);
        if (e <= th) P.put(x, y, val * (1 - 0.5 * e / Math.max(th, 0.001)));
      }
    };
    P.line = function (x0, y0, x1, y1, w0, w1, val, val1) {
      const v1 = val1 === undefined ? val : val1;
      const mw = Math.max(w0, w1) / 2 + 1;
      const minx = Math.floor(Math.min(x0, x1) - mw), maxx = Math.ceil(Math.max(x0, x1) + mw);
      const miny = Math.floor(Math.min(y0, y1) - mw), maxy = Math.ceil(Math.max(y0, y1) + mw);
      const dx = x1 - x0, dy = y1 - y0;
      const L2 = dx * dx + dy * dy || 1;
      for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
        const px = x + 0.5, py = y + 0.5;
        const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1);
        const d = Math.hypot(px - (x0 + dx * t), py - (y0 + dy * t));
        const ww = lerp(w0, w1, t) / 2;
        if (d <= ww) P.put(x, y, lerp(val, v1, t) * (1 - 0.35 * d / Math.max(ww, 0.001)));
      }
    };
    P.poly = function (pts, val, shade) {
      let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
      pts.forEach((p) => { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
      for (let y = Math.floor(miny); y <= maxy; y++) for (let x = Math.floor(minx); x <= maxx; x++) {
        const px = x + 0.5, py = y + 0.5;
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) P.put(x, y, shade ? shade(px, py) * val : val);
      }
    };
    P.mul = function (fn) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) P.v[y * w + x] *= fn(x + 0.5, y + 0.5);
    };
    return P;
  }

  function quantize(P, ramp, o, ctx, ox) {
    const cut = o.cut === undefined ? 0.12 : o.cut;
    const dith = o.dith === undefined ? 0.85 : o.dith;
    const n = ramp.length;
    const w = P.w, h = P.h;
    const idx = new Int16Array(w * h).fill(-1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const v = P.v[i];
      if (v < cut) continue;
      const f = (v - cut) / (1 - cut) * (n - (o.outline ? 1 : 0));
      const b = (B4[(y & 3) * 4 + (x & 3)] - 0.5) * dith;
      let l = Math.floor(f + b) + (o.outline ? 1 : 0);
      l = clamp(l, o.outline ? 1 : 0, n - 1);
      idx[i] = l;
    }
    const img = ctx.createImageData(w, h);
    const rgb = (c) => { const n2 = parseInt(c.slice(1), 16); return [(n2 >> 16) & 255, (n2 >> 8) & 255, n2 & 255]; };
    const cols = ramp.map(rgb);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let c = null;
      let a = 255;
      if (P.solid[i]) c = rgb(P.solid[i]);
      else if (idx[i] >= 0) c = cols[idx[i]];
      else if (o.outline) {
        const nb = (xx, yy) => xx >= 0 && yy >= 0 && xx < w && yy < h && (idx[yy * w + xx] >= 0 || P.solid[yy * w + xx]);
        if (nb(x - 1, y) || nb(x + 1, y) || nb(x, y - 1) || nb(x, y + 1)) { c = cols[0]; a = o.outlineA === undefined ? 255 : o.outlineA; }
      }
      if (!c) continue;
      const j = i * 4;
      img.data[j] = c[0]; img.data[j + 1] = c[1]; img.data[j + 2] = c[2]; img.data[j + 3] = a;
    }
    ctx.putImageData(img, ox, 0);
  }

  const defs = [];
  function def(name, w, h, n, ramp, o, fn) {
    defs.push({ name: name, w: w, h: h, n: n, ramp: ramp, o: o, fn: fn });
  }

  function slashFn(span, R, th, seed, sparks) {
    return function (P, k, i) {
      const cx = P.w * 0.42, cy = P.h * 0.5;
      const head = lerp(-2.4, 1.4, eOut(seg(k, 0, 0.55)));
      const len = lerp(span * 0.4, span, seg(k, 0, 0.35)) * (1 - seg(k, 0.6, 1) * 0.7);
      const tail = head - len;
      const fade = 1 - seg(k, 0.55, 1) * 0.75;
      P.field(function (x, y) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        let a = Math.atan2(dy, dx);
        if (a < tail - 0.5) a += TAU;
        if (a < tail || a > head) return 0;
        const u = (a - tail) / Math.max(len, 0.001);
        const t2 = th * (0.15 + 0.85 * Math.pow(u, 0.7)) * (1 - seg(k, 0.7, 1) * 0.6);
        const off = r - (R - t2 * 0.3);
        if (Math.abs(off) > t2) return 0;
        const edge = 1 - Math.abs(off) / t2;
        return fade * (0.35 + 0.65 * edge) * (0.55 + 0.45 * u) + (off > t2 * 0.2 && edge > 0.4 ? 0.2 : 0);
      });
      if (sparks) {
        const r2 = rng(seed + i * 7);
        for (let s = 0; s < 6; s++) {
          const a = lerp(tail, head, r2());
          const rr = R + (r2() - 0.3) * th * 2 + k * 8;
          P.put(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 0.9 * fade);
        }
      }
    };
  }

  def('slash', 72, 72, 6, 'steel', { outline: true, cut: 0.15 }, slashFn(2.6, 26, 6, 11, false));
  def('slash_fire', 72, 72, 6, 'fire', { outline: true }, slashFn(2.8, 26, 7, 21, true));
  def('slash_holy', 72, 72, 6, 'holy', { outline: true }, slashFn(2.8, 27, 7, 23, true));
  def('slash_dark', 72, 72, 6, 'dark', { outline: true }, slashFn(2.6, 25, 7, 31, true));
  def('slash_wind', 56, 56, 6, 'wind', { outline: true }, slashFn(2.2, 19, 5, 41, true));
  def('slash_poison', 56, 56, 6, 'poison', { outline: true }, slashFn(2.2, 19, 5, 43, true));

  def('slash_x', 64, 64, 6, 'steel', { outline: true }, function (P, k) {
    const c = 32;
    const a1 = eOut(seg(k, 0, 0.35));
    const a2 = eOut(seg(k, 0.2, 0.55));
    const fade = 1 - seg(k, 0.6, 1) * 0.8;
    const th = 5 * (1 - seg(k, 0.65, 1) * 0.6);
    const L = 26;
    if (a1 > 0) P.line(c - L, c - L, c - L + 2 * L * a1, c - L + 2 * L * a1, 1, th, 0.6 * fade, fade);
    if (a2 > 0) P.line(c + L, c - L, c + L - 2 * L * a2, c - L + 2 * L * a2, 1, th, 0.6 * fade, fade);
    if (k > 0.3) P.disc(c, c, 6 * bell(seg(k, 0.3, 0.9)), fade, 1.5);
  });

  def('claw', 56, 56, 6, 'blood', { outline: true }, function (P, k) {
    const fade = 1 - seg(k, 0.55, 1) * 0.8;
    for (let s = 0; s < 3; s++) {
      const p = eOut(seg(k, s * 0.08, 0.4 + s * 0.08));
      if (p <= 0) continue;
      const x0 = 18 + s * 9, y0 = 6 + s * 2;
      const x1 = x0 - 14, y1 = y0 + 42;
      const mx = lerp(x0, x1, p) + Math.sin(p * Math.PI) * 4;
      const my = lerp(y0, y1, p);
      P.line(x0, y0, mx, my, 1, 4.5 * (1 - seg(k, 0.6, 1) * 0.5), 0.6 * fade, fade);
      if (k > 0.5) P.put(mx, my + 2 + (k - 0.5) * 12, 0.7 * fade);
    }
  });

  def('bite', 56, 56, 6, 'white', { outline: true }, function (P, k) {
    const close = eIn(seg(k, 0, 0.45));
    const fade = 1 - seg(k, 0.6, 1) * 0.85;
    const gap = lerp(22, 2, close);
    for (const sgn of [-1, 1]) {
      const by = 28 + sgn * gap;
      P.field(function (x, y) {
        const dx = (x - 28) / 22;
        const arc = by - sgn * (1 - dx * dx) * 6;
        const d = sgn * (y - arc);
        return Math.abs(dx) < 1 && d > -2.5 && d < 0.5 ? 0.55 * fade : 0;
      });
      for (let f = 0; f < 5; f++) {
        const fx = 10 + f * 9;
        const dx = (fx - 28) / 22;
        const fy = by - sgn * (1 - dx * dx) * 6;
        P.poly([[fx - 3, fy], [fx + 3, fy], [fx, fy - sgn * (7 - Math.abs(f - 2))]], fade);
      }
    }
    if (k > 0.4 && k < 0.8) P.disc(28, 28, 8 * bell(seg(k, 0.4, 0.8)), 0.95, 1.2);
  });

  def('pincer', 64, 48, 6, 'red', { outline: true }, function (P, k) {
    const close = eIn(seg(k, 0, 0.45));
    const fade = 1 - seg(k, 0.6, 1) * 0.85;
    const ang = lerp(0.9, 0.12, close);
    for (const sgn of [-1, 1]) {
      const pts = [];
      for (let t = 0; t <= 1.0001; t += 0.1) {
        const a = sgn * ang * (1 - t) + sgn * 0.4 * Math.sin(t * Math.PI);
        pts.push([8 + t * 46, 24 + Math.sin(a) * 18 * (1 - t * 0.3) + sgn * (1 - t) * 2]);
      }
      for (let j = 0; j < pts.length - 1; j++) P.line(pts[j][0], pts[j][1], pts[j + 1][0], pts[j + 1][1], 7 - j * 0.6, 7 - (j + 1) * 0.6, 0.75 * fade, 0.95 * fade);
    }
    if (k > 0.4 && k < 0.85) P.disc(50, 24, 7 * bell(seg(k, 0.4, 0.85)), 1, 1.3);
  });

  def('hit', 40, 40, 5, 'white', { outline: true, cut: 0.18 }, function (P, k) {
    const r1 = lerp(8, 18, eOut(k));
    const fade = 1 - seg(k, 0.5, 1) * 0.8;
    P.field(function (x, y) {
      const dx = x - 20, dy = y - 20;
      const r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      const spike = Math.pow(Math.abs(Math.cos(a * 2)), 6);
      const lim = r1 * (0.35 + 0.65 * spike);
      if (r > lim) return 0;
      return fade * (1 - 0.5 * r / lim) * (k > 0.6 ? (r > lim * 0.5 ? 1 : 0.2) : 1);
    });
  });

  def('hit_big', 80, 80, 7, 'gold', { outline: true }, function (P, k) {
    const fade = 1 - seg(k, 0.45, 1) * 0.85;
    const r1 = lerp(10, 36, eOut(k));
    const r2 = rng(5);
    for (let s = 0; s < 10; s++) {
      const a = s / 10 * TAU + r2() * 0.3;
      const l = r1 * (0.7 + r2() * 0.5);
      P.line(40 + Math.cos(a) * r1 * 0.2, 40 + Math.sin(a) * r1 * 0.2, 40 + Math.cos(a) * l, 40 + Math.sin(a) * l, 5 * fade + 1, 0.5, fade, 0.6 * fade);
    }
    P.disc(40, 40, lerp(12, 4, k), fade, 1.4);
  });

  function explodeFn(seed, scale) {
    return function (P, k) {
      const c = P.w / 2;
      const R = P.w * 0.46 * eOut(seg(k, 0, 0.5)) * scale + 3;
      const hollow = seg(k, 0.45, 1);
      P.field(function (x, y) {
        const dx = x - c, dy = (y - c) * 1.05;
        const r = Math.hypot(dx, dy) / R;
        const n = fbm(x * 0.12 + seed, y * 0.12 - k * 3, seed);
        const edge = 1 + (n - 0.5) * 0.7;
        if (r > edge) return 0;
        let v = (1 - r / edge) * 1.2 + (n - 0.5) * 0.5;
        v -= hollow * 0.9 * (1 - r / edge);
        v *= 1 - seg(k, 0.7, 1) * 0.6;
        return clamp(v + 0.15, 0, 1);
      });
    };
  }
  def('explode', 72, 72, 8, 'fire', { outline: true }, explodeFn(3, 1));
  def('explode_dark', 72, 72, 8, 'dark', { outline: true }, explodeFn(9, 1));
  def('explode_holy', 72, 72, 8, 'holy', { outline: true }, explodeFn(15, 1));

  function orbFn(seed, tail) {
    return function (P, k, i, n) {
      const c = P.h / 2;
      const cx = P.w - c;
      const ph = i / n * TAU;
      P.field(function (x, y) {
        const dx = x - cx, dy = y - c;
        const r = Math.hypot(dx, dy);
        const nz = fbm(x * 0.3 + i * 1.7, y * 0.3, seed);
        let v = 0;
        const R = c * 0.62 + Math.sin(ph) * 0.6;
        if (r < R + (nz - 0.5) * 3) v = 1 - r / (R * 1.6);
        if (tail && dx < 0) {
          const tl = -dx / (P.w - c);
          const wdt = R * (1 - tl) + (nz - 0.5) * 3;
          if (Math.abs(dy) < wdt) v = Math.max(v, (1 - tl) * 0.75 * (1 - Math.abs(dy) / Math.max(wdt, 0.1)) + nz * 0.2);
        }
        return v + (v > 0 ? 0.25 : 0);
      });
      P.put(cx - 2 + Math.round(Math.cos(ph) * 2), c - 2, 1);
    };
  }
  def('fireball', 32, 20, 4, 'fire', { outline: true, cut: 0.2 }, orbFn(4, true));
  ['fire', 'ice', 'thunder', 'holy', 'dark', 'poison', 'heal', 'wind', 'crystal', 'red'].forEach(function (r, j) {
    def('orb_' + r, 20, 20, 4, r, { outline: true, cut: 0.2 }, orbFn(30 + j, false));
  });

  def('ice_spikes', 64, 64, 7, 'ice', { outline: true }, function (P, k) {
    const grow = eOut(seg(k, 0, 0.4));
    const shatter = seg(k, 0.6, 1);
    const sp = [[32, 40, 5], [20, 30, 4], [44, 32, 4], [11, 18, 3], [53, 20, 3]];
    sp.forEach(function (s, j) {
      const hh = s[1] * grow * (1 - shatter * 0.3);
      const bx = s[0] + (j % 2 ? 1 : -1) * shatter * 8 * (j / 4 + 0.3);
      const by = 60 + shatter * 4;
      const ww = s[2];
      P.poly([[bx - ww, by], [bx, by - hh], [bx + ww, by]], 1, function (x) { return x < bx ? 0.95 : 0.6; });
    });
    if (shatter > 0) {
      const r2 = rng(17);
      for (let j = 0; j < 12; j++) {
        const a = -Math.PI * r2();
        const d = shatter * 26 * (0.5 + r2());
        P.disc(32 + Math.cos(a) * d, 50 + Math.sin(a) * d + shatter * shatter * 14, 1.2, 0.9 * (1 - shatter * 0.6));
      }
    }
  });

  def('rock_spikes', 80, 56, 7, 'earth', { outline: true }, function (P, k) {
    const grow = eOut(seg(k, 0, 0.35));
    const crumble = seg(k, 0.6, 1);
    const sp = [[40, 40, 7], [24, 28, 6], [57, 32, 6], [10, 18, 4], [70, 20, 4]];
    sp.forEach(function (s, j) {
      const hh = s[1] * grow * (1 - crumble * 0.85);
      const bx = s[0], by = 54;
      const ww = s[2];
      P.poly([[bx - ww, by], [bx - ww * 0.4, by - hh], [bx + ww * 0.2, by - hh * 0.9], [bx + ww, by]], 1, function (x, y) { return (x < bx - ww * 0.1 ? 0.9 : 0.55) + ((y | 0) % 5 === 0 ? -0.2 : 0); });
    });
    const r2 = rng(23);
    for (let j = 0; j < 14; j++) {
      const a = -Math.PI * (0.1 + 0.8 * r2());
      const d = (grow * 0.5 + crumble) * 30 * (0.4 + r2());
      P.disc(40 + Math.cos(a) * d, 50 + Math.sin(a) * d * 0.8 + crumble * crumble * 20, 1.5 + r2(), 0.8);
    }
  });

  def('shards', 64, 64, 7, 'crystal', { outline: true }, function (P, k) {
    const r2 = rng(41);
    const fade = 1 - seg(k, 0.6, 1) * 0.6;
    for (let j = 0; j < 9; j++) {
      const a = j / 9 * TAU + r2() * 0.4;
      const d = eOut(k) * 26 * (0.6 + r2() * 0.5) + 2;
      const x = 32 + Math.cos(a) * d, y = 32 + Math.sin(a) * d;
      const s = 4 + r2() * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      P.poly([[x + ca * s * 1.6, y + sa * s * 1.6], [x - sa * s * 0.6, y + ca * s * 0.6], [x - ca * s, y - sa * s], [x + sa * s * 0.6, y - ca * s * 0.6]], fade, function (px, py) { return ((px - x) * -sa + (py - y) * ca) > 0 ? 1 : 0.6; });
    }
    if (k < 0.4) P.disc(32, 32, 10 * bell(k / 0.4), 1, 1.5);
  });

  def('bolt', 40, 180, 4, 'thunder', { outline: true, cut: 0.2 }, function (P, k, i) {
    const r2 = rng(61 + i * 13);
    const fade = i === 3 ? 0.55 : 1;
    let x = 20, y = 0;
    while (y < 172) {
      const nx = clamp(x + (r2() - 0.5) * 16, 6, 34);
      const ny = y + 8 + r2() * 10;
      P.line(x, y, nx, ny, 7, 7, 0.4 * fade);
      P.line(x, y, nx, ny, 3, 3, fade);
      if (r2() < 0.22) {
        const bx = nx + (r2() - 0.5) * 24, by = ny + 10 + r2() * 10;
        P.line(nx, ny, bx, by, 2, 1, 0.8 * fade);
      }
      x = nx; y = ny;
    }
    P.disc(x, 172, 10, 0.9 * fade, 1.2, 0.4);
  });

  def('spark', 32, 32, 4, 'thunder', { outline: true, cut: 0.2 }, function (P, k, i) {
    const r2 = rng(77 + i * 5);
    for (let b = 0; b < 5; b++) {
      let a = r2() * TAU;
      let x = 16, y = 16;
      for (let s = 0; s < 3; s++) {
        a += (r2() - 0.5) * 1.2;
        const nx = x + Math.cos(a) * (4 + k * 3), ny = y + Math.sin(a) * (4 + k * 3);
        P.line(x, y, nx, ny, 2, 1, 1 - k * 0.5);
        x = nx; y = ny;
      }
    }
    P.disc(16, 16, 4 * (1 - k * 0.6), 1, 1.2);
  });

  function pillarFn(seed) {
    return function (P, k, i) {
      const cx = P.w / 2;
      const drop = eOut(seg(k, 0, 0.35));
      const bottom = P.h * drop;
      const wd = (P.w * 0.32) * (0.5 + 0.5 * bell(seg(k, 0.05, 1))) * (1 - seg(k, 0.8, 1) * 0.6);
      P.field(function (x, y) {
        if (y > bottom) return 0;
        const n = fbm(x * 0.2, y * 0.05 - i * 0.7, seed);
        const ww = wd * (0.85 + (n - 0.5) * 0.5);
        const d = Math.abs(x - cx);
        if (d > ww) return 0;
        return clamp(1 - d / ww * 0.8 + (n - 0.5) * 0.3, 0, 1) * (1 - seg(k, 0.85, 1) * 0.5);
      });
      if (drop >= 1) {
        const sp = bell(seg(k, 0.3, 1));
        P.disc(cx, P.h - 6, P.w * 0.48 * sp, 0.85, 1.3, 0.28);
      }
    };
  }
  def('pillar_holy', 56, 220, 8, 'holy', { outline: true }, pillarFn(5));
  def('pillar_dark', 56, 220, 8, 'dark', { outline: true }, pillarFn(6));
  def('pillar_heal', 48, 160, 8, 'heal', { outline: true }, pillarFn(7));
  def('pillar_fire', 56, 200, 8, 'fire', { outline: true }, pillarFn(8));

  function circleFn(seed, style) {
    return function (P, k, i, n) {
      const cx = P.w / 2, cy = P.h / 2;
      const sq = P.h / P.w;
      const R = P.w * 0.47;
      const rot = i / n * TAU / 6;
      P.field(function (x, y) {
        const dx = x - cx, dy = (y - cy) / sq;
        const r = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        let v = 0;
        if (Math.abs(r - R) < 1.6) v = 1;
        if (Math.abs(r - R * 0.78) < 1.1) v = 0.85;
        if (r < R * 0.98 && r > R * 0.8) {
          const sec = Math.floor(((a + rot + TAU) % TAU) / (TAU / 20));
          const band = Math.floor((r - R * 0.8) / (R * 0.06));
          if (hash(sec, band, seed) > 0.55) v = Math.max(v, 0.7);
        }
        if (r < R * 0.78) {
          for (let t = 0; t < (style === 'holy' ? 2 : 1); t++) {
            for (let s = 0; s < 3; s++) {
              const a0 = -rot * 1.5 + t * Math.PI / 3 + s * TAU / 3;
              const a1 = a0 + TAU / 3;
              const p0 = [Math.cos(a0) * R * 0.76, Math.sin(a0) * R * 0.76];
              const p1 = [Math.cos(a1) * R * 0.76, Math.sin(a1) * R * 0.76];
              const ex = p1[0] - p0[0], ey = p1[1] - p0[1];
              const tt = clamp(((dx - p0[0]) * ex + (dy - p0[1]) * ey) / (ex * ex + ey * ey), 0, 1);
              const d = Math.hypot(dx - p0[0] - ex * tt, dy - p0[1] - ey * tt);
              if (d < 1.1) v = Math.max(v, 0.75);
            }
          }
          if (style === 'nature' && Math.abs(r - R * 0.4) < 1.0) v = Math.max(v, 0.8);
        }
        return v;
      });
    };
  }
  def('circle_arcane', 112, 44, 8, 'blue', { outline: false, cut: 0.1, dith: 0.5 }, circleFn(3, 'arcane'));
  def('circle_holy', 112, 44, 8, 'holy', { outline: false, cut: 0.1, dith: 0.5 }, circleFn(4, 'holy'));
  def('circle_dark', 112, 44, 8, 'purple', { outline: false, cut: 0.1, dith: 0.5 }, circleFn(5, 'dark'));
  def('circle_nature', 112, 44, 8, 'green', { outline: false, cut: 0.1, dith: 0.5 }, circleFn(6, 'nature'));
  def('circle_fire', 112, 44, 8, 'fire', { outline: false, cut: 0.1, dith: 0.5 }, circleFn(7, 'arcane'));

  def('rune', 24, 24, 6, 'holy', { outline: true }, function (P, k, i) {
    const s = 0.5 + 0.5 * eOut(seg(k, 0, 0.3));
    const fade = 1 - seg(k, 0.6, 1) * 0.7;
    const c = 12;
    const L = 8 * s;
    P.line(c, c - L, c + L, c, 2, 2, fade);
    P.line(c + L, c, c, c + L, 2, 2, fade);
    P.line(c, c + L, c - L, c, 2, 2, fade);
    P.line(c - L, c, c, c - L, 2, 2, fade);
    P.line(c, c - L * 0.6, c, c + L * 0.6, 1.5, 1.5, fade);
    P.line(c - L * 0.4, c - L * 0.1, c + L * 0.4, c - L * 0.1, 1.5, 1.5, fade);
    P.disc(c, c, 2, fade);
  });

  def('smoke', 48, 48, 7, 'smoke', { outline: true }, function (P, k) {
    const r2 = rng(91);
    for (let b = 0; b < 6; b++) {
      const a = r2() * TAU;
      const d = eOut(k) * 12 * r2();
      const R = (5 + r2() * 6) * (0.5 + eOut(k) * 0.9);
      P.disc(24 + Math.cos(a) * d, 26 + Math.sin(a) * d * 0.7 - k * 6, R, 0.9 * (1 - seg(k, 0.5, 1) * 0.75), 2);
    }
  });
  def('smoke_sand', 48, 48, 7, 'sand', { outline: true }, function (P, k) {
    const r2 = rng(93);
    for (let b = 0; b < 6; b++) {
      const a = r2() * TAU;
      const d = eOut(k) * 14 * r2();
      const R = (4 + r2() * 6) * (0.5 + eOut(k) * 0.9);
      P.disc(24 + Math.cos(a) * d, 28 + Math.sin(a) * d * 0.6 - k * 4, R, 0.9 * (1 - seg(k, 0.5, 1) * 0.75), 2);
    }
  });

  def('bubbles', 48, 48, 6, 'poison', { outline: true }, function (P, k) {
    const r2 = rng(101);
    for (let b = 0; b < 7; b++) {
      const x = 10 + r2() * 28;
      const sp = 0.6 + r2() * 0.6;
      const y = 40 - k * 30 * sp - r2() * 6;
      const R = 2 + r2() * 3;
      const pop = k > 0.55 + r2() * 0.3;
      if (pop) P.ring(x, y, R + 1.5, 0.6, 0.7);
      else {
        P.ring(x, y, R, 0.9, 1);
        P.put(x - R * 0.4, y - R * 0.4, 1);
      }
    }
    P.disc(24, 42, 14 * (1 - k * 0.5), 0.5 * (1 - k), 1.5, 0.3);
  });

  def('mist', 64, 48, 7, 'dark', { outline: false, cut: 0.25 }, function (P, k, i) {
    const spread = eOut(k);
    P.field(function (x, y) {
      const dx = (x - 32) / (14 + spread * 18), dy = (y - 28) / (8 + spread * 10);
      const r = Math.hypot(dx, dy);
      const n = fbm(x * 0.09 + i * 0.4, y * 0.12, 11);
      return clamp((1 - r) * 0.9 + (n - 0.5) * 0.9, 0, 1) * (1 - seg(k, 0.55, 1) * 0.8);
    });
  });

  def('reticle', 48, 48, 8, 'red', { outline: true }, function (P, k, i) {
    const R = lerp(22, 11, eOut(seg(k, 0, 0.5)));
    const blink = k > 0.6 && i % 2 === 1 ? 0.55 : 1;
    const rot = k * 1.2;
    for (let q = 0; q < 4; q++) {
      const a0 = rot + q * Math.PI / 2 + 0.25;
      for (let t = 0; t <= 1; t += 0.05) {
        const a = a0 + t * 1.05;
        P.put(24 + Math.cos(a) * R, 24 + Math.sin(a) * R, blink);
        P.put(24 + Math.cos(a) * (R + 1), 24 + Math.sin(a) * (R + 1), 0.8 * blink);
      }
      const ca = Math.cos(rot + q * Math.PI / 2), sa = Math.sin(rot + q * Math.PI / 2);
      P.line(24 + ca * (R - 5), 24 + sa * (R - 5), 24 + ca * (R + 5), 24 + sa * (R + 5), 2, 2, blink);
    }
    P.disc(24, 24, 1.5, blink);
  });

  def('splat', 64, 32, 6, 'white', { outline: true }, function (P, k) {
    const sp = eOut(seg(k, 0, 0.4));
    const fade = 1 - seg(k, 0.6, 1) * 0.6;
    P.field(function (x, y) {
      const dx = (x - 32) / (8 + sp * 20), dy = (y - 24) / (4 + sp * 5);
      const a = Math.atan2(dy, dx);
      const r = Math.hypot(dx, dy) / (1 + 0.25 * Math.sin(a * 5 + 1));
      return r < 1 ? fade * (0.9 - r * 0.4) : 0;
    });
    const r2 = rng(5);
    for (let d = 0; d < 7; d++) {
      const a = -Math.PI * (0.1 + 0.8 * r2());
      const dist = sp * (16 + r2() * 12);
      P.disc(32 + Math.cos(a) * dist * 1.3, 22 + Math.sin(a) * dist * 0.8 + seg(k, 0.4, 1) * 10, 1.6, fade);
    }
  });

  def('shock', 128, 32, 7, 'white', { outline: true }, function (P, k) {
    const R = lerp(8, 60, eOut(k));
    const fade = 1 - seg(k, 0.5, 1) * 0.8;
    P.ring(64, 20, R, 2.5 * (1 - k * 0.5) + 0.8, fade, 0.22);
    P.ring(64, 20, R * 0.72, 1, 0.6 * fade, 0.22);
    const r2 = rng(7);
    for (let d = 0; d < 10; d++) {
      const a = r2() * TAU;
      P.disc(64 + Math.cos(a) * R, 20 + Math.sin(a) * R * 0.22 - r2() * 6 * bell(k), 1.5 + r2() * 1.5, 0.8 * fade);
    }
  });

  def('crack', 128, 24, 6, 'earth', { outline: true }, function (P, k) {
    const sp = eOut(seg(k, 0, 0.4));
    const fade = 1 - seg(k, 0.7, 1) * 0.7;
    const r2 = rng(13);
    for (let b = 0; b < 6; b++) {
      const dir = b % 2 ? 1 : -1;
      let x = 64, y = 12;
      const ang = (r2() - 0.5) * 0.5;
      for (let s = 0; s < 8; s++) {
        if (s / 8 > sp) break;
        const nx = x + dir * (6 + r2() * 4), ny = clamp(y + Math.sin(ang * 6 + s) * 2 + (r2() - 0.5) * 3, 2, 22);
        P.line(x, y, nx, ny, 2.5 - s * 0.2, 2 - s * 0.2, fade);
        x = nx; y = ny;
      }
    }
  });

  function auraFn(seed) {
    return function (P, k, i) {
      const cx = P.w / 2;
      P.field(function (x, y) {
        const dx = (x - cx) / (P.w * 0.36);
        const yy = (y - P.h * 0.62) / (P.h * 0.36);
        const top = clamp(-yy, 0, 1.6);
        const n = fbm(x * 0.12, y * 0.07 + i * 1.9, seed + i);
        const n2 = vnoise(x * 0.3, y * 0.12 + i * 3.1, seed + 50);
        const tongue = Math.pow(Math.abs(Math.sin(x * 0.32 + i * 1.3 + n * 3)), 3) * top * 0.5;
        const wid = 1 - Math.pow(top / 1.6, 1.6) * 0.75 + (n - 0.5) * 0.35;
        const d = Math.hypot(dx / Math.max(wid, 0.05), yy > 0 ? yy * 1.35 : yy / (1 + tongue));
        if (d > 1) return 0;
        if (d > 0.8) return clamp(0.55 + (d - 0.8) * 2.2 + (n2 - 0.5) * 0.3, 0, 1);
        if (n2 > 0.72 && ((x | 0) % 3 === 0)) return 0.45 + (n2 - 0.72) * 1.5;
        return 0;
      });
    };
  }
  def('aura_gold', 80, 112, 4, 'gold', { outline: false, cut: 0.15, dith: 0.9 }, auraFn(3));
  def('aura_red', 80, 112, 4, 'red', { outline: false, cut: 0.15, dith: 0.9 }, auraFn(5));
  def('aura_blue', 80, 112, 4, 'blue', { outline: false, cut: 0.15, dith: 0.9 }, auraFn(7));
  def('aura_purple', 80, 112, 4, 'purple', { outline: false, cut: 0.15, dith: 0.9 }, auraFn(9));
  def('aura_green', 80, 112, 4, 'green', { outline: false, cut: 0.15, dith: 0.9 }, auraFn(11));
  def('aura_fire', 80, 112, 4, 'fire', { outline: false, cut: 0.15, dith: 0.9 }, auraFn(13));

  def('glint', 16, 16, 5, 'white', { outline: false, cut: 0.15 }, function (P, k) {
    const s = bell(k) * 7 + 0.5;
    P.line(8 - s, 8, 8 + s, 8, 1, 1, 1);
    P.line(8, 8 - s, 8, 8 + s, 1, 1, 1);
    P.line(8 - s * 0.4, 8 - s * 0.4, 8 + s * 0.4, 8 + s * 0.4, 1, 1, 0.7);
    P.line(8 + s * 0.4, 8 - s * 0.4, 8 - s * 0.4, 8 + s * 0.4, 1, 1, 0.7);
    P.disc(8, 8, 1.2, 1);
  });

  def('roar', 72, 72, 6, 'white', { outline: true }, function (P, k) {
    for (let w = 0; w < 3; w++) {
      const p = seg(k, w * 0.15, 0.6 + w * 0.15);
      if (p <= 0 || p >= 1) continue;
      const R = 8 + p * 30;
      for (let t = -0.8; t <= 0.8; t += 0.02) P.disc(14 + Math.cos(t) * R, 36 + Math.sin(t) * R * 1.1, 1.6 * (1 - Math.abs(t)) + 0.6, 1 - p * 0.5);
    }
  });

  def('dome', 72, 72, 6, 'blue', { outline: false, cut: 0.12 }, function (P, k) {
    const g = eOut(seg(k, 0, 0.4));
    const fade = 1 - seg(k, 0.6, 1) * 0.8;
    const R = 30 * (0.6 + 0.4 * g);
    P.field(function (x, y) {
      const dx = x - 36, dy = (y - 40) / 1.05;
      const r = Math.hypot(dx, dy);
      if (r > R) return 0;
      const hx = Math.abs(((x * 0.2 + (y * 0.115) * (Math.floor(y / 7) % 2)) % 1) - 0.5) < 0.08 || (y % 7) < 0.9;
      let v = Math.pow(r / R, 4) * 0.9;
      if (hx) v += 0.18;
      if (r > R - 1.5) v = 1;
      return v * fade;
    });
    P.line(22, 22, 28, 18, 2, 2, 0.95 * fade);
  });

  function tornadoFn(seed) {
    return function (P, k, i, n) {
      const cx = P.w / 2;
      P.field(function (x, y) {
        const t = 1 - y / P.h;
        const half = 4 + t * (P.w * 0.42 - 4);
        const sway = Math.sin(t * 4 + i * 0.8) * 3 * t;
        const dx = (x - cx - sway) / half;
        if (Math.abs(dx) > 1) return 0;
        const ang = Math.asin(clamp(dx, -1, 1));
        const band = Math.sin(ang * 3 + y * 0.35 - i / n * TAU);
        const nz = fbm(x * 0.2, y * 0.1 + i, seed);
        return clamp(0.25 + band * 0.4 + (nz - 0.5) * 0.4 + (Math.abs(dx) > 0.82 ? 0.3 : 0), 0, 1);
      });
    };
  }
  def('tornado', 56, 96, 6, 'wind', { outline: true }, tornadoFn(3));
  def('tornado_sand', 56, 96, 6, 'sand', { outline: true }, tornadoFn(4));
  def('tornado_water', 56, 96, 6, 'water', { outline: true }, tornadoFn(5));

  def('sparkle', 20, 20, 6, 'heal', { outline: true }, function (P, k) {
    const s = bell(k) * 6 + 1;
    const y = 12 - k * 6;
    P.line(10 - s, y, 10 + s, y, 2, 2, 1);
    P.line(10, y - s, 10, y + s, 2, 2, 1);
    P.disc(10, y, 1.5, 1);
  });

  def('nova', 128, 128, 8, 'holy', { outline: true }, function (P, k) {
    const R = lerp(10, 62, eOut(k));
    const fade = 1 - seg(k, 0.55, 1) * 0.85;
    P.field(function (x, y) {
      const dx = x - 64, dy = y - 64;
      const r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      const rays = Math.pow(Math.abs(Math.cos(a * 6)), 8) * 0.5;
      const lim = R * (0.75 + rays);
      if (r > lim) return 0;
      const core = 1 - r / lim;
      return fade * clamp(core * 0.8 + (k > 0.35 ? (r > lim * 0.7 ? 0.6 : core * 0.3) : 0.4), 0, 1);
    });
  });
  def('nova_dark', 128, 128, 8, 'dark', { outline: true }, function (P, k) {
    const R = lerp(10, 62, eOut(k));
    const fade = 1 - seg(k, 0.55, 1) * 0.85;
    P.field(function (x, y) {
      const dx = x - 64, dy = y - 64;
      const r = Math.hypot(dx, dy);
      const n = fbm(x * 0.08, y * 0.08, 77 + k * 3);
      const lim = R * (0.8 + (n - 0.5) * 0.6);
      if (r > lim) return 0;
      return fade * clamp((r / lim) * 0.9 + (n - 0.5) * 0.4, 0, 1);
    });
  });

  def('splash', 56, 48, 6, 'water', { outline: true }, function (P, k) {
    const r2 = rng(33);
    const fade = 1 - seg(k, 0.6, 1) * 0.7;
    for (let d = 0; d < 12; d++) {
      const a = -Math.PI * (0.1 + 0.8 * r2());
      const sp = 12 + r2() * 14;
      const t = eOut(k);
      const x = 28 + Math.cos(a) * sp * t * 1.3;
      const y = 40 + Math.sin(a) * sp * t * 1.6 + k * k * 22;
      P.disc(x, y, 1.6 + r2() * 1.2, fade);
    }
    P.ring(28, 42, 6 + k * 18, 1.2, fade, 0.3);
  });

  def('anger', 18, 18, 4, 'red', { outline: true }, function (P, k, i) {
    const s = 1 + (i % 2) * 0.15;
    const c = 9;
    for (let q = 0; q < 4; q++) {
      const a = q * Math.PI / 2 + Math.PI / 4;
      const ca = Math.cos(a) * s, sa = Math.sin(a) * s;
      P.line(c + ca * 2, c + sa * 2, c + ca * 7, c + sa * 7, 3, 2, 1);
      P.line(c + ca * 5 - sa * 2, c + sa * 5 + ca * 2, c + ca * 5 + sa * 2, c + sa * 5 - ca * 2, 2, 2, 0.9);
    }
  });

  def('star', 16, 16, 4, 'gold', { outline: true }, function (P, k, i) {
    const rot = i / 4 * TAU / 5;
    const pts = [];
    for (let s = 0; s < 10; s++) {
      const a = rot + s / 10 * TAU - Math.PI / 2;
      const r = s % 2 ? 2.8 : 6.5;
      pts.push([8 + Math.cos(a) * r, 8 + Math.sin(a) * r]);
    }
    P.poly(pts, 1, function (x, y) { return y < 8 ? 1 : 0.75; });
  });

  def('wave', 48, 64, 4, 'holy', { outline: true }, function (P, k, i) {
    P.field(function (x, y) {
      const dy = (y - 32) / 28;
      if (Math.abs(dy) > 1) return 0;
      const front = 34 - Math.pow(dy, 2) * 14;
      const d = front - x;
      if (d < 0 || d > 16 * (1 - Math.abs(dy) * 0.6)) return 0;
      const n = vnoise(x * 0.4, y * 0.3 + i * 2, 9);
      return clamp(1 - d / 16 + (n - 0.5) * 0.4, 0, 1);
    });
  });
  def('wave_fire', 48, 64, 4, 'fire', { outline: true }, function (P, k, i) {
    P.field(function (x, y) {
      const dy = (y - 32) / 28;
      if (Math.abs(dy) > 1) return 0;
      const front = 34 - Math.pow(dy, 2) * 14;
      const d = front - x;
      if (d < 0 || d > 16 * (1 - Math.abs(dy) * 0.6)) return 0;
      const n = vnoise(x * 0.4, y * 0.3 + i * 2, 19);
      return clamp(1 - d / 16 + (n - 0.5) * 0.4, 0, 1);
    });
  });

  function solidSprite(name, w, h, rows, pal) {
    defs.push({ name: name, w: w, h: h, n: 1, solidRows: rows, pal: pal });
  }
  solidSprite('arrow', 30, 9, [
    '..............................',
    'ff..........................s.',
    '.ff.......................ssss',
    '..ffwwwwwwwwwwwwwwwwwwwwwsssssh',
    '..ffkkkkkkkkkkkkkkkkkkkkkssssd',
    '.ff.......................dddd',
    'ff..........................d.',
    '..............................',
    '..............................'
  ], { f: '#e8e8f0', w: '#c8945a', k: '#7a5030', s: '#d8e2f6', h: '#ffffff', d: '#7a88a8' });
  solidSprite('dagger', 20, 7, [
    '....................',
    '......g.............',
    '......gsssssssss....',
    'hhhhhggwwwwwwwwwwtt.',
    '......gddddddddd....',
    '......g.............',
    '....................'
  ], { h: '#5a3a24', g: '#ffd24a', s: '#c8d2e6', w: '#f0f4ff', t: '#ffffff', d: '#6a7898' });
  solidSprite('dagger_poison', 16, 5, [
    '................',
    '.....g..........',
    'hhhhgppppppppst.',
    '.....g..........',
    '................'
  ], { h: '#3a2a24', g: '#6aa83a', p: '#a8e04a', s: '#e8ff9a', t: '#ffffff' });
  solidSprite('arrow_light', 32, 9, [
    '................................',
    '.......................yy.......',
    '..........ccccccccccccyyyy......',
    '.....ccccwwwwwwwwwwwwwwwwyyy....',
    'cccwwwwwwwwwwwwwwwwwwwwwwwwwwww.',
    '.....ccccwwwwwwwwwwwwwwwwyyy....',
    '..........ccccccccccccyyyy......',
    '.......................yy.......',
    '................................'
  ], { c: '#3a8ad8', w: '#e8fbff', y: '#8ae6ff' });
  solidSprite('feather', 9, 5, [
    '...dd....',
    '.dlllld..',
    'qqqqqqqqq',
    '.dlllld..',
    '...dd....'
  ], { d: '#5a5a6a', l: '#d8d8e8', q: '#ffffff' });
  solidSprite('petal', 7, 6, [
    '..pp...',
    '.pllp..',
    'plllwp.',
    'pllwwp.',
    '.pppp..',
    '.......'
  ], { p: '#d04a8a', l: '#ffa8d0', w: '#fff0f8' });
  solidSprite('leaf', 7, 6, [
    '...gg..',
    '.glllg.',
    'gllvllg',
    '.gvllg.',
    'vgg....',
    '.......'
  ], { g: '#2a7a3a', l: '#6ac860', v: '#c8f0a0' });
  solidSprite('rock', 8, 7, [
    '..oooo..',
    '.ollmmo.',
    'olllmmdo',
    'olmmmddo',
    'ommmdddo',
    '.oddddo.',
    '..oooo..'
  ], { o: '#2a1e14', l: '#c8a878', m: '#8a6a48', d: '#5a4430' });
  solidSprite('ice_shard', 14, 7, [
    '..............',
    '...bbbbb......',
    '.bblllllwwb...',
    'bllllllwwwwwb.',
    '.bbmmmmmmmb...',
    '...bbbbb......',
    '..............'
  ], { b: '#1e4a8a', l: '#8ae6ff', w: '#f0ffff', m: '#3a8ad8' });
  solidSprite('crystal_shard', 12, 7, [
    '............',
    '..bbbbb.....',
    '.bllllwwb...',
    'blllllwwwwb.',
    '.bmmmmmmb...',
    '..bbbbb.....',
    '............'
  ], { b: '#4a3a9a', l: '#c8b8ff', w: '#f8f0ff', m: '#8a7ae0' });
  solidSprite('bone', 14, 5, [
    'oo........oo..',
    'owoooooooowwo.',
    '.wwwwwwwwwww..',
    'owoooooooowwo.',
    'oo........oo..'
  ], { o: '#5a5040', w: '#e8e0c8' });
  solidSprite('anchor', 15, 16, [
    '......ooo......',
    '.....o.w.o.....',
    '......owo......',
    '....oowwwoo....',
    '......owo......',
    '......owo......',
    '......owo......',
    '......owo......',
    '......owo......',
    '.o....owo....o.',
    'owo...owo...owo',
    'owwo..owo..owwo',
    '.owwooowoooowo.',
    '..owwwwwwwwwo..',
    '....ooooooo....',
    '...............'
  ], { o: '#1a1a24', w: '#8a90a8' });

  F.build = function () {
    const out = [];
    defs.forEach(function (d) {
      const cv = document.createElement('canvas');
      cv.width = d.w * d.n;
      cv.height = d.h;
      const ctx = cv.getContext('2d');
      if (d.solidRows) {
        const P = buf(d.w, d.h);
        d.solidRows.forEach(function (row, y) {
          for (let x = 0; x < row.length; x++) if (row[x] !== '.' && d.pal[row[x]]) P.pix(x, y, d.pal[row[x]]);
        });
        quantize(P, RAMP.white, { cut: 2 }, ctx, 0);
      } else {
        for (let i = 0; i < d.n; i++) {
          const P = buf(d.w, d.h);
          const k = d.n > 1 ? i / (d.n - 1) : 0;
          d.fn(P, k, i, d.n);
          const o = d.o || {};
          if (!o.keep && !/^(orb_|fireball|circle_|aura_|tornado|wave|anger|star|spark$|glint|sparkle)/.test(d.name)) {
            const dk = seg(k, 0.6, 1) * 0.85;
            if (dk > 0) P.mul(function (x, y) { return B4[((y | 0) & 3) * 4 + ((x | 0) & 3)] < dk ? 0 : 1; });
          }
          quantize(P, RAMP[d.ramp], d.o || {}, ctx, i * d.w);
        }
      }
      out.push({ name: d.name, w: d.w, h: d.h, frames: d.n, url: cv.toDataURL() });
    });
    return out;
  };
  F.ramps = RAMP;
})();
