(function () {
  const A = G.Art, K = window.K, T = 64;
  MAPAS.veios_prisma = function () {
    const W = 66, HH = 86, RB = ['#110f26', '#1c1a3a', '#2b2854', '#413d74', '#6a66a4'], P = K.pline, E = K.ell, B = K.box, N = K.N, mix = A.mix;
    const asa = [[9, 39, 17, '#8e1f46'], [57, 39, 17, '#2a48a6'], [11, 59, 15, '#b06a24'], [57, 59, 15, '#50349a'], [33.5, 42, 17, '#1c7c80'], [33.5, 77, 15, '#6a3a9a']];
    const tinta = (c, x, y, k) => { for (const q of asa) { const d = Math.hypot(x / T - q[0], (y / T - q[1]) * 1.15) / q[2]; if (d < 1) c = mix(c, q[3], (1 - d) * (k || 0.3)); } return c; };
    const SP = ['#1b1a36', '#26254a', '#333160', '#454378', '#625f9a'], lajes = (x, y) => {
      const r = Math.floor(y / 26), xx = x + (r % 2) * 19 + Math.floor(A.hash(r, 3, 611) * 9), id = Math.floor(xx / 38), t = A.hash(r, id, 612), u = xx % 38, v = y % 26, e = N(x, y, 613, 6) * 2.4;
      if (u < e * 0.7 || v < e * 0.7) return SP[0]; if (u < e * 0.7 + 1.4 || v < e * 0.7 + 1.4) return SP[3]; if (t > 0.93 && Math.abs(u - v * 1.2 - 4) < 1) return SP[0];
      return t < 0.28 ? SP[1] : t > 0.76 ? SP[3] : SP[2];
    };
    const solo = (x, y) => tinta((() => { const a = Math.floor(x / 20), b = Math.floor(y / 16); for (let j = 1; j >= -1; j--) for (let i = 1; i >= -1; i--) { const u = a + i, v = b + j, h = A.hash(u, v, 501); if (h < 0.74) continue; const r = 3 + A.hash(u, v, 502) * 4, nx = (x - (u + 0.5) * 20) / r, ny = (y - (v + 0.5) * 16) / (r * 0.7); if (nx * nx + ny * ny < 1) return h > 0.975 ? (nx < 0 ? '#e0dcff' : '#8a80d0') : K.I.tone5(SP, K.I.lightV(nx, ny) + 0.2); if (nx * nx + (ny - 0.5) * (ny - 0.5) < 1.1) return SP[0]; } const n = N(x, y, 503, 15) * 0.6 + N(x, y, 504, 5) * 0.4; return n > 0.68 ? SP[3] : n < 0.33 ? SP[1] : SP[2]; })(), x, y);
    const trilha = (x, y) => tinta(lajes(x, y), x, y, 0.22);
    const parede = (x, d, bh) => { const t = d / bh, n = N(x, d * 0.6, 9, 20), q = N(x, d * 0.3, 10, 8), v = Math.abs(N(x, d * 1.2, 12, 34) - 0.5) + Math.max(0, N(x, d * 1.1, 15, 90) < 0.56 ? 1 : 0), cor = [K.cor.carmim, K.cor.anil, K.cor.violeta, K.cor.menta][Math.floor(N(x, 0, 14, 300) * 3.99)]; if (d === 1) return RB[4]; if (d < 4) return RB[3]; if (v < 0.018) return cor[3]; if (v < 0.04) return cor[1]; return mix(K.I.tone5(RB, 0.5 - t * 1.05 + (Math.floor(q * 5) / 5 - 0.4) * 1.35 + (n - 0.5) * 0.5), '#0a0818', 0.08); };
    const topo = (x, y) => { const n = N(x, y, 21, 26) * 0.6 + N(x, y, 22, 9) * 0.4; return n > 0.66 ? '#17153a' : n < 0.34 ? '#0c0a1e' : '#110f2a'; };
    const mats = { agua: { px: () => '#14507a', liquid: true, lev: -1, bankH: 20, bank: RB, foam: '#c0fff8', wall: parede } };
    for (const l of [0, 1, 2]) { const s = l || ''; mats['chao' + s] = { px: solo, bank: RB, wall: parede, lev: l, ch: ',', hi: '#7a78c0' }; mats['via' + s] = { px: trilha, bank: RB, wall: parede, lev: l, edge: ['#15132e', '#5a578e'], ch: '.', hi: '#a8a4e0' }; }
    mats.rocha = { px: topo, hi: '#262250', bank: RB, wall: parede, lev: 3, ch: '#' };
    const dm = K.damp([[32, 35, 12], [32, 35, 27], [32, 35, 54], [32, 35, 69], [8, 11, 51], [56, 59, 51]]);
    const S = K.map(W, HH, mats, (px, py) => {
      const e = dm(px, py), j = K.wob(px, py, 191, 34) * e / T, k = K.wob(px, py, 195, 34) * e / T, x = px / T + j, y = py / T + k, X = px / T, Y = py / T;
      if (E(x, y, 33.5, 7.6, 10.5, 4.8) < 0 && Y < 12.01 || B(X, Y, 32, 7, 35, 12) < 0) return P(x, y, [[33.5, 6], [33.5, 13]], 2.6) < 0 || E(x, y, 33.5, 7.6, 5.4, 2.1) < 0 ? 'via2' : 'chao2';
      const l1 = Math.min(E(x, y, 33.5, 19.5, 14.5, 7.5), E(x, y, 11, 19, 7.5, 5.5), E(x, y, 56, 19, 7.5, 5.5), P(x, y, [[14, 19.5], [52, 19.5]], 4.6));
      if (l1 < 0 && Y > 12 && Y < 27.01 || B(X, Y, 32, 12, 35, 27) < 0) return P(x, y, [[11, 19.5], [56, 19.5]], 1.9) < 0 || P(x, y, [[33.5, 12], [33.5, 28]], 2.7) < 0 || E(x, y, 33.5, 19.5, 5, 2.8) < 0 ? 'via1' : 'chao1';
      const l0 = Math.min(E(x, y, 33.5, 41.5, 17.5, 12.6), E(x, y, 8.5, 39, 8, 9.5), E(x, y, 57.5, 39, 8, 9.5), P(x, y, [[10, 42.5], [56, 42.5]], 4.6), B(X, Y, 8, 45, 11, 58), B(X, Y, 56, 45, 59, 58), E(x, y, 11.5, 59, 10, 6.6), E(x, y, 56.5, 59, 9.5, 6.6), B(X, Y, 60, 62, 61, 72), B(X, Y, 59, 67, 62, 72), B(X, Y, 32, 27, 35, 36), B(X, Y, 31.5, 50, 35.5, 60), E(x, y, 33.5, 62, 11.5, 6.6), B(X, Y, 32, 66, 35, 75), E(x, y, 33.5, 77, 12.5, 7.6));
      if (l0 < 0 && Y >= 27) {
        const lago = Math.min(E(x, y, 33.5, 42, 12.2, 7.4), P(x, y, [[23.5, 30], [23.2, 34], [25, 39]], 1.7), P(x, y, [[43.5, 30], [44, 34], [42, 39]], 1.7)), ilha = E(x, y, 33.5, 42, 5.2, 3.3);
        if (Y > 29 && lago < 0 && ilha > 0 || E(x, y, 57.5, 40.5, 3.45, 2.3) < 0 || E(x, y, 53, 61.4, 3.6, 1.9) < 0 && E(x, y, 52.5, 61.5, 0.95, 0.8) > 0 || E(x, y, 38.6, 80.6, 2.6, 1.3) < 0) return 'agua';
        return P(x, y, [[9.5, 42.5], [18, 42.5], [20, 48], [33.5, 51.2], [47, 48], [49, 42.5], [57, 43.6]], 1.9) < 0 || P(x, y, [[18, 42.5], [20, 36], [28, 31.6], [33.5, 31.4], [39, 31.6], [47, 36], [49, 42.5]], 1.9) < 0 || P(X, Y, [[33.5, 27], [33.5, 34]], 2.6) < 0 || E(x, y, 33.5, 42, 3.6, 2) < 0 || P(X, Y, [[33.5, 50], [33.5, 60]], 2.6) < 0 || E(x, y, 33.5, 62.2, 8.6, 2.6) < 0 || P(X, Y, [[33.5, 62], [33.5, 75]], 2.6) < 0 || P(x, y, [[9.5, 42], [9.5, 59], [16, 60]], 1.9) < 0 || P(x, y, [[57.5, 44], [57.5, 59], [60, 59.6]], 1.9) < 0 || E(x, y, 33.5, 77.4, 7.4, 3.6) < 0 ? 'via' : 'chao';
      }
      return 'rocha';
    });
    S.agua = { cores: ['#0a3054', '#0e5078', '#188496', '#48d0cc', '#d0fff4'], brilho: 1.3, vel: 0.85, malha: 1.1, clarao: ['#2cc8d8', 0.24] }; S.flow = K.rio([[[[23.5, 31], [23.2, 35]], 1.2, 0.5], [[[43.5, 31], [44, 35]], 1.2, 0.5]]);
    K.stairs(S, 32, 12, 3, 1, RB); K.stairs(S, 32, 27, 3, 3, RB);
    K.deck(S, 32, 34, 3, 5, true); K.deck(S, 32, 45, 3, 5, true); K.deck(S, 22, 34, 3, 2, false); K.deck(S, 43, 34, 3, 2, false);
    { const FA = ['#14507a', '#38a4b8', '#70dcd8', '#b0fff4', '#f0fffc']; K.fall(S, 22.8, 1.5, 31.3 * T, 176, FA); K.fall(S, 43, 1.5, 31.3 * T, 176, FA); S.brilho(23.7 * T, 32.5 * T, 'menta', 200); S.brilho(43.6 * T, 32.5 * T, 'menta', 200); }
    const livre = (x, y) => S.cells[y] && ',.'.includes(S.cells[y][x]), cr = (x, y, w, h, c, s, n) => { if (livre(x, y)) K.cristalao(S, x, y, w, h, c, s, undefined, n); };
    [[15, 18, 130, 200, 'carmim', 70], [2, 41, 150, 230, 'carmim', 71], [64, 41, 150, 230, 'anil', 72], [19, 39, 110, 170, 'menta', 73], [20, 62, 110, 170, 'ambar', 74], [48, 61, 120, 180, 'violeta', 75], [21, 80, 140, 220, 'violeta', 76], [45, 80, 120, 190, 'anil', 77], [24, 7, 90, 120, 'violeta', 1], [42, 6, 70, 90, 'anil', 2], [25, 9, 40, 46, 'menta', 3], [41, 10, 50, 60, 'violeta', 4],
      [20, 18, 70, 96, 'anil', 5], [47, 18, 84, 120, 'violeta', 6], [25, 14, 50, 60, 'menta', 7], [41, 14, 50, 70, 'carmim', 8], [22, 24, 46, 54, 'violeta', 9], [46, 23, 50, 60, 'anil', 10], [28, 25, 36, 40, 'menta', 11], [5, 17, 90, 130, 'carmim', 12], [16, 22, 50, 64, 'violeta', 13], [6, 22, 44, 50, 'anil', 14], [62, 19, 90, 134, 'anil', 15], [51, 16, 50, 64, 'menta', 16], [60, 22, 44, 54, 'violeta', 17],
      [17, 40, 64, 90, 'menta', 18], [50, 40, 64, 90, 'menta', 19], [20, 50, 76, 104, 'violeta', 20], [47, 50, 76, 104, 'anil', 21], [26, 33, 40, 46, 'menta', 22], [41, 34, 44, 52, 'violeta', 23], [30, 52, 40, 48, 'menta', 24], [37, 52, 40, 48, 'menta', 25], [29, 42, 40, 50, 'menta', 26], [37, 42, 46, 60, 'anil', 27],
      [2, 38, 100, 150, 'carmim', 28], [14, 39, 60, 84, 'carmim', 29], [3, 43, 52, 60, 'carmim', 30], [14, 46, 64, 84, 'carmim', 31], [7, 33, 50, 60, 'carmim', 32], [6, 40, 36, 40, 'carmim', 33], [7, 47, 44, 50, 'carmim', 34],
      [64, 38, 90, 140, 'anil', 35], [51, 37, 64, 90, 'anil', 36], [63, 43, 50, 60, 'anil', 37], [52, 46, 70, 96, 'anil', 38], [57, 34, 50, 64, 'anil', 39], [60, 47, 44, 50, 'anil', 40],
      [3, 57, 70, 96, 'ambar', 41], [20, 60, 70, 100, 'ambar', 42], [6, 64, 50, 56, 'ambar', 43], [15, 64, 56, 70, 'ambar', 44], [20, 57, 40, 48, 'ambar', 46],
      [49, 58, 70, 96, 'violeta', 47], [64, 57, 70, 100, 'violeta', 48], [58, 64, 56, 70, 'violeta', 49], [60, 56, 36, 44, 'menta', 50], [49, 63, 44, 50, 'menta', 51],
      [23, 60, 76, 110, 'ambar', 52], [44, 60, 76, 110, 'anil', 53], [28, 59, 40, 46, 'violeta', 54], [39, 59, 40, 46, 'violeta', 55], [28, 66, 44, 52, 'ambar', 56], [38, 66, 44, 52, 'anil', 57], [22, 64, 40, 46, 'ambar', 58], [45, 64, 40, 46, 'anil', 59],
      [22, 78, 100, 150, 'violeta', 60], [45, 78, 90, 140, 'violeta', 61], [29, 73, 50, 64, 'anil', 62], [38, 73, 54, 70, 'carmim', 63], [24, 82, 60, 74, 'ambar', 64], [42, 82, 60, 76, 'menta', 65], [30, 83, 50, 60, 'violeta', 66], [37, 83, 44, 52, 'anil', 67]].forEach((q) => cr(...q));
    const CY = K.cor.menta, MG = ['#5a1e6a', '#8a3090', '#bc50b0', '#e884cc', '#ffd4f0'], VI = K.cor.violeta;
    [[22, 21, 0.8, VI], [44, 20, 0.7, MG], [9, 22, 0.8, MG], [58, 16, 0.8, CY], [18, 46, 0.9, CY], [49, 45, 0.9, VI], [22, 36, 0.7, MG], [45, 37, 0.7, CY], [52, 57, 1.1, VI], [60, 62, 1.0, MG], [63, 62, 0.7, CY], [50, 60, 0.6, MG], [55, 64, 0.8, CY], [54, 56, 0.6, CY], [27, 80, 0.8, VI], [40, 76, 0.7, MG], [27, 12, 0.6, CY], [37, 4, 0.5, VI]].forEach((q) => { if (livre(q[0], q[1])) K.mush(S, q[0], q[1], q[2], q[3]); });
    [[28, 15, 90], [39, 15, 80], [15, 16, 84], [52, 22, 70], [29, 31, 70], [38, 31, 76], [16, 37, 80], [51, 44, 70], [4, 35, 90], [13, 34, 80], [62, 46, 70], [54, 34, 76], [7, 56, 80], [17, 63, 70], [62, 58, 70], [26, 60, 66], [41, 60, 66], [27, 74, 84], [40, 75, 80], [44, 80, 70], [23, 75, 76]].forEach((q, i) => { if (livre(q[0], q[1])) K.estalagmite(S, q[0], q[1], q[2], i + 3); });
    for (let i = 0; i < 900; i++) { const x = 1 + Math.floor(A.hash(i, 1, 803) * 64), y = 3 + Math.floor(A.hash(i, 2, 803) * 82); if (S.cells[y][x] !== ',' || A.hash(x, y, 804) < 0.35) continue; if (i % 3) { const perto = asa.filter((q) => Math.hypot(x - q[0], y - q[1]) < q[2])[0], cor = { '#8e1f46': 'carmim', '#2a48a6': 'anil', '#b06a24': 'ambar', '#50349a': 'violeta', '#1c7c80': 'menta', '#6a3a9a': 'violeta' }[perto ? perto[3] : ''] || ['violeta', 'anil', 'menta'][i % 3], b = K.druso(22, 20 + (i % 4) * 5, K.cor[cor], i % 6, 3); S.put(b, x * T + 32 - b.ax + (i % 20) - 10, (y + 1) * T - 14 - b.ay, b.ay); if (i % 4 === 1) S.brilho(x * T + 32, y * T + 30, cor, 60); } else K.mush(S, x, y, [0.24, 0.3, 0.36][i % 3], [CY, MG, VI][i % 3], { v: i % 3 }); }
    K.caveMouth(S, 33, 4, RB, null, '#3a2a6a'); S.cell(33, 4, '.');
    K.tenda(S, 27, 7); K.fogo(S, 31, 9); S.obj('town', 'crate', 26, 9); S.obj('town', 'barrel', 30, 6); S.obj('town', 'crate', 38, 6); K.cart(S, 36, 10, ['#50349a', '#8258d2', '#b692f2', '#eee0ff']);
    K.rails(S, [[11, 57], [11, 63]]); K.rails(S, [[11, 63], [18, 63]]); K.cart(S, 18, 63, ['#9c5c1c', '#de9632', '#fad06c', '#fff6cc']); S.obj('town', 'barrel', 6, 58); S.obj('town', 'crate', 19, 59);
    for (const q of [[26, 41], [40, 44], [24, 44], [43, 41], [33, 47], [51, 61], [56, 39]]) { if (S.cells[q[1]][q[0]] === 'W') { K.lily(S, q[0] * T + 20, q[1] * T + 20, 14, true); S.brilho(q[0] * T + 20, q[1] * T + 20, 'menta', 120); } }
    for (const q of [[27, 38, 210], [40, 38, 210], [27, 46, 210], [40, 46, 210], [57.5, 40.5, 220], [53, 61.5, 180], [38.6, 80.6, 150]]) S.brilho(q[0] * T, q[1] * T, 'menta', q[2]);
    [[35, 5], [36, 21], [28, 62.9], [11, 41]].forEach(() => 0);
    K.assenta(S, { chao: 'pedra', p: ['#241e3e', '#3a3260', '#565084', '#7a78ac', '#b0b8e0'], musgo: ['#26585a', '#46887e', '#7cd8b8'], onda: '#a0fff0', corda: ['#3a3260', '#7a68a8', '#c8b0f0'], ponta: ['#2ca4b4', '#5cd8d0', '#d8fff8'] });
    Object.keys(K.pecasVivas).forEach((n) => S.viva(n));
    S.seal();
    return S;
  };
})();
