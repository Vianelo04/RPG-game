(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const PAL = G.PAL;

  const SIZE = 96;
  const CX = 48;
  const EYE_Y = 47;
  const EYE_DX = 9;

  const EXPR = {
    neutral: { open: 1, low: 0, browIn: 0, browOut: 0, browY: 0, mouth: 'neutral', look: 0.4 },
    happy: { open: 0.62, low: 1.4, browIn: -1, browOut: 0, browY: -1.5, mouth: 'smile', blush: 1, look: 0.2 },
    sad: { open: 0.82, low: 0, droop: 1.6, browIn: -3, browOut: 1.2, browY: 0, mouth: 'frown', tears: 1, look: -0.2, blush: 0.4 },
    angry: { open: 0.78, low: 0.4, inner: 1.8, browIn: 3, browOut: -1.5, browY: 0.5, mouth: 'grit', vein: 1, look: 0 },
    surprised: { open: 1.32, low: -0.4, browIn: -2, browOut: -2, browY: -3.5, mouth: 'o', sweat: 1, iris: 0.78, look: 0, blush: 0.5 },
    determined: { open: 0.86, low: 0.5, inner: 0.9, browIn: 2, browOut: -0.8, browY: 0, mouth: 'set', look: 0.6 },
    smirk: { open: 0.82, low: 0.6, browIn: 0, browOut: 0, browY: 0, lidR: 0.5, browR: -2, mouth: 'smirk', look: 0.9, blush: 0.35 },
    hurt: { open: 0.55, low: 0.6, browIn: -2.5, browOut: 1, browY: 0.5, shutL: 1, mouth: 'grimace', sweat: 1, tears: 0.5, look: 0 },
    fear: { open: 1.22, low: -0.3, droop: 0.6, browIn: -3.2, browOut: 0.6, browY: -2, mouth: 'frown', sweat: 1, iris: 0.66, look: -0.4 }
  };

  function has(L, x) {
    return L.extra.indexOf(x) >= 0;
  }

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  function buildInfo(build) {
    if (build === 'broad') return { sw: 42, jaw: 2.5, neck: 8.5 };
    if (build === 'slim') return { sw: 30, jaw: -0.6, neck: 5.5 };
    if (build === 'small') return { sw: 26, jaw: -0.4, neck: 5.5 };
    if (build === 'old') return { sw: 31, jaw: 0.5, neck: 6 };
    return { sw: 34, jaw: 0.6, neck: 6.5 };
  }

  function headHW(y, jaw) {
    if (y < 24) return 0;
    if (y <= 46) {
      const d = y - 43;
      return Math.sqrt(Math.max(0, 18.5 * 18.5 - d * d)) * 0.94;
    }
    if (y > 64) return 0;
    const t = (y - 46) / 18;
    const base = 17.2 + jaw * 0.3;
    return 4.2 + jaw * 0.25 + (base - 4.2 - jaw * 0.25) * (1 - Math.pow(t, 1.7));
  }

  function drawBg(L) {
    const mc = A.makeCanvas(SIZE, SIZE);
    const ctx = mc.ctx;
    const acc = L.accent;
    const top = A.mix(A.mix(acc, PAL.violet, 0.45), PAL.night, 0.42);
    const mid = A.mix(PAL.indigo, acc, 0.18);
    const bot = PAL.night;
    ctx.drawImage(A.gradientCanvas(SIZE, SIZE, [[0, top], [0.55, mid], [1, bot]]), 0, 0);
    const img = ctx.getImageData(0, 0, SIZE, SIZE);
    const px = img.data;
    const glow = A.rgb(A.mix(acc, PAL.cream, 0.3));
    const aur = A.rgb(PAL.aurora);
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = (y * SIZE + x) * 4;
        const d = Math.hypot(x - CX, (y - 44) * 1.1) / 46;
        let k = clamp(1 - d, 0, 1);
        k = k * k * 0.55;
        const q = Math.floor(k * 6 + A.bayer(x, y)) / 6;
        px[i] += (glow[0] - px[i]) * q;
        px[i + 1] += (glow[1] - px[i + 1]) * q;
        px[i + 2] += (glow[2] - px[i + 2]) * q;
        const wave = 18 + Math.sin(x * 0.09 + 0.6) * 7 + Math.sin(x * 0.21) * 2;
        const band = Math.abs(y - wave);
        if (band < 5) {
          const a = (1 - band / 5) * 0.32;
          if (a > A.bayer(x + 1, y) * 0.4) {
            px[i] += (aur[0] - px[i]) * a;
            px[i + 1] += (aur[1] - px[i + 1]) * a;
            px[i + 2] += (aur[2] - px[i + 2]) * a;
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    const rnd = A.rng(A.strHash(acc));
    for (let i = 0; i < 16; i++) {
      const x = Math.floor(rnd() * 94) + 1;
      const y = Math.floor(rnd() * 60) + 1;
      ctx.fillStyle = A.alpha(i % 3 ? PAL.cream : acc, 0.35 + rnd() * 0.5);
      ctx.fillRect(x, y, 1, 1);
      if (i % 5 === 0) {
        ctx.fillStyle = A.alpha(PAL.cream, 0.25);
        ctx.fillRect(x - 1, y, 3, 1);
        ctx.fillRect(x, y - 1, 1, 3);
      }
    }
    return mc.canvas;
  }

  function drawFrame(ctx, L) {
    const acc = L.accent;
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(0, 0, SIZE, 1);
    ctx.fillRect(0, SIZE - 1, SIZE, 1);
    ctx.fillRect(0, 0, 1, SIZE);
    ctx.fillRect(SIZE - 1, 0, 1, SIZE);
    ctx.fillStyle = A.shade(acc, 0.35);
    ctx.fillRect(1, 1, SIZE - 2, 1);
    ctx.fillRect(1, 1, 1, SIZE - 2);
    ctx.fillStyle = A.shade(acc, -0.45);
    ctx.fillRect(1, SIZE - 2, SIZE - 2, 1);
    ctx.fillRect(SIZE - 2, 1, 1, SIZE - 2);
    const corner = function (x, y, sx, sy) {
      ctx.fillStyle = A.shade(acc, 0.55);
      ctx.fillRect(x, y, 5 * sx, 1);
      ctx.fillRect(x, y, 1, 5 * sy);
      ctx.fillStyle = PAL.cream;
      ctx.fillRect(x + sx, y + sy, 1, 1);
    };
    corner(2, 2, 1, 1);
    corner(SIZE - 3, 2, -1, 1);
    corner(2, SIZE - 3, 1, -1);
    corner(SIZE - 3, SIZE - 3, -1, -1);
  }

  function backHair(P, L, hc) {
    const st = L.hairStyle;
    P.dither = true;
    if (st === 'long') {
      P.poly([27, 30, 69, 30, 75, 62, 77, 96, 19, 96, 21, 62], A.shade(hc, -0.22), { gx: -0.6, gy: -0.2 });
      for (let i = 0; i < 7; i++) P.poly([20 + i * 8.5, 92, 24 + i * 8.5, 99, 28 + i * 8.5, 92], A.shade(hc, -0.28));
      for (let i = 0; i < 5; i++) P.line(24 + i * 3, 50, 22 + i * 2, 94, A.shade(hc, -0.5));
      for (let i = 0; i < 5; i++) P.line(72 - i * 3, 50, 74 - i * 2, 94, A.shade(hc, -0.5));
    } else if (st === 'bob') {
      P.fill(20, 22, 76, 70, function (lx, ly) {
        const nx = (lx - CX) / 25;
        const ny = (ly - 44) / 24;
        if (nx * nx + ny * ny > 1 || ly > 67 - Math.abs(lx - CX) * 0.05) return 0;
        return A.pack(A.shade(hc, -0.25));
      });
    } else if (st === 'ponytail') {
      P.cap(62, 30, 72, 40, 5.5, 5, hc, { bias: -0.08 });
      P.cap(72, 40, 75, 58, 5, 4.4, hc, { bias: -0.12 });
      P.cap(75, 58, 71, 80, 4.4, 1.2, hc, { bias: -0.16 });
      P.line(71, 42, 73, 70, A.shade(hc, -0.45));
      P.line(74, 46, 74, 64, A.shade(hc, 0.3));
    } else if (st === 'messy' || st === 'short' || st === 'spiky' || st === 'hero') {
      P.fill(24, 24, 72, 58, function (lx, ly) {
        const nx = (lx - CX) / 22;
        const ny = (ly - 40) / 17;
        return nx * nx + ny * ny <= 1 ? A.pack(A.shade(hc, -0.3)) : 0;
      });
    } else if (st === 'braid') {
      P.fill(25, 24, 71, 54, function (lx, ly) {
        const nx = (lx - CX) / 21.5;
        const ny = (ly - 39) / 16;
        return nx * nx + ny * ny <= 1 ? A.pack(A.shade(hc, -0.3)) : 0;
      });
    }
  }

  function hoodBack(P, L) {
    P.dither = true;
    P.ell(CX, 46, 28, 31, A.shade(L.outfit2, -0.25), { bias: -0.1 });
  }

  function torso(P, L, B) {
    const sw = B.sw;
    const of = L.outfit;
    const o2 = L.outfit2;
    const ac = L.accent;
    const hood = L.hairStyle === 'hood';
    P.dither = true;
    P.poly([CX - sw, 97, CX - sw, 88, CX - sw + 3, 80, CX - sw + 11, 75, CX - 6, 71, CX + 6, 71, CX + sw - 11, 75, CX + sw - 3, 80, CX + sw, 88, CX + sw, 97], of, { gx: -0.7, gy: -0.5, base: 0.56 });
    P.line(CX - sw + 9, 80, CX - sw + 10, 96, A.shade(of, -0.4));
    P.line(CX + sw - 9, 80, CX + sw - 10, 96, A.shade(of, -0.45));
    P.line(CX - sw + 4, 80, CX - sw + 11, 76, A.shade(of, 0.45));
    if (L.build === 'broad') {
      P.ell(CX - sw + 7, 81, 8, 5, o2, { bias: 0.05 });
      P.ell(CX + sw - 7, 81, 8, 5, A.shade(o2, -0.15));
      P.line(CX - sw + 2, 83, CX - sw + 12, 79, A.shade(o2, 0.5));
    }
    if (hood) {
      P.poly([CX - sw + 2, 97, CX - sw + 4, 82, CX - 12, 72, CX + 12, 72, CX + sw - 4, 82, CX + sw - 2, 97, CX + 16, 97, CX, 86, CX - 16, 97], o2, { gx: -0.7, gy: -0.4 });
      P.line(CX - 16, 96, CX, 86, A.shade(o2, -0.45));
      P.line(CX + 16, 96, CX, 86, A.shade(o2, -0.45));
      P.ell(CX, 86, 2.6, 2.6, ac, { bias: 0.2 });
      return;
    }
    P.poly([CX - 6.5, 71, CX + 6.5, 71, CX, 84], L.skin, { gx: 0, gy: -1.2, base: 0.4 });
    P.poly([CX - 7, 70, CX - 1, 85, CX - 5, 88, CX - 13, 75], o2, { gx: -0.8, gy: -0.4 });
    P.poly([CX + 7, 70, CX + 1, 85, CX + 5, 88, CX + 13, 75], o2, { gx: -0.8, gy: -0.4, base: 0.45 });
    P.line(CX - 7, 70, CX - 1, 85, A.shade(ac, -0.05));
    P.line(CX + 7, 70, CX + 1, 85, A.shade(ac, -0.25));
    P.line(CX - 12, 75, CX - 5, 87, A.shade(o2, -0.45));
    P.line(CX - 4, 72, CX - 1, 79, A.shade(ac, -0.35));
    P.line(CX + 4, 72, CX + 1, 79, A.shade(ac, -0.35));
    P.ell(CX, 86, 2.8, 2.8, ac, { bias: 0.22 });
    P.ell(CX, 86, 1.2, 1.2, A.mix(ac, PAL.cyan, 0.5), { bias: 0.4 });
    P.dot(CX - 1, 85, '#ffffff');
    for (let i = 0; i < 3; i++) P.dot(CX, 90 + i * 3, A.shade(o2, 0.4));
  }

  function neck(P, L, B) {
    P.dither = false;
    const nw = B.neck;
    P.rect(CX - nw, 56, nw * 2, 18, L.skin);
    P.fill(CX - nw, 56, CX + nw, 74, function (lx, ly) {
      if (lx < CX - nw || lx > CX + nw) return 0;
      const t = (lx - (CX - nw)) / (nw * 2);
      return A.pack(t > 0.62 || ly < 66 ? A.shade(L.skin, -0.32) : L.skin);
    });
    P.line(CX + 2, 66, CX + 3, 71, A.shade(L.skin, -0.45));
  }

  function ears(P, L) {
    P.dither = false;
    const sk = L.skin;
    const elf = has(L, 'ears');
    for (let s = -1; s <= 1; s += 2) {
      const ex = CX + s * 17.4;
      if (elf) {
        P.poly([ex - s * 1, 43, ex + s * 12, 33, ex + s * 4, 50, ex - s * 0.5, 53], sk, { gx: -s * 0.8, gy: -0.6 });
        P.line(ex + s * 1, 46, ex + s * 9, 36, A.shade(sk, -0.35));
      } else {
        P.ell(ex + s * 1, 48, 3.4, 5.2, sk, { bias: s < 0 ? 0.05 : -0.1 });
        P.ell(ex + s * 1.3, 48, 1.4, 2.8, A.shade(sk, -0.3), 'flat');
        P.line(ex + s * 1.6, 45.5, ex + s * 2.2, 50, A.shade(sk, -0.5));
      }
    }
  }

  function face(P, L, B) {
    P.dither = false;
    const ramp = A.rampP(L.skin);
    const jaw = B.jaw;
    P.fill(26, 22, 70, 66, function (lx, ly, px, py) {
      const hw = headHW(ly, jaw);
      if (hw <= 0 || Math.abs(lx - CX) > hw) return 0;
      const nx = (lx - CX) / (hw + 0.5);
      const ny = clamp((ly - 45) / 22, -1, 1);
      const nz = Math.sqrt(Math.max(0.05, 1 - nx * nx * 0.85 - ny * ny * 0.3));
      let t = P.lit(nx * 0.9, ny * 0.45, nz) + 0.1;
      if (ly > 58 && Math.abs(nx) < 0.5) t += 0.02;
      return P.pick(ramp, t, px, py);
    });
    const sh = A.pack(A.shade(L.skin, -0.18));
    P.fill(26, 22, 70, 42, function (lx, ly) {
      const hw = headHW(ly, jaw);
      if (hw <= 0 || Math.abs(lx - CX) > hw) return 0;
      const hl = 32 + Math.pow((lx - CX) / 17, 2) * 8;
      return ly < hl + 3.2 ? sh : 0;
    });
    if (L.build === 'old') {
      const wr = A.shade(L.skin, -0.28);
      P.line(CX - 6, 33, CX + 6, 33, wr);
      P.line(CX - 4, 35, CX + 4, 35, wr);
      P.line(CX - 9, 55, CX - 7, 59, wr);
      P.line(CX + 9, 55, CX + 7, 59, wr);
      for (let s = -1; s <= 1; s += 2) {
        P.line(CX + s * 15, 45, CX + s * 17, 44, wr);
        P.line(CX + s * 15, 47, CX + s * 17, 48, wr);
        P.line(CX + s * (EYE_DX - 3), 51.5, CX + s * (EYE_DX + 2), 51.5, wr);
      }
    }
  }

  function cheeks(P, L, E) {
    const amt = E.blush || 0;
    if (amt > 0) {
      const col = A.mix(L.skin, PAL.rose, 0.3 + amt * 0.25);
      P.ell(CX - 10, 54, 4.2, 2, col, 'flat');
      P.ell(CX + 10, 54, 4.2, 2, col, 'flat');
      if (amt >= 1) {
        const hc = A.mix(L.skin, PAL.rose, 0.75);
        for (let i = 0; i < 3; i++) {
          P.line(CX - 12 + i * 2, 55, CX - 11 + i * 2, 53, hc);
          P.line(CX + 8 + i * 2, 55, CX + 9 + i * 2, 53, hc);
        }
      }
    }
    if (has(L, 'freckles')) {
      const fc = A.mix(L.skin, '#7a3a20', 0.38);
      const pts = [[-11, 52], [-9, 53], [-12, 54], [-8, 51], [-10, 55], [-6, 52], [11, 52], [9, 53], [12, 54], [8, 51], [10, 55], [6, 52], [-2, 51], [2, 51]];
      pts.forEach(function (p) { P.dot(CX + p[0], p[1], fc); });
    }
  }

  function nose(P, L) {
    const d1 = A.shade(L.skin, -0.3);
    const d2 = A.shade(L.skin, -0.5);
    P.line(CX + 1, 48, CX + 2, 52, d1);
    P.dot(CX + 2, 53, d2);
    P.dot(CX - 1, 54, d1);
    P.dot(CX + 1, 54, d1);
    P.dot(CX, 52, A.shade(L.skin, 0.5));
  }

  function eye(P, L, side, E, blink) {
    const ex = CX + side * EYE_DX;
    const ey = EYE_Y;
    const ink = PAL.ink;
    const lashC = A.mix(ink, A.shade(L.hair, -0.6), 0.3);
    const hw = 4.8;
    const shut = blink || (side < 0 && E.shutL);
    let open = E.open;
    if (side > 0 && E.lidR) open *= E.lidR;
    if (shut) {
      if (side < 0 && E.shutL && !blink) {
        P.line(ex + 4, ey - 1, ex - 3, ey + 1, ink);
        P.line(ex + 4, ey + 3, ex - 3, ey + 1, ink);
        P.line(ex + 4, ey - 2, ex - 2, ey, ink);
      } else {
        P.fill(ex - hw - 1, ey - 2, ex + hw + 1, ey + 3, function (lx, ly) {
          const u = (lx - ex) / hw;
          if (Math.abs(u) > 1.05) return 0;
          const cy = ey + 1 + (1 - u * u) * 1.3;
          return Math.abs(ly - cy) < 0.8 ? A.pack(lashC) : 0;
        });
        P.dot(ex + side * (hw + 1), ey + 0.5, lashC);
      }
      return;
    }
    const up = 3.4 * open;
    const lo = 2.4 - (E.low || 0) * 0.55;
    const droop = E.droop || 0;
    const inner = E.inner || 0;
    const upper = function (lx) {
      const u = (lx - ex) / hw;
      const s = u * side;
      let y = ey - up * Math.pow(Math.max(0, 1 - u * u), 0.55);
      y += Math.max(0, s) * droop;
      y += Math.max(0, -s) * inner;
      return y - s * 0.6;
    };
    const lower = function (lx) {
      const u = (lx - ex) / hw;
      return ey + Math.max(0.4, lo) * Math.pow(Math.max(0, 1 - u * u), 0.8);
    };
    const look = (E.look || 0) * side * -0.3 + 0.6;
    const ix = ex + look;
    const iy = ey + 0.2 - (open > 1.1 ? 0.6 : 0);
    const ir = 3.1 * (E.iris || 1);
    const irRamp = [A.pack(A.shade(L.eyes, -0.65)), A.pack(A.shade(L.eyes, -0.35)), A.pack(L.eyes), A.pack(A.shade(L.eyes, 0.3)), A.pack(A.shade(L.eyes, 0.6))];
    const white = A.pack('#f6f2ff');
    const whiteSh = A.pack('#c7bfe0');
    P.fill(ex - hw - 1, ey - 6, ex + hw + 1, ey + 4, function (lx, ly) {
      const u = (lx - ex) / hw;
      if (Math.abs(u) > 1) return 0;
      const t = upper(lx);
      const b = lower(lx);
      if (ly < t || ly > b) return 0;
      const dx = lx - ix;
      const dy = ly - iy;
      const d = Math.sqrt(dx * dx + dy * dy * 0.85);
      if (d <= ir) {
        if (d > ir - 0.8) return A.pack(A.shade(L.eyes, -0.7));
        const pr = Math.sqrt((dx * dx) / 1.6 + dy * dy * 0.7);
        if (pr < 1.15 * (E.iris || 1)) return A.pack(ink);
        const k = clamp((dy + ir) / (ir * 2), 0, 1);
        const idx = ly - t < 1.4 ? 0 : k < 0.3 ? 1 : k < 0.62 ? 2 : k < 0.85 ? 3 : 4;
        return irRamp[idx];
      }
      return ly - t < 1.3 ? whiteSh : white;
    });
    P.fill(ex - hw - 1.5, ey - 7, ex + hw + 1.5, ey + 1, function (lx, ly) {
      const u = (lx - ex) / hw;
      if (u < -1.12 || u > 1.12) return 0;
      const t = upper(clamp(lx, ex - hw, ex + hw));
      const th = 1.3 + (u * side > 0.2 ? 0.6 : 0);
      return ly >= t - th && ly < t ? A.pack(lashC) : 0;
    });
    const tx = ex + side * (hw + 0.5);
    const ty = upper(ex + side * hw);
    P.dot(tx, ty - 1, lashC);
    P.dot(tx + side, ty - 2, lashC);
    const lc = A.pack(A.shade(L.skin, -0.42));
    P.fill(ex - hw, ey - 1, ex + hw, ey + 4, function (lx, ly) {
      const u = (lx - ex) / hw;
      if (Math.abs(u) > 0.85 || u * side < -0.6) return 0;
      const b = lower(lx);
      return ly > b && ly <= b + 1 ? lc : 0;
    });
    if (E.low > 1) {
      P.fill(ex - hw, ey, ex + hw, ey + 5, function (lx, ly) {
        const u = (lx - ex) / hw;
        if (Math.abs(u) > 0.8) return 0;
        const b = lower(lx) + 2;
        return ly > b && ly <= b + 1 ? A.pack(A.shade(L.skin, -0.2)) : 0;
      });
    }
    const hy = Math.max(iy - 1.6, upper(ix - 1) + 0.6);
    P.rect(Math.floor(ix - 1.8), Math.floor(hy), 2, 2, '#ffffff');
    P.dot(ix + 1.6, iy + 1.6, A.shade(L.eyes, 0.75));
    P.dot(ix + 1, iy + 2, '#ffffff');
  }

  function brows(P, L, E) {
    const col = L.hairStyle === 'bald' ? A.shade(L.skin, -0.45) : A.shade(L.hair, -0.42);
    const by = EYE_Y - 6.8 + (E.browY || 0) - (E.open > 1.1 ? 0.5 : 0);
    for (let s = -1; s <= 1; s += 2) {
      const ex = CX + s * EYE_DX;
      let inY = by + (E.browIn || 0);
      let outY = by + (E.browOut || 0) - 0.6;
      if (s > 0 && E.browR) { inY += E.browR; outY += E.browR - 1; }
      const ix = ex - s * 4.5;
      const ox = ex + s * 4.8;
      P.cap(ix, inY, ex + s * 1, (inY + outY) / 2 - 0.7, 1.15, 1.05, col, 'flat');
      P.cap(ex + s * 1, (inY + outY) / 2 - 0.7, ox, outY + 0.4, 1.05, 0.5, col, 'flat');
      if (L.build === 'old') P.dot(ox, outY + 1.5, col);
    }
  }

  function mouth(P, L, E) {
    const my = 58.5;
    const lip = A.mix(A.shade(L.skin, -0.5), PAL.rose, 0.25);
    const dark = A.mix(PAL.ink, '#5a1a2a', 0.6);
    const m = E.mouth;
    const hl = A.shade(L.skin, 0.4);
    if (m === 'smile') {
      P.fill(CX - 6, my - 2, CX + 6, my + 5, function (lx, ly) {
        const u = (lx - CX) / 5.5;
        if (Math.abs(u) > 1) return 0;
        const top = my - 1 + u * u * -0.6;
        const bot = my - 1 + 4.6 * Math.sqrt(Math.max(0, 1 - u * u));
        if (ly < top || ly > bot) return 0;
        if (ly < top + 1.3 && Math.abs(u) < 0.8) return A.pack('#ffffff');
        if (ly > bot - 1.8 && Math.abs(u) < 0.6) return A.pack(A.shade(PAL.rose, 0.1));
        return A.pack(dark);
      });
      P.line(CX - 6, my - 2, CX - 5, my - 1, lip);
      P.line(CX + 6, my - 2, CX + 5, my - 1, lip);
      P.dot(CX, my + 5, hl);
    } else if (m === 'frown') {
      P.line(CX - 3, my + 0.5, CX + 3, my + 0.5, lip);
      P.dot(CX - 4, my + 1.5, lip);
      P.dot(CX + 4, my + 1.5, lip);
      P.dot(CX, my + 2.5, hl);
    } else if (m === 'grit') {
      P.rect(CX - 5, my - 1, 10, 3.6, '#ffffff');
      P.line(CX - 5, my - 1, CX + 4, my - 1, dark);
      P.line(CX - 5, my + 2.4, CX + 4, my + 2.4, dark);
      P.line(CX - 6, my - 2, CX - 6, my + 2, dark);
      P.line(CX + 5, my - 2, CX + 5, my + 2, dark);
      P.line(CX - 6, my + 0.6, CX + 5, my + 0.6, A.shade('#ffffff', -0.35));
      for (let i = -2; i <= 2; i++) P.dot(CX + i * 2, my, A.shade('#ffffff', -0.3));
      P.dot(CX, my + 4, hl);
    } else if (m === 'o') {
      P.ell(CX, my + 1, 2.6, 3, dark, 'flat');
      P.ell(CX, my + 2.6, 1.6, 1, A.shade(PAL.rose, 0), 'flat');
      P.dot(CX, my + 5, hl);
    } else if (m === 'set') {
      P.line(CX - 4, my + 0.5, CX + 3, my + 0.5, lip);
      P.dot(CX - 5, my + 1, lip);
      P.dot(CX + 4, my + 1, lip);
      P.line(CX - 2, my + 2.5, CX + 1, my + 2.5, hl);
    } else if (m === 'smirk') {
      P.line(CX - 4, my + 1, CX + 2, my + 0.5, lip);
      P.line(CX + 2, my + 0.5, CX + 5, my - 1.5, lip);
      P.dot(CX + 6, my - 1.5, A.shade(L.skin, -0.3));
      P.dot(CX - 1, my + 2.5, hl);
    } else if (m === 'grimace') {
      P.fill(CX - 6, my - 2, CX + 6, my + 4, function (lx, ly) {
        const u = (lx - CX) / 5.5;
        if (Math.abs(u) > 1) return 0;
        const top = my - 1 + Math.abs(u) * 0.8;
        const bot = my + 2.6 - Math.abs(u) * 1.2;
        if (ly < top || ly > bot) return 0;
        return A.pack(ly < top + 2 ? '#ffffff' : dark);
      });
      P.line(CX - 4, my + 0.8, CX + 4, my + 0.8, A.shade('#ffffff', -0.35));
    } else {
      P.line(CX - 3, my + 0.5, CX + 2, my + 0.5, lip);
      P.dot(CX + 3, my, lip);
      P.dot(CX - 4, my, lip);
      P.line(CX - 1, my + 2.5, CX + 1, my + 2.5, hl);
    }
  }

  function wrinklesOld(P, L) {
    if (L.build !== 'old') return;
    const wr = A.shade(L.skin, -0.32);
    P.line(CX - 13, 56, CX - 11, 60, wr);
    P.line(CX + 13, 56, CX + 11, 60, wr);
  }

  function hairline(lx) {
    return 31 + Math.pow((lx - CX) / 17, 2) * 9;
  }

  function frontCap(P, L, hc, opt) {
    const o = opt || {};
    const ramp = A.rampP(hc);
    const rx = o.rx || 20.5;
    const ry = o.ry || 16.5;
    const cy = o.cy || 37;
    P.dither = true;
    P.fill(CX - rx - 1, cy - ry - 1, CX + rx + 1, cy + ry, function (lx, ly, px, py) {
      const nx = (lx - CX) / rx;
      const ny = (ly - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (ly > hairline(lx) && Math.abs(lx - CX) < 17.6) return 0;
      if (ly > cy + 6) return 0;
      const nz = Math.sqrt(1 - d);
      let t = P.lit(nx, ny, nz) + 0.05;
      if (d > 0.42 && d < 0.6 && ny < -0.15 && nx < 0.55) t = 1.2;
      return P.pick(ramp, t, px, py);
    });
    const ln = A.shade(hc, -0.42);
    for (let i = -3; i <= 3; i++) {
      const x0 = CX + i * 1.5;
      const x1 = CX + i * 5.2;
      P.line(x0, 23, x1, hairline(x1) - 1, i % 2 ? ln : A.shade(hc, -0.25));
    }
    P.dither = false;
  }

  function strand(P, hc, x0, x1, tx, ty, topY, bias) {
    const y0 = topY !== undefined ? topY : Math.min(hairline(x0), hairline(x1)) - 3;
    P.poly([x0, y0, x1, y0, tx, ty], hc, { gx: -0.8, gy: -1.1, base: 0.55 + (bias || 0) });
    P.line(x1, y0 + 1, tx, ty - 1, A.shade(hc, -0.45));
  }

  function bangs(P, L, hc, kind) {
    P.dither = true;
    if (kind === 'blunt') {
      P.fill(28, 24, 68, 41, function (lx, ly, px, py) {
        if (Math.abs(lx - CX) > 18.5) return 0;
        const bot = 39.5 - Math.abs(lx - CX) * 0.05;
        if (ly > bot || ly < 26) return 0;
        const t = 0.62 - (ly - 26) / 26 - (lx - CX) / 60;
        return P.pick(A.rampP(hc), t, px, py);
      });
      for (let i = -3; i <= 3; i++) P.line(CX + i * 5, 30, CX + i * 5.3, 39, A.shade(hc, -0.4));
      P.line(CX - 16, 40, CX + 16, 40, A.shade(hc, -0.55));
      return;
    }
    if (kind === 'side') {
      strand(P, hc, 30, 52, 30, 46, 27, 0.05);
      strand(P, hc, 40, 58, 38, 42, 26, 0.1);
      strand(P, hc, 50, 64, 52, 38, 26, 0.05);
      strand(P, hc, 58, 67, 65, 44, 29, -0.05);
      return;
    }
    if (kind === 'center') {
      strand(P, hc, 47, 36, 31, 44, 26, 0.08);
      strand(P, hc, 46, 40, 37, 40, 26, 0.1);
      strand(P, hc, 49, 60, 65, 44, 26, -0.05);
      strand(P, hc, 50, 56, 59, 40, 26, 0);
      return;
    }
    if (kind === 'spiky') {
      strand(P, hc, 30, 40, 33, 45, 28, 0.05);
      strand(P, hc, 36, 46, 39, 43, 27, 0.1);
      strand(P, hc, 43, 52, 46, 45, 26, 0.12);
      strand(P, hc, 50, 59, 55, 43, 26, 0.02);
      strand(P, hc, 56, 66, 63, 46, 28, -0.05);
      return;
    }
    if (kind === 'messy') {
      strand(P, hc, 29, 39, 29, 47, 28, 0.02);
      strand(P, hc, 34, 45, 38, 44, 26, 0.08);
      strand(P, hc, 41, 50, 42, 41, 25, 0.12);
      strand(P, hc, 46, 56, 52, 45, 25, 0.06);
      strand(P, hc, 53, 61, 60, 41, 27, 0.02);
      strand(P, hc, 58, 67, 67, 48, 29, -0.06);
      P.cap(45, 28, 36, 38, 1.4, 0.5, A.shade(hc, 0.25));
      return;
    }
    strand(P, hc, 30, 40, 31, 42, 28, 0.04);
    strand(P, hc, 37, 48, 40, 40, 26, 0.1);
    strand(P, hc, 46, 55, 51, 38, 26, 0.08);
    strand(P, hc, 53, 62, 59, 40, 27, 0.02);
    strand(P, hc, 59, 67, 66, 43, 29, -0.05);
  }

  function sideLocks(P, L, hc, len, w) {
    P.dither = true;
    P.cap(30.5, 36, 29.5, len, w, w * 0.45, hc, { bias: 0.05 });
    P.cap(65.5, 36, 66.5, len, w, w * 0.45, hc, { bias: -0.1 });
    P.line(31, 40, 30.5, len - 2, A.shade(hc, -0.45));
    P.line(65, 40, 66, len - 2, A.shade(hc, -0.5));
    P.line(29, 39, 28.5, len - 4, A.shade(hc, 0.4));
  }

  function frontHair(P, L, hc) {
    const st = L.hairStyle;
    if (st === 'bald') {
      P.ell(CX - 7, 29, 4, 2.2, A.shade(L.skin, 0.55), 'flat');
      P.dot(CX - 9, 29, '#ffffff');
      const stub = A.mix(L.skin, hc, 0.35);
      P.fill(28, 36, 68, 50, function (lx, ly, px, py) {
        const hw = headHW(ly, 0);
        const ax = Math.abs(lx - CX);
        if (ax > hw || ax < hw - 2.5 || ly > 49) return 0;
        return A.bayer(px, py) < 0.5 ? A.pack(stub) : 0;
      });
      return;
    }
    if (st === 'mohawk') {
      const stub = A.mix(L.skin, hc, 0.4);
      P.fill(28, 22, 68, 46, function (lx, ly, px, py) {
        const hw = headHW(ly, 0);
        if (Math.abs(lx - CX) > hw || ly > hairline(lx) - 2) return 0;
        return A.bayer(px, py) < 0.45 ? A.pack(stub) : 0;
      });
      P.dither = true;
      const pts = [];
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        pts.push(CX - 4 + t * 8, 40 - t * 4 - Math.sin(t * Math.PI) * 3);
      }
      P.poly([CX - 5, 34, CX - 8, 18, CX - 4, 6, CX + 2, 0, CX + 4, 8, CX + 9, 4, CX + 7, 16, CX + 12, 14, CX + 7, 26, CX + 5, 34], hc, { gx: -1.2, gy: -0.6 });
      P.line(CX - 2, 32, CX - 4, 8, A.shade(hc, 0.5));
      P.line(CX + 2, 32, CX + 3, 10, A.shade(hc, -0.45));
      P.line(CX + 4, 30, CX + 9, 17, A.shade(hc, -0.45));
      return;
    }
    if (st === 'hood') {
      const o2 = L.outfit2;
      P.dither = true;
      const ramp = A.rampP(o2);
      P.fill(18, 12, 78, 76, function (lx, ly, px, py) {
        const nx = (lx - CX) / 27;
        const ny = (ly - 43) / 29;
        const d = nx * nx + ny * ny;
        if (d > 1 || ly > 72) return 0;
        const ix = (lx - CX) / 19.5;
        const iy = (ly - 48) / 23;
        if (ix * ix + iy * iy < 1 && ly > 27) return 0;
        const t = P.lit(nx, ny, Math.sqrt(1 - d)) + 0.02;
        return P.pick(ramp, t, px, py);
      });
      const sh = A.pack(A.shade(L.skin, -0.45));
      const sh2 = A.pack(A.shade(L.skin, -0.25));
      P.fill(26, 24, 70, 66, function (lx, ly) {
        const ix = (lx - CX) / 19.5;
        const iy = (ly - 48) / 23;
        const d = ix * ix + iy * iy;
        if (d >= 1 || ly <= 27) return 0;
        if (Math.abs(lx - CX) > headHW(ly, 0)) return 0;
        return d > 0.88 && ly < 56 ? sh : d > 0.76 && ly < 44 ? sh2 : 0;
      });
      const trim = A.pack(A.shade(L.accent, -0.1));
      P.fill(26, 24, 70, 72, function (lx, ly) {
        const ix = (lx - CX) / 20.5;
        const iy = (ly - 48) / 24;
        const d = ix * ix + iy * iy;
        if (ly > 70 || ly < 26) return 0;
        const ix2 = (lx - CX) / 19.5;
        const iy2 = (ly - 48) / 23;
        return d <= 1 && ix2 * ix2 + iy2 * iy2 >= 1 ? trim : 0;
      });
      P.line(CX - 19, 40, CX - 12, 27, A.shade(o2, 0.45));
      P.line(CX, 14, CX + 2, 27, A.shade(o2, -0.45));
      strand(P, hc, 40, 50, 41, 38, 28, 0.05);
      strand(P, hc, 47, 56, 54, 37, 28, 0);
      return;
    }
    if (st === 'hero') {
      P.dither = true;
      const sp = [[-168, 4, 28], [-140, 8, 34], [-112, 10, 38], [-84, 10, 40], [-56, 8, 38], [-28, 5, 30]];
      sp.forEach(function (s, i) {
        const an = s[0] * Math.PI / 180;
        const sw = s[2] * Math.PI / 180;
        const bx = CX + Math.cos(an) * 13;
        const by = 35 + Math.sin(an) * 11;
        const tx = CX + Math.cos(an + sw) * (17 + s[1]);
        const ty = 35 + Math.sin(an + sw) * (13 + s[1]);
        const px = -Math.sin(an) * 8;
        const py = Math.cos(an) * 8;
        P.poly([bx + px, by + py, tx, ty, bx - px, by - py], hc, { gx: -0.9, gy: -0.9, base: 0.55 + (i % 2) * 0.08 });
        P.line((bx * 2 + tx) / 3, (by * 2 + ty) / 3, tx, ty, A.shade(hc, i < 3 ? 0.45 : -0.35));
      });
      frontCap(P, L, hc, { rx: 21, ry: 17 });
      strand(P, hc, 29, 41, 30, 47, 27, 0.08);
      strand(P, hc, 36, 50, 41, 44, 25, 0.14);
      strand(P, hc, 47, 57, 44, 49, 25, 0.12);
      strand(P, hc, 54, 63, 61, 41, 26, 0.02);
      strand(P, hc, 60, 68, 67, 46, 28, -0.06);
      sideLocks(P, L, hc, 52, 3.4);
      P.cap(33, 30, 44, 25, 1.4, 1.1, A.shade(hc, 0.6));
      P.cap(44, 25, 52, 24, 1.1, 0.7, A.shade(hc, 0.5));
      P.dither = false;
      return;
    }
    const caps = { short: 1, spiky: 1, long: 1, bob: 1, ponytail: 1, braid: 1, messy: 1 };
    if (!caps[st]) {
      frontCap(P, L, hc);
      bangs(P, L, hc, 'plain');
      return;
    }
    if (st === 'spiky') {
      P.dither = true;
      const sp = [[-150, 13], [-128, 15], [-105, 16], [-80, 16], [-58, 15], [-34, 13], [-12, 10], [-170, 9]];
      sp.forEach(function (s, i) {
        const an = s[0] * Math.PI / 180;
        const bx = CX + Math.cos(an) * 14;
        const by = 36 + Math.sin(an) * 12;
        const tx = CX + Math.cos(an) * (16 + s[1]);
        const ty = 36 + Math.sin(an) * (13 + s[1]);
        const px = -Math.sin(an) * 5.5;
        const py = Math.cos(an) * 5.5;
        P.poly([bx + px, by + py, tx, ty, bx - px, by - py], hc, { gx: -0.8, gy: -0.8, base: 0.5 + (i % 2) * 0.08 });
      });
    }
    if (st === 'messy') {
      P.dither = true;
      const tufts = [[29, 30, 21, 27, 23, 22], [36, 24, 31, 16, 36, 15], [46, 21, 47, 12, 52, 14], [57, 23, 63, 15, 66, 19], [65, 30, 73, 27, 75, 31], [67, 40, 74, 44, 72, 48], [29, 40, 23, 43, 22, 48]];
      tufts.forEach(function (t, i) {
        P.cap(t[0], t[1], t[2], t[3], 4, 2, hc, { bias: i > 3 ? -0.1 : 0.05 });
        P.cap(t[2], t[3], t[4], t[5], 2, 0.5, hc, { bias: i > 3 ? -0.1 : 0.05 });
      });
    }
    frontCap(P, L, hc, st === 'ponytail' ? { ry: 15.5, cy: 37.5 } : st === 'spiky' ? { rx: 21, ry: 17 } : null);
    if (st === 'short') {
      bangs(P, L, hc, 'plain');
      sideLocks(P, L, hc, 51, 3);
    } else if (st === 'spiky') {
      bangs(P, L, hc, 'spiky');
      sideLocks(P, L, hc, 50, 3.2);
    } else if (st === 'messy') {
      bangs(P, L, hc, 'messy');
      sideLocks(P, L, hc, 52, 3.4);
    } else if (st === 'long') {
      bangs(P, L, hc, 'center');
      sideLocks(P, L, hc, 92, 5.2);
    } else if (st === 'bob') {
      bangs(P, L, hc, 'blunt');
      sideLocks(P, L, hc, 64, 5.6);
      P.line(25, 64, 30, 66, A.shade(hc, -0.5));
      P.line(66, 66, 71, 64, A.shade(hc, -0.5));
    } else if (st === 'ponytail') {
      bangs(P, L, hc, 'side');
      sideLocks(P, L, hc, 56, 2.6);
      P.ell(64, 28, 2.6, 3.2, L.accent, { bias: 0.2 });
    } else if (st === 'braid') {
      bangs(P, L, hc, 'center');
      sideLocks(P, L, hc, 54, 3.4);
    }
  }

  function braidFront(P, L, hc) {
    if (L.hairStyle !== 'braid') return;
    P.dither = true;
    for (let i = 0; i < 9; i++) {
      const x = 33 - i * 0.9 + (i % 2 ? 1.2 : -1.2);
      const y = 54 + i * 4;
      P.ell(x, y, 4.4 - i * 0.12, 3, hc, { bias: 0.02 });
      P.line(x - 3, y + 1, x + 3, y - 1.5, A.shade(hc, -0.5));
    }
    P.ell(25, 90, 3, 2, L.accent, { bias: 0.15 });
    P.cap(25, 91, 23, 96, 2.4, 1, hc);
    P.cap(25, 91, 27, 96, 2.2, 1, A.shade(hc, -0.1));
  }

  function beard(P, L, hc, E) {
    if (!has(L, 'beard')) return;
    P.dither = true;
    const ramp = A.rampP(hc);
    P.fill(26, 46, 70, 72, function (lx, ly, px, py) {
      const hw = headHW(Math.min(ly, 63), 0.5) + 1.2;
      const ax = Math.abs(lx - CX);
      if (ly < 49 || ax > hw) return 0;
      if (ly > 64 + (1 - ax / 10) * 6) return 0;
      if (ly < 53 && ax < 13) return 0;
      if (ly < 56.5 && ax < 9) return 0;
      const t = 0.6 - (ly - 50) / 30 - (lx - CX) / 50;
      return P.pick(ramp, t, px, py);
    });
    P.cap(CX - 7, 56, CX - 1, 55.3, 1.6, 1.3, hc, { bias: 0.1 });
    P.cap(CX + 1, 55.3, CX + 7, 56, 1.3, 1.6, hc, { bias: -0.05 });
    for (let i = 0; i < 6; i++) P.line(CX - 10 + i * 4, 62, CX - 9 + i * 4, 67, A.shade(hc, -0.45));
    const m = E.mouth;
    if (m === 'smile' || m === 'grit' || m === 'o' || m === 'grimace') mouth(P, L, E);
    else P.line(CX - 3, 59, CX + 2, 59, A.shade(hc, -0.6));
  }

  function maskX(P, L) {
    if (!has(L, 'mask')) return;
    P.dither = true;
    const o2 = L.outfit2;
    P.fill(27, 49, 69, 70, function (lx, ly, px, py) {
      const hw = headHW(Math.min(ly, 64.5), 0) + 0.8;
      if (ly > 65 || Math.abs(lx - CX) > hw) return 0;
      const top = 50.5 + Math.abs(lx - CX) * 0.08 - (Math.abs(lx - CX) < 3 ? 1.2 : 0);
      if (ly < top) return 0;
      const t = 0.62 - (lx - CX) / 40 - (ly - 50) / 60;
      return P.pick(A.rampP(o2), t, px, py);
    });
    P.line(CX - 15, 51, CX + 15, 51, A.shade(o2, 0.45));
    P.line(CX + 2, 52, CX + 6, 62, A.shade(o2, -0.45));
    P.line(CX - 6, 56, CX - 2, 64, A.shade(o2, -0.35));
  }

  function extras(P, L) {
    const sk = L.skin;
    if (has(L, 'scar')) {
      const sc = A.mix(sk, '#b0405a', 0.5);
      P.line(CX - 13, 39, CX - 5, 55, sc);
      P.line(CX - 12, 39, CX - 4, 55, A.shade(sk, 0.4));
      for (let i = 0; i < 3; i++) P.line(CX - 12 + i * 2.6, 43 + i * 5, CX - 9 + i * 2.6, 42 + i * 5, A.shade(sc, -0.2));
    }
    if (has(L, 'eyepatch')) {
      const ink = '#1d1626';
      P.line(CX - 19, 36, CX + 18, 32, ink);
      P.line(CX - 19, 37, CX + 18, 33, ink);
      P.ell(CX - EYE_DX, EYE_Y, 5.6, 4.6, '#2a2236', { bias: 0.05 });
      P.dot(CX - EYE_DX - 2, EYE_Y - 2, '#6a5a7a');
    }
    if (has(L, 'glasses')) {
      const fr = A.mix('#2b2236', L.accent, 0.25);
      for (let s = -1; s <= 1; s += 2) {
        const ex = CX + s * EYE_DX;
        P.fill(ex - 7, EYE_Y - 6, ex + 7, EYE_Y + 6, function (lx, ly, px, py) {
          const d = Math.hypot((lx - ex) / 6.2, (ly - EYE_Y - 0.4) / 5.2);
          if (d > 1) return 0;
          if (d > 0.84) return A.pack(fr);
          const g = (lx - ex) + (ly - EYE_Y);
          if (g > -5.5 && g < -3.8) return A.pack(A.mix(P.get(px, py) ? '#ffffff' : '#ffffff', '#dff6ff', 0.3));
          return 0;
        });
      }
      P.line(CX - 3, EYE_Y - 1, CX + 3, EYE_Y - 1, fr);
      P.line(CX - EYE_DX - 6, EYE_Y - 1, CX - 18, EYE_Y - 2, fr);
      P.line(CX + EYE_DX + 6, EYE_Y - 1, CX + 18, EYE_Y - 2, fr);
    }
    if (has(L, 'earring')) {
      const g = L.accent;
      P.ell(CX + 18.6, 54.5, 1.6, 1.6, g, { bias: 0.25 });
      P.line(CX + 18.6, 52.5, CX + 18.6, 53, A.shade(g, -0.3));
      P.ell(CX + 18.6, 58, 1.2, 2, A.mix(g, PAL.cyan, 0.4), { bias: 0.3 });
      if (!has(L, 'ears')) {
        P.ell(CX - 18.6, 54.5, 1.4, 1.4, g, { bias: 0.2 });
      }
    }
    if (has(L, 'horns')) {
      const hn = '#e8dcc0';
      for (let s = -1; s <= 1; s += 2) {
        const x0 = CX + s * 10;
        P.cap(x0, 26, x0 + s * 6, 15, 3.4, 2.6, hn, { bias: s < 0 ? 0.05 : -0.1 });
        P.cap(x0 + s * 6, 15, x0 + s * 13, 9, 2.6, 1.6, hn, { bias: s < 0 ? 0.05 : -0.1 });
        P.cap(x0 + s * 13, 9, x0 + s * 17, 11, 1.6, 0.5, hn, { bias: s < 0 ? 0.1 : -0.1 });
        P.line(x0 + s * 1, 22, x0 + s * 4, 23, A.shade(hn, -0.45));
        P.line(x0 + s * 4, 17, x0 + s * 7, 18.5, A.shade(hn, -0.45));
        P.line(x0 + s * 9, 12, x0 + s * 11, 14, A.shade(hn, -0.45));
      }
    }
    if (has(L, 'hat')) {
      const h = L.outfit2;
      P.dither = true;
      P.ell(CX, 29, 31, 5.6, A.shade(h, -0.08), { bias: 0.05 });
      P.poly([CX - 16, 30, CX - 14, 15, CX - 6, 6, CX + 6, 5, CX + 14, 12, CX + 17, 30], h, { gx: -0.9, gy: -0.4 });
      P.rect(CX - 16, 23, 33, 4.2, L.accent);
      P.line(CX - 16, 23, CX + 16, 23, A.shade(L.accent, 0.5));
      P.line(CX - 16, 26, CX + 16, 26, A.shade(L.accent, -0.45));
      P.ell(CX + 10, 25, 2.6, 2.6, A.mix(L.accent, PAL.rose, 0.5), { bias: 0.2 });
      P.cap(CX + 12, 23, CX + 24, 8, 1.6, 0.6, '#fff1cf');
      P.cap(CX + 13, 23, CX + 22, 11, 1.4, 0.6, A.mix(L.accent, '#ffffff', 0.3));
      P.line(CX - 30, 30, CX + 30, 30, A.shade(h, 0.4));
      P.line(CX - 8, 7, CX - 13, 20, A.shade(h, 0.4));
    }
    if (has(L, 'crown')) {
      const g = '#ffd66b';
      P.dither = false;
      P.poly([CX - 13, 27, CX + 13, 27, CX + 14, 17, CX + 9, 21, CX + 5, 13, CX + 1, 20, CX - 1, 20, CX - 5, 13, CX - 9, 21, CX - 14, 17], g, { gx: -1, gy: -0.6 });
      P.rect(CX - 13, 24, 26, 3, A.shade(g, -0.25));
      P.ell(CX, 25.5, 1.8, 1.8, PAL.rose, { bias: 0.25 });
      P.ell(CX - 8, 25.5, 1.3, 1.3, PAL.cyan, { bias: 0.25 });
      P.ell(CX + 8, 25.5, 1.3, 1.3, PAL.aurora, { bias: 0.25 });
      P.dot(CX - 5, 13, '#ffffff');
      P.dot(CX + 5, 13, '#fff1cf');
    }
  }

  function overlays(P, L, E) {
    if (E.tears) {
      const tc = '#9fe8ff';
      const tw = '#ffffff';
      const ys = E.tears >= 1 ? 66 : 58;
      for (let s = -1; s <= 1; s += 2) {
        if (s < 0 && E.shutL) continue;
        const x = CX + s * (EYE_DX + 2.5);
        P.line(CX + s * (EYE_DX - 3), EYE_Y + 2.5, CX + s * (EYE_DX + 3), EYE_Y + 2.5, tc);
        P.cap(x, EYE_Y + 3, x - s * 0.5, ys, 1, 1.1, tc, 'flat');
        P.ell(x - s * 0.5, ys + 1, 1.5, 2, tc, 'flat');
        P.dot(x - s * 0.5 - 0.5, ys, tw);
        P.dot(x, EYE_Y + 5, tw);
      }
    }
    if (E.sweat) {
      const sx = 68;
      const sy = 30;
      P.poly([sx, sy - 5, sx - 3, sy + 1, sx + 3, sy + 1], '#bdf2ff');
      P.ell(sx, sy + 1.4, 3, 2.8, '#bdf2ff', { bias: 0.15 });
      P.dot(sx - 1, sy, '#ffffff');
      P.dot(sx - 1, sy + 1, '#ffffff');
    }
    if (E.vein) {
      const vc = '#ff3d5a';
      const vx = 62;
      const vy = 26;
      P.cap(vx - 3, vy - 3, vx - 1, vy - 1, 0.8, 0.8, vc, 'flat');
      P.cap(vx + 3, vy - 3, vx + 1, vy - 1, 0.8, 0.8, vc, 'flat');
      P.cap(vx - 3, vy + 3, vx - 1, vy + 1, 0.8, 0.8, vc, 'flat');
      P.cap(vx + 3, vy + 3, vx + 1, vy + 1, 0.8, 0.8, vc, 'flat');
    }
  }

  function drawPortrait(look, expr, blink) {
    if (look && look.species === 'cat' && A.catPortrait) return A.catPortrait(look, expr, blink);
    const L = A.normLook(look);
    const E = EXPR[expr] || EXPR.neutral;
    const B = buildInfo(L.build);
    const hc = L.hair;
    const P = A.painter(SIZE, SIZE, 1);
    P.setLight(-0.5, -0.65, 0.58);
    P.contrast = 0.55;
    if (L.hairStyle === 'hood') hoodBack(P, L);
    else backHair(P, L, hc);
    neck(P, L, B);
    torso(P, L, B);
    P.dither = false;
    P.ell(CX, 63, B.neck + 1, 3, A.shade(L.skin, -0.42), 'flat');
    ears(P, L);
    face(P, L, B);
    cheeks(P, L, E);
    nose(P, L);
    wrinklesOld(P, L);
    if (!has(L, 'beard')) mouth(P, L, E);
    eye(P, L, -1, E, blink);
    eye(P, L, 1, E, blink);
    beard(P, L, hc, E);
    maskX(P, L);
    frontHair(P, L, hc);
    braidFront(P, L, hc);
    P.dither = false;
    brows(P, L, E);
    extras(P, L);
    overlays(P, L, E);
    const ch = P.finish({ rim: { dx: 1, dy: 0, color: A.mix(L.accent, PAL.cream, 0.25), amt: 0.42 }, top: 0.14, sel: 0.3 });
    const mc = A.makeCanvas(SIZE, SIZE);
    if (A.PORTRAIT_BARE) {
      mc.ctx.drawImage(ch, 0, 0);
      return mc.canvas;
    }
    mc.ctx.drawImage(drawBg(L), 0, 0);
    mc.ctx.drawImage(ch, 0, 0);
    const vg = mc.ctx.createLinearGradient(0, 70, 0, 96);
    vg.addColorStop(0, 'rgba(20,11,38,0)');
    vg.addColorStop(1, 'rgba(20,11,38,0.45)');
    mc.ctx.fillStyle = vg;
    mc.ctx.fillRect(0, 70, SIZE, 26);
    drawFrame(mc.ctx, L);
    return mc.canvas;
  }

  A.portraitExpressions = Object.keys(EXPR);
  A.portrait = function (look, expr, opts) {
    const o = opts || {};
    const e = EXPR[expr] ? expr : 'neutral';
    const blink = !!o.blink;
    return A.cached('pt|' + (A.PORTRAIT_BARE ? 'b|' : '') + A.lookKey(look) + '|' + e + '|' + (blink ? 1 : 0), function () {
      return drawPortrait(look, e, blink);
    });
  };
})();
