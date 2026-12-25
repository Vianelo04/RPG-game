(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const R = A.Retro;
  const T = 64;
  const TW = 128;
  const TH = 160;
  const DEEP = '#22151e';
  const SHADOW = '#1c1022';

  const BASE = {
    grass: ['#3d5034', '#4c623c', '#5a7243', '#6a824c', '#7f955a'],
    blade: ['#33462e', '#40573a', '#76904f', '#8ea463'],
    dirt: ['#5a4434', '#735842', '#8b6d52', '#a3876a', '#bca385'],
    cobble: ['#4b423d', '#6a5f56', '#83776b', '#9c907f', '#b6ab98'],
    grout: '#433a35',
    water: ['#24404f', '#2f5266', '#3b6579', '#527f8e', '#8db5ba'],
    foam: '#d4e2dc',
    wood: ['#3f2a20', '#5a3d2c', '#76523a', '#926a4a', '#ae875f'],
    darkwood: ['#2f1f1a', '#422c23', '#58392b', '#6e4a36', '#875f44'],
    roof: ['#55282a', '#713630', '#8c4638', '#a65c45', '#c07a5c'],
    plaster: ['#7f705c', '#9d8e75', '#b8a98b', '#ccbf9f', '#ded3b6'],
    stone: ['#45424a', '#5f5b62', '#7a757a', '#958f92', '#b1abab'],
    leaf: ['#263d2c', '#334f33', '#42633b', '#577a45', '#71914f'],
    metal: ['#2b2c36', '#43444f', '#5f606b', '#82838d', '#aeafb6'],
    sand: ['#8d7552', '#a68c64', '#bba177', '#cdb58c', '#ddc9a2'],
    glass: ['#2a3a4c', '#3c5468', '#577890', '#86a6b6', '#c4d8dc'],
    cloth: ['#6a2a2c', '#8a3a36', '#a84e40', '#e3d8c4', '#f2ebdc'],
    flowers: ['#d99aa0', '#e3c77c', '#e9e1d2', '#a9a3d4', '#d98a6e'],
    glow: ['#9a5a2a', '#d08a3a', '#f0b860', '#ffe0a0', '#fff6dc'],
    crystal: ['#24485a', '#2f6a78', '#46988f', '#82c6b4', '#d4f2e6'],
    path: 'cobble'
  };

  const SETS = {
    town: {},
    grass: { path: 'dirt', lamp: 'lantern', pillar: 'menhir', tree: 'oak' },
    valley: {
      path: 'dirt', lamp: 'lantern', pillar: 'menhir', tree: 'autumn',
      grass: ['#4a5134', '#5a633b', '#687243', '#78824b', '#8d955a'],
      blade: ['#3c4430', '#4a5236', '#86904f', '#a0a462'],
      leaf: ['#3a3a24', '#4f4a2a', '#6a5a30', '#8a6e38', '#a88a48'],
      leaf2: ['#4a2420', '#6e3424', '#94502c', '#b87038', '#d09048'],
      flowers: ['#d9a070', '#e3c77c', '#e9e1d2', '#c88a6e', '#b85e4a'],
      roof: ['#4a3020', '#62402a', '#7c5434', '#966a42', '#b08656']
    },
    coast: {
      path: 'dirt', lamp: 'lantern', pillar: 'menhir', tree: 'palm',
      grass: ['#4a5636', '#5a683e', '#6a7a47', '#7a8a50', '#909e60'],
      blade: ['#3c4a32', '#4a5a3a', '#86985a', '#a0b06c'],
      sand: ['#9a8660', '#b49c74', '#c8b288', '#d8c49c', '#e6d6b2'],
      water: ['#1f4652', '#285a68', '#336e7c', '#4a8a94', '#8ec0c0'],
      roof: ['#25323e', '#304250', '#3e5464', '#526a7a', '#6c8696']
    },
    north: {
      path: 'dirt', lamp: 'lantern', pillar: 'menhir', tree: 'fir',
      grass: ['#36503e', '#406048', '#4c7052', '#5a805c', '#6e946a'],
      blade: ['#2c4436', '#365240', '#6a8e66', '#86a87c'],
      leaf: ['#1e3a34', '#284a3e', '#335c48', '#447054', '#5a8662'],
      stone: ['#434852', '#5a606a', '#747a82', '#8e949a', '#acb0b4'],
      flowers: ['#a9b8e4', '#e3d4a0', '#eef0ea', '#c4a8d8', '#8ec8d0'],
      roof: ['#2a3034', '#363e44', '#465058', '#58646c', '#707c84']
    },
    garden: {
      path: 'dirt', lamp: 'lantern', pillar: 'menhir', tree: 'birch',
      grass: ['#3e5638', '#4a6840', '#587a48', '#688a50', '#7e9e5e'],
      leaf: ['#3a4a30', '#4a6038', '#5e7a44', '#789450', '#94ac62'],
      leaf2: ['#7a3a4c', '#9a5062', '#bc6c7c', '#d890a0', '#ecb8c0'],
      flowers: ['#e6a0b4', '#f0d88a', '#f4ecdc', '#b8a8e6', '#e8a07e']
    },
    forest: {
      path: 'dirt', lamp: 'lantern', pillar: 'menhir', tree: 'deep',
      grass: ['#2e4430', '#38523a', '#425e40', '#4f6c47', '#627e52'],
      blade: ['#26382a', '#304434', '#5e7a4a', '#78925a'],
      leaf: ['#1a2c24', '#22382c', '#2d4832', '#3c5c3a', '#527446'],
      leaf2: ['#1c2a2c', '#243a3a', '#2e4c46', '#3e6050', '#56785e'],
      flowers: ['#a8c8e8', '#d8d08a', '#e8e4d6', '#b0a0d8', '#88c0b0']
    },
    snow: {
      path: 'snowdirt', lamp: 'lantern', pillar: 'icespike', tree: 'snowpine', snowcap: true,
      leaf: ['#1c3034', '#243e40', '#2e4e4c', '#3e625a', '#52766a'],
      stone: ['#464a5a', '#5e6476', '#7a8090', '#969cab', '#b4b8c4'],
      wood: ['#3a2a26', '#523a30', '#6a4c3a', '#84604a', '#9e7a5e']
    },
    cave: {
      floor: 'cave', wall: 'rock', lamp: 'crystal', pillar: 'stalagmite', statue: 'idol',
      floorP: ['#2a2638', '#363046', '#423a54', '#504662', '#62567a'],
      stone: ['#2c2840', '#3c3654', '#4e466a', '#625a80', '#7a7298'],
      rockP: ['#24203a', '#342e4e', '#463e64', '#5a527a', '#726a92'],
      crystal: ['#1e4a5a', '#2a7080', '#3aa09c', '#78d4c4', '#d6fbf0'],
      water: ['#14283a', '#1c3a4e', '#264c62', '#3a6478', '#7aa8b4']
    },
    grotto: {
      floor: 'cave', wall: 'rock', lamp: 'lantern', pillar: 'stalagmite', statue: 'idol', wet: true,
      floorP: ['#2c3a3a', '#384846', '#465854', '#566a64', '#6c8078'],
      stone: ['#25302f', '#33403e', '#43524e', '#566660', '#6e7e76'],
      rockP: ['#1e2a2c', '#2a383a', '#38484a', '#4a5c5c', '#647672'],
      crystal: ['#2a4a5a', '#3a6a7a', '#5a9aa4', '#9acccc', '#e0f6f2'],
      water: ['#13303a', '#1a404c', '#22525e', '#336a74', '#7ab0b0']
    },
    quarry: {
      floor: 'gravel', wall: 'strata', lamp: 'brazier', pillar: 'timber', statue: 'idol', crate: 'minecart', log: 'timber',
      floorP: ['#4a3a30', '#5c4a3c', '#6e5a48', '#826c56', '#9a836a'],
      stone: ['#4a3c34', '#62503f', '#7a654e', '#94805f', '#ae9b78'],
      rockP: ['#3e2e28', '#56402f', '#6e553c', '#88704c', '#a48c62'],
      crystal: ['#6a3010', '#a0541a', '#d08a2a', '#f0b850', '#fff0b0'],
      bridge: 'scaffold'
    },
    desert: {
      floor: 'sandstone', wall: 'strata', lamp: 'brazier', pillar: 'obelisk', statue: 'idol', tree: 'cactus', path: 'flag',
      sand: ['#9a6e44', '#b4844f', '#c89a60', '#d8ae74', '#e6c48e'],
      grass: ['#5e5a34', '#6e6a3a', '#7e7842', '#8e864c', '#a29858'],
      blade: ['#4e4a2e', '#5e5a34', '#9a9050', '#b4a862'],
      stone: ['#6a4630', '#88603e', '#a47a4c', '#bc945e', '#d4b078'],
      rockP: ['#5e3c2a', '#7c5236', '#9a6c44', '#b88654', '#d0a26a'],
      floorP: ['#7a5636', '#946a44', '#ac8052', '#c29662', '#d6ae78'],
      crystal: ['#6a3010', '#a0541a', '#d08a2a', '#f0b850', '#fff0b0']
    },
    castle: {
      floor: 'flag', wall: 'blocks', lamp: 'brazier', pillar: 'redpillar', statue: 'knight', bridge: 'iron', banner: true,
      floorP: ['#2e2028', '#3c2a32', '#4a343c', '#5a4048', '#6e5058'],
      stone: ['#2e2430', '#3e3140', '#504252', '#645468', '#7c6c80'],
      rockP: ['#2c2028', '#3e2c36', '#523a46', '#684a58', '#80606e'],
      cloth: ['#4a1418', '#6e1e22', '#94302c', '#c4a050', '#e8d08a'],
      crystal: ['#5a1420', '#8a2030', '#c03a40', '#e87a6a', '#ffd0c0']
    },
    ruins: {
      floor: 'marble', wall: 'blocks', lamp: 'crystal', pillar: 'marble', statue: 'angel', bridge: 'stone', moss: true,
      floorP: ['#5e5a6e', '#747086', '#8a869c', '#a09cb0', '#bcb8c8'],
      stone: ['#4a4660', '#605a78', '#787290', '#928ca8', '#b0aac2'],
      rockP: ['#4a4660', '#605a78', '#787290', '#928ca8', '#b0aac2'],
      water: ['#1e3450', '#284466', '#34587a', '#4a7290', '#90b6c8'],
      crystal: ['#2a3a6a', '#3a5a9a', '#5a8ac8', '#9ac0ec', '#e4f0ff']
    },
    sanctuary: {
      floor: 'marble', wall: 'blocks', lamp: 'crystal', pillar: 'rune', statue: 'angel', bridge: 'stone', runes: true,
      floorP: ['#2e2a48', '#3a3658', '#48426a', '#58527e', '#6e6896'],
      stone: ['#262240', '#332e52', '#423c66', '#544e7c', '#6c6696'],
      rockP: ['#262240', '#332e52', '#423c66', '#544e7c', '#6c6696'],
      crystal: ['#3a2a6a', '#5a3e9a', '#8a66d0', '#bca0f0', '#f0e6ff'],
      voidP: ['#08060e', '#120e22', '#1e1836', '#30265a', '#7a64c0']
    },
    windtower: {
      floor: 'flag', wall: 'blocks', lamp: 'crystal', pillar: 'column', statue: 'bird', bridge: 'stone', glyph: 'wind',
      floorP: ['#4e4a48', '#625c58', '#78706a', '#8e857c', '#a89e92'],
      stone: ['#3e4650', '#525c66', '#68727c', '#7e8a92', '#9aa4aa'],
      rockP: ['#3e4650', '#525c66', '#68727c', '#7e8a92', '#9aa4aa'],
      water: ['#1c3a48', '#264c5c', '#305e70', '#467a88', '#88b8c0'],
      crystal: ['#2a5a5a', '#3a8080', '#5ab0a8', '#9ad8cc', '#e6fff6']
    },
    aurora: {
      floor: 'marble', wall: 'blocks', lamp: 'crystal', pillar: 'aurora', statue: 'angel', bridge: 'stone', runes: true,
      floorP: ['#6a6070', '#857a88', '#a096a0', '#bab0b4', '#d6ccc8'],
      stone: ['#4e4458', '#665a70', '#80748a', '#9a8ea2', '#b8acbc'],
      rockP: ['#4e4458', '#665a70', '#80748a', '#9a8ea2', '#b8acbc'],
      crystal: ['#1e5a5a', '#2a8a80', '#4ac0a4', '#9ae8c8', '#f0fff6'],
      metal: ['#5a4020', '#80602c', '#a88440', '#d0aa5a', '#f0d890']
    },
    void: {
      floor: 'ash', wall: 'obsidian', lamp: 'crystal', pillar: 'obsidian', statue: 'idol', bridge: 'stone',
      floorP: ['#2c2432', '#3a3040', '#483c50', '#584a60', '#6e5c76'],
      stone: ['#1a1622', '#262030', '#342c42', '#463c56', '#5c5070'],
      rockP: ['#1a1622', '#262030', '#342c42', '#463c56', '#5c5070'],
      crystal: ['#3a1450', '#5e1e78', '#9030a8', '#c868d8', '#f4c8ff'],
      voidP: ['#06040a', '#100a1c', '#1c1230', '#2e1c4c', '#7a3aa0']
    },
    abyss: {
      floor: 'ash', wall: 'obsidian', lamp: 'crystal', pillar: 'obsidian', statue: 'idol', bridge: 'stone',
      floorP: ['#1a1e2a', '#222838', '#2c3446', '#384256', '#4a566c'],
      stone: ['#141824', '#1e2434', '#2a3246', '#38425a', '#4c5872'],
      rockP: ['#141824', '#1e2434', '#2a3246', '#38425a', '#4c5872'],
      crystal: ['#12404a', '#1a6a6a', '#2aa090', '#7ae0bc', '#e0fff0'],
      voidP: ['#040810', '#08101e', '#0e1c30', '#1a3048', '#4ac0a8']
    },
    interior: {
      floor: 'wood', wall: 'room', lamp: 'candle', pillar: 'column', stall: 'shop', potted: true, lava: 'forge', rock: 'sacks', log: 'firewood',
      roomWall: ['#6e5a48', '#8a735c', '#a48c70', '#baa282', '#cdb898'],
      wains: ['#3a261c', '#4e3424', '#66452e', '#7e573a', '#966c48']
    },
    tavern: {
      floor: 'wood', wall: 'room', lamp: 'candle', pillar: 'column', stall: 'bar', potted: true, lava: 'forge', rock: 'sacks', log: 'firewood',
      wood: ['#34221a', '#4a3024', '#603f2e', '#7a5238', '#94684a'],
      roomWall: ['#5e4636', '#765a44', '#8e7052', '#a48662', '#b89a74'],
      wains: ['#2c1c16', '#3e281e', '#523628', '#684632', '#7e583e'],
      cloth: ['#4a2a3a', '#6a3a4c', '#8a4c5c', '#e3d8c4', '#f2ebdc']
    },
    forge: {
      floor: 'flag', wall: 'room', lamp: 'candle', pillar: 'column', stall: 'shop', potted: true, hearth: 'forge', rock: 'ore', log: 'firewood',
      floorP: ['#3a3234', '#4a4042', '#5a4e4e', '#6c5e5c', '#80706c'],
      roomWall: ['#5a4a42', '#6e5c52', '#847064', '#9a8676', '#ae9a88'],
      wains: ['#2a2424', '#3a3230', '#4a403c', '#5c5048', '#706256']
    },
    academy: {
      floor: 'tile', wall: 'room', lamp: 'candle', pillar: 'column', stall: 'shop', potted: true, lava: 'forge', rock: 'sacks', log: 'firewood', books: 'grand',
      floorP: ['#6a5e56', '#82746a', '#988a7c', '#ab9e8e', '#c0b4a2'],
      floorQ: ['#5e5450', '#736862', '#887c74', '#9c9086', '#b0a69a'],
      roomWall: ['#4e5a6a', '#5e6c7e', '#707e90', '#8492a2', '#9aa6b4'],
      wains: ['#2e2228', '#402e34', '#543c42', '#6a4c50', '#805e60']
    }
  };
  Object.keys(SETS).forEach(function (k) { SETS[k] = Object.assign({}, BASE, SETS[k]); });

  const BASE_NAMES = ['grass', 'tree', 'water', 'path', 'house', 'door', 'rock', 'flowers', 'fence', 'bridge', 'sand', 'wall', 'floor', 'chest', 'chest_open', 'sign', 'tallgrass', 'lava', 'ice', 'pillar', 'roof', 'lamp', 'table', 'bookshelf', 'stall', 'gravestone', 'mushroom', 'crystal', 'snow', 'stairs', 'void', 'cliff', 'statue', 'counter', 'barrel', 'crate', 'waystone', 'bush', 'window', 'bed', 'anvil', 'well', 'hearth', 'lockgate', 'seal', 'target', 'crackrock', 'bars', 'campfire', 'log', 'boat', 'net'];
  const EXTRA = ['wall_top', 'wall_hi', 'roof_t', 'roof_m', 'roof_b', 'roof_lt', 'roof_lm', 'roof_lb', 'roof_rt', 'roof_rm', 'roof_rb', 'roof_chimney', 'house_plain', 'house_el', 'house_er', 'bridge_v', 'door_house', 'fence_v', 'door_top', 'win_top', 'forge', 'rug', 'rug_n', 'rug_s', 'rug_w', 'rug_e'];
  const NAMES = BASE_NAMES.concat(EXTRA);
  const ANIM = { water: 4, lava: 4, flowers: 4, tallgrass: 4, crystal: 4, void: 4, waystone: 4, seal: 4, campfire: 4 };
  const VARIANTS = { grass: 4, snow: 4, sand: 4, path: 3, floor: 3, wall_top: 3, house: 2, wall: 2, wall_hi: 3 };
  const TALL = ['tree', 'lamp', 'pillar', 'crystal', 'statue', 'waystone', 'house_front', 'well', 'bookshelf', 'hearth', 'forge', 'bed', 'table'];
  const TALL_VAR = { tree: 3, pillar: 3, crystal: 3 };
  const TALL_FR = { lamp: 4, crystal: 4, hearth: 4, forge: 4 };
  const COLS = 4;
  const EAVE = 18;
  const BEAM = 22;

  A.tile64Info = { names: NAMES, anim: ANIM, variants: VARIANTS, tall: TALL, tallVariants: TALL_VAR, tallFrames: TALL_FR, size: T, tallSize: [TW, TH], sets: Object.keys(SETS), cols: COLS };

  const H = function (a, b, s) { return A.hash(a | 0, b | 0, s | 0); };
  const wrap = function (v) { return ((v % T) + T) % T; };

  function vnoise(x, y, s, cell) {
    const n = T / cell;
    const gx = x / cell, gy = y / cell;
    const x0 = Math.floor(gx), y0 = Math.floor(gy);
    const fx = gx - x0, fy = gy - y0;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const v = function (i, j) { return A.hash(((i % n) + n) % n, ((j % n) + n) % n, s); };
    const a = v(x0, y0), b = v(x0 + 1, y0), c = v(x0, y0 + 1), d = v(x0 + 1, y0 + 1);
    return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
  }

  function fbm(x, y, s) { return vnoise(x, y, s, 32) * 0.5 + vnoise(x, y, s + 11, 16) * 0.32 + vnoise(x, y, s + 23, 8) * 0.18; }

  function dk(c, k) { return A.mix(c, DEEP, k === undefined ? 0.55 : k); }

  function outline(b, k) {
    b.outline(function (n) { return dk(n.length > 7 ? n.slice(0, 7) : n, k === undefined ? 0.55 : k); });
  }

  function lightV(nx, ny) { return -0.6 * nx - 0.8 * ny; }

  function tone(p, v) {
    if (v > 0.55) return p[3];
    if (v > -0.2) return p[2];
    if (v > -0.75) return p[1];
    return p[0];
  }

  function tone5(p, v) {
    if (v > 0.85) return p[4];
    return tone(p, v);
  }

  function ball(b, cx, cy, rx, ry, p, bias) {
    b.ellipse(cx, cy, rx, ry, null, function (nx, ny, d) { return tone(p, lightV(nx, ny) + (bias || 0) - d * 0.3); });
  }

  function box(b, x, y, w, h, p, opt) {
    opt = opt || {};
    b.rect(x, y, w, h, p[2]);
    b.hline(x, x + w - 1, y, p[3]);
    b.vline(x, y, y + h - 1, p[3]);
    b.hline(x, x + w - 1, y + h - 1, p[1]);
    b.vline(x + w - 1, y, y + h - 1, p[1]);
    if (opt.edge) {
      b.hline(x - 1, x + w, y - 1, p[0]); b.hline(x - 1, x + w, y + h, p[0]);
      b.vline(x - 1, y - 1, y + h, p[0]); b.vline(x + w, y - 1, y + h, p[0]);
    }
  }

  function shadowEll(b, cx, cy, rx, ry, a) {
    b._sh = b._sh || [];
    b._sh.push([cx, cy, rx, ry, SHADOW + (a || '48')]);
  }

  function fin(b) {
    if (b._sh) {
      const list = b._sh;
      b._sh = null;
      const o = R.buf(b.w, b.h);
      list.forEach(function (s) { o.ellipse(s[0], s[1], s[2], s[3], s[4]); });
      for (let i = 0; i < b.c.length; i++) if (!b.c[i] && o.c[i]) b.c[i] = o.c[i];
    }
    return b;
  }

  function toCanvas(b) {
    const mc = A.makeCanvas(b.w, b.h);
    const img = mc.ctx.createImageData(b.w, b.h);
    for (let i = 0; i < b.c.length; i++) {
      const v = b.c[i];
      if (!v) continue;
      const h = v.slice(1);
      img.data[i * 4] = parseInt(h.slice(0, 2), 16);
      img.data[i * 4 + 1] = parseInt(h.slice(2, 4), 16);
      img.data[i * 4 + 2] = parseInt(h.slice(4, 6), 16);
      img.data[i * 4 + 3] = h.length >= 8 ? parseInt(h.slice(6, 8), 16) : 255;
    }
    mc.ctx.putImageData(img, 0, 0);
    return mc.canvas;
  }

  function spots(v, s, count, margin) {
    const out = [];
    margin = margin === undefined ? 4 : margin;
    let guard = 0;
    while (out.length < count && guard < count * 30) {
      guard++;
      const q = [margin + Math.floor(H(guard, v, s) * (T - margin * 2)), margin + Math.floor(H(guard, v, s + 1) * (T - margin * 2))];
      if (out.every(function (o) { return Math.abs(o[0] - q[0]) + Math.abs(o[1] - q[1]) > 12; })) out.push(q);
    }
    return out;
  }

  function softFill(b, p, s, lo, hi) {
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const n = fbm(x, y, s);
      const ck = (x + y) % 2 === 0;
      let c = p[2];
      if (n < lo - 0.03) c = p[1];
      else if (n < lo + 0.02) c = ck ? p[1] : p[2];
      else if (n > hi + 0.03) c = p[3];
      else if (n > hi - 0.02) c = ck ? p[3] : p[2];
      b.set(x, y, c);
    }
  }

  function patchFill(b, p, s, lo, hi) {
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const n = fbm(x, y, s);
      b.set(x, y, n < lo ? p[1] : n > hi ? p[3] : p[2]);
    }
  }

  function tuft(b, x, y, P, big) {
    const d = P.blade;
    const h = big ? 4 : 3;
    b.vline(x, y - h + 1, y, d[1]);
    b.vline(x + 2, y - h, y, d[1]);
    b.vline(x + 4, y - h + 2, y, d[1]);
    b.set(x + 1, y, d[1]); b.set(x + 3, y, d[1]);
    b.set(x + 2, y - h, d[3]);
    b.set(x, y - h + 1, d[2]);
    if (big) { b.vline(x - 2, y - 1, y, d[1]); b.set(x - 1, y, d[1]); b.set(x - 2, y - 1, d[2]); }
  }

  function blade(b, x, y, P, k) {
    const d = P.blade;
    const h = 2 + (k % 3);
    const lean = k % 4 === 0 ? 1 : k % 4 === 2 ? -1 : 0;
    for (let i = 0; i < h; i++) b.set(wrap(x + (i === h - 1 ? lean : 0)), wrap(y - i), i === h - 1 ? d[k % 5 === 0 ? 3 : 2] : d[1]);
  }

  function grassFill(b, S, v) {
    const p = S.grass;
    b.rect(0, 0, T, T, p[2]);
    for (let i = 0; i < 150; i++) {
      const x = Math.floor(H(i, v, 7) * T), y = Math.floor(H(i, v, 8) * T);
      const n = vnoise(x, y, 131, 16);
      if (n < 0.45) blade(b, x, y, S, i);
      else if (i % 3 === 0) b.set(x, y, n > 0.7 ? p[3] : p[1]);
    }
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(H(i, v, 17) * T), y = Math.floor(H(i, v, 18) * T);
      b.set(x, y, p[3]); b.set(wrap(x + 1), y, p[3]);
    }
    const n = [4, 6, 5, 3][v % 4];
    spots(v, 33, n, 6).forEach(function (q, i) { tuft(b, q[0], q[1], S, i % 3 === 0); });
    if (v === 2) {
      spots(v, 77, 4, 8).forEach(function (q, i) {
        const fc = S.flowers[i % 4];
        const x = q[0], y = q[1];
        b.set(x, y - 1, fc); b.set(x - 1, y, fc); b.set(x + 1, y, fc); b.set(x, y + 1, dk(fc, 0.25));
        b.set(x, y, S.flowers[1] === fc ? '#f4ecd8' : S.flowers[1]);
        b.set(x + 1, y + 2, S.blade[1]); b.set(x, y + 2, S.blade[1]);
      });
    }
    if (v === 3) {
      spots(v, 91, 3, 10).forEach(function (q, i) {
        const st = S.stone;
        const w = 3 + (i % 2), h = 2;
        b.rect(q[0], q[1], w, h, st[2]); b.hline(q[0], q[0] + w - 1, q[1], st[3]);
        b.hline(q[0], q[0] + w - 1, q[1] + h, dk(p[1], 0.25)); b.set(q[0] + w - 1, q[1] + 1, st[1]);
      });
    }
  }

  function cobbleFill(b, S, v) {
    const p = S.cobble;
    const N = 5;
    const seeds = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const cs = T / N;
      seeds.push([(i + 0.25 + H(i, j, 17 + v) * 0.5) * cs, (j + 0.2 + H(i, j, 29 + v) * 0.6) * cs, H(i, j, 41 + v)]);
    }
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      let d1 = 1e9, d2 = 1e9, best = null, bx = 0, by = 0;
      for (let k = 0; k < seeds.length; k++) {
        for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
          const sx = seeds[k][0] + ox * T, sy = seeds[k][1] + oy * T;
          const dx = x + 0.5 - sx, dy = (y + 0.5 - sy) * 1.15;
          const d = dx * dx + dy * dy;
          if (d < d1) { d2 = d1; d1 = d; best = seeds[k]; bx = dx; by = dy; } else if (d < d2) d2 = d;
        }
      }
      const e = Math.sqrt(d2) - Math.sqrt(d1);
      if (e < 1.7) { b.set(x, y, S.grout); continue; }
      const base = best[2] < 0.25 ? p[1] : best[2] > 0.8 ? p[3] : p[2];
      let c = base;
      const len = Math.sqrt(bx * bx + by * by) + 0.001;
      const facing = (-bx - by) / len;
      if (e < 3.6) {
        if (facing > 0.35) c = base === p[3] ? p[4] : p[3];
        else if (facing < -0.35) c = base === p[1] ? p[0] : p[1];
      }
      b.set(x, y, c);
    }
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(H(i, v, 51) * T), y = Math.floor(H(i, v, 52) * T);
      const c = b.get(x, y);
      if (c === p[2]) b.set(x, y, i % 3 ? p[1] : p[3]);
    }
  }

  function dirtFill(b, S, v) {
    const p = S.dirt;
    patchFill(b, p, 211 + v, 0.34, 0.7);
    spots(v, 61, 7, 4).forEach(function (q, i) {
      const w = 2 + (i % 3);
      b.hline(q[0], q[0] + w - 1, q[1], p[3]);
      b.hline(q[0], q[0] + w - 1, q[1] + 1, p[2]);
      b.hline(q[0] + 1, q[0] + w, q[1] + 2, p[1]);
      if (i % 2) b.set(q[0] + w, q[1] + 1, p[0]);
    });
    for (let i = 0; i < 40; i++) {
      const x = Math.floor(H(i, v, 71) * T), y = Math.floor(H(i, v, 72) * T);
      b.set(x, y, i % 2 ? p[1] : p[3]);
    }
  }

  function sandFill(b, S, v) {
    const p = S.sand;
    b.rect(0, 0, T, T, p[2]);
    const bands = [10 + v * 3, 31 + v * 2, 52 - v];
    bands.forEach(function (y0, k) {
      const ph = H(k, v, 311) * 6.28;
      for (let x = 0; x < T; x++) {
        const y = y0 + Math.round(Math.sin((x / T) * Math.PI * 2 + ph) * 3);
        if ((x + k * 7 + v * 5) % 22 > 16) continue;
        b.set(x, wrap(y), p[1]);
        b.set(x, wrap(y - 1), p[3]);
        if ((x + k) % 3 === 0) b.set(x, wrap(y + 1), A.mix(p[1], p[2], 0.5));
      }
    });
    for (let i = 0; i < 26; i++) b.set(Math.floor(H(i, v, 81) * T), Math.floor(H(i, v, 82) * T), i % 3 ? p[1] : p[4]);
    if (v === 3) spots(v, 321, 3, 8).forEach(function (q) { b.rect(q[0], q[1], 3, 2, p[1]); b.hline(q[0], q[0] + 2, q[1], p[3]); b.set(q[0] + 3, q[1] + 1, p[0]); });
  }

  function waterFill(b, S, f) {
    const p = S.water;
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const n = vnoise(wrap(x + f * 2), y, 401, 16) * 0.6 + vnoise(x, wrap(y + f), 402, 32) * 0.4;
      b.set(x, y, n < 0.3 ? p[1] : p[2]);
    }
    for (let i = 0; i < 12; i++) {
      const x0 = Math.floor(H(i, 0, 411) * T), y0 = 3 + Math.floor(H(i, 1, 411) * (T - 6));
      const len = 4 + Math.floor(H(i, 2, 411) * 8);
      const ph = (f + i) % 4;
      const sh = ph < 2 ? ph : 4 - ph;
      const l = Math.max(2, len - sh * 2);
      for (let k = 0; k < l; k++) b.set(wrap(x0 + sh + k), y0, i % 3 === 0 ? p[4] : p[3]);
      if (i % 2 === 0) for (let k = 1; k < l - 1; k++) b.set(wrap(x0 + sh + k), y0 + 1, p[1]);
    }
    for (let i = 0; i < 5; i++) {
      if ((f + i) % 4 !== 0) continue;
      const x = Math.floor(H(i, 5, 421) * T), y = Math.floor(H(i, 6, 421) * T);
      b.set(x, y, '#e6f0ea'); b.set(wrap(x + 1), y, p[4]);
    }
  }

  function lavaFill(b, S, f) {
    const p = ['#4a1614', '#8a2a1a', '#c4501e', '#e8862e', '#ffd070'];
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const n = fbm(x, wrap(y + f * 3), 451);
      b.set(x, y, n < 0.36 ? p[1] : n > 0.72 ? p[3] : n > 0.82 ? p[4] : p[2]);
    }
  }

  function voidFill(b, S, f) {
    const p = S.voidP || ['#0a0612', '#160e26', '#24183c', '#3a2660', '#6a4aa0'];
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const n = fbm(wrap(x + f), wrap(y + f), 461);
      b.set(x, y, n < 0.4 ? p[0] : n > 0.72 ? p[2] : p[1]);
    }
    for (let i = 0; i < 6; i++) if ((i + f) % 3 === 0) b.set(Math.floor(H(i, 1, 462) * T), Math.floor(H(i, 2, 462) * T), p[4]);
  }

  function iceFill(b, S) {
    const p = ['#4a6a8a', '#6a8eaa', '#8cb0c6', '#b6d2de', '#e2f0f4'];
    patchFill(b, p, 471, 0.36, 0.7);
    b.line(8, 50, 26, 30, p[4]); b.line(30, 20, 44, 8, p[4]); b.line(40, 58, 58, 40, p[3]);
  }

  function snowFill(b, S, v) {
    const p = ['#8e98b0', '#b2bacb', '#cdd3de', '#e2e6ee', '#f4f6fa'];
    softFill(b, p, 481 + v, 0.26, 0.8);
    spots(v, 44, 5, 6).forEach(function (q) { b.hline(q[0], q[0] + 3, q[1], p[1]); b.hline(q[0], q[0] + 2, q[1] - 1, p[4]); });
  }

  function floorFill(b, S, v) {
    const p = S.wood;
    for (let r = 0; r < 4; r++) {
      const y0 = r * 16;
      const off = (r % 2) * 24 + Math.floor(H(r, v, 501) * 8);
      for (let y = 0; y < 16; y++) for (let x = 0; x < T; x++) {
        const xx = wrap(x - off);
        let c = p[2];
        if (y === 0) c = p[3];
        if (y === 15) c = p[0];
        if (xx === 0) c = p[0];
        if (xx === 1 && y > 0 && y < 15) c = p[3];
        if (y > 2 && y < 14 && ((x * 7 + y * 3 + r * 11) % 23 === 0)) c = p[1];
        b.set(x, y0 + y, c);
      }
      for (let k = 0; k < 3; k++) {
        const gx = Math.floor(H(r, k, 503 + v) * T), gy = y0 + 4 + Math.floor(H(r, k, 504) * 8);
        b.hline(gx, gx + 6, gy, p[1]);
      }
    }
  }

  function stoneBricks(b, p, grout, rowH, seed, y0, y1) {
    for (let y = y0; y < y1; y++) {
      const r = Math.floor((y - y0) / rowH);
      const yy = (y - y0) % rowH;
      const off = (r % 2) * 10 + Math.floor(H(r, 0, seed) * 6);
      for (let x = 0; x < T; x++) {
        const bw = 20;
        const xx = wrap(x + off) % bw;
        const id = Math.floor(wrap(x + off) / bw);
        const t = H(r, id, seed + 3);
        const base = t < 0.3 ? p[1] : t > 0.78 ? p[3] : p[2];
        let c = base;
        if (yy === rowH - 1 || xx === bw - 1) c = grout;
        else if (yy === 0 || xx === 0) c = base === p[3] ? p[4] : p[3];
        else if (yy === rowH - 2 || xx === bw - 2) c = p[1];
        b.set(x, y, c);
      }
    }
  }

  function wallFill(b, S, v) {
    stoneBricks(b, S.stone, dk(S.stone[0], 0.3), 12, 601 + v, 0, T);
    for (let x = 0; x < T; x++) { b.set(x, T - 2, S.stone[0]); b.set(x, T - 1, dk(S.stone[0], 0.4)); }
  }

  function wallTop(b, S, v) {
    const p = S.stone;
    patchFill(b, [p[1], p[1], p[2], p[2], p[3]], 611 + v, 0.4, 0.66);
    spots(v, 612, 4, 6).forEach(function (q) { b.hline(q[0], q[0] + 4, q[1], p[3]); b.hline(q[0] + 1, q[0] + 5, q[1] + 1, p[0]); });
  }

  function wallHi(b, S, v) {
    stoneBricks(b, S.stone, dk(S.stone[0], 0.3), 12, 621 + v, 0, T);
  }

  function cliffFill(b, S) {
    const p = S.stone;
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const n = vnoise(x, y * 0.5, 631, 8);
      const band = Math.floor((x + Math.floor(n * 6)) / 9);
      const xx = (x + Math.floor(n * 6)) % 9;
      let c = band % 2 ? p[2] : p[1];
      if (xx === 0) c = p[3];
      if (xx === 8) c = p[0];
      b.set(x, y, c);
    }
    for (let x = 0; x < T; x++) { b.set(x, 0, p[4]); b.set(x, 1, p[3]); }
  }

  function shingles(b, S, y0, y1, seed, shade) {
    const p = S.roof;
    const rowH = 10;
    for (let y = y0; y < y1; y++) {
      const r = Math.floor((y + 64) / rowH);
      const yy = (y + 64) % rowH;
      for (let x = 0; x < T; x++) {
        const col = x % 8;
        const id = Math.floor(x / 8);
        const t = H(r, id, seed);
        const dim = t < 0.15 ? 1 : 0;
        const lift = t > 0.9 ? 1 : 0;
        let c;
        if (col < 2) c = p[3 - dim + lift > 4 ? 4 : 3 - dim + lift];
        else if (col < 5) c = p[2 - dim + lift];
        else if (col < 7) c = p[1];
        else c = p[0];
        if (yy === 0 && col < 6) c = col < 3 ? p[4] : p[3];
        if (yy === rowH - 2) c = col === 7 ? p[0] : p[1];
        if (yy === rowH - 1) c = (col === 0 || col === 7) ? p[0] : dk(p[0], 0.2);
        if (shade && y > y1 - 8 && c !== p[0]) c = c === p[4] ? p[3] : c === p[3] ? p[2] : p[1];
        b.set(x, y, c);
      }
    }
  }

  function plaster(b, S, y0, y1, seed) {
    const p = S.plaster;
    for (let y = y0; y < y1; y++) for (let x = 0; x < T; x++) {
      const n = fbm(x, y + 17, seed);
      b.set(x, y, n < 0.3 ? p[2] : n > 0.74 ? p[3] : p[2]);
    }
    for (let i = 0; i < 24; i++) {
      const x = Math.floor(H(i, 0, seed + 1) * T), y = y0 + Math.floor(H(i, 1, seed + 1) * (y1 - y0));
      b.set(x, y, i % 2 ? p[1] : p[3]);
    }
  }

  function beam(b, S, x, y, w, h) {
    const p = S.darkwood;
    b.rect(x, y, w, h, p[2]);
    if (h <= w) { b.hline(x, x + w - 1, y, p[3]); b.hline(x, x + w - 1, y + h - 1, p[0]); }
    else { b.vline(x, y, y + h - 1, p[3]); b.vline(x + w - 1, y, y + h - 1, p[0]); }
    for (let i = 0; i < Math.max(w, h) / 9; i++) {
      if (h <= w) b.hline(x + 2 + i * 9, x + 5 + i * 9, y + 1 + (i % Math.max(1, h - 2)), p[1]);
      else b.vline(x + 1 + (i % Math.max(1, w - 2)), y + 2 + i * 9, y + 5 + i * 9, p[1]);
    }
  }

  function brace(b, S, x0, y0, x1, y1) {
    const p = S.darkwood;
    b.line(x0, y0, x1, y1, p[2]); b.line(x0 + 1, y0, x1 + 1, y1, p[2]); b.line(x0 + 2, y0, x1 + 2, y1, p[1]);
    b.line(x0 - 1, y0, x1 - 1, y1, p[3]);
  }

  function upperWall(b, S, kind) {
    plaster(b, S, EAVE, T, 701);
    beam(b, S, 0, BEAM - 4, T, 5);
    for (let x = 0; x < T; x++) { b.set(x, BEAM + 1, S.plaster[1]); b.set(x, BEAM + 2, S.plaster[1]); b.set(x, BEAM + 3, A.mix(S.plaster[1], S.plaster[2], 0.5)); }
    if (kind !== 'l') beam(b, S, 0, BEAM, 4, T - BEAM);
  }

  function roofTile(b, S, row, edge) {
    const p = S.roof;
    if (row === 'b') {
      shingles(b, S, 0, EAVE - 3, 801, true);
      b.hline(0, T - 1, EAVE - 3, p[0]);
      beam(b, S, 0, EAVE - 2, T, 3);
      upperWall(b, S, edge);
      for (let x = 0; x < T; x++) { b.set(x, EAVE + 1, A.mix(S.plaster[1], SHADOW, 0.35)); b.set(x, EAVE + 2, S.plaster[1]); }
    } else {
      shingles(b, S, 0, T, 801, false);
      if (row === 't') {
        for (let y = 0; y < 9; y++) for (let x = 0; x < T; x++) {
          const xx = x % 8;
          let c = p[2];
          if (y === 0) c = p[0];
          else if (y === 1 || y === 2) c = xx < 6 ? p[4] : p[3];
          else if (y < 6) c = xx === 7 ? p[1] : p[3];
          else if (y === 6) c = p[1];
          else c = p[0];
          b.set(x, y, c);
        }
        for (let x = 0; x < T; x++) { const c = b.get(x, 9); b.set(x, 9, c === p[3] || c === p[4] ? p[2] : p[1]); }
      }
    }
    if (edge === 'l' || edge === 'r') {
      const x0 = edge === 'l' ? 0 : T - 6;
      const top = row === 't' ? 0 : 0;
      const bot = row === 'b' ? EAVE : T;
      const w = S.wood;
      for (let y = top; y < bot; y++) {
        b.hline(x0, x0 + 5, y, w[2]);
        b.set(x0, y, edge === 'l' ? w[3] : w[1]);
        b.set(x0 + 5, y, edge === 'l' ? w[1] : w[0]);
        b.set(edge === 'l' ? x0 + 1 : x0 + 4, y, edge === 'l' ? w[3] : w[1]);
      }
      for (let y = top; y < bot; y += 12) b.hline(x0 + 1, x0 + 4, y, w[1]);
      if (row === 'b') cornerPost(b, S, edge, EAVE + 1, T);
    }
  }

  function cornerPost(b, S, side, y0, y1) {
    const p = S.darkwood;
    const x0 = side === 'l' ? 0 : T - 6;
    b.rect(x0, y0, 6, y1 - y0, p[2]);
    b.vline(x0, y0, y1 - 1, side === 'l' ? p[0] : p[1]);
    b.vline(x0 + 1, y0, y1 - 1, p[3]);
    b.vline(x0 + 5, y0, y1 - 1, side === 'l' ? p[1] : p[0]);
    for (let y = y0 + 4; y < y1; y += 11) b.vline(x0 + 3, y, y + 3, p[1]);
  }

  function chimney(b, S) {
    const st = S.stone;
    const x0 = 38;
    for (let y = 0; y < 34; y++) for (let x = 0; x < 14; x++) {
      const r = Math.floor(y / 6), xx = (x + (r % 2) * 4) % 8;
      let c = st[2];
      if (y % 6 === 5 || xx === 7) c = st[0];
      else if (y % 6 === 0 || xx === 0) c = st[3];
      if (x === 0) c = st[3];
      if (x === 13) c = st[0];
      b.set(x0 + x, y + 2, c);
    }
    b.rect(x0 - 2, 0, 18, 4, st[3]); b.hline(x0 - 2, x0 + 15, 0, st[4]); b.hline(x0 - 2, x0 + 15, 3, st[1]);
    b.rect(x0 + 3, 0, 8, 2, '#2a2024');
    outline(b);
    shadowEll(b, x0 + 10, 37, 10, 3, '58');
  }

  function windowPane(b, S, cx, y0, h, wd) {
    const g = S.glass;
    const w = S.darkwood;
    const x0 = cx - wd / 2;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + wd; x++) {
      if (y < 0 || y >= T) continue;
      const lx = x - x0, ly = y - y0;
      let c;
      if (lx < 2 || lx >= wd - 2 || ly < 2) c = lx === 0 || ly === 0 ? w[3] : w[2];
      else if (lx === Math.floor(wd / 2) || lx === Math.floor(wd / 2) - 1 || ly === Math.floor(h / 2)) c = w[2];
      else {
        const diag = (lx + ly) % 14;
        c = ly < 5 ? g[1] : g[2];
        if (diag < 2 && ly > 3) c = g[3];
        if (lx === 2 || ly === 2) c = g[0];
      }
      b.set(x, y, c);
    }
    for (let x = x0 - 2; x < x0 + wd + 2; x++) {
      if (y0 + h >= 0 && y0 + h < T) b.set(x, y0 + h, w[3]);
      if (y0 + h + 1 >= 0 && y0 + h + 1 < T) b.set(x, y0 + h + 1, w[1]);
      if (y0 + h + 2 >= 0 && y0 + h + 2 < T) b.set(x, y0 + h + 2, w[0]);
    }
    for (let y = y0 - 1; y < y0 + h; y++) {
      if (y < 0 || y >= T) continue;
      b.set(x0 - 1, y, w[0]); b.set(x0 + wd, y, w[0]);
    }
    if (y0 - 1 >= 0) b.hline(x0 - 1, x0 + wd, y0 - 1, w[0]);
    const sh = S.shutter || ['#2e3a3a', '#3e5250', '#506a66', '#668480'];
    for (const sx of [x0 - 10, x0 + wd + 2]) {
      for (let y = y0; y < y0 + h; y++) {
        if (y < 0 || y >= T) continue;
        for (let x = sx; x < sx + 8; x++) {
          const lx = x - sx, ly = y - y0;
          let c = sh[2];
          if (lx === 0) c = sh[3];
          if (lx === 7) c = sh[0];
          if (ly % 5 === 4 && lx > 0 && lx < 7) c = sh[1];
          if (ly === 0) c = sh[3];
          if (ly === h - 1) c = sh[0];
          b.set(x, y, c);
        }
        b.set(sx - 1, y, dk(sh[0], 0.4)); b.set(sx + 8, y, dk(sh[0], 0.4));
      }
      if (y0 - 1 >= 0) b.hline(sx - 1, sx + 8, y0 - 1, dk(sh[0], 0.4));
      if (y0 + h >= 0 && y0 + h < T) b.hline(sx - 1, sx + 8, y0 + h, dk(sh[0], 0.4));
    }
  }

  const WIN_TOP = 32;
  const WIN_H = 34;
  const WIN_W = 30;
  const DOOR_TOP = 26;
  const DOOR_W = 36;
  const FOUND = 52;

  function houseWall(b, S, kind, seed) {
    plaster(b, S, 0, FOUND, 711 + seed);
    beam(b, S, 0, 0, 4, FOUND);
    const st = S.stone;
    for (let y = FOUND; y < T; y++) for (let x = 0; x < T; x++) {
      const r = Math.floor((y - FOUND) / 6);
      const yy = (y - FOUND) % 6;
      const xx = (x + r * 7) % 13;
      let c = H(Math.floor((x + r * 7) / 13), r, 721) < 0.3 ? st[1] : st[2];
      if (yy === 5 || xx === 12) c = st[0];
      else if (yy === 0 || xx === 0) c = st[3];
      b.set(x, y, c);
    }
    b.hline(0, T - 1, FOUND, S.darkwood[1]);
    for (let x = 0; x < T; x++) {
      const hh = 2 + Math.floor(vnoise(x, 3, 731, 8) * 5);
      for (let y = FOUND - hh; y < FOUND; y++) if (b.get(x, y) === S.plaster[2] || b.get(x, y) === S.plaster[3]) b.set(x, y, A.mix(S.plaster[1], S.plaster[2], 0.4));
    }
    b.hline(0, T - 1, FOUND - 1, S.plaster[1]);
    if (kind === 'win') {
      windowPane(b, S, 32, WIN_TOP - 64, WIN_H, WIN_W);
      const w = S.wood;
      b.rect(14, 6, 36, 8, w[2]); b.hline(14, 49, 6, w[3]); b.hline(14, 49, 13, w[0]); b.vline(14, 6, 13, w[3]); b.vline(49, 6, 13, w[1]);
      for (let k = 0; k < 7; k++) {
        const fx = 16 + k * 5, fy = 3 + (k % 2);
        const fc = S.flowers[k % 4];
        b.rect(fx, fy, 3, 3, fc); b.set(fx + 1, fy + 1, '#f4ecd8'); b.set(fx + 2, fy + 2, dk(fc, 0.3));
        b.set(fx + 1, fy + 3, S.leaf[2]); b.set(fx + 3, fy + 3, S.leaf[3]); b.set(fx, fy + 4, S.leaf[2]);
      }
      for (let x = 15; x < 49; x++) { b.set(x, 15, A.mix(S.plaster[1], SHADOW, 0.3)); b.set(x, 16, S.plaster[1]); }
    } else if (kind === 'plain') {
      brace(b, S, 8, FOUND - 2, 30, 6);
    }
  }

  function doorPart(b, S, oy) {
    const w = S.wood;
    const x0 = 32 - DOOR_W / 2;
    const top = DOOR_TOP - 64;
    for (let gy = top; gy < FOUND + 4; gy++) {
      const y = gy - oy;
      if (y < 0 || y >= T) continue;
      const ly = gy - top;
      const arch = ly < 9 ? Math.round(9 - Math.sqrt(Math.max(0, 81 - (9 - ly) * (9 - ly)))) : 0;
      for (let x = x0 - 3; x < x0 + DOOR_W + 3; x++) {
        const lx = x - x0;
        const inArch = ly < 9 ? (Math.abs(lx + 0.5 - DOOR_W / 2) <= DOOR_W / 2 - (9 - Math.sqrt(Math.max(0, 81 - (9 - ly) * (9 - ly)))) * 1.6) : true;
        if (lx < 0 || lx >= DOOR_W) {
          if (ly > 6 && gy < FOUND) b.set(x, y, lx < 0 ? S.darkwood[lx === -3 ? 0 : 2] : S.darkwood[lx === DOOR_W + 2 ? 0 : 1]);
          continue;
        }
        if (!inArch) continue;
        const plank = Math.floor(lx / 6);
        let c = plank % 2 ? w[2] : w[1];
        if (lx % 6 === 0) c = w[0];
        if (lx % 6 === 1) c = w[3];
        if (ly === arch || ly === arch + 1) c = S.darkwood[2];
        if (gy > FOUND - 2) c = S.darkwood[0];
        if ((gy === 4 || gy === 40) && lx > 2 && lx < DOOR_W - 3) c = S.metal[1];
        if ((gy === 3 || gy === 39) && lx > 2 && lx < DOOR_W - 3) c = S.metal[3];
        if (lx === DOOR_W - 8 && gy > 16 && gy < 22) c = S.glow[2];
        if (lx === DOOR_W - 7 && gy > 16 && gy < 22) c = S.metal[0];
        b.set(x, y, c);
      }
      if (ly >= 0 && ly < 9 && y >= 0) {
        for (let x = x0 - 2; x < x0 + DOOR_W + 2; x++) {
          const lx = x - x0;
          const r = DOOR_W / 2 + 1;
          const d = Math.abs(lx + 0.5 - DOOR_W / 2) - (r - (9 - Math.sqrt(Math.max(0, 81 - (9 - ly) * (9 - ly)))) * 1.6 - 0.5);
          if (d > 0 && d < 2.2) b.set(x, y, S.darkwood[d < 1.1 ? 2 : 0]);
        }
      }
    }
    for (let gy = FOUND + 4; gy < T; gy++) {
      const y = gy - oy;
      if (y < 0 || y >= T) continue;
      const st = S.stone;
      b.hline(x0 - 4, x0 + DOOR_W + 3, y, gy === FOUND + 4 ? st[4] : gy === T - 1 ? st[0] : st[2]);
    }
  }

  function bridgeFill(b, S, vertical) {
    const w = S.wood;
    const at = function (a, o, c) { if (vertical) b.set(o, a, c); else b.set(a, o, c); };
    for (let a = 0; a < T; a++) {
      const k = a % 8;
      const id = Math.floor(a / 8);
      const t = H(id, vertical ? 1 : 2, 1301);
      const base = t < 0.3 ? w[1] : t > 0.75 ? w[3] : w[2];
      for (let o = 0; o < T; o++) {
        let c = base;
        if (k === 7) c = w[0];
        else if (k === 0) c = base === w[3] ? w[4] : w[3];
        else if (k === 6) c = w[1];
        if (k > 1 && k < 6 && ((o * 3 + id * 17) % 23 === 0)) c = w[1];
        if ((o === 10 || o === 53) && (k === 3 || k === 4)) c = S.metal[k === 3 ? 3 : 1];
        at(a, o, c);
      }
    }
    for (const side of [0, T - 7]) {
      for (let a = 0; a < T; a++) for (let d = 0; d < 7; d++) {
        let c = d === 0 ? (side === 0 ? w[3] : w[2]) : d === 6 ? w[0] : d < 3 ? w[2] : w[1];
        if (a % 16 === 15) c = w[0];
        at(a, side + d, c);
      }
      for (const pa of [4, 36]) for (let e = 0; e < 8; e++) for (let d = -1; d < 8; d++) {
        let c = e === 0 ? w[4] : e === 7 ? w[0] : d <= 0 ? w[3] : d >= 6 ? w[0] : w[2];
        at(pa + e, side + d, c);
      }
    }
  }

  function stairsFill(b, S) {
    const p = S.stone;
    for (let y = 0; y < T; y++) {
      const s = y % 12;
      for (let x = 0; x < T; x++) b.set(x, y, s < 2 ? p[4] : s < 4 ? p[3] : s > 9 ? p[0] : p[2]);
    }
  }

  function groundFor(b, S, name, v) {
    if (name === 'path') {
      const ps = S.floorP && S.path === 'cobble' ? 'flag' : S.path;
      if (ps === 'cobble') cobbleFill(b, S, v);
      else if (ps === 'flag') flagFill(b, S.floorP, 1471, v, 16);
      else if (ps === 'snowdirt') snowPath(b, S, v);
      else dirtFill(b, S, v);
      return;
    }
    if (name === 'sand') { sandFill(b, S, v); return; }
    if (name === 'snow') { snowFill(b, S, v); return; }
    if (name === 'floor') { floorStyle(b, S, v); return; }
    grassFill(b, S, v);
  }

  const OBJ = {};





  OBJ.bush = function (b, S) {
    const p = S.leaf;
    shadowEll(b, 33, 54, 24, 6);
    [[22, 40, 14, 12, 0], [42, 40, 14, 12, -0.15], [32, 30, 16, 13, 0.2], [32, 46, 18, 9, -0.35]].forEach(function (t) {
      b.ellipse(t[0], t[1], t[2], t[3], null, function (nx, ny, d, x, y) {
        const n = vnoise(x, y, 911, 4);
        return tone(p, lightV(nx, ny) + t[4] + (n - 0.5) * 0.7 - d * 0.2);
      });
    });
    outline(b);
  };

  OBJ.flowers = function (b, S, f) {
    const g = S.blade, L = S.leaf;
    const pts = [];
    for (let i = 0; i < 26; i++) pts.push([4 + Math.floor(H(i, 0, 951) * 56), 6 + Math.floor(H(i, 1, 951) * 52)]);
    pts.sort(function (a, c) { return a[1] - c[1]; });
    pts.forEach(function (q, i) {
      const x = q[0], y = q[1];
      b.set(x - 2, y + 3, L[2]); b.set(x - 1, y + 3, L[3]); b.set(x - 1, y + 4, L[1]);
      b.set(x + 2, y + 2, L[2]); b.set(x + 1, y + 3, L[1]); b.set(x + 2, y + 3, L[1]);
      b.vline(x, y + 2, y + 5, g[1]);
    });
    pts.forEach(function (q, i) {
      const sway = ((f + i) % 4 === 1) ? 1 : ((f + i) % 4 === 3) ? -1 : 0;
      const fx = q[0] + (i % 3 === 0 ? sway : 0), y = q[1];
      const fc = S.flowers[(i * 7) % S.flowers.length];
      const big = i % 4 === 0;
      b.set(fx, y - 1, fc); b.set(fx - 1, y, fc); b.set(fx + 1, y, fc); b.set(fx, y + 1, dk(fc, 0.2));
      if (big) { b.set(fx - 1, y - 1, fc); b.set(fx + 1, y - 1, A.mix(fc, '#ffffff', 0.3)); b.set(fx - 1, y + 1, dk(fc, 0.2)); b.set(fx + 1, y + 1, dk(fc, 0.3)); }
      b.set(fx - 1, y - 1, big ? A.mix(fc, '#ffffff', 0.4) : b.get(fx - 1, y - 1));
      b.set(fx, y, (i % 2) ? '#f0d68a' : '#f6efe0');
    });
  };

  OBJ.tallgrass = function (b, S, f) {
    const p = S.grass;
    const g = S.blade;
    const L = S.leaf;
    const n = 22;
    for (let i = 0; i < n; i++) {
      const x0 = 2 + Math.floor((i + H(i, 0, 921) * 0.9) * (T - 4) / n);
      const hgt = 24 + Math.floor(H(i, 1, 921) * 18);
      const lean = ((f + i) % 4 < 2 ? 1 : -1) * (i % 3 === 0 ? 2 : 1);
      const back = i % 2 === 0;
      for (let y = 0; y < hgt; y++) {
        const t = y / hgt;
        const x = x0 + Math.round(lean * t * t * 3);
        const yy = T - 3 - y - (back ? 4 : 0);
        const c = t > 0.82 ? g[3] : t > 0.5 ? (back ? L[3] : g[2]) : back ? L[2] : p[3];
        b.set(x, yy, c);
        if (t < 0.6) b.set(x + 1, yy, back ? L[1] : g[1]);
      }
    }
    for (let x = 0; x < T; x++) { b.set(x, T - 4, g[1]); b.set(x, T - 3, g[1]); b.set(x, T - 2, g[0]); b.set(x, T - 1, g[0]); }
    b.outline(function (c, x, y) { return y < T - 5 ? dk(c, 0.45) : null; });
  };





  OBJ.fence = function (b, S) {
    const w = S.wood;
    shadowEll(b, 32, 60, 34, 3, '38');
    [[0, 4], [T - 4, 4]].forEach(function () {});
    for (let x = 0; x < T; x++) {
      b.set(x, 28, w[3]); b.set(x, 29, w[2]); b.set(x, 30, w[2]); b.set(x, 31, w[1]);
      b.set(x, 42, w[3]); b.set(x, 43, w[2]); b.set(x, 44, w[2]); b.set(x, 45, w[1]);
    }
    [10, 42].forEach(function (x) {
      b.rect(x, 20, 8, 40, w[2]);
      b.vline(x, 20, 59, w[3]); b.vline(x + 1, 20, 59, w[3]); b.vline(x + 7, 20, 59, w[0]); b.vline(x + 6, 20, 59, w[1]);
      b.hline(x + 1, x + 6, 19, w[4]); b.set(x + 3, 18, w[3]); b.set(x + 4, 18, w[3]);
      b.vline(x + 4, 26, 32, w[1]); b.vline(x + 3, 46, 51, w[1]);
    });
    b.outline(function (c, x, y) { return (x === 0 || x === T - 1) && (y >= 28 && y <= 45) ? null : dk(c, 0.55); });
  };

  OBJ.fence_v = function (b, S) {
    const w = S.wood;
    shadowEll(b, 34, 60, 9, 3, '38');
    for (const rx of [27, 35]) { b.vline(rx, 0, T - 1, w[2]); b.vline(rx + 1, 0, T - 1, w[1]); }
    b.vline(27, 0, T - 1, w[3]);
    for (const py of [6, 38]) {
      b.rect(28, py, 8, 22, w[2]); b.vline(28, py, py + 21, w[3]); b.vline(29, py, py + 21, w[3]); b.vline(35, py, py + 21, w[0]); b.vline(34, py, py + 21, w[1]);
      b.hline(29, 34, py - 1, w[4]); b.vline(31, py + 6, py + 11, w[1]);
    }
    b.outline(function (c, x, y) { return (y === 0 || y === T - 1) ? null : dk(c, 0.55); });
  };

  OBJ.gravestone = function (b, S) {
    const p = S.stone;
    shadowEll(b, 34, 56, 18, 4);
    b.poly([18, 56, 18, 22, 22, 14, 32, 10, 42, 14, 46, 22, 46, 56], null, function (x, y) {
      const nx = (x - 32) / 14, ny = (y - 33) / 23;
      return tone(p, lightV(nx, ny) * 0.9 + (vnoise(x, y, 931, 8) - 0.5) * 0.4);
    });
    b.hline(26, 38, 24, p[0]); b.vline(32, 18, 34, p[0]); b.hline(26, 38, 25, p[3]); b.vline(33, 18, 34, p[3]);
    b.hline(24, 40, 40, p[1]); b.hline(24, 38, 44, p[1]);
    const g = S.blade;
    [[18, 55], [22, 56], [44, 55], [40, 56]].forEach(function (q) { b.vline(q[0], q[1] - 3, q[1], g[2]); b.set(q[0], q[1] - 3, g[3]); });
    b.rect(14, 54, 36, 4, p[1]); b.hline(14, 49, 54, p[3]);
    outline(b);
  };

  OBJ.mushroom = function (b, S) {
    shadowEll(b, 33, 56, 18, 4);
    const cap = ['#5a2228', '#7e3030', '#a24438', '#c4624a', '#e2a080'];
    const stem = ['#8a7a68', '#b0a088', '#d0c2a8', '#e6dac4', '#f4ecdc'];
    [[24, 42, 9, 8, 1], [42, 46, 6, 6, 0]].forEach(function (m) {
      b.rect(m[0] - 3, m[1], 6, 10, stem[2]); b.vline(m[0] - 3, m[1], m[1] + 9, stem[3]); b.vline(m[0] + 2, m[1], m[1] + 9, stem[1]);
      b.ellipse(m[0], m[1], m[2] + 3, m[3], null, function (nx, ny) { return ny > 0.5 ? cap[0] : tone5(cap, lightV(nx, ny) + 0.2); });
      b.set(m[0] - 4, m[1] - 3, stem[4]); b.set(m[0] + 2, m[1] - 5, stem[4]); b.set(m[0] + 3, m[1] - 2, stem[3]);
    });
    outline(b);
  };

  OBJ.stallTown = function (b, S) {
    const w = S.wood, c = S.cloth;
    shadowEll(b, 32, 60, 34, 4, '40');
    b.rect(0, 34, T, 24, w[2]);
    b.hline(0, T - 1, 34, w[4]); b.hline(0, T - 1, 35, w[3]); b.hline(0, T - 1, 57, w[0]);
    for (let x = 0; x < T; x += 16) b.vline(x, 36, 56, w[1]);
    [[6, 28, '#c86a40'], [18, 27, '#d8b24a'], [30, 28, '#8aa04a'], [44, 27, '#c86a40'], [54, 28, '#b0505a']].forEach(function (q) {
      b.ellipse(q[0], q[1] + 2, 5, 4, null, function (nx, ny) { return tone([dk(q[2], 0.4), dk(q[2], 0.2), q[2], A.mix(q[2], '#fff4d8', 0.35)], lightV(nx, ny)); });
    });
    for (let y = 0; y < 16; y++) for (let x = 0; x < T; x++) {
      const stripe = Math.floor(x / 8) % 2;
      let col = stripe ? c[2] : c[3];
      if (y === 15) col = stripe ? c[0] : A.mix(c[3], c[1], 0.5);
      else if (y > 11) col = stripe ? c[1] : A.mix(c[3], c[2], 0.25);
      else if (y < 2) col = stripe ? c[3] : c[4];
      b.set(x, y + 4, col);
    }
    for (let x = 0; x < T; x += 8) { b.set(x + 3, 20, Math.floor(x / 8) % 2 ? c[1] : c[3]); b.set(x + 4, 21, Math.floor(x / 8) % 2 ? c[0] : c[2]); }
    b.vline(2, 20, 34, w[1]); b.vline(61, 20, 34, w[1]);
    b.outline(function (col, x) { return (x === 0 || x === T - 1) ? null : dk(col, 0.55); });
  };



  OBJ.counter = function (b, S) {
    const w = S.wood;
    b.rect(0, 20, T, 40, w[2]); b.hline(0, T - 1, 20, w[4]); b.hline(0, T - 1, 21, w[3]); b.rect(0, 22, T, 6, w[3]); b.hline(0, T - 1, 28, w[0]);
    for (let x = 4; x < T; x += 20) { b.rect(x, 32, 14, 22, w[1]); b.hline(x, x + 13, 32, w[0]); b.vline(x + 13, 32, 53, w[3]); }
    b.outline(function (c, x) { return (x === 0 || x === T - 1) ? null : dk(c, 0.55); });
  };

  OBJ.barrel = function (b, S) {
    const w = S.wood;
    shadowEll(b, 33, 58, 18, 4);
    for (let y = 18; y < 58; y++) {
      const t = (y - 18) / 40;
      const hw = 14 + Math.round(Math.sin(t * Math.PI) * 3);
      for (let x = -hw; x <= hw; x++) {
        const nx = x / hw;
        let c = tone(w, -nx * 0.9 + 0.1);
        if ((x + hw) % 6 === 0) c = w[1];
        if (y === 24 || y === 25 || y === 50 || y === 51) c = nx < -0.4 ? S.metal[3] : nx > 0.4 ? S.metal[1] : S.metal[2];
        b.set(32 + x, y, c);
      }
    }
    b.ellipse(32, 19, 14, 4, null, function (nx, ny) { return ny < -0.2 ? w[3] : w[2]; });
    b.hline(24, 40, 19, w[1]);
    outline(b);
  };

  OBJ.crate = function (b, S) {
    const w = S.wood;
    shadowEll(b, 33, 58, 22, 4);
    b.rect(10, 18, 44, 38, w[2]);
    b.rect(10, 18, 44, 5, w[3]); b.hline(10, 53, 18, w[4]);
    b.rect(10, 51, 44, 5, w[1]);
    b.rect(10, 18, 5, 38, w[3]); b.rect(49, 18, 5, 38, w[1]);
    b.line(15, 50, 48, 23, w[1]); b.line(16, 50, 49, 23, w[1]); b.line(14, 50, 47, 23, w[3]);
    outline(b);
  };

  OBJ.bed = function (b, S) {
    const w = S.wood;
    shadowEll(b, 33, 60, 24, 3);
    b.rect(10, 4, 44, 56, w[2]); b.hline(10, 53, 4, w[4]);
    b.rect(14, 10, 36, 12, '#e8e2d4'); b.hline(14, 49, 10, '#fbf8f0'); b.hline(14, 49, 21, '#b8b0a0');
    b.rect(13, 24, 38, 32, '#7a4a5a'); b.hline(13, 50, 24, '#a06a78'); b.hline(13, 50, 30, '#5a3242');
    outline(b);
  };



  OBJ.well = function (b, S) {
    const st = S.stone, w = S.wood;
    shadowEll(b, 33, 58, 28, 5);
    b.ellipse(32, 30, 26, 11, null, function (nx, ny) { return ny < -0.2 ? st[3] : st[2]; });
    b.ellipse(32, 30, 19, 7, '#1c242c');
    b.ellipse(32, 32, 15, 4, S.water[1]);
    b.hline(24, 34, 31, S.water[3]);
    for (let y = 30; y < 56; y++) for (let x = 6; x < 59; x++) {
      const dx = (x - 32) / 26.5;
      if (y < 30 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 11) continue;
      const r = Math.floor((y - 30) / 7);
      const xx = (x + r * 5) % 11;
      let c = tone(st, -dx * 0.9 + 0.15);
      if ((y - 30) % 7 === 6 || xx === 0) c = st[0];
      b.set(x, y, c);
    }
    b.rect(8, 10, 4, 22, w[2]); b.vline(8, 10, 31, w[3]); b.rect(52, 10, 4, 22, w[1]); b.vline(55, 10, 31, w[0]);
    b.rect(6, 8, 52, 4, w[2]); b.hline(6, 57, 8, w[4]); b.hline(6, 57, 11, w[0]);
    b.vline(32, 12, 24, '#8a7a5a');
    b.rect(28, 22, 9, 8, w[1]); b.hline(28, 36, 22, w[3]); b.hline(28, 36, 25, S.metal[2]);
    outline(b);
  };

  OBJ.hearth = function (b, S, f) {
    const st = S.stone;
    b.rect(6, 8, 52, 52, st[2]); stoneBricks(b, st, st[0], 8, 941, 8, 22);
    b.rect(16, 26, 32, 30, '#1c1414');
    const fl = S.glow;
    for (let i = 0; i < 5; i++) {
      const hh = 8 + ((i * 3 + (f | 0)) % 4) * 3;
      b.vline(20 + i * 6, 54 - hh, 54, fl[2]); b.vline(21 + i * 6, 56 - hh, 54, fl[3]); b.set(20 + i * 6, 54 - hh, fl[4]);
    }
    outline(b);
  };



  OBJ.bars = function (b, S) {
    const m = S.metal;
    for (let x = 6; x < 60; x += 10) { b.rect(x, 0, 4, T, m[2]); b.vline(x, 0, T - 1, m[3]); b.vline(x + 3, 0, T - 1, m[0]); }
    b.rect(0, 10, T, 4, m[1]); b.rect(0, 50, T, 4, m[1]);
  };





  OBJ.campfire = function (b, S, f) {
    const w = S.wood, fl = S.glow;
    shadowEll(b, 33, 54, 22, 5, '50');
    [[14, 46, 50, 54], [14, 54, 50, 46]].forEach(function (l) { for (let k = 0; k < 5; k++) b.line(l[0], l[1] + k - 2, l[2], l[3] + k - 2, k === 0 ? w[3] : k === 4 ? w[0] : w[2]); });
    const st = S.stone;
    [[8, 52], [18, 57], [32, 59], [46, 57], [56, 52]].forEach(function (q) { b.ellipse(q[0], q[1], 5, 3.5, null, function (nx, ny) { return tone(st, lightV(nx, ny)); }); });
    const fr = f | 0;
    for (let i = 0; i < 7; i++) {
      const hh = 12 + ((i * 5 + fr * 3) % 7) * 3 - Math.abs(i - 3) * 3;
      const x = 23 + i * 3;
      for (let y = 0; y < hh; y++) {
        const t = y / hh;
        b.set(x + Math.round(Math.sin((y + fr * 3 + i) * 0.5) * (t * 1.5)), 48 - y, t < 0.35 ? fl[2] : t < 0.7 ? fl[3] : fl[4]);
        b.set(x + 1, 48 - y, t < 0.5 ? fl[1] : fl[2]);
      }
    }
    outline(b, 0.45);
  };

  OBJ.log = function (b, S) {
    const w = S.wood;
    shadowEll(b, 33, 54, 28, 5);
    b.rect(8, 30, 46, 20, w[2]); b.hline(8, 53, 30, w[3]); b.hline(8, 53, 31, w[3]); b.hline(8, 53, 49, w[0]);
    for (let i = 0; i < 5; i++) b.hline(12 + i * 7, 18 + i * 7, 36 + (i % 3) * 4, w[1]);
    b.ellipse(54, 40, 6, 10, null, function (nx, ny, d) { return d < 0.25 ? w[2] : d < 0.55 ? w[3] : d < 0.8 ? w[4] : w[1]; });
    outline(b);
  };

  OBJ.boat = function (b, S) {
    const w = S.wood;
    b.poly([4, 26, 60, 26, 52, 50, 12, 50], null, function (x, y, u, v) { return v < 0.15 ? w[4] : v < 0.5 ? w[2] : w[1]; });
    b.rect(10, 30, 44, 14, w[0]); b.rect(12, 32, 40, 12, w[1]); b.hline(12, 51, 38, w[2]);
    outline(b);
  };

  OBJ.net = function (b, S) {
    const c = '#c8bc9a';
    for (let i = 0; i < 8; i++) { b.line(4 + i * 8, 10, 4 + i * 8 + 10, 58, c); b.line(60 - i * 8, 10, 50 - i * 8, 58, c); }
    b.hline(2, 61, 10, S.wood[2]); b.hline(2, 61, 11, S.wood[1]);
    [[12, 30], [40, 24], [28, 48]].forEach(function (q) { b.ellipse(q[0], q[1], 3, 3, '#d8a050'); });
  };

  OBJ.bookshelf = function (b, S) {
    const w = S.wood;
    b.rect(4, 0, 56, T, w[1]); b.vline(4, 0, T - 1, w[3]); b.vline(59, 0, T - 1, w[0]);
    const cols = ['#8a3a36', '#3a5a7a', '#5a7a3a', '#a8843a', '#6a4a7a', '#3a6a6a'];
    [6, 26, 46].forEach(function (y, r) {
      b.rect(7, y, 50, 16, '#2a1c18');
      let x = 8;
      let k = r * 3;
      while (x < 56) { const bw = 3 + (k % 3); const bh = 11 + (k % 4); b.rect(x, y + 16 - bh, bw, bh, cols[k % cols.length]); b.vline(x, y + 16 - bh, y + 15, A.mix(cols[k % cols.length], '#ffffff', 0.25)); x += bw + 1; k++; }
      b.rect(5, y + 16, 54, 3, w[2]); b.hline(5, 58, y + 16, w[3]);
    });
  };

  OBJ.crystal = function (b, S, f) {
    const k = S.crystal;
    shadowEll(b, 33, 56, 18, 4);
    b.poly([32, 8, 42, 24, 40, 56, 24, 56, 22, 24], null, function (x, y, u) { return u < 0.3 ? k[4] : u < 0.5 ? k[3] : u > 0.78 ? k[1] : k[2]; });
    b.poly([16, 34, 24, 40, 24, 56, 12, 56, 10, 42], null, function (x, y, u) { return u < 0.45 ? k[3] : k[1]; });
    if ((f | 0) % 2) b.rect(28, 20, 2, 6, '#ffffff');
    outline(b);
  };

  OBJ.waystone = function (b, S, f) {
    const st = S.stone, k = S.crystal;
    shadowEll(b, 33, 58, 20, 4);
    b.poly([20, 20, 44, 20, 48, 58, 16, 58], null, function (x, y, u) { return u < 0.25 ? st[3] : u > 0.75 ? st[1] : st[2]; });
    b.poly([32, 6, 44, 20, 20, 20], null, function (x, y, u) { return u < 0.5 ? st[4] : st[2]; });
    b.vline(32, 26, 50, (f | 0) % 2 ? k[4] : k[3]); b.hline(26, 38, 34, (f | 0) % 2 ? k[4] : k[3]);
    outline(b);
  };

  OBJ.statue = function (b, S) {
    const st = S.stone;
    shadowEll(b, 33, 58, 18, 4);
    b.rect(18, 44, 28, 14, st[1]); b.hline(18, 45, 44, st[3]);
    b.ellipse(32, 18, 7, 8, null, function (nx, ny) { return tone(st, lightV(nx, ny)); });
    b.poly([22, 26, 42, 26, 44, 44, 20, 44], null, function (x, y, u) { return u < 0.3 ? st[3] : u > 0.7 ? st[1] : st[2]; });
    outline(b);
  };

  OBJ.pillar = function (b, S) {
    const st = S.stone;
    shadowEll(b, 34, 58, 18, 4);
    b.rect(20, 10, 24, 46, st[2]); b.vline(20, 10, 55, st[3]); b.vline(21, 10, 55, st[3]); b.vline(43, 10, 55, st[0]); b.vline(42, 10, 55, st[1]);
    b.rect(16, 4, 32, 6, st[3]); b.hline(16, 47, 4, st[4]);
    b.rect(16, 54, 32, 6, st[2]); b.hline(16, 47, 54, st[3]);
    outline(b);
  };

  OBJ.lamp = function (b, S) {
    const m = S.metal;
    shadowEll(b, 33, 60, 10, 3);
    b.rect(30, 16, 5, 44, m[2]); b.vline(30, 16, 59, m[3]); b.vline(34, 16, 59, m[0]);
    b.rect(24, 4, 17, 12, S.glow[3]); b.rect(28, 6, 9, 8, S.glow[4]);
    outline(b);
  };

  OBJ.tree = function (b, S) {
    const p = S.leaf;
    shadowEll(b, 34, 58, 24, 5);
    b.rect(28, 40, 9, 18, S.wood[2]);
    ball(b, 32, 26, 26, 22, p, 0);
    outline(b);
  };

  function pal(S, k, d) { return S[k] || S[d]; }

  function flagFill(b, p, s, v, rowH) {
    rowH = rowH || 22;
    const grout = p[0];
    const mid = A.mix(p[1], p[2], 0.5);
    for (let r = 0; r < Math.ceil(T / rowH) + 1; r++) {
      const y0 = r * rowH - (rowH * Math.ceil(T / rowH) - T);
      let x = -Math.floor(H(r, v, s) * 24);
      let id = 0;
      while (x < T) {
        const w = 26 + Math.floor(H(r, id, s + 1 + v) * 18);
        const t = H(r, id, s + 2 + v);
        const base = t < 0.3 ? mid : p[2];
        for (let yy = 0; yy < rowH; yy++) for (let xx = 0; xx < w; xx++) {
          const X = wrap(x + xx), Y = y0 + yy;
          if (Y < 0 || Y >= T) continue;
          let c = base;
          if (yy === rowH - 1 || xx === w - 1) c = grout;
          else if (yy === 0) c = p[3];
          else if (xx === 0) c = p[3];
          else if (yy === rowH - 2 || xx === w - 2) c = p[1];
          else if (H(X, Y, s + 9) > 0.93) c = (X + Y) % 2 ? p[1] : p[3];
          b.set(X, Y, c);
        }
        if (H(r, id, s + 5 + v) > 0.78) {
          const cx = wrap(x + 6 + Math.floor(H(r, id, s + 6) * (w - 14))), cy = y0 + 5 + Math.floor(H(r, id, s + 7) * (rowH - 11));
          if (cy > 1 && cy < T - 4) { b.line(cx, cy, wrap(cx + 4), cy + 2, p[1]); b.line(wrap(cx + 4), cy + 2, wrap(cx + 6), cy + 3, p[1]); }
        }
        x += w; id++;
      }
    }
  }

  function caveFloor(b, S, v) {
    const p = S.floorP;
    softFill(b, p, 1501 + v * 3, 0.3, 0.82);
    spots(v, 1511, 5, 5).forEach(function (q, i) {
      const w = 3 + (i % 3), h = 2 + (i % 2);
      b.rect(q[0], q[1], w, h, p[2]); b.hline(q[0], q[0] + w - 1, q[1], p[3]);
      b.hline(q[0], q[0] + w - 1, q[1] + h, p[0]); b.vline(q[0] + w, q[1], q[1] + h, p[0]);
    });
    if (v === 1) {
      const x0 = 14 + Math.floor(H(v, 1, 1521) * 30), y0 = 16 + Math.floor(H(v, 2, 1521) * 30);
      b.line(x0, y0, x0 + 5, y0 + 2, p[0]); b.line(x0 + 5, y0 + 2, x0 + 8, y0 + 6, p[0]); b.line(x0, y0 - 1, x0 + 5, y0 + 1, p[3]);
    }
    if (S.wet) {
      spots(v, 1531, 3, 8).forEach(function (q) { b.hline(q[0], q[0] + 5, q[1], S.water[3]); b.hline(q[0] + 1, q[0] + 3, q[1] + 1, S.water[2]); });
    }
    for (let i = 0; i < 24; i++) b.set(Math.floor(H(i, v, 1541) * T), Math.floor(H(i, v, 1542) * T), i % 3 ? p[1] : p[3]);
  }

  function gravelFill(b, S, v) {
    const p = S.floorP;
    softFill(b, p, 1601 + v, 0.3, 0.85);
    for (let i = 0; i < 160; i++) {
      const x = Math.floor(H(i, v, 1611) * T), y = Math.floor(H(i, v, 1612) * T);
      const k = i % 6;
      if (k === 0) { b.set(x, y, p[3]); b.set(wrap(x + 1), y, p[3]); b.set(x, wrap(y + 1), p[1]); b.set(wrap(x + 1), wrap(y + 1), p[0]); }
      else b.set(x, y, k < 4 ? p[1] : p[3]);
    }
    spots(v, 1621, v === 1 ? 6 : 3, 6).forEach(function (q, i) {
      const w = 4 + (i % 3), h = 3;
      b.rect(q[0], q[1], w, h, p[2]); b.hline(q[0], q[0] + w - 1, q[1], p[4]);
      b.hline(q[0], q[0] + w, q[1] + h, p[0]); b.vline(q[0] + w, q[1], q[1] + h, p[0]);
    });
    if (v === 2) for (let i = 0; i < 4; i++) { const x = 8 + i * 13, y = 12 + Math.floor(H(i, 2, 1631) * 36); b.line(x, y, x + 6, y + 3, p[1]); b.line(x, y - 1, x + 6, y + 2, p[3]); }
  }

  function marbleFill(b, S, v) {
    const p = S.floorP;
    const grout = dk(p[0], 0.3);
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const tx = Math.floor(x / 32), ty = Math.floor(y / 32);
      const lx = x % 32, ly = y % 32;
      const t = H(tx, ty, 1701 + v);
      const base = t < 0.3 ? p[2] : t > 0.75 ? p[3] : p[2];
      let c = base;
      const vein = Math.abs(Math.sin((x * 0.21 + y * 0.13) + vnoise(x, y, 1702 + v, 16) * 5));
      if (vein < 0.06) c = p[1];
      if (lx === 31 || ly === 31) c = grout;
      else if (lx === 0 || ly === 0) c = p[4];
      else if (lx === 1 || ly === 1) c = p[3];
      else if (lx === 30 || ly === 30) c = p[1];
      b.set(x, y, c);
    }
    if (v === 1) {
      b.line(10, 6, 18, 20, p[0]); b.line(18, 20, 16, 30, p[0]); b.line(18, 20, 28, 24, p[0]); b.line(40, 36, 50, 50, p[0]); b.line(11, 6, 19, 20, p[3]);
    }
    if (v === 2) {
      if (S.moss) {
        const m = ['#2e4a34', '#3c5e3e', '#4e7448', '#66884f'];
        for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
          const n = fbm(x, y, 1711);
          if (n > 0.6) b.set(x, y, n > 0.72 ? m[2] : n > 0.66 ? m[1] : (x + y) % 2 ? m[1] : b.get(x, y));
          if (n > 0.76) b.set(x, y, m[3]);
        }
      } else if (S.runes) {
        const k = S.crystal;
        b.ellipse(32, 32, 14, 14, null, function (nx, ny, d) { return d > 0.8 ? k[2] : d > 0.66 ? p[1] : null; });
        for (let a = 0; a < 6; a++) { const ang = a * Math.PI / 3; b.set(32 + Math.round(Math.cos(ang) * 9), 32 + Math.round(Math.sin(ang) * 9), k[3]); }
        b.rect(31, 31, 2, 2, k[3]);
      }
    }
  }

  function tileFill(b, S, v) {
    const p = S.floorP, q = S.floorQ || S.floorP;
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const tx = Math.floor(x / 32), ty = Math.floor(y / 32);
      const lx = x % 32, ly = y % 32;
      const P = (tx + ty) % 2 ? p : q;
      let c = P[2];
      if (lx === 31 || ly === 31) c = dk(P[0], 0.2);
      else if (lx === 0 || ly === 0) c = P[3];
      else if (lx === 30 || ly === 30) c = P[1];
      else if (Math.abs(lx - 15.5) + Math.abs(ly - 15.5) < 5) c = (tx + ty) % 2 ? P[3] : P[1];
      else if (H(x, y, 1801 + v) > 0.95) c = P[1];
      b.set(x, y, c);
    }
  }

  function ashFill(b, S, v) {
    const p = S.floorP, k = S.crystal;
    softFill(b, p, 1901 + v, 0.3, 0.85);
    const N = 4;
    const seeds = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) seeds.push([(i + 0.2 + H(i, j, 1911 + v) * 0.6) * 16, (j + 0.2 + H(i, j, 1912 + v) * 0.6) * 16]);
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      let d1 = 1e9, d2 = 1e9;
      for (const sd of seeds) for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        const dx = x + 0.5 - sd[0] - ox * T, dy = y + 0.5 - sd[1] - oy * T;
        const d = dx * dx + dy * dy;
        if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
      }
      const e = Math.sqrt(d2) - Math.sqrt(d1);
      if (e < 1.1) b.set(x, y, (v === 2 && vnoise(x, y, 1921, 16) > 0.55) ? k[1] : p[0]);
      else if (e < 2.2) b.set(x, y, p[3]);
      else if (e < 3.2 && (x + y) % 2) b.set(x, y, p[1]);
    }
    for (let i = 0; i < 20; i++) b.set(Math.floor(H(i, v, 1931) * T), Math.floor(H(i, v, 1932) * T), i % 4 ? p[4] : k[3]);
  }

  function snowPath(b, S, v) {
    const p = ['#7e88a0', '#949db2', '#a8b0c2', '#bcc3d2', '#d4d9e4'];
    softFill(b, p, 2001 + v, 0.3, 0.84);
    spots(v, 2011, 5, 6).forEach(function (q, i) {
      b.ellipse(q[0], q[1], 2.5, 3.5, p[1]); b.set(q[0] - 1, q[1] - 2, p[0]); b.hline(q[0] - 1, q[0] + 1, q[1] + 3, p[3]);
    });
    for (let i = 0; i < 24; i++) b.set(Math.floor(H(i, v, 2021) * T), Math.floor(H(i, v, 2022) * T), i % 2 ? '#7a6a5a' : p[4]);
  }

  function rugFill(b, S, part) {
    const c = S.rugP || ['#4a1c22', '#6e2a2c', '#8e3a34', '#c0904a', '#e6c47a'];
    if (part === 'rug') {
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
        const dx = Math.abs(x - 31.5), dy = Math.abs(y - 31.5);
        const dm = dx + dy;
        let col = c[2];
        if (dm < 6) col = c[4];
        else if (dm < 9) col = c[1];
        else if (dm > 20 && dm < 23) col = c[3];
        else if ((x + y) % 8 === 0 && dm > 26) col = c[1];
        if (((x >> 2) + (y >> 2)) % 2 === 0 && dm >= 9 && dm < 20 && (x + y) % 3 === 0) col = c[1];
        b.set(x, y, col);
      }
      return;
    }
    for (let i = 0; i < T; i++) for (let d = 0; d < 9; d++) {
      let col = d < 2 ? c[0] : d < 4 ? c[3] : d < 5 ? c[0] : d < 7 ? c[1] : null;
      if (d === 2 && i % 4 === 0) col = c[4];
      if (!col) continue;
      if (part === 'rug_n') b.set(i, d, col);
      else if (part === 'rug_s') b.set(i, T - 1 - d, col);
      else if (part === 'rug_w') b.set(d, i, col);
      else b.set(T - 1 - d, i, col);
    }
    if (part === 'rug_n' || part === 'rug_s') {
      const y = part === 'rug_n' ? 0 : T - 1;
      for (let i = 1; i < T; i += 3) b.set(i, y, '#e8dcc0');
    }
  }
  function capTop(b, S, v) {
    const p = S.rockP || S.stone;
    const ws = S.wall;
    const q = [dk(p[0], 0.3), p[0], A.mix(p[0], p[1], 0.5), p[1]];
    if (ws === 'blocks' || ws === 'obsidian') {
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
        const lx = x % 32, ly = y % 32;
        let c = q[1];
        if (lx === 31 || ly === 31) c = q[0];
        else if (lx === 0 || ly === 0) c = q[2];
        b.set(x, y, c);
      }
      if (S.moss) for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const n = fbm(x, y, 2703 + v); if (n > 0.7) b.set(x, y, n > 0.76 ? '#3c5e3e' : (x + y) % 2 ? '#2e4a34' : b.get(x, y)); }
      return;
    }
    if (ws === 'strata') {
      const sp = S.floorP || p;
      const r = [sp[1], sp[2], sp[2], sp[3], sp[4]];
      softFill(b, r, 2711 + v, 0.25, 0.85);
      spots(v, 2713, 5, 6).forEach(function (s0, i) { b.rect(s0[0], s0[1], 3, 2, sp[1]); b.hline(s0[0], s0[0] + 2, s0[1], sp[4]); });
      return;
    }
    softFill(b, [q[0], q[1], q[1], q[2], q[3]], 2711 + v, 0.3, 0.8);
    spots(v, 2712, 4, 6).forEach(function (s0, i) {
      const w = 4 + (i % 3);
      b.hline(s0[0], s0[0] + w, s0[1], q[3]); b.hline(s0[0] + 1, s0[0] + w + 1, s0[1] + 1, q[0]);
    });
  }

  function rockFace(b, S, v, lower) {
    const p = S.rockP || S.stone;
    const seed = 2101 + v * 7;
    const pts = [];
    const N = 3;
    for (let j = 0; j < N + 1; j++) for (let i = 0; i < N; i++) {
      pts.push([(i + 0.15 + H(i, j, seed) * 0.7) * (T / N), (j + 0.1 + H(i, j, seed + 1) * 0.8) * (T / N) * 0.9, H(i, j, seed + 2)]);
    }
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      let d1 = 1e9, d2 = 1e9, best = null, bx = 0, by = 0;
      for (const q of pts) for (let ox = -1; ox <= 1; ox++) {
        const dx = (x + 0.5 - q[0] - ox * T) * 0.85, dy = (y + 0.5 - q[1]) * 1.2;
        const d = dx * dx + dy * dy;
        if (d < d1) { d2 = d1; d1 = d; best = q; bx = dx; by = dy; } else if (d < d2) d2 = d;
      }
      const e = Math.sqrt(d2) - Math.sqrt(d1);
      if (e < 1.3) { b.set(x, y, p[0]); continue; }
      const len = Math.sqrt(bx * bx + by * by) + 0.001;
      const r = len / (len + e);
      const lv = (-bx * 0.6 - by * 0.8) / len * r;
      let val = lv * 1.6 + (best[2] - 0.5) * 0.5 + (vnoise(x, y, seed + 4, 8) - 0.5) * 0.35;
      let c = val > 0.75 ? p[4] : val > 0.25 ? p[3] : val > -0.4 ? p[2] : p[1];
      if (e < 2.6 && lv < 0) c = p[1];
      b.set(x, y, c);
    }
    if (S.crystal && S.floor === 'cave' && !S.wet && v === 1) {
      const k = S.crystal;
      b.poly([20, 44, 23, 30, 27, 44], null, function (x, y, u) { return u < 0.5 ? k[3] : k[1]; });
      b.poly([26, 46, 31, 32, 35, 46], null, function (x, y, u) { return u < 0.5 ? k[4] : k[2]; });
      b.line(19, 45, 36, 45, p[0]);
    }
    if (S.wet) for (let i = 0; i < 3; i++) { const x = 8 + Math.floor(H(i, v, 2111) * 48); b.vline(x, 10 + i * 5, 30 + i * 8, S.water[3]); b.set(x, 31 + i * 8, S.water[4]); }
    if (lower) {
      for (let x = 0; x < T; x++) {
        const hh = 3 + Math.floor(vnoise(x, 0, seed + 3, 8) * 4);
        for (let y = T - hh; y < T; y++) b.set(x, y, y === T - hh ? p[0] : dk(p[0], 0.25));
      }
      spots(v, seed + 5, 4, 4).forEach(function (q) {
        const x = q[0], y = T - 7 - (q[1] % 3);
        b.rect(x, y, 5, 4, p[2]); b.hline(x, x + 4, y, p[3]); b.hline(x, x + 4, y + 4, p[0]); b.vline(x + 5, y, y + 3, p[0]);
      });
    }
  }

  function strataFace(b, S, v, lower) {
    const p = S.rockP || S.stone;
    const seed = 2201;
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const off = Math.round(Math.sin(x * 0.09 + v) * 2 + vnoise(x, 0, seed, 16) * 3);
      const yy = y + off + 64;
      const band = Math.floor(yy / 11);
      const ly = yy % 11;
      const t = H(band, 0, seed + 1);
      const base = t < 0.3 ? p[1] : t > 0.7 ? p[3] : p[2];
      let c = base;
      if (ly === 0) c = base === p[3] ? p[4] : p[3];
      else if (ly === 10) c = p[0];
      else if (ly === 9) c = p[1];
      else if (vnoise(x, yy, seed + 3, 4) > 0.8) c = base === p[1] ? p[0] : p[1];
      b.set(x, y, c);
    }
    for (let i = 0; i < 3; i++) {
      const x = 8 + Math.floor(H(i, v, seed + 4) * 48), y = Math.floor(H(i, v, seed + 5) * 40);
      b.line(x, y, x + 2, y + 10, p[0]); b.line(x + 2, y + 10, x + 1, y + 18, p[0]); b.line(x + 1, y, x + 3, y + 10, p[3]);
    }
    if (S.crate === 'minecart' && v === 1) {
      const w = S.wood;
      for (const px of [10, 46]) {
        b.rect(px, 0, 7, T, w[2]); b.vline(px, 0, T - 1, w[3]); b.vline(px + 6, 0, T - 1, w[0]); b.vline(px + 5, 0, T - 1, w[1]);
        for (let y = 6; y < T; y += 18) b.hline(px + 1, px + 5, y, w[1]);
      }
      for (const py of [14, 44]) {
        b.rect(4, py, 56, 6, w[2]); b.hline(4, 59, py, w[4]); b.hline(4, 59, py + 5, w[0]); b.vline(4, py, py + 5, w[3]); b.vline(59, py, py + 5, w[0]);
        b.set(13, py + 2, S.metal[3]); b.set(49, py + 2, S.metal[3]);
      }
      b.line(17, 20, 45, 44, w[1]); b.line(17, 21, 45, 45, w[2]); b.line(17, 22, 45, 46, w[0]);
    }
    if (lower) {
      for (let x = 0; x < T; x++) {
        const hh = 3 + Math.floor(vnoise(x, 2, seed + 7, 8) * 4);
        for (let y = T - hh; y < T; y++) b.set(x, y, y === T - hh ? p[1] : p[0]);
      }
      spots(v, seed + 8, 5, 4).forEach(function (q, i) {
        const x = q[0], y = T - 5 - (i % 3);
        b.rect(x, y, 3 + (i % 2), 3, p[2]); b.hline(x, x + 2, y, p[4]);
      });
    }
  }

  function blockFace(b, S, v, lower, hi) {
    const p = S.stone;
    const seed = 2301 + v;
    const grout = dk(p[0], 0.35);
    const rowH = 16;
    for (let y = 0; y < T; y++) {
      const r = Math.floor(y / rowH), ly = y % rowH;
      const off = (r % 2) * 14 + Math.floor(H(r, v, seed) * 6);
      for (let x = 0; x < T; x++) {
        const bw = 28;
        const xx = wrap(x + off) % bw, id = Math.floor(wrap(x + off) / bw);
        const t = H(r, id, seed + 2);
        const base = t < 0.3 ? p[1] : t > 0.78 ? p[3] : p[2];
        let c = base;
        if (ly === rowH - 1 || xx === bw - 1) c = grout;
        else if (ly === 0 || xx === 0) c = base === p[3] ? p[4] : p[3];
        else if (ly === rowH - 2 || xx === bw - 2) c = p[1];
        else if (vnoise(x, y, seed + 4, 8) > 0.8) c = base === p[1] ? p[2] : p[1];
        b.set(x, y, c);
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = 4 + Math.floor(H(i, v, seed + 6) * 54), y = 2 + Math.floor(H(i, v, seed + 7) * 50);
      b.line(x, y, x + 3, y + 4, p[0]); b.line(x + 3, y + 4, x + 7, y + 5, p[0]);
    }
    if (S.moss && v !== 0) {
      const m = ['#2a4630', '#385a3a', '#4a7044', '#628a50'];
      for (let x = 0; x < T; x++) {
        const len = Math.floor(vnoise(x, v, seed + 8, 8) * 26) - 6;
        for (let y = 0; y < len; y++) b.set(x, y, y === len - 1 ? m[0] : (x + y) % 5 === 0 ? m[3] : y < 3 ? m[2] : m[1]);
      }
      [12, 30, 47].forEach(function (x, i) { const l = 22 + i * 9; for (let y = 0; y < l; y++) { b.set(x + Math.round(Math.sin(y * 0.3 + i) * 1.5), y, y % 4 === 0 ? m[3] : m[1]); } });
    }
    if (S.banner && v === 1 && !lower) {
      const c = S.cloth;
      for (let y = 0; y < 58; y++) for (let x = 18; x < 46; x++) {
        const tip = y > 44 ? Math.abs(x - 31.5) < (58 - y) * 1.1 : true;
        if (!tip) continue;
        let col = x < 21 ? c[2] : x > 42 ? c[0] : c[1];
        if (x === 21 || x === 42) col = c[3];
        if (y < 3) col = S.metal[3];
        b.set(x, y, col);
      }
      b.ellipse(31.5, 24, 7, 8, null, function (nx, ny, d) { return d > 0.6 ? c[3] : c[4]; });
      b.rect(30, 20, 4, 9, c[1]);
    }
    if (S.runes && v === 1) {
      const k = S.crystal;
      b.ellipse(32, 28, 11, 7, null, function (nx, ny, d) { return d > 0.7 ? k[3] : null; });
      b.ellipse(32, 28, 4, 4, null, function (nx, ny, d) { return d < 0.5 ? k[4] : k[2]; });
      b.line(32, 12, 32, 18, k[3]); b.line(32, 38, 32, 46, k[3]); b.line(18, 28, 14, 28, k[3]); b.line(46, 28, 50, 28, k[3]);
      b.line(33, 12, 33, 18, k[1]); b.line(33, 38, 33, 46, k[1]);
    }
    if (S.glyph === 'wind' && v === 1) {
      const k = S.crystal;
      for (let a = 0; a < 40; a++) {
        const ang = a * 0.32, r = 3 + a * 0.36;
        b.set(32 + Math.round(Math.cos(ang) * r), 30 + Math.round(Math.sin(ang) * r * 0.8), a % 2 ? k[2] : k[3]);
      }
    }
    if (hi) {
      b.rect(0, 0, T, 5, p[3]); b.hline(0, T - 1, 0, p[4]); b.hline(0, T - 1, 4, p[0]); b.hline(0, T - 1, 5, grout);
    }
    if (lower) {
      b.rect(0, T - 8, T, 8, p[1]); b.hline(0, T - 1, T - 8, p[3]); b.hline(0, T - 1, T - 1, grout); b.hline(0, T - 1, T - 2, p[0]);
      for (let x = 0; x < T; x += 16) b.vline(x, T - 7, T - 2, p[0]);
    }
  }

  function obsidianFace(b, S, v, lower) {
    const p = S.stone, k = S.crystal;
    const seed = 2401 + v;
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const fx = x + Math.floor((y + v * 9) * 0.35);
      const id = Math.floor(fx / 16), lx = fx % 16;
      const t = H(id, v, seed);
      const base = t < 0.4 ? p[1] : t > 0.8 ? p[3] : p[2];
      let c = base;
      if (lx === 0) c = p[0];
      else if (lx === 1) c = p[4];
      else if (lx === 2) c = p[3];
      else if (lx === 15) c = p[0];
      b.set(x, y, c);
    }
    const vx = 10 + Math.floor(H(v, 1, seed) * 40);
    let x = vx;
    for (let y = 0; y < T; y++) {
      x += Math.round((vnoise(0, y, seed + 2, 8) - 0.5) * 2);
      b.set(x, y, k[2]); b.set(x + 1, y, k[1]);
      if (y % 9 === 0) b.set(x - 1, y, k[3]);
    }
    if (lower) {
      for (let xx = 0; xx < T; xx++) { b.set(xx, T - 1, p[0]); b.set(xx, T - 2, p[0]); b.set(xx, T - 3, p[1]); }
    }
  }

  function roomFace(b, S, v, part) {
    const pl = S.roomWall, wn = S.wains;
    const seed = 2501 + v;
    const plaster0 = function (y0, y1) {
      for (let y = y0; y < y1; y++) for (let x = 0; x < T; x++) {
        const n = fbm(x, y + 9, seed);
        const ck = (x + y) % 2 === 0;
        b.set(x, y, n < 0.22 ? (ck ? pl[1] : pl[2]) : n > 0.82 ? (ck ? pl[3] : pl[2]) : pl[2]);
      }
      for (let i = 0; i < 18; i++) b.set(Math.floor(H(i, v, seed + 1) * T), y0 + Math.floor(H(i, v, seed + 2) * (y1 - y0)), i % 2 ? pl[1] : pl[3]);
    };
    if (part === 'top') {
      const d0 = dk(wn[0], 0.45), d1 = dk(wn[0], 0.25);
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) b.set(x, y, (y % 16 === 15) ? d0 : d1);
      for (let i = 0; i < 10; i++) { const x = Math.floor(H(i, v, seed + 4) * 56), y = Math.floor(H(i, v, seed + 5) * 4) * 16 + 6; b.hline(x, x + 6, y, wn[0]); }
      return;
    }
    if (part === 'hi') {
      plaster0(0, T);
      const w = S.darkwood;
      b.rect(0, 0, T, 7, w[2]); b.hline(0, T - 1, 0, w[3]); b.hline(0, T - 1, 6, w[0]); b.hline(0, T - 1, 7, dk(pl[1], 0.2));
      for (let x = 0; x < T; x++) b.set(x, 8, pl[1]);
      if (v === 1) {
        const fr = S.metal === BASE.metal ? ['#5a3a1a', '#7a5428', '#a07838', '#c8a050', '#e8d08a'] : S.metal;
        b.rect(16, 18, 32, 26, fr[2]); b.hline(16, 47, 18, fr[4]); b.vline(16, 18, 43, fr[3]); b.hline(16, 47, 43, fr[0]); b.vline(47, 18, 43, fr[1]);
        b.rect(19, 21, 26, 20, '#4a6a7a');
        b.rect(19, 33, 26, 8, '#5a7a4a'); b.rect(19, 30, 12, 4, '#6a8a5a'); b.ellipse(38, 26, 4, 3, '#e8d8a8');
        b.poly([24, 33, 30, 25, 36, 33], '#7a7a8a'); b.hline(28, 31, 26, '#e8e8f0');
        b.hline(17, 47, 44, A.mix(pl[1], SHADOW, 0.3));
      } else if (v === 2) {
        const w2 = S.wood, g = S.glass;
        b.rect(18, 14, 28, 34, w2[1]);
        b.rect(21, 17, 22, 28, g[2]); b.rect(21, 17, 22, 8, g[3]); b.line(24, 40, 38, 20, g[4]); b.line(25, 40, 39, 20, g[3]);
        b.vline(31, 17, 44, w2[2]); b.vline(32, 17, 44, w2[1]); b.hline(21, 42, 30, w2[2]);
        b.hline(18, 45, 14, w2[3]); b.vline(18, 14, 47, w2[3]); b.vline(45, 14, 47, w2[0]);
        b.rect(15, 47, 34, 4, w2[2]); b.hline(15, 48, 47, w2[4]); b.hline(15, 48, 50, w2[0]);
        const cl = S.cloth;
        b.rect(12, 12, 6, 36, cl[1]); b.vline(12, 12, 47, cl[2]); b.rect(46, 12, 6, 36, cl[1]); b.vline(51, 12, 47, cl[0]);
        b.hline(10, 53, 11, w2[0]); b.hline(10, 53, 10, w2[2]);
      }
      return;
    }
    plaster0(0, 30);
    const w = wn;
    for (let y = 30; y < T; y++) for (let x = 0; x < T; x++) {
      const lx = x % 32;
      let c = w[2];
      if (y < 34) c = y === 30 ? w[4] : y === 33 ? w[0] : w[3];
      else if (y >= T - 6) c = y === T - 6 ? w[3] : y === T - 1 ? dk(w[0], 0.3) : w[1];
      else {
        const ly = y - 34;
        if (lx === 0 || lx === 31) c = w[0];
        else if (lx === 4 || ly === 4) c = w[3];
        else if (lx === 27 || ly === T - 40 - 4) c = w[1];
        else if (lx > 4 && lx < 27 && ly > 4 && ly < T - 44) c = (x * 3 + y) % 13 === 0 ? w[1] : w[2];
        else c = w[1];
      }
      b.set(x, y, c);
    }
    for (let x = 0; x < T; x++) b.set(x, 29, A.mix(pl[1], SHADOW, 0.25));
  }

  function doorway(b, S, kind) {
    if (kind === 'room') {
      floorStyle(b, S, 0);
      const d = '#140c0a';
      for (let y = 30; y < T; y++) for (let x = 14; x < 50; x++) b.set(x, y, A.mix(b.get(x, y), d, Math.min(0.95, (y - 30) / 24)));
      const c = S.cloth;
      b.rect(16, 36, 32, 16, c[1]); b.hline(16, 47, 36, c[2]); b.hline(16, 47, 51, c[0]);
      for (let x = 18; x < 46; x += 3) b.vline(x, 39, 48, c[2]);
      return;
    }
    const p = S.rockP || S.stone;
    floorStyle(b, S, 0);
    b.poly([6, T, 6, 22, 14, 8, 32, 2, 50, 8, 58, 22, 58, T], null, function (x, y) {
      return tone(p, lightV((x - 32) / 26, (y - 32) / 30) + (vnoise(x, y, 2601, 8) - 0.5) * 0.4);
    });
    b.poly([14, T, 14, 26, 20, 16, 32, 11, 44, 16, 50, 26, 50, T], '#0c0810');
    b.poly([17, T, 17, 28, 22, 19, 32, 15, 42, 19, 47, 28, 47, T], null, function (x, y) { return A.mix('#0c0810', S.glow[1], Math.max(0, (y - 40) / 60)); });
  }
  function floorStyle(b, S, v) {
    const f = S.floor || 'wood';
    if (f === 'wood') floorFill(b, S, v);
    else if (f === 'flag') flagFill(b, S.floorP, 1401, v);
    else if (f === 'sandstone') flagFill(b, S.floorP, 1451, v, 20);
    else if (f === 'cave') caveFloor(b, S, v);
    else if (f === 'gravel') gravelFill(b, S, v);
    else if (f === 'marble') marbleFill(b, S, v);
    else if (f === 'tile') tileFill(b, S, v);
    else if (f === 'ash') ashFill(b, S, v);
    else floorFill(b, S, v);
  }

  function lumpRock(b, S, cx, cy, rx, ry, seed, p) {
    p = p || S.stone;
    const pts = [];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const r = 0.82 + H(i, 0, seed) * 0.22;
      pts.push(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r * (Math.sin(a) > 0 ? 0.8 : 1));
    }
    b.poly(pts, null, function (x, y) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const nn = vnoise(x, y, seed + 3, 8);
      return tone5(p, lightV(nx, ny) * 1.1 + (nn - 0.5) * 0.45 + 0.05);
    });
  }

  OBJ.rock = function (b, S) {
    if (S.rock === 'sacks') { OBJ.sacks(b, S); return; }
    if (S.rock === 'ore') { OBJ.ore(b, S); return; }
    const p = S.rockP || S.stone;
    shadowEll(b, 34, 54, 24, 6);
    lumpRock(b, S, 33, 38, 22, 17, 901, p);
    lumpRock(b, S, 15, 48, 8, 6, 911, p);
    b.line(28, 30, 34, 40, p[1]); b.line(34, 40, 31, 48, p[1]); b.line(42, 28, 46, 35, p[1]);
    b.line(29, 30, 35, 40, p[3]);
    b.hline(22, 27, 27, p[4]); b.hline(23, 25, 26, p[4]);
    if (S.snowcap) {
      const sn = ['#b8c0d0', '#d6dce6', '#eef2f8'];
      for (let x = 14; x < 52; x++) {
        let top = -1;
        for (let y = 0; y < T; y++) if (b.get(x, y)) { top = y; break; }
        if (top < 0) continue;
        const d = 3 + Math.round(Math.sin(x * 0.5) * 1.5);
        for (let y = top; y < top + d; y++) b.set(x, y, y === top + d - 1 ? sn[0] : x < 30 ? sn[2] : sn[1]);
      }
    }
    if (S.moss) for (let x = 20; x < 44; x++) { const y = 24 + Math.round(Math.abs(x - 32) * 0.5); if (H(x, 1, 921) > 0.4) { b.set(x, y, '#4e7448'); b.set(x, y + 1, '#385a3a'); } }
    outline(b);
  };

  OBJ.sacks = function (b, S) {
    const c = ['#6a5638', '#8a7048', '#a88a5a', '#c4a470', '#dcc08a'];
    shadowEll(b, 33, 56, 24, 5);
    [[22, 40, 12, 14, 0], [42, 40, 12, 14, 1], [32, 30, 12, 13, 2]].forEach(function (s) {
      b.ellipse(s[0], s[1], s[2], s[3], null, function (nx, ny, d, x, y) { return tone(c, lightV(nx, ny) + (vnoise(x, y, 931 + s[4], 4) - 0.5) * 0.3); });
      b.hline(s[0] - 4, s[0] + 4, s[1] - s[3] + 3, c[0]); b.rect(s[0] - 2, s[1] - s[3], 4, 3, c[1]);
    });
    b.set(30, 34, '#c8a050'); b.set(33, 36, '#c8a050'); b.hline(28, 31, 38, c[1]);
    outline(b);
  };

  OBJ.ore = function (b, S) {
    const st = ['#2a2628', '#3a3436', '#4c4446', '#5e5658', '#787072'];
    shadowEll(b, 33, 56, 26, 5);
    for (let i = 0; i < 9; i++) {
      const x = 14 + (i % 4) * 11 + (i > 3 ? 6 : 0), y = 50 - Math.floor(i / 4) * 10;
      lumpRock(b, S, x, y, 7, 6, 941 + i, st);
    }
    [[20, 46], [36, 40], [44, 50], [28, 34]].forEach(function (q) { b.rect(q[0], q[1], 2, 2, '#d08a3a'); b.set(q[0], q[1], '#f0c070'); });
    outline(b);
  };

  OBJ.crackrock = function (b, S) {
    const p = S.rockP || S.stone;
    shadowEll(b, 34, 56, 26, 6);
    lumpRock(b, S, 32, 36, 25, 21, 961, p);
    const d = dk(p[0], 0.3);
    const lines = [[20, 22, 30, 34], [30, 34, 26, 46], [30, 34, 42, 38], [42, 38, 48, 50], [30, 34, 36, 20], [26, 46, 20, 52]];
    lines.forEach(function (l) { b.line(l[0], l[1], l[2], l[3], d); b.line(l[0] + 1, l[1], l[2] + 1, l[3], d); b.line(l[0] - 1, l[1] - 1, l[2] - 1, l[3] - 1, p[3]); });
    b.rect(29, 33, 3, 3, d);
    [[14, 56], [50, 56], [44, 58]].forEach(function (q) { b.rect(q[0], q[1], 3, 2, p[2]); b.set(q[0], q[1], p[3]); });
    outline(b);
  };

  OBJ.chest = function (b, S, f, open) {
    const w = S.wood, m = S.metal, gd = ['#7a4e18', '#a8701e', '#d09a30', '#f0c850', '#fff0a8'];
    shadowEll(b, 33, 57, 24, 5);
    const x0 = 10, x1 = 53, yb = 54, ym = 32;
    if (open) {
      b.rect(x0 + 1, 12, x1 - x0 - 1, 16, w[1]);
      b.hline(x0 + 1, x1 - 1, 12, w[3]); b.hline(x0 + 1, x1 - 1, 27, w[0]);
      b.rect(x0 + 4, 15, x1 - x0 - 7, 10, dk(w[0], 0.4));
      b.rect(x0 + 3, ym - 4, x1 - x0 - 5, 6, '#1e120e');
      for (let i = 0; i < 9; i++) { const gx = x0 + 6 + i * 4, gy = ym - 3 + (i % 2); b.rect(gx, gy, 3, 2, gd[2 + (i % 2)]); b.set(gx, gy, gd[4]); }
    }
    for (let y = ym; y <= yb; y++) for (let x = x0; x <= x1; x++) {
      const lx = x - x0;
      let c = w[2];
      if ((y - ym) % 7 === 6) c = w[1];
      if (lx === 0 || y === ym) c = w[3];
      if (lx === x1 - x0 || y === yb) c = w[0];
      b.set(x, y, c);
    }
    if (!open) {
      for (let y = 16; y < ym; y++) {
        const t = (y - 16) / (ym - 16);
        for (let x = x0; x <= x1; x++) {
          let c = t < 0.2 ? w[4] : t < 0.5 ? w[3] : w[2];
          if (x === x0) c = w[3];
          if (x === x1) c = w[1];
          if (y === ym - 1) c = w[0];
          b.set(x, y, c);
        }
      }
      b.hline(x0 + 2, x1 - 2, 17, w[4]);
    }
    const bandTop = open ? ym : 16;
    [x0 + 5, x1 - 8].forEach(function (bx) {
      b.rect(bx, bandTop, 4, yb - bandTop + 1, m[2]); b.vline(bx, bandTop, yb, m[4]); b.vline(bx + 3, bandTop, yb, m[0]);
      for (let y = bandTop + 3; y < yb; y += 8) b.set(bx + 1, y, m[4]);
    });
    b.hline(x0, x1, yb - 3, m[1]); b.hline(x0, x1, yb - 4, m[3]);
    if (!open) {
      b.rect(28, ym - 5, 8, 10, gd[2]); b.hline(28, 35, ym - 5, gd[4]); b.vline(35, ym - 5, ym + 4, gd[0]); b.hline(28, 35, ym + 4, gd[0]);
      b.rect(31, ym - 1, 2, 4, '#2a1a10'); b.set(29, ym - 4, gd[4]);
    } else {
      b.rect(28, ym, 8, 6, gd[2]); b.hline(28, 35, ym, gd[4]); b.rect(31, ym + 2, 2, 3, '#2a1a10');
    }
    outline(b, 0.6);
  };

  OBJ.sign = function (b, S) {
    const w = S.wood;
    shadowEll(b, 34, 58, 14, 3);
    b.rect(29, 34, 6, 24, w[1]); b.vline(29, 34, 57, w[3]); b.vline(34, 34, 57, w[0]);
    b.rect(9, 12, 46, 24, w[2]);
    for (let y = 12; y < 36; y++) for (let x = 9; x < 55; x++) {
      let c = (y - 12) % 8 === 7 ? w[1] : w[2];
      if ((x * 5 + y * 3) % 29 === 0) c = w[1];
      b.set(x, y, c);
    }
    b.hline(9, 54, 12, w[4]); b.vline(9, 12, 35, w[3]); b.hline(9, 54, 35, w[0]); b.vline(54, 12, 35, w[0]);
    const pp = '#e8dcbc';
    b.rect(16, 16, 20, 15, pp); b.hline(16, 35, 16, '#f6eed8'); b.vline(35, 16, 30, '#c4b48e'); b.hline(16, 35, 30, '#c4b48e');
    [19, 22, 25].forEach(function (y, i) { b.hline(18, 33 - i * 3, y, '#7a6a58'); });
    b.set(25, 17, '#a8403a'); b.set(26, 17, '#a8403a');
    b.hline(40, 50, 20, w[0]); b.hline(40, 48, 24, w[0]); b.hline(40, 50, 28, w[0]);
    [[11, 14], [52, 14], [11, 33], [52, 33]].forEach(function (q) { b.set(q[0], q[1], S.metal[3]); });
    outline(b);
  };

  OBJ.lockgate = function (b, S) {
    const m = S.metal, st = S.rockP || S.stone;
    b.rect(0, 0, 8, T, st[2]); b.vline(0, 0, T - 1, st[3]); b.vline(7, 0, T - 1, st[0]);
    b.rect(56, 0, 8, T, st[1]); b.vline(56, 0, T - 1, st[3]); b.vline(63, 0, T - 1, st[0]);
    for (let y = 0; y < T; y += 10) { b.hline(0, 7, y, st[0]); b.hline(56, 63, y, st[0]); }
    for (let x = 11; x < 56; x += 9) {
      b.rect(x, 2, 4, 60, m[2]); b.vline(x, 2, 61, m[4]); b.vline(x + 3, 2, 61, m[0]);
      b.poly([x - 1, 62, x + 5, 62, x + 2, T - 1], m[1]);
    }
    [12, 40].forEach(function (y) { b.rect(8, y, 48, 5, m[1]); b.hline(8, 55, y, m[3]); b.hline(8, 55, y + 4, m[0]); for (let x = 12; x < 56; x += 9) b.set(x + 1, y + 2, m[4]); });
    const gd = ['#7a4e18', '#a8701e', '#d09a30', '#f0c850', '#fff0a8'];
    b.rect(24, 22, 16, 16, gd[2]); b.hline(24, 39, 22, gd[4]); b.vline(24, 22, 37, gd[3]); b.hline(24, 39, 37, gd[0]); b.vline(39, 22, 37, gd[0]);
    b.ellipse(32, 28, 2.5, 2.5, '#1a1010'); b.rect(31, 29, 3, 5, '#1a1010');
    for (let a = 0; a < 12; a++) { const ang = Math.PI + a * Math.PI / 11; b.set(32 + Math.round(Math.cos(ang) * 6), 22 + Math.round(Math.sin(ang) * 6), m[3]); b.set(32 + Math.round(Math.cos(ang) * 5), 22 + Math.round(Math.sin(ang) * 5), m[1]); }
    outline(b, 0.6);
  };

  OBJ.seal = function (b, S, f) {
    const c = S.crystal;
    const fr = f | 0;
    b.ellipse(32, 36, 28, 18, null, function (nx, ny, d) { return d > 0.9 ? c[1] : d > 0.82 ? c[3] : d > 0.55 && d < 0.6 ? c[2] : null; });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + fr * Math.PI / 16;
      const x = 32 + Math.round(Math.cos(a) * 20), y = 36 + Math.round(Math.sin(a) * 12.5);
      b.rect(x - 1, y - 1, 3, 3, k % 2 ? c[3] : c[2]); b.set(x, y, c[4]);
    }
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 - fr * Math.PI / 12;
      const a2 = a + Math.PI * 2 / 3;
      b.line(32 + Math.cos(a) * 11, 36 + Math.sin(a) * 7, 32 + Math.cos(a2) * 11, 36 + Math.sin(a2) * 7, c[3]);
    }
    const hh = 18 + (fr % 2) * 2;
    b.poly([32, 36 - hh, 37, 30, 32, 40, 27, 30], null, function (x, y, u) { return u < 0.5 ? c[4] : c[2]; });
    b.outline(function (col) { return dk(col, 0.45); });
  };

  OBJ.target = function (b, S) {
    const w = S.wood;
    shadowEll(b, 33, 58, 18, 4);
    b.line(22, 56, 30, 34, w[1]); b.line(23, 56, 31, 34, w[2]); b.line(42, 56, 34, 34, w[1]); b.line(41, 56, 33, 34, w[0]);
    b.rect(30, 40, 4, 17, w[1]); b.vline(30, 40, 56, w[3]);
    const R1 = ['#e8dcc0', '#b84038', '#e8dcc0', '#b84038', '#e8c050'];
    b.ellipse(32, 26, 20, 19, null, function (nx, ny, d) {
      const r = Math.sqrt(d);
      const ring = r > 0.82 ? 0 : r > 0.62 ? 1 : r > 0.42 ? 2 : r > 0.22 ? 3 : 4;
      let c = R1[ring];
      if (lightV(nx, ny) < -0.45 && r > 0.3) c = dk(c, 0.25);
      return c;
    });
    b.ellipse(32, 26, 21, 20, null, function (nx, ny, d) { return d > 0.9 ? '#8a6a48' : null; });
    b.line(40, 14, 34, 24, '#6a4a2a'); b.set(41, 13, '#e8e0d0'); b.set(42, 12, '#e8e0d0'); b.set(42, 14, '#c84a3a');
    outline(b);
  };

  OBJ.anvil = function (b, S) {
    const m = ['#24252c', '#383a44', '#4e505c', '#6e707c', '#a4a6b0'];
    const w = S.wood;
    shadowEll(b, 33, 58, 22, 5);
    b.poly([20, 58, 22, 40, 44, 40, 46, 58], null, function (x, y, u) { return u < 0.25 ? w[3] : u > 0.75 ? w[1] : w[2]; });
    b.ellipse(33, 40, 11, 3, null, function (nx, ny) { return ny < 0 ? w[4] : w[3]; });
    b.hline(22, 44, 48, w[0]); b.hline(21, 45, 54, w[0]);
    b.rect(26, 30, 14, 10, m[1]); b.vline(26, 30, 39, m[3]); b.vline(39, 30, 39, m[0]);
    b.rect(22, 34, 22, 6, m[2]); b.hline(22, 43, 34, m[3]); b.hline(22, 43, 39, m[0]);
    b.poly([6, 22, 14, 18, 50, 18, 54, 20, 54, 28, 40, 30, 26, 30, 14, 26], null, function (x, y, u, v) {
      if (v < 0.22) return m[4];
      if (v < 0.4) return m[3];
      return u > 0.8 ? m[1] : m[2];
    });
    b.hline(14, 50, 18, '#c8cad2');
    b.rect(44, 20, 3, 3, m[0]);
    b.rect(36, 12, 16, 4, w[2]); b.hline(36, 51, 12, w[3]); b.rect(32, 10, 6, 8, m[2]); b.hline(32, 37, 10, m[4]);
    outline(b, 0.6);
  };

  OBJ.table = function (b, S) {
    const w = S.wood;
    shadowEll(b, 33, 58, 27, 5);
    b.rect(5, 22, 54, 20, w[2]);
    for (let y = 22; y < 42; y++) for (let x = 5; x < 59; x++) if ((y - 22) % 7 === 6) b.set(x, y, w[1]);
    b.hline(5, 58, 22, w[4]); b.hline(5, 58, 23, w[3]); b.vline(5, 22, 41, w[3]); b.vline(58, 22, 41, w[1]);
    b.rect(5, 42, 54, 5, w[1]); b.hline(5, 58, 42, w[0]); b.hline(5, 58, 46, w[0]);
    b.rect(8, 47, 5, 11, w[1]); b.vline(8, 47, 57, w[2]); b.rect(51, 47, 5, 11, w[0]); b.vline(51, 47, 57, w[1]);
    const kind = S.stall === 'bar' ? 'tavern' : S.books === 'grand' ? 'study' : S.rock === 'ore' ? 'tools' : 'home';
    if (kind === 'tavern') {
      [[14, 20], [38, 18]].forEach(function (q) {
        b.rect(q[0], q[1] - 8, 8, 11, '#8a6a3a'); b.hline(q[0], q[0] + 7, q[1] - 8, '#f2ead6'); b.hline(q[0], q[0] + 7, q[1] - 7, '#e8dcc0');
        b.vline(q[0] + 8, q[1] - 5, q[1], '#6a4a2a'); b.vline(q[0] + 9, q[1] - 5, q[1], '#6a4a2a'); b.vline(q[0], q[1] - 8, q[1] + 2, '#a8884a');
      });
      b.ellipse(28, 32, 7, 3.5, '#d8d0c0'); b.ellipse(28, 31, 4, 2, '#b8783a');
    } else if (kind === 'study') {
      b.rect(12, 26, 14, 10, '#6a2a2a'); b.rect(13, 26, 12, 8, '#e8dcc0'); b.vline(19, 26, 34, '#8a7a6a');
      b.rect(32, 27, 18, 5, '#2a4a6a'); b.rect(33, 23, 16, 5, '#6a2a3a'); b.hline(33, 48, 23, '#8a4a5a');
      b.rect(50, 18, 3, 8, '#e8dcc0'); b.set(51, 16, '#ffd070'); b.set(51, 17, '#f09030');
    } else if (kind === 'tools') {
      b.rect(14, 28, 18, 3, '#5a5a64'); b.rect(30, 26, 6, 7, '#4a4a52'); b.hline(30, 35, 26, '#8a8a94');
      b.rect(40, 26, 12, 4, '#6a6a74'); b.line(38, 30, 52, 30, '#3a3a42');
    } else {
      b.rect(12, 24, 40, 14, S.cloth[3]); b.hline(12, 51, 24, S.cloth[4]); b.hline(12, 51, 37, A.mix(S.cloth[3], '#806040', 0.4));
      for (let x = 12; x < 52; x += 4) b.set(x, 38, S.cloth[3]);
      b.ellipse(26, 27, 6, 3, '#d8d0c0'); b.ellipse(26, 26, 3.5, 1.5, '#c89048');
      b.rect(38, 22, 6, 7, '#7a8aa0'); b.hline(38, 43, 22, '#b0c0d0'); b.set(44, 24, '#7a8aa0');
    }
    outline(b);
  };

  OBJ.stall = function (b, S) {
    if (!S.stall) { OBJ.stallTown(b, S); return; }
    const w = S.wood;
    b.rect(0, 14, T, 46, w[2]);
    b.rect(0, 14, T, 8, w[3]); b.hline(0, T - 1, 14, w[4]); b.hline(0, T - 1, 21, w[0]);
    for (let x = 0; x < T; x += 16) { b.rect(x + 2, 26, 12, 28, w[1]); b.hline(x + 2, x + 13, 26, w[0]); b.vline(x + 13, 26, 53, w[3]); b.set(x + 11, 40, S.metal[3]); }
    b.hline(0, T - 1, 58, w[0]); b.hline(0, T - 1, 59, dk(w[0], 0.3));
    if (S.stall === 'bar') {
      [[6, 12], [22, 13], [44, 12]].forEach(function (q, i) {
        b.rect(q[0], q[1] - 7, 7, 9, ['#8a6a3a', '#5a7a4a', '#7a3a3a'][i]); b.hline(q[0], q[0] + 6, q[1] - 7, '#f2ead6');
      });
      b.rect(34, 4, 5, 10, '#2a4a2a'); b.rect(35, 1, 3, 4, '#2a4a2a'); b.set(35, 6, '#6a9a6a');
    } else {
      const goods = [['#a8403a', '#d86050'], ['#d8b24a', '#f0d880'], ['#4a7aa0', '#80b0d0'], ['#6a8a3a', '#a0c060'], ['#8a5aa0', '#c090d8']];
      for (let i = 0; i < 6; i++) {
        const g = goods[i % goods.length];
        const x = 3 + i * 10;
        if (i % 2) { b.rect(x, 6, 7, 9, g[0]); b.rect(x + 2, 3, 3, 3, '#c8b898'); b.vline(x + 1, 7, 13, g[1]); }
        else { b.ellipse(x + 4, 10, 4, 4.5, null, function (nx, ny) { return lightV(nx, ny) > 0.2 ? g[1] : g[0]; }); b.set(x + 3, 5, '#e8e0d0'); }
      }
    }
    b.outline(function (c, x) { return (x === 0 || x === T - 1) ? null : dk(c, 0.55); });
  };

  OBJ.flowers_pot = function (b, S, f) {
    const pot = ['#5a2a1e', '#7a3a26', '#9a5034', '#b86a44', '#d08a5c'];
    const L = ['#22402a', '#2e5434', '#3e6c3e', '#548a4a', '#74a85c'];
    shadowEll(b, 33, 58, 14, 3);
    b.poly([22, 42, 42, 42, 39, 58, 25, 58], null, function (x, y, u) { return u < 0.3 ? pot[3] : u > 0.75 ? pot[1] : pot[2]; });
    b.rect(20, 39, 24, 5, pot[3]); b.hline(20, 43, 39, pot[4]); b.hline(20, 43, 43, pot[0]);
    const sway = (f | 0) % 4 === 1 ? 1 : (f | 0) % 4 === 3 ? -1 : 0;
    [[32, 10, 0], [22, 18, -1], [42, 18, 1], [26, 26, -1], [38, 26, 1], [32, 22, 0]].forEach(function (q, i) {
      b.ellipse(q[0] + (i === 0 ? sway : 0), q[1] + 6, 7, 10, null, function (nx, ny) { return tone(L, lightV(nx, ny) * 0.9 + (i % 2 ? -0.1 : 0.1)); });
      b.line(q[0], q[1] + 2, 32, 40, L[1]);
    });
    [[28, 14], [37, 20], [24, 26]].forEach(function (q, i) { const fc = S.flowers[i % 4]; b.rect(q[0], q[1], 3, 3, fc); b.set(q[0] + 1, q[1] + 1, '#f6efe0'); });
    outline(b);
  };

  OBJ.minecart = function (b, S) {
    const m = ['#2a2a30', '#3e3e48', '#565662', '#76767e', '#a0a0a8'];
    const w = S.wood;
    shadowEll(b, 33, 58, 26, 4);
    b.poly([6, 22, 58, 22, 52, 50, 12, 50], null, function (x, y, u, v) { return v < 0.12 ? m[4] : u < 0.2 ? m[3] : u > 0.8 ? m[1] : m[2]; });
    b.hline(6, 57, 22, m[4]); b.hline(8, 56, 26, m[1]);
    [16, 30, 44].forEach(function (x) { b.vline(x, 27, 49, m[1]); b.set(x, 30, m[4]); b.set(x, 45, m[4]); });
    const ore = ['#4a3a2a', '#6a5038', '#8a6a48', '#d08a2a', '#f0c060'];
    for (let i = 0; i < 9; i++) { const x = 12 + i * 5, y = 18 + (i % 3); b.ellipse(x, y, 4, 3.5, null, function (nx, ny) { return tone(ore, lightV(nx, ny)); }); }
    b.set(22, 16, ore[4]); b.set(38, 17, ore[3]);
    [18, 46].forEach(function (x) { b.ellipse(x, 52, 6, 6, null, function (nx, ny, d) { return d < 0.2 ? m[4] : d < 0.6 ? m[1] : m[2]; }); });
    outline(b, 0.6);
  };

  OBJ.timber = function (b, S) {
    const w = S.wood;
    shadowEll(b, 33, 56, 28, 5);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) {
      const cx = 18 + i * 14 + r * 7, cy = 48 - r * 11;
      b.rect(cx - 8, cy - 6, 2, 12, w[2]);
      b.ellipse(cx, cy, 7, 6, null, function (nx, ny, d) { return d < 0.15 ? w[2] : d < 0.45 ? w[3] : d < 0.75 ? w[4] : w[1]; });
    }
    b.line(8, 30, 56, 26, S.metal[1]);
    outline(b);
  };

  OBJ.firewood = function (b, S) {
    const w = S.wood;
    shadowEll(b, 33, 56, 26, 4);
    b.rect(10, 26, 4, 30, S.darkwood[2]); b.rect(50, 26, 4, 30, S.darkwood[2]);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) {
      const cx = 18 + i * 9 + (r % 2) * 4, cy = 50 - r * 8;
      b.ellipse(cx, cy, 5, 4.5, null, function (nx, ny, d) { return d < 0.3 ? w[3] : d < 0.7 ? w[4] : w[1]; });
    }
    outline(b);
  };
  function trunk(b, tw, cx, y0, y1, w0, w1, seed) {
    for (let y = y0; y < y1; y++) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const hw = Math.round(w0 + (w1 - w0) * t * t);
      for (let x = -hw; x <= hw; x++) {
        const nx = x / Math.max(1, hw);
        let c = tone(tw, -nx * 1.1 + 0.05);
        if (((x + 40) * 3 + y + seed) % 17 === 0 && Math.abs(nx) < 0.7) c = tw[1];
        if (Math.abs(x) === hw && t > 0.6) c = tw[1];
        b.set(cx + x, y, c);
      }
    }
  }

  function canopy(b, p, blobs, seed, roughK) {
    blobs.forEach(function (t, bi) {
      b.ellipse(t[0], t[1], t[2], t[3], null, function (nx, ny, d, x, y) {
        let v = lightV(nx, ny) * 0.9 + t[4] - d * 0.25;
        const n = vnoise(x, y, seed + bi, 8) * 0.6 + vnoise(x, y, seed + 100, 4) * 0.4;
        v += (n - 0.5) * (roughK || 0.9);
        return tone(p, v);
      });
    });
    for (let i = 0; i < 70; i++) {
      const x = 8 + Math.floor(H(i, 0, seed + 10) * (TW - 16)), y = 8 + Math.floor(H(i, 1, seed + 10) * 86);
      const col = b.get(x, y);
      if (!col) continue;
      if (col === p[2] || col === p[3]) { b.set(x, y, col === p[3] ? p[4] : p[3]); b.set(x + 1, y, col === p[3] ? p[4] : p[3]); b.set(x + 1, y + 1, p[1]); }
      else if (col === p[1]) { b.set(x, y, p[0]); b.set(x + 1, y + 1, p[0]); }
    }
    for (let i = 0; i < 24; i++) {
      const x = 10 + Math.floor(H(i, 3, seed + 20) * (TW - 20)), y = 20 + Math.floor(H(i, 4, seed + 20) * 70);
      const col = b.get(x, y);
      if (col === p[2]) { b.set(x, y, p[1]); b.set(x - 1, y + 1, p[1]); b.set(x + 1, y + 1, p[1]); }
    }
  }

  function oakTree(b, S, v, p) {
    const cx = TW / 2 + (v === 1 ? -4 : v === 2 ? 3 : 0);
    const sc = v === 1 ? 0.86 : v === 2 ? 0.94 : 1;
    const top = v === 1 ? 22 : 0;
    shadowEll(b, cx + 4, TH - 8, 34 * sc, 9, '50');
    trunk(b, S.wood, cx, 92, TH - 6, 8, 15, v);
    b.line(cx - 2, 110, cx - 4, 130, S.wood[1]); b.line(cx + 3, 104, cx + 2, 122, S.wood[1]);
    const L = [
      [[-26, 70, 24, 20, -0.05], [26, 70, 24, 20, -0.25], [0, 84, 30, 16, -0.45], [-18, 44, 24, 22, 0.2], [20, 46, 24, 22, 0.0], [0, 26, 24, 20, 0.35], [-34, 56, 14, 14, 0.0], [36, 58, 14, 14, -0.2], [0, 60, 26, 22, 0.05]],
      [[-20, 74, 22, 18, -0.1], [22, 72, 22, 18, -0.3], [0, 84, 26, 14, -0.45], [-12, 54, 22, 20, 0.2], [14, 54, 22, 20, 0.0], [0, 40, 20, 18, 0.35], [0, 64, 22, 18, 0.05]],
      [[-28, 66, 22, 22, -0.05], [24, 74, 26, 18, -0.3], [-4, 86, 28, 14, -0.45], [-20, 40, 22, 22, 0.25], [16, 48, 26, 22, 0.0], [-2, 24, 20, 18, 0.35], [34, 52, 14, 16, -0.15], [-38, 58, 12, 12, 0.0], [2, 58, 26, 22, 0.05]]
    ][v % 3];
    canopy(b, p, L.map(function (t) { return [cx + t[0] * sc, top + t[1] * (v === 1 ? 0.9 : 1), t[2] * sc, t[3] * sc, t[4]]; }), 2801 + v * 31);
    outline(b, 0.6);
  }

  function pineTree(b, S, v, p, snow) {
    const cx = TW / 2 + (v === 1 ? 3 : 0);
    const H0 = v === 1 ? 26 : 8;
    shadowEll(b, cx + 4, TH - 8, 26, 7, '50');
    trunk(b, S.wood, cx, TH - 34, TH - 6, 5, 7, v);
    const tiers = v === 1 ? 4 : 5;
    const span = TH - 30 - H0;
    for (let k = 0; k < tiers; k++) {
      const yt = H0 + Math.floor(k * span / (tiers + 0.6));
      const yb = H0 + Math.floor((k + 1.6) * span / (tiers + 0.6));
      const wb = 14 + k * 8 + (v === 1 ? -2 : 0);
      for (let y = yt; y <= yb; y++) {
        const t = (y - yt) / (yb - yt);
        const jag = (y === yb || y === yb - 1) ? 0 : 0;
        const hw = Math.max(1, Math.round(wb * t + jag));
        for (let x = -hw; x <= hw; x++) {
          const saw = ((x + 64 + k * 3) % 7);
          if (y > yb - 4 && saw > 3 + (yb - y)) continue;
          const nx = x / (wb + 1);
          const n = vnoise(cx + x, y, 3001 + k, 4);
          let val = -nx * 1.2 - t * 0.5 + 0.35 + (n - 0.5) * 0.7;
          b.set(cx + x, y, tone(p, val));
        }
        if (snow && y >= yt && y < yt + Math.round((yb - yt) * 0.45)) {
          const hw2 = Math.round(wb * t);
          for (let x = -hw2; x <= hw2; x++) {
            if (b.get(cx + x, y - 1) && b.get(cx + x, y - 2) && Math.abs(x) < hw2 - 1) continue;
            b.set(cx + x, y, x < 0 ? '#eef2f8' : '#d0d8e4');
            b.set(cx + x, y + 1, '#c0c8d8');
          }
        }
      }
    }
    if (snow) for (let i = 0; i < 18; i++) {
      const x = cx - 30 + Math.floor(H(i, v, 3011) * 60), y = H0 + 10 + Math.floor(H(i, v, 3012) * (span - 10));
      if (b.get(x, y)) { b.set(x, y, '#eef2f8'); b.set(x + 1, y, '#d6dce6'); }
    }
    outline(b, 0.6);
  }

  function birchTree(b, S, v, p) {
    const cx = TW / 2 + (v === 1 ? -3 : 2);
    shadowEll(b, cx + 4, TH - 8, 28, 7, '50');
    const bark = ['#6a6460', '#a8a29a', '#cfcac0', '#e6e2d8', '#f6f4ee'];
    trunk(b, bark, cx, 70, TH - 6, 5, 7, v);
    for (let y = 74; y < TH - 8; y += 7) { const x = cx - 3 + Math.floor(H(y, v, 3101) * 5); b.hline(x, x + 3, y, '#2a2624'); b.set(x + 1, y + 1, '#4a4440'); }
    b.line(cx, 92, cx - 18, 70, bark[2]); b.line(cx + 1, 86, cx + 16, 66, bark[1]);
    const L = [[0, 30, 22, 22, 0.35], [-20, 50, 20, 18, 0.1], [20, 52, 20, 18, -0.15], [0, 62, 24, 16, -0.3], [-10, 40, 16, 14, 0.25], [12, 38, 16, 14, 0.1]];
    canopy(b, p, L.map(function (t) { return [cx + t[0], t[1] + (v === 1 ? 8 : 0), t[2], t[3], t[4]]; }), 3121 + v);
    outline(b, 0.6);
  }

  function palmTree(b, S, v) {
    const cx = TW / 2 - 8 + v * 8;
    const bark = ['#4a3424', '#6a4c32', '#8a6644', '#a8825a', '#c2a074'];
    shadowEll(b, cx + 14, TH - 8, 30, 7, '50');
    const lean = v === 1 ? -0.18 : 0.22;
    let x = cx, topX = cx, topY = 40;
    for (let y = TH - 6; y > 40; y--) {
      const t = (TH - 6 - y) / (TH - 46);
      x = cx + lean * (t * t) * 90;
      const hw = 5 - Math.round(t * 1.5);
      for (let k = -hw; k <= hw; k++) {
        let c = tone(bark, -k / hw * 1.1 + 0.1);
        if ((y % 6) === 0) c = bark[0];
        if ((y % 6) === 1 && k < 0) c = bark[4];
        b.set(Math.round(x) + k, y, c);
      }
      topX = Math.round(x); topY = y;
    }
    const L = ['#2a3e24', '#36522c', '#466a34', '#5c843e', '#7a9e4c'];
    const fr = [[-1, -0.25, 46], [1, -0.2, 46], [-0.55, -0.85, 34], [0.6, -0.8, 34], [-0.95, 0.35, 38], [0.95, 0.3, 40], [0.1, -1, 26]];
    fr.forEach(function (f, i) {
      const len = f[2];
      for (let s = 0; s < len; s++) {
        const t = s / len;
        const px = topX + f[0] * s, py = topY + f[1] * s + t * t * 22;
        const wdt = Math.round(5 * Math.sin(t * Math.PI) + 1);
        for (let k = -wdt; k <= wdt; k++) {
          const c = k < 0 ? L[3] : k === 0 ? L[4] : L[2];
          b.set(Math.round(px), Math.round(py + k), (s % 4 === 0 && Math.abs(k) === wdt) ? null : (Math.abs(k) === wdt ? L[1] : c));
        }
      }
    });
    [[-4, 6], [3, 7], [0, 10]].forEach(function (q) { b.ellipse(topX + q[0], topY + q[1], 3.5, 3.5, null, function (nx, ny) { return tone(['#3a2a1a', '#5a3e22', '#7a5630', '#9a7444'], lightV(nx, ny)); }); });
    outline(b, 0.6);
  }

  function cactusTall(b, S, v) {
    const g = ['#2c4a30', '#3a6038', '#4c7a44', '#649452', '#84ae68'];
    const cx = TW / 2;
    if (v === 2) {
      shadowEll(b, cx + 3, TH - 8, 30, 6, '50');
      lumpRock(b, S, cx + 18, TH - 14, 14, 10, 3201, S.rockP || S.stone);
      [[cx - 12, TH - 20, 12, 14], [cx + 4, TH - 16, 9, 10]].forEach(function (c) {
        b.ellipse(c[0], c[1], c[2], c[3], null, function (nx, ny, d, x) { const rib = (x % 4) === 0; return rib ? g[1] : tone(g, lightV(nx, ny)); });
        b.set(c[0], c[1] - c[3], '#e88aa0'); b.set(c[0] - 1, c[1] - c[3], '#f0b0c0'); b.set(c[0] + 1, c[1] - c[3] + 1, '#e88aa0');
      });
      outline(b, 0.6);
      return;
    }
    if (v === 1) {
      const w = ['#3a2a22', '#55402e', '#6e543c', '#8a6c4e', '#a68a68'];
      shadowEll(b, cx + 3, TH - 8, 24, 6, '50');
      trunk(b, w, cx, 60, TH - 6, 4, 8, 3);
      const br = [[cx, 64, cx - 26, 30], [cx - 14, 48, cx - 30, 44], [cx, 80, cx + 28, 44], [cx + 18, 58, cx + 34, 52], [cx, 64, cx + 6, 24]];
      br.forEach(function (l, i) { for (let k = 0; k < 3; k++) b.line(l[0] + k - 1, l[1], l[2] + k - 1, l[3], k === 0 ? w[3] : k === 2 ? w[1] : w[2]); });
      outline(b, 0.6);
      return;
    }
    shadowEll(b, cx + 3, TH - 8, 22, 6, '50');
    const col = function (x0, y0, y1, hw) {
      for (let y = y0; y < y1; y++) {
        const r = y - y0 < hw ? Math.round(Math.sqrt(Math.max(0, hw * hw - (hw - (y - y0)) * (hw - (y - y0))))) : hw;
        for (let x = -r; x <= r; x++) {
          let c = tone(g, -x / hw * 1.1 + 0.15);
          if ((x + 64) % 4 === 0) c = g[1];
          if ((y + x) % 9 === 0 && Math.abs(x) > 1) c = '#e8dcb0';
          b.set(x0 + x, y, c);
        }
      }
    };
    col(cx, 26, TH - 6, 9);
    col(cx - 24, 58, 96, 6); b.rect(cx - 24, 92, 18, 9, g[2]); b.hline(cx - 24, cx - 8, 100, g[1]); b.hline(cx - 24, cx - 8, 92, g[3]);
    col(cx + 22, 46, 84, 6); b.rect(cx + 8, 80, 18, 9, g[2]); b.hline(cx + 8, cx + 26, 88, g[1]); b.hline(cx + 8, cx + 26, 80, g[3]);
    b.set(cx, 26, '#e88aa0'); b.set(cx - 1, 27, '#f0b0c0'); b.set(cx + 1, 27, '#e88aa0');
    outline(b, 0.6);
  }

  function iceSpike(b, S) {
    const k = ['#4a6a8e', '#6a90b4', '#94b8d4', '#c4dcec', '#f0f8ff'];
    const cx = TW / 2;
    shadowEll(b, cx + 4, TH - 8, 30, 7);
    [[cx - 18, 70, 12, 0.6], [cx + 20, 60, 12, 0.3], [cx, 24, 16, 0.9], [cx - 8, 92, 10, 0.4], [cx + 12, 98, 10, 0.2]].forEach(function (s) {
      b.poly([s[0], s[1], s[0] + s[2], TH - 8, s[0] - s[2], TH - 8], null, function (x, y, u) { return u < 0.3 ? k[4] : u < 0.5 ? k[3] : u > 0.8 ? k[0] : k[2]; });
    });
    b.line(cx - 2, 40, cx - 6, 120, k[4]);
    outline(b, 0.55);
  }

  function treeStyle(b, S, v) {
    const st = S.tree || 'oak';
    if (st === 'oak') { oakTree(b, S, v, S.leaf); return; }
    if (st === 'autumn') { oakTree(b, S, v, v === 1 ? S.leaf : S.leaf2); return; }
    if (st === 'deep') { if (v === 1) pineTree(b, S, 0, S.leaf2, false); else oakTree(b, S, v, v === 2 ? S.leaf2 : S.leaf); return; }
    if (st === 'fir') { if (v === 2) birchTree(b, S, 0, S.leaf); else pineTree(b, S, v, S.leaf, false); return; }
    if (st === 'birch') { if (v === 2) oakTree(b, S, 1, S.leaf); else birchTree(b, S, v, v === 1 ? S.leaf2 : S.leaf); return; }
    if (st === 'palm') { if (v === 2) oakTree(b, S, 1, S.leaf); else palmTree(b, S, v); return; }
    if (st === 'cactus') { cactusTall(b, S, v); return; }
    if (st === 'snowpine') { if (v === 2) iceSpike(b, S); else pineTree(b, S, v, S.leaf, true); return; }
    oakTree(b, S, v, S.leaf);
  }

  function flame(b, cx, by, w, h, f, g) {
    g = g || S_GLOW;
    for (let i = -w; i <= w; i++) {
      const hh = Math.max(2, Math.round(h * (1 - Math.abs(i) / (w + 1)) * (0.75 + 0.25 * Math.sin(f * 1.7 + i * 1.3))));
      for (let y = 0; y < hh; y++) {
        const t = y / hh;
        const sway = Math.round(Math.sin((y + f * 3) * 0.45) * t * 1.6);
        const c = t < 0.3 ? g[2] : t < 0.65 ? g[3] : g[4];
        b.set(cx + i + sway, by - y, Math.abs(i) === w && t > 0.2 ? g[1] : c);
      }
    }
    b.set(cx + ((f * 3) % 5) - 2, by - h - 3 - (f % 3), g[3]);
  }
  const S_GLOW = ['#7a2a10', '#c4501e', '#f08a2e', '#ffc860', '#fff4c0'];

  function lampStyle(b, S, f) {
    const st = S.lamp || 'street';
    const cx = TW / 2;
    if (st === 'street') { lampTall(b, S); return; }
    if (st === 'lantern') {
      const w = S.darkwood, m = S.metal, g = S.glow;
      shadowEll(b, cx + 3, TH - 6, 14, 4, '50');
      b.rect(cx - 3, 22, 7, TH - 28, w[2]); b.vline(cx - 3, 22, TH - 7, w[3]); b.vline(cx + 3, 22, TH - 7, w[0]);
      b.rect(cx - 3, 22, 24, 5, w[2]); b.hline(cx - 3, cx + 20, 22, w[3]); b.hline(cx - 3, cx + 20, 26, w[0]);
      b.line(cx + 2, 40, cx + 12, 27, w[1]); b.line(cx + 3, 40, cx + 13, 27, w[2]);
      b.vline(cx + 16, 27, 31, m[1]);
      b.rect(cx + 10, 31, 13, 4, m[2]); b.hline(cx + 10, cx + 22, 31, m[3]);
      b.rect(cx + 11, 35, 11, 16, g[2]); b.rect(cx + 13, 37, 7, 12, g[3]); b.rect(cx + 15, 39, 3, 7, (f | 0) % 2 ? g[4] : '#ffffff');
      b.vline(cx + 11, 35, 50, m[1]); b.vline(cx + 21, 35, 50, m[0]); b.vline(cx + 16, 35, 50, m[1]);
      b.rect(cx + 10, 51, 13, 3, m[2]); b.hline(cx + 10, cx + 22, 53, m[0]);
      b.rect(cx - 8, TH - 12, 17, 6, w[1]); b.hline(cx - 8, cx + 8, TH - 12, w[3]);
      outline(b, 0.55);
      return;
    }
    if (st === 'brazier') {
      const m = ['#2a2224', '#3e3234', '#564648', '#72605e', '#988480'];
      shadowEll(b, cx + 3, TH - 6, 20, 5, '50');
      b.rect(cx - 4, 70, 9, TH - 80, m[2]); b.vline(cx - 4, 70, TH - 11, m[3]); b.vline(cx + 4, 70, TH - 11, m[0]);
      b.poly([cx - 14, TH - 6, cx + 14, TH - 6, cx + 8, TH - 16, cx - 8, TH - 16], null, function (x, y, u) { return u < 0.3 ? m[3] : u > 0.7 ? m[1] : m[2]; });
      for (const ry of [84, 104]) { b.rect(cx - 6, ry, 13, 4, m[1]); b.hline(cx - 6, cx + 6, ry, m[3]); }
      b.poly([cx - 18, 52, cx + 18, 52, cx + 10, 70, cx - 10, 70], null, function (x, y, u, v) { return v < 0.2 ? m[4] : u < 0.3 ? m[3] : u > 0.75 ? m[1] : m[2]; });
      b.ellipse(cx, 53, 18, 4, null, function (nx, ny) { return ny < 0 ? m[3] : '#2a1410'; });
      for (let i = -12; i <= 12; i += 3) b.set(cx + i, 54, (i + (f | 0)) % 2 ? '#f08a2e' : '#c4501e');
      flame(b, cx, 52, 12, 26, f | 0, S_GLOW);
      outline(b, 0.5);
      return;
    }
    if (st === 'crystal') {
      const st2 = S.stone, k = S.crystal;
      shadowEll(b, cx + 3, TH - 6, 18, 5, '50');
      b.poly([cx - 10, TH - 6, cx + 10, TH - 6, cx + 6, 66, cx - 6, 66], null, function (x, y, u) { return tone(st2, (0.5 - u) * 1.8); });
      b.rect(cx - 13, TH - 14, 26, 8, st2[2]); b.hline(cx - 13, cx + 12, TH - 14, st2[3]); b.hline(cx - 13, cx + 12, TH - 7, st2[0]);
      b.rect(cx - 10, 62, 20, 5, st2[3]); b.hline(cx - 10, cx + 9, 62, st2[4]);
      const bob = [0, -1, -2, -1][(f | 0) % 4];
      b.poly([cx, 26 + bob, cx + 9, 42 + bob, cx, 58 + bob, cx - 9, 42 + bob], null, function (x, y, u, v) { return u < 0.45 ? (v < 0.5 ? k[4] : k[3]) : (v < 0.5 ? k[2] : k[1]); });
      b.line(cx - 3, 36 + bob, cx - 3, 46 + bob, '#ffffff');
      for (let i = 0; i < 3; i++) { const a = (f | 0) * 0.8 + i * 2.1; b.set(cx + Math.round(Math.cos(a) * 14), 42 + Math.round(Math.sin(a) * 6), k[4]); }
      outline(b, 0.5);
      return;
    }
    if (st === 'candle') {
      const m = ['#2a2420', '#3e342c', '#5a4a3a', '#7a6650', '#a08a6a'];
      shadowEll(b, cx + 3, TH - 6, 14, 4, '50');
      b.rect(cx - 2, 56, 5, TH - 64, m[2]); b.vline(cx - 2, 56, TH - 9, m[3]); b.vline(cx + 2, 56, TH - 9, m[0]);
      b.poly([cx - 12, TH - 6, cx + 12, TH - 6, cx + 4, TH - 14, cx - 4, TH - 14], null, function (x, y, u) { return u < 0.4 ? m[3] : m[1]; });
      b.line(cx - 16, 50, cx, 62, m[2]); b.line(cx + 16, 50, cx, 62, m[2]); b.line(cx - 16, 51, cx, 63, m[1]); b.line(cx + 16, 51, cx, 63, m[1]);
      [[cx - 16, 48], [cx, 42], [cx + 16, 48]].forEach(function (q, i) {
        b.rect(q[0] - 4, q[1], 9, 3, m[3]);
        b.rect(q[0] - 2, q[1] - 10, 5, 10, '#e8dcc0'); b.vline(q[0] - 2, q[1] - 10, q[1] - 1, '#f8f0e0'); b.vline(q[0] + 2, q[1] - 10, q[1] - 1, '#c8b898');
        flame(b, q[0], q[1] - 11, 1, 6 + ((f + i) % 3), (f | 0) + i, S_GLOW);
      });
      outline(b, 0.5);
      return;
    }
    lampTall(b, S);
  }

  function cylTone(p, nx, bias) {
    const pts = [[-1, 1.6], [-0.82, 2.4], [-0.62, 3.6], [-0.4, 3.7], [-0.22, 2.9], [0.12, 2.2], [0.36, 1.5], [0.6, 0.6], [0.76, 0.5], [0.86, 1.2], [0.95, 0.6], [1, 0.2]];
    let l = pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (nx <= pts[i][0]) { const q = (nx - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); l = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * q; break; }
      l = pts[i][1];
    }
    return l + (bias || 0) * 2.5;
  }

  function cylCol(p, l, x, y) {
    const i = Math.max(0, Math.min(4, Math.floor(l + 0.5)));
    const fr = l + 0.5 - Math.floor(l + 0.5);
    if (fr > 0.82 && i < 4 && ((x + y) & 1)) return p[i + 1];
    if (fr < 0.18 && i > 0 && ((x + y) & 1)) return p[i - 1];
    return p[i];
  }

  function ring(b, p, cx, y0, y1, r0, r1, bias, round) {
    for (let y = y0; y <= y1; y++) {
      const t = y1 > y0 ? (y - y0) / (y1 - y0) : 0.5;
      const r = r0 + (r1 - r0) * t;
      const vb = round ? (0.5 - t) * 0.7 : 0;
      for (let x = Math.floor(cx - r); x < Math.ceil(cx + r); x++) {
        const nx = (x + 0.5 - cx) / r;
        if (nx < -1 || nx > 1) continue;
        b.set(x, y, cylCol(p, cylTone(p, nx, (bias || 0) + vb), x, y));
      }
    }
  }

  function slab(b, p, cx, y0, h, hw, topLit) {
    for (let y = y0; y < y0 + h; y++) for (let x = cx - hw; x < cx + hw; x++) {
      let c = p[2];
      if (y === y0) c = topLit ? p[4] : p[3];
      else if (y === y0 + 1) c = p[3];
      else if (y === y0 + h - 1) c = p[1];
      if (x === cx - hw) c = y === y0 ? p[4] : p[3];
      if (x >= cx + hw - 2) c = y === y0 ? p[3] : (x === cx + hw - 1 ? p[0] : p[1]);
      b.set(x, y, c);
    }
  }

  function column(b, S, v, o) {
    const p = o.p, cx = TW / 2;
    const r = o.r || 14;
    const baseY = TH - 8;
    const plinthH = 9, torusH = 5, capH = o.capH || 16;
    const shaftBot = baseY - plinthH - torusH * 2 - 1;
    const shaftTop = o.capital === false ? o.top : o.top + capH;
    shadowEll(b, cx + 8, baseY + 1, r + 18, 7, '58');
    const flutes = o.flutes || 0;
    for (let y = shaftTop; y <= shaftBot; y++) {
      const t = (y - shaftTop) / (shaftBot - shaftTop);
      const rr = r * (0.93 + 0.07 * t);
      for (let x = Math.floor(cx - rr); x < Math.ceil(cx + rr); x++) {
        const nx = (x + 0.5 - cx) / rr;
        if (nx < -1 || nx > 1) continue;
        let l = cylTone(p, nx, 0);
        if (t > 0.9) l -= (t - 0.9) * 8;
        if (t < 0.05) l -= (0.05 - t) * 16;
        if (o.grain) l += (vnoise(x, y * 0.5, o.grain + v, 8) - 0.5) * 0.5;
        let c = cylCol(p, l, x, y);
        if (flutes) {
          const ph = Math.asin(Math.max(-1, Math.min(1, nx))) / Math.PI * flutes;
          const fr = ph - Math.floor(ph);
          const w = 0.16 / Math.max(0.35, Math.sqrt(1 - nx * nx));
          if (fr < w * 0.5 && Math.abs(nx) < 0.93) c = p[Math.max(0, Math.round(l) - 1)];
          else if (fr < w && Math.abs(nx) < 0.9 && nx < 0.5) c = p[Math.min(4, Math.round(l) + 1)];
        }
        b.set(x, y, c);
      }
    }
    if (o.capital !== false) {
      const ct = o.top;
      ring(b, p, cx, shaftTop - 3, shaftTop - 1, r - 0.5, r - 0.5, 0.15, true);
      b.hline(cx - r + 1, cx + r - 2, shaftTop - 4, p[0]);
      ring(b, p, cx, ct + 7, shaftTop - 5, r + 7, r + 0.5, -0.05, false);
      ring(b, p, cx, ct + 7, ct + 8, r + 7, r + 6.5, 0.3, false);
      for (let x = cx - r - 5; x < cx + r + 5; x++) if (b.get(x, ct + 7)) b.set(x, ct + 7, p[4]);
      slab(b, p, cx, ct, 7, r + 9, true);
      if (o.capBand) for (let x = cx - r - 8; x < cx + r + 8; x++) { b.set(x, ct + 3, o.capBand[3]); b.set(x, ct + 4, o.capBand[1]); }
    }
    ring(b, p, cx, shaftBot + 1, shaftBot + 1, r + 1, r + 1, -0.5, false);
    ring(b, p, cx, shaftBot + 2, shaftBot + 1 + torusH, r + 3, r + 3, 0.05, true);
    b.hline(cx - r - 1, cx + r, shaftBot + 2 + torusH, p[0]);
    ring(b, p, cx, shaftBot + 3 + torusH, shaftBot + 2 + torusH * 2, r + 6, r + 6, 0.05, true);
    slab(b, p, cx, baseY - plinthH, plinthH, r + 9, true);
    for (let x = cx - r - 8; x < cx + r + 8; x++) b.set(x, baseY, A.mix(p[0], DEEP, 0.4));
  }

  function chips(b, p, cx, r, y0, y1, seed, n) {
    for (let i = 0; i < n; i++) {
      const side = H(i, 1, seed) < 0.5 ? -1 : 1;
      const y = Math.round(y0 + H(i, 2, seed) * (y1 - y0));
      const d = 2 + Math.floor(H(i, 3, seed) * 3);
      for (let j = 0; j < d; j++) for (let q = 0; q < d - j; q++) {
        const x = side < 0 ? cx - r + q : cx + r - 1 - q;
        b.clear(x, y + j);
      }
      const ex = side < 0 ? cx - r + d : cx + r - 1 - d;
      b.set(ex, y, p[side < 0 ? 4 : 0]); b.set(ex, y + 1, p[side < 0 ? 3 : 0]);
    }
  }

  function crack(b, p, x, y, len, seed) {
    for (let i = 0; i < len; i++) {
      if (!b.get(x, y)) break;
      b.set(x, y, p[0]);
      if (b.get(x - 1, y)) b.set(x - 1, y, p[3]);
      y++;
      const h = H(i, seed, 91);
      if (h < 0.3) x--; else if (h > 0.7) x++;
    }
  }

  function mossCol(b, cx, r, y0, y1, v, seed, amt) {
    const m = ['#22382a', '#2c4c32', '#3a643c', '#52804a', '#70a05a'];
    for (let x = cx - r - 10; x < cx + r + 10; x++) {
      const l = Math.floor(vnoise(x, v, seed, 8) * amt * 0.6 + vnoise(x, v, seed + 5, 4) * amt * 0.4);
      for (let y = y1 - l; y <= y1; y++) {
        const c = b.get(x, y);
        if (!c) continue;
        const n = vnoise(x, y, seed + 9, 4);
        if (y < y1 - l + 2 && n < 0.45) continue;
        const nx = (x - cx) / (r + 9);
        let i = 2.6 - nx * 1.5 + (n - 0.5) * 1.6 - (y - (y1 - l)) * 0.03;
        if (y === y1 - l) i += 1;
        b.set(x, y, m[Math.max(0, Math.min(4, Math.round(i)))]);
      }
    }
    for (let i = 0; i < 1; i++) {
      let x = cx - r + 3 + Math.floor(H(i, v, seed) * r), y = y0;
      const len = 18 + Math.floor(H(i, v + 5, seed) * 34);
      for (let j = 0; j < len; j++) {
        if (!b.get(x, y)) break;
        b.set(x, y, m[1]);
        if (j % 5 === 2) { b.set(x - 1, y, m[3]); b.set(x - 2, y - 1, m[4]); b.set(x + 1, y, m[2]); }
        if (j % 5 === 4) { b.set(x + 1, y, m[2]); b.set(x + 2, y + 1, m[1]); }
        y++; if (H(j, i, seed + 1) < 0.2) x += H(j, i, seed + 2) < 0.5 ? -1 : 1;
      }
    }
  }

  function brokenTop(b, p, cx, r, top, seed) {
    for (let x = cx - r - 10; x <= cx + r + 10; x++) {
      const j = Math.round(Math.abs(Math.sin(x * 0.19 + seed)) * 8 + H(x >> 2, 0, seed) * 4 + (x - cx) * 0.3);
      for (let y = 0; y < top + j; y++) b.clear(x, y);
      if (b.get(x, top + j)) { b.set(x, top + j, p[4]); if (b.get(x, top + j + 1)) b.set(x, top + j + 1, p[3]); }
    }
  }

  function pillarNew(b, S, v, st) {
    const cx = TW / 2;
    const stp = S.stone;
    if (st === 'marble') {
      const mp = S.stone.map(function (c, i) { return i === 0 ? A.mix(c, DEEP, 0.25) : A.mix(c, '#ece8f4', [0, 0.02, 0.14, 0.3, 0.5][i]); });
      const broken = v === 1;
      column(b, S, v, { p: mp, r: 14, top: broken ? 62 : 18, flutes: 7, capital: !broken });
      if (broken) {
        brokenTop(b, mp, cx, 14, 62, v * 3 + 1);
        lumpRock(b, S, cx + 30, TH - 12, 9, 6, 3501, mp);
        lumpRock(b, S, cx - 31, TH - 9, 6, 4, 3502, mp);
      }
      chips(b, mp, cx, 13, broken ? 80 : 50, TH - 34, 3611 + v, 2);
      crack(b, mp, cx - 4, broken ? 72 : 44, 26, 3 + v);
      crack(b, mp, cx + 6, 96, 14, 9 + v);
      if (S.moss) mossCol(b, cx, 14, broken ? 70 : 36, TH - 9, v, 3521, v === 2 ? 34 : 18);
      outline(b, 0.6);
      return true;
    }
    if (st === 'column') {
      column(b, S, v, { p: stp, r: 14, top: 18, flutes: 6 });
      if (v === 2) crack(b, stp, cx - 3, 50, 22, 5);
      outline(b, 0.6);
      return true;
    }
    if (st === 'redpillar') {
      const rp = ['#3a1014', '#5e1a1e', '#842a28', '#a8443a', '#cc6a54'];
      const gd = ['#6a4214', '#9a681e', '#c89a34', '#ecc85a', '#fff0a8'];
      column(b, S, v, { p: stp, r: 15, top: 18, capital: true, capBand: gd });
      const top = 18 + 16, bot = TH - 8 - 9 - 11;
      for (let y = top; y <= bot; y++) for (let x = cx - 15; x < cx + 15; x++) {
        if (!b.get(x, y)) continue;
        const nx = (x + 0.5 - cx) / 14;
        if (nx < -1 || nx > 1) continue;
        b.set(x, y, cylCol(rp, cylTone(rp, nx, 0.08), x, y));
      }
      [top + 2, bot - 6].forEach(function (y) { ring(b, gd, cx, y, y + 4, 14.5, 14.5, 0.1, true); });
      if (v === 1) {
        const c = S.cloth;
        for (let y = top + 10; y < 116; y++) for (let x = cx - 11; x <= cx + 11; x++) {
          if (y > 104 && Math.abs(x - cx) > (116 - y)) continue;
          const sw = Math.sin((x - cx) * 0.5) * 0.3;
          b.set(x, y, x <= cx - 10 ? c[2] : x >= cx + 10 ? c[0] : (x === cx - 8 || x === cx + 8) ? c[3] : (sw > 0.15 ? c[2] : c[1]));
        }
        b.hline(cx - 12, cx + 12, top + 10, gd[3]); b.hline(cx - 12, cx + 12, top + 11, gd[1]);
        b.ellipse(cx, 70, 6, 7, null, function (nx, ny, d) { return d > 0.55 ? c[3] : c[4]; });
      } else {
        for (let y = top + 14; y < bot - 10; y += 2) b.set(cx - 7, y, rp[4]);
      }
      outline(b, 0.6);
      return true;
    }
    if (st === 'aurora') {
      const ap = stp.map(function (c, i) { return A.mix(c, '#f4eef0', [0.2, 0.24, 0.28, 0.32, 0.4][i]); });
      const gd = S.metal, k = S.crystal;
      column(b, S, v, { p: ap, r: 14, top: 18, flutes: 5, capBand: gd });
      [36, 96, TH - 32].forEach(function (y) { ring(b, gd, cx, y, y + 3, 14, 14, 0.15, true); });
      prism(b, k, cx, 80, 5, 14, 0, 7, 5, true);
      for (let y = 58; y < 92; y++) for (let x = cx - 9; x <= cx + 9; x++) { const c = b.get(x, y); if (c && c !== k[0] && c !== k[1] && c !== k[2] && c !== k[3] && c !== k[4] && dith(x, y, 0.5 - Math.hypot(x - cx, (y - 74) * 0.6) / 18)) b.set(x, y, A.mix(c, k[3], 0.45)); }
      outline(b, 0.6);
      return true;
    }
    if (st === 'rune' || st === 'obsidian') {
      const k = S.crystal;
      const op = st === 'obsidian' ? ['#0e0a14', '#1a1424', '#2a2238', '#40365a', '#6c5c90'] : stp;
      column(b, S, v, { p: op, r: 14, top: 18, flutes: st === 'rune' ? 0 : 0, capBand: st === 'rune' ? k : null });
      if (st === 'obsidian') {
        for (let y = 36; y < TH - 30; y++) { const x = cx - 8 + Math.round(Math.sin(y * 0.09) * 2); b.set(x, y, '#9a8ac0'); if (y % 3 === 0) b.set(x + 1, y, op[4]); }
        for (let i = 0; i < 3; i++) { let x = cx - 4 + i * 5, y = 44 + i * 26; for (let j = 0; j < 16; j++) { if (b.get(x, y)) b.set(x, y, j % 5 === 0 ? k[4] : k[2]); y++; x += (j + i) % 3 === 0 ? 1 : 0; } }
      } else {
        for (let i = 0; i < 4; i++) {
          const y = 42 + i * 22;
          const g = [[0, 0, 6, 5], [6, 5, 0, 10], [0, 10, 6, 15]];
          if (i % 2) g.splice(0, 3, [3, 0, 3, 15], [0, 5, 6, 5], [0, 11, 6, 9]);
          for (let yy = y - 4; yy < y + 20; yy++) for (let xx = cx - 9; xx <= cx + 6; xx++) { const c = b.get(xx, yy); if (c && dith(xx, yy, 0.7 - Math.hypot(xx - cx + 1, (yy - y - 7) * 0.7) / 13)) b.set(xx, yy, A.mix(c, k[2], 0.5)); }
          g.forEach(function (q) {
            b.line(cx - 4 + q[0] + 1, y + q[1] + 1, cx - 4 + q[2] + 1, y + q[3] + 1, k[1]);
            b.line(cx - 4 + q[0], y + q[1], cx - 4 + q[2], y + q[3], k[3]);
          });
          b.set(cx - 4, y, k[4]);
        }
      }
      outline(b, 0.6);
      return true;
    }
    return false;
  }

  function pillarStyle(b, S, v) {
    const st = S.pillar || 'column';
    const cx = TW / 2;
    const p = S.rockP || S.stone;
    if (pillarNew(b, S, v, st)) return;
    if (st === 'menhir' || st === 'obelisk') {
      shadowEll(b, cx + 4, TH - 6, 22, 6);
      const top = v === 1 ? 60 : 30;
      const pts = st === 'obelisk' ? [cx - 14, TH - 8, cx + 14, TH - 8, cx + 10, top + 10, cx, top - 6, cx - 10, top + 10] : [cx - 18, TH - 8, cx + 17, TH - 8, cx + 14, top + 20, cx + 6, top, cx - 8, top + 4, cx - 15, top + 24];
      if (v === 1 && st === 'obelisk') { pts[7] = top + 14; pts[6] = cx + 2; }
      b.poly(pts, null, function (x, y) { return tone5(p, lightV((x - cx) / 16, (y - 90) / 60) * 0.9 + (vnoise(x, y, 3301 + v, 8) - 0.5) * 0.5); });
      if (st === 'obelisk') for (let y = top + 22; y < TH - 20; y += 10) { b.hline(cx - 4, cx + 2, y, p[0]); b.set(cx - 1, y + 3, p[0]); b.hline(cx - 3, cx + 1, y + 5, p[3]); }
      else {
        const k = S.crystal;
        [[cx - 4, top + 30], [cx + 2, top + 46], [cx - 3, top + 62]].forEach(function (q) { b.line(q[0], q[1], q[0] + 5, q[1] + 4, k[2]); b.line(q[0] + 5, q[1] + 4, q[0], q[1] + 8, k[2]); });
        const m = ['#2e4a34', '#3c5e3e', '#4e7448'];
        for (let x = cx - 18; x < cx + 18; x++) { const l = Math.floor(vnoise(x, 0, 3311, 8) * 12); for (let y = TH - 9 - l; y < TH - 8; y++) if (b.get(x, y)) b.set(x, y, m[(x + y) % 3]); }
      }
      outline(b, 0.55);
      return;
    }
    if (st === 'stalagmite' || st === 'icespike') {
      const pp = st === 'icespike' ? ['#4a6a8e', '#6a90b4', '#94b8d4', '#c4dcec', '#f0f8ff'] : p;
      shadowEll(b, cx + 4, TH - 6, 26, 6);
      const cones = v === 1 ? [[cx - 14, 66, 14], [cx + 10, 40, 18], [cx + 26, 96, 9]] : [[cx, 26, 20], [cx - 22, 84, 11], [cx + 22, 92, 10]];
      cones.forEach(function (c, i) {
        for (let y = c[1]; y < TH - 6; y++) {
          const t = (y - c[1]) / (TH - 6 - c[1]);
          const hw = Math.max(1, Math.round(c[2] * Math.pow(t, 0.8)));
          for (let x = -hw; x <= hw; x++) {
            const n = vnoise(c[0] + x, y, 3401 + i, 4);
            let col = tone5(pp, -x / hw * 1.1 + 0.2 - t * 0.3 + (n - 0.5) * 0.4);
            if ((y + i * 5) % 13 === 0 && Math.abs(x) < hw - 1) col = pp[1];
            b.set(c[0] + x, y, col);
          }
        }
      });
      if (S.crystal && st === 'stalagmite' && S.floor === 'cave') {
        const k = S.crystal;
        b.poly([cx - 26, TH - 8, cx - 22, TH - 26, cx - 18, TH - 8], null, function (x, y, u) { return u < 0.5 ? k[3] : k[1]; });
      }
      outline(b, 0.55);
      return;
    }
    if (st === 'timber') {
      const w = S.wood, m = S.metal;
      shadowEll(b, cx + 4, TH - 6, 26, 5);
      for (const ox of [-22, 16]) { b.rect(cx + ox, 20, 8, TH - 26, w[2]); b.vline(cx + ox, 20, TH - 7, w[3]); b.vline(cx + ox + 7, 20, TH - 7, w[0]); b.vline(cx + ox + 6, 20, TH - 7, w[1]); for (let y = 30; y < TH; y += 23) b.hline(cx + ox + 1, cx + ox + 5, y, w[1]); }
      b.rect(cx - 28, 14, 58, 8, w[2]); b.hline(cx - 28, cx + 29, 14, w[4]); b.hline(cx - 28, cx + 29, 21, w[0]);
      b.line(cx - 14, 22, cx + 16, 52, w[1]); b.line(cx - 14, 23, cx + 16, 53, w[2]); b.line(cx - 14, 24, cx + 16, 54, w[0]);
      [[cx - 19, 18], [cx + 19, 18]].forEach(function (q) { b.rect(q[0] - 1, q[1] - 1, 3, 3, m[3]); });
      if (v === 1) { b.vline(cx + 2, 22, 34, m[1]); b.rect(cx - 3, 34, 11, 14, S.glow[2]); b.rect(cx - 1, 36, 7, 10, S.glow[3]); b.hline(cx - 3, cx + 7, 34, m[2]); b.hline(cx - 3, cx + 7, 47, m[2]); }
      outline(b, 0.55);
      return;
    }
    if (st === 'redpillar' || st === 'marble' || st === 'aurora' || st === 'rune' || st === 'obsidian') {
      const stp = S.stone;
      shadowEll(b, cx + 4, TH - 6, 26, 6);
      const broken = st === 'marble' && v === 1;
      const top = broken ? 58 : 30;
      for (let x = -15; x < 15; x++) {
        const nx = (x + 0.5) / 15;
        for (let y = top; y < TH - 17; y++) {
          let c = tone(stp, -nx * 1.0 + 0.1);
          if (st !== 'obsidian' && st !== 'rune' && (x + 16) % 6 === 0) c = stp[1];
          if (st === 'obsidian' && (y + x * 2) % 23 === 0) c = S.crystal[2];
          b.set(cx + x, y, c);
        }
      }
      if (broken) {
        for (let x = -15; x < 15; x++) { const j = Math.round(Math.abs(Math.sin(x * 0.7)) * 8); for (let y = top; y < top + j; y++) b.clear(cx + x, y); }
        lumpRock(b, S, cx + 26, TH - 12, 8, 6, 3501, stp); lumpRock(b, S, cx - 28, TH - 10, 6, 5, 3502, stp);
      } else {
        b.rect(cx - 21, 18, 42, 12, stp[3]); b.hline(cx - 21, cx + 20, 18, stp[4]); b.hline(cx - 21, cx + 20, 29, stp[1]);
        b.rect(cx - 18, 14, 36, 4, stp[2]); b.hline(cx - 18, cx + 17, 14, stp[4]);
      }
      b.rect(cx - 21, TH - 18, 42, 12, stp[2]); b.hline(cx - 21, cx + 20, TH - 18, stp[3]); b.hline(cx - 21, cx + 20, TH - 7, stp[0]);
      if (st === 'redpillar') {
        const gd = ['#7a4e18', '#a8701e', '#d09a30', '#f0c850', '#fff0a8'];
        [32, TH - 22].forEach(function (y) { b.rect(cx - 15, y, 30, 4, gd[2]); b.hline(cx - 15, cx + 14, y, gd[4]); b.hline(cx - 15, cx + 14, y + 3, gd[0]); });
        if (v === 1) {
          const c = S.cloth;
          for (let y = 40; y < 112; y++) for (let x = cx - 11; x <= cx + 11; x++) {
            if (y > 100 && Math.abs(x - cx) > (112 - y)) continue;
            b.set(x, y, x === cx - 11 ? c[2] : x === cx + 11 ? c[0] : (x === cx - 9 || x === cx + 9) ? c[3] : c[1]);
          }
          b.ellipse(cx, 64, 6, 7, null, function (nx, ny, d) { return d > 0.55 ? c[3] : c[4]; });
        }
      }
      if (st === 'aurora') {
        const gd = S.metal, k = S.crystal;
        [34, 90, TH - 22].forEach(function (y) { b.rect(cx - 15, y, 30, 3, gd[3]); b.hline(cx - 15, cx + 14, y, gd[4]); b.hline(cx - 15, cx + 14, y + 2, gd[1]); });
        b.poly([cx, 52, cx + 7, 62, cx, 74, cx - 7, 62], null, function (x, y, u) { return u < 0.5 ? k[4] : k[2]; });
      }
      if (st === 'rune' || st === 'obsidian') {
        const k = S.crystal;
        for (let i = 0; i < 4; i++) { const y = top + 16 + i * 22; b.line(cx - 5, y, cx + 4, y + 6, k[3]); b.line(cx + 4, y + 6, cx - 3, y + 12, k[3]); b.line(cx - 4, y + 1, cx + 3, y + 7, k[1]); }
      }
      if (S.moss) {
        const m = ['#2e4a34', '#3c5e3e', '#4e7448', '#66884f'];
        for (let x = cx - 15; x < cx + 15; x++) { const l = Math.floor(vnoise(x, v, 3521, 8) * 20); for (let y = TH - 18 - l; y < TH - 8; y++) if (b.get(x, y) && (x + y) % 3) b.set(x, y, m[(x * 3 + y) % 4]); }
        b.line(cx - 8, top + 4, cx - 12, top + 50, m[2]); b.line(cx - 7, top + 4, cx - 11, top + 50, m[1]);
      }
      outline(b, 0.55);
      return;
    }
    pillarTall(b, S);
  }

  function statueStyle(b, S) {
    const st = S.statue || 'knight';
    const cx = TW / 2, p = S.stone;
    if (st === 'knight') { statueTall(b, S); return; }
    shadowEll(b, cx + 4, TH - 6, 26, 6);
    b.rect(cx - 22, TH - 30, 44, 24, p[1]); b.hline(cx - 22, cx + 21, TH - 30, p[3]); b.hline(cx - 22, cx + 21, TH - 29, p[2]); b.hline(cx - 22, cx + 21, TH - 7, p[0]);
    b.hline(cx - 18, cx + 17, TH - 20, p[0]);
    if (st === 'angel') {
      [-1, 1].forEach(function (s) {
        b.poly([cx + s * 8, 58, cx + s * 34, 30, cx + s * 38, 48, cx + s * 30, 72, cx + s * 14, 90], null, function (x, y, u, v) {
          const fe = Math.floor((y - 30) / 8) % 2;
          return s < 0 ? (fe ? p[3] : p[4]) : (fe ? p[1] : p[2]);
        });
      });
      b.ellipse(cx, 40, 9, 10, null, function (nx, ny) { return tone(p, lightV(nx, ny)); });
      b.poly([cx - 13, 52, cx + 13, 52, cx + 18, TH - 30, cx - 18, TH - 30], null, function (x, y, u) { return u < 0.3 ? p[3] : u > 0.7 ? p[1] : p[2]; });
      for (let y = 70; y < TH - 32; y += 9) b.line(cx - 6, y, cx - 4, y + 6, p[1]);
      b.ellipse(cx, 28, 9, 2.5, null, function (nx, ny, d) { return d > 0.4 ? (S.crystal ? S.crystal[3] : p[4]) : null; });
    } else if (st === 'bird') {
      b.rect(cx - 6, 70, 12, TH - 100, p[2]); b.vline(cx - 6, 70, TH - 31, p[3]); b.vline(cx + 5, 70, TH - 31, p[0]);
      b.ellipse(cx, 62, 14, 11, null, function (nx, ny) { return tone(p, lightV(nx, ny)); });
      b.ellipse(cx + 10, 46, 7, 7, null, function (nx, ny) { return tone(p, lightV(nx, ny) + 0.2); });
      b.poly([cx + 16, 44, cx + 26, 48, cx + 16, 50], p[1]);
      [-1, 1].forEach(function (s) { b.poly([cx + s * 6, 58, cx + s * 44, 22, cx + s * 40, 40, cx + s * 30, 52, cx + s * 14, 70], null, function (x, y) { return s < 0 ? ((y >> 3) % 2 ? p[3] : p[4]) : ((y >> 3) % 2 ? p[1] : p[2]); }); });
      b.set(cx + 12, 45, S.crystal ? S.crystal[3] : p[0]);
    } else {
      b.poly([cx - 18, TH - 30, cx - 16, 50, cx - 8, 36, cx + 8, 36, cx + 16, 50, cx + 18, TH - 30], null, function (x, y, u) { return tone5(p, (0.5 - u) * 1.8 + (vnoise(x, y, 3601, 8) - 0.5) * 0.4); });
      const k = S.crystal || S.glow;
      b.rect(cx - 9, 54, 6, 4, p[0]); b.rect(cx + 3, 54, 6, 4, p[0]); b.rect(cx - 8, 55, 4, 2, k[3]); b.rect(cx + 4, 55, 4, 2, k[3]);
      b.rect(cx - 7, 68, 14, 4, p[0]); b.hline(cx - 6, cx + 5, 69, p[1]);
      for (let y = 80; y < TH - 34; y += 8) { b.hline(cx - 14, cx + 13, y, p[1]); b.hline(cx - 14, cx + 13, y + 1, p[3]); }
      [-1, 1].forEach(function (s) { b.poly([cx + s * 8, 36, cx + s * 22, 20, cx + s * 16, 40], null, function () { return s < 0 ? p[3] : p[1]; }); });
    }
    outline(b, 0.55);
  }

  const CRYSTAL2 = {
    cave: ['#1e3a5e', '#2a5a8a', '#4a88c0', '#8ac0ea', '#e0f2ff'],
    grotto: ['#24405a', '#34607e', '#5088a8', '#90c0d8', '#e4f6ff'],
    aurora: ['#3a2a6a', '#5a3e9a', '#8a66d0', '#bca0f0', '#f0e6ff'],
    sanctuary: ['#3a4a7a', '#5a70a8', '#8aa4d8', '#c0d4f4', '#f4f8ff'],
    abyss: ['#2e2a6a', '#46409a', '#6a66d0', '#a6a0f0', '#ecebff'],
    void: ['#501440', '#7a1e64', '#b03a8a', '#e070b8', '#ffd0ec'],
    quarry: ['#6a4a10', '#a07a1a', '#d0aa3a', '#f0d870', '#fffad0'],
    desert: ['#6a4a10', '#a07a1a', '#d0aa3a', '#f0d870', '#fffad0'],
    windtower: ['#2a4a6a', '#3a6a9a', '#5a9ac8', '#9ad0ec', '#eef8ff'],
    ruins: ['#3a2a6a', '#5a3e9a', '#8a66d0', '#bca0f0', '#f0e6ff']
  };
  const ICE = ['#3a5a86', '#5a84b0', '#86b2d8', '#c0dcf0', '#f6fcff'];

  function crystalPal(S, ts) {
    return S.snowcap ? ICE : S.crystal;
  }

  function dith(x, y, a) {
    const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    return a * 16 > m + 0.5;
  }

  function prism(b, k, bx, by, w, h, lean, th, seed, rimOnly) {
    const top = by - h - th;
    const spec = A.mix(k[4], '#ffffff', 0.55);
    const frA = 0.3 + H(seed, 1, 77) * 0.35, frB = frA + 0.12 + H(seed, 2, 77) * 0.15;
    const frU = -0.2 + H(seed, 3, 77) * 0.3;
    for (let y = Math.floor(top); y <= by; y++) {
      const t = (by - y) / h;
      const ax = bx + lean * t;
      let hw;
      if (t <= 1) hw = w * (1 - 0.06 * t);
      else hw = w * 0.94 * Math.max(0, 1 - (t - 1) * h / th);
      if (hw < 0.5) { if (y >= top) b.set(Math.round(ax), y, k[4]); continue; }
      const x0 = Math.floor(ax - hw), x1 = Math.ceil(ax + hw);
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - ax) / hw;
        if (u < -1.02 || u > 1.02) continue;
        let c;
        const tip = t > 1;
        const lb = -0.38, rb = 0.3;
        const face = u < lb ? 0 : u < rb ? 1 : 2;
        if (tip) {
          const s2 = (t - 1) * h / th;
          c = face === 0 ? k[4] : face === 1 ? (s2 > 0.55 ? k[4] : k[3]) : (u > 0.72 ? k[1] : k[2]);
        } else {
          if (face === 0) c = u < -0.84 ? k[4] : (t > 0.55 || u < -0.62 ? k[3] : (dith(x, y, (0.55 - t) * 1.6) ? k[2] : k[3]));
          else if (face === 1) {
            c = k[2];
            const band = u > -0.22 && u < 0.06;
            if (band && t > 0.12 && t < 0.86) {
              const e = Math.min((t - 0.12) / 0.16, (0.86 - t) / 0.2, 1);
              if (dith(x, y, e)) c = k[3];
            }
            if (u > 0.14 && dith(x, y, (u - 0.14) * 3)) c = k[1];
          } else c = u > 0.8 ? k[0] : (u > 0.6 && ((x + y) & 1) ? k[0] : k[1]);
          if (t < 0.1 && dith(x, y, (0.1 - t) * 9)) c = face === 0 ? k[2] : face === 1 ? k[1] : k[0];
          if (!rimOnly && face === 1 && t > frA && t < frB) {
            const fu = frU + (t - frA) / (frB - frA) * 0.35;
            if (Math.abs(u - fu) < 0.08) c = k[4];
          }
        }
        if (!tip && Math.abs(u - lb) < 0.07 && t > 0.25) c = t > 0.5 ? spec : k[4];
        if (tip && Math.abs(u - lb) < 0.1) c = spec;
        if (!tip && t > 0.97) c = face === 2 ? k[2] : k[4];
        if (u > 0.92) c = A.mix(k[0], DEEP, 0.35);
        b.set(x, y, c);
      }
    }
  }

  function shardBit(b, k, x, y, h, dir) {
    for (let i = 0; i < h; i++) {
      const hw = Math.max(0, Math.round((h - i) / h * 2.2));
      const ax = x + Math.round(dir * i * 0.35);
      for (let j = -hw; j <= hw; j++) b.set(ax + j, y - i, j < 0 ? k[4] : j === 0 ? k[3] : k[1]);
    }
  }

  const CLUSTERS = [
    [[15, -5, 11, 54, 8, 15, 1], [-5, 0, 15, 76, -3, 20, 0], [-27, 1, 11, 36, -12, 13, 0], [24, 3, 10, 26, 11, 11, 1], [5, 6, 8, 14, 3, 8, 0]],
    [[-15, -2, 12, 48, -10, 15, 0], [13, -3, 13, 62, 7, 17, 1], [-32, 3, 9, 24, -13, 10, 1], [31, 3, 9, 22, 13, 9, 0], [-1, 5, 10, 24, 1, 11, 0]],
    [[12, -1, 12, 66, 6, 18, 1], [-8, -3, 14, 86, -2, 22, 0], [-28, 3, 8, 22, -10, 9, 1], [28, 4, 8, 18, 10, 8, 0], [-12, 7, 7, 11, -3, 7, 1]]
  ];

  function crystalStyle(b, S, v, f, ts) {
    const k = crystalPal(S, ts);
    const k2 = S.snowcap ? ICE : (CRYSTAL2[ts] || k);
    const rock = S.rockP || S.stone;
    const cx = TW / 2, gy = TH - 10;
    const cl = CLUSTERS[(v | 0) % CLUSTERS.length];
    const mir = (v | 0) === 1 ? -1 : 1;
    shadowEll(b, cx + 6, gy + 1, 38, 8, '58');
    lumpRock(b, S, cx - 16 * mir, gy - 2, 22, 10, 4101 + v, rock);
    lumpRock(b, S, cx + 18 * mir, gy - 1, 19, 9, 4111 + v, rock);
    cl.forEach(function (p, i) {
      prism(b, p[6] ? k2 : k, cx + p[0] * mir, gy + p[1], p[2], p[3], p[4] * mir, p[5], v * 10 + i, false);
    });
    lumpRock(b, S, cx - 32, gy + 4, 9, 5, 4121 + v, rock);
    lumpRock(b, S, cx + 36, gy + 4, 8, 5, 4131 + v, rock);
    lumpRock(b, S, cx + 6, gy + 7, 11, 4, 4141 + v, rock);
    shardBit(b, k, cx - 38, gy + 5, 9, -1);
    shardBit(b, k2, cx + 40, gy + 6, 7, 1);
    shardBit(b, k, cx + 14 * mir, gy + 8, 6, mir);
    shardBit(b, k2, cx - 20 * mir, gy + 8, 5, -mir);
    outline(b, 0.6);
    const main = cl[1];
    const fr = f | 0;
    const tt = [0.42, 0.58, 0.74, 0.9][fr % 4];
    const ax = cx + main[0] * mir + main[4] * mir * tt - main[2] * 0.42 * (1 - 0.06 * tt);
    const sy = gy + main[1] - main[3] * tt;
    const big = fr % 4 === 3 ? 3 : 2;
    b.set(ax, sy, '#ffffff');
    for (let i = 1; i <= big; i++) { const c = i === 1 ? '#ffffff' : k[4]; b.set(ax - i, sy, c); b.set(ax + i, sy, c); b.set(ax, sy - i, c); b.set(ax, sy + i, c); }
    const sp = [[cx - 30, 70], [cx + 30, 84], [cx + 4, 38], [cx - 22, 100]][fr];
    const sx = cx + (sp[0] - cx) * mir;
    b.set(sx, sp[1], k[4]); b.set(sx - 1, sp[1], k[3]); b.set(sx + 1, sp[1], k[3]); b.set(sx, sp[1] - 1, k[3]); b.set(sx, sp[1] + 1, k[3]);
  }

  function bookshelfTall(b, S) {
    const w = S.books === 'grand' ? S.darkwood : S.wood;
    const cx = TW / 2;
    const x0 = cx - 30, x1 = cx + 29, y0 = 52, y1 = TH - 4;
    shadowEll(b, cx + 3, TH - 4, 30, 4, '50');
    b.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, w[1]);
    b.vline(x0, y0, y1, w[3]); b.vline(x0 + 1, y0, y1, w[2]); b.vline(x1, y0, y1, w[0]); b.vline(x1 - 1, y0, y1, w[1]);
    b.rect(x0 - 2, y0 - 6, x1 - x0 + 5, 7, w[2]); b.hline(x0 - 2, x1 + 2, y0 - 6, w[4]); b.hline(x0 - 2, x1 + 2, y0, w[0]);
    if (S.books === 'grand') { const gd = ['#7a4e18', '#a8701e', '#d09a30', '#f0c850', '#fff0a8']; b.hline(x0 - 2, x1 + 2, y0 - 4, gd[3]); b.rect(cx - 4, y0 - 12, 9, 6, gd[2]); b.hline(cx - 4, cx + 4, y0 - 12, gd[4]); }
    const cols = ['#8a3a36', '#3a5a7a', '#5a7a3a', '#a8843a', '#6a4a7a', '#3a6a6a', '#7a5a3a', '#b8a888'];
    const shelfH = 24;
    for (let r = 0; r < 4; r++) {
      const sy = y0 + 4 + r * (shelfH + 2);
      b.rect(x0 + 3, sy, x1 - x0 - 5, shelfH, '#2a1c18');
      let x = x0 + 4;
      let k = r * 5 + 1;
      while (x < x1 - 4) {
        const bw = 3 + (k % 3);
        const bh = 14 + (k * 7 % 8);
        const c = cols[k % cols.length];
        if (k % 11 === 5 && x < x1 - 14) {
          b.ellipse(x + 5, sy + shelfH - 6, 5, 6, null, function (nx, ny) { return tone(['#5a3a2a', '#7a4e36', '#9a6a4a', '#b88a64'], lightV(nx, ny)); });
          x += 12; k++; continue;
        }
        if (k % 9 === 2 && x < x1 - 14) {
          for (let j = 0; j < 3; j++) { b.rect(x, sy + shelfH - 3 - j * 3, 11, 3, cols[(k + j) % cols.length]); b.hline(x, x + 10, sy + shelfH - 3 - j * 3, A.mix(cols[(k + j) % cols.length], '#ffffff', 0.3)); }
          x += 12; k++; continue;
        }
        b.rect(x, sy + shelfH - bh, bw, bh, c);
        b.vline(x, sy + shelfH - bh, sy + shelfH - 1, A.mix(c, '#ffffff', 0.28));
        b.vline(x + bw - 1, sy + shelfH - bh, sy + shelfH - 1, A.mix(c, '#000000', 0.3));
        b.hline(x, x + bw - 1, sy + shelfH - bh + 3, A.mix(c, '#f0d080', 0.5));
        x += bw + (k % 4 === 0 ? 1 : 0); k++;
      }
      b.rect(x0 + 2, sy + shelfH, x1 - x0 - 3, 3, w[2]); b.hline(x0 + 2, x1 - 2, sy + shelfH, w[3]); b.hline(x0 + 2, x1 - 2, sy + shelfH + 2, w[0]);
    }
    outline(b, 0.6);
  }

  function hearthTall(b, S, f) {
    const st = ['#4a3e3a', '#605250', '#7a6a64', '#94847a', '#b0a294'];
    const cx = TW / 2;
    const x0 = cx - 30, x1 = cx + 29;
    shadowEll(b, cx + 3, TH - 4, 32, 4, '50');
    for (let y = 30; y < TH - 4; y++) for (let x = (y < 80 ? x0 + 8 : x0); x <= (y < 80 ? x1 - 8 : x1); x++) {
      const r = Math.floor(y / 8), xx = (x + (r % 2) * 7) % 14;
      let c = H(Math.floor((x + (r % 2) * 7) / 14), r, 3701) < 0.3 ? st[1] : st[2];
      if (y % 8 === 7 || xx === 13) c = st[0];
      else if (y % 8 === 0 || xx === 0) c = st[3];
      b.set(x, y, c);
    }
    const w = S.darkwood;
    b.rect(x0 - 3, 80, x1 - x0 + 7, 8, w[2]); b.hline(x0 - 3, x1 + 3, 80, w[4]); b.hline(x0 - 3, x1 + 3, 87, w[0]);
    b.rect(cx - 14, 70, 6, 10, '#c8b898'); b.rect(cx + 6, 72, 8, 8, '#6a8aa0'); b.rect(cx - 2, 74, 5, 6, '#a8403a');
    const oy = 100, ox0 = cx - 20, ox1 = cx + 19;
    for (let y = oy; y < TH - 6; y++) for (let x = ox0; x <= ox1; x++) {
      const ly = y - oy;
      const arch = ly < 8 ? Math.abs(x - cx + 0.5) > 20 - Math.sqrt(Math.max(0, 64 - (8 - ly) * (8 - ly))) * 0.6 - (8 - ly) * 1.2 : false;
      if (arch) continue;
      b.set(x, y, A.mix('#120a08', '#4a1a0a', Math.max(0, (y - oy) / 60)));
    }
    b.rect(ox0 + 4, TH - 12, 32, 5, '#3a2418'); b.hline(ox0 + 4, ox0 + 35, TH - 12, '#5a3a24');
    flame(b, cx, TH - 12, 12, 26, f | 0, S_GLOW);
    for (let i = 0; i < 6; i++) b.set(ox0 + 6 + i * 5, TH - 10, (i + (f | 0)) % 2 ? '#ffc860' : '#c4501e');
    b.rect(x0 - 2, TH - 6, x1 - x0 + 5, 3, st[3]); b.hline(x0 - 2, x1 + 2, TH - 6, st[4]);
    outline(b, 0.55);
  }

  function forgeTall(b, S, f) {
    const br = ['#3a1e1a', '#562a22', '#723a2c', '#8e4e3a', '#a8664c'];
    const m = ['#24252c', '#383a44', '#4e505c', '#6e707c', '#a4a6b0'];
    const cx = TW / 2;
    shadowEll(b, cx + 3, TH - 4, 36, 5, '50');
    b.poly([cx - 12, 6, cx + 12, 6, cx + 30, 58, cx - 30, 58], null, function (x, y, u) { return u < 0.25 ? m[3] : u > 0.75 ? m[1] : m[2]; });
    for (let y = 10; y < 58; y += 9) b.hline(cx - 12 - (y - 6) * 0.35, cx + 12 + (y - 6) * 0.35, y, m[1]);
    b.rect(cx - 14, 0, 28, 7, m[2]); b.hline(cx - 14, cx + 13, 0, m[4]);
    for (let y = 58; y < TH - 4; y++) for (let x = cx - 34; x <= cx + 33; x++) {
      const r = Math.floor(y / 7), xx = (x + (r % 2) * 6 + 64) % 12;
      let c = H(Math.floor((x + (r % 2) * 6 + 64) / 12), r, 3801) < 0.35 ? br[1] : br[2];
      if (y % 7 === 6 || xx === 11) c = br[0];
      else if (y % 7 === 0 || xx === 0) c = br[3];
      b.set(x, y, c);
    }
    b.rect(cx - 36, 56, 72, 6, m[2]); b.hline(cx - 36, cx + 35, 56, m[4]); b.hline(cx - 36, cx + 35, 61, m[0]);
    const oy = 80;
    for (let y = oy; y < 130; y++) for (let x = cx - 20; x < cx + 20; x++) {
      const ly = y - oy;
      const r = 20;
      if (ly < 12 && Math.abs(x - cx + 0.5) > Math.sqrt(Math.max(0, r * r - (12 - ly) * (12 - ly) * 2.6))) continue;
      const t = (y - oy) / 50;
      b.set(x, y, t < 0.3 ? '#2a0e08' : t < 0.6 ? '#7a2a10' : '#c4501e');
    }
    flame(b, cx, 128, 16, 30, f | 0, S_GLOW);
    for (let i = 0; i < 9; i++) { const x = cx - 18 + i * 4; b.rect(x, 126, 3, 3, (i + (f | 0)) % 3 ? '#f08a2e' : '#ffe0a0'); }
    b.rect(cx - 24, 130, 48, 6, m[1]); b.hline(cx - 24, cx + 23, 130, m[3]);
    const w = S.wood;
    b.poly([cx + 30, 110, cx + 50, 104, cx + 56, 118, cx + 34, 124], null, function (x, y, u, v) { return v < 0.4 ? w[3] : w[1]; });
    for (let k = 0; k < 4; k++) b.line(cx + 34 + k * 5, 108 - k, cx + 36 + k * 5, 122 - k, w[0]);
    outline(b, 0.55);
  }

  function tableTall(b, S) {
    const w = S.wood;
    const cx = TW / 2, x0 = 32, x1 = 95;
    const top = 92, bot = 124;
    shadowEll(b, cx + 3, TH - 5, 34, 6, '48');
    for (const lx of [x0 + 4, x1 - 9]) { b.rect(lx, bot, 6, TH - 4 - bot, w[1]); b.vline(lx, bot, TH - 5, w[2]); b.vline(lx + 5, bot, TH - 5, w[0]); }
    b.rect(x0 + 10, bot + 14, x1 - x0 - 19, 4, w[0]);
    for (let y = top; y < bot; y++) for (let x = x0; x <= x1; x++) {
      let c = (y - top) % 8 === 7 ? w[1] : w[2];
      if ((x * 7 + y * 3) % 31 === 0) c = w[1];
      if (y === top) c = w[4];
      else if (y === top + 1) c = w[3];
      b.set(x, y, c);
    }
    b.rect(x0, bot, x1 - x0 + 1, 6, w[1]); b.hline(x0, x1, bot, w[0]); b.hline(x0, x1, bot + 5, w[0]);
    const kind = S.stall === 'bar' ? 'tavern' : S.books === 'grand' ? 'study' : S.hearth === 'forge' ? 'tools' : 'home';
    if (kind === 'tavern') {
      [[x0 + 10, top + 12], [x0 + 38, top + 9]].forEach(function (q) {
        b.rect(q[0], q[1] - 10, 9, 13, '#8a6a3a'); b.hline(q[0], q[0] + 8, q[1] - 10, '#f2ead6'); b.hline(q[0], q[0] + 8, q[1] - 9, '#e8dcc0');
        b.vline(q[0] + 9, q[1] - 7, q[1], '#6a4a2a'); b.vline(q[0] + 10, q[1] - 7, q[1], '#6a4a2a'); b.vline(q[0], q[1] - 10, q[1] + 2, '#a8884a');
      });
      b.ellipse(x0 + 30, top + 20, 8, 4, '#d8d0c0'); b.ellipse(x0 + 30, top + 19, 5, 2.5, '#b8783a');
    } else if (kind === 'study') {
      b.rect(x0 + 8, top + 6, 18, 13, '#6a2a2a'); b.rect(x0 + 9, top + 6, 16, 11, '#e8dcc0'); b.vline(x0 + 17, top + 6, top + 17, '#8a7a6a');
      for (let k = 0; k < 4; k++) b.hline(x0 + 11, x0 + 15, top + 8 + k * 2, '#8a7a6a');
      b.rect(x0 + 32, top + 12, 20, 6, '#2a4a6a'); b.rect(x0 + 34, top + 7, 17, 6, '#6a2a3a'); b.hline(x0 + 34, x0 + 50, top + 7, '#8a4a5a');
      b.rect(x0 + 54, top + 2, 4, 12, '#e8dcc0'); b.set(x0 + 55, top - 1, '#ffd070'); b.set(x0 + 55, top, '#f09030'); b.set(x0 + 56, top, '#ffd070');
    } else if (kind === 'tools') {
      b.rect(x0 + 8, top + 12, 22, 4, '#5a5a64'); b.hline(x0 + 8, x0 + 29, top + 12, '#8a8a94'); b.rect(x0 + 28, top + 9, 8, 9, '#4a4a52'); b.hline(x0 + 28, x0 + 35, top + 9, '#8a8a94');
      b.rect(x0 + 42, top + 10, 14, 5, '#6a6a74'); b.line(x0 + 40, top + 18, x0 + 56, top + 18, '#3a3a42');
    } else {
      b.rect(x0 + 6, top + 4, x1 - x0 - 11, 22, S.cloth[3]); b.hline(x0 + 6, x1 - 6, top + 4, S.cloth[4]); b.hline(x0 + 6, x1 - 6, top + 25, A.mix(S.cloth[3], '#806040', 0.4));
      for (let x = x0 + 6; x < x1 - 5; x += 4) b.set(x, top + 26, S.cloth[3]);
      b.ellipse(x0 + 22, top + 13, 8, 4, '#d8d0c0'); b.ellipse(x0 + 22, top + 12, 5, 2, '#c89048');
      b.rect(x0 + 38, top + 4, 7, 9, '#7a8aa0'); b.hline(x0 + 38, x0 + 44, top + 4, '#b0c0d0'); b.set(x0 + 45, top + 7, '#7a8aa0');
    }
    outline(b, 0.6);
  }

  function bedTall(b, S) {
    const w = S.wood;
    const cx = TW / 2;
    const x0 = cx - 28, x1 = cx + 27;
    shadowEll(b, cx + 3, TH - 3, 30, 4, '50');
    b.rect(x0, 80, x1 - x0 + 1, 22, w[2]); b.hline(x0, x1, 80, w[4]); b.hline(x0, x1, 81, w[3]); b.vline(x0, 80, 101, w[3]); b.vline(x1, 80, 101, w[0]);
    for (let x = x0 + 6; x < x1; x += 10) b.vline(x, 84, 100, w[1]);
    b.rect(x0 - 2, 76, 5, 84 - 76 + 72, w[1]); b.rect(x1 - 2, 76, 5, 84 - 76 + 72, w[0]);
    b.set(x0, 75, w[4]); b.set(x1, 75, w[3]);
    b.rect(x0 + 3, 100, x1 - x0 - 5, TH - 104, '#e8e2d4');
    b.rect(x0 + 6, 102, 20, 11, '#f4f0e6'); b.rect(x1 - 25, 102, 20, 11, '#f4f0e6'); b.hline(x0 + 6, x0 + 25, 112, '#c8c0b0'); b.hline(x1 - 25, x1 - 6, 112, '#c8c0b0');
    const cl = S.cloth;
    for (let y = 116; y < TH - 6; y++) for (let x = x0 + 2; x <= x1 - 2; x++) {
      let c = cl[1];
      if (y === 116) c = cl[3];
      else if (y < 120) c = cl[2];
      else if ((x - x0 + y) % 10 < 2 && (x - x0) % 10 < 5) c = cl[2];
      if (x === x0 + 2) c = cl[2];
      if (x === x1 - 2 || y === TH - 7) c = cl[0];
      b.set(x, y, c);
    }
    b.rect(x0 - 2, TH - 7, x1 - x0 + 5, 5, w[2]); b.hline(x0 - 2, x1 + 2, TH - 7, w[4]); b.hline(x0 - 2, x1 + 2, TH - 3, w[0]);
    outline(b, 0.6);
  }

  function makeTileRaw(ts, name, f, v) {
    const S = SETS[ts] || SETS.town;
    const b = R.buf(T, T);
    f = f | 0; v = v | 0;
    const vf = v || f;
    if (name === 'grass' || name === 'path' || name === 'sand' || name === 'snow' || name === 'floor') { groundFor(b, S, name, vf); return b; }
    if (name === 'water') { waterFill(b, S, f); return b; }
    if (name === 'lava') { lavaFill(b, S, f); return b; }
    if (name === 'void') { voidFill(b, S, f); return b; }
    if (name === 'ice') { iceFill(b, S); return b; }
    if (name === 'wall' || name === 'wall_hi' || name === 'wall_top') {
      const ws = S.wall;
      const part = name === 'wall' ? 'lo' : name === 'wall_hi' ? 'hi' : 'top';
      if (!ws) { if (part === 'lo') wallFill(b, S, vf); else if (part === 'hi') wallHi(b, S, vf); else wallTop(b, S, vf); return b; }
      if (ws === 'room') { roomFace(b, S, vf, part); return b; }
      if (part === 'top') { capTop(b, S, vf); return b; }
      if (ws === 'rock') rockFace(b, S, vf, part === 'lo');
      else if (ws === 'strata') strataFace(b, S, vf, part === 'lo');
      else if (ws === 'obsidian') obsidianFace(b, S, vf, part === 'lo');
      else blockFace(b, S, vf, part === 'lo', false);
      return b;
    }
    if (name === 'rug' || name === 'rug_n' || name === 'rug_s' || name === 'rug_w' || name === 'rug_e') { rugFill(b, S, name); return b; }
    if (name === 'forge') return b;
    if (name === 'door' && S.wall) { doorway(b, S, S.wall === 'room' ? 'room' : 'arch'); return b; }
    if (name === 'flowers' && S.potted) { OBJ.flowers_pot(b, S, f); return b; }
    if (name === 'crate' && S.crate === 'minecart') { OBJ.minecart(b, S); return b; }
    if (name === 'log' && S.log) { OBJ[S.log](b, S); return b; }
    if (name === 'cliff') { cliffFill(b, S); return b; }
    if (name === 'stairs') { stairsFill(b, S); return b; }
    if (name === 'bridge') { bridgeFill(b, S, false); return b; }
    if (name === 'bridge_v') { bridgeFill(b, S, true); return b; }
    if (name === 'house') { houseWall(b, S, vf === 1 ? 'plain' : 'win', vf); return b; }
    if (name === 'house_plain') { houseWall(b, S, 'plain', 0); return b; }
    if (name === 'window') { houseWall(b, S, 'win', 0); return b; }
    if (name === 'house_el') { cornerPost(b, S, 'l', 0, FOUND); return b; }
    if (name === 'house_er') { cornerPost(b, S, 'r', 0, FOUND); return b; }
    if (name === 'door_house' || name === 'door') { houseWall(b, S, 'none', 0); doorPart(b, S, 0); return b; }
    if (name === 'door_top') { doorPart(b, S, -64); return b; }
    if (name === 'win_top') { windowPane(b, S, 32, WIN_TOP, WIN_H, WIN_W); return b; }
    if (name === 'roof') { roofTile(b, S, 'm', ''); return b; }
    if (/^roof_[lr]?[tmb]$/.test(name)) {
      const s = name.slice(5);
      roofTile(b, S, s[s.length - 1], s.length === 2 ? s[0] : '');
      return b;
    }
    if (name === 'roof_chimney') { chimney(b, S); return b; }
    if (name === 'chest_open') { OBJ.chest(b, S, f, true); return b; }
    if (OBJ[name]) { OBJ[name](b, S, f); return b; }
    return b;
  }

  function makeTile(ts, name, f, v) { return fin(makeTileRaw(ts, name, f, v)); }

  function lampTall(b, S) {
    const m = S.metal;
    const g = S.glow;
    const cx = TW / 2;
    shadowEll(b, cx + 3, TH - 6, 14, 4, '50');
    b.rect(cx - 3, 64, 6, TH - 70, m[2]); b.vline(cx - 3, 64, TH - 7, m[3]); b.vline(cx + 2, 64, TH - 7, m[0]); b.vline(cx + 1, 64, TH - 7, m[1]);
    b.rect(cx - 8, TH - 14, 16, 8, m[2]); b.hline(cx - 8, cx + 7, TH - 14, m[3]); b.hline(cx - 8, cx + 7, TH - 7, m[0]); b.vline(cx + 7, TH - 14, TH - 7, m[1]);
    b.rect(cx - 6, TH - 20, 12, 6, m[1]); b.hline(cx - 6, cx + 5, TH - 20, m[3]);
    for (let k = 0; k < 3; k++) b.hline(cx - 4, cx + 3, 90 + k * 20, m[1]);
    b.rect(cx - 9, 58, 18, 6, m[1]); b.hline(cx - 9, cx + 8, 58, m[3]);
    b.rect(cx - 10, 34, 20, 24, g[2]);
    b.rect(cx - 7, 37, 14, 18, g[3]); b.rect(cx - 4, 40, 8, 12, g[4]); b.rect(cx - 2, 42, 3, 6, '#ffffff');
    b.vline(cx - 10, 34, 57, m[1]); b.vline(cx + 9, 34, 57, m[0]); b.vline(cx, 34, 57, m[1]); b.hline(cx - 10, cx + 9, 46, m[1]);
    b.poly([cx - 14, 34, cx + 14, 34, cx + 8, 24, cx - 8, 24], null, function (x, y, u, v) { return v < 0.3 ? m[3] : u > 0.7 ? m[1] : m[2]; });
    b.rect(cx - 3, 18, 6, 6, m[2]); b.hline(cx - 3, cx + 2, 18, m[3]); b.set(cx, 16, m[3]); b.set(cx, 17, m[2]);
    b.rect(cx - 12, 56, 24, 2, m[2]);
    outline(b, 0.55);
  }

  function pillarTall(b, S) {
    const st = S.stone;
    const cx = TW / 2;
    shadowEll(b, cx + 4, TH - 6, 26, 6);
    b.rect(cx - 16, 30, 32, TH - 46, st[2]);
    for (let x = -16; x < 16; x++) {
      const nx = (x + 0.5) / 16;
      const c = tone(st, -nx * 1.0 + 0.1);
      b.vline(cx + x, 30, TH - 17, c);
      if ((x + 16) % 8 === 0) b.vline(cx + x, 32, TH - 19, st[1]);
    }
    b.rect(cx - 22, 18, 44, 12, st[3]); b.hline(cx - 22, cx + 21, 18, st[4]); b.hline(cx - 22, cx + 21, 29, st[1]);
    b.rect(cx - 22, TH - 18, 44, 12, st[2]); b.hline(cx - 22, cx + 21, TH - 18, st[3]); b.hline(cx - 22, cx + 21, TH - 7, st[0]);
    outline(b, 0.55);
  }

  function statueTall(b, S) {
    const st = S.stone;
    const cx = TW / 2;
    shadowEll(b, cx + 4, TH - 6, 26, 6);
    b.rect(cx - 22, TH - 30, 44, 24, st[1]); b.hline(cx - 22, cx + 21, TH - 30, st[3]); b.hline(cx - 22, cx + 21, TH - 29, st[2]); b.hline(cx - 22, cx + 21, TH - 7, st[0]);
    b.ellipse(cx, 44, 11, 12, null, function (nx, ny) { return tone(st, lightV(nx, ny)); });
    b.poly([cx - 16, 56, cx + 16, 56, cx + 20, TH - 30, cx - 20, TH - 30], null, function (x, y, u) { return u < 0.3 ? st[3] : u > 0.7 ? st[1] : st[2]; });
    b.line(cx - 16, 60, cx - 28, 34, st[2]); b.line(cx - 15, 60, cx - 27, 34, st[3]); b.line(cx - 28, 34, cx - 28, 16, st[4]); b.line(cx - 27, 34, cx - 27, 16, st[3]);
    b.vline(cx, 66, TH - 32, st[1]); b.line(cx - 10, 80, cx - 6, TH - 32, st[1]);
    outline(b, 0.55);
  }

  function waystoneTall(b, S) {
    const st = S.stone, k = S.crystal;
    const cx = TW / 2;
    shadowEll(b, cx + 3, TH - 8, 28, 7);
    b.rect(cx - 26, TH - 16, 52, 10, st[1]); b.hline(cx - 26, cx + 25, TH - 16, st[3]); b.hline(cx - 26, cx + 25, TH - 7, st[0]);
    b.poly([cx - 14, 60, cx + 14, 60, cx + 20, TH - 16, cx - 20, TH - 16], null, function (x, y, u) {
      const n = vnoise(x, y, 3101, 8);
      return tone(st, (0.5 - u) * 1.8 + (n - 0.5) * 0.4);
    });
    b.poly([cx, 34, cx + 14, 60, cx - 14, 60], null, function (x, y, u) { return u < 0.5 ? st[3] : st[2]; });
    b.vline(cx, 70, 128, k[3]); b.vline(cx + 1, 70, 128, k[2]); b.hline(cx - 9, cx + 9, 86, k[3]); b.hline(cx - 9, cx + 9, 87, k[2]);
    b.rect(cx - 2, 64, 5, 5, k[4]);
    outline(b, 0.55);
  }

  function wellTall(b, S) {
    const st = S.stone, w = S.wood, r = S.roof;
    const cx = TW / 2, base = TH - 6;
    shadowEll(b, cx + 4, base - 2, 44, 8, '50');
    const top = base - 34;
    for (let y = top; y < base; y++) for (let x = cx - 38; x <= cx + 38; x++) {
      const dx = (x - cx) / 38.5;
      if (y < top + Math.sqrt(Math.max(0, 1 - dx * dx)) * 12) continue;
      const rr = Math.floor((y - top) / 8);
      const xx = (x + rr * 6) % 13;
      let c = tone(st, -dx * 0.9 + 0.2 - (y - top) / 60);
      if ((y - top) % 8 === 7 || xx === 0) c = st[0];
      else if ((y - top) % 8 === 0) c = st[3];
      b.set(x, y, c);
    }
    b.ellipse(cx, top, 38, 12, null, function (nx, ny, d) { return d > 0.62 ? (ny < 0 ? st[3] : st[2]) : null; });
    b.ellipse(cx, top, 30, 8.5, '#1a2026');
    b.ellipse(cx, top + 2, 24, 5, S.water[1]);
    b.hline(cx - 14, cx + 2, top + 1, S.water[3]);
    for (const sx of [-34, 30]) {
      b.rect(cx + sx, 40, 6, top - 36, w[2]); b.vline(cx + sx, 40, top + 3, w[3]); b.vline(cx + sx + 5, 40, top + 3, w[0]);
    }
    b.rect(cx - 30, 56, 60, 4, w[1]); b.hline(cx - 30, cx + 29, 56, w[3]);
    b.rect(cx - 6, 52, 12, 12, w[2]); b.hline(cx - 6, cx + 5, 52, w[3]);
    b.vline(cx, 64, top + 18, '#9a8a6a');
    b.rect(cx - 7, top + 14, 14, 12, w[1]); b.hline(cx - 7, cx + 6, top + 14, w[3]); b.hline(cx - 7, cx + 6, top + 18, S.metal[2]);
    b.poly([cx - 48, 46, cx + 48, 46, cx + 34, 20, cx - 34, 20], null, function (x, y) {
      const yy = y - 20, row = Math.floor(yy / 7), xx = (x + (row % 2) * 6) % 12;
      let c = yy > 21 ? r[1] : r[2];
      if (yy % 7 === 6) c = r[0];
      else if (xx === 0) c = r[3];
      return c;
    });
    b.rect(cx - 36, 16, 72, 5, r[3]); b.hline(cx - 36, cx + 35, 16, r[4]); b.hline(cx - 36, cx + 35, 20, r[1]);
    b.hline(cx - 48, cx + 47, 46, w[1]); b.hline(cx - 48, cx + 47, 47, w[0]);
    outline(b, 0.55);
  }

  function makeTallRaw(ts, name, v, f) {
    const S = SETS[ts] || SETS.town;
    const b = R.buf(TW, TH);
    v = v | 0; f = f | 0;
    if (name === 'tree') treeStyle(b, S, v);
    else if (name === 'lamp') lampStyle(b, S, f);
    else if (name === 'pillar') pillarStyle(b, S, v);
    else if (name === 'crystal') crystalStyle(b, S, v, f, ts);
    else if (name === 'statue') statueStyle(b, S);
    else if (name === 'waystone') waystoneTall(b, S);
    else if (name === 'well') wellTall(b, S);
    else if (name === 'bookshelf') bookshelfTall(b, S);
    else if (name === 'hearth') { if (S.hearth === 'forge') forgeTall(b, S, f); else hearthTall(b, S, f); }
    else if (name === 'table') tableTall(b, S);
    else if (name === 'forge') forgeTall(b, S, f);
    else if (name === 'bed') bedTall(b, S);
    else if (name === 'house_front') {
      b.draw(makeTile(ts, 'roof_t', 0), 32, 32);
      b.draw(makeTile(ts, 'roof_b', 0), 32, 96 - 32);
      b.draw(makeTile(ts, 'house', 0), 32, 96);
    }
    return fin(b);
  }

  function tallRows(n) { return (TALL_VAR[n] || 1) * (TALL_FR[n] || 1); }

  A.tile64Buf = function (ts, name, f, v) { return makeTile(ts, name, f | 0, v | 0); };
  A.tall64Buf = function (ts, name, v, f) { return makeTallRaw(ts, name, v, f); };

  A.tileSheet64 = function (ts) {
    const mc = A.makeCanvas(T * COLS, T * NAMES.length);
    NAMES.forEach(function (n, r) {
      const frames = ANIM[n] || 1;
      const vars = VARIANTS[n] || 1;
      const count = Math.max(frames, vars);
      for (let f = 0; f < count; f++) {
        const b = frames > 1 ? makeTile(ts, n, f, 0) : makeTile(ts, n, 0, f);
        mc.ctx.drawImage(toCanvas(b), f * T, r * T);
      }
    });
    return mc.canvas.toDataURL();
  };

  A.tallSheet64 = function (ts) {
    let rows = 1;
    TALL.forEach(function (n) { rows = Math.max(rows, tallRows(n)); });
    const mc = A.makeCanvas(TW * TALL.length, TH * rows);
    TALL.forEach(function (n, i) {
      const nv = TALL_VAR[n] || 1, nf = TALL_FR[n] || 1;
      for (let v = 0; v < nv; v++) for (let f = 0; f < nf; f++) mc.ctx.drawImage(toCanvas(makeTallRaw(ts, n, v, f)), i * TW, (v * nf + f) * TH);
    });
    return mc.canvas.toDataURL();
  };

  A.toCanvas64 = toCanvas;
  A.tileSetPal64 = SETS;
})();
