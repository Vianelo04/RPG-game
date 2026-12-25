(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const R = A.Retro;
  const S = 128;
  const GY = 124;
  const DEEP = '#22151e';

  const BODY = {
    limo_tutorial: 'slime', limo_orvalho: 'slime', limo_cristal: 'slime', cinza_primeva: 'slime',
    brasa_viva: 'ember', centelha_errante: 'ember',
    lobinho_cinza: 'wolf', lobo_cinzento: 'wolf', lobo_neve: 'wolf', cao_guerra: 'wolf', lobo_carvao: 'wolf', lobo_aurora: 'wolf',
    caranguejo_cinza: 'crab',
    broto_espinho: 'plant', boca_abissal: 'plant',
    cogumelo_sussurro: 'mushroom'
  };
  const SMALL = { lobinho_cinza: 0.84, limo_tutorial: 1.0, limo_orvalho: 1.12, limo_cristal: 1.12, cinza_primeva: 1.15, broto_espinho: 1.25, boca_abissal: 1.3, cogumelo_sussurro: 1.2, brasa_viva: 1.2, centelha_errante: 1.2, caranguejo_cinza: 1.1 };

  function hx(c) { return c && c.length > 7 ? c.slice(0, 7) : c; }
  function ramp(c) { return R.ramp(c); }
  function lv(nx, ny) { return -0.55 * nx - 0.8 * ny; }
  function tone(p, v) {
    if (v > 0.78) return p[4];
    if (v > 0.3) return p[3];
    if (v > -0.25) return p[2];
    if (v > -0.72) return p[1];
    return p[0];
  }
  function hh(a, b, s) { return A.hash(a | 0, b | 0, s | 0); }

  function ell(b, cx, cy, rx, ry, p, bias, seed, rough) {
    b.ellipse(cx, cy, rx, ry, null, function (nx, ny, d, x, y) {
      return tone(p, lv(nx, ny) + (bias || 0) - d * 0.22 + (rough ? (hh(x, y, seed || 1) - 0.5) * rough : 0));
    });
  }

  function limb(b, x0, y0, x1, y1, w0, w1, p, bias) {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const r = w0 + (w1 - w0) * t;
      b.ellipse(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, null, function (nx, ny) { return tone(p, lv(nx, ny) * 0.9 + (bias || 0)); });
    }
  }

  function tri(b, pts, p, bias) {
    b.poly(pts, null, function (x, y, u, v) { return tone(p, 0.5 - u * 0.9 - v * 0.6 + (bias || 0)); });
  }

  function outline(b, k) {
    b.outline(function (n) { return A.mix(hx(n), DEEP, k === undefined ? 0.62 : k); });
  }

  function shadeEdge(b, k) {
    const src = b.c.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const c = src[y * S + x];
      if (!c) continue;
      if (!src[(y + 1) * S + x] || !src[y * S + x + 1]) b.c[y * S + x] = A.mix(hx(c), DEEP, k || 0.22);
    }
  }

  function glowOutline(b, col) {
    const src = b.c.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      if (src[y * S + x]) continue;
      let n = 0;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (src[(y + j) * S + x + i]) n++;
      if (n > 0 && A.bayer(x, y) < 0.35 + n * 0.04) b.c[y * S + x] = col;
    }
  }

  function Q(pose, f) {
    const q = { dx: 0, dy: 0, bob: 0, mouth: 0, eye: 'open', crouch: 0, glow: false, lie: false, lean: 0, snap: 0, f: f, pose: pose };
    if (pose === 'idle') q.bob = [0, -1, -1, 0][f % 4];
    else if (pose === 'attack') Object.assign(q, [{ dx: -3, crouch: 2 }, { dx: -6, crouch: 4, lean: -1 }, { dx: 8, mouth: 1, lean: 1, snap: 1 }, { dx: 12, mouth: 1, lean: 1, snap: 2 }, { dx: 4 }][f % 5]);
    else if (pose === 'cast') { q.glow = true; q.bob = [0, -2][f % 2]; q.mouth = f % 2; }
    else if (pose === 'hurt') Object.assign(q, { dx: -6, eye: 'shut', lean: -1, mouth: 1 });
    else if (pose === 'dead') Object.assign(q, { lie: true, eye: 'x' });
    else if (pose === 'guard') Object.assign(q, { crouch: 4, dx: -3, lean: 0 });
    else if (pose === 'victory') Object.assign(q, { bob: [-3, 0][f % 2], mouth: 1, lean: -1 });
    return q;
  }

  function eye(b, x, y, q, col, big) {
    if (q.eye === 'x') { b.set(x - 1, y - 1, DEEP); b.set(x + 1, y + 1, DEEP); b.set(x, y, DEEP); b.set(x + 1, y - 1, DEEP); b.set(x - 1, y + 1, DEEP); return; }
    if (q.eye === 'shut') { b.hline(x - 1, x + 2, y, DEEP); return; }
    b.rect(x - 1, y - 1, big ? 4 : 3, big ? 3 : 2, col);
    b.set(x + (big ? 1 : 1), y - (big ? 0 : 0), DEEP);
    if (big) b.set(x + 2, y, DEEP);
    b.set(x - 1, y - 1, '#fff8e8');
  }

  function wolf(b, c, q, k) {
    const lum = A.rgb(c[0]).reduce(function (a, v) { return a + v; }, 0);
    const f0 = ramp(lum < 240 ? A.mix(c[0], '#5e5a6e', 0.45) : c[0]);
    const fur = [A.mix(f0[0], DEEP, 0.35), f0[0], f0[1], f0[2], f0[3]];
    const far = fur.map(function (x) { return A.mix(x, DEEP, 0.3); });
    const lite = ramp(A.mix(c[2], c[0], 0.25));
    const ox = 60 + q.dx;
    const cr = q.crouch + (q.lie ? 24 : 0);
    const by = GY - 40 * k + cr + q.bob;
    const legs = function (x, p, ph, front) {
      const top = by + 4;
      if (q.lie) { limb(b, x, GY - 6, x + (front ? 14 : 10), GY - 3, 4, 3, p, 0); return; }
      if (front) {
        const wx = x + 2 + ph, wy = GY - 12;
        limb(b, x, top, wx, wy, 5.5 * k, 3.2, p, -0.25);
        limb(b, wx, wy, x + 3 + ph * 2, GY - 3, 3, 2.8, p, -0.3);
        b.ellipse(x + 6 + ph * 2, GY - 2, 4.5, 2.2, null, function (nx, ny) { return tone(p, lv(nx, ny) - 0.1); });
      } else {
        const kx = x + 4 + ph, ky = top + (GY - top) * 0.42;
        const hx2 = x - 5 + ph, hy2 = GY - 13;
        limb(b, x, top - 2, kx, ky, 8 * k, 5, p, -0.1);
        limb(b, kx, ky, hx2, hy2, 4.2, 3, p, -0.25);
        limb(b, hx2, hy2, x - 1 + ph * 2, GY - 3, 3, 2.6, p, -0.3);
        b.ellipse(x + 2 + ph * 2, GY - 2, 4.5, 2.2, null, function (nx, ny) { return tone(p, lv(nx, ny) - 0.1); });
      }
    };
    const ph = q.pose === 'attack' && q.f >= 2 && q.f <= 3 ? 3 : 0;
    legs(ox - 18 * k, far, -ph, false);
    legs(ox + 24 * k, far, ph, true);
    const tx = ox - 30 * k, ty = by - 4;
    const wag = q.pose === 'idle' ? [0, 1, 2, 1][q.f % 4] : q.pose === 'victory' ? 4 : q.pose === 'hurt' ? -6 : 0;
    limb(b, tx, ty, tx - 10 * k, ty - 8 * k - wag, 5 * k, 6 * k, fur, 0.1);
    limb(b, tx - 10 * k, ty - 8 * k - wag, tx - 18 * k, ty - 2 * k - wag * 0.5, 6 * k, 4 * k, fur, 0.2);
    ell(b, tx - 18 * k, ty - 2 * k - wag * 0.5, 4 * k, 4 * k, lite, 0.2);
    const furB = function (cx, cy, rx, ry, bias, seed) {
      b.ellipse(cx, cy, rx, ry, null, function (nx, ny, d, x, y) {
        let v = lv(nx, ny) + bias - d * 0.25 + (hh(x >> 1, y, seed) - 0.5) * 0.55;
        if (ny > 0.35) v -= (ny - 0.35) * 1.6;
        if (ny < -0.45 && nx > -0.7) v -= 0.55;
        return tone(fur, v);
      });
    };
    furB(ox - 18 * k, by, 13 * k, 13 * k, 0, 3);
    furB(ox - 2 * k, by + 1, 24 * k, 12 * k, -0.05, 5);
    furB(ox + 18 * k, by - 2, 13 * k, 15 * k, 0.1, 7);
    ell(b, ox + 22 * k, by + 5 * k, 8 * k, 9 * k, lite, 0, 9, 0.6);
    for (let i = 0; i < 5; i++) tri(b, [ox + 17 * k + i * 2.4 * k, by + 8 * k + i * 1.5, ox + 19 * k + i * 2.4 * k, by + 16 * k + i * 0.8, ox + 21 * k + i * 2.4 * k, by + 8 * k + i * 1.5], lite, -0.2);
    legs(ox - 22 * k, fur, ph, false);
    legs(ox + 20 * k, fur, -ph, true);
    const hx0 = ox + 30 * k + q.lean * 3, hy0 = (q.lie ? GY - 12 : by - 20 * k + (q.mouth && q.pose === 'victory' ? -4 : 0)) + q.lean * (q.pose === 'victory' ? -2 : 3);
    limb(b, ox + 20 * k, by - 8 * k, hx0 - 4 * k, hy0 + 2 * k, 10 * k, 8 * k, fur, 0.1);
    for (let i = 0; i < 6; i++) {
      const sx = ox + 26 * k - i * 5 * k, sy = by - 12 * k + i * 1.4 * k + (i === 0 ? -4 * k : 0);
      tri(b, [sx - 3 * k, sy + 3 * k, sx + 1 * k, sy - 5 * k, sx + 3 * k, sy + 3 * k], fur, 0.3);
    }
    const up = q.pose === 'victory' ? -1 : 0;
    tri(b, [hx0 - 6 * k, hy0 - 4 * k, hx0 - 3 * k, hy0 - 17 * k, hx0 + 1 * k, hy0 - 5 * k], far, 0.2);
    ell(b, hx0, hy0, 11 * k, 9 * k, fur, 0.15, 11, 0.4);
    const jaw = q.mouth ? 5 * k : 0;
    const sx0 = hx0 + 6 * k, sy0 = hy0 - 3 * k + up * 3;
    b.poly([sx0, sy0, sx0 + 15 * k, sy0 + 3 * k + up * 4, sx0 + 15 * k, sy0 + 7 * k + up * 4, sx0, sy0 + 8 * k], null, function (x, y, u, v) { return tone(fur, 0.55 - v * 1.3); });
    if (jaw) {
      b.poly([sx0, sy0 + 7 * k, sx0 + 12 * k, sy0 + 8 * k + jaw + up * 2, sx0 + 2 * k, sy0 + 10 * k + jaw * 0.6], null, function (x, y, u, v) { return tone(lite, 0.1 - v); });
      b.poly([sx0 + 1 * k, sy0 + 7 * k, sx0 + 13 * k, sy0 + 7 * k + up * 4, sx0 + 11 * k, sy0 + 8 * k + jaw * 0.7], '#6a1a24');
      b.set(sx0 + 10 * k, sy0 + 8 * k + up * 3, '#fff4e0'); b.set(sx0 + 6 * k, sy0 + 8 * k + up * 2, '#fff4e0');
    } else {
      b.poly([sx0 + 1 * k, sy0 + 6 * k, sx0 + 13 * k, sy0 + 6 * k + up * 3, sx0 + 13 * k, sy0 + 8 * k + up * 3, sx0 + 1 * k, sy0 + 9 * k], null, function () { return lite[1]; });
    }
    b.rect(sx0 + 14 * k, sy0 + 2 * k + up * 4, 3, 3, '#1a1418');
    b.set(sx0 + 14 * k, sy0 + 2 * k + up * 4, '#6a5a64');
    tri(b, [hx0 - 3 * k, hy0 - 6 * k, hx0 + 1 * k, hy0 - 19 * k, hx0 + 5 * k, hy0 - 6 * k], fur, 0.35);
    b.poly([hx0 - 1 * k, hy0 - 7 * k, hx0 + 1 * k, hy0 - 15 * k, hx0 + 3 * k, hy0 - 7 * k], fur[0]);
    eye(b, Math.round(hx0 + 5 * k), Math.round(hy0 - 2 * k), q, c[1], false);
    for (let i = 0; i < 40; i++) {
      const x = Math.round(ox - 34 * k + hh(i, 1, 21) * 64 * k), y = Math.round(by - 12 * k + hh(i, 2, 21) * 18 * k);
      const cc = b.get(x, y);
      if (cc === fur[2] || cc === fur[3]) { b.set(x, y, fur[1]); b.set(x + 1, y - 1, fur[1]); }
    }
  }

  function slime(b, c, q, k) {
    const body = ramp(c[0]);
    const dark = ramp(A.mix(c[1], c[0], 0.35));
    const ox = 62 + q.dx;
    let sq = q.pose === 'idle' ? [0, 1.5, 2.5, 1][q.f % 4] : q.pose === 'attack' ? [3, 5, -4, -3, 0][q.f % 5] : q.pose === 'guard' ? 4 : q.pose === 'hurt' ? -2 : q.pose === 'victory' ? [-4, 2][q.f % 2] : 0;
    if (q.lie) sq = 9;
    const rx = (25 + sq) * k, ry = (19 - sq) * k;
    const cy = GY - ry + (q.pose === 'victory' && q.f % 2 === 0 ? -6 : 0) + (q.pose === 'attack' && q.f === 2 ? -10 : 0);
    b.ellipse(ox, cy, rx, ry, null, function (nx, ny, d, x, y) {
      if (y > GY) return null;
      let v = lv(nx, ny) * 0.9 - d * 0.35;
      if (ny > 0.55) v -= 0.4;
      return tone(body, v);
    });
    b.ellipse(ox - 4 * k, cy + 4 * k, rx * 0.45, ry * 0.4, null, function (nx, ny, d, x, y) { return A.bayer(x, y) < 0.5 ? body[1] : null; });
    for (let i = 0; i < 4; i++) {
      const x = Math.round(ox - rx * 0.5 + hh(i, 3, 5) * rx), y = Math.round(cy + hh(i, 4, 5) * ry * 0.6);
      b.set(x, y, body[3]); b.set(x + 1, y, body[4]); b.set(x, y + 1, body[2]);
    }
    b.rect(Math.round(ox - rx * 0.5), Math.round(cy - ry * 0.62), 5, 2, '#ffffff');
    b.rect(Math.round(ox - rx * 0.5) - 1, Math.round(cy - ry * 0.62) + 2, 2, 2, body[4]);
    for (let x = Math.round(ox - rx + 2); x < ox + rx - 2; x++) b.set(x, GY, dark[1]);
    const ex = Math.round(ox + rx * 0.35), ey = Math.round(cy - ry * 0.05);
    if (q.eye === 'open') {
      const ec = q.dark ? c[1] : '#1a1824';
      b.rect(ex - 5, ey - 3, 3, 5, ec); b.set(ex - 5, ey - 3, '#ffffff');
      b.rect(ex + 3, ey - 3, 3, 5, ec); b.set(ex + 3, ey - 3, '#ffffff');
    } else { eye(b, ex - 4, ey, q, '#000', false); eye(b, ex + 4, ey, q, '#000', false); }
    if (q.mouth) { b.rect(ex - 1, ey + 4, 4, 3, '#4a1a2a'); b.hline(ex - 1, ex + 2, ey + 4, '#1a1824'); }
    else { b.set(ex - 1, ey + 4, '#1a1824'); b.set(ex, ey + 5, '#1a1824'); b.set(ex + 1, ey + 5, '#1a1824'); b.set(ex + 2, ey + 4, '#1a1824'); }
  }

  function ember(b, c, q, k) {
    const fl = [A.mix(c[0], '#3a0a0a', 0.45), A.mix(c[0], '#7a1a0a', 0.2), c[0], A.mix(c[0], c[1], 0.55), c[1], '#fff6d8'];
    const coal = ramp(c[2] && c[2] !== '#ffffff' ? c[2] : '#4a1a0a');
    const ox = 62 + q.dx;
    const base = GY - 18 + q.bob + (q.lie ? 10 : 0);
    const f = q.f;
    const hgt = (q.lie ? 22 : q.pose === 'cast' ? 58 : q.pose === 'attack' && q.f >= 2 ? 54 : 48) * k;
    for (let y = Math.round(base - hgt); y <= base + 6; y++) {
      const t = (y - (base - hgt)) / (hgt + 6);
      for (let x = ox - 30; x <= ox + 30; x++) {
        const wav = Math.sin(y * 0.35 + f * 1.6 + x * 0.05) * 3 * (1 - t);
        const w = (t < 0.72 ? Math.pow(t / 0.72, 0.7) : 1 - (t - 0.72) / 0.28 * 0.45) * 22 * k;
        const dx = x - ox - wav - (1 - t) * 6 * (q.lean || 0.4);
        if (Math.abs(dx) > w) continue;
        const nx = dx / Math.max(1, w);
        const tongue = Math.sin(x * 0.7 + f * 2.1) * 0.5 + 0.5;
        if (t < 0.25 && tongue < 0.35 + t) continue;
        let v = 1 - Math.abs(nx) * 1.1 - (1 - t) * 0.6 + (A.bayer(x, y) - 0.5) * 0.25;
        const idx = Math.max(0, Math.min(5, Math.floor(v * 4 + 1.5)));
        b.set(x, y, fl[idx]);
      }
    }
    for (let i = 0; i < 6; i++) {
      const sx = ox - 18 + Math.floor(hh(i, f, 9) * 36), sy = Math.round(base - hgt - 4 - hh(i, f + 3, 9) * 14);
      b.set(sx, sy, fl[i % 2 ? 4 : 3]); b.set(sx, sy + 1, fl[2]);
    }
    const cy = base - 4 * k;
    b.ellipse(ox, cy, 10 * k, 8 * k, null, function (nx, ny, d, x, y) {
      const crack = Math.abs((x - ox) - (y - cy) * 0.8 + 3) < 0.7 || Math.abs((x - ox) * 0.5 + (y - cy) - 3) < 0.6 || Math.abs((x - ox) + 4 - (y - cy) * -1.2) < 0.6 && y > cy;
      if (crack) return d < 0.7 ? fl[4] : fl[3];
      return tone(coal, lv(nx, ny) - d * 0.2 + (hh(x, y, 4) - 0.5) * 0.4);
    });
    const ex = Math.round(ox + 4 * k), ey = Math.round(cy - 2 * k);
    if (q.eye === 'open') { b.rect(ex - 4, ey - 2, 3, 4, fl[5]); b.rect(ex + 2, ey - 2, 3, 4, fl[5]); b.set(ex - 3, ey, fl[4]); b.set(ex + 3, ey, fl[4]); }
    else { eye(b, ex - 3, ey, q, fl[5], false); eye(b, ex + 3, ey, q, fl[5], false); }
    if (q.mouth) b.rect(ex - 1, ey + 4, 4, 2, fl[5]);
  }

  function crab(b, c, q, k) {
    const shell = ramp(c[0]);
    const red = ramp(c[1]);
    const far = red.map(function (x) { return A.mix(x, DEEP, 0.3); });
    const ox = 60 + q.dx;
    const cr = q.crouch + (q.lie ? 10 : 0);
    const by = GY - 26 * k + cr + q.bob;
    const step = q.pose === 'idle' ? [0, 1, 0, -1][q.f % 4] : 0;
    for (let i = 0; i < 3; i++) {
      const lx = ox - 14 * k + i * 12 * k;
      const s = (i % 2 ? step : -step);
      const dir = i === 2 ? 1 : -1;
      limb(b, lx + 2, by + 6, lx + dir * 10 * k + s, by - 1 * k, 3, 2.6, far, 0);
      limb(b, lx + dir * 10 * k + s, by - 1 * k, lx + dir * 15 * k + s, GY - 1, 2.6, 1.4, far, 0);
    }
    const bx = ox + 26 * k + (q.snap ? 4 : 0), byc = by - 4 * k - (q.snap ? 6 : 0);
    limb(b, ox + 10 * k, by + 2, bx - 6 * k, byc + 6 * k, 3, 3, far, 0);
    ell(b, bx - 2 * k, byc, 8 * k, 6 * k, far, 0.1);
    b.ellipse(ox, by, 26 * k, 15 * k, null, function (nx, ny, d, x, y) {
      if (ny > 0.62) return null;
      let v = lv(nx, ny) * 1.0 - d * 0.3 + (hh(x, y, 3) - 0.5) * 0.3;
      return tone(shell, v);
    });
    for (let x = Math.round(ox - 24 * k); x <= ox + 24 * k; x++) {
      const y = Math.round(by + 15 * k * 0.62);
      b.set(x, y, shell[0]);
      if ((x + 1) % 7 === 0) { b.set(x, y - 1, shell[1]); }
    }
    for (let i = 0; i < 5; i++) {
      const sx = ox - 16 * k + i * 8 * k, sy = by - 13 * k + Math.abs(i - 2) * 1.5 * k;
      tri(b, [sx - 2, sy + 3, sx, sy - 3, sx + 2, sy + 3], shell, 0.4);
    }
    b.ellipse(ox - 6 * k, by - 6 * k, 10 * k, 4 * k, null, function (nx, ny, d, x, y) { return A.bayer(x, y) < 0.4 ? shell[3] : null; });
    for (let i = 0; i < 3; i++) {
      const lx = ox - 12 * k + i * 12 * k;
      const s = (i % 2 ? -step : step);
      const dir = i === 0 ? -1 : 1;
      limb(b, lx, by + 8, lx + dir * 11 * k + s, by + 2 * k, 3.4, 3, red, 0.1);
      limb(b, lx + dir * 11 * k + s, by + 2 * k, lx + dir * 16 * k + s, GY - 1, 3, 1.6, red, -0.1);
    }
    const ex = Math.round(ox + 12 * k), ey = Math.round(by - 16 * k);
    [[ex - 4, 0], [ex + 3, 1]].forEach(function (e) {
      b.vline(e[0], ey, by - 10 * k, red[1 + e[1]]);
      b.vline(e[0] + 1, ey, by - 10 * k, red[2 + e[1]]);
      b.ellipse(e[0] + 1, ey - 1, 2.6, 2.6, null, function (nx, ny) { return tone(['#1a1418', '#2a2228', '#3a3238', c[2] || '#ffd66b', '#ffffff'], lv(nx, ny) * 1.4); });
      if (q.eye !== 'open') b.hline(e[0] - 1, e[0] + 3, ey - 1, DEEP);
    });
    const cx = ox + 30 * k + (q.snap ? 6 : 0) + q.lean * 2, cy = by - 4 * k - (q.snap ? 10 : 0) - (q.pose === 'victory' ? 14 : 0);
    limb(b, ox + 14 * k, by + 4, cx - 8 * k, cy + 6 * k, 4.5, 5, red, 0.1);
    ell(b, cx, cy, 13 * k, 10 * k, red, 0.15, 7, 0.3);
    const open = q.snap === 1 || q.pose === 'victory' || q.pose === 'cast' ? 1 : 0;
    tri(b, [cx + 5 * k, cy - 8 * k, cx + 22 * k, cy - 12 * k - open * 6, cx + 10 * k, cy - 1 * k], red, 0.4);
    tri(b, [cx + 5 * k, cy + 2 * k, cx + 20 * k, cy + (open ? 6 : -2) * k, cx + 8 * k, cy + 8 * k], red, 0.0);
    for (let i = 0; i < 3; i++) b.set(Math.round(cx + 12 * k + i * 3), Math.round(cy - 8 * k - i - open * 2), '#fff0d8');
    b.set(Math.round(cx - 3 * k), Math.round(cy - 4 * k), red[4]); b.set(Math.round(cx - 2 * k), Math.round(cy - 4 * k), red[4]);
    if (q.mouth) b.rect(ex - 2, Math.round(by - 6 * k), 4, 2, '#3a1418');
  }

  function plant(b, c, q, k) {
    const leaf = ramp(c[0]);
    const bud = ramp(c[1]);
    const acc = c[2] || '#ffd66b';
    const ox = 58 + q.dx;
    const sw = q.pose === 'idle' ? [0, 1, 2, 1][q.f % 4] : q.lean * 4;
    b.ellipse(ox, GY - 2, 20 * k, 5 * k, null, function (nx, ny, d, x, y) { return tone(['#2e2018', '#43301f', '#5a4228', '#73563a', '#8a6c4a'], lv(nx, ny) + (hh(x, y, 2) - 0.5) * 0.6); });
    for (let i = 0; i < 4; i++) { const rx = ox - 16 + i * 10; limb(b, rx, GY - 3, rx + (i < 2 ? -5 : 5), GY - 1, 1.8, 1, leaf, -0.3); }
    const hgt = (q.lie ? 18 : q.pose === 'attack' && q.f >= 2 ? 62 : q.crouch ? 42 : 52) * k;
    const top = { x: ox + sw + (q.pose === 'attack' && q.f >= 2 ? 14 : 0) + q.dx * 0.3, y: GY - hgt + q.bob };
    const mid = { x: ox - 6 * k + sw * 0.4, y: GY - hgt * 0.5 };
    const n = 18;
    let px = ox, py = GY - 4;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const x = (1 - t) * (1 - t) * ox + 2 * (1 - t) * t * mid.x + t * t * top.x;
      const y = (1 - t) * (1 - t) * (GY - 4) + 2 * (1 - t) * t * mid.y + t * t * top.y;
      limb(b, px, py, x, y, 3.6 - t * 1.2, 3.4 - t * 1.2, leaf, 0.1);
      px = x; py = y;
    }
    [[-1, 0.35, 18], [1, 0.55, 16], [-1, 0.72, 12]].forEach(function (L, i) {
      const t = L[1];
      const x = (1 - t) * (1 - t) * ox + 2 * (1 - t) * t * mid.x + t * t * top.x;
      const y = (1 - t) * (1 - t) * (GY - 4) + 2 * (1 - t) * t * mid.y + t * t * top.y;
      const len = L[2] * k, dir = L[0];
      const wv = q.pose === 'idle' ? [0, 1, 0, -1][(q.f + i) % 4] : 0;
      b.poly([x, y, x + dir * len * 0.5, y - 7 - wv, x + dir * len, y - 2 - wv, x + dir * len * 0.5, y + 3], null, function (xx, yy, u, v) { return tone(leaf, 0.6 - v * 1.4 + (dir < 0 ? u - 0.5 : 0.5 - u) * 0.4); });
      b.line(x, y, x + dir * len * 0.9, y - 2 - wv, leaf[1]);
      b.set(Math.round(x + dir * 3), Math.round(y - 3), acc);
    });
    const hx0 = top.x, hy0 = top.y;
    const open = q.mouth || q.pose === 'attack' && q.f >= 2 ? 1 : 0;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * 0.9 + i * Math.PI * 1.55 / 6;
      const r = 15 * k;
      const px2 = hx0 + Math.cos(a) * r * 0.9, py2 = hy0 + Math.sin(a) * r * 0.85;
      b.ellipse(px2, py2, 6 * k, 5 * k, null, function (nx, ny) { return tone(bud, lv(nx, ny) * 0.9 + 0.15); });
    }
    b.ellipse(hx0, hy0, 12 * k, 11 * k, null, function (nx, ny, d) { return tone(bud, lv(nx, ny) - d * 0.3 + 0.1); });
    const mx = Math.round(hx0 + 4 * k), my = Math.round(hy0 + 1);
    if (open) {
      b.ellipse(mx + 3, my, 7 * k, 5 * k, '#4a1424');
      b.ellipse(mx + 4, my + 1, 4 * k, 2.5 * k, '#7a2034');
      for (let i = 0; i < 4; i++) { b.set(mx - 1 + i * 3, my - 4, '#fff4e0'); b.set(mx - 1 + i * 3, my + 4, '#fff4e0'); }
    } else {
      b.hline(mx - 2, mx + 9, my, '#3a1020');
      for (let i = 0; i < 4; i++) b.set(mx - 1 + i * 3, my - 1, '#fff4e0');
    }
    const ex = Math.round(hx0 - 2 * k), ey = Math.round(hy0 - 5 * k);
    eye(b, ex, ey, q, acc, true);
    for (let i = 0; i < 5; i++) {
      const t = 0.2 + i * 0.15;
      const x = (1 - t) * (1 - t) * ox + 2 * (1 - t) * t * mid.x + t * t * top.x;
      const y = (1 - t) * (1 - t) * (GY - 4) + 2 * (1 - t) * t * mid.y + t * t * top.y;
      const d = i % 2 ? 1 : -1;
      b.set(Math.round(x + d * 4), Math.round(y), '#e8e0c0'); b.set(Math.round(x + d * 5), Math.round(y - 1), '#fff8e0');
    }
  }

  function mushroom(b, c, q, k) {
    const cap = ramp(c[0]);
    const spot = c[1] || '#ffd6f0';
    const stem = ramp('#d8ccb4');
    const ox = 60 + q.dx;
    const sq = q.pose === 'idle' ? [0, 1, 2, 1][q.f % 4] : q.pose === 'attack' ? [2, 4, -3, -3, 0][q.f % 5] : q.crouch ? 3 : q.lie ? 10 : 0;
    const hop = q.pose === 'attack' && q.f >= 2 ? -10 : q.pose === 'victory' ? [-6, 0][q.f % 2] : 0;
    const sb = GY + hop;
    b.ellipse(ox - 8, GY - 2, 5, 3, null, function (nx, ny) { return tone(stem, lv(nx, ny) - 0.3); });
    b.ellipse(ox + 8, GY - 2, 5, 3, null, function (nx, ny) { return tone(stem, lv(nx, ny) - 0.3); });
    b.ellipse(ox, sb - 15 * k + sq * 0.5, (12 + sq * 0.4) * k, (15 - sq * 0.5) * k, null, function (nx, ny, d, x, y) { return tone(stem, lv(nx, ny) - d * 0.2 + (hh(x, y, 3) - 0.5) * 0.2); });
    const cy = sb - 32 * k + sq;
    b.ellipse(ox + q.lean * 2, cy + 5 * k, 26 * k, 8 * k, null, function (nx, ny) { return tone(cap.map(function (x) { return A.mix(x, '#2a1a2a', 0.35); }), lv(nx, ny) - 0.3); });
    b.ellipse(ox + q.lean * 2, cy, 27 * k + sq, 18 * k - sq * 0.6, null, function (nx, ny, d, x, y) {
      if (ny > 0.32) return null;
      return tone(cap, lv(nx, ny) * 1.05 - d * 0.25 + (hh(x, y, 7) - 0.5) * 0.25);
    });
    [[-12, -8, 5], [4, -12, 4], [14, -4, 4], [-2, -2, 3], [-20, 0, 3]].forEach(function (s) {
      b.ellipse(ox + s[0] * k, cy + s[1] * k, s[2] * k, s[2] * k * 0.75, null, function (nx, ny) { return lv(nx, ny) > 0.2 ? '#ffffff' : spot; });
    });
    const ex = Math.round(ox + 4 * k), ey = Math.round(sb - 18 * k + sq * 0.5);
    eye(b, ex - 3, ey, q, '#2a1a3a', false);
    eye(b, ex + 4, ey, q, '#2a1a3a', false);
    if (q.eye === 'open') { b.rect(ex - 4, ey - 1, 3, 3, '#2a1a3a'); b.rect(ex + 3, ey - 1, 3, 3, '#2a1a3a'); b.set(ex - 4, ey - 1, '#ffffff'); b.set(ex + 3, ey - 1, '#ffffff'); }
    if (q.mouth) b.rect(ex, ey + 4, 3, 2, '#5a2a3a'); else b.hline(ex, ex + 2, ey + 4, '#5a2a3a');
    b.set(ex - 6, ey + 2, A.mix(spot, '#ff6a8a', 0.5)); b.set(ex + 7, ey + 2, A.mix(spot, '#ff6a8a', 0.5));
  }

  const DRAW = { wolf: wolf, slime: slime, ember: ember, crab: crab, plant: plant, mushroom: mushroom };

  A.monster128Body = function (id) { return BODY[id] || ''; };
  A.monster128Ids = Object.keys(BODY);
  A.monster128 = function (id, def, pose, f) {
    const body = BODY[id];
    const b = R.buf(S, S);
    const c = A._enemyColors(def);
    const q = Q(pose, f | 0);
    const k = (SMALL[id] || 1) * Math.min(1.4, Math.max(0.8, +def.size || 1));
    q.dark = A.rgb(c[0]).reduce(function (a, v) { return a + v; }, 0) < 200;
    DRAW[body](b, c, q, k);
    shadeEdge(b, 0.18);
    outline(b, 0.62);
    if (q.glow) glowOutline(b, A.mix(c[1], '#ffffff', 0.3));
    if (q.lie) b.map(function (col) { return A.mix(hx(col), '#3a3040', 0.25); });
    return b;
  };
})();
