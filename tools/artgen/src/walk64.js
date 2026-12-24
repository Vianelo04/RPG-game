(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const R = A.Retro;
  const F = 64;
  const FY = 60;
  const CX = 32;
  const NWALK = 8;
  const DIRS = ['down', 'left', 'right', 'up'];
  const INK = '#1a0e1c';

  const AREN = {
    hair: ['#914b31', '#c88651', '#f4be65', '#f9dea3', '#fff4d0'],
    skin: ['#9c4f43', '#f4a06e', '#fccb9b', '#ffe0c0', '#fff2e0'],
    eyes: ['#183b6f', '#2589d6', '#7cc4ff'],
    outfit: ['#253049', '#365170', '#467293', '#5a8ab0', '#7aa8c8'],
    outfit2: ['#3d2427', '#51342e', '#6a4b38', '#8a6448', '#a87e58'],
    boots: ['#3d2326', '#8d5033', '#b57343', '#d8915f', '#f0b080'],
    scarf: ['#4a1220', '#781d27', '#a62c2b', '#c33a2a', '#e86a4a'],
    belt: ['#3a2020', '#5a3427', '#7d462c', '#b36a39', '#f5990c'],
    scarfOn: true
  };

  function ramp(c) { return R.ramp(c); }
  function ink(c, k) { return A.mix(c, INK, k === undefined ? 0.62 : k); }

  function palette(id, look) {
    look = look || {};
    if (id === 'aren') return Object.assign({ hairStyle: 'messy', build: 'medium', extra: [], eyeWhite: true }, AREN);
    const skin = look.skin || '#e0b48c';
    const hair = look.hair || '#3a2a2a';
    const o1 = look.outfit || '#5a6a8a';
    const o2 = look.outfit2 || '#6a4a3a';
    const acc = look.accent || '#ffd25a';
    const sk = ramp(skin);
    const P = {
      hair: ramp(hair),
      skin: [A.mix(sk[0], '#8a3a3a', 0.35), sk[1], sk[2], sk[3], sk[4]],
      eyes: [ink(look.eyes || '#3a2a1a', 0.45), look.eyes || '#3a2a1a', R.light(look.eyes || '#3a2a1a', 0.25)],
      outfit: ramp(o1),
      outfit2: ramp(o2),
      boots: ramp(A.mix(o2, '#5a3422', 0.55)),
      scarf: ramp(acc),
      belt: ramp(A.mix(o2, '#3a2418', 0.6)),
      hairStyle: look.hairStyle || 'short',
      build: look.build || 'medium',
      extra: look.extra || [],
      species: look.species || '',
      scarfOn: false
    };
    P.belt[4] = acc;
    return P;
  }

  function metrics(P) {
    const b = P.build;
    const m = { hrx: 10, hry: 10, tw: 13, th: 17, lh: 18, lw: 5, aw: 3, hunch: 0 };
    if (b === 'slim') { m.tw = 12; m.th = 17; m.lh = 18; m.lw = 5; }
    if (b === 'broad') { m.tw = 17; m.th = 18; m.lh = 17; m.lw = 6; m.aw = 4; }
    if (b === 'small') { m.hrx = 9.5; m.hry = 9.5; m.tw = 11; m.th = 12; m.lh = 11; m.lw = 4; m.aw = 3; }
    if (b === 'old') { m.tw = 14; m.th = 16; m.lh = 15; m.hunch = 1; }
    m.legTop = FY - m.lh;
    m.torsoTop = m.legTop - m.th;
    m.hcy = m.torsoTop - m.hry + 2 + m.hunch;
    return m;
  }

  function shadeBox(b, x0, y0, w, h, p, opt) {
    opt = opt || {};
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const nx = (x + 0.5) / w * 2 - 1, ny = (y + 0.5) / h * 2 - 1;
      let v = -0.75 * nx - 0.35 * ny + (opt.bias || 0);
      let c = v > 0.55 ? p[3] : v > -0.25 ? p[2] : v > -0.7 ? p[1] : p[1];
      if (opt.rim && x === w - 1) c = p[0];
      if (opt.hi && x === 0 && w > 3) c = p[4] || p[3];
      b.set(x0 + x, y0 + y, c);
    }
  }

  function ellipseShade(b, cx, cy, rx, ry, p, bias) {
    b.ellipse(cx, cy, rx, ry, null, function (nx, ny, d) {
      const v = -0.6 * nx - 0.6 * ny + (bias || 0) - d * 0.15;
      return v > 0.75 ? p[4] : v > 0.25 ? p[3] : v > -0.35 ? p[2] : v > -0.8 ? p[1] : p[0];
    });
  }

  function leg(b, x, top, len, w, P, lift, side) {
    const pants = P.outfit2, boots = P.boots;
    const bootH = Math.min(7, Math.floor(len * 0.42));
    const y1 = FY - lift;
    const pantsH = y1 - bootH - top;
    if (pantsH > 0) shadeBox(b, x, top, w, pantsH, pants, { bias: side < 0 ? 0.25 : -0.2 });
    shadeBox(b, x, y1 - bootH, w, bootH, boots, { bias: side < 0 ? 0.3 : -0.1 });
    b.hline(x, x + w - 1, y1 - bootH, boots[3]);
    b.hline(x, x + w - 1, y1 - bootH + 1, boots[2]);
    b.hline(x, x + w - 1, y1 - 1, boots[1]);
  }

  function arm(b, x, top, len, w, P, dy, front) {
    const o = P.outfit;
    shadeBox(b, x, top + dy, w, len - 3, o, { bias: front ? 0.3 : -0.1 });
    b.set(x, top + dy, o[3]);
    const hy = top + dy + len - 3;
    b.rect(x, hy, w, 3, P.skin[2]);
    b.set(x, hy, P.skin[3]);
    b.set(x + w - 1, hy + 2, P.skin[1]);
  }

  function torsoFront(b, m, P, bob, back) {
    const o = P.outfit;
    const x0 = CX - Math.floor(m.tw / 2), y0 = m.torsoTop + bob;
    for (let y = 0; y < m.th; y++) {
      const flare = y > m.th - 5 ? 1 : (y > 3 && y < m.th - 7 ? -1 : 0);
      for (let x = -Math.max(0, flare) + (flare < 0 && y > 6 ? 1 : 0); x < m.tw + Math.max(0, flare) - (flare < 0 && y > 6 ? 1 : 0); x++) {
        const nx = (x + 0.5) / m.tw * 2 - 1;
        const ny = y / m.th;
        let v = -0.8 * nx - 0.3 * ny + 0.1;
        let c = v > 0.45 ? o[3] : v > -0.3 ? o[2] : o[1];
        if (y === 0 && x > 1 && x < m.tw - 2) c = o[3];
        if (y >= m.th - 1) c = o[0];
        b.set(x0 + x, y0 + y, c);
      }
    }
    const by = y0 + Math.floor(m.th * 0.62);
    b.hline(x0, x0 + m.tw - 1, by, P.belt[1]);
    b.hline(x0, x0 + m.tw - 1, by + 1, P.belt[2]);
    b.hline(x0, x0 + m.tw - 1, by + 2, P.belt[0]);
    if (!back) {
      b.rect(CX - 1, by, 3, 3, P.belt[4]); b.set(CX, by + 1, P.belt[1]);
      b.vline(CX, y0 + 2, by - 1, o[1]);
      for (let k = 0; k < 3; k++) b.set(CX + 1, y0 + 4 + k * 4, o[3]);
      if (P.scarfOn) {
        b.line(x0 + 2, y0 + 2, x0 + m.tw - 4, by - 1, P.belt[1]);
        b.line(x0 + 3, y0 + 2, x0 + m.tw - 3, by - 1, P.belt[2]);
        b.set(x0 + m.tw - 5, y0 + 8, '#f5990c');
      }
    } else {
      b.vline(CX, y0 + 3, by - 1, o[1]);
    }
    return { x0: x0, y0: y0, by: by };
  }

  function scarfFront(b, m, P, bob, dir) {
    const s = P.scarfOn ? P.scarf : null;
    const y0 = m.torsoTop + bob - 2;
    if (!s) {
      const o = P.outfit2;
      b.rect(CX - 5, y0 + 1, 11, 3, P.scarf[2]);
      b.hline(CX - 5, CX + 5, y0 + 1, P.scarf[3]);
      b.hline(CX - 4, CX + 4, y0 + 3, P.scarf[1]);
      return;
    }
    b.rect(CX - 7, y0, 15, 5, s[2]);
    b.hline(CX - 7, CX + 7, y0, s[3]);
    b.hline(CX - 6, CX + 3, y0 + 1, s[3]);
    b.hline(CX - 7, CX + 7, y0 + 4, s[1]);
    b.set(CX - 2, y0 + 2, s[1]); b.set(CX + 2, y0 + 3, s[1]);
    if (dir === 'down') {
      b.rect(CX + 3, y0 + 4, 4, 9, s[2]); b.vline(CX + 3, y0 + 4, y0 + 12, s[3]); b.vline(CX + 6, y0 + 4, y0 + 12, s[1]);
      b.hline(CX + 3, CX + 6, y0 + 12, s[0]);
    }
  }

  function eye(b, x, y, P, side) {
    const e = P.eyes;
    b.hline(x - 1, x + 2, y - 1, ink(P.hair[1], 0.45));
    b.set(x, y, e[0]); b.set(x + 1, y, e[0]);
    b.set(x, y + 1, e[1]); b.set(x + 1, y + 1, '#ffffff');
    b.set(x, y + 2, e[2]); b.set(x + 1, y + 2, e[1]);
    if (side === 'l') b.set(x - 1, y + 1, '#f4f0ec');
    if (side === 'r') b.set(x + 2, y + 1, '#f4f0ec');
  }

  function headFront(b, m, P, bob, back) {
    const cy = m.hcy + bob;
    const sk = P.skin;
    const hair = P.hair;
    const hs = P.hairStyle;
    if (!back && (hs === 'long' || hs === 'braid' || hs === 'ponytail')) {
      if (hs === 'long') { b.rect(CX - m.hrx - 1, cy - 2, m.hrx * 2 + 3, 16, hair[1]); for (let x = CX - m.hrx - 1; x <= CX + m.hrx + 1; x++) b.set(x, cy + 14 + ((x + 1) % 3 === 0 ? 1 : 0), hair[0]); }
    }
    b.ellipse(CX + 0.5, cy + 1, m.hrx - 1, m.hry - 0.5, null, function (nx, ny) { const v = -0.6 * nx - 0.4 * ny; return v > 0.5 ? sk[3] : v > -0.45 ? sk[2] : sk[1]; });
    b.rect(CX - 3, cy + m.hry - 1, 7, 3, sk[1]);
    if (!back) {
      b.set(CX - m.hrx + 1, cy + 2, sk[2]); b.set(CX + m.hrx, cy + 2, sk[1]);
      b.rect(CX - m.hrx, cy + 1, 2, 4, sk[2]); b.rect(CX + m.hrx - 1, cy + 1, 2, 4, sk[1]);
    }
    hairFront(b, m, P, cy, back);
    if (!back) {
      const ey = cy + 2;
      if (!P.extra.includes('mask')) {
        eye(b, CX - 5, ey, P, 'l');
        if (P.extra.includes('eyepatch')) { b.rect(CX + 3, ey - 1, 4, 4, '#1a1418'); b.line(CX - 8, ey - 4, CX + 8, ey - 2, '#1a1418'); }
        else eye(b, CX + 4, ey, P, 'r');
        b.set(CX - 6, ey + 4, A.mix(sk[2], '#ff6a6a', 0.35)); b.set(CX + 7, ey + 4, A.mix(sk[2], '#ff6a6a', 0.35));
        b.set(CX, ey + 4, sk[1]);
      } else {
        b.rect(CX - 8, ey - 1, 17, 5, '#2a2434'); b.hline(CX - 8, CX + 8, ey - 1, '#4a4258');
        b.set(CX - 4, ey + 1, P.eyes[1]); b.set(CX - 3, ey + 1, P.eyes[2]); b.set(CX + 4, ey + 1, P.eyes[1]); b.set(CX + 5, ey + 1, P.eyes[2]);
      }
      if (P.extra.includes('glasses')) {
        [CX - 6, CX + 3].forEach(function (x) { b.hline(x - 1, x + 3, ey - 2, '#3a3a4a'); b.hline(x - 1, x + 3, ey + 3, '#3a3a4a'); b.vline(x - 1, ey - 2, ey + 3, '#3a3a4a'); b.vline(x + 3, ey - 2, ey + 3, '#3a3a4a'); b.set(x, ey - 1, '#e8f4ff'); });
        b.hline(CX - 2, CX + 2, ey - 1, '#3a3a4a');
      }
      if (P.extra.includes('freckles')) { b.set(CX - 6, ey + 5, sk[1]); b.set(CX - 4, ey + 5, sk[1]); b.set(CX + 5, ey + 5, sk[1]); b.set(CX + 7, ey + 5, sk[1]); }
      if (P.extra.includes('beard')) {
        b.ellipse(CX + 0.5, cy + 7.5, 7, 4.5, null, function (nx, ny) { return ny < -0.5 ? null : (-0.6 * nx - 0.4 * ny > 0.3 ? hair[3] : nx > 0.4 ? hair[1] : hair[2]); });
        b.hline(CX - 2, CX + 2, cy + 6, ink(hair[1], 0.3));
      }
      if (P.extra.includes('scar')) b.line(CX + 5, cy - 1, CX + 7, cy + 4, A.mix(sk[1], '#a04040', 0.5));
      if (P.extra.includes('earring')) { b.set(CX - m.hrx, cy + 5, '#ffd25a'); b.set(CX + m.hrx + 1, cy + 5, '#ffd25a'); }
    }
    hatTop(b, m, P, cy, back ? 'up' : 'down');
  }

  function spikyTop(b, cx, cy, rx, ry, hair, count, len) {
    for (let k = 0; k < count; k++) {
      const a = Math.PI * (1.05 + 0.9 * k / (count - 1));
      const bx = cx + Math.cos(a) * (rx - 1), by = cy + Math.sin(a) * (ry - 1);
      const L = len * (0.55 + 0.9 * A.hash(k, count, 77));
      const tx = cx + Math.cos(a) * (rx + L), ty = cy + Math.sin(a) * (ry + L) - 1;
      b.poly([bx - 2.5, by + 1, tx, ty, bx + 2.5, by + 1], null, function (x, y, u) { return u < 0.4 ? hair[3] : hair[2]; });
    }
  }

  function hairFront(b, m, P, cy, back) {
    const hair = P.hair;
    const hs = P.hairStyle;
    const rx = m.hrx + 1, ry = m.hry + 0.5;
    if (hs === 'bald') {
      b.ellipse(CX + 0.5, cy - 1, m.hrx, m.hry - 1, null, function (nx, ny) { if (ny > 0.25) return null; const v = -0.6 * nx - 0.6 * ny; return v > 0.75 ? P.skin[4] : v > 0.2 ? P.skin[3] : P.skin[2]; });
      b.rect(CX - m.hrx, cy, 2, 3, hair[1]); b.rect(CX + m.hrx - 1, cy, 2, 3, hair[1]);
      return;
    }
    if (hs === 'hood') {
      const o = P.outfit2;
      b.ellipse(CX + 0.5, cy, rx + 1, ry + 1, null, function (nx, ny) {
        if (!back && ny > -0.35 && Math.abs(nx) < 0.78) return null;
        const v = -0.6 * nx - 0.6 * ny;
        return v > 0.6 ? o[4] : v > 0.1 ? o[3] : v > -0.5 ? o[2] : o[1];
      });
      if (!back) { b.hline(CX - 6, CX + 6, cy - 3, P.hair[2]); b.hline(CX - 5, CX + 5, cy - 2, P.hair[1]); }
      return;
    }
    if (hs === 'cat') {
      b.ellipse(CX + 0.5, cy - 1, rx, ry - 1, null, function (nx, ny) { if (!back && ny > -0.1 && Math.abs(nx) < 0.75) return null; return -0.6 * nx - 0.5 * ny > 0.3 ? hair[3] : hair[2]; });
      return;
    }
    b.ellipse(CX + 0.5, cy - 1.5, rx, ry, null, function (nx, ny, d, x, y) {
      if (!back) {
        const fringe = -0.18 + 0.16 * Math.sin(x * 1.3) + (hs === 'messy' || hs === 'spiky' ? 0.12 * Math.sin(x * 2.7) : 0);
        if (ny > fringe && Math.abs(nx) < 0.82) return null;
        if (ny > 0.55) return null;
      }
      const v = -0.65 * nx - 0.6 * ny - d * 0.1 + 0.22 * Math.sin(x * 1.9 - y * 0.5) + (back ? 0.15 * Math.sin(x * 0.9 + y * 1.3) : 0);
      if (v > 0.6 && ((x + y) % 3 !== 0)) return hair[4];
      return v > 0.25 ? hair[3] : v > -0.35 ? hair[2] : hair[1];
    });
    if (!back) {
      for (let x = CX - 8; x <= CX + 8; x += 3) {
        const len = 2 + ((x * 7) % 3);
        b.vline(x, cy - 3, cy - 3 + len, x < CX ? hair[3] : hair[2]);
        b.set(x + 1, cy - 3 + len - 1, hair[1]);
      }
      b.rect(CX - rx, cy - 3, 2, 8, hair[2]); b.rect(CX + rx - 1, cy - 3, 2, 8, hair[1]);
    }
    if (hs === 'messy' || hs === 'spiky') spikyTop(b, CX + 0.5, cy - 1.5, rx, ry, hair, hs === 'spiky' ? 7 : 6, hs === 'spiky' ? 4 : 2.5);
    if (hs === 'mohawk') { for (let y = cy - ry - 5; y < cy - 2; y++) b.hline(CX - 2, CX + 2, y, y < cy - ry - 1 ? hair[3] : hair[2]); }
    if (back) {
      if (hs === 'ponytail') { b.rect(CX - 2, cy + ry - 2, 5, 10, hair[2]); b.vline(CX - 2, cy + ry - 2, cy + ry + 7, hair[3]); b.rect(CX - 2, cy + ry - 2, 5, 2, P.scarf[2]); }
      if (hs === 'braid') { for (let k = 0; k < 4; k++) { b.rect(CX - 2, cy + ry - 1 + k * 3, 4, 3, k % 2 ? hair[1] : hair[3]); } }
      if (hs === 'long') { b.rect(CX - rx, cy, rx * 2 + 1, 15, hair[2]); for (let x = CX - rx; x <= CX + rx; x += 3) b.vline(x, cy + 2, cy + 13, hair[1]); b.hline(CX - rx, CX + rx, cy + 15, hair[1]); }
      if (hs === 'bob') { b.rect(CX - rx, cy, rx * 2 + 1, 6, hair[2]); b.hline(CX - rx, CX + rx, cy + 6, hair[1]); }
    } else {
      if (hs === 'braid') { for (let k = 0; k < 4; k++) b.rect(CX + rx - 2, cy + 3 + k * 3, 3, 3, k % 2 ? hair[1] : hair[3]); }
      if (hs === 'ponytail') { b.rect(CX + rx - 1, cy + 1, 3, 9, hair[2]); b.vline(CX + rx + 1, cy + 1, cy + 9, hair[1]); }
      if (hs === 'long') { b.rect(CX - rx - 1, cy, 3, 14, hair[3]); b.rect(CX + rx - 1, cy, 3, 14, hair[1]); }
      if (hs === 'bob') { b.rect(CX - rx, cy, 3, 7, hair[3]); b.rect(CX + rx - 2, cy, 3, 7, hair[1]); }
    }
  }

  function hatTop(b, m, P, cy, dir) {
    const ex = P.extra;
    const rx = m.hrx + 1, ry = m.hry;
    const top = cy - ry - 1;
    if (ex.includes('hat')) {
      const c = ramp(A.mix(P.outfit[2], '#5a4a3a', 0.45));
      b.ellipse(CX + 0.5, top + 7, rx + 5, 3, null, function (nx, ny) { return ny < 0 ? c[3] : c[1]; });
      b.ellipse(CX + 0.5, top + 3, rx - 2, 5, null, function (nx, ny) { const v = -0.6 * nx - 0.4 * ny; return v > 0.3 ? c[3] : v > -0.3 ? c[2] : c[1]; });
      b.hline(CX - rx + 3, CX + rx - 3, top + 6, P.scarf[2]);
    }
    if (ex.includes('crown')) {
      for (let x = CX - 6; x <= CX + 6; x++) b.vline(x, top + 1 + (x % 3 === 0 ? -2 : 0), top + 3, x < CX ? '#ffe070' : '#d8a83a');
      b.set(CX, top, '#ff6a8a');
    }
    if (ex.includes('horns')) { b.line(CX - 7, top + 4, CX - 10, top - 3, '#e8dcc8'); b.line(CX + 7, top + 4, CX + 10, top - 3, '#c8bca8'); }
    if (ex.includes('ears') || P.species === 'cat') {
      b.poly([CX - 9, top + 6, CX - 8, top - 3, CX - 3, top + 2], null, function () { return P.hair[2]; });
      b.poly([CX + 9, top + 6, CX + 8, top - 3, CX + 3, top + 2], null, function () { return P.hair[1]; });
      if (dir !== 'up') { b.set(CX - 7, top + 1, '#ffb0b8'); b.set(CX + 7, top + 1, '#ffb0b8'); }
    }
  }

  function frontFrame(P, f, back) {
    const b = R.buf(F, F);
    const m = metrics(P);
    const walking = f >= 0;
    const t = walking ? (f / NWALK) * Math.PI * 2 : 0;
    const s = Math.sin(t);
    const bob = walking ? (Math.abs(s) > 0.6 ? -1 : 0) : 0;
    const liftL = walking ? Math.round(Math.max(0, s) * 3) : 0;
    const liftR = walking ? Math.round(Math.max(0, -s) * 3) : 0;
    const swing = walking ? Math.round(s * 2) : 0;
    const lx = CX - m.lw;
    const rx = CX + 1;
    if (back) {
      headBackHair(b, m, P, bob);
    }
    leg(b, lx, m.legTop + bob, m.lh, m.lw, P, liftL, -1);
    leg(b, rx, m.legTop + bob, m.lh, m.lw, P, liftR, 1);
    if (liftL > 0) b.hline(lx, lx + m.lw - 1, FY - liftL, P.boots[0]);
    if (liftR > 0) b.hline(rx, rx + m.lw - 1, FY - liftR, P.boots[0]);
    b.vline(CX, m.legTop + bob, m.legTop + bob + 4, P.outfit2[0]);
    const armTop = m.torsoTop + 1 + bob;
    const armLen = m.th - 1;
    arm(b, CX - Math.floor(m.tw / 2) - m.aw, armTop, armLen, m.aw, P, back ? swing : -swing, !back);
    arm(b, CX + Math.ceil(m.tw / 2), armTop, armLen, m.aw, P, back ? -swing : swing, back);
    torsoFront(b, m, P, bob, back);
    b.vline(CX - Math.floor(m.tw / 2) - 1, armTop + 2, armTop + armLen - 5, P.outfit[0]);
    b.vline(CX + Math.ceil(m.tw / 2), armTop + 2, armTop + armLen - 5, P.outfit[0]);
    if (back) {
      b.rect(CX - 5, m.torsoTop + bob - 2, 11, 3, P.scarfOn ? P.scarf[2] : P.scarf[2]);
      b.hline(CX - 5, CX + 5, m.torsoTop + bob - 2, P.scarfOn ? P.scarf[3] : P.scarf[3]);
      if (P.scarfOn) { b.rect(CX - 3, m.torsoTop + bob + 1, 4, 7, P.scarf[2]); b.vline(CX - 3, m.torsoTop + bob + 1, m.torsoTop + bob + 7, P.scarf[3]); }
    } else {
      scarfFront(b, m, P, bob, 'down');
    }
    headFront(b, m, P, bob, back);
    return finish(b);
  }

  function headBackHair(b, m, P, bob) {
    const hs = P.hairStyle;
    const cy = m.hcy + bob;
    const hair = P.hair;
    if (hs === 'long') { b.rect(CX - m.hrx - 1, cy, m.hrx * 2 + 3, 18, hair[2]); for (let x = CX - m.hrx; x <= CX + m.hrx; x += 3) b.vline(x, cy + 2, cy + 16, hair[1]); }
  }

  function sideFrame(P, f) {
    const b = R.buf(F, F);
    const m = metrics(P);
    const walking = f >= 0;
    const t = walking ? (f / NWALK) * Math.PI * 2 : 0;
    const s = Math.sin(t), c = Math.cos(t);
    const bob = walking ? (Math.abs(s) > 0.6 ? -1 : 0) : 0;
    const bodyW = Math.max(10, Math.round(m.tw * 0.85));
    const x0 = CX - Math.floor(bodyW / 2);
    const lw = m.lw;
    const stride = walking ? 5 : 0;
    const fx = Math.round(s * stride), bx = -fx;
    const liftF = walking ? Math.round(Math.max(0, c) * 2) : 0;
    const liftB = walking ? Math.round(Math.max(0, -c) * 2) : 0;
    const legTop = m.legTop + bob;
    const hair = P.hair, sk = P.skin;
    const hs = P.hairStyle;
    const cy = m.hcy + bob;
    if (hs === 'long') { b.rect(CX, cy - 2, m.hrx + 2, 17, hair[1]); }
    if (hs === 'ponytail') { b.rect(CX + m.hrx - 1, cy - 1, 4, 11, hair[2]); b.vline(CX + m.hrx + 2, cy, cy + 9, hair[1]); }
    if (hs === 'braid') { for (let k = 0; k < 4; k++) b.rect(CX + m.hrx - 3, cy + 4 + k * 3, 4, 3, k % 2 ? hair[1] : hair[3]); }
    const backArmX = CX - 2 + Math.round(-s * 3);
    shadeBox(b, backArmX, m.torsoTop + 1 + bob, m.aw, m.th - 4, P.outfit, { bias: -0.6 });
    b.rect(backArmX, m.torsoTop + bob + m.th - 3, m.aw, 3, sk[1]);
    sideLeg(b, CX - Math.floor(lw / 2) + bx, legTop, m.lh, lw, P, liftB, true);
    sideLeg(b, CX - Math.floor(lw / 2) + fx, legTop, m.lh, lw, P, liftF, false);
    for (let y = 0; y < m.th; y++) {
      const flare = y > m.th - 5 ? 1 : 0;
      for (let x = -flare; x < bodyW + flare; x++) {
        const nx = (x + 0.5) / bodyW * 2 - 1;
        const v = -0.8 * nx - 0.3 * (y / m.th) + 0.1;
        let col = v > 0.45 ? P.outfit[3] : v > -0.3 ? P.outfit[2] : P.outfit[1];
        if (y >= m.th - 1) col = P.outfit[0];
        b.set(x0 + x, m.torsoTop + bob + y, col);
      }
    }
    const by = m.torsoTop + bob + Math.floor(m.th * 0.62);
    b.hline(x0, x0 + bodyW - 1, by, P.belt[1]); b.hline(x0, x0 + bodyW - 1, by + 1, P.belt[2]); b.hline(x0, x0 + bodyW - 1, by + 2, P.belt[0]);
    b.rect(x0, by, 2, 3, P.belt[4]);
    if (P.scarfOn) {
      const sc = P.scarf;
      b.rect(x0 - 1, m.torsoTop + bob - 2, bodyW + 2, 4, sc[2]); b.hline(x0 - 1, x0 + bodyW, m.torsoTop + bob - 2, sc[3]);
      const flap = walking ? Math.round(c * 1.5) : 0;
      b.rect(x0 + bodyW - 2, m.torsoTop + bob + 1, 4, 7 + flap, sc[2]); b.vline(x0 + bodyW + 1, m.torsoTop + bob + 1, m.torsoTop + bob + 7 + flap, sc[1]);
    } else {
      b.rect(x0, m.torsoTop + bob - 2, bodyW, 3, P.scarf[2]); b.hline(x0, x0 + bodyW - 1, m.torsoTop + bob - 2, P.scarf[3]);
    }
    const frontArmX = CX - 2 + Math.round(s * 3);
    shadeBox(b, frontArmX, m.torsoTop + 1 + bob, m.aw, m.th - 4, P.outfit, { bias: 0.4 });
    b.vline(frontArmX + m.aw, m.torsoTop + 3 + bob, m.torsoTop + bob + m.th - 5, P.outfit[0]);
    b.rect(frontArmX, m.torsoTop + bob + m.th - 3, m.aw, 3, sk[2]); b.set(frontArmX, m.torsoTop + bob + m.th - 3, sk[3]);
    b.ellipse(CX - 0.5, cy + 1, m.hrx - 1, m.hry - 0.5, null, function (nx, ny) { const v = -0.6 * nx - 0.4 * ny; return v > 0.5 ? sk[3] : v > -0.45 ? sk[2] : sk[1]; });
    b.rect(CX - m.hrx + 1, cy + 3, 2, 3, sk[2]);
    b.set(CX - m.hrx + 1, cy + 3, sk[3]);
    b.rect(CX - 2, cy + m.hry - 1, 5, 3, sk[1]);
    sideHair(b, m, P, cy);
    const ey = cy + 2;
    if (P.extra.includes('mask')) { b.rect(CX - m.hrx + 1, ey - 1, 9, 5, '#2a2434'); b.set(CX - m.hrx + 4, ey + 1, P.eyes[1]); }
    else {
      const ex = CX - m.hrx + 4;
      b.hline(ex - 1, ex + 1, ey - 1, ink(hair[1], 0.45));
      b.set(ex, ey, P.eyes[0]); b.set(ex + 1, ey, P.eyes[0]);
      b.set(ex, ey + 1, '#ffffff'); b.set(ex + 1, ey + 1, P.eyes[1]);
      b.set(ex, ey + 2, P.eyes[1]); b.set(ex + 1, ey + 2, P.eyes[2]);
      b.set(ex - 1, ey + 4, A.mix(sk[2], '#ff6a6a', 0.35));
      if (P.extra.includes('glasses')) { b.rect(ex - 1, ey - 2, 4, 1, '#3a3a4a'); b.rect(ex - 1, ey + 3, 4, 1, '#3a3a4a'); b.vline(ex - 1, ey - 2, ey + 3, '#3a3a4a'); b.vline(ex + 2, ey - 2, ey + 3, '#3a3a4a'); b.hline(ex + 2, CX + 2, ey - 1, '#3a3a4a'); }
    }
    b.rect(CX + 1, cy + 1, 3, 4, sk[1]); b.set(CX + 2, cy + 2, sk[0]);
    if (P.extra.includes('beard')) { b.ellipse(CX - 2.5, cy + 7.5, 6, 4, null, function (nx, ny) { return ny < -0.4 ? null : nx < 0 ? hair[3] : hair[2]; }); }
    if (P.extra.includes('earring')) b.set(CX + 2, cy + 6, '#ffd25a');
    hatTop(b, m, P, cy, 'left');
    return finish(b);
  }

  function sideLeg(b, x, top, len, w, P, lift, back) {
    const bootH = Math.min(7, Math.floor(len * 0.42));
    const y1 = FY - lift;
    const ph = y1 - bootH - top;
    if (ph > 0) shadeBox(b, x, top, w, ph, P.outfit2, { bias: back ? -0.6 : 0.25 });
    shadeBox(b, x, y1 - bootH, w, bootH, P.boots, { bias: back ? -0.5 : 0.3 });
    b.rect(x - 2, y1 - 3, 3, 3, back ? P.boots[1] : P.boots[2]);
    b.hline(x - 2, x + w - 1, y1 - 1, P.boots[0]);
    b.hline(x, x + w - 1, y1 - bootH, P.boots[3]);
  }

  function sideHair(b, m, P, cy) {
    const hair = P.hair;
    const hs = P.hairStyle;
    const rx = m.hrx + 1, ry = m.hry + 0.5;
    if (hs === 'bald') {
      b.ellipse(CX - 0.5, cy - 1, m.hrx, m.hry - 1, null, function (nx, ny) { if (ny > 0.2) return null; return -0.6 * nx - 0.6 * ny > 0.3 ? P.skin[3] : P.skin[2]; });
      b.rect(CX + m.hrx - 4, cy + 1, 3, 3, hair[1]);
      return;
    }
    if (hs === 'hood') {
      const o = P.outfit2;
      b.ellipse(CX + 0.5, cy, rx + 1, ry + 1, null, function (nx, ny) { if (nx < -0.25 && ny > -0.35) return null; const v = -0.6 * nx - 0.6 * ny; return v > 0.4 ? o[3] : v > -0.4 ? o[2] : o[1]; });
      return;
    }
    b.ellipse(CX + 0.5, cy - 1.5, rx, ry, null, function (nx, ny, d, x, y) {
      if (nx < -0.2 && ny > -0.15 + 0.12 * Math.sin(y * 1.7)) return null;
      if (nx < 0.25 && ny > 0.3) return null;
      const v = -0.65 * nx - 0.6 * ny + 0.22 * Math.sin(x * 0.6 + y * 1.8);
      if (v > 0.6 && (x + y) % 3) return hair[4];
      return v > 0.2 ? hair[3] : v > -0.35 ? hair[2] : hair[1];
    });
    if (hs === 'messy' || hs === 'spiky') spikyTop(b, CX + 1.5, cy - 1.5, rx, ry, hair, hs === 'spiky' ? 6 : 5, hs === 'spiky' ? 4 : 2.5);
    if (hs === 'mohawk') for (let x = CX - 6; x < CX + 6; x++) b.vline(x, cy - ry - 4, cy - ry, hair[3]);
    b.vline(CX - m.hrx + 2, cy - 3, cy, hair[3]); b.vline(CX - m.hrx + 4, cy - 3, cy - 1, hair[2]);
    if (hs === 'bob' || hs === 'long') b.rect(CX + 3, cy, 6, hs === 'long' ? 14 : 7, hair[2]);
  }

  function finish(b) {
    b.outline(function (n) { return A.mix(n, INK, 0.66); });
    return b;
  }

  function frame(P, dir, f) {
    if (dir === 'down') return frontFrame(P, f, false);
    if (dir === 'up') return frontFrame(P, f, true);
    const s = sideFrame(P, f);
    return dir === 'right' ? s.flipX() : s;
  }

  A.walk64Frame = function (id, look, dir, f) { return frame(palette(id, look), dir, f); };

  A.walk64Sheet = function (id, look) {
    const P = palette(id, look);
    const mc = A.makeCanvas(F * (NWALK + 1), F * 4);
    DIRS.forEach(function (d, r) {
      mc.ctx.drawImage(frame(P, d, -1).toCanvas(), 0, r * F);
      for (let i = 0; i < NWALK; i++) mc.ctx.drawImage(frame(P, d, i).toCanvas(), (i + 1) * F, r * F);
    });
    return mc.canvas.toDataURL();
  };

  A.walk64Meta = { frame: [F, F], walk_frames: NWALK, idle_col: 0, walk_col: 1, rows: DIRS, fps: 10 };
})();
