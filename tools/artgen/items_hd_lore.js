const { bend, shape, rod, ball, star, P, start, sym, both, hoop, leaf, flask, round, cord, AUR } = require('./hd_kit.js');

const paper = ['#7a5a44', '#b89468', '#dcc090', '#f0dcb0', '#fff6d8'];
const mark = '#6a4a3c';
const snow = ['#3c5478', '#7098b8', '#a4c8dc', '#d4ecf4', '#ffffff'];
const pink = ['#6c2050', '#b04888', '#e880b8', '#ffb8dc', '#fff0fa'];
const bolt = ['#8c5c10', '#d89820', '#f8d038', '#ffec78', '#fffcd8'];
const lines = (part, x0, x1, ys, col = mark) => part((a, s, x, y) => (ys.includes(y) && x >= x0 && x <= x1 - (y * 7) % 9 && (x * 3 + y) % 11 !== 0 ? col : null));
const spark = (part, x, y, r, pal = P.pale) => shape(part, star(x + 0.5, y + 0.5, r, r * 0.3, 4), pal, { bevel: 0, base: 4, ink: null });
const bar = (part, x0, y0, x1, y1, pal, o) => shape(part, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], pal, { bevel: 1.2, ...o });

function plumeart(part, pal, o = {}) {
  const c = bend([12, 60], [18, 30], [54, 5], 16);
  shape(part, [...bend([19, 46], [6, 20], [54, 4]), ...bend([54, 4], [58, 36], [22, 47])], pal, { bevel: 1.6, paint: (a, s, x, y, d) => {
    if (o.eye && Math.hypot(x - 44, y - 15) < 5) return Math.hypot(x - 44, y - 15) < 2.6 ? o.eye[1] : o.eye[0];
    return d > 1.6 && (x + y * 2) % 9 === 0 ? pal[1] : null;
  } });
  rod(part, c, (t) => 1.6 - t * 0.9, o.quill || P.bone, { ink: null, paint: () => (o.quill || P.bone)[4] });
  rod(part, c.slice(0, 5), 1.4, o.quill || P.bone);
}

function phoenixfeather() {
  const { g, part } = start('rare');
  for (const [x, y, u, v] of [[24, 40, 6, 26], [30, 30, 16, 9], [36, 22, 32, 1], [28, 44, 48, 50], [36, 36, 58, 34]]) leaf(part, x, y, u, v, 7, P.fire, { sag: 0.5 });
  plumeart(part, P.fire, { eye: [P.fire[4], P.red[1]], quill: P.gold });
  return g;
}

function griffinfeather() {
  const { g, part } = start('rare');
  plumeart(part, P.wood);
  part((a, s, x, y) => { const k = a - 40; return k > 8 && k < 70 && k % 18 < 5 && Math.abs(s + 2) < 9 && g[y][x] !== null && [P.wood[2], P.wood[3], P.wood[1]].includes(g[y][x]) ? P.bone[3] : null; });
  hoop(part, 14, 55, 6, 2.2, P.gold);
  return g;
}

function auroratear() {
  const { g, part } = start('legendary');
  shape(part, [[32, 2], ...bend([32, 2], [35, 20], [48, 34]), ...bend([49, 36], [56, 61], [32, 61]), ...bend([32, 61], [8, 61], [15, 36]), ...bend([16, 34], [29, 20], [32, 2])], P.teal, { bevel: 0, paint: (a, s, x, y, d) => (d < 1.6 && x + y < 66 ? '#ffffff' : AUR[Math.max(0, Math.min(3, Math.floor((y - 10 + Math.sin(x * 0.35) * 4) / 13)))]) });
  rod(part, bend([21, 40], [20, 50], [28, 55]), 1.2, P.pale, { ink: null, paint: () => '#ffffff' });
  spark(part, 32, 38, 7);
  return g;
}

function talentgem() {
  const { g, part } = start('superrare');
  shape(part, star(32, 32, 28, 17, 6), pink, { bevel: 0, paint: (a, s, x, y, d) => { const k = Math.floor((Math.atan2(y - 31.5, x - 31.5) + Math.PI) / (Math.PI / 6)); return d < 1.2 ? pink[4] : pink[[2, 4, 3, 4, 2, 3, 1, 2, 1, 2, 1, 2][k % 12]]; } });
  shape(part, round(32, 32, 10, 10, 6), pink, { bevel: 1.6, base: 3 });
  return g;
}

function potentialgem() {
  const { g, part } = start('superrare');
  shape(part, [[18, 10], [46, 10], [60, 25], [32, 59], [4, 25]], P.blue, { bevel: 0, paint: (a, s, x, y) => {
    if (y < 25) return x < 18 - (y - 10) * 0.2 ? P.blue[3] : x < 31.5 - Math.abs(y - 17) * 0.5 ? P.blue[4] : x < 45 ? P.blue[3] : P.blue[2];
    const k = (59 - y) / 34; return x < 31.5 - 13 * k ? P.blue[2] : x < 31.5 + 1 ? P.blue[3] : x < 31.5 + 13 * k ? P.blue[2] : P.blue[1];
  } });
  rod(part, [[5, 25], [59, 25]], 0.6, P.blue, { ink: null, paint: () => P.blue[4] });
  shape(part, [[32, 26], [41, 36], [35.5, 36], [35.5, 46], [28.5, 46], [28.5, 36], [23, 36]], P.gold, { bevel: 1 });
  return g;
}

function shootingstar() {
  const { g, part } = start('divine');
  AUR.forEach((c, i) => rod(part, bend([42 - i * 3, 24 + i * 3], [24 - i * 2, 30 + i * 4], [3 + i * 5, 43 + i * 5]), (t) => 4 - t * 3.4, P.pale, { ink: '#28506c', paint: (t, q) => (q > 0.4 ? '#ffffff' : c) }));
  shape(part, star(43, 21, 19, 8, 5, -1.2), P.gold, { bevel: 2.2, base: 3 });
  spark(part, 13, 14, 3); spark(part, 55, 52, 3);
  return g;
}

function blackpearl() {
  const { g, part } = start('superrare');
  const shell = ['#4c3854', '#84688c', '#b898b8', '#e0c8dc', '#fff4fc'];
  shape(part, [[7, 32], ...bend([7, 32], [4, 6], [18, 10]), ...bend([18, 10], [24, 0], [32, 7]), ...bend([32, 7], [40, 0], [46, 10]), ...bend([46, 10], [60, 6], [57, 32])], shell, { bevel: 1.8, paint: (a, s, x, y, d) => { const t = Math.atan2(y - 42, x - 31.5); return d > 2 && (((t * 5) % 1) + 1) % 1 < 0.18 ? shell[1] : null; } });
  shape(part, [[6, 36], [58, 36], ...bend([57, 40], [50, 60], [32, 60]), ...bend([32, 60], [14, 60], [7, 40])], shell, { bevel: 1.8, base: 1 });
  shape(part, round(32, 38, 24, 6), pink, { bevel: 1, base: 3 });
  ball(part, 32, 32, 11, P.dark);
  return g;
}

function oldsap() {
  const { g, part } = start('superrare');
  shape(part, [[4, 2], [60, 2], [57, 13], [46, 12], [40, 18], [24, 17], [18, 12], [7, 14]], P.wood, { bevel: 1.8, paint: (a, s, x, y, d) => (d > 2 && (x + y * 3) % 10 === 0 ? P.wood[0] : null) });
  shape(part, [[25, 13], [39, 13], ...bend([39, 13], [36, 28], [45, 38]), ...bend([46, 40], [52, 61], [32, 61]), ...bend([32, 61], [12, 61], [18, 40]), ...bend([19, 38], [28, 28], [25, 13])], P.green, { bevel: 2, base: 3 });
  rod(part, bend([24, 42], [22, 50], [28, 54]), 1.2, P.green, { ink: null, paint: () => P.green[4] });
  leaf(part, 47, 12, 59, 28, 5, P.green);
  return g;
}

function liveamber() {
  const { g, part } = start('superrare');
  shape(part, [[24, 5], [42, 7], [55, 20], [57, 40], [44, 57], [23, 59], [8, 45], [9, 22]], P.amber, { bevel: 2.4, base: 3, paint: (a, s, x, y, d) => (Math.hypot(x - 32, y - 40) < 9 ? P.amber[4] : d > 3 && Math.hypot(x - 32, y - 40) > 17 ? P.amber[2] : null) });
  both((m) => leaf(part, m([[1, 27]])[0][0], 27, m([[13, 37]])[0][0], 37, 5, P.pale, { ink: P.amber[0] }));
  shape(part, round(32, 40, 4.6, 8), bolt, { bevel: 0, base: 4, ink: P.amber[0] });
  shape(part, round(32, 28, 4.4, 5), P.dark, { bevel: 1, ink: P.dark[0] });
  both((m) => rod(part, m([[2, 24], [7, 17]]), 0.6, P.dark, { ink: null, paint: () => P.dark[0] }));
  rod(part, [[15, 20], [20, 13]], 1.1, P.amber, { ink: null, paint: () => '#ffffff' });
  return g;
}

function lamptear() {
  const { g, part } = start('superrare');
  hoop(part, 32, 14, 9, 3, P.gold);
  shape(part, [[23, 20], [41, 20], [54, 36], [32, 62], [10, 36]], P.steel, { bevel: 0, paint: (a, s, x, y) => {
    const k = y < 36 ? (y - 20) / 16 : (62 - y) / 26, q = (x - 31.5) / (y < 36 ? 9 + 13 * k : 22 * k || 1);
    return y < 36 ? P.steel[q < -0.45 ? 4 : q < 0.4 ? 3 : 2] : P.steel[q < -0.45 ? 3 : q < 0.1 ? 4 : q < 0.5 ? 2 : 1];
  } });
  shape(part, [[25, 19], [39, 19], [40, 24], [24, 24]], P.gold);
  spark(part, 32, 38, 6, P.amber);
  return g;
}

function ore() {
  const { g, part } = start('common');
  shape(part, [[10, 34], [19, 17], [34, 9], [48, 17], [57, 36], [52, 52], [32, 58], [13, 53]], ['#2c2630', '#4c444e', '#6e6468', '#968a88', '#c4b8b0'], { bevel: 2.6 });
  shape(part, [[19, 17], [34, 9], [37, 24], [25, 31]], ['#2c2630', '#4c444e', '#8a7e7e', '#a89c98', '#d4c8bc'], { bevel: 1, base: 3, ink: '#4c444e' });
  for (const [x, y, r] of [[25, 38, 5], [42, 30, 6], [38, 47, 4.4], [18, 46, 3]]) shape(part, round(x, y, r, r * 0.8, 6), P.gold, { bevel: 1.2, base: 3 });
  return g;
}

function ingot() {
  const { g, part } = start('rare');
  const one = (x, y) => {
    shape(part, [[x + 8, y], [x + 32, y], [x + 40, y + 17], [x, y + 17]], P.steel, { bevel: 1.6 });
    shape(part, [[x + 8, y], [x + 32, y], [x + 34, y + 6], [x + 6, y + 6]], P.steel, { bevel: 0, base: 4 });
  };
  one(1, 40); one(23, 40); one(12, 21);
  shape(part, star(32, 33, 5.5, 2.4, 4), P.blue, { bevel: 0.8 });
  spark(part, 47, 14, 5); spark(part, 13, 28, 3);
  return g;
}

function starcore() {
  const { g, part } = start('superrare');
  const rk = ['#2c2440', '#4c4064', '#706088', '#9c8cb0', '#d0c4dc'];
  shape(part, [[14, 14], [30, 5], [48, 10], [59, 27], [55, 46], [40, 59], [20, 56], [6, 41], [6, 25]], rk, { bevel: 2.4 });
  shape(part, star(32, 32, 22, 13, 7, 0.3), P.blue, { bevel: 0, paint: (a, s, x, y) => { const r = Math.hypot(x - 31.5, y - 31.5); return r < 5 ? '#ffffff' : r < 9 ? P.blue[4] : r < 14 ? P.blue[3] : P.blue[2]; } });
  for (const [x, y] of [[17, 22], [47, 45], [22, 48]]) ball(part, x, y, 1.8, rk, rk[0]);
  spark(part, 32, 32, 10);
  return g;
}

function warbanner() {
  const { g, part } = start('superrare');
  rod(part, [[14, 8], [14, 62]], 2, P.wood);
  shape(part, [[14, 0], [19, 7], [14, 12], [9, 7]], P.gold);
  shape(part, [[16, 11], ...bend([16, 11], [32, 5], [40, 12]), ...bend([40, 12], [50, 18], [61, 12]), [54, 27], [60, 43], ...bend([60, 43], [48, 48], [38, 42]), ...bend([38, 42], [28, 36], [16, 43])], P.red, { bevel: 1.7 });
  shape(part, star(35, 26, 10, 4, 4), P.gold, { bevel: 1.1 });
  return g;
}

function aegisscroll() {
  const { g, part } = start('superrare');
  bar(part, 14, 11, 50, 52, paper);
  for (const y of [11, 53]) { rod(part, [[11, y], [53, y]], 4.4, paper); ball(part, 7, y, 3.4, P.gold); ball(part, 57, y, 3.4, P.gold); }
  shape(part, sym([[0, 19], [11, 21], [11, 32], [7, 41], [0, 46]]), P.blue, { bevel: 1.8 });
  shape(part, star(32, 31, 7, 2.8, 4), P.gold, { bevel: 1 });
  return g;
}

function galescroll() {
  const { g, part } = start('rare');
  shape(part, [...bend([12, 16], [34, 6], [54, 15]), ...bend([50, 28], [44, 40], [56, 51]), ...bend([56, 53], [34, 46], [14, 56]), ...bend([14, 54], [22, 36], [12, 18])], paper, { bevel: 1.6 });
  rod(part, bend([9, 18], [32, 6], [56, 15]), 3.4, paper); rod(part, bend([10, 57], [32, 46], [58, 53]), 3.4, paper);
  for (const p of [[...bend([21, 28], [34, 28], [42, 24]), ...bend([42, 24], [46, 18], [39, 18])], [...bend([20, 34], [36, 36], [46, 32]), ...bend([46, 32], [51, 27], [45, 26])], [...bend([22, 40], [32, 42], [38, 40]), ...bend([38, 40], [44, 42], [38, 45])]]) rod(part, p, 1.4, P.teal, { ink: null, dim: 1 });
  return g;
}

function luckycoin() {
  const { g, part } = start('rare');
  shape(part, round(35, 34, 24, 25, 30), P.gold, { bevel: 1.4, base: 1 });
  shape(part, round(30, 32, 24, 25, 30), P.gold, { bevel: 2 });
  shape(part, round(30, 32, 18, 19, 30), P.gold, { bevel: 1, ink: P.gold[1] });
  rod(part, [...bend([22, 23], [20, 42], [30, 42]), ...bend([30, 42], [40, 42], [38, 23])], 2.8, P.pale, { ink: P.gold[0] });
  return g;
}

function merchantbag() {
  const { g, part } = start('superrare');
  shape(part, [[24, 19], ...bend([24, 19], [2, 34], [8, 53]), [16, 60], [48, 60], ...bend([56, 53], [62, 34], [40, 19])], P.violet, { bevel: 2.2 });
  shape(part, [[20, 5], [27, 9], [32, 4], [37, 9], [44, 5], [41, 19], [23, 19]], P.violet, { bevel: 1.6 });
  rod(part, [[22, 19], [42, 19]], 2, P.gold);
  shape(part, round(32, 40, 10, 10, 20), P.gold, { bevel: 1.5 });
  rod(part, [[32, 35], [32, 45]], 1.1, P.gold, { ink: null, paint: () => P.gold[0] });
  for (const [x, y] of [[8, 57], [55, 58], [49, 62]]) shape(part, round(x, y, 5, 3.6, 12), P.gold, { bevel: 1.1 });
  return g;
}

function tome(tier, pal, deco) {
  const { g, part } = start(tier);
  shape(part, [[12, 9], [50, 5], [57, 10], [57, 54], [19, 60], [12, 55]], pal, { bevel: 1.4, base: 1 });
  shape(part, [[19, 14], [54, 10], [54, 50], [19, 56]], paper, { bevel: 0, paint: (a, s, x, y) => (x > 50 || y > 50 ? ((x + y) % 2 ? paper[2] : paper[4]) : null) });
  shape(part, [[10, 8], [48, 4], [48, 48], [10, 55]], pal, { bevel: 2 });
  shape(part, [[10, 8], [16, 7.4], [16, 54], [10, 55]], pal, { bevel: 1, base: 1 });
  deco(part);
  return g;
}
const wisdom = () => tome('rare', P.blue, (p) => { shape(p, [[31, 14], [35, 25], [45, 27], [37, 33], [39, 44], [31, 37], [23, 45], [25, 34], [18, 29], [28, 26]], P.gold, { bevel: 1.3 }); });
const ancestral = () => tome('superrare', ['#3a2030', '#5c3440', '#84504c', '#ac7860', '#dcb088'], (p) => {
  for (const [x, y] of [[44, 9], [44, 44], [19, 12], [19, 48]]) shape(p, [[x - 4, y - 3], [x + 4, y - 4], [x + 4, y + 4], [x - 4, y + 5]], P.iron, { bevel: 1 });
  shape(p, [...bend([20, 29], [31, 14], [43, 26]), ...bend([43, 26], [32, 42], [20, 29])], P.bone, { bevel: 1.2, base: 3 });
  ball(p, 31.5, 28, 5, P.violet);
  bar(p, 44, 24, 58, 31, P.iron); ball(p, 55, 27.5, 2, P.gold);
});
const thesis = () => {
  const { g, part } = start('rare');
  shape(part, [[17, 8], [55, 11], [52, 60], [13, 56]], paper, { bevel: 1.2, base: 1 });
  shape(part, [[11, 6], [50, 6], [50, 56], [11, 56]], paper, { bevel: 1.5, base: 3 });
  lines(part, 17, 46, [12, 13]); lines(part, 17, 45, [18, 22, 26, 30, 34, 50]);
  shape(part, [[14, 40], [47, 32], [49, 41], [16, 49]], P.red, { bevel: 1.2, paint: (a, s, x, y, d) => (d > 1.4 && (x * 3 + y) % 7 < 3 && (y + Math.floor(x / 4)) % 9 > 3 ? paper[4] : null) });
  rod(part, [[45, 3], [45, 13]], 1.3, P.iron);
  return g;
};
const herobook = () => tome('rare', P.wood, (p) => {
  shape(p, [[31, 12], [35, 17], [34, 33], [28, 33], [27, 17]], P.steel, { bevel: 1.2 });
  rod(p, [[24, 34], [38, 32.5]], 1.4, P.gold); rod(p, [[31, 34], [31, 41]], 1.4, P.wood);
  rod(p, [[56, 16], [42, 58]], 2, bolt); shape(p, [[43.6, 57], [40, 63], [40.4, 56]], P.dark, { bevel: 0.5 });
});

function tent() {
  const { g, part } = start('common');
  shape(part, [[24, 9], [40, 9], [60, 53], [38, 57]], P.fire, { bevel: 1.5, base: 1 });
  shape(part, [[24, 9], [41, 57], [4, 57]], ['#5c2418', '#a04c28', '#d47c3c', '#f0ac64', '#ffe0ac'], { bevel: 1.8, paint: (a, s, x, y, d) => (d > 1.8 && Math.floor((x - 24) / ((y - 4) * 0.16)) % 2 === 0 ? cord[4] : null) });
  shape(part, [[24, 22], [32, 57], [15, 57]], P.dark, { bevel: 0, base: 0 });
  shape(part, [[24, 22], [21, 40], [12, 57], [16, 57]], cord, { bevel: 1 });
  rod(part, [[24, 9], [22, 3]], 1.2, P.wood); rod(part, [[40, 9], [43, 3]], 1.2, P.wood);
  return g;
}

function brokenlocket() {
  const { g, part } = start('rare');
  rod(part, bend([14, 2], [14, 14], [26, 17]), 1.3, P.iron, { paint: (t) => ((t * 6) % 1 < 0.4 ? P.iron[1] : null) });
  rod(part, bend([54, 5], [58, 16], [50, 22]), 1.3, P.iron, { paint: (t) => ((t * 5) % 1 < 0.4 ? P.iron[1] : null) });
  const crack = [[30, 15], [25, 26], [32, 34], [25, 44], [29, 56]];
  shape(part, [...crack, ...bend([26, 57], [5, 52], [7, 34]), ...bend([7, 34], [10, 18], [30, 15])], P.gold, { bevel: 2.2, paint: (a, s, x, y, d) => (d > 4 ? P.teal[y < 32 ? 3 : 2] : null) });
  shape(part, [...crack.map(([x, y]) => [x + 7, y + 5]), ...bend([38, 62], [58, 56], [59, 40]), ...bend([59, 38], [54, 20], [37, 20])], P.gold, { bevel: 2.2, paint: (a, s, x, y, d) => (d > 4 ? P.violet[y < 38 ? 3 : 2] : null) });
  return g;
}

function crystalbit(tier, pal, deco) {
  const { g, part } = start(tier);
  deco(part, pal);
  return g;
}
const prism = (part, x, y, u, v, w, pal) => {
  const L = Math.hypot(u - x, v - y), dx = (u - x) / L, dy = (v - y) / L, nx = -dy * w, ny = dx * w, k = L * 0.72;
  const A = [x + dx * k, y + dy * k];
  shape(part, [[x + nx * 0.8, y + ny * 0.8], [A[0] + nx, A[1] + ny], [u, v], [A[0] - nx, A[1] - ny], [x - nx * 0.8, y - ny * 0.8]], pal, { bevel: 0, paint: (a, s, X, Y) => {
    const q = ((X + 0.5 - x) * -dy + (Y + 0.5 - y) * dx) / w, t = ((X + 0.5 - x) * dx + (Y + 0.5 - y) * dy) / L;
    return pal[t > 0.72 ? (q < 0 ? 4 : 2) : q < -0.35 ? 3 : q < 0.35 ? (t > 0.4 ? 4 : 3) : 1];
  } });
};
const shardaurora = () => crystalbit('rare', P.teal, (p, c) => { prism(p, 26, 54, 13, 24, 6, P.violet); prism(p, 38, 55, 52, 28, 6, pink); prism(p, 32, 60, 33, 3, 9, c); });
const shardsalina = () => crystalbit('rare', P.blue, (p, c) => { prism(p, 28, 52, 40, 4, 9, c); const w = bend([4, 50], [14, 38], [24, 48]).concat(bend([24, 48], [32, 56], [40, 46]), bend([40, 46], [50, 38], [60, 48])); shape(p, [...w, [58, 60], [6, 60]], P.teal, { bevel: 1.8 }); for (const [x, y] of [[13, 30], [51, 28], [54, 36]]) ball(p, x, y, 2, P.blue); });
const shardvale = () => crystalbit('rare', P.green, (p, c) => { shape(p, [[6, 52], [18, 44], [30, 48], [46, 43], [58, 52], [52, 61], [12, 61]], ['#30202a', '#584048', '#806060', '#a88878', '#d8b8a0'], { bevel: 2 }); prism(p, 25, 49, 16, 16, 7, c); prism(p, 39, 50, 46, 9, 8, c); rod(p, [[18, 52], [26, 55], [34, 52], [44, 56]], 1, P.fire, { ink: null, dim: 1 }); });
const shardamber = () => crystalbit('rare', P.amber, (p, c) => { for (const [x, y, u, v] of [[32, 56, 5, 40], [32, 56, 59, 40], [30, 58, 10, 54], [34, 58, 54, 54]]) leaf(p, x, y, u, v, 6, P.wood); prism(p, 32, 57, 26, 6, 10, c); });
const echo = () => crystalbit('rare', P.violet, (p, c) => { for (const r of [29, 22]) for (const m of [0, Math.PI]) p((a, s, x, y) => { const X = x - 31.5, Y = y - 31.5, d = Math.hypot(X, Y), t = Math.abs(Math.atan2(Y, m ? -X : X)); return Math.abs(d - r) < 1 && t < 0.7 ? P.violet[4] : null; }, P.violet[1]); prism(p, 32, 32, 32, 3, 10, c); prism(p, 32, 32, 32, 61, 10, c); });

function fortresskey() {
  const { g, part } = start('rare');
  for (const [x, y] of [[21, 11], [11, 21], [22, 22]]) hoop(part, x, y, 9, 3.6, P.iron);
  rod(part, [[24, 24], [53, 53]], 2.8, P.iron);
  for (const [x, y] of [[42, 42], [51, 51]]) rod(part, [[x + 2, y - 2], [x + 8, y - 8]], 2.2, P.iron);
  shape(part, [[17, 17], [22, 13], [27, 18], [26, 25], [19, 24]], P.red, { bevel: 1.4 });
  return g;
}

function kingdommap() {
  const { g, part } = start('rare');
  for (let i = 0; i < 4; i++) { const x = 4 + i * 14, d = i % 2 ? 4 : 0, e = i % 2 ? 0 : 4; shape(part, [[x, 11 + d], [x + 14, 11 + e], [x + 14, 53 + e], [x, 53 + d]], paper, { bevel: 1, base: i % 2 ? 2 : 3, ink: P.wood[0] }); }
  shape(part, [[10, 22], [22, 19], [28, 26], [22, 34], [11, 32]], P.green, { bevel: 1, ink: P.green[1] });
  shape(part, [[38, 40], [52, 37], [56, 48], [42, 51]], P.blue, { bevel: 1, ink: P.blue[1] });
  shape(part, [[38, 28], [43, 18], [48, 28]], P.iron, { bevel: 1 });
  rod(part, [[15, 47], [21, 43], [29, 44], [34, 36], [42, 33]], 0.9, P.red, { ink: null, paint: (t) => ((t * 9) % 1 < 0.6 ? P.red[2] : paper[3]) });
  for (const p of [[[48, 28], [54, 34]], [[54, 28], [48, 34]]]) rod(part, p, 1.2, P.red, { ink: null, paint: () => P.red[2] });
  return g;
}

function lyraletter() {
  const { g, part } = start('rare');
  shape(part, [[5, 15], [59, 11], [61, 48], [7, 53]], paper, { bevel: 1.6, base: 3 });
  rod(part, [[7, 17], [33, 36], [58, 13]], 1, paper, { ink: null, paint: () => paper[1] });
  rod(part, [[8, 51], [26, 32]], 0.7, paper, { ink: null, paint: () => paper[1] }); rod(part, [[60, 46], [40, 30]], 0.7, paper, { ink: null, paint: () => paper[1] });
  shape(part, star(33, 34, 9.4, 7.6, 9), P.violet, { bevel: 1.6 });
  spark(part, 33, 34, 4, P.violet);
  return g;
}

function diarypage() {
  const { g, part } = start('rare');
  shape(part, [[14, 7], [51, 4], [52, 20], [54, 47], [47, 45], [43, 52], [37, 49], [31, 58], [25, 54], [17, 59], [16, 40]], paper, { bevel: 1.5, base: 3 });
  lines(part, 20, 47, [12, 17, 22, 27]);
  rod(part, [[24, 47], [27, 38], [36, 33], [44, 38]], 0.8, P.violet, { ink: null, paint: () => P.violet[2] });
  shape(part, star(28, 37, 4.4, 2, 5), P.violet, { bevel: 0.8 }); shape(part, star(41, 36, 5.4, 2.3, 5), P.violet, { bevel: 0.8 });
  return g;
}

function valelist() {
  const { g, part } = start('rare');
  shape(part, [[16, 9], [48, 9], [48, 50], [16, 50]], paper, { bevel: 1.4, base: 3 });
  rod(part, [[13, 9], [51, 9]], 3.6, paper);
  shape(part, [[16, 48], ...bend([16, 48], [14, 60], [27, 59]), [52, 59], ...bend([52, 59], [46, 55], [48, 48])], paper, { bevel: 1.4 });
  part((a, s, x, y) => (y > 16 && y < 49 && (y - 17) % 5 < 1 && ((x >= 26 && x <= 43 - (y * 5) % 7)) ? mark : y > 15 && y < 49 && (y - 16) % 5 < 3 && x >= 20 && x <= 22 ? P.green[2] : null));
  leaf(part, 50, 34, 60, 14, 5, P.green);
  return g;
}

function sardine() {
  const { g, part } = start('common');
  shape(part, [[45, 31], [60, 18], [57, 31], [61, 45]], P.blue, { bevel: 1.4 });
  shape(part, [[24, 22], [36, 14], [40, 24]], P.blue, { bevel: 1.1, base: 1 });
  shape(part, [...bend([3, 33], [22, 12], [48, 29]), ...bend([48, 34], [24, 54], [3, 33])], P.steel, { bevel: 1.6, paint: (a, s, x, y, d) => (y < 29 && d > 1.4 ? P.blue[2] : x > 18 && d > 2 && (x + (y % 6 < 3 ? 0 : 3)) % 6 === 0 ? P.steel[1] : null) });
  rod(part, bend([16, 25], [20, 32], [16, 40]), 0.7, P.steel, { ink: null, paint: () => P.steel[1] });
  ball(part, 10.5, 31, 2.4, ['#fff', '#1c1026', '#1c1026', '#1c1026', '#ffffff'], P.gold[3]);
  return g;
}

function sparkjar() {
  const { g, part } = start('legendary');
  shape(part, sym([[0, 5], [12, 6], [12, 13], [0, 14]]), P.wood, { bevel: 1.6 });
  flask(part, sym([[10, 13], [10, 18], [20, 25], [21, 50], [15, 60], [0, 61]]), P.violet, 70, { shine: [16, 28, 20] });
  shape(part, star(32, 39, 17, 5, 4), P.gold, { bevel: 0, paint: (a, s, x, y) => { const r = Math.hypot(x - 31.5, y - 38.5); return r < 4 ? '#ffffff' : r < 8 ? P.gold[4] : P.gold[3]; } });
  for (const [x, y] of [[20, 53], [44, 28], [43, 52]]) spark(part, x, y, 3, P.gold);
  return g;
}

function borealplanks() {
  const { g, part } = start('rare');
  const w = ['#48586c', '#7c94a4', '#acc4cc', '#d4e4e4', '#fbffff'];
  for (const [y, x] of [[42, 4], [27, 8], [12, 3]]) {
    shape(part, [[x, y], [x + 46, y - 4], [x + 53, y], [x + 53, y + 11], [x + 7, y + 15], [x, y + 11]], w, { bevel: 1.4, paint: (a, s, X, Y, d) => (d > 1.6 && X > x + 9 && (X * 2 + Y * 9) % 31 < 6 && Y % 3 === 0 ? w[1] : null) });
    shape(part, [[x, y], [x + 7, y + 3], [x + 7, y + 15], [x, y + 11]], w, { bevel: 1, base: 1 });
  }
  for (const x of [22, 42]) rod(part, [[x, 9], [x + 2, 59]], 1.8, cord);
  leaf(part, 32, 14, 47, 2, 5, P.teal);
  return g;
}

function ashsample() {
  const { g, part } = start('rare');
  const ash = ['#28242c', '#443e48', '#645c64', '#8c8488', '#bcb4b4'];
  shape(part, sym([[0, 3], [8, 4], [9, 13], [0, 14]]), P.red, { bevel: 1.6 });
  flask(part, sym([[7, 13], [7, 19], [15, 26], [15, 56], [11, 61], [0, 61]]), ash, 36, { wave: true, shine: [21, 28, 22] });
  shape(part, [[25, 21], [48, 27], [45, 35], [24, 28]], paper, { bevel: 1 });
  for (const [x, y] of [[25, 50], [37, 46], [32, 55]]) ball(part, x, y, 1.6, P.fire, P.red[1]);
  return g;
}

function burntwhistle() {
  const { g, part } = start('rare');
  const b = ['#1c161c', '#3a2e32', '#5c4a48', '#86706a', '#b8a498'];
  hoop(part, 49, 17, 9, 2.6, P.iron);
  shape(part, [[3, 24], [30, 22], ...bend([34, 21], [58, 20], [58, 39]), ...bend([58, 39], [56, 57], [38, 56]), ...bend([38, 56], [23, 54], [23, 38]), [3, 37]], b, { bevel: 2.2 });
  shape(part, [[21, 21], [31, 21], [28, 31], [21, 31]], b, { bevel: 0, base: 0 });
  ball(part, 40, 39, 7, b); ball(part, 41, 40, 4, P.red);
  for (const p of [[[50, 28], [45, 33]], [[9, 28], [13, 32], [10, 35]], [[33, 51], [36, 46]]]) rod(part, p, 0.8, P.fire, { ink: null, dim: 1 });
  return g;
}

function crest() {
  const { g, part } = start('rare');
  rod(part, [[8, 14], [56, 50]], 1.4, P.iron); 
  shape(part, sym([[0, 5], [11, 9], [22, 8], [21, 32], [13, 48], [0, 60]]), P.gold, { bevel: 2.4 });
  shape(part, sym([[0, 12], [9, 15], [16, 14], [15, 31], [9, 43], [0, 52]]), P.teal, { bevel: 1.2, base: 1 });
  shape(part, [[32, 45], [30, 27], [20, 29], [18, 21], [28, 22], [30, 16], [35, 17], [38, 22], [46, 21], [44, 29], [34, 27]], P.pale, { bevel: 1.1 });
  return g;
}

function firsthammer() {
  const { g, part } = start('rare');
  rod(part, [[10, 57], [38, 27]], 3, P.wood, { paint: (t) => (t < 0.4 && (t * 12) % 1 < 0.35 ? P.red[2] : null) });
  shape(part, [[25, 15], [36, 6], [58, 29], [49, 39]], P.iron, { bevel: 2.4 });
  shape(part, [[36, 6], [43, 3], [61, 22], [58, 29]], P.iron, { bevel: 1.5, base: 1 });
  shape(part, [[25, 15], [18, 22], [21, 25], [31, 21]], P.iron, { bevel: 1.2 });
  shape(part, [[44, 46], [51, 44], [53, 50], [50, 50], [58, 61], [48, 52], [46, 53]], P.steel, { bevel: 1 });
  shape(part, [[38, 20], [41, 17], [44, 20], [42, 26], [37, 24]], P.red, { bevel: 0.8 });
  return g;
}

function purpleribbon() {
  const { g, part } = start('rare');
  shape(part, [[28, 32], [34, 34], ...bend([30, 44], [14, 50], [18, 61]), [12, 55], [5, 59], ...bend([5, 57], [12, 40], [28, 32])], P.violet, { bevel: 1.5, base: 1 });
  shape(part, [[31, 33], [38, 31], ...bend([38, 31], [56, 40], [58, 54]), [50, 52], [47, 60], ...bend([47, 58], [46, 44], [31, 33])], P.violet, { bevel: 1.5 });
  both((m) => shape(part, m([...bend([2, 27], [16, 4], [28, 13]), ...bend([28, 13], [30, 34], [2, 31])]), P.violet, { bevel: 2 }));
  both((m) => shape(part, m([...bend([8, 26], [18, 14], [23, 18]), ...bend([23, 18], [22, 28], [8, 28])]), P.violet, { bevel: 0, base: 0, ink: null }));
  shape(part, [[26, 22], [38, 22], [39, 35], [25, 35]], P.violet, { bevel: 2, base: 3 });
  return g;
}

function northcrown() {
  const { g, part } = start('legendary');
  shape(part, [[7, 50], [3, 22], [13, 33], [18, 9], [26, 29], [32, 2], [38, 29], [46, 9], [51, 33], [61, 22], [57, 50]], snow, { bevel: 1.8, paint: (a, s, x, y, d) => (d > 2 && (x + y) % 15 < 4 ? snow[4] : null) });
  shape(part, [[6, 46], [58, 46], [56, 57], [8, 57]], P.blue, { bevel: 1.7 });
  for (const [x, r] of [[17, 2.6], [32, 4.4], [47, 2.6]]) ball(part, x, 51, r, P.violet);
  return g;
}

function devourereye() {
  const { g, part } = start('divine');
  for (let i = 0; i < 10; i++) { const t = i * Math.PI / 5 + 0.3, c = Math.cos(t), n = Math.sin(t); rod(part, bend([32 + c * 14, 32 + n * 14], [32 + c * 24 - n * 7, 32 + n * 24 + c * 7], [32 + c * 28 + n * 4, 32 + n * 28 - c * 4], 8), (q) => 3 - q * 2.2, P.dark); }
  ball(part, 32, 32, 19, P.bone);
  ball(part, 32, 32, 12, P.red);
  shape(part, [[32, 21], [36, 32], [32, 43], [28, 32]], P.dark, { bevel: 0, base: 0 });
  spark(part, 27, 26, 3);
  return g;
}

function breezewing() {
  const { g, part } = start('superrare');
  plumeart(part, P.teal);
  for (const p of [bend([5, 24], [16, 28], [22, 18]).concat(bend([22, 18], [22, 11], [15, 14])), bend([34, 56], [50, 58], [58, 46]).concat(bend([58, 46], [59, 39], [52, 42]))]) rod(part, p, 1.3, P.pale, { ink: P.teal[1] });
  return g;
}

function sagequill() {
  const { g, part } = start('rare');
  shape(part, [[7, 45], [27, 45], [31, 60], [3, 60]], P.dark, { bevel: 1.8 });
  bar(part, 10, 40, 24, 46, P.gold);
  shape(part, [...bend([25, 33], [16, 12], [58, 3]), ...bend([58, 3], [56, 30], [28, 35])], P.pale, { bevel: 1.5, paint: (a, s, x, y, d) => (d > 1.5 && (x + y * 2) % 9 === 0 ? P.pale[1] : null) });
  rod(part, bend([16, 45], [26, 26], [55, 6]), 1, P.gold, { ink: null, dim: 1 });
  rod(part, bend([36, 56], [44, 46], [48, 56]).concat(bend([48, 56], [54, 62], [60, 50])), 0.9, P.blue, { ink: null });
  return g;
}

function herbcharm() {
  const { g, part } = start('rare');
  for (const [u, v] of [[14, 6], [24, 2], [40, 2], [50, 7]]) leaf(part, 32, 26, u, v, 5, P.green);
  shape(part, [[25, 23], ...bend([25, 23], [4, 40], [14, 56]), [22, 61], [42, 61], ...bend([50, 56], [60, 40], [39, 23])], cord, { bevel: 2.2 });
  rod(part, [[24, 24], [40, 24]], 2.2, P.red);
  shape(part, [[29, 33], [35, 33], [35, 39], [41, 39], [41, 45], [35, 45], [35, 52], [29, 52], [29, 45], [23, 45], [23, 39], [29, 39]], P.green, { bevel: 1.2 });
  return g;
}

function goldclover() {
  const { g, part } = start('rare');
  rod(part, bend([33, 32], [34, 50], [46, 60]), 1.9, P.gold);
  for (const [x, y] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
    const q = (u, v) => [32 + x * v - y * u, 29 + y * v + x * u];
    shape(part, [q(0, 1), ...bend(q(0, 1), q(-15, 8), q(-11, 20)), ...bend(q(-11, 20), q(-6, 29), q(0, 20)), ...bend(q(0, 20), q(6, 29), q(11, 20)), ...bend(q(11, 20), q(15, 8), q(0, 1))], P.gold, { bevel: 1.9, base: x + y < 0 ? 3 : 2 });
  }
  ball(part, 32, 29, 2.6, P.green);
  return g;
}

function dimmirror() {
  const { g, part } = start('superrare');
  rod(part, [[32, 44], [32, 60]], 3, P.iron);
  shape(part, round(32, 25, 21, 23, 26), P.iron, { bevel: 2 });
  shape(part, round(32, 25, 15.5, 17.5, 26), P.dark, { bevel: 0, paint: (a, s, x, y) => { const k = Math.sin(x * 0.3 + y * 0.16) + Math.cos(y * 0.38); return k > 0.9 ? P.violet[3] : k > 0.1 ? P.violet[2] : k > -0.8 ? P.violet[1] : P.dark[1]; } });
  for (const x of [26, 38]) shape(part, round(x, 23, 2.4, 3.2, 10), P.pale, { bevel: 0, base: 4, ink: null });
  ball(part, 32, 3.6, 3, P.violet); shape(part, sym([[0, 57], [6, 57], [6, 62], [0, 62]]), P.iron);
  return g;
}

function eternalember() {
  const { g, part } = start('superrare');
  shape(part, [[12, 34], ...bend([12, 34], [10, 20], [21, 10]), [23, 19], ...bend([24, 18], [24, 8], [34, 1]), ...bend([34, 1], [34, 14], [42, 18]), [45, 12], ...bend([46, 12], [55, 24], [51, 36])], P.fire, { bevel: 0, paint: (a, s, x, y, d) => (d > 7 ? P.fire[4] : d > 3.4 ? P.fire[3] : P.fire[2]) });
  shape(part, [[8, 40], [18, 30], [32, 34], [45, 29], [56, 39], [54, 54], [40, 61], [21, 60], [9, 53]], ['#281c20', '#44302e', '#64483e', '#8c6450', '#bc8c6c'], { bevel: 2 });
  for (const p of [[[18, 38], [26, 45], [23, 54]], [[26, 45], [38, 43], [46, 36]], [[38, 43], [42, 54]]]) rod(part, p, 1.5, P.fire, { ink: P.red[1], paint: (t, q) => (Math.abs(q) < 0.5 ? P.fire[4] : P.fire[2]) });
  return g;
}

function oakheart() {
  const { g, part } = start('superrare');
  shape(part, [[32, 59], ...bend([32, 59], [3, 40], [9, 23]), ...bend([10, 21], [21, 8], [32, 21]), ...bend([32, 21], [43, 8], [54, 21]), ...bend([55, 23], [61, 40], [32, 59])], P.wood, { bevel: 2, paint: (a, s, x, y, d) => (d > 3 && Math.floor(d) % 4 === 0 ? P.wood[1] : null) });
  ball(part, 32, 35, 4.4, P.green);
  rod(part, [[32, 20], [33, 9]], 1.6, P.wood);
  leaf(part, 33, 11, 50, 2, 6, P.green); leaf(part, 33, 11, 17, 3, 6, P.green);
  return g;
}

function dawnbell() {
  const { g, part } = start('superrare');
  hoop(part, 32, 8, 7, 2.8, P.gold);
  ball(part, 32, 54, 6, P.gold);
  shape(part, sym([[0, 11], [7, 12], [13, 20], [15, 38], [24, 50], [0, 52]]), P.gold, { bevel: 2.4 });
  shape(part, sym([[0, 47], [22, 45], [26, 52], [0, 55]]), P.gold, { bevel: 1.5 });
  shape(part, [...bend([23, 38], [32, 24], [41, 38]), [23, 38]], P.fire, { bevel: 1, base: 3 });
  for (const [x, y] of [[21, 31], [32, 25], [43, 31]]) rod(part, [[32 + (x - 32) * 0.8, 38 + (y - 38) * 0.8], [x, y - 1]], 0.7, P.fire, { ink: null, paint: () => P.red[2] });
  return g;
}

function masterseal() {
  const { g, part } = start('legendary');
  shape(part, star(32, 33, 28, 25, 14), P.red, { bevel: 2.2 });
  shape(part, round(32, 33, 19, 19, 26), P.red, { bevel: 1.2, ink: P.red[1] });
  for (const m of [1, -1]) {
    rod(part, [[32 - m * 11, 45], [32 + m * 8, 25]], 1.7, P.gold);
    shape(part, [[32 + m * 2, 22], [32 + m * 8, 17], [32 + m * 16, 26], [32 + m * 11, 31]], P.gold, { bevel: 1.3 });
  }
  return g;
}

function lens() {
  const { g, part } = start('superrare');
  shape(part, [[13, 48], [51, 48], [56, 61], [8, 61]], P.gold, { bevel: 1.8 });
  shape(part, round(32, 28, 25, 25, 30), P.gold, { bevel: 2 });
  part((a, s, x, y) => { const r = Math.hypot(x - 31.5, y - 27.5); if (r > 20) return; const k = r % 5; if (r < 5) return '#ffffff'; return k < 1.2 ? P.blue[1] : x + y < 59 ? (k < 3 ? P.blue[4] : P.blue[3]) : (k < 3 ? P.blue[3] : P.blue[2]); }, P.gold[0]);
  for (const [x, y] of [[32, 5], [9, 28], [55, 28]]) ball(part, x, y, 1.6, P.gold, P.gold[1]);
  return g;
}

function memorycoin() {
  const { g, part } = start('legendary');
  shape(part, round(32, 33, 27, 27, 30), P.pale, { bevel: 2.2, base: 1 });
  shape(part, round(32, 33, 20, 20, 30), P.pale, { bevel: 1, ink: P.pale[0] });
  shape(part, [[28, 19], ...bend([28, 19], [42, 16], [42, 28]), [46, 34], [42, 36], [42, 42], [36, 43], [37, 48], [25, 48], ...bend([25, 46], [18, 26], [28, 19])], P.violet, { bevel: 1.5 });
  spark(part, 33, 29, 5);
  return g;
}

function starecho() {
  const { g, part } = start('superrare');
  for (const [r, c] of [[29, P.violet[2]], [22.5, P.violet[4]]]) {
    const q = star(32, 33, r, r * 0.48, 5);
    rod(part, [...q, q[0]], 1, P.violet, { ink: null, paint: () => c });
  }
  shape(part, star(32, 33, 16, 7, 5), P.gold, { bevel: 1.8, base: 3 });
  return g;
}

function fireflyring() {
  const { g, part } = start('rare');
  hoop(part, 32, 43, 16, 4, P.wood);
  both((m) => leaf(part, m([[3, 15]])[0][0], 15, m([[20, 5]])[0][0], 7, 6, P.pale));
  shape(part, round(32, 24, 7.6, 9), bolt, { bevel: 1.6, base: 3 });
  shape(part, round(32, 12, 6, 5), P.dark, { bevel: 1.2 });
  both((m) => rod(part, m([[2, 8], [7, 2]]), 0.8, P.dark, { ink: null, paint: () => P.dark[0] }));
  return g;
}

function smugglercoat() {
  const { g, part } = start('rare');
  const c = ['#2c2028', '#503a40', '#785650', '#a07c68', '#d0ac8c'];
  both((m) => shape(part, m([[11, 11], [18, 14], [29, 38], [22, 43], [14, 29]]), c, { bevel: 1.4 }));
  shape(part, sym([[0, 9], [10, 9], [14, 58], [0, 59]]), P.red, { bevel: 0, base: 1 });
  both((m) => {
    shape(part, m([[8, 9], [14, 11], [16, 34], [23, 59], [11, 61], [8, 36]]), c, { bevel: 1.5 });
    shape(part, m([[4, 8], [10, 3], [15, 11], [11, 26]]), c, { bevel: 1.3, base: 3 });
  });
  for (const [x, y, p] of [[27, 20, P.gold], [36, 24, P.blue], [27, 33, P.green], [36, 37, P.gold], [28, 47, P.violet], [36, 50, P.red]]) { ball(part, x, y - 1.6, 2, p); bar(part, x - 3, y, x + 4, y + 5, c, { bevel: 0.8 }); }
  return g;
}

function minerbracelet() {
  const { g, part } = start('superrare');
  const k = ['#30282c', '#544a4c', '#7c706c', '#a89c90', '#d8ccb8'];
  shape(part, round(32, 24, 26, 13, 28), k, { bevel: 1.4, base: 1 });
  shape(part, round(32, 23, 20, 8, 28), k, { bevel: 0, base: 0 });
  shape(part, [[6, 24], ...bend([6, 24], [14, 40], [32, 40]), ...bend([32, 40], [50, 40], [58, 24]), [58, 40], ...bend([58, 42], [50, 58], [32, 58]), ...bend([32, 58], [14, 58], [6, 42])], k, { bevel: 2 });
  for (const [x, y] of [[14, 42], [50, 42]]) ball(part, x, y, 2.4, P.iron);
  shape(part, [[23, 41], [32, 37], [41, 41], [41, 51], [32, 55], [23, 51]], P.amber, { bevel: 2 });
  return g;
}

function frostplate() {
  const { g, part } = start('superrare');
  both((m) => {
    shape(part, m([[11, 14], [16, 6], [21, 11], [27, 5], [30, 18], [28, 29], [20, 26], [13, 24]]), snow, { bevel: 1.8 });
    for (const [x, y] of [[19, 27], [25, 29]]) shape(part, m([[x - 2.4, y], [x + 2.4, y], [x, y + 11]]), P.blue, { bevel: 1, base: 3 });
  });
  shape(part, sym([[5, 10], [13, 11], [18, 20], [15, 36], [16, 44], [0, 45]]), P.blue, { bevel: 2.2 });
  for (const [x, h] of [[16, 9], [22, 13], [28, 10], [34, 16], [40, 11], [46, 9]]) shape(part, [[x - 3, 44], [x + 4, 44], [x + 0.5, 46 + h]], snow, { bevel: 1.1, base: 3 });
  shape(part, sym([[0, 10], [9, 8], [13, 14], [6, 17], [0, 21]]), snow, { bevel: 1.4, base: 3 });
  for (let i = 0; i < 3; i++) { const t = i * Math.PI / 3 + Math.PI / 6; rod(part, [[32 - Math.cos(t) * 8, 31 - Math.sin(t) * 8], [32 + Math.cos(t) * 8, 31 + Math.sin(t) * 8]], 0.9, snow, { ink: null, paint: () => '#ffffff' }); }
  return g;
}

function bookmark() {
  const { g, part } = start('legendary');
  shape(part, [[20, 3], [44, 3], [44, 49], [32, 41], [20, 49]], P.red, { bevel: 2 });
  shape(part, [[24, 8], [40, 8], [40, 34], [24, 34]], P.gold, { bevel: 1.1, ink: P.red[0] });
  shape(part, [[26.5, 10.5], [37.5, 10.5], [37.5, 31.5], [26.5, 31.5]], P.dark, { bevel: 0, base: 1, ink: null });
  shape(part, [...bend([26, 21], [32, 13], [39, 21]), ...bend([39, 21], [32, 29], [26, 21])], P.bone, { bevel: 0.9, base: 3 });
  ball(part, 32, 21, 2.5, P.red);
  for (const x of [28, 32, 36]) rod(part, [[32, 42], [x, 61]], 1.1, P.gold);
  ball(part, 32, 46, 3, P.gold);
  return g;
}

function flute() {
  const { g, part } = start('rare');
  rod(part, [[8, 56], [54, 10]], 4, P.wood);
  for (const t of [0.05, 0.3, 0.92]) { const x = 8 + 46 * t, y = 56 - 46 * t; shape(part, [[x - 5, y - 1], [x - 1, y - 5], [x + 5, y + 1], [x + 1, y + 5]], P.gold, { bevel: 1 }); }
  for (const t of [0.42, 0.52, 0.62, 0.72, 0.82]) ball(part, 7.4 + 46 * t, 55.4 - 46 * t, 1.5, P.dark, P.dark[0]);
  leaf(part, 21, 44, 38, 58, 5, P.teal); leaf(part, 21, 44, 26, 61, 4, P.teal);
  for (const [x, y] of [[12, 22], [27, 13]]) { rod(part, [[x + 2, y], [x + 2, y - 11], [x + 8, y - 9]], 0.9, P.pale); ball(part, x, y, 3, P.pale); }
  return g;
}

function tuningfork() {
  const { g, part } = start('superrare');
  rod(part, [[32, 40], [32, 58]], 2.6, P.violet);
  rod(part, [[20, 4], [20, 27], ...bend([20, 28], [21, 40], [32, 40]), ...bend([32, 40], [43, 40], [44, 28]), [44, 4]], 3, P.blue);
  ball(part, 32, 41, 4.4, P.gold); ball(part, 32, 59, 3.4, P.gold);
  for (const m of [1, -1]) for (const r of [18, 23]) rod(part, bend([32 + m * r, 8], [32 + m * (r + 5), 15], [32 + m * r, 22]), 0.9, P.pale, { ink: null, paint: () => P.violet[4] });
  spark(part, 32, 16, 6);
  return g;
}

function starcompass() {
  const { g, part } = start('superrare');
  const navy = ['#161a38', '#242e5c', '#38488a', '#5a70b8', '#98b0e4'];
  hoop(part, 32, 7, 6.4, 2.6, P.gold);
  shape(part, round(32, 36, 26, 26, 30), P.gold, { bevel: 2.2 });
  shape(part, round(32, 36, 20, 20, 30), navy, { bevel: 0, base: 1, paint: (a, s, x, y) => ((x * 7 + y * 11) % 37 === 0 ? '#ffffff' : null) });
  shape(part, star(32, 36, 17, 4, 4), navy, { bevel: 1, base: 3 });
  shape(part, [[42, 23], [35, 38], [29, 34]], P.red, { bevel: 1.1 });
  shape(part, [[22, 49], [35, 38], [29, 34]], P.pale, { bevel: 1.1 });
  ball(part, 32, 36, 2.4, P.gold);
  return g;
}

function echocrown() {
  const { g, part } = start('divine');
  shape(part, [[9, 53], [4, 27], [18, 37], [32, 15], [46, 37], [60, 27], [55, 53]], P.gold, { bevel: 2 });
  shape(part, [[8, 47], [56, 47], [55, 58], [9, 58]], P.gold, { bevel: 1.6, base: 3 });
  for (const [x, y, r] of [[4, 23, 7], [60, 23, 7], [32, 11, 11], [17, 33, 6], [47, 33, 6]]) shape(part, star(Math.max(7, Math.min(57, x)), y, r, r * 0.45, 5), P.pale, { bevel: 1.1, base: 3 });
  AUR.forEach((c, i) => ball(part, 15 + i * 11.4, 52.5, 2.6, [c, c, c, '#ffffff', '#ffffff'], P.gold[0]));
  return g;
}

module.exports = {
  pena_fenix: phoenixfeather,
  pena_grifo: griffinfeather,
  lagrima_aurora: auroratear,
  gema_talento: talentgem,
  gema_potencial: potentialgem,
  estrela_cadente: shootingstar,
  perola_negra: blackpearl,
  seiva_antiga: oldsap,
  ambar_vivo: liveamber,
  lagrima_farol: lamptear,
  minerio_bruto: ore,
  aco_lumen: ingot,
  nucleo_estelar: starcore,
  estandarte_guerra: warbanner,
  pergaminho_egide: aegisscroll,
  pergaminho_vendaval: galescroll,
  moeda_sorte: luckycoin,
  bolsa_mercador: merchantbag,
  tomo_sabedoria: wisdom,
  tomo_ancestral: ancestral,
  tenda: tent,
  sardinha: sardine,
  pingente_partido: brokenlocket,
  fragmento_aurora: shardaurora,
  fragmento_salina: shardsalina,
  fragmento_vale: shardvale,
  fragmento_ambar: shardamber,
  cristal_eco: echo,
  chave_fortaleza: fortresskey,
  mapa_valdoria: kingdommap,
  carta_lyra: lyraletter,
  pagina_lyra: diarypage,
  lista_vale: valelist,
  tese_mira: thesis,
  caderno_heroi: herobook,
  centelha_aurora: sparkjar,
  madeira_boreal: borealplanks,
  amostra_cinza: ashsample,
  apito_queimado: burntwhistle,
  brasao_aldren: crest,
  martelo_oswin: firsthammer,
  fita_roxa: purpleribbon,
  reliquia_coroa_boreal: northcrown,
  reliquia_olho_devorador: devourereye,
  reliquia_asa_brisa: breezewing,
  reliquia_pena_sabia: sagequill,
  reliquia_talisma_ervas: herbcharm,
  reliquia_trevo_dourado: goldclover,
  reliquia_espelho_turvo: dimmirror,
  reliquia_brasa_eterna: eternalember,
  reliquia_coracao_carvalho: oakheart,
  reliquia_sino_alvorada: dawnbell,
  reliquia_selo_mestre: masterseal,
  reliquia_lente_farol: lens,
  reliquia_moeda_lembrancas: memorycoin,
  eco_estrela: starecho,
  anel_vagalume: fireflyring,
  casaco_contrabando: smugglercoat,
  bracelete_mineiro: minerbracelet,
  couraca_geada: frostplate,
  marcador_proibido: bookmark,
  reliquia_flauta_vigia: flute,
  reliquia_diapasao: tuningfork,
  reliquia_bussola_estelar: starcompass,
  reliquia_coroa_estelar: echocrown
};
