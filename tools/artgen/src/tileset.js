(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const R = A.Retro;

  const BASE = {
    grass: ['#2c6338', '#3d8442', '#55a24c', '#8cc962'],
    dirt: ['#6e4a30', '#9a6c3e', '#c1945a', '#ddb77c'],
    water: ['#1c3a80', '#2a5fba', '#4489dc', '#a6d6ff'],
    wood: ['#45281a', '#6a3f24', '#91602f', '#b88648'],
    stone: ['#3f3e52', '#62627c', '#8d8ca6', '#c2c2d6'],
    leaf: ['#173e26', '#255c32', '#3a7d3e', '#64a84c'],
    roof: ['#5a2328', '#8a3232', '#b84a3a', '#dc7556'],
    plaster: ['#8e7c66', '#bba888', '#e2d2b0', '#fbf0d4'],
    wall: ['#3f3e52', '#62627c', '#8d8ca6', '#c2c2d6'],
    floor: ['#5e3c24', '#82552f', '#a6733e', '#c99456'],
    path: ['#6e4a30', '#9a6c3e', '#c1945a', '#ddb77c'],
    snow: ['#8a9ac4', '#b8c6e6', '#e2eaf8', '#ffffff'],
    sand: ['#a8763e', '#cf9e5a', '#e9c47e', '#f8e2a8'],
    lava: ['#4a0f1a', '#a82418', '#e85a1c', '#ffc04a'],
    ice: ['#4a7ab8', '#7fb2e0', '#b8dcf6', '#eef8ff'],
    crystal: ['#1f5a6a', '#2fa8a8', '#5ef2c9', '#d8fff4'],
    metal: ['#2a2638', '#4a4660', '#77738e', '#b0aec4'],
    flowers: ['#ff6a8a', '#ffd66b', '#ffffff', '#8ab8ff'],
    glow: '#ffd27a',
    groundName: 'grass',
    pathStyle: 'dirt', wallStyle: 'rock', floorStyle: 'boards', treeStyle: 'round', houseStyle: 'timber'
  };

  const SETS = {
    grass: {},
    town: { pathStyle: 'cobble', path: ['#5a5670', '#7e7a96', '#a4a0ba', '#cac6da'], wallStyle: 'brick', wall: ['#6a3a2a', '#94543a', '#b8714a', '#d89a6a'] },
    interior: { groundName: 'floor', wallStyle: 'interior', wall: ['#7a5a42', '#a88a66', '#d4b88e', '#f0dcb4'], floor: ['#5a3820', '#7e5230', '#a26c3e', '#c48c52'], pathStyle: 'rug', path: ['#5a1c2c', '#8a2a3a', '#b84050', '#e0c070'] },
    forest: { grass: ['#1f4a30', '#2d6a3c', '#428a48', '#72b05a'], leaf: ['#0f2e1e', '#1a4a2a', '#2a6a36', '#4f9444'], dirt: ['#4e3424', '#704a30', '#946640', '#b48656'], path: ['#4e3424', '#704a30', '#946640', '#b48656'], water: ['#163a5a', '#1f6a8a', '#3a9ab0', '#9ae6e6'], treeStyle: 'oak', flowers: ['#ffd66b', '#ff9ac8', '#b8f0ff', '#ffffff'] },
    cave: { groundName: 'floor', floorStyle: 'cave', floor: ['#2a2444', '#3e3660', '#564c80', '#7a6ea4'], wall: ['#16122a', '#2a2246', '#40366a', '#5e528e'], wallStyle: 'cave', path: ['#2a2444', '#3e3660', '#564c80', '#7a6ea4'], pathStyle: 'gravel', water: ['#101e5a', '#1a3a9a', '#2a62d0', '#8ac8ff'], stone: ['#2a2444', '#463e6a', '#665c90', '#988ec0'], treeStyle: 'shroom', flowers: ['#5ef2c9', '#c88aff', '#7fe7ff', '#ffffff'], glow: '#5ef2c9' },
    snow: { groundName: 'snow', grass: ['#8a9ac4', '#b8c6e6', '#e2eaf8', '#ffffff'], path: ['#6a7aa6', '#8e9ec8', '#b0c0e2', '#d4e0f6'], pathStyle: 'trail', wall: ['#3a4a7a', '#5a74a8', '#86a6d4', '#c0dcf6'], wallStyle: 'ice', leaf: ['#123a3a', '#1e5a50', '#2e7a66', '#e8f0ff'], treeStyle: 'pine', stone: ['#4a5478', '#6a76a0', '#96a2c8', '#d0d8ee'], flowers: ['#8ad8ff', '#ffffff', '#c8a8ff', '#ffd66b'] },
    desert: { groundName: 'sand', grass: ['#8a8a3a', '#a8a24a', '#c4bc62', '#e0d68a'], path: ['#8a5a32', '#b07a48', '#d09c64', '#ecc08a'], pathStyle: 'brick', wall: ['#8a5232', '#b0703e', '#d09056', '#ecb47a'], wallStyle: 'sandstone', treeStyle: 'palm', houseStyle: 'adobe' },
    castle: { groundName: 'floor', floorStyle: 'flag', floor: ['#2e2840', '#463e60', '#5a507a', '#7a6e9a'], wall: ['#0e0a16', '#1c1628', '#28203a', '#3c3254'], wallStyle: 'castle', path: ['#4a0f1e', '#7a1a2a', '#a82a3a', '#e0b050'], pathStyle: 'carpet', stone: ['#2e2840', '#4a4262', '#6a6288', '#968eb4'], treeStyle: 'dead', glow: '#ffb347' },
    ruins: { groundName: 'floor', floorStyle: 'marble', floor: ['#5a5480', '#7e78a6', '#a29ec4', '#cfcce4'], wall: ['#3a3460', '#58528a', '#7a74aa', '#a8a4cc'], wallStyle: 'ruin', path: ['#6a6496', '#8a86b6', '#aeaad2', '#d8d6ee'], pathStyle: 'slab', grass: ['#2e5a4a', '#3e7a5a', '#58a070', '#8ccc90'], treeStyle: 'willow', crystal: ['#3a2a7a', '#6a4ac8', '#b48aff', '#f0e0ff'], flowers: ['#ffffff', '#b8f0ff', '#ffd66b', '#d8a8ff'] },
    void: { groundName: 'floor', floorStyle: 'void', floor: ['#08060e', '#140e24', '#22183c', '#3a2a66'], wall: ['#08060e', '#1a1030', '#2a1a4a', '#4a2a7a'], wallStyle: 'castle', path: ['#2a1040', '#4a1a6a', '#7a2aa0', '#ff7a3d'], pathStyle: 'slab' }
  };
  Object.keys(SETS).forEach(function (k) { SETS[k] = Object.assign({}, BASE, SETS[k]); });

  const NAMES = ['grass', 'tree', 'water', 'path', 'house', 'door', 'rock', 'flowers', 'fence', 'bridge', 'sand', 'wall', 'floor', 'chest', 'chest_open', 'sign', 'tallgrass', 'lava', 'ice', 'pillar', 'roof', 'lamp', 'table', 'bookshelf', 'stall', 'gravestone', 'mushroom', 'crystal', 'snow', 'stairs', 'void', 'cliff', 'statue', 'counter', 'barrel', 'crate', 'waystone', 'bush', 'window', 'bed', 'anvil', 'well', 'hearth', 'lockgate', 'seal', 'target', 'crackrock', 'bars', 'campfire', 'log', 'boat', 'net'];
  const ANIM = { water: 4, lava: 4, flowers: 4, tallgrass: 4, crystal: 4, void: 4, waystone: 4, seal: 4, campfire: 4 };
  const TALL = ['tree', 'lamp', 'pillar', 'crystal', 'statue', 'waystone', 'house_front'];
  const LEGEND = { '.': 'grass', '#': 'tree', 'W': 'water', '=': 'path', 'H': 'house', 'D': 'door', 'r': 'rock', 'f': 'flowers', 'F': 'fence', 'b': 'bridge', 's': 'sand', 'w': 'wall', 'o': 'floor', 'c': 'chest', 'S': 'sign', 'T': 'tallgrass', 'X': 'lava', 'i': 'ice', 'p': 'pillar', 'R': 'roof', 'L': 'lamp', 't': 'table', 'B': 'bookshelf', 'k': 'stall', 'g': 'gravestone', 'M': 'mushroom', 'C': 'crystal', 'n': 'snow', 'u': 'stairs', 'V': 'void', 'Y': 'bed', 'A': 'anvil', 'O': 'well', 'h': 'hearth', 'e': 'barrel', 'x': 'crate', 'q': 'counter', 'Z': 'statue', 'K': 'lockgate', 'Q': 'seal', 'E': 'target', 'J': 'crackrock', 'I': 'bars', 'N': 'campfire', 'l': 'log', 'P': 'boat', 'U': 'net' };
  const OBJECTS = { rock: 1, flowers: 1, tallgrass: 1, chest: 1, chest_open: 1, sign: 1, fence: 1, gravestone: 1, mushroom: 1, stall: 1, lamp: 1, pillar: 1, crystal: 1, table: 1, counter: 1, barrel: 1, crate: 1, statue: 1, bookshelf: 0, waystone: 1, bush: 1, bed: 1, anvil: 1, well: 1, hearth: 1, lockgate: 1, seal: 1, target: 1, crackrock: 1, bars: 1, campfire: 1, log: 1, boat: 1, net: 1 };
  const SOLID = { tree: 1, water: 1, house: 1, rock: 1, fence: 1, wall: 1, sign: 1, lava: 1, pillar: 1, roof: 1, lamp: 1, table: 1, bookshelf: 1, stall: 1, gravestone: 1, crystal: 1, cliff: 1, statue: 1, counter: 1, barrel: 1, crate: 1, chest: 1, chest_open: 1, void: 1, waystone: 1, mushroom: 1, bush: 1, window: 1, bed: 1, anvil: 1, well: 1, hearth: 1, lockgate: 1, seal: 1, target: 1, crackrock: 1, bars: 1, campfire: 1, log: 1, boat: 1, net: 1 };

  A.tileInfo = { names: NAMES, anim: ANIM, tall: TALL, legend: LEGEND, sets: Object.keys(SETS), objects: OBJECTS, solid: SOLID };

  const H = function (x, y, s) { return A.hash(x, y, s || 0); };
  const wrap = function (v) { return ((v % 16) + 16) % 16; };

  function ground(b, S, name) {
    const g = name || S.groundName;
    if (g === 'grass') return grassFill(b, S);
    if (g === 'snow') return snowFill(b, S);
    if (g === 'sand') return sandFill(b, S);
    return floorFill(b, S);
  }

  function grassFill(b, S) {
    const c = S.grass;
    b.rect(0, 0, 16, 16, c[2]);
    const tufts = [[2, 3], [10, 1], [6, 8], [13, 10], [3, 13], [9, 14]];
    tufts.forEach(function (t, i) {
      const x = t[0], y = t[1];
      if (i % 2 === 0) {
        b.set(x, y, c[1]); b.set(x + 2, y, c[1]); b.set(x + 1, y + 1, c[1]);
      } else {
        b.set(x, y, c[1]); b.set(x + 1, y + 1, c[1]);
      }
    });
    b.set(12, 5, c[3]); b.set(5, 11, c[3]); b.set(1, 7, c[3]);
  }

  function snowFill(b, S) {
    const c = S.snow;
    b.rect(0, 0, 16, 16, c[2]);
    [[3, 4], [11, 2], [8, 10], [1, 13], [13, 12]].forEach(function (t, i) {
      b.set(t[0], t[1], c[1]); b.set(t[0] + 1, t[1], c[1]);
      if (i % 2) b.set(t[0] + 1, t[1] - 1, c[3]);
    });
    b.set(6, 6, c[3]); b.set(14, 7, c[3]);
  }

  function sandFill(b, S) {
    const c = S.sand;
    b.rect(0, 0, 16, 16, c[2]);
    for (let x = 0; x < 16; x++) {
      const y1 = 4 + Math.round(Math.sin(x / 16 * Math.PI * 2) * 1.2);
      const y2 = 11 + Math.round(Math.sin((x + 5) / 16 * Math.PI * 2) * 1.2);
      if (x % 4 !== 3) b.set(x, y1, c[1]);
      if (x % 5 !== 2) b.set(x, y2, c[1]);
      if (x % 4 === 0) b.set(x, y1 - 1, c[3]);
    }
  }

  function floorFill(b, S) {
    const c = S.floor;
    const st = S.floorStyle;
    if (st === 'boards') {
      b.rect(0, 0, 16, 16, c[2]);
      for (let y = 0; y < 16; y += 4) {
        b.hline(0, 15, y + 3, c[0]);
        b.hline(0, 15, y, c[3]);
        const off = (y / 4) % 2 ? 4 : 12;
        b.vline(off, y, y + 2, c[1]);
        b.set(wrap(off + 7), y + 1, c[1]);
      }
      return;
    }
    if (st === 'cave') {
      b.rect(0, 0, 16, 16, c[2]);
      [[3, 3], [11, 6], [6, 12], [13, 13], [1, 9]].forEach(function (t, i) { b.set(t[0], t[1], c[1]); b.set(t[0] + 1, t[1], c[1]); if (i % 2) b.set(t[0], t[1] - 1, c[3]); });
      b.set(8, 1, c[3]);
      return;
    }
    if (st === 'flag') {
      b.rect(0, 0, 16, 16, c[0]);
      [[0, 0, 8, 8], [8, 0, 8, 8], [0, 8, 8, 8], [8, 8, 8, 8]].forEach(function (r, i) {
        const sh = (i === 1 || i === 2) ? c[2] : c[1];
        b.rect(r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 1, sh);
        b.hline(r[0] + 1, r[0] + r[2] - 1, r[1] + 1, c[3]);
      });
      return;
    }
    if (st === 'marble') {
      b.rect(0, 0, 16, 16, c[2]);
      b.hline(0, 15, 0, c[3]); b.vline(0, 0, 15, c[3]);
      b.hline(0, 15, 15, c[1]); b.vline(15, 0, 15, c[1]);
      b.hline(8, 15, 7, c[1]); b.vline(7, 0, 7, c[1]); b.hline(0, 7, 8, c[3]);
      b.set(4, 4, c[3]); b.set(11, 11, c[3]); b.set(3, 12, c[1]);
      return;
    }
    if (st === 'void') {
      b.rect(0, 0, 16, 16, c[1]);
      b.set(3, 4, c[3]); b.set(11, 9, c[2]); b.set(7, 13, c[2]);
      return;
    }
    b.rect(0, 0, 16, 16, c[2]);
  }

  function pathFill(b, S) {
    const c = S.path;
    const st = S.pathStyle;
    if (st === 'dirt') {
      b.rect(0, 0, 16, 16, c[2]);
      [[3, 3], [11, 6], [6, 12], [13, 13]].forEach(function (t) { b.set(t[0], t[1], c[1]); b.set(t[0] + 1, t[1], c[1]); b.set(t[0], t[1] - 1, c[3]); });
      b.set(8, 2, c[3]); b.set(2, 9, c[1]);
      return;
    }
    if (st === 'cobble') {
      b.rect(0, 0, 16, 16, c[0]);
      const stones = [[0, 0, 7, 4], [8, 0, 8, 4], [0, 5, 4, 5], [5, 5, 6, 5], [12, 5, 4, 5], [0, 11, 7, 5], [8, 11, 8, 5]];
      stones.forEach(function (s) {
        b.rect(s[0], s[1], s[2] - 1, s[3] - 1, c[2]);
        b.hline(s[0], s[0] + s[2] - 2, s[1], c[3]);
        b.vline(s[0] + s[2] - 2, s[1] + 1, s[1] + s[3] - 2, c[1]);
      });
      return;
    }
    if (st === 'gravel') {
      b.rect(0, 0, 16, 16, c[1]);
      [[2, 2], [9, 4], [5, 9], [12, 11], [1, 14], [14, 1]].forEach(function (t) { b.set(t[0], t[1], c[3]); b.set(t[0] + 1, t[1] + 1, c[0]); });
      return;
    }
    if (st === 'trail') {
      b.rect(0, 0, 16, 16, c[2]);
      [[2, 4], [8, 2], [11, 9], [4, 12]].forEach(function (t) { b.set(t[0], t[1], c[1]); b.set(t[0] + 1, t[1], c[1]); });
      b.set(6, 7, c[3]); b.set(13, 14, c[3]);
      return;
    }
    if (st === 'carpet' || st === 'rug') {
      b.rect(0, 0, 16, 16, c[1]);
      b.vline(1, 0, 15, c[3]); b.vline(14, 0, 15, c[3]);
      b.vline(0, 0, 15, c[0]); b.vline(15, 0, 15, c[0]);
      for (let y = 0; y < 16; y += 8) { b.set(7, y + 3, c[2]); b.set(8, y + 3, c[2]); b.set(6, y + 4, c[2]); b.set(9, y + 4, c[2]); b.set(7, y + 5, c[2]); b.set(8, y + 5, c[2]); }
      return;
    }
    if (st === 'brick' || st === 'slab') {
      b.rect(0, 0, 16, 16, c[0]);
      const h = st === 'slab' ? 8 : 4;
      for (let y = 0; y < 16; y += h) {
        const off = (y / h) % 2 ? 4 : 0;
        for (let x = -8; x < 16; x += 8) {
          b.rect(x + off, y, 7, h - 1, c[2]);
          b.hline(x + off, x + off + 6, y, c[3]);
        }
      }
      return;
    }
    b.rect(0, 0, 16, 16, c[2]);
  }

  function waterFill(b, S, f) {
    const c = S.water;
    b.rect(0, 0, 16, 16, c[1]);
    const waves = [[1, 3, 5], [9, 7, 4], [3, 11, 4], [11, 14, 4]];
    waves.forEach(function (w, i) {
      const x = wrap(w[0] + f * (i % 2 ? 1 : -1));
      for (let k = 0; k < w[2]; k++) b.set(wrap(x + k), w[1], c[2]);
      b.set(wrap(x + 1), w[1] - 1, c[3]);
      b.set(wrap(x + 2), w[1] - 1, c[3]);
    });
    b.set(wrap(6 + f * 2), 1, c[3]);
    b.set(wrap(14 - f), 10, c[3]);
  }

  function lavaFill(b, S, f) {
    const c = S.lava;
    b.rect(0, 0, 16, 16, c[1]);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const v = Math.sin((x + f * 2) * 0.8) + Math.sin((y - f) * 0.9 + x * 0.3);
      if (v > 1.1) b.set(x, y, c[3]); else if (v > 0.3) b.set(x, y, c[2]);
    }
    b.set(wrap(4 + f * 3), wrap(6 - f), '#fff6c0');
  }

  function iceFill(b, S) {
    const c = S.ice;
    b.rect(0, 0, 16, 16, c[2]);
    b.line(2, 12, 7, 7, c[3]); b.line(3, 13, 8, 8, c[3]);
    b.line(10, 5, 12, 3, c[3]);
    b.set(13, 12, c[1]); b.set(5, 3, c[1]);
  }

  function shadow(b, cx, y, rw, col) {
    for (let x = cx - rw; x <= cx + rw; x++) b.set(x, y, col);
    for (let x = cx - rw + 1; x <= cx + rw - 1; x++) b.set(x, y - 1, col);
  }

  function shadowCol(S) {
    const g = S.groundName === 'grass' ? S.grass[1] : S.groundName === 'snow' ? S.snow[1] : S.groundName === 'sand' ? S.sand[1] : S.floor[0];
    return g;
  }

  const OBJ = {};
  OBJ.rock = function (b, S) {
    const c = S.stone;
    b.ellipse(8, 9.5, 6, 4.5, null, function (nx, ny) { const v = -0.6 * nx - 0.8 * ny; return v > 0.45 ? c[3] : v < -0.3 ? c[1] : c[2]; });
    b.set(6, 9, c[1]); b.set(7, 10, c[1]);
  };
  OBJ.bush = function (b, S) {
    const c = S.leaf;
    b.ellipse(8, 9, 6.5, 5, null, function (nx, ny) { const v = -0.6 * nx - 0.8 * ny; return v > 0.4 ? c[3] : v < -0.3 ? c[1] : c[2]; });
    b.set(5, 7, c[3]); b.set(10, 9, c[1]);
  };
  OBJ.flowers = function (b, S, f) {
    const fl = S.flowers;
    const spots = [[3, 4], [10, 3], [6, 9], [13, 10], [2, 13], [9, 14]];
    spots.forEach(function (s, i) {
      const bob = ((f + i) % 4 === 0) ? 1 : 0;
      const x = s[0], y = s[1] - bob;
      const col = fl[i % fl.length];
      b.set(x, y + 2, S.grass[0]);
      b.set(x, y - 1, col); b.set(x - 1, y, col); b.set(x + 1, y, col); b.set(x, y + 1, col);
      b.set(x, y, '#ffe9a0');
    });
  };
  OBJ.tallgrass = function (b, S, f) {
    const c = S.grass;
    const sway = [0, 1, 0, -1][f % 4];
    for (let i = 0; i < 4; i++) {
      const bx = 1 + i * 4, by = i % 2 ? 7 : 15;
      for (let k = 0; k < 3; k++) {
        const x = bx + k;
        const top = by - 6 + (k === 1 ? -1 : 1);
        for (let y = top; y <= by; y++) {
          const t = (by - y) / 6;
          b.set(x + (t > 0.6 ? sway : 0), y, k === 2 ? c[1] : t > 0.7 ? c[3] : c[2]);
        }
      }
      b.hline(bx - 1, bx + 3, by, c[0]);
    }
    for (let i = 0; i < 4; i++) {
      const bx = 3 + i * 4 - 2, by = i % 2 ? 15 : 7;
      if (bx < 0) continue;
      for (let k = 0; k < 2; k++) for (let y = by - 4; y <= by; y++) b.set(bx + k + ((by - y) > 3 ? sway : 0), y, k ? c[1] : c[2]);
    }
  };
  OBJ.chest = function (b, S, f, open) {
    const w = S.wood;
    b.rect(2, 5, 12, 9, w[2]);
    b.hline(2, 13, 5, w[3]);
    b.rect(2, 9, 12, 1, w[0]);
    b.hline(2, 13, 13, w[1]);
    b.vline(2, 5, 13, '#c9a040'); b.vline(13, 5, 13, '#8a6a2a');
    b.rect(7, 8, 2, 3, '#ffd66b'); b.set(8, 10, '#8a6a2a');
    if (open) {
      b.rect(3, 3, 10, 3, w[0]);
      b.hline(3, 12, 6, '#1a1020');
      b.hline(3, 12, 2, w[3]);
      b.rect(5, 6, 6, 2, '#ffd66b'); b.set(6, 6, '#ffffff');
    }
  };
  OBJ.sign = function (b, S) {
    const w = S.wood;
    b.rect(7, 9, 2, 6, w[1]);
    b.rect(2, 3, 12, 7, w[2]);
    b.hline(2, 13, 3, w[3]);
    b.hline(2, 13, 9, w[0]);
    b.hline(4, 11, 5, w[0]); b.hline(4, 9, 7, w[0]);
  };
  OBJ.fence = function (b, S) {
    const w = S.wood;
    b.rect(0, 5, 16, 2, w[2]); b.hline(0, 15, 5, w[3]);
    b.rect(0, 10, 16, 2, w[2]); b.hline(0, 15, 10, w[3]);
    [2, 12].forEach(function (x) { b.rect(x, 2, 3, 13, w[1]); b.vline(x, 2, 14, w[2]); b.hline(x, x + 2, 2, w[3]); });
  };
  OBJ.gravestone = function (b, S) {
    const c = S.stone;
    b.rect(4, 4, 8, 10, c[2]);
    b.rect(5, 3, 6, 1, c[2]); b.hline(6, 9, 2, c[3]);
    b.vline(4, 4, 13, c[3]); b.vline(11, 4, 13, c[1]);
    b.hline(7, 8, 6, c[1]); b.vline(7, 5, 9, c[1]); b.vline(8, 5, 9, c[1]); b.hline(6, 9, 7, c[1]);
    b.hline(3, 12, 14, c[1]);
  };
  OBJ.mushroom = function (b, S) {
    const cap = S.treeStyle === 'shroom' ? ['#1f6a6a', '#2ec4b6', '#7ff0e0'] : ['#8a1c2a', '#d84848', '#ff9a8a'];
    [[5, 8, 4], [11, 11, 3]].forEach(function (m) {
      b.rect(m[0] - 1, m[1], 2, 4, '#efe2c8'); b.vline(m[0], m[1], m[1] + 3, '#c8b898');
      b.ellipse(m[0], m[1], m[2], m[2] * 0.7, null, function (nx, ny) { return ny < -0.3 && nx < 0 ? cap[2] : nx > 0.4 ? cap[0] : cap[1]; });
      b.set(m[0] - 1, m[1] - 1, '#ffffff');
    });
  };
  OBJ.stall = function (b, S) {
    const w = S.wood;
    b.rect(1, 8, 14, 7, w[2]); b.hline(1, 14, 8, w[3]); b.hline(1, 14, 14, w[0]);
    for (let x = 1; x < 15; x++) { b.set(x, 2, x % 4 < 2 ? '#e84a4a' : '#fff0d8'); b.set(x, 3, x % 4 < 2 ? '#c83a3a' : '#e8d8c0'); }
    b.hline(0, 15, 4, '#8a2a2a');
    b.vline(1, 4, 8, w[1]); b.vline(14, 4, 8, w[1]);
    [[4, '#ff6a4a'], [7, '#ffd66b'], [10, '#7ad04a']].forEach(function (g) { b.rect(g[0], 6, 2, 2, g[1]); b.set(g[0], 6, '#ffffff'); });
  };
  OBJ.lamp = function (b, S) {
    const m = S.metal;
    b.rect(7, 2, 2, 12, m[2]); b.vline(8, 2, 13, m[1]);
    b.rect(5, 13, 6, 2, m[1]); b.hline(5, 10, 13, m[2]);
    b.rect(6, 0, 4, 3, S.glow); b.set(7, 1, '#ffffff');
  };
  OBJ.pillar = function (b, S) {
    const c = S.stone;
    b.rect(4, 2, 8, 12, c[2]); b.vline(4, 2, 13, c[3]); b.vline(5, 2, 13, c[3]); b.vline(10, 2, 13, c[1]); b.vline(11, 2, 13, c[1]);
    b.rect(3, 1, 10, 2, c[3]); b.rect(3, 13, 10, 2, c[1]); b.hline(3, 12, 14, c[0]);
  };
  OBJ.crystal = function (b, S, f) {
    const c = S.crystal;
    b.poly([8, 1, 11, 6, 10, 14, 6, 14, 5, 6], null, function (x, y, u) { return u < 0.4 ? c[3] : u > 0.7 ? c[1] : c[2]; });
    b.poly([3, 7, 6, 10, 5, 14, 2, 14, 1, 10], null, function (x, y, u) { return u < 0.5 ? c[2] : c[1]; });
    b.poly([13, 6, 15, 10, 14, 14, 11, 14, 11, 9], null, function (x, y, u) { return u < 0.5 ? c[2] : c[1]; });
    const gl = [[7, 4], [3, 10], [13, 9], [8, 9]][f % 4];
    b.set(gl[0], gl[1], '#ffffff');
  };
  OBJ.table = function (b, S) {
    const w = S.wood;
    b.rect(1, 4, 14, 7, w[2]); b.hline(1, 14, 4, w[3]); b.hline(1, 14, 10, w[0]);
    b.rect(2, 11, 2, 4, w[1]); b.rect(12, 11, 2, 4, w[1]);
    b.rect(6, 5, 3, 2, '#f0f0f0'); b.set(6, 5, '#ffffff'); b.set(11, 6, '#c84a3a');
  };
  OBJ.counter = function (b, S) {
    const w = S.wood;
    b.rect(0, 3, 16, 12, w[1]); b.rect(0, 3, 16, 4, w[2]); b.hline(0, 15, 3, w[3]); b.hline(0, 15, 7, w[0]);
    for (let x = 2; x < 16; x += 5) b.vline(x, 8, 14, w[0]);
  };
  OBJ.barrel = function (b, S) {
    const w = S.wood;
    b.ellipse(8, 9, 5.5, 6, null, function (nx) { return nx < -0.4 ? w[3] : nx > 0.45 ? w[1] : w[2]; });
    b.hline(3, 12, 5, S.metal[1]); b.hline(3, 12, 12, S.metal[1]);
    b.ellipse(8, 3.8, 4, 1.4, w[3]);
  };
  OBJ.crate = function (b, S) {
    const w = S.wood;
    b.rect(2, 3, 12, 11, w[2]); b.hline(2, 13, 3, w[3]); b.hline(2, 13, 13, w[0]);
    b.vline(2, 3, 13, w[1]); b.vline(13, 3, 13, w[1]);
    b.line(3, 4, 12, 12, w[1]); b.line(3, 12, 12, 4, w[1]);
  };
  OBJ.statue = function (b, S) {
    const c = S.stone;
    b.rect(3, 11, 10, 4, c[1]); b.hline(3, 12, 11, c[3]);
    b.ellipse(8, 4, 2.5, 2.5, c[2]);
    b.rect(6, 6, 4, 5, c[2]); b.vline(6, 6, 10, c[3]);
  };
  OBJ.bed = function (b, S) {
    const w = S.wood;
    b.rect(2, 1, 12, 14, w[1]); b.hline(2, 13, 1, w[3]); b.rect(2, 13, 12, 2, w[0]);
    b.rect(3, 2, 10, 4, '#f4efe2'); b.hline(3, 12, 2, '#ffffff'); b.hline(3, 12, 5, '#c8c0b0');
    b.rect(3, 6, 10, 7, '#3a5ab0'); b.hline(3, 12, 6, '#6a8ae0'); b.hline(3, 12, 12, '#24346a');
    for (let x = 4; x < 13; x += 3) b.set(x, 9, '#e0c070');
  };
  OBJ.anvil = function (b, S) {
    const m = S.metal;
    const w = S.wood;
    b.rect(5, 10, 6, 5, w[1]); b.hline(5, 10, 10, w[3]); b.hline(5, 10, 14, w[0]);
    b.rect(2, 4, 12, 3, m[2]); b.hline(2, 13, 4, m[3]); b.rect(1, 5, 2, 1, m[2]);
    b.rect(6, 7, 4, 3, m[1]); b.hline(2, 13, 6, m[0]);
    b.set(11, 3, '#ff9f43'); b.set(12, 2, '#ffd66b');
  };
  OBJ.well = function (b, S) {
    const c = S.stone;
    const w = S.wood;
    b.ellipse(8, 10, 6.5, 4.5, null, function (nx, ny) { return ny < -0.3 ? c[3] : nx > 0.4 ? c[1] : c[2]; });
    b.ellipse(8, 9.5, 4, 2.4, '#14203a'); b.set(7, 9, '#4489dc'); b.set(9, 10, '#2a5fba');
    b.vline(2, 2, 10, w[1]); b.vline(13, 2, 10, w[1]);
    b.rect(1, 1, 14, 2, w[2]); b.hline(1, 14, 1, w[3]);
    b.vline(8, 3, 7, '#c8b890'); b.rect(7, 6, 3, 2, w[1]);
  };
  OBJ.hearth = function (b, S) {
    const c = S.stone;
    b.rect(1, 2, 14, 13, c[1]); b.hline(1, 14, 2, c[3]); b.rect(1, 3, 14, 2, c[2]);
    b.rect(4, 7, 8, 8, '#1a0e0a');
    b.rect(5, 12, 6, 2, '#6a3f24');
    b.poly([5, 12, 8, 7, 11, 12], null, function (x, y, u) { return u < 0.4 ? '#ffe080' : u < 0.7 ? '#ffb040' : '#e85a1c'; });
    b.set(8, 10, '#ffffff');
  };
  OBJ.lockgate = function (b, S) {
    const m = S.metal;
    b.rect(1, 1, 14, 14, m[0]);
    for (let x = 2; x < 15; x += 3) { b.vline(x, 1, 14, m[2]); b.set(x, 1, m[3]); }
    b.hline(1, 14, 4, m[1]); b.hline(1, 14, 11, m[1]);
    b.rect(6, 6, 5, 5, '#c9a040'); b.hline(6, 10, 6, '#ffd66b'); b.set(8, 8, '#2a1a0a'); b.set(8, 9, '#2a1a0a');
    b.ellipse(8, 5.5, 1.8, 1.6, null, function () { return '#8a6a2a'; }); b.set(8, 5, m[0]);
  };
  OBJ.seal = function (b, S, f) {
    const c = S.stone;
    b.rect(2, 2, 12, 13, c[1]); b.hline(2, 13, 2, c[3]); b.vline(2, 2, 14, c[2]); b.hline(2, 13, 14, c[0]);
    const g = ['#7fe7ff', '#b6fff2', '#ffd27a', '#b6fff2'][f % 4];
    b.ellipse(8, 8.5, 4, 4, null, function (nx, ny) { const d = nx * nx + ny * ny; return d > 0.55 ? g : null; });
    b.vline(8, 5, 12, g); b.hline(5, 11, 8, g); b.set(8, 8, '#ffffff');
  };
  OBJ.target = function (b, S) {
    const w = S.wood;
    b.rect(7, 9, 2, 6, w[1]);
    b.ellipse(8, 6.5, 5.5, 5.5, null, function (nx, ny) { const d = Math.sqrt(nx * nx + ny * ny); return d > 0.75 ? '#c9a040' : d > 0.45 ? '#f4efe2' : d > 0.2 ? '#c84a3a' : '#ffd66b'; });
  };
  OBJ.crackrock = function (b, S) {
    const c = S.stone;
    b.ellipse(8, 9, 7, 6, null, function (nx, ny) { const v = -0.6 * nx - 0.8 * ny; return v > 0.45 ? c[3] : v < -0.3 ? c[1] : c[2]; });
    b.line(8, 3, 7, 7, c[0]); b.line(7, 7, 9, 10, c[0]); b.line(9, 10, 7, 14, c[0]); b.line(7, 7, 4, 9, c[0]);
    b.set(10, 6, '#ffd27a');
  };
  OBJ.bars = function (b, S) {
    const m = S.metal;
    b.hline(0, 15, 1, m[1]); b.hline(0, 15, 14, m[1]);
    for (let x = 1; x < 16; x += 3) { b.vline(x, 1, 14, m[2]); b.vline(x + 1, 1, 14, m[0]); b.set(x, 0, m[3]); }
  };
  OBJ.campfire = function (b, S, f) {
    const w = S.wood;
    const c = S.stone;
    [[3, 12], [6, 14], [10, 14], [13, 12], [8, 15]].forEach(function (p) { b.set(p[0], p[1], c[2]); b.set(p[0] + 1, p[1], c[1]); });
    b.line(4, 13, 12, 10, w[1]); b.line(4, 10, 12, 13, w[2]);
    const fl = [[8, 4], [7, 3], [9, 5], [8, 3]][f % 4];
    b.poly([5, 11, fl[0], fl[1], 11, 11], null, function (x, y, u) { return u < 0.35 ? '#ffe080' : u < 0.7 ? '#ffb040' : '#e85a1c'; });
    b.set(8, 9, '#ffffff');
  };
  OBJ.log = function (b, S) {
    const w = S.wood;
    b.rect(1, 6, 14, 7, w[1]); b.hline(1, 14, 6, w[3]); b.hline(1, 14, 7, w[2]); b.hline(1, 14, 12, w[0]);
    b.ellipse(14, 9.5, 2, 3.5, null, function (nx, ny) { return nx * nx + ny * ny < 0.3 ? w[2] : w[3]; });
    b.set(14, 9, w[0]); b.set(5, 9, w[0]); b.set(9, 10, w[0]);
  };
  OBJ.boat = function (b, S) {
    const w = S.wood;
    b.poly([0, 7, 16, 7, 13, 13, 3, 13], null, function (x, y, u) { return u < 0.3 ? w[3] : u > 0.7 ? w[0] : w[2]; });
    b.hline(1, 14, 8, w[3]); b.hline(3, 12, 12, w[0]);
    b.vline(8, 1, 7, w[1]); b.poly([9, 1, 14, 6, 9, 6], null, function () { return '#f4efe2'; });
  };
  OBJ.net = function (b, S) {
    const w = S.wood;
    b.vline(1, 2, 14, w[1]); b.vline(14, 2, 14, w[1]);
    for (let y = 3; y < 13; y += 3) b.hline(1, 14, y, '#c8b890');
    for (let x = 3; x < 14; x += 3) b.vline(x, 3, 12, '#a89870');
    b.set(6, 7, '#7fb2e0'); b.set(10, 10, '#ffd66b');
  };
  OBJ.waystone = function (b, S, f) {
    const c = S.stone;
    b.poly([5, 2, 11, 2, 12, 14, 4, 14], null, function (x, y, u) { return u < 0.3 ? c[3] : u > 0.7 ? c[1] : c[2]; });
    const g = ['#5ef2c9', '#7fe7ff', '#b6fff2', '#7fe7ff'][f % 4];
    b.vline(8, 5, 10, g); b.hline(7, 9, 7, g);
  };

  function bookshelf(b, S) {
    const w = S.wood;
    b.rect(0, 0, 16, 16, w[1]);
    b.rect(1, 1, 14, 6, w[0]); b.rect(1, 9, 14, 6, w[0]);
    b.hline(0, 15, 0, w[3]); b.hline(0, 15, 8, w[2]); b.hline(0, 15, 15, w[2]);
    const cols = ['#b83a3a', '#3a6ab8', '#d8a83a', '#3a9a5a', '#8a4ab8', '#e07a3a'];
    let k = 0;
    [[1, 2], [9, 10]].forEach(function (r) {
      for (let x = 1; x < 15; x += 2) {
        if ((x + r[0]) % 7 === 3) continue;
        const col = cols[k++ % cols.length];
        b.rect(x, r[1], 2, 5 - (x % 3 === 0 ? 1 : 0), col);
        b.vline(x, r[1], r[1] + 4, R.light(col, 0.12));
      }
    });
  }

  function wallFill(b, S) {
    const c = S.wall;
    const st = S.wallStyle;
    if (st === 'brick' || st === 'sandstone' || st === 'castle') {
      const bh = st === 'castle' ? 8 : 4;
      const bw = st === 'castle' ? 8 : 8;
      b.rect(0, 0, 16, 16, c[0]);
      for (let y = 0; y < 16; y += bh) {
        const off = (y / bh) % 2 ? bw / 2 : 0;
        for (let x = -bw; x < 16; x += bw) {
          b.rect(x + off, y, bw - 1, bh - 1, c[2]);
          b.hline(x + off, x + off + bw - 2, y, c[3]);
          b.vline(x + off + bw - 2, y + 1, y + bh - 2, c[1]);
        }
      }
      return;
    }
    if (st === 'interior') {
      b.rect(0, 0, 16, 16, '#e2d2ae');
      b.rect(0, 0, 16, 3, S.wood[0]);
      b.hline(0, 15, 2, S.wood[1]);
      b.hline(0, 15, 3, '#b8a47e');
      b.vline(0, 3, 9, S.wood[1]);
      b.vline(15, 3, 9, S.wood[0]);
      [[4, 5], [10, 7], [7, 9], [12, 4]].forEach(function (q) { b.set(q[0], q[1], '#cfbd96'); });
      b.hline(0, 15, 10, S.wood[2]);
      b.hline(0, 15, 11, S.wood[0]);
      b.rect(0, 12, 16, 4, '#857d8c');
      b.hline(0, 15, 12, '#a39cab');
      b.hline(0, 15, 14, '#3e3646');
      b.vline(5, 12, 13, '#3e3646');
      b.vline(12, 12, 13, '#3e3646');
      b.vline(2, 15, 15, '#3e3646');
      b.vline(9, 15, 15, '#3e3646');
      b.hline(0, 15, 15, '#6a6274');
      return;
    }
    if (st === 'cave') {
      b.rect(0, 0, 16, 16, c[0]);
      [[4, 4, 5, 4], [12, 3, 4, 4], [8, 11, 6, 4.5], [0, 12, 3, 3.5], [16, 12, 3, 3.5]].forEach(function (t) {
        b.ellipse(t[0], t[1], t[2], t[3], null, function (nx, ny) { const v = -0.6 * nx - 0.8 * ny; return v > 0.45 ? c[3] : v < -0.3 ? c[1] : c[2]; });
      });
      return;
    }
    if (st === 'ice') {
      b.rect(0, 0, 16, 16, c[1]);
      [[0, 0, 8, 7], [8, 0, 8, 9], [0, 7, 6, 9], [6, 9, 10, 7]].forEach(function (r) {
        b.rect(r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 1, c[2]);
        b.hline(r[0] + 1, r[0] + r[2] - 1, r[1] + 1, c[3]);
      });
      b.line(3, 4, 5, 2, '#ffffff');
      return;
    }
    if (st === 'ruin') {
      b.rect(0, 0, 16, 16, c[0]);
      [[0, 0, 16, 5], [0, 5, 9, 6], [9, 5, 7, 6], [0, 11, 16, 5]].forEach(function (r) {
        b.rect(r[0], r[1], r[2] - 1, r[3] - 1, c[2]);
        b.hline(r[0], r[0] + r[2] - 2, r[1], c[3]);
      });
      b.line(4, 6, 6, 9, c[1]); b.set(11, 2, S.grass[2]); b.set(12, 2, S.grass[2]); b.set(12, 3, S.grass[1]);
      return;
    }
    b.rect(0, 0, 16, 16, c[1]);
    [[0, 0, 7, 6], [7, 0, 9, 5], [0, 6, 5, 5], [5, 5, 7, 6], [12, 5, 4, 6], [0, 11, 8, 5], [8, 11, 8, 5]].forEach(function (r, i) {
      b.rect(r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 1, c[2]);
      b.hline(r[0] + 1, r[0] + r[2] - 1, r[1] + 1, c[3]);
      if (i % 3 === 0) b.set(r[0] + 2, r[1] + r[3] - 1, c[0]);
    });
  }

  function cliffFill(b, S) {
    const c = S.stone;
    b.rect(0, 0, 16, 16, c[1]);
    for (let x = 0; x < 16; x += 4) { b.vline(x, 2, 15, c[0]); b.vline(x + 1, 2, 15, c[2]); }
    b.rect(0, 0, 16, 2, S.groundName === 'grass' ? S.grass[2] : c[3]);
    b.hline(0, 15, 2, c[3]);
  }

  function houseFill(b, S, door) {
    const p = S.plaster, w = S.wood;
    if (S.houseStyle === 'adobe') {
      b.rect(0, 0, 16, 16, S.wall[2]); b.hline(0, 15, 15, S.wall[1]);
    } else {
      b.rect(0, 0, 16, 16, p[2]);
      b.hline(0, 15, 0, w[1]); b.hline(0, 15, 15, w[0]); b.hline(0, 15, 14, w[1]);
      b.vline(0, 0, 15, w[1]); b.vline(15, 0, 15, w[0]);
    }
    if (door) {
      b.rect(4, 3, 8, 12, w[1]);
      b.rect(5, 4, 6, 11, w[2]);
      b.hline(4, 11, 3, w[3]);
      b.vline(8, 4, 14, w[1]);
      b.set(10, 9, '#ffd66b');
      b.hline(3, 12, 15, S.stone[2]);
    } else {
      b.rect(4, 4, 8, 7, w[0]);
      b.rect(5, 5, 6, 5, '#ffe08a');
      b.vline(7, 5, 9, w[1]); b.vline(8, 5, 9, w[1]); b.hline(5, 10, 7, w[1]);
      b.set(5, 5, '#fff6d0'); b.set(6, 5, '#fff6d0');
      b.hline(3, 12, 11, w[2]); b.hline(3, 12, 12, w[0]);
    }
  }

  function roofFill(b, S) {
    const c = S.houseStyle === 'adobe' ? S.wall : S.roof;
    b.rect(0, 0, 16, 16, c[1]);
    for (let y = 0; y < 16; y += 4) {
      const off = (y / 4) % 2 ? 2 : 0;
      for (let x = -4; x < 16; x += 4) {
        b.hline(x + off, x + off + 3, y, c[3]);
        b.rect(x + off, y + 1, 4, 2, c[2]);
        b.set(x + off + 3, y + 1, c[1]);
        b.set(x + off + 3, y + 2, c[1]);
      }
      b.hline(0, 15, y + 3, c[0]);
    }
  }

  function treeTile(b, S) {
    const c = S.leaf;
    ground(b, S);
    if (S.treeStyle === 'pine') {
      b.rect(0, 0, 16, 16, c[0]);
      [[4, 0], [12, 8], [12, -8], [4, 16], [-4, 8], [20, 8]].forEach(function (t) {
        const cx = t[0], top = t[1];
        for (let y = 0; y < 12; y++) {
          const hw = Math.floor(y * 0.45) + 1 - (y % 4 === 3 ? 1 : 0);
          for (let x = -hw; x <= hw; x++) b.set(cx + x, top + y, x <= 0 ? c[2] : c[1]);
          if (y % 4 === 0) for (let x = -hw; x <= 0; x++) b.set(cx + x, top + y, '#e8f0ff');
        }
      });
      return;
    }
    if (S.treeStyle === 'dead' || S.treeStyle === 'shroom') {
      b.rect(0, 0, 16, 16, S.wall[0]);
      [[4, 4, 5], [12, 11, 5], [12, 2, 3], [3, 12, 3]].forEach(function (t) {
        b.ellipse(t[0], t[1], t[2], t[2] * 0.85, null, function (nx, ny) { const v = -0.6 * nx - 0.8 * ny; return v > 0.4 ? S.wall[3] : v < -0.3 ? S.wall[1] : S.wall[2]; });
      });
      return;
    }
    b.rect(0, 0, 16, 16, c[0]);
    const blobs = [[4, 4, 5.2], [12, 4, 5.2], [8, 11, 5.2], [0, 11, 5.2], [16, 11, 5.2], [8, -2, 4], [8, 18, 4]];
    blobs.forEach(function (t) {
      b.ellipse(t[0], t[1], t[2], t[2] * 0.9, null, function (nx, ny) {
        const v = -0.55 * nx - 0.8 * ny;
        return v > 0.5 ? c[3] : v < -0.35 ? c[1] : c[2];
      });
    });
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (b.get(x, y) === c[3] && ((x + y) & 1) && H(x, y, 3) < 0.3) b.set(x, y, c[2]);
    }
  }

  function stairsFill(b, S) {
    const c = S.stone;
    b.rect(0, 0, 16, 16, c[1]);
    for (let y = 0; y < 16; y += 4) { b.hline(0, 15, y, c[3]); b.rect(0, y + 1, 16, 2, c[2]); b.hline(0, 15, y + 3, c[0]); }
  }

  function bridgeFill(b, S) {
    const w = S.wood;
    waterFill(b, S, 0);
    b.rect(0, 1, 16, 14, w[2]);
    for (let x = 0; x < 16; x += 4) { b.vline(x, 1, 14, w[0]); b.set(x + 2, 3, w[1]); b.set(x + 1, 11, w[1]); }
    b.hline(0, 15, 1, w[3]); b.hline(0, 15, 14, w[0]); b.hline(0, 15, 15, R.dark(S.water[0], 0.05));
  }

  function voidFill(b, S, f) {
    const c = S.floor;
    b.rect(0, 0, 16, 16, '#08060e');
    const st = [[3, 4], [11, 2], [7, 10], [13, 13], [1, 13]];
    st.forEach(function (s, i) { b.set(s[0], s[1], (i + f) % 4 === 0 ? '#ffffff' : c[3]); });
  }

  function makeTile(ts, name, f) {
    const S = SETS[ts] || SETS.grass;
    const b = R.buf(16, 16);
    if (name === 'grass') { if (S.groundName === 'grass' || S.groundName === 'snow' || S.groundName === 'sand') ground(b, S); else grassFill(b, S); return b; }
    if (name === 'snow') { snowFill(b, S); return b; }
    if (name === 'sand') { sandFill(b, S); return b; }
    if (name === 'floor') { if (S.groundName === 'floor') floorFill(b, S); else pathFill(b, S); return b; }
    if (name === 'path') { pathFill(b, S); return b; }
    if (name === 'water') { waterFill(b, S, f); return b; }
    if (name === 'lava') { lavaFill(b, S, f); return b; }
    if (name === 'ice') { iceFill(b, S); return b; }
    if (name === 'wall') { wallFill(b, S); return b; }
    if (name === 'cliff') { cliffFill(b, S); return b; }
    if (name === 'house') { houseFill(b, S, false); return b; }
    if (name === 'window') { houseFill(b, S, false); return b; }
    if (name === 'door') {
      if (S.groundName === 'floor' && ts !== 'town') {
        wallFill(b, S);
        const w = S.wood;
        b.rect(3, 2, 10, 14, '#140c1c'); b.rect(4, 3, 8, 13, w[1]); b.vline(8, 3, 15, w[0]); b.hline(4, 11, 3, w[3]); b.set(10, 9, '#ffd66b');
        return b;
      }
      houseFill(b, S, true); return b;
    }
    if (name === 'roof') { roofFill(b, S); return b; }
    if (name === 'tree') { treeTile(b, S); return b; }
    if (name === 'stairs') { stairsFill(b, S); return b; }
    if (name === 'bridge') { bridgeFill(b, S); return b; }
    if (name === 'void') { voidFill(b, S, f); return b; }
    if (name === 'bookshelf') {
      if (S.groundName !== 'floor') ground(b, S);
      bookshelf(b, S); return b;
    }
    ground(b, S);
    const ob = R.buf(16, 16);
    if (name === 'flowers' && S.groundName === 'floor') {
      ob.rect(5, 10, 6, 5, '#b8603a'); ob.hline(4, 11, 10, '#d8804a'); ob.hline(5, 10, 14, '#7a3a24');
      ob.ellipse(8, 7, 4, 3.5, null, function (nx, ny) { return nx + ny < -0.3 ? S.grass[3] : nx > 0.4 ? S.grass[1] : S.grass[2]; });
      ob.set(6, 5, S.flowers[0]); ob.set(9, 6, S.flowers[1]); ob.set(8, 4, S.flowers[0]);
      ob.outline(function (n) { return A.mix('#140c22', n, 0.2); });
      b.draw(ob, 0, 0);
      return b;
    }
    if (name === 'chest_open') OBJ.chest(ob, S, f, true);
    else if (OBJ[name]) OBJ[name](ob, S, f);
    if (name !== 'flowers' && name !== 'tallgrass') {
      ob.outline(function (n) { return A.mix('#140c22', n, 0.2); });
      const sc = shadowCol(S);
      const sh = R.buf(16, 16);
      for (let x = 0; x < 16; x++) {
        let bottom = -1;
        for (let y = 15; y >= 0; y--) if (ob.get(x, y)) { bottom = y; break; }
        if (bottom >= 0 && bottom < 15) sh.set(x + 1, bottom + 1, sc);
      }
      b.draw(sh, 0, 0);
    }
    b.draw(ob, 0, 0);
    return b;
  }

  function makeTall(ts, name) {
    const S = SETS[ts] || SETS.grass;
    const b = R.buf(16, 32);
    const c = S.leaf;
    if (name === 'tree') {
      const tw = S.wood;
      if (S.treeStyle === 'pine') {
        b.rect(7, 24, 2, 6, tw[1]); b.vline(7, 24, 29, tw[2]);
        for (let tier = 0; tier < 3; tier++) {
          const top = 2 + tier * 7, hw0 = 2 + tier * 2;
          for (let y = 0; y < 9; y++) {
            const hw = Math.min(hw0 + 3, Math.floor(y * 0.7) + 1 + tier);
            for (let x = 8 - hw; x < 8 + hw; x++) b.set(x, top + y, x < 7 ? c[2] : c[1]);
          }
        }
        b.set(6, 4, c[3]); b.set(5, 11, c[3]); b.set(4, 18, c[3]); b.set(3, 24, c[3]);
        b.set(7, 2, c[3]);
      } else if (S.treeStyle === 'palm') {
        for (let y = 10; y < 30; y++) b.set(8 + Math.round(Math.sin(y / 8) * 1.5), y, y % 3 ? tw[2] : tw[1]);
        [[-6, 3], [6, 3], [-5, -2], [5, -2], [0, -4]].forEach(function (d) {
          b.line(8, 10, 8 + d[0], 10 + d[1], S.grass[2]); b.line(8, 11, 8 + d[0], 11 + d[1], S.grass[1]);
        });
      } else if (S.treeStyle === 'dead') {
        b.rect(7, 12, 3, 18, S.wood[1]); b.vline(7, 12, 29, S.wood[2]);
        b.line(8, 14, 3, 7, S.wood[1]); b.line(9, 17, 14, 9, S.wood[1]); b.line(5, 10, 5, 5, S.wood[1]); b.line(12, 11, 13, 5, S.wood[1]);
      } else if (S.treeStyle === 'shroom') {
        b.rect(6, 14, 4, 16, '#d8cce8'); b.vline(6, 14, 29, '#f0e8ff'); b.vline(9, 14, 29, '#a89ac0');
        b.ellipse(8, 11, 7.5, 5, null, function (nx, ny) { return ny < -0.3 && nx < 0.2 ? '#7ff0e0' : nx > 0.4 || ny > 0.5 ? '#1f6a6a' : '#2ec4b6'; });
        b.set(5, 9, '#ffffff'); b.set(10, 12, '#d8fff4');
      } else {
        b.rect(6, 20, 4, 10, tw[1]); b.vline(6, 20, 29, tw[2]); b.vline(9, 20, 29, tw[0]);
        b.set(5, 29, tw[1]); b.set(10, 29, tw[1]);
        const blobs = S.treeStyle === 'willow' ? [[8, 9, 7, 7], [4, 14, 4, 6], [12, 14, 4, 6]] : [[8, 8, 7, 6], [4, 14, 4.5, 4.5], [12, 14, 4.5, 4.5], [8, 16, 5, 4]];
        blobs.forEach(function (t) {
          b.ellipse(t[0], t[1], t[2], t[3], null, function (nx, ny) {
            const v = -0.55 * nx - 0.8 * ny;
            return v > 0.55 ? c[3] : v < -0.3 ? c[1] : c[2];
          });
        });
        b.set(5, 5, c[3]); b.set(6, 4, c[3]); b.set(4, 11, c[3]);
        if (ts === 'town') { b.set(10, 10, '#e84a4a'); b.set(5, 15, '#e84a4a'); b.set(12, 15, '#e84a4a'); }
      }
      b.outline(function (n) { return A.mix('#140c22', n, 0.2); });
      return withShadow(b, S, 6);
    }
    if (name === 'lamp') {
      const m = S.metal;
      b.rect(7, 9, 2, 20, m[2]); b.vline(8, 9, 28, m[1]);
      b.rect(5, 28, 6, 2, m[1]); b.hline(5, 10, 28, m[2]);
      b.rect(4, 7, 8, 2, m[1]);
      b.rect(5, 2, 6, 5, S.glow); b.rect(6, 3, 4, 3, '#fff6d0'); b.set(7, 3, '#ffffff');
      b.hline(4, 11, 1, m[1]); b.hline(5, 10, 0, m[2]);
      b.outline(function (n) { return A.mix('#140c22', n, 0.2); });
      return withShadow(b, S, 3);
    }
    if (name === 'pillar') {
      const st = S.stone;
      b.rect(4, 4, 8, 24, st[2]); b.vline(4, 4, 27, st[3]); b.vline(5, 4, 27, st[3]); b.vline(10, 4, 27, st[1]); b.vline(11, 4, 27, st[1]);
      b.vline(7, 5, 26, st[1]);
      b.rect(2, 1, 12, 3, st[3]); b.hline(2, 13, 3, st[1]);
      b.rect(2, 27, 12, 3, st[2]); b.hline(2, 13, 27, st[3]); b.hline(2, 13, 29, st[0]);
      b.outline(function (n) { return A.mix('#140c22', n, 0.2); });
      return withShadow(b, S, 6);
    }
    if (name === 'crystal') {
      const k = S.crystal;
      b.poly([8, 2, 12, 10, 11, 29, 5, 29, 4, 10], null, function (x, y, u) { return u < 0.35 ? k[3] : u > 0.7 ? k[1] : k[2]; });
      b.poly([2, 15, 5, 19, 5, 29, 1, 29, 0, 20], null, function (x, y, u) { return u < 0.5 ? k[2] : k[1]; });
      b.poly([14, 12, 16, 18, 15, 29, 11, 29, 12, 18], null, function (x, y, u) { return u < 0.5 ? k[2] : k[1]; });
      b.set(6, 9, '#ffffff'); b.set(6, 10, '#ffffff');
      b.outline(function (n) { return A.mix('#140c22', n, 0.2); });
      return withShadow(b, S, 7);
    }
    if (name === 'statue') {
      const st = S.stone;
      b.rect(3, 24, 10, 6, st[1]); b.hline(3, 12, 24, st[3]); b.hline(3, 12, 29, st[0]);
      b.ellipse(8, 6, 3, 3, null, function (nx, ny) { return nx + ny < -0.4 ? st[3] : nx > 0.4 ? st[1] : st[2]; });
      b.rect(5, 9, 6, 15, st[2]); b.vline(5, 9, 23, st[3]); b.vline(10, 9, 23, st[1]);
      b.line(5, 11, 2, 4, st[2]); b.line(2, 4, 2, 1, st[3]);
      b.outline(function (n) { return A.mix('#140c22', n, 0.2); });
      return withShadow(b, S, 6);
    }
    if (name === 'waystone') {
      const st = S.stone;
      b.poly([5, 6, 11, 6, 13, 29, 3, 29], null, function (x, y, u) { return u < 0.3 ? st[3] : u > 0.7 ? st[1] : st[2]; });
      b.poly([8, 1, 11, 6, 5, 6], null, function () { return st[3]; });
      b.vline(8, 10, 22, '#5ef2c9'); b.hline(6, 10, 14, '#5ef2c9'); b.set(8, 9, '#ffffff');
      b.outline(function (n) { return A.mix('#140c22', n, 0.2); });
      return withShadow(b, S, 7);
    }
    if (name === 'house_front') {
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const t = makeTile(ts, 'roof', 0);
        b.set(x, y, t.get(x, y));
      }
      const h = makeTile(ts, 'house', 0);
      b.draw(h, 0, 16);
      return b;
    }
    return b;
  }

  function withShadow(b, S, rw) {
    const out = R.buf(b.w, b.h);
    const sc = A.mix(shadowCol(S), '#000000', 0.15);
    for (let x = 8 - rw; x <= 8 + rw; x++) { out.set(x, 31, sc); if (Math.abs(x - 8) < rw) out.set(x, 30, sc); }
    out.draw(b, 0, 0);
    return out;
  }

  A.tileBuf = function (ts, name, f) { return makeTile(ts, name, f | 0); };
  A.tileCanvas = function (ts, name, f) { return makeTile(ts, name, f | 0).toCanvas(); };
  A.tallCanvas = function (ts, name) { return makeTall(ts, name).toCanvas(); };
  A.tileSetPal = SETS;
})();
