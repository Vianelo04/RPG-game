(function () {
  const A = G.Art, K = window.K, T = 64;
  MAPAS.serra_fuligem = function () {
    K.set('bigorna', 'void', { floorP: ['#30262a', '#403236', '#524244', '#665452', '#806c64'], stone: ['#2c2226', '#3e3034', '#524246', '#6c585a', '#8a7470'], rockP: ['#2c2226', '#3e3034', '#524246', '#6c585a', '#8a7470'], crystal: ['#5a1c10', '#8a2c14', '#c4501e', '#f08a2e', '#ffd070'] });
    K.set('big2', 'castle', { floorP: ['#40363a', '#54484a', '#6a5c5a', '#82726c', '#9c8a80'], stone: ['#40363a', '#54484a', '#6a5c5a', '#82726c', '#9c8a80'] });
    K.set('big3', 'town', { cobble: ['#3a3034', '#50444a', '#685a5c', '#806e6a', '#9e8a80'], grout: '#30282c' });
    const RK = ['#241c22', '#382c30', '#504044', '#6e5a58', '#907a70'], bank = ['#2a1a1c', '#4a2a24', '#6a3a2a', '#8a5238', '#b0785a'], SW = ['#3a3034', '#4e4246', '#665858', '#807070', '#a08e88'], B = K.box, P = K.pline;
    const mats = { lava: { px: () => '#e4601c', liquid: true, lev: -1, bankH: 22, bank, foam: '#ffd070' } };
    for (const l of [0, 1, 2, 3]) { const s = l || ''; mats['chao' + s] = { ts: 'bigorna', tile: 'floor', vars: 3, bank: RK, lev: l, ch: ',' }; mats['laje' + s] = { ts: 'big2', tile: 'floor', vars: 3, bank: SW, wall: 'stone', lev: l, edge: ['#1e161a', '#8a766c'], ch: '.' }; mats['pedra' + s] = { ts: 'big3', tile: 'path', vars: 3, bank: SW, wall: 'stone', lev: l, edge: ['#1e161a', '#8a766c'], ch: '.' }; }
    const inb = (x, y, a, b, c, d) => x >= a && y >= b && x <= c && y <= d;
    const S = K.map(72, 58, mats, (px, py) => {
      const j = K.wob(px, py, 51, 16) / T, x = px / T, y = py / T, X = px >> 6, Y = py >> 6;
      if (y < 2.4 + j * 2 || (y < 5 && (x < 3 + j || x > 69 + j))) return 'chao3';
      if (P(x + j, y, [[22, 9.8], [22, 38], [24.5, 41.5], [40, 41.6], [73, 41]], 3.3) < 0 && y > 9.99) return 'lava';
      if (y < 10) return P(x, y + j, [[3, 7.2], [70, 7.2]], 2.6) < 0 || inb(X, Y, 8, 8, 9, 9) || inb(X, Y, 35, 8, 37, 9) || inb(X, Y, 62, 8, 63, 9) ? 'laje2' : 'chao2';
      if (x > 24.5 && y < 24) return inb(X, Y, 25, 16, 71, 17) || inb(X, Y, 25, 22, 71, 23) || inb(X, Y, 35, 10, 37, 23) || inb(X, Y, 62, 10, 63, 23) ? 'laje1' : 'pedra1';
      if (x < 19.6 && y < 18) return inb(X, Y, 0, 15, 19, 16) || inb(X, Y, 8, 10, 9, 17) ? 'laje1' : 'pedra1';
      if (y < 39.6 || x < 20) { if (inb(X, Y, 25, 30, 71, 31) || inb(X, Y, 35, 24, 37, 39) || inb(X, Y, 25, 37, 71, 38) || inb(X, Y, 0, 24, 20, 25) || inb(X, Y, 0, 31, 20, 32) || inb(X, Y, 0, 38, 20, 39) || inb(X, Y, 8, 18, 9, 50) || inb(X, Y, 62, 24, 63, 40)) return 'laje'; return inb(X, Y, 28, 25, 45, 36) || x < 20 && y < 46 || y > 24 && y < 40 ? 'pedra' : 'chao'; }
      return P(x, y + j, [[8, 50.5], [73, 50.5]], 2.6) < 0 || P(x + j, y, [[36.5, 43], [36.5, 59]], 3) < 0 || inb(X, Y, 62, 43, 63, 50) ? 'laje' : 'chao';
    });
    S.agua = { modo: 'lava', vel: 1, clarao: ['#ff6a1e', 0.62] }; S.flow = K.rio([[[[22, 9], [22, 38], [24.5, 41.5], [40, 41.6], [73, 41]], 4, 0.7]]);
    const RF = [['#2a2024', '#3e2e30', '#5a403c', '#7a5648', '#9c745c'], ['#4a2018', '#6a2e22', '#8c402c', '#ac5a3c', '#cc7c58'], ['#262a34', '#363c48', '#4a525e', '#646e78', '#8a949c']], W2 = ['#4a3430', '#664840', '#846056', '#a07a6a', '#c09c88'], W3 = ['#34343c', '#484850', '#60606a', '#7c7c86', '#a0a0aa'];
    const fila = K.rua(S, { seed: 40, cols: [{ wallP: SW }, { wallP: W2 }, { wallP: W3 }, { wall: 'plaster', wallP: K.plaster('#a88870') }], roofs: RF, shut: [['#3a1c18', '#54281e', '#743a28', '#9a5438'], ['#20303a', '#2e444e', '#446068', '#628288'], ['#3a3420', '#544a2c', '#746840', '#988a58']], lojas: ['#a84a28', '#446068', '#c88a28'], base: { wall: 'stone', fl: ['#c4501e', '#e0a84c', '#8a7470'] }, fumo: 'soot', pl: 0.25 });
    const boca = { extra: K.forgeMouth(14), loja: undefined, f: 2 }, FB = (o) => Object.assign({}, boca, o);

    fila(0.1, 7.8, 14, [2, 1.6 | 0 || 2]); fila(10.2, 19.4, 14, [2]);
    fila(0.1, 7.8, 23, [2, 3], { 0: { door: 90 } }); fila(10.2, 19.4, 23, [3, 2], { 1: { to: 'taverna_mineiros', placa: K.bedSign, f: 3, loja: '#c88a28' } });
    fila(0.1, 7.8, 30, [2, 3]); fila(10.2, 19.4, 30, [2, 3]); fila(0.1, 7.8, 37, [3, 2]); fila(10.2, 19.4, 37, [3, 2]); fila(0.1, 7.8, 45, [2]); fila(10.2, 17.8, 45, [2, 3]);
    fila(25.2, 34.6, 15, [2, 3]); fila(38.4, 50.2, 15, [2, 3]); fila(51.6, 61.6, 15, [3]); fila(64.4, 71.8, 15, [2]);
    fila(25.2, 28.4, 21, [2]); fila(45.8, 61.6, 21, [2, 3], { 3: { to: 'casa_mineradores', placa: K.anchorSign, f: 3, loja: '#446068' } }); fila(64.4, 71.8, 21, [2, 3]);
    fila(46.2, 61.6, 29, [2, 3]); fila(64.4, 71.8, 29, [2, 3]); fila(25.2, 34.6, 36, [2]); fila(38.4, 49.8, 36, [2, 3]); fila(51.2, 61.6, 36, [3, 2]); fila(64.4, 71.8, 36, [2]);

    K.arcade(S, 29 * T, 22 * T - 8, 5, { p: SW, door: 2, to: 'forja_mestra', seed: 2, tom: '#8a5a48', roof: RF[1], f: 1 }); K.arcade(S, 38.6 * T, 22 * T - 8, 5, { p: SW, seed: 3, tom: '#8a5a48', roof: RF[1], f: 1 });
    { const ex = K.R.buf(130, 74); K.forgeMouth(6)(ex, { x0: 0, yB: 70 }); K.forgeMouth(68)(ex, { x0: 0, yB: 70 }); K.I.outline(ex, 0.5); for (const x of [29.1, 41]) { S.put(ex, x * T, 22 * T - 8 - 68, 74); S.fogos = S.fogos || []; for (const o of [6, 68]) S.fogos.push([x * T + o, 22 * T - 68, 50, 50, 22 * T + 3, 0]); S.light(x * T + 30, 21.4 * T, 'forge'); S.light(x * T + 94, 21.4 * T, 'forge'); S.plume(x * T + 60, 21.2 * T, 'spark', 22 * T + 4); } }
    const CP = ['#4a2a24', '#6a3c30', '#8c5240', '#ae6e54', '#d09478']; K.chimney(S, 29, 18, 250, CP, 4); K.chimney(S, 34, 18, 210, CP, 4); K.chimney(S, 39, 18, 230, CP, 4); K.chimney(S, 44, 18, 260, CP, 4); K.chimney(S, 5, 48, 200, CP, 4); K.chimney(S, 66, 47, 260, CP, 4); K.chimney(S, 69, 47, 220, CP, 4);
    K.gear(S, 32.7 * T, 19.9 * T, 46, 0.5, 22 * T + 2); K.gear(S, 33.85 * T, 19 * T, 30, -0.77, 22 * T + 1, ['#3a2414', '#5e3c1e', '#8a5c2c', '#b88444', '#e4b870']); K.gear(S, 39.7 * T, 19.9 * T, 42, 0.5, 22 * T + 2); K.gear(S, 40.85 * T, 19.2 * T, 28, -0.75, 22 * T + 1, ['#3a2414', '#5e3c1e', '#8a5c2c', '#b88444', '#e4b870']);

    K.anvil(S, 35, 29, SW); S.block(35, 28, 37, 29, 'O');
    K.stairs(S, 35, 24, 3, 1, SW); K.stairs(S, 62, 24, 2, 1, SW); K.stairs(S, 8, 18, 2, 1, SW); K.stairs(S, 8, 10, 2, 1, SW); K.stairs(S, 35, 10, 3, 1, SW); K.stairs(S, 62, 10, 2, 1, SW);
    K.rail(S, 25, 34, 24 * T, SW); K.rail(S, 38, 61, 24 * T, SW); K.rail(S, 64, 71, 24 * T, SW); K.rail(S, 0, 7, 18 * T, SW); K.rail(S, 10, 19, 18 * T, SW); K.rail(S, 25, 34, 39.6 * T, SW); K.rail(S, 38, 61, 39.6 * T, SW); K.rail(S, 64, 71, 39.6 * T, SW);
    K.ironBridge(S, 20, 15, 5, 2); K.ironBridge(S, 20, 24, 5, 2); K.ironBridge(S, 20, 31, 5, 2); K.ironBridge(S, 35, 39, 3, 4); K.ironBridge(S, 62, 39, 2, 4);
    K.fall(S, 20.6, 2.8, 10 * T - 4, 150, ['#8a2c14', '#c4501e', '#e4601c', '#f8942e', '#ffd868'], { v: 0.35, lava: 1 }); for (let y = 12; y < 41; y += 3) S.light(22 * T + 20, y * T, 'lava'); for (let x = 27; x < 72; x += 3) S.light(x * T, 41.6 * T, 'lava'); for (const q of [[22, 14], [22, 28], [30, 41], [46, 41], [56, 41], [68, 41]]) S.plume(q[0] * T + 20, q[1] * T, 'spark', q[1] * T + 40);

    K.caveMouth(S, 48, 4, RK, 'galeria_bigorna', '#6a3a18'); K.caveMouth(S, 16, 4, RK, null, '#3a2018'); K.rails(S, [[48, 5], [48, 7], [66, 7]]); K.rails(S, [[16, 5], [16, 7], [40, 7]]); K.cart(S, 54, 6); K.cart(S, 26, 6, ['#1c1a20', '#302e36', '#4a4852', '#7a7884']); K.cart(S, 60, 6); K.crane(S, 30, 5); K.crane(S, 56, 5 - 0); K.crane(S, 46, 47);
    K.rails(S, [[10, 53], [33, 53]]); K.rails(S, [[40, 53], [70, 53]]); K.cart(S, 15, 52, ['#6a2014', '#c4501e', '#f8942e', '#ffd868']); K.cart(S, 17, 52); K.cart(S, 52, 52); K.cart(S, 54, 52, ['#1c1a20', '#302e36', '#4a4852', '#7a7884']);
    const GL = ['#6a2014', '#e4601c', '#ffd070']; [[3, 5, 2, 90, 6], [11, 5, 2, 110, 3, 1], [20, 5, 3, 120, 8], [40, 4, 3, 130, 12, 1], [52, 4, 2, 100, 15], [66, 4, 3, 130, 17, 1], [2, 52, 3, 130, 15, 1], [21, 45, 3, 110, 3], [26, 46, 3, 120, 6, 1], [30, 55, 3, 100, 8], [41, 55, 4, 120, 12], [56, 45, 3, 110, 17, 1], [58, 55, 4, 110, 3], [22, 55, 4, 110, 6], [12, 56, 3, 90, 8], [68, 55, 4, 120, 15], [40, 45, 3, 90, 19], [2, 56, 4, 90, 12]].forEach((q) => K.rocks(S, q[0], q[1], q[2], q[3], RK, q[4], q[5] ? GL : null));
    const lamp = (x, y) => { S.tall('castle', 'lamp', x, y); S.lights.pop(); S.light(x * T + 32, y * T - 50, 'tocha'); (S.fogos = S.fogos || []).push([x * T + 16, y * T - 92, 32, 48, y * T + 60, 1]); S.plume(x * T + 32, y * T - 60, 'spark', y * T + 61); }; [[31, 26], [41, 26], [31, 32], [43, 33], [33, 26], [39, 26], [26, 23], [32, 23], [40, 23], [50, 23], [58, 23], [66, 23], [28, 17], [44, 17], [56, 17], [68, 17], [3, 16], [14, 16], [18, 16], [4, 25], [13, 25], [6, 32], [16, 32], [4, 39], [14, 39], [28, 38], [44, 38], [54, 38], [67, 38], [48, 31], [58, 31], [67, 31], [34, 45], [39, 45], [34, 53], [39, 53], [12, 49], [22, 49], [48, 49], [58, 49], [68, 49], [6, 8], [33, 8], [44, 8], [59, 8]].forEach((q) => { if (',.'.includes(S.cells[q[1]][q[0]])) lamp(q[0], q[1]); });
    [[29, 27, 'forge', 'anvil'], [43, 27, 'forge', 'anvil'], [30, 34, 'forge', 'rock'], [29, 33, 'quarry', 'crate'], [44, 30, 'quarry', 'crate'], [43, 35, 'town', 'barrel'], [30, 29, 'town', 'stall'], [42, 29, 'town', 'stall'], [30, 31, 'town', 'stall'], [42, 31, 'town', 'stall'], [33, 34, 'town', 'barrel'], [2, 17, 'town', 'barrel'], [12, 17, 'town', 'crate'], [18, 25, 'quarry', 'crate'], [6, 25, 'town', 'barrel'], [2, 32, 'forge', 'rock'], [18, 33, 'town', 'crate'], [3, 40, 'quarry', 'log'], [16, 41, 'forge', 'rock'], [12, 42, 'quarry', 'crate'], [27, 17, 'town', 'barrel'], [48, 17, 'forge', 'rock'], [60, 17, 'quarry', 'crate'], [70, 23, 'town', 'barrel'], [53, 31, 'town', 'barrel'], [60, 32, 'quarry', 'crate'], [48, 38, 'town', 'crate'], [27, 25, 'quarry', 'log'], [25, 49, 'quarry', 'crate'], [44, 48, 'quarry', 'log'], [50, 48, 'forge', 'rock'], [30, 48, 'quarry', 'crate'], [12, 6, 'quarry', 'log'], [38, 5, 'quarry', 'crate'], [64, 5, 'forge', 'rock']].forEach((q) => { if (',.'.includes(S.cells[q[1]][q[0]])) S.obj(q[2], q[3], q[0], q[1], 0, q[3] === 'stall' ? 'k' : 'x'); });
    K.laundry(S, 3 * T, 26.6 * T, 7 * T, 26.8 * T, 4); K.laundry(S, 11 * T, 33.6 * T, 15 * T, 33.4 * T, 6); K.laundry(S, 11 * T, 40.4 * T, 15 * T, 40.6 * T, 7);
    [[34, 32, 'S'], [38, 50 - 1, 'S'], [66, 52, 'S'], [50, 8, 'S'], [34, 22 - 5, 'S'], [6, 24, 'S'], [12, 8, 'S']].forEach((q) => S.obj('town', 'sign', q[0], q[1], 0, 'S')); K.gato(S, 12.4 * T, 24.6 * T, '#3e3a48');
    for (const q of [[31, 28], [41, 28], [31, 33], [41, 33]]) { S.tall('castle', 'statue', q[0], q[1], 0, 'O'); }
    [[27, 27, '#a84a28'], [27, 29, '#446068'], [44, 25, '#c88a28'], [27, 33, '#c88a28'], [40, 35, '#a84a28']].forEach((q) => { if (',.'.includes(S.cells[q[1]][q[0]])) K.cafe(S, q[0], q[1], q[2]); });
    const BD = ['#c4501e', '#e0a84c', '#446068', '#8a7470']; K.string(S, 25.4 * T, 25.6 * T, 35 * T, 25.6 * T, 40, 13, BD); K.string(S, 38 * T, 25.6 * T, 46.4 * T, 25.6 * T, 40, 12, BD); K.string(S, 28 * T, 31.6 * T, 35.6 * T, 32.4 * T, 34, 10, BD); K.string(S, 37.6 * T, 32.4 * T, 45 * T, 31.6 * T, 34, 10, BD);
    for (const q of [[27, 26], [45.4, 26.2], [33.4, 35.4], [5, 41.6], [15, 42.6], [53, 47.4], [31, 50.2], [60, 53.6]]) K.brasas(S, q[0] * T + 32, q[1] * T + 32, 1, Math.round(q[0]));
    for (let y = 12; y < 40; y += 4) S.plume(22 * T + 20, y * T, 'brasa', y * T + 60); for (let x = 26; x < 72; x += 5) S.plume(x * T, 41.6 * T, 'brasa', 42.6 * T); for (const q of [[30, 24.6], [44, 24.6], [26, 39.4], [55, 39.4], [6, 17.7], [14, 17.7], [48, 17.4], [66, 24.4]]) { const b = K.R.buf(60, 26); b.rect(4, 4, 52, 18, '#1c1a20'); for (let x = 7; x < 54; x += 7) { b.rect(x, 5, 3, 16, '#6a6872'); b.vline(x, 5, 20, '#9a98a4'); } b.hline(4, 55, 4, '#9a98a4'); S.dec(b, q[0] * T, q[1] * T); S.plume(q[0] * T + 30, q[1] * T + 12, 'steam', q[1] * T + 30); }
    S.veus.push(['nevoa', '#5a3a34', 0.24]);
    S.seal();
    return S;
  };
})();
