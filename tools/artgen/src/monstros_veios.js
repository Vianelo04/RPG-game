(function () {
  const A = G.Art, INK = '#15102a', sh = A.shade;
  const C = A._criaturas, D = A._coresPadrao;
  D.mariposa = ['#4a3f78', '#ff5a7c', '#5aa0ff'];
  D.geodo = ['#6a5c84', '#9a6cf0', '#e0d0ff'];
  D.medusa = ['#8c58ca', '#8af0d8', '#f2e2ff'];
  D.aranha = ['#3c3468', '#d8f0ff', '#ff5a7c'];
  const olho = (P, x, y, r, c, h) => { if (h) { P.line(x - r, y - r, x + r, y + r, INK); P.line(x - r, y + r, x + r, y - r, INK); return; } P.ell(x, y, r + 0.8, r + 0.8, INK, 'flat'); P.ell(x, y, r, r, c, 'flat'); P.ell(x - r * 0.3, y - r * 0.35, r * 0.42, r * 0.42, '#ffffff', 'flat'); };
  const lasca = (P, x, y, h, w, a, c) => { const dx = Math.sin(a), dy = -Math.cos(a), nx = -dy, ny = dx, tx = x + dx * h, ty = y + dy * h, mx = x + dx * h * 0.68, my = y + dy * h * 0.68; P.poly([x - nx * w * 0.42, y - ny * w * 0.42, mx - nx * w / 2, my - ny * w / 2, tx, ty, x, y], sh(c, 0.34), 'flat'); P.poly([x + nx * w * 0.42, y + ny * w * 0.42, mx + nx * w / 2, my + ny * w / 2, tx, ty, x, y], sh(c, -0.18), 'flat'); P.line(x, y, tx, ty, sh(c, 0.7)); };

  C.mariposa = function (P, c, q) {
    const fl = [1, 0.86, 0.66, 0.86][q.f % 4], up = q.atk ? 1.1 : q.hurt ? 0.5 : fl, dx = q.dx, y = 34 + (q.bob ? 1.5 : 0) + (q.hurt ? 3 : 0), x = 33 + dx;
    const asa = (px, py, pts, cores, k) => {
      const T = (u, v) => [px + u * (0.72 + 0.28 * up), py + v * up];
      const ps = []; pts.forEach((t) => ps.push(...T(t[0], t[1]))); P.poly(ps, INK, 'flat');
      const n = pts.length, cx = pts.reduce((s, t) => s + t[0], 0) / n, cy = pts.reduce((s, t) => s + t[1], 0) / n;
      for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], e = 0.88, m = 0.03, r = [[a[0] * e + cx * (1 - e), a[1] * e + cy * (1 - e)], [b[0] * e + cx * (1 - e), b[1] * e + cy * (1 - e)], [cx + (a[0] + b[0] - 2 * cx) * m, cy + (a[1] + b[1] - 2 * cy) * m]], f = []; const sx = (r[0][0] + r[1][0] + r[2][0]) / 3, sy = (r[0][1] + r[1][1] + r[2][1]) / 3; r.forEach((t) => f.push(...T(t[0] * 0.9 + sx * 0.1, t[1] * 0.9 + sy * 0.1))); const co = cores[i % cores.length]; P.poly(f, sh(co, k + (i % 2 ? 0.16 : 0)), { gx: -0.5, gy: -0.8 }); P.line(f[0], f[1], f[4], f[5], sh(co, 0.55)); }
    };
    asa(x + 1, y - 3, [[0, 0], [5, -20], [17, -27], [25, -19], [19, -5], [8, 2]], [c[2], c[1], '#ffc24e'], -0.3);
    asa(x + 1, y + 2, [[0, 0], [14, 0], [20, 9], [13, 19], [4, 12]], [c[1], '#ffc24e', c[2]], -0.3);
    asa(x - 2, y - 2, [[0, 0], [-4, -19], [-16, -29], [-27, -24], [-25, -9], [-11, 2]], [c[1], '#ffc24e', c[2], '#7fe8c8'], 0.02);
    asa(x - 2, y + 3, [[0, 0], [-15, 0], [-23, 9], [-20, 20], [-10, 20], [-3, 12]], [c[2], c[1], '#7fe8c8'], 0.02);
    P.cap(x - 1, y + 3, x - 5, y + 18, 4.6, 2.2, sh(c[0], -0.1)); for (let i = 0; i < 4; i++) P.line(x - 5 - i * 0.6, y + 6 + i * 3, x + 2 - i * 0.9, y + 7 + i * 3, sh(c[0], 0.45));
    P.ell(x + 1, y - 2, 6.6, 6.8, '#e8dcf4'); for (let i = 0; i < 7; i++) P.line(x - 5 + i * 2, y + 3, x - 6 + i * 2.1, y + 6, '#cfc0e6');
    P.ell(x + 6, y - 9, 5.4, 5, c[0]); olho(P, x + 9, y - 9, 2.6, c[1], q.hurt);
    for (const s of [0, 1]) { const ax = x + 6 + s * 3, ay = y - 13; for (let i = 0; i < 9; i++) { const px = ax + i * 1.1 + s, py = ay - i * 1.15 + i * i * 0.05; P.dot(px, py, '#f4ecff'); P.line(px, py, px - 1.6, py - 1.8, '#cfc0e6'); } }
    for (const k of [0, 4]) P.line(x + 3 - k, y + 4, x + 6 - k + (q.atk ? 6 : 0), y + 11, INK);
  };

  C.geodo = function (P, c, q) {
    const dx = q.dx, b = q.bob * 0.8 + (q.hurt ? 2 : 0), x = 27 + dx * 0.5, y = 45 + b, p = c[0], g = c[1], ab = q.guard ? 0.6 : 1;
    const perna = (x0, y0, x1, y1, x2, y2, k) => { P.cap(x0, y0, x1, y1, 2.8, 2.3, sh(p, k)); P.cap(x1, y1, x2, y2, 2.2, 1, sh(p, k - 0.1)); };
    const w = q.f % 2 ? 1 : 0; [[-13, -8, -22, -25], [-8, -3, -14, -17], [9, 4, 15, 18]].forEach((l, i) => perna(x + l[0], y + 4, x + l[2], y - 1 + (i % 2 ? w : 0), x + l[3], 60, -0.32));
    lasca(P, x - 15, y - 14, 16, 8, -0.75, g); lasca(P, x - 7, y - 20, 18, 10, -0.28, g); lasca(P, x + 3, y - 20, 21, 11, 0.1, sh(g, 0.12)); lasca(P, x + 12, y - 15, 15, 8, 0.6, g);
    P.ell(x - 1, y - 6, 23, 17, p, { bias: -0.02 }); P.ell(x - 1, y + 5, 21, 6.5, sh(p, -0.35));
    [[-17, -6, 4], [-6, 2, 3], [14, -2, 4], [8, 5, 2.6], [-14, 3, 3]].forEach((r) => P.ell(x + r[0], y + r[1], r[2], r[2] * 0.7, sh(p, 0.16)));
    P.poly([x - 13, y - 14, x - 4, y - 20, x + 8, y - 19, x + 15, y - 11, x + 8, y - 4, x - 6, y - 5], '#efe4ff', 'flat'); P.poly([x - 10.5, y - 13.5, x - 3, y - 18, x + 7, y - 17, x + 12.5, y - 11, x + 7, y - 6, x - 5, y - 7], sh(g, -0.55), 'flat');
    for (let i = 0; i < 6; i++) lasca(P, x - 8 + i * 3.7, y - 6 - (i % 2), 7 + (i * 3) % 5, 4, (i - 2.5) * 0.14, g);
    if (q.cast) P.ell(x + 1, y - 12, 5, 4, '#ffffff', 'flat');
    for (const e of [[9, -1], [16, 0]]) { P.cap(x + e[0], y + 1, x + e[0] + 3, y - 7, 1.5, 1.4, sh(p, 0.1)); olho(P, x + e[0] + 3.4, y - 9, 2.5, c[2], q.hurt); }
    const garra = (gx, gy, s, k, op) => { P.ell(gx, gy, 7.4 * s, 6.4 * s, sh(p, k)); P.poly([gx + 1, gy - 5 * s, gx + 13 * s, gy - (7 + op) * s, gx + 11 * s, gy - 1 * s, gx + 3, gy], sh(p, k + 0.14), { gy: -0.8 }); P.poly([gx + 1, gy + 4 * s, gx + 12 * s, gy + (3 + op * 0.5) * s, gx + 9 * s, gy - 0.5, gx + 3, gy - 1], sh(p, k - 0.14), { gy: -0.8 }); lasca(P, gx - 2, gy - 4 * s, 7 * s, 4 * s, -0.3, g); };
    const hx = q.atk ? 13 : 8; P.cap(x + 13, y + 3, x + 11 + hx, y + 1 - (q.atk ? 10 : 0), 3, 3, sh(p, -0.1)); garra(x + 12 + hx, y - (q.atk ? 12 : 1) * ab, 1.15, 0.04, q.atk ? 5 : 2); garra(x + 15, y + 9, 0.85, -0.14, 1.5);
  };

  C.medusa = function (P, c, q) {
    const dx = q.dx, x = 32 + dx, y = 25 + [0, 1, 2, 1][q.f % 4] + (q.hurt ? 3 : 0), a = [1, 1.05, 1.1, 1.05][q.f % 4] * (q.atk ? 1.14 : 1), p = c[0], g = c[1];
    for (let i = 0; i < 7; i++) { const sx = x - 15 + i * 5, n = 22 + (i * 7) % 10; for (let k = 0; k < n; k++) { const wx = sx + Math.sin(k * 0.32 + q.f * 1.57 + i) * (1 + k * 0.1) + (q.atk ? k * 0.5 : 0); P.ell(wx, y + 8 + k, i % 2 ? 1.1 : 1.7 - k * 0.03, 1, k > n - 4 ? '#ffffff' : i % 2 ? sh(g, 0.1) : sh(p, 0.3 - k * 0.01), 'flat'); } }
    P.ell(x, y + 10, 9, 7, sh(g, -0.25)); P.ell(x, y + 9, 6, 5, g, { bias: 0.4 });
    P.ell(x, y + 7, 21 * a, 5, sh(p, -0.5), 'flat'); for (let i = -9; i <= 9; i++) P.line(x + i * 2 * a, y + 5, x + i * 1.2, y + 10, i % 2 ? c[2] : sh(p, 0.1));
    const pts = []; for (let i = 0; i <= 20; i++) { const t = Math.PI * (1 + i / 20); pts.push(x + Math.cos(t) * 24 * a, y + 6 + Math.sin(t) * 21 / a); } P.poly(pts, p, { gx: -0.7, gy: -0.9 });
    P.ell(x - 1, y - 1, 21 * a, 14, p, { bias: 0.08 }); P.line(x - 23 * a, y + 6, x + 23 * a, y + 6, c[2]); P.line(x - 22 * a, y + 7, x + 22 * a, y + 7, sh(p, 0.35));
    [[-11, -5, 4, 2.8], [1, -10, 5, 3.2], [12, -4, 3.4, 2.6], [-2, 0, 2.6, 1.8], [-17, 2, 2.4, 1.8], [17, 2, 2, 1.6]].forEach((s) => { P.ell(x + s[0] * a, y + s[1], s[2], s[3], g, 'flat'); P.ell(x + s[0] * a - 0.8, y + s[1] - 0.6, s[2] * 0.5, s[3] * 0.5, '#ffffff', 'flat'); });
    for (const e of [1, 9]) olho(P, x + e, y + 11, 2, '#22184a', q.hurt); if (!q.hurt) P.line(x + 4, y + 15, x + 7, y + 15, INK);
    if (q.cast) for (let i = 0; i < 8; i++) P.ell(x + Math.cos(i * 0.785 + q.f) * 27, y + 4 + Math.sin(i * 0.785 + q.f) * 20, 1.5, 1.5, g, 'flat');
  };

  C.aranha = function (P, c, q) {
    const dx = q.dx * 0.7, b = [0, 0.5, 1, 0.5][q.f % 4], x = 32 + dx, y = 37 + b + (q.hurt ? 2 : 0), p = c[0], J = ['#ff5a7c', '#ffc24e', '#7fe8c8', '#5aa0ff', '#b184ff'], rs = q.atk ? -9 : q.cast ? -6 : 0;
    const perna = (x0, y0, x1, y1, x2, y2, k, i) => { P.cap(x0, y0, x1, y1, 2.1, 1.5, sh(p, k)); P.cap(x1, y1, x2, y2, 1.6, 0.5, sh(p, k + 0.06)); lasca(P, x1, y1 + 1, 5, 3, x1 < x0 ? -0.5 : 0.5, J[i % 5]); P.line(x1, y1, (x1 + x2) / 2, (y1 + y2) / 2, sh(p, 0.5)); };
    perna(x + 2, y + 2, x - 12, y - 17, x - 25, 57, -0.36, 0); perna(x + 5, y + 2, x - 2, y - 15, x - 8, 58, -0.36, 1); perna(x + 9, y + 1, x + 18, y - 15, x + 20, 57, -0.36, 2); perna(x + 11, y + 1, x + 24, y - 11 + rs, x + 30, 54 + rs * 2, -0.36, 3);
    const ax = x - 11, ay = y - 8; P.ell(ax, ay, 18, 16.5, INK, 'flat');
    const R = [[0, 0], [7.5, 6], [13, 10], [17.2, 17]];
    for (let r = 0; r < 3; r++) { const n = [6, 8, 12][r], r0 = [0, 7, 12][r], r1 = [7, 12, 17][r]; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + r * 0.3, e = ((i + 1) / n) * 6.283 + r * 0.3, m = (a + e) / 2, k = 0.94, pt = (rr, aa) => [ax + Math.cos(aa) * rr, ay + Math.sin(aa) * rr * 0.92]; const co = J[(i * 2 + r) % 5], l = -Math.cos(m) * 0.25 - Math.sin(m) * 0.32; P.poly([...pt(r0 * 1.02, a), ...pt(r1 * k, a + 0.03), ...pt(r1 * k, e - 0.03), ...pt(r0 * 1.02, e)], sh(co, l + (r === 0 ? 0.25 : 0)), 'flat'); P.line(...pt(r0, a), ...pt(r1 * k, a), sh(co, 0.6)); } }
    P.ell(ax - 5, ay - 6, 3.4, 2.4, '#ffffff', 'flat'); P.ell(ax - 1, ay - 9, 1.4, 1, '#ffffff', 'flat');
    P.ell(ax - 16, ay + 7, 3.5, 2.6, sh(p, -0.2));
    P.ell(x + 8, y + 1, 10.5, 8.6, p, { bias: 0.02 }); P.ell(x + 15, y + 2, 6.8, 6.4, sh(p, 0.1)); [[0, -7, -0.5], [5, -8, -0.1], [10, -7, 0.3]].forEach((s, i) => lasca(P, x + 3 + s[0], y + 1 + s[1], 9 + (i === 1 ? 4 : 0), 4.4, s[2], c[1]));
    [[14, -1, 2], [19, 0, 2.3], [12.5, 3.5, 1.2], [16.3, 3.6, 1.4], [20.6, 4.3, 1.2], [16.8, -3.4, 1.1]].forEach((e) => olho(P, x + e[0], y + e[1], e[2], c[2], q.hurt));
    for (const s of [14, 19]) { P.cap(x + s, y + 7, x + s + 1.5, y + 11, 2, 1.4, sh(p, -0.1)); lasca(P, x + s + 1.5, y + 11, 5, 2.6, 2.9, c[1]); }
    perna(x + 3, y + 5, x - 8, y - 10, x - 17, 61, 0.02, 4); perna(x + 6, y + 6, x + 1, y - 8, x - 1, 62, 0.02, 3); perna(x + 11, y + 5, x + 21, y - 9, x + 25, 61, 0.02, 1); perna(x + 13, y + 4, x + 27, y - 6 + rs, x + (q.atk ? 36 : 32), (q.atk ? 34 : 58) + rs, 0.02, 0);
    if (q.cast || q.atk) for (let i = 0; i < 5; i++) P.line(x + 21, y + 2, x + 31, y - 12 + i * 7, '#ffffff');
  };
})();
