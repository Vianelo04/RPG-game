(function () {
  const A = G.Art, R = A.Retro, I = A.int64, K = window.K, N = K.N, H = I.H, T = 64;
  const { tone5, lightV, outline } = I, INK = '#22151e', mix = A.mix, WOOD = K.SETS.town.wood, DW = K.SETS.town.darkwood;
  const GR = ['#28382c', '#3a5234', '#52703c', '#78924c', '#a8bc6a'];
  const vira = (dir, u, v) => dir === 's' ? [u, v] : dir === 'n' ? [u, -v] : dir === 'e' ? [v, u] : [-v, u];

  K.capim = function (S, x, y, pal, sd, n, z) {
    const b = R.buf(52, 34); n = n || 10;
    for (let j = 0; j < n; j++) { const X = 12 + H(j, 1, sd) * 28, h = 8 + H(j, 2, sd) * 13, l = (X - 26) * 0.4 + (H(j, 3, sd) - 0.5) * 6; for (let q = 0; q < h; q++) { const t = q / h; b.set(X + l * t * t, 30 - q, pal[t > 0.7 ? 4 : t > 0.35 ? 3 : 1]); if (t < 0.6) b.set(X + 1 + l * t * t, 30 - q, pal[2]); } }
    outline(b, 0.35); K.tag(S, 'planta', () => S.put(b, x - 26, y - 30, 30, z));
  };

  K.toco = function (S, x, y, p, o) {
    const h = o.h || 34, b = R.buf(34, h + 18), c = o.corda || ['#5a4028', '#a08050', '#dcc08a'];
    I.shadowEll(b, 18, h + 9, 13, 4, '48');
    for (let j = 0; j < h; j++) for (let i = 0; i < 15; i++) b.set(9 + i, 8 + j + Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((i - 7) / 7.5, 2))) * 2), i < 2 ? p[4] : i < 6 ? p[3] : i < 11 ? p[2] : i < 13 ? p[1] : p[0]);
    b.ellipse(16, 8, 8, 4, null, (nx, ny, d) => d > 0.75 ? p[2] : d > 0.4 ? p[4] : p[3]);
    if (!o.liso) for (let j = 0; j < 8; j++) for (let i = 0; i < 17; i++) b.set(8 + i, 17 + j, j % 4 === 3 ? c[0] : (i + j) % 6 < 2 ? c[1] : c[2]);
    if (o.ponta) { b.ellipse(16, 4, 7, 6, null, (nx, ny) => tone5(o.ponta, lightV(nx, ny))); b.rect(9, 9, 15, 3, o.ponta[2]); }
    outline(b, 0.6); S.put(b, x - 16, y - h - 6, 0, y + 1);
  };

  K.soleira = function (S, dir, x, y, len, o) {
    const g = S.ground.getContext('2d'), p = o.p || WOOD, sd = Math.floor(x * 3 + y * 7), t0 = o.terra || ['#3a2c22', '#5e4a36', '#7e664a'], lx = 120, c = A.makeCanvas(len + lx * 2, len + lx * 2), d = c.ctx;
    const px = (u, v, cor, a) => { const q = vira(dir, u, v); d.globalAlpha = a === undefined ? 1 : a; d.fillStyle = cor; d.fillRect(q[0] + lx, q[1] + lx, 1, 1); };
    if (o.tipo === 'pedra') {
      const L = o.larg || 30, e = 8;
      for (let v = -4; v < L + 6; v++) for (let u = -e - 2; u < len + e + 2; u++) {
        if (v >= L) { px(u, v, '#100a14', 0.3 * (1 - (v - L) / 6)); continue; } if (u < -e || u >= len + e) { px(u, v, '#100a14', 0.25); continue; }
        const fi = Math.floor((v + 4) / 17), w = 46, q = (u + e + fi * 23) % w, id = Math.floor((u + e + fi * 23) / w), k = (v + 4) % 17, h = A.hash(id, fi, sd % 97);
        let cor = h < 0.3 ? mix(p[2], p[1], 0.5) : h > 0.7 ? p[3] : p[2]; if (N(u, v, 31, 4) > 0.66) cor = mix(cor, p[1], 0.5); if (k === 0 || q === 0) cor = p[0]; else if (k === 1 || q === 1) cor = p[4]; else if (k === 16) cor = p[1]; if (v === -4 || v === L - 1 || u === -e || u === len + e - 1) cor = mix(p[0], INK, 0.4);
        px(u, v, cor);
      }
    } else {
      for (let v = -2; v < 62; v++) for (let u = -16; u < len + 16; u++) { const m = Math.max(v / 62, u < 4 ? (4 - u) / 20 : u > len - 4 ? (u - len + 4) / 20 : 0), n = N(u, v, 41, 9) * 0.62 + N(u, v, 43, 3) * 0.38; if (n > 0.22 + m * 0.62) px(u, v, N(u, v, 44, 4) > 0.56 ? t0[2] : t0[1], 0.9); else if (n > 0.18 + m * 0.62) px(u, v, t0[0], 0.55); }
      [[19, 12, 3], [37, 11, 10], [54, 9, 20]].forEach((q, i) => { const a = q[2] + Math.floor(A.hash(i, sd, 3) * 12), b = len - q[2] - Math.floor(A.hash(i, sd, 4) * 12); for (let v = 0; v < q[1]; v++) for (let u = a; u < b; u++) { const s = Math.round((A.hash(i, sd, 5) - 0.5) * 5 * (u - a) / (b - a)); if (N(u, v + q[0], 47, 7) > 0.74 - i * 0.07) continue; let cor = v < 2 ? p[3] : v > q[1] - 3 ? p[0] : p[2]; if (N(u * 0.2, v * 2, 48 + i, 3) > 0.64) cor = p[1]; if (u === a || u === b - 1) cor = p[0]; px(u, q[0] + v + s, mix(cor, t0[1], 0.16 + i * 0.16)); } });
      for (let v = -7; v < 13; v++) for (let u = -9; u < len + 9; u++) { const k = (v + 7) / 19, n = N(u * 0.12, v * 1.6, 51, 2.5); let cor = k < 0.06 || k > 0.96 ? INK : k < 0.2 ? p[4] : k < 0.42 ? p[3] : k < 0.72 ? p[2] : k < 0.88 ? p[1] : p[0]; if (n > 0.68 && k > 0.15 && k < 0.9) cor = mix(cor, p[0], 0.45); if (u < -7 || u > len + 6) cor = INK; else if (u < -3 || u > len + 2) cor = mix(cor, p[0], 0.5); px(u, v, cor); }
      for (let u = -6; u < len + 6; u++) for (let v = 13; v < 19; v++) px(u, v, '#0c0a10', 0.34 * (1 - (v - 13) / 6));
    }
    d.globalAlpha = 1; g.drawImage(c.canvas, Math.round(x) - lx, Math.round(y) - lx);
    if (o.toco !== false) for (const u of [-3, len + 3]) { const q = vira(dir, u, dir === 'n' ? 3 : 4); K.toco(S, x + q[0], y + q[1] + (dir === 'e' || dir === 'w' ? 6 : 5), o.tp || p, o); }
    if (o.mato) for (let i = 0; i < 6; i++) { const lado = i % 2, q = vira(dir, lado ? len + 8 + H(i, 1, sd) * 14 : -8 - H(i, 1, sd) * 14, 8 + i * 8), X = x + q[0], Y = y + q[1] + 6; if (!K.ehAgua(S, X, Y)) K.capim(S, X, Y, o.mato, sd + i, 8 + i % 3 * 3, Y); }
  };

  K.patamar = function (S, x0, y0, w, h, p) {
    const g = S.ground.getContext('2d'), c = A.makeCanvas(w, h + 46), d = c.ctx, seco = (x, y) => !K.ehAgua(S, x, y);
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { const e = Math.min(x, y, w - 1 - x, h - 1 - y); let cor; if (e < 11) { const hor = Math.min(y, h - 1 - y) < Math.min(x, w - 1 - x), l = hor ? x : y; cor = e === 0 || e === 10 ? p[0] : e === 1 ? p[4] : e > 7 ? p[1] : p[3]; if (N(l * 0.15, e * 2, 61, 3) > 0.68 && e > 1 && e < 10) cor = p[2]; if (l % 48 > 21 && l % 48 < 25 && e > 3 && e < 7) cor = '#2c2a34'; } else { const q = (x + y) % 15, id = Math.floor((x + y) / 15), t = A.hash(id, 3, 62); cor = q === 0 ? p[0] : q === 1 ? p[4] : t < 0.3 ? p[1] : t > 0.72 ? p[3] : p[2]; if (N((x + y) * 1.4, (x - y + 900) * 0.1, 63, 2.4) > 0.7) cor = mix(cor, p[1], 0.6); } d.fillStyle = cor; d.fillRect(x, y, 1, 1); }
    for (let x = 0; x < w; x++) for (let v = 0; v < 40; v++) { if (seco(x0 + x, y0 + h + v)) { if (v < 7) { d.fillStyle = 'rgba(14,8,14,' + (0.4 * (1 - v / 7)) + ')'; d.fillRect(x, h + v, 1, 1); } continue; } d.fillStyle = v < 9 ? (v < 2 ? p[4] : x % 22 === 0 ? p[0] : p[2]) : v === 9 ? p[0] : x % 30 < 8 ? (x % 30 === 0 ? p[3] : x % 30 === 7 ? p[0] : p[1]) : mix(DW[0], '#101a18', 0.5); d.fillRect(x, h + v, 1, 1); }
    g.drawImage(c.canvas, Math.round(x0), Math.round(y0));
  };
  const ropeH = K.ropeH, ropeV = K.ropeV;
  K.ponteH = function (S, cx, cy, cw, rows) {
    const p = S.ponteP || WOOD, y = cy * T - 10, h = rows * T + 20; K.patamar(S, cx * T - 62, y, 96, h, p); if (cx + cw < S.cw) K.patamar(S, (cx + cw) * T - 34, y, 96, h, p);
    ropeH(S, cx + 0.625, cy, cw - (cx + cw < S.cw ? 1.25 : 0.625), rows); for (let y = 0; y < rows; y++) for (let x = 0; x < cw; x++) S.cell(cx + x, cy + y, 'b');
  };
  K.ponteV = function (S, cx, cy, cw, rows) {
    const p = S.ponteP || WOOD, x = cx * T - 14, w = cw * T + 28; K.patamar(S, x, cy * T - 62, w, 96, p); if (cy + rows < S.ch) K.patamar(S, x, (cy + rows) * T - 34, w, 96, p);
    ropeV(S, cx, cy + 0.625, cw, rows - (cy + rows < S.ch ? 1.25 : 0.625)); for (let y = 0; y < rows; y++) for (let x = 0; x < cw; x++) S.cell(cx + x, cy + y, 'b');
  };

  const deck = K.deck, assenta = K.assenta;
  K.deck = function (S, cx, cy, cw, ch, posts, up) { deck(S, cx, cy, cw, ch, posts, up); S.dk[S.dk.length - 1].up = up || 0; };
  K.assenta = function (S, o) {
    const L = (S.dk || []).map((q) => Object.assign({}, q)), W = S.ground.width, HH = S.ground.height, em = (x, y) => L.some((q) => x >= q.x0 && x < q.x1 && y >= q.y0 && y < q.y1), ag = (x, y) => x < 0 || y < 0 || x >= W || y >= HH || K.ehAgua(S, x, y);
    assenta(S, o); const so = Object.assign({}, o, { tipo: o.chao || 'terra', p: o.ps || o.p });
    L.forEach((q) => {
      const mx = (q.x0 + q.x1) / 2, my = (q.y0 + q.y1) / 2, w = q.x1 - q.x0, h = q.y1 - q.y0;
      const fim = { n: [mx, q.y0, 0, -1, q.x0, w], s: [mx, q.y1, 0, 1, q.x0, w], w: [q.x0, my, -1, 0, q.y0, h], e: [q.x1, my, 1, 0, q.y0, h] };
      (q.hor ? ['w', 'e'] : ['n', 's']).forEach((k) => { const f = fim[k]; if (k === 'n' && q.up) return; if (em(f[0] + f[2] * 6, f[1] + f[3] * 6) || ag(f[0] + f[2] * 24, f[1] + f[3] * 24)) return; if (f[0] < 8 || f[1] < 8 || f[0] > W - 8 || f[1] > HH - 8) return; K.soleira(S, k, f[2] ? f[0] : f[4], f[3] ? f[1] : f[4], f[5], so); });
      if (o.mato) for (const s of ['n', 's', 'w', 'e']) { const f = fim[s], v = f[3] !== 0; if (v !== q.hor) continue; for (let a = 10; a < f[5] - 6; a += 19 + Math.floor(H(a, 1, 5) * 12)) { const X = v ? f[4] + a : f[0], Y = v ? f[1] : f[4] + a; if (em(X + f[2] * 8, Y + f[3] * 8) || ag(X + f[2] * 14, Y + f[3] * 18)) continue; const yy = s === 'n' ? Y + 3 : s === 's' ? Y + 19 : Y + 8, xx = X + f[2] * 5; K.capim(S, xx, yy, o.mato, a + Math.floor(X), 9, s === 'n' ? q.y0 + 1 : yy); } }
    });
  };

  const ferro = K.ironBridge, pv = K.bridgeV, wb = K.woodBridge;
  K.ironBridge = function (S, cx, cy, cw, ch, o) {
    o = o || {}; const p = o.p || ['#2a2228', '#41363c', '#5a4c50', '#756468', '#a08e8c'], hor = cw > ch, s = { tipo: 'pedra', p, liso: true, tp: ['#1e1e28', '#343642', '#4c505e', '#6c7282', '#a0a8b8'], ponta: ['#7a3a1e', '#b8622c', '#f0943c', '#ffc868', '#fff0b0'], larg: 26, h: 40 };
    ferro(S, cx, cy, cw, ch);
    if (hor) { K.soleira(S, 'w', cx * T - 12, cy * T, ch * T, s); K.soleira(S, 'e', (cx + cw) * T + 12, cy * T, ch * T, s); } else { K.soleira(S, 'n', cx * T, cy * T - 10, cw * T, s); K.soleira(S, 's', cx * T, (cy + ch) * T + 10, cw * T, s); }
  };
  K.bridgeV = function (S, cx, cy, cw, rows, p) { pv(S, cx, cy, cw, rows, p); const q = { tipo: 'pedra', p: p || K.stoneP, toco: false, larg: 30 }; K.soleira(S, 'n', cx * T, cy * T - 8, cw * T, q); K.soleira(S, 's', cx * T, (cy + rows) * T + 8, cw * T, q); };
  K.woodBridge = function (S, cx, cy, cw, rows, pal, o) {
    wb(S, cx, cy, cw, rows, pal); if (!o) return; const s = Object.assign({ tipo: 'pedra', liso: true, larg: 24, h: 42, tp: pal }, o);
    K.soleira(S, 'w', cx * T - 10, cy * T, rows * T, s); K.soleira(S, 'e', (cx + cw) * T + 10, cy * T, rows * T, s);
  };
})();
