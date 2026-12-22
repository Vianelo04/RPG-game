(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const PAL = G.PAL;
  const INK = '#120a20';

  function cols(L) {
    return {
      fur: L.skin || '#e09a4a',
      stripe: L.hair || '#b5651d',
      cream: L.outfit2 || '#f5deb3',
      eye: L.eyes || '#7cfc00',
      nose: '#f08a9a',
      gold: '#ffd66b',
      gem: L.accent || '#7cfc00'
    };
  }

  function sideCat(P, C, frame, ox, oy) {
    const step = frame === 1 ? 1 : frame === 3 ? -1 : 0;
    const bob = frame === 1 || frame === 3 ? -0.5 : 0;
    const sw = frame % 2;
    P.cap(ox + 5, oy + 22 + bob, ox + 3, oy + 17 - sw, 1.3, 1.0, C.fur, { bias: -0.05 });
    P.cap(ox + 3, oy + 17 - sw, ox + 4.5, oy + 14 - sw, 1.0, 0.8, C.stripe, { bias: -0.05 });
    P.cap(ox + 8 - step, oy + 25, ox + 8 - step * 1.5, oy + 29.4, 1.2, 1.0, A.shade(C.fur, -0.2), { bias: -0.2 });
    P.cap(ox + 15 + step, oy + 25, ox + 15 + step * 1.5, oy + 29.4, 1.2, 1.0, A.shade(C.fur, -0.2), { bias: -0.2 });
    P.ell(ox + 11.5, oy + 24 + bob, 6.2, 3.6, C.fur, { bias: 0.04 });
    P.ell(ox + 12, oy + 26 + bob, 4.4, 1.5, C.cream, { bias: 0.08 });
    for (let i = 0; i < 3; i++) P.line(ox + 8 + i * 2.4, oy + 20.8 + bob, ox + 8.8 + i * 2.4, oy + 22.6 + bob, C.stripe);
    P.cap(ox + 10 + step, oy + 25.5, ox + 10 + step * 1.8, oy + 29.5, 1.3, 1.1, C.fur, { bias: -0.05 });
    P.cap(ox + 16.5 - step, oy + 25.5, ox + 16.5 - step * 1.8, oy + 29.5, 1.3, 1.1, C.fur, { bias: -0.05 });
    P.ell(ox + 10.5 + step * 1.8, oy + 29.6, 1.4, 0.8, C.cream, 'flat');
    P.ell(ox + 17 - step * 1.8, oy + 29.6, 1.4, 0.8, C.cream, 'flat');
    const hx = ox + 18;
    const hy = oy + 19 + bob;
    P.poly([hx - 3.2, hy - 2, hx - 2.6, hy - 6.2, hx - 0.4, hy - 3], C.fur);
    P.poly([hx + 0.4, hy - 3, hx + 1.8, hy - 6.4, hx + 3, hy - 2], C.fur);
    P.dot(hx - 2.4, hy - 4, C.nose);
    P.ell(hx, hy, 3.8, 3.3, C.fur, { bias: 0.06 });
    P.ell(hx + 2.4, hy + 1.2, 1.6, 1.2, C.cream, { bias: 0.1 });
    P.line(hx - 2, hy - 2.6, hx - 1, hy - 1.6, C.stripe);
    P.dot(hx + 1.2, hy - 0.6, C.eye);
    P.dot(hx + 1.2, hy - 0.2, INK);
    P.dot(hx + 3.6, hy + 0.6, C.nose);
    P.ell(hx - 1.6, hy + 3, 2, 0.9, C.gold, 'flat');
    P.dot(hx - 0.6, hy + 3.4, C.gem);
  }

  function frontCat(P, C, frame, back, ox, oy) {
    const bob = frame === 1 || frame === 3 ? -0.5 : 0;
    const paw = frame === 1 ? -1 : frame === 3 ? 1 : 0;
    const sw = frame % 2;
    if (!back) P.cap(ox + 16, oy + 29, ox + 18.5, oy + 25 - sw, 1.2, 0.9, C.fur, { bias: -0.05 });
    P.ell(ox + 12, oy + 25.2 + bob, 5.2, 4.8, C.fur, { bias: 0.04 });
    if (!back) {
      P.ell(ox + 12, oy + 25.8 + bob, 2.8, 3.6, C.cream, { bias: 0.08 });
      P.ell(ox + 10.2, oy + 29.6 + (paw < 0 ? -0.6 : 0), 1.6, 0.9, C.cream, 'flat');
      P.ell(ox + 13.8, oy + 29.6 + (paw > 0 ? -0.6 : 0), 1.6, 0.9, C.cream, 'flat');
    } else {
      for (let i = 0; i < 3; i++) P.line(ox + 9.5 + i * 2.4, oy + 22 + bob, ox + 10 + i * 2.4, oy + 26 + bob, C.stripe);
      P.cap(ox + 12, oy + 29, ox + 12 + (sw ? 2 : -2), oy + 20, 1.3, 0.9, C.fur, { bias: -0.05 });
      P.cap(ox + 12 + (sw ? 2 : -2), oy + 20, ox + 12 + (sw ? 3 : -3), oy + 17.5, 0.9, 0.7, C.stripe);
    }
    const hx = ox + 12;
    const hy = oy + 17.5 + bob;
    P.poly([hx - 4.8, hy - 1.2, hx - 3.8, hy - 6.4, hx - 1.2, hy - 3.2], C.fur);
    P.poly([hx + 1.2, hy - 3.2, hx + 3.8, hy - 6.4, hx + 4.8, hy - 1.2], C.fur);
    P.ell(hx, hy, 5, 4.2, C.fur, { bias: 0.06 });
    if (back) {
      P.line(hx - 1.5, hy - 3.6, hx - 1.5, hy - 1.6, C.stripe);
      P.line(hx + 1.5, hy - 3.6, hx + 1.5, hy - 1.6, C.stripe);
      return;
    }
    P.dot(hx - 3.6, hy - 4.2, C.nose);
    P.dot(hx + 3.4, hy - 4.2, C.nose);
    P.line(hx - 1.6, hy - 3.8, hx - 1.2, hy - 2.4, C.stripe);
    P.line(hx, hy - 4, hx, hy - 2.4, C.stripe);
    P.line(hx + 1.6, hy - 3.8, hx + 1.2, hy - 2.4, C.stripe);
    P.ell(hx, hy + 1.6, 2.4, 1.5, C.cream, { bias: 0.1 });
    P.dot(hx - 2.2, hy - 0.6, C.eye);
    P.dot(hx - 2.2, hy - 0.2, INK);
    P.dot(hx + 2, hy - 0.6, C.eye);
    P.dot(hx + 2, hy - 0.2, INK);
    P.dot(hx, hy + 1, C.nose);
    P.ell(hx, hy + 4, 2.6, 0.9, C.gold, 'flat');
    P.dot(hx, hy + 4.4, C.gem);
  }

  A.catWalk = function (L, dir, frame) {
    const C = cols(L);
    const P = A.painter(24, 32, 1);
    P.dither = false;
    P.setLight(-0.5, -0.7, 0.5);
    if (dir === 'left' || dir === 'right') sideCat(P, C, frame, 0, 0);
    else frontCat(P, C, frame, dir === 'up', 0, 0);
    let cv = P.finish({ rim: false, top: 0.12, outline: INK, sel: 0.3 });
    if (dir === 'left') cv = A.flip(cv);
    return cv;
  };

  A.catBattler = function (L, pose, frame, size) {
    const C = cols(L);
    const k = size / 32;
    const P = A.painter(size, size, k);
    P.dither = false;
    P.setLight(-0.5, -0.7, 0.5);
    const f = pose === 'idle' || pose === 'victory' ? frame % 4 : pose === 'attack' ? 1 : 0;
    sideCat(P, C, f, 2, 0);
    let cv = P.finish({ rim: { dx: 1, dy: 0, color: '#fff0c8', amt: 0.3 }, top: 0.12, outline: INK, sel: 0.3 });
    cv = A.flip(cv);
    if (pose === 'dead') {
      const mc = A.makeCanvas(size, size);
      mc.ctx.globalAlpha = 0.6;
      mc.ctx.drawImage(cv, 0, 0);
      return mc.canvas;
    }
    return cv;
  };

  function catEye(P, C, x, y, side, e, blink) {
    const w = 7;
    if (blink || e === 'happy') {
      for (let i = -w; i <= w; i++) {
        const yy = e === 'happy' ? y - Math.round(Math.sqrt(Math.max(0, w * w - i * i)) * 0.4) : y + Math.round(Math.abs(i) * 0.12);
        P.set(x + i, yy, P.col(INK));
        P.set(x + i, yy + 1, P.col(INK));
      }
      return;
    }
    if (e === 'hurt') {
      for (let i = -5; i <= 5; i++) {
        P.set(x + i, y - Math.abs(i) * 0.6 * side + side * 2, P.col(INK));
        P.set(x + i, y - Math.abs(i) * 0.6 * side + side * 2 + 1, P.col(INK));
      }
      return;
    }
    const hh = e === 'surprised' || e === 'fear' ? 6.5 : e === 'angry' || e === 'determined' ? 3.6 : e === 'sad' ? 4.2 : 5;
    const lid = e === 'smirk' && side > 0 ? 2.5 : 0;
    P.ell(x, y, w + 0.8, hh + 0.8, INK, 'flat');
    P.ell(x, y, w, hh, C.eye, { bias: 0.15 });
    const pw = e === 'surprised' || e === 'fear' ? (e === 'fear' ? 1.2 : 3.2) : 1.4;
    P.ell(x + side * 0.6, y + 0.4, pw, hh - 0.6, INK, 'flat');
    P.ell(x - 2.4, y - hh * 0.45, 1.3, 1.1, '#ffffff', 'flat');
    if (lid) P.rect(x - w - 1, y - hh - 1, w * 2 + 2, lid + 2, A.shade(C.fur, -0.1));
    if (e === 'angry' || e === 'determined') P.cap(x - w * side - side, y - hh - 4, x + w * side * 0.6, y - hh + (e === 'angry' ? 1.2 : -0.6), 1.2, 1.0, A.shade(C.stripe, -0.3), 'flat');
    if (e === 'sad' || e === 'fear') P.cap(x - w * side * 0.6, y - hh - 0.5, x + w * side, y - hh - 4, 1.1, 0.9, A.shade(C.stripe, -0.3), 'flat');
  }

  A.catPortrait = function (L, e, blink) {
    const C = cols(L);
    const S = 96;
    const P = A.painter(S, S, 1);
    P.setLight(-0.5, -0.65, 0.58);
    P.contrast = 0.55;
    P.dither = false;
    P.ell(48, 100, 34, 22, C.fur, { bias: 0.02 });
    P.ell(48, 98, 18, 16, C.cream, { bias: 0.06 });
    P.ell(48, 80, 16, 3.4, C.gold, { bias: 0.1 });
    P.ell(48, 84, 4.4, 4.4, C.gem, { bias: 0.2 });
    P.ell(46.6, 82.6, 1.4, 1.2, '#ffffff', 'flat');
    const ear = e === 'sad' || e === 'fear' ? 6 : e === 'angry' ? 3 : 0;
    P.poly([18, 38 + ear, 22, 6 + ear * 1.5, 42, 24], C.fur, { gx: -0.5, gy: -0.6 });
    P.poly([24, 32 + ear, 26, 14 + ear * 1.5, 37, 26], C.nose, { gx: -0.4, gy: -0.6 });
    P.poly([54, 24, 74, 6 + ear * 1.5, 78, 38 + ear], C.fur, { gx: -0.5, gy: -0.6 });
    P.poly([59, 26, 70, 14 + ear * 1.5, 72, 32 + ear], C.nose, { gx: -0.4, gy: -0.6 });
    P.ell(48, 48, 30, 26, C.fur, { bias: 0.05 });
    P.poly([18, 50, 10, 58, 20, 60, 14, 66, 26, 66], C.fur, { gx: -0.5, gy: -0.5 });
    P.poly([78, 50, 86, 58, 76, 60, 82, 66, 70, 66], C.fur, { gx: -0.5, gy: -0.5 });
    P.ell(48, 62, 16, 11, C.cream, { bias: 0.08 });
    const st = A.shade(C.stripe, -0.05);
    P.cap(48, 24, 48, 34, 1.6, 1.0, st);
    P.cap(40, 25, 42, 34, 1.4, 0.8, st);
    P.cap(56, 25, 54, 34, 1.4, 0.8, st);
    P.cap(20, 44, 28, 46, 1.4, 0.8, st);
    P.cap(19, 51, 27, 51, 1.4, 0.8, st);
    P.cap(76, 44, 68, 46, 1.4, 0.8, st);
    P.cap(77, 51, 69, 51, 1.4, 0.8, st);
    catEye(P, C, 36, 47, -1, e, blink);
    catEye(P, C, 60, 47, 1, e, blink);
    P.poly([44, 57, 52, 57, 48, 61], C.nose, { gx: -0.3, gy: -0.6 });
    const ink = P.col(INK);
    const mo = e === 'surprised' || e === 'fear' ? 4 : e === 'happy' || e === 'smirk' ? 1 : 0;
    for (let i = 0; i <= 6; i++) {
      const dy = e === 'sad' || e === 'hurt' ? -Math.round(i * 0.3) : Math.round(i * 0.4);
      P.set(48 - i, 62 + dy, ink);
      P.set(48 + i, 62 + dy - (e === 'smirk' ? Math.round(i * 0.4) : 0), ink);
    }
    P.set(48, 61, ink);
    if (mo > 1) P.ell(48, 66, 3, mo * 0.8, '#5a1a2a', 'flat');
    const wh = P.col('#fff8ec');
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 14; i++) {
        P.set(30 - i, 60 + k * 3 - Math.round(i * (0.25 - k * 0.15)), wh);
        P.set(66 + i, 60 + k * 3 - Math.round(i * (0.25 - k * 0.15)), wh);
      }
    }
    if (e === 'hurt' || e === 'fear') P.ell(74, 30, 2.6, 3.6, '#9ad4ff', { bias: 0.2 });
    return P.finish({ rim: { dx: 1, dy: 0, color: A.mix(C.gem, '#fff6e0', 0.4), amt: 0.4 }, top: 0.14, sel: 0.3 });
  };
})();
