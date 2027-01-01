(function () {
  const A = G.Art, K = window.K, T = 64;
  MAPAS.vale_florada = function () {
    K.set('flor', 'garden', { grass: ['#4e6a44', '#5e7e4e', '#70925a', '#86a668', '#a4be80'], blade: ['#466040', '#56724a', '#92ae6c', '#b6cc88'], flowers: ['#f0a0b8', '#f8d0dc', '#ffffff', '#e0b0e8', '#f4c0a0'] });
    const bank = ['#5a5258', '#787078', '#989098', '#b6aeb4', '#dcd6d8'], B = K.box, P = K.pline, E = K.ell, tn = K.I.tone5, lv = K.I.lightV;
    const seixo = (x, y) => { const p = ['#6a6064', '#847a7c', '#9e9494', '#b8aeac', '#d4ccc8']; const cx = Math.floor(x / 13), cy = Math.floor(y / 11); for (let j = 1; j >= -1; j--) for (let i = 1; i >= -1; i--) { const a = cx + i, b = cy + j, q = (a + 0.5 + (A.hash(a, b, 91) - 0.5) * 0.7) * 13, r = (b + 0.5 + (A.hash(a, b, 92) - 0.5) * 0.7) * 11, s = 5 + A.hash(a, b, 93) * 3, nx = (x - q) / s, ny = (y - r) / (s * 0.8); if (nx * nx + ny * ny < 1) return tn(p, lv(nx, ny)); } return p[1]; };
    const mats = {}; for (const l of [0, 1, 2, 3]) { const s = l || ''; mats['agua' + s] = { px: () => '#78c4c4', liquid: true, lev: l - 1, bankH: 13, raso: true, bank, foam: '#f0fffc' }; mats['mato' + s] = { ts: 'flor', tile: 'grass', vars: 4, bank, wall: 'stone', moss: true, lev: l, ch: ',' }; mats['pedra' + s] = { ts: 'windtower', tile: 'floor', vars: 1, bank, wall: 'stone', moss: true, edge: ['#4a4446', '#c4b8ae'], lev: l, ch: '.' }; mats['orla' + s] = { px: seixo, bank, wall: 'stone', moss: true, edge: ['#5e5450', '#c8bcae'], lev: l, ch: '.' }; }
    const dm = K.damp([[29.5, 33.5, 11], [29.5, 33.5, 22], [29.5, 33.5, 36], [9.5, 12.5, 36], [50.5, 53.5, 22]]);
    const S = K.map(64, 56, mats, (px, py) => {
      const j = K.wob(px, py, 71, 12), x = (px + j) / T, y = (py + K.wob(px, py, 73, 12)) / T, e = K.wob(px, py, 75, 14) * dm(px, py) / T, cx = px / T, cy = py / T;
      const W = (d, s) => d < 0 ? 'agua' + s : d < 0.45 ? 'orla' + s : null; let r;
      if (B(cx, cy, 22, 2, 42, 11, 1.6) + e < 0) { r = W(E(x, y, 38, 7.4, 2.8, 1.7), 3); if (r) return r; if (P(x, y, [[38, 8], [38, 12]], 1.4) < 0) return 'agua3'; return P(cx, cy, [[31.5, 7], [31.5, 12]], 3) < 0 || E(x, y, 30.5, 7.4, 4, 1.7) < 0 ? 'pedra3' : 'mato3'; }
      if (B(cx, cy, 5, 3, 55, 22, 1.8) + e < 0) {
        r = W(Math.min(E(x, y, 46, 12.6, 4.6, 2.4), E(x, y, 41, 16.4, 2.4, 1.4), E(x, y, 49.6, 17.2, 2.6, 1.5)), 2); if (r) return r; if (P(x, y, [[38, 11], [38, 14], [40, 16]], 1.3) < 0 || P(x, y, [[42, 17], [43.5, 19], [43.5, 23]], 1.3) < 0) return 'agua2';
        return B(cx, cy, 8, 18, 35.5, 20, 0.3) < 0 || P(cx, cy, [[31.5, 11], [31.5, 23]], 3) < 0 || P(cx, cy, [[35, 19], [39, 20], [52, 20]], 2) < 0 || P(cx, cy, [[52, 20], [52, 23]], 2) < 0 ? 'pedra2' : 'mato2';
      }
      if (B(cx, cy, 2, 3, 70, 36, 1.8) + e < 0 || B(cx, cy, 56, -4, 70, 30, 0.5) < 0) {
        r = W(Math.min(E(x, y, 44, 27, 4.2, 2.6)), 1); if (r) return r; if (P(x, y, [[43.5, 22], [43.5, 26]], 1.6) < 0 || P(x, y, [[46, 28], [48, 31], [48, 37]], 1.5) < 0) return 'agua1';
        return B(cx, cy, 6, 31, 58, 33, 0.3) < 0 || P(cx, cy, [[31.5, 22], [31.5, 37]], 3) < 0 || P(cx, cy, [[52, 22], [52, 32]], 2) < 0 || P(cx, cy, [[58, 32], [59.5, 28], [59.5, -1]], 2) < 0 || P(cx, cy, [[11, 32], [11, 37]], 2) < 0 ? 'pedra1' : 'mato1';
      }
      r = W(Math.min(P(x, y, [[48, 36], [49, 40], [44, 43.4], [36, 44.6], [24, 44.4], [14, 47], [-2, 49]], 2.6), E(x, y, 53, 47.6, 4.6, 2.6), E(x, y, 9.5, 41, 3, 1.5)), ''); if (r) return r;
      return P(cx, cy, [[31.5, 36], [31.5, 57]], 3) < 0 || P(cx, cy, [[11, 36], [11, 38.6], [31, 39.5]], 2) < 0 || P(cx, cy, [[-1, 41.5], [5, 40.8], [11, 38.6]], 2) < 0 || P(cx, cy, [[31, 50], [44, 51], [50, 51.6]], 1.6) < 0 ? 'pedra' : 'mato';
    });
    S.agua = { cores: ['#2b93a6', '#4cb6bd', '#80d3cc', '#b8ece0', '#f8fffa'], brilho: 1, vel: 1, clarao: ['#8ae8e0', 0.1] }; S.flow = K.rio([[[[38, 7.4], [38, 14], [40, 16], [41.5, 16.6], [43.5, 19], [43.5, 23], [44, 27], [46, 28], [48, 31], [48, 36], [49, 40], [44, 43.4], [36, 44.6], [24, 44.4], [14, 47], [-2, 49]], 1.3, 0.85]]);
    const WP = ['#a89478', '#c8b496', '#e2d2b6', '#f2e6cc', '#fff8e6'], RB = ['#1e2c3e', '#2c4058', '#3e5874', '#5a7894', '#86a4b8'], RR = ['#54222a', '#762f34', '#9c4242', '#bc5e54', '#d88470'], RV = ['#22382e', '#325042', '#486c58', '#648a72', '#94b69c'], BM = ['#4a1e1c', '#6e2c26', '#943c30', '#b85840', '#d87c58'];
    const lit = { lit: 1, frame: BM }, DO = { arch: false, frame: BM[1], pal: ['#8a7048', '#b89a68', '#f0e4c4', '#fff4d8', '#fffbe8'] };
    const pano = (off, col) => (b, q) => { const x = q.x0 + off, y = q.yB - 66; for (let i = 0; i < 4; i++) b.poly([x + i * 14, y, x + i * 14 + 13, y, x + i * 14 + 12, y + 26, x + i * 14 + 1, y + 26], null, (X, Y, u, v) => v < 0.12 ? A.mix(col, '#22151e', 0.4) : u < 0.2 ? A.mix(col, '#ffffff', 0.3) : col); b.ellipse(x + 28, y + 14, 7, 7, '#f2e6cc'); };
    const casa = (x, row, w, roof, at, o) => { const n = Math.floor((w - 60) / 62), ws = []; o = o || {}; const X = Math.round(x * T), d = at * T + 32 - 24 - X; for (let i = 0; i <= n + 1; i++) { const wx = 20 + i * (w - 74) / (n + 1); if (Math.abs(wx + 17 - d - 24) > 46) ws.push([Math.round(wx), 24, 34, 34, lit]); } K.cottage(S, x, row, w, Object.assign({ wall: 'plaster', wallP: WP, beams: BM, brace: false, roof: 'tile', roofP: roof, curl: 1, at, dw: 48, dh: 64, doorO: DO, wins: ws, winO: { lit: 1 }, h: 92, rh: 86, side: 26, after: o.cor ? pano(d - 4, o.cor) : null }, o)); };
    const andar = (x, y, w, roof, z) => { const n = Math.floor(w / 58), ws = []; for (let i = 0; i < n; i++) ws.push([Math.round(16 + i * (w - 62) / (n - 1)), 12, 30, 24, lit]); const b = K.house({ w, h: 50, rh: 66, wall: 'plaster', wallP: WP, beams: BM, brace: false, posts: n, found: false, roof: 'tile', roofP: roof, curl: 1, wins: ws, seed: 6, side: 22 }); S.put(b, x - b.mx, y - b.footY, 0, z); };

    casa(13.2, 17, 500, RB, 17, { cor: '#4a6c90', to: 'casa_banhos', seed: 4 }); andar(14.4 * T, 15.05 * T, 340, RB, 18 * T + 1); andar(15.6 * T, 13.75 * T, 190, RB, 18 * T + 2);
    casa(23.4, 17, 210, RR, 25, { seed: 8 }); casa(7.4, 17, 200, RV, 9, { seed: 9 });
    casa(5.2, 30, 230, RR, 7, { cor: '#9c4242', to: 'casa_cha', seed: 10 }); casa(10.2, 30, 200, RB, 12, { seed: 11 }); casa(15, 30, 300, RV, 17, { cor: '#486c58', to: 'pouso_florada', seed: 12 }); andar(15.9 * T, 28.05 * T, 200, RV, 31 * T + 1); casa(21.4, 30, 210, RR, 23, { seed: 13 }); casa(25.6, 30, 190, RB, 27, { seed: 14 });
    casa(34.4, 30, 220, RB, 36, { cor: '#4a6c90', seed: 15 }); casa(53.6, 30, 200, RR, 55, { seed: 16 });
    casa(28.4, 6, 260, RR, 30, { cor: '#bc5e54', seed: 17, chimney: 0 });
    casa(16, 42, 0 + 200, RV, 18, { seed: 18 });

    K.stairs(S, 30, 11, 3, 1, bank); K.stairs(S, 30, 22, 3, 1, bank); K.stairs(S, 30, 36, 3, 1, bank); K.stairs(S, 10, 36, 2, 1, bank); K.stairs(S, 51, 22, 2, 1, bank);
    const FA = ['#4a9aa2', '#78c4c4', '#a4dcd8', '#d0f4f0', '#ffffff']; K.fall(S, 37, 2, 11 * T - 4, 74, FA); K.fall(S, 42.7, 1.7, 22 * T - 4, 74, FA); K.fall(S, 47.2, 1.7, 36 * T - 4, 74, FA);
    const RD = ['#6a1e1c', '#962c24', '#c44430', '#e06a48', '#f49a70']; { const o = { p: bank, ponta: ['#7a5420', '#b88834', '#ecc864', '#ffe49a', '#fff6d0'] }; K.woodBridge(S, 42, 19, 3, 2, RD, o); K.woodBridge(S, 47, 31, 2, 2, RD, o); } 
    K.bridgeV(S, 30, 43, 3, 4, bank);
    for (const y of [38, 41, 50, 53]) K.portal(S, 30, y); K.portal(S, 30, 25); K.portal(S, 30, 14);
    for (const q of [[29, 39], [33, 39], [29, 49], [33, 49], [29, 27], [33, 27], [29, 33], [33, 33], [29, 21], [33, 21], [12, 21], [20, 21], [26, 21], [44, 15], [51, 14], [38, 18], [47, 19], [8, 33], [20, 33], [40, 33], [50, 33], [56, 33], [58, 24], [61, 18], [58, 10], [61, 4], [27, 9], [35, 9], [13, 39], [7, 42], [48, 50], [22, 40]]) K.stoneLamp(S, q[0], q[1]);
    const PK = ['#a04a68', '#c86a88', '#e890a8', '#f6b4c4', '#ffdce4'], P2 = ['#b8788c', '#d89cac', '#f0bcc8', '#fad6dc', '#fff2f4'], BK = ['#3a2826', '#543832', '#704c42', '#8e665a', '#b08a7a'];
    const ce = (x, y, i) => { if (',.'.includes(S.cells[y][x])) K.canopy(S, x, y, i % 2 ? P2 : PK, BK, [4, 7, 9, 12][i % 4], [1.15, 1, 1.05, 0.9][i % 4]); };
    [[25, 5], [24, 9], [35, 5], [40, 10], [6, 8], [10, 7], [14, 6], [18, 7], [6, 13], [48, 7], [52, 9], [44, 8], [53, 16], [23, 13], [36, 20], [6, 20], [38, 25], [40, 30], [49, 25], [54, 25], [4, 26], [9, 25], [14, 24], [20, 24], [25, 24], [27, 34], [35, 34], [23, 34], [15, 34], [44, 34], [55, 35], [36, 28], [27, 40], [35, 40], [27, 48], [35, 48], [27, 52], [36, 53], [40, 47], [22, 50], [17, 51], [11, 51], [6, 53], [44, 40], [55, 41], [59, 44], [58, 52], [40, 38], [20, 46], [4, 45], [24, 42]].forEach((q, i) => ce(q[0], q[1], i));
    for (let y = 37; y < 47; y++) for (let x = 1; x < 6; x++) if ((x * 3 + y * 5) % 4 < 2 && S.cells[y][x] === ',' && !(y > 38 && y < 44 && x < 9)) K.bamboo(S, x, y);
    for (let y = 8; y < 21; y++) for (let x = 2; x < 5; x++) if ((x + y) % 2 && S.cells[y][x] === ',') K.bamboo(S, x, y); for (let y = 36; y < 47; y++) for (let x = 57; x < 63; x++) if ((x * 3 + y) % 3 === 0 && S.cells[y][x] === ',') K.bamboo(S, x, y);
    K.icon(S, 36, 8, 'valvula'); K.icon(S, 40, 26, 'valvula'); K.icon(S, 50, 45, 'valvula');
    const PE = bank; [[42, 10, 1], [50, 11, 1], [42, 14, 1], [38, 16, 1], [52, 18, 1], [40, 28, 1], [48, 26, 1], [57, 46, 1], [49, 49, 1], [8, 43, 1], [35, 7, 1], [40, 8, 1]].forEach((q, i) => { if (',.'.includes(S.cells[q[1]][q[0]])) K.rocks(S, q[0], q[1], 1, 40, PE, 30 + i % 4); });
    K.duck(S, 46.4 * T, 12 * T); K.duck(S, 52 * T, 47 * T); [[46, 12.6, 3.4], [41, 16.4, 1.6], [49.6, 17.2, 1.8], [44, 27, 3], [53, 47.6, 3.4], [9.5, 41, 2], [38, 7.4, 2]].forEach((q) => { S.plume(q[0] * T - 40, q[1] * T, 'steam', q[1] * T + 60); S.plume(q[0] * T + 60, q[1] * T + 20, 'steam', q[1] * T + 80); });
    [[10, 44], [37, 42], [20, 43], [15, 45]].forEach((q, i) => K.lily(S, q[0] * T, q[1] * T + 30, 13, true));
    K.string(S, 8 * T, 30.6 * T, 14 * T, 30.4 * T, 26, 6, [['#8a2a20', '#c8442c', '#f0803c', '#ffd070'], ['#8a5a18', '#c88a28', '#f0b840', '#ffe890']], 'lamp'); K.string(S, 18 * T, 30.4 * T, 27 * T, 30.6 * T, 30, 8, [['#8a2a20', '#c8442c', '#f0803c', '#ffd070'], ['#c86a88', '#e890a8', '#f6b4c4', '#fff2f4']], 'lamp');
    [[33, 53, 'S'], [3, 40, 'S'], [58, 6, 'S'], [28, 32, 'S'], [28, 20, 'S'], [34, 8, 'S'], [46, 50, 'S']].forEach((q) => S.obj('town', 'sign', q[0], q[1], 0, 'S'));
    K.cafe(S, 6, 33, '#bc5e54'); K.cafe(S, 9, 33, '#486c58'); S.obj('town', 'stall', 24, 33, 0, 'k'); S.obj('town', 'stall', 37, 33, 0, 'k'); S.obj('town', 'barrel', 22, 18); S.obj('town', 'crate', 34, 33);
    S.seal();
    K.tufos(S, 130, 605, ['#3e5a3a', '#54744a', '#74965c', '#98b874', '#cce0a0'], ['#f0a0b8', '#ffffff', '#e0b0e8', '#f8d070']);
    K.soltos(S, 'peixe', 30, 523, (c, x, y) => c === 'W' && y > 10); K.soltos(S, 'borboleta', 18, 525, (c) => c === ','); K.soltos(S, 'libelula', 6, 527, (c) => c === 'W'); S.veus.push(['raios', '#ffe4ec', 0.09]);
    S.wood((x, y) => (y < 2 && !(x > 57 && x < 62)) || (x < 1 && !(y > 39 && y < 44)) || (y > 53 && !(x > 28 && x < 35)) || x > 62, [['flor', 0], ['flor', 2], (S2, x, y) => K.canopyTree(S2, x * T + 32, y * T + 58, (x + y) % 4 ? PK : P2, BK, 9, 1.05)], 'flor');
    for (let i = 0; i < 90; i++) { const x = 1 + Math.floor(A.hash(i, 1, 9) * 61), y = 3 + Math.floor(A.hash(i, 2, 9) * 50); if (S.cells[y][x] === ',') S.obj('flor', 'flowers', x, y, i % 4, null); }
    const g = S.ground.getContext('2d'); for (let i = 0; i < 2600; i++) { const x = A.hash(i, 1, 19) * S.ground.width | 0, y = A.hash(i, 2, 19) * S.ground.height | 0; if (!',.='.includes(S.cells[y >> 6][x >> 6])) continue; g.fillStyle = ['#ffdce4', '#f6b4c4', '#e890a8'][i % 3]; g.fillRect(x, y, 4, 2); g.fillRect(x + 1, y - 1, 2, 4); }
    return S;
  };
})();
