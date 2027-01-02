const { bend, shape, rod, ball, star, P, start, sym, both, hoop, leaf, flask, round, glassy, cord, AUR } = require('./hd_kit.js');

const copper = ['#4c2020', '#8c4428', '#c46c3c', '#e89c60', '#ffd4a0'];
const mint = ['#1c5040', '#389870', '#6cd49c', '#b0f4c8', '#f0fff4'];
const ashy = ['#38303c', '#5c505c', '#887c84', '#b4a8ac', '#e4dcdc'];

function copperring() {
  const { g, part } = start('common');
  hoop(part, 32, 33, 21, 6, copper, { paint: (t, d) => (((t * 9 + d * 0.9) % 2.4 + 2.4) % 2.4 < 0.7 ? copper[1] : null) });
  return g;
}

function vigorring() {
  const { g, part } = start('common');
  hoop(part, 32, 38, 18, 4.4, P.wood, { paint: (t, d) => (((t * 7 - d) % 3 + 3) % 3 < 0.8 ? P.green[2] : null) });
  for (const m of [1, -1]) shape(part, [[32, 22], ...bend([32, 20], [32 + m * 4, 8], [32 + m * 19, 6]), ...bend([32 + m * 19, 6], [32 + m * 17, 19], [32, 23])], P.green, { bevel: 1.4, base: m > 0 ? 1 : 2 });
  ball(part, 32, 20, 4, P.red);
  return g;
}

function sapphirering() {
  const { g, part } = start('rare');
  hoop(part, 32, 41, 17, 4.4, P.steel);
  shape(part, [[22, 27], [42, 27], [38, 32], [26, 32]], P.steel, { bevel: 1.1 });
  shape(part, [[21, 6], [43, 6], [47, 11], [47, 23], [43, 28], [21, 28], [17, 23], [17, 11]], P.blue, { bevel: 2.4 });
  shape(part, [[25, 12], [39, 12], [39, 22], [25, 22]], P.blue, { bevel: 1, base: 3, ink: P.blue[1] });
  return g;
}

function rubyring() {
  const { g, part } = start('rare');
  hoop(part, 32, 41, 17, 5, P.gold);
  both((m) => rod(part, m([[4, 30], ...bend([8, 28], [16, 22], [11, 11])]), (t) => 2.2 - t, P.gold));
  shape(part, [[32, 31], ...bend([32, 31], [17, 20], [21, 11]), ...bend([22, 10], [29, 5], [32, 12]), ...bend([32, 12], [35, 5], [42, 10]), ...bend([43, 11], [47, 20], [32, 31])], P.red, { bevel: 2 });
  part((a, s, x, y) => (Math.hypot(x - 26, y - 13) < 1.6 ? P.red[4] : null));
  return g;
}

function shadowring() {
  const { g, part } = start('superrare');
  hoop(part, 32, 39, 19, 5, P.dark);
  for (const [x, y, u, v] of [[14, 32, 4, 26], [50, 32, 60, 26], [18, 52, 11, 60], [46, 52, 53, 60]]) shape(part, [[x - 3, y - 3], [x + 3, y - 3], [x + 2, y + 4], [u, v], [x - 3, y + 3]], P.dark, { bevel: 1 });
  shape(part, [[13, 18], ...bend([13, 18], [32, 0], [51, 18]), ...bend([51, 18], [32, 36], [13, 18])], P.violet, { bevel: 1.6, base: 3 });
  shape(part, [[32, 9], [36, 18], [32, 27], [28, 18]], P.dark, { bevel: 0.8, base: 0 });
  return g;
}

function phoenixring() {
  const { g, part } = start('legendary');
  hoop(part, 32, 43, 16, 4.4, P.gold);
  both((m) => { for (const [x, y, z] of [[29, 5, 18], [28, 16, 24], [22, 25, 28]]) shape(part, m([[3, z - 2], ...bend([3, z - 2], [16, z - 3], [x, y]), ...bend([x, y], [x - 2, z + 4], [3, z + 6])]), P.fire, { bevel: 1.2 }); });
  shape(part, [[32, 35], ...bend([32, 35], [21, 26], [27, 14]), [30, 17], ...bend([30, 14], [30, 8], [34, 3]), ...bend([34, 3], [35, 11], [39, 15]), ...bend([39, 15], [42, 27], [32, 35])], P.fire, { bevel: 0, paint: (a, s, x, y, d) => (d > 4 ? P.fire[4] : d > 2 ? P.fire[3] : P.fire[2]) });
  return g;
}

function lightknot() {
  const { g, part } = start('superrare');
  const silk = ['#54407c', '#8c80c4', '#c4d4f4', '#ecf8ff', '#ffffff'];
  const hue = (t, v) => (v > 0.1 ? null : AUR[Math.floor(((t % 1) + 1) % 1 * 4)]);
  const loop = (h, n) => Array.from({ length: 61 }, (_, i) => {
    const t = i / 60 * 2 * Math.PI, r = 16.5 + 1.9 * Math.sin(t * 7 + h);
    return [32 + Math.cos(t) * r, 42 + Math.sin(t) * r];
  });
  for (const h of [0, Math.PI]) rod(part, loop(h), 1.5, silk, { paint: (t, v) => hue(t * 2 + h, v) });
  both((m) => {
    rod(part, m([...bend([2, 23], [14, 4], [23, 10]), ...bend([23, 10], [27, 20], [3, 25])]), 1.9, silk, { paint: (t, v) => hue(t, v) });
    rod(part, m([...bend([3, 26], [13, 27], [17, 33]), ...bend([17, 33], [19, 38], [25, 36])]), 1.3, silk, { paint: (t, v) => hue(t + 0.5, v) });
  });
  ball(part, 32, 24, 5, ['#a84c54', '#e8884c', '#ffc458', '#ffec9c', '#fffef0']);
  for (const [x, y, r] of [[32, 8, 5], [9, 46, 3], [56, 50, 3]]) shape(part, star(x, y, r, 1, 4), silk, { bevel: 0, base: 4, ink: null });
  return g;
}

const necklace = (part, y0, pal, dots) => rod(part, bend([13, 3], [15, y0 + 4], [32, y0], 20).concat(bend([32, y0], [49, y0 + 4], [51, 3], 20)), 1.3, pal, dots ? { paint: (t) => ((t * dots) % 1 < 0.4 ? pal[1] : null) } : {});

function pilgrim() {
  const { g, part } = start('rare');
  necklace(part, 28, cord, 14);
  for (const [x, y] of [[17, 18], [22, 24.5], [47, 18], [42, 24.5]]) ball(part, x, y, 3, P.wood);
  shape(part, [[32, 27], ...bend([35, 27], [53, 30], [50, 48]), [43, 58], [32, 61], [21, 58], ...bend([14, 48], [11, 30], [29, 27])], P.blue, { bevel: 1.8, paint: (a, s, x, y, d) => { const t = Math.atan2(y - 24, x - 31.5); return d > 1.8 && ((t * 5.2) % 1 + 1) % 1 < 0.2 ? P.blue[1] : d > 1.8 ? P.blue[3] : null; } });
  return g;
}

function owlcharm() {
  const { g, part } = start('superrare');
  necklace(part, 18, P.gold, 16);
  shape(part, [[13, 14], [23, 19], [32, 21], [41, 19], [51, 14], [52, 30], [48, 48], [32, 61], [16, 48], [12, 30]], P.wood, { bevel: 1.8, paint: (a, s, x, y, d) => (y > 42 && d > 2 && (x + (y >> 2 & 1) * 3) % 6 < 2 && y % 4 < 2 ? P.wood[4] : null) });
  for (const x of [23, 41]) { ball(part, x, 32, 8.4, P.gold); ball(part, x, 32, 5.6, P.violet); ball(part, x, 32, 2.4, ['#100818', '#100818', '#1c1030', '#1c1030', '#fff'], P.violet[1]); }
  shape(part, [[28, 36], [36, 36], [32, 46]], P.amber, { bevel: 1.2 });
  return g;
}

function lampcharm() {
  const { g, part } = start('rare');
  necklace(part, 21, cord, 20);
  shape(part, [[28, 18], [36, 18], [37, 26], [27, 26]], P.iron, { bevel: 1.2 });
  shape(part, [[24, 25], [40, 23], [49, 35], [39, 61], [30, 53], [17, 44]], P.amber, { bevel: 1.8, paint: (a, s, x, y, d) => { const r = Math.hypot(x - 32, y - 37); return d > 1.8 ? (r < 4 ? '#ffffff' : r < 8 ? P.amber[4] : r < 12 ? P.amber[3] : null) : null; } });
  rod(part, [[23, 34], [41, 29]], 0.8, cord); rod(part, [[24, 28], [42, 36]], 0.8, cord);
  return g;
}

function lyrapendant() {
  const { g, part } = start('divine');
  necklace(part, 17, P.pale, 18);
  hoop(part, 32, 38, 22, 4.4, P.gold);
  shape(part, [[32, 18], [47, 38], [32, 58], [17, 38]], P.teal, { bevel: 0, paint: (a, s, x, y, d) => (d < 1.5 && x + y < 70 ? '#ffffff' : AUR[Math.max(0, Math.min(3, Math.floor((y - 19 + Math.sin(x * 0.5) * 2) / 10)))]) });
  rod(part, [[34, 19], [29, 30], [35, 39], [30, 47], [32, 57]], 0.9, P.gold, { ink: P.gold[1] });
  ball(part, 32, 15, 3, P.gold);
  return g;
}

function ashheart() {
  const { g, part } = start('legendary');
  shape(part, [[32, 60], ...bend([32, 60], [1, 38], [8, 19]), ...bend([9, 17], [21, 4], [32, 18]), ...bend([32, 18], [43, 4], [55, 17]), ...bend([56, 19], [63, 38], [32, 60])], ashy, { bevel: 2.4 });
  for (const p of [[[32, 19], [29, 28], [35, 35], [30, 44], [33, 56]], [[29, 28], [19, 31], [14, 26]], [[35, 35], [45, 33], [50, 25]], [[30, 44], [22, 45]], [[33, 47], [42, 45]]]) rod(part, p, 1.5, P.fire, { ink: '#8c2c1c', paint: (t, q) => (Math.abs(q) < 0.5 ? P.fire[4] : P.fire[2]) });
  ball(part, 32, 32, 5, P.fire, '#8c2c1c');
  return g;
}

function gloves() {
  const { g, part } = start('superrare');
  const glove = (m) => {
    for (const [x, y] of [[9, 9], [14.5, 6], [20, 6], [25, 10]]) shape(part, m([[x - 2.4, y + 5], [x + 2.4, y + 5], [x + 2.6, 26], [x - 2.6, 26]]), P.violet, { bevel: 1 });
    shape(part, m([[24, 28], [31, 19], [33, 23], [29, 34], [24, 40]]), P.violet, { bevel: 1.1 });
    shape(part, m([[6, 22], [28, 22], [27, 38], [24, 44], [9, 44], [6, 36]]), P.violet, { bevel: 1.5 });
    shape(part, m([[8, 43], [25, 43], [28, 55], [6, 55]]), P.dark, { bevel: 1.3 });
    shape(part, m([[13, 27], [20, 27], [20, 34], [13, 34]]), P.gold, { bevel: 1.2 });
  };
  glove((p) => p.map(([x, y]) => [x * 0.86 + 1, y + 4]));
  glove((p) => p.map(([x, y]) => [63 - x * 0.86, y - 1]));
  return g;
}

const beast = (tier, c, o) => {
  const { g, part } = start(tier);
  if (o.behind) o.behind(part);
  shape(part, [[36, 10], [27, 12], [20, 20], [14, 27], [18, 28], [10, 37], [15, 38], [6, 48], [12, 49], [3, 62], [52, 62], [49, 54], [53, 53], [47, 45], [46, 38], [46, 18]], c, { bevel: 1.7, paint: (a, s, x, y, d) => { const r = Math.floor(y / 6), u = (x + (r % 2) * 4) % 8; return y > 34 && d > 1.8 && ((y % 6 === 5 && u > 1 && u < 6) || (y % 6 === 4 && (u === 1 || u === 6))) ? c[1] : null; } });
  if (o.ear !== false) shape(part, [[23, 21], [15, 7], [29, 13]], c, { bevel: 1.2, base: 1 });
  shape(part, [[43, 17], ...bend([44, 17], [60, 17], [60, 33]), [59, 38], ...bend([58, 37], [53, 31], [44, 33])], P.gold, { bevel: 1.6 });
  rod(part, [[45, 28], [54, 29]], 0.7, P.gold, { ink: null, paint: () => P.gold[1] });
  shape(part, [[33, 20], [42, 21], [41, 27], [35, 27]], ['#1c1026', '#1c1026', o.eye || '#ffd84c', o.eye || '#ffd84c', '#ffffff'], { bevel: 0, paint: (a, s, x) => (x === 38 || x === 39 ? '#1c1026' : null) });
  rod(part, [[31, 18], [43, 19]], 1.1, c, { paint: () => c[1] });
  if (o.front) o.front(part);
  return g;
};
const breeze = () => beast('common', mint, { front: (p) => { leaf(p, 36, 13, 17, 4, 6, P.teal); leaf(p, 38, 13, 27, 1, 5, P.teal); } });
const brown = () => beast('common', P.wood, { ear: false, front: (p) => { shape(p, [[17, 24], ...bend([17, 24], [12, 34], [20, 40]), ...bend([20, 40], [28, 34], [26, 22])], P.wood, { bevel: 1.2, base: 1 }); for (const [x, y] of [[24, 13], [30, 9], [37, 10], [42, 14]]) ball(p, x, y, 4.6, cord); } });
const storm = () => beast('rare', ['#242c48', '#3c4c74', '#5c74a0', '#8ca4c8', '#d0e0f4'], { eye: '#8cf0ff', ear: false, front: (p) => { for (const q of [[[30, 20], [16, 17], [19, 11], [2, 5], [22, 4], [21, 10], [36, 12]], [[20, 35], [9, 32], [12, 27], [1, 20], [15, 20], [15, 25], [26, 27]], [[40, 13], [32, 9], [35, 5], [29, 1], [44, 1], [42, 6], [47, 14]]]) shape(p, q, ['#8c5c10', '#d89820', '#f8d038', '#ffec78', '#fffcd8'], { bevel: 1.3 }); } });
const snowy = () => beast('rare', P.pale, { eye: '#5cc0f4', ear: false, behind: (p) => { for (const [x, y, r] of [[13, 58, 9], [10, 46, 8], [14, 34, 8], [18, 24, 7], [24, 15, 7]]) ball(p, x, y, r, P.pale); }, front: (p) => { for (const [x, y, r] of [[45, 55, 7], [40, 47, 6.4], [30, 9, 5.4], [38, 11, 4.6]]) ball(p, x, y, r, P.pale); } });
const rubyg = () => beast('superrare', P.red, { eye: '#ffe060', ear: false, front: (p) => { leaf(p, 24, 32, 3, 24, 7, P.fire); leaf(p, 28, 24, 6, 9, 7, P.fire); leaf(p, 33, 18, 19, 1, 7, P.fire); leaf(p, 40, 16, 35, 0.5, 6, P.fire); } });
const solar = () => beast('legendary', P.gold, { eye: '#e0503c', behind: (p) => { for (let i = 0; i < 11; i++) { const t = 2 + i * 0.32, c = Math.cos(t), n = Math.sin(t), r = i % 2 ? 24 : 30; shape(p, [[31 + c * r, 30 + n * r], [31 - n * 5 + c * 12, 30 + c * 5 + n * 12], [31 + n * 5 + c * 12, 30 - c * 5 + n * 12]], P.fire, { bevel: 1.2, base: 3 }); } } });
const dawn = () => beast('divine', P.pale, { eye: '#3caaa4', behind: (p) => AUR.forEach((c, i) => rod(p, bend([30 - i, 12 + i * 5], [12 - i * 2, 8 + i * 7], [4, 5 + i * 14]), (t) => 5 - t * 2.8, [P.violet[0], c, c, '#ffffff', '#ffffff'], { paint: (t, q) => (q > 0.4 ? '#ffffff' : c) })), front: (p) => { shape(p, [[33, 15], [35, 8], [38, 12], [40, 3], [43, 12], [47, 8], [46, 17]], P.gold, { bevel: 1 }); ball(p, 27, 47, 4, P.teal); } });

const cork = (part, y, w = 4) => shape(part, [[32 - w, y], [32 + w, y], [32 + w - 1, y + 7], [33 - w, y + 7]], P.wood, { bevel: 1.2 });
function smallpotion() {
  const { g, part } = start('common');
  cork(part, 16, 4);
  flask(part, sym([[4, 22], [5, 28], [12, 34], [13, 46], [8, 52], [0, 53]]), P.red, 42, { shine: [24, 38, 4] });
  return g;
}

function potion() {
  const { g, part } = start('common');
  cork(part, 5, 5);
  flask(part, [[27, 11], [37, 11], [37, 21], ...round(32, 39, 19).slice(20).concat(round(32, 39, 19).slice(0, 20)).filter(([x, y]) => y > 21), [27, 21]], P.red, 34, { shine: [20, 34, 8] });
  shape(part, [[26, 17], [38, 17], [38, 21], [26, 21]], cord, { bevel: 1 });
  return g;
}

function bigpotion() {
  const { g, part } = start('rare');
  both((m) => hoop(part, m([[18, 25]])[0][0], 25, 9, 3.4, P.gold));
  cork(part, 3, 6);
  flask(part, sym([[7, 9], [7, 17], [18, 24], [20, 40], [14, 54], [10, 60], [0, 60]]), P.red, 25, { shine: [18, 30, 14] });
  shape(part, sym([[0, 13], [9, 13], [9, 18], [0, 18]]), P.gold, { bevel: 1.2 });
  shape(part, sym([[0, 56], [13, 55], [12, 61], [0, 61]]), P.gold, { bevel: 1.2 });
  return g;
}

function supremepotion() {
  const { g, part } = start('superrare');
  flask(part, [[32, 61], ...bend([32, 61], [5, 44], [9, 30]), ...bend([10, 27], [19, 18], [28, 24]), [28, 15], [36, 15], [36, 24], ...bend([36, 24], [45, 18], [54, 27]), ...bend([55, 30], [59, 44], [32, 61])], P.amber, 33, { shine: [17, 31, 8] });
  shape(part, [[24, 17], [21, 4], [28, 9], [32, 1], [36, 9], [43, 4], [40, 17]], P.gold, { bevel: 1.4 });
  ball(part, 32, 12, 2.2, P.red);
  return g;
}

function holydew() {
  const { g, part } = start('superrare');
  hoop(part, 32, 11, 14, 3, P.gold, { flat: 0.4 });
  flask(part, [[32, 8], ...bend([32, 8], [34, 22], [46, 34]), ...bend([47, 36], [54, 60], [32, 60]), ...bend([32, 60], [10, 60], [17, 36]), ...bend([18, 34], [30, 22], [32, 8])], P.blue, 33, { shine: [21, 40, 8] });
  shape(part, star(32, 45, 8, 2.6, 4), P.pale, { bevel: 1, ink: P.blue[1] });
  return g;
}

function panacea() {
  const { g, part } = start('common');
  cork(part, 5, 6);
  flask(part, sym([[7, 11], [7, 17], [17, 22], [17, 58], [0, 59]]), P.green, 26, { shine: [18, 27, 26] });
  shape(part, [[20, 30], [45, 30], [45, 50], [20, 50]], cord, { bevel: 1, base: 4 });
  shape(part, [[30, 33], [35, 33], [35, 38], [40, 38], [40, 42], [35, 42], [35, 47], [30, 47], [30, 42], [25, 42], [25, 38], [30, 38]], P.green, { bevel: 0.9 });
  return g;
}

function smallether() {
  const { g, part } = start('common');
  cork(part, 13, 3.6);
  flask(part, sym([[4, 19], [4, 27], [14, 52], [12, 55], [0, 55]]), P.blue, 41, { shine: [28, 32, 8] });
  return g;
}

function ether() {
  const { g, part } = start('rare');
  shape(part, [[32, 1], [37, 6], [32, 12], [27, 6]], P.violet, { bevel: 1.2 });
  flask(part, sym([[3, 11], [4, 18], [16, 34], [16, 40], [7, 54], [0, 55]]), P.blue, 29, { shine: [24, 32, 6] });
  shape(part, sym([[0, 14], [6, 14], [6, 18], [0, 18]]), P.steel, { bevel: 1 });
  shape(part, sym([[0, 52], [6, 52], [12, 60], [0, 61]]), P.steel, { bevel: 1.2 });
  return g;
}

function supremeether() {
  const { g, part } = start('superrare');
  cork(part, 3, 4);
  flask(part, star(32, 37, 27, 14, 5), P.blue, 30, { shine: [27, 24, 6] });
  shape(part, sym([[0, 9], [6, 9], [6, 14], [0, 14]]), P.gold, { bevel: 1 });
  shape(part, star(32, 39, 7.4, 3, 5), P.gold, { bevel: 1 });
  return g;
}

function incense() {
  const { g, part } = start('rare');
  for (const [p, w] of [[[...bend([32, 27], [20, 20], [30, 13]), ...bend([30, 13], [41, 7], [31, 1])], 2.6], [[...bend([24, 28], [13, 24], [18, 16])], 1.9], [[...bend([41, 28], [51, 23], [45, 13])], 1.9]]) rod(part, p, (t) => w * (1 - t * 0.6), P.violet, { ink: P.violet[1], dim: 0 });
  shape(part, sym([[0, 26], [8, 28], [15, 36], [0, 38]]), P.gold, { bevel: 1.5, paint: (a, s, x, y) => (y > 30 && y < 35 && x % 5 < 2 ? P.gold[0] : null) });
  shape(part, sym([[20, 36], [18, 47], [9, 53], [0, 54]]), P.gold, { bevel: 1.8 });
  both((m) => rod(part, m([[10, 51], [14, 60]]), 2, P.gold));
  ball(part, 32, 45, 3.6, P.blue);
  return g;
}

function arcane() {
  const { g, part } = start('rare');
  shape(part, sym([[0, 2], [5, 4], [5, 11], [3, 14], [0, 14]]), P.red, { bevel: 1.4 });
  shape(part, sym([[0, 13], [6, 13], [6, 18], [0, 18]]), P.gold, { bevel: 1 });
  flask(part, [[32 - 6, 18], [38, 18], [52, 28], [52, 48], [32, 60], [12, 48], [12, 28]], P.violet, 26, { shine: [18, 30, 14] });
  shape(part, [[21, 40], ...bend([21, 40], [32, 29], [43, 40]), ...bend([43, 40], [32, 51], [21, 40])], P.pale, { bevel: 1, ink: P.violet[0] });
  ball(part, 32, 40, 3.4, P.violet);
  return g;
}

function elixir() {
  const { g, part } = start('legendary');
  both((m) => hoop(part, m([[17, 24]])[0][0], 24, 8.4, 3, P.gold));
  shape(part, sym([[17, 10], [16, 26], [10, 37], [4, 41], [4, 50], [13, 57], [13, 61], [0, 61]]), P.gold, { bevel: 2 });
  shape(part, round(32, 11, 17, 6), ['#7c2460', '#c04c98', '#f088cc', '#ffc4e8', '#ffffff'], { bevel: 1.6, base: 3, ink: P.gold[0] });
  for (const [x, c] of [[23, P.blue], [32, P.red], [41, P.green]]) ball(part, x, 26, 2.8, c, P.gold[1]);
  for (const [x, y, r] of [[26, 4, 2], [36, 2.5, 1.6]]) ball(part, x, y, r, ['#7c2460', '#c04c98', '#f088cc', '#ffc4e8', '#ffffff']);
  return g;
}

function megaelixir() {
  const { g, part } = start('divine');
  both((m) => { for (const [x, y, z] of [[31, 10, 26], [30, 22, 35], [25, 33, 42]]) shape(part, m([[8, z - 5], ...bend([8, z - 5], [22, z - 7], [x, y]), ...bend([x, y], [x - 2, z + 4], [8, z + 6])]), P.gold, { bevel: 1.2, base: 3 }); });
  shape(part, star(32, 9, 8, 3, 4), P.pale, { bevel: 1 });
  shape(part, round(32, 34, 17), glassy, { bevel: 1.6, paint: (a, s, x, y, d) => (d < 1.5 ? null : y < 24 ? glassy[3] : AUR[Math.max(0, Math.min(3, Math.floor((y - 24 + Math.sin(x * 0.45) * 2.5) / 6.4)))]) });
  shape(part, sym([[0, 15], [6, 15], [7, 20], [0, 20]]), P.gold, { bevel: 1.1 });
  shape(part, sym([[0, 49], [9, 48], [13, 60], [0, 61]]), P.gold, { bevel: 1.4 });
  rod(part, [[22, 27], [21, 34]], 1, glassy, { ink: null, paint: () => '#ffffff' });
  return g;
}

function tonic() {
  const { g, part } = start('common');
  cork(part, 6, 5);
  flask(part, sym([[6, 13], [6, 51], [4, 57], [0, 58]]), P.green, 28, { shine: [28, 18, 28] });
  shape(part, sym([[0, 11], [8, 11], [8, 15], [0, 15]]), P.steel, { bevel: 1 });
  return g;
}

function strongtonic() {
  const { g, part } = start('rare');
  hoop(part, 45, 26, 10, 3.8, P.wood);
  shape(part, sym([[5, 8], [6, 17], [15, 24], [17, 40], [14, 58], [0, 60]]), cord, { bevel: 2 });
  cork(part, 3, 5);
  shape(part, sym([[0, 31], [17, 31], [17, 48], [0, 49]]), P.green, { bevel: 1.4 });
  shape(part, [[34, 32], [25, 41], [31, 41], [28, 48], [39, 38], [33, 38], [37, 32]], P.amber, { bevel: 0.8, base: 3 });
  return g;
}

function herbs() {
  const { g, part } = start('common');
  for (const [x, y] of [[25, 60], [32, 62], [39, 60]]) rod(part, [[32, 42], [x, y]], 1.6, P.green, { dim: 1 });
  for (const [x, y, w] of [[10, 25, 6], [54, 25, 6], [18, 11, 6], [46, 11, 6], [32, 4, 7]]) {
    const dx = x - 32, dy = y - 42, L = Math.hypot(dx, dy), nx = -dy / L * w, ny = dx / L * w, mx = 32 + dx * 0.6, my = 42 + dy * 0.6;
    shape(part, [...bend([32, 42], [mx + nx * 1.7, my + ny * 1.7], [x, y]), ...bend([x, y], [mx - nx * 1.7, my - ny * 1.7], [32, 42])], P.green, { bevel: 1.5 });
    rod(part, [[32 + dx * 0.3, 42 + dy * 0.3], [32 + dx * 0.85, 42 + dy * 0.85]], 0.6, P.green, { ink: null, paint: () => P.green[1] });
  }
  for (const [x, y] of [[24, 24], [41, 22], [33, 30]]) ball(part, x, y, 2.6, P.red);
  shape(part, [[26, 40], [38, 40], [38, 46], [26, 46]], cord, { bevel: 1.1, paint: (a, s, x, y) => (y === 43 ? cord[1] : null) });
  return g;
}

function tea() {
  const { g, part } = start('common');
  for (const x of [23, 32, 41]) rod(part, [...bend([x, 21], [x - 6, 16], [x, 11]), ...bend([x, 11], [x + 6, 6], [x, 1])], (t) => 1.7 - t, P.pale, { ink: null, dim: 1 });
  hoop(part, 50, 36, 9, 3.6, P.pale);
  shape(part, sym([[0, 55], [22, 53], [25, 57], [0, 62]]), P.pale, { bevel: 1.4 });
  shape(part, sym([[20, 26], [19, 42], [11, 54], [0, 55]]), P.pale, { bevel: 2, paint: (a, s, x, y) => (y > 34 && y < 40 ? P.green[(x + y) % 6 < 3 ? 2 : 3] : null) });
  shape(part, round(32, 26, 20, 5), P.green, { bevel: 1.2, base: 2 });
  shape(part, [[26, 26], ...bend([26, 26], [32, 21], [38, 26]), ...bend([38, 26], [32, 29], [26, 26])], P.green, { bevel: 0.8, base: 4, ink: P.green[1] });
  return g;
}

function strength() {
  const { g, part } = start('rare');
  shape(part, [[9, 12], ...bend([9, 12], [12, 46], [57, 58]), ...bend([57, 58], [44, 38], [40, 9])], P.bone, { bevel: 2.2, paint: (a, s, x, y, d) => (d > 2 && (x - y + 80) % 14 < 1.5 ? P.bone[1] : null) });
  shape(part, round(24.5, 11, 16, 6), P.fire, { bevel: 1.2, base: 2 });
  shape(part, [[9, 17], [40, 14], [41, 22], [11, 26]], P.gold, { bevel: 1.4 });
  for (const x of [17, 25, 33]) ball(part, x, 20, 1.8, P.red);
  ball(part, 56, 57, 3.6, P.gold);
  return g;
}

function ironflask() {
  const { g, part } = start('rare');
  shape(part, [[24, 4], [40, 4], [40, 13], [24, 13]], P.gold, { bevel: 1.4, paint: (a, s, x, y) => (x % 4 === 0 && y > 5 ? P.gold[1] : null) });
  shape(part, sym([[8, 14], [19, 18], [21, 32], [19, 57], [15, 60], [0, 60]]), P.iron, { bevel: 2.4 });
  shape(part, sym([[0, 26], [10, 29], [9, 41], [0, 50]]), P.amber, { bevel: 1.7 });
  for (const [x, y] of [[17, 23], [47, 23], [17, 54], [47, 54]]) ball(part, x, y, 1.6, P.steel, P.iron[0]);
  return g;
}

function windbottle() {
  const { g, part } = start('rare');
  shape(part, [[29, 9], ...bend([29, 9], [20, 4], [17, 1]), ...bend([17, 1], [30, -1], [35, 9])], P.pale, { bevel: 1 });
  shape(part, sym([[0, 8], [6, 8], [6, 14], [0, 14]]), P.teal, { bevel: 1 });
  shape(part, [[28, 14], [36, 14], ...bend([36, 14], [36, 24], [46, 28]), ...bend([46, 28], [58, 40], [46, 52]), ...bend([46, 52], [32, 62], [18, 52]), ...bend([18, 52], [6, 40], [18, 28]), ...bend([18, 28], [28, 24], [28, 14])], glassy, { bevel: 1.5, base: 3 });
  const sw = Array.from({ length: 46 }, (_, i) => [32 + Math.cos(i * 0.31) * (16 - i * 0.33), 41 + Math.sin(i * 0.31) * (12 - i * 0.25)]);
  rod(part, sw, (t) => 1.9 - t * 0.7, P.teal, { ink: null });
  return g;
}

function repellent() {
  const { g, part } = start('common');
  rod(part, bend([39, 12], [52, 12], [52, 22]), 1.4, cord);
  ball(part, 52, 27, 6.4, P.red);
  shape(part, [[25, 6], [40, 8], [40, 16], [25, 16]], P.gold, { bevel: 1.2 });
  for (const [x, y] of [[18, 10], [13, 6], [13, 13], [7, 10], [6, 3], [6, 17]]) ball(part, x, y, 1.3, P.violet, P.violet[1]);
  flask(part, sym([[6, 16], [7, 21], [16, 28], [17, 52], [12, 58], [0, 59]], 31), P.violet, 32, { shine: [18, 32, 16], cx: 31 });
  return g;
}

function strongrepellent() {
  const { g, part } = start('rare');
  shape(part, sym([[0, 6], [15, 8], [16, 17], [0, 18]]), P.iron, { bevel: 1.8 });
  flask(part, sym([[13, 17], [19, 24], [20, 54], [15, 60], [0, 60]]), P.violet, 22, { shine: [16, 26, 26] });
  shape(part, [[20, 30], ...bend([20, 30], [32, 18], [44, 30]), [43, 41], [38, 43], [38, 49], [26, 49], [26, 43], [21, 41]], P.bone, { bevel: 1.6, base: 3 });
  for (const x of [27, 37]) ball(part, x, 36, 3, P.dark, P.dark[0]);
  rod(part, [[32, 40], [32, 42]], 0.7, P.dark, { ink: null, paint: () => P.dark[0] });
  for (const x of [29, 32, 35]) rod(part, [[x + 0.5, 46], [x + 0.5, 49]], 0.5, P.dark, { ink: null, paint: () => P.bone[0] });
  return g;
}

function weakpowder() {
  const { g, part } = start('common');
  shape(part, [[7, 57], ...bend([7, 57], [20, 38], [40, 51]), [52, 58], [30, 61]], P.violet, { bevel: 1.4 });
  shape(part, [[28, 20], ...bend([28, 20], [18, 34], [28, 48]), ...bend([28, 48], [46, 56], [56, 42]), ...bend([56, 42], [58, 24], [44, 14])], cord, { bevel: 2 });
  shape(part, [[24, 13], [40, 6], [47, 16], [28, 24]], cord, { bevel: 1.4 });
  rod(part, [[28, 23], [47, 15]], 1.8, P.red);
  for (const [x, y] of [[13, 41], [20, 34], [9, 48], [17, 47]]) ball(part, x, y, 1.4, P.violet, P.violet[1]);
  part((a, s, x, y) => (y > 47 && y < 60 && (x * 5 + y * 3) % 11 === 0 && x < 42 && x > 14 ? P.violet[4] : null));
  return g;
}

function acid() {
  const { g, part } = start('rare');
  const ac = ['#2c4c10', '#5c8c14', '#98c820', '#ccf44c', '#f8ffc0'];
  for (const [x, y, r] of [[28, 7, 2.6], [36, 3.5, 2], [38, 10, 1.6]]) ball(part, x, y, r, ac);
  flask(part, sym([[5, 14], [5, 26], [23, 53], [20, 58], [0, 59]]), ac, 38, { wave: true, shine: [27, 24, 10] });
  shape(part, sym([[0, 12], [8, 12], [8, 16], [0, 16]]), glassy, { bevel: 1 });
  for (const [x, y, r] of [[25, 47, 2.6], [36, 50, 3], [32, 43, 1.7]]) ball(part, x, y, r, ac, ac[1]);
  return g;
}

function ruin() {
  const { g, part } = start('superrare');
  shape(part, sym([[0, 24], [16, 20], [22, 34], [16, 52], [10, 60], [0, 61]]), P.dark, { bevel: 2 });
  for (const [x, y, r] of [[18, 13, 5], [27, 7, 6], [38, 8, 6.4], [46, 14, 4.6], [32, 14, 7]]) ball(part, x, y, r, P.violet, P.violet[0]);
  shape(part, sym([[0, 17], [15, 16], [17, 22], [0, 24]]), P.dark, { bevel: 1.3 });
  shape(part, [[23, 34], ...bend([23, 34], [32, 23], [41, 34]), [40, 43], [36, 45], [36, 50], [28, 50], [28, 45], [24, 43]], P.bone, { bevel: 1.4 });
  for (const x of [28.5, 35.5]) ball(part, x, 38, 2.4, P.red, P.dark[0]);
  return g;
}

function fog() {
  const { g, part } = start('rare');
  shape(part, sym([[0, 28], [11, 28], [12, 58], [0, 61]]), P.steel, { bevel: 1.8, paint: (a, s, x, y) => (y > 38 && y < 48 ? P.teal[x < 28 ? 3 : 2] : null) });
  shape(part, sym([[0, 23], [6, 23], [7, 29], [0, 29]]), P.iron, { bevel: 1.2 });
  hoop(part, 47, 27, 6, 2.2, P.gold);
  for (const [x, y, r] of [[13, 18, 8], [51, 15, 8], [22, 10, 9], [42, 8, 8], [32, 14, 9.6], [8, 27, 4.4]]) ball(part, x, y, r, P.pale, P.pale[0]);
  return g;
}

function firebomb() {
  const { g, part } = start('common');
  rod(part, bend([39, 18], [44, 5], [52, 10]), 1.5, cord);
  shape(part, star(53, 10, 8, 3, 6), P.fire, { bevel: 1, base: 3 });
  ball(part, 29, 39, 20, P.dark);
  shape(part, [[32, 15], [42, 19], [40, 25], [30, 21]], P.iron, { bevel: 1.2 });
  shape(part, [[28, 52], ...bend([28, 52], [15, 44], [23, 33]), [26, 38], ...bend([26, 36], [25, 29], [31, 25]), ...bend([31, 25], [32, 33], [37, 36]), ...bend([37, 36], [42, 47], [28, 52])], P.fire, { bevel: 0, paint: (a, s, x, y, d) => (d > 4.4 ? P.fire[4] : d > 2 ? P.fire[3] : P.fire[2]) });
  return g;
}

function icebomb() {
  const { g, part } = start('rare');
  for (let i = 0; i < 9; i++) { const t = i * 2 * Math.PI / 9 - Math.PI / 2, c = Math.cos(t), n = Math.sin(t), r = i % 2 ? 26 : 30; shape(part, [[32 + c * r, 33 + n * r], [32 - n * 7 + c * 12, 33 + c * 7 + n * 12], [32 + n * 7 + c * 12, 33 - c * 7 + n * 12]], P.blue, { bevel: 1.4, base: 3 }); }
  ball(part, 32, 33, 15, P.blue);
  for (let i = 0; i < 3; i++) { const t = i * Math.PI / 3 + Math.PI / 6; rod(part, [[32 - Math.cos(t) * 9, 33 - Math.sin(t) * 9], [32 + Math.cos(t) * 9, 33 + Math.sin(t) * 9]], 1, P.pale, { ink: null, paint: () => '#ffffff' }); }
  return g;
}

function thunderbomb() {
  const { g, part } = start('superrare');
  rod(part, bend([32, 12], [33, 2], [43, 4]), 1.4, cord);
  shape(part, star(45, 5, 5.4, 2, 5), P.amber, { bevel: 0.8, base: 3 });
  shape(part, sym([[0, 10], [14, 11], [20, 26], [20, 42], [14, 59], [0, 60]]), P.wood, { bevel: 1.8, paint: (a, s, x, y, d) => (d > 1.8 && x % 8 === 0 ? P.wood[0] : null) });
  for (const [y, w] of [[17, 17], [48, 18]]) shape(part, sym([[0, y], [w, y], [w, y + 5], [0, y + 5]]), P.iron, { bevel: 1.2 });
  shape(part, [[37, 16], [18, 38], [29, 38], [24, 58], [46, 32], [35, 32], [42, 16]], ['#8c5c10', '#d89820', '#f8d038', '#ffec78', '#fffcd8'], { bevel: 1.5 });
  return g;
}

function holygrenade() {
  const { g, part } = start('legendary');
  ball(part, 32, 40, 21, P.gold);
  shape(part, [...bend([11, 38], [32, 48], [53, 38]), ...bend([53, 43], [32, 54], [11, 43])], P.red, { bevel: 1.2 });
  for (const x of [20, 32, 44]) ball(part, x, x === 32 ? 45.5 : 43.5, 2, P.pale, P.red[0]);
  shape(part, sym([[0, 16], [8, 16], [9, 22], [0, 23]]), P.gold, { bevel: 1.3 });
  shape(part, [[29, 1], [35, 1], [35, 5], [40, 5], [40, 10], [35, 10], [35, 17], [29, 17], [29, 10], [24, 10], [24, 5], [29, 5]], P.pale, { bevel: 1.3 });
  return g;
}

module.exports = {
  anel_cobre: copperring,
  anel_vigor: vigorring,
  anel_safira: sapphirering,
  anel_rubi: rubyring,
  anel_sombra: shadowring,
  anel_fenix: phoenixring,
  no_de_luz: lightknot,
  amuleto_peregrino: pilgrim,
  amuleto_farol: lampcharm,
  amuleto_coruja: owlcharm,
  pingente_aurora: lyrapendant,
  coracao_cinzas: ashheart,
  luvas_mao_leve: gloves,
  grifo_brisa: breeze,
  grifo_pardo: brown,
  grifo_tempestade: storm,
  grifo_neve: snowy,
  grifo_rubi: rubyg,
  grifo_solar: solar,
  grifo_aurora: dawn,
  pocao_menor: smallpotion,
  pocao: potion,
  pocao_maior: bigpotion,
  pocao_suprema: supremepotion,
  orvalho_santo: holydew,
  panaceia: panacea,
  eter_menor: smallether,
  eter: ether,
  eter_supremo: supremeether,
  incenso_mana: incense,
  extrato_arcano: arcane,
  elixir,
  megalixir: megaelixir,
  tonico: tonic,
  tonico_forte: strongtonic,
  erva_regenerante: herbs,
  cha_vigor: tea,
  extrato_forca: strength,
  extrato_ferro: ironflask,
  extrato_vento: windbottle,
  repelente: repellent,
  repelente_forte: strongrepellent,
  po_fraqueza: weakpowder,
  acido_corrosivo: acid,
  po_ruina: ruin,
  nevoa_lenta: fog,
  bomba_fogo: firebomb,
  bomba_gelo: icebomb,
  bomba_trovao: thunderbomb,
  granada_sagrada: holygrenade
};
