(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const PAL = G.PAL;

  const S = 2;
  const SIZE = 64;
  const INK = '#120a20';

  const CLASS_WEAPON = { spellblade: 'sword', knight: 'sword', tank: 'shield', assassin: 'dagger', bruiser: 'hammer', mage: 'staff', ranger: 'bow', cleric: 'staff', summoner: 'staff', beast: 'fist' };

  const GEAR = {
    aren: { weapon: 'sword', scarf: '#c8343f', strap: '#6b4428', tunic: true, pants: '#4a3a32', boots: '#5a3a24', pendant: '#ff9a3a' },
    brann: { weapon: 'shield', armor: '#7d8698', mail: '#5a6070', tabard: '#8a2a2a', emblem: '#e0b44a', pants: '#3a3438', boots: '#3a2a22', beardLong: true },
    sef: { weapon: 'dagger', dual: true, scarf: '#5a3d6b', bareArms: true, vest: true, pants: '#262a36', boots: '#1e1a24', wraps: '#d8c8b0' },
    mira: { weapon: 'staff', robe: true, trim: '#3d5a8a', sash: '#7fd4ff', book: true },
    kael: { weapon: 'bow', coat: true, trim: '#d8b84a', pants: '#5a4a32', boots: '#4a3020', quiver: true, feather: '#efe8d8' },
    tova: { weapon: 'hammer', bareArms: true, apron: '#7a4a2a', top: '#34302e', pants: '#3a3434', boots: '#2a2220', wraps: '#c8a888' },
    lyra: { weapon: 'staff', dress: true, trim: '#6fb7d9', circlet: '#cfd8e8', sleeves: '#f4f8ff' },
    lyra_ash: { weapon: 'staff', dress: true, trim: '#ff7a59' },
    caelum: { weapon: 'staff', robe: true, trim: '#c4b5fd' },
    caelum_herald: { weapon: 'staff', robe: true, trim: '#ff6a3d', cape: '#2a2433' },
    edda: { weapon: 'staff', dress: true, apronFront: '#f2eee4' },
    oswin: { weapon: 'hammer', apron: '#5b3a24', top: '#6a5040', bareArms: false },
    varrick: { weapon: 'sword', armor: '#5a1a1e', cape: '#6a0d12', tabard: '#8b0000', emblem: '#ffd700' },
    vulto: { weapon: 'staff', robe: true },
    eco: { weapon: 'staff', robe: true },
    zeferina: { weapon: 'staff', dress: true },
    guarda: { weapon: 'sword', armor: '#8a8a96', tabard: '#9b1c1c' },
    cavaleiro_aldren: { weapon: 'sword', armor: '#a8b0c0', tabard: '#2e5e3a' },
    marinheiro: { weapon: 'sword' }
  };

  function ang(a) {
    const r = a * Math.PI / 180;
    return [-Math.sin(r), Math.cos(r)];
  }

  function has(L, x) { return (L.extra || []).indexOf(x) >= 0; }

  function rig(pose, frame, weapon) {
    const f = frame | 0;
    const r = {
      lean: 0, drop: 0, tilt: 0, sh: 0,
      nU: 22, nF: 70, fU: -14, fF: 20,
      nT: 10, nS: -2, fT: -12, fS: -6,
      w: 28, face: 'neutral', glow: 0, wave: f % 4, stance: 1
    };
    if (pose === 'idle') {
      const br = [0, 0.5, 1, 0.5][f % 4];
      r.drop = br;
      r.sh = br * 0.6;
      r.nF = 70 + br * 6;
      r.fF = 20 + br * 4;
      r.w = 28 + br * 3;
      if (weapon === 'staff') { r.nU = 30; r.nF = 62; r.w = 14 + br * 2; }
      if (weapon === 'bow') { r.nU = 18; r.nF = 30; r.w = 0; }
      if (weapon === 'hammer') { r.nU = 50; r.nF = 140; r.w = -38 + br * 2; }
      if (weapon === 'dagger') { r.nU = 40; r.nF = 90; r.w = 60; r.fU = 10; r.fF = 70; }
      if (weapon === 'shield') { r.nU = 30; r.nF = 80; }
      r.face = 'neutral';
    } else if (pose === 'attack') {
      const st = Math.min(f, 4) % 5 > 2 ? 2 : f % 3;
      if (st === 0) Object.assign(r, { lean: 4, drop: 2, nU: 150, nF: 175, fU: -40, fF: -20, nT: 36, nS: 6, fT: -30, fS: -18, w: 200, face: 'angry' });
      else if (st === 1) Object.assign(r, { lean: -5, drop: 3, nU: 95, nF: 90, fU: -50, fF: -35, nT: 42, nS: 8, fT: -34, fS: -22, w: 92, face: 'shout' });
      else Object.assign(r, { lean: -4, drop: 2, nU: 45, nF: 20, fU: -40, fF: -20, nT: 30, nS: 4, fT: -26, fS: -14, w: 10, face: 'angry' });
      if (weapon === 'bow') Object.assign(r, { lean: st === 0 ? 1 : -1, drop: 1, nU: 90, nF: 90, fU: 78, fF: st === 0 ? 30 : 60, w: 0, nT: 14, nS: 0, fT: -14, fS: -6 });
      if (weapon === 'staff') Object.assign(r, st === 0 ? { nU: 150, nF: 170, w: -30 } : st === 1 ? { nU: 95, nF: 100, w: 90 } : { nU: 60, nF: 50, w: 140 });
      if (weapon === 'hammer') Object.assign(r, st === 0 ? { nU: 165, nF: 190, w: -60, lean: 5 } : st === 1 ? { nU: 100, nF: 85, w: 90 } : { nU: 45, nF: 20, w: 150, lean: -6, drop: 4 });
      if (weapon === 'dagger') Object.assign(r, st === 0 ? { fU: 120, fF: 150, w: 160 } : st === 1 ? { nU: 92, nF: 92, w: 92, fU: 60, fF: 80 } : { nU: 70, nF: 40, w: 30, fU: 100, fF: 100 });
      if (weapon === 'fist') Object.assign(r, st === 1 ? { nU: 92, nF: 90 } : {});
      if (f === 3) Object.assign(r, { lean: -7, drop: 3, nU: r.nU - 18, nF: r.nF - 24, w: r.w - 22, fU: r.fU - 8, nT: r.nT + 6, fT: r.fT - 4, face: 'shout' });
      if (f === 4) {
        const idle = rig('idle', 1, weapon);
        Object.assign(r, idle, { lean: -2, drop: 2, nT: 18, nS: 2, fT: -18, fS: -10, face: 'determined' });
      }
    } else if (pose === 'cast') {
      Object.assign(r, { lean: 1, nU: 128 + (f % 2) * 6, nF: 150 + (f % 2) * 6, fU: 70, fF: 100, w: 175, face: 'focus', glow: 1 + (f % 2) });
      if (weapon === 'bow') r.w = 0;
      if (weapon === 'staff') Object.assign(r, { nU: 150, nF: 170, w: 0 });
      if (weapon === 'hammer') Object.assign(r, { nU: 150, nF: 170, w: 0 });
    } else if (pose === 'hurt') {
      Object.assign(r, { lean: 5, drop: 2, tilt: 1, nU: -25, nF: 15, fU: -45, fF: -10, nT: 20, nS: 26, fT: -8, fS: 8, w: -25, face: 'hurt' });
    } else if (pose === 'guard') {
      Object.assign(r, { lean: 2, drop: 3, nU: 60, nF: 150, fU: 30, fF: 70, nT: 28, nS: 4, fT: -24, fS: -12, w: 165, face: 'determined' });
      if (weapon === 'bow') Object.assign(r, { nU: 70, nF: 160, w: 90 });
      if (weapon === 'staff' || weapon === 'hammer') Object.assign(r, { nU: 70, nF: 150, w: 75 });
    } else if (pose === 'victory') {
      Object.assign(r, { lean: -1, drop: f % 2 ? 0 : 1, nU: 172, nF: 178, fU: -30, fF: 40, nT: 8, nS: -2, fT: -10, fS: -4, w: 180, face: 'happy' });
      if (weapon === 'bow') Object.assign(r, { nU: 165, nF: 175, w: 0 });
      if (weapon === 'hammer' || weapon === 'staff') Object.assign(r, { nU: 165, nF: 170, w: 0 });
    } else if (pose === 'dead') {
      Object.assign(r, { lean: 1, drop: 0, tilt: 1, nU: 10, nF: 14, fU: -6, fF: -2, nT: 7, nS: 3, fT: -5, fS: -1, w: 0, face: 'dead' });
    }
    return r;
  }

  function steelRamp() { return '#c8d2e6'; }

  function drawWeapon(P, type, hx, hy, w, L, g, glow, back) {
    const d = ang(180 - w);
    const px = [-d[1], d[0]];
    if (type === 'sword' || type === 'dagger') {
      const len = type === 'sword' ? 19 : 10;
      const wid = type === 'sword' ? 1.35 : 1.0;
      const gx = hx + d[0] * 1.6;
      const gy = hy + d[1] * 1.6;
      P.cap(hx - d[0] * 2.6, hy - d[1] * 2.6, hx + d[0] * 1.2, hy + d[1] * 1.2, 0.9, 0.9, '#5a3a24');
      P.ell(hx - d[0] * 3, hy - d[1] * 3, 1.1, 1.1, g.pommel || PAL.gold);
      const tip = [gx + d[0] * len, gy + d[1] * len];
      P.poly([gx + px[0] * wid, gy + px[1] * wid, tip[0] + px[0] * 0.2, tip[1] + px[1] * 0.2, tip[0] + d[0] * 1.8, tip[1] + d[1] * 1.8, tip[0] - px[0] * 0.2, tip[1] - px[1] * 0.2, gx - px[0] * wid, gy - px[1] * wid], back ? '#a8b2c8' : steelRamp(), { gx: -0.8, gy: -0.6, base: 0.62 });
      P.line(gx + d[0] * 1.5, gy + d[1] * 1.5, tip[0] - d[0] * 1.5, tip[1] - d[1] * 1.5, glow ? '#ffffff' : '#eef4ff');
      P.cap(gx - px[0] * 3, gy - px[1] * 3, gx + px[0] * 3, gy + px[1] * 3, 0.8, 0.8, type === 'sword' ? PAL.gold : '#8a8aa0');
      if (glow) {
        P.ell(tip[0], tip[1], 1.8, 1.8, '#ffffff', 'flat');
        P.ell(tip[0], tip[1], 1.1, 1.1, PAL.cyan, 'flat');
      }
    } else if (type === 'staff') {
      const top = [hx + d[0] * 22, hy + d[1] * 22];
      P.cap(hx - d[0] * 12, hy - d[1] * 12, top[0], top[1], 1.0, 0.9, '#8a5a32', { bias: 0.05 });
      P.cap(hx - d[0] * 1.5, hy - d[1] * 1.5, hx + d[0] * 1.5, hy + d[1] * 1.5, 1.2, 1.2, g.trim || L.accent);
      P.poly([top[0] - px[0] * 2.4, top[1] - px[1] * 2.4, top[0] + d[0] * 2 - px[0] * 3.2, top[1] + d[1] * 2 - px[1] * 3.2, top[0] + d[0] * 5, top[1] + d[1] * 5, top[0] + d[0] * 2 + px[0] * 3.2, top[1] + d[1] * 2 + px[1] * 3.2, top[0] + px[0] * 2.4, top[1] + px[1] * 2.4], PAL.gold, { gx: -0.6, gy: -0.6 });
      const oc = [top[0] + d[0] * 2.6, top[1] + d[1] * 2.6];
      P.ell(oc[0], oc[1], 2.1, 2.1, g.orb || L.accent, { bias: 0.25 });
      P.dot(oc[0] - 0.8, oc[1] - 0.8, '#ffffff');
      if (glow) {
        P.ell(oc[0], oc[1], 3.4, 3.4, A.mix(g.orb || L.accent, '#ffffff', 0.5), 'flat');
        P.ell(oc[0], oc[1], 2.2, 2.2, '#ffffff', 'flat');
      }
    } else if (type === 'bow') {
      for (let i = -12; i <= 12; i++) {
        const t = i / 12;
        const bx = hx - 2.5 + t * t * 4;
        P.ell(bx, hy + i, 0.9, 0.8, i > -3 && i < 3 ? '#4a2a18' : '#9a6a3a', 'flat');
      }
      P.ell(hx - 2.5, hy, 1.3, 1.6, '#4a2a18', 'flat');
      P.line(hx + 1.5, hy - 12, hx + 1.5, hy + 12, '#f0e8d8');
    } else if (type === 'hammer') {
      const head = [hx + d[0] * 15, hy + d[1] * 15];
      P.cap(hx - d[0] * 4, hy - d[1] * 4, head[0], head[1], 1.0, 1.0, '#7a5232', { bias: 0.05 });
      const a = [head[0] - px[0] * 5, head[1] - px[1] * 5];
      const b = [head[0] + px[0] * 4, head[1] + px[1] * 4];
      P.cap(a[0], a[1], b[0], b[1], 2.9, 2.6, '#6a7082', { bias: -0.05 });
      P.cap(a[0] - px[0] * 0.4, a[1] - px[1] * 0.4, a[0] + px[0] * 0.6, a[1] + px[1] * 0.6, 3.1, 3.1, '#8a90a2', { bias: -0.02 });
      P.line(head[0] - px[0] * 3 - d[0] * 2.4, head[1] - px[1] * 3 - d[1] * 2.4, head[0] + px[0] * 3 - d[0] * 2.4, head[1] + px[1] * 3 - d[1] * 2.4, '#5a6072');
      if (glow) P.ell(head[0], head[1], 4.5, 4.5, A.mix(L.accent, '#ffffff', 0.4), 'flat');
    } else if (type === 'fist') {
      P.ell(hx, hy, 2.6, 2.4, '#8a8aa8', { bias: 0.1 });
    }
  }

  function drawShield(P, x, y, L, g) {
    const c1 = g.shieldRim || '#c8ccd8';
    const c2 = g.tabard || L.outfit2;
    P.poly([x - 6.5, y - 8, x + 5, y - 8.5, x + 5.5, y + 2, x - 0.5, y + 10, x - 6.5, y + 2.5], c1, { gx: -0.8, gy: -0.6, base: 0.6 });
    P.poly([x - 5, y - 6.5, x + 3.8, y - 7, x + 4.2, y + 1.6, x - 0.5, y + 8, x - 5, y + 2], c2, { gx: -0.8, gy: -0.6 });
    P.poly([x - 1.6, y - 4.5, x + 0.8, y - 4.5, x + 0.6, y + 4, x - 1.4, y + 4], g.emblem || L.accent, { gx: -0.5, gy: -0.5 });
    P.poly([x - 4, y - 1.2, x + 3, y - 1.2, x + 3, y + 0.6, x - 4, y + 0.6], g.emblem || L.accent, { gx: -0.5, gy: -0.5 });
    P.line(x - 5.5, y - 7.5, x + 4, y - 8, '#ffffff');
  }

  function eye(P, ex, ey, L, face, small, look) {
    const x = Math.round(ex * P.s);
    const y = Math.round(ey * P.s);
    const ink = A.pack(INK);
    const iris = A.pack(L.eyes);
    const irisD = A.pack(A.shade(L.eyes, -0.45));
    const irisL = A.pack(A.shade(L.eyes, 0.35));
    const white = A.pack('#fbf8ff');
    const w = small ? 3 : 4;
    const set = function (dx, dy, c) { P.set(x + dx, y + dy, c); };
    if (face === 'hurt' || face === 'dead') {
      for (let i = 0; i < w; i++) set(i, 1 + (i === 0 || i === w - 1 ? 0 : 1), ink);
      if (!small) { set(0, 0, ink); set(w - 1, 0, ink); }
      return;
    }
    if (face === 'happy') {
      for (let i = 0; i < w; i++) set(i, (i === 0 || i === w - 1) ? 2 : 1, ink);
      return;
    }
    const top = face === 'angry' || face === 'shout' ? 1 : 0;
    for (let i = -1; i < w; i++) set(i, top - (i === -1 ? -1 : 0), ink);
    for (let j = 1 - (top ? 0 : 0); j <= 4; j++) {
      for (let i = 0; i < w; i++) {
        if (j < 1 + top) continue;
        let c = iris;
        if (j === 4) c = i === 0 || i === w - 1 ? 0 : irisD;
        else if (j >= 3) c = irisL;
        if (!small && i === w - 1 && j < 4) c = white;
        if (c) set(i, j, c);
      }
    }
    const pdx = small ? 1 : 1 + (look || 0);
    set(pdx, 2 + top, irisD);
    set(pdx, 3, irisD);
    set(0, 1 + top, A.pack('#ffffff'));
    if (!small) set(1, 1 + top, ink);
  }

  function hairColor(L) { return L.hairStyle === 'hood' ? L.outfit2 : L.hair; }

  function hairBack(P, L, hx, hy, r) {
    const s = L.hairStyle;
    const hc = hairColor(L);
    const sway = r.wave % 2;
    if (s === 'long') {
      P.poly([hx - 1, hy - 6, hx + 7.5, hy - 4, hx + 9, hy + 6, hx + 9.5 + sway * 0.6, hy + 20, hx + 6, hy + 23, hx + 2, hy + 18, hx, hy + 6], hc, { gx: -0.7, gy: -0.3 });
      P.line(hx + 5, hy + 2, hx + 7, hy + 19, A.shade(hc, -0.25));
      P.line(hx + 3, hy + 4, hx + 4, hy + 16, A.shade(hc, 0.2));
    } else if (s === 'bob') {
      P.poly([hx - 1, hy - 6, hx + 7.5, hy - 4, hx + 8, hy + 4, hx + 6.5, hy + 8, hx + 1, hy + 7, hx - 1, hy + 2], hc, { gx: -0.7, gy: -0.4 });
    } else if (s === 'ponytail') {
      P.cap(hx + 6, hy - 4, hx + 10.5, hy + 0, 2.6, 2.4, hc, { bias: -0.05 });
      P.cap(hx + 10.5, hy + 0, hx + 11 + sway * 0.7, hy + 10, 2.4, 1.1, hc, { bias: -0.1 });
      P.cap(hx + 11 + sway * 0.7, hy + 10, hx + 9.5 + sway, hy + 14, 1.2, 0.4, hc, { bias: -0.15 });
    } else if (s === 'braid') {
      for (let i = 0; i < 7; i++) P.ell(hx + 6.5 + (i % 2) * 0.7, hy + 2 + i * 2.4, 2.2 - i * 0.12, 1.6, hc, { bias: -0.05 });
      P.ell(hx + 7, hy + 19, 1.4, 1.2, L.accent);
    } else if (s === 'hood') {
      P.poly([hx - 2, hy - 7, hx + 8, hy - 6, hx + 10, hy + 5, hx + 8, hy + 11, hx + 1, hy + 9], hc, { gx: -0.7, gy: -0.4 });
    }
  }

  function hoodFront(P, L, hx, hy) {
    const hc = hairColor(L);
    P.ell(hx + 1, hy - 1, 8.4, 8.6, hc, { bias: 0.02 });
    P.poly([hx - 8.4, hy - 5, hx - 2, hy - 7.5, hx + 1, hy - 2, hx - 1, hy + 9, hx - 7, hy + 9], hc, { gx: -0.5, gy: -0.6, base: 0.45 });
    P.ell(hx - 3.6, hy + 1.6, 4.4, 6, L.skin, { bias: 0.04 });
    P.ell(hx - 6.2, hy + 1.4, 1.2, 1.4, L.skin, { bias: 0.1 });
    P.line(hx - 7.8, hy - 4.6, hx - 2.5, hy - 7, A.shade(hc, 0.35));
    if (L.hair && L.hair !== hc) P.cap(hx - 1, hy - 4.8, hx - 6.6, hy - 3.2, 1.3, 0.8, L.hair);
  }

  function hairFront(P, L, hx, hy, r) {
    const s = L.hairStyle;
    const hc = hairColor(L);
    const hl = A.shade(hc, 0.45);
    const dk = A.shade(hc, -0.3);
    if (s === 'bald') {
      P.ell(hx - 1.5, hy - 5, 2.2, 1.2, A.shade(L.skin, 0.4), 'flat');
      P.dot(hx - 2.5, hy - 5.4, '#ffffff');
      return;
    }
    if (s === 'hood') return;
    if (s === 'mohawk') {
      P.fill(hx - 7, hy - 7, hx + 7, hy + 2, function (lx, ly, px, py) {
        const nx = (lx - hx) / 6.8;
        const ny = (ly - hy + 0.5) / 7;
        if (nx * nx + ny * ny > 1 || ly > hy - 1.5 || lx < hx - 5.5) return 0;
        return A.bayer(px, py) < 0.45 ? A.pack(A.mix(L.skin, hc, 0.5)) : 0;
      });
      const spikes = [[-5, -6, -8.5, -10.5], [-2.5, -7.5, -4.5, -13], [0.5, -7.5, 0.5, -14], [3.5, -6.5, 5.5, -13], [6, -4.5, 9.5, -9.5], [7, -1.5, 10.5, -3.5]];
      spikes.forEach(function (k, i) {
        P.cap(hx + k[0], hy + k[1], hx + k[2] + (r.wave % 2) * 0.3, hy + k[3], 2.2, 0.5, hc, { bias: -0.04 });
        P.line(hx + k[0], hy + k[1] - 0.5, hx + (k[0] + k[2]) / 2, hy + (k[1] + k[3]) / 2, i % 2 ? hl : A.shade(hc, 0.25));
      });
      return;
    }
    P.fill(hx - 9, hy - 10, hx + 9, hy + 6, function (lx, ly, px, py) {
      const nx = (lx - hx - 0.8) / 7.6;
      const ny = (ly - hy + 1.6) / 7.2;
      const d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (lx < hx + 1.2 && ly > hy - 2.8 + Math.max(0, lx - hx + 4) * 0.25) return 0;
      if (lx >= hx + 1.2 && ly > hy + 3 && s === 'short') return 0;
      if (lx >= hx + 1.2 && ly > hy + 5) return 0;
      const ramp = A.rampP(hc);
      return P.pick(ramp, P.lit(nx, ny, Math.sqrt(Math.max(0, 1 - d))) - 0.08, px, py);
    });
    const lock = function (x0, y0, x1, y1, r0) { P.cap(hx + x0, hy + y0, hx + x1, hy + y1, r0, 0.45, hc, { bias: -0.06 }); };
    if (s === 'messy' || s === 'hero') {
      P.ell(hx + 1.6, hy - 4.6, 7.4, 4.6, hc, { bias: -0.02 });
      lock(-1, -6.5, -8, -2.4, 2.4);
      lock(1.5, -7, -4.6, -2.6, 2.2);
      lock(3.5, -6.5, 0.6, -3.0, 1.8);
      lock(-2, -8, -6.5, -9.5, 1.9);
      lock(3, -8.5, 7.5, -10.5, 2.0);
      lock(5, -6, 11.5, -6.5, 2.4);
      lock(6, -3, 11.5, -1.2, 2.0);
      lock(5.5, 0.5, 9.4, 4.5, 1.6);
      P.line(hx - 4.5, hy - 7, hx + 1.5, hy - 8.8, hl);
      P.line(hx - 6.8, hy - 3.6, hx - 3.8, hy - 5.6, hl);
      P.line(hx + 4, hy - 7.6, hx + 9, hy - 7, hl);
    } else if (s === 'spiky') {
      lock(-4, -4, -8, 0.5, 2.0);
      lock(-1, -5, -3, 1, 1.8);
      for (let i = 0; i < 5; i++) lock(-4 + i * 3, -6, -3 + i * 3.6, -14 + Math.abs(i - 2) * 1.5, 2.3);
      P.line(hx - 2, hy - 8, hx + 2, hy - 10, hl);
    } else if (s === 'bob' || s === 'long' || s === 'braid' || s === 'ponytail' || s === 'short') {
      const dense = s === 'short' ? 0 : 0.6;
      lock(-2, -5.5, -8, -2.4 + dense, 2.4);
      lock(0.5, -6, -4.6, -2.8 + dense, 2.1);
      lock(3, -6, 1, -3, 1.8);
      if (s === 'bob' || s === 'long') lock(-6.8, -3, -8.6, 5 + (s === 'long' ? 3 : 0), 1.8);
      if (s === 'braid') lock(-6, -3, -8, 4, 1.4);
      P.line(hx - 4, hy - 6.5, hx + 2, hy - 8, hl);
      P.line(hx - 7, hy - 2.5, hx - 4.5, hy - 5, hl);
    }
    P.line(hx + 5, hy - 4, hx + 6, hy + 2, dk);
  }

  function head(P, L, g, hx, hy, r, isEnemy) {
    const sk = L.skin;
    const face = r.face;
    hairBack(P, L, hx, hy, r);
    P.ell(hx + 0.4, hy - 0.4, 6.8, 7, sk, { bias: 0.04 });
    P.ell(hx - 2.6, hy + 3.4, 4.2, 3.4, sk, { bias: 0.06 });
    P.ell(hx - 6.2, hy + 1.4, 1.2, 1.4, sk, { bias: 0.1 });
    P.ell(hx + 3, hy + 1.2, 1.4, 2, A.shade(sk, -0.08), { bias: -0.05 });
    P.dot(hx + 3, hy + 1.4, A.shade(sk, -0.45));
    if (L.hairStyle === 'hood') hoodFront(P, L, hx, hy);
    if (has(L, 'ears')) P.poly([hx + 1, hy - 2, hx + 7, hy - 9, hx + 3.5, hy + 1], sk);
    const blush = A.mix(sk, '#ff6a7a', 0.35);
    const ex = hx - 3.4;
    const ey = hy - 1.2;
    const fx = hx - 7.0;
    eye(P, ex, ey, L, face === 'dead' ? 'hurt' : face, false, face === 'focus' ? -1 : 0);
    eye(P, fx, ey + 0.2, L, face === 'dead' ? 'hurt' : face, true, 0);
    const brow = A.pack(A.shade(L.hairStyle === 'bald' ? '#6a3a22' : (L.hairStyle === 'hood' ? '#4a4048' : L.hair), -0.5));
    const bx = Math.round(ex * P.s);
    const by = Math.round(ey * P.s) - 2;
    const fbx = Math.round(fx * P.s);
    const bset = function (dx, dy) { P.set(bx + dx, by + dy, brow); };
    const fset = function (dx, dy) { P.set(fbx + dx, by + dy, brow); };
    if (face === 'angry' || face === 'shout' || face === 'determined' || face === 'focus') {
      bset(-1, -1); bset(0, 0); bset(1, 0); bset(2, 1); bset(3, 1); bset(-2, -1);
      fset(0, 0); fset(1, 1); fset(2, 1);
    } else if (face === 'hurt' || face === 'dead') {
      bset(-1, 1); bset(0, 0); bset(1, 0); bset(2, -1); bset(3, -1);
      fset(0, -1); fset(1, 0); fset(2, 0);
    } else {
      bset(-1, 0); bset(0, -1); bset(1, -1); bset(2, -1); bset(3, -1); bset(4, 0);
      fset(0, 0); fset(1, -1); fset(2, -1);
    }
    const mx = Math.round((hx - 5.6) * P.s);
    const my = Math.round((hy + 4.6) * P.s);
    const lip = A.pack(A.shade(sk, -0.5));
    const mouthD = A.pack('#5a1a2a');
    const tongue = A.pack('#d4607a');
    const teeth = A.pack('#fbf8ff');
    if (face === 'shout' || face === 'hurt') {
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) P.set(mx + i, my + j - 1, mouthD);
      P.set(mx + 1, my + 1, tongue); P.set(mx + 2, my + 1, tongue);
      P.set(mx, my - 1, teeth); P.set(mx + 1, my - 1, teeth); P.set(mx + 2, my - 1, teeth);
    } else if (face === 'happy') {
      P.set(mx - 1, my - 1, lip);
      for (let i = 0; i < 4; i++) P.set(mx + i, my, mouthD);
      P.set(mx + 1, my + 1, tongue); P.set(mx + 2, my + 1, mouthD);
      P.set(mx, my - 1, teeth); P.set(mx + 1, my - 1, teeth);
      P.set(mx + 4, my - 1, lip);
      P.set(Math.round((hx - 2.6) * P.s), Math.round((hy + 2.6) * P.s), A.pack(blush));
      P.set(Math.round((hx - 2.6) * P.s) + 1, Math.round((hy + 2.6) * P.s), A.pack(blush));
    } else if (face === 'angry' || face === 'determined') {
      for (let i = 0; i < 3; i++) P.set(mx + i, my, lip);
      P.set(mx + 3, my + 1, lip);
    } else {
      for (let i = 0; i < 3; i++) P.set(mx + i, my, lip);
      P.set(mx - 1, my - 1, lip);
    }
    P.set(Math.round((hx - 7.4) * P.s), Math.round((hy + 2.4) * P.s), A.pack(A.shade(sk, -0.3)));
    P.set(Math.round((hx - 7.4) * P.s) + 1, Math.round((hy + 2.4) * P.s), A.pack(A.shade(sk, -0.15)));
    if (has(L, 'freckles')) {
      const fc = A.pack(A.shade(sk, -0.25));
      P.set(Math.round((hx - 5) * P.s), Math.round((hy + 1.9) * P.s), fc);
      P.set(Math.round((hx - 4) * P.s), Math.round((hy + 2.3) * P.s), fc);
      P.set(Math.round((hx - 2) * P.s), Math.round((hy + 2.1) * P.s), fc);
    }
    if (has(L, 'beard')) {
      const hc = L.hair;
      if (g.beardLong) {
        P.poly([hx - 8, hy + 2.6, hx - 5.6, hy + 2.2, hx - 3.6, hy + 3.4, hx - 1, hy + 2, hx + 2.2, hy - 0.5, hx + 2.6, hy + 4.4, hx + 0.6, hy + 9, hx - 1.5, hy + 14, hx - 3.5, hy + 17, hx - 5, hy + 13, hx - 7.6, hy + 8], hc, { gx: -0.6, gy: -0.2 });
        P.line(hx - 3, hy + 5, hx - 3.4, hy + 15, A.shade(hc, -0.3));
        P.line(hx - 6, hy + 4, hx - 6, hy + 10, A.shade(hc, 0.3));
        P.line(hx + 0.5, hy + 3, hx - 0.5, hy + 10, A.shade(hc, -0.2));
        P.ell(hx - 3.4, hy + 16.4, 1.4, 1.1, L.accent);
      } else {
        P.poly([hx - 7.6, hy + 2.6, hx + 2.6, hy + 0.5, hx + 2.6, hy + 4.5, hx - 1, hy + 8.5, hx - 5, hy + 8.6, hx - 7.4, hy + 6], hc, { gx: -0.6, gy: -0.3 });
        P.line(hx - 6, hy + 5, hx - 3, hy + 7.5, A.shade(hc, 0.25));
      }
      P.cap(hx - 7.4, hy + 3.4, hx - 3, hy + 3.4, 0.9, 0.9, A.shade(hc, 0.05));
      for (let i = 0; i < 3; i++) P.set(mx + i, my, A.pack(A.shade(hc, -0.55)));
    }
    if (has(L, 'mask')) P.poly([hx - 8, hy + 2, hx + 2.4, hy + 1, hx + 2.4, hy + 7, hx - 3, hy + 8.6, hx - 7.6, hy + 6], L.outfit2, { gx: -0.5, gy: -0.6 });
    if (has(L, 'scar')) P.line(hx - 3.2, hy - 3.6, hx - 1.4, hy + 1.6, A.shade(sk, -0.35));
    if (has(L, 'earring')) P.ell(hx + 3.1, hy + 4, 0.8, 0.9, PAL.gold, 'flat');
    hairFront(P, L, hx, hy, r);
    if (has(L, 'glasses')) {
      const gc = '#2b2b3a';
      P.fill(ex - 1.4, ey - 1.2, ex + 3.4, ey + 3.4, function (lx, ly) {
        const nx = (lx - ex - 1) / 2.3;
        const ny = (ly - ey - 1.1) / 2.2;
        const d = nx * nx + ny * ny;
        return d <= 1 && d > 0.55 ? A.pack(gc) : 0;
      });
      P.line(ex + 3.3, ey + 0.6, hx + 2.8, hy - 0.4, gc);
      P.dot(ex - 0.4, ey - 0.2, '#e8f4ff');
    }
    if (has(L, 'eyepatch')) {
      P.ell(ex + 2 / P.s, ey + 2.5 / P.s, 3.4 / P.s, 3.2 / P.s, INK, 'flat');
      P.line(ex + 3 / P.s, ey, hx + 6, hy - 5, INK);
    }
    if (has(L, 'horns')) {
      P.cap(hx - 1, hy - 6, hx - 5, hy - 13, 1.8, 0.5, '#e8dcc0');
      P.cap(hx + 4, hy - 5, hx + 8, hy - 12, 1.6, 0.4, '#d8ccb0');
    }
    if (has(L, 'crown')) {
      P.poly([hx - 5, hy - 6, hx + 5, hy - 7, hx + 5, hy - 11, hx + 3, hy - 9, hx + 1, hy - 12.5, hx - 1, hy - 9, hx - 3, hy - 11.5, hx - 5, hy - 9], PAL.gold, { gx: -0.5, gy: -0.6 });
      P.dot(hx, hy - 8.5, PAL.rose);
    }
    if (g.circlet) {
      P.line(hx - 6.5, hy - 4.5, hx + 6, hy - 6, g.circlet);
      P.ell(hx - 5.5, hy - 4.2, 0.9, 1.1, L.accent, 'flat');
    }
    if (has(L, 'hat')) {
      const hcol = L.outfit2 === L.outfit ? A.shade(L.outfit, -0.2) : L.outfit;
      const top = g.hatColor || hcol;
      P.cap(hx - 10, hy - 4.6, hx + 10, hy - 6.4, 1.3, 1.1, A.shade(top, -0.1));
      P.poly([hx - 5.5, hy - 5.5, hx + 6.5, hy - 6.5, hx + 5, hy - 12, hx + 9, hy - 16, hx - 2.5, hy - 12.5], top, { gx: -0.6, gy: -0.6 });
      P.poly([hx - 5.5, hy - 7.6, hx + 6.4, hy - 8.6, hx + 6.4, hy - 6.8, hx - 5.5, hy - 5.8], g.trim || L.accent);
      if (g.feather) P.cap(hx + 4, hy - 9, hx + 12, hy - 16, 1.4, 0.4, g.feather);
    }
  }

  function humanHD(id, L, pose, frame, gear, isEnemy) {
    const g = gear || {};
    const space = g.space || 1;
    const tall = g.tall || 1;
    const scale = (g.scale || 1) * S / space;
    const P = A.painter(SIZE * (g.scale || 1) * S, SIZE * (g.scale || 1) * S, scale);
    P.dither = false;
    P.setLight(-0.55, -0.7, 0.5);
    const weapon = g.weapon || 'sword';
    const r = rig(pose, frame, weapon);
    const build = L.build;
    const small = build === 'small';
    const broad = build === 'broad';
    const slim = build === 'slim';
    const old = build === 'old';
    const tw = broad ? 12.5 : slim ? 8.6 : small ? 8 : 10;
    const limbR = broad ? 2.7 : slim ? 1.9 : 2.2;
    const legLen = (small ? 7.5 : 10.2) * tall;
    const torsoLen = (small ? 10.5 : 13.5) * Math.sqrt(tall);
    const groundY = SIZE * space - 2;
    const hipY = groundY - legLen * 2 + r.drop;
    const hipX = 34 + (space - 1) * SIZE * 0.5;
    const lean = r.lean + (old ? 2 : 0);
    const neckY = hipY - torsoLen + r.sh * 0.4;
    const neckX = hipX - lean;
    const hx = neckX - 1.5 - lean * 0.25;
    const hy = neckY - 7.6 + r.tilt;
    const sk = L.skin;
    const robe = g.robe || g.dress;
    const pants = g.pants || A.mix(L.outfit2, INK, 0.35);
    const boots = g.boots || A.mix(L.outfit2, '#2a1a18', 0.6);
    const sleeve = g.bareArms ? sk : (g.coat ? L.outfit : g.mail || L.outfit);
    const shN = [neckX - 1.5, neckY + 2.4];
    const shF = [neckX + 3, neckY + 1.8];

    function arm(sh, aU, aF, bias) {
      const u = ang(aU);
      const ak = Math.pow(tall, 0.7);
      const e = [sh[0] + u[0] * 7.4 * ak, sh[1] + u[1] * 7.4 * ak];
      const f = ang(aF);
      const hnd = [e[0] + f[0] * 6.6 * ak, e[1] + f[1] * 6.6 * ak];
      P.cap(sh[0], sh[1], e[0], e[1], limbR + 0.5, limbR, sleeve, { bias: bias });
      P.cap(e[0], e[1], hnd[0], hnd[1], limbR, limbR - 0.3, g.bareArms ? sk : sleeve, { bias: bias });
      if (g.wraps) P.cap(e[0] + f[0] * 3.5, e[1] + f[1] * 3.5, e[0] + f[0] * 5.4, e[1] + f[1] * 5.4, limbR + 0.1, limbR + 0.1, g.wraps, { bias: bias });
      else if (!g.bareArms && !g.armor) P.cap(e[0] + f[0] * 4.6, e[1] + f[1] * 4.6, e[0] + f[0] * 5.4, e[1] + f[1] * 5.4, limbR + 0.35, limbR + 0.35, g.trim || A.shade(L.outfit, -0.25), { bias: bias });
      if (g.armor) P.ell(sh[0], sh[1] + 0.5, limbR + 1.6, limbR + 1.2, g.armor, { bias: bias - 0.04 });
      P.ell(hnd[0], hnd[1], 1.9, 1.9, g.armor ? A.shade(g.armor, -0.1) : sk, { bias: bias });
      return hnd;
    }

    function leg(aT, aS, bias) {
      const t = ang(aT);
      const k = [hipX + t[0] * legLen, hipY + t[1] * legLen];
      const s = ang(aS);
      const a = [k[0] + s[0] * legLen, k[1] + s[1] * legLen];
      const ay = Math.min(a[1], groundY);
      P.cap(hipX, hipY, k[0], k[1], limbR + 1.1, limbR + 0.4, pants, { bias: bias });
      P.cap(k[0], k[1], a[0], ay - 1, limbR + 0.4, limbR, pants, { bias: bias });
      P.cap(k[0] + s[0] * 4, k[1] + s[1] * 4, a[0], ay - 1.5, limbR + 0.8, limbR + 0.5, boots, { bias: bias });
      P.ell(a[0] - 2, ay - 0.9, 3.6, 1.8, boots, { bias: bias });
      if (g.armor) P.ell(k[0], k[1], limbR + 0.8, limbR + 0.8, g.armor, { bias: bias + 0.1 });
    }

    if (g.cape) {
      const sw = r.wave % 2;
      P.poly([neckX + 1, neckY + 1, neckX + 6, neckY + 2, hipX + 11 + sw, groundY - 3, hipX + 5, groundY - 1, hipX - 1, hipY + 3], g.cape, { gx: -0.4, gy: -0.5 });
    }
    if (g.quiver) {
      P.cap(neckX + 5, neckY + 1, neckX + 8, neckY + 11, 1.8, 1.6, '#6a4428', { bias: -0.1 });
      for (let i = 0; i < 3; i++) P.cap(neckX + 4.5 + i, neckY + 1 - i * 0.4, neckX + 3 + i * 1.3, neckY - 3.5 - i * 0.3, 0.5, 0.5, i === 1 ? '#efe8d8' : '#d84a3a');
    }
    if (g.scarf && !g.vest) {
      const sw = r.wave;
      P.cap(neckX + 2, neckY + 0.5, neckX + 8, neckY + 3 + (sw % 2), 1.9, 1.5, g.scarf, { bias: -0.05 });
      P.cap(neckX + 8, neckY + 3 + (sw % 2), neckX + 13 + (sw === 2 ? 1 : 0), neckY + 1.5 + sw * 0.6, 1.5, 0.7, g.scarf, { bias: -0.1 });
      P.cap(neckX + 6, neckY + 3, neckX + 10, neckY + 9 - (sw % 2), 1.4, 0.6, A.shade(g.scarf, -0.2));
    }

    const backHand = arm(shF, r.fU, r.fF, -0.24);
    if (weapon === 'dagger' && g.dual) drawWeapon(P, 'dagger', backHand[0], backHand[1], r.fF + 10, L, g, 0, true);
    if (g.book && weapon === 'staff') {
      P.rect(backHand[0] - 2.5, backHand[1] - 3, 4.5, 5.5, '#7a4a2a');
      P.rect(backHand[0] - 2, backHand[1] - 2.6, 1, 4.6, PAL.gold);
    }
    if (r.glow && weapon !== 'staff') P.ell(backHand[0], backHand[1] - 1, 2.8, 2.8, A.mix(L.accent, PAL.cyan, 0.4), { bias: 0.3 });
    leg(r.fT, r.fS, -0.24);
    leg(r.nT, r.nS, 0);

    const tx0 = neckX - tw / 2;
    const tx1 = neckX + tw / 2;
    const body = g.vest ? L.outfit : (g.top || L.outfit);
    if (robe) {
      const flare = g.dress ? 6 : 5;
      P.poly([tx0, neckY + 1, tx1, neckY + 1, hipX + tw / 2 + flare - 1, groundY - 0.5, hipX - tw / 2 - flare, groundY - 0.5, hipX - tw / 2 - 0.5, hipY - 1], L.outfit, { gx: -0.6, gy: -0.25 });
      const trim = g.trim || L.outfit2;
      P.poly([hipX - tw / 2 - flare - 0.4, groundY - 2.2, hipX + tw / 2 + flare - 0.6, groundY - 2.2, hipX + tw / 2 + flare - 0.4, groundY, hipX - tw / 2 - flare - 0.6, groundY], trim, { gx: -0.5, gy: 0 });
      P.line(neckX - 1, neckY + 2, hipX - tw / 2 - flare + 2, groundY - 2, trim);
      if (g.sash) P.rect(hipX - tw / 2 - 0.5, hipY - 3, tw + 1, 2, g.sash);
      if (g.apronFront) P.poly([hipX - tw / 2 - 1, hipY - 3, hipX + 1, hipY - 3, hipX - 1, groundY - 4, hipX - tw / 2 - 4, groundY - 4], g.apronFront, { gx: -0.5, gy: -0.5 });
      if (g.sleeves) P.ell(neckX, neckY + 4, tw / 2 + 0.6, 4, g.sleeves);
    } else {
      P.poly([tx0, neckY + 1, tx1, neckY + 1, hipX + tw / 2 - 0.4, hipY + 1, hipX - tw / 2 + 0.4, hipY + 1], body, { gx: -0.6, gy: -0.35 });
      P.ell(neckX, neckY + 4, tw / 2 + 0.5, 4.2, body);
      if (g.tunic || g.coat) {
        const ln = g.coat ? 9 : 5.5;
        P.poly([hipX - tw / 2 - 0.6, hipY - 2, hipX + tw / 2 + 0.6, hipY - 2, hipX + tw / 2 + 2.6, hipY + ln, hipX - tw / 2 - 3, hipY + ln], L.outfit, { gx: -0.6, gy: -0.5 });
        if (g.trim) P.line(hipX - tw / 2 - 3, hipY + ln - 0.5, hipX + tw / 2 + 2.6, hipY + ln - 0.5, g.trim);
        if (g.coat) P.line(neckX - 2, neckY + 2, hipX - 3, hipY + ln - 1, g.trim || A.shade(L.outfit, -0.3));
      }
      if (g.apron) {
        P.poly([tx0 + 0.5, neckY + 4, tx1 - 1.5, neckY + 4, hipX + tw / 2 + 1, hipY + 6, hipX - tw / 2 - 2, hipY + 6], g.apron, { gx: -0.6, gy: -0.4 });
        P.line(tx0 + 1, neckY + 4, neckX + 1, neckY, A.shade(g.apron, -0.3));
      }
      if (g.vest) {
        P.poly([tx0 - 0.5, neckY + 0.5, tx1 + 0.5, neckY + 0.5, hipX + tw / 2, hipY + 1, hipX - tw / 2, hipY + 1], L.outfit, { gx: -0.6, gy: -0.35 });
        P.line(neckX - 1, neckY + 2, hipX - 1, hipY, A.shade(L.outfit, -0.35));
      }
      if (g.tabard) {
        P.poly([neckX - 3.5, neckY + 2, neckX + 2.5, neckY + 2, hipX + 2.5, hipY + 7, hipX - 4.5, hipY + 7], g.tabard, { gx: -0.5, gy: -0.4 });
        if (g.emblem) {
          P.ell(neckX - 1, neckY + 7.5, 1.8, 2, g.emblem);
          P.line(neckX - 1, neckY + 5, neckX - 1, neckY + 10, A.shade(g.emblem, -0.3));
        }
      }
      if (g.armor) {
        P.ell(neckX + 0.5, neckY + 3.5, tw / 2 + 1.4, 3.8, g.armor, { bias: 0.12 });
        P.line(neckX - tw / 2 + 1, neckY + 3.5, neckX + tw / 2 - 1, neckY + 2.5, A.shade(g.armor, 0.5));
      }
      P.rect(hipX - tw / 2 - 0.4, hipY - 2.6, tw + 0.8, 2.2, g.belt || A.shade(L.outfit2, -0.2));
      P.rect(hipX - tw / 2 + 0.6, hipY - 2.6, 2, 2.2, PAL.gold);
      if (g.strap) P.cap(tx0 + 1, neckY + 1.5, hipX + tw / 2 - 1, hipY - 2, 0.75, 0.75, g.strap);
      if (g.pendant) {
        P.line(neckX - 2.5, neckY + 1, neckX - 3, neckY + 3.6, A.shade(PAL.gold, -0.3));
        P.ell(neckX - 3, neckY + 4.6, 1.1, 1.3, g.pendant, { bias: 0.3 });
      }
    }
    if (g.scarf && g.vest) {
      P.cap(neckX - 3, neckY + 0.5, neckX + 3.5, neckY + 0.8, 2, 2, g.scarf, { bias: 0 });
      P.cap(neckX - 3.5, neckY + 2, neckX - 4.5, neckY + 6, 1.4, 0.8, A.shade(g.scarf, -0.1));
    } else if (g.scarf) {
      P.cap(neckX - 3.2, neckY + 0.4, neckX + 3.6, neckY + 0.8, 2.1, 2.1, g.scarf, { bias: 0.02 });
    }
    if (!g.armor) P.cap(neckX - 1, neckY - 1.5, neckX, neckY + 1.5, 1.9, 1.9, sk, { bias: -0.1 });
    head(P, L, g, hx, hy, r, isEnemy);
    if (g.helmet) {
      P.ell(hx + 0.6, hy - 1.2, 8, 7.8, g.helmet, { bias: 0.08 });
      P.rect(hx - 8, hy - 1.4, 8.5, 2, INK);
      P.line(hx - 7.5, hy - 0.6, hx - 2, hy - 0.6, g.glowEye || PAL.ember);
      P.cap(hx - 1, hy - 8, hx + 4, hy - 9.5, 1.6, 1.4, A.shade(g.helmet, 0.25));
      if (g.plume) {
        P.cap(hx + 1, hy - 9, hx + 9, hy - 6, 2.2, 1.2, g.plume);
        P.cap(hx + 7, hy - 7, hx + 12, hy, 1.8, 0.8, g.plume);
      }
    }

    if (weapon === 'shield') {
      const nh = arm(shN, r.nU, r.nF, 0);
      if (pose === 'attack' || pose === 'victory') drawWeapon(P, 'sword', nh[0], nh[1], r.w, L, g, r.glow, false);
      drawShield(P, pose === 'attack' ? neckX - 6 : nh[0] - 1.5, pose === 'attack' ? neckY + 8 : nh[1] - 1, L, g);
    } else if (weapon === 'bow') {
      const nh = arm(shN, r.nU, r.nF, 0);
      drawWeapon(P, 'bow', nh[0], nh[1], 0, L, g, r.glow);
      P.ell(nh[0], nh[1], 1.9, 1.9, sk);
      if (pose === 'attack') {
        const bhx = backHand[0];
        P.line(nh[0] + 1.5, nh[1] - 12, bhx, nh[1], '#f0e8d8');
        P.line(nh[0] + 1.5, nh[1] + 12, bhx, nh[1], '#f0e8d8');
        P.line(nh[0] - 7, nh[1], bhx + 1, nh[1], '#c8a070');
        P.poly([nh[0] - 9.5, nh[1], nh[0] - 6.5, nh[1] - 1.6, nh[0] - 6.5, nh[1] + 1.6], '#e8eef8');
      }
    } else {
      const nh = arm(shN, r.nU, r.nF, 0);
      if (weapon !== 'fist') drawWeapon(P, weapon, nh[0], nh[1], r.w, L, g, r.glow);
      else drawWeapon(P, 'fist', nh[0], nh[1], 0, L, g, 0);
      P.ell(nh[0], nh[1], 1.9, 1.9, g.armor ? A.shade(g.armor, -0.1) : sk);
    }
    return P;
  }

  function finish(P, rim) {
    return P.finish({ rim: { dx: 1, dy: 0, color: rim || '#9ff6e4', amt: 0.32 }, top: 0.14, outline: INK, sel: 0.28 });
  }

  function lie(cv) {
    const w = cv.width;
    const h = cv.height;
    const r = A.rotate90(cv, false);
    const ctx = r.getContext('2d');
    const d = ctx.getImageData(0, 0, r.width, r.height).data;
    let maxY = 0;
    let minX = r.width;
    let maxX = 0;
    for (let y = 0; y < r.height; y++) for (let x = 0; x < r.width; x++) if (d[(y * r.width + x) * 4 + 3]) { maxY = y; minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
    const mc = A.makeCanvas(w, h);
    mc.ctx.drawImage(r, Math.round((w - (maxX + minX)) / 2), h - 3 - maxY);
    const img = mc.ctx.getImageData(0, 0, w, h);
    const px = img.data;
    for (let i = 0; i < px.length; i += 4) {
      if (!px[i + 3]) continue;
      const l = px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11;
      px[i] = (px[i] * 0.7 + l * 0.3) * 0.86;
      px[i + 1] = (px[i + 1] * 0.7 + l * 0.3) * 0.84;
      px[i + 2] = (px[i + 2] * 0.7 + l * 0.3) * 0.94;
    }
    mc.ctx.putImageData(img, 0, 0);
    return mc.canvas;
  }

  A.hdGear = function (id, L, classId, extra) {
    const base = GEAR[id] || {};
    const g = Object.assign({}, base, extra || {});
    if (!g.weapon) g.weapon = CLASS_WEAPON[classId] || 'sword';
    if (!g.scarf && L.scarf) g.scarf = L.scarf;
    if (!g.cape && L.cape && !GEAR[id]) g.cape = L.cape;
    if (L.dress && !g.robe) g.dress = true;
    if (L.robe && !g.dress) g.robe = true;
    if (L.armor && !g.armor) g.armor = '#a8b0c8';
    return g;
  };

  A.heroHD = function (id, look, pose, frame, opt) {
    const o = opt || {};
    const L = A.walkLook(o.lookId || id, look);
    const g = A.hdGear(id, L, o.classId, o.gear);
    const real = pose;
    const gg = pose === 'dead' ? Object.assign({}, g, { weapon: 'none', dual: false, book: false, quiver: false }) : g;
    const P = humanHD(id, L, real, frame, gg, !!o.enemy);
    let cv = finish(P, o.rim);
    if (pose === 'dead') cv = lie(cv);
    return cv;
  };

  A.heroHDSize = function (scale) { return Math.round(SIZE * S * (scale || 1)); };
  A.hdClassWeapon = CLASS_WEAPON;
})();
