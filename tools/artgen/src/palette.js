(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};

  G.PAL = {
    ink: '#140b26',
    night: '#1b1236',
    indigo: '#2a1f5c',
    violet: '#5b3a8c',
    plum: '#8a3f7a',
    rose: '#d4607a',
    ember: '#ff7a3d',
    amber: '#ffb347',
    gold: '#ffd66b',
    cream: '#fff1cf',
    teal: '#2ec4b6',
    aurora: '#5ef2c9',
    cyan: '#7fe7ff',
    sky: '#4a6fd1',
    leaf: '#4fa35a',
    moss: '#2f6b4a',
    stone: '#7a7393',
    ash: '#9a8fa8',
    white: '#ffffff',
    shadowTint: '#2a1b5e',
    lightTint: '#ffd27a'
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(function (v) { return (v + 0.5) / 16; });
  A.bayer = function (x, y) {
    return BAYER[((y & 3) << 2) | (x & 3)];
  };

  const cache = new Map();
  A.cache = cache;
  A.cached = function (key, make) {
    let c = cache.get(key);
    if (!c) {
      c = make();
      cache.set(key, c);
    }
    return c;
  };

  A.makeCanvas = function (w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w));
    canvas.height = Math.max(1, Math.round(h));
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { canvas: canvas, ctx: ctx };
  };

  const rgbCache = new Map();
  A.rgb = function (c) {
    if (Array.isArray(c)) return c;
    if (typeof c !== 'string') return [255, 0, 255];
    let r = rgbCache.get(c);
    if (r) return r;
    let h = c.trim();
    if (h[0] === '#') h = h.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h.slice(0, 6), 16);
    r = isNaN(n) ? [255, 0, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    rgbCache.set(c, r);
    return r;
  };

  A.hex = function (r, g, b) {
    const f = function (v) {
      const n = Math.max(0, Math.min(255, Math.round(v)));
      return (n < 16 ? '0' : '') + n.toString(16);
    };
    return '#' + f(r) + f(g) + f(b);
  };

  A.mix = function (a, b, t) {
    const x = A.rgb(a);
    const y = A.rgb(b);
    return A.hex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
  };

  A.alpha = function (c, a) {
    const x = A.rgb(c);
    return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + a + ')';
  };

  A.shade = function (c, amt) {
    const x = A.rgb(c);
    if (amt < 0) {
      const k = Math.min(1, -amt);
      const t = A.rgb(G.PAL.shadowTint);
      const m = 1 - k * 0.8;
      const r = x[0] * m;
      const g = x[1] * m;
      const b = x[2] * m;
      const w = k * 0.4;
      return A.hex(r + (t[0] * 0.6 - r) * w, g + (t[1] * 0.6 - g) * w, b + (t[2] * 0.75 - b) * w);
    }
    const k = Math.min(1, amt);
    const t = A.rgb(G.PAL.lightTint);
    const r = x[0] + (255 - x[0]) * k * 0.75;
    const g = x[1] + (255 - x[1]) * k * 0.75;
    const b = x[2] + (255 - x[2]) * k * 0.75;
    const w = k * 0.35;
    return A.hex(r + (t[0] - r) * w, g + (t[1] - g) * w, b + (t[2] - b) * w);
  };

  A.lum = function (c) {
    const x = A.rgb(c);
    return (x[0] * 0.299 + x[1] * 0.587 + x[2] * 0.114) / 255;
  };

  A.grey = function (c, t) {
    const x = A.rgb(c);
    const l = x[0] * 0.3 + x[1] * 0.59 + x[2] * 0.11;
    return A.mix(c, A.hex(l * 0.95, l * 0.93, l * 1.05), t === undefined ? 1 : t);
  };

  const rampCache = new Map();
  A.ramp = function (c) {
    let r = rampCache.get(c);
    if (r) return r;
    r = [A.shade(c, -0.62), A.shade(c, -0.32), A.hex.apply(null, A.rgb(c)), A.shade(c, 0.24), A.shade(c, 0.5)];
    rampCache.set(c, r);
    return r;
  };

  const packCache = new Map();
  A.pack = function (c, a) {
    if (typeof c === 'number') return c;
    const key = a === undefined ? c : c + '|' + a;
    let p = packCache.get(key);
    if (p !== undefined) return p;
    const x = A.rgb(c);
    const al = a === undefined ? 255 : Math.round(a * 255);
    p = ((al << 24) | (x[2] << 16) | (x[1] << 8) | x[0]) >>> 0;
    packCache.set(key, p);
    return p;
  };

  const rampPCache = new Map();
  A.rampP = function (c) {
    let r = rampPCache.get(c);
    if (r) return r;
    r = A.ramp(c).map(function (h) { return A.pack(h); });
    rampPCache.set(c, r);
    return r;
  };

  A.rng = function (seed) {
    let s = (seed | 0) ^ 0x9e3779b9;
    return function () {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  A.hash = function (x, y, s) {
    let h = Math.imul((x | 0) ^ 0x27d4eb2d, 0x165667b1) ^ Math.imul((y | 0) + 0x3c6ef372, 0x2545f491) ^ Math.imul((s | 0) + 7, 0x68e31da4);
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995);
    h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  };

  A.strHash = function (str) {
    let h = 2166136261;
    const s = String(str);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };

  A.lookKey = function (look) {
    if (!look) return 'none';
    return [look.skin, look.hair, look.hairStyle, look.eyes, look.outfit, look.outfit2, look.accent, look.build, (look.extra || []).join('.'), look.weapon || ''].join('|');
  };

  const LIGHT = (function () {
    const x = -0.45;
    const y = -0.7;
    const z = 0.55;
    const l = Math.sqrt(x * x + y * y + z * z);
    return [x / l, y / l, z / l];
  })();

  function Painter(w, h, s) {
    this.w = Math.max(1, Math.round(w));
    this.h = Math.max(1, Math.round(h));
    this.s = s || 1;
    this.ox = 0;
    this.oy = 0;
    this.buf = new Uint32Array(this.w * this.h);
    this.light = LIGHT;
    this.contrast = 0.62;
    this.dither = true;
    this.clip = null;
  }

  Painter.prototype.setLight = function (x, y, z) {
    const l = Math.sqrt(x * x + y * y + z * z) || 1;
    this.light = [x / l, y / l, z / l];
    return this;
  };

  Painter.prototype.pick = function (ramp, t, px, py) {
    const n = ramp.length - 1;
    let f = Math.max(0, Math.min(1, t)) * n;
    let i = Math.floor(f);
    if (i >= n) return ramp[n];
    let fr = f - i;
    if (this.dither) {
      fr = Math.max(0, Math.min(1, (fr - 0.5) * (A.DITHER_K || 2.4) + 0.5));
      if (fr > A.bayer(px, py)) i += 1;
    } else if (fr > 0.5) {
      i += 1;
    }
    return ramp[i];
  };

  Painter.prototype.lit = function (nx, ny, nz) {
    const L = this.light;
    const v = nx * L[0] + ny * L[1] + nz * L[2];
    return 0.5 + v * this.contrast;
  };

  Painter.prototype.set = function (px, py, c) {
    px = px | 0;
    py = py | 0;
    if (px < 0 || py < 0 || px >= this.w || py >= this.h) return;
    if (this.clip && !this.clip(px, py)) return;
    this.buf[py * this.w + px] = c;
  };

  Painter.prototype.get = function (px, py) {
    if (px < 0 || py < 0 || px >= this.w || py >= this.h) return 0;
    return this.buf[py * this.w + px];
  };

  Painter.prototype.fill = function (x0, y0, x1, y1, fn) {
    const s = this.s;
    const p0 = Math.max(0, Math.floor(this.ox + x0 * s));
    const q0 = Math.max(0, Math.floor(this.oy + y0 * s));
    const p1 = Math.min(this.w - 1, Math.ceil(this.ox + x1 * s));
    const q1 = Math.min(this.h - 1, Math.ceil(this.oy + y1 * s));
    for (let py = q0; py <= q1; py++) {
      const ly = (py + 0.5 - this.oy) / s;
      for (let px = p0; px <= p1; px++) {
        const lx = (px + 0.5 - this.ox) / s;
        const c = fn(lx, ly, px, py);
        if (c) this.set(px, py, c);
      }
    }
    return this;
  };

  Painter.prototype.col = function (c) {
    if (Array.isArray(c)) return c;
    return A.pack(c);
  };

  Painter.prototype.rect = function (x, y, w, h, c) {
    const p = this.col(c);
    const self = this;
    return this.fill(x, y, x + w - 0.001, y + h - 0.001, function (lx, ly, px, py) {
      if (lx < x || ly < y || lx >= x + w || ly >= y + h) return 0;
      return Array.isArray(p) ? self.pick(p, 0.55 - ((ly - y) / h - 0.5) * 0.5, px, py) : p;
    });
  };

  Painter.prototype.ell = function (cx, cy, rx, ry, c, opt) {
    const self = this;
    const ramp = typeof c === 'string' && opt !== false && opt !== 'flat' ? A.rampP(c) : null;
    const flat = ramp ? 0 : this.col(c);
    const o = (opt && typeof opt === 'object') ? opt : {};
    const bias = o.bias || 0;
    const rxx = Math.max(0.3, rx);
    const ryy = Math.max(0.3, ry);
    return this.fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, function (lx, ly, px, py) {
      const nx = (lx - cx) / rxx;
      const ny = (ly - cy) / ryy;
      const d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (o.top !== undefined && ly < o.top) return 0;
      if (o.bottom !== undefined && ly > o.bottom) return 0;
      if (!ramp) return flat;
      const nz = Math.sqrt(1 - d);
      return self.pick(ramp, self.lit(nx, ny, nz) + bias, px, py);
    });
  };

  Painter.prototype.cap = function (x0, y0, x1, y1, r0, r1, c, opt) {
    const self = this;
    const ramp = typeof c === 'string' && opt !== false && opt !== 'flat' ? A.rampP(c) : null;
    const flat = ramp ? 0 : this.col(c);
    const o = (opt && typeof opt === 'object') ? opt : {};
    const bias = o.bias || 0;
    if (r1 === undefined || r1 === null) r1 = r0;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const ll = dx * dx + dy * dy || 0.0001;
    const rm = Math.max(r0, r1);
    return this.fill(Math.min(x0, x1) - rm - 1, Math.min(y0, y1) - rm - 1, Math.max(x0, x1) + rm + 1, Math.max(y0, y1) + rm + 1, function (lx, ly, px, py) {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / ll;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const cx = x0 + dx * t;
      const cy = y0 + dy * t;
      const r = Math.max(0.35, r0 + (r1 - r0) * t);
      const ex = lx - cx;
      const ey = ly - cy;
      const d2 = (ex * ex + ey * ey) / (r * r);
      if (d2 > 1) return 0;
      if (!ramp) return flat;
      return self.pick(ramp, self.lit(ex / r, ey / r, Math.sqrt(1 - d2)) + bias, px, py);
    });
  };

  Painter.prototype.poly = function (pts, c, opt) {
    const self = this;
    const ramp = typeof c === 'string' && opt !== false && opt !== 'flat' ? A.rampP(c) : null;
    const flat = ramp ? 0 : this.col(c);
    const o = (opt && typeof opt === 'object') ? opt : {};
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < pts.length; i += 2) {
      minX = Math.min(minX, pts[i]);
      maxX = Math.max(maxX, pts[i]);
      minY = Math.min(minY, pts[i + 1]);
      maxY = Math.max(maxY, pts[i + 1]);
    }
    const n = pts.length / 2;
    const hh = maxY - minY || 1;
    const ww = maxX - minX || 1;
    const gx = o.gx === undefined ? -0.25 : o.gx;
    const gy = o.gy === undefined ? -0.5 : o.gy;
    const base = o.base === undefined ? 0.55 : o.base;
    return this.fill(minX, minY, maxX, maxY, function (lx, ly, px, py) {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = pts[i * 2];
        const yi = pts[i * 2 + 1];
        const xj = pts[j * 2];
        const yj = pts[j * 2 + 1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (!ramp) return flat;
      const u = (lx - minX) / ww - 0.5;
      const v = (ly - minY) / hh - 0.5;
      return self.pick(ramp, base + u * gx * 2 * 0.5 + v * gy * 2 * 0.5, px, py);
    });
  };

  Painter.prototype.line = function (x0, y0, x1, y1, c) {
    const p = this.col(c);
    const s = this.s;
    let ax = Math.floor(this.ox + x0 * s);
    let ay = Math.floor(this.oy + y0 * s);
    const bx = Math.floor(this.ox + x1 * s);
    const by = Math.floor(this.oy + y1 * s);
    const dx = Math.abs(bx - ax);
    const dy = -Math.abs(by - ay);
    const sx = ax < bx ? 1 : -1;
    const sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (let k = 0; k < 2000; k++) {
      this.set(ax, ay, p);
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
    return this;
  };

  Painter.prototype.dot = function (x, y, c) {
    this.set(Math.floor(this.ox + x * this.s), Math.floor(this.oy + y * this.s), this.col(c));
    return this;
  };

  Painter.prototype.alphaAt = function (px, py) {
    return this.get(px, py) >>> 24;
  };

  Painter.prototype.recolor = function (fn) {
    const b = this.buf;
    for (let i = 0; i < b.length; i++) {
      if (b[i] >>> 24) b[i] = fn(b[i], i % this.w, (i / this.w) | 0);
    }
    return this;
  };

  function unpack(p) {
    return [p & 255, (p >>> 8) & 255, (p >>> 16) & 255, p >>> 24];
  }
  function repack(r, g, b, a) {
    return (((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  A.unpack = unpack;
  A.repack = repack;

  Painter.prototype.rimLight = function (dx, dy, color, amt) {
    const w = this.w;
    const h = this.h;
    const b = this.buf;
    const src = b.slice();
    const rc = A.rgb(color || G.PAL.aurora);
    const k = amt === undefined ? 0.5 : amt;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = src[y * w + x];
        if (!(p >>> 24)) continue;
        const nx = x + dx;
        const ny = y + dy;
        const out = nx < 0 || ny < 0 || nx >= w || ny >= h || !(src[ny * w + nx] >>> 24);
        if (!out) continue;
        const u = unpack(p);
        b[y * w + x] = repack(u[0] + (rc[0] - u[0]) * k, u[1] + (rc[1] - u[1]) * k, u[2] + (rc[2] - u[2]) * k, 255);
      }
    }
    return this;
  };

  Painter.prototype.outline = function (color, sel) {
    const w = this.w;
    const h = this.h;
    const b = this.buf;
    const src = b.slice();
    const ink = A.rgb(color || G.PAL.ink);
    const selK = sel === undefined ? 0.22 : sel;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (src[y * w + x] >>> 24) continue;
        let n = 0;
        if (x > 0 && (src[y * w + x - 1] >>> 24)) n = src[y * w + x - 1];
        else if (x < w - 1 && (src[y * w + x + 1] >>> 24)) n = src[y * w + x + 1];
        else if (y > 0 && (src[(y - 1) * w + x] >>> 24)) n = src[(y - 1) * w + x];
        else if (y < h - 1 && (src[(y + 1) * w + x] >>> 24)) n = src[(y + 1) * w + x];
        if (!n) continue;
        const u = unpack(n);
        b[y * w + x] = repack(ink[0] + (u[0] * 0.5 - ink[0]) * selK, ink[1] + (u[1] * 0.5 - ink[1]) * selK, ink[2] + (u[2] * 0.5 - ink[2]) * selK, 255);
      }
    }
    return this;
  };

  Painter.prototype.toCanvas = function () {
    const mc = A.makeCanvas(this.w, this.h);
    const img = mc.ctx.createImageData(this.w, this.h);
    new Uint32Array(img.data.buffer).set(this.buf);
    mc.ctx.putImageData(img, 0, 0);
    return mc.canvas;
  };

  Painter.prototype.finish = function (opt) {
    const o = opt || {};
    if (o.rim !== false) {
      const r = o.rim || {};
      this.rimLight(r.dx === undefined ? 1 : r.dx, r.dy === undefined ? 0 : r.dy, r.color, r.amt === undefined ? 0.45 : r.amt);
    }
    if (o.top !== false) this.rimLight(0, -1, G.PAL.cream, o.top === undefined ? 0.18 : o.top);
    if (o.outline !== false) this.outline(o.outline, o.sel);
    return this.toCanvas();
  };

  A.Painter = Painter;
  A.painter = function (w, h, s) {
    return new Painter(w, h, s);
  };

  A.flip = function (canvas) {
    const mc = A.makeCanvas(canvas.width, canvas.height);
    mc.ctx.translate(canvas.width, 0);
    mc.ctx.scale(-1, 1);
    mc.ctx.drawImage(canvas, 0, 0);
    return mc.canvas;
  };

  A.rotate90 = function (canvas, cw) {
    const mc = A.makeCanvas(canvas.height, canvas.width);
    if (cw) {
      mc.ctx.translate(canvas.height, 0);
      mc.ctx.rotate(Math.PI / 2);
    } else {
      mc.ctx.translate(0, canvas.width);
      mc.ctx.rotate(-Math.PI / 2);
    }
    mc.ctx.drawImage(canvas, 0, 0);
    return mc.canvas;
  };

  A.scale = function (canvas, k) {
    if (!k || k === 1) return canvas;
    const mc = A.makeCanvas(canvas.width * k, canvas.height * k);
    mc.ctx.imageSmoothingEnabled = false;
    mc.ctx.drawImage(canvas, 0, 0, mc.canvas.width, mc.canvas.height);
    return mc.canvas;
  };

  const flashCache = new WeakMap();
  A.flash = function (canvas, color) {
    const col = color || '#ffffff';
    let m = flashCache.get(canvas);
    if (!m) {
      m = {};
      flashCache.set(canvas, m);
    }
    if (m[col]) return m[col];
    const mc = A.makeCanvas(canvas.width, canvas.height);
    mc.ctx.drawImage(canvas, 0, 0);
    mc.ctx.globalCompositeOperation = 'source-in';
    mc.ctx.fillStyle = col;
    mc.ctx.fillRect(0, 0, canvas.width, canvas.height);
    m[col] = mc.canvas;
    return mc.canvas;
  };

  A.ditherRect = function (ctx, x, y, w, h, c1, c2, vertical, steps) {
    const n = steps || 6;
    const a = A.rgb(c1);
    const b = A.rgb(c2);
    const len = vertical === false ? w : h;
    for (let i = 0; i < len; i++) {
      const t = i / Math.max(1, len - 1);
      const f = t * n;
      const k = Math.floor(f);
      const fr = f - k;
      const t0 = k / n;
      const t1 = Math.min(1, (k + 1) / n);
      const c0 = A.hex(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0, a[2] + (b[2] - a[2]) * t0);
      const cc = A.hex(a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1, a[2] + (b[2] - a[2]) * t1);
      if (vertical === false) {
        ctx.fillStyle = c0;
        ctx.fillRect(x + i, y, 1, h);
        if (fr > 0.2) {
          ctx.fillStyle = cc;
          for (let j = 0; j < h; j++) if (A.bayer(i, j) < fr) ctx.fillRect(x + i, y + j, 1, 1);
        }
      } else {
        ctx.fillStyle = c0;
        ctx.fillRect(x, y + i, w, 1);
        if (fr > 0.2) {
          ctx.fillStyle = cc;
          for (let j = 0; j < w; j++) if (A.bayer(j, i) < fr) ctx.fillRect(x + j, y + i, 1, 1);
        }
      }
    }
  };

  A.gradientCanvas = function (w, h, stops) {
    const p = new Painter(w, h, 1);
    p.fill(0, 0, w, h, function (lx, ly, px, py) {
      const t = py / Math.max(1, h - 1);
      let i = 0;
      while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
      const s0 = stops[i];
      const s1 = stops[i + 1] || s0;
      const span = (s1[0] - s0[0]) || 1;
      const u = Math.max(0, Math.min(1, (t - s0[0]) / span));
      const q = Math.floor(u * 8);
      const fr = u * 8 - q;
      const k = (q + (fr > A.bayer(px, py) ? 1 : 0)) / 8;
      return A.pack(A.mix(s0[1], s1[1], Math.min(1, k)));
    });
    return p.toCanvas();
  };

  A.TIER = {
    common: '#c8c8c8',
    rare: '#4aa3ff',
    superrare: '#b45cff',
    legendary: '#ffb02e',
    divine: '#fff36a'
  };
})();
