(function () {
  const A = G.Art, K = window.K, T = 64;
  MAPAS.sete_pontes = function () {
    K.set('pontes', 'ruins', { floorP: ['#7a6a5c', '#94826e', '#ae9a82', '#c4b198', '#dccbb2'], stone: ['#6a5a50', '#867464', '#a28e7a', '#bca892', '#d8c8b0'], water: ['#1c4a62', '#246078', '#2e788e', '#4a98a8', '#a0d8d8'], moss: false });
    K.set('pontes2', 'windtower', { floorP: ['#7c6e62', '#948575', '#aa9a88', '#c0b09c', '#d8c8b2'], glyph: null });
    K.set('pontes3', 'town', { cobble: ['#5e5048', '#7e6e60', '#988674', '#b09e88', '#cab89e'], grout: '#54463e' });
    K.set('pontes4', 'town', { cobble: ['#64504a', '#8a6a5c', '#a68070', '#bc9684', '#d8b8a4'], grout: '#5a443e' });
    const bank = ['#5a4a44', '#75645a', '#927f70', '#b09c88', '#e4d4bc'], ST = { bank, wall: 'stone', moss: true };
    const mats = {
      agua: { ts: 'pontes', tile: 'water', anim: 1, liquid: true, lev: -1, bankH: 26, bank, foam: '#c4ecec' },
      praca: Object.assign({ ts: 'pontes3', tile: 'path', vars: 3, edge: ['#5a4a44', '#e4d4bc'], ch: '.' }, ST),
      piso: Object.assign({ ts: 'pontes2', tile: 'floor', vars: 3, ch: '=' }, ST),
      relva: Object.assign({ ts: 'town', tile: 'grass', vars: 4, edge: ['#3a4a2c', '#a8b86c'], ch: ',' }, ST),
      alto: Object.assign({ ts: 'pontes4', tile: 'path', vars: 3, lev: 1, edge: ['#5a4a44', '#e4d4bc'], ch: '.' }, ST),
      altopiso: Object.assign({ ts: 'pontes2', tile: 'floor', vars: 3, lev: 1, ch: '=' }, ST),
      altorelva: Object.assign({ ts: 'town', tile: 'grass', vars: 4, lev: 1, edge: ['#3a4a2c', '#a8b86c'], ch: ',' }, ST)
    };
    const inb = (x, y, x0, y0, x1, y1) => x >= x0 && y >= y0 && x <= x1 && y <= y1;
    const at = (x, y) => {
      if (x < 2 || y > 45) return 'agua';
      if (inb(x, y, 20, 0, 22, 45) && y < 27) return 'agua';
      if (inb(x, y, 0, 26, 67, 29)) return 'agua';
      if (inb(x, y, 45, 29, 47, 49)) return 'agua';
      if (y >= 30 && inb(x, y, 0, 38, 13, 49) && !inb(x, y, 2, 38, 5, 39)) return 'agua';
      if (x >= 24 && y <= 10) { if (inb(x, y, 52, 2, 66, 9)) return inb(x, y, 57, 5, 60, 7) ? 'altopiso' : 'altorelva'; if (inb(x, y, 38, 5, 45, 10) || inb(x, y, 26, 8, 51, 9)) return 'altopiso'; return 'alto'; }
      if (inb(x, y, 57, 38, 67, 44)) return 'relva';
      if (inb(x, y, 5, 16, 8, 18)) return 'relva';
      if (inb(x, y, 32, 14, 49, 23) || inb(x, y, 24, 24, 67, 25) || inb(x, y, 2, 24, 19, 25) || inb(x, y, 24, 18, 67, 19) || inb(x, y, 2, 30, 67, 31) || inb(x, y, 2, 14, 19, 15) || inb(x, y, 32, 32, 36, 44) || inb(x, y, 48, 36, 56, 37) || inb(x, y, 14, 42, 44, 43)) return 'piso';
      return 'praca';
    };
    const S = K.map(68, 50, mats, (x, y) => {
      if (Math.hypot((x - 3970) / 150, (y - 2690) / 92) < 1) return 'agua';
      return at(x >> 6, y >> 6);
    });
    S.agua = { reflexo: 0.85, cores: ['#17506e', '#226d88', '#3590a2', '#74c0c4', '#e4faf2'], brilho: 1, vel: 0.9 };
    const RO = ['#5a2a24', '#7e3c2e', '#a4543c', '#c07050', '#dc9470'], RS = ['#283448', '#38485e', '#4c6076', '#667c90', '#8aa0b0'], RG = ['#2a4038', '#3a5a4c', '#527864', '#74987e', '#a0bca0'];
    const V = { a: ['#1e4a52', '#2a6470', '#3c8088', '#5ea0a4'], v: ['#6a2420', '#8c3830', '#ac5040', '#cc7258'], g: ['#2a4a2c', '#3c643c', '#54804e', '#74a068'], p: ['#3e2a52', '#5a3e70', '#785a90', '#9a80b0'] };
    const C = { mel: '#e8b884', coral: '#d88a7c', creme: '#e6d29c', menta: '#9cc0b8', rosa: '#e0a0a4', areia: '#d8bc94', ceu: '#a8bcd0', lilas: '#c0a8cc' };
    const casa = (cx, row, w, col, ro, sh, seed, o) => K.tall3(S, cx * T, (row + 1) * T - 8, w, Object.assign({ col: C[col], roof: ro, shut: V[sh], seed }, o));

    const CO = Object.keys(C), RF = [RO, RO, RS, RO, RG], VK = ['a', 'v', 'g', 'p'], LJ = ['#3c8088', '#a83a40', '#d8a840', '#54804e', '#7a5a98'], h = (a, b) => A.hash(a, b, 311);
    let sd = 1, uc = -1, ur = -1;
    const fila = (x0, x1, row, fl, esp) => {
      let x = x0 * T; const end = x1 * T, ws = []; let left = end - x;
      while (left > 0) { const n = Math.max(1, Math.round(left / 148)), w = Math.min(left, Math.max(112, Math.min(178, Math.round(left / n + (n > 1 ? (h(sd, ws.length) - 0.5) * 44 : 0))))); ws.push(w); left -= w; if (left < 60) { ws[ws.length - 1] += left; left = 0; } }
      ws.forEach((w, i) => { sd++; let c = Math.floor(h(sd, 1) * CO.length); if (c === uc) c = (c + 3) % CO.length; uc = c; let r = Math.floor(h(sd, 2) * 5); if (r === ur && r !== 0) r = 0; ur = r; const e = (esp || {})[i] || {}, f = fl[Math.floor(h(sd, 3) * fl.length)], q = h(sd, 5);
        const o = Object.assign({ f, door: Math.round(w * (0.3 + h(sd, 4) * 0.2)), side: i === ws.length - 1 ? 22 : 4, loja: q < 0.3 ? LJ[sd % 5] : undefined, balc: q > 0.55 ? (f > 2 ? Math.floor(h(sd, 6) * (f - 1)) : 0) : undefined }, e);
        if (o.to) { const d = Math.floor((x + o.door + 16) / T) * T + 16 - x; o.door = Math.max(20, Math.min(w - 56, d)); }
        K.tall3(S, Math.round(x), (row + 1) * T - 8, Math.round(w) - 4, Object.assign({ col: C[CO[c]], roof: RF[r], shut: V[VK[Math.floor(h(sd, 7) * 4)]], seed: sd }, o)); x += w; });
    };

    fila(2.1, 8.6, 6, [3, 4]); fila(10.2, 19.4, 6, [3, 4]);
    fila(2.1, 8.6, 13, [2, 3, 4], { 0: { to: 'casa_mascaras', placa: K.maskSign, loja: '#7a5a98', f: 3 } }); fila(10.2, 19.4, 13, [3, 4]);
    fila(2.1, 9.6, 22, [3, 4]); fila(11.2, 19.4, 22, [3, 4, 2]);
    K.archway(S, 8.6 * T - 4, 14 * T - 10, 1.6 * T + 8); K.archway(S, 9.6 * T - 4, 23 * T - 10, 1.6 * T + 8);
    K.laundry(S, 8.5 * T, 3.6 * T, 10.3 * T, 3.4 * T, 5); K.laundry(S, 8.5 * T, 10.9 * T, 10.3 * T, 11.1 * T, 3); K.laundry(S, 13.5 * T, 15.8 * T, 17.4 * T, 15.8 * T, 8);
    fila(2.1, 19.4, 1, [3]); fila(24.1, 40, 1, [3, 2]); fila(45, 51.6, 1, [3, 2]); S.block(2, 0, 19, 1, 'R'); S.block(24, 0, 51, 1, 'R');

    const TW = { stone: ['#6a5048', '#8e6e60', '#b08e7a', '#ccac94', '#ecd4b8'], roof: RG, wood: ['#2e1e1a', '#4a3026', '#6a4634', '#8a6248', '#ac8464'], limpa: true };
    { const b = K.belltower(TW); S.put(b, 41.9 * T - b.cx, 4 * T + 50 - b.footY + 0, b.footY); K.solidUnder(S, 41.9 * T - 70, 41.9 * T + 100, -40, 4 * T + 50); S.torre = [41, 4]; }
    K.arcade(S, 27 * T, 7 * T - 8, 6, { p: ['#6a5a58', '#8e7a74', '#b49e90', '#d2bea8', '#f0e2ca'], dome: true, telesc: true, door: 2, to: 'arquivo_alagado', seed: 1, tom: '#a8bcd0', roof: RS });
    fila(33.7, 39.6, 5, [3, 4]); fila(45.2, 51.6, 5, [3, 4]); fila(24.1, 26.5, 5, [3]);
    K.stairs(S, 40, 11, 4, 1); K.rail(S, 24, 38, 11 * T); K.rail(S, 45, 67, 11 * T);
    K.stairs(S, 64, 11, 2, 1);
    for (const q of [[39, 10], [44, 10]]) S.tall('town', 'lamp', q[0], q[1]);
    K.pergola(S, 57 * T - 6, 5 * T + 40, 264, 4); S.block(57, 5, 57, 5, 'p'); S.block(60, 5, 60, 5, 'p'); K.pergola(S, 57 * T - 6, 8 * T - 14, 264, 9); S.block(57, 7, 57, 7, 'p'); S.block(60, 7, 60, 7, 'p');
    [[53, 3, 0], [55, 8, 1], [63, 3, 2], [65, 7, 0], [66, 4, 1], [52, 6, 2], [62, 8, 1]].forEach((q) => S.tall('town', 'tree', q[0], q[1], q[2]));
    S.tall('town', 'statue', 59, 3); for (const q of [[54, 5], [55, 4], [61, 4], [64, 5], [63, 7], [56, 9], [54, 7]]) S.obj('town', 'flowers', q[0], q[1], q[0] % 3, null);
    for (const x of [28, 33, 47]) S.tall('town', 'lamp', x, 9);

    fila(24.1, 31.5, 16, [3, 2], { 1: { to: 'estalagem_ponte', placa: K.bedSign, f: 3, balc: 0, loja: undefined } }); fila(50.4, 58.4, 16, [3, 2]); fila(60, 67.4, 16, [3, 2]);
    fila(24.1, 31.5, 22, [2, 3]); fila(50.4, 58.4, 22, [2, 3]); fila(60, 67.4, 22, [2, 3]); K.archway(S, 58.4 * T - 4, 23 * T - 10, 1.6 * T + 8);
    K.fountain(S, 41 * T, 19 * T + 40); S.block(39, 18, 42, 19, 'O');
    for (const q of [[33, 14], [49, 14], [33, 22], [49, 22], [37, 25], [31, 25], [60, 25], [26, 25]]) S.tall('town', 'lamp', q[0], q[1]);
    [[35, 15], [37, 15], [44, 15], [46, 15], [35, 22], [46, 22]].forEach((q) => S.obj('town', 'stall', q[0], q[1], 0, 'k'));
    S.obj('town', 'crate', 36, 22); S.obj('town', 'barrel', 47, 15); S.obj('town', 'barrel', 34, 22); S.obj('town', 'crate', 45, 22);
    K.string(S, 33.5 * T, 12.8 * T, 39.5 * T, 8.8 * T, 40, 9, ['#e06a50', '#f4c850', '#5aa8a0', '#f0ead8']); K.string(S, 44.5 * T, 8.8 * T, 49.5 * T, 12.8 * T, 40, 9, ['#5aa8a0', '#f0ead8', '#e06a50', '#f4c850']);
    [[34, 18, 1], [48, 18, 1]].forEach((q) => S.tall('town', 'tree', q[0], q[1], q[2]));

    K.bridgeH(S, 20, 14, 3, 2); K.bridgeH(S, 20, 24, 3, 2); K.bridgeH(S, 45, 36, 3, 2); K.bridgeH(S, 45, 42, 3, 2);
    S.pedraV = K.stoneP; K.bridgeV(S, 9, 26, 2, 4); K.bridgeV(S, 33, 26, 3, 4); K.bridgeV(S, 62, 26, 2, 4);

    fila(2.1, 8.4, 35, [3, 2]); fila(10, 21.4, 35, [3, 2]); fila(23, 31.5, 35, [3]); fila(37.2, 44.6, 35, [3]);
    fila(14.3, 21.4, 40, [2, 3], { 0: { to: 'casa_gondoleiros', placa: K.anchorSign, loja: '#a83a40', f: 2 } }); fila(23, 31.5, 40, [2, 3]); fila(37.2, 44.6, 40, [2, 3]); K.archway(S, 21.4 * T - 4, 36 * T - 10, 1.6 * T + 8);
    K.laundry(S, 27.8 * T, 36.6 * T, 30 * T, 37 * T, 11); K.laundry(S, 17.4 * T, 36.4 * T, 22.4 * T, 36.6 * T, 12);
    for (const q of [[14, 31], [31, 31], [37, 31], [44, 31], [8, 31], [32, 36], [36, 36], [32, 41], [36, 41], [20, 43], [28, 43], [42, 43]]) S.tall('town', 'lamp', q[0], q[1]);
    [[34, 33, 1], [34, 38, 0]].forEach((q) => S.tall('town', 'tree', q[0], q[1], q[2]));
    K.slip(S, 2 * T - 20, 39 * T + 50); S.block(2, 38, 5, 39, 'x');
    K.deck(S, 14, 44, 3, 5);
    K.deck(S, 8, 38, 2, 4);

    fila(48.1, 58.4, 35, [2, 3]); fila(60, 67.4, 35, [2, 3]); K.archway(S, 58.4 * T - 4, 36 * T - 10, 1.6 * T + 8);
    fila(48.1, 56.4, 41, [3, 4]);
    [[59, 39, 0], [66, 39, 1], [66, 42, 2], [59, 43, 1], [64, 39, 2], [61, 38, 0]].forEach((q) => S.tall('town', 'tree', q[0], q[1], q[2]));
    for (const q of [[60, 39], [61, 39], [59, 41], [64, 41], [65, 40], [60, 43], [58, 42]]) S.obj('town', 'flowers', q[0], q[1], q[0] % 3, null);
    K.woodBridge(S, 60.03, 41.5, 4, 1, ['#5a2420', '#84362c', '#b0503c', '#d47a58', '#f4b48c']); S.cell(61, 41, 'b'); S.cell(62, 41, 'b');
    K.reeds(S, 60.4 * T, 42.9 * T, 6, null, 4); K.lily(S, 63.2 * T, 43 * T, 12, true); K.lily(S, 60.9 * T, 42.5 * T, 9);
    for (const q of [[50, 43], [55, 43], [52, 31], [60, 31], [66, 31]]) S.tall('town', 'lamp', q[0], q[1]);

    const GA = ['#1e1a24', '#2c2634', '#3e3648', '#544a60'], GB = ['#1e3a44', '#2a5460', '#3c707c', '#5a949c'], GC = ['#4a1e1e', '#6e2c28', '#94403a', '#b86450'];
    K.gondola(S, 13 * T, 27 * T - 10, GA); K.gondola(S, 23.6 * T, 28 * T - 30, GC, 'fruta'); K.gondola(S, 28.4 * T, 27.2 * T, GB, 'flor'); K.gondola(S, 38 * T, 28 * T - 24, GB, 'pano'); K.gondola(S, 50 * T, 27 * T, GA); K.gondola(S, 5 * T, 27 * T + 14, GB); K.gondola(S, 18.2 * T, 45.4 * T, GC); K.gondola(S, 32 * T, 46.6 * T, GB, 'fruta'); K.gondola(S, 10.4 * T, 44 * T, GA);
    K.gondolaV(S, 21 * T, 8 * T, GC); K.gondolaV(S, 20.2 * T, 18.8 * T, GB); K.gondolaV(S, 46 * T, 38.6 * T, GA);
    [[13, 27], [16, 27], [23, 28], [27, 28], [32, 28], [38, 27], [41, 27], [50, 27], [53, 27], [20, 7], [22, 10], [20, 18], [45, 40], [18, 46], [21, 46], [13, 46]].forEach((q) => K.pole(S, q[0] * T + 8, q[1] * T + 20));
    (S.dk = S.dk || []).push({ x0: 25 * T, y0: 29 * T + 4, x1: 29 * T, y1: 30 * T, hor: true });
    K.assenta(S, { ps: ['#6a5a50', '#8c7a6a', '#b09c88', '#ccb8a0', '#ecdcc4'], p: ['#3e2a20', '#61432e', '#85603f', '#a8815a', '#d4b080'], chao: 'pedra', toco: false });
    K.planter(S, 24 * T + 6, 26 * T - 14, 120, 3); K.planter(S, 28 * T, 26 * T - 14, 150, 4); K.planter(S, 40 * T, 26 * T - 14, 200, 6); K.planter(S, 54 * T, 26 * T - 14, 170, 8);
    for (const q of [[4, 8], [5, 8], [16, 9], [18, 8], [30, 23], [12, 36], [13, 36], [44, 38], [31, 41], [65, 24], [66, 24], [55, 18], [12, 23], [25, 13], [66, 19]]) S.obj('town', q[0] % 2 ? 'barrel' : 'crate', q[0], q[1]);
    [[7, 17], [13, 17], [17, 17]].forEach((q) => S.tall('town', 'tree', q[0], q[1], 1)); S.tall('town', 'well', 9, 17, 0, 'O');
    for (const q of [[3, 24], [12, 24], [18, 24], [5, 15], [17, 15], [12, 8], [7, 8]]) S.tall('town', 'lamp', q[0], q[1]);
    [[19, 16], [19, 23], [32, 25], [44, 38], [48, 43], [8, 25], [61, 25]].forEach((q) => S.obj('town', 'sign', q[0], q[1], 0, 'S'));
    for (let x = 57; x < 68; x++) if (x !== 57) K.hedge(S, x, 37, x); for (let y = 37; y < 45; y++) K.hedge(S, 57, y, y + 3); for (let x = 58; x < 68; x++) if (x !== 65) K.hedge(S, x, 44, x + 9);
    for (let x = 52; x < 67; x++) if (x < 57 || x > 60) K.hedge(S, x, 1, x + 4);
    [[34, 20, '#a83a40'], [36, 20, '#3c8088'], [45, 20, '#54804e'], [47, 20, '#d8a840'], [28, 24, '#3c8088'], [54, 24, '#a83a40'], [57, 24, '#3c8088'], [18, 30, '#d8a840'], [16, 30, '#54804e'], [40, 30, '#a83a40'], [29, 9, '#3c8088'], [31, 9, '#d8a840']].forEach((q) => K.cafe(S, q[0], q[1], q[2]));
    S.tall('town', 'statue', 34, 42);
    K.gato(S, 9.2 * T, 8.6 * T, '#e09a4a'); K.gato(S, 3.3 * T, 16.9 * T, '#5a5462', true); K.gato(S, 15.1 * T, 8.7 * T, '#e8dcc8', true); K.gato(S, 43.6 * T, 44.8 * T, '#3e3a48'); K.gato(S, 65.4 * T, 13.2 * T, '#e09a4a', true);
    K.soltos(S, 'peixe', 16, 509, (c, x, y) => c === 'W' && y > 26 && y < 30 || c === 'W' && y > 45); K.soltos(S, 'passaro', 4, 511, (c, x, y) => y > 8 && y < 46); K.soltos(S, 'borboleta', 10, 513, (c) => c === ',');
    S.veus.push(['nuvens', '#24304e', 0.15]); K.barco(S, [[40.2, 27.3], [43.4, 27.4], [47, 27.3], [60, 27.3]], 'marinheiro', { gondola: GA, luz: false, v: 14 }); K.barco(S, [[23, 46.9], [30, 47.2], [43, 46.9]], 'oriana', { gondola: GC, carga: 'flor', luz: false, v: 12 });
    return S;
  };
})();
