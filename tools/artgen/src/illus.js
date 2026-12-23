(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const R = A.Retro;
  const S = 64;
  const INK = '#140c22';
  const PI = Math.PI;

  const PAL = {
    none: { bg: '#4a5a8a', a: '#dfe6f2', b: '#ffb347' },
    fire: { bg: '#a8341c', a: '#ff7a2a', b: '#ffe066' },
    ice: { bg: '#1f5a9a', a: '#8ae0ff', b: '#e8fbff' },
    thunder: { bg: '#4a2a8a', a: '#ffe03a', b: '#fff8c0' },
    wind: { bg: '#1f7a5a', a: '#7ef0b0', b: '#e0fff0' },
    holy: { bg: '#a87a2a', a: '#ffe58a', b: '#fffbe6' },
    dark: { bg: '#3a1660', a: '#a45cff', b: '#f0c8ff' },
    poison: { bg: '#3a5a1a', a: '#9ae04a', b: '#e8ffb0' },
    heal: { bg: '#1f7a4a', a: '#7affa0', b: '#e8fff0' },
    buff: { bg: '#9a5a1a', a: '#ffb03a', b: '#fff0a0' },
    debuff: { bg: '#4a2a6a', a: '#b07aff', b: '#f0d8ff' }
  };
  const FIRE = ['#4a0e08', '#8e1e0e', '#d8401a', '#ff7a1e', '#ffb23a', '#ffe680', '#fffbe8'];
  const AURORA = ['#5affc8', '#5ad8ff', '#a87aff', '#ff7ad8'];
  const STAT = { atk: '#ff7a4a', mag: '#c08cff', def: '#f0c050', res: '#62d6e8', spd: '#9ce86a', crit: '#ffd24a', hp: '#ff5a6a', mp: '#5a9cff', sp: '#5ae07a' };
  const TIER_METAL = { common: '#a8b0c0', rare: '#a8d0f4', superrare: '#e4ecff', legendary: '#ffd36a', divine: '#fff4fa' };
  const TIER_BG = { common: '#4a5a7a', rare: '#2a5a9a', superrare: '#6a3a9a', legendary: '#a8701a', divine: '#2a8a9a' };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function ramp7(c) {
    return [A.shade(c, -0.78), A.shade(c, -0.52), A.shade(c, -0.26), A.hex.apply(null, A.rgb(c)), A.shade(c, 0.22), A.shade(c, 0.46), A.shade(c, 0.78)];
  }

  function tone(r, v, x, y) {
    v = clamp(v, 0, 0.9999);
    const f = v * (r.length - 1);
    const i = Math.floor(f);
    const fr = f - i;
    return r[Math.min(r.length - 1, i + (A.bayer(x, y) < fr ? 1 : 0))];
  }

  function layer() { return R.buf(S, S); }

  function inked(b, k) {
    b.outline(function (n) { return A.mix(INK, n, k === undefined ? 0.16 : k); });
    return b;
  }

  function obj(m, fn, k) {
    const b = layer();
    fn(b);
    if (k !== false) inked(b, k);
    m.draw(b, 0, 0);
    return b;
  }

  function seg(px, py, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const L2 = dx * dx + dy * dy || 1;
    const L = Math.sqrt(L2);
    const t = ((px - x0) * dx + (py - y0) * dy) / L2;
    const tc = clamp(t, 0, 1);
    const qx = x0 + dx * tc, qy = y0 + dy * tc;
    return { t: t, tc: tc, d: Math.hypot(px - qx, py - qy), side: ((px - x0) * dy - (py - y0) * dx) / L };
  }

  function taper(b, x0, y0, x1, y1, w0, w1, fn, round) {
    const m = Math.max(w0, w1) / 2 + 2;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        const s = seg(x + 0.5, y + 0.5, x0, y0, x1, y1);
        const w = (w0 + (w1 - w0) * s.tc) / 2;
        if (round) {
          if (s.d > w) continue;
        } else {
          if (s.t < 0 || s.t > 1 || Math.abs(s.side) > w) continue;
        }
        b.set(x, y, fn(s.tc, w > 0 ? clamp(s.side / w, -1, 1) : 0, x, y));
      }
    }
  }

  function ribbon(b, pts, w0, w1, fn) {
    let total = 0;
    const L = [0];
    for (let i = 1; i < pts.length; i++) { total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(total); }
    for (let i = 1; i < pts.length; i++) {
      const ta = L[i - 1] / (total || 1), tb = L[i] / (total || 1);
      const wa = w0 + (w1 - w0) * ta, wb = w0 + (w1 - w0) * tb;
      taper(b, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], wa, wb, function (t, s, x, y) { return fn(ta + (tb - ta) * t, s, x, y); }, true);
    }
  }

  function curve(x0, y0, cx, cy, x1, y1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      out.push([(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1]);
    }
    return out;
  }

  function sphere(b, cx, cy, rx, ry, r, bias) {
    b.ellipse(cx, cy, rx, ry, null, function (nx, ny, d, x, y) {
      const nz = Math.sqrt(Math.max(0, 1 - d));
      const l = -nx * 0.45 - ny * 0.6 + nz * 0.7;
      return tone(r, (bias || 0.1) + l * 0.78, x, y);
    });
  }

  function spark(b, x, y, r, col) {
    const c = col || '#ffffff';
    for (let i = -r; i <= r; i++) { b.set(x + i, y, Math.abs(i) === r ? A.mix(c, '#ffe9a8', 0.4) : c); b.set(x, y + i, Math.abs(i) === r ? A.mix(c, '#ffe9a8', 0.4) : c); }
    if (r >= 3) { b.set(x - 1, y - 1, c); b.set(x + 1, y - 1, c); b.set(x - 1, y + 1, c); b.set(x + 1, y + 1, c); }
  }

  function starPts(cx, cy, r1, r2, n, rot) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * PI / n;
      const r = i % 2 === 0 ? r1 : r2;
      pts.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    return pts;
  }

  function polyShade(b, pts, r, lx, ly) {
    let cx = 0, cy = 0;
    for (let i = 0; i < pts.length; i += 2) { cx += pts[i]; cy += pts[i + 1]; }
    cx /= pts.length / 2; cy /= pts.length / 2;
    b.poly(pts, null, function (x, y, u, v) {
      return tone(r, 0.62 - (u - 0.5) * (lx === undefined ? 0.5 : lx) - (v - 0.5) * (ly === undefined ? 0.6 : ly), x, y);
    });
  }

  function background(b, col, style, rnd, col2) {
    const base = '#080a18';
    const rA = [A.mix(base, col, 0.1), A.mix(base, col, 0.28), A.mix(base, col, 0.5), A.mix(base, col, 0.72), A.mix(col, '#ffffff', 0.12)];
    const rB = col2 ? [A.mix(base, col2, 0.1), A.mix(base, col2, 0.28), A.mix(base, col2, 0.5), A.mix(base, col2, 0.72), A.mix(col2, '#ffffff', 0.12)] : rA;
    const rot = rnd() * PI;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - 32, dy = y + 0.5 - 30;
        let v = 1 - Math.sqrt(dx * dx + dy * dy) / 46;
        let r = rA;
        if (style === 'rays') {
          const ang = Math.atan2(dy, dx) + rot;
          const k = Math.floor((ang + PI * 4) / (PI / 8)) % 2;
          v = v * 0.9 + (k ? 0.14 : -0.06);
        } else if (style === 'split') {
          if (x + y * 0.8 > 56 + Math.sin(y * 0.3) * 1.5) r = rB;
          if (Math.abs(x + y * 0.8 - 56) < 1.2) v += 0.35;
        } else if (style === 'soft') {
          v = v * 0.8 + 0.05 * Math.sin((x + y) * 0.35);
        }
        b.set(x, y, tone(r, v * 0.92, x, y));
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = Math.floor(rnd() * S), y = Math.floor(rnd() * S);
      b.set(x, y, A.mix(col, '#ffffff', 0.55));
    }
  }

  function crescent(b, cx, cy, ro, ri, off, ang, r, band) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        const d1 = (u * u + v * v) / (ro * ro);
        if (d1 > 1) continue;
        const d2 = ((u - off) * (u - off) + v * v) / (ri * ri);
        if (d2 <= 1) continue;
        const q = clamp((1 - Math.sqrt(d1)) * ro / (band || 6), 0, 1);
        b.set(x, y, tone(r, 1 - q * 0.85, x, y));
      }
    }
  }

  function flame(b, cx, by, w, h, seed, pal) {
    const P = pal || FIRE;
    for (let y = Math.floor(by - h); y <= Math.ceil(by); y++) {
      const t = clamp((by - y) / h, 0, 1);
      const hw = (w / 2) * (t < 0.22 ? Math.sqrt(t / 0.22) : Math.pow((1 - t) / 0.78, 0.85));
      const ox = Math.sin(t * 5 + seed) * w * 0.16 * t;
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        const dx = x + 0.5 - (cx + ox);
        if (Math.abs(dx) > hw) continue;
        const c = 1 - Math.abs(dx) / (hw || 1);
        const v = c * 0.7 + (1 - t) * 0.35 - 0.05;
        b.set(x, y, tone(P, v, x, y));
      }
    }
  }

  function bolt(b, x0, y0, x1, y1, rnd, w, cA, cB) {
    const pts = [[x0, y0]];
    const n = 5;
    for (let i = 1; i < n; i++) {
      const t = i / n;
      pts.push([x0 + (x1 - x0) * t + (i % 2 ? 1 : -1) * (5 + rnd() * 3), y0 + (y1 - y0) * t]);
    }
    pts.push([x1, y1]);
    ribbon(b, pts, w, w * 0.6, function (t, s, x, y) { return Math.abs(s) < 0.45 ? cB : cA; });
    return pts;
  }

  function shard(b, cx, cy, ang, len, wid, r) {
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const px = -dy, py = dx;
    const pts = [cx + dx * len, cy + dy * len, cx + px * wid + dx * len * 0.15, cy + py * wid + dy * len * 0.15, cx - dx * len * 0.35, cy - dy * len * 0.35, cx - px * wid + dx * len * 0.15, cy - py * wid + dy * len * 0.15];
    b.poly(pts, null, function (x, y) {
      const sx = (x + 0.5 - cx) * px + (y + 0.5 - cy) * py;
      const along = ((x + 0.5 - cx) * dx + (y + 0.5 - cy) * dy) / len;
      let v = sx < 0 ? 0.78 : 0.42;
      if (Math.abs(sx) < 0.8) v = 0.95;
      return tone(r, v + along * 0.1, x, y);
    });
  }

  function heart(b, cx, cy, s, r) {
    const pts = [cx - s, cy - s * 0.1, cx, cy + s * 1.05, cx + s, cy - s * 0.1, cx, cy - s * 0.25];
    b.poly(pts, null, function (x, y, u, v) { return tone(r, 0.7 - v * 0.5 - u * 0.15, x, y); });
    sphere(b, cx - s * 0.5, cy - s * 0.35, s * 0.55, s * 0.55, r, 0.2);
    sphere(b, cx + s * 0.5, cy - s * 0.35, s * 0.55, s * 0.55, r, 0.1);
    b.set(Math.round(cx - s * 0.65), Math.round(cy - s * 0.55), '#ffffff');
    b.set(Math.round(cx - s * 0.55), Math.round(cy - s * 0.65), '#ffffff');
  }

  function chevron(b, cx, cy, w, h, up, r) {
    const d = up ? 1 : -1;
    const pts = [cx, cy - d * h / 2, cx + w / 2, cy - d * h / 2 + d * h * 0.55, cx + w * 0.22, cy - d * h / 2 + d * h * 0.55, cx + w * 0.22, cy + d * h / 2, cx - w * 0.22, cy + d * h / 2, cx - w * 0.22, cy - d * h / 2 + d * h * 0.55, cx - w / 2, cy - d * h / 2 + d * h * 0.55];
    polyShade(b, pts, r, 0.6, up ? 0.7 : -0.5);
  }

  function sword(m, x0, y0, x1, y1, o) {
    const op = o || {};
    const L = Math.hypot(x1 - x0, y1 - y0);
    const dx = (x1 - x0) / L, dy = (y1 - y0) / L;
    const px = -dy, py = dx;
    const gl = op.grip || 8;
    const gx = x0 + dx * gl, gy = y0 + dy * gl;
    const blade = ramp7(op.blade || '#cfd8e8');
    const gold = ramp7(op.guard || '#e8b84a');
    const grip = ramp7(op.gripCol || '#7a4a2a');
    obj(m, function (b) {
      taper(b, gx, gy, x1, y1, op.w || 6, 0.6, function (t, s, x, y) {
        if (Math.abs(s) < 0.22) return tone(blade, 0.95, x, y);
        return tone(blade, s < 0 ? 0.72 - t * 0.1 : 0.4 - t * 0.12, x, y);
      });
    });
    obj(m, function (b) {
      taper(b, x0, y0, gx, gy, 3, 3, function (t, s, x, y) { return tone(grip, ((Math.floor(t * 6) % 2) ? 0.5 : 0.35) - s * 0.15, x, y); }, true);
      const gw = op.guardW || 7;
      taper(b, gx - px * gw, gy - py * gw, gx + px * gw, gy + py * gw, 3.4, 3.4, function (t, s, x, y) { return tone(gold, 0.6 - s * 0.35, x, y); }, true);
      sphere(b, x0 - dx, y0 - dy, 2.2, 2.2, gold);
      if (op.gem) sphere(b, gx, gy, 1.8, 1.8, ramp7(op.gem), 0.3);
    });
  }

  function axe(m, x0, y0, x1, y1, o) {
    const op = o || {};
    const L = Math.hypot(x1 - x0, y1 - y0);
    const dx = (x1 - x0) / L, dy = (y1 - y0) / L;
    const px = -dy, py = dx;
    const wood = ramp7(op.wood || '#8a5a32');
    const metal = ramp7(op.metal || '#c0c8d8');
    obj(m, function (b) {
      taper(b, x0, y0, x1, y1, 3.6, 3.6, function (t, s, x, y) { return tone(wood, 0.5 - s * 0.25, x, y); }, true);
    });
    obj(m, function (b) {
      const hx = x1 - dx * 6, hy = y1 - dy * 6;
      const pts = [hx - dx * 3, hy - dy * 3, hx + px * 4 - dx * 2, hy + py * 4 - dy * 2, hx + px * 15 - dx * 9, hy + py * 15 - dy * 9, hx + px * 17, hy + py * 17, hx + px * 15 + dx * 9, hy + py * 15 + dy * 9, hx + px * 4 + dx * 3, hy + py * 4 + dy * 3, hx + dx * 4, hy + dy * 4];
      b.poly(pts, null, function (x, y) {
        const k = (x + 0.5 - hx) * px + (y + 0.5 - hy) * py;
        const edge = k > 13.5;
        return edge ? tone(metal, 0.95, x, y) : tone(metal, 0.35 + (k / 17) * 0.4 + (((x + 0.5 - hx) * dx + (y + 0.5 - hy) * dy) < 0 ? 0.12 : -0.05), x, y);
      });
      if (op.gem) sphere(b, hx + px * 5, hy + py * 5, 1.8, 1.8, ramp7(op.gem), 0.3);
    });
  }

  function hammer(m, x0, y0, x1, y1, o) {
    const op = o || {};
    const L = Math.hypot(x1 - x0, y1 - y0);
    const dx = (x1 - x0) / L, dy = (y1 - y0) / L;
    const px = -dy, py = dx;
    const wood = ramp7(op.wood || '#8a5a32');
    const metal = ramp7(op.metal || '#9aa4b8');
    const hw = op.head || 9;
    obj(m, function (b) {
      taper(b, x0, y0, x1, y1, 4, 4, function (t, s, x, y) { return tone(wood, ((Math.floor(t * 8) % 3 === 0 && t < 0.35) ? 0.3 : 0.5) - s * 0.25, x, y); }, true);
    });
    obj(m, function (b) {
      taper(b, x1 - px * hw * 1.2, y1 - py * hw * 1.2, x1 + px * hw * 1.2, y1 + py * hw * 1.2, hw * 1.25, hw * 1.25, function (t, s, x, y) {
        let v = 0.62 - s * 0.32;
        if (t < 0.09 || t > 0.91) v = 0.88;
        if (Math.abs(t - 0.5) < 0.05) v -= 0.18;
        return tone(metal, v, x, y);
      });
      if (op.rune) spark(b, Math.round(x1), Math.round(y1), 2, op.rune);
    });
  }

  function staff(m, x0, y0, x1, y1, o) {
    const op = o || {};
    const wood = ramp7(op.wood || '#8a5a32');
    const gem = ramp7(op.gem || '#5ac8ff');
    const gold = ramp7(op.metal || '#e8b84a');
    obj(m, function (b) {
      taper(b, x0, y0, x1, y1, 3.2, 4, function (t, s, x, y) { return tone(wood, 0.5 - s * 0.25 + (Math.floor(t * 10) % 4 === 0 ? -0.12 : 0), x, y); }, true);
    });
    obj(m, function (b) {
      const L = Math.hypot(x1 - x0, y1 - y0);
      const dx = (x1 - x0) / L, dy = (y1 - y0) / L;
      const px = -dy, py = dx;
      ribbon(b, curve(x1 - px * 6 - dx * 2, y1 - py * 6 - dy * 2, x1 - px * 7 + dx * 8, y1 - py * 7 + dy * 8, x1 + dx * 9, y1 + dy * 9, 8), 2.4, 1.2, function (t, s, x, y) { return tone(gold, 0.7 - s * 0.3, x, y); });
      ribbon(b, curve(x1 + px * 6 - dx * 2, y1 + py * 6 - dy * 2, x1 + px * 7 + dx * 8, y1 + py * 7 + dy * 8, x1 + dx * 9, y1 + dy * 9, 8), 2.4, 1.2, function (t, s, x, y) { return tone(gold, 0.5 - s * 0.3, x, y); });
      sphere(b, x1 + dx * 3, y1 + dy * 3, op.orb || 5, op.orb || 5, gem, 0.2);
    });
  }

  function bow(m, cx, cy, r, ang, o) {
    const op = o || {};
    const wood = ramp7(op.wood || '#9a6a3a');
    const tips = [];
    obj(m, function (b) {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const a = ang - 1.25 + 2.5 * i / 14;
        const rr = r * (1 + 0.08 * Math.sin(i / 14 * PI * 2));
        pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
      }
      tips.push(pts[0], pts[pts.length - 1]);
      ribbon(b, pts, 2.4, 2.4, function (t, s, x, y) { return tone(wood, (Math.abs(t - 0.5) < 0.06 ? 0.25 : 0.55) - s * 0.25, x, y); });
      if (op.gem) sphere(b, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 2, 2, ramp7(op.gem), 0.3);
    });
    obj(m, function (b) { b.line(tips[0][0], tips[0][1], tips[1][0], tips[1][1], op.string || '#e8e0d0'); }, false);
    return tips;
  }

  function arrow(m, x0, y0, x1, y1, o) {
    const op = o || {};
    const L = Math.hypot(x1 - x0, y1 - y0);
    const dx = (x1 - x0) / L, dy = (y1 - y0) / L;
    const px = -dy, py = dx;
    const shaft = ramp7(op.shaft || '#b08050');
    const head = ramp7(op.head || '#d8e0ec');
    const fl = ramp7(op.fletch || '#e84a4a');
    const sc = op.scale || 1;
    obj(m, function (b) {
      taper(b, x0, y0, x1 - dx * 5 * sc, y1 - dy * 5 * sc, 2, 2, function (t, s, x, y) { return tone(shaft, 0.55 - s * 0.2, x, y); }, true);
      const hx = x1 - dx * 7 * sc, hy = y1 - dy * 7 * sc;
      b.poly([x1, y1, hx + px * 3.6 * sc, hy + py * 3.6 * sc, hx + dx * 2 * sc, hy + dy * 2 * sc, hx - px * 3.6 * sc, hy - py * 3.6 * sc], null, function (x, y) {
        const k = (x + 0.5 - hx) * px + (y + 0.5 - hy) * py;
        return tone(head, k < 0 ? 0.85 : 0.45, x, y);
      });
      for (const sd of [-1, 1]) {
        const fx = x0 + dx * 2, fy = y0 + dy * 2;
        b.poly([fx + dx * 6 * sc, fy + dy * 6 * sc, fx + px * sd * 4 * sc - dx * 1, fy + py * sd * 4 * sc - dy * 1, fx - dx * 1, fy - dy * 1], null, function (x, y) { return tone(fl, sd < 0 ? 0.7 : 0.45, x, y); });
      }
    });
  }

  function trail(m, x0, y0, x1, y1, col, n, gap) {
    const L = Math.hypot(x1 - x0, y1 - y0);
    const dx = (x1 - x0) / L, dy = (y1 - y0) / L;
    const px = -dy, py = dx;
    obj(m, function (b) {
      for (let i = 0; i < n; i++) {
        const o = (i - (n - 1) / 2) * (gap || 4);
        const len = L * (0.45 + 0.3 * ((i * 37) % 7) / 7);
        b.line(x0 + px * o, y0 + py * o, x0 + px * o + dx * len, y0 + py * o + dy * len, i % 2 ? col : A.mix(col, '#ffffff', 0.5));
      }
    }, false);
  }

  function heater(m, cx, top, w, h, o) {
    const op = o || {};
    const body = ramp7(op.body || '#3a6ad0');
    const rim = ramp7(op.rim || '#e8c060');
    const shape = function (k) {
      const pts = [];
      const hw = w / 2 - k;
      const t0 = top + k;
      pts.push(cx - hw, t0 + 2, cx - hw * 0.5, t0, cx, t0 + 1.5, cx + hw * 0.5, t0, cx + hw, t0 + 2);
      for (let i = 1; i <= 8; i++) {
        const t = i / 8;
        pts.push(cx + hw * Math.cos(t * PI / 2) * (1 - 0.15 * t), t0 + 2 + (h - 2 - k * 2) * (0.4 + 0.6 * Math.sin(t * PI / 2)));
      }
      for (let i = 8; i >= 1; i--) {
        const t = i / 8;
        pts.push(cx - hw * Math.cos(t * PI / 2) * (1 - 0.15 * t), t0 + 2 + (h - 2 - k * 2) * (0.4 + 0.6 * Math.sin(t * PI / 2)));
      }
      return pts;
    };
    obj(m, function (b) {
      b.poly(shape(0), null, function (x, y, u, v) { return tone(rim, 0.75 - u * 0.35 - v * 0.2, x, y); });
      b.poly(shape(2.5), null, function (x, y, u, v) { return tone(body, 0.66 - u * 0.4 - v * 0.25 + (u < 0.5 ? 0.05 : 0), x, y); });
      if (op.emblem === 'cross') {
        b.rect(Math.round(cx - 1.5), Math.round(top + 6), 3, Math.round(h * 0.6), rim[4]);
        b.rect(Math.round(cx - w * 0.25), Math.round(top + h * 0.3), Math.round(w * 0.5), 3, rim[4]);
        b.vline(Math.round(cx + 1), Math.round(top + 6), Math.round(top + 6 + h * 0.6) - 1, rim[2]);
      } else if (op.emblem === 'sun') {
        sphere(b, cx, top + h * 0.42, w * 0.16, w * 0.16, rim, 0.3);
        for (let i = 0; i < 8; i++) {
          const a = i * PI / 4;
          b.line(cx + Math.cos(a) * w * 0.2, top + h * 0.42 + Math.sin(a) * w * 0.2, cx + Math.cos(a) * w * 0.3, top + h * 0.42 + Math.sin(a) * w * 0.3, rim[5]);
        }
      } else if (op.emblem === 'star') {
        b.poly(starPts(cx, top + h * 0.42, w * 0.26, w * 0.11, 5, -PI / 2), rim[5]);
      } else if (op.emblem === 'boss') {
        sphere(b, cx, top + h * 0.4, w * 0.15, w * 0.15, rim, 0.25);
      }
      b.vline(Math.round(cx - w / 2 + 4), Math.round(top + 4), Math.round(top + h * 0.45), A.mix(body[6], '#ffffff', 0.4));
    });
  }

  function barrier(m, cx, cy, r, col) {
    const rr = ramp7(col);
    obj(m, function (b) {
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const ang = Math.atan2(dy, dx);
        const k = Math.cos(3 * ang);
        const rad = r * (1 - 0.06 * (1 - Math.abs(k)));
        const d = Math.hypot(dx, dy);
        if (Math.abs(d - rad) < 1.3) b.set(x, y, tone(rr, 0.85 - (dy / r) * 0.2, x, y));
        else if (d < rad - 1.3 && d > rad - 4 && A.bayer(x, y) < 0.35) b.set(x, y, rr[4]);
      }
    }, false);
  }

  function orb(m, cx, cy, r, col, rim) {
    const rr = ramp7(col);
    obj(m, function (b) {
      sphere(b, cx, cy, r, r, rr, -0.1);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        if (d > r - 1.6 && d <= r && (x + 0.5 - cx) + (y + 0.5 - cy) > 0) b.set(x, y, rim || rr[5]);
      }
      b.set(Math.round(cx - r * 0.4), Math.round(cy - r * 0.45), '#ffffff');
      b.set(Math.round(cx - r * 0.4) + 1, Math.round(cy - r * 0.45), rr[6]);
    });
  }

  function tendrils(m, cx, cy, r, col, rnd, n) {
    const rr = ramp7(col);
    obj(m, function (b) {
      for (let i = 0; i < n; i++) {
        const a = rnd() * PI * 2;
        const dir = rnd() < 0.5 ? 1 : -1;
        const pts = [];
        for (let k = 0; k <= 10; k++) {
          const t = k / 10;
          const aa = a + dir * t * 1.6;
          const rad = r * (0.7 + t * 0.9);
          pts.push([cx + Math.cos(aa) * rad, cy + Math.sin(aa) * rad]);
        }
        ribbon(b, pts, 3.4, 0.6, function (t, s, x, y) { return tone(rr, 0.55 - t * 0.3 - s * 0.15, x, y); });
      }
    });
  }

  function swirl(m, cx, cy, r, col, rnd, n, tight) {
    const rr = ramp7(col);
    obj(m, function (b) {
      for (let i = 0; i < n; i++) {
        const a0 = i * PI * 2 / n + rnd() * 0.5;
        const pts = [];
        for (let k = 0; k <= 14; k++) {
          const t = k / 14;
          const aa = a0 + t * (tight || 2.6);
          const rad = r * (0.25 + t * 0.85);
          pts.push([cx + Math.cos(aa) * rad, cy + Math.sin(aa) * rad * 0.8]);
        }
        ribbon(b, pts, 1.2, 4, function (t, s, x, y) { return tone(rr, 0.85 - Math.abs(s) * 0.3 - (1 - t) * 0.2, x, y); });
      }
    }, 0.3);
  }

  function rays(m, cx, cy, r0, r1, n, col, rot, w) {
    const rr = ramp7(col);
    obj(m, function (b) {
      for (let i = 0; i < n; i++) {
        const a = rot + i * PI * 2 / n;
        const L = i % 2 ? r1 * 0.7 : r1;
        taper(b, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * L, cy + Math.sin(a) * L, w || 3, 0.4, function (t, s, x, y) { return tone(rr, 0.95 - t * 0.35, x, y); });
      }
    }, false);
  }

  function star4(m, cx, cy, r, col, rot) {
    const rr = ramp7(col);
    obj(m, function (b) {
      b.poly(starPts(cx, cy, r, r * 0.28, 4, rot || -PI / 2), null, function (x, y) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r;
        return tone(rr, 1 - d * 0.6, x, y);
      });
    }, 0.4);
  }

  function star5(m, cx, cy, r, col) {
    const rr = ramp7(col);
    obj(m, function (b) {
      b.poly(starPts(cx, cy, r, r * 0.45, 5, -PI / 2), null, function (x, y, u, v) { return tone(rr, 0.85 - u * 0.25 - v * 0.35, x, y); });
    });
  }

  function cloud(m, cx, cy, w, col, rnd) {
    const rr = ramp7(col);
    obj(m, function (b) {
      const n = 5;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        const x = cx - w / 2 + w * t;
        const rad = w * (0.17 + 0.1 * Math.sin(t * PI)) + rnd() * 2;
        sphere(b, x, cy - Math.sin(t * PI) * w * 0.12, rad, rad * 0.85, rr, 0.15);
      }
    });
  }

  function drop(b, cx, cy, s, r) {
    const pts = [cx, cy - s * 1.5];
    for (let i = 0; i <= 10; i++) {
      const a = -PI * 0.15 + (PI * 1.3) * i / 10;
      pts.push(cx + Math.cos(a) * s, cy + Math.sin(a) * s);
    }
    b.poly(pts, null, function (x, y, u, v) { return tone(r, 0.75 - u * 0.3 - v * 0.3, x, y); });
    b.set(Math.round(cx - s * 0.4), Math.round(cy - s * 0.1), '#ffffff');
  }

  function rocks(m, cx, cy, w, col, rnd, n) {
    const rr = ramp7(col);
    obj(m, function (b) {
      for (let i = 0; i < n; i++) {
        const x = cx - w / 2 + rnd() * w, y = cy - rnd() * w * 0.4;
        const s = 1.6 + rnd() * 2.4;
        const pts = [];
        const k = 5 + Math.floor(rnd() * 2);
        const a0 = rnd() * PI;
        for (let j = 0; j < k; j++) { const a = a0 + j * PI * 2 / k; const rad = s * (0.7 + rnd() * 0.5); pts.push(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
        polyShade(b, pts, rr);
      }
    });
  }

  function shock(m, cx, cy, rx, ry, col) {
    const rr = ramp7(col);
    obj(m, function (b) {
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d > 0.78 && d <= 1) b.set(x, y, tone(rr, 0.55 + (d - 0.78) * 2, x, y));
        else if (d < 0.6 && d > 0.45 && A.bayer(x, y) < 0.5) b.set(x, y, rr[5]);
      }
    }, false);
  }

  function cracks(m, cx, cy, w, rnd, col) {
    obj(m, function (b) {
      for (let i = 0; i < 5; i++) {
        let x = cx, y = cy;
        const a = PI + (i / 4) * PI + (rnd() - 0.5) * 0.3;
        for (let k = 0; k < 4; k++) {
          const nx = x + Math.cos(a + (rnd() - 0.5) * 0.9) * w * 0.12;
          const ny = y + Math.sin(a + (rnd() - 0.5) * 0.9) * w * 0.05 + 1;
          b.line(x, y, nx, ny, col || '#1a1020');
          x = nx; y = ny;
        }
      }
    }, false);
  }

  function eye(m, cx, cy, w, col) {
    obj(m, function (b) {
      b.ellipse(cx, cy, w, w * 0.5, '#f4f0e8');
      sphere(b, cx, cy, w * 0.38, w * 0.38, ramp7(col), 0.1);
      b.ellipse(cx, cy, w * 0.16, w * 0.16, '#100818');
      b.set(Math.round(cx - w * 0.15), Math.round(cy - w * 0.2), '#ffffff');
    });
  }

  function reticle(m, cx, cy, r, col) {
    obj(m, function (b) {
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        if (Math.abs(d - r) < 1.1) b.set(x, y, col);
      }
      b.rect(cx - 1, cy - r - 4, 2, 7, col);
      b.rect(cx - 1, cy + r - 3, 2, 7, col);
      b.rect(cx - r - 4, cy - 1, 7, 2, col);
      b.rect(cx + r - 3, cy - 1, 7, 2, col);
    });
  }

  function notes(m, cx, cy, col) {
    obj(m, function (b) {
      b.ellipse(cx, cy + 6, 3, 2.2, col);
      b.vline(cx + 2, cy - 6, cy + 5, col);
      b.line(cx + 2, cy - 6, cx + 7, cy - 3, col);
      b.line(cx + 2, cy - 5, cx + 7, cy - 2, col);
      b.ellipse(cx + 12, cy + 2, 3, 2.2, col);
      b.vline(cx + 14, cy - 8, cy + 1, col);
      b.line(cx + 14, cy - 8, cx + 18, cy - 6, col);
    });
  }

  function fist(m, cx, cy, col) {
    const rr = ramp7(col);
    obj(m, function (b) {
      b.ellipse(cx, cy + 3, 12, 10, null, function (nx, ny, d, x, y) { return tone(rr, 0.62 - nx * 0.3 - ny * 0.35, x, y); });
      for (let i = 0; i < 4; i++) sphere(b, cx - 8 + i * 5.4, cy - 6, 3.2, 3.6, rr, 0.25);
      b.ellipse(cx - 11, cy + 5, 4, 6, null, function (nx, ny, d, x, y) { return tone(rr, 0.55 - ny * 0.3, x, y); });
      for (let i = 0; i < 3; i++) b.vline(Math.round(cx - 5 + i * 5.4), cy - 4, cy, rr[1]);
      b.rect(cx - 9, cy + 11, 18, 5, '#7a4a2a');
    });
  }

  function badge(m, kind, x, y, col) {
    obj(m, function (b) {
      if (kind === 'up' || kind === 'down') chevron(b, x, y, 9, 10, kind === 'up', ramp7(col));
      else if (kind === 'drop') drop(b, x, y + 1, 3.4, ramp7(col));
      else if (kind === 'flame') flame(b, x, y + 5, 7, 11, 1.3);
      else if (kind === 'stun') { b.poly(starPts(x, y, 5, 2.2, 5, -PI / 2), null, function (xx, yy, u, v) { return tone(ramp7('#ffe04a'), 0.85 - v * 0.4, xx, yy); }); }
      else if (kind === 'plus') { b.rect(x - 1, y - 4, 3, 9, col); b.rect(x - 4, y - 1, 9, 3, col); b.rect(x, y - 3, 1, 7, A.mix(col, '#ffffff', 0.5)); }
      else if (kind === 'taunt') { b.rect(x - 1, y - 5, 3, 7, '#ff4a3a'); b.rect(x - 1, y + 3, 3, 2, '#ff4a3a'); }
      else if (kind === 'clean') { spark(b, x, y, 3, '#ffffff'); }
    }, 0.1);
  }

  function effectBadges(m, sk) {
    const eff = Array.isArray(sk.effects) ? sk.effects : [];
    const out = [];
    for (const e of eff) {
      if (out.length >= 2) break;
      const k = e.kind;
      if (k === 'buff') out.push(['up', STAT[e.stat] || '#ffb03a']);
      else if (k === 'debuff') out.push(['down', STAT[e.stat] || '#b07aff']);
      else if (k === 'dot') out.push([sk.element === 'fire' ? 'flame' : 'drop', '#8ae04a']);
      else if (k === 'stun') out.push(['stun', '#ffe04a']);
      else if (k === 'regen') out.push(['plus', '#7affa0']);
      else if (k === 'cleanse') out.push(['clean', '#ffffff']);
      else if (k === 'taunt') out.push(['taunt', '#ff4a3a']);
    }
    const seen = {};
    let i = 0;
    for (const o of out) {
      const key = o[0] + o[1];
      if (seen[key]) continue;
      seen[key] = 1;
      badge(m, o[0], 56 - i * 11, 55, o[1]);
      i++;
    }
  }

  function owner(id, sk) {
    if (sk && sk.enemy) return 'enemy';
    const p = String(id).split('_')[0];
    return p;
  }

  const WEAPON = { aren: 'sword', brann: 'mace', sef: 'dagger', mira: 'staff', kael: 'bow', tova: 'hammer', lyra: 'staff', enemy: 'claw' };

  function claws(m, cx, cy, col, rnd, n) {
    const r = ramp7(col);
    obj(m, function (b) {
      for (let i = 0; i < n; i++) {
        const o = (i - (n - 1) / 2) * 9;
        const pts = curve(cx - 14 + o, cy - 18, cx + 4 + o, cy - 6, cx - 4 + o, cy + 18, 10);
        ribbon(b, pts, 1, 4.5, function (t, s, x, y) { return tone(r, 1 - t * 0.5 - Math.abs(s) * 0.2, x, y); });
      }
    }, 0.3);
  }

  function weaponFor(m, who, x0, y0, x1, y1, P, rnd) {
    const w = WEAPON[who] || 'sword';
    if (w === 'sword') sword(m, x0, y0, x1, y1, { blade: '#d8e0ee', gem: P.a });
    else if (w === 'dagger') sword(m, x0 + (x1 - x0) * 0.25, y0 + (y1 - y0) * 0.25, x1, y1, { blade: '#c8d0e0', w: 5, grip: 6, guardW: 5, gripCol: '#4a3a5a', guard: '#9aa0b8' });
    else if (w === 'staff') staff(m, x0, y0, x1, y1, { gem: P.a });
    else if (w === 'hammer') hammer(m, x0, y0, x1, y1, { head: 9, rune: P.a });
    else if (w === 'mace') hammer(m, x0, y0, x1, y1, { head: 7, metal: '#b8c0d0' });
    else if (w === 'bow') { const L = Math.hypot(x1 - x0, y1 - y0); arrow(m, x0, y0, x1, y1, { head: P.a === '#dfe6f2' ? '#d8e0ec' : P.a, fletch: '#e84a4a' }); return L; }
    else claws(m, (x0 + x1) / 2, (y0 + y1) / 2, '#f0ece0', rnd, 3);
  }

  function slashArt(m, P, rnd, sk, who) {
    const el = sk.element || 'none';
    const ang = -PI * 0.25 + (rnd() - 0.5) * 0.5;
    if (who !== 'enemy') weaponFor(m, who, 14, 52, 48, 14, P, rnd);
    const r = el === 'fire' ? FIRE.slice(1) : ramp7(el === 'none' ? '#cfe2ff' : P.a);
    obj(m, function (b) { crescent(b, 33, 31, 25, 23, 6 + rnd() * 2, ang + PI, r, 5); }, 0.5);
    if (who === 'enemy') claws(m, 30, 32, '#f4f0e0', rnd, 3);
    obj(m, function (b) { spark(b, 46 + Math.floor(rnd() * 6), 16 + Math.floor(rnd() * 6), 3, '#ffffff'); spark(b, 14, 46, 2, P.b); }, false);
  }

  function thrustArt(m, P, rnd, sk, who) {
    const el = sk.element || 'none';
    trail(m, 6, 58, 30, 34, el === 'none' ? '#a8c8ff' : P.a, 5, 4);
    if (who === 'enemy') {
      obj(m, function (b) { ribbon(b, curve(6, 56, 20, 20, 52, 12, 14), 4, 1, function (t, s, x, y) { return tone(ramp7('#8a9a5a'), 0.6 - s * 0.3, x, y); }); });
    } else if (WEAPON[who] === 'dagger' || who === 'sef') {
      sword(m, 12, 52, 50, 14, { blade: '#c8d0e0', w: 5, grip: 7, guardW: 5, gripCol: '#4a3a5a', guard: '#9aa0b8', gem: P.a });
    } else {
      obj(m, function (b) {
        taper(b, 8, 56, 44, 20, 3, 3, function (t, s, x, y) { return tone(ramp7('#8a5a32'), 0.5 - s * 0.25, x, y); }, true);
        b.poly([54, 10, 47, 22, 42, 17], null, function (x, y, u, v) { return tone(ramp7('#d8e0ee'), 0.9 - v * 0.5, x, y); });
      });
    }
    star4(m, 50, 14, 10 + rnd() * 3, el === 'none' ? '#fff4c0' : P.b, -PI / 4);
  }

  function heavyArt(m, P, rnd, sk, who) {
    const el = sk.element || 'none';
    shock(m, 32, 52, 28, 8, el === 'none' ? '#ffcf7a' : P.a);
    cracks(m, 32, 52, 50, rnd);
    rocks(m, 32, 50, 44, '#8a7a6a', rnd, 5);
    const id = sk.id || '';
    if (/terremoto|desabar|raiz/.test(id)) {
      rocks(m, 32, 40, 52, '#9a7a5a', rnd, 9);
      obj(m, function (b) { for (let i = 0; i < 4; i++) b.poly([6 + i * 15, 56, 12 + i * 15, 30 + (i % 2) * 8, 18 + i * 15, 56], null, function (x, y, u, v) { return tone(ramp7('#8a6a4a'), 0.8 - u * 0.5, x, y); }); });
    } else if (/quebra/.test(id)) {
      armor(m, 26, 30, '#a8b0c0', null);
      obj(m, function (b) { b.line(22, 12, 30, 26, '#140c22'); b.line(30, 26, 24, 36, '#140c22'); b.line(24, 36, 30, 50, '#140c22'); }, false);
      hammer(m, 58, 6, 44, 30, { head: 7, metal: '#b8c0d0' });
    } else if (/golpe_escudo|investida|chifrada/.test(id)) {
      trail(m, 2, 40, 22, 30, '#ffe0a0', 5, 4);
      heater(m, 30, 10, 30, 38, { body: '#c83a3a', rim: '#e8c060', emblem: 'cross' });
      star4(m, 48, 26, 12, '#ffffff', 0);
    } else if (who === 'brann') {
      heater(m, 32, 8, 30, 36, { body: '#c83a3a', rim: '#e8c060', emblem: 'cross' });
    } else if (who === 'mira') {
      staff(m, 50, 10, 30, 44, { gem: '#5ad8ff' });
    } else if (who === 'enemy') {
      fist(m, 32, 28, /brasa/.test(id) ? '#e8703a' : (/pedra|golem/.test(id) ? '#9a9aa8' : '#a8806a'));
    } else {
      hammer(m, 54, 8, 32, 38, { head: 11, metal: el === 'fire' ? '#d8a070' : '#a8b0c4', rune: el === 'none' ? null : P.a });
    }
    star4(m, 32, 46, 9, '#fff4c0', 0);
  }

  function multiArt(m, P, rnd, sk, who) {
    const el = sk.element || 'none';
    const r = ramp7(el === 'none' ? '#d8e8ff' : P.a);
    const n = 3 + Math.floor(rnd() * 2);
    obj(m, function (b) {
      for (let i = 0; i < n; i++) {
        const o = (i - (n - 1) / 2) * 11;
        taper(b, 10 + o, 12, 50 + o, 54, 1, 5, function (t, s, x, y) { return tone(r, 1 - Math.abs(s) * 0.4 - (1 - t) * 0.2, x, y); });
      }
    }, 0.4);
    if (who === 'tova') hammer(m, 12, 54, 30, 24, { head: 8 });
    else if (who === 'sef') { sword(m, 8, 56, 26, 36, { blade: '#c8d0e0', w: 4, grip: 5, guardW: 4, gripCol: '#4a3a5a', guard: '#9aa0b8' }); sword(m, 56, 56, 40, 38, { blade: '#c8d0e0', w: 4, grip: 5, guardW: 4, gripCol: '#4a3a5a', guard: '#9aa0b8' }); }
    obj(m, function (b) { for (let i = 0; i < n; i++) spark(b, 20 + i * 9, 26 + ((i * 13) % 17), 2, '#ffffff'); }, false);
  }

  function arrowArt(m, P, rnd, sk, who) {
    const el = sk.element || 'none';
    const head = el === 'none' ? '#d8e0ec' : P.a;
    if (who === 'kael') bow(m, 22, 40, 20, -PI * 0.75, { wood: '#9a6a3a' });
    trail(m, 6, 58, 30, 34, el === 'none' ? '#c8d8ff' : P.a, 3, 5);
    if (who === 'enemy' && /osso/.test(sk.id || '')) {
      obj(m, function (b) { taper(b, 16, 46, 46, 18, 4, 4, function (t, s, x, y) { return tone(ramp7('#e8e0c8'), 0.7 - s * 0.3, x, y); }, true); sphere(b, 15, 47, 4, 4, ramp7('#e8e0c8')); sphere(b, 47, 17, 4, 4, ramp7('#e8e0c8')); });
    } else if (/perfurante/.test(sk.id || '')) {
      obj(m, function (b) { b.ellipse(40, 22, 9, 13, null, function (nx, ny, d, x, y) { return tone(ramp7('#8a94a8'), 0.7 - nx * 0.3 - ny * 0.3, x, y); }); });
      arrow(m, 8, 56, 56, 8, { head: head, fletch: '#e84a4a', scale: 1.2 });
      obj(m, function (b) { for (let i = 0; i < 6; i++) b.set(44 + Math.floor(rnd() * 10), 10 + Math.floor(rnd() * 12), '#d8e0ec'); }, false);
    } else if (/rapido/.test(sk.id || '')) {
      arrow(m, 6, 44, 46, 8, { head: head, fletch: '#e8a04a', scale: 1 });
      arrow(m, 18, 58, 58, 22, { head: head, fletch: '#e84a4a', scale: 1 });
    } else {
      arrow(m, 12, 52, 54, 10, { head: head, fletch: el === 'dark' ? '#8a4ad8' : (el === 'ice' ? '#8ae0ff' : '#e84a4a'), scale: 1.2 });
    }
    if (el === 'ice') { obj(m, function (b) { shard(b, 50, 14, -PI / 4, 9, 3, ramp7('#bff0ff')); }); }
    star4(m, 54, 10, 7, el === 'none' ? '#ffffff' : P.b, -PI / 4);
  }

  function rainArt(m, P, rnd, sk, who) {
    const el = sk.element || 'none';
    if (el === 'ice' || /onda/.test(sk.id || '')) {
      obj(m, function (b) {
        for (let x = 0; x < S; x++) {
          const top = 38 + Math.sin(x * 0.22 + rnd()) * 5;
          for (let y = Math.floor(top); y < S; y++) b.set(x, y, tone(ramp7('#4ab0e8'), 0.9 - (y - top) / 26, x, y));
        }
      }, false);
    }
    const n = 7;
    const kind = /pedra|desabar|estilhacos/.test(sk.id || '') ? 'rock' : (/ancora|rede/.test(sk.id || '') ? 'anchor' : 'arrow');
    for (let i = 0; i < n; i++) {
      const x = 8 + i * 8 + Math.floor(rnd() * 3), y = 10 + ((i * 17) % 26);
      if (kind === 'rock') rocks(m, x, y, 6, '#9a8a78', rnd, 1);
      else if (kind === 'anchor') obj(m, function (b) { b.vline(x, y - 6, y + 4, '#8a94a8'); b.hline(x - 3, x + 3, y - 3, '#8a94a8'); b.line(x - 4, y + 1, x, y + 5, '#8a94a8'); b.line(x + 4, y + 1, x, y + 5, '#8a94a8'); });
      else arrow(m, x + 7, y - 12, x, y + 6, { head: el === 'none' ? '#d8e0ec' : P.a, fletch: sk.effects && sk.effects.length ? '#6ad05a' : '#e84a4a', scale: 0.75 });
    }
    if (who === 'kael') bow(m, 32, 64, 12, -PI / 2, {});
    obj(m, function (b) { for (let i = 0; i < 5; i++) spark(b, 8 + i * 12, 54 + (i % 2) * 4, 2, '#ffffff'); }, false);
  }

  function fireArt(m, P, rnd, sk, who) {
    const many = /all/i.test(sk.target || '');
    if (many) {
      obj(m, function (b) {
        for (let i = 0; i < 5; i++) flame(b, 8 + i * 12, 58, 13, 26 + rnd() * 12, rnd() * 6);
      }, 0.25);
    } else {
      obj(m, function (b) {
        flame(b, 32, 58, 34, 50, rnd() * 6);
        flame(b, 20, 58, 16, 28, rnd() * 6);
        flame(b, 45, 58, 16, 30, rnd() * 6);
      }, 0.25);
      if (who === 'tova') hammer(m, 50, 12, 36, 34, { head: 7, rune: '#ffb23a' });
      else if (who === 'enemy' && /bola|canhao/.test(sk.id || '')) orb(m, 32, 30, 9, '#ff9a2a', '#fff0a0');
    }
    obj(m, function (b) { for (let i = 0; i < 5; i++) b.set(10 + Math.floor(rnd() * 44), 6 + Math.floor(rnd() * 20), FIRE[5]); }, false);
  }

  function iceArt(m, P, rnd, sk, who) {
    const r = ramp7('#8ad8ff');
    if (/lanca/.test(sk.id || '')) {
      trail(m, 6, 58, 30, 34, '#bff0ff', 4, 4);
      obj(m, function (b) { shard(b, 30, 34, -PI / 4, 30, 6, r); });
      if (who === 'lyra') obj(m, function (b) { ribbon(b, curve(6, 40, 26, 20, 56, 8, 14), 3, 1, function (t, s, x, y) { return AURORA[Math.floor(t * 3.99)]; }); }, 0.4);
    } else {
      obj(m, function (b) {
        const n = 5;
        for (let i = 0; i < n; i++) {
          const a = -PI / 2 + (i - (n - 1) / 2) * 0.42 + (rnd() - 0.5) * 0.1;
          shard(b, 32 + (i - 2) * 3, 52, a, 20 + (i === 2 ? 14 : rnd() * 8), 4.5, r);
        }
      });
      cloud(m, 32, 12, 40, '#c8e8ff', rnd);
    }
    obj(m, function (b) { spark(b, 12, 20, 3, '#ffffff'); spark(b, 52, 30, 2, '#e8fbff'); spark(b, 46, 10, 2, '#ffffff'); }, false);
  }

  function thunderArt(m, P, rnd, sk, who) {
    cloud(m, 32, 12, 50, '#5a4a7a', rnd);
    obj(m, function (b) {
      const pts = bolt(b, 30 + rnd() * 6, 12, 32, 58, rnd, 7, '#ffd83a', '#fffbe0');
      const k = pts[2];
      ribbon(b, [k, [k[0] + 10, k[1] + 6], [k[0] + 8, k[1] + 14]], 3, 1, function (t, s) { return Math.abs(s) < 0.4 ? '#fffbe0' : '#ffd83a'; });
    }, 0.35);
    if (who === 'kael') arrow(m, 8, 54, 52, 22, { head: '#ffe03a', fletch: '#5a9cff' });
    if (who === 'mira') star4(m, 14, 44, 7, '#c8a8ff', 0);
    obj(m, function (b) { spark(b, 12, 50, 2, '#fff8c0'); spark(b, 52, 48, 3, '#ffffff'); }, false);
  }

  function windArt(m, P, rnd, sk, who) {
    if (/fumaca/.test(sk.id || '')) {
      cloud(m, 32, 40, 50, '#9aa0b0', rnd);
      cloud(m, 30, 24, 34, '#c0c4d0', rnd);
      obj(m, function (b) { sphere(b, 32, 50, 7, 7, ramp7('#3a3a4a')); b.line(36, 44, 40, 38, '#c8a060'); spark(b, 41, 37, 2, '#ffe080'); });
      return;
    }
    if (/areia|tufao/.test(sk.id || '')) swirl(m, 32, 32, 26, '#e8c070', rnd, 3, 2.8);
    else swirl(m, 32, 32, 26, P.a, rnd, 3, 2.8);
    obj(m, function (b) {
      for (let i = 0; i < 3; i++) {
        const x = 12 + Math.floor(rnd() * 40), y = 10 + Math.floor(rnd() * 40);
        b.ellipse(x, y, 3, 1.6, '#5ac85a');
        b.set(x + 2, y, '#9af07a');
      }
    });
    if (who === 'kael') arrow(m, 8, 54, 54, 12, { head: '#9affd0', fletch: '#5ac8a0' });
  }

  function holyArt(m, P, rnd, sk, who) {
    const many = /all/i.test(sk.target || '');
    rays(m, 32, 30, 6, 30, 16, '#fff0a0', rnd() * 0.4, 3);
    if (who === 'brann') {
      hammer(m, 52, 12, 32, 40, { head: 8, metal: '#ffe8a0', rune: '#ffffff' });
    } else if (who === 'enemy' && /prisma|reflexo|sentinela/.test(sk.id || '')) {
      obj(m, function (b) { shard(b, 32, 34, -PI / 2, 18, 8, ramp7('#c8f0ff')); });
    } else if (many) {
      for (let i = 0; i < 4; i++) star4(m, 12 + i * 13, 16 + ((i * 11) % 18), 6 + (i % 2) * 2, '#fff4c0', 0);
      star4(m, 32, 40, 13, '#fffbe6', 0);
    } else {
      star4(m, 32, 30, 18, '#fffbe6', 0);
    }
    obj(m, function (b) {
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const d = Math.hypot((x + 0.5 - 32) / 1.0, (y + 0.5 - 30) / 1.0);
        if (Math.abs(d - 24) < 0.8 && A.bayer(x, y) < 0.6) b.set(x, y, '#fff4c0');
      }
    }, false);
  }

  function darkArt(m, P, rnd, sk, who) {
    if (/lanca/.test(sk.id || '')) {
      trail(m, 6, 58, 30, 34, '#a45cff', 4, 4);
      obj(m, function (b) { shard(b, 30, 34, -PI / 4, 28, 6, ramp7('#6a2ab8')); });
    } else if (who === 'sef' || /lamina|edge/.test(sk.id || '')) {
      sword(m, 12, 52, 50, 14, { blade: '#6a3aa8', w: 6, guard: '#3a2a4a', gripCol: '#2a1a3a', gem: '#ff4a8a' });
      tendrils(m, 30, 34, 10, '#8a4ae0', rnd, 3);
    } else if (/eclipse/.test(sk.id || '')) {
      rays(m, 32, 30, 14, 30, 12, '#ffd0ff', 0, 2);
      obj(m, function (b) { b.ellipse(32, 30, 14, 14, '#ffe0f0'); });
      obj(m, function (b) { b.ellipse(35, 28, 13, 13, '#120a1e'); }, false);
    } else if (who === 'mira') {
      obj(m, function (b) {
        b.rect(14, 18, 34, 28, '#e8dcc0');
        b.rect(14, 18, 34, 3, '#c8b898');
        for (let i = 0; i < 5; i++) b.hline(18, 42 - (i % 2) * 8, 25 + i * 4, '#7a6a5a');
      });
      orb(m, 42, 40, 8, '#6a2ab8', '#e0a0ff');
    } else {
      orb(m, 32, 32, 12, '#5a2a9a', '#e0a0ff');
      tendrils(m, 32, 32, 12, '#8a4ae0', rnd, 4 + Math.floor(rnd() * 2));
    }
    obj(m, function (b) { for (let i = 0; i < 6; i++) b.set(6 + Math.floor(rnd() * 52), 6 + Math.floor(rnd() * 52), '#f0c8ff'); }, false);
  }

  function poisonArt(m, P, rnd, sk, who) {
    const g = ramp7('#8ae04a');
    if (/nuvem|esporos/.test(sk.id || '')) {
      cloud(m, 32, 34, 52, '#6aa83a', rnd);
      cloud(m, 32, 20, 34, '#9ad85a', rnd);
      obj(m, function (b) { for (let i = 0; i < 6; i++) b.ellipse(10 + i * 9, 52 + (i % 2) * 4, 2, 2, '#c8ff7a'); });
    } else if (who === 'enemy') {
      obj(m, function (b) {
        ribbon(b, curve(8, 20, 30, 10, 52, 30, 10), 8, 3, function (t, s, x, y) { return tone(g, 0.7 - s * 0.3, x, y); });
        for (let i = 0; i < 4; i++) drop(b, 26 + i * 7, 36 + (i % 2) * 6, 3, g);
      });
    } else {
      sword(m, 12, 52, 48, 16, { blade: '#a8d880', w: 5, grip: 7, guardW: 5, gripCol: '#3a4a2a', guard: '#7a8a5a' });
      obj(m, function (b) { drop(b, 40, 34, 3.4, g); drop(b, 46, 44, 2.6, g); drop(b, 34, 46, 2.2, g); });
    }
  }

  function healArt(m, P, rnd, sk, who) {
    const many = /all/i.test(sk.target || '');
    const dark = (sk.element || '') === 'dark';
    const hc = dark ? '#a04ad8' : '#ff5a7a';
    if (/ninar|cancao/.test(sk.id || '')) {
      obj(m, function (b) { heart(b, 24, 34, 11, ramp7(hc)); });
      notes(m, 34, 20, '#fff0a0');
    } else if (many) {
      obj(m, function (b) { heart(b, 32, 30, 12, ramp7(hc)); heart(b, 14, 42, 7, ramp7(hc)); heart(b, 50, 42, 7, ramp7(hc)); });
    } else if (who === 'brann') {
      obj(m, function (b) { heart(b, 32, 30, 13, ramp7('#ff6a5a')); });
      swirl(m, 32, 34, 24, '#9af0c0', rnd, 2, 2.2);
    } else if (/toque/.test(sk.id || '')) {
      obj(m, function (b) { heart(b, 32, 28, 11, ramp7(hc)); });
      swirl(m, 32, 34, 24, '#fff0a0', rnd, 2, 2.4);
    } else {
      obj(m, function (b) { heart(b, 32, 30, 14, ramp7(hc)); });
      obj(m, function (b) { b.rect(29, 22, 6, 18, '#ffffff'); b.rect(23, 28, 18, 6, '#ffffff'); }, 0.5);
    }
    obj(m, function (b) {
      const c = dark ? '#d8a0ff' : '#9affb0';
      for (let i = 0; i < 4; i++) {
        const x = 8 + Math.floor(rnd() * 48), y = 8 + Math.floor(rnd() * 46);
        b.rect(x - 1, y - 3, 2, 6, c); b.rect(x - 3, y - 1, 6, 2, c);
      }
    }, 0.2);
  }

  function buffArt(m, P, rnd, sk, who) {
    const eff = (sk.effects || []).find(function (e) { return e.kind === 'buff'; }) || {};
    const st = eff.stat || 'atk';
    const col = STAT[st] || '#ffb03a';
    const many = /all/i.test(sk.target || '');
    rays(m, 32, 40, 4, 28, 12, A.mix(col, '#ffffff', 0.4), 0, 2);
    if (st === 'def' || st === 'res') heater(m, 32, 18, 24, 30, { body: st === 'res' ? '#3aa0c8' : '#c89a3a', rim: '#f0e0a0', emblem: 'star' });
    else if (st === 'crit') eye(m, 32, 34, 12, '#ffcf3a');
    else if (st === 'spd') obj(m, function (b) { for (let i = 0; i < 3; i++) ribbon(b, curve(12, 26 + i * 8, 30, 22 + i * 8, 50, 30 + i * 8, 8), 4 - i, 1, function (t, s, x, y) { return tone(ramp7('#9ce86a'), 0.9 - t * 0.4, x, y); }); });
    else if (st === 'mag') star4(m, 32, 34, 14, '#e0c0ff', 0);
    else if (who === 'tova' || who === 'enemy') fist(m, 32, 34, '#e8a878');
    else sword(m, 20, 52, 44, 16, { blade: '#e8eef8', gem: col });
    obj(m, function (b) {
      chevron(b, 12, 18, 12, 14, true, ramp7(col));
      chevron(b, 52, 18, 12, 14, true, ramp7(col));
      if (many) chevron(b, 32, 10, 10, 10, true, ramp7(col));
    });
    if (/rugido|uivo|grito|brado|gargalhada|ordem/.test(sk.id || '')) obj(m, function (b) { for (let i = 0; i < 3; i++) { const rr = 10 + i * 6; for (let a = -0.6; a <= 0.6; a += 0.05) b.set(Math.round(32 + Math.cos(a - PI / 2) * rr * 1.6), Math.round(54 + Math.sin(a - PI / 2) * rr), '#fff0c0'); } }, false);
  }

  function debuffArt(m, P, rnd, sk, who) {
    const eff = (sk.effects || []).find(function (e) { return e.kind === 'debuff'; }) || {};
    const st = eff.stat || 'def';
    const col = STAT[st] || '#b07aff';
    const id = sk.id || '';
    if (/areia|olhos/.test(id)) {
      eye(m, 32, 30, 14, '#5a9cff');
      obj(m, function (b) { for (let i = 0; i < 26; i++) b.set(10 + Math.floor(rnd() * 44), 22 + Math.floor(rnd() * 20), i % 2 ? '#e8c070' : '#c89a4a'); }, false);
    } else if (/marca|selo|marcar/.test(id)) {
      reticle(m, 32, 30, 14, (sk.element || '') === 'holy' ? '#ffe58a' : '#ff5a4a');
      if (/selo/.test(id)) star5(m, 32, 30, 8, '#c8c0d0');
    } else if (/recibo/.test(id)) {
      obj(m, function (b) { b.poly([18, 10, 46, 10, 46, 54, 40, 50, 34, 54, 28, 50, 22, 54, 18, 50], '#f0e8d0'); for (let i = 0; i < 6; i++) b.hline(22, 42 - (i % 3) * 5, 16 + i * 5, '#8a7a6a'); });
      obj(m, function (b) { b.ellipse(36, 42, 6, 6, '#d84a4a'); b.ellipse(36, 42, 3, 3, '#f06a6a'); });
    } else if (/rugido|uivo|intimidar|guincho|lamento|sermao/.test(id)) {
      obj(m, function (b) { for (let i = 0; i < 4; i++) { const rr = 8 + i * 6; for (let a = -0.8; a <= 0.8; a += 0.04) b.set(Math.round(14 + Math.cos(a) * rr * 1.4), Math.round(32 + Math.sin(a) * rr * 1.3), i % 2 ? '#e0d0ff' : col); } }, false);
      obj(m, function (b) { sphere(b, 14, 32, 8, 8, ramp7('#5a4a6a')); b.ellipse(16, 34, 3, 3, '#1a0a1a'); });
    } else if (/quebra|ossos/.test(id)) {
      obj(m, function (b) { taper(b, 14, 46, 50, 18, 6, 6, function (t, s, x, y) { return tone(ramp7('#ece4d0'), 0.75 - s * 0.3, x, y); }, true); sphere(b, 13, 47, 5, 5, ramp7('#ece4d0')); sphere(b, 51, 17, 5, 5, ramp7('#ece4d0')); });
      obj(m, function (b) { b.line(28, 24, 34, 38, '#2a1a2a'); b.line(34, 38, 30, 40, '#2a1a2a'); }, false);
    } else {
      orb(m, 32, 32, 11, '#4a2a7a', '#c8a0ff');
      tendrils(m, 32, 32, 11, '#6a3aa8', rnd, 3);
    }
    obj(m, function (b) { chevron(b, 12, 48, 12, 14, false, ramp7(col)); chevron(b, 52, 48, 12, 14, false, ramp7(col)); });
  }

  function shieldArt(m, P, rnd, sk, who) {
    const el = sk.element || 'none';
    const many = /all/i.test(sk.target || '');
    const col = el === 'holy' ? '#f0d070' : (el === 'dark' ? '#8a4ad8' : '#8ac8ff');
    barrier(m, 32, 33, 26, col);
    if (who === 'enemy' && /couraca|endurecer/.test(sk.id || '')) {
      obj(m, function (b) { for (let i = 0; i < 4; i++) shard(b, 22 + i * 7, 42, -PI / 2 + (i - 1.5) * 0.25, 18, 5, ramp7('#9ad8f0')); });
    } else if (/provocar/.test(sk.id || '')) {
      heater(m, 28, 16, 28, 36, { body: '#c83a3a', rim: '#d8d8e8', emblem: 'cross' });
      obj(m, function (b) { b.rect(46, 8, 5, 14, '#ff3a2a'); b.rect(46, 25, 5, 5, '#ff3a2a'); b.rect(47, 9, 2, 12, '#ff9a7a'); }, 0.2);
      obj(m, function (b) { for (let i = 0; i < 3; i++) b.line(54 + i * 3, 10 + i * 6, 60, 8 + i * 6, '#ffd0a0'); }, false);
    } else if (el === 'dark') {
      obj(m, function (b) { sphere(b, 32, 32, 14, 16, ramp7('#3a1a5a'), 0.05); });
      tendrils(m, 32, 32, 14, '#8a4ad8', rnd, 3);
    } else {
      heater(m, 32, 12, 28, 36, { body: el === 'holy' ? '#3a6ad0' : '#c83a3a', rim: el === 'holy' ? '#ffe58a' : '#d8d8e8', emblem: el === 'holy' ? 'sun' : (who === 'brann' ? 'cross' : 'boss') });
    }
    if (many) { heater(m, 12, 34, 14, 18, { body: '#4a7ad8', rim: '#e8e0c0', emblem: 'none' }); heater(m, 52, 34, 14, 18, { body: '#4a7ad8', rim: '#e8e0c0', emblem: 'none' }); }
    obj(m, function (b) { spark(b, 50, 12, 3, '#ffffff'); spark(b, 12, 18, 2, '#ffffff'); }, false);
  }

  function attackArt(m, P, rnd, kind) {
    trail(m, 6, 58, 28, 36, '#c8d8ff', 4, 4);
    if (kind === 'bow') { bow(m, 22, 40, 20, -PI * 0.75, {}); arrow(m, 12, 52, 54, 10, { scale: 1.1 }); }
    else if (kind === 'dagger') sword(m, 14, 50, 50, 14, { blade: '#c8d0e0', w: 5, grip: 7, guardW: 5, gripCol: '#4a3a5a', guard: '#9aa0b8' });
    else if (kind === 'axe') axe(m, 12, 54, 46, 16, {});
    else if (kind === 'staff') staff(m, 12, 54, 46, 16, {});
    else if (kind === 'hammer') hammer(m, 12, 54, 40, 22, { head: 11 });
    else sword(m, 12, 52, 50, 14, {});
    if (kind !== 'hammer' && kind !== 'axe') star4(m, 50, 14, 9, '#fff4c0', -PI / 4);
    else star4(m, 54, 50, 8, '#fff4c0', 0);
  }

  const ULT = {
    aren_chama_aurora: function (m, rnd) {
      rays(m, 32, 30, 8, 34, 16, '#ffe9a0', 0.1, 3);
      obj(m, function (b) {
        for (let i = 0; i < 4; i++) ribbon(b, curve(4, 50 - i * 6, 30, 10 + i * 4, 60, 30 - i * 5, 16), 4, 2, function (t, s, x, y) { return tone(ramp7(AURORA[i]), 0.75 - Math.abs(s) * 0.3, x, y); });
      }, 0.5);
      obj(m, function (b) { flame(b, 32, 60, 30, 40, 2.1); }, 0.3);
      sword(m, 14, 56, 50, 8, { blade: '#fff4e0', w: 7, guard: '#ffd060', gem: '#5affc8' });
      star4(m, 50, 8, 9, '#ffffff', 0);
    },
    brann_juramento: function (m, rnd) {
      rays(m, 32, 30, 8, 34, 12, '#ffd8a0', 0, 3);
      shock(m, 32, 54, 30, 8, '#ffcf7a');
      cracks(m, 32, 54, 56, rnd);
      hammer(m, 56, 6, 38, 34, { head: 8, metal: '#d8dcea' });
      heater(m, 28, 10, 32, 40, { body: '#b8282e', rim: '#ffd060', emblem: 'cross' });
      star4(m, 30, 50, 9, '#ffffff', 0);
    },
    sef_execucao: function (m, rnd) {
      obj(m, function (b) { b.ellipse(40, 20, 15, 15, '#fff0d8'); }, false);
      obj(m, function (b) { b.ellipse(46, 16, 13, 13, '#1a0e2a'); }, false);
      obj(m, function (b) {
        taper(b, 6, 8, 58, 58, 1, 6, function (t, s, x, y) { return tone(ramp7('#ff3a4a'), 0.95 - Math.abs(s) * 0.5, x, y); });
        taper(b, 58, 8, 6, 58, 1, 6, function (t, s, x, y) { return tone(ramp7('#ff3a4a'), 0.95 - Math.abs(s) * 0.5, x, y); });
      }, 0.4);
      sword(m, 18, 52, 44, 22, { blade: '#7a5ab8', w: 5, grip: 6, guardW: 5, gripCol: '#2a1a3a', guard: '#4a3a5a', gem: '#ff3a4a' });
    },
    mira_julgamento: function (m, rnd) {
      rays(m, 32, 4, 2, 40, 10, '#fff4c0', PI / 2 - 0.9, 4);
      obj(m, function (b) {
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
          const nx = (x + 0.5 - 32) / 26, ny = (y + 0.5 - 54) / 7;
          const d = Math.sqrt(nx * nx + ny * ny);
          if (Math.abs(d - 0.9) < 0.1) b.set(x, y, '#ffe58a');
          if (Math.abs(d - 0.6) < 0.12 && A.bayer(x, y) < 0.6) b.set(x, y, '#fff4c0');
        }
      }, false);
      sword(m, 32, 4, 32, 54, { blade: '#fffbe6', w: 9, guard: '#ffd060', guardW: 10, gem: '#5ad8ff', grip: 8 });
      star4(m, 32, 54, 10, '#ffffff', 0);
    },
    kael_tiro_nobre: function (m, rnd) {
      rays(m, 46, 18, 4, 30, 12, '#ffe9a0', 0, 2);
      obj(m, function (b) {
        for (let i = 0; i < 3; i++) {
          const cx = 18 + i * 12, cy = 46 - i * 12;
          b.ellipse(cx, cy, 6 + i, 9 + i, null, function (nx, ny, d) { return d > 0.7 ? '#bff0ff' : null; });
        }
      }, false);
      arrow(m, 6, 58, 52, 12, { head: '#ffd060', fletch: '#3a6ad0', shaft: '#e8c070', scale: 1.4 });
      heater(m, 52, 4, 12, 14, { body: '#3a6ad0', rim: '#ffd060', emblem: 'none' });
      star4(m, 52, 12, 10, '#ffffff', -PI / 4);
    },
    tova_golpe_titanico: function (m, rnd) {
      rays(m, 32, 52, 6, 40, 14, '#ffc080', PI, 3);
      obj(m, function (b) { for (let i = 0; i < 4; i++) flame(b, 8 + i * 16, 62, 16, 24 + rnd() * 10, rnd() * 5); }, 0.25);
      shock(m, 32, 54, 30, 8, '#ffe07a');
      rocks(m, 32, 50, 52, '#9a7a5a', rnd, 7);
      hammer(m, 50, 4, 30, 40, { head: 12, metal: '#c8b8a8', rune: '#ffb23a' });
    },
    lyra_despertar: function (m, rnd) {
      rays(m, 32, 30, 6, 34, 16, '#fff8e0', 0.2, 3);
      obj(m, function (b) {
        for (const sd of [-1, 1]) {
          for (let i = 0; i < 4; i++) {
            const pts = curve(32, 34, 32 + sd * (14 + i * 4), 10 + i * 4, 32 + sd * (28 - i * 2), 26 + i * 8, 12);
            ribbon(b, pts, 4.5, 1.5, function (t, s, x, y) { return tone(ramp7(AURORA[i]), 0.85 - t * 0.3 - Math.abs(s) * 0.2, x, y); });
          }
        }
      }, 0.45);
      star4(m, 32, 32, 14, '#ffffff', 0);
      obj(m, function (b) { for (let i = 0; i < 7; i++) spark(b, 8 + i * 8, 52 + (i % 2) * 5, i % 2 ? 1 : 2, AURORA[i % 4]); }, false);
    }
  };

  const COMBO = {
    muralha_em_brasa: function (m, rnd) {
      obj(m, function (b) { for (let i = 0; i < 4; i++) flame(b, 10 + i * 14, 62, 16, 30, i * 1.7); }, 0.25);
      heater(m, 24, 12, 28, 36, { body: '#c83a3a', rim: '#e8c060', emblem: 'cross' });
      sword(m, 30, 56, 56, 10, { gem: '#ff7a2a' });
    },
    emboscada: function (m, rnd) {
      obj(m, function (b) { b.ellipse(32, 32, 26, 26, null, function (nx, ny, d, x, y) { return A.bayer(x, y) < (1 - d) * 0.8 ? '#1a0e2a' : null; }); }, false);
      arrow(m, 4, 40, 58, 22, { scale: 1.1 });
      arrow(m, 6, 54, 56, 36, { scale: 1 });
      sword(m, 14, 14, 46, 50, { blade: '#7a5ab8', w: 5, grip: 6, guardW: 5, gripCol: '#2a1a3a', guard: '#4a3a5a' });
      star4(m, 44, 40, 8, '#ffffff', 0);
    },
    aco_sagrado: function (m, rnd) {
      rays(m, 32, 30, 6, 32, 12, '#fff0a0', 0, 3);
      hammer(m, 12, 56, 40, 20, { head: 9, metal: '#ffe8a0', rune: '#ffffff' });
      star4(m, 44, 18, 13, '#fffbe6', 0);
    },
    forja_da_aurora: function (m, rnd) {
      rays(m, 32, 30, 6, 34, 16, '#fff0c0', 0, 3);
      obj(m, function (b) { for (let i = 0; i < 3; i++) ribbon(b, curve(2, 46 - i * 5, 32, 6, 62, 46 - i * 5, 16), 3.5, 3.5, function (t, s, x, y) { return tone(ramp7(AURORA[i]), 0.8 - Math.abs(s) * 0.3, x, y); }); }, 0.5);
      hammer(m, 50, 58, 38, 24, { head: 8, metal: '#ffd8a0' });
      staff(m, 14, 58, 24, 22, { gem: '#5ad8ff' });
      sword(m, 32, 60, 32, 10, { gem: '#5affc8' });
      star4(m, 32, 12, 8, '#ffffff', 0);
    },
    lamina_sombra: function (m, rnd) {
      tendrils(m, 32, 32, 10, '#6a3aa8', rnd, 4);
      sword(m, 12, 54, 50, 12, { gem: '#5a9cff' });
      sword(m, 54, 54, 16, 12, { blade: '#7a5ab8', w: 5, grip: 6, guardW: 5, gripCol: '#2a1a3a', guard: '#4a3a5a', gem: '#ff3a8a' });
      star4(m, 32, 30, 10, '#ffffff', 0);
    },
    luz_guia: function (m, rnd) {
      rays(m, 32, 26, 6, 34, 16, '#fff4c0', 0.3, 3);
      for (let i = 0; i < 3; i++) star4(m, 12 + i * 20, 48 - (i % 2) * 6, 6, '#fff4c0', 0);
      star4(m, 32, 24, 16, '#ffffff', 0);
      staff(m, 8, 60, 20, 30, { gem: '#ffe58a' });
    },
    flecha_forjada: function (m, rnd) {
      obj(m, function (b) { bolt(b, 46, 2, 30, 40, rnd, 5, '#ffd83a', '#fffbe0'); }, 0.35);
      arrow(m, 4, 58, 56, 10, { head: '#ffe03a', fletch: '#3a6ad0', scale: 1.3 });
      sword(m, 10, 30, 30, 50, { gem: '#ffe03a', w: 5 });
      star4(m, 56, 10, 9, '#ffffff', -PI / 4);
    },
    martelo_aurora: function (m, rnd) {
      obj(m, function (b) { for (let i = 0; i < 4; i++) flame(b, 10 + i * 14, 62, 16, 26 + i * 3, i * 2.1); }, 0.25);
      hammer(m, 54, 8, 34, 40, { head: 10, metal: '#d8c8b8', rune: '#ffb23a' });
      sword(m, 10, 56, 34, 20, { gem: '#ff7a2a' });
      star4(m, 32, 44, 9, '#ffffff', 0);
    }
  };

  function skillPal(sk) {
    const t = sk.type;
    if (t === 'heal') return sk.element === 'dark' ? PAL.dark : PAL.heal;
    if (t === 'buff' && (sk.element || 'none') === 'none') return PAL.buff;
    if (t === 'debuff' && (sk.element || 'none') === 'none') return PAL.debuff;
    return PAL[sk.element] || PAL.none;
  }

  function renderSkill(id, sk) {
    const rnd = A.rng(A.strHash('illus|' + id));
    const P = skillPal(sk);
    const m = layer();
    const bgb = layer();
    const ult = ULT[id];
    background(bgb, ult ? '#c89a3a' : P.bg, ult ? 'rays' : (sk.type === 'heal' ? 'soft' : ''), rnd);
    const who = owner(id, sk);
    if (ult) ult(m, rnd);
    else {
      const anim = sk.anim || (sk.type === 'magical' ? 'fire' : 'slash');
      const f = ({ slash: slashArt, thrust: thrustArt, heavy: heavyArt, multi: multiArt, arrow: arrowArt, rain: rainArt, fire: fireArt, ice: iceArt, thunder: thunderArt, wind: windArt, holy: holyArt, dark: darkArt, poison: poisonArt, heal: healArt, buff: buffArt, debuff: debuffArt, shield: shieldArt })[anim] || slashArt;
      f(m, P, rnd, Object.assign({ id: id }, sk), who);
      if (sk.type !== 'buff' && sk.type !== 'debuff') effectBadges(m, sk);
    }
    bgb.draw(m, 0, 0);
    return bgb;
  }

  function renderCombo(id, c, colors) {
    const rnd = A.rng(A.strHash('combo|' + id));
    const m = layer();
    const bgb = layer();
    const mem = c.members || [];
    const c1 = colors[mem[0]] || '#3a6ad0';
    const c2 = colors[mem[1]] || '#c83a3a';
    background(bgb, c1, 'split', rnd, c2);
    const f = COMBO[id];
    if (f) f(m, rnd);
    else {
      const P = PAL[c.element] || PAL.none;
      const anim = c.anim || 'slash';
      const g = ({ slash: slashArt, thrust: thrustArt, heavy: heavyArt, fire: fireArt, holy: holyArt, dark: darkArt, thunder: thunderArt, ice: iceArt, wind: windArt })[anim] || slashArt;
      g(m, P, rnd, Object.assign({ id: id }, c), 'aren');
    }
    obj(m, function (b) { spark(b, 8, 8, 3, '#ffffff'); spark(b, 56, 56, 3, '#ffffff'); }, false);
    bgb.draw(m, 0, 0);
    return bgb;
  }

  function bottle(m, cx, cy, kind, liquid, tier, rnd) {
    const glass = ramp7('#d8ecff');
    const liq = ramp7(liquid);
    const fancy = tier === 'superrare' || tier === 'legendary' || tier === 'divine';
    const gold = ramp7(tier === 'divine' ? '#fff0f8' : '#ffd060');
    obj(m, function (b) {
      if (kind === 'flask') {
        const r = tier === 'common' ? 13 : 15;
        b.ellipse(cx, cy + 8, r, r * 0.95, null, function (nx, ny, d, x, y) {
          const lvl = -0.15 + (tier === 'common' ? 0.15 : 0);
          if (ny > lvl) { const nz = Math.sqrt(Math.max(0, 1 - d)); return tone(liq, 0.15 + (-nx * 0.45 - ny * 0.4 + nz * 0.7) * 0.8, x, y); }
          return tone(glass, 0.75 - ny * 0.2 + nx * -0.1, x, y);
        });
        b.rect(cx - 4, cy - 12, 8, 10, glass[4]);
        b.rect(cx + 2, cy - 12, 2, 10, glass[3]);
        b.rect(cx - 5, cy - 14, 10, 3, fancy ? gold[4] : glass[5]);
        b.rect(cx - 3, cy - 20, 6, 6, '#a8703a');
        b.rect(cx - 3, cy - 20, 2, 6, '#c8905a');
        b.vline(cx - r + 4, cy + 2, cy + 10, '#ffffff');
        b.set(cx - r + 5, cy, '#ffffff');
      } else if (kind === 'slim') {
        b.poly([cx - 7, cy - 4, cx + 7, cy - 4, cx + 10, cy + 20, cx - 10, cy + 20], null, function (x, y, u, v) { return v > 0.25 ? tone(liq, 0.85 - u * 0.6, x, y) : tone(glass, 0.8 - u * 0.4, x, y); });
        b.rect(cx - 3, cy - 14, 6, 10, glass[4]);
        b.rect(cx - 4, cy - 16, 8, 3, fancy ? gold[4] : glass[5]);
        b.poly([cx - 3, cy - 16, cx + 3, cy - 16, cx + 4, cy - 22, cx - 4, cy - 22], fancy ? gold[3] : '#7a5ab8');
        b.vline(cx - 6, cy, cy + 16, '#ffffff');
      } else if (kind === 'vial') {
        b.rect(cx - 6, cy - 14, 12, 30, glass[4]);
        b.ellipse(cx, cy + 16, 6, 4, glass[4]);
        for (let y = cy - 4; y <= cy + 18; y++) for (let x = cx - 5; x <= cx + 5; x++) { if (y > cy + 16 && Math.abs(x - cx) > 4) continue; b.set(x, y, tone(liq, 0.85 - (x - cx + 5) / 14, x, y)); }
        b.rect(cx - 7, cy - 18, 14, 4, '#a8703a');
        b.vline(cx - 4, cy - 12, cy + 12, '#ffffff');
        for (let i = 0; i < 3; i++) b.set(cx - 1 + i * 2, cy + 2 + i * 4, liq[6]);
      } else if (kind === 'ornate') {
        heart(b, cx, cy + 4, 12, liq);
        b.rect(cx - 4, cy - 16, 8, 8, glass[4]);
        b.rect(cx - 6, cy - 10, 12, 3, gold[4]);
        b.poly(starPts(cx, cy - 20, 6, 2.6, 5, -PI / 2), gold[5]);
        b.ellipse(cx, cy - 10, 7, 1.2, gold[3]);
      }
    });
    if (fancy) obj(m, function (b) { spark(b, cx + 16, cy - 10, 3, '#ffffff'); spark(b, cx - 16, cy + 14, 2, '#ffffff'); }, false);
  }

  function liquidOf(it) {
    const e = it.effect || {};
    if (e.healPct && e.mpPct) return '#ff7ad8';
    if (e.revive) return '#ffd060';
    if (e.cleanse && !e.heal) return '#e8f0ff';
    if (e.buff && e.buff[0]) return STAT[e.buff[0].stat] || '#ffb03a';
    if (e.regen) return e.regen.mp ? '#7a9cff' : (e.regen.sp ? '#7ae07a' : '#ff7a8a');
    if (e.mp || e.mpPct) return '#4a8cff';
    if (e.sp || e.spPct) return '#4ccf6a';
    if (e.repel) return '#c8b0ff';
    if (e.heal || e.healPct) return e.healPct ? '#ffb03a' : '#e8404e';
    return '#c8c8d8';
  }

  function gemCol(id, it) {
    const s = String(id);
    const tests = [[/rubi|rubra|brasa|fenix|sangue/, '#ff3a4a'], [/safira|mare|neve|gelo/, '#3a7aff'], [/ambar|trevo|ouro|dourad|solar/, '#ffb02a'], [/aurora|estrela|celest|firmamento|alvorada/, '#5affd8'], [/sombra|noturna|eclipse|negra|vibora/, '#a04aff'], [/vento|tempestade|brisa/, '#5ae0a0'], [/cristal|eco|farol|lumen|lagrima/, '#8ae8ff'], [/lunar|coruja|sabio/, '#c8b0ff'], [/cinza/, '#8a8a9a'], [/talento|potencial/, '#ff7ad8'], [/seiva/, '#7ad04a'], [/perola/, '#4a3a5a'], [/salina/, '#9ad8ff'], [/vale/, '#7ac85a']];
    for (const t of tests) if (t[0].test(s)) return t[1];
    const st = it.stats || {};
    if (st.mag) return '#a87aff';
    if (st.spd) return '#7ae07a';
    if (st.def || st.res) return '#ffd060';
    const h = A.strHash(s) % 6;
    return ['#ff5a6a', '#5a9cff', '#7ae07a', '#ffd060', '#c87aff', '#5ae0e0'][h];
  }

  function gem(m, cx, cy, r, col, cut) {
    const rr = ramp7(col);
    obj(m, function (b) {
      if (cut === 'shard') { shard(b, cx, cy + r * 0.3, -PI / 2 + 0.2, r * 1.6, r * 0.6, rr); return; }
      const pts = [];
      const n = 8;
      for (let i = 0; i < n; i++) { const a = -PI / 2 + i * PI * 2 / n + PI / 8; pts.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.92); }
      b.poly(pts, null, function (x, y) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const ri = Math.hypot(dx, dy) / r;
        if (ri < 0.45) return tone(rr, 0.78 - dy / r * 0.3, x, y);
        const a = Math.atan2(dy, dx);
        const k = Math.floor((a + PI) / (PI / 4));
        return tone(rr, [0.35, 0.5, 0.65, 0.8, 0.9, 0.7, 0.45, 0.3][k % 8], x, y);
      });
      b.set(Math.round(cx - r * 0.3), Math.round(cy - r * 0.3), '#ffffff');
      b.set(Math.round(cx - r * 0.3) + 1, Math.round(cy - r * 0.3), '#ffffff');
    });
  }

  function scroll(m, cx, cy, col, seal) {
    const paper = ramp7('#f0e2b8');
    obj(m, function (b) {
      b.rect(cx - 16, cy - 12, 32, 24, null);
      for (let y = cy - 11; y <= cy + 11; y++) for (let x = cx - 14; x <= cx + 14; x++) b.set(x, y, tone(paper, 0.7 - (y - cy) / 40 + ((x + y) % 7 === 0 ? -0.08 : 0), x, y));
      taper(b, cx - 18, cy - 13, cx + 18, cy - 13, 5, 5, function (t, s, x, y) { return tone(paper, 0.6 - s * 0.3, x, y); }, true);
      taper(b, cx - 18, cy + 13, cx + 18, cy + 13, 5, 5, function (t, s, x, y) { return tone(paper, 0.5 - s * 0.3, x, y); }, true);
      for (let i = 0; i < 4; i++) b.hline(cx - 10, cx + 10 - (i % 2) * 6, cy - 6 + i * 4, '#8a7a5a');
    });
    if (seal) obj(m, function (b) { sphere(b, cx + 8, cy + 8, 5, 5, ramp7(col), 0.2); b.set(cx + 7, cy + 7, '#ffffff'); });
    else if (col) obj(m, function (b) { taper(b, cx - 2, cy - 16, cx - 2, cy + 18, 3, 3, function (t, s, x, y) { return tone(ramp7(col), 0.6 - s * 0.3, x, y); }); });
  }

  function book(m, cx, cy, col, emb) {
    const rr = ramp7(col);
    obj(m, function (b) {
      b.poly([cx - 16, cy - 14, cx + 12, cy - 18, cx + 16, cy + 14, cx - 12, cy + 18], null, function (x, y, u, v) { return tone(rr, 0.6 - u * 0.3 - v * 0.2, x, y); });
      b.poly([cx + 12, cy - 18, cx + 16, cy - 16, cx + 19, cy + 14, cx + 16, cy + 14], '#f0e8d0');
      b.poly([cx - 12, cy + 18, cx + 16, cy + 14, cx + 19, cy + 14, cx - 9, cy + 19], '#d8ccb0');
      taper(b, cx - 16, cy - 14, cx - 12, cy + 18, 3, 3, function (t, s, x, y) { return rr[1]; });
    });
    if (emb) obj(m, function (b) { b.poly(starPts(cx + 1, cy, 7, 3, emb === 'eye' ? 8 : 5, -PI / 2), '#ffd060'); }, 0.3);
  }

  function coin(m, cx, cy, r, emb) {
    const rr = ramp7('#ffc23a');
    obj(m, function (b) {
      b.ellipse(cx + 1, cy + 2, r, r, rr[1]);
      sphere(b, cx, cy, r, r, rr, 0.2);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (Math.abs(d - r * 0.72) < 0.7) b.set(x, y, rr[2]); }
      if (emb === 'clover') { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; b.ellipse(cx + Math.cos(a) * 3.5, cy + Math.sin(a) * 3.5, 3, 3, '#5ac84a'); } }
      else b.poly(starPts(cx, cy, r * 0.45, r * 0.2, 5, -PI / 2), rr[5]);
    });
  }

  function ring(m, cx, cy, r, metal, gemc) {
    const mm = ramp7(metal);
    obj(m, function (b) {
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / (r * 0.9);
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d <= 1 && d >= 0.68) b.set(x, y, tone(mm, 0.8 - ny * 0.35 - nx * 0.2 - (d - 0.84) * 1.2, x, y));
      }
    });
    gem(m, cx, cy - r, r * 0.5, gemc);
  }

  function pendant(m, cx, cy, gemc, broken) {
    obj(m, function (b) {
      for (let a = 0; a <= PI; a += 0.04) b.set(Math.round(cx + Math.cos(a + PI) * 18), Math.round(cy - 14 - Math.sin(a) * 10), '#d8c080');
    }, false);
    gem(m, cx, cy + 4, 11, gemc);
    obj(m, function (b) {
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy - 4); if (Math.abs(d - 12.5) < 1.1) b.set(x, y, '#e8c060'); }
      if (broken) { b.line(cx + 2, cy - 8, cx - 3, cy + 4, '#1a1020'); b.line(cx - 3, cy + 4, cx + 3, cy + 16, '#1a1020'); }
    }, false);
  }

  function key(m, cx, cy, col, big) {
    const rr = ramp7(col);
    obj(m, function (b) {
      const s = big ? 1.2 : 1;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d = Math.hypot(x + 0.5 - (cx - 12 * s), y + 0.5 - (cy - 10 * s)); if (d < 9 * s && d > 4.5 * s) b.set(x, y, tone(rr, 0.75 - (y - cy + 10) / 26, x, y)); }
      taper(b, cx - 6 * s, cy - 4 * s, cx + 18 * s, cy + 20 * s, 5, 5, function (t, s2, x, y) { return tone(rr, 0.65 - s2 * 0.3, x, y); }, true);
      taper(b, cx + 10 * s, cy + 12 * s, cx + 16 * s, cy + 6 * s, 4, 4, function (t, s2, x, y) { return tone(rr, 0.5, x, y); }, true);
      taper(b, cx + 14 * s, cy + 16 * s, cx + 20 * s, cy + 10 * s, 4, 4, function (t, s2, x, y) { return tone(rr, 0.5, x, y); }, true);
    });
  }

  function feather(m, cx, cy, col, rnd) {
    const rr = ramp7(col);
    obj(m, function (b) {
      const pts = curve(cx - 16, cy + 22, cx - 4, cy - 2, cx + 16, cy - 22, 14);
      for (let i = 2; i < pts.length; i++) {
        const t = i / (pts.length - 1);
        const w = 9 * Math.sin(t * PI) + 1;
        const p = pts[i];
        taper(b, p[0], p[1], p[0] - w * 0.8, p[1] - w * 0.2 + 2, 3, 1, function (tt, s, x, y) { return tone(rr, 0.75 - tt * 0.25, x, y); }, true);
        taper(b, p[0], p[1], p[0] + w * 0.25, p[1] + w * 0.8 + 2, 3, 1, function (tt, s, x, y) { return tone(rr, 0.45 - tt * 0.2, x, y); }, true);
      }
      ribbon(b, pts, 2, 1, function () { return A.mix(rr[6], '#ffffff', 0.4); });
    });
  }

  function bomb(m, cx, cy, col, rnd) {
    const rr = ramp7(col);
    obj(m, function (b) {
      sphere(b, cx, cy + 4, 15, 15, rr, 0.05);
      b.rect(cx - 4, cy - 14, 8, 5, '#6a6a7a');
      b.rect(cx - 4, cy - 14, 3, 5, '#8a8a9a');
      ribbon(b, curve(cx, cy - 14, cx + 4, cy - 24, cx + 12, cy - 22, 8), 2, 2, function () { return '#c8a060'; });
    });
    obj(m, function (b) { spark(b, cx + 13, cy - 23, 3, '#ffe080'); b.set(cx + 16, cy - 26, '#ffb03a'); b.set(cx + 10, cy - 27, '#ffb03a'); }, false);
  }

  function bombCol(it) {
    const e = it.effect || {};
    if (e.damage) return ({ fire: '#d8401a', ice: '#3a8ad8', thunder: '#d8b02a', holy: '#f0e0a0' })[e.damage.element] || '#4a4a5a';
    if (e.debuff) return '#6a4a8a';
    return '#4a4a5a';
  }

  function armor(m, cx, cy, metal, accent) {
    const mm = ramp7(metal);
    obj(m, function (b) {
      b.poly([cx - 18, cy - 16, cx - 8, cy - 20, cx, cy - 14, cx + 8, cy - 20, cx + 18, cy - 16, cx + 16, cy - 2, cx + 13, cy + 22, cx - 13, cy + 22, cx - 16, cy - 2], null, function (x, y, u, v) { return tone(mm, 0.72 - u * 0.4 - v * 0.15, x, y); });
      b.poly([cx - 24, cy - 16, cx - 14, cy - 20, cx - 12, cy - 6, cx - 22, cy - 6], null, function (x, y, u, v) { return tone(mm, 0.55 - v * 0.2, x, y); });
      b.poly([cx + 24, cy - 16, cx + 14, cy - 20, cx + 12, cy - 6, cx + 22, cy - 6], null, function (x, y, u, v) { return tone(mm, 0.4 - v * 0.2, x, y); });
      b.hline(cx - 13, cx + 13, cy + 8, mm[1]);
      b.hline(cx - 13, cx + 13, cy + 14, mm[1]);
      b.vline(cx, cy - 12, cy + 21, mm[2]);
      if (accent) { b.poly(starPts(cx, cy - 3, 5, 2, 4, 0), accent); }
    });
  }

  function robe(m, cx, cy, col, trim) {
    const rr = ramp7(col);
    obj(m, function (b) {
      b.poly([cx - 8, cy - 22, cx + 8, cy - 22, cx + 14, cy - 14, cx + 22, cy + 22, cx - 22, cy + 22, cx - 14, cy - 14], null, function (x, y, u, v) { return tone(rr, 0.7 - u * 0.45 - v * 0.1 + (Math.floor(x / 5) % 2 ? 0 : -0.05), x, y); });
      b.poly([cx - 14, cy - 14, cx - 24, cy + 2, cx - 20, cy + 6, cx - 12, cy - 4], rr[2]);
      b.poly([cx + 14, cy - 14, cx + 24, cy + 2, cx + 20, cy + 6, cx + 12, cy - 4], rr[1]);
      b.hline(cx - 22, cx + 22, cy + 21, trim);
      b.hline(cx - 21, cx + 21, cy + 20, trim);
      b.line(cx - 6, cy - 22, cx, cy - 8, trim);
      b.line(cx + 6, cy - 22, cx, cy - 8, trim);
      b.ellipse(cx, cy - 22, 6, 2, '#1a1020');
    });
  }

  function griffin(m, cx, cy, col, gemc) {
    const rr = ramp7(col);
    obj(m, function (b) {
      for (const sd of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
          const a = -PI / 2 + sd * (0.5 + i * 0.28);
          taper(b, cx + sd * 4, cy, cx + Math.cos(a) * (26 - i * 2) + sd * 2, cy + Math.sin(a) * (22 - i * 2) * 0.8 + 6, 6 - i * 0.6, 1.5, function (t, s, x, y) { return tone(rr, 0.85 - t * 0.35 - (sd > 0 ? 0.12 : 0), x, y); });
        }
      }
      sphere(b, cx, cy + 2, 7, 9, rr, 0.2);
      b.poly([cx - 3, cy - 4, cx + 3, cy - 4, cx, cy + 4], '#ffb02a');
      b.set(cx - 3, cy - 5, '#1a1020');
      b.set(cx + 3, cy - 5, '#1a1020');
    });
    gem(m, cx, cy + 16, 5, gemc);
  }

  function bag(m, cx, cy, col) {
    const rr = ramp7(col);
    obj(m, function (b) {
      b.ellipse(cx, cy + 6, 16, 14, null, function (nx, ny, d, x, y) { return tone(rr, 0.6 - nx * 0.3 - ny * 0.3, x, y); });
      b.poly([cx - 8, cy - 6, cx + 8, cy - 6, cx + 5, cy - 14, cx - 5, cy - 14], rr[3]);
      b.rect(cx - 9, cy - 8, 18, 3, '#c8a050');
    });
  }

  function fish(m, cx, cy) {
    obj(m, function (b) {
      b.ellipse(cx, cy, 18, 8, null, function (nx, ny, d, x, y) { return tone(ramp7('#8ab0c8'), 0.7 - ny * 0.5, x, y); });
      b.poly([cx + 16, cy, cx + 26, cy - 8, cx + 26, cy + 8], '#6a90a8');
      b.ellipse(cx - 11, cy - 2, 2, 2, '#ffffff');
      b.set(cx - 11, cy - 2, '#100818');
    });
  }

  function cross(m, cx, cy, col) {
    const rr = ramp7(col);
    obj(m, function (b) {
      polyShade(b, [cx - 4, cy - 20, cx + 4, cy - 20, cx + 4, cy - 8, cx + 16, cy - 8, cx + 16, cy, cx + 4, cy, cx + 4, cy + 22, cx - 4, cy + 22, cx - 4, cy, cx - 16, cy, cx - 16, cy - 8, cx - 4, cy - 8], rr);
      for (let i = 0; i < 4; i++) b.ellipse(cx + (i - 1.5) * 8, cy + 12 + (i % 2) * 3, 3, 2, '#5ac84a');
    });
  }

  function journal(m, cx, cy) {
    book(m, cx, cy, '#8a5a32', null);
    obj(m, function (b) { taper(b, cx + 4, cy + 20, cx + 20, cy - 8, 3, 1, function (t) { return t > 0.85 ? '#2a1a1a' : '#e8c060'; }, true); });
  }

  function mapArt(m, cx, cy) {
    obj(m, function (b) {
      for (let i = 0; i < 4; i++) b.poly([cx - 22 + i * 11, cy - 16 + (i % 2) * 3, cx - 11 + i * 11, cy - 16 + ((i + 1) % 2) * 3, cx - 11 + i * 11, cy + 18 + ((i + 1) % 2) * 3, cx - 22 + i * 11, cy + 18 + (i % 2) * 3], i % 2 ? '#e0cc98' : '#f0e0b0');
      b.ellipse(cx - 6, cy, 8, 6, '#7ab85a');
      b.ellipse(cx + 10, cy + 6, 6, 4, '#5a9ad8');
      b.line(cx - 14, cy + 10, cx + 2, cy - 8, '#c83a3a');
      b.line(cx + 2, cy - 8, cx + 12, cy - 4, '#c83a3a');
      b.line(cx + 9, cy - 7, cx + 15, cy - 1, '#c83a3a');
      b.line(cx + 15, cy - 7, cx + 9, cy - 1, '#c83a3a');
    });
  }

  function letter(m, cx, cy, sealc) {
    obj(m, function (b) {
      b.rect(cx - 20, cy - 13, 40, 26, '#f0e8d8');
      b.line(cx - 20, cy - 13, cx, cy + 2, '#c8bca8');
      b.line(cx + 19, cy - 13, cx, cy + 2, '#c8bca8');
      b.rect(cx - 20, cy + 12, 40, 1, '#c8bca8');
    });
    obj(m, function (b) { sphere(b, cx, cy + 2, 5, 5, ramp7(sealc), 0.2); });
  }

  function log(m, cx, cy) {
    obj(m, function (b) {
      taper(b, cx - 20, cy + 8, cx + 16, cy - 8, 16, 16, function (t, s, x, y) { return tone(ramp7('#c8d8e8'), 0.55 - s * 0.25 + ((x * 3 + y) % 9 === 0 ? -0.15 : 0), x, y); });
      b.ellipse(cx + 17, cy - 9, 6, 8, null, function (nx, ny, d, x, y) { return d > 0.6 ? '#e8d8b0' : (d > 0.3 ? '#c8a878' : '#e8d8b0'); });
    });
    obj(m, function (b) { spark(b, cx - 8, cy - 10, 2, '#bff0ff'); spark(b, cx + 4, cy + 14, 2, '#ffffff'); }, false);
  }

  function whistle(m, cx, cy) {
    obj(m, function (b) {
      taper(b, cx - 16, cy - 4, cx + 6, cy - 4, 8, 8, function (t, s, x, y) { return tone(ramp7('#6a5a50'), 0.55 - s * 0.3, x, y); });
      sphere(b, cx + 10, cy + 2, 9, 9, ramp7('#6a5a50'));
      b.rect(cx - 4, cy - 9, 6, 3, '#1a1010');
      for (let i = 0; i < 5; i++) b.set(cx - 10 + i * 5, cy - 2 + (i % 2) * 2, '#2a1a1a');
    });
  }

  function hammerKey(m) { hammer(m, 14, 54, 42, 22, { head: 9, metal: '#b8a890', rune: '#ffe58a' }); star4(m, 46, 18, 8, '#fff4c0', 0); }

  function ribbonArt(m, cx, cy) {
    obj(m, function (b) {
      ribbon(b, curve(cx - 20, cy - 10, cx, cy + 16, cx + 20, cy - 10, 12), 6, 6, function (t, s, x, y) { return tone(ramp7('#9a4ad8'), 0.65 - s * 0.3, x, y); });
      b.ellipse(cx, cy + 2, 6, 5, '#b86af0');
      ribbon(b, [[cx - 2, cy + 6], [cx - 8, cy + 22]], 5, 3, function () { return '#7a3ab8'; });
      ribbon(b, [[cx + 2, cy + 6], [cx + 8, cy + 22]], 5, 3, function () { return '#6a2aa8'; });
    });
  }

  function crest(m, cx, cy) {
    heater(m, cx, cy - 20, 32, 40, { body: '#2a4a9a', rim: '#d8c070', emblem: 'star' });
  }

  function jar(m, cx, cy, col) {
    obj(m, function (b) {
      b.ellipse(cx, cy + 4, 14, 16, null, function (nx, ny, d, x, y) { return tone(ramp7('#c8e0f0'), 0.8 - nx * 0.3 - ny * 0.2, x, y); });
      b.rect(cx - 9, cy - 16, 18, 5, '#a8703a');
    });
    star4(m, cx, cy + 4, 10, col, 0);
  }

  const KEY = {
    pingente_partido: function (m) { pendant(m, 32, 30, '#5ad8ff', true); },
    fragmento_aurora: function (m) { gem(m, 32, 32, 16, '#5affd8', 'shard'); },
    chave_fortaleza: function (m) { key(m, 30, 26, '#8a94a8', true); },
    mapa_valdoria: function (m) { mapArt(m, 32, 32); },
    carta_lyra: function (m) { letter(m, 32, 32, '#a87aff'); },
    cristal_eco: function (m) { gem(m, 32, 34, 15, '#c8b0ff', 'shard'); star4(m, 44, 18, 7, '#ffffff', 0); },
    centelha_aurora: function (m) { jar(m, 32, 32, '#fff0a0'); },
    madeira_boreal: function (m) { log(m, 32, 34); },
    amostra_cinza: function (m) { bottle(m, 32, 34, 'vial', '#6a6a7a', 'rare'); },
    fragmento_salina: function (m) { gem(m, 32, 32, 15, '#9ad8ff', 'shard'); },
    fragmento_vale: function (m) { gem(m, 32, 32, 15, '#7ad05a', 'shard'); },
    fragmento_ambar: function (m) { gem(m, 32, 32, 15, '#ffb02a', 'shard'); },
    pagina_lyra: function (m) { scroll(m, 32, 32, '#a87aff', true); },
    apito_queimado: function (m) { whistle(m, 30, 32); },
    lista_vale: function (m) { scroll(m, 32, 32, '#7ac85a', false); },
    tese_mira: function (m) { book(m, 32, 32, '#3a6ad0', 'eye'); },
    brasao_aldren: function (m) { crest(m, 32, 34); },
    martelo_oswin: function (m) { hammerKey(m); },
    fita_roxa: function (m) { ribbonArt(m, 32, 30); },
    caderno_heroi: function (m) { journal(m, 32, 32); }
  };

  function itemBg(it) {
    const k = it.kind;
    if (k === 'key') return '#8a6a2a';
    if (k === 'relic') return '#6a3a9a';
    if (k === 'weapon' || k === 'armor' || k === 'clothes' || k === 'accessory' || k === 'griffin') return TIER_BG[it.tier] || '#4a5a7a';
    const e = it.effect || {};
    if (e.damage) return ({ fire: '#a8341c', ice: '#1f5a9a', thunder: '#5a3a8a', holy: '#a87a2a' })[e.damage.element] || '#5a3a3a';
    if (e.debuff) return '#4a2a6a';
    if (e.buff) return '#9a5a1a';
    if (e.bonus) return '#8a6a1a';
    if (e.mp || e.mpPct || (e.regen && e.regen.mp)) return '#1f4a9a';
    if (e.sp || e.spPct) return '#1f6a3a';
    return '#8a2a3a';
  }

  function renderItem(id, it) {
    const rnd = A.rng(A.strHash('item|' + id));
    const m = layer();
    const bgb = layer();
    const tier = it.tier || 'common';
    const big = tier === 'legendary' || tier === 'divine';
    background(bgb, itemBg(it), big ? 'rays' : '', rnd);
    const metal = TIER_METAL[tier] || '#a8b0c0';
    const gc = gemCol(id, it);
    const icon = it.icon || 'potion';
    if (KEY[id]) KEY[id](m, rnd);
    else if (it.kind === 'weapon') {
      const w = it.wtype || icon;
      if (w === 'sword') sword(m, 12, 54, 52, 12, { blade: metal, gem: tier === 'common' ? null : gc, guard: tier === 'common' ? '#a8885a' : '#e8b84a', w: tier === 'common' ? 6 : 7 });
      else if (w === 'dagger') sword(m, 16, 50, 48, 16, { blade: metal, w: 6, grip: 8, guardW: 6, gem: tier === 'common' ? null : gc, gripCol: '#4a3a5a', guard: '#9aa0b8' });
      else if (w === 'axe') axe(m, 14, 56, 44, 14, { metal: metal, gem: tier === 'common' ? null : gc });
      else if (w === 'bow') bow(m, 28, 34, 22, -PI * 0.75, { wood: tier === 'common' ? '#9a6a3a' : A.mix('#9a6a3a', gc, 0.35), gem: tier === 'common' ? null : gc });
      else if (w === 'staff') staff(m, 14, 56, 44, 16, { gem: gc, orb: big ? 6 : 5, metal: tier === 'common' ? '#a8885a' : '#e8b84a' });
      else if (w === 'shield') heater(m, 32, 10, 34, 42, { body: tier === 'common' ? '#9a6a3a' : A.mix('#3a6ad0', gc, 0.4), rim: metal, emblem: tier === 'common' ? 'none' : (big ? 'sun' : 'cross') });
      else sword(m, 12, 54, 52, 12, { blade: metal });
    } else if (it.kind === 'armor') armor(m, 32, 34, metal, tier === 'common' ? null : gc);
    else if (it.kind === 'clothes') robe(m, 32, 34, gc, metal);
    else if (it.kind === 'griffin') griffin(m, 32, 30, A.mix('#c8a070', gc, 0.4), gc);
    else if (it.kind === 'accessory') {
      if (/amuleto|pingente|coracao/.test(id)) pendant(m, 32, 30, gc, false);
      else if (/luvas/.test(id)) obj(m, function (b) { for (const sd of [-1, 1]) { b.poly([32 + sd * 4, 20, 32 + sd * 20, 22, 32 + sd * 22, 46, 32 + sd * 6, 48], null, function (x, y, u, v) { return tone(ramp7('#7a4a3a'), 0.7 - v * 0.4, x, y); }); b.rect(Math.min(32 + sd * 6, 32 + sd * 22), 44, 16, 4, '#c8a050'); } });
      else ring(m, 32, 38, 15, metal, gc);
    } else if (icon === 'potion') bottle(m, 32, 30, 'flask', liquidOf(it), tier, rnd);
    else if (icon === 'ether') bottle(m, 32, 30, 'slim', liquidOf(it), tier, rnd);
    else if (icon === 'tonic') bottle(m, 32, 30, 'vial', liquidOf(it), tier, rnd);
    else if (icon === 'elixir') bottle(m, 32, 30, 'ornate', liquidOf(it), tier, rnd);
    else if (icon === 'bomb') bomb(m, 32, 34, bombCol(it), rnd);
    else if (icon === 'scroll') { if (id === 'tenda') obj(m, function (b) { b.poly([32, 10, 58, 52, 6, 52], null, function (x, y, u, v) { return tone(ramp7('#c86a3a'), 0.8 - u * 0.5, x, y); }); b.poly([32, 22, 40, 52, 24, 52], '#3a1a10'); }); else scroll(m, 32, 32, liquidOf(it), false); }
    else if (icon === 'coin') { if (/bolsa/.test(id)) { bag(m, 30, 34, '#8a5a32'); coin(m, 44, 46, 8); } else { coin(m, 24, 40, 10); coin(m, 36, 30, 14, /trevo/.test(id) ? 'clover' : null); } }
    else if (icon === 'tome') book(m, 32, 32, tier === 'superrare' ? '#6a3a9a' : '#2a5a9a', 'star');
    else if (icon === 'gem') gem(m, 32, 32, 15, gc, /fragmento|minerio|aco/.test(id) ? 'shard' : null);
    else if (icon === 'feather') feather(m, 32, 32, /fenix|brasa/.test(id) ? '#ff7a3a' : (/grifo/.test(id) ? '#c8a070' : '#e8f0ff'), rnd);
    else if (icon === 'star') { star5(m, 32, 32, 18, /nucleo/.test(id) ? '#9ae8ff' : '#ffd860'); }
    else if (icon === 'orb') orb(m, 32, 32, 15, gc, '#ffffff');
    else if (icon === 'heart') obj(m, function (b) { heart(b, 32, 30, 15, ramp7('#5aa83a')); });
    else if (icon === 'cross') cross(m, 32, 32, '#7ac85a');
    else if (icon === 'fire') obj(m, function (b) { flame(b, 32, 56, 30, 46, 1.7); }, 0.25);
    else if (icon === 'bag') { if (/sardinha/.test(id)) fish(m, 30, 32); else bag(m, 32, 34, '#8a5a32'); }
    else if (icon === 'journal') journal(m, 32, 32);
    else if (icon === 'key') key(m, 30, 26, '#c8a050', false);
    else if (icon === 'ring') ring(m, 32, 38, 15, metal, gc);
    else gem(m, 32, 32, 14, gc);
    if (big) obj(m, function (b) { spark(b, 10, 10, 3, '#ffffff'); spark(b, 54, 52, 2, '#ffffff'); spark(b, 52, 12, 2, '#fff0c0'); }, false);
    if (it.kind === 'relic') obj(m, function (b) { spark(b, 52, 10, 3, '#f0d0ff'); }, false);
    bgb.draw(m, 0, 0);
    return bgb;
  }

  function renderCmd(kind) {
    const rnd = A.rng(A.strHash('cmd|' + kind));
    const m = layer();
    const bgb = layer();
    const cols = { attack: '#b8342a', guard: '#2a5ab8', flee: '#5a6a7a', swap: '#2a8a8a', items: '#3a8a3a', skills: '#8a3ab8', fulgor: '#c89a3a' };
    const base = kind.indexOf('attack') === 0 ? 'attack' : kind;
    background(bgb, cols[base] || '#4a5a8a', kind === 'fulgor' ? 'rays' : '', rnd);
    if (base === 'attack') attackArt(m, PAL.none, rnd, kind.split('_')[1] || 'sword');
    else if (kind === 'guard') { barrier(m, 32, 33, 26, '#8ac8ff'); heater(m, 32, 12, 30, 38, { body: '#3a6ad0', rim: '#d8d8e8', emblem: 'star' }); }
    else if (kind === 'flee') { obj(m, function (b) { for (let i = 0; i < 3; i++) ribbon(b, curve(4, 24 + i * 9, 20, 20 + i * 9, 34, 26 + i * 9, 8), 1, 3, function (t) { return tone(ramp7('#c8d8ff'), 0.4 + t * 0.5, 0, 0); }); }, false); obj(m, function (b) { b.poly([38, 20, 58, 32, 38, 44, 42, 32], null, function (x, y, u, v) { return tone(ramp7('#e8eef8'), 0.8 - v * 0.4, x, y); }); }); }
    else if (kind === 'swap') { obj(m, function (b) { chevron(b, 22, 30, 16, 26, true, ramp7('#5ae0e0')); chevron(b, 42, 34, 16, 26, false, ramp7('#5ae0a0')); }); }
    else if (kind === 'items') { bag(m, 32, 36, '#9a6a3a'); bottle(m, 46, 30, 'vial', '#e8404e', 'common'); }
    else if (kind === 'skills') { book(m, 30, 34, '#6a3aa8', 'star'); star4(m, 46, 16, 9, '#fff0a0', 0); }
    else if (kind === 'fulgor') { rays(m, 32, 32, 6, 30, 16, '#fff4c0', 0, 3); star5(m, 32, 32, 16, '#ffd860'); }
    bgb.draw(m, 0, 0);
    return bgb;
  }

  function renderTpl(kind) {
    const sk = { anim: kind, element: ({ fire: 'fire', ice: 'ice', thunder: 'thunder', wind: 'wind', holy: 'holy', dark: 'dark', poison: 'none' })[kind] || 'none', type: ({ heal: 'heal', buff: 'buff', debuff: 'debuff', shield: 'buff' })[kind] || (['fire', 'ice', 'thunder', 'wind', 'holy', 'dark'].indexOf(kind) >= 0 ? 'magical' : 'physical'), target: 'enemy', effects: [] };
    return renderSkill('tpl_' + kind, sk);
  }

  function url(b) { return b.toCanvas().toDataURL(); }

  A.Illus = {
    size: S,
    anims: ['slash', 'thrust', 'heavy', 'multi', 'arrow', 'rain', 'fire', 'ice', 'thunder', 'wind', 'holy', 'dark', 'poison', 'heal', 'buff', 'debuff', 'shield'],
    icons: ['potion', 'ether', 'tonic', 'elixir', 'scroll', 'bomb', 'coin', 'tome', 'gem', 'sword', 'dagger', 'axe', 'bow', 'staff', 'shield', 'armor', 'robe', 'griffin', 'ring', 'key', 'feather', 'cross', 'orb', 'heart', 'star', 'bag', 'journal', 'fire'],
    cmds: ['attack_sword', 'attack_bow', 'attack_dagger', 'attack_axe', 'attack_staff', 'attack_hammer', 'guard', 'flee', 'swap', 'items', 'skills', 'fulgor'],
    skill: function (id, sk) { return url(renderSkill(id, sk)); },
    combo: function (id, c, colors) { return url(renderCombo(id, c, colors)); },
    item: function (id, it) { return url(renderItem(id, it)); },
    cmd: function (k) { return url(renderCmd(k)); },
    tplSkill: function (k) { return url(renderTpl(k)); },
    tplItem: function (k) {
      const kinds = { sword: 'weapon', dagger: 'weapon', axe: 'weapon', bow: 'weapon', staff: 'weapon', shield: 'weapon', armor: 'armor', robe: 'clothes', griffin: 'griffin', ring: 'accessory' };
      return url(renderItem('tpl_' + k, { kind: kinds[k] || 'consumable', icon: k, wtype: k, tier: 'common', effect: k === 'bomb' ? { damage: { element: 'fire' } } : (k === 'ether' ? { mp: 1 } : (k === 'tonic' ? { sp: 1 } : { heal: 1 })) }));
    }
  };
})();
