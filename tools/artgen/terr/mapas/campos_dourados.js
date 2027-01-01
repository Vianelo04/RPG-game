(function () {
  const A = G.Art, K = window.K, T = 64;
  MAPAS.campos_dourados = function () {
    K.set('moinho', 'grass', { grass: ['#56642e', '#6a7a36', '#7f9040', '#94a44c', '#b0ba62'], blade: ['#4c5a2a', '#5e6e32', '#a0ae52', '#c4c870'], leaf: ['#3a4a24', '#50622c', '#6a7c36', '#8a9a46', '#aab85e'], leaf2: ['#6a3a1c', '#96561f', '#c27c2a', '#e0a040', '#f4c868'], flowers: ['#e87a5a', '#f4d060', '#ffffff', '#8aa8e0', '#e09a50'] });
    K.set('moinho2', 'town', { cobble: ['#6a5644', '#8a7258', '#a68c6c', '#bea684', '#d8c4a0'], grout: '#5c4a3a' });
    const bank = ['#4a3424', '#6a4c34', '#8a6646', '#a88460', '#c8a880'], ED = ['#5a4a2c', '#b89c70'];
    const M = (l, s) => ({ ['mato' + s]: { ts: 'moinho', tile: 'grass', vars: 4, bank, lev: l, ch: ',' }, ['terra' + s]: { ts: 'grass', tile: 'path', vars: 3, edge: ED, bank, lev: l, ch: '.' }, ['pedra' + s]: { ts: 'moinho2', tile: 'path', vars: 3, edge: ['#5c4a3a', '#d8c4a0'], bank, lev: l, ch: '.' } });
    const mats = Object.assign({ agua: { ts: 'coast', tile: 'water', anim: 1, liquid: true, lev: -1, bankH: 18, bank, foam: '#d8ecdc' } }, M(0, ''), M(1, '1'), M(2, '2'));
    const dm = K.damp([[30.5, 34.5, 11], [30.5, 34.5, 24], [17.5, 20.5, 24], [6.5, 9.5, 19]]);
    const B = K.box, P = K.pline, E = K.ell;
    const S = K.map(64, 50, mats, (px, py) => {
      const j = K.wob(px, py, 21, 12), x = (px + j) / T, y = (py + K.wob(px, py, 27, 12)) / T, e = K.wob(px, py, 23, 14) * dm(px, py) / T, cx = px / T, cy = py / T;
      if (P(x, y, [[59, -1], [57, 8], [55, 18], [54.5, 27], [52, 34], [47, 39], [45, 51]], 3) < 0 || E(x, y, 50.5, 43.5, 3.4, 2) < 0) return 'agua';
      if (B(cx, cy, 26, 3, 39, 11, 1.2) + e < 0) return B(x, y, 30, 7, 35, 12, 0.6) < 0 ? 'pedra2' : 'mato2';
      if (B(cx, cy, 13.5, 4.5, 51.5, 24, 1.4) + e < 0) {
        if (B(x, y, 26.5, 15.2, 38.5, 21, 1) < 0) return 'pedra1';
        if (P(x, y, [[15, 17.6], [50, 17.6]], 2.1) < 0 || P(x, y, [[32.5, 11], [32.5, 25]], 3) < 0 || P(x, y, [[19, 17], [19, 25]], 1.8) < 0 || P(x, y, [[49, 17], [49.5, 9.5], [44, 8]], 1.4) < 0 || P(x, y, [[24, 17], [23, 9], [18, 8]], 1.4) < 0) return 'terra1';
        return 'mato1';
      }
      if (B(cx, cy, 3, 8, 12.4, 19, 1.4) + e < 0) return P(x, y, [[8, 14], [8, 20]], 2) < 0 ? 'terra1' : 'mato1';
      if (P(x, y, [[-1, 28.6], [20, 28.6], [56, 28.6], [59, 26], [60.5, 14], [60, -1]], 2.2) < 0 || P(x, y, [[32.5, 24], [32.5, 51]], 2.4) < 0 || P(x, y, [[19, 24], [19, 29]], 1.8) < 0 || P(x, y, [[8, 19], [8, 29]], 1.8) < 0 || P(x, y, [[33, 38.5], [47, 34.5]], 1.5) < 0 || P(x, y, [[59, 28], [59.5, 41]], 1.5) < 0 || E(x, y, 32.5, 28.6, 3, 2) < 0) return 'terra';
      if (B(x, y, 2.5, 30.6, 20.4, 46.4, 0.5) < 0 || B(x, y, 37, 40.6, 43.6, 47.4, 0.5) < 0 || B(x, y, 22.4, 30.6, 29.6, 36.4, 0.5) < 0) return 'terra';
      return 'mato';
    });
    S.agua = { cores: ['#1f6a86', '#2f8ca4', '#4cadb8', '#8ad6d0', '#effff2'], brilho: 1, vel: 1 }; S.flow = K.rio([[[[59, -1], [57, 8], [55, 18], [54.5, 27], [52, 34], [47, 39], [45, 51]], 3, 0.75]]);
    const PLB = K.SETS.town.plaster.map((c) => A.mix(c, '#fff2d0', 0.35)), RO = ['#6a2e1c', '#944428', '#bc6036', '#d88048', '#f0a868'], RB = ['#4a3626', '#64492f', '#80603c', '#9c7a4e', '#b89664'], RV = ['#33482c', '#4a6438', '#648048', '#849c5c', '#aebc7c'], RED = ['#5a2018', '#7a2e22', '#9c4030', '#b85a42', '#d07c5c'];
    const SH = ['#1e4a4a', '#2c6462', '#3e807a', '#5a9e92'], FL = ['#e07a6a', '#f4d06a', '#ffffff'], W2 = (w, d) => [[22, 26, 28, 30, { shut: SH, box: FL }], [w - 54, 26, 28, 30, { shut: SH, box: FL }]];
    const celeiro = (b, q, d) => { for (let i = 0; i < 2; i++) { b.line(q.x0 + d + 2 + i, q.yB - 62, q.x0 + d + 56 + i, q.yB - 4, '#9c4030'); b.line(q.x0 + d + 56 + i, q.yB - 62, q.x0 + d + 2 + i, q.yB - 4, '#9c4030'); } };

    K.windmill(S, 32, 8, 'moinho_vento'); K.windmill(S, 8, 13, null, { s: 0.8, roof: ['#1e4a4a', '#2c6462', '#3e807a', '#5a9e92', '#8cc4b4'], pano: '#a8d0c8', v: 0.8 }); K.windmill(S, 60, 45, null, { s: 0.8, roof: RB, pano: '#e8c890', v: 0.7 });
    K.stairs(S, 31, 11, 3, 1); K.stairs(S, 31, 24, 3, 1); K.stairs(S, 18, 24, 2, 1); K.stairs(S, 7, 19, 2, 1);
    K.cottage(S, 15.4, 15, 234, { at: 17, wallP: PLB, roofP: RO, wins: [[24, 26, 30, 30, { shut: SH, box: FL }], [160, 22, 52, 38, { lit: 1 }]], chimney: 40, seed: 5, to: 'padaria_campos', extra: (b, q) => { K.awning(b, q.x0 + 152, q.yE + 10, 66, '#c0584a'); b.rect(q.x0 + 122, q.yE + 24, 22, 18, '#6a4a34'); b.ellipse(q.x0 + 133, q.yE + 33, 8, 5, '#e0a850'); b.hline(q.x0 + 128, q.x0 + 137, q.yE + 31, '#fff0c0'); } });
    K.cottage(S, 21, 15, 176, { at: 22, wallP: PLB, roofP: RV, floors: 2, h: 128, wins: [[22, 16, 28, 28, { shut: SH, box: FL }], [122, 16, 28, 28, { shut: SH, box: FL }], [126, 78, 28, 28, { shut: SH }]], seed: 6 });
    K.cottage(S, 40, 15, 182, { at: 41, wallP: PLB, roofP: RO, wins: W2(182), chimney: 130, seed: 8 });
    K.cottage(S, 44.4, 15, 216, { at: 46, wall: 'plank', wallP: RED, roofP: RB, h: 96, dw: 58, dh: 66, doorO: { pal: ['#4a2a1c', '#6a3e28', '#e0d0b0', '#f0e4c8', '#fff6e0'], frame: '#efe2c4', arch: false }, wins: [], seed: 7, to: 'celeiro_campos', extra: (b, q) => celeiro(b, q, 75) });
    K.cottage(S, 14.6, 22, 168, { at: 15, wallP: PLB, roofP: RB, wins: W2(168), seed: 9 }); K.cottage(S, 21.4, 22, 226, { at: 23, wallP: PLB, roofP: RO, wins: W2(226), chimney: 170, seed: 10, to: 'casa_colheita' });
    K.cottage(S, 38.6, 22, 190, { at: 40, wallP: PLB, roofP: RV, floors: 2, h: 132, wins: [[22, 18, 28, 28, { shut: SH, box: FL }], [80, 18, 28, 28, { shut: SH }], [138, 18, 28, 28, { shut: SH, box: FL }], [22, 80, 28, 28, { shut: SH }], [140, 80, 28, 28, { lit: 1 }]], seed: 11, chimney: 30 }); K.cottage(S, 43.4, 22, 190, { at: 45, wallP: PLB, roofP: RO, wins: W2(190), seed: 12 });
    S.tall('town', 'well', 32, 18, 0, 'O');
    [[27, 16, 0], [29, 16, 0], [35, 16, 0], [37, 16, 0], [28, 20, 0], [36, 20, 0]].forEach((q) => S.obj('grass', 'stall', q[0], q[1], 0, 'k'));
    K.string(S, 26 * T, 14.2 * T, 32 * T, 13.6 * T, 40, 11, ['#e06a50', '#f4c850', '#5aa8a0', '#f0ead8']); K.string(S, 33 * T, 13.6 * T, 39.4 * T, 14.2 * T, 40, 11, ['#5aa8a0', '#f0ead8', '#e06a50', '#f4c850']);
    for (const q of [[30, 14], [35, 14], [26, 19], [39, 19], [30, 26], [35, 26], [21, 26], [45, 26], [6, 27], [54, 31], [47, 19], [16, 19]]) S.tall('town', 'lamp', q[0], q[1]);
    [[29, 9], [36, 9], [28, 5], [37, 5]].forEach((q, i) => S.obj('moinho', i % 2 ? 'flowers' : 'bush', q[0], q[1], i, i % 2 ? null : 'x'));
    K.hay(S, 48, 12); K.hay(S, 48, 13); K.hay(S, 47, 8); K.hay(S, 25, 26); K.hay(S, 42, 30); K.hay(S, 44, 31); K.hay(S, 58, 33); K.hay(S, 11, 16);
    S.obj('town', 'barrel', 20, 14); S.obj('town', 'crate', 26, 21); S.obj('town', 'barrel', 42, 14, 0); S.obj('town', 'crate', 49, 15);

    const L = K.labirinto(17, 15, 7, 6); L[0][15] = 0;
    L.forEach((r, y) => r.forEach((c, x) => { if (c && !(x === 8 && y === 8)) K.wheat(S, 3 + x, 31 + y); }));
    K.scarecrow(S, 11, 39, false);
    for (let y = 31; y < 36; y++) for (let x = 23; x < 29; x++) if (y !== 33) K.crop(S, x, y, ['alface', 'repolho', '', 'tomate', 'abobora'][y - 31]);
    for (let y = 41; y < 47; y++) for (let x = 37; x < 43; x++) if (x !== 39 && y !== 43) K.crop(S, x, y, x < 39 ? 'abobora' : y < 43 ? 'milho' : 'cenoura');
    K.scarecrow(S, 26, 33, true); K.crow(S, 26 * T + 50, 32 * T + 14, 34 * T);
    for (const q of [[57, 31], [58, 35], [61, 33], [61, 37], [57, 38]]) K.crow(S, q[0] * T, q[1] * T, q[1] * T + 24);

    K.woodBridge(S, 52, 28, 4, 1); K.woodBridge(S, 46, 35, 3, 1); S.cell(53, 28, 'b');
    K.cottage(S, 48.6, 32, 150, { at: 49, wall: 'stone', wallP: ['#5a5048', '#786a5c', '#948472', '#b09e88', '#d0c0a4'], roofP: RB, h: 84, rh: 70, wins: [[88, 24, 28, 28]], seed: 14, winO: { lit: 1 } }); K.wheelHouse(S, 51.9 * T, 31.8 * T);
    K.reeds(S, 47.6 * T, 45.8 * T, 6, null, 3); K.reeds(S, 53 * T, 45 * T, 7, null, 5); K.lily(S, 51 * T, 44.2 * T, 14, true); K.lily(S, 49 * T, 42.8 * T, 11); S.obj('town', 'net', 47, 42);
    [[36, 31], [38, 32], [40, 33], [37, 34], [39, 35], [41, 35], [36, 36], [43, 33]].forEach((q, i) => S.tall('moinho', 'tree', q[0], q[1], [0, 2, 0][i % 3]));
    for (let x = 14; x < 50; x++) if ((x < 26 || x > 39) && x !== 18 && x !== 19) if (A.hash(x, 1, 5) > 0.35 && S.cells[5][x] === ',') S.tall(x % 3 ? 'moinho' : 'grass', 'tree', x, 5 + (x % 2), x % 3);
    for (const x of [22, 23, 24, 25, 26, 27, 36, 37, 38, 39, 40, 41, 42, 43]) S.obj('grass', 'fence', x, 25, 0, 'x');
    [[27, 23], [38, 23], [15, 23], [47, 23], [10, 10], [5, 15], [22, 12], [43, 12], [20, 11], [45, 6]].forEach((q, i) => S.obj('moinho', i % 3 ? 'flowers' : 'bush', q[0], q[1], i % 4, i % 3 ? null : 'x'));
    [[4, 27, 'S'], [30, 48, 'S'], [62, 3, 'S'], [31, 9, 'S'], [20, 30, 'S'], [47, 33, 'S'], [29, 17, 'S']].forEach((q) => S.obj('grass', 'sign', q[0], q[1], 0, 'S'));
    for (let y = 40; y < 47; y++) for (let x = 22; x < 31; x++) if (x !== 26 && !(y === 43)) K.wheat(S, x, y);
    for (let y = 29; y < 38; y++) for (let x = 56; x < 59; x++) if (y !== 33) K.wheat(S, x, y);
    for (let y = 4; y < 16; y++) if (y !== 9) K.wheat(S, 62, y);
    for (let y = 9; y < 14; y++) for (let x = 43; x < 47; x++) if (y !== 12) K.wheat(S, x, y);
    for (let y = 10; y < 13; y++) for (let x = 16; x < 22; x++) K.crop(S, x, y, ['milho', 'repolho', 'cenoura'][y - 10]);
    for (let i = 0; i < 26; i++) K.sunflower(S, 27.2 * T + (i % 13) * 19, 25.4 * T + Math.floor(i / 13) * 24 + (i % 2) * 6); S.block(27, 26, 29, 26, 'x');
    for (let i = 0; i < 26; i++) K.sunflower(S, 36.2 * T + (i % 13) * 19, 25.4 * T + Math.floor(i / 13) * 24 + (i % 2) * 6); S.block(36, 26, 39, 26, 'x');
    for (const q of [[15.5, 15, 90], [18.4, 15, 70], [21.2, 15, 44], [23, 15, 80], [40.2, 15, 44], [42, 15, 70], [21.5, 22, 80], [24, 22, 90], [39, 22, 50], [41, 22, 60], [43.6, 22, 70], [46, 22, 60]]) K.planter(S, q[0] * T, (q[1] + 1) * T + 24, q[2], Math.round(q[0]));
    K.cafe(S, 29, 18, '#c0584a'); K.cafe(S, 35, 18, '#3e807a'); K.cafe(S, 27, 18, '#d8a840'); K.cafe(S, 37, 18, '#648048');
    K.hedge(S, 26, 14, 3); K.hedge(S, 27, 14, 4); K.hedge(S, 28, 14, 5); K.hedge(S, 37, 14, 6); K.hedge(S, 38, 14, 7); K.hedge(S, 36, 14, 8);
    K.laundry(S, 20.2 * T, 20.4 * T, 22 * T, 20.2 * T, 5); K.laundry(S, 42.2 * T, 19.9 * T, 44.6 * T, 20.1 * T, 6);
    [[24, 19], [25, 14], [43, 19], [39, 16], [17, 21]].forEach((q, i) => S.obj('town', i % 2 ? 'barrel' : 'crate', q[0], q[1]));
    K.gato(S, 24.3 * T, 14.2 * T, '#e09a4a'); K.gato(S, 34.2 * T, 21.2 * T, '#3e3a48', true);
    [[27, 5], [28, 9], [37, 9], [38, 6]].forEach((q) => S.tall('moinho', 'tree', q[0], q[1], 0)); 
    S.seal();
    K.soltos(S, 'borboleta', 22, 501, (c, x, y) => c === ',' && y > 4); K.soltos(S, 'passaro', 5, 503, (c, x, y) => y > 10); K.soltos(S, 'libelula', 6, 505, (c) => c === 'W'); K.soltos(S, 'peixe', 10, 507, (c, x, y) => c === 'W' && S.cells[Math.min(49, Math.floor(y) + 1)][Math.floor(x)] === 'W');
    K.tufos(S, 150, 601, ['#4a5c28', '#5e7230', '#7c9040', '#a0b452', '#ccd87c'], ['#e87a5a', '#f4d060', '#ffffff', '#8aa8e0']);
    S.veus.push(['nuvens', '#2a3450', 0.17]); K.barco(S, [[50.2, 43.9], [51.6, 44.1], [49.8, 44.4]], 'pescador', { v: 5, luz: false });
    const TR = [['moinho', 0], ['moinho', 2], ['grass', 1], ['moinho', 0]], j = (x) => Math.floor(A.hash(x, 7, 99) * 2);
    S.wood((x, y) => (x < 2 + j(y) || y < 2 + j(x) || x > 61 - j(y) || y > 47 - j(x)) && !(y > 26 && y < 31 && x < 4) && !(x > 30 && x < 35 && y > 44) && !(x > 57 && x < 63 && y < 4), TR, 'moinho');
    S.wood((x, y) => (x > 12 && x < 14 && y > 4 && y < 25) || (y < 7 && x > 3 && x < 12) || (x > 51 && x < 54 && y > 5 && y < 23), TR, 'moinho');
    [[25, 40], [27, 43], [24, 45], [29, 39], [35, 43], [35, 47], [23, 38], [56, 22], [62, 20], [57, 40], [62, 30], [46, 45]].forEach((q, i) => { if (',.'.includes(S.cells[q[1]][q[0]])) S.tall('moinho', 'tree', q[0], q[1], [0, 2, 0][i % 3]); });
    [[24, 42], [26, 46], [28, 41], [36, 39], [56, 25], [61, 24], [50, 37], [13, 27], [27, 38], [41, 39], [22, 28], [44, 27], [3, 24], [5, 22], [11, 24], [15, 26]].forEach((q, i) => S.obj('moinho', 'flowers', q[0], q[1], i % 4, null));
    return S;
  };
})();
