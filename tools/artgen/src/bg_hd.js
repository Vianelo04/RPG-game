(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const R = A.Retro;

  const W = 640;
  const H = 360;
  const DY = 24;
  const GY = 204;
  const TAU = Math.PI * 2;
  const DEEP = '#22151e';

  const HD = {
    field: { ts: 'grass', mid: 'trees', trees: [0, 1, 2], count: 4, line: 'oak', ground: 'grass', props: ['tuft', 'stone', 'flower'], hill: true },
    forest: { ts: 'forest', mid: 'trees', trees: [0, 1, 2, 1], count: 6, line: 'pine', ground: 'grass', props: ['tuft', 'stone', 'mush'], hill: true },
    north: { ts: 'north', mid: 'trees', trees: [0, 1, 0, 2], count: 5, line: 'pine', ground: 'grass', props: ['tuft', 'stone', 'flower'], hill: true },
    vale: { ts: 'valley', mid: 'dead', keepMid: true, ground: 'grass', props: ['tuft', 'stone', 'ember'] },
    coast: { ts: 'coast', mid: 'trees', trees: [0, 1], count: 3, ground: 'sand', props: ['shell', 'stone', 'dry'], keepMid: true },
    desert: { ts: 'desert', mid: 'trees', trees: [0, 1, 0], count: 3, ground: 'sand', props: ['stone', 'dry', 'bone'], keepMid: true },
    amber: { ts: 'desert', mid: 'keep', ground: 'sand', props: ['stone', 'dry'] },
    snow: { ts: 'snow', mid: 'trees', trees: [0, 1, 0, 1], count: 5, line: 'pine', ground: 'snow', props: ['snowstone', 'twig'], hill: true, snowHill: true },
    cave: { ts: 'cave', mid: 'keep', ground: 'floor', props: ['stone', 'shard'] },
    grotto: { ts: 'grotto', mid: 'keep', ground: 'keep', props: ['stone'] },
    quarry: { fine: true, ts: 'quarry', mid: 'keep', ground: 'floor', props: ['stone', 'ember'] },
    town: { fine: true, ts: 'town', mid: 'houses', keepMid: true, ground: 'path', props: ['pebble'] },
    castle: { fine: true, ts: 'castle', mid: 'keep', ground: 'keep', props: [] },
    ruins: { fine: true, ts: 'ruins', mid: 'keep', ground: 'floor', props: ['stone', 'moss'] },
    windtower: { fine: true, ts: 'windtower', mid: 'keep', ground: 'floor', props: ['pebble'] },
    auratower: { fine: true, ts: 'aurora', mid: 'keep', ground: 'keep', props: ['pebble'] },
    ashwell: { ts: 'void', mid: 'keep', ground: 'keep', props: ['stone', 'ember'] },
    abyss: { ts: 'abyss', mid: 'keep', ground: 'keep', props: [] },
    void: { ts: 'void', mid: 'keep', ground: 'keep', props: [] }
  };

  const SNOWP = ['#8e98b0', '#b2bacb', '#cdd3de', '#e2e6ee', '#f4f6fa'];
  const LCACHE = new Map();
  function lt(c, k) { const key = 'l' + c + k; let v = LCACHE.get(key); if (!v) { v = R.light(c, k); LCACHE.set(key, v); } return v; }
  function dk(c, k) { const key = 'd' + c + k; let v = LCACHE.get(key); if (!v) { v = R.dark(c, k); LCACHE.set(key, v); } return v; }
  function mx(a, b, t) { if (t <= 0) return a; const key = 'm' + a + b + Math.round(t * 50); let v = LCACHE.get(key); if (!v) { v = A.mix(a, b, Math.round(t * 50) / 50); LCACHE.set(key, v); } return v; }
  function base7(c) { return c && c.length > 7 ? c.slice(0, 7) : c; }
  function wx(x) { return ((Math.round(x) % W) + W) % W; }
  function hh(a, b, s) { return A.hash(a | 0, b | 0, s | 0); }

  function vn(x, y, s, cell) {
    const n = Math.max(1, Math.round(W / cell));
    const gx = x / cell, gy = y / cell;
    const x0 = Math.floor(gx), y0 = Math.floor(gy);
    const fx = gx - x0, fy = gy - y0;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const v = function (i, j) { return A.hash(((i % n) + n) % n, j, s); };
    const a = v(x0, y0), b = v(x0 + 1, y0), c = v(x0, y0 + 1), d = v(x0 + 1, y0 + 1);
    return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
  }
  function fbm(x, y, s) { return vn(x, y, s, 40) * 0.5 + vn(x, y, s + 7, 20) * 0.3 + vn(x, y, s + 13, 10) * 0.2; }
  function per(x, k, ph) { return Math.sin((x / W) * TAU * k + (ph || 0)); }

  function tone(p, v) {
    if (v > 0.55) return p[3];
    if (v > -0.2) return p[2];
    if (v > -0.75) return p[1];
    return p[0];
  }

  function up(src, dy, stretch) {
    const b = R.buf(W, H);
    if (src.native) {
      for (let y = 0; y < H; y++) {
        const sy = Math.min(H - 1, y + dy);
        for (let x = 0; x < W; x++) { const c = src.nb.c[sy * W + x]; if (c) b.c[y * W + x] = c; }
      }
      return b;
    }
    for (let y = 0; y < H; y++) {
      let sy;
      if (stretch) sy = y < GY ? -1 : Math.min(src.h - 1, Math.floor((228 + (y - GY) * (H - 228) / (H - GY)) / 2));
      else sy = Math.floor((y + dy) / 2);
      if (sy < 0) continue;
      if (sy >= src.h) sy = src.h - 1;
      for (let x = 0; x < W; x++) {
        const c = src.c[sy * src.w + (x >> 1)];
        if (c) b.c[y * W + x] = c;
      }
    }
    return b;
  }

  function blend(b, x, y, c, a, wrap) {
    x = wrap ? wx(x) : Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const e = b.c[y * W + x];
    b.c[y * W + x] = e ? mx(e, c, a) : null;
  }

  function put(b, x, y, c, wrap) {
    x = wrap ? wx(x) : Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H || !c) return;
    b.c[y * W + x] = c;
  }

  function stamp(b, src, ox, oy, haze, k, wrap, shadowOnly) {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      const c = src.c[y * src.w + x];
      if (!c) continue;
      if (c.length > 7) {
        const a = parseInt(c.slice(7, 9), 16) / 255;
        blend(b, ox + x, oy + y, c.slice(0, 7), a, wrap);
        continue;
      }
      if (shadowOnly) continue;
      put(b, ox + x, oy + y, haze ? mx(c, haze, k) : c, wrap);
    }
  }

  function outlineBuf(src, k) {
    src.outline(function (n) { return mx(base7(n), DEEP, k === undefined ? 0.55 : k); });
  }

  function colTop(b, x) {
    for (let y = 0; y < H; y++) if (b.c[y * W + x]) return y;
    return H;
  }

  function texturize(b, seed, o) {
    const tops = [];
    for (let x = 0; x < W; x++) tops.push(colTop(b, x));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let c = b.c[i];
      if (!c) continue;
      const top = tops[x];
      const left = x > 0 ? tops[x - 1] : tops[W - 1];
      const right = x < W - 1 ? tops[x + 1] : tops[0];
      if (o.rim && top > 2 && y - top < o.rim && (y - top === 0 || left > y - 1 || right > y - 1 || y - top < 2)) c = lt(c, 0.1);
      const n = o.fine ? vn(x, y, seed, 8) * 0.6 + vn(x, y, seed + 5, 4) * 0.4 : fbm(x, y, seed);
      const ck = A.bayer(x, y);
      if (n > 0.6 + ck * 0.06) c = lt(c, o.amp || 0.05);
      else if (n < 0.4 - ck * 0.06) c = dk(c, (o.amp || 0.05) * 1.3);
      if (o.speck && hh(x, y, seed + 3) < o.speck) c = hh(x, y, seed + 4) < 0.5 ? lt(c, 0.08) : dk(c, 0.1);
      if (o.haze && o.fog) {
        const t = Math.max(0, Math.min(1, (y - o.fogY0) / Math.max(1, o.fogY1 - o.fogY0)));
        const k = o.fog * (o.fogInv ? 1 - t : t);
        if (k > 0.01) c = mx(c, o.haze, k + (A.bayer(x, y) - 0.5) * 0.04);
      }
      b.c[i] = c;
    }
  }

  function hills(b, S, haze, seed, baseY, amp, k0, snow) {
    const p = (snow ? SNOWP.slice(1) : S.grass).map(function (c) { return mx(dk(c, 0.04), haze, k0); });
    const bl = S.blade.map(function (c) { return mx(c, haze, k0); });
    for (let x = 0; x < W; x++) {
      const h = per(x, 2, seed) * amp * 0.6 + per(x, 5, seed * 2.1) * amp * 0.3 + per(x, 11, seed * 3.3) * amp * 0.12;
      const top = Math.round(baseY - Math.abs(h) - amp * 0.2);
      const slope = per(x + 2, 2, seed) - per(x - 2, 2, seed);
      for (let y = top; y < GY + 14; y++) {
        const d = y - top;
        const n = fbm(x, y, seed * 31 + 5);
        let v = (h > 0 ? -1 : 1) * slope * 6 - d / 40 + (n - 0.5) * 0.9;
        let c = tone(p, v + 0.25);
        if (d < 2) c = snow ? '#e4ecf6' : p[3];
        else if (snow && d < 5 + Math.round(n * 4)) c = d % 2 && A.bayer(x, y) > 0.5 ? '#c6d0e0' : '#dbe4f0';
        put(b, x, y, c, true);
      }
      if (!snow && hh(x, 1, seed + 9) < 0.35) {
        const len = 1 + Math.floor(hh(x, 2, seed + 9) * 3);
        for (let k = 1; k <= len; k++) put(b, x, top - k, k === len ? bl[2] : bl[1], true);
      }
    }
  }

  function lineTrees(b, S, kind, haze, seed, baseY, k0) {
    const p = (S.leaf || S.grass).map(function (c) { return mx(c, haze, k0); });
    const n = kind === 'pine' ? 46 : 30;
    for (let i = 0; i < n; i++) {
      const cx = (i + hh(i, 1, seed) * 0.8) * W / n;
      const s = 0.7 + hh(i, 2, seed) * 0.6;
      if (kind === 'pine') {
        const h = Math.round(22 * s + 8), w = Math.round(h * 0.32);
        for (let y = 0; y < h; y++) {
          const t = y / h;
          const hw = Math.max(0, Math.round(w * t + ((y % 5) === 4 ? 1 : 0)));
          for (let x = -hw; x <= hw; x++) put(b, cx + x, baseY - h + y, tone(p, -x / (w + 1) * 1.2 - t * 0.4 + 0.3), true);
        }
      } else {
        const r = 9 * s + 4;
        const blobs = [[0, -r * 1.1, r], [-r * 0.7, -r * 0.6, r * 0.75], [r * 0.7, -r * 0.55, r * 0.8]];
        blobs.forEach(function (q, bi) {
          const ex = cx + q[0], ey = baseY + q[1], rr = q[2];
          for (let y = Math.floor(ey - rr); y <= ey + rr; y++) for (let x = Math.floor(ex - rr); x <= ex + rr; x++) {
            const nx = (x - ex) / rr, ny = (y - ey) / rr;
            if (nx * nx + ny * ny > 1) continue;
            const nz = vn(x, y, seed + bi, 6);
            put(b, x, y, tone(p, -0.6 * nx - 0.8 * ny + (nz - 0.5) * 0.8), true);
          }
        });
      }
    }
    for (let x = 0; x < W; x++) for (let y = baseY - 2; y < GY + 14; y++) put(b, x, y, p[1], true);
  }

  function midTrees(b, d, S, haze) {
    const n = d.count;
    const list = [];
    for (let i = 0; i < n; i++) {
      const cx = Math.round((i + 0.2 + hh(i, 5, 17) * 0.6) * W / n);
      list.push({ cx: cx, v: d.trees[i % d.trees.length], back: i % 2 === 1 });
    }
    list.sort(function (a, c) { return (a.back ? 0 : 1) - (c.back ? 0 : 1); });
    list.forEach(function (t, i) {
      const tb = A.tall64Buf(d.ts, 'tree', t.v, 0);
      const by = GY + (t.back ? -2 : 8);
      stamp(b, tb, t.cx - 64, by - 154, haze, t.back ? 0.26 : 0.12, true);
    });
  }

  function bush(b, cx, by, r, p, seed, wrap, haze, k) {
    const o = R.buf(Math.ceil(r * 4 + 6), Math.ceil(r * 2.4 + 6));
    const ox = Math.floor(o.w / 2), oy = o.h - 3;
    [[0, -r * 0.9, r], [-r * 0.9, -r * 0.55, r * 0.75], [r * 0.95, -r * 0.5, r * 0.7]].forEach(function (q, bi) {
      o.ellipse(ox + q[0], oy + q[1], q[2], q[2] * 0.85, null, function (nx, ny, dd, x, y) {
        const nz = vn(x + cx, y, seed + bi, 4);
        return tone(p, -0.6 * nx - 0.8 * ny - dd * 0.2 + (nz - 0.5) * 0.9);
      });
    });
    for (let i = 0; i < r * 3; i++) {
      const x = Math.floor(hh(i, 1, seed) * o.w), y = Math.floor(hh(i, 2, seed) * o.h);
      const c = o.get(x, y);
      if (c === p[2]) { o.set(x, y, p[3]); o.set(x + 1, y + 1, p[1]); }
    }
    outlineBuf(o, 0.6);
    stamp(b, o, cx - ox, by - oy, haze, k || 0, wrap);
  }

  function groundTiles(b, d, S, haze) {
    const name = d.ground;
    const nv = name === 'path' || name === 'floor' ? 3 : 4;
    const tiles = [];
    for (let v = 0; v < nv; v++) tiles.push(A.tile64Buf(d.ts, name, 0, v));
    let tv = 0;
    for (let y = GY; y < H; y++) {
      const t = (y - GY) / (H - GY);
      tv += 0.55 + 0.5 * t;
      const ty = Math.floor(tv);
      const row = Math.floor(ty / 64);
      for (let x = 0; x < W; x++) {
        const col = Math.floor(x / 64);
        const tile = tiles[Math.floor(hh(col, row, 77) * nv) % nv];
        let c = base7(tile.c[(ty % 64) * 64 + (x % 64)]) || S.grass[2];
        const far = Math.pow(1 - t, 2.2);
        if (far > 0.02) c = mx(c, mx(dk(c, 0.18), haze, 0.35), Math.min(1, far * 0.9 + (A.bayer(x, y) - 0.5) * 0.06));
        b.c[y * W + x] = c;
      }
    }
  }

  function groundProc(b, d, S, haze) {
    const g = d.ground;
    const p0 = g === 'grass' ? S.grass : g === 'sand' ? S.sand : SNOWP;
    const p = g === 'grass' ? p0 : [p0[0], p0[2], p0[3], A.mix(p0[3], p0[4], 0.6), p0[4]];
    const rows = [];
    let tv = 0;
    for (let y = GY; y < H; y++) {
      const t = (y - GY) / (H - GY);
      tv += 0.5 + 0.6 * t;
      rows.push(tv);
      for (let x = 0; x < W; x++) {
        const ty = tv * 1.6;
        const n = fbm(x, ty, 61) + (vn(x, ty, 91, 160) - 0.5) * 0.5;
        const ck = (x + y) % 2 === 0;
        let c = p[2];
        if (n < 0.3) c = p[1];
        else if (n < 0.34) c = ck ? p[1] : p[2];
        else if (n > 0.7) c = p[3];
        else if (n > 0.66) c = ck ? p[3] : p[2];
        const far = Math.pow(1 - t, 2.2);
        if (far > 0.02) c = mx(c, mx(dk(c, 0.22), haze, 0.14), Math.min(1, far * 0.85 + (A.bayer(x, y) - 0.5) * 0.06));
        b.c[y * W + x] = c;
      }
    }
    if (g === 'grass') {
      const bl = S.blade;
      for (let i = 0; i < 5200; i++) {
        const t = Math.pow(hh(i, 1, 63), 0.9);
        const y = Math.round(GY + 2 + t * (H - GY - 2));
        const x = Math.floor(hh(i, 2, 63) * W);
        const h = 1 + Math.round(t * 2.4 + hh(i, 3, 63));
        const lean = i % 4 === 0 ? 1 : i % 4 === 2 ? -1 : 0;
        const far = Math.pow(1 - t, 2.2) * 0.7;
        for (let k = 0; k < h; k++) {
          let c = k === h - 1 ? bl[i % 5 === 0 ? 3 : 2] : bl[1];
          if (far > 0.05) c = mx(c, dk(c, 0.2), far);
          put(b, x + (k === h - 1 ? lean : 0), y - k, c);
        }
      }
    } else if (g === 'sand') {
      for (let k = 0; k < 12; k++) {
        const ty = 10 + k * 16;
        const ph = hh(k, 1, 71) * 6.28;
        let yy = -1;
        for (let j = 0; j < rows.length; j++) if (rows[j] >= ty) { yy = GY + j; break; }
        if (yy < 0) break;
        const t = (yy - GY) / (H - GY);
        const amp = 1 + t * 3;
        for (let x = 0; x < W; x++) {
          if ((x + k * 37) % (60 + k * 7) > 44) continue;
          const y = yy + Math.round(Math.sin(x / W * TAU * (3 + k % 3) + ph) * amp);
          const c0 = b.get(x, y);
          if (!c0) continue;
          put(b, x, y, dk(c0, 0.08));
          put(b, x, y - 1, lt(c0, 0.06));
        }
      }
      for (let i = 0; i < 900; i++) { const x = Math.floor(hh(i, 1, 73) * W), y = GY + 3 + Math.floor(hh(i, 2, 73) * (H - GY - 3)); const c0 = b.get(x, y); if (c0) put(b, x, y, i % 3 ? dk(c0, 0.1) : lt(c0, 0.1)); }
    } else {
      for (let i = 0; i < 260; i++) {
        const t = hh(i, 1, 79);
        const y = Math.round(GY + 4 + t * (H - GY - 6));
        const x = Math.floor(hh(i, 2, 79) * W);
        const l = 2 + Math.round(t * 5);
        for (let k = 0; k < l; k++) { put(b, x + k, y, p[1]); if (k < l - 1) put(b, x + k, y - 1, p[4]); }
      }
      for (let i = 0; i < 400; i++) { const x = Math.floor(hh(i, 3, 79) * W), y = GY + 3 + Math.floor(hh(i, 4, 79) * (H - GY - 3)); put(b, x, y, '#ffffff'); }
    }
  }

  function groundEdge(b, d, S, haze, g0) {
    const isGrass = d.ground === 'grass';
    const p = isGrass ? S.blade : null;
    for (let y = GY; y < g0; y++) for (let x = 0; x < W; x++) b.c[y * W + x] = null;
    for (let x = 0; x < W; x++) {
      const c0 = b.c[(g0 + 1) * W + x];
      if (!c0) continue;
      const dark = dk(c0, 0.06);
      put(b, x, g0, dark);
      if (isGrass) {
        const len = Math.floor(hh(x, 3, 41) * hh(x >> 3, 4, 41) * 7);
        for (let k = 1; k <= len; k++) put(b, x, g0 - k, mx(k === len ? p[2] : p[1], haze, 0.15));
      } else if (hh(x, 3, 41) < 0.3) put(b, x, g0 - 1, dark);
    }
  }

  function shadowBlob(b, cx, cy, rx, ry, a) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const q = nx * nx + ny * ny;
      if (q > 1) continue;
      blend(b, x, y, '#1a1424', a * (q < 0.5 ? 1 : 0.6));
    }
  }

  function deadTree(b, cx, by, h, seed, haze, k) {
    const bark = ['#1e1416', '#2e2022', '#43302e', '#5a423a', '#70564a'];
    const o = R.buf(220, Math.ceil(h) + 12);
    const ox = 110, oy = o.h - 4;
    function limb(x, y, ang, len, w, depth) {
      const steps = Math.ceil(len);
      let px = x, py = y;
      for (let s2 = 0; s2 < steps; s2++) {
        const t = s2 / steps;
        const ww = Math.max(0.6, w * (1 - t * 0.6));
        const a = ang + Math.sin(s2 * 0.25 + seed) * 0.08;
        px += Math.cos(a); py += Math.sin(a);
        for (let q = -Math.ceil(ww); q <= Math.ceil(ww); q++) {
          const nx = q / Math.max(1, ww);
          if (Math.abs(q) > ww) continue;
          const xx = px + q * Math.abs(Math.sin(a)), yy = py - q * Math.cos(a) * 0.2;
          o.set(xx, yy, tone(bark, -nx * 1.2 + 0.1 + (hh(Math.round(xx), Math.round(yy), seed) - 0.5) * 0.4));
        }
      }
      if (depth <= 0 || len < 6) return;
      const nb = depth > 2 ? 2 : 2 + (hh(depth, seed, 3) < 0.5 ? 1 : 0);
      for (let i = 0; i < nb; i++) {
        const da = (i - (nb - 1) / 2) * (0.55 + hh(i, depth, seed) * 0.35);
        limb(px, py, ang + da, len * (0.55 + hh(i, depth + 7, seed) * 0.2), w * 0.62, depth - 1);
      }
    }
    for (let x = -10; x <= 10; x++) if (Math.abs(x) > 5) o.set(ox + x, oy - (10 - Math.abs(x)) * 0.25, bark[1]);
    limb(ox, oy, -Math.PI / 2 + (hh(seed, 1, 9) - 0.5) * 0.15, h * 0.42, 6, 4);
    outlineBuf(o, 0.5);
    stamp(b, o, cx - ox, by - oy, haze, k, true);
  }

  function stone(b, x, y, s, S, seed) {
    const p = S.rockP || S.stone;
    const rx = Math.max(2, s), ry = Math.max(1.5, s * 0.62);
    shadowBlob(b, x + 1, y + 1, rx + 1, ry * 0.6 + 1, 0.35);
    const o = R.buf(Math.ceil(rx * 2 + 4), Math.ceil(ry * 2 + 4));
    const ox = o.w / 2, oy = o.h / 2;
    o.ellipse(ox, oy, rx, ry, null, function (nx, ny, dd, xx, yy) {
      return tone(p, -0.5 * nx - 0.9 * ny + (hh(xx, yy, seed) - 0.5) * 0.5);
    });
    outlineBuf(o, 0.6);
    stamp(b, o, Math.round(x - ox), Math.round(y - oy - ry * 0.4), null, 0, false);
  }

  function tuft(b, x, y, s, S, dry) {
    const bl = dry ? ['#5e4a2e', '#7a6038', '#a88a52', '#c8ac70'] : S.blade;
    const n = 3 + Math.floor(s * 1.6);
    const hmax = 2 + s * 2.2;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n * 2 - 1;
      const h = Math.max(2, Math.round(hmax * (1 - u * u * 0.6) * (0.75 + 0.25 * hh(i, x, y))));
      const bx = x + Math.round(u * n * 0.7);
      const lean = u < -0.2 ? -1 : u > 0.2 ? 1 : 0;
      for (let k = 0; k < h; k++) {
        const xx = bx + (k > h * 0.55 ? lean : 0) + (k > h * 0.85 && Math.abs(u) > 0.6 ? lean : 0);
        put(b, xx, y - k, k >= h - 1 ? bl[3] : k > h * 0.45 ? (i % 2 ? bl[2] : bl[1]) : bl[1]);
      }
    }
    for (let i = -Math.ceil(n * 0.7); i <= Math.ceil(n * 0.7); i++) put(b, x + i, y + 1, bl[0]);
  }

  function flower(b, x, y, S, seed) {
    const f = S.flowers;
    const c = f[Math.floor(hh(x, y, seed) * f.length) % f.length];
    put(b, x, y + 1, S.blade[1]); put(b, x, y, S.blade[2]);
    put(b, x, y - 1, c); put(b, x - 1, y - 1, dk(c, 0.12)); put(b, x + 1, y - 1, dk(c, 0.12)); put(b, x, y - 2, lt(c, 0.12));
  }

  function props(b, d, S, haze) {
    const list = d.props || [];
    if (!list.length) return;
    const N = 120;
    for (let i = 0; i < N; i++) {
      const t = Math.pow(hh(i, 1, 91), 0.85);
      const y = Math.round(GY + 12 + t * (H - GY - 16));
      const x = Math.round(hh(i, 2, 91) * W);
      const kind = list[i % list.length];
      const s = 0.8 + t * 2.8;
      if (kind === 'tuft') tuft(b, x, y, s, S, false);
      else if (kind === 'dry') { if (i % 2 === 0) tuft(b, x, y, s * 0.8, S, true); }
      else if (kind === 'flower') { if (i % 2 === 0) { flower(b, x, y, S, 5); flower(b, x + 3, y + 1, S, 6); flower(b, x - 2, y + 2, S, 7); } }
      else if (kind === 'stone') { if (i % 2 === 0) stone(b, x, y, (i % 6 === 0 ? 2.2 : 1) + s * (i % 6 === 0 ? 1.5 : 0.6), S, i); }
      else if (kind === 'snowstone') {
        if (i % 3 === 0) { stone(b, x, y, 1.5 + s * 1.4, S, i); const r = Math.round(1.5 + s * 1.4); for (let k = -r + 1; k < r; k++) put(b, x + k, Math.round(y - r * 0.62 - r * 0.4) , '#eef3fa'); }
        else put(b, x, y, '#c4cee0');
      }
      else if (kind === 'twig') { if (i % 4 === 0) { const l = Math.round(3 + s * 2); for (let k = 0; k < l; k++) put(b, x + k, y - (k > l / 2 ? 1 : 0), '#5a4434'); } }
      else if (kind === 'pebble') { const c = b.get(x, y); if (c) { put(b, x, y, dk(c, 0.18)); put(b, x + 1, y, dk(c, 0.1)); put(b, x, y - 1, lt(c, 0.08)); } }
      else if (kind === 'shell') { if (i % 3 === 0) { put(b, x, y, '#f4e8dc'); put(b, x + 1, y, '#e0a8a0'); put(b, x, y - 1, '#fff6ee'); put(b, x + 1, y + 1, '#a87a6a'); } }
      else if (kind === 'bone') { if (i % 6 === 0) { const l = Math.round(4 + s * 2); for (let k = 0; k < l; k++) put(b, x + k, y, '#e8dcc0'); put(b, x, y - 1, '#f4ecd8'); put(b, x + l - 1, y - 1, '#f4ecd8'); put(b, x, y + 1, '#a89878'); put(b, x + l - 1, y + 1, '#a89878'); } }
      else if (kind === 'mush') { if (i % 3 === 0) { put(b, x, y, '#e8dcc8'); put(b, x, y - 1, '#e8dcc8'); put(b, x - 1, y - 2, '#a83a3a'); put(b, x, y - 2, '#d05a4a'); put(b, x + 1, y - 2, '#a83a3a'); put(b, x, y - 3, '#e88a7a'); } }
      else if (kind === 'ember') { if (i % 4 === 0) { put(b, x, y, '#ff8a3a'); put(b, x + 1, y, '#ffc060'); } }
      else if (kind === 'shard') { if (i % 4 === 0) { const c = S.crystal; const h = Math.round(3 + s * 2); for (let k = 0; k < h; k++) { put(b, x, y - k, c[3]); if (k < h - 1) put(b, x + 1, y - k, c[2]); if (k < h / 2) put(b, x - 1, y - k, c[1]); } put(b, x, y - h, c[4]); } }
      else if (kind === 'moss') { if (i % 2 === 0) { for (let k = -2; k <= 2; k++) if (hh(x + k, y, 3) < 0.7) put(b, x + k, y, k % 2 ? '#4a6a3a' : '#5e7e44'); } }
    }
  }

  function skyHaze(L0) {
    for (let y = GY - 2; y > 0; y--) { const c = L0.c[y * W + 320]; if (c) return c; }
    return '#808080';
  }

  A.bgLayersHD = function (name) {
    const d = HD[name] || HD.field;
    const S = A.tileSetPal64[d.ts] || A.tileSetPal64.grass;
    const src = A.bgBufs(name);
    const keepGround = d.ground === 'keep';
    const L = [up(src[0], DY), up(src[1], DY), d.mid === 'keep' || d.keepMid ? up(src[2], DY) : R.buf(W, H), keepGround ? up(src[3], 0, true) : R.buf(W, H)];
    for (let y = H - DY; y < H; y++) for (let x = 0; x < W; x++) if (!L[0].c[y * W + x]) L[0].c[y * W + x] = L[0].c[(H - DY - 1) * W + x];
    const haze = skyHaze(L[0]);
    texturize(L[1], 11, { rim: 3, amp: d.fine ? 0.035 : 0.05, fine: d.fine, haze: haze, fog: 0.4, fogY0: GY - 70, fogY1: GY });
    if (d.line) lineTrees(L[1], S, d.line, haze, 23, GY - 6, d.snowHill ? 0.4 : 0.5);
    if (d.mid === 'keep' || d.keepMid) texturize(L[2], 19, { rim: 2, amp: d.fine ? 0.035 : 0.05, fine: d.fine, haze: haze, fog: 0.18, fogY0: GY - 30, fogY1: GY + 10 });
    if (d.hill) hills(L[2], S, haze, 1.7, GY - 14, 14, d.snowHill ? 0.18 : 0.16, d.snowHill);
    if (d.mid === 'dead') {
      for (let i = 0; i < 4; i++) deadTree(L[2], Math.round((i + 0.3 + hh(i, 1, 5) * 0.4) * W / 4), GY + 8, 120 + hh(i, 2, 5) * 50, 40 + i, haze, i % 2 ? 0.25 : 0.1);
    }
    if (d.mid === 'houses') {
      for (let i = 0; i < 5; i++) {
        const hb = A.tall64Buf(d.ts, 'house_front', 0, 0);
        stamp(L[2], hb, Math.round((i + 0.5) * W / 5) - 64 + Math.round((hh(i, 1, 7) - 0.5) * 30), GY + 6 - 160, haze, 0.12, true);
      }
    }
    if (d.mid === 'trees') {
      midTrees(L[2], d, S, haze);
      if (d.hill) {
        for (let i = 0; i < 7; i++) {
          const cx = (i + hh(i, 9, 3) * 0.7) * W / 7;
          bush(L[2], cx, GY + 6, 7 + hh(i, 8, 3) * 6, (S.leaf || S.grass), 300 + i, true, haze, 0.1);
        }
      }
    }
    if (!keepGround) {
      if (d.ground === 'grass' || d.ground === 'sand' || d.ground === 'snow') groundProc(L[3], d, S, haze);
      else groundTiles(L[3], d, S, haze);
      groundEdge(L[3], d, S, haze, d.hill ? GY + 8 : GY);
    } else {
      texturize(L[3], 29, { amp: 0.03, fine: true, speck: 0.02 });
    }
    if (d.dark) for (let i = 0; i < L[3].c.length; i++) if (L[3].c[i]) L[3].c[i] = dk(L[3].c[i], d.dark);
    props(L[3], d, S, haze);
    return L;
  };

  A.bgHDNames = Object.keys(HD);
  A.bgLayers = function (name) {
    return A.bgLayersHD(name).map(function (b) { return b.toCanvas(); });
  };
})();
