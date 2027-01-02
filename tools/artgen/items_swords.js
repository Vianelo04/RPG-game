const ART = require('./espadas.json');
const { forge, mix } = require('./forge.js');

const KEY = '0123456789abcdefghijklmnopqrstuvwxyzABCDEF';
const SET = {
  espada_treino: ['common', '#ccd4ec', 0.2, []],
  espada_ferro: ['common', '#ccd4ec', 0.2, []],
  espada_aco: ['rare', '#b4d4ff', 0.26, [[104, 92, 3], [24, 30, 2]]],
  espada_cristal: ['superrare', '#b8dcff', 0.32, [[100, 78, 4], [34, 26, 3], [112, 108, 2], [60, 110, 3]]],
  vigilia_1: ['superrare', '#d8c4a8', 0.2, []],
  vigilia_2: ['superrare', '#e8d8b0', 0.24, [[106, 80, 3]]],
  vigilia_3: ['superrare', '#b8ecff', 0.32, [[104, 84, 3], [40, 28, 3]]],
  vigilia_4: ['legendary', '#ffd890', 0.34, [[106, 78, 4], [36, 30, 3], [88, 110, 2]]],
  vigilia_5: ['legendary', '#ffe098', 0.4, [[108, 76, 4], [34, 28, 3], [92, 108, 3], [58, 14, 2]]],
  vigilia_6: ['legendary', '#fff0a8', 0.52, [[108, 72, 4], [36, 24, 4], [98, 106, 3], [62, 12, 2], [116, 46, 2]], 12],
  espada_alvorada: ['divine', '#fff4b8', 0.62, [[112, 70, 4], [30, 18, 4], [104, 112, 3], [64, 10, 3], [118, 40, 2], [14, 60, 2]], 12]
};

function sword(id) {
  const [tier, halo, k, sparks, rays] = SET[id], { pal, rows } = ART[id], f = forge();
  f.back(tier, rays ? { rays } : {});
  f.glow(64, 64, 62, halo, k);
  const at = (x, y) => { const c = (rows[y] || '')[x]; return c && c !== '.' ? '#' + pal[KEY.indexOf(c)] : null; };
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    if (at(x, y)) { f.g[y][x] = at(x, y); f.own[y][x] = 1; } else if (at(x - 3, y - 3)) f.g[y][x] = mix(f.g[y][x], '#1a0c28', 0.38);
  }
  for (const [x, y, r] of sparks) f.spark(x, y, r, '#ffffff', halo);
  return f.g;
}

module.exports = Object.fromEntries(Object.keys(SET).map((id) => [id, () => sword(id)]));
