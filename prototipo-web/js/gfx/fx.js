(function () {
  const G = window.G = window.G || {};

  const PAL = function () {
    const p = G.PAL || {};
    return {
      ink: p.ink || '#140b26', night: p.night || '#1b1236', indigo: p.indigo || '#2a1f5c', violet: p.violet || '#5b3a8c',
      plum: p.plum || '#8a3f7a', rose: p.rose || '#d4607a', ember: p.ember || '#ff7a3d', amber: p.amber || '#ffb347',
      gold: p.gold || '#ffd66b', cream: p.cream || '#fff1cf', teal: p.teal || '#2ec4b6', aurora: p.aurora || '#5ef2c9',
      cyan: p.cyan || '#7fe7ff', sky: p.sky || '#4a6fd1', leaf: p.leaf || '#4fa35a', moss: p.moss || '#2f6b4a',
      stone: p.stone || '#7a7393', ash: p.ash || '#9a8fa8', white: p.white || '#ffffff'
    };
  };
  let C = PAL();

  const MAX_PARTS = 1400;
  const MAX_EFFECTS = 180;
  const parts = [];
  const pool = [];
  const effects = [];
  let clock = 0;

  const TAU = Math.PI * 2;
  const R = function (a, b) { return a + Math.random() * (b - a); };
  const RI = function (a, b) { return Math.floor(R(a, b + 1)); };
  const pick = function (arr) { return arr[(Math.random() * arr.length) | 0]; };
  const clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  const lerp = function (a, b, t) { return a + (b - a) * t; };
  const seg = function (k, a, b) { return clamp((k - a) / (b - a), 0, 1); };
  const eOut = function (t) { const u = 1 - t; return 1 - u * u * u; };
  const eIn = function (t) { return t * t; };
  const eBack = function (t) { const c = 1.9; const u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
  const bell = function (t) { return Math.sin(clamp(t, 0, 1) * Math.PI); };

  const rgbCache = new Map();
  const rgb = function (c) {
    let r = rgbCache.get(c);
    if (r) return r;
    let h = String(c || '#fff').trim();
    if (h[0] === '#') h = h.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h.slice(0, 6), 16);
    r = isNaN(n) ? [255, 255, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    rgbCache.set(c, r);
    return r;
  };
  const rgba = function (c, a) { const x = rgb(c); return 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + a + ')'; };
  const mixCache = new Map();
  const mix = function (a, b, t) {
    const key = a + b + t;
    let m = mixCache.get(key);
    if (m) return m;
    const x = rgb(a);
    const y = rgb(b);
    const f = function (v) { const n = clamp(Math.round(v), 0, 255); return (n < 16 ? '0' : '') + n.toString(16); };
    m = '#' + f(x[0] + (y[0] - x[0]) * t) + f(x[1] + (y[1] - x[1]) * t) + f(x[2] + (y[2] - x[2]) * t);
    mixCache.set(key, m);
    return m;
  };

  const glowCache = new Map();
  const glowSprite = function (color) {
    let cv = glowCache.get(color);
    if (cv) return cv;
    cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const g = cv.getContext('2d');
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, rgba(color, 1));
    rg.addColorStop(0.22, rgba(color, 0.6));
    rg.addColorStop(0.55, rgba(color, 0.18));
    rg.addColorStop(1, rgba(color, 0));
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
    glowCache.set(color, cv);
    return cv;
  };
  const glow = function (ctx, x, y, r, color, a) {
    if (r <= 0.5 || a <= 0.01) return;
    ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2);
  };
  const glowE = function (ctx, x, y, rx, ry, color, a) {
    if (rx <= 0.5 || ry <= 0.5 || a <= 0.01) return;
    ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(glowSprite(color), x - rx, y - ry, rx * 2, ry * 2);
  };

  const part = function (x, y, o) {
    if (parts.length >= MAX_PARTS) return null;
    const p = pool.pop() || {};
    p.x = x; p.y = y;
    p.vx = o.vx || 0; p.vy = o.vy || 0;
    p.ax = o.ax || 0; p.ay = o.ay || 0;
    p.drag = o.drag || 0;
    p.life = o.life || 0.5;
    p.t = 0;
    p.delay = o.delay || 0;
    p.s0 = o.size !== undefined ? o.size : 2;
    p.s1 = o.size1 !== undefined ? o.size1 : p.s0;
    p.cols = o.cols || [o.color || C.white];
    p.shape = o.shape || 'px';
    p.add = o.add !== false;
    p.a0 = o.alpha !== undefined ? o.alpha : 1;
    p.fadeAt = o.fadeAt !== undefined ? o.fadeAt : 0.55;
    p.fadeIn = o.fadeIn || 0;
    p.rot = o.rot !== undefined ? o.rot : R(0, TAU);
    p.vr = o.vr || 0;
    p.glow = o.glow || 0;
    p.flick = o.flick || 0;
    p.floor = o.floor !== undefined ? o.floor : null;
    p.bounce = o.bounce || 0.4;
    p.orb = o.orb || null;
    p.end = o.end || null;
    p.len = o.len || 0;
    parts.push(p);
    return p;
  };

  const burst = function (x, y, n, o) {
    for (let i = 0; i < n; i++) {
      const a = o.angle !== undefined ? o.angle + R(-1, 1) * (o.spread !== undefined ? o.spread : Math.PI) : R(0, TAU);
      const sp = R(o.smin !== undefined ? o.smin : (o.speed || 80) * 0.4, o.speed || 80);
      const r0 = o.r0 ? R(0, o.r0) : 0;
      part(x + Math.cos(a) * r0 + (o.jx ? R(-o.jx, o.jx) : 0), y + Math.sin(a) * r0 + (o.jy ? R(-o.jy, o.jy) : 0), {
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + (o.vy || 0),
        ax: o.ax || 0, ay: o.ay !== undefined ? o.ay : 0, drag: o.drag !== undefined ? o.drag : 2,
        life: R(o.lmin || (o.life || 0.5) * 0.6, o.life || 0.5), delay: o.delay ? R(0, o.delay) : 0,
        size: o.size !== undefined ? (Array.isArray(o.size) ? R(o.size[0], o.size[1]) : o.size) : 2,
        size1: o.size1, cols: o.cols ? (o.cols.length && Array.isArray(o.cols[0]) ? pick(o.cols) : o.cols) : null,
        color: o.color, shape: o.shape, add: o.add, glow: o.glow, flick: o.flick, fadeAt: o.fadeAt, vr: o.vr ? R(-o.vr, o.vr) : 0,
        floor: o.floor, bounce: o.bounce, len: o.len, alpha: o.alpha, fadeIn: o.fadeIn
      });
    }
  };

  const fx = function (x, y, dur, o, draw, upd, delay) {
    if (effects.length >= MAX_EFFECTS) effects.shift();
    const e = { x: x, y: y, t: 0, dur: dur, o: o || {}, draw: draw, upd: upd || null, delay: delay || 0, st: {} };
    effects.push(e);
    return e;
  };

  const crescent = function (ctx, cx, cy, rad, a0, a1, w, sy) {
    const n = 16;
    sy = sy || 1;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const a = lerp(a0, a1, u);
      ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * sy);
    }
    for (let i = n; i >= 0; i--) {
      const u = i / n;
      const a = lerp(a0, a1, u);
      const ww = w * Math.pow(u, 0.8) * (u > 0.92 ? (1 - u) / 0.08 * 0.6 + 0.4 : 1);
      ctx.lineTo(cx + Math.cos(a) * (rad - ww), cy + Math.sin(a) * (rad - ww) * sy);
    }
    ctx.closePath();
    ctx.fill();
  };

  const ring = function (ctx, x, y, rx, ry, lw, color, a) {
    if (rx <= 0 || a <= 0.01) return;
    ctx.globalAlpha = Math.min(1, a);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, Math.max(0.5, ry), 0, 0, TAU);
    ctx.stroke();
  };

  const star4 = function (ctx, x, y, r, w) {
    w = w || Math.max(1, r * 0.22);
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + w, y - w);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x + w, y + w);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - w, y + w);
    ctx.lineTo(x - r, y);
    ctx.lineTo(x - w, y - w);
    ctx.closePath();
    ctx.fill();
  };

  const rays = function (ctx, x, y, n, r0, r1, w, rot) {
    for (let i = 0; i < n; i++) {
      const a = rot + i * TAU / n;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const px = -s * w;
      const py = c * w;
      ctx.beginPath();
      ctx.moveTo(x + c * r0 + px, y + s * r0 + py);
      ctx.lineTo(x + c * r1, y + s * r1);
      ctx.lineTo(x + c * r0 - px, y + s * r0 - py);
      ctx.closePath();
      ctx.fill();
    }
  };

  const hexPath = function (ctx, x, y, r, rot, sy) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3;
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * (sy || 1));
    }
    ctx.closePath();
  };

  const boltPath = function (x0, y0, x1, y1, jag, n) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const off = i === 0 || i === n ? 0 : R(-jag, jag) * (1 - Math.abs(u - 0.5) * 0.6);
      pts.push(lerp(x0, x1, u) + off, lerp(y0, y1, u) + (i === 0 || i === n ? 0 : R(-3, 3)));
    }
    return pts;
  };
  const strokePts = function (ctx, pts, lw, color, a) {
    ctx.globalAlpha = a;
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.stroke();
  };

  const drawArrow = function (ctx, x, y, ang, len, a, tint) {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const tx = x - c * len;
    const ty = y - s * len;
    ctx.globalAlpha = a;
    ctx.strokeStyle = tint || C.cream;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = C.white;
    ctx.beginPath();
    ctx.moveTo(x + c * 4, y + s * 4);
    ctx.lineTo(x - c * 2 - s * 3, y - s * 2 + c * 3);
    ctx.lineTo(x - c * 2 + s * 3, y - s * 2 - c * 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.rose;
    ctx.beginPath();
    ctx.moveTo(tx + c * 4, ty + s * 4);
    ctx.lineTo(tx - c * 1 - s * 3, ty - s * 1 + c * 3);
    ctx.lineTo(tx - c * 1 + s * 3, ty - s * 1 - c * 3);
    ctx.closePath();
    ctx.fill();
  };

  const font = function (size) {
    if (G.UI && typeof G.UI.font === 'function') return G.UI.font(size, 'bold');
    return 'bold ' + size + 'px "Trebuchet MS", sans-serif';
  };

  const T = {};

  T.hit = function (x, y, o) {
    const col = o.color && o.color !== '#ffffff' ? o.color : C.gold;
    const sc = o.scale || 1;
    const rot = R(0, 1);
    fx(x, y, 0.32, o, function (ctx, e, k, pass) {
      if (!pass) return;
      glow(ctx, e.x, e.y, 26 * sc * (1 - k * 0.5), col, 0.9 * (1 - k));
      ctx.fillStyle = C.white;
      ctx.globalAlpha = 1 - eIn(k);
      rays(ctx, e.x, e.y, 8, 3 * sc, (8 + 16 * eOut(seg(k, 0, 0.5))) * sc * (1 - k * 0.3), 2 * sc, rot);
      ctx.fillStyle = col;
      ctx.globalAlpha = (1 - k) * 0.8;
      star4(ctx, e.x, e.y, 14 * sc * (1 - k), 3 * sc);
      ring(ctx, e.x, e.y, 22 * sc * eOut(k), 22 * sc * eOut(k), 2, col, (1 - k) * 0.9);
    });
    burst(x, y, 10, { speed: 150, drag: 5, life: 0.35, cols: [C.white, col, col], shape: 'spark', size: 1.5, len: 0.035 });
    return 0.32;
  };

  T.crit = function (x, y, o) {
    const col = o.color && o.color !== '#ffffff' ? o.color : C.gold;
    const rot = R(0, 1);
    fx(x, y, 0.6, o, function (ctx, e, k, pass) {
      if (!pass) return;
      const a = 1 - eIn(seg(k, 0.15, 1));
      glow(ctx, e.x, e.y, 60 * (0.6 + 0.4 * eOut(k)), C.amber, 0.8 * a);
      glow(ctx, e.x, e.y, 26, C.white, a);
      ctx.fillStyle = C.cream;
      ctx.globalAlpha = a;
      rays(ctx, e.x, e.y, 12, 6, 12 + 34 * eOut(seg(k, 0, 0.35)), 2.4, rot + k * 0.4);
      ctx.fillStyle = C.white;
      rays(ctx, e.x, e.y, 4, 2, 10 + 40 * eOut(seg(k, 0, 0.25)), 3.5, rot + Math.PI / 4);
      ring(ctx, e.x, e.y, 44 * eOut(k), 44 * eOut(k), 3 * (1 - k) + 1, C.gold, a);
      ring(ctx, e.x, e.y, 30 * eOut(seg(k, 0.1, 1)), 30 * eOut(seg(k, 0.1, 1)), 1.5, C.rose, a * 0.8);
      ctx.globalAlpha = a;
      ctx.fillStyle = col;
      star4(ctx, e.x, e.y, 22 * (1 - k * 0.6) * eBack(seg(k, 0, 0.2)), 5);
    });
    burst(x, y, 22, { speed: 240, drag: 4, life: 0.5, cols: [C.white, C.gold, C.ember], shape: 'spark', size: 2, len: 0.04 });
    burst(x, y, 10, { speed: 90, drag: 2, life: 0.6, cols: [C.cream, C.gold], shape: 'star', size: 4, size1: 1, ay: 60 });
    return 0.6;
  };

  const slashOne = function (x, y, o, delay, angOff, rad, width, cols, dur) {
    const flip = (o.dir || -1) > 0 ? -1 : 1;
    const a0 = -2.5 + angOff;
    const a1 = 0.5 + angOff;
    const tilt = o.tilt !== undefined ? o.tilt : -0.35;
    const mid = (a0 + a1) / 2;
    const offX = -Math.cos(mid) * rad * 0.8;
    const offY = -Math.sin(mid) * rad * 0.7 * 0.8;
    return fx(x, y, dur, o, function (ctx, e, k, pass) {
      if (!pass) return;
      const sweep = eOut(seg(k, 0, 0.45));
      const head = lerp(a0, a1, sweep);
      const tail = lerp(a0, a1, eIn(seg(k, 0.12, 0.8)));
      const fade = 1 - seg(k, 0.55, 1);
      if (head - tail < 0.02) return;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.scale(flip, 1);
      ctx.rotate(tilt);
      ctx.translate(offX, offY);
      const hx = Math.cos(head) * rad;
      const hy = Math.sin(head) * rad * 0.7;
      glow(ctx, hx, hy, 18 * fade + 4, cols[1], 0.9 * fade);
      ctx.globalAlpha = 0.55 * fade;
      ctx.fillStyle = cols[2];
      crescent(ctx, 0, 0, rad + 3, tail, head, width + 5, 0.7);
      ctx.globalAlpha = 0.9 * fade;
      ctx.fillStyle = cols[1];
      crescent(ctx, 0, 0, rad, tail, head, width, 0.7);
      ctx.globalAlpha = fade;
      ctx.fillStyle = cols[0];
      crescent(ctx, 0, 0, rad - 1, lerp(tail, head, 0.35), head, width * 0.45, 0.7);
      ctx.restore();
    }, function (e, dt) {
      const k = e.t / e.dur;
      if (k < 0.45 && Math.random() < 0.9) {
        const head = lerp(a0, a1, eOut(seg(k, 0, 0.45)));
        const lx = Math.cos(head) * rad + offX;
        const ly = Math.sin(head) * rad * 0.7 + offY;
        const c = Math.cos(tilt);
        const s = Math.sin(tilt);
        const px = e.x + (lx * c - ly * s) * flip;
        const py = e.y + lx * s + ly * c;
        part(px, py, { vx: R(-40, 40), vy: R(-30, 50), ay: 120, drag: 2, life: R(0.2, 0.4), size: R(1, 2.5), cols: [C.white, cols[1], cols[2]], glow: 0 });
      }
    }, delay);
  };

  T.slash = function (x, y, o) {
    const tint = o.color && o.color !== '#ffffff' ? o.color : C.cyan;
    const sc = o.scale || 1;
    slashOne(x, y, o, 0, 0, 30 * sc, 9 * sc, [C.white, mix(tint, C.white, 0.35), mix(tint, C.violet, 0.3)], 0.42);
    fx(x, y, 0.42, o, function (ctx, e, k, pass) {
      if (!pass) return;
      const q = seg(k, 0.2, 0.7);
      if (q <= 0 || q >= 1) return;
      glow(ctx, e.x, e.y, 22, tint, 0.6 * bell(q));
    });
    burst(x, y, 6, { speed: 110, drag: 4, life: 0.35, delay: 0.12, cols: [C.white, tint], shape: 'spark', size: 1.5, len: 0.04 });
    return 0.42;
  };

  T.bite = function (x, y, o) {
    const cols = [C.white, mix(C.rose, C.white, 0.3), C.plum];
    for (let i = 0; i < 3; i++) slashOne(x + (i - 1) * 8, y, Object.assign({}, o, { tilt: 0.9 }), i * 0.03, 0, 22, 4, cols, 0.38);
    burst(x, y, 8, { speed: 100, drag: 3, life: 0.4, delay: 0.1, cols: [C.rose, C.plum], size: 2, ay: 140 });
    return 0.42;
  };

  T.multi = function (x, y, o) {
    const tint = o.color && o.color !== '#ffffff' ? o.color : C.aurora;
    const cols = [C.white, mix(tint, C.white, 0.3), mix(tint, C.violet, 0.4)];
    const tilts = [-0.4, 0.9, -1.4, 0.2];
    for (let i = 0; i < 4; i++) {
      slashOne(x + R(-6, 6), y + R(-6, 6), Object.assign({}, o, { tilt: tilts[i], dir: i % 2 ? 1 : -1 }), i * 0.1, 0, 24 + i * 2, 6, cols, 0.34);
      burst(x, y, 5, { speed: 120, drag: 4, life: 0.3, delay: 0.001, cols: [C.white, tint], shape: 'spark', size: 1.5, len: 0.03 });
    }
    fx(x, y, 0.75, o, function (ctx, e, k, pass) {
      if (!pass) return;
      const q = seg(k, 0.5, 1);
      if (q <= 0) return;
      ctx.fillStyle = C.white;
      ctx.globalAlpha = 1 - q;
      rays(ctx, e.x, e.y, 6, 4, 10 + 26 * eOut(q), 2, 0.3);
      ring(ctx, e.x, e.y, 32 * eOut(q), 32 * eOut(q), 2, tint, 1 - q);
      glow(ctx, e.x, e.y, 30, tint, 0.7 * (1 - q));
    });
    return 0.75;
  };

  T.thrust = function (x, y, o) {
    const dir = (o.dir || -1) > 0 ? 1 : -1;
    const tint = o.color && o.color !== '#ffffff' ? o.color : C.cyan;
    const ang = dir > 0 ? 0 : Math.PI;
    const c = Math.cos(ang);
    fx(x, y, 0.42, o, function (ctx, e, k, pass) {
      if (!pass) return;
      const go = eOut(seg(k, 0, 0.3));
      const tipX = e.x + c * lerp(-56, 14, go);
      const tailX = e.x + c * lerp(-70, -30, eIn(seg(k, 0.05, 0.6)));
      const fade = 1 - seg(k, 0.4, 1);
      const w = 5 * fade + 1;
      ctx.globalAlpha = 0.35 * fade;
      ctx.fillStyle = mix(tint, C.violet, 0.3);
      ctx.beginPath();
      ctx.moveTo(tailX, e.y - w * 1.6);
      ctx.lineTo(tipX + c * 6, e.y);
      ctx.lineTo(tailX, e.y + w * 1.6);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = fade;
      ctx.fillStyle = C.white;
      ctx.beginPath();
      ctx.moveTo(tailX + c * 10, e.y - w * 0.5);
      ctx.lineTo(tipX + c * 4, e.y);
      ctx.lineTo(tailX + c * 10, e.y + w * 0.5);
      ctx.closePath();
      ctx.fill();
      glow(ctx, tipX, e.y, 16 * fade + 4, tint, fade);
      ctx.fillStyle = tint;
      for (let i = 0; i < 4; i++) {
        const ly = e.y + (i - 1.5) * 9;
        const off = ((i * 17) % 23) - 10;
        ctx.globalAlpha = 0.6 * fade;
        ctx.fillRect(Math.min(tailX, tipX) + off * c - 4, Math.round(ly), Math.abs(tipX - tailX) * 0.6, 1);
      }
      const q = seg(k, 0.22, 0.8);
      if (q > 0 && q < 1) {
        ring(ctx, e.x + c * 6, e.y, 6 + 10 * eOut(q), 18 * eOut(q) + 4, 2, C.white, 1 - q);
        ring(ctx, e.x + c * 14, e.y, 3 + 6 * eOut(q), 12 * eOut(q) + 3, 1.5, tint, 1 - q);
      }
    });
    burst(x + c * 8, y, 12, { angle: ang, spread: 0.7, speed: 220, drag: 5, life: 0.35, delay: 0.1, cols: [C.white, tint], shape: 'spark', size: 1.5, len: 0.035 });
    return 0.42;
  };

  T.heavy = function (x, y, o) {
    const sc = o.scale || 1;
    const flip = (o.dir || -1) > 0 ? -1 : 1;
    const cols = [C.white, C.gold, C.ember];
    slashOne(x, y - 4, Object.assign({}, o, { tilt: 0.45 }), 0, 0, 36 * sc, 13 * sc, cols, 0.4);
    const ground = y + 18 * sc;
    fx(x, y, 0.75, o, function (ctx, e, k, pass) {
      const q = seg(k, 0.22, 1);
      if (q <= 0) return;
      if (!pass) {
        ctx.globalAlpha = 0.5 * (1 - q);
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05 + 0.3;
          const l = 26 * eOut(seg(q, 0, 0.3)) * sc;
          ctx.beginPath();
          ctx.moveTo(e.x, ground);
          ctx.lineTo(e.x + Math.cos(a) * l * 0.6 + 3, ground + Math.sin(a) * l * 0.18);
          ctx.lineTo(e.x + Math.cos(a) * l, ground + Math.sin(a) * l * 0.3);
          ctx.stroke();
        }
        return;
      }
      const f = 1 - q;
      glowE(ctx, e.x, ground, 60 * sc, 22 * sc, C.amber, 0.9 * f);
      glow(ctx, e.x, e.y, 40 * sc * (1 - q * 0.5), C.cream, 0.8 * (1 - seg(q, 0, 0.4)));
      ring(ctx, e.x, ground, 52 * sc * eOut(q), 14 * sc * eOut(q), 3 * f + 1, C.gold, f);
      ring(ctx, e.x, ground, 34 * sc * eOut(seg(q, 0.1, 1)), 9 * sc * eOut(seg(q, 0.1, 1)), 2, C.ember, f);
      ctx.fillStyle = C.cream;
      ctx.globalAlpha = f;
      for (let i = 0; i < 5; i++) {
        const xx = e.x + (i - 2) * 11 * sc * flip;
        const h = (20 + ((i * 7) % 5) * 5) * sc * bell(seg(q, 0, 0.6));
        ctx.fillRect(Math.round(xx - 1), Math.round(ground - h), 2, Math.round(h));
      }
    });
    burst(x, ground, 16, { angle: -Math.PI / 2, spread: 1.2, speed: 170, ay: 520, drag: 0.5, life: 0.7, delay: 0.09, cols: [C.stone, C.ash], add: false, size: [2, 4], fadeAt: 0.7 });
    burst(x, ground, 14, { angle: -Math.PI / 2, spread: 1.5, speed: 200, ay: 200, drag: 2, life: 0.5, delay: 0.09, cols: [C.white, C.gold, C.ember], shape: 'spark', size: 1.5, len: 0.04 });
    return 0.75;
  };
  T.slam = T.heavy;

  const flyArrow = function (fx0, fy0, tx, ty, travel, o, delay, onHit, tint) {
    const dist = Math.hypot(tx - fx0, ty - fy0);
    const arc = o.arc !== undefined ? o.arc : dist * 0.12;
    const pos = function (u) {
      return [lerp(fx0, tx, u), lerp(fy0, ty, u) - Math.sin(u * Math.PI) * arc];
    };
    return fx(tx, ty, travel + 0.05, o, function (ctx, e, k, pass) {
      if (!pass) return;
      const u = clamp(e.t / travel, 0, 1);
      if (u >= 1) return;
      const p = pos(u);
      const q = pos(Math.max(0, u - 0.02));
      const ang = Math.atan2(p[1] - q[1], p[0] - q[0]);
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = tint;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const pp = pos(Math.max(0, u - 0.25 * i / 6));
        ctx.lineTo(pp[0], pp[1]);
      }
      ctx.stroke();
      glow(ctx, p[0], p[1], 12, tint, 0.8);
      drawArrow(ctx, p[0], p[1], ang, 16, 1, C.cream);
    }, function (e) {
      if (!e.st.hit && e.t >= travel) {
        e.st.hit = true;
        if (onHit) onHit();
      } else if (!e.st.hit && Math.random() < 0.6) {
        const p = pos(clamp(e.t / travel, 0, 1));
        part(p[0], p[1], { vx: R(-15, 15), vy: R(-15, 15), life: 0.25, size: 1.5, cols: [C.white, tint] });
      }
    }, delay);
  };

  T.arrow = function (x, y, o) {
    const dir = (o.dir || -1) > 0 ? 1 : -1;
    const fx0 = o.fromX !== undefined ? o.fromX : x - dir * 150;
    const fy0 = o.fromY !== undefined ? o.fromY : y - 6;
    const tx = o.toX !== undefined ? o.toX : x;
    const ty = o.toY !== undefined ? o.toY : y;
    const travel = o.travel || clamp(Math.hypot(tx - fx0, ty - fy0) / 380, 0.18, 0.5);
    const tint = o.color && o.color !== '#ffffff' ? o.color : C.aurora;
    flyArrow(fx0, fy0, tx, ty, travel, o, 0, function () {
      T.hit(tx, ty, { color: tint, scale: 0.9 });
      if (typeof o.onHit === 'function') o.onHit();
    }, tint);
    return travel + 0.32;
  };

  T.rain = function (x, y, o) {
    const n = o.count || 14;
    const tint = o.color && o.color !== '#ffffff' ? o.color : C.aurora;
    const spread = o.spread || 42;
    let last = 0;
    for (let i = 0; i < n; i++) {
      const tx = x + R(-spread, spread);
      const ty = y + R(-12, 16);
      const sx = tx - 34;
      const sy = ty - R(90, 120);
      const d = i * 0.045 + R(0, 0.03);
      const tr = 0.2;
      last = Math.max(last, d + tr);
      fx(tx, ty, tr + 0.3, o, function (ctx, e, k, pass) {
        const u = e.t / tr;
        if (u < 1) {
          if (!pass) return;
          const px = lerp(sx, tx, u);
          const py = lerp(sy, ty, eIn(u) * 0.4 + u * 0.6);
          const ang = Math.atan2(ty - sy, tx - sx);
          ctx.globalAlpha = 0.35;
          ctx.strokeStyle = tint;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(px - Math.cos(ang) * 34, py - Math.sin(ang) * 34);
          ctx.lineTo(px, py);
          ctx.stroke();
          drawArrow(ctx, px, py, ang, 12, 1, C.cream);
          return;
        }
        const q = clamp((e.t - tr) / 0.3, 0, 1);
        if (!pass) {
          ctx.globalAlpha = 1 - q;
          drawArrow(ctx, e.x + 3, e.y + 2, Math.atan2(ty - sy, tx - sx), 7, 1 - q, C.ash);
          return;
        }
        ring(ctx, e.x, e.y + 2, 10 * eOut(q), 3 * eOut(q), 1.5, tint, 1 - q);
        glow(ctx, e.x, e.y, 10, tint, 0.8 * (1 - q));
      }, function (e) {
        if (!e.st.hit && e.t >= tr) {
          e.st.hit = true;
          burst(e.x, e.y, 4, { angle: -Math.PI / 2, spread: 1.2, speed: 90, ay: 300, life: 0.3, cols: [C.white, tint], size: 1.5 });
        }
      }, d);
    }
    fx(x, y, last + 0.35, o, function (ctx, e, k, pass) {
      if (!pass) return;
      glowE(ctx, e.x, e.y + 6, 60, 26, tint, 0.35 * bell(k));
    });
    return last + 0.35;
  };

  T.fire = function (x, y, o) {
    const sc = o.scale || 1;
    const flame = [C.cream, C.gold, C.amber, C.ember, C.ember, C.rose, C.plum];
    fx(x, y, 0.95, o, function (ctx, e, k, pass) {
      const f = 1 - seg(k, 0.55, 1);
      if (!pass) {
      const fh = 54 * sc * eOut(seg(k, 0, 0.25)) * (1 - eIn(seg(k, 0.45, 0.85)));
      if (fh > 1) {
        const fl = [[C.rose, 1, 0.75], [C.ember, 0.8, 0.95], [C.amber, 0.58, 1], [C.cream, 0.32, 1]];
        for (let i = 0; i < fl.length; i++) {
          const h = fh * fl[i][1];
          const w = (20 - i * 3.5) * sc * (0.6 + 0.4 * fl[i][1]);
          const by = e.y + 18 * sc;
          const sway = Math.sin(clock * 17 + i * 1.7) * 4 * sc * fl[i][1];
          ctx.globalAlpha = fl[i][2] * f;
          ctx.fillStyle = fl[i][0];
          ctx.beginPath();
          ctx.moveTo(e.x - w, by);
          ctx.quadraticCurveTo(e.x - w * 1.05, by - h * 0.45, e.x - w * 0.25 + sway * 0.5, by - h * 0.7);
          ctx.quadraticCurveTo(e.x + sway * 0.3, by - h * 0.82, e.x + sway, by - h);
          ctx.quadraticCurveTo(e.x + w * 0.4 + sway * 0.5, by - h * 0.6, e.x + w * 0.55, by - h * 0.72);
          ctx.quadraticCurveTo(e.x + w * 1.1, by - h * 0.35, e.x + w, by);
          ctx.quadraticCurveTo(e.x, by + 6 * sc, e.x - w, by);
          ctx.fill();
        }
      }
        return;
      }
      glowE(ctx, e.x, e.y + 4, 48 * sc, 40 * sc, C.ember, 0.8 * f * eOut(seg(k, 0, 0.15)));
      glow(ctx, e.x, e.y + 8, 16 * sc, C.gold, 0.6 * f * bell(seg(k, 0, 0.6)));
      const q = seg(k, 0, 0.5);
      if (q < 1) {
        ring(ctx, e.x, e.y + 14 * sc, 40 * sc * eOut(q), 12 * sc * eOut(q), 2.5, C.amber, 1 - q);
        ring(ctx, e.x, e.y, 30 * sc * eOut(q), 30 * sc * eOut(q), 1.5, C.ember, 0.7 * (1 - q));
      }
    }, function (e, dt) {
      const k = e.t / e.dur;
      if (k < 0.5) {
        e.st.acc = (e.st.acc || 0) + dt * 160;
        while (e.st.acc >= 1) {
          e.st.acc -= 1;
          const ox = R(-18, 18) * sc;
          part(e.x + ox, e.y + R(6, 18) * sc, {
            vx: -ox * 1.2 + R(-10, 10), vy: R(-90, -160) * sc, ay: -70, drag: 1, life: R(0.35, 0.65),
            size: R(3, 5) * sc, size1: 1, cols: flame, alpha: 0.7, fadeAt: 0.3, glow: Math.random() < 0.3 ? 0.5 : 0
          });
        }
      }
    });
    burst(x, y, 18, { speed: 140, drag: 3, ay: -80, life: 0.7, cols: [C.cream, C.gold, C.ember, C.rose], size: [1.5, 2.5], shape: 'spark', len: 0.03 });
    return 0.95;
  };

  T.ice = function (x, y, o) {
    const sc = o.scale || 1;
    const shards = [];
    const n = 8;
    for (let i = 0; i < n; i++) shards.push({ a: -Math.PI / 2 + (i - (n - 1) / 2) * 0.42 + R(-0.12, 0.12), l: R(20, 36) * sc, w: R(4, 7) * sc, d: R(0, 0.12) });
    shards.push({ a: -Math.PI / 2, l: 44 * sc, w: 9 * sc, d: 0 });
    fx(x, y + 14 * sc, 0.9, o, function (ctx, e, k, pass) {
      const sh = seg(k, 0.62, 0.7);
      const f = 1 - seg(k, 0.62, 0.9);
      if (!pass) return;
      glowE(ctx, e.x, e.y - 14 * sc, 52 * sc, 44 * sc, C.sky, 0.6 * f);
      ring(ctx, e.x, e.y, 46 * sc * eOut(seg(k, 0, 0.4)), 13 * sc * eOut(seg(k, 0, 0.4)), 2, C.cyan, 0.9 * f);
      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];
        const g = eBack(seg(k, s.d, s.d + 0.22)) * (1 - sh * 0.3);
        if (g <= 0) continue;
        const L = s.l * g;
        const c = Math.cos(s.a);
        const si = Math.sin(s.a);
        const px = -si * s.w * 0.5;
        const py = c * s.w * 0.5;
        const bx = e.x + c * 2;
        const by = e.y + si * 2;
        ctx.globalAlpha = 0.55 * f;
        ctx.fillStyle = C.sky;
        ctx.beginPath();
        ctx.moveTo(bx + px, by + py);
        ctx.lineTo(bx + c * L * 0.7 + px * 1.1, by + si * L * 0.7 + py * 1.1);
        ctx.lineTo(bx + c * L, by + si * L);
        ctx.lineTo(bx + c * L * 0.7 - px * 1.1, by + si * L * 0.7 - py * 1.1);
        ctx.lineTo(bx - px, by - py);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 0.9 * f;
        ctx.fillStyle = C.cyan;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + c * L * 0.7 + px * 0.8, by + si * L * 0.7 + py * 0.8);
        ctx.lineTo(bx + c * L, by + si * L);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = C.white;
        ctx.globalAlpha = f;
        ctx.fillRect(Math.round(bx + c * L - 1), Math.round(by + si * L - 1), 2, 2);
      }
      const fl = bell(seg(k, 0.55, 0.85));
      if (fl > 0) {
        glow(ctx, e.x, e.y - 18 * sc, 40 * sc, C.white, 0.8 * fl);
        ctx.fillStyle = C.white;
        ctx.globalAlpha = fl;
        rays(ctx, e.x, e.y - 18 * sc, 6, 2, 22 * sc * fl, 1.6, 0);
      }
    }, function (e) {
      const k = e.t / e.dur;
      if (!e.st.sh && k >= 0.64) {
        e.st.sh = true;
        burst(e.x, e.y - 16 * sc, 22, { speed: 150, drag: 2.5, ay: 160, life: 0.55, cols: [C.white, C.cyan, C.sky], shape: 'diamond', size: [2, 4], vr: 10 });
        burst(e.x, e.y - 16 * sc, 10, { speed: 60, drag: 1, ay: 30, life: 0.8, cols: [C.white, C.cyan], shape: 'star', size: 3, size1: 1, flick: 1 });
      }
      if (k < 0.6 && Math.random() < 0.5) part(e.x + R(-30, 30) * sc, e.y - R(0, 40) * sc, { vy: R(-10, 10), life: 0.4, size: 3, size1: 0, cols: [C.white, C.cyan], shape: 'star' });
    });
    return 0.9;
  };

  T.thunder = function (x, y, o) {
    const sc = o.scale || 1;
    const top = y - (o.height || 100) * sc;
    fx(x, y, 0.62, o, function (ctx, e, k, pass) {
      if (!pass) return;
      if (!e.st.pts || e.st.next <= e.t) {
        e.st.pts = boltPath(e.x + R(-14, 14), top, e.x, e.y, 12 * sc, 9);
        e.st.br = [];
        for (let b = 0; b < 2; b++) {
          const i = 2 + RI(0, 4) * 2;
          const bx = e.st.pts[i];
          const by = e.st.pts[i + 1];
          e.st.br.push(boltPath(bx, by, bx + R(-30, 30) * sc, by + R(14, 30) * sc, 6, 4));
        }
        e.st.next = e.t + 0.045;
      }
      const on = k < 0.5 ? (((e.t * 30) | 0) % 3 !== 2 ? 1 : 0.35) : 1 - seg(k, 0.5, 0.8);
      const strike = seg(k, 0, 0.08);
      if (on > 0) {
        const pts = e.st.pts;
        const cut = Math.max(4, Math.round((pts.length / 2) * strike) * 2);
        const sub = pts.length > cut ? pts.slice(0, cut) : pts;
        strokePts(ctx, sub, 9 * sc, C.violet, 0.5 * on);
        strokePts(ctx, sub, 5 * sc, C.gold, 0.8 * on);
        strokePts(ctx, sub, 2 * sc, C.white, on);
        if (strike >= 1) {
          for (let b = 0; b < e.st.br.length; b++) {
            strokePts(ctx, e.st.br[b], 3, C.gold, 0.6 * on);
            strokePts(ctx, e.st.br[b], 1, C.white, on);
          }
        }
        glow(ctx, sub[0], sub[1], 16, C.cream, 0.6 * on);
      }
      const im = seg(k, 0.06, 1);
      if (im > 0) {
        glow(ctx, e.x, e.y, 54 * sc, C.gold, 0.9 * (1 - im));
        glow(ctx, e.x, e.y, 20 * sc, C.white, 1 - im);
        ring(ctx, e.x, e.y + 10 * sc, 44 * sc * eOut(im), 12 * sc * eOut(im), 2, C.cream, 1 - im);
      }
    }, function (e) {
      if (!e.st.imp && e.t > 0.05) {
        e.st.imp = true;
        burst(e.x, e.y, 20, { speed: 220, drag: 5, life: 0.4, cols: [C.white, C.gold, C.cyan], shape: 'spark', size: 1.5, len: 0.04 });
        burst(e.x, e.y + 6, 8, { angle: -Math.PI / 2, spread: 1.4, speed: 120, ay: 300, life: 0.5, cols: [C.white, C.gold], size: 2 });
      }
      if (e.t < 0.4 && Math.random() < 0.5) {
        const a = R(0, TAU);
        part(e.x + Math.cos(a) * 18, e.y + Math.sin(a) * 18, { life: 0.12, size: 2, cols: [C.white, C.cyan], shape: 'zap', len: R(6, 12) });
      }
    });
    return 0.62;
  };

  T.holy = function (x, y, o) {
    const sc = o.scale || 1;
    const top = y - 110 * sc;
    const base = y + 18 * sc;
    fx(x, y, 1.05, o, function (ctx, e, k, pass) {
      if (!pass) return;
      const w = 26 * sc * eOut(seg(k, 0, 0.18)) * (1 - eIn(seg(k, 0.55, 0.95)));
      const f = 1 - seg(k, 0.7, 1);
      if (w > 0.5) {
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = C.gold;
        ctx.fillRect(Math.round(e.x - w), top, Math.round(w * 2), base - top);
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = C.cream;
        ctx.fillRect(Math.round(e.x - w * 0.55), top, Math.round(w * 1.1), base - top);
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = C.white;
        ctx.fillRect(Math.round(e.x - w * 0.2), top, Math.max(1, Math.round(w * 0.4)), base - top);
        glowE(ctx, e.x, (top + base) / 2, w * 2.2, (base - top) * 0.6, C.amber, 0.5);
      }
      glowE(ctx, e.x, base, 50 * sc, 16 * sc, C.gold, 0.8 * f);
      const rr = 42 * sc * eOut(seg(k, 0, 0.3));
      ring(ctx, e.x, base, rr, rr * 0.3, 2, C.gold, f);
      ctx.globalAlpha = f;
      ctx.fillStyle = C.cream;
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12 + k * 2;
        ctx.fillRect(Math.round(e.x + Math.cos(a) * rr * 0.8 - 1), Math.round(base + Math.sin(a) * rr * 0.24 - 1), 2, 2);
      }
      const gl = bell(seg(k, 0.15, 0.6));
      if (gl > 0) {
        glow(ctx, e.x, e.y - 4, 30 * sc, C.white, gl);
        ctx.fillStyle = C.white;
        ctx.globalAlpha = gl;
        star4(ctx, e.x, e.y - 4, 30 * sc * gl, 2.5);
        ctx.fillStyle = C.gold;
        star4(ctx, e.x, e.y - 4, 12 * sc * gl, 1.5);
      }
    }, function (e) {
      const k = e.t / e.dur;
      if (k < 0.65 && Math.random() < 0.8) {
        part(e.x + R(-24, 24) * sc, base - R(0, 20), { vy: R(-50, -90), life: R(0.5, 0.8), size: R(2, 4), size1: 0.5, cols: [C.white, C.cream, C.gold], shape: 'star', flick: 1 });
      }
      if (k < 0.3 && Math.random() < 0.7) {
        part(e.x + R(-18, 18) * sc, top + R(0, 40), { vy: R(160, 240), life: 0.4, size: 1, cols: [C.white, C.gold], shape: 'spark', len: 0.05 });
      }
    });
    return 1.05;
  };

  T.dark = function (x, y, o) {
    const sc = o.scale || 1;
    fx(x, y, 0.95, o, function (ctx, e, k, pass) {
      const grow = eOut(seg(k, 0, 0.5));
      const pop = seg(k, 0.55, 1);
      const orb = 15 * sc * grow * (1 - eIn(pop));
      if (!pass) {
        if (orb > 0.5) {
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = C.ink;
          ctx.beginPath();
          ctx.arc(e.x, e.y, orb, 0, TAU);
          ctx.fill();
        }
        return;
      }
      glow(ctx, e.x, e.y, 50 * sc * (0.6 + 0.4 * grow), C.violet, 0.8 * (1 - pop));
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const rr = (44 - 30 * seg(k, 0, 0.55)) * sc + i * 5;
        const a = k * (6 + i * 2) * (i % 2 ? -1 : 1) + i * 2;
        ctx.globalAlpha = 0.8 * (1 - pop);
        ctx.strokeStyle = i === 1 ? C.rose : C.plum;
        ctx.beginPath();
        ctx.ellipse(e.x, e.y, rr, rr * 0.8, 0, a, a + 2.2);
        ctx.stroke();
      }
      if (orb > 0.5) {
        ring(ctx, e.x, e.y, orb, orb, 2, C.rose, 0.9);
        ring(ctx, e.x, e.y, orb + 2, orb + 2, 1, C.violet, 0.8);
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = C.rose;
        ctx.fillRect(Math.round(e.x - orb * 0.6), Math.round(e.y - 1), Math.round(orb * 1.2), 2);
      }
      if (pop > 0) {
        ring(ctx, e.x, e.y, 54 * sc * eOut(pop), 54 * sc * eOut(pop), 3 * (1 - pop) + 1, C.violet, 1 - pop);
        ring(ctx, e.x, e.y, 36 * sc * eOut(pop), 36 * sc * eOut(pop), 2, C.rose, 1 - pop);
        glow(ctx, e.x, e.y, 30 * sc, C.plum, 1 - pop);
      }
    }, function (e) {
      const k = e.t / e.dur;
      if (k < 0.5) {
        for (let i = 0; i < 3; i++) {
          const a = R(0, TAU);
          const r = R(38, 54) * sc;
          const life = R(0.3, 0.45);
          part(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, { vx: -Math.cos(a) * r / life, vy: -Math.sin(a) * r / life, life: life, size: R(2, 3), size1: 1, cols: [C.plum, C.violet, C.rose, C.white], fadeIn: 0.2, fadeAt: 0.8 });
        }
      }
      if (!e.st.pop && k >= 0.56) {
        e.st.pop = true;
        burst(e.x, e.y, 26, { speed: 170, drag: 3, life: 0.5, cols: [C.white, C.rose, C.violet, C.plum], size: [2, 3], shape: 'spark', len: 0.04 });
        burst(e.x, e.y, 10, { speed: 50, drag: 1, ay: -40, life: 0.7, cols: [C.indigo, C.violet], size: [4, 7], size1: 1, add: false, shape: 'puff', alpha: 0.7 });
      }
    });
    return 0.95;
  };

  T.wind = function (x, y, o) {
    const sc = o.scale || 1;
    fx(x, y, 0.85, o, function (ctx, e, k, pass) {
      if (!pass) return;
      const f = 1 - seg(k, 0.6, 1);
      glowE(ctx, e.x, e.y, 46 * sc, 34 * sc, C.teal, 0.45 * bell(k));
      const cols = [C.white, C.aurora, C.cyan, C.teal];
      for (let i = 0; i < 4; i++) {
        const rr = (14 + i * 8) * sc * (0.5 + 0.7 * eOut(k));
        const a = k * (10 - i) * 1.3 + i * 1.7;
        const yy = e.y + (i - 1.5) * 9 * sc - k * 14;
        ctx.strokeStyle = cols[i];
        ctx.lineWidth = i === 0 ? 2.5 : 2;
        for (let j = 0; j < 3; j++) {
          ctx.globalAlpha = f * (0.9 - j * 0.28);
          ctx.beginPath();
          ctx.ellipse(e.x, yy, rr, rr * 0.36, 0, a - j * 0.5, a - j * 0.5 + 1.1 - j * 0.2);
          ctx.stroke();
        }
      }
    }, function (e) {
      const k = e.t / e.dur;
      if (k < 0.6 && Math.random() < 0.9) {
        part(e.x, e.y, { life: R(0.5, 0.8), size: R(2, 3.5), cols: [C.aurora, C.leaf, C.teal], shape: 'leaf', vr: R(-12, 12),
          orb: { cx: e.x, cy: e.y + R(-10, 20) * sc, r: R(8, 20) * sc, a: R(0, TAU), w: R(8, 12), vr: R(30, 60) * sc, rise: R(-50, -20), sy: 0.4 } });
      }
      if (k < 0.5 && Math.random() < 0.5) {
        part(e.x + R(-50, -20) * sc, e.y + R(-24, 24) * sc, { vx: R(180, 260), life: 0.25, size: 1, cols: [C.white, C.aurora], shape: 'spark', len: 0.06 });
      }
    });
    return 0.85;
  };

  const auraRise = function (x, y, o, cfg) {
    const sc = o.scale || 1;
    const feet = y + 20 * sc;
    fx(x, y, cfg.dur, o, function (ctx, e, k, pass) {
      if (!pass) return;
      const f = 1 - seg(k, 0.65, 1);
      const fi = eOut(seg(k, 0, 0.15));
      glowE(ctx, e.x, e.y, 34 * sc, 46 * sc, cfg.c2, 0.5 * f * fi);
      glowE(ctx, e.x, feet, 44 * sc, 14 * sc, cfg.c1, 0.8 * f * fi);
      for (let i = 0; i < 3; i++) {
        let q = (k * 1.6 + i / 3) % 1;
        if (cfg.down) q = 1 - q;
        const yy = lerp(feet, feet - 54 * sc, q);
        const rr = (30 - 10 * (cfg.down ? 1 - q : q)) * sc;
        ring(ctx, e.x, yy, rr, rr * 0.28, 2, i === 1 ? cfg.c2 : cfg.c1, f * fi * bell(q));
      }
      if (cfg.streaks) {
        ctx.fillStyle = cfg.c3;
        for (let i = 0; i < 7; i++) {
          const px = e.x + ((i * 37) % 13 - 6) * 4 * sc;
          const ph = (k * 1.4 + i * 0.29) % 1;
          const h = 26 * sc * bell(ph);
          ctx.globalAlpha = 0.7 * f;
          ctx.fillRect(Math.round(px), Math.round(feet - ph * 60 * sc - h), 1, Math.round(h));
        }
      }
    }, function (e) {
      const k = e.t / e.dur;
      if (k < 0.6 && Math.random() < 0.55) {
        const ox = R(-22, 22) * sc;
        if (cfg.down) part(e.x + ox, e.y - R(26, 40) * sc, { vy: R(40, 70), life: R(0.5, 0.8), size: 3, cols: cfg.pc, shape: cfg.shape, glow: 0.6 });
        else part(e.x + ox, feet - R(0, 14), { vy: R(-40, -80), life: R(0.6, 0.9), size: 3, cols: cfg.pc, shape: cfg.shape, glow: 0.6 });
      }
    });
    return cfg.dur;
  };

  T.heal = function (x, y, o) {
    const d = auraRise(x, y, o, { dur: 1.05, c1: C.aurora, c2: C.teal, c3: C.white, streaks: true, pc: [C.white, C.aurora, C.teal], shape: 'plus' });
    const sc = o.scale || 1;
    fx(x, y, 0.7, o, function (ctx, e, k, pass) {
      if (!pass) return;
      const g = bell(seg(k, 0.1, 1));
      glow(ctx, e.x, e.y, 24 * sc, C.aurora, 0.6 * g);
      ctx.fillStyle = C.white;
      ctx.globalAlpha = g;
      const s = 8 * sc * g;
      ctx.fillRect(Math.round(e.x - 1.5), Math.round(e.y - s), 3, Math.round(s * 2));
      ctx.fillRect(Math.round(e.x - s), Math.round(e.y - 1.5), Math.round(s * 2), 3);
    }, null, 0.15);
    return d;
  };

  T.buff = function (x, y, o) {
    return auraRise(x, y, o, { dur: 0.95, c1: C.gold, c2: C.amber, c3: C.cream, streaks: true, pc: [C.white, C.gold, C.amber], shape: 'up' });
  };

  T.debuff = function (x, y, o) {
    const d = auraRise(x, y, o, { dur: 0.95, c1: C.plum, c2: C.violet, c3: C.rose, streaks: false, pc: [C.rose, C.plum, C.violet], shape: 'down', down: true });
    burst(x, y, 6, { speed: 30, drag: 1, ay: 20, life: 0.8, cols: [C.indigo, C.violet], size: [4, 6], size1: 1, add: false, shape: 'puff', alpha: 0.6, jx: 18, jy: 10 });
    return d;
  };

  T.shield = function (x, y, o) {
    const sc = o.scale || 1;
    const cells = [];
    for (let q = -2; q <= 2; q++) {
      for (let r = -2; r <= 2; r++) {
        const cx = q * 9 * 1.5;
        const cy = (r + q / 2) * 9 * Math.sqrt(3);
        if (Math.hypot(cx, cy) < 30) cells.push({ x: cx, y: cy, p: R(0, 1) });
      }
    }
    fx(x, y, 1.0, o, function (ctx, e, k, pass) {
      if (!pass) return;
      const sIn = eBack(seg(k, 0, 0.25));
      const f = 1 - seg(k, 0.7, 1);
      const rr = 36 * sc * sIn;
      if (rr <= 1) return;
      glow(ctx, e.x, e.y, rr * 1.4, C.sky, 0.6 * f);
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.scale(sc * sIn, sc * sIn);
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const sweep = Math.abs(((k * 1.6) % 1) * 80 - 40 - c.y);
        const hl = sweep < 8 ? 1 - sweep / 8 : 0;
        const a = (0.12 + 0.25 * (0.5 + 0.5 * Math.sin(clock * 9 + c.p * 7)) + 0.6 * hl) * f;
        hexPath(ctx, c.x, c.y, 8.2, 0, 1);
        ctx.globalAlpha = a;
        ctx.fillStyle = hl > 0.3 ? C.white : C.cyan;
        ctx.fill();
        ctx.globalAlpha = 0.6 * f;
        ctx.strokeStyle = C.sky;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
      hexPath(ctx, e.x, e.y, rr, Math.PI / 6, 1);
      ctx.globalAlpha = f;
      ctx.strokeStyle = C.cyan;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = C.white;
      ctx.lineWidth = 1;
      ctx.stroke();
      const fl = 1 - seg(k, 0.15, 0.4);
      if (fl > 0 && k > 0.15) {
        ring(ctx, e.x, e.y, rr * (1 + (1 - fl) * 0.5), rr * (1 + (1 - fl) * 0.5), 2, C.aurora, fl);
      }
    }, function (e) {
      const k = e.t / e.dur;
      if (k < 0.7 && Math.random() < 0.4) {
        const a = Math.floor(R(0, 6)) * Math.PI / 3 + Math.PI / 6;
        part(e.x + Math.cos(a) * 36 * sc, e.y + Math.sin(a) * 36 * sc, { life: 0.35, size: 4, size1: 0, cols: [C.white, C.cyan], shape: 'star' });
      }
    });
    return 1.0;
  };

  T.poison = function (x, y, o) {
    const sc = o.scale || 1;
    const lime = '#a6e34a';
    fx(x, y, 1.0, o, function (ctx, e, k, pass) {
      if (!pass) return;
      const f = 1 - seg(k, 0.6, 1);
      glowE(ctx, e.x, e.y + 4, 44 * sc, 34 * sc, C.leaf, 0.6 * f * eOut(seg(k, 0, 0.2)));
      glow(ctx, e.x, e.y, 18 * sc, lime, 0.5 * f);
      const q = seg(k, 0, 0.4);
      if (q < 1) ring(ctx, e.x, e.y + 14 * sc, 38 * sc * eOut(q), 11 * sc * eOut(q), 2, lime, 1 - q);
    }, function (e) {
      const k = e.t / e.dur;
      if (k < 0.6 && Math.random() < 0.7) {
        part(e.x + R(-22, 22) * sc, e.y + R(-4, 18) * sc, { vx: R(-8, 8), vy: R(-30, -60), ay: -20, life: R(0.45, 0.8), size: R(2, 5), size1: R(3, 6), cols: [lime, C.aurora, C.leaf], shape: 'bubble', fadeAt: 0.85,
          end: function (p) { burst(p.x, p.y, 4, { speed: 40, life: 0.2, cols: [lime], size: 1 }); } });
      }
      if (k < 0.5 && Math.random() < 0.35) {
        part(e.x + R(-20, 20) * sc, e.y + R(-10, 14) * sc, { vx: R(-10, 10), vy: R(-14, -4), life: R(0.6, 0.9), size: R(5, 7), size1: R(9, 12), cols: [C.plum, C.violet], add: false, shape: 'puff', alpha: 0.45 });
      }
    });
    burst(x, y, 12, { speed: 90, drag: 2, ay: 140, life: 0.5, cols: [lime, C.leaf], size: [2, 3] });
    return 1.0;
  };

  T.sparkle = function (x, y, o) {
    const sc = o.scale || 1;
    const col = o.color && o.color !== '#ffffff' ? o.color : C.gold;
    for (let i = 0; i < (o.count || 7); i++) {
      part(x + R(-26, 26) * sc, y + R(-26, 22) * sc, { vy: R(-14, -4), life: R(0.45, 0.75), delay: R(0, 0.3), size: R(4, 8) * sc, size1: 0, cols: [C.white, col], shape: 'twinkle', fadeIn: 0.25, fadeAt: 0.5, glow: 0.8 });
    }
    burst(x, y, 8, { speed: 30, r0: 22 * sc, life: 0.8, cols: [C.cream, C.aurora], size: 1.5, delay: 0.3, flick: 1 });
    return 0.95;
  };

  T.dust = function (x, y, o) {
    const sc = o.scale || 1;
    const n = o.count || 7;
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (i / (n - 1)) * Math.PI;
      const s = R(25, 55) * sc;
      part(x + Math.cos(a) * 4, y + R(-2, 2), { vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.35 - 6, drag: 4, ay: -12, life: R(0.35, 0.55), size: R(3, 5) * sc, size1: R(7, 10) * sc, cols: [mix(C.ash, C.cream, 0.3), C.ash, C.stone], add: false, shape: 'puff', alpha: 0.75 });
    }
    burst(x, y, 4, { angle: -Math.PI / 2, spread: 1.2, speed: 60, ay: 200, life: 0.35, cols: [C.stone], add: false, size: 1.5 });
    return 0.55;
  };

  T.levelup = function (x, y, o) {
    const sc = o.scale || 1;
    const feet = y + 22 * sc;
    fx(x, y, 1.6, o, function (ctx, e, k, pass) {
      if (!pass) return;
      const f = 1 - seg(k, 0.7, 1);
      const w = 22 * sc * eOut(seg(k, 0, 0.15)) * (1 - eIn(seg(k, 0.45, 0.8)));
      const top = e.y - 90 * sc;
      if (w > 0.5) {
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = C.aurora;
        ctx.fillRect(Math.round(e.x - w), top, Math.round(w * 2), feet - top);
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = C.gold;
        ctx.fillRect(Math.round(e.x - w * 0.5), top, Math.round(w), feet - top);
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = C.white;
        ctx.fillRect(Math.round(e.x - w * 0.15), top, Math.max(1, Math.round(w * 0.3)), feet - top);
      }
      glowE(ctx, e.x, feet, 54 * sc, 16 * sc, C.gold, 0.9 * f);
      for (let i = 0; i < 3; i++) {
        const q = seg(k, i * 0.12, 0.55 + i * 0.12);
        if (q <= 0 || q >= 1) continue;
        const yy = lerp(feet, feet - 70 * sc, eOut(q));
        const rr = lerp(34, 14, q) * sc;
        ring(ctx, e.x, yy, rr, rr * 0.3, 2, i === 1 ? C.aurora : C.gold, 1 - q);
      }
      const b = seg(k, 0.15, 0.6);
      if (b > 0 && b < 1) {
        ctx.fillStyle = C.white;
        ctx.globalAlpha = 1 - b;
        rays(ctx, e.x, e.y, 10, 8, 10 + 44 * eOut(b) * sc, 2, b);
        glow(ctx, e.x, e.y, 46 * sc, C.cream, 0.8 * (1 - b));
      }
      if (o.text) {
        const q = seg(k, 0.15, 1);
        if (q > 0) {
          const s = eBack(seg(q, 0, 0.25));
          ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          ctx.translate(e.x, e.y - 34 * sc - 16 * eOut(q));
          ctx.scale(s, s);
          ctx.globalAlpha = 1 - seg(q, 0.7, 1);
          ctx.font = font(14);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = 4;
          ctx.strokeStyle = C.ink;
          ctx.strokeText(o.text, 0, 0);
          ctx.fillStyle = C.gold;
          ctx.fillText(o.text, 0, 0);
          ctx.restore();
        }
      }
    }, function (e) {
      const k = e.t / e.dur;
      if (k < 0.55 && Math.random() < 0.9) {
        part(e.x + R(-24, 24) * sc, feet - R(0, 10), { vy: R(-70, -120), life: R(0.5, 0.9), size: R(2, 4), size1: 0.5, cols: [C.white, C.gold, C.aurora], shape: pick(['star', 'up', 'px']), flick: 1, glow: 0.5 });
      }
    });
    burst(x, y, 16, { speed: 160, drag: 3, life: 0.6, delay: 0.15, cols: [C.white, C.gold, C.aurora], shape: 'spark', size: 1.5, len: 0.04 });
    return 1.6;
  };

  T.coins = function (x, y, o) {
    const n = o.count || 9;
    const floorY = y + (o.floor !== undefined ? o.floor : 34);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + R(-0.9, 0.9);
      const s = R(110, 190);
      part(x + R(-4, 4), y, { vx: Math.cos(a) * s * 0.7, vy: Math.sin(a) * s, ay: 520, drag: 0.4, life: R(0.9, 1.15), delay: i * 0.02, size: R(4, 5), cols: [C.gold], shape: 'coin', vr: R(10, 16), add: false, floor: floorY + R(-4, 4), bounce: 0.45, fadeAt: 0.75 });
    }
    fx(x, y, 0.5, o, function (ctx, e, k, pass) {
      if (!pass) return;
      glow(ctx, e.x, e.y, 30, C.gold, 0.8 * (1 - k));
      ctx.fillStyle = C.white;
      ctx.globalAlpha = 1 - k;
      star4(ctx, e.x, e.y, 14 * (1 - k), 2);
    });
    burst(x, y, 8, { speed: 80, life: 0.7, delay: 0.25, r0: 20, cols: [C.white, C.gold], shape: 'twinkle', size: 4, size1: 0, ay: 40 });
    return 1.2;
  };

  T.damageNumber = function (x, y, o) {
    const text = String(o.text !== undefined ? o.text : (o.value !== undefined ? o.value : ''));
    const col = o.color || C.white;
    const crit = !!o.crit;
    const size = o.size || (crit ? 20 : 15);
    const dur = o.life || (crit ? 1.3 : 1.1);
    const e = fx(x, y, dur, o, function (ctx, e2, k, pass) {
      const st = e2.st;
      const popIn = seg(e2.t, 0, crit ? 0.18 : 0.12);
      const sc = (crit ? 1.25 : 1) * (popIn < 1 ? eBack(popIn) * 1.05 : 1) * (1 + 0.25 * Math.max(0, 1 - st.squash * 6));
      const a = 1 - seg(k, 0.72, 1);
      if (pass === 0) return;
      if (pass === 1) {
        if (crit) {
          glow(ctx, e2.x, e2.y + st.yo, 38, C.amber, 0.7 * a * (0.7 + 0.3 * Math.sin(e2.t * 20)));
          ctx.fillStyle = C.white;
          ctx.globalAlpha = 0.9 * (1 - seg(e2.t, 0, 0.35));
          rays(ctx, e2.x, e2.y + st.yo, 8, 6, 34, 2, 0.2);
        }
        return;
      }
      ctx.save();
      const jx = crit && e2.t < 0.3 ? R(-1.5, 1.5) : 0;
      ctx.translate(Math.round(e2.x + jx), Math.round(e2.y + st.yo));
      ctx.scale(sc * (1 + st.sx), sc * (1 - st.sx));
      ctx.globalAlpha = a;
      ctx.font = font(size);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = crit ? 5 : 4;
      ctx.strokeStyle = C.ink;
      ctx.strokeText(text, 0, 1);
      if (crit) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = C.ember;
        ctx.strokeText(text, 0, 0);
      }
      ctx.fillStyle = col;
      ctx.fillText(text, 0, 0);
      ctx.globalAlpha = a * 0.55;
      ctx.fillStyle = C.white;
      ctx.save();
      ctx.beginPath();
      ctx.rect(-200, -size, 400, size * 0.55);
      ctx.clip();
      ctx.fillText(text, 0, 0);
      ctx.restore();
      if (o.sub) {
        ctx.font = font(9);
        ctx.lineWidth = 3;
        ctx.strokeStyle = C.ink;
        ctx.strokeText(o.sub, 0, -size * 0.85);
        ctx.fillStyle = o.subColor || C.gold;
        ctx.fillText(o.sub, 0, -size * 0.85);
      }
      ctx.restore();
    }, function (e2, dt) {
      const st = e2.st;
      st.vy += 620 * dt;
      st.yo += st.vy * dt;
      st.squash += dt;
      if (st.yo > 0 && st.vy > 0) {
        st.yo = 0;
        if (st.bounces < 2) {
          st.vy = -st.vy * 0.42;
          st.bounces++;
          st.sx = 0.18 / st.bounces;
        } else {
          st.vy = 0;
        }
      }
      st.sx *= Math.pow(0.0005, dt);
      if (e2.t / e2.dur > 0.72) st.yo -= 24 * dt;
    }, o.delay || 0);
    e.top = true;
    e.st.yo = 0;
    e.st.vy = crit ? -200 : -165;
    e.st.bounces = 0;
    e.st.sx = 0;
    e.st.squash = 0;
    if (crit) burst(x, y, 10, { speed: 140, drag: 4, life: 0.4, cols: [C.white, C.gold, C.ember], shape: 'spark', size: 1.5, len: 0.04, delay: o.delay || 0 });
    return dur + (o.delay || 0);
  };
  T.number = T.damageNumber;
  T.damage = T.damageNumber;

  T.swoop = T.slash;
  T.bounce = T.hit;
  T.magic = T.sparkle;
  T.none = T.hit;
  T.physical = T.hit;
  T.regen = T.heal;
  T.dot = T.poison;

  const PROJ = {
    fire: [C.ember, C.gold, 'orb'], ice: [C.cyan, C.white, 'shard'], thunder: [C.gold, C.white, 'zap'], holy: [C.gold, C.white, 'star'],
    dark: [C.violet, C.rose, 'orb'], wind: [C.aurora, C.white, 'orb'], poison: ['#a6e34a', C.leaf, 'orb'], heal: [C.aurora, C.white, 'star'],
    buff: [C.gold, C.white, 'star'], debuff: [C.plum, C.rose, 'orb'], shield: [C.cyan, C.white, 'star']
  };

  const projectile = function (type, fromX, fromY, toX, toY, dur, onHit) {
    C = PAL();
    let o = {};
    if (onHit && typeof onHit === 'object') { o = onHit; onHit = o.onHit; }
    const dist = Math.hypot(toX - fromX, toY - fromY);
    dur = dur || clamp(dist / 380, 0.2, 0.6);
    if (type === 'arrow' || type === 'thrust' || type === 'rain') {
      flyArrow(fromX, fromY, toX, toY, dur, o, 0, function () {
        let d = T.hit(toX, toY, { color: C.aurora, scale: 0.9 });
        if (typeof onHit === 'function') onHit();
        return d;
      }, C.aurora);
      return dur + 0.32;
    }
    const spec = PROJ[type] || [C.cyan, C.white, 'orb'];
    const impact = T[type] ? type : 'hit';
    const arc = o.arc !== undefined ? o.arc : dist * 0.08;
    const pos = function (u) { return [lerp(fromX, toX, u), lerp(fromY, toY, u) - Math.sin(u * Math.PI) * arc]; };
    let after = 0.4;
    fx(toX, toY, dur + 0.02, o, function (ctx, e, k, pass) {
      if (!pass) return;
      const u = clamp(e.t / dur, 0, 1);
      if (u >= 1) return;
      const p = pos(u);
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = spec[0];
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const pp = pos(Math.max(0, u - 0.2 * i / 6));
        ctx.lineTo(pp[0], pp[1]);
      }
      ctx.stroke();
      glow(ctx, p[0], p[1], 20, spec[0], 0.9);
      glow(ctx, p[0], p[1], 8, spec[1], 1);
      ctx.fillStyle = spec[1];
      ctx.globalAlpha = 1;
      if (spec[2] === 'star') star4(ctx, p[0], p[1], 9, 2);
      else if (spec[2] === 'shard') {
        const q = pos(Math.max(0, u - 0.03));
        const a = Math.atan2(p[1] - q[1], p[0] - q[0]);
        ctx.save();
        ctx.translate(p[0], p[1]);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(8, 0); ctx.lineTo(0, 3); ctx.lineTo(-10, 0); ctx.lineTo(0, -3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (spec[2] === 'zap') {
        strokePts(ctx, boltPath(p[0] - 8, p[1], p[0] + 8, p[1], 5, 4), 2, C.white, 1);
      } else {
        ctx.beginPath();
        ctx.arc(p[0], p[1], 4, 0, TAU);
        ctx.fill();
      }
    }, function (e) {
      const u = e.t / dur;
      if (u < 1 && !e.st.hit) {
        const p = pos(clamp(u, 0, 1));
        part(p[0] + R(-2, 2), p[1] + R(-2, 2), { vx: R(-20, 20), vy: R(-20, 20), life: R(0.2, 0.35), size: R(2, 3), size1: 0.5, cols: [spec[1], spec[0]] });
      }
      if (!e.st.hit && e.t >= dur) {
        e.st.hit = true;
        T[impact](toX, toY, {});
        if (typeof onHit === 'function') onHit();
      }
    });
    return dur + after;
  };

  const updateParts = function (dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (p.delay > 0) { p.delay -= dt; continue; }
      p.t += dt;
      if (p.t >= p.life) {
        if (p.end) { const f = p.end; p.end = null; f(p); }
        parts[i] = parts[parts.length - 1];
        parts.pop();
        p.orb = null;
        p.cols = null;
        pool.push(p);
        continue;
      }
      if (p.orb) {
        const ob = p.orb;
        ob.a += ob.w * dt;
        ob.r += ob.vr * dt;
        ob.cy += (ob.rise || 0) * dt;
        const nx = ob.cx + Math.cos(ob.a) * ob.r;
        const ny = ob.cy + Math.sin(ob.a) * ob.r * (ob.sy || 0.5);
        p.vx = (nx - p.x) / dt;
        p.vy = (ny - p.y) / dt;
        p.x = nx;
        p.y = ny;
      } else {
        p.vx += p.ax * dt;
        p.vy += p.ay * dt;
        if (p.drag) {
          const d = 1 / (1 + p.drag * dt);
          p.vx *= d;
          p.vy *= d;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.floor !== null && p.y > p.floor && p.vy > 0) {
          p.y = p.floor;
          p.vy = -p.vy * p.bounce;
          p.vx *= 0.7;
          if (Math.abs(p.vy) < 25) { p.vy = 0; p.ay = 0; p.vx *= 0.5; }
        }
      }
      p.rot += p.vr * dt;
    }
  };

  const drawPart = function (ctx, p) {
    const k = p.t / p.life;
    let a = p.a0;
    if (p.fadeIn && k < p.fadeIn) a *= k / p.fadeIn;
    if (k > p.fadeAt) a *= 1 - (k - p.fadeAt) / (1 - p.fadeAt);
    if (p.flick && ((p.t * 24 + p.rot * 3) | 0) % 3 === 0) a *= 0.35;
    if (a <= 0.01) return;
    const cs = p.cols;
    const col = cs[Math.min(cs.length - 1, (k * cs.length) | 0)];
    const s = p.s0 + (p.s1 - p.s0) * k;
    if (p.glow && p.add) glow(ctx, p.x, p.y, s * 3 + 3, col, a * 0.5 * p.glow);
    ctx.globalAlpha = a;
    ctx.fillStyle = col;
    switch (p.shape) {
      case 'spark': {
        const l = p.len || 0.03;
        ctx.strokeStyle = col;
        ctx.lineWidth = s;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * l, p.y - p.vy * l);
        ctx.stroke();
        break;
      }
      case 'star': {
        const r = Math.max(1, s);
        ctx.fillRect(Math.round(p.x - r), Math.round(p.y) , Math.round(r * 2) + 1, 1);
        ctx.fillRect(Math.round(p.x), Math.round(p.y - r), 1, Math.round(r * 2) + 1);
        ctx.fillRect(Math.round(p.x) - 1 + (r > 2 ? 0 : 1), Math.round(p.y) - 1 + (r > 2 ? 0 : 1), r > 2 ? 3 : 1, r > 2 ? 3 : 1);
        break;
      }
      case 'twinkle': {
        star4(ctx, p.x, p.y, Math.max(0.5, s), Math.max(0.6, s * 0.2));
        break;
      }
      case 'plus': {
        const r = Math.max(1, Math.round(s));
        const x = Math.round(p.x);
        const y = Math.round(p.y);
        ctx.fillRect(x - r, y - 1, r * 2 + 1, 3);
        ctx.fillRect(x - 1, y - r, 3, r * 2 + 1);
        ctx.fillStyle = C.white;
        ctx.fillRect(x, y, 1, 1);
        break;
      }
      case 'up':
      case 'down': {
        const x = Math.round(p.x);
        const y = Math.round(p.y);
        const d = p.shape === 'up' ? 1 : -1;
        const r = Math.max(2, Math.round(s));
        for (let i = 0; i < r; i++) {
          ctx.fillRect(x - i, y + d * i, 1, 2);
          ctx.fillRect(x + i, y + d * i, 1, 2);
        }
        ctx.fillRect(x, y + d * 1, 1, r * 1 + 1);
        break;
      }
      case 'diamond': {
        const c = Math.cos(p.rot) * s;
        const si = Math.sin(p.rot) * s;
        ctx.beginPath();
        ctx.moveTo(p.x + c, p.y + si);
        ctx.lineTo(p.x - si * 0.5, p.y + c * 0.5);
        ctx.lineTo(p.x - c, p.y - si);
        ctx.lineTo(p.x + si * 0.5, p.y - c * 0.5);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'leaf': {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-s, -s * 0.35, s * 2, s * 0.7);
        ctx.restore();
        break;
      }
      case 'bubble': {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, s), 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = a * 0.3;
        ctx.fill();
        ctx.globalAlpha = a;
        ctx.fillStyle = C.white;
        ctx.fillRect(Math.round(p.x - s * 0.45), Math.round(p.y - s * 0.5), 1, 1);
        break;
      }
      case 'puff': {
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.5, s), 0, TAU);
        ctx.fill();
        break;
      }
      case 'coin': {
        const w = Math.max(0.6, Math.abs(Math.cos(p.rot)) * s);
        ctx.fillStyle = C.amber;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, w, s, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = C.gold;
        ctx.beginPath();
        ctx.ellipse(p.x - w * 0.15, p.y - s * 0.1, Math.max(0.4, w * 0.7), s * 0.75, 0, 0, TAU);
        ctx.fill();
        if (Math.cos(p.rot) > 0.5) {
          ctx.fillStyle = C.cream;
          ctx.fillRect(Math.round(p.x - 1), Math.round(p.y - s * 0.6), 1, Math.max(1, Math.round(s * 0.8)));
        }
        break;
      }
      case 'zap': {
        const l = p.len || 8;
        const a2 = p.rot;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + Math.cos(a2) * l * 0.5 + 2, p.y + Math.sin(a2) * l * 0.5 - 2);
        ctx.lineTo(p.x + Math.cos(a2) * l, p.y + Math.sin(a2) * l);
        ctx.stroke();
        break;
      }
      default: {
        const r = Math.max(1, Math.round(s));
        ctx.fillRect(Math.round(p.x - r / 2), Math.round(p.y - r / 2), r, r);
      }
    }
  };

  const FX = {};

  FX.spawn = function (type, x, y, opts) {
    C = PAL();
    const o = opts || {};
    const f = T[type] || T.hit;
    const d = f(x, y, o);
    return typeof d === 'number' ? d : 0.5;
  };

  FX.projectile = projectile;

  FX.update = function (dt) {
    dt = Math.min(0.1, Math.max(0, dt || 0));
    clock += dt;
    for (let i = 0; i < effects.length; i++) {
      const e = effects[i];
      if (e.delay > 0) { e.delay -= dt; continue; }
      e.t += dt;
      if (e.upd) e.upd(e, dt);
    }
    for (let i = effects.length - 1; i >= 0; i--) {
      const e = effects[i];
      if (e.delay <= 0 && e.t >= e.dur) effects.splice(i, 1);
    }
    updateParts(dt);
  };

  FX.draw = function (ctx) {
    if (!ctx || (!effects.length && !parts.length)) return;
    ctx.save();
    const sm = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = true;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < effects.length; i++) {
      const e = effects[i];
      if (e.delay > 0) continue;
      e.draw(ctx, e, clamp(e.t / e.dur, 0, 1), 0);
    }
    for (let i = 0; i < parts.length; i++) if (!parts[i].add && parts[i].delay <= 0) drawPart(ctx, parts[i]);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < effects.length; i++) {
      const e = effects[i];
      if (e.delay > 0) continue;
      e.draw(ctx, e, clamp(e.t / e.dur, 0, 1), 1);
    }
    for (let i = 0; i < parts.length; i++) if (parts[i].add && parts[i].delay <= 0) drawPart(ctx, parts[i]);
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < effects.length; i++) {
      const e = effects[i];
      if (e.delay > 0 || !e.top) continue;
      e.draw(ctx, e, clamp(e.t / e.dur, 0, 1), 2);
    }
    ctx.imageSmoothingEnabled = sm;
    ctx.restore();
  };

  FX.clear = function () {
    effects.length = 0;
    for (let i = 0; i < parts.length; i++) { parts[i].orb = null; parts[i].end = null; pool.push(parts[i]); }
    parts.length = 0;
  };

  FX.count = function () { return { effects: effects.length, particles: parts.length }; };
  FX.busy = function () { return effects.length > 0 || parts.length > 0; };
  FX.types = Object.keys(T);

  G.FX = FX;
})();
