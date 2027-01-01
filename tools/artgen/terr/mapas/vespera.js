(function () {
  const A = G.Art, K = window.K, T = 64;
  MAPAS.vespera = function () {
    K.set('vesp', 'town', { grass: ['#5c5636', '#726a3e', '#8a8048', '#a29656', '#bfb26e'], blade: ['#4c4a30', '#625c38', '#aa9e58', '#ccbe78'], flowers: ['#c8302a', '#e8a060', '#f0e0c0', '#c8302a', '#d87850'], cobble: ['#5c4a3e', '#7c6654', '#9a826a', '#b49c80', '#d2bc9c'], grout: '#4e4036', tree: 'autumn', leaf: ['#4a3420', '#6e4c24', '#94692c', '#bc8a3a', '#dcb058'], leaf2: ['#5a2418', '#82341c', '#ac5026', '#d07838', '#eca458'], stone: ['#57443a', '#7c6652', '#a28a6e', '#c4ac8a', '#e6d4b2'] });
    K.set('vesp2', 'windtower', { floorP: ['#64503f', '#846c56', '#a48a70', '#bea488', '#dcc6a6'], glyph: null });
    const bank = ['#4a382e', '#6c5644', '#8c745c', '#ae9476', '#d4bc98'], B = K.box, P = K.pline, E = K.ell, N = K.N, RF = ['#2c3440', '#3e4a58', '#566474', '#728294', '#9cacb8'];
    const C0 = [76, 1.2], C1 = [-3, 53], cl = Math.hypot(C1[0] - C0[0], C1[1] - C0[1]), nx = (C1[1] - C0[1]) / cl, ny = -(C1[0] - C0[0]) / cl, dist = (x, y) => (x - C0[0]) * nx + (y - C0[1]) * ny;
    const mats = { corte: { px: (x, y) => { const d = Math.abs(dist(x / T, y / T) - 0.75 + (N(x, y, 131, 22) - 0.5) * 0.22), v = N(x + y, y * 0.5, 132, 11); const w = 0.55 + N(x, y, 133, 40); return d < 0.035 * w ? '#fff2c4' : d < 0.1 * w ? '#f6c868' : d < 0.2 * w ? '#c47c3a' : d < 0.34 ? (v > 0.56 ? '#8a4a2c' : '#683424') : d < 0.58 ? (v > 0.6 ? '#4e2a26' : '#3c2022') : v > 0.66 ? '#2c1a20' : v > 0.5 ? '#20131a' : '#180e15'; }, solidpx: true, liquid: true, lev: -1, bankH: 74, bank: ['#2e2222', '#4a3830', '#6a5444', '#927860', '#f0dcb0'], foam: '#2a181e' }, agua: { ts: 'coast', tile: 'water', anim: 1, liquid: true, lev: -1, bankH: 20, bank, foam: '#f0dcae' } };
    for (const l of [0, 1, 2]) { const s = l || '', o = { bank, wall: 'stone', moss: 1, lev: l }; mats['mato' + s] = Object.assign({ ts: 'vesp', tile: 'grass', vars: 4, hi: '#ffe8a8', ch: ',' }, o); mats['rua' + s] = Object.assign({ ts: 'vesp', tile: 'path', vars: 3, edge: ['#5c4e36', '#c4b080'], ch: '.' }, o); mats['piso' + s] = Object.assign({ ts: 'vesp2', tile: 'floor', vars: 3, edge: ['#5c4e36', '#c4b080'], ch: '.' }, o); }
    mats.terra = { ts: 'grass', tile: 'path', vars: 3, bank, lev: 0, edge: ['#4e3e2a', '#a88e62'], ch: '.' };
    const dm = K.damp([[34, 39, 17], [34, 39, 36], [60, 62, 36]]);
    const S = K.map(74, 68, mats, (px, py) => {
      const X = px / T, Y = py / T, x = X + K.wob(px, py, 211, 20) / T, y = Y + K.wob(px, py, 217, 20) / T, e = K.wob(px, py, 219, 12) * dm(px, py) / T, q = dist(X, Y) + (N(px, py, 220, 8) - 0.5) * 0.08 + Math.max(0, N(px, py, 221, 30) - 0.6) * 0.9 - Math.max(0, N(px, py, 222, 24) - 0.66) * 0.9, r = N(px, py, 15, 46) < 0.66, half = 1.75 * Math.min(1, (X + 4) / 14) ;
      if (Math.abs(q) < half) return 'corte';
      const V = (x0, x1, y0, y1, w) => P(X, Y, [[x0, y0], [x1, y1]], w) < 0, v = (x0, x1, y0, y1, w) => P(x, y, [[x0, y0], [x1, y1]], w) < 0;
      if (q < 0) {
        if (Y + e < 17 && X > 20 && X < 46) return V(36.5, 36.5, 12, 18, 5) || B(x, y, 25, 9.5, 45, 15.6, 1) < 0 && r ? 'piso2' : 'mato2';
        if (V(36.5, 36.5, 16, 30, 5) && (r || Y < 19) || v(6, 40, 21.6, 21.6, 2.6) && r || v(8, 8, 21, 36, 2) && r || v(12, 12, 9, 21, 2) && r || E(x, y, 36.5, 21.5, 6, 2.6) < 0 && r) return 'rua1'; return 'mato1';
      }
      if (Y + e < 36) { if (V(36.5, 36.5, 28, 37, 5) && (r || Y > 34) || v(34, 72, 34, 34, 2.4) && r || v(56, 72, 26, 26, 2.2) && r || v(61, 61, 26, 37, 2.2) && (r || Y > 34)) return 'rua1'; return 'mato1'; }
      const L = E(x, y, 36.6, 42.4, 4.4, 2.5), il = E(x, y, 37.1, 42.2, 1.1, 0.62); if (L < 0) return il < 0 ? 'mato' : 'agua';
      if (Y < 52) { if (V(36.5, 36.5, 35, 39, 5) && r || V(36.5, 36.5, 46, 53, 5) && (r || Y > 49) || E(x, y, 36.6, 42.6, 8.4, 5) < 0 && r || v(12, 72, 47.6, 47.6, 2.6) && r || v(42, 72, 41.4, 41.4, 2.2) && r || v(61, 61, 36, 48, 2.2) && r) return 'rua'; return 'mato'; }
      if (v(36.5, 36.5, 51, 58, 4.4) || v(36.5, -2, 59, 59.4, 3) || v(36.5, 60, 58, 59, 2) || v(60, 66, 59, 62, 2)) return 'terra'; return 'mato';
    });
    S.agua = { cores: ['#1f4e5c', '#2f6c78', '#4a8e92', '#86bcae', '#fff0c0'], brilho: 1, vel: 0.7 }; S.veus.push(['nuvens', '#2a1a1c', 0.2], ['nevoa', '#e8c8a0', 0.12]);
    const at = (x, y) => S.cells[y] && S.cells[y][x], livre = (x, y) => at(x, y) === ',' || at(x, y) === '.';
    for (let i = 3; i < 40; i++) { const t = i / 40, x = C0[0] + (C1[0] - C0[0]) * t, y = C0[1] + (C1[1] - C0[1]) * t; if (x > 1 && x < 73) S.light((x + nx * 0.75) * T, (y + ny * 0.75) * T, 'window'); }

    K.stairs(S, 34, 17, 5, 1, bank); K.stairs(S, 34, 36, 5, 1, bank); K.stairs(S, 60, 36, 3, 1, bank);
    K.rail(S, 21, 33, 17 * T, K.calc); K.rail(S, 39, 43, 17 * T, K.calc); for (const q of [[27, 33], [39, 47], [50, 58], [65, 73]]) K.rail(S, q[0], q[1], 36 * T, K.calc);
    K.espadaPonte(S, 35, 25, 3, 5);
    K.catedral(S, 36.5 * T, 13 * T - 6); S.cell(36, 13, 'S');
    K.cabeca(S, 14.5 * T, 17 * T - 10); K.pes(S, 25.5 * T, 16 * T - 8);
    K.tombada(S, 27.4 * T, 15 * T + 20, 2, 5); K.coluna(S, 29, 16, 120, 3); K.coluna(S, 44, 16, 74, 5); K.coluna(S, 44, 12, 130, 7); K.coluna(S, 42, 15, 60, 9); K.entulho(S, 41.2 * T, 13 * T, 130, 70, 5);

    const c = (x, row, w, o) => K.casca(S, x * T, (row + 1) * T - 8, Math.round(w * T), o), REB = ['#b87858', '#c8a468', '#a88a78', null, '#8a9098'];
    c(1.4, 26, 3.4, { seed: 3, reb: REB[0], q: [[150, 120, 0.2]] }); c(13.6, 27, 4, { seed: 5, fechada: 1, porta: 96, to: 'sala_mapas', h: 140, reb: REB[4], q: [[210, 80, 0.45]] }); c(18.6, 27, 3.2, { seed: 7, reb: REB[1], chamine: 130 }); c(23, 27, 3.4, { seed: 9, q: [[40, 130, 0.15]] }); c(1.2, 32, 3.2, { seed: 11, reb: REB[2] }); c(10, 32, 3.2, { seed: 13, reb: REB[0], q: [[40, 110, 0.3]], chamine: 20 }); c(28, 24, 3, { seed: 15, reb: REB[3], q: [[120, 130, 0.12]] });
    c(57, 24, 3.6, { seed: 17, reb: REB[0], q: [[30, 110, 0.2]] }); c(62.6, 24, 5, { seed: 19, fechada: 1, porta: 160, to: 'quartel_velho', h: 150, reb: null, q: [[290, 80, 0.5]], jan: [[50, 60], [110, 60], [230, 60]] }); c(69, 24, 4, { seed: 21, reb: REB[1] });
    c(42, 32, 3.4, { seed: 23, reb: REB[1], q: [[160, 120, 0.2]] }); c(46.2, 32, 3.2, { seed: 25, reb: REB[4], chamine: 20 }); c(50, 32, 4, { seed: 27, fechada: 1, porta: 128, to: 'casa_porao', reb: REB[0], h: 130, q: [[230, 70, 0.5]] }); c(54.6, 32, 3.4, { seed: 29, q: [[60, 120, 0.15]] }); c(63.8, 32, 3.2, { seed: 31, reb: REB[2] }); c(67.6, 32, 4, { seed: 33, reb: REB[1], q: [[60, 130, 0.25]], chamine: 200 });
    c(24.6, 41, 3, { seed: 35, reb: REB[0], q: [[130, 130, 0.2]] }); c(46.4, 40, 3.4, { seed: 37, reb: REB[4] }); c(50.4, 40, 3.2, { seed: 39, reb: REB[1], q: [[60, 120, 0.1]], chamine: 150 }); c(54.2, 40, 4, { seed: 41, reb: REB[0] }); c(64, 40, 3.2, { seed: 43, q: [[130, 120, 0.2]] }); c(68, 40, 4, { seed: 45, reb: REB[2], chamine: 24 });
    c(18.4, 45, 3.2, { seed: 47, reb: REB[1], q: [[160, 100, 0.1]] }); c(22.4, 46, 3.6, { seed: 49, reb: REB[2] }); c(27, 46, 3, { seed: 51, q: [[30, 120, 0.2]], chamine: 130 }); c(45.4, 46, 3.6, { seed: 53, reb: REB[0] }); c(49.8, 46, 3.2, { seed: 55, reb: REB[4], q: [[100, 130, 0.1]] }); c(54.4, 46, 3.4, { seed: 57, reb: REB[1], chamine: 20 }); c(64, 46, 3.4, { seed: 59, reb: REB[0], q: [[160, 120, 0.2]] }); c(68.4, 46, 4, { seed: 61 });

    const WB = 52 * T - 8; K.muralha(S, -6, WB, 2.3 * T, { q: [[130, 60, 0.05]], seed: 3, h: 170 }); K.muralha(S, 7.2 * T, WB, 26.6 * T, { q: [[0, 46, 0.04], [620, 170, 0.35], [1180, 90, 0.55]], seed: 5, h: 170 }); K.muralha(S, 39.2 * T, WB, 15.4 * T, { q: [[985, 120, 0.02], [420, 90, 0.6]], seed: 7, h: 170 }); K.muralha(S, 58 * T, WB, 16 * T, { q: [[0, 130, 0.02], [700, 110, 0.5]], seed: 9, h: 170 });
    for (const q of [[0, 2], [7, 33], [39, 54], [58, 73]]) S.block(q[0], 49, q[1], 51, 'R');
    K.portao(S, 34.8 * T, WB, Math.round(3.4 * T), 196); K.torreao(S, 33.6 * T, WB + 6, 76, 230, { seed: 3, telhado: RF }); K.torreao(S, 39.4 * T, WB + 6, 76, 230, { seed: 4, q: 0.5 }); K.torreao(S, 66 * T, WB + 6, 84, 220, { seed: 6, q: 0.3, lado: -1 }); K.torreao(S, 17.6 * T, WB + 6, 80, 220, { seed: 8, telhado: RF });
    S.block(32, 50, 34, 52, 'R'); S.block(38, 50, 40, 52, 'R'); S.block(65, 50, 67, 52, 'R'); S.block(16, 50, 18, 52, 'R'); for (let y = 48; y < 54; y++) for (let x = 35; x < 38; x++) S.cell(x, y, '.');
    K.entulho(S, 54.2 * T, 53 * T - 4, 100, 64, 7); S.block(54, 52, 55, 52, 'x'); K.entulho(S, 58.6 * T, 52.9 * T, 130, 54, 9); S.block(58, 52, 60, 52, 'x'); for (let y = 49; y < 53; y++) for (let x = 56; x < 58; x++) S.cell(x, y, ',');
    K.torreCerco(S, 51.6 * T, 54 * T);
    K.aqueduto(S, 55 * T, 20 * T, 9, [3, 6]); K.entulho(S, 61 * T, 20.6 * T, 120, 50, 11); S.block(61, 20, 62, 20, 'x');

    K.canopyTree(S, 37.1 * T + 4, 42.7 * T, ['#8a5a34', '#b8803c', '#e0ac50', '#f6d482', '#fff4cc'], ['#3a2a24', '#584034', '#7a5c48', '#9c7c60', '#bea080'], 5, 1.25); S.cell(37, 42, '#'); S.light(37.1 * T, 40.4 * T, 'lamp');
    for (const q of [[33.6, 42, 18, 1], [39.6, 43.1, 16, 0], [35, 43.7, 14, 1], [39.2, 41.3, 13, 0]]) K.lily(S, q[0] * T, q[1] * T, q[2], q[3]);

    K.trabuco(S, 11 * T, 57 * T, { seed: 5 }); K.trabuco(S, 47.6 * T, 65 * T, { partido: 1, seed: 7 }); K.trabuco(S, 26 * T, 65 * T, { partido: 1, seed: 9 });
    K.tenda(S, 64 * T, 59.6 * T, 'sol', 3, 190); K.tenda(S, 69 * T, 61 * T, 'sol', 7, 170); K.tenda(S, 66.4 * T, 65 * T, 'sol', 11, 180); K.tenda(S, 59.4 * T, 64.6 * T, 'sol', 15, 150);
    for (const q of [[43, 55, 'sol', 3], [30, 56, 'lua', 5], [24, 54, 'lua', 7], [61, 57, 'sol', 9], [71, 57, 'sol', 11], [7, 64, 'sol', 13], [31, 33, 'lua', 15], [40, 33, 'sol', 17], [33, 23, 'lua', 19], [40, 20, 'lua', 21], [32, 15, 'lua', 23], [40, 15, 'lua', 25], [32, 39, 'sol', 27], [57, 47, 'sol', 29], [16, 61, 'sol', 31]]) if (livre(q[0], q[1])) { K.estandarte(S, q[0] * T + 26, q[1] * T + 56, q[2], q[3]); S.cell(q[0], q[1], 'p'); }
    for (const q of [[21, 56, 3, 1], [40, 57, 3, 2], [45, 56, 3, 3], [13, 62, 3, 4], [54, 62, 3, 5], [31, 62, 3, 6], [18, 49, 2, 7]]) K.estacas(S, q[0], q[1], q[2], q[3]);
    [[19, 59, 64, 3], [42, 62, 78, 5], [5, 58, 52, 7], [52, 57.5, 56, 9], [29, 59.6, 44, 11], [60, 44, 58, 13], [45, 42.6, 42, 15], [22, 21, 50, 17], [50, 34, 46, 19], [66, 28, 54, 21], [30, 48, 46, 23], [10, 28, 44, 25]].forEach((q) => K.cratera(S, q[0] * T, q[1] * T, q[2], q[3]));
    const esp = (x0, y0, x1, y1, p, s) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (at(x, y) === ',' && A.hash(x, y, s) < p) { K.espada(S, x * T + 20 + A.hash(x, y, 5) * 26, y * T + 46 + A.hash(x, y, 6) * 10, Math.floor(A.hash(x, y, 7) * 8)); S.cell(x, y, 'x'); } };
    esp(0, 54, 72, 66, 0.07, 71); esp(3, 5, 10, 17, 0.42, 73); esp(40, 54, 58, 64, 0.06, 77); esp(40, 28, 72, 48, 0.03, 79); esp(1, 22, 30, 34, 0.04, 81);
    const MA = (x, y) => N(x * T, y * T, 301, 300) * 0.7 + N(x * T, y * T, 302, 110) * 0.3, cheio = (x, y) => (y > 52 ? 0.44 : 0.58);
    for (let y = 3; y < 68; y++) for (let x = 0; x < 74; x++) if (at(x, y) === ',' && MA(x, y) > cheio(x, y)) K.papoulas(S, x, y, Math.floor(A.hash(x, y, 303) * 7));
    const perto = (x, y) => [-1, 0, 1].some((a) => [-1, 0, 1].some((b2) => 'RxD'.includes(at(x + a, y + b2) || ' ')));
    for (let y = 3; y < 67; y++) for (let x = 0; x < 74; x++) { const k = at(x, y), h = A.hash(x, y, 311); if (k !== ',' && k !== '.' || (x > 34 && x < 39 && y > 20 && y < 25)) continue; if (h < (perto(x, y) ? 0.5 : 0.1)) K.detrito(S, x * T + 32 + (A.hash(x, y, 312) - 0.5) * 40, y * T + 32 + (A.hash(x, y, 313) - 0.5) * 40, Math.floor(h * 997)); if (k === ',' && A.hash(x, y, 314) < 0.2) K.capim(S, x * T + 32 + (A.hash(x, y, 315) - 0.5) * 44, y * T + 40 + (A.hash(x, y, 316) - 0.5) * 40, Math.floor(A.hash(x, y, 317) * 6)); }
    for (const q of [[21, 12], [22, 8], [23, 14]]) K.velas(S, q[0] * T + 10, q[1] * T + 50);
    for (const q of [[18, 24, 110, 50, 3], [44, 34, 90, 40, 5], [31, 45, 80, 44, 7], [70, 43, 100, 40, 9], [5, 29, 90, 44, 11], [26, 30, 80, 36, 13], [57, 29, 100, 50, 15], [43, 45, 70, 36, 17], [47, 27, 80, 44, 19]]) if (livre(q[0], q[1])) { K.entulho(S, q[0] * T - 10, q[1] * T + 56, q[2], q[3], q[4]); S.cell(q[0], q[1], 'x'); if (q[2] > 90 && livre(q[0] + 1, q[1])) S.cell(q[0] + 1, q[1], 'x'); }
    const DT = ['#2c2420', '#44362e', '#5e4c3e', '#7c6650', '#9c846a']; [[19, 30, 1.1, 5], [45, 38.0, 1, 11], [71, 28, 1, 17], [31, 42, 1, 5], [3, 20, 1.2, 11], [42, 24, 1, 17], [58, 42, 1, 5], [22, 58, 1.1, 11], [33, 65, 1.1, 17], [56, 65, 1.1, 5], [2, 62, 1, 11], [48, 54, 0.9, 17]].forEach((q) => { if (livre(q[0], q[1])) K.dead(S, q[0], q[1], q[2], q[3], DT); });
    for (const q of [[6, 24], [17, 20], [27, 22], [41, 29], [59, 29], [71, 35], [43, 38], [62, 43], [14, 48], [24, 49], [42, 49], [49, 42], [21, 10], [43, 9], [2, 11], [9, 19]]) if (livre(q[0], q[1])) S.tall('vesp', 'tree', q[0], q[1], (q[0] + q[1]) % 3);
    for (const q of [[38, 54], [12, 20], [33, 26], [35, 15], [62, 34], [40, 45], [59, 61]]) { S.cell(q[0], q[1], ','); S.obj('vesp', 'sign', q[0], q[1], 0, 'S'); }
    K.carta(S, 62, 60, 'sol'); K.carta(S, 24, 29, 'lua'); K.carta(S, 18, 13, null);
    S.seal();
    S.wood((x, y) => (y < 4 && !(x > 27 && x < 45) && dist(x, y) < -2) || (y > 66) || (x > 72 && y > 52) || (x < 1 && y < 36) || (y < 15 && dist(x, y) > 2.6), [['vesp', 0], ['vesp', 1], ['vesp', 2]], null);
    K.soltos(S, 'corvo', 9, 541, (c, x, y) => y > 18 && y < 64); return S;
  };
})();
