(function () {
  const A = G.Art, K = window.K, T = 64;
  MAPAS.brejo_lanternas = function () {
    K.set('brejo', 'forest', { grass: ['#2f4032', '#3c4e38', '#4a5c3e', '#5a6c46', '#728252'], blade: ['#28382c', '#34462f', '#64784a', '#869658'], water: ['#1c3432', '#25443e', '#30564a', '#48745e', '#86a886'], leaf: ['#1e3026', '#2a4030', '#3a5438', '#506c42', '#6e8a50'] });
    const bank = ['#241c1a', '#382c24', '#4c3e2e', '#62523a', '#7c6c48'], B = K.box, P = K.pline, E = K.ell;
    const M = (l, s) => ({ ['mato' + s]: { ts: 'brejo', tile: 'grass', vars: 4, bank, lev: l, ch: ',', moss: true }, ['lama' + s]: { ts: 'forest', tile: 'path', vars: 3, bank, edge: ['#3a2e24', '#6e5a42'], lev: l, ch: '.', moss: true } });
    const mats = Object.assign({ agua: { ts: 'brejo', tile: 'water', liquid: true, lev: -1, bankH: 16, bank, foam: '#6a8a6c' } }, M(0, ''), M(1, '1'), M(2, '2'));
    const dm = K.damp([[12.5, 15.5, 12], [51.5, 54.5, 14], [46.5, 49.5, 41], [55, 58, 7]]);
    const S = K.map(66, 54, mats, (px, py) => {
      const j = K.wob(px, py, 11, 26), k = K.wob(px, py, 13, 26), x = (px + j) / T, y = (py + k) / T, e = K.wob(px, py, 15, 18) * dm(px, py) / T, cx = px / T, cy = py / T;
      if (B(cx, cy, 49, -3, 64, 7, 1.6) + e < 0) return P(x, y, [[56.5, 3], [56.5, 8]], 2) < 0 || E(x, y, 57, 4, 3.5, 2) < 0 ? 'lama2' : 'mato2';
      if (B(cx, cy, 44, -3, 69, 14, 1.6) + e < 0) return P(x, y, [[53, 15], [53, 10.5], [56.5, 9.5], [56.5, 7]], 2) < 0 ? 'lama1' : 'mato1';
      if (B(cx, cy, -3, -3, 21, 12, 1.6) + e < 0) return P(x, y, [[14, 13], [14, 7], [8, 5]], 2) < 0 || E(x, y, 8, 5, 3, 1.8) < 0 ? 'lama1' : 'mato1';
      if (B(cx, cy, 41, 33, 56, 41, 1.6) + e < 0) return P(x, y, [[48, 42], [48, 37]], 2) < 0 || E(x, y, 48.5, 37, 3.6, 2) < 0 ? 'lama1' : 'mato1';
      const land = Math.min(E(x, y, 32, 3, 9, 4), E(x, y, 13, 15.5, 11, 3.6), E(x, y, 4, 24, 5.5, 4), E(x, y, 8, 41, 9, 7.5), E(x, y, 53, 17, 9.5, 3.6), E(x, y, 48.5, 43.5, 9.5, 3.6), E(x, y, 62, 27, 6, 6), E(x, y, 27, 50, 9, 4.4), E(x, y, 34.5, 16.5, 4.4, 2.8), E(x, y, 23.5, 34, 3.4, 2.4), E(x, y, 63, 50, 6, 4));
      if (land < 0) return P(x, y, [[32.5, -1], [32.5, 6]], 2) < 0 || P(x, y, [[8, 24], [2, 24]], 1.8) < 0 || P(x, y, [[14, 12], [14, 16], [18, 16.5], [24, 16.5]], 1.9) < 0 || P(x, y, [[14, 37], [9, 40], [7, 44]], 1.9) < 0 || P(x, y, [[53, 14], [53, 20]], 1.9) < 0 || P(x, y, [[48, 41], [48, 45], [40, 44.5]], 1.9) < 0 || P(x, y, [[48, 45], [58, 44]], 1.7) < 0 || P(x, y, [[57, 27.5], [63, 27.5]], 1.9) < 0 || P(x, y, [[27, 46], [27, 50]], 1.8) < 0 ? 'lama' : 'mato';
      return 'agua';
    });
    S.agua = { cores: ['#122e36', '#1c463f', '#2d6450', '#5c9a6c', '#cdeaa8'], brilho: 0.8, vel: 0.7, malha: 0.75 }; S.flow = K.rio([[[[24, -2], [25, 9], [20, 19]], 1.2, 0.3]]);
    const TH = ['#4a3a22', '#6a5430', '#8a7040', '#a88c54', '#c8ae72'], TV = ['#3e3a24', '#565030', '#706a40', '#8c8654', '#aaa470'], TA = ['#2e3a3a', '#3e5250', '#546c66', '#748c80', '#a0b4a4'], PL = ['#3a2a22', '#503a2c', '#6a4e38', '#866646', '#a28058'];
    const VE = ['#2a5a5a', '#3a8a80', '#6ac8a8', '#d0ffe0'], AM = ['#8a5a18', '#c88a28', '#f0b840', '#ffe890'], MO = ['#2c4430', '#46643e', '#64824c'];
    const PD = ['#33302c', '#4a4640', '#625e54', '#7c786a', '#a09c88'];
    K.stairs(S, 13, 12, 2, 1, PD); K.stairs(S, 52, 14, 2, 1, PD); K.stairs(S, 47, 41, 2, 1, PD); K.stairs(S, 56, 7, 2, 1, PD);

    K.deck(S, 31, 6, 3, 8); K.deck(S, 24, 14, 10, 2);
    K.deck(S, 22, 23, 26, 2); K.deck(S, 33, 19, 2, 4); K.deck(S, 8, 23, 14, 2); K.deck(S, 27, 20, 2, 3, true, 40); K.deck(S, 40, 20, 2, 3, true, 40); K.deck(S, 46, 18, 2, 7);
    K.deck(S, 46, 27, 11, 2); K.deck(S, 56, 44, 5, 2); K.deck(S, 59, 46, 2, 2); K.deck(S, 46, 25, 2, 4); K.deck(S, 22, 25, 2, 7); K.deck(S, 14, 36, 8, 2); K.deck(S, 30, 25, 2, 12); K.deck(S, 26, 37, 14, 2); K.deck(S, 26, 39, 2, 7); K.deck(S, 38, 39, 2, 6); K.deck(S, 38, 43, 3, 2); K.deck(S, 36, 28, 7, 2); K.deck(S, 32, 28, 4, 2);
    const casa = (x, row, w, o) => K.cottage(S, x, row, w, Object.assign({ wallP: PL, wall: 'vplank', roof: 'thatch', roofP: TH, stilts: 34, found: false, winO: { lit: 1 }, h: 80, rh: 76 }, o));
    casa(25.6, 19, 178, { at: 27, wins: [[14, 20, 28, 26], [136, 20, 28, 26]], seed: 3, to: 'casa_cera' });
    casa(38.8, 19, 164, { at: 40, wall: 'plank', roofP: TV, wins: [[16, 18, 26, 24], [122, 18, 26, 24]], seed: 6 });
    casa(17.6, 21, 150, { at: 19, roofP: TA, wins: [[14, 18, 24, 24], [112, 18, 24, 24]], seed: 8, to: 'pouso_brejo' });
    S.cell(18, 22, 'x'); K.deck(S, 19, 22, 1, 1, false, 40);
    casa(37.4, 26, 150, { at: 39, wall: 'plank', roofP: TH, wins: [[112, 20, 24, 24]], seed: 9 }); K.deck(S, 39, 27, 1, 1, false, 40);
    K.string(S, 26.2 * T, 17.2 * T, 33.6 * T, 18.2 * T, 34, 6, [['#8a2a20', '#c8442c', '#f0803c', '#ffd070'], VE, AM], 'lamp'); K.string(S, 34.6 * T, 18.2 * T, 40 * T, 17.2 * T, 34, 5, [VE, AM, ['#8a2a20', '#c8442c', '#f0803c', '#ffd070']], 'lamp');
    const lp = (x, y, c) => K.lampPost(S, x, y, c);
    [[31, 9], [33, 12], [25, 14], [29, 14], [10, 23], [14, 23], [23, 23], [30, 22 + 1], [42, 23], [46, 20], [47, 27], [52, 27], [22, 28], [15, 36], [19, 36], [30, 30], [30, 34], [33, 37], [38, 41], [26, 42]].forEach((q, i) => { if (q[0] === 46 || q[0] === 22 || q[0] === 30 && q[1] > 25 || q[0] === 31 || q[0] === 26 || q[0] === 38) { K.lampPost(S, q[0], q[1], i % 2 ? AM : null, 'lamp', -34); S.cell(q[0], q[1], 'b'); } else { lp(q[0], q[1], i % 2 ? AM : null); } });
    K.icon(S, 5, 22, 'lanterna'); K.icon(S, 9, 42, 'lanterna'); K.icon(S, 60, 25, 'lanterna'); K.icon(S, 57, 42, 'lanterna');

    K.greatTree(S, 48, 36, { w: 120, h: 420, bark: ['#2a201c', '#40302a', '#5a463a', '#766050', '#94806a'], moss: MO, door: true, to: 'gruta_micelia', lcol: VE, leaf: ['#1e3026', '#2a4030', '#3a5438', '#506c42', '#6e8a50'], cr: 300, seed: 4 });
    { const b = K.belltower({ stone: ['#343c3a', '#4a5650', '#626e64', '#7e8a7a', '#a4ae9a'], roof: ['#26363a', '#344a4c', '#486260', '#648078', '#94ac9c'], wood: PL, limpa: true }); const h = Math.round(b.footY * 0.62), c = K.R.buf(b.w, h + 30); for (let y = 0; y < h; y++) for (let x = 0; x < b.w; x++) { const q = b.get(x, y), X = Math.round(x + (h - y) * 0.13); if (q && X < b.w) c.set(X, y, y > h - 30 ? A.mix(q, '#25443e', (y - h + 30) / 34) : q); } for (let x = 10; x < b.w - 10; x += 1) if (K.N(x, 0, 5, 6) > 0.35 && c.get(x, h - 1)) c.rect(x, h - 1, 2, 2, '#86a886'); S.put(c, 34.5 * T, 34.4 * T - h, h); S.light(36.4 * T, 34.4 * T - h * 0.72, 'crystal'); }
    for (const q of [[35, 32], [36, 32], [37, 32], [35, 33], [36, 33], [37, 33]]) S.cell(q[0], q[1], 'W');
    K.hut(S, 57, 4, 60, 72, TV, { leaf: MO, to: 'cabana_bruxa', wall: ['#3e3026', '#564232', '#725840', '#907252', '#b09068'] }); S.obj('town', 'barrel', 60, 4); S.obj('brejo', 'mushroom', 54, 4); S.obj('brejo', 'mushroom', 60, 6); K.lampPost(S, 54, 6, VE, 'crystal');
    K.brokenWall(S, 5, 4, 2, ['#3a423e', '#525e56', '#6c786c', '#88947f', '#aab49c'], 5); K.brokenWall(S, 10, 4, 3, ['#3a423e', '#525e56', '#6c786c', '#88947f', '#aab49c'], 8); S.tall('ruins', 'statue', 8, 3);
    K.canoe(S, 28.4 * T, 25.6 * T, true); K.canoe(S, 18 * T, 26.6 * T, false); K.canoe(S, 49 * T, 21 * T, true); 
    [[4, 10, 1.3, 4], [17, 5, 1.1, 9], [1, 27, 1.2, 15], [3, 37, 1.25, 21], [14, 43, 1.1, 4], [59, 18, 1.2, 9], [45, 16, 1.05, 15], [44, 46, 1.1, 21], [55, 38, 1.1, 4], [65, 31, 1.2, 9], [33, 50, 1.2, 15], [21, 51, 1.05, 21], [36, 16, 0.8, 9], [25, 34, 0.9, 15], [47, 8, 1.1, 21], [63, 50, 1.2, 4], [27, 3, 1.1, 9]].forEach((q) => K.dead(S, q[0], q[1], q[2], q[3], null, MO));
    for (let i = 0; i < 90; i++) { const x = Math.floor(A.hash(i, 1, 77) * 64), y = Math.floor(A.hash(i, 2, 77) * 52); if (S.cells[y][x] === 'W' && S.cells[y + 1][x] === 'W') { if (i % 3) K.lily(S, x * T + 32, y * T + 40, 10 + (i % 4) * 3, i % 4 === 0); else K.reeds(S, x * T, y * T + 60, 4 + i % 3, null, 30 + i % 5); } }
    [[29, 2], [36, 4], [6, 24], [10, 38], [4, 43], [56, 18], [61, 29], [44, 44], [52, 44], [25, 50], [30, 49], [50, 12], [47, 11], [61, 10], [6, 8], [11, 10], [18, 9], [44, 38], [53, 35], [62, 47]].forEach((q, i) => S.obj('brejo', i % 3 ? 'mushroom' : 'bush', q[0], q[1], i % 2, 'x'));
    [[29, 5, 'S'], [6, 26, 'S'], [50, 45, 'S'], [51, 17, 'S'], [12, 17, 'S'], [34, 24, 'S']].forEach((q) => S.obj('forest', 'sign', q[0], q[1], 0, 'S'));
    S.obj('forest', 'net', 42, 28, 0, 'x'); S.obj('town', 'barrel', 45, 23); S.obj('town', 'crate', 21, 24); S.obj('town', 'barrel', 35, 28); S.obj('town', 'crate', 38, 38);
    K.assenta(S, { p: ['#3a2a20', '#58402c', '#7a5a3a', '#9c784c', '#c8a468'], musgo: MO, mato: ['#28382c', '#3a5234', '#52703c', '#78924c', '#a8bc6a'], terra: ['#33261e', '#58452f', '#786040'] });
    S.seal();
    K.tufos(S, 110, 603, ['#28382c', '#3a5234', '#52703c', '#78924c', '#a8bc6a'], ['#b89ae0', '#f4f0d0']);
    K.soltos(S, 'libelula', 20, 515, (c) => c === 'W'); K.soltos(S, 'peixe', 18, 517, (c) => c === 'W'); S.veus.push(['nevoa', '#a8d4c0', 0.17]);
    K.barco(S, [[12, 30.5], [18, 32.5], [20, 30]], 'pescador', { v: 9 }); K.barco(S, [[58.8, 34.4], [61, 37], [60.2, 41]], 'aldea', { v: 8, carga: ['#8a5a18', '#c88a28', '#f0b840', '#ffe890', '#fff6c0'] }); K.barco(S, [[36.5, 9], [39, 11], [41.2, 9.6]], 'nilo', { v: 9 });
    const TR = [['brejo', 0], ['brejo', 2], ['brejo', 1]];
    S.wood((x, y) => (y < 2 && !(x > 30 && x < 35)) || x < 1 && !(y > 22 && y < 26) || x > 64 || y > 51 || (y < 3 && x > 44), TR, 'brejo');
    [[24, 2], [38, 2], [40, 4], [6, 14], [21, 14], [9, 17], [2, 22], [2, 40], [6, 47], [12, 46], [46, 13], [62, 12], [49, 19], [58, 15], [64, 24], [60, 31], [41, 41], [56, 46], [23, 48], [31, 52], [35, 48], [43, 35], [54, 40], [63, 5], [51, 5], [61, 47], [16, 9], [3, 5], [45, 10]].forEach((q, i) => { if (',.'.includes(S.cells[q[1]][q[0]])) S.tall('brejo', 'tree', q[0], q[1], i % 3); });
    return S;
  };
})();
