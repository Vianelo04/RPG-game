(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const R = A.Retro;

  const W = 320;
  const H = 180;
  const HOR = 112;
  const TAU = Math.PI * 2;

  function per(x, k, ph) { return Math.sin((x / W) * TAU * k + (ph || 0)); }

  function SkyBuf() {
    this.w = W;
    this.h = H;
    this.native = true;
    this.nb = R.buf(W * 2, H * 2);
  }
  SkyBuf.prototype.set = function (x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c) return;
    this.nb.set(x * 2, y * 2, c); this.nb.set(x * 2 + 1, y * 2, c); this.nb.set(x * 2, y * 2 + 1, c); this.nb.set(x * 2 + 1, y * 2 + 1, c);
  };
  SkyBuf.prototype.get = function (x, y) { return this.nb.get(Math.round(x) * 2, Math.round(y) * 2); };
  SkyBuf.prototype.clear = function (x, y) { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) this.nb.clear(x * 2 + i, y * 2 + j); };
  SkyBuf.prototype.rect = function (x, y, w, h, c) { this.nb.rect(x * 2, y * 2, w * 2, h * 2, c); };
  SkyBuf.prototype.hline = function (x0, x1, y, c) { this.nb.rect(Math.min(x0, x1) * 2, y * 2, (Math.abs(x1 - x0) + 1) * 2, 2, c); };
  SkyBuf.prototype.vline = function (x, y0, y1, c) { this.nb.rect(x * 2, Math.min(y0, y1) * 2, 2, (Math.abs(y1 - y0) + 1) * 2, c); };
  SkyBuf.prototype.line = function (x0, y0, x1, y1, c) { this.nb.line(x0 * 2, y0 * 2, x1 * 2, y1 * 2, c); this.nb.line(x0 * 2 + 1, y0 * 2, x1 * 2 + 1, y1 * 2, c); };
  SkyBuf.prototype.ellipse = function (cx, cy, rx, ry, col, fn) {
    this.nb.ellipse(cx * 2, cy * 2, rx * 2, ry * 2, col, fn ? function (nx, ny, d, x, y) { return fn(nx, ny, d, x >> 1, y >> 1); } : null);
  };
  SkyBuf.prototype.poly = function (pts, col, fn) {
    this.nb.poly(pts.map(function (v) { return v * 2; }), col, fn ? function (x, y, u, v) { return fn(x >> 1, y >> 1, u, v); } : null);
  };
  SkyBuf.prototype.toCanvas = function () { return this.nb.toCanvas(); };
  function sky() { return new SkyBuf(); }

  function skyBands(b, cols, y0, y1) {
    const n = cols.length;
    if (b.native) {
      for (let y = y0 * 2; y < y1 * 2; y++) {
        const t = (y / 2 - y0) / Math.max(1, y1 - y0) * (n - 1);
        const i = Math.min(n - 2, Math.floor(t));
        const f = t - i;
        const k = Math.max(0, Math.min(1, (f - 0.3) * 2.6));
        for (let x = 0; x < W * 2; x++) b.nb.set(x, y, A.bayer(x, y) < k ? cols[i + 1] : cols[i]);
      }
      return;
    }
    for (let y = y0; y < y1; y++) {
      const t = (y - y0) / Math.max(1, y1 - y0) * (n - 1);
      const i = Math.min(n - 2, Math.floor(t));
      const f = t - i;
      for (let x = 0; x < W; x++) {
        const k = Math.max(0, Math.min(1, (f - 0.35) * 3.3));
        b.set(x, y, A.bayer(x, y) < k ? cols[i + 1] : cols[i]);
      }
    }
  }

  function stars(b, n, yMax, col, seed) {
    if (b.native) {
      const dim = A.mix(col, '#000000', 0.45);
      for (let i = 0; i < n * 2; i++) {
        const x = Math.floor(A.hash(i, 1, seed) * W * 2);
        const y = Math.floor(A.hash(i, 2, seed) * yMax * 2);
        const big = i % 9 === 0;
        b.nb.set(x, y, i % 3 === 0 ? col : A.mix(col, '#000000', 0.25));
        if (big) { b.nb.set(x + 1, y, col); b.nb.set(x, y + 1, col); b.nb.set(x + 1, y + 1, col); b.nb.set(x - 1, y, dim); b.nb.set(x + 2, y, dim); b.nb.set(x, y - 1, dim); b.nb.set(x + 1, y + 2, dim); }
      }
      return;
    }
    for (let i = 0; i < n; i++) {
      const x = Math.floor(A.hash(i, 1, seed) * W);
      const y = Math.floor(A.hash(i, 2, seed) * yMax);
      b.set(x, y, col);
      if (i % 7 === 0) { b.set(x - 1, y, A.mix(col, '#000000', 0.4)); b.set(x + 1, y, A.mix(col, '#000000', 0.4)); b.set(x, y - 1, A.mix(col, '#000000', 0.4)); b.set(x, y + 1, A.mix(col, '#000000', 0.4)); }
    }
  }

  function aurora(b, y, amp, cols) {
    if (b.native) {
      const nc = cols.length;
      for (let x = 0; x < W * 2; x++) {
        const xf = x / 2;
        const yy = Math.round((y + per(xf, 2, 0.5) * amp + per(xf, 5, 1.3) * amp * 0.3) * 2);
        const ray = 0.5 + 0.28 * Math.sin(x * 0.11 + y) + 0.22 * Math.sin(x * 0.037 + 1.7);
        const len = Math.round(12 + ray * 22);
        for (let k = -1; k < len; k++) {
          const t = Math.max(0, k) / len;
          const c = k < 1 ? A.mix(cols[0], '#ffffff', 0.4) : cols[Math.min(nc - 1, Math.floor(t * nc))];
          const th = k < 1 ? 1 : t < 0.3 ? 1 : (1 - t) / 0.7 * 0.9;
          if (A.bayer(x, yy + k) < th) b.nb.set(x, yy + k, c);
        }
      }
      return;
    }
    for (let x = 0; x < W; x++) {
      const yy = y + Math.round(per(x, 2, 0.5) * amp + per(x, 5, 1.3) * amp * 0.3);
      for (let k = 0; k < 10; k++) {
        const c = cols[Math.min(cols.length - 1, Math.floor(k / 3.4))];
        if (A.bayer(x, yy + k) < 1 - k / 11) b.set(x, yy + k, c);
      }
    }
  }

  function ridge(b, base, amp, ks, cols, seed, yLimit) {
    const lim = yLimit || H;
    for (let x = 0; x < W; x++) {
      let h = 0;
      ks.forEach(function (k, i) { h += per(x, k, seed * (i + 1)) * amp / (i + 1); });
      const top = Math.round(base - Math.abs(h));
      for (let y = top; y < lim; y++) {
        let c = cols[1];
        if (y <= top + 1) c = cols[2] || cols[1];
        const slope = (per(x + 1, ks[0], seed) - per(x, ks[0], seed));
        if (cols[0] && slope * (h > 0 ? 1 : -1) > 0 && y > top + 1) c = cols[0];
        b.set(x, y, c);
      }
    }
  }

  function snowCap(b, base, amp, ks, seed, col) {
    for (let x = 0; x < W; x++) {
      let h = 0;
      ks.forEach(function (k, i) { h += per(x, k, seed * (i + 1)) * amp / (i + 1); });
      const top = Math.round(base - Math.abs(h));
      const depth = Math.max(0, Math.round((Math.abs(h) - amp * 0.45) * 0.7));
      for (let y = top; y < top + depth; y++) b.set(x, y, col);
    }
  }

  function pines(b, baseY, count, hMin, hMax, cols, seed, snow) {
    for (let i = 0; i < count; i++) {
      const cx = Math.floor((i + A.hash(i, 3, seed) * 0.6) * W / count);
      const h = Math.floor(hMin + A.hash(i, 4, seed) * (hMax - hMin));
      for (let y = 0; y < h; y++) {
        const hw = Math.floor((y / h) * h * 0.32) + (y % 6 > 3 ? 1 : 0);
        for (let x = -hw; x <= hw; x++) {
          const xx = ((cx + x) % W + W) % W;
          b.set(xx, baseY - h + y, x < 0 ? cols[1] : cols[0]);
        }
        if (snow && y % 6 === 2) for (let x = -hw; x <= 0; x++) b.set(((cx + x) % W + W) % W, baseY - h + y, snow);
      }
      for (let y = baseY - 3; y < baseY + 2; y++) b.set(cx, y, cols[0]);
    }
  }

  function roundTrees(b, baseY, count, r0, r1, cols, seed) {
    for (let i = 0; i < count; i++) {
      const cx = Math.floor((i + A.hash(i, 5, seed) * 0.5) * W / count);
      const r = r0 + A.hash(i, 6, seed) * (r1 - r0);
      for (let y = baseY - r * 2.2; y < baseY + 2; y++) for (let x = cx - r; x <= cx + r; x++) {
        const dx = (x - cx) / r, dy = (y - (baseY - r * 1.3)) / r;
        if (dx * dx + dy * dy > 1) continue;
        const v = -0.5 * dx - 0.8 * dy;
        b.set(((Math.round(x) % W) + W) % W, Math.round(y), v > 0.45 ? cols[2] : v < -0.2 ? cols[0] : cols[1]);
      }
      for (let y = baseY - 4; y < baseY + 4; y++) { b.set(cx, y, cols[0]); b.set(cx + 1, y, cols[0]); }
    }
  }

  function groundPlane(b, y0, cols, style) {
    for (let y = y0; y < H; y++) {
      const t = (y - y0) / (H - y0);
      const i = Math.min(cols.length - 1, Math.floor(Math.pow(t, 0.8) * cols.length));
      for (let x = 0; x < W; x++) b.set(x, y, cols[i]);
    }
    for (let y = y0; y < H; y++) b.set(0, y, b.get(0, y));
    if (style === 'grass') {
      for (let i = 0; i < 160; i++) {
        const x = Math.floor(A.hash(i, 7, 3) * W);
        const t = A.hash(i, 8, 3);
        const y = Math.floor(y0 + 3 + t * t * (H - y0 - 4));
        const hh = 1 + Math.floor(t * 3);
        for (let k = 0; k < hh; k++) b.set(x, y - k, cols[0]);
        if (t > 0.5) b.set(x + 1, y - hh + 1, cols[0]);
      }
    } else if (style === 'tiles' || style === 'carpet' || style === 'marble' || style === 'cobble') {
      let y = y0 + 2, gap = 6;
      while (y < H) {
        for (let x = 0; x < W; x++) b.set(x, y, cols[0]);
        y += gap; gap = Math.round(gap * 1.35) + 1;
      }
      const vx = W / 2;
      for (let k = -12; k <= 12; k++) {
        for (let yy = y0 + 2; yy < H; yy++) {
          const t = (yy - y0) / (H - y0);
          const x = Math.round(vx + k * 26 * (0.35 + t * 1.3));
          b.set(((x % W) + W) % W, yy, cols[0]);
        }
      }
      if (style === 'carpet') {
        for (let yy = y0 + 4; yy < H; yy++) {
          const t = (yy - y0) / (H - y0);
          const hw = Math.round(40 + t * 90);
          for (let x = vx - hw; x <= vx + hw; x++) b.set(x, yy, Math.abs(x - vx) > hw - 3 ? '#e0b050' : (Math.abs(x - vx) > hw - 5 ? '#4a0f1e' : '#8a1a2a'));
        }
      }
    } else if (style === 'sand') {
      for (let k = 0; k < 6; k++) {
        const yy = y0 + 6 + k * k * 2 + k * 5;
        for (let x = 0; x < W; x++) {
          const y = yy + Math.round(per(x, 3 + k, k) * 1.5);
          if (y < H) b.set(x, y, cols[0]);
        }
      }
    } else if (style === 'snow') {
      for (let i = 0; i < 90; i++) {
        const x = Math.floor(A.hash(i, 9, 5) * W);
        const y = Math.floor(y0 + 4 + A.hash(i, 10, 5) * (H - y0 - 6));
        b.set(x, y, cols[cols.length - 1] === '#ffffff' ? '#c8d4ee' : cols[0]);
        b.set(x + 1, y, '#ffffff');
      }
    } else if (style === 'rock') {
      for (let i = 0; i < 40; i++) {
        const x = Math.floor(A.hash(i, 11, 6) * W);
        const t = A.hash(i, 12, 6);
        const y = Math.floor(y0 + 4 + t * (H - y0 - 6));
        const w = 2 + Math.floor(t * 6);
        for (let k = 0; k < w; k++) b.set(x + k, y, cols[0]);
        for (let k = 1; k < w - 1; k++) b.set(x + k, y - 1, cols[cols.length - 1]);
      }
    }
  }

  function fadeEdge(b, y, col) {
    for (let x = 0; x < W; x++) b.set(x, y, col);
  }

  function crystals(b, baseY, count, cols, seed, hMin, hMax) {
    for (let i = 0; i < count; i++) {
      const cx = Math.floor((i + A.hash(i, 13, seed) * 0.7) * W / count);
      const h = hMin + Math.floor(A.hash(i, 14, seed) * (hMax - hMin));
      const w = Math.max(3, Math.floor(h / 3.2));
      b.poly([cx - w, baseY, cx, baseY - h, cx + w, baseY], null, function (x) { return x < cx ? cols[2] : x === cx ? cols[3] : cols[1]; });
    }
  }

  function stalactites(b, count, cols, seed) {
    for (let i = 0; i < count; i++) {
      const cx = Math.floor((i + A.hash(i, 15, seed) * 0.6) * W / count);
      const h = 8 + Math.floor(A.hash(i, 16, seed) * 30);
      const w = 3 + Math.floor(h / 6);
      b.poly([cx - w, 0, cx + w, 0, cx, h], null, function (x) { return x < cx ? cols[1] : cols[0]; });
    }
    for (let x = 0; x < W; x++) for (let y = 0; y < 6 + Math.round(per(x, 7, 1) * 3); y++) b.set(x, y, cols[0]);
  }

  function rooftops(b, baseY, cols, lit, seed) {
    let x = 0, i = 0;
    while (x < W) {
      const w = 22 + Math.floor(A.hash(i, 17, seed) * 22);
      const h = 18 + Math.floor(A.hash(i, 18, seed) * 22);
      const top = baseY - h;
      for (let yy = top; yy < baseY + 2; yy++) for (let xx = x; xx < Math.min(W, x + w); xx++) b.set(xx, yy, cols[1]);
      for (let k = 0; k <= w / 2 + 2; k++) {
        for (let xx = x - 2 + k; xx <= x + w + 1 - k; xx++) b.set(xx, top - Math.floor(k * 0.8), xx < x + w / 2 ? cols[2] : cols[0]);
      }
      for (let wy = top + 5; wy < baseY - 4; wy += 8) for (let wx = x + 4; wx < x + w - 5; wx += 8) {
        if (A.hash(wx, wy, seed) < 0.6) { b.rect(wx, wy, 3, 4, lit); b.set(wx, wy, '#fff6d0'); }
      }
      x += w + 4; i++;
    }
  }

  function columns(b, baseY, count, h, cols, seed, broken) {
    for (let i = 0; i < count; i++) {
      const cx = Math.floor((i + 0.5) * W / count);
      const hh = broken ? Math.floor(h * (0.5 + A.hash(i, 19, seed) * 0.5)) : h;
      for (let y = baseY - hh; y < baseY; y++) for (let x = cx - 7; x <= cx + 7; x++) {
        const k = x - cx;
        b.set(x, y, k < -3 ? cols[3] : k > 3 ? cols[1] : (k === -1 || k === 2) ? cols[1] : cols[2]);
      }
      b.rect(cx - 10, baseY - 4, 21, 4, cols[1]); b.hline(cx - 10, cx + 10, baseY - 4, cols[3]);
      if (!broken) { b.rect(cx - 10, baseY - hh - 4, 21, 4, cols[2]); b.hline(cx - 10, cx + 10, baseY - hh - 4, cols[3]); }
      else for (let x = cx - 7; x <= cx + 7; x++) if (A.hash(x, i, seed) < 0.5) b.clear(x, baseY - hh);
    }
  }

  function castleWall(b, cols, seed) {
    for (let y = 0; y < HOR + 4; y++) for (let x = 0; x < W; x++) b.set(x, y, cols[1]);
    for (let y = 0; y < HOR + 4; y += 10) {
      const off = (y / 10) % 2 ? 10 : 0;
      for (let x = 0; x < W; x++) b.set(x, y, cols[0]);
      for (let x = off; x < W; x += 20) for (let yy = y; yy < y + 10; yy++) b.set(x, yy, cols[0]);
      for (let x = 0; x < W; x++) if ((x - off + 20) % 20 !== 0) b.set(x, y + 1, cols[2]);
    }
    for (let i = 0; i < 4; i++) {
      const cx = 80 + i * 160;
      if (cx >= W) continue;
      b.rect(cx - 10, 18, 20, 40, '#120a1e');
      b.ellipse(cx, 18, 10, 10, '#120a1e');
      for (let y = 10; y < 58; y++) for (let x = cx - 8; x <= cx + 8; x++) if (b.get(x, y) === '#120a1e' && A.bayer(x, y) < 0.3 + (58 - y) / 120) b.set(x, y, '#3a2a6a');
      b.vline(cx, 9, 57, cols[0]); b.hline(cx - 9, cx + 9, 34, cols[0]);
      const bx = i * 160;
      b.rect(bx - 7, 8, 14, 46, '#8a1a2a'); b.vline(bx - 7, 8, 53, '#b8303a'); b.vline(bx + 6, 8, 53, '#5a0f1e');
      b.poly([bx - 7, 54, bx + 7, 54, bx, 62], '#8a1a2a');
      b.rect(bx - 3, 20, 6, 6, '#e0b050'); b.set(bx, 22, '#fff0a0');
      b.hline(bx - 9, bx + 9, 7, '#e0b050');
    }
  }

  function sea(b, y0, y1, cols, seed) {
    for (let y = y0; y < y1; y++) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const i = Math.min(cols.length - 1, Math.floor(t * cols.length));
      for (let x = 0; x < W; x++) b.set(x, y, cols[i]);
    }
    for (let i = 0; i < 70; i++) {
      const t = A.hash(i, 21, seed);
      const y = Math.floor(y0 + 2 + t * t * (y1 - y0 - 3));
      const x = Math.floor(A.hash(i, 22, seed) * W);
      const w = 3 + Math.floor(t * 12);
      b.hline(x, x + w, y, t > 0.5 ? '#e8f6ff' : A.mix(cols[0], '#ffffff', 0.45));
    }
  }

  function clouds(b, n, yMin, yMax, cols, seed) {
    for (let i = 0; i < n; i++) {
      const cx = Math.floor(A.hash(i, 23, seed) * W);
      const cy = yMin + Math.floor(A.hash(i, 24, seed) * (yMax - yMin));
      const w = 18 + Math.floor(A.hash(i, 25, seed) * 30);
      for (let k = 0; k < 4; k++) {
        const ex = cx - w / 2 + k * w / 3.2;
        const r = 5 + Math.floor(A.hash(i, 26 + k, seed) * 6);
        b.ellipse(((ex % W) + W) % W, cy - r * 0.3, r * 1.3, r * 0.8, null, function (nx, ny) { return ny < -0.25 ? cols[2] : ny > 0.35 ? cols[0] : cols[1]; });
      }
    }
  }

  function mesas(b, baseY, count, cols, seed) {
    for (let i = 0; i < count; i++) {
      const cx = Math.floor((i + A.hash(i, 31, seed) * 0.5) * W / count);
      const w = 18 + Math.floor(A.hash(i, 32, seed) * 26);
      const h = 18 + Math.floor(A.hash(i, 33, seed) * 26);
      for (let y = baseY - h; y < baseY + 2; y++) {
        const t = (y - (baseY - h)) / h;
        const hw = Math.floor(w / 2 + t * 6);
        for (let x = cx - hw; x <= cx + hw; x++) {
          const c = x < cx - hw + 3 ? cols[2] : x > cx + hw - 5 ? cols[0] : (y - (baseY - h)) % 7 === 0 ? cols[0] : cols[1];
          b.set(((x % W) + W) % W, y, c);
        }
      }
      b.hline(cx - w / 2, cx + w / 2, baseY - h, cols[3] || cols[2]);
    }
  }

  function deadTrees(b, baseY, count, col, seed) {
    for (let i = 0; i < count; i++) {
      const cx = Math.floor((i + A.hash(i, 41, seed) * 0.6) * W / count);
      const h = 20 + Math.floor(A.hash(i, 42, seed) * 26);
      for (let y = 0; y < h; y++) { b.set(cx, baseY - y, col); if (y < h * 0.4) b.set(cx + 1, baseY - y, col); }
      for (let k = 0; k < 4; k++) {
        const by = baseY - h * (0.45 + k * 0.14);
        const dir = k % 2 ? 1 : -1;
        const len = 6 + Math.floor(A.hash(i, 43 + k, seed) * 8);
        b.line(cx, by, cx + dir * len, by - len * 0.6, col);
      }
    }
  }

  function lighthouse(b, x, baseY, h, cols) {
    for (let y = baseY - h; y < baseY; y++) {
      const t = (y - (baseY - h)) / h;
      const hw = Math.round(3 + t * 3);
      for (let xx = x - hw; xx <= x + hw; xx++) b.set(xx, y, Math.floor((y - baseY) / 6) % 2 ? cols[0] : cols[1]);
    }
    b.rect(x - 4, baseY - h - 6, 9, 6, cols[2]);
    b.poly([x - 5, baseY - h - 6, x + 5, baseY - h - 6, x, baseY - h - 11], cols[0]);
    b.set(x, baseY - h - 3, '#fff8c0'); b.set(x - 1, baseY - h - 3, '#fff8c0'); b.set(x + 1, baseY - h - 3, '#fff8c0');
  }

  function beams(b, x0, y0, n, col, spread) {
    for (let i = 0; i < n; i++) {
      const ang = -0.4 + i * spread;
      for (let k = 0; k < 160; k++) {
        const x = Math.round(x0 + Math.sin(ang) * k);
        const y = Math.round(y0 + Math.cos(ang) * k);
        for (let w = -2 - Math.floor(k / 30); w <= 2 + Math.floor(k / 30); w++) if (A.bayer(x + w, y) < 0.35 - k / 600) b.set(x + w, y, col);
      }
    }
  }

  function islands(b, n, cols, seed, yMin, yMax) {
    for (let i = 0; i < n; i++) {
      const cx = Math.floor(A.hash(i, 51, seed) * W);
      const cy = yMin + Math.floor(A.hash(i, 52, seed) * (yMax - yMin));
      const w = 10 + Math.floor(A.hash(i, 53, seed) * 22);
      b.ellipse(cx, cy, w, 2.5, cols[2]);
      b.poly([cx - w, cy, cx + w, cy, cx + w * 0.3, cy + w * 0.7, cx - w * 0.2, cy + w * 0.9], null, function (x, y, u, v) { return u < 0.4 ? cols[1] : cols[0]; });
      b.hline(cx - w + 2, cx + w - 2, cy - 2, cols[3]);
    }
  }

  function glyphRing(b, cx, cy, r, col) {
    for (let a = 0; a < 64; a++) {
      const t = a / 64 * TAU;
      const x = Math.round(cx + Math.cos(t) * r);
      const y = Math.round(cy + Math.sin(t) * r * 0.3);
      if (a % 4 !== 0) b.set(x, y, col);
    }
  }

  const THEMES = {
    coast: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#1e2a5a', '#3a3a7a', '#7a4a8a', '#d06a7a', '#ffa86a', '#ffd48a'], 0, HOR - 18);
      L[0].ellipse(90, HOR - 26, 16, 16, '#ffe8a8');
      L[0].ellipse(90, HOR - 26, 12, 12, '#fff6d8');
      clouds(L[0], 6, 20, 60, ['#8a4a7a', '#c06a7a', '#f0a08a'], 4);
      sea(L[1], HOR - 18, HOR + 4, ['#ffcf8a', '#3a6aa8', '#2a5a98', '#224a88', '#1c3c72'], 3);
      lighthouse(L[1], 262, HOR - 18, 30, ['#e8e0d0', '#c83a3a', '#5a4a4a']);
      ridge(L[1], HOR - 16, 4, [3, 9], ['#2a3a4a', '#3a4a5a', '#4a5a6a'], 0.4, HOR - 14);
      ridge(L[2], HOR + 2, 5, [2, 7], ['#b08a5a', '#c8a26a', '#dab47a'], 2.2, HOR + 6);
      for (let i = 0; i < 6; i++) { const x = 20 + i * 52 + Math.floor(A.hash(i, 1, 4) * 20); L[2].rect(x, HOR - 4, 2, 8, '#5a4030'); L[2].hline(x - 3, x + 4, HOR - 4, '#7a5a40'); }
      groundPlane(L[3], HOR + 2, ['#c8a26a', '#d4ae74', '#e0bc80', '#e8c88c'], 'sand');
      for (let i = 0; i < 14; i++) { const x = Math.floor(A.hash(i, 3, 4) * W), y = HOR + 12 + Math.floor(A.hash(i, 4, 4) * 60); L[3].set(x, y, '#fff4e0'); L[3].set(x + 1, y, '#e8a0a0'); }
      return L;
    },
    vale: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#2a1a2a', '#4a2a3a', '#7a3a3a', '#b0503a', '#e07a3a', '#f0a050'], 0, HOR + 2);
      clouds(L[0], 7, 14, 70, ['#3a2a2a', '#5a3a36', '#7a4a3e'], 6);
      ridge(L[1], HOR - 14, 12, [2, 4], ['#3a2a2a', '#4a3430', '#5a4036'], 1.1, HOR + 2);
      for (let i = 0; i < 5; i++) { const x = 30 + i * 64; L[1].rect(x, HOR - 22, 14, 10, '#2a1e1e'); L[1].poly([x - 2, HOR - 22, x + 16, HOR - 22, x + 7, HOR - 30], '#1e1616'); if (i % 2) { L[1].set(x + 4, HOR - 18, '#ff8a3a'); L[1].set(x + 5, HOR - 18, '#ffc060'); } }
      ridge(L[2], HOR - 2, 5, [3, 6], ['#4a3a22', '#5a4a2a', '#6a5a32'], 2.4, HOR + 4);
      deadTrees(L[2], HOR + 2, 6, '#1e1414', 6);
      groundPlane(L[3], HOR + 2, ['#5a4a2a', '#6a5632', '#76623a', '#806a40'], 'grass');
      for (let k = 0; k < 7; k++) { const y = HOR + 8 + k * k * 2 + k * 4; for (let x = 0; x < W; x += 2) if (y < H && A.bayer(x, y) < 0.5) L[3].set(x, y, '#4a3a20'); }
      for (let i = 0; i < 20; i++) { const x = Math.floor(A.hash(i, 5, 6) * W), y = HOR + 6 + Math.floor(A.hash(i, 6, 6) * 64); L[3].set(x, y, '#ff7a3a'); }
      return L;
    },
    amber: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#4a2a1a', '#8a4a1a', '#c8742a', '#f0a03a', '#ffd070', '#fff0b0'], 0, HOR + 2);
      L[0].ellipse(210, 46, 22, 22, '#fff2b0');
      L[0].ellipse(210, 46, 17, 17, '#fffbe0');
      mesas(L[1], HOR - 2, 5, ['#7a3a1a', '#a85a26', '#d0803a', '#f0b060'], 2);
      ridge(L[2], HOR, 6, [2, 5], ['#c06a26', '#d8863a', '#eaa456'], 3.1, HOR + 4);
      crystals(L[2], HOR + 2, 5, ['#a8601a', '#ffa83a', '#ffd070', '#fff8d0'], 5, 10, 22);
      groundPlane(L[3], HOR + 2, ['#d8964a', '#e2a656', '#ebb464', '#f0c070'], 'sand');
      return L;
    },
    grotto: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#04101a', '#08202e', '#0e3040', '#144458'], 0, HOR + 2);
      L[0].ellipse(220, 30, 40, 26, '#5ab8d8');
      L[0].ellipse(220, 30, 32, 20, '#a8e8ff');
      beams(L[0], 220, 30, 3, '#c8f4ff', 0.3);
      stalactites(L[1], 14, ['#0a1a22', '#183040'], 8);
      ridge(L[1], HOR - 8, 14, [3, 7], ['#0e2230', '#16303e', '#204454'], 0.9, HOR + 2);
      crystals(L[2], HOR + 2, 4, ['#0e4a5a', '#2a8aa0', '#7fe7ff', '#e0fbff'], 9, 12, 26);
      groundPlane(L[3], HOR + 2, ['#1a3a46', '#224652', '#2a525e', '#325e6a'], 'rock');
      for (let y = HOR + 30; y < HOR + 44; y++) { const t = (y - HOR - 30) / 14; const hw = Math.round(60 + t * 30); for (let x = 200 - hw; x <= 200 + hw; x++) L[3].set(x, y, A.bayer(x, y) < 0.2 ? '#7fe7ff' : '#1e5a72'); }
      return L;
    },
    quarry: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#1a0a0a', '#2a120e', '#3a1a12', '#5a2414', '#7a3216'], 0, HOR + 2);
      for (let k = 0; k < 4; k++) { const y0 = 24 + k * 20; for (let y = y0; y < y0 + 20; y++) for (let x = 0; x < W; x++) L[1].set(x, y, k % 2 ? '#3a2218' : '#4a2c1e'); L[1].hline(0, W - 1, y0, '#6a4028'); for (let x = (k * 13) % 26; x < W; x += 26) L[1].vline(x, y0, y0 + 19, '#2a1810'); }
      for (let i = 0; i < 3; i++) { const x = 40 + i * 110; L[1].vline(x, 10, 100, '#5a3a22'); L[1].vline(x + 1, 10, 100, '#3a2416'); L[1].line(x, 12, x + 30, 30, '#5a3a22'); L[1].vline(x + 30, 30, 50, '#8a8a8a'); }
      ridge(L[2], HOR - 4, 8, [3, 7], ['#2a1810', '#3a2216', '#4a2c1c'], 1.7, HOR + 4);
      for (let i = 0; i < 4; i++) { const x = 30 + i * 80; L[2].ellipse(x, HOR + 1, 18, 4, '#ff6a2a'); L[2].ellipse(x, HOR + 1, 12, 2.5, '#ffc060'); }
      groundPlane(L[3], HOR + 2, ['#3a2a22', '#4a342a', '#563e30', '#604636'], 'rock');
      for (let i = 0; i < 26; i++) { const x = Math.floor(A.hash(i, 7, 8) * W), y = HOR + 4 + Math.floor(A.hash(i, 8, 8) * 66); L[3].set(x, y, i % 3 ? '#ff7a3a' : '#ffd070'); }
      return L;
    },
    windtower: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#2a4a8a', '#3a6aaa', '#5a8ac8', '#8ab0e0', '#c0d8f4', '#e8f2ff'], 0, HOR + 2);
      clouds(L[0], 9, 20, 100, ['#a8c0e0', '#d0e0f4', '#ffffff'], 9);
      for (let i = 0; i < 26; i++) { const y = 10 + Math.floor(A.hash(i, 1, 10) * 90); const x = Math.floor(A.hash(i, 2, 10) * W); L[1].hline(x, x + 10 + (i % 4) * 6, y, '#f0f6ff'); }
      columns(L[2], HOR + 4, 3, 84, ['#5a4a36', '#7a664a', '#9a8460', '#c0aa80'], 4, true);
      groundPlane(L[3], HOR + 2, ['#8a7454', '#96805e', '#a28c68', '#ae9872'], 'tiles');
      return L;
    },
    north: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#0c1a3a', '#14305a', '#1e4a7a', '#2e6a92', '#4a8aa8'], 0, HOR + 2);
      stars(L[0], 70, 70, '#e8f4ff', 12);
      aurora(L[0], 12, 9, ['#8ff0e0', '#5ec8d8', '#4a7ac8']);
      aurora(L[0], 34, 6, ['#c4a8ff', '#8a7ad8', '#4a5aa8']);
      ridge(L[1], HOR - 22, 24, [2, 5], ['#3a5a7a', '#5a7a9a', '#7a9ab8'], 1.9, HOR + 2);
      snowCap(L[1], HOR - 22, 24, [2, 5], 1.9, '#f4faff');
      pines(L[2], HOR + 4, 11, 30, 52, ['#0e3a3a', '#1a5a50'], 13);
      groundPlane(L[3], HOR + 2, ['#2e7a5a', '#38886a', '#429476', '#4ca080'], 'grass');
      for (let i = 0; i < 30; i++) { const x = Math.floor(A.hash(i, 9, 13) * W), y = HOR + 8 + Math.floor(A.hash(i, 10, 13) * 62); L[3].set(x, y, ['#e8f4ff', '#ffd6f0', '#b6fff2'][i % 3]); }
      return L;
    },
    ashwell: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#0e0c12', '#1a1620', '#26202c', '#342a36', '#4a3236'], 0, HOR + 2);
      for (let i = 0; i < 60; i++) { const x = Math.floor(A.hash(i, 1, 14) * W), y = Math.floor(A.hash(i, 2, 14) * HOR); L[0].set(x, y, '#8a8090'); }
      ridge(L[1], HOR - 16, 18, [2, 6], ['#1e1a22', '#2a242e', '#36303a'], 2.3, HOR + 2);
      deadTrees(L[2], HOR + 2, 7, '#141016', 14);
      ridge(L[2], HOR, 5, [3, 8], ['#2a2428', '#3a3236', '#4a4044'], 3.3, HOR + 4);
      groundPlane(L[3], HOR + 2, ['#3a3438', '#443e42', '#4e464a', '#585054'], 'rock');
      for (let y = HOR + 20; y < H; y++) { const t = (y - HOR - 20) / (H - HOR - 20); const hw = Math.round(50 + t * 70); for (let x = 160 - hw; x <= 160 + hw; x++) if (Math.abs(x - 160) > hw - 6 || A.bayer(x, y) < 0.12) L[3].set(x, y, Math.abs(x - 160) > hw - 3 ? '#ff5a3a' : '#2a1a1a'); else L[3].set(x, y, '#1a1214'); }
      return L;
    },
    abyss: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#020108', '#080418', '#120830', '#1c0c44', '#26105a'], 0, H);
      stars(L[0], 140, H, '#e8d8ff', 15);
      aurora(L[0], 16, 12, ['#5ef2c9', '#3a9aa8', '#2a4a8a']);
      aurora(L[0], 46, 10, ['#ff7ab8', '#b45cff', '#4a2a8a']);
      aurora(L[1], 74, 8, ['#ffd66b', '#ff8a3d', '#6a2a5a']);
      islands(L[2], 7, ['#1a1030', '#2a1a48', '#3a2a5a', '#8ff0e0'], 15, 20, 90);
      for (let y = HOR + 2; y < H; y++) {
        const t = (y - HOR) / (H - HOR);
        const hw = Math.round(100 + t * 140);
        for (let x = 160 - hw; x <= 160 + hw; x++) L[3].set(x, y, Math.abs(x - 160) > hw - 2 ? '#8ff0e0' : (A.bayer(x, y) < 0.1 ? '#3a2a6a' : '#140c2a'));
      }
      glyphRing(L[3], 160, HOR + 40, 90, '#5ef2c9');
      L[3].hline(60, 260, HOR + 2, '#c4fff4');
      return L;
    },
    auratower: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#0e0a24', '#1a1440', '#2a1e5a', '#3a2a72', '#4a3a8a'], 0, HOR + 2);
      for (let i = 0; i < 5; i++) { const x = 32 + i * 64; for (let y = 0; y < HOR; y++) for (let w = -4; w <= 4; w++) if (A.bayer(x + w, y) < 0.22 - Math.abs(w) * 0.04) L[0].set(x + w, y, '#b6fff2'); }
      columns(L[1], HOR + 4, 6, 104, ['#2a2450', '#3e3670', '#5a50a0', '#8a80d0'], 5, false);
      crystals(L[2], HOR + 2, 6, ['#2a6a8a', '#5ab8d8', '#b6fff2', '#ffffff'], 16, 14, 34);
      groundPlane(L[3], HOR + 2, ['#3a3266', '#463e76', '#524a86', '#5e5694'], 'marble');
      glyphRing(L[3], 160, HOR + 36, 80, '#b6fff2');
      return L;
    },
    field: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#1c1440', '#2e2060', '#4a2c78', '#7a3a7a', '#c45a6a', '#f09a5a'], 0, HOR + 2);
      stars(L[0], 50, 50, '#fff6d0', 1);
      aurora(L[0], 18, 6, ['#5ef2c9', '#3aa8a0', '#2a6a80']);
      ridge(L[1], HOR - 18, 16, [2, 5], ['#3a2a5a', '#4a3470', '#6a4a8a'], 1.3, HOR + 2);
      ridge(L[2], HOR - 4, 7, [3, 8], ['#1f5030', '#2c6a3a', '#3e8a48'], 2.1, HOR + 4);
      roundTrees(L[2], HOR - 2, 7, 6, 10, ['#173e26', '#255c32', '#3a7d3e'], 3);
      groundPlane(L[3], HOR + 2, ['#3d8442', '#4a9448', '#55a24c', '#5aa84e'], 'grass');
      fadeEdge(L[3], HOR + 2, '#2c6338');
      return L;
    },
    forest: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#0c1a1e', '#12302e', '#1a4a40', '#2a6a52', '#4a8a5a'], 0, HOR + 2);
      pines(L[1], HOR - 4, 22, 30, 60, ['#0f2a22', '#16382a'], 4);
      pines(L[2], HOR + 4, 9, 50, 90, ['#081a12', '#0f2a1c'], 7);
      groundPlane(L[3], HOR + 2, ['#1f4a30', '#2a5a36', '#2d6a3c', '#357040'], 'grass');
      for (let i = 0; i < 18; i++) { const x = Math.floor(A.hash(i, 1, 9) * W), y = HOR + 10 + Math.floor(A.hash(i, 2, 9) * 60); L[3].set(x, y, '#d8ff8a'); }
      return L;
    },
    cave: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#08061a', '#120e2a', '#1c163c', '#28204e'], 0, HOR + 2);
      stalactites(L[1], 16, ['#1a1430', '#2a2246'], 2);
      ridge(L[1], HOR - 10, 14, [3, 7], ['#1a1430', '#241c3e', '#342a56'], 0.7, HOR + 2);
      crystals(L[2], HOR + 2, 7, ['#1f5a6a', '#2fa8a8', '#5ef2c9', '#d8fff4'], 3, 16, 40);
      groundPlane(L[3], HOR + 2, ['#2a2444', '#3e3660', '#463e6a', '#564c80'], 'rock');
      return L;
    },
    town: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#1a1438', '#2a1e54', '#4a2a6a', '#8a3a6a', '#d0705a'], 0, HOR + 2);
      stars(L[0], 40, 40, '#fff6d0', 2);
      rooftops(L[1], HOR - 6, ['#2a1e3a', '#3a2a4a', '#4a3a5a'], '#ffc860', 1);
      rooftops(L[2], HOR + 2, ['#3a2228', '#5a3438', '#7a4a42'], '#ffd27a', 5);
      groundPlane(L[3], HOR + 2, ['#5a5670', '#6a6680', '#7e7a96', '#8a86a0'], 'cobble');
      return L;
    },
    snow: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#2a3a6a', '#3a5a8a', '#5a7aaa', '#8aa6cc', '#c0d4ee'], 0, HOR + 2);
      ridge(L[1], HOR - 20, 22, [2, 5], ['#4a5a8a', '#6a7aaa', '#8a9ac8'], 0.9, HOR + 2);
      snowCap(L[1], HOR - 20, 22, [2, 5], 0.9, '#eef4ff');
      pines(L[2], HOR + 4, 10, 34, 56, ['#123a3a', '#1e5a50'], 8, '#e8f0ff');
      groundPlane(L[3], HOR + 2, ['#b8c6e6', '#cad6ee', '#dce6f6', '#e8eefa'], 'snow');
      return L;
    },
    desert: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#3a1a4a', '#7a2a5a', '#c04a4a', '#f08a4a', '#ffc070'], 0, HOR + 2);
      L[0].ellipse(240, 70, 18, 18, '#fff0b0');
      L[0].ellipse(240, 70, 14, 14, '#fff8d8');
      ridge(L[1], HOR - 14, 10, [2, 3], ['#8a3a3a', '#a84a3a', '#c86a4a'], 1.7, HOR + 2);
      ridge(L[2], HOR, 6, [3, 4], ['#b06a3a', '#cf8a4a', '#e0a860'], 2.6, HOR + 4);
      groundPlane(L[3], HOR + 2, ['#cf9e5a', '#d8aa64', '#e2b870', '#e9c47e'], 'sand');
      return L;
    },
    castle: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#0e0a18', '#16102a', '#1e1636'], 0, HOR + 2);
      castleWall(L[1], ['#1e1a2e', '#342e4c', '#443c62'], 1);
      columns(L[2], HOR + 4, 4, 100, ['#1e1a2e', '#342e4c', '#4c446c', '#6c6290'], 2, false);
      groundPlane(L[3], HOR + 2, ['#26203a', '#3a3254', '#423a5e', '#524870'], 'carpet');
      return L;
    },
    ruins: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#2a2260', '#4a3a8a', '#6a5aaa', '#9a8acc', '#d0c0ee'], 0, HOR + 2);
      aurora(L[0], 22, 8, ['#c88aff', '#8a6ad8', '#5a4aa8']);
      for (let i = 0; i < 5; i++) {
        const cx = 30 + i * 64, cy = 40 + (i % 2) * 18;
        L[1].poly([cx - 16, cy, cx + 16, cy, cx + 10, cy + 8, cx - 8, cy + 10], null, function (x, y, u, v) { return v < 0.3 ? '#a8a4cc' : '#58528a'; });
        L[1].rect(cx - 6, cy - 10, 4, 10, '#7a74aa'); L[1].rect(cx + 4, cy - 6, 4, 6, '#7a74aa');
      }
      columns(L[2], HOR + 4, 5, 70, ['#3a3460', '#58528a', '#7a74aa', '#a8a4cc'], 3, true);
      groundPlane(L[3], HOR + 2, ['#7e78a6', '#8a84b0', '#a29ec4', '#aeaad0'], 'marble');
      return L;
    },
    void: function () {
      const L = [sky(), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#040208', '#0c0618', '#160a2a', '#22103c', '#2e1448'], 0, H);
      stars(L[0], 120, H, '#d8c8ff', 7);
      aurora(L[0], 30, 10, ['#ff7a3d', '#b45cff', '#3a1a6a']);
      aurora(L[1], 60, 14, ['#5ef2c9', '#2a8a9a', '#1a3a5a']);
      for (let i = 0; i < 9; i++) {
        const cx = Math.floor(A.hash(i, 1, 11) * W), cy = 20 + Math.floor(A.hash(i, 2, 11) * 80), s = 3 + Math.floor(A.hash(i, 3, 11) * 8);
        L[2].poly([cx - s, cy, cx, cy - s * 0.6, cx + s, cy, cx + s * 0.4, cy + s], null, function (x, y, u, v) { return v < 0.35 ? '#6a4a9a' : '#2a1a4a'; });
      }
      for (let y = HOR + 2; y < H; y++) {
        const t = (y - HOR) / (H - HOR);
        const hw = Math.round(90 + t * 150);
        for (let x = 160 - hw; x <= 160 + hw; x++) L[3].set(x, y, Math.abs(x - 160) > hw - 2 ? '#b45cff' : (A.bayer(x, y) < 0.15 ? '#2a1a4a' : '#160c28'));
      }
      L[3].hline(70, 250, HOR + 2, '#d8a8ff');
      return L;
    }
  };

  A.bgNames = Object.keys(THEMES);
  A.bgBufs = function (name) { return (THEMES[name] || THEMES.field)(); };
  A.bgLayers = function (name) {
    const L = (THEMES[name] || THEMES.field)();
    return L.map(function (b) {
      const cv = b.toCanvas();
      const mc = A.makeCanvas(W * 2, H * 2);
      mc.ctx.imageSmoothingEnabled = false;
      mc.ctx.drawImage(cv, 0, 0, W * 2, H * 2);
      return mc.canvas;
    });
  };
})();
