(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const PAL = G.PAL;

  const DEFAULT_LOOK = {
    skin: '#f2c9a0',
    hair: '#5a3a2a',
    hairStyle: 'short',
    eyes: '#3a6ea5',
    outfit: '#4a5a8a',
    outfit2: '#8a5a3a',
    accent: '#ffd66b',
    build: 'medium',
    extra: []
  };

  function normLook(look) {
    const L = {};
    const src = look || {};
    for (const k in DEFAULT_LOOK) L[k] = src[k] !== undefined && src[k] !== null ? src[k] : DEFAULT_LOOK[k];
    L.extra = Array.isArray(src.extra) ? src.extra : [];
    L.weapon = src.weapon || null;
    L.kind = src.kind || null;
    if (L.build === 'old') L.hair = A.grey(L.hair, 0.65);
    return L;
  }
  A.normLook = normLook;

  function has(L, x) {
    return L.extra.indexOf(x) >= 0;
  }

  function pk(c) {
    return A.pack(c);
  }

  function rampPk(c) {
    return A.rampP(c);
  }

  function mapCharDraw(look, dir, frame) {
    const L = normLook(look);
    const P = A.painter(16, 24, 1);
    P.dither = false;
    const sk = rampPk(L.skin);
    const hr = rampPk(L.hair);
    const of = rampPk(L.outfit);
    const o2 = rampPk(L.outfit2);
    const ac = rampPk(L.accent);
    const pants = rampPk(A.mix(L.outfit, PAL.ink, 0.45));
    const boots = rampPk(A.mix(L.outfit2, '#2a1a18', 0.55));
    const ink = pk(PAL.ink);
    const eye = pk(L.eyes);
    const blush = pk(A.mix(L.skin, PAL.rose, 0.45));
    const style = L.hairStyle;
    const step = frame % 2 === 1 ? (frame === 1 ? 1 : -1) : 0;
    const bob = step !== 0 ? 1 : 0;
    const broad = L.build === 'broad';
    const small = L.build === 'small';
    const by = bob + (small ? 1 : 0);
    const R = function (x, y, w, h, c) { P.rect(x, y, w, h, c); };
    const hood = style === 'hood';

    function legsFront() {
      const ly = 19 + by;
      const lh = 22 - ly;
      const lL = step === -1 ? lh - 1 : lh;
      const rL = step === 1 ? lh - 1 : lh;
      R(5, ly, 2, lL, pants[2]);
      R(5, ly + lL - 1, 2, 1, boots[2]);
      R(9, ly, 2, rL, pants[1]);
      R(9, ly + rL - 1, 2, 1, boots[1]);
    }

    function torsoFront(back) {
      const x0 = broad ? 3 : 4;
      const w = broad ? 10 : 8;
      const ty = 13 + by;
      const th = small ? 5 : 6;
      R(x0, ty, w, th, of[2]);
      R(x0, ty, 2, th, of[3]);
      R(x0 + w - 2, ty, 2, th, of[1]);
      R(x0, ty + th - 1, w, 1, of[1]);
      if (!back) {
        R(7, ty, 2, 1, ac[3]);
        P.dot(6, ty, o2[2]);
        P.dot(9, ty, o2[2]);
        P.dot(7, ty + 1, o2[1]);
        P.dot(8, ty + 1, o2[1]);
      } else {
        R(x0 + 1, ty, w - 2, 1, o2[1]);
      }
      R(x0, ty + th - 2, w, 1, o2[1]);
      if (!back) R(7, ty + th - 2, 2, 1, ac[3]);
      const aL = step === 1 ? -1 : 0;
      const aR = step === -1 ? -1 : 0;
      const ax0 = x0 - 2;
      const ax1 = x0 + w;
      R(ax0, ty + 1 + aL, 2, 4, of[2]);
      R(ax0, ty + 1 + aL, 1, 4, of[3]);
      R(ax0, ty + 5 + aL, 2, 1, sk[2]);
      R(ax1, ty + 1 + aR, 2, 4, of[1]);
      R(ax1, ty + 5 + aR, 2, 1, sk[1]);
    }

    function headBase(cx) {
      P.ell(cx, 8.2 + by, 6, 5.8, sk[2], 'flat');
      P.ell(cx - 1.4, 7.4 + by, 3.6, 3.4, sk[3], 'flat');
      P.ell(cx, 8.2 + by, 6, 5.8, 0, 'flat');
    }

    function capFront() {
      P.ell(8, 5.6 + by, 6.9, 3.6, hr[2], 'flat');
      R(2, 5 + by, 12, 3, hr[2]);
      P.ell(6.4, 4.4 + by, 3.4, 1.8, hr[3], 'flat');
      P.dot(5, 3 + by, hr[4]);
      P.dot(6, 3 + by, hr[4]);
      R(1, 7 + by, 2, 3, hr[1]);
      R(13, 7 + by, 2, 3, hr[1]);
      R(3, 8 + by, 1, 1, hr[2]);
      R(12, 8 + by, 1, 1, hr[1]);
      P.dot(6, 8 + by, hr[2]);
      P.dot(9, 8 + by, hr[1]);
    }

    function backLayer(view) {
      if (style === 'long') R(1, 7 + by, 14, 11, hr[1]);
      if (style === 'bob') R(1, 7 + by, 14, 6, hr[1]);
      if (hood) P.ell(8, 8 + by, 7.5, 7.2, o2[1], 'flat');
      if (style === 'ponytail' && view === 'down') {
        R(13, 6 + by, 2, 8, hr[1]);
      }
    }

    function faceFront() {
      const ey = 9 + by;
      if (has(L, 'mask')) {
        R(3, 11 + by, 10, 3, o2[2]);
        R(3, 11 + by, 10, 1, o2[3]);
      }
      if (has(L, 'beard')) {
        R(4, 11 + by, 8, 2, hr[1]);
        R(5, 13 + by, 6, 1, hr[1]);
      }
      R(4, ey, 2, 1, ink);
      R(10, ey, 2, 1, ink);
      R(4, ey + 1, 1, 1, eye);
      P.dot(5, ey + 1, pk(PAL.white));
      R(10, ey + 1, 1, 1, eye);
      P.dot(11, ey + 1, pk(PAL.white));
      if (!has(L, 'mask') && !has(L, 'beard')) {
        P.dot(3, ey + 2, blush);
        P.dot(12, ey + 2, blush);
        P.dot(7, ey + 3, sk[0]);
        P.dot(8, ey + 3, sk[0]);
      }
      if (has(L, 'glasses')) {
        R(3, ey, 4, 1, pk('#2b2b3a'));
        R(9, ey, 4, 1, pk('#2b2b3a'));
        P.dot(7, ey, pk('#2b2b3a'));
        P.dot(8, ey, pk('#2b2b3a'));
      }
      if (has(L, 'eyepatch')) {
        R(10, ey, 2, 2, ink);
        R(3, ey - 2, 11, 1, ink);
      }
    }

    function hairFrontStyles() {
      if (style === 'bald') {
        P.dot(5, 4 + by, sk[4]);
        P.dot(6, 4 + by, sk[3]);
        return;
      }
      if (hood) {
        P.ell(8, 7.2 + by, 7, 5.4, o2[2], 'flat');
        P.ell(7, 5.0 + by, 4, 2.2, o2[3], 'flat');
        P.ell(8, 9.8 + by, 4.6, 3.8, sk[2], 'flat');
        R(4, 8 + by, 8, 1, hr[1]);
        P.dot(3, 8 + by, o2[1]);
        P.dot(12, 8 + by, o2[1]);
        R(2, 9 + by, 1, 3, o2[1]);
        R(13, 9 + by, 1, 3, o2[1]);
        return;
      }
      if (style === 'mohawk') {
        R(2, 6 + by, 12, 2, sk[1]);
        R(7, 0 + by, 2, 8, hr[2]);
        R(7, 0 + by, 1, 8, hr[3]);
        P.dot(6, 2 + by, hr[1]);
        P.dot(9, 2 + by, hr[1]);
        return;
      }
      capFront();
      if (style === 'spiky') {
        P.poly([2, 6 + by, 4, 0 + by, 7, 4 + by], hr[2], 'flat');
        P.poly([6, 4 + by, 8, -1 + by, 10, 4 + by], hr[3], 'flat');
        P.poly([9, 4 + by, 12, 0 + by, 14, 6 + by], hr[1], 'flat');
        P.poly([0, 8 + by, 2, 5 + by, 3, 9 + by], hr[1], 'flat');
        P.poly([16, 8 + by, 14, 5 + by, 13, 9 + by], hr[1], 'flat');
      }
      if (style === 'messy') {
        P.dot(3, 2 + by, hr[2]);
        P.dot(4, 1 + by, hr[3]);
        P.dot(8, 0 + by, hr[3]);
        P.dot(9, 1 + by, hr[2]);
        P.dot(12, 2 + by, hr[1]);
        P.dot(13, 3 + by, hr[1]);
        P.dot(1, 5 + by, hr[2]);
        P.dot(14, 5 + by, hr[1]);
        P.dot(4, 9 + by, hr[2]);
        P.dot(8, 9 + by, hr[1]);
        P.dot(11, 8 + by, hr[1]);
        P.dot(5, 8 + by, hr[2]);
      }
      if (style === 'long' || style === 'bob') {
        R(1, 8 + by, 2, style === 'long' ? 7 : 4, hr[2]);
        R(13, 8 + by, 2, style === 'long' ? 7 : 4, hr[1]);
        R(4, 8 + by, 8, 1, hr[2]);
      }
      if (style === 'braid') {
        for (let i = 0; i < 6; i++) P.dot(2 + (i % 2), 10 + by + i, hr[i % 2 ? 1 : 2]);
        P.dot(2, 16 + by, ac[2]);
      }
      if (style === 'ponytail') P.dot(13, 4 + by, ac[2]);
    }

    function extrasTop(view) {
      if (has(L, 'horns')) {
        R(2, 1 + by, 1, 3, pk('#e8dcc0'));
        R(13, 1 + by, 1, 3, pk('#e8dcc0'));
      }
      if (has(L, 'ears') && view !== 'up') {
        P.dot(0, 8 + by, sk[2]);
        P.dot(15, 8 + by, sk[1]);
        P.dot(1, 9 + by, sk[2]);
        P.dot(14, 9 + by, sk[1]);
      }
      if (has(L, 'crown')) {
        R(4, 1 + by, 8, 2, ac[3]);
        P.dot(4, 0 + by, ac[3]);
        P.dot(7, 0 + by, ac[3]);
        P.dot(8, 0 + by, ac[3]);
        P.dot(11, 0 + by, ac[3]);
        P.dot(7, 1 + by, pk(PAL.rose));
      }
      if (has(L, 'hat')) {
        R(0, 4 + by, 16, 2, o2[1]);
        R(3, 0 + by, 10, 4, o2[2]);
        R(3, 3 + by, 10, 1, ac[2]);
        R(3, 0 + by, 3, 4, o2[3]);
      }
      if (has(L, 'earring') && view === 'down') P.dot(1, 11 + by, ac[3]);
    }

    if (dir === 'down') {
      backLayer('down');
      legsFront();
      torsoFront(false);
      headBase(8);
      hairFrontStyles();
      faceFront();
      extrasTop('down');
    } else if (dir === 'up') {
      legsFront();
      torsoFront(true);
      P.ell(8, 8.2 + by, 6, 5.8, sk[1], 'flat');
      if (hood) {
        P.ell(8, 8 + by, 7.2, 6.8, o2[2], 'flat');
        P.ell(8, 6 + by, 5, 3.4, o2[3], 'flat');
        R(4, 13 + by, 8, 3, o2[1]);
      } else if (style === 'bald') {
        P.dot(6, 4 + by, sk[3]);
      } else if (style === 'mohawk') {
        R(7, 0 + by, 2, 13, hr[2]);
        R(7, 0 + by, 1, 13, hr[3]);
      } else {
        P.ell(8, 7.6 + by, 6.9, 6, hr[2], 'flat');
        P.ell(6.6, 5.4 + by, 3.6, 2.6, hr[3], 'flat');
        R(2, 11 + by, 12, 2, hr[1]);
        if (style === 'long') R(2, 12 + by, 12, 6, hr[1]);
        if (style === 'long') R(3, 12 + by, 10, 5, hr[2]);
        if (style === 'bob') R(2, 12 + by, 12, 1, hr[1]);
        if (style === 'ponytail') {
          R(7, 11 + by, 2, 6, hr[2]);
          P.dot(7, 11 + by, ac[2]);
          P.dot(8, 11 + by, ac[2]);
        }
        if (style === 'braid') {
          for (let i = 0; i < 6; i++) P.dot(7 + (i % 2), 12 + by + i, hr[i % 2 ? 1 : 3]);
        }
        if (style === 'spiky') {
          P.poly([2, 6 + by, 4, 0 + by, 7, 4 + by], hr[2], 'flat');
          P.poly([6, 4 + by, 8, -1 + by, 10, 4 + by], hr[3], 'flat');
          P.poly([9, 4 + by, 12, 0 + by, 14, 6 + by], hr[1], 'flat');
        }
        if (style === 'messy') {
          P.dot(4, 1 + by, hr[3]);
          P.dot(9, 1 + by, hr[2]);
          P.dot(13, 3 + by, hr[1]);
          P.dot(1, 6 + by, hr[2]);
          P.dot(14, 7 + by, hr[1]);
          P.dot(5, 13 + by, hr[1]);
          P.dot(10, 13 + by, hr[1]);
        }
      }
      extrasTop('up');
    } else {
      if (style === 'long') R(8, 7 + by, 6, 10, hr[1]);
      if (style === 'bob') R(8, 7 + by, 6, 5, hr[1]);
      if (hood) P.ell(8.6, 8 + by, 6.8, 7, o2[1], 'flat');
      const ly = 19 + by;
      const lh = 22 - ly;
      if (step === 0) {
        R(6, ly, 2, lh, pants[1]);
        R(8, ly, 2, lh, pants[2]);
        R(5, 21, 3, 1, boots[1]);
        R(7, 21, 3, 1, boots[2]);
      } else {
        R(9, ly, 2, lh - 1, pants[1]);
        R(9, ly + lh - 2, 3, 1, boots[1]);
        R(5, ly, 2, lh, pants[2]);
        R(4, ly + lh - 1, 3, 1, boots[2]);
      }
      const ty = 13 + by;
      const th = small ? 5 : 6;
      R(broad ? 4 : 5, ty, broad ? 8 : 6, th, of[2]);
      R(broad ? 4 : 5, ty, 2, th, of[3]);
      R(broad ? 10 : 9, ty, 2, th, of[1]);
      R(broad ? 4 : 5, ty + th - 2, broad ? 8 : 6, 1, o2[1]);
      if (step === 0) {
        R(7, ty + 1, 2, 4, of[1]);
        R(7, ty + 5, 2, 1, sk[2]);
      } else if (step === 1) {
        R(5, ty + 1, 2, 4, of[1]);
        R(4, ty + 4, 2, 1, sk[2]);
      } else {
        R(9, ty + 1, 2, 4, of[1]);
        R(10, ty + 4, 2, 1, sk[2]);
      }
      P.ell(7.6, 8.2 + by, 6, 5.8, sk[2], 'flat');
      P.ell(6, 7.4 + by, 3.2, 3.2, sk[3], 'flat');
      P.dot(1, 10 + by, sk[2]);
      const ey = 9 + by;
      if (!hood && style !== 'bald') {
        if (style === 'mohawk') {
          R(5, 0 + by, 6, 3, hr[2]);
          R(4, 2 + by, 9, 3, hr[2]);
          R(6, 0 + by, 2, 2, hr[3]);
        } else {
          P.ell(8.4, 6.8 + by, 6.6, 5, hr[2], 'flat');
          R(8, 7 + by, 6, 5, hr[1]);
          R(10, 11 + by, 3, 1, hr[1]);
          P.ell(6.8, 5.2 + by, 3.4, 2.2, hr[3], 'flat');
          R(2, 7 + by, 3, 1, hr[2]);
          P.dot(2, 8 + by, hr[2]);
          if (style === 'spiky') {
            P.poly([3, 5 + by, 5, -1 + by, 8, 3 + by], hr[3], 'flat');
            P.poly([7, 3 + by, 11, -1 + by, 12, 4 + by], hr[2], 'flat');
            P.poly([11, 5 + by, 16, 3 + by, 14, 8 + by], hr[1], 'flat');
          }
          if (style === 'messy') {
            P.dot(4, 1 + by, hr[3]);
            P.dot(8, 0 + by, hr[3]);
            P.dot(12, 1 + by, hr[2]);
            P.dot(14, 5 + by, hr[1]);
            P.dot(14, 9 + by, hr[1]);
            P.dot(1, 6 + by, hr[2]);
            P.dot(3, 8 + by, hr[2]);
          }
          if (style === 'ponytail') {
            R(13, 6 + by, 2, 2, ac[2]);
            R(14, 7 + by, 2, 7, hr[1]);
          }
          if (style === 'braid') {
            for (let i = 0; i < 6; i++) P.dot(11 + (i % 2), 12 + by + i, hr[i % 2 ? 1 : 2]);
          }
        }
        P.dot(10, 9 + by, sk[1]);
        P.dot(10, 10 + by, sk[1]);
      }
      if (hood) {
        P.ell(8.8, 7.4 + by, 6.6, 6, o2[2], 'flat');
        P.ell(7, 5.6 + by, 3, 2.4, o2[3], 'flat');
        P.ell(5, 9.6 + by, 3.4, 3.2, sk[2], 'flat');
        R(3, 8 + by, 3, 1, hr[1]);
      }
      if (style === 'bald') P.dot(6, 4 + by, sk[4]);
      R(3, ey, 2, 1, ink);
      P.dot(3, ey + 1, eye);
      P.dot(4, ey + 1, pk(PAL.white));
      if (has(L, 'glasses')) R(2, ey, 4, 1, pk('#2b2b3a'));
      if (has(L, 'mask')) R(1, 11 + by, 7, 3, o2[2]);
      if (has(L, 'beard')) R(2, 11 + by, 6, 3, hr[1]);
      if (!has(L, 'mask') && !has(L, 'beard')) P.dot(4, ey + 2, blush);
      extrasTop('left');
    }

    const cv = P.finish({ rim: { dx: 1, dy: 0, color: PAL.aurora, amt: 0.28 }, top: 0.12 });
    return dir === 'right' ? A.flip(cv) : cv;
  }

  A.character = function (look, opts) {
    const o = opts || {};
    let dir = o.dir || 'down';
    if (dir !== 'up' && dir !== 'down' && dir !== 'left' && dir !== 'right') dir = 'down';
    const frame = ((o.frame | 0) % 4 + 4) % 4;
    const scale = o.scale || 1;
    const key = 'ch|' + A.lookKey(look) + '|' + dir + '|' + frame + '|' + scale;
    return A.cached(key, function () {
      const d = dir === 'right' ? 'right' : dir;
      const base = A.cached('ch|' + A.lookKey(look) + '|' + d + '|' + frame + '|1', function () {
        return mapCharDraw(look, d === 'right' ? 'right' : d, frame);
      });
      return scale === 1 ? base : A.scale(base, scale);
    });
  };

  function ang(a) {
    const r = a * Math.PI / 180;
    return [-Math.sin(r), Math.cos(r)];
  }

  function poseRig(pose, frame, weapon, build) {
    const f = frame | 0;
    const r = {
      lean: 0, drop: 0, headTilt: 0,
      nU: 25, nF: 80, fU: -12, fF: 25,
      nT: 12, nS: -2, fT: -12, fS: -6,
      w: 30, face: 'neutral', glow: 0, scarf: f % 2
    };
    if (pose === 'idle') {
      r.drop = f % 2;
      r.nF = 80 + (f % 2) * 4;
    } else if (pose === 'attack') {
      const st = f % 3;
      if (st === 0) {
        Object.assign(r, { lean: 4, drop: 2, nU: 100, nF: 100, fU: -40, fF: -20, nT: 38, nS: 4, fT: -30, fS: -18, w: 108, face: 'angry' });
      } else if (st === 1) {
        Object.assign(r, { lean: 5, drop: 3, nU: 70, nF: 50, fU: -45, fF: -30, nT: 40, nS: 6, fT: -32, fS: -20, w: 150, face: 'angry' });
      } else {
        Object.assign(r, { lean: -2, drop: 0, nU: 165, nF: 200, fU: 20, fF: 60, nT: 10, nS: -4, fT: -18, fS: -10, w: -40, face: 'determined' });
      }
      if (weapon === 'bow') Object.assign(r, { lean: 1, nU: 88, nF: 90, fU: 70, fF: 40, w: 0 });
      if (weapon === 'staff') Object.assign(r, { nU: 90, nF: 95, w: 95 });
    } else if (pose === 'cast') {
      Object.assign(r, { lean: 1, nU: 125, nF: 150, fU: 75, fF: 95, w: 12, face: 'determined', glow: 1 + (f % 2) });
      if (weapon === 'bow') r.w = 0;
    } else if (pose === 'hurt') {
      Object.assign(r, { lean: -4, drop: 2, headTilt: -1, nU: -35, nF: 10, fU: -45, fF: -10, nT: 22, nS: 30, fT: -6, fS: 10, w: -25, face: 'hurt' });
    } else if (pose === 'guard') {
      Object.assign(r, { lean: 2, drop: 3, nU: 55, nF: 140, fU: 30, fF: 70, nT: 30, nS: 5, fT: -25, fS: -12, w: 75, face: 'determined' });
      if (weapon === 'bow' || weapon === 'staff') r.w = 10;
    } else if (pose === 'victory') {
      Object.assign(r, { lean: -1, drop: f % 2 ? 0 : 1, nU: 170, nF: 178, fU: -35, fF: 40, nT: 8, nS: -2, fT: -10, fS: -4, w: 2, face: 'happy' });
    } else if (pose === 'dead') {
      Object.assign(r, { lean: -4, drop: 2, nU: -35, nF: 10, fU: -45, fF: -10, nT: 22, nS: 30, fT: -6, fS: 10, w: -25, face: 'dead' });
    }
    return r;
  }

  function drawWeapon(P, type, hx, hy, w, L, glow, sc) {
    const d = ang(180 - w);
    const s = sc || 1;
    const steel = '#cfd8ea';
    const acc = L.accent;
    if (type === 'sword' || type === 'dagger') {
      const len = (type === 'sword' ? 17 : 9) * s;
      const gx = hx + d[0] * 2.2;
      const gy = hy + d[1] * 2.2;
      P.cap(hx - d[0] * 3, hy - d[1] * 3, hx, hy, 1.1, 1.1, '#5a3b2b');
      P.cap(gx, gy, gx + d[0] * len, gy + d[1] * len, 1.5, 0.6, steel, { bias: 0.1 });
      P.line(gx + d[0] * 1.5, gy + d[1] * 1.5, gx + d[0] * (len - 2), gy + d[1] * (len - 2), A.shade(steel, 0.6));
      const px = -d[1];
      const py = d[0];
      P.cap(gx + px * 3.2, gy + py * 3.2, gx - px * 3.2, gy - py * 3.2, 1.1, 1.1, acc);
      P.ell(hx - d[0] * 3.6, hy - d[1] * 3.6, 1.3, 1.3, acc);
    } else if (type === 'axe') {
      const len = 16;
      P.cap(hx - d[0] * 4, hy - d[1] * 4, hx + d[0] * len, hy + d[1] * len, 1.1, 1.1, '#6b4630');
      const tx = hx + d[0] * (len - 3);
      const ty = hy + d[1] * (len - 3);
      const px = -d[1];
      const py = d[0];
      P.poly([tx, ty, tx + d[0] * 5, ty + d[1] * 5, tx + px * 7 + d[0] * 7, ty + py * 7 + d[1] * 7, tx + px * 8 + d[0] * 1, ty + py * 8 + d[1] * 1, tx + px * 6 - d[0] * 3, ty + py * 6 - d[1] * 3], steel);
      P.line(tx + px * 7 + d[0] * 6, ty + py * 7 + d[1] * 6, tx + px * 7.6 - d[0] * 1.5, ty + py * 7.6 - d[1] * 1.5, A.shade(steel, 0.7));
      P.ell(tx - px * 1.5, ty - py * 1.5, 1.6, 1.6, acc);
    } else if (type === 'staff') {
      const len = 25;
      P.cap(hx - d[0] * 9, hy - d[1] * 9, hx + d[0] * len, hy + d[1] * len, 1.1, 1.1, '#7a4f33');
      const ox = hx + d[0] * (len + 2);
      const oy = hy + d[1] * (len + 2);
      const px = -d[1];
      const py = d[0];
      P.cap(ox - d[0] * 3 + px * 2.5, oy - d[1] * 3 + py * 2.5, ox + px * 2.4 + d[0] * 1.5, oy + py * 2.4 + d[1] * 1.5, 0.8, 0.5, A.shade(acc, -0.2));
      P.cap(ox - d[0] * 3 - px * 2.5, oy - d[1] * 3 - py * 2.5, ox - px * 2.4 + d[0] * 1.5, oy - py * 2.4 + d[1] * 1.5, 0.8, 0.5, A.shade(acc, -0.2));
      P.ell(ox, oy, 2.6 + glow * 0.4, 2.6 + glow * 0.4, A.mix(acc, PAL.cyan, 0.4), { bias: 0.2 });
      P.dot(ox - 1, oy - 1, '#ffffff');
    } else if (type === 'bow') {
      const pts = [];
      for (let i = -6; i <= 6; i++) {
        const t = i / 6;
        const bend = (1 - t * t) * 4;
        pts.push([hx - bend - 0.5, hy + t * 12]);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        P.cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.2 - Math.abs(i - 6) * 0.08, null, '#8a5a34');
      }
      P.line(hx + 0.5, hy - 12, hx + 0.5, hy + 12, '#efe6d0');
      P.ell(hx - 4.5, hy, 1.2, 1.6, acc);
    }
  }

  function drawShield(P, x, y, L, sc) {
    const s = sc || 1;
    P.poly([x - 5 * s, y - 7 * s, x + 4 * s, y - 7 * s, x + 4 * s, y + 2 * s, x - 0.5 * s, y + 8 * s, x - 5 * s, y + 2 * s], L.outfit2, { gx: -0.8, gy: -0.6 });
    P.poly([x - 3.5 * s, y - 5.5 * s, x + 2.5 * s, y - 5.5 * s, x + 2.5 * s, y + 1.5 * s, x - 0.5 * s, y + 5.5 * s, x - 3.5 * s, y + 1.5 * s], L.outfit, { gx: -0.8, gy: -0.6 });
    P.ell(x - 0.5 * s, y - 1 * s, 1.8 * s, 1.8 * s, L.accent);
    P.line(x - 5 * s, y - 7 * s, x + 4 * s, y - 7 * s, A.shade(L.accent, 0.3));
  }

  function headSide(P, L, hx, hy, face, opt) {
    const o = opt || {};
    const sk = L.skin;
    const hc = L.hair;
    const style = L.hairStyle;
    const ink = PAL.ink;
    const hood = style === 'hood';
    if (o.skeleton) {
      P.ell(hx + 0.5, hy - 0.5, 8, 7.6, sk);
      P.ell(hx - 3, hy + 4.5, 4.6, 3.2, sk);
      P.ell(hx - 3.8, hy, 2.3, 2.6, ink, 'flat');
      P.dot(hx - 4, hy, o.glowEye || PAL.ember);
      P.dot(hx - 3, hy - 1, o.glowEye || PAL.ember);
      P.dot(hx - 7.5, hy + 2.5, A.shade(sk, -0.5));
      for (let i = 0; i < 4; i++) P.dot(hx - 6 + i * 1.3, hy + 5.6, i % 2 ? A.shade(sk, -0.5) : A.shade(sk, 0.3));
      P.line(hx + 2, hy - 6, hx + 4, hy - 2, A.shade(sk, -0.4));
      return;
    }
    if (o.helmet) {
      P.ell(hx + 0.5, hy - 0.5, 8.6, 8.4, o.helmet, { bias: 0.05 });
      P.rect(hx - 8.5, hy - 1, 9, 2.2, ink);
      P.line(hx - 8, hy, hx - 2, hy, o.glowEye || PAL.ember);
      P.cap(hx - 8, hy + 3, hx - 2, hy + 6, 1.4, 1.4, A.shade(o.helmet, -0.15));
      P.cap(hx - 1, hy - 8, hx + 4, hy - 9.5, 1.6, 1.4, A.shade(o.helmet, 0.2));
      if (o.plume) {
        P.cap(hx + 1, hy - 9, hx + 9, hy - 6, 2.2, 1.2, o.plume);
        P.cap(hx + 7, hy - 7, hx + 12, hy + 0, 1.8, 0.8, o.plume);
      }
      return;
    }
    if (style === 'long' || style === 'bob' || hood) {
      const bot = style === 'long' ? 19 : style === 'bob' ? 7 : 9;
      const col = hood ? L.outfit2 : hc;
      P.cap(hx + 3.5, hy - 2, hx + 5.5, hy + bot, 6, style === 'long' ? 4.2 : 5.2, col, { bias: -0.15 });
    }
    if (style === 'ponytail') {
      P.cap(hx + 7, hy - 4, hx + 11, hy + 3, 2.6, 2.2, hc, { bias: -0.1 });
      P.cap(hx + 11, hy + 3, hx + 10, hy + 12, 2.2, 1, hc, { bias: -0.15 });
    }
    if (style === 'braid') {
      for (let i = 0; i < 6; i++) P.ell(hx + 6 + (i % 2) * 0.8, hy + 2 + i * 2.6, 2.1 - i * 0.12, 1.6, hc, { bias: -0.1 });
      P.ell(hx + 6.4, hy + 17.5, 1.3, 1.1, L.accent);
    }
    P.ell(hx, hy, 8, 8, sk);
    P.ell(hx - 3.2, hy + 4, 4.6, 3.6, sk);
    P.ell(hx - 7.9, hy + 2.2, 1.2, 1.3, sk);
    P.ell(hx + 1.2, hy + 1, 1.7, 2.3, A.shade(sk, -0.12));
    P.dot(hx + 1, hy + 1, A.shade(sk, -0.45));
    if (has(L, 'ears')) {
      P.poly([hx + 1, hy - 1, hx + 7, hy - 5, hx + 2.5, hy + 3], sk);
    }
    if (has(L, 'earring')) P.ell(hx + 1.2, hy + 4, 0.9, 0.9, L.accent);
    const blush = A.mix(sk, PAL.rose, 0.45);
    const ex = hx - 5.4;
    const ey = hy + 0.2;
    if (face === 'hurt' || face === 'dead') {
      P.line(ex - 0.5, ey + 1.5, ex + 2.5, ey + 0.5, ink);
      P.line(ex - 0.5, ey + 1.5, ex + 2.5, ey + 2.5, ink);
    } else if (face === 'happy') {
      P.line(ex - 0.5, ey + 1.5, ex + 1, ey + 0.5, ink);
      P.line(ex + 1, ey + 0.5, ex + 2.5, ey + 1.5, ink);
    } else {
      P.rect(ex - 1, ey, 3.5, 1, ink);
      P.rect(ex - 1, ey + 1, 1, 2, '#ffffff');
      P.rect(ex, ey + 1, 2, 2, L.eyes);
      P.rect(ex, ey + 2, 2, 1, A.shade(L.eyes, -0.35));
      P.dot(ex, ey + 1, '#ffffff');
      P.dot(ex + 2, ey + 1, A.shade(sk, -0.3));
    }
    const bry = face === 'angry' || face === 'determined' ? 1 : face === 'hurt' ? -0.5 : 0;
    if (face === 'angry' || face === 'determined') P.line(ex - 1.5, ey - 1 + bry, ex + 2.5, ey - 2 + bry, A.shade(hc, -0.4));
    else P.line(ex - 1.5, ey - 2 + bry, ex + 2.5, ey - 2 + bry, A.shade(hc, -0.4));
    P.dot(ex - 0.5, ey + 3.2, blush);
    P.dot(ex + 0.5, ey + 3.2, blush);
    if (face === 'angry' || face === 'hurt') {
      P.rect(hx - 7.5, hy + 4.5, 2.5, 1.2, ink);
      P.dot(hx - 6.5, hy + 4.5, '#ffffff');
    } else if (face === 'happy') {
      P.rect(hx - 7.5, hy + 4.3, 2.5, 1.5, A.shade(PAL.rose, -0.3));
      P.dot(hx - 7, hy + 4.3, '#ffffff');
    } else {
      P.rect(hx - 7, hy + 4.6, 1.6, 0.9, A.shade(sk, -0.5));
    }
    if (has(L, 'beard')) {
      P.ell(hx - 3, hy + 5.5, 5, 3.4, hc, { bias: -0.05 });
      P.cap(hx - 0.5, hy + 1, hx + 0.5, hy + 5, 1.2, 1.4, hc);
    }
    if (has(L, 'mask')) {
      P.poly([hx - 9, hy + 2.6, hx + 1.5, hy + 1.5, hx + 1.5, hy + 8, hx - 4, hy + 8.5, hx - 8.5, hy + 6], L.outfit2);
    }
    if (has(L, 'scar')) P.line(ex - 1, ey - 3, ex + 3, ey + 4, A.shade(sk, -0.4));
    if (hood) {
      P.ell(hx + 0.8, hy - 1.2, 9.2, 9, L.outfit2, { bias: 0.05 });
      P.ell(hx - 3.6, hy + 2.2, 5.2, 6.2, sk);
      P.ell(hx - 3.8, hy + 2, 5.2, 6, 0);
      const sk2 = A.shade(sk, -0.18);
      P.fill(hx - 9, hy - 4, hx - 3, hy + 8, function (lx, ly) {
        const nx = (lx - hx + 3.8) / 5.2;
        const ny = (ly - hy - 2) / 6;
        return nx * nx + ny * ny < 1 && lx > hx - 4 ? A.pack(sk2) : 0;
      });
      P.cap(hx - 4, hy - 4, hx - 8, hy - 2.5, 1.4, 1, hc);
      P.rect(ex - 1, ey, 3.5, 1, ink);
      P.rect(ex, ey + 1, 2, 2, L.eyes);
      P.dot(ex, ey + 1, '#ffffff');
      if (has(L, 'mask')) P.poly([hx - 9, hy + 2.6, hx - 1, hy + 2, hx - 1, hy + 8, hx - 4, hy + 8.5, hx - 8.5, hy + 6], L.outfit2);
    } else if (style !== 'bald') {
      if (style === 'mohawk') {
        P.fill(hx - 8, hy - 8, hx + 8, hy + 6, function (lx, ly, px, py) {
          const nx = (lx - hx) / 8;
          const ny = (ly - hy) / 8;
          if (nx * nx + ny * ny > 1 || ly > hy - 1 + Math.max(0, lx - hx) * 0.6 || lx < hx - 6) return 0;
          return A.bayer(px, py) < 0.4 ? A.pack(A.mix(sk, hc, 0.45)) : 0;
        });
        for (let i = 0; i < 5; i++) {
          const a = -60 + i * 30;
          const d = ang(180 + a);
          const bx = hx - 1 + Math.sin(a * Math.PI / 180) * 6.5;
          const by2 = hy - 6 + Math.abs(i - 2) * 1.2;
          P.cap(bx, by2, bx + d[0] * 0 + (i - 2) * 1.5, by2 - 6 + Math.abs(i - 2), 2.2, 0.6, hc);
        }
      } else {
        P.fill(hx - 10, hy - 11, hx + 10, hy + 8, function (lx, ly) {
          const nx = (lx - hx - 0.8) / 9;
          const ny = (ly - hy + 2) / 7.8;
          if (nx * nx + ny * ny > 1) return 0;
          if (ly > hy - 2 + Math.max(0, (lx - hx + 1)) * 1.4 && lx < hx + 0.5) return 0;
          return 1;
        });
        const hcol = hc;
        const self = P;
        const hr = A.rampP(hcol);
        P.fill(hx - 10, hy - 11, hx + 10, hy + 8, function (lx, ly, px, py) {
          const nx = (lx - hx - 0.8) / 9;
          const ny = (ly - hy + 2) / 7.8;
          const d = nx * nx + ny * ny;
          if (d > 1) return 0;
          if (ly > hy - 2.2 + Math.max(0, (lx - hx + 1.5)) * 1.5 && lx < hx + 1.5) return 0;
          if (lx > hx + 1.5 && ly > hy + 4) return 0;
          return self.pick(hr, self.lit(nx, ny, Math.sqrt(1 - d)), px, py);
        });
        for (let i = 0; i < 4; i++) {
          const bx = hx - 7.5 + i * 2.2;
          P.cap(bx + 1, hy - 4.5, bx - 0.4, hy - 1 + (i % 2) * 1.5 - (i === 0 ? 0.5 : 0), 1.5, 0.5, hcol);
        }
        P.cap(hx + 2, hy - 3, hx + 3.5, hy + 4.5, 1.6, 1, A.shade(hcol, -0.15));
        if (style === 'spiky') {
          for (let i = 0; i < 5; i++) {
            const bx = hx - 4 + i * 3;
            P.cap(bx, hy - 6, bx + 3 + i * 0.8, hy - 13 + Math.abs(i - 2) * 1.3, 2.4, 0.5, hcol);
          }
          P.cap(hx + 7, hy - 1, hx + 12, hy + 1, 2, 0.5, hcol);
        }
        if (style === 'messy') {
          P.cap(hx - 3, hy - 7, hx - 5, hy - 11, 1.8, 0.5, hcol);
          P.cap(hx + 1, hy - 8, hx + 2, hy - 12, 1.9, 0.5, hcol);
          P.cap(hx + 5, hy - 6, hx + 9, hy - 9, 1.8, 0.5, hcol);
          P.cap(hx + 8, hy - 2, hx + 11.5, hy - 1, 1.7, 0.5, hcol);
          P.cap(hx + 7, hy + 2, hx + 9.5, hy + 5, 1.5, 0.5, hcol);
          P.cap(hx - 6, hy - 4, hx - 10, hy - 3, 1.5, 0.5, hcol);
        }
        if (style === 'ponytail') P.ell(hx + 7.2, hy - 3.6, 1.4, 1.6, L.accent);
        P.line(hx - 4, hy - 7, hx + 1, hy - 8.5, A.shade(hcol, 0.55));
      }
    } else {
      P.dot(hx - 3, hy - 6, A.shade(sk, 0.6));
      P.dot(hx - 2, hy - 6, A.shade(sk, 0.4));
    }
    if (has(L, 'glasses')) {
      P.rect(ex - 2, ey - 0.5, 5, 1, '#2b2b3a');
      P.rect(ex - 2, ey + 2.5, 5, 1, '#2b2b3a');
      P.rect(ex - 2, ey - 0.5, 1, 4, '#2b2b3a');
      P.line(ex + 3, ey, hx + 1, hy - 1, '#2b2b3a');
      P.dot(ex - 1, ey + 0.5, '#e8f4ff');
    }
    if (has(L, 'eyepatch')) {
      P.ell(ex + 0.8, ey + 1.5, 2.4, 2.2, ink, 'flat');
      P.line(ex, ey - 1, hx + 6, hy - 5, ink);
    }
    if (has(L, 'horns')) {
      P.cap(hx - 2, hy - 7, hx + 2, hy - 13, 2, 0.6, '#e8dcc0');
      P.cap(hx + 3, hy - 6, hx + 8, hy - 10, 1.8, 0.5, '#d8ccb0');
    }
    if (has(L, 'crown')) {
      P.poly([hx - 5, hy - 7, hx + 5, hy - 8, hx + 5, hy - 12, hx + 3, hy - 10, hx + 1, hy - 13, hx - 1, hy - 10, hx - 3, hy - 12.5, hx - 5, hy - 10], L.accent);
      P.dot(hx, hy - 9, PAL.rose);
    }
    if (has(L, 'hat')) {
      P.cap(hx - 11, hy - 5.5, hx + 10, hy - 6.5, 1.3, 1.3, L.outfit2);
      P.poly([hx - 6, hy - 6, hx + 6, hy - 6.5, hx + 5, hy - 13, hx + 9, hy - 18, hx - 3, hy - 13], L.outfit2);
      P.rect(hx - 6, hy - 8, 12, 1.6, L.accent);
    }
  }

  function humanoid(L, pose, frame, gear) {
    const g = gear || {};
    const sc = g.scale || 1;
    const P = A.painter(64 * sc, 64 * sc, sc);
    P.setLight(-0.55, -0.7, 0.5);
    const weapon = g.weapon || L.weapon || 'sword';
    const rig = poseRig(pose, frame, weapon, L.build);
    const build = L.build;
    const small = build === 'small';
    const broad = build === 'broad';
    const slim = build === 'slim';
    const old = build === 'old';
    const tw = broad ? 12 : slim ? 8 : small ? 8 : 9.5;
    const limbR = broad ? 2.7 : slim ? 1.9 : 2.2;
    const legLen = small ? 7 : 9.5;
    const torsoLen = small ? 11 : 14;
    const groundY = 61;
    const hipY = groundY - legLen * 2 + rig.drop - 0.5;
    const hipX = 33;
    const lean = rig.lean + (old ? 2 : 0);
    const neckY = hipY - torsoLen;
    const neckX = hipX - lean;
    const hx = neckX - 1.5 - lean * 0.3;
    const hy = neckY - 8.5 + (rig.headTilt || 0);
    const sk = L.skin;
    const pants = g.pants || A.mix(L.outfit, PAL.ink, 0.42);
    const boots = g.boots || A.mix(L.outfit2, '#2a1a18', 0.55);
    const sleeve = g.sleeve || L.outfit;
    const thin = g.skeleton ? 0.55 : 1;
    const shN = [neckX - 1, neckY + 2.5];
    const shF = [neckX + 2.5, neckY + 2];

    function arm(sh, aU, aF, bias, isNear) {
      const u = ang(aU);
      const e = [sh[0] + u[0] * 7.5, sh[1] + u[1] * 7.5];
      const f = ang(aF);
      const hnd = [e[0] + f[0] * 6.5, e[1] + f[1] * 6.5];
      P.cap(sh[0], sh[1], e[0], e[1], limbR * thin + 0.4, limbR * thin, sleeve, { bias: bias });
      P.cap(e[0], e[1], hnd[0], hnd[1], limbR * thin, limbR * thin - 0.2, g.skeleton ? sk : sleeve, { bias: bias });
      if (!g.skeleton && !g.armored) P.cap(e[0] + f[0] * 4.5, e[1] + f[1] * 4.5, e[0] + f[0] * 5.2, e[1] + f[1] * 5.2, limbR + 0.3, limbR + 0.3, A.shade(L.outfit2, -0.1), { bias: bias });
      P.ell(hnd[0], hnd[1], 2, 2, g.armored ? A.shade(sleeve, -0.1) : sk, { bias: bias });
      return hnd;
    }

    function leg(aT, aS, bias) {
      const t = ang(aT);
      const k = [hipX + t[0] * legLen, hipY + t[1] * legLen];
      const s = ang(aS);
      const a = [k[0] + s[0] * legLen, k[1] + s[1] * legLen];
      const dy = groundY - a[1];
      const ax = a[0];
      const ay = Math.min(a[1], groundY) + (dy > 0 && dy < 3 ? dy : 0);
      P.cap(hipX, hipY, k[0], k[1], limbR * thin + 0.9, limbR * thin + 0.3, pants, { bias: bias });
      P.cap(k[0], k[1], ax, ay - 1, limbR * thin + 0.3, limbR * thin, g.skeleton ? sk : pants, { bias: bias });
      if (!g.robe) {
        P.cap(k[0] + s[0] * 3, k[1] + s[1] * 3, ax, ay - 1.5, limbR + 0.7, limbR + 0.4, boots, { bias: bias });
        P.ell(ax - 2, ay - 0.5, 3.6, 1.9, boots, { bias: bias });
      }
    }

    if (g.cape || g.scarf !== false) {
      const sw = rig.scarf ? 1 : 0;
      const capeCol = g.cape || L.outfit2;
      if (g.cape) {
        P.poly([neckX + 1, neckY + 1, neckX + 6, neckY + 2, hipX + 10 + sw, groundY - 4, hipX + 4, groundY - 2, hipX - 1, hipY + 2], capeCol, { gx: -0.4, gy: -0.6 });
      } else {
        P.cap(neckX + 2, neckY + 1.5, neckX + 8, neckY + 4 + sw, 2, 1.6, capeCol, { bias: -0.05 });
        P.cap(neckX + 8, neckY + 4 + sw, neckX + 13, neckY + 2 + sw * 2, 1.6, 0.7, capeCol, { bias: -0.1 });
        P.cap(neckX + 6, neckY + 3, neckX + 10, neckY + 9 - sw, 1.4, 0.6, A.shade(capeCol, -0.2));
      }
    }

    if (weapon === 'shield') {
      const fh = arm(shF, rig.fU, rig.fF, -0.22, false);
      drawWeapon(P, 'sword', fh[0], fh[1], rig.w, L, rig.glow);
    } else {
      const fh = arm(shF, rig.fU, rig.fF, -0.22, false);
      if (rig.glow && weapon !== 'staff') P.ell(fh[0], fh[1] - 1, 2.6, 2.6, A.mix(L.accent, PAL.cyan, 0.4), { bias: 0.3 });
    }
    leg(rig.fT, rig.fS, -0.22);
    leg(rig.nT, rig.nS, 0);

    const tx0 = neckX - tw / 2;
    const tx1 = neckX + tw / 2;
    if (g.robe) {
      P.poly([tx0, neckY + 1, tx1, neckY + 1, hipX + tw / 2 + 4, groundY, hipX - tw / 2 - 5, groundY, hipX - tw / 2 - 1, hipY], L.outfit, { gx: -0.6, gy: -0.3 });
      P.line(hipX - tw / 2 - 1, hipY + 2, hipX - tw / 2 - 4.5, groundY - 1, L.accent);
      P.rect(hipX - tw / 2 - 5, groundY - 2, tw + 9, 2, A.shade(L.outfit2, -0.1));
    } else {
      P.poly([tx0, neckY + 1, tx1, neckY + 1, hipX + tw / 2 - 0.5, hipY + 1, hipX - tw / 2 + 0.5, hipY + 1], L.outfit, { gx: -0.6, gy: -0.35 });
      P.ell(neckX, neckY + 4, tw / 2 + 0.5, 4.2, L.outfit);
      P.poly([hipX - tw / 2 - 0.5, hipY - 2, hipX + tw / 2 + 0.5, hipY - 2, hipX + tw / 2 + 2, hipY + 5, hipX - tw / 2 - 2.5, hipY + 5], g.skirt || L.outfit, { gx: -0.6, gy: -0.5 });
    }
    if (g.skeleton) {
      for (let i = 0; i < 4; i++) P.cap(neckX - tw / 2 + 0.5, neckY + 4 + i * 2.6, neckX + tw / 2 - 1, neckY + 4.5 + i * 2.6, 0.8, 0.8, sk);
      P.cap(neckX + 1, neckY + 2, hipX + 1, hipY, 1.1, 1.1, A.shade(sk, -0.1));
    }
    if (g.armored) {
      P.ell(neckX + 0.5, neckY + 3, tw / 2 + 1.8, 3.6, A.shade(L.outfit, 0.1), { bias: 0.1 });
      P.line(neckX - tw / 2 + 0.5, neckY + 6, hipX - tw / 2 + 1, hipY - 2, A.shade(L.outfit, 0.6));
      P.ell(neckX - 1, neckY + 7, 1.6, 1.6, L.accent);
    }
    if (!g.skeleton) {
      P.rect(hipX - tw / 2 - 0.5, hipY - 2.5, tw + 1, 2.2, L.outfit2);
      P.rect(hipX - tw / 2 - 0.5, hipY - 2.5, 2.4, 2.2, L.accent);
      P.dot(hipX - tw / 2, hipY - 2, A.shade(L.accent, 0.6));
      P.line(tx0 + 1, neckY + 2, hipX - tw / 2 + 1, hipY - 3, A.shade(L.accent, -0.1));
      if (g.pendant !== false) {
        P.line(neckX - 2, neckY + 1.5, neckX - 3, neckY + 4.5, A.shade(L.accent, -0.3));
        P.ell(neckX - 3, neckY + 5.5, 1.1, 1.3, PAL.cyan, { bias: 0.3 });
      }
    }
    if (!g.skeleton && !g.armored) P.cap(neckX - 1, neckY - 1, neckX, neckY + 2, 2, 2, sk);
    headSide(P, L, hx, hy, rig.face === 'dead' ? 'hurt' : rig.face, g);

    if (weapon === 'shield') {
      const nh = arm(shN, rig.nU, rig.nF, 0, true);
      drawShield(P, nh[0] - 1, nh[1] - 1, L);
    } else if (weapon === 'bow') {
      const nh = arm(shN, rig.nU, rig.nF, 0, true);
      drawWeapon(P, 'bow', nh[0], nh[1], 0, L, rig.glow);
      P.ell(nh[0], nh[1], 2, 2, sk);
      if (pose === 'attack') {
        P.line(nh[0] + 0.5, nh[1], nh[0] + 12, nh[1], '#efe6d0');
        P.line(nh[0] - 6, nh[1], nh[0] + 8, nh[1], '#c8a070');
        P.poly([nh[0] - 8, nh[1], nh[0] - 5.5, nh[1] - 1.5, nh[0] - 5.5, nh[1] + 1.5], '#dfe6f0');
      }
    } else {
      const u = ang(rig.nU);
      const e = [shN[0] + u[0] * 7.5, shN[1] + u[1] * 7.5];
      const f = ang(rig.nF);
      const hnd = [e[0] + f[0] * 6.5, e[1] + f[1] * 6.5];
      P.cap(shN[0], shN[1], e[0], e[1], limbR * thin + 0.4, limbR * thin, sleeve);
      P.cap(e[0], e[1], hnd[0], hnd[1], limbR * thin, limbR * thin - 0.2, g.skeleton ? sk : sleeve);
      if (!g.skeleton && !g.armored) P.cap(e[0] + f[0] * 4.5, e[1] + f[1] * 4.5, e[0] + f[0] * 5.2, e[1] + f[1] * 5.2, limbR + 0.3, limbR + 0.3, A.shade(L.outfit2, -0.1));
      drawWeapon(P, weapon, hnd[0], hnd[1], rig.w, L, rig.glow);
      P.ell(hnd[0], hnd[1], 2, 2, g.armored ? A.shade(sleeve, -0.1) : sk);
    }
    if (g.armored) {
      P.ell(shN[0] + 0.5, shN[1] + 0.5, 3.6, 3, A.shade(L.outfit, 0.05), { bias: 0.1 });
    }
    return P;
  }

  function finishHumanoid(P, pose, face) {
    const cv = P.finish({ rim: { dx: 1, dy: 0, color: PAL.aurora, amt: 0.42 }, top: 0.16 });
    return cv;
  }

  function lieDown(P) {
    const cv = P.finish({ rim: { dx: 0, dy: -1, color: PAL.aurora, amt: 0.25 }, top: false });
    const r = A.rotate90(cv, true);
    const mc = A.makeCanvas(P.w, P.h);
    const ctx = r.getContext('2d');
    const d = ctx.getImageData(0, 0, r.width, r.height).data;
    let maxY = 0;
    for (let y = 0; y < r.height; y++) for (let x = 0; x < r.width; x++) if (d[(y * r.width + x) * 4 + 3]) maxY = y;
    mc.ctx.filter = 'none';
    mc.ctx.drawImage(r, 0, P.h - 2 - maxY);
    const img = mc.ctx.getImageData(0, 0, P.w, P.h);
    const px = img.data;
    for (let i = 0; i < px.length; i += 4) {
      if (!px[i + 3]) continue;
      const l = px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11;
      px[i] = (px[i] * 0.45 + l * 0.55) * 0.78;
      px[i + 1] = (px[i + 1] * 0.45 + l * 0.55) * 0.74;
      px[i + 2] = (px[i + 2] * 0.45 + l * 0.55) * 0.9;
    }
    mc.ctx.putImageData(img, 0, 0);
    return mc.canvas;
  }

  function heroBattler(look, pose, frame) {
    const L = normLook(look);
    const P = humanoid(L, pose, frame, {});
    if (pose === 'dead') return lieDown(P);
    return finishHumanoid(P, pose);
  }

  A.battler = function (subject, opts) {
    const o = opts || {};
    const pose = o.pose || 'idle';
    const frame = o.frame | 0;
    if (subject && subject.type) {
      const cv = A.enemy(subject, { pose: pose, frame: frame });
      return o.flip ? A.cached('enflip|' + enemyKey(subject, pose, frame), function () { return A.flip(cv); }) : cv;
    }
    const key = 'bt|' + A.lookKey(subject) + '|' + pose + '|' + frame;
    const base = A.cached(key, function () { return heroBattler(subject, pose, frame); });
    if (!o.flip) return base;
    return A.cached(key + '|flip', function () { return A.flip(base); });
  };

  A._internal = { humanoid: humanoid, lieDown: lieDown, normLook: normLook, drawWeapon: drawWeapon, drawShield: drawShield, ang: ang, has: has };

  function enemyKey(def, pose, frame) {
    return [def.type, (def.colors || []).join(','), def.size || 1, pose, frame, def.look ? A.lookKey(def.look) : '', def.variant || ''].join('|');
  }
  A._enemyKey = enemyKey;

  const ENEMY_DEFAULTS = {
    slime: ['#5ef2c9', '#2a1f5c', '#ffffff'],
    wolf: ['#7a7393', '#ff7a3d', '#e8e0f0'],
    bandit: ['#6b3a3a', '#2f2a3a', '#c9a24a'],
    skeleton: ['#e8dcc0', '#3a2f4a', '#ff7a3d'],
    golem: ['#8a8299', '#5ef2c9', '#4f8a5a'],
    bat: ['#5b3a8c', '#ff4f6d', '#d4607a'],
    mage: ['#3a2a6a', '#ff7a3d', '#ffd66b'],
    knight: ['#5a4a7a', '#ffb347', '#c8d0e0'],
    plant: ['#4fa35a', '#d4607a', '#ffd66b'],
    spirit: ['#7fe7ff', '#ffffff', '#5b3a8c'],
    drake: ['#c8443a', '#ffb347', '#f0e0c0'],
    beast: ['#7a4f36', '#f0e6d0', '#ff7a3d'],
    humanoid: ['#3a5a7a', '#8a5a3a', '#ffd66b'],
    boss: ['#2a2433', '#ff6a3d', '#ffd66b']
  };

  function ePose(pose, frame) {
    const f = frame | 0;
    return {
      f: f,
      pose: pose,
      bob: pose === 'idle' || pose === 'cast' ? f % 2 : 0,
      dx: pose === 'attack' ? 4 : pose === 'hurt' || pose === 'dead' ? -3 : 0,
      atk: pose === 'attack',
      cast: pose === 'cast',
      hurt: pose === 'hurt' || pose === 'dead'
    };
  }

  function rotPts(pts, cx, cy, deg) {
    const r = deg * Math.PI / 180;
    const c = Math.cos(r);
    const s = Math.sin(r);
    const out = [];
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i] - cx;
      const y = pts[i + 1] - cy;
      out.push(cx + x * c - y * s, cy + x * s + y * c);
    }
    return out;
  }

  function glowEye(P, x, y, c, r, hurt) {
    if (hurt) {
      P.line(x - r, y - r * 0.6, x + r, y + r * 0.4, PAL.ink);
      P.line(x - r, y + r * 0.6, x + r, y - r * 0.4, PAL.ink);
      return;
    }
    P.ell(x, y, r + 0.6, r * 0.8 + 0.4, PAL.ink, 'flat');
    P.ell(x, y, r, r * 0.75, A.shade(c, 0.2), { bias: 0.25 });
    P.dot(x + r * 0.3, y - r * 0.3, '#ffffff');
  }

  function cartoonEye(P, x, y, r, iris, hurt, look) {
    if (hurt) {
      P.line(x - r, y - r, x + r * 0.6, y, PAL.ink);
      P.line(x - r, y + r, x + r * 0.6, y, PAL.ink);
      return;
    }
    P.ell(x, y, r, r * 1.3, PAL.ink, 'flat');
    P.ell(x, y, r - 0.6, r * 1.3 - 0.6, '#f4f0ff', 'flat');
    P.ell(x + (look || 0.6), y + 0.3, r * 0.6, r * 0.85, iris, 'flat');
    P.ell(x + (look || 0.6) + 0.2, y + 0.5, r * 0.32, r * 0.5, PAL.ink, 'flat');
    P.dot(x + (look || 0.6) - r * 0.3, y - r * 0.4, '#ffffff');
  }

  function drawSlime(P, c, q) {
    const a = c[0];
    let rx = 15 + (q.bob ? 1 : 0);
    let ry = 13 - (q.bob ? 1 : 0);
    let cx = 31;
    if (q.atk) { rx = 18; ry = 11; cx = 35; }
    if (q.hurt) { rx = 17; ry = 10; cx = 28; }
    if (q.cast) { rx = 14; ry = 15; }
    const cy = 60 - ry;
    P.ell(cx, 59, rx + 2.5, 2.6, A.shade(a, -0.25), { bias: -0.1 });
    P.ell(cx, cy, rx, ry, a, { bias: 0.04 });
    P.cap(cx - 3, cy - ry + 3, cx - 6 + (q.atk ? -3 : 0), cy - ry - 3 + (q.bob ? 1 : 0), 3.2, 1.2, a, { bias: 0.1 });
    P.ell(cx - 4, cy + 4, rx * 0.42, ry * 0.36, A.mix(a, c[1], 0.45), { bias: -0.05 });
    P.ell(cx - 5, cy + 3, rx * 0.16, ry * 0.14, A.shade(A.mix(a, c[1], 0.3), 0.4), 'flat');
    P.ell(cx - 9, cy + 6, 1.4, 1.4, A.shade(a, 0.55), 'flat');
    P.ell(cx + 2, cy + 8, 1, 1, A.shade(a, 0.55), 'flat');
    P.ell(cx - 12, cy - 1, 0.9, 0.9, A.shade(a, 0.6), 'flat');
    P.ell(cx - 6, cy - ry * 0.55, 4, 2.2, A.shade(a, 0.65), 'flat');
    P.ell(cx - 7, cy - ry * 0.6, 1.6, 0.9, '#ffffff', 'flat');
    P.dot(cx - 1, cy - ry * 0.7, '#ffffff');
    const ex = cx + rx * 0.35;
    const ey = cy - 2;
    const iris = q.cast ? c[2] === '#ffffff' ? PAL.gold : c[2] : c[1];
    cartoonEye(P, ex, ey, 2.4, iris, q.hurt, 0.7);
    cartoonEye(P, ex + 7, ey + 0.5, 2.1, iris, q.hurt, 0.5);
    if (!q.hurt) {
      P.line(ex - 2, ey - 4.5 + (q.atk ? 1 : 0), ex + 2, ey - 3.5 - (q.atk ? 0 : 1), A.shade(a, -0.6));
      P.line(ex + 5.5, ey - 3.5 - (q.atk ? 0 : 1), ex + 9, ey - 4 + (q.atk ? 1 : 0), A.shade(a, -0.6));
    }
    const my = ey + 5;
    if (q.atk || q.hurt) {
      P.ell(ex + 4, my + 1, 4, 2.8, PAL.ink, 'flat');
      P.ell(ex + 4, my + 2.2, 2.4, 1.2, PAL.rose, 'flat');
      P.poly([ex + 1, my - 1.2, ex + 2.6, my - 1.2, ex + 1.8, my + 1], '#ffffff');
      P.poly([ex + 5.6, my - 1.2, ex + 7.2, my - 1.2, ex + 6.4, my + 1], '#ffffff');
    } else {
      P.line(ex + 2, my, ex + 3, my + 1, PAL.ink);
      P.line(ex + 3, my + 1, ex + 5, my + 1, PAL.ink);
      P.line(ex + 5, my + 1, ex + 6, my, PAL.ink);
      P.ell(ex - 1.5, my - 0.5, 1.6, 0.9, A.mix(a, PAL.rose, 0.6), 'flat');
      P.ell(ex + 9, my - 0.5, 1.4, 0.9, A.mix(a, PAL.rose, 0.6), 'flat');
    }
  }

  function drawWolf(P, c, q) {
    const fur = c[0];
    const dark = A.shade(fur, -0.35);
    const belly = A.mix(fur, c[2], 0.45);
    const b = q.bob * 0.6;
    const dx = q.dx;
    const lift = q.atk ? -4 : 0;
    const tail = q.f % 2;
    P.cap(16 + dx, 38 + b, 8 + dx, 33 + b - tail, 3.4, 2.6, fur, { bias: -0.05 });
    P.cap(8 + dx, 33 + b - tail, 4 + dx, 24 + b - tail * 2, 2.6, 1.2, fur, { bias: -0.05 });
    P.cap(7 + dx, 31 - tail, 3 + dx, 26 - tail * 2, 1.4, 0.6, A.shade(fur, 0.3));
    const legF = q.atk ? [[44, 42, 54, 50], [41, 43, 50, 54]] : [[41, 44, 42, 60], [38, 44, 37, 60]];
    const legB = q.atk ? [[18, 46, 10, 58], [21, 46, 14, 60]] : [[19, 46, 17, 60], [22, 46, 23, 60]];
    P.cap(legB[1][0] + dx, legB[1][1] + b, legB[1][2] + dx, legB[1][3], 2.3, 1.8, dark, { bias: -0.2 });
    P.ell(legB[1][2] + dx + 1, legB[1][3] + 0.3, 2.6, 1.4, A.shade(dark, -0.1), 'flat');
    P.cap(legF[1][0] + dx, legF[1][1] + b + lift, legF[1][2] + dx, legF[1][3] + lift * 0.5, 2.3, 1.8, dark, { bias: -0.2 });
    P.ell(legF[1][2] + dx + 1, legF[1][3] + lift * 0.5 + 0.3, 2.6, 1.4, A.shade(dark, -0.1), 'flat');
    P.ell(28 + dx, 41 + b + lift * 0.3, 13, 8, fur);
    P.ell(30 + dx, 45 + b + lift * 0.3, 9, 3.6, belly, { bias: 0.05 });
    P.ell(19 + dx, 44 + b, 6.5, 7, fur, { bias: -0.05 });
    P.cap(legB[0][0] + dx, legB[0][1] + b, legB[0][2] + dx, legB[0][3], 2.8, 2, fur);
    P.ell(legB[0][2] + dx + 1.2, legB[0][3] + 0.2, 3, 1.6, A.shade(fur, -0.15));
    P.ell(39 + dx, 38 + b + lift, 8, 8.5, fur, { bias: 0.04 });
    for (let i = 0; i < 6; i++) {
      const mx = 32 + dx + i * 2;
      P.poly([mx, 31 + b + lift + i * 0.3, mx + 3, 26 + b + lift + Math.abs(i - 3), mx + 4, 32 + b + lift], A.shade(fur, i % 2 ? 0.15 : -0.1));
    }
    P.ell(41 + dx, 43 + b + lift, 5, 4, belly, { bias: 0.1 });
    for (let i = 0; i < 3; i++) P.poly([38 + dx + i * 3, 45 + b + lift, 40 + dx + i * 3, 50 + b + lift, 41.5 + dx + i * 3, 45 + b + lift], belly);
    P.cap(legF[0][0] + dx, legF[0][1] + b + lift, legF[0][2] + dx, legF[0][3] + lift * 0.5, 2.9, 2.1, fur);
    P.ell(legF[0][2] + dx + 1.2, legF[0][3] + lift * 0.5 + 0.2, 3, 1.6, A.shade(fur, -0.15));
    P.line(legF[0][2] + dx + 2, legF[0][3] + lift * 0.5, legF[0][2] + dx + 4, legF[0][3] + lift * 0.5 + 1, '#efe6d0');
    for (let i = 0; i < 5; i++) P.line(18 + dx + i * 4, 34 + b + lift * 0.2, 20 + dx + i * 4, 37 + b + lift * 0.2, dark);
    const hx = 48 + dx + (q.atk ? 3 : 0);
    const hy = 30 + b + lift + (q.hurt ? 3 : 0) + (q.atk ? 2 : 0);
    P.poly([hx - 6, hy - 3, hx - 5, hy - 13, hx - 1, hy - 5], A.shade(fur, -0.15));
    P.ell(hx, hy, 7, 6, fur, { bias: 0.05 });
    P.poly([hx - 3, hy - 4, hx - 1, hy - 14, hx + 3, hy - 4], fur, { gx: -0.6, gy: -0.6 });
    P.poly([hx - 1.5, hy - 5, hx - 0.6, hy - 11, hx + 1.4, hy - 5], A.mix(fur, PAL.rose, 0.5), 'flat');
    const jawOpen = q.atk ? 5 : q.hurt ? 2 : 0;
    P.cap(hx + 2, hy + 4, hx + 9, hy + 5 + jawOpen, 2.2, 1.5, A.shade(fur, -0.1));
    if (jawOpen) {
      P.poly([hx + 3, hy + 2.5, hx + 11, hy + 2, hx + 10, hy + 4 + jawOpen], PAL.ink);
      P.poly([hx + 4, hy + 3, hx + 10, hy + 2.8, hx + 9, hy + 3.4 + jawOpen * 0.7], A.shade(PAL.rose, -0.3), 'flat');
      P.poly([hx + 9, hy + 2.5, hx + 10, hy + 2.5, hx + 9.5, hy + 4.5], '#ffffff');
      P.poly([hx + 6, hy + 2.5, hx + 7, hy + 2.5, hx + 6.5, hy + 4], '#ffffff');
      P.poly([hx + 8, hy + 4 + jawOpen, hx + 9, hy + 4 + jawOpen, hx + 8.5, hy + 2 + jawOpen], '#ffffff');
    }
    P.cap(hx + 2, hy + 1, hx + 10, hy + 1.5, 3.2, 2.2, fur, { bias: 0.08 });
    P.ell(hx + 10.5, hy + 0.6, 1.5, 1.3, PAL.ink, 'flat');
    P.dot(hx + 10, hy, '#8a8aa0');
    P.ell(hx - 3, hy + 3, 3, 2.4, belly, { bias: 0.1 });
    P.line(hx + 2, hy - 3, hx + 6, hy - 1.5, A.shade(fur, -0.5));
    glowEye(P, hx + 3.5, hy - 1, c[1], 1.3, q.hurt);
    if (!q.hurt) P.line(hx + 1.5, hy - 2.8, hx + 5.5, hy - 1.6, PAL.ink);
  }

  function drawBat(P, c, q) {
    const a = c[0];
    const mem = A.mix(a, c[2], 0.35);
    const fl = q.pose === 'idle' ? (q.f % 2 ? 45 : -10) : q.atk ? 55 : q.hurt ? 30 : -20;
    const cy = 30 + (q.pose === 'idle' ? (q.f % 2 ? 3 : 0) : 0) + (q.hurt ? 2 : 0);
    const cx = 32 + q.dx;
    function wing(side, deg, col, bias) {
      const sx = cx + side * 3;
      const sy = cy - 2;
      const raw = [sx, sy, sx + side * 10, sy - 14, sx + side * 24, sy - 18, sx + side * 23, sy - 9, sx + side * 27, sy - 3, sx + side * 21, sy - 1, sx + side * 22, sy + 6, sx + side * 15, sy + 3, sx + side * 12, sy + 9, sx + side * 4, sy + 6];
      const pts = rotPts(raw, sx, sy, side * deg);
      P.poly(pts, col, { gx: -0.5, gy: -0.8, base: 0.5 + bias });
      const bone = A.shade(a, -0.35);
      P.line(pts[0], pts[1], pts[2], pts[3], bone);
      P.line(pts[2], pts[3], pts[4], pts[5], bone);
      P.line(pts[2], pts[3], pts[8], pts[9], bone);
      P.line(pts[2], pts[3], pts[12], pts[13], bone);
      P.line(pts[2], pts[3], pts[16], pts[17], bone);
      P.ell(pts[2], pts[3], 1.3, 1.3, A.shade(a, 0.2), 'flat');
      P.poly([pts[2], pts[3], pts[2] - side * 2, pts[3] - 3, pts[2] + side * 0.5, pts[3] - 1], c[2] === '#ffffff' ? '#ffffff' : '#f0e6d0');
    }
    wing(-1, fl, A.shade(mem, -0.15), -0.15);
    P.cap(cx - 2, cy + 7, cx - 3, cy + 11, 1, 0.8, A.shade(a, -0.3));
    P.cap(cx + 2, cy + 7, cx + 3, cy + 11, 1, 0.8, A.shade(a, -0.3));
    P.ell(cx, cy + 2, 6, 7.5, a);
    P.ell(cx + 1, cy + 4, 3.5, 4.5, A.mix(a, c[2], 0.4), { bias: 0.05 });
    for (let i = 0; i < 3; i++) P.line(cx - 1 + i * 1.5, cy + 2 + i, cx + 1 + i * 1.5, cy + 3 + i, A.shade(a, -0.3));
    const hx = cx + 2 + (q.atk ? 2 : 0);
    const hy = cy - 6;
    P.poly([hx - 4, hy - 1, hx - 6, hy - 10, hx - 1, hy - 3], a, { gx: -0.6 });
    P.poly([hx + 1, hy - 3, hx + 4, hy - 11, hx + 5, hy - 1], a, { gx: -0.6 });
    P.poly([hx - 4, hy - 2, hx - 5, hy - 7.5, hx - 2, hy - 3], A.mix(a, PAL.rose, 0.6), 'flat');
    P.ell(hx, hy, 5.5, 4.8, a, { bias: 0.08 });
    P.ell(hx + 4, hy + 1.5, 2.4, 2, A.shade(a, 0.15));
    P.dot(hx + 5.5, hy + 1, PAL.ink);
    glowEye(P, hx - 1.4, hy - 0.8, c[1], 1.3, q.hurt);
    glowEye(P, hx + 2.6, hy - 0.8, c[1], 1.2, q.hurt);
    if (q.atk) {
      P.ell(hx + 2, hy + 3.4, 2.8, 2, PAL.ink, 'flat');
      P.ell(hx + 2, hy + 4, 1.6, 0.9, PAL.rose, 'flat');
    }
    P.poly([hx, hy + 2.5, hx + 1, hy + 2.5, hx + 0.5, hy + 5], '#ffffff');
    P.poly([hx + 3, hy + 2.5, hx + 4, hy + 2.5, hx + 3.5, hy + 5], '#ffffff');
    wing(1, fl, mem, 0.05);
  }

  function drawGolem(P, c, q) {
    const a = c[0];
    const glow = c[1];
    const moss = c[2];
    const dk = A.shade(a, -0.5);
    const b = q.bob * 0.7;
    const dx = q.dx;
    const lean = q.atk ? 3 : q.hurt ? -3 : 0;
    P.cap(23 + dx, 48, 21 + dx, 59, 5.5, 5, A.shade(a, -0.2), { bias: -0.15 });
    P.ell(21 + dx, 59.5, 7, 2.6, A.shade(a, -0.3));
    P.cap(39 + dx, 48, 41 + dx, 59, 6, 5.5, a);
    P.ell(42 + dx, 59.5, 7.5, 2.8, A.shade(a, -0.1));
    const fa = q.atk ? [[18, 26, 12, 16], [10, 12]] : [[18, 27, 12, 41], [12, 46]];
    P.cap(fa[0][0] + dx + lean, fa[0][1] + b, fa[0][2] + dx + lean, fa[0][3] + b, 5, 4.4, A.shade(a, -0.25), { bias: -0.2 });
    P.ell(fa[1][0] + dx + lean, fa[1][1] + b, 6, 5.5, A.shade(a, -0.25), { bias: -0.2 });
    P.poly([14 + dx + lean, 24 + b, 30 + dx + lean, 17 + b, 47 + dx + lean, 21 + b, 51 + dx + lean, 38 + b, 43 + dx, 51, 22 + dx, 52, 15 + dx, 39 + b], a, { gx: -0.8, gy: -0.7 });
    P.poly([19 + dx, 46, 43 + dx, 46, 44 + dx, 51, 21 + dx, 52], A.shade(a, -0.25), { gx: -0.4 });
    P.line(16 + dx + lean, 30 + b, 22 + dx + lean, 34 + b, dk);
    P.line(40 + dx + lean, 22 + b, 37 + dx + lean, 28 + b, dk);
    P.line(37 + dx + lean, 28 + b, 39 + dx + lean, 31 + b, dk);
    P.line(24 + dx, 45, 28 + dx, 41 + b, dk);
    P.line(44 + dx + lean, 40 + b, 47 + dx + lean, 35 + b, dk);
    if (moss) {
      P.ell(24 + dx + lean, 20 + b, 6, 2.2, moss, { bias: 0.1 });
      P.ell(19 + dx + lean, 21 + b, 3, 2, moss, { bias: 0.1 });
      P.dot(22 + dx + lean, 22 + b, A.shade(moss, 0.4));
      P.dot(27 + dx + lean, 22.5 + b, A.shade(moss, -0.3));
    }
    const kx = 32 + dx + lean;
    const ky = 34 + b;
    P.ell(kx, ky, 5.5, 5.5, A.shade(a, -0.55), 'flat');
    P.ell(kx, ky, 4, 4, glow, { bias: 0.3 });
    P.ell(kx - 1, ky - 1, 1.6, 1.6, '#ffffff', 'flat');
    const gl = A.shade(glow, 0.2);
    P.line(kx + 4, ky - 2, kx + 9, ky - 6, gl);
    P.line(kx - 4, ky + 2, kx - 9, ky + 5, gl);
    P.line(kx + 2, ky + 4, kx + 4, ky + 10, gl);
    P.line(kx - 2, ky - 4, kx - 4, ky - 9, gl);
    const hx = 40 + dx + lean * 1.5;
    const hy = 14 + b + (q.hurt ? 2 : 0);
    P.poly([hx - 6, hy - 5, hx + 6, hy - 6, hx + 8, hy + 4, hx + 4, hy + 7, hx - 5, hy + 6], a, { gx: -0.8, gy: -0.8 });
    P.poly([hx - 5, hy - 5, hx + 6, hy - 6, hx + 5, hy - 3, hx - 4, hy - 2], A.shade(a, 0.3), 'flat');
    if (q.hurt) {
      P.line(hx, hy, hx + 6, hy + 1, PAL.ink);
    } else {
      P.rect(hx - 0.5, hy - 0.5, 7.5, 2.4, PAL.ink);
      P.rect(hx + 0.5, hy, 2.4, 1.4, glow);
      P.rect(hx + 4.2, hy, 2.4, 1.4, glow);
      P.dot(hx + 1, hy, '#ffffff');
      P.dot(hx + 4.7, hy, '#ffffff');
    }
    P.line(hx + 1, hy + 4, hx + 6, hy + 4, dk);
    const crys = function (x, y, h, ang) {
      const p = rotPts([x - 2, y, x, y - h, x + 2, y, x, y + 1.5], x, y, ang);
      P.poly(p, glow, { gx: -1, gy: -0.4, base: 0.6 });
      P.line(p[0], p[1], p[2], p[3], A.shade(glow, 0.7));
    };
    crys(20 + dx + lean, 22 + b, 9, -25);
    crys(25 + dx + lean, 19 + b, 11, -5);
    crys(16 + dx + lean, 27 + b, 6, -55);
    const na = q.atk ? [[48, 22, 54, 9], [55, 5]] : q.cast ? [[48, 23, 56, 30], [58, 27]] : [[48, 24, 52, 40], [53, 46]];
    P.ell(47 + dx + lean, 24 + b, 7.5, 7, a, { bias: 0.08 });
    crys(47 + dx + lean, 18 + b, 7, 20);
    P.cap(na[0][0] + dx + lean, na[0][1] + b, na[0][2] + dx + lean, na[0][3] + b, 5, 5.5, a);
    P.ell(na[1][0] + dx + lean, na[1][1] + b, 6.8, 6.4, a, { bias: 0.05 });
    P.line(na[1][0] + dx + lean - 3, na[1][1] + b + 1, na[1][0] + dx + lean + 2, na[1][1] + b + 3, dk);
    P.line(na[1][0] + dx + lean - 1, na[1][1] + b - 2, na[1][0] + dx + lean + 3, na[1][1] + b - 1, dk);
    if (q.cast) P.ell(na[1][0] + dx + lean + 3, na[1][1] + b - 1, 3, 3, glow, { bias: 0.4 });
  }

  function drawPlant(P, c, q) {
    const leaf = c[0];
    const pet = c[1];
    const sway = q.pose === 'idle' ? (q.f % 2 ? 1.5 : -0.5) : q.atk ? 6 : q.hurt ? -4 : 0;
    const hx = 38 + sway + q.dx * 0.5;
    const hy = 24 + (q.atk ? 4 : 0) + (q.hurt ? 2 : 0);
    for (let i = 0; i < 5; i++) {
      const rx = 22 + i * 5;
      P.cap(rx, 56, rx - 4 + i * 2, 61, 1.8, 0.8, A.shade(leaf, -0.4), { bias: -0.1 });
    }
    P.ell(31, 57, 11, 4, A.mix(leaf, '#5a3a2a', 0.6), { bias: -0.05 });
    P.poly([18, 52, 10, 44, 6, 46, 12, 54, 20, 56], A.shade(leaf, -0.15), { gx: -0.6, gy: -0.5 });
    P.line(19, 54, 9, 46, A.shade(leaf, -0.5));
    const pts = [[30, 56], [29, 48], [32, 40], [33 + sway * 0.3, 33], hx - 3, hy + 6];
    for (let i = 0; i < 3; i++) P.cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3 - i * 0.4, 2.6 - i * 0.4, leaf);
    P.cap(pts[3][0], pts[3][1], hx - 3, hy + 6, 2, 1.8, leaf);
    for (let i = 0; i < 4; i++) P.poly([29 + i * 1.2, 50 - i * 4, 26 + i * 1.2, 49 - i * 4, 29 + i * 1.2, 48 - i * 4], '#f0e6d0');
    P.poly([31, 48, 42, 40, 52, 42, 44, 48, 34, 50], leaf, { gx: -0.8, gy: -0.8 });
    P.line(32, 48, 50, 42, A.shade(leaf, -0.45));
    P.poly([30, 44, 20, 33, 12, 32, 16, 40, 28, 46], A.shade(leaf, 0.05), { gx: -0.8, gy: -0.8 });
    P.line(29, 44, 14, 33, A.shade(leaf, -0.45));
    for (let i = 0; i < 7; i++) {
      const an = (i / 7) * Math.PI * 2 + 0.3;
      const px = hx - 2 + Math.cos(an) * 9;
      const py = hy + Math.sin(an) * 8;
      P.ell(px, py, 5, 4, A.shade(pet, -0.18), { bias: -0.05 });
    }
    P.ell(hx, hy, 10, 9, pet, { bias: 0.03 });
    P.ell(hx - 4, hy - 4, 1.6, 1.2, A.shade(pet, 0.6), 'flat');
    P.ell(hx - 6, hy + 1, 1.2, 1, A.shade(pet, 0.6), 'flat');
    P.ell(hx - 1, hy - 6, 1, 0.8, A.shade(pet, 0.6), 'flat');
    const open = q.atk ? 7 : q.cast ? 4 : q.hurt ? 3 : 2.5;
    P.poly([hx - 1, hy + 1, hx + 11, hy - open, hx + 11, hy + open + 1], PAL.ink);
    P.poly([hx + 1, hy + 1, hx + 10, hy - open + 1.5, hx + 10, hy + open], A.shade(PAL.rose, -0.4), 'flat');
    for (let i = 0; i < 3; i++) {
      const tx = hx + 3 + i * 2.6;
      const t = (tx - hx + 1) / 12;
      P.poly([tx, hy + 1 - open * t - 0.4, tx + 1.6, hy + 1 - open * t - 0.4, tx + 0.8, hy + 1 - open * t + 2], '#fff6e0');
      P.poly([tx, hy + 1 + open * t + 0.4, tx + 1.6, hy + 1 + open * t + 0.4, tx + 0.8, hy + 1 + open * t - 2], '#fff6e0');
    }
    if (q.cast || q.atk) P.ell(hx + 3, hy + 1, 1.6, 1.6, c[2], { bias: 0.4 });
    if (!q.hurt) {
      glowEye(P, hx + 1, hy - 5, c[2], 1.2, false);
    } else {
      glowEye(P, hx + 1, hy - 5, c[2], 1.2, true);
    }
  }

  function drawSpirit(P, c, q) {
    const a = c[0];
    const fl = q.pose === 'idle' ? (q.f % 2 ? 2 : 0) : 0;
    const cx = 32 + q.dx;
    const cy = 26 + fl + (q.hurt ? 2 : 0);
    const wv = q.f % 2 ? 1.5 : -1.5;
    P.cap(cx - 2, cy + 6, cx - 8 + wv, cy + 18, 8, 5, A.shade(a, -0.1), { bias: -0.05 });
    P.cap(cx - 8 + wv, cy + 18, cx - 4 - wv, cy + 27, 5, 3, A.shade(a, -0.15), { bias: -0.1 });
    P.cap(cx - 4 - wv, cy + 27, cx - 12 + wv, cy + 33, 3, 0.8, A.shade(a, -0.2), { bias: -0.1 });
    P.cap(cx + 5, cy + 10, cx + 3 + wv, cy + 20, 2.5, 0.6, A.shade(a, -0.15));
    for (let i = 0; i < 5; i++) {
      const fx = cx - 7 + i * 3.4;
      const fh = 6 + (i % 2 ? 3 : 0) + (i === 2 ? 3 : 0) + (q.cast ? 3 : 0);
      P.cap(fx, cy - 5, fx + (i - 2) * 0.8 - wv * 0.5, cy - 6 - fh, 2.6, 0.5, A.shade(a, 0.2));
    }
    P.ell(cx, cy, 10, 9.5, a, { bias: 0.1 });
    const armY = q.atk ? -4 : q.cast ? -8 : 2;
    P.cap(cx + 6, cy + 5, cx + 14 + (q.atk ? 4 : 0), cy + 6 + armY, 2.6, 1.2, a);
    P.cap(cx - 7, cy + 5, cx - 13, cy + 8 + armY * 0.5, 2.4, 1, A.shade(a, -0.1));
    P.ell(cx + 1, cy + 1, 5.5, 5, c[1], { bias: 0.5 });
    if (q.hurt) {
      P.line(cx + 1, cy - 2, cx + 4, cy, PAL.night);
      P.line(cx + 1, cy + 1, cx + 4, cy - 1, PAL.night);
      P.line(cx + 6, cy - 2, cx + 9, cy, PAL.night);
      P.line(cx + 6, cy + 1, cx + 9, cy - 1, PAL.night);
    } else {
      P.ell(cx + 2.5, cy - 1, 1.8, 2.6, PAL.night, 'flat');
      P.ell(cx + 7.5, cy - 1, 1.6, 2.4, PAL.night, 'flat');
      P.dot(cx + 2.5, cy - 2, c[2] === '#ffffff' ? PAL.cyan : A.shade(a, 0.4));
      P.dot(cx + 7.5, cy - 2, A.shade(a, 0.4));
    }
    P.ell(cx + 5, cy + 4.5, q.atk ? 2 : 1.2, q.atk ? 2.2 : 1, PAL.night, 'flat');
    P.ell(cx - 5, cy - 5, 2.4, 1.4, '#ffffff', 'flat');
  }

  function drawDrake(P, c, q) {
    const a = c[0];
    const bel = c[1];
    const horn = c[2];
    const mem = A.mix(a, bel, 0.35);
    const b = q.bob * 0.7;
    const dx = q.dx;
    const flap = q.pose === 'idle' ? (q.f % 2 ? 18 : 0) : q.atk ? -12 : q.cast ? -20 : q.hurt ? 25 : 0;
    function wingPts(sx, sy, k) {
      return rotPts([sx, sy, sx - 6 * k, sy - 16 * k, sx - 20 * k, sy - 24 * k, sx - 18 * k, sy - 15 * k, sx - 26 * k, sy - 12 * k, sx - 20 * k, sy - 6 * k, sx - 24 * k, sy - 1 * k, sx - 14 * k, sy + 1, sx - 6 * k, sy + 4], sx, sy, flap);
    }
    const fw = wingPts(30 + dx, 32 + b, 0.85);
    P.poly(fw, A.shade(mem, -0.3), { gx: -0.5, gy: -0.6, base: 0.4 });
    P.line(fw[0], fw[1], fw[2], fw[3], A.shade(a, -0.5));
    P.line(fw[2], fw[3], fw[4], fw[5], A.shade(a, -0.5));
    P.cap(20 + dx, 44 + b, 10 + dx, 50, 5, 3.4, a, { bias: -0.05 });
    P.cap(10 + dx, 50, 3 + dx, 45, 3.4, 1.6, a, { bias: -0.08 });
    P.poly([3 + dx, 45, -1 + dx, 39, 5 + dx, 41, 7 + dx, 44], horn);
    P.cap(23 + dx, 47 + b, 21 + dx, 58, 2.8, 2.2, A.shade(a, -0.25), { bias: -0.2 });
    P.cap(37 + dx, 47 + b, 38 + dx, 58, 2.6, 2.1, A.shade(a, -0.25), { bias: -0.2 });
    P.ell(29 + dx, 42 + b, 12.5, 9, a);
    P.ell(31 + dx, 47.5 + b, 9.5, 3.6, A.mix(bel, a, 0.3), { bias: 0.05 });
    for (let i = 0; i < 5; i++) P.line(24 + dx + i * 3, 46 + b, 25 + dx + i * 3, 49.5 + b, A.shade(A.mix(bel, a, 0.3), -0.35));
    P.ell(21 + dx, 47 + b, 6, 6.5, a, { bias: -0.05 });
    P.cap(21 + dx, 51 + b, 19 + dx, 59, 3.2, 2.6, a);
    P.ell(20 + dx, 59.4, 3.8, 1.8, A.shade(a, -0.15));
    for (let i = 0; i < 3; i++) P.poly([22.5 + dx + i * 0.8, 59, 24.5 + dx + i * 0.8, 60.5, 22.5 + dx + i * 0.8, 60.5], horn);
    const nx = 44 + dx + (q.atk ? 4 : 0);
    const ny = 22 + b + (q.hurt ? 4 : 0) + (q.atk ? 3 : 0);
    P.cap(35 + dx, 38 + b, 40 + dx + (q.atk ? 2 : 0), 30 + b, 5.5, 4.4, a);
    P.cap(40 + dx + (q.atk ? 2 : 0), 30 + b, nx, ny + 2, 4.4, 3.6, a);
    P.cap(38 + dx, 39 + b, nx + 1.5, ny + 5.5, 1.8, 1.4, A.mix(bel, a, 0.35), { bias: 0.05 });
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const sx = 18 + dx + t * (nx - 20 - dx);
      const sy = 33 + b - t * (33 - ny) + (i < 3 ? 0 : -2);
      P.poly([sx - 1.8, sy + 1, sx, sy - 4.5 + (i % 2), sx + 1.8, sy + 1], A.shade(bel, -0.1));
    }
    P.cap(38 + dx, 45 + b, 40 + dx + (q.atk ? 4 : 0), 57, 3, 2.4, a);
    P.ell(41 + dx + (q.atk ? 4 : 0), 57.5, 3.6, 1.8, A.shade(a, -0.15));
    for (let i = 0; i < 3; i++) P.poly([42 + dx + (q.atk ? 4 : 0) + i * 0.8, 57, 44.5 + dx + (q.atk ? 4 : 0) + i * 0.8, 59, 42 + dx + (q.atk ? 4 : 0) + i * 0.8, 59], horn);
    const hx = nx + 3;
    const hy = ny - 2;
    P.cap(hx - 2, hy - 3, hx - 9, hy - 9, 1.8, 0.6, horn);
    P.cap(hx - 9, hy - 9, hx - 11, hy - 6, 0.9, 0.4, horn);
    P.ell(hx, hy, 6, 5, a, { bias: 0.08 });
    const jaw = q.atk ? 5 : q.cast ? 2.5 : 0;
    P.cap(hx + 1, hy + 3, hx + 10, hy + 4 + jaw, 2.4, 1.6, A.shade(a, -0.1));
    if (jaw) {
      P.poly([hx + 2, hy + 2, hx + 12, hy + 1.5, hx + 11, hy + 3.5 + jaw], PAL.ink);
      P.ell(hx + 7, hy + 2.5 + jaw * 0.4, 2.6, 1.6, PAL.ember, { bias: 0.4 });
      P.ell(hx + 8, hy + 2.4 + jaw * 0.4, 1.2, 0.8, PAL.gold, 'flat');
    }
    P.cap(hx + 1, hy + 0.5, hx + 11, hy + 1.5, 3.4, 2.3, a, { bias: 0.08 });
    P.cap(hx + 2, hy + 3, hx + 10, hy + 3.4, 1, 0.8, bel);
    P.poly([hx + 9, hy + 3.2, hx + 10, hy + 3.2, hx + 9.5, hy + 5], '#ffffff');
    P.poly([hx + 6, hy + 3.2, hx + 7, hy + 3.2, hx + 6.5, hy + 4.6], '#ffffff');
    P.dot(hx + 10, hy, PAL.ink);
    P.cap(hx - 1, hy - 4, hx - 6, hy - 6, 1.3, 0.5, horn);
    glowEye(P, hx + 3, hy - 1.3, PAL.gold, 1.4, q.hurt);
    if (!q.hurt) P.line(hx + 1, hy - 3.4, hx + 5.5, hy - 2.2, A.shade(a, -0.6));
    const nw = wingPts(34 + dx, 31 + b, 1);
    P.poly(nw, mem, { gx: -0.5, gy: -0.7, base: 0.5 });
    const bone = A.shade(a, -0.15);
    P.cap(nw[0], nw[1], nw[2], nw[3], 1.8, 1.4, a);
    P.cap(nw[2], nw[3], nw[4], nw[5], 1.4, 0.7, a);
    P.line(nw[2], nw[3], nw[8], nw[9], bone);
    P.line(nw[2], nw[3], nw[12], nw[13], bone);
    P.line(nw[2], nw[3], nw[14], nw[15], bone);
    P.poly([nw[2], nw[3], nw[2] - 1, nw[3] - 4, nw[2] + 1.5, nw[3] - 1], horn);
  }

  function drawBeast(P, c, q) {
    const fur = c[0];
    const tusk = c[1];
    const dark = A.shade(fur, -0.4);
    const b = q.bob * 0.8;
    const dx = q.dx;
    const lunge = q.atk ? 3 : 0;
    P.cap(14 + dx, 42 + b, 9 + dx, 47 + b, 2, 1, fur);
    P.cap(21 + dx, 46 + b, 19 + dx, 60, 3.6, 3, dark, { bias: -0.2 });
    P.cap(41 + dx + lunge, 46 + b, 44 + dx + lunge * 2, 60, 3.6, 3, dark, { bias: -0.2 });
    P.ell(28 + dx, 40 + b, 16, 12, fur);
    P.ell(24 + dx, 33 + b, 11, 9, fur, { bias: 0.08 });
    for (let i = 0; i < 9; i++) {
      const mx = 12 + dx + i * 3.6;
      const my = 30 + b - Math.sin(i / 8 * Math.PI) * 9;
      P.poly([mx - 2.6, my + 3, mx + (i < 5 ? -1 : 1), my - 5 - (i % 2) * 2, mx + 2.6, my + 3], A.shade(fur, i % 2 ? -0.3 : -0.45), { gx: -0.5 });
    }
    P.ell(31 + dx, 47 + b, 12, 4.5, A.shade(fur, 0.15), { bias: 0.05 });
    for (let i = 0; i < 6; i++) P.line(16 + dx + i * 4, 38 + b + (i % 2), 18 + dx + i * 4, 42 + b + (i % 2), dark);
    P.cap(17 + dx, 46 + b, 15 + dx, 60, 4.4, 3.6, fur);
    P.ell(16 + dx, 60, 4.6, 1.8, A.shade(fur, -0.25));
    P.cap(38 + dx + lunge, 47 + b, 38 + dx + lunge * 2, 60, 4.6, 3.8, fur);
    P.ell(39 + dx + lunge * 2, 60, 4.8, 1.8, A.shade(fur, -0.25));
    for (let i = 0; i < 3; i++) P.poly([41 + dx + lunge * 2 + i * 1.3, 59.6, 43.5 + dx + lunge * 2 + i * 1.3, 61, 41 + dx + lunge * 2 + i * 1.3, 61], tusk);
    const hx = 47 + dx + lunge * 2;
    const hy = 40 + b + (q.atk ? 3 : 0) + (q.hurt ? -3 : 0);
    P.cap(hx - 4, hy - 4, hx - 10, hy - 13, 2.4, 1, tusk);
    P.cap(hx - 10, hy - 13, hx - 6, hy - 17, 1, 0.5, tusk);
    P.ell(hx, hy, 8.5, 7.5, fur, { bias: 0.06 });
    P.poly([hx - 5, hy - 5, hx - 7, hy - 11, hx - 2, hy - 6], fur);
    P.cap(hx + 3, hy + 2, hx + 11, hy + 4, 4.6, 3.6, A.shade(fur, 0.1), { bias: 0.05 });
    P.ell(hx + 12, hy + 3.8, 2.4, 3.2, A.mix(fur, PAL.rose, 0.4), { bias: 0.1 });
    P.dot(hx + 12.5, hy + 3, PAL.ink);
    P.dot(hx + 12.5, hy + 5, PAL.ink);
    if (q.atk) {
      P.poly([hx + 3, hy + 6, hx + 11, hy + 6.5, hx + 9, hy + 10], PAL.ink);
      P.poly([hx + 4, hy + 6.5, hx + 9, hy + 6.8, hx + 8, hy + 8.5], A.shade(PAL.rose, -0.3), 'flat');
    }
    P.cap(hx + 7, hy + 6, hx + 11, hy - 2, 1.5, 0.5, tusk);
    P.cap(hx + 4, hy + 6, hx + 6, hy + 1, 1.1, 0.4, A.shade(tusk, -0.15));
    glowEye(P, hx + 2.5, hy - 2, c[2], 1.4, q.hurt);
    if (!q.hurt) P.line(hx, hy - 4.5, hx + 5, hy - 3, PAL.ink);
    P.line(hx - 6, hy + 4, hx - 2, hy + 6, dark);
  }

  function humanoidEnemyLook(type, def, c) {
    if (def.look) return normLook(Object.assign({}, def.look, { weapon: def.weapon || def.look.weapon }));
    if (type === 'bandit') return normLook({ skin: '#c99366', hair: '#2a1f2a', hairStyle: 'hood', eyes: '#ffd66b', outfit: c[0], outfit2: c[1], accent: c[2], build: 'slim', extra: ['mask'], weapon: def.weapon || 'dagger' });
    if (type === 'skeleton') return normLook({ skin: c[0], hair: '#000000', hairStyle: 'bald', eyes: c[2], outfit: c[1], outfit2: A.shade(c[1], -0.3), accent: '#8a6a4a', build: 'slim', weapon: def.weapon || 'sword' });
    if (type === 'mage') return normLook({ skin: '#cdbfe0', hair: '#2a1f3a', hairStyle: 'hood', eyes: c[1], outfit: c[0], outfit2: A.shade(c[0], -0.35), accent: c[1], build: 'slim', extra: ['mask'], weapon: def.weapon || 'staff' });
    if (type === 'knight') return normLook({ skin: '#c8b8a8', hair: '#3a2a2a', hairStyle: 'short', eyes: c[1], outfit: c[0], outfit2: A.shade(c[0], -0.3), accent: c[1], build: 'broad', weapon: def.weapon || 'shield' });
    if (type === 'boss') return normLook({ skin: '#cfc6d6', hair: '#f0f0ff', hairStyle: 'hood', eyes: c[1], outfit: c[0], outfit2: A.shade(c[0], -0.3), accent: c[1], build: 'medium', extra: ['horns', 'crown'], weapon: def.weapon || 'staff' });
    return normLook({ skin: '#e0b48c', hair: '#3a2a2a', hairStyle: 'short', eyes: '#3a2a1a', outfit: c[0], outfit2: c[1], accent: c[2], build: 'medium', weapon: def.weapon || 'sword' });
  }

  function humanoidGear(type, c, L, size) {
    const g = { scale: size };
    if (type === 'skeleton') Object.assign(g, { skeleton: true, glowEye: c[2], pendant: false, scarf: false, sleeve: c[0], pants: A.shade(c[1], -0.1) });
    if (type === 'mage') Object.assign(g, { robe: true, glowEye: c[1], pendant: false, cape: A.shade(c[0], -0.25) });
    if (type === 'knight') Object.assign(g, { armored: true, helmet: c[2], plume: c[1], glowEye: c[1], sleeve: A.mix(c[2], c[0], 0.3), pants: A.shade(c[2], -0.3), boots: A.shade(c[0], -0.2), cape: A.shade(c[0], -0.15), pendant: false });
    if (type === 'bandit') Object.assign(g, { pendant: false });
    if (type === 'boss') Object.assign(g, { robe: true, cape: A.shade(c[0], -0.2), glowEye: c[1], pendant: false });
    if (type === 'humanoid') Object.assign(g, { pendant: false });
    return g;
  }

  function bossAura(size, c, q) {
    const P = A.painter(64 * size, 64 * size, size);
    const cx = 31;
    const cy = 20 + (q.pose === 'idle' ? q.f % 2 : 0);
    const spread = q.cast ? 6 : q.atk ? 3 : 0;
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 4; i++) {
        const base = side < 0 ? -150 + i * 22 : -30 - i * 22;
        const r = 26 + spread - i * 2;
        const an = (base + side * spread) * Math.PI / 180;
        const tx = cx + Math.cos(an) * r;
        const ty = cy + 12 + Math.sin(an) * r * 0.9;
        const px = -Math.sin(an) * 3.2;
        const py = Math.cos(an) * 3.2;
        P.poly([cx + side * 2 + px, cy + 14 + py, tx, ty, cx + side * 2 - px, cy + 14 - py], A.mix(c[0], PAL.ink, 0.35 + i * 0.1), { gx: side * 0.6, gy: -0.6 });
        P.line(cx + side * 2, cy + 14, tx, ty, A.shade(c[1], -0.1));
      }
    }
    for (let i = 0; i < 12; i++) {
      const an = i / 12 * Math.PI * 2;
      const r1 = 11;
      const r2 = 14.5 + (i % 2) * 2.5;
      P.line(cx + 3 + Math.cos(an) * r1, cy - 6 + Math.sin(an) * r1, cx + 3 + Math.cos(an) * r2, cy - 6 + Math.sin(an) * r2, c[1]);
    }
    P.fill(cx - 12, cy - 18, cx + 18, cy + 6, function (lx, ly, px, py) {
      const d = Math.hypot(lx - cx - 3, ly - cy + 6);
      return d > 10.3 && d < 11.6 ? A.pack(A.shade(c[1], 0.3)) : 0;
    });
    return P;
  }

  function deadify(cv) {
    const mc = A.makeCanvas(cv.width, cv.height);
    mc.ctx.save();
    mc.ctx.translate(cv.width / 2, cv.height);
    mc.ctx.scale(1.08, 0.62);
    mc.ctx.drawImage(cv, -cv.width / 2, -cv.height);
    mc.ctx.restore();
    const img = mc.ctx.getImageData(0, 0, cv.width, cv.height);
    const px = img.data;
    for (let i = 0; i < px.length; i += 4) {
      if (!px[i + 3]) continue;
      const l = px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11;
      px[i] = (px[i] * 0.35 + l * 0.65) * 0.7;
      px[i + 1] = (px[i + 1] * 0.35 + l * 0.65) * 0.66;
      px[i + 2] = (px[i + 2] * 0.35 + l * 0.65) * 0.85;
      px[i + 3] = px[i + 3] > 0 ? 255 : 0;
    }
    mc.ctx.putImageData(img, 0, 0);
    return mc.canvas;
  }

  function translucent(cv, glowCol) {
    const mc = A.makeCanvas(cv.width, cv.height);
    const fl = A.flash(cv, glowCol);
    mc.ctx.globalAlpha = 0.35;
    mc.ctx.drawImage(fl, -1, 0);
    mc.ctx.drawImage(fl, 1, 0);
    mc.ctx.drawImage(fl, 0, -1);
    mc.ctx.drawImage(fl, 0, 1);
    mc.ctx.globalAlpha = 0.88;
    mc.ctx.drawImage(cv, 0, 0);
    return mc.canvas;
  }


  function alphaManeBack(P, c, q) {
    const b = q.bob * 0.6;
    const dx = q.dx;
    const lift = q.atk ? -4 : 0;
    const flick = q.f % 2;
    for (let i = 0; i < 9; i++) {
      const bx = 18 + dx + i * 3.2;
      const by = 36 + b + (i > 5 ? lift : 0);
      const h = 9 + Math.sin(i * 1.7) * 3 + (i > 3 && i < 8 ? 5 : 0) + ((i + flick) % 2) * 1.5;
      const lean = -3 - i * 0.2;
      P.poly([bx - 2.4, by, bx + lean, by - h, bx + 2.4, by - 1], A.mix(c[1], PAL.ink, 0.15), { gx: -0.4, gy: -0.9, base: 0.55 });
      P.poly([bx - 1, by - h * 0.45, bx + lean * 0.9, by - h + 1.5, bx + 1, by - h * 0.5], c[2], 'flat');
    }
    P.cap(4 + dx, 24 - flick * 2 + b, 1 + dx, 18 - flick * 2 + b, 2.4, 0.6, c[1]);
  }

  function alphaFront(P, c, q) {
    const b = q.bob * 0.6;
    const dx = q.dx;
    const lift = q.atk ? -4 : 0;
    const bone = '#e8dcc0';
    for (let i = 0; i < 3; i++) P.poly([34 + dx + i * 3, 34 + b + lift, 36 + dx + i * 3, 27 + b + lift - i, 38 + dx + i * 3, 34 + b + lift], bone, { gx: -0.6, gy: -0.8 });
    for (let i = 0; i < 3; i++) P.line(20 + dx + i * 5, 39 + b, 23 + dx + i * 5, 44 + b, c[1]);
    const hx = 48 + dx + (q.atk ? 3 : 0);
    const hy = 30 + b + lift + (q.hurt ? 3 : 0) + (q.atk ? 2 : 0);
    if (!q.hurt) {
      P.line(hx + 2, hy - 5, hx + 5, hy + 1, '#f0e0e0');
      P.line(hx + 3, hy - 5, hx + 6, hy + 1, A.shade(c[1], -0.3));
    }
    P.poly([hx + 8, hy + 3, hx + 9.5, hy + 3, hx + 8.7, hy + 6.5], '#ffffff');
    P.poly([hx + 5, hy + 3, hx + 6.5, hy + 3, hx + 5.7, hy + 6], '#ffffff');
  }

  function drawGriffin(P, c, q) {
    const body = A.mix(c[0], '#4a3e62', 0.5);
    const bodyD = A.shade(body, -0.22);
    const plume = A.mix(c[2], c[0], 0.18);
    const featherD = A.shade(plume, -0.28);
    const featherL = A.shade(plume, 0.22);
    const gold = c[1];
    const talon = A.mix(gold, '#6a5a4a', 0.55);
    const b = q.bob * 0.8;
    const dx = q.dx;
    const flap = q.pose === 'idle' ? (q.f % 2 ? 8 : -4) : q.atk ? -16 : q.cast ? -22 : q.hurt ? 18 : 0;
    function rp(x, y, sx, sy, deg) {
      const r = rotPts([x, y], sx, sy, deg);
      return [r[0], r[1]];
    }
    function quillF(bx, by, ex, ey, w, col, quill) {
      const vx = ex - bx;
      const vy = ey - by;
      const l = Math.max(0.01, Math.hypot(vx, vy));
      const nx = -vy / l;
      const ny = vx / l;
      const mx = bx + vx * 0.55;
      const my = by + vy * 0.55;
      P.poly([bx + nx * w, by + ny * w, mx + nx * w * 1.05, my + ny * w * 1.05, ex + nx * w * 0.25, ey + ny * w * 0.25, ex, ey, mx - nx * w * 0.55, my - ny * w * 0.55, bx - nx * w * 0.6, by - ny * w * 0.6], col, { gx: -0.5, gy: -0.7, base: 0.62 });
      if (quill) P.line(bx + vx * 0.1, by + vy * 0.1, bx + vx * 0.85, by + vy * 0.85, quill);
    }
    function wing(sx, sy, k, col, dark, light, near) {
      const wr = rp(sx - 9 * k, sy - 18 * k, sx, sy, flap);
      const tip = rp(sx - 19 * k, sy - 28 * k, sx, sy, flap);
      for (let i = 0; i < 6; i++) {
        const t = i / 5;
        const bx = tip[0] + (wr[0] - tip[0]) * t;
        const by = tip[1] + (wr[1] - tip[1]) * t;
        const len = (15 - i * 1.0) * k;
        const e = rotPts([bx - len * 0.92, by + len * (0.05 + i * 0.09)], bx, by, flap * 0.5);
        quillF(bx, by, e[0], e[1], 2.0 * k, i % 2 ? dark : A.shade(dark, -0.12), near ? A.shade(dark, 0.3) : null);
      }
      for (let i = 0; i < 5; i++) {
        const t = (i + 0.5) / 5;
        const bx = wr[0] + (sx - wr[0]) * t;
        const by = wr[1] + (sy - wr[1]) * t;
        const len = (10 - i * 0.9) * k;
        const e = rotPts([bx - len * 0.8, by + len * 0.62], bx, by, flap * 0.4);
        quillF(bx, by, e[0], e[1], 2.1 * k, i % 2 ? col : A.shade(col, -0.1), near ? A.shade(col, 0.28) : null);
      }
      P.cap(sx, sy, wr[0], wr[1], 3.2 * k, 2.4 * k, col, { bias: 0.04 });
      P.cap(wr[0], wr[1], tip[0], tip[1], 2.2 * k, 1.0 * k, col, { bias: 0.02 });
      for (let r = 0; r < 2; r++) {
        for (let i = 0; i < 6; i++) {
          const t = (i + 0.3) / 6;
          const ax0 = r ? wr[0] + (tip[0] - wr[0]) * t * 0.7 : sx + (wr[0] - sx) * t;
          const ay0 = r ? wr[1] + (tip[1] - wr[1]) * t * 0.7 : sy + (wr[1] - sy) * t;
          quillF(ax0, ay0 + 1.2 * k, ax0 - 3.4 * k, ay0 + 3.6 * k, 1.5 * k, r ? light : A.shade(light, -0.08), null);
        }
      }
      if (near) {
        P.line(sx, sy - 2.6 * k, wr[0], wr[1] - 2 * k, gold);
        P.line(wr[0], wr[1] - 2 * k, tip[0], tip[1] - 1, A.shade(gold, -0.2));
      }
      return tip;
    }
    wing(31 + dx, 32 + b, 0.85, featherD, A.shade(featherD, -0.2), plume, false);
    const sw = q.f % 2;
    P.cap(15 + dx, 45 + b, 9 + dx, 41 + b, 2.2, 1.6, body, { bias: -0.05 });
    P.cap(9 + dx, 41 + b, 5 + dx, 34 + b - sw, 1.6, 1.1, body, { bias: -0.05 });
    P.cap(5 + dx, 34 + b - sw, 4 + dx, 29 + b - sw * 2, 2.6, 1.4, featherD, { bias: -0.1 });
    P.cap(4 + dx, 31 + b - sw * 2, 2 + dx, 27 + b - sw * 2, 1.6, 0.6, plume);
    P.cap(23 + dx, 47 + b, 25 + dx, 58, 2.8, 2.0, bodyD, { bias: -0.2 });
    P.ell(26 + dx, 59.2, 3.2, 1.5, A.shade(bodyD, -0.15));
    const ax = q.atk ? 6 : 0;
    P.cap(37 + dx, 47 + b, 37 + dx + ax * 0.5, 58 - ax * 0.3, 2.2, 1.6, A.shade(talon, -0.25), { bias: -0.2 });
    for (let i = 0; i < 3; i++) P.cap(36 + dx + ax * 0.5 + i * 1.5, 58.5 - ax * 0.3, 37.5 + dx + ax * 0.5 + i * 1.6, 60.3 - ax * 0.3, 0.7, 0.4, PAL.ink);
    P.ell(27 + dx, 43 + b, 13, 8.2, body, { bias: 0.02 });
    P.ell(28 + dx, 47 + b, 9, 3.4, A.shade(body, 0.12), { bias: 0.05 });
    P.ell(18 + dx, 44.5 + b, 7, 7.5, body, { bias: -0.03 });
    for (let i = 0; i < 9; i++) {
      const fx = 12 + dx + i * 2.6;
      const fy = 39 + b + ((i * 7) % 5) * 1.4;
      P.line(fx, fy, fx + 1.6, fy + 2.2, bodyD);
      if (i % 2) P.line(fx + 0.6, fy - 2.2, fx + 1.8, fy - 0.6, A.shade(body, 0.25));
    }
    P.ell(18 + dx, 43 + b, 4.6, 4.6, A.shade(body, 0.08), { bias: 0.1 });
    P.cap(17 + dx, 48 + b, 15 + dx, 58, 3.2, 2.3, body, { bias: -0.05 });
    P.ell(15.5 + dx, 59.2, 3.6, 1.7, A.shade(body, -0.12));
    P.line(13 + dx, 59.6, 18.5 + dx, 59.6, A.shade(body, -0.35));
    P.ell(38.5 + dx, 39.5 + b, 9, 9.6, plume, { bias: 0.06 });
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < 3 - (r > 2 ? 1 : 0); i++) {
        const fx = 34.5 + dx + i * 3.6 + (r % 2) * 1.8;
        const fy = 34.5 + b + r * 3.3;
        P.ell(fx, fy, 1.8, 1.5, r < 2 ? featherL : plume, { bias: 0.08 });
        P.line(fx - 1.2, fy + 1.3, fx + 1.2, fy + 1.3, featherD);
      }
    }
    P.cap(42 + dx, 46 + b, 44 + dx + ax, 57 - ax * 0.4, 2.6, 1.8, talon, { bias: 0.02 });
    for (let i = 0; i < 3; i++) P.line(42.4 + dx + ax * 0.6, 49 + b + i * 2.6, 44.6 + dx + ax * 0.6, 49 + b + i * 2.6, A.shade(talon, -0.3));
    for (let i = 0; i < 3; i++) P.cap(42.5 + dx + ax + i * 1.6, 57.5 - ax * 0.4, 45 + dx + ax + i * 1.8, 60.2 - ax * 0.4, 0.8, 0.4, PAL.ink);
    const hx = 47 + dx + (q.atk ? 4 : 0);
    const hy = 23 + b + (q.hurt ? 4 : 0) + (q.atk ? 2 : 0);
    P.cap(39 + dx, 35 + b, hx - 1, hy + 3, 6.2, 5, plume, { bias: 0.04 });
    for (let i = 0; i < 5; i++) {
      const rx = hx - 3 - i * 1.6;
      const ry = hy - 2 + i * 1.8;
      P.cap(rx, ry, rx - 7 - i * 0.8, ry - 3 + i * 0.6, 2.0, 0.6, i % 2 ? featherD : plume, { bias: -0.05 });
    }
    P.ell(hx, hy, 6.4, 5.8, plume, { bias: 0.1 });
    P.ell(hx - 1, hy + 2.5, 4.5, 2.6, featherL, { bias: 0.1 });
    const open = q.atk ? 3 : q.cast ? 1.5 : 0;
    P.cap(hx + 4, hy - 0.5, hx + 11, hy + 0.5, 2.6, 1.6, gold, { bias: 0.12 });
    P.cap(hx + 11, hy + 0.5, hx + 13, hy + 3.5, 1.5, 0.6, gold, { bias: 0.05 });
    P.cap(hx + 4.5, hy + 3 + open, hx + 9.5, hy + 3.4 + open, 1.2, 0.8, A.shade(gold, -0.25));
    if (open) P.poly([hx + 5, hy + 1.8, hx + 11, hy + 2.4, hx + 10, hy + 3 + open], PAL.ink);
    P.line(hx + 6, hy + 1.1, hx + 10.5, hy + 1.6, A.shade(gold, -0.45));
    P.dot(hx + 6, hy - 1.2, A.shade(gold, 0.5));
    glowEye(P, hx + 2.5, hy - 1.5, '#ff4f6d', 1.5, q.hurt);
    if (!q.hurt) P.line(hx - 0.5, hy - 4, hx + 5, hy - 2.6, PAL.ink);
    wing(34 + dx, 31 + b, 1.05, plume, featherD, featherL, true);
  }

  function drawDevourer(P, c, q) {
    const skin = '#2b2142';
    const glow = c[1];
    const fin = c[2];
    const aur = PAL.aurora;
    const b = q.bob;
    const dx = q.dx;
    const rise = q.atk ? -3 : q.hurt ? 3 : 0;
    P.ell(30 + dx * 0.3, 59, 24, 3.6, '#1a1030', 'flat');
    P.ell(30 + dx * 0.3, 58.6, 21, 2.4, A.mix(fin, '#1a1030', 0.4), 'flat');
    P.ell(30 + dx * 0.3, 58.5, 14, 1.2, aur, 'flat');
    const pts = [];
    const N = 14;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const x = 18 + dx * t + t * 22 + Math.sin(t * Math.PI * 1.6 + 0.4) * 9;
      const y = 58 - t * 36 + rise * t - b * t;
      const r = 8.5 - t * 3.5;
      pts.push([x, y, r]);
    }
    for (let i = 0; i < N; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const t = i / N;
      const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
      const nx = Math.cos(ang - Math.PI / 2);
      const ny = Math.sin(ang - Math.PI / 2);
      const h = 7 + Math.sin(i * 1.3 + q.f) * 2.5;
      const col = i % 2 ? fin : aur;
      P.poly([p0[0] - nx * p0[2] * 0.6, p0[1] - ny * p0[2] * 0.6, p0[0] - nx * (p0[2] + h) - 3, p0[1] - ny * (p0[2] + h), p1[0] - nx * p1[2] * 0.6, p1[1] - ny * p1[2] * 0.6], A.mix(col, skin, 0.25 + t * 0.2), { gx: -0.4, gy: -0.8, base: 0.6 });
    }
    for (let i = 0; i < N; i++) P.cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2], skin, { bias: 0.02 });
    for (let i = 1; i < N; i += 1) {
      const p0 = pts[i];
      P.ell(p0[0] + p0[2] * 0.45, p0[1] + 0.5, p0[2] * 0.42, 1.4, A.mix(glow, skin, 0.55), 'flat');
      if (i % 3 === 0) P.ell(p0[0] - p0[2] * 0.2, p0[1] - 1, 1.1, 1.1, glow, 'flat');
    }
    const top = pts[N];
    const hx = top[0] + 4 + (q.atk ? 3 : 0);
    const hy = top[1] - 2;
    const jaw = q.atk ? 7 : q.cast ? 4 : 2;
    P.poly([hx - 8, hy - 2, hx - 3, hy - 12, hx - 1, hy - 5], fin, { gx: -0.5, gy: -0.8 });
    P.poly([hx - 3, hy - 3, hx + 2, hy - 14, hx + 3, hy - 4], A.mix(fin, aur, 0.4), { gx: -0.5, gy: -0.8 });
    P.poly([hx + 1, hy - 3, hx + 7, hy - 11, hx + 6, hy - 2], fin, { gx: -0.5, gy: -0.8 });
    P.poly([hx - 7, hy + 2, hx + 13, hy + 4 + jaw, hx + 12, hy + 7 + jaw, hx - 5, hy + 7], A.shade(skin, -0.1), { gx: -0.3, gy: -0.6 });
    P.poly([hx - 4, hy + 2, hx + 12, hy + 1.5, hx + 11, hy + 4 + jaw, hx - 2, hy + 5], PAL.ink);
    P.ell(hx + 4, hy + 3 + jaw * 0.4, 4.5, 1.5 + jaw * 0.25, glow, { bias: 0.35 });
    P.ell(hx + 4, hy + 3 + jaw * 0.4, 2, 0.8, '#ffffff', 'flat');
    P.poly([hx - 8, hy - 4, hx + 14, hy - 1, hx + 13, hy + 2, hx - 6, hy + 3], skin, { gx: -0.5, gy: -0.8, base: 0.6 });
    for (let i = 0; i < 5; i++) {
      P.poly([hx + i * 2.6, hy + 1.6, hx + 1.2 + i * 2.6, hy + 1.6, hx + 0.6 + i * 2.6, hy + 3.6], '#f4f0ff');
      P.poly([hx + 1 + i * 2.6, hy + 4 + jaw, hx + 2.2 + i * 2.6, hy + 4 + jaw, hx + 1.6 + i * 2.6, hy + 2 + jaw], '#f4f0ff');
    }
    glowEye(P, hx + 6, hy - 1.5, glow, 1.3, q.hurt);
    glowEye(P, hx + 2, hy - 2.5, glow, 1.1, q.hurt);
    glowEye(P, hx - 2, hy - 1.2, glow, 0.9, q.hurt);
    const sh = [[8, 20], [56, 30], [12, 40], [58, 50], [24, 12]];
    sh.forEach(function (s, i) {
      const yy = s[1] + ((q.f + i) % 2 ? -1 : 1);
      P.poly([s[0], yy - 3, s[0] + 1.8, yy, s[0], yy + 3, s[0] - 1.8, yy], i % 2 ? fin : aur, { gx: -0.5, gy: -0.6 });
    });
  }

  function bboxOf(cv) {
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    let x0 = cv.width, y0 = cv.height, x1 = -1, y1 = -1;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
      if (d[(y * cv.width + x) * 4 + 3] > 0) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    return { x0: x0, y0: y0, x1: x1, y1: y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  function topCenter(cv, bb) {
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    const row = bb.y0 + 3;
    let a = -1, z = -1;
    for (let x = 0; x < cv.width; x++) if (d[(row * cv.width + x) * 4 + 3] > 0) { if (a < 0) a = x; z = x; }
    return a < 0 ? (bb.x0 + bb.x1) / 2 : (a + z) / 2;
  }

  function bossHumanoidExtras(variant, cv, c, q, hd) {
    let bb = bboxOf(cv);
    if (bb.x1 < 0) return cv;
    const f = cv.width / 96;
    const back = A.painter(cv.width, cv.height, f);
    const front = A.painter(cv.width, cv.height, f);
    const L = bb.x0 / f, R = bb.x1 / f, T = bb.y0 / f, B = bb.y1 / f;
    const hx = topCenter(cv, bb) / f;
    bb = { x0: L, x1: R, y0: T, y1: B, w: bb.w / f, h: bb.h / f };
    const sway = q.pose === 'idle' ? q.f % 2 : 0;
    if (variant === 'capitao_varrick') {
      const px = L - 3;
      back.cap(px, B, px, T - 2, 1.3, 1.1, '#5a3a2a');
      back.ell(px, T - 3, 2.2, 2.2, PAL.gold);
      const fl = [px, T, px - 22, T + 2 + sway, px - 17, T + 13 + sway, px - 23, T + 25 + sway, px, T + 22];
      back.poly(fl, '#8b0000', { gx: -0.5, gy: -0.6, base: 0.55 });
      back.line(px - 1, T, px - 22, T + 2 + sway, PAL.gold);
      back.line(px - 1, T + 22, px - 23, T + 25 + sway, PAL.gold);
      back.ell(px - 10, T + 11 + sway, 4, 4, PAL.gold, 'flat');
      back.ell(px - 10, T + 11 + sway, 2.4, 2.4, '#8b0000', 'flat');
      back.poly([hx - 10, T + 14, hx + 2, T + 14, R + 4, B - 2 + sway, L - 2, B - 1], '#6a0010', { gx: -0.5, gy: -0.5, base: 0.45 });
      if (!hd) front.poly([hx - 9, T + 15, hx - 2, T + 12, hx + 3, T + 16, hx - 5, T + 19], PAL.gold, { gx: -0.6, gy: -0.8 });
    } else if (variant === 'chefe_contrabando') {
      const sx = (L + R) / 2;
      back.line(sx - 12, T + 10, sx + 12, B - 6, '#c8d0e0');
      back.line(sx - 12, T + 11, sx + 12, B - 5, '#8a90a8');
      back.line(sx + 12, T + 10, sx - 12, B - 6, '#c8d0e0');
      back.line(sx + 12, T + 11, sx - 12, B - 5, '#8a90a8');
      back.ell(sx - 12, T + 10, 1.6, 1.6, PAL.gold, 'flat');
      back.ell(sx + 12, T + 10, 1.6, 1.6, PAL.gold, 'flat');
      back.ell(L - 6, B - 6, 8, 7, '#7a5a3a');
      back.cap(L - 6, B - 13, L - 5, B - 16, 2, 1.4, '#5a3a2a');
      for (let i = 0; i < 6; i++) back.ell(L - 12 + i * 2.4, B - 1 + (i % 2), 1.6, 1, PAL.gold, 'flat');
      front.poly([hx - 13, T + 4, hx + 13, T + 4, hx + 10, T + 7, hx - 10, T + 7], '#1a1a2a', { gx: -0.4, gy: -0.6 });
      front.poly([hx - 7, T + 5, hx - 5, T - 5, hx + 5, T - 5, hx + 7, T + 5], '#2a2a3a', { gx: -0.5, gy: -0.7 });
      front.line(hx - 12, T + 4, hx + 12, T + 4, PAL.gold);
      front.line(hx - 6, T + 1, hx + 6, T + 1, A.shade(PAL.gold, -0.3));
      front.cap(hx - 4, T - 3, hx - 14, T - 12 - sway, 1.8, 0.6, '#ff4f6d');
      front.cap(hx - 6, T - 2, hx - 13, T - 8 - sway, 1, 0.5, PAL.gold);
    } else if (variant === 'lyra_corrompida') {
      const sx = hx;
      const sy = T + 16;
      const fl = q.pose === 'idle' ? (q.f % 2 ? 2 : 0) : q.cast ? -3 : 0;
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < 5; i++) {
          const ex = sx + side * (14 + i * 4);
          const ey = sy - 12 + i * 6 - fl;
          back.poly([sx + side * 2, sy, ex, ey, ex + side * 2, ey + 6, sx + side * 3, sy + 4], A.mix('#2a2433', '#ff4f6d', 0.08 * i), { gx: side * 0.4, gy: -0.6, base: 0.45 });
          back.line(sx + side * 2, sy, ex, ey, A.shade('#ff4f6d', -0.25));
        }
      }
      for (let i = 0; i < 8; i++) {
        const ex = L - 6 + ((i * 37) % (bb.w + 12));
        const ey = T + ((i * 23 + q.f * 5) % bb.h);
        front.dot(ex, ey, i % 2 ? '#ff7a59' : '#ff4f6d');
      }
      back.ell((L + R) / 2, B, bb.w * 0.6, 2.4, '#ff4f6d', 'flat');
      back.ell((L + R) / 2, B, bb.w * 0.45, 1.4, '#ffb347', 'flat');
    } else {
      return cv;
    }
    const bk = back.finish({ rim: false, top: 0.12, outline: PAL.ink, sel: 0.3 });
    const fr = front.finish({ rim: false, top: false, outline: PAL.ink, sel: 0.3 });
    const mc = A.makeCanvas(cv.width, cv.height);
    mc.ctx.drawImage(bk, 0, 0);
    mc.ctx.drawImage(cv, 0, 0);
    mc.ctx.drawImage(fr, 0, 0);
    return mc.canvas;
  }

  const CREATURES = { slime: drawSlime, wolf: drawWolf, bat: drawBat, golem: drawGolem, plant: drawPlant, spirit: drawSpirit, drake: drawDrake, beast: drawBeast };
  const HUMANOIDS = { bandit: 1, skeleton: 1, mage: 1, knight: 1, humanoid: 1, boss: 1 };

  function enemyColors(def) {
    const type = CREATURES[def.type] || HUMANOIDS[def.type] ? def.type : 'slime';
    const d = ENEMY_DEFAULTS[type];
    const src = Array.isArray(def.colors) ? def.colors : [];
    return [src[0] || d[0], src[1] || d[1], src[2] || d[2]];
  }

  function drawEnemy(def, pose, frame, res) {
    const K = res || 1;
    const type = CREATURES[def.type] || HUMANOIDS[def.type] ? def.type : 'slime';
    const size = Math.max(0.5, Math.min(3, +def.size || 1));
    const c = enemyColors(def);
    const q = ePose(pose, frame);
    if (HUMANOIDS[type]) {
      const L = humanoidEnemyLook(type, def, c);
      const g = humanoidGear(type, c, L, size * K);
      const hp = pose === 'dead' ? 'hurt' : pose;
      const P = humanoid(L, hp, frame, g);
      if (pose === 'dead') return A.flip(lieDown(P));
      let cv;
      if (q.cast) {
        P.outline(A.shade(c[1], 0.2), 0.9);
        cv = P.finish({ rim: { dx: 1, dy: 0, color: PAL.aurora, amt: 0.4 }, top: 0.16 });
      } else {
        cv = P.finish({ rim: { dx: 1, dy: 0, color: type === 'boss' ? c[1] : PAL.aurora, amt: 0.42 }, top: 0.16 });
      }
      cv = A.flip(cv);
      if (type === 'boss') {
        const aura = bossAura(size * K, c, q).finish({ rim: false, top: false, outline: PAL.ink, sel: 0.3 });
        const mc = A.makeCanvas(cv.width, cv.height);
        mc.ctx.drawImage(aura, 0, 0);
        mc.ctx.drawImage(cv, 0, 0);
        cv = mc.canvas;
      }
      if (def.variant) cv = bossHumanoidExtras(def.variant, cv, c, q);
      return cv;
    }
    const P = A.painter(64 * size * K, 64 * size * K, size * K);
    P.setLight(-0.45, -0.75, 0.5);
    if (K > 1) P.dither = false;
    const qq = q.pose === 'dead' ? ePose('hurt', 0) : q;
    if (def.variant === 'grifo_negro') drawGriffin(P, c, qq);
    else if (def.variant === 'devorador_auroras') drawDevourer(P, c, qq);
    else if (def.variant === 'lobo_alfa') {
      alphaManeBack(P, c, qq);
      drawWolf(P, [A.shade(c[0], 0.05), c[1], c[2]], qq);
      alphaFront(P, c, qq);
    } else CREATURES[type](P, c, qq);
    if (q.cast) P.outline(A.shade(c[type === 'golem' || type === 'spirit' ? 1 : type === 'slime' ? 0 : 1], 0.3), 0.9);
    let cv = P.finish({ rim: { dx: -1, dy: 0, color: '#fff6e0', amt: 0.16 }, top: 0.1 });
    if (type === 'spirit') cv = translucent(cv, c[0]);
    if (pose === 'dead') cv = deadify(cv);
    return cv;
  }

  A.enemyTypes = Object.keys(ENEMY_DEFAULTS);
  A.enemy = function (spriteDef, opts) {
    const def = spriteDef || { type: 'slime' };
    const o = opts || {};
    const pose = o.pose || 'idle';
    const frame = (o.frame | 0) % 4;
    const res = o.res || 1;
    return A.cached('en|' + enemyKey(def, pose, frame) + '|' + res, function () { return drawEnemy(def, pose, frame, res); });
  };
  A._bossExtras = bossHumanoidExtras;
  A._criaturas = CREATURES;
  A._coresPadrao = ENEMY_DEFAULTS;
  A._enemyQ = ePose;
  A._enemyColors = enemyColors;
  A._deadify = deadify;
  A._translucent = translucent;
})();
