(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const R = A.Retro = {};

  R.INK = '#1a1026';

  R.rgb = function (c) { return A.rgb(c); };

  R.hsl = function (c) {
    const x = A.rgb(c);
    const r = x[0] / 255, g = x[1] / 255, b = x[2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (mx + mn) / 2;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  };

  R.fromHsl = function (h, s, l) {
    h = ((h % 1) + 1) % 1;
    s = Math.max(0, Math.min(1, s));
    l = Math.max(0, Math.min(1, l));
    const f = function (p, q, t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    if (s === 0) return A.hex(l * 255, l * 255, l * 255);
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return A.hex(f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255);
  };

  R.shift = function (c, dl, ds, towardShadow) {
    const x = R.hsl(c);
    let h = x[0];
    const target = towardShadow ? 0.72 : 0.13;
    let dh = target - h;
    if (dh > 0.5) dh -= 1;
    if (dh < -0.5) dh += 1;
    h += dh * Math.min(0.12, Math.abs(dl) * 0.35) * (x[1] > 0.08 ? 1 : 0);
    return R.fromHsl(h, x[1] + ds, x[2] + dl);
  };

  R.dark = function (c, k) { return R.shift(c, -(k === undefined ? 0.16 : k), 0.04, true); };
  R.light = function (c, k) { return R.shift(c, k === undefined ? 0.14 : k, -0.02, false); };
  R.ramp = function (c) { return [R.dark(c, 0.3), R.dark(c, 0.15), A.hex.apply(null, A.rgb(c)), R.light(c, 0.13), R.light(c, 0.26)]; };

  function Buf(w, h) {
    this.w = w;
    this.h = h;
    this.c = new Array(w * h).fill(null);
  }
  Buf.prototype.set = function (x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || !col) return;
    this.c[y * this.w + x] = col;
  };
  Buf.prototype.get = function (x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null;
    return this.c[y * this.w + x];
  };
  Buf.prototype.clear = function (x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.c[y * this.w + x] = null;
  };
  Buf.prototype.rect = function (x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, col);
  };
  Buf.prototype.hline = function (x0, x1, y, col) { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) this.set(x, y, col); };
  Buf.prototype.vline = function (x, y0, y1, col) { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) this.set(x, y, col); };
  Buf.prototype.line = function (x0, y0, x1, y1, col) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (let k = 0; k < 4000; k++) {
      this.set(x0, y0, col);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  };
  Buf.prototype.ellipse = function (cx, cy, rx, ry, col, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1) this.set(x, y, fn ? fn(nx, ny, d, x, y) : col);
      }
    }
  };
  Buf.prototype.poly = function (pts, col, fn) {
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    const n = pts.length / 2;
    for (let i = 0; i < pts.length; i += 2) {
      minX = Math.min(minX, pts[i]); maxX = Math.max(maxX, pts[i]);
      minY = Math.min(minY, pts[i + 1]); maxY = Math.max(maxY, pts[i + 1]);
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        const lx = x + 0.5, ly = y + 0.5;
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = pts[i * 2], yi = pts[i * 2 + 1], xj = pts[j * 2], yj = pts[j * 2 + 1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) this.set(x, y, fn ? fn(x, y, (x - minX) / (maxX - minX || 1), (y - minY) / (maxY - minY || 1)) : col);
      }
    }
  };
  Buf.prototype.stamp = function (rows, map, ox, oy, mirror) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === '.' || ch === ' ') continue;
        const x = mirror ? ox + (r.length - 1 - i) : ox + i;
        if (ch === '_') { this.clear(x, oy + j); continue; }
        const col = map[ch];
        if (col) this.set(x, oy + j, col);
      }
    }
  };
  Buf.prototype.outline = function (fn) {
    const src = this.c.slice();
    const w = this.w, h = this.h;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (src[y * w + x]) continue;
        let n = null;
        if (x > 0 && src[y * w + x - 1]) n = src[y * w + x - 1];
        else if (x < w - 1 && src[y * w + x + 1]) n = src[y * w + x + 1];
        else if (y > 0 && src[(y - 1) * w + x]) n = src[(y - 1) * w + x];
        else if (y < h - 1 && src[(y + 1) * w + x]) n = src[(y + 1) * w + x];
        if (n) this.c[y * w + x] = fn ? fn(n, x, y) : A.mix(R.INK, n, 0.22);
      }
    }
  };
  Buf.prototype.flipX = function () {
    const b = new Buf(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) b.c[y * this.w + x] = this.c[y * this.w + (this.w - 1 - x)];
    return b;
  };
  Buf.prototype.shifted = function (dx, dy) {
    const b = new Buf(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const v = this.c[y * this.w + x];
      if (v) b.set(x + dx, y + dy, v);
    }
    return b;
  };
  Buf.prototype.draw = function (other, ox, oy) {
    for (let y = 0; y < other.h; y++) for (let x = 0; x < other.w; x++) {
      const v = other.c[y * other.w + x];
      if (v) this.set(x + ox, y + oy, v);
    }
  };
  Buf.prototype.map = function (fn) {
    for (let i = 0; i < this.c.length; i++) if (this.c[i]) this.c[i] = fn(this.c[i], i % this.w, (i / this.w) | 0);
  };
  Buf.prototype.toCanvas = function () {
    const mc = A.makeCanvas(this.w, this.h);
    const img = mc.ctx.createImageData(this.w, this.h);
    for (let i = 0; i < this.c.length; i++) {
      const v = this.c[i];
      if (!v) continue;
      const x = A.rgb(v);
      img.data[i * 4] = x[0];
      img.data[i * 4 + 1] = x[1];
      img.data[i * 4 + 2] = x[2];
      img.data[i * 4 + 3] = 255;
    }
    mc.ctx.putImageData(img, 0, 0);
    return mc.canvas;
  };
  R.Buf = Buf;
  R.buf = function (w, h) { return new Buf(w, h); };

  R.fromCanvas = function (cv) {
    const b = new Buf(cv.width, cv.height);
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    for (let i = 0; i < b.c.length; i++) if (d[i * 4 + 3] > 96) b.c[i] = A.hex(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
    return b;
  };

  R.cleanCanvas = function (cv, opt) {
    const o = opt || {};
    const mc = A.makeCanvas(cv.width, cv.height);
    mc.ctx.drawImage(cv, 0, 0);
    const img = mc.ctx.getImageData(0, 0, cv.width, cv.height);
    const d = img.data;
    const w = cv.width, h = cv.height;
    const q = o.levels || 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < (o.alphaCut || 110)) { d[i + 3] = 0; continue; }
      d[i + 3] = 255;
      if (q) {
        d[i] = Math.round(d[i] / q) * q;
        d[i + 1] = Math.round(d[i + 1] / q) * q;
        d[i + 2] = Math.round(d[i + 2] / q) * q;
      }
    }
    if (o.despeckle) {
      const src = new Uint8ClampedArray(d);
      const key = function (i) { return src[i + 3] ? (src[i] << 16) | (src[i + 1] << 8) | src[i + 2] : -1; };
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = (y * w + x) * 4;
          if (!src[i + 3]) continue;
          const me = key(i);
          const ns = [key(i - 4), key(i + 4), key(i - w * 4), key(i + w * 4)];
          if (ns.indexOf(-1) >= 0) continue;
          if (ns.indexOf(me) >= 0) continue;
          const cnt = {};
          let best = null, bc = 0;
          ns.forEach(function (k) { cnt[k] = (cnt[k] || 0) + 1; if (cnt[k] > bc) { bc = cnt[k]; best = k; } });
          if (bc >= 3) {
            d[i] = (best >> 16) & 255;
            d[i + 1] = (best >> 8) & 255;
            d[i + 2] = best & 255;
          }
        }
      }
    }
    mc.ctx.putImageData(img, 0, 0);
    return mc.canvas;
  };

  R.dither = function (x, y, t) {
    return A.bayer(x, y) < t;
  };

  R.checker = function (x, y) { return ((x + y) & 1) === 0; };
})();
