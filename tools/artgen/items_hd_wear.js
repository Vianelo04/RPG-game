const { bend, shape, rod, ball, star, P, start, sym, both } = require('./hd_kit.js');

const cream = ['#5c4a50', '#a08c84', '#d0bea6', '#ece0c8', '#fffaec'];
const navy = ['#161a38', '#242e5c', '#38488a', '#5a70b8', '#98b0e4'];
const sand = ['#5a3a30', '#a07048', '#d0a068', '#ecc890', '#fff0c8'];
const oil = ['#5c3a18', '#a87820', '#dca830', '#f8d458', '#fff4ac'];
const snow = ['#3c5478', '#7098b8', '#a4c8dc', '#d4ecf4', '#ffffff'];
const AUR = ['#8cf4c4', '#94e4fa', '#c0b0ff', '#ffb4e4'];
const AURD = ['#38c0a0', '#3ca4d8', '#8068dc', '#cc60b8'];

function woodshield() {
  const { g, part } = start('common');
  const c = Array.from({ length: 28 }, (_, i) => [32 + Math.cos(i * Math.PI / 14) * 25, 32 + Math.sin(i * Math.PI / 14) * 25]);
  shape(part, c, P.iron, { bevel: 1.6 });
  shape(part, c.map(([x, y]) => [32 + (x - 32) * 0.82, 32 + (y - 32) * 0.82]), P.wood, { bevel: 0, paint: (a, s, x, y) => (x % 9 === 5 ? P.wood[0] : (x * 5 + Math.floor(y / 5) * 7) % 11 === 0 ? P.wood[1] : x % 9 === 6 ? P.wood[4] : P.wood[x < 32 ? 3 : 2]) });
  ball(part, 32, 32, 7.5, P.iron);
  for (const [x, y] of [[32, 9.5], [32, 54.5], [9.5, 32], [54.5, 32]]) ball(part, x, y, 1.6, P.gold, P.iron[0]);
  return g;
}

function ironshield() {
  const { g, part } = start('rare');
  const o = sym([[0, 6], [10, 9], [22, 8], [23, 26], [19, 42], [10, 53], [0, 59]]);
  shape(part, o, P.steel, { bevel: 2.4 });
  shape(part, sym([[0, 12], [9, 15], [17, 14], [17, 26], [14, 39], [8, 47], [0, 52]]), P.blue, { bevel: 1, base: 1 });
  shape(part, [[29, 13], [35, 13], [35, 51], [32, 53], [29, 51]], P.steel, { bevel: 1.2 });
  shape(part, [[15, 24], [49, 24], [49, 30], [15, 30]], P.steel, { bevel: 1.2 });
  ball(part, 32, 27, 4.4, P.gold);
  return g;
}

function towershield() {
  const { g, part } = start('superrare');
  shape(part, sym([[0, 2], [11, 4], [18, 9], [18, 56], [12, 61], [0, 62]]), P.iron, { bevel: 2.2 });
  shape(part, sym([[0, 8], [8, 9], [12, 12], [12, 53], [8, 56], [0, 56]]), P.violet, { bevel: 1, base: 1 });
  for (const y of [18, 43]) shape(part, [[13, y], [51, y], [51, y + 5], [13, y + 5]], P.iron, { bevel: 1.1 });
  for (const y of [20.5, 45.5]) for (const x of [18, 46]) ball(part, x, y, 1.3, P.gold, P.iron[0]);
  shape(part, sym([[0, 26], [7, 29], [7, 34], [0, 41]]), P.gold);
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

function leathervest() {
  const { g, part } = start('common');
  shape(part, sym([[4, 16], [10, 7], [16, 9], [15, 24], [18, 34], [16, 52], [3, 55]]), P.leather, { bevel: 1.8 });
  shape(part, [[29, 15], [35, 15], [35, 55], [29, 55]], cream, { bevel: 0, paint: (a, s, x, y) => (y % 7 < 2 ? P.leather[4] : cream[1]) });
  for (const y of [38, 46]) shape(part, [[15, y], [49, y], [49, y + 4], [15, y + 4]], P.leather, { bevel: 1, base: 1, paint: (a, s, x) => (Math.abs(x - 31.5) < 3 ? P.gold[3] : null) });
  both((m) => rod(part, m([[14, 13], [13, 32]]), 0.7, P.leather, { ink: null, paint: (t) => ((t * 7) % 1 < 0.5 ? P.leather[4] : P.leather[1]) }));
  return g;
}

function chainmail() {
  const { g, part } = start('common');
  const ring = (a, s, x, y, d) => (d < 1.2 ? null : (x + (y >> 1 & 1) * 2) % 4 === 0 ? P.iron[4] : (x + (y >> 1 & 1) * 2) % 4 === 2 && y % 2 ? P.iron[1] : P.iron[x < 33 ? 3 : 2]);
  both((m) => shape(part, m([[10, 9], [18, 11], [29, 28], [25, 36], [19, 35], [13, 24]]), P.iron, { bevel: 1.2, paint: ring }));
  shape(part, sym([[6, 9], [15, 9], [15, 30], [17, 54], [13, 51], [9, 56], [5, 52], [0, 57]]), P.iron, { bevel: 1.2, paint: ring });
  shape(part, sym([[0, 16], [7, 8], [11, 9], [6, 18], [0, 21]]), P.leather);
  shape(part, sym([[16, 36], [16, 40], [0, 41]]).concat(), P.leather, { bevel: 1, paint: (a, s, x) => (Math.abs(x - 31.5) < 2.6 ? P.gold[3] : null) });
  return g;
}

function plate() {
  const { g, part } = start('rare');
  both((m) => shape(part, m([[3, 42], [16, 40], [19, 55], [12, 60], [3, 56]]), P.steel, { bevel: 1.5 }));
  shape(part, sym([[6, 10], [14, 11], [18, 20], [16, 32], [13, 38], [0, 40]]), P.steel, { bevel: 2 });
  shape(part, [[31, 13], [33, 13], [33, 38], [31, 38]], P.steel, { bevel: 0, ink: null, paint: (a, s, x) => (x < 32 ? P.steel[4] : P.steel[1]) });
  shape(part, sym([[0, 37], [14, 36], [15, 42], [0, 43]]), P.leather, { bevel: 1, paint: (a, s, x) => (Math.abs(x - 31.5) < 3 ? P.gold[3] : null) });
  shape(part, sym([[0, 13], [6, 6], [10, 9], [6, 15], [0, 18]]), P.steel);
  both((m) => { ball(part, m([[21, 18]])[0][0], 18, 9, P.steel); shape(part, m([[14, 22], [29, 21], [28, 28], [18, 30]]), P.steel, { bevel: 1.4 }); });
  return g;
}

function hunter() {
  const { g, part } = start('rare');
  both((m) => shape(part, m([[10, 13], [17, 14], [22, 30], [16, 33], [11, 26]]), P.green, { bevel: 1.3 }));
  shape(part, sym([[5, 13], [13, 14], [13, 34], [18, 57], [8, 54], [0, 58]]), P.leather, { bevel: 1.6 });
  shape(part, sym([[0, 38], [14, 37], [15, 42], [0, 43]]), P.dark, { bevel: 1, paint: (a, s, x) => (Math.abs(x - 31.5) < 2.6 ? P.gold[3] : null) });
  rod(part, [[21, 18], [44, 38]], 2.2, P.green);
  for (const [x, y] of [[26, 21], [32, 26], [38, 31]]) shape(part, [[x - 1, y - 4], [x + 2, y - 3], [x + 1, y + 5], [x - 2, y + 4]], P.bone, { bevel: 0.8 });
  shape(part, [[16, 15], [18, 9], [22, 11], [24, 5], [28, 8], [32, 5], [36, 8], [40, 5], [42, 11], [46, 9], [48, 15], [43, 18], [41, 22], [37, 18], [32, 22], [27, 18], [23, 22], [21, 18]], P.bone, { bevel: 1.6 });
  return g;
}

function crystalarmor() {
  const { g, part } = start('superrare');
  const f = (x, y) => (x + y) % 17 < 6 ? 3 : (x - y + 64) % 19 < 7 ? 1 : 2;
  both((m) => {
    shape(part, m([[10, 20], [14, 8], [22, 2], [22, 12], [31, 8], [27, 19], [31, 25], [18, 28]]), P.blue, { bevel: 1.5 });
    shape(part, m([[2, 40], [14, 38], [18, 50], [8, 61]]), P.violet, { bevel: 1.5 });
  });
  shape(part, sym([[0, 14], [9, 9], [17, 17], [13, 34], [14, 40], [0, 46]]), P.blue, { bevel: 1.8, paint: (a, s, x, y, d) => (d > 1.8 ? P.blue[f(x, y)] : null) });
  shape(part, sym([[0, 18], [6, 25], [0, 34]]), P.violet, { bevel: 1.6, base: 3 });
  return g;
}

function crimsonarmor() {
  const { g, part } = start('superrare');
  both((m) => shape(part, m([[1, 42], [15, 39], [20, 58], [11, 55], [6, 61]]), P.red, { bevel: 1.5 }));
  shape(part, sym([[7, 9], [14, 12], [19, 21], [14, 33], [13, 41], [0, 42]]), P.red, { bevel: 2 });
  shape(part, sym([[0, 32], [15, 28], [14, 33], [0, 38]]), P.dark, { bevel: 1 });
  shape(part, sym([[0, 13], [4, 17], [3, 24], [0, 28]]), P.gold);
  shape(part, sym([[0, 38], [14, 37], [15, 43], [0, 44]]), P.dark, { bevel: 1, paint: (a, s, x) => (Math.abs(x - 31.5) < 3 ? P.gold[3] : null) });
  both((m) => {
    shape(part, m([[11, 11], ...bend([18, 9], [27, 9], [30, 1]), ...bend([30, 1], [32, 14], [28, 22]), [22, 24], [13, 20]]), P.red, { bevel: 1.6 });
    shape(part, m([[14, 22], [28, 23], [26, 31], [18, 30]]), P.dark, { bevel: 1.3 });
  });
  return g;
}

function dragonarmor() {
  const { g, part } = start('legendary');
  const sc = (a, s, x, y, d) => {
    if (d < 1.2) return null;
    const r = Math.floor(y / 5), u = ((x + (r % 2) * 3) % 6) - 2.5, v = y % 5;
    if (Math.abs(u) + v > 4.6) return snow[1];
    return v === 0 && Math.abs(u) < 1 ? snow[4] : x < 34 ? snow[3] : snow[2];
  };
  both((m) => shape(part, m([[4, 40], [15, 38], [19, 52], [13, 61], [5, 56]]), snow, { bevel: 1.3, paint: sc }));
  shape(part, sym([[6, 10], [14, 11], [18, 20], [15, 34], [14, 41], [0, 43]]), snow, { bevel: 1.5, paint: sc });
  shape(part, sym([[0, 15], [6, 12], [7, 26], [4, 38], [0, 40]]), P.gold, { bevel: 1, paint: (a, s, x, y) => (y % 5 === 0 ? P.gold[1] : null) });
  both((m) => {
    shape(part, m([[11, 13], [18, 9], [28, 14], [30, 25], [22, 28], [14, 24]]), snow, { bevel: 1.5, paint: sc });
    for (const [x, y, u, v] of [[16, 11, 20, 1], [23, 12, 30, 4]]) shape(part, m([[x, y], ...bend([x, y - 3], [x + 1, y - 7], [u, v]), ...bend([u, v], [u + 1, y - 3], [x + 6, y + 2])]), P.bone, { bevel: 1.1 });
  });
  ball(part, 32, 21, 3.4, P.blue);
  return g;
}

function auroraarmor() {
  const { g, part } = start('divine');
  both((m) => { for (const [x, y, z] of [[30, 3, 14], [31, 12, 20], [28, 22, 26]]) shape(part, m([[12, z - 4], ...bend([12, z - 4], [24, z - 5], [x, y]), ...bend([x, y], [x - 2, z + 4], [13, z + 5])]), P.pale, { bevel: 1.1 }); });
  shape(part, sym([[0, 40], [13, 38], [19, 57], [12, 55], [9, 61], [4, 56], [0, 61]]), P.teal, { bevel: 0, paint: (a, s, x, y) => { const k = Math.min(3, Math.max(0, Math.floor((y - 39 + Math.sin(x * 0.7) * 1.6) / 5.4))); return x < 32 ? AUR[k] : x % 6 < 2 ? AURD[k] : AUR[k]; } });
  shape(part, sym([[6, 10], [13, 11], [16, 20], [13, 33], [13, 40], [0, 42]]), P.pale, { bevel: 1.8 });
  shape(part, sym([[0, 36], [13, 34], [14, 40], [0, 42]]), P.gold, { bevel: 1.1 });
  shape(part, sym([[0, 13], [6, 7], [10, 10], [6, 17], [0, 21]]), P.gold, { bevel: 1.2 });
  shape(part, star(32, 26, 8, 3, 4), P.teal, { bevel: 1 });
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

function apron() {
  const { g, part } = start('common');
  both((m) => shape(part, m([[9, 10], [16, 12], [26, 30], [20, 35], [12, 25]]), cream, { bevel: 1.4 }));
  shape(part, sym([[5, 9], [13, 10], [14, 34], [16, 50], [0, 52]]), cream, { bevel: 1.5 });
  both((m) => rod(part, m([[5, 9], [8, 22]]), 1.4, P.leather));
  shape(part, sym([[9, 21], [9, 34], [14, 37], [14, 58], [0, 60]]), P.leather, { bevel: 1.5, paint: (a, s, x, y) => ([[24, 40], [38, 30], [36, 54]].some(([i, j]) => Math.hypot(x - i, (y - j) * 1.2) < 2.6) ? P.leather[0] : null) });
  shape(part, [[25, 41], [40, 41], [39, 50], [26, 50]], P.leather, { bevel: 1.1, base: 1 });
  rod(part, [[35, 44], [37, 35]], 1.2, P.wood);
  shape(part, [[33, 32], [41, 33], [41, 37], [33, 36]], P.iron, { bevel: 0.9 });
  return g;
}

function tunic() {
  const { g, part } = start('common');
  const t = ['#24402c', '#3c6440', '#5c8a50', '#86b068', '#bcd894'];
  both((m) => shape(part, m([[8, 14], [16, 16], [26, 38], [19, 41], [12, 30]]), t, { bevel: 1.4 }));
  shape(part, sym([[4, 14], [13, 15], [13, 34], [19, 57], [0, 59]]), t, { bevel: 1.6, paint: (a, s, x, y, d) => (y > 40 && d > 1.6 && Math.abs(x - 31.5) > 5 && (x + 1) % 7 === 0 ? t[1] : null) });
  shape(part, sym([[0, 35], [14, 34], [14, 39], [0, 40]]), P.leather, { bevel: 1, paint: (a, s, x) => (Math.abs(x - 31.5) < 2.6 ? P.gold[3] : null) });
  shape(part, [[39, 37], [48, 38], [47, 48], [38, 47]], P.leather, { bevel: 1.3 });
  shape(part, sym([[0, 27], [7, 22], [14, 19], [12, 10], [6, 5], [0, 4]]), P.wood, { bevel: 1.8 });
  shape(part, sym([[0, 20], [6, 16], [6, 11], [0, 8]]), P.dark, { bevel: 0, base: 0, ink: null });
  return g;
}

function magerobe() {
  const { g, part } = start('rare');
  const v = ['#241c50', '#3c348c', '#5a54bc', '#8484dc', '#c0c4fa'];
  both((m) => {
    shape(part, m([[7, 11], [14, 13], [30, 40], [21, 49], [11, 30]]), v, { bevel: 1.5 });
    rod(part, m([[29, 41], [22, 48]]), 1.6, P.gold);
  });
  shape(part, sym([[5, 10], [11, 12], [12, 30], [19, 60], [0, 61]]), v, { bevel: 1.6 });
  shape(part, sym([[0, 14], [4, 10], [4, 61], [0, 61]]), navy, { bevel: 0, base: 1 });
  part((a, s, x, y) => (y > 20 && y < 58 && (y % 9 < 5) && ['01010', '10101', '00100', '01110', '00100'][y % 9][x - 29] === '1' ? '#8ce8ff' : null));
  shape(part, sym([[0, 33], [13, 31], [13, 35], [0, 37]]), P.gold, { bevel: 1 });
  shape(part, sym([[0, 16], [8, 5], [13, 11], [5, 19], [0, 22]]), P.gold, { bevel: 1.3 });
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

function priestrobe() {
  const { g, part } = start('superrare');
  both((m) => {
    shape(part, m([[8, 10], [15, 12], [29, 37], [22, 45], [12, 30]]), P.pale, { bevel: 1.5 });
    rod(part, m([[28, 38], [23, 44]]), 1.4, P.gold);
  });
  shape(part, sym([[5, 9], [12, 11], [13, 34], [20, 60], [0, 61]]), P.pale, { bevel: 1.6, paint: (a, s, x, y, d) => (y > 55 ? P.gold[3] : null) });
  both((m) => shape(part, m([[3, 8], [9, 9], [7, 30], [9, 54], [5, 57], [2, 54]]), P.blue, { bevel: 1.1, paint: (a, s, x, y) => (y > 44 && y < 51 && (Math.abs(y - 47.5) < 1 || Math.abs(Math.abs(x - 31.5) - 5.5) < 1) ? P.gold[4] : null) }));
  rod(part, bend([24, 9], [32, 32], [40, 9]), 0.7, P.gold, { ink: null });
  shape(part, star(32, 24, 5.5, 2.2, 4), P.gold, { bevel: 1 });
  return g;
}

function noblecoat() {
  const { g, part } = start('superrare');
  const c = ['#1a2c34', '#285048', '#3c7864', '#64a484', '#a8dcb4'];
  shape(part, sym([[0, 10], [9, 10], [9, 44], [0, 44]]), cream, { bevel: 1, paint: (a, s, x, y) => (Math.abs(x - 31.5) < 1 && y % 6 < 2 ? P.gold[2] : null) });
  shape(part, [[29, 11], [35, 11], [38, 17], [34, 18], [36, 27], [32, 30], [28, 27], [30, 18], [26, 17]], P.pale, { bevel: 1 });
  both((m) => {
    shape(part, m([[10, 10], [17, 13], [25, 36], [18, 40], [13, 26]]), c, { bevel: 1.4 });
    shape(part, m([[17, 34], [25, 32], [26, 38], [19, 41]]), P.gold, { bevel: 1.1 });
    shape(part, m([[6, 9], [13, 10], [15, 32], [21, 59], [8, 61], [5, 40], [9, 28]]), c, { bevel: 1.5 });
    shape(part, m([[4, 9], [10, 5], [14, 12], [13, 24], [8, 28]]), P.gold, { bevel: 1.2, base: 1 });
    for (const y of [33, 40]) ball(part, m([[9.5, y]])[0][0], y, 1.3, P.gold, c[0]);
  });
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

function auroragown() {
  const { g, part } = start('divine');
  both((m) => shape(part, m([[8, 13], [14, 15], [30, 33], [31, 47], [22, 40], [12, 29]]), P.pale, { bevel: 0, paint: (a, s, x, y) => AUR[Math.min(3, Math.max(0, Math.floor((Math.abs(x - 32) - 8) / 6)))] }));
  shape(part, sym([[4, 12], [11, 12], [9, 28], [15, 40], [24, 60], [16, 57], [8, 62], [0, 58]]), P.teal, { bevel: 0, paint: (a, s, x, y, d) => {
    if (y < 29) return x < 28 ? '#ffffff' : x < 38 ? P.pale[3] : P.pale[2];
    const v = y - 29 + Math.sin(x * 0.42) * 3, k = Math.min(3, Math.max(0, Math.floor(v / 8)));
    return v % 8 < 1.4 && v > 2 ? '#ffffff' : (x + Math.floor(y / 9)) % 7 < 2 ? AURD[k] : AUR[k];
  } });
  shape(part, sym([[0, 28], [9, 26], [10, 30], [0, 33]]), P.gold, { bevel: 1 });
  shape(part, sym([[0, 17], [5, 10], [11, 11], [6, 19], [0, 23]]), P.gold, { bevel: 1.2 });
  ball(part, 32, 21, 2.8, P.teal);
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

function raincoat() {
  const { g, part } = start('rare');
  both((m) => {
    shape(part, m([[10, 18], [18, 21], [27, 42], [19, 46], [13, 34]]), oil, { bevel: 1.5 });
    shape(part, m([[18, 41], [26, 37], [28, 42], [20, 46]]), oil, { bevel: 1, base: 1 });
  });
  shape(part, sym([[0, 18], [13, 19], [15, 36], [19, 58], [0, 60]]), oil, { bevel: 1.7 });
  rod(part, [[32, 24], [32, 58]], 0.6, oil, { ink: null, paint: () => oil[1] });
  for (const y of [32, 41, 50]) { rod(part, [[28, y], [36, y]], 1, P.wood, { ink: oil[0] }); }
  shape(part, sym([[0, 27], [8, 25], [13, 18], [11, 8], [5, 3], [0, 2]]), oil, { bevel: 1.8 });
  shape(part, sym([[0, 22], [6, 18], [7, 12], [3, 7], [0, 6]]), navy, { bevel: 0, base: 0 });
  for (const [x, y] of [[8, 14], [55, 22], [12, 32], [52, 8]]) rod(part, [[x + 1, y - 2], [x, y + 2]], 0.7, P.blue, { ink: null });
  return g;
}

module.exports = {
  escudo_madeira: woodshield,
  escudo_ferro: ironshield,
  escudo_torre: towershield,
  egide_sagrada: holyaegis,
  escudo_firmamento: skyshield,
  escudo_vale: barnshield,
  couraca_couro: leathervest,
  cota_malha: chainmail,
  armadura_ferro: plate,
  gibao_cacador: hunter,
  armadura_cristal: crystalarmor,
  armadura_rubra: crimsonarmor,
  armadura_draconica: dragonarmor,
  armadura_aurora: auroraarmor,
  couraca_vale: farmerplate,
  roupa_aprendiz: apron,
  tunica_viajante: tunic,
  manto_mago: magerobe,
  capa_sombra: shadowcloak,
  veste_sacerdotal: priestrobe,
  sobretudo_nobre: noblecoat,
  manto_estelar: starmantle,
  veste_aurora: auroragown,
  manto_areia: poncho,
  manto_salina: raincoat
};
