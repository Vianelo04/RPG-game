(function () {
  const A = G.Art, K = window.K, T = 64;
  MAPAS.gruta_micelia = function () {
    K.set('mic', 'cave', { floorP: ['#20243c', '#2a3050', '#363e62', '#465076', '#5e6a90'], stone: ['#1c1e38', '#282c4c', '#363c62', '#4a527c', '#66709c'], rockP: ['#1c1e38', '#282c4c', '#363c62', '#4a527c', '#66709c'], crystal: ['#1e4a6a', '#2a7090', '#3aa8b8', '#78dcd8', '#d6fff4'] });
    const RB = ['#14162c', '#1e2240', '#2c3254', '#3e466c', '#5a648e'], P = K.pline, E = K.ell, B = K.box, N = K.N;
    const musgo = (x, y) => { const p = ['#1c4448', '#26585a', '#326e6a', '#46887e', '#6cb09c'], n = N(x, y, 111, 8), h = A.hash(Math.floor(x / 5), Math.floor(y / 7), 113); if (h > 0.86 && x % 5 === 2) return y % 7 === 0 ? p[4] : y % 7 < 4 ? p[1] : p[2]; return n > 0.7 ? p[3] : n < 0.3 ? p[1] : p[2]; };
    const paredeR = (x, d, bh) => { const t = d / bh, n = N(x, d * 0.7, 9, 20), q = N(x, d * 0.35, 10, 7); return d === 1 ? RB[4] : d < 4 ? RB[3] : A.mix(K.I.tone(RB, 0.42 - t * 1.0 + (Math.floor(q * 5) / 5 - 0.4) * 1.3 + (n - 0.5) * 0.5), '#0c0e1e', 0.1); };
    const solo = (x, y) => { const p = ['#20243c', '#2a3050', '#363e62', '#465076', '#5e6a90'], a = Math.floor(x / 22), b = Math.floor(y / 18); for (let j = 1; j >= -1; j--) for (let i = 1; i >= -1; i--) { const u = a + i, v = b + j; if (A.hash(u, v, 501) < 0.72) continue; const r = 3 + A.hash(u, v, 502) * 4, nx = (x - (u + 0.5) * 22) / r, ny = (y - (v + 0.5) * 18) / (r * 0.7); if (nx * nx + ny * ny < 1) return K.I.tone5(p, K.I.lightV(nx, ny) + 0.2); if (nx * nx + (ny - 0.5) * (ny - 0.5) < 1.1) return p[0]; } const n = N(x, y, 503, 15) * 0.6 + N(x, y, 504, 5) * 0.4; return n > 0.68 ? p[3] : n < 0.33 ? p[1] : p[2]; };
    const topo = (x, y) => { const n = N(x, y, 21, 26) * 0.6 + N(x, y, 22, 9) * 0.4; return n > 0.66 ? '#1a1d38' : n < 0.34 ? '#0e1022' : '#14162c'; };
    const mats = { agua: { px: () => '#125062', liquid: true, lev: -1, bankH: 18, bank: RB, foam: '#a0fff0', wall: paredeR } };
    for (const l of [0, 1, 2]) { const s = l || ''; mats['chao' + s] = { px: solo, bank: RB, wall: paredeR, lev: l, ch: ',', hi: '#6a7ab0' }; mats['musgo' + s] = { px: musgo, bank: RB, wall: paredeR, lev: l, edge: ['#1a3c44', '#4aa09a'], ch: '.', hi: '#8af0d0' }; }
    mats.rocha = { px: topo, hi: '#2c3260', bank: RB, wall: paredeR, lev: 3, ch: '#' };
    const dm = K.damp([[29.5, 33.5, 10], [29.5, 33.5, 25], [8.5, 11.5, 25], [51.5, 54.5, 26]]);
    const S = K.map(64, 62, mats, (px, py) => {
      const e = dm(px, py), j = K.wob(px, py, 91, 34) * e / T, k = K.wob(px, py, 95, 34) * e / T, x = px / T + j, y = py / T + k, X = px / T, Y = py / T;
      if (Math.min(E(x, y, 31.5, 6.6, 8, 3.6)) < 0 && Y < 10.01 || B(X, Y, 30, 6, 33, 10) < 0) return P(x, y, [[31.5, 4], [31.5, 11]], 2) < 0 || E(x, y, 31.5, 6.6, 3.4, 1.7) < 0 ? 'musgo2' : 'chao2';
      const l1 = Math.min(E(x, y, 31.5, 18, 11, 7), E(x, y, 10, 18, 8, 6), E(x, y, 53, 18, 8, 7), P(x, y, [[14, 18.4], [48, 18.4]], 5));
      if (l1 < 0 && Y > 10 && Y < 25.01 || B(X, Y, 30, 10, 33, 25) < 0 || B(X, Y, 9, 20, 11, 25) < 0 || B(X, Y, 52, 20, 54, 26) < 0) {
        if (E(x, y, 55, 15.4, 4.4, 2.4) < 0) return 'agua'; if (Y < 13 && Math.abs(X - 31.5) > 1.5 && Y < 10.6) return 'rocha';
        return P(x, y, [[10, 18.4], [53, 19]], 1.8) < 0 || P(x, y, [[31.5, 11], [31.5, 26]], 2.2) < 0 || E(x, y, 31.5, 18.4, 4, 2.4) < 0 || P(x, y, [[10, 18], [10, 26]], 1.8) < 0 || P(x, y, [[53, 19], [53, 27]], 1.8) < 0 ? 'musgo1' : 'chao1';
      }
      const l0 = Math.min(E(x, y, 31.5, 39, 15, 10.4), E(x, y, 9.5, 36, 7.6, 8), E(x, y, 54, 37, 7, 7.6), P(x, y, [[8, 39], [56, 39]], 5), E(x, y, 11, 53, 8.4, 5), P(x, y, [[9, 42], [10, 52]], 4), E(x, y, 52, 54, 8.4, 5.4), P(x, y, [[54, 42], [53, 52]], 4), E(x, y, 31.5, 55, 9, 4.6), P(x, y, [[31.5, 46], [31.5, 54]], 4.4), P(x, y, [[13, 55.4], [28, 56.6]], 6.8), P(X, Y, [[31.5, 25], [31.5, 36]], 3.2), P(X, Y, [[10, 25], [10, 36]], 2.4), P(X, Y, [[53, 26], [53, 36]], 2.4));
      if (l0 < 0 && Y >= 25) {
        const isle = Math.min(E(x, y, 31.5, 38.4, 9, 5), P(X, Y, [[31.5, 26], [31.5, 36]], 3.4)); const lago = Math.min(E(x, y, 31.5, 40, 13.4, 8), E(x, y, 55.6, 35, 3.4, 3)); if (lago < 0 && isle > 0 && Y > 29) return 'agua';
        return P(x, y, [[8, 39], [56, 39]], 1.8) < 0 || E(x, y, 31.5, 39.6, 5.4, 2.4) < 0 || P(x, y, [[31.5, 25], [31.5, 55]], 2.2) < 0 || P(x, y, [[9.5, 25], [9.5, 40], [10, 54], [18, 57.6], [30, 56]], 1.8) < 0 || P(x, y, [[53, 25], [53, 54]], 1.8) < 0 ? 'musgo' : 'chao';
      }
      return 'rocha';
    });
    S.liquid = K.agua(['#0e3a4e', '#125062', '#1a6272', '#2c98a0', '#80f0e0'], 0.88);
    const CY = ['#14466a', '#1c7090', '#2ca4b4', '#5cd8d0', '#c4fff0'], MG = ['#5a1e6a', '#8a3090', '#bc50b0', '#e884cc', '#ffd4f0'], VI = ['#34307a', '#4c4aa4', '#6c70cc', '#98a4ec', '#dce4ff'], OR = ['#7a3024', '#a84c30', '#d87c40', '#f4b060', '#ffeab0'], C4 = [CY, MG, VI, OR];
    K.stairs(S, 30, 10, 3, 1, RB); K.stairs(S, 30, 25, 3, 1, RB); K.stairs(S, 9, 25, 2, 1, RB); K.stairs(S, 52, 26, 2, 1, RB);
    K.mush(S, 27, 36, 1.5, MG, { house: 1, to: 'casa_cogumelo' }); K.mush(S, 36, 36, 1.35, CY, { house: 1, to: 'pouso_micelia' }); K.mush(S, 24, 40, 1.05, OR, { house: 1 }); K.mush(S, 38, 41, 1.05, VI, { house: 1 });
    [[24, 15, 1.25, 0], [38, 14, 1.15, 1], [22, 21, 0.9, 2], [41, 21, 0.95, 3], [27, 23, 0.7, 0], [36, 23, 0.75, 2], [5, 15, 1.1, 2], [14, 14, 0.9, 0], [4, 21, 0.8, 1], [48, 21, 1.1, 3], [58, 21, 0.9, 1], [47, 13, 0.8, 0], [4, 33, 1.2, 1], [14, 32, 0.9, 3], [4, 40, 0.8, 0], [58, 40, 1.1, 2], [49, 33, 0.85, 1], [59, 31, 0.7, 0], [5, 52, 1.1, 0], [16, 51, 0.9, 1], [8, 57, 0.7, 3], [25, 54, 1.0, 2], [38, 54, 1.0, 1], [28, 58, 0.7, 0], [35, 58, 0.7, 3], [46, 52, 1.1, 1], [58, 53, 1.0, 0], [48, 57, 0.8, 2], [56, 58, 0.7, 3], [26, 6, 0.8, 0], [37, 6, 0.8, 1], [44, 37, 0.8, 0], [19, 36, 0.8, 2], [22, 44, 0.9, 1], [41, 45, 0.9, 0]].forEach((q) => { if (',.'.includes(S.cells[q[1]][q[0]])) K.mush(S, q[0], q[1], q[2], C4[q[3]]); });
    for (let i = 0; i < 460; i++) { const x = 1 + Math.floor(A.hash(i, 1, 303) * 61), y = 3 + Math.floor(A.hash(i, 2, 303) * 57); if (S.cells[y][x] === ',') K.mush(S, x, y, [0.24, 0.32, 0.4][i % 3], C4[i % 4], { v: i % 3, lk: i % 6 ? 'mushroom' : 'crystal' }); }
    [[8, 13], [12, 22], [2, 18], [58, 12], [47, 24], [6, 30], [13, 37], [2, 36], [59, 36], [48, 40], [14, 56], [3, 55], [55, 50], [59, 56], [34, 57], [29, 12], [35, 12], [20, 18], [43, 18]].forEach((q, i) => { if (',.'.includes(S.cells[q[1]][q[0]])) { S.tall('mic', 'crystal', q[0], q[1], i % 2); S.light(q[0] * T + 32, q[1] * T - 10, 'crystal'); } });
    K.icon(S, 7, 17, 'cristalfala'); K.icon(S, 55, 19, 'cristalfala'); K.icon(S, 7, 35, 'cristalfala');
    for (let y = 0; y < 62; y++) for (let x = 0; x < 64; x++) if (S.cells[y][x] === '#' && false) S.cell(x, y, 'w');
    K.deck(S, 17, 38, 6, 2, true); K.deck(S, 40, 38, 7, 2, true); K.deck(S, 31, 43, 2, 5, true);
    { const FA = ['#125062', '#2c98a0', '#5cd8d0', '#a0fff0', '#e8fffa']; K.fall(S, 23, 2, 30.2 * T, 180, FA); K.fall(S, 38, 2, 30 * T, 190, FA); K.fall(S, 55, 2, 13 * T - 4, 60, FA); S.light(24 * T, 32 * T, 'crystal'); S.light(39 * T, 32 * T, 'crystal'); }
    K.canoe(S, 21 * T, 42 * T, true); [[20, 41], [43, 42], [38, 46], [25, 46], [56, 34]].forEach((q, i) => { if (S.cells[q[1]][q[0]] === 'W') { K.lily(S, q[0] * T, q[1] * T, 14, i % 2 === 0); S.light(q[0] * T, q[1] * T, 'crystal'); } }); for (const q of [[55, 15], [22, 38], [42, 41], [31, 47], [26, 45]]) S.light(q[0] * T, q[1] * T, 'crystal');
    S.obj('town', 'stall', 29, 38, 0, 'k'); S.obj('town', 'barrel', 34, 36); S.obj('town', 'crate', 33, 40); S.obj('town', 'crate', 26, 40);
    K.string(S, 28.4 * T, 33 * T, 35 * T, 33 * T, 40, 6, [['#14466a', '#2ca4b4', '#5cd8d0', '#c4fff0'], ['#5a1e6a', '#bc50b0', '#e884cc', '#ffd4f0']], 'lamp');
    [[33, 8, 'S'], [28, 40, 'S'], [34, 20, 'S'], [50, 36, 'S'], [33, 53, 'S']].forEach((q) => S.obj('town', 'sign', q[0], q[1], 0, 'S'));
    K.caveMouth(S, 31, 4, RB, null, '#1a5a60'); S.cell(31, 4, '.');
    S.seal();
    return S;
  };
})();
