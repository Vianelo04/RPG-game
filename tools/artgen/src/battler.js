(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const R = A.Retro;

  const W = 48;
  const H = 48;
  const GROUND = 46;

  const CLASS_WEAPON = { spellblade: 'sword', knight: 'sword', tank: 'shield', assassin: 'dagger', bruiser: 'fist', mage: 'staff', ranger: 'bow', cleric: 'staff', summoner: 'staff', beast: 'fist' };

  function dir(deg) {
    const r = deg * Math.PI / 180;
    return [-Math.sin(r), Math.cos(r)];
  }

  function tone3(c) { return [R.dark(c, 0.15), c, R.light(c, 0.12)]; }

  function shadeEll(b, cx, cy, rx, ry, c, opt) {
    const o = opt || {};
    const t = tone3(c);
    b.ellipse(cx, cy, rx, ry, null, function (nx, ny) {
      const v = -0.6 * nx - 0.8 * ny;
      if (o.flat) return c;
      return v > 0.5 ? t[2] : v < -0.38 ? t[0] : t[1];
    });
  }

  function limb(b, x0, y0, x1, y1, r, c, darkSide) {
    const t = tone3(c);
    const dx = x1 - x0, dy = y1 - y0;
    const ll = dx * dx + dy * dy || 0.001;
    const len = Math.sqrt(ll);
    const px = -dy / len, py = dx / len;
    const sgn = darkSide || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const lx = x + 0.5, ly = y + 0.5;
        let u = ((lx - x0) * dx + (ly - y0) * dy) / ll;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const ex = lx - (x0 + dx * u), ey = ly - (y0 + dy * u);
        const d = Math.sqrt(ex * ex + ey * ey);
        if (d > r) continue;
        const side = (ex * px + ey * py) * sgn;
        const sx = ex > 0 ? 1 : -1;
        b.set(x, y, (ex * 1 + ey * 0.3) > r * 0.35 ? t[0] : (ex < -r * 0.45 && ey < 0.5) ? t[2] : t[1]);
        void side; void sx;
      }
    }
  }

  function rig(pose, frame, weapon) {
    const f = frame | 0;
    const r = {
      lean: 0, dy: 0, hx: 0, hy: 0,
      fs: 12, fe: 40, bs: -12, be: 10,
      fl: 6, bl: -4, w: 30, eyes: 'open', mouth: 'set', glow: 0, capeK: f % 2
    };
    if (pose === 'idle') {
      r.dy = f % 2;
      r.fe = 44 + (f % 2) * 4;
      if (weapon === 'staff') { r.fs = 10; r.fe = 60; r.w = 0; }
      if (weapon === 'bow') { r.fs = 20; r.fe = 50; r.w = 0; }
    } else if (pose === 'attack') {
      if (f === 0) Object.assign(r, { lean: 2, dy: 1, fs: 160, fe: 170, bs: -30, be: -10, w: 190, fl: 4, bl: -6, eyes: 'angry', mouth: 'grit' });
      else if (f === 1) Object.assign(r, { lean: -4, dy: 2, fs: 95, fe: 95, bs: -40, be: -20, w: 95, fl: 10, bl: -8, eyes: 'angry', mouth: 'open' });
      else Object.assign(r, { lean: -3, dy: 2, fs: 50, fe: 30, bs: -35, be: -20, w: 20, fl: 9, bl: -7, eyes: 'angry', mouth: 'set' });
      if (weapon === 'bow') Object.assign(r, { lean: f === 1 ? -1 : 0, fs: 90, fe: 90, bs: 80, be: 120, w: 0 });
      if (weapon === 'staff' && f !== 0) Object.assign(r, { fs: 90, fe: 100, w: 30 });
      if (weapon === 'fist' && f === 1) Object.assign(r, { fs: 92, fe: 90 });
    } else if (pose === 'cast') {
      Object.assign(r, { lean: -1, fs: 88 + f * 4, fe: 100 + f * 6, bs: 40, be: 70, w: weapon === 'staff' ? 0 : 20, eyes: 'focus', mouth: 'open', glow: 1 + f });
    } else if (pose === 'hurt') {
      Object.assign(r, { lean: 4, dy: 2, hx: 1, fs: -30, fe: 10, bs: -50, be: -20, w: -40, fl: 2, bl: -2, eyes: 'shut', mouth: 'grit' });
    } else if (pose === 'guard') {
      Object.assign(r, { lean: 1, dy: 3, fs: 80, fe: 150, bs: 40, be: 90, w: 75, fl: 8, bl: -7, eyes: 'angry', mouth: 'set' });
      if (weapon === 'bow' || weapon === 'staff') r.w = 5;
    } else if (pose === 'victory') {
      Object.assign(r, { lean: 0, dy: f % 2 ? 0 : 1, fs: 170, fe: 175, bs: -20, be: 20, w: 180, eyes: 'happy', mouth: 'smile', fl: 4, bl: -4 });
      if (weapon === 'bow') r.w = 0;
    } else if (pose === 'dead') {
      Object.assign(r, { lean: 4, dy: 2, fs: -30, fe: 10, bs: -50, be: -20, w: -40, eyes: 'shut', mouth: 'set' });
    }
    return r;
  }

  function drawWeapon(b, type, hx, hy, ang, p, L, glow) {
    const d = dir(ang);
    const steel = '#dfe6f2', steelD = '#8a93b0', steelL = '#ffffff';
    if (type === 'sword' || type === 'dagger') {
      const len = type === 'sword' ? 15 : 8;
      const gx = -d[1], gy = d[0];
      b.line(hx - gx * 2.5, hy - gy * 2.5, hx + gx * 2.5, hy + gy * 2.5, p.Y);
      b.line(hx - d[0] * 2, hy - d[1] * 2, hx, hy, '#6a4428');
      for (let i = 1; i <= len; i++) {
        const x = hx + d[0] * i, y = hy + d[1] * i;
        b.set(x, y, steel);
        b.set(x + gx * 0.8, y + gy * 0.8, i < len - 1 ? steelD : steel);
      }
      b.set(hx + d[0] * (len - 2), hy + d[1] * (len - 2), steelL);
      if (glow) b.set(hx + d[0] * (len + 1), hy + d[1] * (len + 1), steelL);
    } else if (type === 'staff') {
      const sd = dir(180);
      for (let i = -8; i <= 22; i++) b.set(hx + sd[0] * i, hy + sd[1] * i, i % 5 === 0 ? '#5a3a22' : '#8a5a32');
      const ox = hx + sd[0] * 24, oy = hy + sd[1] * 24;
      b.ellipse(ox, oy, 2.6, 2.6, null, function (nx, ny) { return nx + ny < -0.6 ? '#ffffff' : nx + ny > 0.6 ? R.dark(L.accent, 0.1) : R.light(L.accent, 0.12); });
      b.set(ox - 3, oy, p.Y); b.set(ox + 2, oy, p.Y);
      if (glow) { b.set(ox, oy - 4, '#ffffff'); b.set(ox - 4, oy - 2, '#ffffff'); b.set(ox + 3, oy - 3, R.light(L.accent, 0.2)); }
    } else if (type === 'bow') {
      for (let i = -10; i <= 10; i++) {
        const x = hx - 3 + Math.round((i * i) / 30);
        b.set(x, hy + i, '#8a5a32');
        if (Math.abs(i) < 9) b.set(x + 1, hy + i, '#5a3a22');
      }
      b.line(hx + 1, hy - 10, hx + 1, hy + 10, '#efe6d0');
    } else if (type === 'shield') {
      b.ellipse(hx - 1, hy, 4.5, 6, null, function (nx, ny) {
        const e = nx * nx + ny * ny;
        if (e > 0.62) return nx + ny < 0 ? '#e8d07a' : '#b08a3a';
        return nx + ny * 0.6 < -0.3 ? R.light(L.outfit, 0.1) : L.outfit;
      });
      b.set(hx - 1, hy - 1, p.Y); b.set(hx - 1, hy, p.Y); b.set(hx - 2, hy, p.Y); b.set(hx, hy, p.Y); b.set(hx - 1, hy + 1, p.Y);
    }
  }

  function hairBack(b, L, p, hx, hy) {
    const s = L.hairStyle;
    const c = L.hairStyle === 'hood' ? L.outfit2 : L.hair;
    if (s === 'long' || s === 'braid' || s === 'bob' || s === 'hood') {
      const bottom = s === 'long' ? hy + 19 : s === 'hood' ? hy + 14 : s === 'braid' ? hy + 9 : hy + 8;
      b.poly([hx - 2, hy - 6, hx + 9, hy - 5, hx + 10, hy + 2, hx + 9, bottom, hx + 2, bottom - 1, hx - 1, hy + 4], null, function (x, y, u, v) { return u > 0.75 ? R.dark(c, 0.15) : v > 0.85 ? R.dark(c, 0.15) : c; });
    }
    if (s === 'braid') {
      for (let i = 0; i < 4; i++) shadeEll(b, hx + 8, hy + 10 + i * 3.2, 2, 1.8, c);
      b.set(hx + 8, hy + 23, L.accent);
    }
    if (s === 'ponytail') {
      b.poly([hx + 5, hy - 6, hx + 9, hy - 7, hx + 15, hy + 2, hx + 14, hy + 9, hx + 11, hy + 3, hx + 6, hy - 1], null, function (x, y, u, v) { return v > 0.6 ? R.dark(c, 0.15) : c; });
      b.set(hx + 7, hy - 6, L.accent); b.set(hx + 8, hy - 5, L.accent);
    }
  }

  function hairFront(b, L, p, hx, hy) {
    const s = L.hairStyle;
    const c = s === 'hood' ? L.outfit2 : L.hair;
    const t = tone3(c);
    const hl = R.light(c, 0.22);
    if (s === 'bald') {
      b.set(hx - 3, hy - 6, R.light(L.skin, 0.14)); b.set(hx - 2, hy - 6, R.light(L.skin, 0.14)); b.set(hx - 3, hy - 5, R.light(L.skin, 0.1));
      return;
    }
    if (s === 'mohawk') {
      b.poly([hx - 4, hy - 7, hx - 1, hy - 12, hx + 4, hy - 11, hx + 8, hy - 7, hx + 6, hy - 5, hx - 2, hy - 6], null, function (x, y, u, v) { return v < 0.35 ? hl : u > 0.7 ? t[0] : c; });
      b.hline(hx + 2, hx + 7, hy - 1, R.dark(L.skin, 0.12));
      return;
    }
    if (s === 'hood') {
      b.poly([hx - 9, hy - 2, hx - 7, hy - 8, hx - 1, hy - 11, hx + 6, hy - 10, hx + 10, hy - 5, hx + 10, hy + 6, hx + 6, hy + 9, hx + 2, hy + 4, hx + 2, hy - 2, hx - 3, hy - 5, hx - 8, hy - 3], null, function (x, y, u, v) { return u < 0.35 && v < 0.4 ? t[2] : u > 0.75 ? t[0] : c; });
      b.hline(hx - 7, hx - 1, hy - 4, t[0]);
      return;
    }
    const cap = function () {
      b.ellipse(hx + 1, hy - 3, 8.6, 6.8, null, function (nx, ny) {
        if (ny > 0.25 && nx < 0.1) return null;
        const v = -0.6 * nx - 0.8 * ny;
        return v > 0.55 ? t[2] : v < -0.3 ? t[0] : t[1];
      });
      b.poly([hx + 2, hy - 2, hx + 9, hy - 3, hx + 9, hy + 3, hx + 6, hy + 5, hx + 3, hy + 3], null, function (x, y, u) { return u > 0.6 ? t[0] : t[1]; });
    };
    cap();
    const fringe = function (pts) {
      b.poly(pts, null, function (x, y, u, v) { return v > 0.7 ? t[0] : t[1]; });
    };
    if (s === 'hero') {
      b.poly([hx - 6, hy - 7, hx - 3, hy - 14, hx + 1, hy - 9, hx + 3, hy - 15, hx + 6, hy - 9, hx + 9, hy - 13, hx + 10, hy - 6, hx + 13, hy - 6, hx + 10, hy - 1, hx + 12, hy + 2, hx + 9, hy + 3, hx + 9, hy - 2, hx + 2, hy - 4], null, function (x, y, u, v) { return v < 0.3 ? t[2] : u > 0.78 ? t[0] : c; });
      fringe([hx - 9, hy - 3, hx - 6, hy - 8, hx - 1, hy - 7, hx + 1, hy - 3, hx - 2, hy - 4, hx - 3, hy + 1, hx - 5, hy - 3, hx - 7, hy - 1]);
      fringe([hx - 1, hy - 6, hx + 3, hy - 6, hx + 2, hy + 1, hx + 0, hy - 2]);
      b.line(hx - 5, hy - 8, hx - 1, hy - 11, hl);
      b.line(hx - 4, hy - 7, hx + 2, hy - 8, hl);
      b.set(hx + 3, hy - 12, hl); b.set(hx + 4, hy - 11, hl);
      b.set(hx - 7, hy - 5, hl);
      return;
    }
    if (s === 'spiky' || s === 'messy') {
      const k = s === 'spiky' ? 4 : 2;
      b.poly([hx - 6, hy - 6, hx - 4, hy - 9 - k, hx - 1, hy - 8, hx + 2, hy - 10 - k, hx + 4, hy - 8, hx + 8, hy - 9 - k / 2, hx + 9, hy - 5, hx + 12, hy - 4, hx + 9, hy - 1], null, function (x, y, u, v) { return v < 0.3 ? t[2] : c; });
      fringe([hx - 9, hy - 2, hx - 6, hy - 7, hx + 1, hy - 6, hx - 1, hy - 3, hx - 3, hy - 4, hx - 5, hy, hx - 6, hy - 3]);
      b.line(hx - 4, hy - 8, hx, hy - 9, hl);
      return;
    }
    fringe([hx - 9, hy - 2, hx - 7, hy - 7, hx + 1, hy - 7, hx + 1, hy - 3, hx - 2, hy - 4, hx - 4, hy - 1, hx - 6, hy - 3]);
    b.line(hx - 5, hy - 8, hx + 0, hy - 9, hl);
    b.set(hx - 6, hy - 7, hl);
    if (s === 'bob' || s === 'long' || s === 'braid') {
      b.poly([hx - 9, hy - 3, hx - 7, hy - 3, hx - 7, hy + (s === 'long' ? 9 : 5), hx - 9, hy + (s === 'long' ? 8 : 4)], null, function () { return t[1]; });
    }
  }

  function face(b, L, p, hx, hy, eyes, mouth) {
    const ex = hx - 5, ey = hy;
    const iris = p.E;
    if (eyes === 'shut') {
      b.line(ex - 1, ey, ex + 1, ey + 1, p.K); b.line(ex - 1, ey + 2, ex + 1, ey + 1, p.K);
      b.set(hx - 9, ey + 1, p.K);
    } else if (eyes === 'happy') {
      b.set(ex - 1, ey + 1, p.K); b.set(ex, ey, p.K); b.set(ex + 1, ey + 1, p.K);
      b.set(hx - 9, ey + 1, p.K);
    } else {
      b.set(ex - 1, ey - 1, p.K); b.set(ex, ey - 1, p.K); b.set(ex + 1, ey - 1, p.K);
      b.set(ex - 1, ey, p.W); b.set(ex, ey, iris); b.set(ex + 1, ey, iris);
      b.set(ex - 1, ey + 1, iris); b.set(ex, ey + 1, R.dark(iris, 0.2)); b.set(ex + 1, ey + 1, iris);
      b.set(hx - 9, ey, p.K); b.set(hx - 9, ey + 1, iris);
      if (eyes === 'angry') { b.set(ex - 1, ey - 2, R.dark(L.hair, 0.2)); b.set(ex, ey - 2, R.dark(L.hair, 0.2)); b.set(ex + 1, ey - 3, R.dark(L.hair, 0.2)); }
      else { b.hline(ex - 1, ex + 1, ey - 3, R.dark(L.hair, 0.2)); }
    }
    b.set(hx - 9, hy + 3, p.s);
    if (mouth === 'open') { b.set(hx - 7, hy + 5, '#7a2a3a'); b.set(hx - 6, hy + 5, '#7a2a3a'); }
    else if (mouth === 'grit') { b.hline(hx - 7, hx - 5, hy + 5, '#f4f0f0'); b.set(hx - 8, hy + 5, p.t); }
    else if (mouth === 'smile') { b.set(hx - 7, hy + 5, p.t); b.set(hx - 6, hy + 6, p.t); b.set(hx - 5, hy + 5, p.t); }
    else b.hline(hx - 7, hx - 6, hy + 5, p.t);
  }

  function extras(b, L, p, hx, hy) {
    const ex = L.extra || [];
    const has = function (x) { return ex.indexOf(x) >= 0; };
    if (has('beard')) {
      b.poly([hx - 8, hy + 3, hx + 3, hy + 1, hx + 2, hy + 7, hx - 3, hy + 9, hx - 7, hy + 8], null, function (x, y, u, v) { return v > 0.6 ? R.dark(L.hair, 0.15) : L.hair; });
      b.hline(hx - 7, hx - 5, hy + 5, R.dark(L.hair, 0.28));
    }
    if (has('glasses')) {
      b.set(hx - 7, hy - 1, p.g); b.set(hx - 7, hy, p.g); b.set(hx - 7, hy + 1, p.g); b.set(hx - 3, hy - 1, p.g); b.set(hx - 3, hy, p.g); b.set(hx - 3, hy + 1, p.g);
      b.hline(hx - 7, hx - 3, hy + 2, p.g); b.hline(hx - 2, hx + 2, hy - 1, p.g);
    }
    if (has('mask')) {
      b.poly([hx - 9, hy + 2, hx + 3, hy + 1, hx + 3, hy + 6, hx - 2, hy + 8, hx - 8, hy + 6], null, function (x, y, u, v) { return v > 0.6 ? R.dark(L.outfit2, 0.15) : L.outfit2; });
    }
    if (has('eyepatch')) {
      b.rect(hx - 6, hy - 1, 3, 3, '#1a1418');
      b.line(hx - 3, hy - 1, hx + 4, hy - 4, '#1a1418');
    }
    if (has('scar')) { b.set(hx - 4, hy + 2, '#c87070'); b.set(hx - 3, hy + 3, '#c87070'); b.set(hx - 2, hy + 4, '#c87070'); }
    if (has('freckles')) { b.set(hx - 6, hy + 3, p.t); b.set(hx - 4, hy + 3, p.t); }
    if (has('earring')) { b.set(hx + 3, hy + 4, p.Y); b.set(hx + 3, hy + 5, p.Y); }
    if (has('hat')) {
      b.poly([hx - 11, hy - 5, hx + 11, hy - 6, hx + 11, hy - 4, hx - 11, hy - 3], null, function () { return R.dark(L.outfit2, 0.1); });
      b.poly([hx - 6, hy - 5, hx - 5, hy - 12, hx + 5, hy - 13, hx + 7, hy - 6], null, function (x, y, u) { return u < 0.3 ? R.light(L.outfit2, 0.1) : L.outfit2; });
      b.hline(hx - 5, hx + 6, hy - 7, L.accent);
    }
    if (has('crown')) {
      b.poly([hx - 6, hy - 8, hx - 6, hy - 14, hx - 3, hy - 11, hx, hy - 15, hx + 3, hy - 11, hx + 6, hy - 14, hx + 6, hy - 8], null, function (x, y, u, v) { return v < 0.5 ? '#ffe27a' : '#c99a2e'; });
      b.set(hx, hy - 10, '#ff5a6a');
    }
    if (has('horns')) {
      b.poly([hx - 4, hy - 8, hx - 9, hy - 16, hx - 8, hy - 10], null, function () { return '#e8e0d0'; });
      b.poly([hx + 5, hy - 8, hx + 10, hy - 17, hx + 9, hy - 9], null, function () { return '#c8c0b0'; });
    }
    if (has('ears')) {
      b.poly([hx - 5, hy - 7, hx - 6, hy - 14, hx - 1, hy - 9], null, function () { return L.hair; });
      b.poly([hx + 3, hy - 8, hx + 5, hy - 15, hx + 7, hy - 8], null, function () { return R.dark(L.hair, 0.12); });
      b.set(hx - 5, hy - 11, '#ff9fb0');
    }
  }

  function humanBattler(id, look, pose, frame, opt) {
    const o = opt || {};
    const L = A.walkLook(id, look);
    const p = A.walkPal(L);
    const weapon = o.weapon || CLASS_WEAPON[o.classId] || 'sword';
    const r = rig(pose, frame, weapon);
    const b = R.buf(W, H);
    const small = L.build === 'small';
    const broad = L.build === 'broad';
    const slim = L.build === 'slim';
    const hipY = GROUND - (small ? 8 : 10) + r.dy;
    const hipX = 25;
    const torsoH = small ? 8 : 10;
    const tw = broad ? 6 : slim ? 4 : 5;
    const neckX = hipX - r.lean;
    const neckY = hipY - torsoH;
    const hx = neckX - 1 + r.hx;
    const hy = neckY - 8;
    const legC = (L.dress || L.robe) ? (L.robe ? L.outfit : L.outfit2) : p.P;

    const shF = [neckX - 1, neckY + 2];
    const shB = [neckX + 3, neckY + 2];

    const arm = function (sh, a1, a2, near) {
      const u = dir(a1);
      const el = [sh[0] + u[0] * 5, sh[1] + u[1] * 5];
      const v = dir(a2);
      const hd = [el[0] + v[0] * 5, el[1] + v[1] * 5];
      const sleeve = near ? L.outfit : R.dark(L.outfit, 0.12);
      limb(b, sh[0], sh[1], el[0], el[1], broad ? 2.1 : 1.8, sleeve);
      limb(b, el[0], el[1], hd[0], hd[1], broad ? 1.9 : 1.6, sleeve);
      const hand = weapon === 'fist' ? '#8a8aa0' : near ? L.skin : R.dark(L.skin, 0.12);
      b.ellipse(hd[0], hd[1], weapon === 'fist' ? 2.2 : 1.6, weapon === 'fist' ? 2.2 : 1.6, hand);
      return hd;
    };

    if (L.cape) {
      const k = r.capeK;
      b.poly([neckX + 1, neckY, neckX + 5, neckY, hipX + 10 + k, GROUND - 4, hipX + 7, GROUND - 2 - k, hipX + 1, GROUND - 3], null, function (x, y, u, v) { return u > 0.7 ? p.v : v > 0.85 ? p.v : p.V; });
    }
    hairBack(b, L, p, hx, hy);

    const bh = arm(shB, r.bs, r.be, false);
    if (weapon === 'bow') drawWeapon(b, 'bow', bh[0], bh[1], 0, p, L, r.glow);

    const leg = function (footDx, near) {
      const fx = hipX + footDx;
      const c = near ? legC : R.dark(legC, 0.12);
      const knee = [ (hipX + fx) / 2 - 1, (hipY + GROUND) / 2 ];
      limb(b, hipX + (near ? -1 : 1), hipY, knee[0], knee[1], 2.1, c);
      limb(b, knee[0], knee[1], fx, GROUND - 2, 1.9, c);
      const boot = near ? p.B : p.b;
      b.rect(fx - 3, GROUND - 3, 5, 3, boot);
      b.hline(fx - 3, fx + 1, GROUND - 3, near ? R.light(p.B, 0.1) : p.B);
    };
    if (!(L.dress || L.robe)) {
      leg(r.bl + 2, false);
      leg(-r.fl + 2, true);
    } else {
      const k = r.capeK;
      b.poly([neckX - tw, hipY - 3, neckX + tw + 1, hipY - 3, hipX + tw + 5, GROUND - 1, hipX - tw - 6 - (pose === 'attack' ? 2 : 0), GROUND - 1], null, function (x, y, u, v) { return u > 0.72 ? R.dark(legC, 0.15) : u < 0.2 && v < 0.6 ? R.light(legC, 0.08) : legC; });
      b.rect(hipX - 6 - k, GROUND - 1, 4, 2, p.B);
      b.rect(hipX + 1, GROUND - 1, 4, 2, p.b);
      if (L.apron) b.poly([hipX - tw - 1, hipY - 2, hipX + 1, hipY - 2, hipX - 1, GROUND - 3, hipX - tw - 4, GROUND - 3], null, function () { return '#f2eee4'; });
    }

    b.poly([neckX - tw, neckY, neckX + tw, neckY, hipX + tw, hipY, hipX - tw, hipY], null, function (x, y, u, v) {
      if (u > 0.78) return R.dark(L.outfit, 0.14);
      if (u < 0.22 && v < 0.7) return R.light(L.outfit, 0.1);
      return L.outfit;
    });
    b.ellipse(neckX, neckY + 2, tw + 0.6, 2.6, null, function (nx) { return nx > 0.5 ? R.dark(L.outfit, 0.14) : nx < -0.4 ? R.light(L.outfit, 0.1) : L.outfit; });
    b.hline(hipX - tw, hipX + tw, hipY - 1, p.Z);
    b.hline(hipX - tw, hipX + tw, hipY, R.dark(p.Z, 0.1));
    b.set(hipX - tw + 1, hipY - 1, p.Y);
    if (L.armor) {
      shadeEll(b, shB[0], shB[1] - 0.5, 3, 2.4, '#a8b0c8');
    }
    if (L.scarf && L.hairStyle === 'hero') {
      b.poly([neckX - 3, neckY - 1, neckX + 4, neckY - 1, neckX + 4, neckY + 2, neckX - 3, neckY + 2], null, function (x, y, u) { return u > 0.7 ? p.f : p.F; });
      const k = r.capeK;
      b.poly([neckX + 3, neckY, neckX + 10, neckY + 1 + k, neckX + 12, neckY + 4 + k, neckX + 7, neckY + 3, neckX + 3, neckY + 3], null, function (x, y, u) { return u > 0.6 ? p.f : p.F; });
    } else if (L.scarf) {
      b.hline(neckX - 2, neckX + 3, neckY, L.scarf);
      b.hline(neckX - 2, neckX + 3, neckY + 1, R.dark(L.scarf, 0.14));
    }
    b.rect(neckX - 1, neckY - 2, 3, 3, R.dark(L.skin, 0.12));
    const front = function () {
    if (weapon === 'shield') {
        const fh = arm(shF, r.fs, r.fe, true);
        drawWeapon(b, 'sword', fh[0], fh[1], r.w, p, L, r.glow);
        drawWeapon(b, 'shield', neckX - 4, neckY + 6, 0, p, L, 0);
      } else if (weapon === 'bow') {
        const fh = arm(shF, r.fs, r.fe, true);
        if (pose === 'attack') {
          b.line(fh[0] - 10, fh[1], bh[0] + 1, fh[1], '#c8a070');
          b.set(fh[0] - 11, fh[1], '#dfe6f0'); b.set(fh[0] - 10, fh[1] - 1, '#dfe6f0'); b.set(fh[0] - 10, fh[1] + 1, '#dfe6f0');
        }
      } else {
        const fh = arm(shF, r.fs, r.fe, true);
        if (weapon !== 'fist') drawWeapon(b, weapon, fh[0], fh[1], r.w, p, L, r.glow);
        if (r.glow && weapon !== 'staff') {
          b.ellipse(fh[0], fh[1] - 2, 2 + r.glow * 0.6, 2 + r.glow * 0.6, null, function (nx, ny) { return nx * nx + ny * ny < 0.35 ? '#ffffff' : R.light(L.accent, 0.15); });
        }
      }
  
      };
    const armFirst = r.fs >= 120;
    if (armFirst) front();

    b.ellipse(hx, hy, 7.5, 7.2, null, function (nx, ny) {
      const v = -0.55 * nx - 0.5 * ny;
      return v < -0.45 ? p.s : L.skin;
    });
    b.poly([hx - 8, hy, hx - 2, hy + 7, hx - 6, hy + 7, hx - 8, hy + 4], null, function () { return L.skin; });
    b.set(hx - 8, hy + 1, L.skin);
    b.ellipse(hx + 3, hy + 1, 1.6, 2, p.s);
    b.set(hx + 3, hy + 1, p.t);
    face(b, L, p, hx, hy, r.eyes, r.mouth);
    if (L.hairStyle !== 'hood') hairFront(b, L, p, hx, hy);
    else hairFront(b, L, p, hx, hy);
    extras(b, L, p, hx, hy);
    if (!armFirst) front();

    b.outline(function (n) { return A.mix('#140c22', n, 0.15); });
    return b;
  }

  function lie(bf) {
    const out = R.buf(W, H);
    let minX = W, maxX = 0, minY = H, maxY = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bf.get(x, y)) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
    const bw = maxX - minX + 1, bh = maxY - minY + 1;
    const ox = Math.round((W - bh) / 2), oy = GROUND + 1 - bw;
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const v = bf.get(x, y);
      if (!v) continue;
      const nx = ox + (y - minY);
      const ny = oy + (maxX - x);
      out.set(nx, ny, A.mix(A.grey(v, 0.55), '#2a2040', 0.22));
    }
    return out;
  }

  A.humanBattler = function (id, look, pose, frame, opt) {
    const real = pose === 'dead' ? 'hurt' : pose;
    let b = humanBattler(id, look, real, frame, opt);
    if (pose === 'dead') b = lie(b);
    return b.toCanvas();
  };
  A.classWeapon = CLASS_WEAPON;
})();
