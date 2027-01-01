(function () {
  const A = G.Art, K = window.K, T = 64;
  MAPAS.vespera = function () {
    K.set('vesp', 'town', { grass: ['#2c2a2a', '#3c3938', '#4e4a47', '#646059', '#827c74'], blade: ['#34302e', '#4a4541', '#6c655d', '#8a8278'], flowers: ['#5a544e', '#5a544e', '#5a544e', '#5a544e', '#5a544e'], cobble: ['#2e2c30', '#434046', '#5a565c', '#747076', '#949096'], grout: '#232125', stone: ['#2e2c30', '#444147', '#605c62', '#7e7a80', '#a09ca2'] });
    K.set('vesp2', 'windtower', { floorP: ['#333036', '#4a474d', '#635f66', '#7f7b82', '#a09ca4'], glyph: null });
    const SOLO = K.solo(['#2a2829', '#3b3837', '#4d4946', '#625d58', '#7e7870'], 401), ESTR = K.solo(['#231f1f', '#302b29', '#3e3733', '#4d453f', '#625950'], 421), LODO = K.solo(['#161416', '#211e20', '#2d292a', '#393434', '#4a4442'], 441);
    const bank = ['#262428', '#3b383d', '#545056', '#726e74', '#9a969c'], B = K.box, P = K.pline, E = K.ell, N = K.N;
    const C0 = [76, 1.2], C1 = [-3, 53], cl = Math.hypot(C1[0] - C0[0], C1[1] - C0[1]), nx = (C1[1] - C0[1]) / cl, ny = -(C1[0] - C0[0]) / cl, dist = (x, y) => (x - C0[0]) * nx + (y - C0[1]) * ny;
    const ao = (x, y) => ((x - C0[0]) * (C1[0] - C0[0]) + (y - C0[1]) * (C1[1] - C0[1])) / cl, AP = ao(36.5, 27.1), suave = (d) => Math.max(0, 1 - Math.abs(d) / 4.5);
    const canal = (x, y) => { const s = ao(x, y), v = dist(x, y), b2 = suave(s - AP), m = Math.sin(s * 0.62 + 1) * 0.5 * (1 - b2), n = N(s * T, 7, 134, 420), w = Math.max((n - 0.36) * 4.6 + Math.sin(s * 1.7) * 0.14, b2 * 1.35); return Math.abs(v - m) - Math.min(1.35, w) + (N(x * T, y * T, 135, 30) - 0.5) * 0.34; };
    const FUNDO = K.solo(['#1d1b1e', '#2f2c2d', '#423e3c', '#56514c', '#6e6860'], 461), LEITO = (x, y) => { const k = canal(x / T, y / T), c = FUNDO(x, y); return k < 0.1 ? '#0e0e13' : k < 0.3 ? A.mix(c, '#0e0e14', 0.62) : k < 0.55 ? A.mix(c, '#121218', 0.34) : Math.abs(N(x, y, 136, 24) - 0.5) < 0.016 ? '#151317' : c; };
    const mats = { corte: { px: () => '#0c1018', liquid: true, lev: -1, bankH: 60, bank: ['#1c1b20', '#302e34', '#48454c', '#656168', '#9a969e'], foam: '#3c3f48' }, leito: { px: LEITO, lev: -1, bank, ch: 'w' }, lodo: { px: LODO, solidpx: true, liquid: true, lev: -1, bankH: 40, bank, foam: '#3a3434' } };
    for (const l of [0, 1, 2]) { const s = l || '', o = { bank, wall: 'stone', lev: l }; mats['mato' + s] = Object.assign({ px: SOLO, hi: '#a8a4a4', ch: ',' }, o); mats['rua' + s] = Object.assign({ ts: 'vesp', tile: 'path', vars: 3, edge: ['#201e20', '#6c6868'], ch: '.' }, o); mats['piso' + s] = Object.assign({ ts: 'vesp2', tile: 'floor', vars: 3, edge: ['#201e20', '#6c6868'], ch: '.' }, o); }
    mats.terra = { px: ESTR, bank, lev: 0, edge: ['#221e1e', '#5e5650'], ch: '.' };
    const dm = K.damp([[34, 39, 17], [34, 39, 36], [60, 62, 36]]);
    const S = K.map(74, 68, mats, (px, py) => {
      const X = px / T, Y = py / T, x = X + K.wob(px, py, 211, 20) / T, y = Y + K.wob(px, py, 217, 20) / T, e = K.wob(px, py, 219, 12) * dm(px, py) / T, q = dist(X, Y) + (N(px, py, 220, 8) - 0.5) * 0.08 + Math.max(0, N(px, py, 221, 30) - 0.6) * 0.9 - Math.max(0, N(px, py, 222, 24) - 0.66) * 0.9, r = N(px, py, 15, 46) < 0.66, half = 1.75 * Math.min(1, (X + 4) / 14) ;
      if (Math.abs(q) < half) return canal(X, Y) < 0 ? 'corte' : 'leito';
      const V = (x0, x1, y0, y1, w) => P(X, Y, [[x0, y0], [x1, y1]], w) < 0, v = (x0, x1, y0, y1, w) => P(x, y, [[x0, y0], [x1, y1]], w) < 0;
      if (q < 0) {
        if (Y + e < 17 && X > 20 && X < 46) return V(36.5, 36.5, 12, 18, 5) || B(x, y, 25, 9.5, 45, 15.6, 1) < 0 && r ? 'piso2' : 'mato2';
        if (V(36.5, 36.5, 16, 30, 5) && (r || Y < 19) || v(6, 40, 21.6, 21.6, 2.6) && r || v(8, 8, 21, 36, 2) && r || v(12, 12, 9, 21, 2) && r || E(x, y, 36.5, 21.5, 6, 2.6) < 0 && r) return 'rua1'; return 'mato1';
      }
      if (Y + e < 36) { if (V(36.5, 36.5, 28, 37, 5) && (r || Y > 34) || v(34, 72, 34, 34, 2.4) && r || v(56, 72, 26, 26, 2.2) && r || v(61, 61, 26, 37, 2.2) && (r || Y > 34)) return 'rua1'; return 'mato1'; }
      const L = E(x, y, 36.6, 42.4, 4.4, 2.5), il = E(x, y, 37.1, 42.2, 1.1, 0.62); if (L < 0) return il < 0 ? 'mato' : 'lodo';
      if (Y < 52) { if (V(36.5, 36.5, 35, 39, 5) && r || V(36.5, 36.5, 46, 53, 5) && (r || Y > 49) || E(x, y, 36.6, 42.6, 8.4, 5) < 0 && r || v(12, 72, 47.6, 47.6, 2.6) && r || v(42, 72, 41.4, 41.4, 2.2) && r || v(61, 61, 36, 48, 2.2) && r) return 'rua'; return 'mato'; }
      if (v(36.5, 36.5, 51, 58, 4.4) || v(36.5, -2, 59, 59.4, 3) || v(36.5, 60, 58, 59, 2) || v(60, 66, 59, 62, 2)) return 'terra'; return 'mato';
    });
    S.agua = { cores: ['#050507', '#0a0b0f', '#13151b', '#2b2f39', '#8d93a1'], brilho: 0.75, vel: 0.8, reflexo: 0.35 }; S.flow = K.rio([[[C0, C1], 3.4, 0.9]]);
    const dec0 = S.dec; S.dec = (b, x, y) => { if (S.filt) S.filt(b); dec0(b, x, y); }; S.filt = K.cinzas; S.veus.push(['nuvens', '#08080c', 0.34], ['nevoa', '#8c8e98', 0.3]);
    const at = (x, y) => S.cells[y] && S.cells[y][x], livre = (x, y) => at(x, y) === ',' || at(x, y) === '.';
    for (let i = 2; i < 40; i += 2) { const t = i / 40, x = C0[0] + (C1[0] - C0[0]) * t, y = C0[1] + (C1[1] - C0[1]) * t; if (x > 1 && x < 73) S.plume((x + nx * 0.75) * T, (y + ny * 0.75) * T, 'cinza', y * T + 400); }

    K.stairs(S, 34, 17, 5, 1, bank); K.stairs(S, 34, 36, 5, 1, bank); K.stairs(S, 60, 36, 3, 1, bank);
    K.rail(S, 21, 33, 17 * T, K.calc); K.rail(S, 39, 43, 17 * T, K.calc); for (const q of [[27, 33], [39, 47], [50, 58], [65, 73]]) K.rail(S, q[0], q[1], 36 * T, K.calc);
    for (let y = 2; y < 54; y++) for (let x = 0; x < 74; x++) for (let k = 0; k < 2; k++) { const X = x + A.hash(x, y, 340 + k), Y = y + A.hash(x, y, 350 + k); if (Math.abs(dist(X, Y) - 0.35) < 1.1 && canal(X, Y) > 0.12 && Math.abs(X - 36.5) > 2.6 && A.hash(x, y, 360 + k) < 0.55) K.detrito(S, X * T, Y * T, x + y + k, ['#26252a', '#3a383d', '#525056', '#6c6a70', '#8c8a90']); }
    K.espadaPonte(S, 36.5, 23.4, 31, 32.9, (x, y) => Math.abs(dist(x, y)) < 1.75 && dist(x, y) > -1.6);
    S.filt = K.cinzasPorta; K.catedral(S, 36.5 * T, 13 * T - 6); S.filt = K.cinzas; S.cell(36, 13, 'S');
    K.cabeca(S, 14.5 * T, 17 * T - 10); K.pes(S, 25.5 * T, 16 * T - 8);
    K.tombada(S, 27.4 * T, 15 * T + 20, 2, 5); K.coluna(S, 29, 16, 120, 3); K.coluna(S, 44, 16, 74, 5); K.coluna(S, 44, 12, 130, 7); K.coluna(S, 42, 15, 60, 9); K.entulho(S, 41.2 * T, 13 * T, 130, 70, 5);

    const c = (x, row, w, o) => { const B0 = (row + 1) * T - 8, W0 = w * T, k = (o.seed * 7 + Math.floor(x)) % 5; if (!o.fechada) { o.h = [96, 44, 70, 34, 112][k]; o.hb = [124, 60, 40, 92, 84][k]; o.q = [[W0 * (0.25 + 0.12 * k), W0 * 0.5, 0.06]].concat(k % 2 ? [[W0 * 0.95, W0 * 0.3, 0.1]] : []); if (o.h < 90) { o.jan = []; o.viga = false; } } else o.q = (o.q || []).concat([[10, 90, 0.35]]); if (o.reb) o.reb = A.mix(o.reb, '#3a3436', k % 2 ? 0.75 : 0.5); K.casca(S, x * T, B0, Math.round(W0), o); if (!o.fechada) K.entulho(S, x * T + W0 * (k % 2 ? 0.05 : 0.4), B0 + 8, Math.round(W0 * 0.55), 34 + k * 9, o.seed + 60); }, REB = ['#b87858', '#c8a468', '#a88a78', null, '#8a9098'];
    c(1.4, 26, 3.4, { seed: 3, reb: REB[0], q: [[150, 120, 0.2]] }); c(13.6, 27, 4, { seed: 5, fechada: 1, porta: 96, to: 'sala_mapas', h: 140, reb: REB[4], q: [[210, 80, 0.45]] }); c(18.6, 27, 3.2, { seed: 7, reb: REB[1], chamine: 130 }); c(23, 27, 3.4, { seed: 9, q: [[40, 130, 0.15]] }); c(1.2, 32, 3.2, { seed: 11, reb: REB[2] }); c(10, 32, 3.2, { seed: 13, reb: REB[0], q: [[40, 110, 0.3]], chamine: 20 }); c(28, 24, 3, { seed: 15, reb: REB[3], q: [[120, 130, 0.12]] });
    c(57, 24, 3.6, { seed: 17, reb: REB[0], q: [[30, 110, 0.2]] }); c(62.6, 24, 5, { seed: 19, fechada: 1, porta: 160, to: 'quartel_velho', h: 150, reb: null, q: [[290, 80, 0.5]], jan: [[50, 60], [110, 60], [230, 60]] }); c(69, 24, 4, { seed: 21, reb: REB[1] });
    c(42, 32, 3.4, { seed: 23, reb: REB[1], q: [[160, 120, 0.2]] }); c(46.2, 32, 3.2, { seed: 25, reb: REB[4], chamine: 20 }); c(50, 32, 4, { seed: 27, fechada: 1, porta: 128, to: 'casa_porao', reb: REB[0], h: 130, q: [[230, 70, 0.5]] }); c(54.6, 32, 3.4, { seed: 29, q: [[60, 120, 0.15]] }); c(63.8, 32, 3.2, { seed: 31, reb: REB[2] }); c(67.6, 32, 4, { seed: 33, reb: REB[1], q: [[60, 130, 0.25]], chamine: 200 });
    c(24.6, 41, 3, { seed: 35, reb: REB[0], q: [[130, 130, 0.2]] }); c(46.4, 40, 3.4, { seed: 37, reb: REB[4] }); c(50.4, 40, 3.2, { seed: 39, reb: REB[1], q: [[60, 120, 0.1]], chamine: 150 }); c(54.2, 40, 4, { seed: 41, reb: REB[0] }); c(64, 40, 3.2, { seed: 43, q: [[130, 120, 0.2]] }); c(68, 40, 4, { seed: 45, reb: REB[2], chamine: 24 });
    c(18.4, 45, 3.2, { seed: 47, reb: REB[1], q: [[160, 100, 0.1]] }); c(22.4, 46, 3.6, { seed: 49, reb: REB[2] }); c(27, 46, 3, { seed: 51, q: [[30, 120, 0.2]], chamine: 130 }); c(45.4, 46, 3.6, { seed: 53, reb: REB[0] }); c(49.8, 46, 3.2, { seed: 55, reb: REB[4], q: [[100, 130, 0.1]] }); c(54.4, 46, 3.4, { seed: 57, reb: REB[1], chamine: 20 }); c(64, 46, 3.4, { seed: 59, reb: REB[0], q: [[160, 120, 0.2]] }); c(68.4, 46, 4, { seed: 61 });

    const WB = 52 * T - 8; K.muralha(S, -6, WB, 2.3 * T, { q: [[130, 60, 0.05]], seed: 3, h: 170 }); K.muralha(S, 7.2 * T, WB, 26.6 * T, { q: [[0, 46, 0.04], [330, 130, 0.12], [640, 190, 0.08], [1000, 90, 0.4], [1200, 130, 0.2]], seed: 5, h: 170 }); K.muralha(S, 39.2 * T, WB, 15.4 * T, { q: [[985, 120, 0.02], [420, 150, 0.1], [150, 80, 0.45], [700, 90, 0.3]], seed: 7, h: 170 }); K.muralha(S, 58 * T, WB, 16 * T, { q: [[0, 130, 0.02], [330, 140, 0.1], [740, 150, 0.14]], seed: 9, h: 170 });
    for (const q of [[0, 2], [7, 33], [39, 54], [58, 73]]) S.block(q[0], 49, q[1], 51, 'R');
    K.portao(S, 34.8 * T, WB, Math.round(3.4 * T), 196); K.torreao(S, 33.6 * T, WB + 6, 76, 230, { seed: 3, q: 0.42, lado: -1 }); K.torreao(S, 39.4 * T, WB + 6, 76, 230, { seed: 4, q: 0.5 }); K.torreao(S, 66 * T, WB + 6, 84, 220, { seed: 6, q: 0.3, lado: -1 }); K.torreao(S, 17.6 * T, WB + 6, 80, 220, { seed: 8, q: 0.66 });
    S.block(32, 50, 34, 52, 'R'); S.block(38, 50, 40, 52, 'R'); S.block(65, 50, 67, 52, 'R'); S.block(16, 50, 18, 52, 'R'); for (let y = 48; y < 54; y++) for (let x = 35; x < 38; x++) S.cell(x, y, '.');
    K.entulho(S, 54.2 * T, 53 * T - 4, 100, 64, 7); S.block(54, 52, 55, 52, 'x'); K.entulho(S, 58.6 * T, 52.9 * T, 130, 54, 9); S.block(58, 52, 60, 52, 'x'); for (let y = 49; y < 53; y++) for (let x = 56; x < 58; x++) S.cell(x, y, ',');
    K.torreCerco(S, 51.6 * T, 54 * T);
    K.aqueduto(S, 55 * T, 20 * T, 9, [3, 6]); K.entulho(S, 61 * T, 20.6 * T, 120, 50, 11); S.block(61, 20, 62, 20, 'x');

    const DT = ['#151315', '#232022', '#343032', '#4a4546', '#686263']; S.filt = null; K.deadTree(S, 37.1 * T + 4, 42.7 * T, 1.9, 23, DT); S.filt = K.cinzas; S.cell(37, 42, '#');

    K.trabuco(S, 11 * T, 57 * T, { seed: 5 }); K.trabuco(S, 47.6 * T, 65 * T, { partido: 1, seed: 7 }); K.trabuco(S, 26 * T, 65 * T, { partido: 1, seed: 9 });
    K.tenda(S, 64 * T, 59.6 * T, 'sol', 3, 190); K.tenda(S, 69 * T, 61 * T, 'sol', 7, 170); K.tenda(S, 66.4 * T, 65 * T, 'sol', 11, 180); K.tenda(S, 59.4 * T, 64.6 * T, 'sol', 15, 150);
    for (const q of [[43, 55, 'sol', 3], [24, 54, 'lua', 7], [61, 57, 'sol', 9], [40, 33, 'sol', 17], [33, 23, 'lua', 19], [32, 15, 'lua', 23]]) if (livre(q[0], q[1])) { K.estandarte(S, q[0] * T + 26, q[1] * T + 56, q[2], q[3]); S.cell(q[0], q[1], 'p'); }
    for (const q of [[21, 56, 3, 1], [40, 57, 3, 2], [45, 56, 3, 3], [13, 62, 3, 4], [54, 62, 3, 5], [31, 62, 3, 6], [18, 49, 2, 7]]) K.estacas(S, q[0], q[1], q[2], q[3]);
    [[19, 59, 64, 3], [42, 62, 78, 5], [5, 58, 52, 7], [52, 57.5, 56, 9], [29, 59.6, 44, 11], [60, 44, 58, 13], [45, 42.6, 42, 15], [22, 21, 50, 17], [50, 34, 46, 19], [66, 28, 54, 21], [30, 48, 46, 23], [10, 28, 44, 25]].forEach((q) => K.cratera(S, q[0] * T, q[1] * T, q[2], q[3]));
    const esp = (x0, y0, x1, y1, p, s) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (at(x, y) === ',' && A.hash(x, y, s) < p) { K.espada(S, x * T + 20 + A.hash(x, y, 5) * 26, y * T + 46 + A.hash(x, y, 6) * 10, Math.floor(A.hash(x, y, 7) * 8)); S.cell(x, y, 'x'); } };
    esp(0, 54, 72, 66, 0.07, 71); esp(3, 5, 10, 17, 0.42, 73); esp(40, 54, 58, 64, 0.06, 77); esp(40, 28, 72, 48, 0.03, 79); esp(1, 22, 30, 34, 0.04, 81);
    for (let y = 4; y < 66; y++) for (let x = 2; x < 72; x++) if (at(x, y) === ',' && A.hash(x, y, 303) < (y > 52 ? 0.07 : 0.025)) K.ossos(S, x * T + 32, y * T + 44, Math.floor(A.hash(x, y, 304) * 6));
    const perto = (x, y) => [-1, 0, 1].some((a) => [-1, 0, 1].some((b2) => 'RxD'.includes(at(x + a, y + b2) || ' ')));
    for (let y = 3; y < 67; y++) for (let x = 0; x < 74; x++) { const k = at(x, y), h = A.hash(x, y, 311); if (k !== ',' && k !== '.' || (x > 34 && x < 39 && y > 20 && y < 25)) continue; if (h < (perto(x, y) ? 0.62 : 0.14)) K.detrito(S, x * T + 32 + (A.hash(x, y, 312) - 0.5) * 40, y * T + 32 + (A.hash(x, y, 313) - 0.5) * 40, Math.floor(h * 997)); if (k === ',' && A.hash(x, y, 314) < 0.05) K.capim(S, x * T + 32 + (A.hash(x, y, 315) - 0.5) * 44, y * T + 40 + (A.hash(x, y, 316) - 0.5) * 40, Math.floor(A.hash(x, y, 317) * 6)); }
    for (const q of [[21, 12], [22, 8], [23, 14]]) K.velas(S, q[0] * T + 10, q[1] * T + 50, 1);
    for (const q of [[18, 24, 110, 50, 3], [44, 34, 90, 40, 5], [31, 45, 80, 44, 7], [70, 43, 100, 40, 9], [5, 29, 90, 44, 11], [26, 30, 80, 36, 13], [57, 29, 100, 50, 15], [43, 45, 70, 36, 17], [47, 27, 80, 44, 19]]) if (livre(q[0], q[1])) { K.entulho(S, q[0] * T - 10, q[1] * T + 56, q[2], q[3], q[4]); S.cell(q[0], q[1], 'x'); if (q[2] > 90 && livre(q[0] + 1, q[1])) S.cell(q[0] + 1, q[1], 'x'); }
    [[19, 30, 1.1, 5], [45, 38.0, 1, 11], [71, 28, 1, 17], [31, 42, 1, 5], [3, 20, 1.2, 11], [42, 24, 1, 17], [58, 42, 1, 5], [22, 58, 1.1, 11], [33, 65, 1.1, 17], [56, 65, 1.1, 5], [2, 62, 1, 11], [48, 54, 0.9, 17]].forEach((q) => { if (livre(q[0], q[1])) K.dead(S, q[0], q[1], q[2], q[3], DT); });
    for (const q of [[6, 24], [17, 20], [27, 22], [41, 29], [59, 29], [71, 35], [43, 38], [62, 43], [14, 48], [24, 49], [42, 49], [49, 42], [21, 10], [43, 9], [2, 11], [9, 19]]) if (livre(q[0], q[1])) K.dead(S, q[0], q[1], 0.7 + (q[0] % 4) * 0.14, 5 + (q[1] % 4) * 6, DT);
    for (const q of [[38, 54], [12, 20], [33, 26], [35, 15], [62, 34], [40, 45], [59, 61], [5, 57]]) { S.cell(q[0], q[1], ','); S.obj('vesp', 'sign', q[0], q[1], 0, 'S'); }
    for (const q of [[3, 57, 1], [7, 60, 2], [11, 57, 3], [16, 60, 4], [33, 53, 5], [41, 54, 6]]) K.aviso(S, q[0], q[1], q[2]);
    for (const q of [[4, 60, 'crate'], [5, 60, 'barrel'], [9, 57, 'crate']]) if (livre(q[0], q[1])) S.obj('interior', q[2], q[0], q[1], 0, 'x');
    K.carta(S, 62, 60, 'sol'); K.carta(S, 24, 29, 'lua'); K.carta(S, 18, 13, null);
    S.seal();
    S.wood((x, y) => (y < 4 && !(x > 27 && x < 45) && dist(x, y) < -2) || (y > 66) || (x > 72 && y > 52) || (x < 1 && y < 36) || (y < 15 && dist(x, y) > 2.6), [5, 11, 17, 23, 29].map((q, i) => (S2, x, y) => K.deadTree(S2, x * T + 32 + (A.hash(x, y, 331) - 0.5) * 30, y * T + 54, 0.95 + i * 0.09, q, DT)), null);
    return S;
  };
})();
