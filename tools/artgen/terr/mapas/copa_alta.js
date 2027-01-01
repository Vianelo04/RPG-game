(function () {
  const A = G.Art, K = window.K, T = 64;
  MAPAS.copa_alta = function () {
    const LF = ['#1c3a2c', '#285036', '#3a6a40', '#54884a', '#7caa5c'], bank = K.SETS.town.wood, E = K.ell;
    K.set('copa', 'forest', { grass: ['#2c5038', '#3a6442', '#4a7a4a', '#62945a', '#88b470'] });
    const D = (l, v) => ({ px: K.plankPx(v), lev: l, bank, wall: K.plankWall, ch: '.', hi: '#ffe8b0' });
    const mats = { vazio: { px: () => '#000000', liquid: true, lev: -1, bankH: 40, bank, foam: '#1a2c22' }, deck: D(0, 0), deck1: D(1, 5), jardim: { ts: 'copa', tile: 'grass', vars: 4, lev: 0, bank, wall: K.plankWall, edge: ['#4a3424', '#a8845c'], ch: ',' }, jardim1: { ts: 'copa', tile: 'grass', vars: 4, lev: 1, bank, wall: K.plankWall, edge: ['#4a3424', '#a8845c'], ch: ',' } };
    const P0 = [[13, 14.5, 7.4, 4.6], [31, 12.5, 7, 4.4], [49, 14.5, 7.2, 4.6], [31, 24.5, 8, 4.8], [48, 30.5, 7.6, 4.8], [13, 30.5, 7.6, 4.8], [31, 40.5, 7, 4.4], [54, 42, 4.2, 2.8], [5, 23, 3.4, 2.3], [16, 43, 5.4, 3.4]];
    const S = K.map(62, 52, mats, (px, py) => {
      const x = px / T, y = py / T; let m = 9; for (const q of P0) { m = Math.min(m, E(x, y, q[0], q[1], q[2], q[3])); if (m < 0) break; } if (m >= 0) return 'vazio';
      if (E(x, y, 31, 10.6, 5.2, 2.5) < 0) return 'deck1'; if (E(x, y, 9.4, 28.2, 3.2, 1.9) < 0) return 'jardim1';
      if (E(x, y, 16, 43, 4.2, 2.4) < 0 && Math.abs(x - 16) > 0.7) return 'jardim'; if (E(x, y, 31, 25, 2.4, 1.4) < 0) return 'jardim'; if (E(x, y, 50.5, 32.5, 2.4, 1.1) < 0) return 'jardim';
      return 'deck';
    });
    const BK = ['#3a2a22', '#543c2e', '#70523c', '#8e6c4e', '#b08c68'], TA = ['#4a3a1e', '#6e562a', '#94763a', '#b89a52', '#d8bc78'], TG = ['#2c4a34', '#3c6440', '#54824c', '#74a25c', '#9cc478'], TR = ['#4a2a1e', '#6e402a', '#965a3a', '#b87c50', '#d8a878'], MO = ['#33502e', '#4c6e3a', '#6a8a48'], LV = ['#244a30', '#34683c', '#4c8848', '#72ac58', '#a4d078'];
    const PW = [bank[0], bank[1], bank[2], bank[3], bank[4]];
    K.stairs(S, 30, 13, 2, 1, PW); K.stairs(S, 9, 30, 2, 1, PW);
    K.ropeH(S, 20, 14, 5, 2); K.ropeH(S, 38, 13, 4, 2); K.ropeV(S, 30, 16, 2, 4); K.ropeV(S, 14, 19, 2, 7); K.ropeV(S, 47, 19, 2, 7); K.ropeH(S, 19, 27, 5, 2); K.ropeH(S, 37, 27, 5, 2); K.ropeV(S, 30, 29, 2, 7); K.ropeV(S, 6, 17, 2, 4); K.ropeV(S, 52, 34, 2, 6); K.ropeH(S, 56, 15, 6, 2); K.ropeV(S, 30, 44, 2, 8); K.ropeH(S, 21, 41, 4, 2);
    const gt = (x, y, w, h, cr, sd, z) => K.greatTree(S, x, y, { w, h, bark: BK, moss: MO, leaf: LV, cr: Math.round(cr * 1.3), seed: sd, roots: [-1, 1], zc: z });
    gt(13, 11, 54, 330, 230, 3); gt(24, 23, 40, 300, 150, 5); gt(38, 22, 40, 300, 150, 8); gt(53, 11, 50, 330, 210, 9); gt(43, 28, 48, 330, 170, 4); gt(19, 29, 44, 320, 160, 6); gt(26, 39, 46, 320, 170, 7); gt(35, 38, 38, 260, 140, 11);
    const h = (x, y, w, hh, rp, o) => K.hut(S, x, y, w, hh, rp, Object.assign({ leaf: LV }, o));
    h(9, 14, 60, 74, TG); h(17, 14, 60, 74, TA, { to: 'correio_corujas' }); h(31, 10, 70, 82, TR, { to: 'casa_anciao' }); h(47, 13, 62, 76, TA); h(48, 29, 70, 82, TG, { to: 'pouso_copa' }); h(14, 29, 62, 74, TA, { to: 'oficina_asas' }); h(9, 28, 40, 54, TG); h(31, 39, 52, 68, TR); h(52, 30, 40, 56, TA);
    h(5, 24, 0 + 34, 46, TR, { back: 0 }); h(11, 17, 44, 58, TR, { back: 0 }); h(51, 16, 46, 60, TR, { back: 0 }); h(28, 41, 40, 52, TG, { back: 0 }); h(17, 32, 42, 56, TG, { back: 0 }); h(25, 26, 42, 56, TR, { back: 0 }); h(37, 26, 42, 56, TA, { back: 0 });
    K.icon(S, 4, 22, 'ninho'); K.icon(S, 56, 41, 'ninho'); K.icon(S, 13, 43, 'ninho');
    S.tall('town', 'tree', 31, 25, 1); for (const q of [[28, 22], [34, 22], [28, 27], [34, 27], [8, 16], [18, 17], [27, 14], [35, 14], [45, 16], [54, 16], [44, 32], [53, 31], [8, 32], [18, 32], [27, 42], [35, 42], [52, 43], [57, 43], [7, 24], [20, 43]]) K.leafPost(S, q[0], q[1]);
    const GL = [['#3a6a30', '#6a9a3c', '#b8d858', '#f0ffb0'], ['#8a5a18', '#c88a28', '#f0b840', '#ffe890']];
    K.string(S, 24.4 * T, 19.2 * T, 31 * T, 21 * T, 44, 6, GL, 'lamp'); K.string(S, 32 * T, 21 * T, 38 * T, 19 * T, 44, 6, GL, 'lamp'); K.string(S, 14 * T, 9.4 * T, 27 * T, 9 * T, 70, 9, GL, 'lamp'); K.string(S, 36 * T, 9 * T, 52 * T, 9.4 * T, 80, 11, GL, 'lamp');
    [[29, 23], [33, 23]].forEach((q) => S.obj('town', 'stall', q[0], q[1], 0, 'k')); K.cafe(S, 28, 25, '#54824c'); K.cafe(S, 34, 25, '#b87c50'); K.cafe(S, 45, 31, '#94763a');
    [[15, 12, 'crate'], [29, 14, 'barrel'], [50, 12, 'crate'], [44, 30, 'crate'], [14, 33, 'crate'], [12, 33, 'barrel'], [34, 40, 'barrel'], [54, 41, 'crate'], [29, 43, 'crate']].forEach((q) => S.obj('town', q[2], q[0], q[1]));
    [[8, 17], [44, 14], [36, 24], [26, 23], [46, 33], [11, 27], [34, 11], [28, 11], [15, 44], [18, 44], [17, 42], [14, 42], [49, 33], [51, 32], [30, 25], [32, 24]].forEach((q, i) => S.obj('town', 'flowers', q[0], q[1], i % 4, null));
    [[29, 42, 'S'], [55, 14, 'S'], [32, 27, 'S'], [51, 34, 'S'], [18, 42, 'S']].forEach((q) => S.obj('town', 'sign', q[0], q[1], 0, 'S'));
    K.laundry(S, 44.6 * T, 11.6 * T, 48 * T, 11.2 * T, 4); K.gato(S, 33.4 * T, 42.8 * T, '#e8dcc8'); S.obj('town', 'crate', 12, 33);
    S.seal();
    P0.forEach((q) => K.cerca(S, q[0], q[1], q[2], q[3]));
    [[1.5, 6, 16, 120, 9], [61, 6, 16, 110, 11], [1, 48, 18, 150, 12], [44, 50, 16, 130, 13], [61, 34, 14, 110, 14], [1, 36, 12, 90, 15], [23, 1, 14, 110, 16], [42, 1, 14, 120, 17]].forEach((q) => K.fol(S, q[0] * T, q[1] * T, q[2], q[3], q[4], 99999, LV));
    K.mataAbaixo(S, LF, '#5a9a98', 61);
    return S;
  };
})();
