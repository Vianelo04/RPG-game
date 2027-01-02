const { bend, shape, rod, ball, star, P, start, sym, both } = require('./hd_kit.js');

const cream = ['#5c4a50', '#a08c84', '#d0bea6', '#ece0c8', '#fffaec'];
const navy = ['#161a38', '#242e5c', '#38488a', '#5a70b8', '#98b0e4'];
const sand = ['#5a3a30', '#a07048', '#d0a068', '#ecc890', '#fff0c8'];
const AUR = ['#8cf4c4', '#94e4fa', '#c0b0ff', '#ffb4e4'];

function woodshield() {
  const { g, part } = start('common');
  const c = Array.from({ length: 28 }, (_, i) => [32 + Math.cos(i * Math.PI / 14) * 25, 32 + Math.sin(i * Math.PI / 14) * 25]);
  shape(part, c, P.iron, { bevel: 1.6 });
  shape(part, c.map(([x, y]) => [32 + (x - 32) * 0.82, 32 + (y - 32) * 0.82]), P.wood, { bevel: 0, paint: (a, s, x, y) => (x % 9 === 5 ? P.wood[0] : (x * 5 + Math.floor(y / 5) * 7) % 11 === 0 ? P.wood[1] : x % 9 === 6 ? P.wood[4] : P.wood[x < 32 ? 3 : 2]) });
  ball(part, 32, 32, 7.5, P.iron);
  for (const [x, y] of [[32, 9.5], [32, 54.5], [9.5, 32], [54.5, 32]]) ball(part, x, y, 1.6, P.gold, P.iron[0]);
  return g;
}

function holyaegis() {
  const { g, part } = start('legendary');
  for (let i = 0; i < 12; i++) {
    const t = i * Math.PI / 6 + Math.PI / 12, c = Math.cos(t), n = Math.sin(t), r = i % 2 ? 29 : 27;
    shape(part, [[32 + c * r, 32 + n * r], [32 - n * 5 + c * 15, 32 + c * 5 + n * 15], [32 + n * 5 + c * 15, 32 - c * 5 + n * 15]], P.gold, { bevel: 1.2, base: 3 });
  }
  ball(part, 32, 32, 20, P.gold);
  ball(part, 32, 32, 16, cream);
  shape(part, star(32, 32, 14, 4, 4), P.gold, { bevel: 1.2 });
  ball(part, 32, 32, 4, P.blue);
  return g;
}

function skyshield() {
  const { g, part } = start('divine');
  for (const m of [1, -1]) for (const [x, y, z] of [[29, 8, 20], [30, 18, 30], [28, 29, 40]]) shape(part, [[32 + m * 10, z - 6], ...bend([32 + m * 10, z - 6], [32 + m * 22, z - 8], [32 + m * x, y]), ...bend([32 + m * x, y], [32 + m * (x - 1), z + 4], [32 + m * 10, z + 8])], P.pale, { bevel: 1.2 });
  shape(part, sym([[0, 5], [8, 10], [17, 10], [17, 30], [12, 46], [0, 60]]), P.gold, { bevel: 2 });
  shape(part, sym([[0, 12], [7, 16], [12, 16], [12, 30], [8, 42], [0, 52]]), navy, { bevel: 0, paint: (a, s, x, y) => {
    const w = 38 + Math.sin(x * 0.5) * 3, k = Math.floor((y - w) / 3 + 2);
    if (k >= 0 && k < 4) return AUR[k];
    return (x * 7 + y * 13) % 29 === 0 ? '#ffffff' : y < 26 ? navy[1] : navy[2];
  } });
  shape(part, star(32, 25, 8, 2.8, 4), P.pale, { bevel: 1 });
  return g;
}

function barnshield() {
  const { g, part } = start('superrare');
  shape(part, [[9, 9], [54, 6], [56, 50], [44, 57], [12, 55]], P.wood, { bevel: 1.5, paint: (a, s, x, y) => ((x + Math.floor(y / 24)) % 11 === 9 ? P.wood[0] : (x + Math.floor(y / 24)) % 11 === 10 ? P.wood[4] : (x * 3 + Math.floor(y / 6) * 5) % 13 === 0 ? P.wood[1] : null) });
  rod(part, [[13, 50], [51, 13]], 3.2, P.wood, { dim: 1 });
  for (const y of [15, 45]) shape(part, [[7, y], [40, y - 1], [44, y + 2], [40, y + 5], [7, y + 6]], P.iron, { bevel: 1.2 });
  for (const y of [18, 48]) for (const x of [12, 24, 36]) ball(part, x, y, 1.4, P.dark, P.iron[0]);
  shape(part, bend([42, 26], [54, 26], [53, 38]).concat(bend([53, 38], [46, 44], [40, 36])), P.green, { bevel: 1.2 });
  rod(part, [[41, 41], [50, 30]], 0.6, P.green, { ink: null, paint: () => P.green[4] });
  return g;
}

function farmerplate() {
  const { g, part } = start('rare');
  shape(part, sym([[5, 11], [13, 9], [17, 16], [14, 32], [17, 54], [0, 57]]), P.leather, { bevel: 1.7 });
  shape(part, [[18, 16], [33, 14], [35, 33], [27, 40], [19, 33]], P.iron, { bevel: 1.7 });
  shape(part, [[36, 25], [46, 23], [47, 39], [38, 42]], P.iron, { bevel: 1.5, base: 1 });
  shape(part, [[23, 43], [40, 45], [38, 53], [25, 52]], ['#4e2222', '#7c3a26', '#a8562e', '#cc8048', '#e8b080'], { bevel: 1.3 });
  for (const [x, y] of [[21, 19], [30, 18], [31, 31], [39, 28], [44, 37], [26, 46], [36, 48]]) ball(part, x, y, 1.1, P.bone, P.iron[0]);
  rod(part, [[46, 10], [39, 24]], 2, P.leather, { dim: 1 });
  shape(part, [[9, 12], [18, 6], [23, 11], [20, 22], [10, 24]], P.iron, { bevel: 1.7 });
  rod(part, [[14, 16], [14, 16.1]], 1, P.iron, { ink: null, paint: () => P.iron[1] });
  return g;
}

function shadowcloak() {
  const { g, part } = start('rare');
  const k = ['#120e20', '#221c38', '#342c54', '#4e4478', '#7c70ac'];
  shape(part, [[32, 3], [41, 7], [46, 17], [47, 24], [56, 36], [58, 56], [53, 52], [49, 60], [43, 54], [38, 61], [32, 55], [26, 61], [21, 54], [15, 60], [11, 52], [6, 56], [8, 36], [17, 24], [18, 17], [23, 7]], k, { bevel: 1.8, paint: (a, s, x, y, d) => (y > 30 && d > 2 && (x + Math.floor(y / 12)) % 8 === 0 ? k[1] : null) });
  shape(part, sym([[0, 8], [6, 11], [9, 19], [6, 27], [0, 30]]), ['#080610', '#080610', '#100c1c', '#100c1c', '#181228'], { bevel: 1, ink: k[4] });
  for (const x of [28, 36]) shape(part, [[x - 2, 18], [x + 2, 18], [x + 1, 20.5], [x - 1, 20.5]], P.violet, { bevel: 0, base: 4, ink: null });
  ball(part, 32, 32, 2.8, P.violet);
  return g;
}

function starmantle() {
  const { g, part } = start('legendary');
  shape(part, [[32, 12], [46, 13], [53, 28], [60, 56], [48, 61], [32, 57], [16, 61], [4, 56], [11, 28], [18, 13]], navy, { bevel: 1.5, base: 1, paint: (a, s, x, y, d) => (d > 1.6 && y > 53 ? null : (x * 11 + y * 17) % 41 === 0 ? '#ffffff' : (x * 5 + y * 7) % 53 === 0 ? P.gold[4] : null) });
  const pts = [[16, 46], [22, 34], [30, 40], [40, 30], [47, 39], [44, 51]];
  rod(part, pts, 0.55, P.gold, { ink: null, paint: () => navy[4] });
  for (const [x, y] of pts) shape(part, star(x + 0.5, y + 0.5, 3.4, 1.1, 4), P.gold, { bevel: 0, base: 4, ink: null });
  both((m) => shape(part, m([[0, 16], [6, 10], [10, 1], [18, 5], [17, 17], [7, 23], [0, 22]]), P.gold, { bevel: 1.6 }));
  ball(part, 32, 21, 4.2, P.violet);
  return g;
}

function poncho() {
  const { g, part } = start('rare');
  const st = [P.red[2], sand[4], P.teal[2], sand[4], P.red[2]];
  shape(part, [[32, 13], [44, 16], [61, 42], [50, 47], [41, 54], [32, 61], [23, 54], [14, 47], [3, 42], [20, 16]], sand, { bevel: 1.6, paint: (a, s, x, y, d) => { const k = y + Math.abs(x - 31.5) * 0.75 - 40; return k >= 0 && k < 10 ? st[Math.floor(k / 2)] : null; } });
  part((a, s, x, y) => { const k = Math.abs(x - 31.5) * 0.75 + y; return k > 61 && k < 66 && x % 3 === 0 && Math.abs(x - 31.5) < 26 ? sand[4] : null; }, null);
  shape(part, [[19, 14], [24, 7], [32, 5], [41, 7], [46, 14], [42, 22], [32, 26], [22, 22]], P.teal, { bevel: 1.6, paint: (a, s, x, y) => ((x + y * 2) % 11 < 2 ? P.teal[1] : null) });
  shape(part, [[26, 11], [32, 9], [38, 11], [36, 15], [28, 15]], P.dark, { bevel: 0, base: 0 });
  shape(part, [[39, 20], [45, 19], [48, 36], [44, 39], [41, 34]], P.teal, { bevel: 1.3 });
  return g;
}

module.exports = {
  escudo_madeira: woodshield,
  egide_sagrada: holyaegis,
  escudo_firmamento: skyshield,
  escudo_vale: barnshield,
  couraca_vale: farmerplate,
  capa_sombra: shadowcloak,
  manto_estelar: starmantle,
  manto_areia: poncho
};
