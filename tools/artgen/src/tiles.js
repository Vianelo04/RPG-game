(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const PAL = G.PAL || {};
  const H = A.hash;
  const TAU = Math.PI * 2;
  const INK = PAL.ink || '#140b26';

  const BASE_SET = {
    grass: '#4f9e48', leaf: '#3f8f45', soil: '#9a6b45', stone: '#8a84a3', water: '#3a78d0', wood: '#8a5a32',
    roof: '#c4503c', plaster: '#eadbb8', trim: '#6a4028', floor: '#a07a52', floorStyle: 'dirt', path: '#c9a26e',
    pathStyle: 'dirt', wall: '#7a7393', wallStyle: 'rock', houseStyle: 'timber', tree: 'round', crystal: '#7fe7ff',
    flowers: ['#ff6a8a', '#ffd66b', '#7fe7ff', '#ffffff', '#c88aff'], mush: '#e04848', moss: '#4f9e48', snowy: false,
    snow: '#e4ecfb', sand: '#e6bf7c', glow: '#ffd27a', fruit: null
  };

  const SETS = {
    grass: Object.assign({}, BASE_SET),
    town: Object.assign({}, BASE_SET, { path: '#a6a0b8', pathStyle: 'cobble', wall: '#b8a07a', wallStyle: 'brick', roof: '#b8443a', floor: '#a8784a', floorStyle: 'planks', fruit: '#ff5a5a' }),
    interior: Object.assign({}, BASE_SET, { path: '#a6a0b8', pathStyle: 'cobble', wall: '#d8c4a0', wallStyle: 'interior', roof: '#b8443a', floor: '#a0703f', floorStyle: 'boards', wood: '#7a4a2a', fruit: '#ff5a5a', indoor: true }),
    forest: Object.assign({}, BASE_SET, { grass: '#2f8050', leaf: '#2a7048', soil: '#6b4a3a', stone: '#6a7a80', water: '#2a8aa0', wood: '#6a4428', roof: '#4a7a4a', plaster: '#c8b890', trim: '#4a2e1e', floor: '#6b5038', path: '#8a6a48', wall: '#566a5e', houseStyle: 'log', tree: 'oak', crystal: '#5ef2c9', flowers: ['#ffd66b', '#ff8ab8', '#9fe8ff', '#ffffff', '#c88aff'], mush: '#d04a3a', moss: '#3a8a50' }),
    cave: Object.assign({}, BASE_SET, { grass: '#3f6a62', leaf: '#3ad6c0', soil: '#4a3a52', stone: '#6a5e86', water: '#2a5ab8', wood: '#5a3a2a', roof: '#4a3a6a', plaster: '#8a7aa0', trim: '#3a2a3a', floor: '#6a6290', floorStyle: 'cavestone', path: '#5e5478', pathStyle: 'gravel', wall: '#3e355e', wallStyle: 'cave', houseStyle: 'stone', tree: 'shroom', crystal: '#5ef2c9', flowers: ['#5ef2c9', '#c88aff', '#7fe7ff', '#ffffff', '#ff8ab8'], mush: '#2ec4b6', moss: '#3f7a6a', glow: '#5ef2c9' }),
    snow: Object.assign({}, BASE_SET, { grass: '#7fa8a0', leaf: '#2a5e52', soil: '#6a5a6a', stone: '#8a94b0', water: '#3a8ad8', wood: '#6a4a3a', roof: '#4a5aa0', plaster: '#d8d0c0', trim: '#4a3030', floor: '#8a96b8', floorStyle: 'icestone', path: '#b8c4e0', pathStyle: 'trail', wall: '#9ab4d8', wallStyle: 'ice', houseStyle: 'log', tree: 'pine', crystal: '#9fe8ff', flowers: ['#9fe8ff', '#ffffff', '#c88aff', '#ffd66b', '#ff8ab8'], mush: '#c84a6a', moss: '#6a9a90', snowy: true }),
    desert: Object.assign({}, BASE_SET, { grass: '#a8a04a', leaf: '#4f9a3e', soil: '#b07a48', stone: '#c08a5a', water: '#2ab0c0', wood: '#8a5a32', roof: '#c87a3a', plaster: '#e8c890', trim: '#7a4a28', floor: '#d0a068', floorStyle: 'sandstone', path: '#c89860', pathStyle: 'bricks', wall: '#c8925a', wallStyle: 'sandstone', houseStyle: 'adobe', tree: 'palm', crystal: '#ffb347', flowers: ['#ff6a3d', '#ffd66b', '#ff8ab8', '#ffffff', '#c88aff'], mush: '#e07a3a', moss: '#8a9a40' }),
    castle: Object.assign({}, BASE_SET, { grass: '#4a7a44', leaf: '#2f6b4a', soil: '#6a4a3a', stone: '#7a7093', water: '#2a4a8a', wood: '#6a3a28', roof: '#4a3a7a', plaster: '#9a90a8', trim: '#3a2a3a', floor: '#5e5676', floorStyle: 'flag', path: '#a8243a', pathStyle: 'carpet', wall: '#4e4668', wallStyle: 'castle', houseStyle: 'stone', tree: 'cypress', crystal: '#ff6a8a', flowers: ['#ff4a6a', '#ffd66b', '#ffffff', '#c88aff', '#7fe7ff'], mush: '#a03a5a', moss: '#4a6a4a', glow: '#ffb347' }),
    ruins: Object.assign({}, BASE_SET, { grass: '#5a9a6a', leaf: '#4a8a5a', soil: '#7a6a6a', stone: '#a8a2bc', water: '#3a9ac8', wood: '#6a5040', roof: '#5a7aa0', plaster: '#c8c0d0', trim: '#5a5068', floor: '#a8a0bc', floorStyle: 'marble', path: '#bab4cc', pathStyle: 'stone', wall: '#8a84a2', wallStyle: 'ruin', houseStyle: 'stone', tree: 'willow', crystal: '#c88aff', flowers: ['#ffffff', '#9fe8ff', '#ffd66b', '#c88aff', '#ff8ab8'], mush: '#7a5ac8', moss: '#5a9a6a', glow: '#5ef2c9' })
  };

  const setOf = function (ts) { return SETS[ts] || SETS.grass; };
  const R = function (c) { return A.rampP(c); };
  const P = function (c, a) { return A.pack(c, a); };
  const wrap = function (v, m) { return ((v % m) + m) % m; };
  const wp = function (p, x, y, c) { p.set(wrap(x | 0, p.w), wrap(y | 0, p.h), c); };
  const pn = function (x, y, s) {
    return 0.5 + 0.22 * Math.sin(TAU * x / 16 + s) * Math.cos(TAU * y / 16 + s * 1.7) + 0.18 * Math.sin(TAU * (x + y) / 16 + s * 2.3) + 0.1 * Math.cos(TAU * (2 * x - y) / 16 + s);
  };
  const box = function (p, x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, c);
  };
  const paintMap = function (p, rows, pal, ox, oy) {
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const c = pal[row[x]];
        if (c !== undefined && c !== null) p.set((ox || 0) + x, (oy || 0) + y, c);
      }
    }
  };

  const toCanvas = function (p) { return p.toCanvas(); };
  const compose = function (w, h, layers) {
    const mc = A.makeCanvas(w, h);
    for (const l of layers) if (l) mc.ctx.drawImage(l, 0, 0);
    return mc.canvas;
  };
  const shadow = function (w, h, cx, cy, rx, ry, a) {
    const p = A.painter(w, h, 1);
    const c = P(INK, a === undefined ? 0.32 : a);
    p.fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, function (lx, ly) {
      const nx = (lx - cx) / rx;
      const ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1 ? c : 0;
    });
    return p.toCanvas();
  };

  const voronoi = function (p, n, seed, col, mortar, o) {
    o = o || {};
    const w = p.w;
    const h = p.h;
    const r = Array.isArray(col) ? col : R(col);
    const edge = o.edge === undefined ? 0.9 : o.edge;
    const cheb = !!o.cheb;
    const pts = [];
    for (let i = 0; i < n; i++) pts.push([H(i, seed, 3) * w, H(i, seed, 5) * h]);
    const ids = new Int16Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let d1 = 1e9;
        let d2 = 1e9;
        let id = 0;
        for (let i = 0; i < n; i++) {
          let dx = Math.abs(x + 0.5 - pts[i][0]);
          let dy = Math.abs(y + 0.5 - pts[i][1]);
          if (o.wrap !== false) {
            dx = Math.min(dx, w - dx);
            dy = Math.min(dy, h - dy);
          }
          const d = cheb ? Math.max(dx, dy * (o.sy || 1)) : Math.sqrt(dx * dx + dy * dy * (o.sy || 1));
          if (d < d1) { d2 = d1; d1 = d; id = i; } else if (d < d2) d2 = d;
        }
        ids[y * w + x] = d2 - d1 < edge ? -1 : id;
      }
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const id = ids[y * w + x];
        if (id < 0) { if (mortar) p.set(x, y, mortar); continue; }
        const up = ids[wrap(y - 1, h) * w + x];
        const lf = ids[y * w + wrap(x - 1, w)];
        const dn = ids[wrap(y + 1, h) * w + x];
        const rt = ids[y * w + wrap(x + 1, w)];
        const tone = H(id, seed, 9);
        let k = 2 + (tone < 0.3 ? -1 : tone > 0.78 ? 1 : 0) + (o.bias || 0);
        if (up < 0 || lf < 0) k += 1;
        else if (dn < 0 || rt < 0) k -= 1;
        if (H(x, y, seed + 31) < (o.speck === undefined ? 0.07 : o.speck)) k -= 1;
        p.set(x, y, r[Math.max(0, Math.min(r.length - 1, k))]);
      }
    }
    return ids;
  };

  const bricks = function (p, col, mortar, bw, bh, seed, o) {
    o = o || {};
    const r = R(col);
    for (let y = 0; y < p.h; y++) {
      const row = Math.floor(y / bh);
      const off = row % 2 ? Math.floor(bw / 2) : 0;
      for (let x = 0; x < p.w; x++) {
        const bx = wrap(x + off, bw);
        const by = y % bh;
        const id = Math.floor((x + off) / bw) + row * 7;
        if (by === bh - 1 || bx === bw - 1) { p.set(x, y, mortar); continue; }
        const tone = H(id, seed, 4);
        let k = 2 + (tone < 0.25 ? -1 : tone > 0.8 ? 1 : 0);
        if (by === 0) k += 1;
        if (by === bh - 2) k -= 1;
        if (bx === 0 && by > 0) k += 0;
        if (H(x, y, seed) < 0.08) k -= 1;
        p.set(x, y, r[Math.max(0, Math.min(4, k))]);
      }
    }
  };

  const planks = function (p, col, seed, vertical) {
    const r = R(col);
    for (let y = 0; y < p.h; y++) {
      for (let x = 0; x < p.w; x++) {
        const a = vertical ? x : y;
        const b = vertical ? y : x;
        const row = Math.floor(a / 4);
        const in4 = a % 4;
        const seam = Math.floor(H(row, seed, 2) * 16);
        if (in4 === 3) { p.set(x, y, r[0]); continue; }
        if (b === seam) { p.set(x, y, r[0]); continue; }
        let k = in4 === 0 ? 3 : 2;
        if (H(row, seed, 6) < 0.3) k -= 0.5;
        const grain = Math.sin(b * 0.9 + row * 2.1 + in4 * 1.7);
        if (grain > 0.85) k -= 1;
        if (H(x, y, seed) < 0.05) k -= 1;
        p.set(x, y, r[Math.max(0, Math.min(4, Math.round(k)))]);
        if ((b === wrap(seam + 2, 16) || b === wrap(seam - 2, 16)) && in4 === 1) p.set(x, y, r[0]);
      }
    }
  };

  const boards = function (p, col, seed) {
    const r = R(col);
    for (let y = 0; y < p.h; y++) {
      const row = Math.floor(y / 8);
      const iy = y % 8;
      const tone = row === 0 ? 0 : 1;
      for (let x = 0; x < p.w; x++) {
        if (iy === 7) { p.set(x, y, r[0]); continue; }
        let k = tone ? 2 : 2.4;
        if (iy === 0) k = 3;
        if (iy === 6) k = 1.6;
        const gy = 1.5 + tone * 0.5 + Math.sin((x / 16) * TAU + row * 2) * 1.5;
        const gy2 = 4 + Math.sin((x / 16) * TAU * 2 + row) * 0.8;
        if (Math.abs(iy - gy) < 0.5 || (row === 1 && Math.abs(iy - gy2) < 0.45)) k -= 0.7;
        if (H(x, y, seed) < 0.04) k -= 0.7;
        p.set(x, y, r[Math.max(0, Math.min(4, Math.round(k)))]);
      }
    }
  };

  const fillGrass = function (p, S) {
    const r = R(S.grass);
    for (let y = 0; y < p.h; y++) {
      for (let x = 0; x < p.w; x++) {
        const v = pn(x, y, 1.3) * 0.65 + H(x & 15, y & 15, 11) * 0.35;
        p.set(x, y, r[v < 0.34 ? 1 : v > 0.76 ? 3 : 2]);
      }
    }
    for (let k = 0; k < 7; k++) {
      const x = Math.floor(H(k, 1, 21) * 16);
      const y = Math.floor(H(k, 2, 21) * 16);
      wp(p, x, y, r[4]);
      wp(p, x - 1, y + 1, r[3]);
      wp(p, x + 1, y + 1, r[3]);
      wp(p, x, y + 1, r[3]);
      wp(p, x, y + 2, r[1]);
      wp(p, x - 1, y + 2, r[1]);
    }
    for (let k = 0; k < 4; k++) {
      const x = Math.floor(H(k, 7, 21) * 16);
      const y = Math.floor(H(k, 8, 21) * 16);
      wp(p, x, y, r[0]);
    }
    if (S.snowy) {
      const s = R(S.snow);
      for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (pn(x, y, 4.1) > 0.7) p.set(x, y, s[pn(x, y + 1, 4.1) > 0.74 ? 3 : 2]);
    }
  };

  const fillSnow = function (p, S) {
    const r = R(S.snow);
    for (let y = 0; y < p.h; y++) {
      for (let x = 0; x < p.w; x++) {
        const v = pn(x, y, 2.7) * 0.5 + H(x, y, 3) * 0.5;
        p.set(x, y, r[v > 0.74 ? 3 : 2]);
      }
    }
    for (let k = 0; k < 2; k++) {
      const x = Math.floor(H(k, 3, 7) * 16);
      const y = Math.floor(H(k, 4, 7) * 16);
      wp(p, x, y, P('#ffffff'));
    }
  };

  const fillSand = function (p, S, col) {
    const r = R(col || S.sand);
    for (let y = 0; y < p.h; y++) {
      for (let x = 0; x < p.w; x++) {
        const v = Math.sin(TAU * (2 * y + 2 * Math.sin(TAU * x / 16) + x * 0) / 16 + 0.6);
        let k = 2;
        if (v > 0.82) k = 3;
        else if (v < -0.88) k = 1;
        if (H(x, y, 17) < 0.06) k = 1;
        if (H(x, y, 19) < 0.03) k = 4;
        p.set(x, y, r[k]);
      }
    }
  };

  const fillDirt = function (p, S, col) {
    const r = R(col || S.soil);
    for (let y = 0; y < p.h; y++) {
      for (let x = 0; x < p.w; x++) {
        const v = pn(x, y, 5.5) * 0.6 + H(x, y, 23) * 0.4;
        p.set(x, y, r[v < 0.33 ? 1 : v > 0.74 ? 3 : 2]);
      }
    }
    const st = R(S.stone);
    for (let k = 0; k < 5; k++) {
      const x = Math.floor(H(k, 5, 29) * 16);
      const y = Math.floor(H(k, 6, 29) * 16);
      wp(p, x, y, st[3]);
      wp(p, x + 1, y, st[2]);
      wp(p, x, y + 1, r[0]);
      wp(p, x + 1, y + 1, r[0]);
    }
  };

  const fillMarble = function (p, S, col) {
    const r = R(col || S.floor);
    for (let y = 0; y < p.h; y++) {
      for (let x = 0; x < p.w; x++) {
        const cell = ((x >> 3) + (y >> 3)) & 1;
        let k = cell ? 3 : 2;
        const vein = Math.sin((x + y * 0.7) * 0.9 + Math.sin(y * 0.6) * 2 + cell * 3);
        if (vein > 0.93) k -= 1;
        if ((x & 7) === 7 || (y & 7) === 7) k = 0;
        else if ((x & 7) === 0 || (y & 7) === 0) k = Math.min(4, k + 1);
        p.set(x, y, r[k]);
      }
    }
    if (S.glow && S.wallStyle === 'ruin') {
      const g = R(S.moss);
      for (let k = 0; k < 6; k++) {
        const x = Math.floor(H(k, 1, 41) * 16);
        const y = Math.floor(H(k, 2, 41) * 16);
        if ((x & 7) === 7 || (y & 7) === 7) { wp(p, x, y, g[2]); wp(p, x + 1, y, g[1]); }
      }
    }
  };

  const fillTiles = function (p, S, col, size) {
    const r = R(col);
    for (let y = 0; y < p.h; y++) {
      for (let x = 0; x < p.w; x++) {
        const bx = x % size;
        const by = y % size;
        const id = Math.floor(x / size) * 3 + Math.floor(y / size) * 5;
        let k = 2 + (H(id, 7, 1) > 0.7 ? 1 : H(id, 7, 1) < 0.25 ? -1 : 0);
        if (bx === size - 1 || by === size - 1) k = 0;
        else if (bx === 0 || by === 0) k += 1;
        else if (bx === size - 2 || by === size - 2) k -= 1;
        if (H(x, y, 13) < 0.05) k -= 1;
        p.set(x, y, r[Math.max(0, Math.min(4, k))]);
      }
    }
  };

  const GROUND = {
    grass: function (p, S) { fillGrass(p, S); },
    snow: function (p, S) { fillSnow(p, S); },
    sand: function (p, S) { fillSand(p, S); },
    floor: function (p, S) {
      const st = S.floorStyle;
      if (st === 'planks') planks(p, S.floor, 3, false);
      else if (st === 'boards') boards(p, S.floor, 3);
      else if (st === 'cavestone') voronoi(p, 5, 17, S.floor, R(S.floor)[0], { edge: 0.7, speck: 0.1 });
      else if (st === 'icestone') voronoi(p, 4, 23, S.floor, R(S.floor)[0], { cheb: true, edge: 0.8 });
      else if (st === 'sandstone') fillTiles(p, S, S.floor, 8);
      else if (st === 'flag') voronoi(p, 4, 41, S.floor, R(S.floor)[0], { cheb: true, edge: 0.9 });
      else if (st === 'marble') fillMarble(p, S);
      else fillDirt(p, S, S.floor);
    },
    path: function (p, S) {
      const st = S.pathStyle;
      if (st === 'cobble') voronoi(p, 7, 11, S.path, R(S.path)[0], { edge: 1.0 });
      else if (st === 'gravel') voronoi(p, 14, 13, S.path, R(S.path)[0], { edge: 0.8, speck: 0.12 });
      else if (st === 'trail') {
        fillSnow(p, S);
        const r = R(S.path);
        for (let y = 0; y < 16; y++) for (let x = 2; x < 14; x++) if (pn(x, y, 0.4) > 0.35) p.set(x, y, r[pn(x, y, 0.4) > 0.6 ? 2 : 3]);
        const d = R(S.path)[1];
        [[5, 2], [9, 6], [5, 10], [9, 14]].forEach(function (q) { box(p, q[0], q[1], 2, 2, d); p.set(q[0], q[1] - 1, d); });
      } else if (st === 'bricks') bricks(p, S.path, R(S.path)[0], 8, 4, 7);
      else if (st === 'carpet') {
        const r = R(S.path);
        const gold = R('#ffc23d');
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            let k = 2 + ((x + y) % 2 === 0 && H(x, y, 3) < 0.3 ? -1 : 0);
            const dx = Math.abs(x - 7.5);
            const dy = Math.abs(y - 7.5);
            if (Math.abs(dx + dy - 5) < 0.6) { p.set(x, y, gold[2]); continue; }
            if (dx + dy < 2) { p.set(x, y, gold[3]); continue; }
            if (dx + dy < 3) k = 1;
            p.set(x, y, r[k]);
          }
        }
      } else if (st === 'stone') voronoi(p, 4, 29, S.path, R(S.path)[0], { cheb: true, edge: 0.8 });
      else {
        fillDirt(p, S, S.path);
        const r = R(S.path);
        for (let x = 0; x < 16; x++) {
          if (H(x, 1, 3) < 0.5) p.set(x, 4 + Math.round(Math.sin(x * 0.8) * 1), r[1]);
          if (H(x, 2, 3) < 0.5) p.set(x, 11 + Math.round(Math.cos(x * 0.7) * 1), r[3]);
        }
      }
    }
  };

  const drawWater = function (p, S, f) {
    const r = R(S.water);
    const foam = P('#e8fbff');
    for (let y = 0; y < p.h; y++) {
      for (let x = 0; x < p.w; x++) {
        const v = 0.45 * Math.sin(TAU * (x + 2 * y) / 16 + TAU * f / 4) + 0.35 * Math.sin(TAU * (2 * x - y) / 16 - TAU * f / 4) + 0.2 * Math.sin(TAU * 3 * y / 16 + TAU * f / 2);
        let k = 2;
        if (v > 0.62) k = 4;
        else if (v > 0.25) k = 3;
        else if (v < -0.5) k = 1;
        if (v > 0.86) { p.set(x, y, foam); continue; }
        p.set(x, y, r[k]);
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = Math.floor(H(i, f, 51) * 15);
      const y = Math.floor(H(i, f, 53) * 15);
      wp(p, x, y, foam);
      wp(p, x + 1, y, r[4]);
    }
  };

  const LAVA = ['#2a0a1a', '#7a1420', '#d8401c', '#ff9a2a', '#ffe88a'].map(function (c) { return P(c); });
  const drawLava = function (p, S, f) {
    const pts = [];
    for (let i = 0; i < 5; i++) pts.push([H(i, 77, 3) * 16, H(i, 77, 5) * 16]);
    const pulse = [0, 1, 2, 1][f & 3];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        let d1 = 1e9;
        let d2 = 1e9;
        let id = 0;
        for (let i = 0; i < pts.length; i++) {
          let dx = Math.abs(x + 0.5 - pts[i][0]);
          let dy = Math.abs(y + 0.5 - pts[i][1]);
          dx = Math.min(dx, 16 - dx);
          dy = Math.min(dy, 16 - dy);
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < d1) { d2 = d1; d1 = d; id = i; } else if (d < d2) d2 = d;
        }
        const flow = Math.sin(TAU * (x + y) / 16 - TAU * f / 4) * 0.5 + Math.sin(TAU * (x - 2 * y) / 16 + TAU * f / 4) * 0.5;
        const crust = H(id, 77, 9) < 0.55;
        const e = d2 - d1;
        if (crust && e > 1.4) {
          let k = e > 3 ? 0 : 1;
          if (H(x, y, 81) < 0.08) k = 1;
          p.set(x, y, LAVA[k]);
        } else if (crust) {
          p.set(x, y, LAVA[Math.min(4, 2 + (pulse > 0 ? 1 : 0) + (e < 0.6 && pulse === 2 ? 1 : 0))]);
        } else {
          p.set(x, y, LAVA[flow > 0.55 ? 4 : flow > -0.1 ? 3 : 2]);
        }
      }
    }
  };

  const drawIce = function (p) {
    const r = R('#a8dcff');
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const d = wrap(x + y, 16);
        let k = 2;
        if (d === 3 || d === 4 || d === 11) k = 4;
        else if (d === 5 || d === 12) k = 3;
        if (pn(x, y, 6) < 0.32) k = Math.max(1, k - 1);
        p.set(x, y, r[k]);
      }
    }
    p.line(2, 12, 6, 9, r[1]);
    p.line(6, 9, 8, 10, r[1]);
    p.line(6, 9, 6, 6, r[1]);
    p.set(12, 3, P('#ffffff'));
  };

  const drawBridge = function (p, S) {
    const r = R(S.wood);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const col = Math.floor(x / 4);
        const ix = x % 4;
        let k = ix === 0 ? 3 : ix === 3 ? 0 : 2;
        if (H(col, y >> 2, 5) < 0.3 && ix === 1) k = 1;
        if (H(x, y, 9) < 0.05) k = 1;
        p.set(x, y, r[k]);
      }
    }
    const rail = R(A.shade(S.wood, -0.15));
    for (let x = 0; x < 16; x++) {
      p.set(x, 0, rail[3]); p.set(x, 1, rail[2]); p.set(x, 2, rail[0]);
      p.set(x, 13, rail[3]); p.set(x, 14, rail[2]); p.set(x, 15, rail[0]);
    }
    [2, 13].forEach(function (x) {
      p.set(x, 0, rail[4]); p.set(x, 1, rail[3]); p.set(x + 1, 1, rail[1]);
      p.set(x, 13, rail[4]); p.set(x, 14, rail[3]); p.set(x + 1, 14, rail[1]);
    });
    [[1, 5], [9, 9], [5, 10], [13, 6]].forEach(function (q) { p.set(q[0], q[1], P('#3a2a30')); });
  };

  const drawStairs = function (p, S) {
    const r = R(S.wallStyle === 'cave' ? S.floor : S.stone);
    for (let y = 0; y < 16; y++) {
      const step = Math.floor(y / 4);
      const iy = y % 4;
      for (let x = 0; x < 16; x++) {
        let k;
        if (x < 2 || x > 13) k = x === 0 || x === 15 ? 0 : 1;
        else k = iy === 0 ? 4 : iy === 1 ? 3 : iy === 2 ? 1 : 0;
        if (step >= 2 && k > 0) k -= 1;
        if (step === 3 && k > 0) k -= 1;
        p.set(x, y, r[Math.max(0, k)]);
      }
    }
  };

  const houseBack = function (p, S) {
    const st = S.houseStyle;
    if (st === 'log') {
      const r = R(S.wood);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const iy = y % 4;
        let k = iy === 0 ? 1 : iy === 1 ? 3 : iy === 2 ? 2 : 0;
        if (H(x, y, 3) < 0.06) k = Math.max(0, k - 1);
        p.set(x, y, r[k]);
      }
    } else if (st === 'stone') {
      voronoi(p, 6, 61, S.plaster, R(S.plaster)[0], { edge: 0.9, cheb: true, sy: 1.6 });
    } else if (st === 'adobe') {
      const r = R(S.plaster);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const v = pn(x, y, 2) * 0.7 + H(x, y, 4) * 0.3;
        p.set(x, y, r[v < 0.3 ? 1 : v > 0.72 ? 3 : 2]);
      }
      p.line(3, 13, 5, 10, r[0]);
      p.line(12, 2, 14, 4, r[1]);
    } else {
      const r = R(S.plaster);
      const t = R(S.trim);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const v = H(x, y, 4);
        p.set(x, y, r[v < 0.12 ? 1 : v > 0.9 ? 3 : 2]);
      }
      for (let y = 0; y < 16; y++) { p.set(0, y, t[2]); p.set(1, y, t[1]); }
      for (let x = 0; x < 16; x++) { p.set(x, 0, t[3]); p.set(x, 1, t[1]); }
    }
    const f = R(S.stone);
    for (let x = 0; x < 16; x++) {
      p.set(x, 13, f[(x % 5) === 4 ? 0 : 3]);
      p.set(x, 14, f[(x % 5) === 1 ? 0 : 2]);
      p.set(x, 15, f[1]);
    }
  };

  const drawWindow = function (p, S, lit) {
    const fr = R(S.trim);
    const gl = lit ? R(S.glow) : R('#4a5a8a');
    const x0 = 4;
    const y0 = 3;
    box(p, x0 - 1, y0 - 1, 10, 9, fr[0]);
    box(p, x0, y0, 8, 7, fr[2]);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) {
      const k = y === 0 ? 4 : (x + y) < 3 ? 4 : y > 3 ? 2 : 3;
      p.set(x0 + 1 + x, y0 + 1 + y, gl[k]);
    }
    for (let y = 0; y < 5; y++) p.set(x0 + 4, y0 + 1 + y, fr[1]);
    for (let x = 0; x < 6; x++) p.set(x0 + 1 + x, y0 + 3, fr[1]);
    box(p, x0 - 1, y0 + 7, 10, 1, fr[3]);
    box(p, x0 - 1, y0 + 8, 10, 1, fr[0]);
    if (S.houseStyle === 'timber') {
      const fl = S.flowers;
      for (let i = 0; i < 4; i++) p.set(x0 + 1 + i * 2, y0 + 6, P(fl[i % fl.length]));
    }
  };

  const drawHouse = function (p, S) {
    houseBack(p, S);
    drawWindow(p, S, true);
  };

  const drawDoor = function (p, S) {
    houseBack(p, S);
    const d = R(S.wood);
    const fr = R(S.trim);
    for (let y = 2; y < 16; y++) for (let x = 2; x < 14; x++) {
      const dx = x - 7.5;
      const top = 2 + Math.max(0, Math.abs(dx) - 3.5) * 0.9;
      if (y < top) continue;
      const edge = y < top + 1 || x === 2 || x === 13;
      p.set(x, y, fr[edge ? 0 : 1]);
    }
    for (let y = 4; y < 16; y++) for (let x = 3; x < 13; x++) {
      const dx = x - 7.5;
      const top = 4 + Math.max(0, Math.abs(dx) - 2.5) * 0.9;
      if (y < top) continue;
      const ix = (x - 3) % 3;
      let k = ix === 0 ? 3 : ix === 2 ? 1 : 2;
      if (y === 15) k = 0;
      p.set(x, y, d[k]);
    }
    const gold = R('#ffcc4d');
    box(p, 3, 7, 10, 1, fr[0]);
    box(p, 3, 12, 10, 1, fr[0]);
    p.set(10, 10, gold[4]);
    p.set(10, 11, gold[1]);
    p.set(9, 10, gold[2]);
  };

  const drawRoof = function (p, S) {
    const r = R(S.roof);
    for (let y = 0; y < 16; y++) {
      const row = Math.floor(y / 4);
      const iy = y % 4;
      const off = row % 2 ? 2 : 0;
      for (let x = 0; x < 16; x++) {
        const ix = wrap(x + off, 4);
        let k = iy === 0 ? 3 : iy === 3 ? 0 : 2;
        if (ix === 3 && iy > 0) k = Math.max(0, k - 1);
        if (ix === 0 && iy === 3) k = 1;
        if (iy === 2 && (ix === 0 || ix === 3)) k = 1;
        if (H(Math.floor((x + off) / 4), row, 8) < 0.2 && k > 0) k -= 1;
        p.set(x, y, r[k]);
      }
    }
    if (S.snowy) {
      const s = R(S.snow);
      for (let x = 0; x < 16; x++) {
        const h = 2 + Math.round(1.5 + Math.sin(x * 0.9) * 1.2);
        for (let y = 0; y < h; y++) p.set(x, y, s[y === h - 1 ? 1 : 3]);
        if (H(x, 1, 2) < 0.3) p.set(x, h, s[1]);
      }
    }
  };

  const drawWall = function (p, S) {
    const st = S.wallStyle;
    const r = R(S.wall);
    if (st === 'interior') {
      const w = R(S.wood);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        if (y < 2) p.set(x, y, w[y === 0 ? 0 : 1]);
        else if (y < 10) {
          const beam = x === 0 || x === 15;
          p.set(x, y, beam ? w[1] : P(y === 2 ? '#b8a684' : H(x, y, 7) < 0.1 ? '#cdbb96' : H(x >> 2, y >> 1, 3) < 0.25 ? '#f0e4c8' : '#e4d4b2'));
        } else if (y === 10) p.set(x, y, w[2]);
        else if (y === 11) p.set(x, y, w[0]);
        else {
          const row = (y - 12) >> 1;
          const off = row % 2 ? 4 : 0;
          const edge = ((x + off) % 8 === 0) || (y - 12) % 2 === 1 && y === 15;
          p.set(x, y, edge ? P('#3e3646') : P((y - 12) % 2 === 0 ? '#8e8694' : '#726a7a'));
        }
      }
      return;
    }
    if (st === 'brick') bricks(p, S.wall, r[0], 8, 4, 3);
    else if (st === 'ice') {
      bricks(p, S.wall, R(S.wall)[1], 8, 5, 9);
      for (let i = 0; i < 16; i++) { const y = wrap(14 - i, 16); if (i % 2 === 0) p.set(i, y, P('#f4fbff')); }
    } else if (st === 'sandstone') {
      bricks(p, S.wall, r[0], 16, 8, 5);
      for (let x = 0; x < 16; x++) { p.set(x, 3, r[3]); p.set(x, 11, r[1]); }
    } else if (st === 'castle') {
      bricks(p, S.wall, P('#1a1430'), 8, 6, 12);
      for (let x = 0; x < 16; x++) if (H(x, 0, 3) < 0.4) p.set(x, 15, P('#1a1430'));
    } else if (st === 'cave') {
      voronoi(p, 5, 33, S.wall, r[0], { edge: 0.6, speck: 0.12, sy: 0.6 });
      const c = R(S.crystal);
      [[3, 5], [11, 11], [12, 3]].forEach(function (q, i) { p.set(q[0], q[1], c[3]); if (i === 0) p.set(q[0] + 1, q[1] + 1, c[2]); });
    } else if (st === 'ruin') {
      bricks(p, S.wall, r[0], 8, 5, 15);
      const m = R(S.moss);
      for (let x = 0; x < 16; x++) {
        const h = Math.floor(H(x, 9, 1) * 5);
        for (let y = 0; y < h; y++) p.set(x, y, m[y === h - 1 ? 1 : 2 + (H(x, y, 4) < 0.3 ? 1 : 0)]);
      }
      p.line(10, 6, 12, 10, r[0]);
      p.line(12, 10, 11, 13, r[0]);
      p.set(5, 9, P(S.glow));
      p.set(4, 10, P(S.glow));
      p.set(6, 10, P(S.glow));
      p.set(5, 11, P(S.glow));
    } else {
      voronoi(p, 6, 37, S.wall, r[0], { edge: 0.9, sy: 0.8 });
    }
    for (let x = 0; x < 16; x++) {
      const a = p.get(x, 0);
      if (a) p.set(x, 0, r[4]);
    }
  };

  const drawCliff = function (p, S) {
    voronoi(p, 5, 45, S.stone, R(S.stone)[0], { edge: 0.8, sy: 0.4 });
    const g = R(S.snowy ? S.snow : S.grass);
    for (let x = 0; x < 16; x++) {
      const h = 3 + Math.round(Math.sin(x * 1.3) * 0.8 + H(x, 0, 5));
      for (let y = 0; y < h; y++) p.set(x, y, g[y === 0 ? 3 : y === h - 1 ? 0 : 2]);
      if (H(x, 2, 5) < 0.4) p.set(x, h, g[1]);
    }
  };

  const drawVoid = function (p) {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const v = pn(x, y, 9);
      p.set(x, y, P(v > 0.72 ? '#1f1240' : v > 0.5 ? '#140a2c' : '#0a0518'));
    }
    p.set(4, 3, P('#c8b8ff'));
    p.set(11, 9, P('#7fe7ff'));
    p.set(7, 13, P('#ff8ab8'));
  };

  const OBJ = {};

  OBJ.rock = function (p, S) {
    p.ell(8, 10.5, 6.5, 4.6, S.stone);
    p.ell(5.5, 9, 3.6, 3.2, S.stone, { bias: 0.1 });
    p.ell(10.5, 11.5, 3, 2.4, S.stone, { bias: -0.05 });
    const r = R(S.stone);
    p.line(8, 8, 9, 11, r[0]);
    p.set(4, 7, r[4]);
    p.set(5, 7, r[4]);
    if (S.snowy) p.ell(7, 7.5, 4.5, 2, S.snow, { bottom: 8.4 });
    else if (S.wallStyle === 'ruin' || S.tree === 'oak') p.ell(6, 7.6, 3.2, 1.6, S.moss, { bottom: 8.2 });
  };

  OBJ.flowers = function (p, S, f) {
    const g = R(S.leaf);
    if (S.indoor) {
      const pot = R('#b0603a');
      for (let y = 9; y < 15; y++) for (let x = 4 + (y > 12 ? 1 : 0); x < 12 - (y > 12 ? 1 : 0); x++) p.set(x, y, pot[y === 9 ? 4 : x < 6 ? 3 : x > 9 ? 1 : 2]);
      for (let x = 3; x < 13; x++) p.set(x, 9, pot[3]);
      const sw = [0, 1, 0, -1][f & 3] > 0 ? 1 : 0;
      [[8, 2], [5, 4], [11, 4], [7, 6], [10, 7], [6, 8], [9, 8]].forEach(function (q, i) {
        const x = q[0] + (i % 2 ? sw : 0);
        p.set(x, q[1], g[3]); p.set(x - 1, q[1] + 1, g[2]); p.set(x + 1, q[1] + 1, g[1]); p.set(x, q[1] + 1, g[2]);
      });
      const fl = R(S.flowers[0]);
      p.set(8, 1, fl[3]); p.set(5, 3, fl[2]); p.set(11, 3, fl[2]);
      return;
    }
    const spots = [[3, 4], [10, 3], [6, 9], [13, 10], [2, 13], [9, 14]];
    const sway = [0, 1, 0, -1][f & 3];
    spots.forEach(function (s, i) {
      const sw = i % 2 ? sway : -sway;
      const col = R(S.flowers[i % S.flowers.length]);
      const x = s[0] + (i % 3 === 0 ? sw : 0);
      const y = s[1];
      p.set(s[0], y + 1, g[2]);
      p.set(s[0], y + 2, g[1]);
      p.set(s[0] + 1, y + 2, g[3]);
      p.set(x - 1, y, col[2]);
      p.set(x + 1, y, col[2]);
      p.set(x, y - 1, col[3]);
      p.set(x, y + 1, col[1]);
      p.set(x, y, P(i % 2 ? '#ffe68a' : '#fff6d0'));
    });
  };

  OBJ.tallgrass = function (p, S, f) {
    const g = R(S.snowy ? '#6a9a88' : S.grass);
    const tip = P(A.shade(S.snowy ? '#6a9a88' : S.grass, 0.55));
    for (let i = 0; i < 11; i++) {
      const bx = 1 + Math.floor(i * 1.35 + H(i, 3, 5) * 1.2);
      const h = 7 + Math.floor(H(i, 4, 5) * 6);
      const phase = (i * 3) % 4;
      const sw = [0, 1, 1, 0][(f + phase) & 3] * (i % 2 ? 1 : -1);
      for (let k = 0; k < h; k++) {
        const y = 15 - k;
        const x = bx + (k > h * 0.55 ? sw : 0) + (k > h * 0.85 ? sw : 0);
        const kk = k === h - 1 ? -1 : k > h * 0.6 ? 3 : k > h * 0.3 ? 2 : 1;
        p.set(x, y, kk < 0 ? tip : g[kk]);
        if (k < h * 0.4) p.set(x + 1, y, g[k < 2 ? 0 : 1]);
      }
    }
  };

  OBJ.chest = function (p, S) {
    const w = R(S.wood);
    const gd = R('#ffcc4d');
    for (let y = 4; y < 14; y++) for (let x = 2; x < 14; x++) {
      let k = y < 8 ? (y === 4 ? 4 : 3) : y > 11 ? 1 : 2;
      if (y === 8) k = 0;
      if ((x === 2 || x === 13) && y !== 8) k = Math.max(0, k - 1);
      p.set(x, y, w[k]);
    }
    p.set(2, 4, 0);
    p.set(13, 4, 0);
    for (let y = 4; y < 14; y++) { p.set(4, y, gd[y < 8 ? 3 : 2]); p.set(11, y, gd[y < 8 ? 3 : 2]); }
    for (let x = 2; x < 14; x++) p.set(x, 13, gd[1]);
    box(p, 7, 7, 2, 3, gd[3]);
    p.set(7, 7, gd[4]);
    p.set(8, 9, P(INK));
    p.set(7, 9, gd[1]);
  };

  OBJ.sign = function (p, S) {
    const w = R(S.wood);
    box(p, 7, 9, 2, 6, w[1]);
    p.set(7, 9, w[2]);
    for (let y = 3; y < 10; y++) for (let x = 2; x < 14; x++) {
      const k = y === 3 ? 4 : y === 9 ? 1 : (x === 2 || x === 13) ? 2 : 3;
      p.set(x, y, w[k]);
    }
    const t = w[0];
    for (let x = 4; x < 12; x++) { if (x !== 7) p.set(x, 5, t); if (x < 10) p.set(x, 7, t); }
    p.set(3, 4, P('#d8d0e0'));
    p.set(12, 4, P('#d8d0e0'));
  };

  OBJ.fence = function (p, S) {
    const w = R(S.snowy ? '#7a5a48' : S.wood);
    for (let x = 0; x < 16; x++) {
      p.set(x, 6, w[3]); p.set(x, 7, w[1]);
      p.set(x, 10, w[3]); p.set(x, 11, w[1]);
    }
    [3, 12].forEach(function (x0) {
      for (let y = 3; y < 15; y++) {
        p.set(x0, y, w[y === 3 ? 4 : 3]);
        p.set(x0 + 1, y, w[y === 3 ? 3 : 1]);
      }
      p.set(x0, 2, w[4]);
      if (S.snowy) { p.set(x0, 2, P('#ffffff')); p.set(x0 + 1, 2, P('#dfe8ff')); }
    });
  };

  OBJ.gravestone = function (p, S) {
    const s = R(S.stone);
    p.ell(8, 6, 4.5, 3.6, S.stone, { bottom: 6.5 });
    for (let y = 6; y < 14; y++) for (let x = 4; x < 13; x++) p.set(x, y, s[x === 4 ? 3 : x === 12 ? 1 : 2]);
    for (let y = 4; y < 11; y++) p.set(8, y, s[0]);
    for (let x = 6; x < 11; x++) p.set(x, 6, s[0]);
    for (let x = 3; x < 14; x++) p.set(x, 14, s[1]);
    const m = R(S.moss);
    [[4, 13], [5, 13], [12, 12], [11, 13], [3, 14]].forEach(function (q) { p.set(q[0], q[1], m[2]); });
  };

  OBJ.mushroom = function (p, S) {
    const caps = [[5, 9, 3.4, 2.4], [11, 11, 2.6, 2], [8, 13, 2, 1.5]];
    const glow = S.tree === 'shroom';
    caps.forEach(function (c) {
      box(p, Math.round(c[0]) - 1, Math.round(c[1]), 2, Math.round(c[3] + 3), P('#efe4d8'));
      p.set(Math.round(c[0]), Math.round(c[1]) + 1, P('#c8b8b0'));
    });
    caps.forEach(function (c, i) {
      p.ell(c[0], c[1], c[2], c[3], S.mush, { bottom: c[1] + 0.4 });
      const sp = P(glow ? '#d8fff6' : '#fff4e8');
      p.set(Math.round(c[0] - 1), Math.round(c[1] - c[3] + 1), sp);
      if (i === 0) p.set(Math.round(c[0] + 1), Math.round(c[1] - 1), sp);
    });
  };

  OBJ.stall = function (p, S) {
    const w = R(S.wood);
    const red = R('#d4483a');
    const cr = R('#fff1cf');
    for (let y = 1; y < 6; y++) for (let x = 1; x < 15; x++) {
      const stripe = Math.floor((x - 1) / 2) % 2;
      p.set(x, y, (stripe ? cr : red)[y === 1 ? 4 : y > 4 ? 1 : 2]);
    }
    for (let x = 1; x < 15; x += 2) p.set(x, 6, (Math.floor((x - 1) / 2) % 2 ? cr : red)[1]);
    for (let y = 6; y < 15; y++) { p.set(2, y, w[1]); p.set(13, y, w[1]); }
    for (let y = 10; y < 15; y++) for (let x = 1; x < 15; x++) p.set(x, y, w[y === 10 ? 4 : y === 14 ? 0 : (x % 4 === 0 ? 1 : 2)]);
    const goods = ['#ff5a5a', '#7ad04a', '#ffd66b', '#ff9a3a', '#7fe7ff', '#ff5a5a'];
    goods.forEach(function (g, i) {
      const x = 3 + i * 2;
      p.set(x, 9, P(g));
      p.set(x, 8, P(A.shade(g, 0.4)));
    });
  };

  OBJ.lampSmall = function (p, S) {
    const iron = R('#4a4266');
    box(p, 7, 7, 2, 8, iron[2]);
    box(p, 6, 14, 4, 1, iron[1]);
    box(p, 5, 2, 6, 5, iron[1]);
    const gl = R(S.glow);
    box(p, 6, 3, 4, 3, gl[3]);
    p.set(6, 3, gl[4]);
    p.set(7, 3, gl[4]);
    p.set(8, 1, iron[3]);
  };

  OBJ.pillarSmall = function (p, S) {
    const s = R(S.stone);
    for (let y = 5; y < 14; y++) for (let x = 4; x < 12; x++) p.set(x, y, s[[1, 2, 3, 4, 3, 2, 2, 1][x - 4]]);
    for (let x = 3; x < 13; x++) { p.set(x, 13, s[3]); p.set(x, 14, s[1]); }
    for (let x = 4; x < 12; x++) p.set(x, 5 - (x % 3 === 0 ? 1 : 0), s[4]);
  };

  OBJ.table = function (p, S) {
    const w = R(S.wood);
    for (let y = 3; y < 11; y++) for (let x = 1; x < 15; x++) p.set(x, y, w[y === 3 ? 4 : y === 10 ? 1 : 3]);
    for (let x = 1; x < 15; x++) p.set(x, 11, w[0]);
    box(p, 2, 12, 2, 3, w[1]);
    box(p, 12, 12, 2, 3, w[1]);
    const cl = R('#e8e0ff');
    for (let y = 3; y < 12; y++) for (let x = 6; x < 10; x++) p.set(x, y, cl[y === 11 ? 1 : 3]);
    box(p, 3, 5, 2, 3, P('#c8c8d8'));
    p.set(3, 5, P('#ffffff'));
    box(p, 11, 5, 2, 2, P('#ff9a5a'));
    p.set(7, 5, P('#ffd66b'));
    p.set(7, 4, P('#fff6c0'));
  };

  OBJ.counter = function (p, S) {
    const w = R(S.wood);
    for (let y = 4; y < 15; y++) for (let x = 0; x < 16; x++) {
      let k = y < 7 ? (y === 4 ? 4 : 3) : 2;
      if (y === 7) k = 0;
      if (y > 7 && x % 5 === 0) k = 1;
      if (y === 14) k = 0;
      p.set(x, y, w[k]);
    }
  };

  OBJ.barrel = function (p, S) {
    const w = R(S.wood);
    for (let y = 3; y < 15; y++) {
      const bulge = Math.round(Math.sin((y - 3) / 11 * Math.PI) * 1.5);
      for (let x = 3 - bulge; x < 13 + bulge; x++) {
        const rel = (x - (3 - bulge)) / (10 + bulge * 2);
        let k = rel < 0.2 ? 3 : rel > 0.75 ? 1 : 2;
        if ((x - 3) % 3 === 0) k = Math.max(0, k - 1);
        p.set(x, y, w[k]);
      }
    }
    const iron = R('#5a5470');
    [5, 11].forEach(function (y) {
      const bulge = Math.round(Math.sin((y - 3) / 11 * Math.PI) * 1.5);
      for (let x = 3 - bulge; x < 13 + bulge; x++) p.set(x, y, iron[x < 6 ? 3 : 2]);
    });
    p.ell(8, 3.5, 5, 1.6, A.shade(S.wood, 0.2), 'flat');
    for (let x = 4; x < 12; x++) p.set(x, 3, w[x % 3 === 0 ? 2 : 4]);
  };

  OBJ.crate = function (p, S) {
    const w = R(A.mix(S.wood, '#c8a060', 0.4));
    for (let y = 3; y < 15; y++) for (let x = 2; x < 14; x++) {
      const edge = x < 4 || x > 11 || y < 5 || y > 12;
      p.set(x, y, w[edge ? (y < 5 ? 4 : 3) : 2]);
    }
    p.line(4, 5, 11, 12, w[3]);
    p.line(4, 6, 10, 12, w[1]);
    [[3, 4], [12, 4], [3, 13], [12, 13]].forEach(function (q) { p.set(q[0], q[1], P('#4a4266')); });
  };

  OBJ.statue = function (p, S) {
    const s = S.stone;
    const r = R(s);
    for (let y = 12; y < 16; y++) for (let x = 2; x < 14; x++) p.set(x, y, r[y === 12 ? 4 : y === 15 ? 0 : 2]);
    p.ell(8, 4, 2.3, 2.4, s);
    p.cap(8, 6.5, 8, 11.5, 2.4, 3.2, s);
    p.cap(5.5, 7, 4, 10, 0.9, 0.9, s);
    p.cap(10.5, 7, 12, 4, 0.9, 0.9, s);
    p.line(12, 1, 12, 5, r[4]);
  };

  OBJ.crystalSmall = function (p, S, f) {
    const pulse = [0, 0.12, 0.24, 0.12][f & 3];
    const col = A.mix(S.crystal, '#ffffff', pulse);
    p.poly([8, 1, 11, 6, 10, 15, 6, 15, 5, 6], col, { gx: -1.4, gy: -0.4 });
    p.poly([3, 7, 6, 10, 6, 15, 2, 15, 1, 10], col, { gx: -1.2, gy: -0.3, base: 0.45 });
    p.poly([13, 6, 15, 10, 14, 15, 10, 15, 11, 10], col, { gx: -1.2, gy: -0.3, base: 0.5 });
    const r = R(col);
    p.line(8, 2, 8, 14, r[4]);
    p.line(3, 8, 3, 14, r[3]);
  };

  OBJ.bush = function (p, S) {
    p.ell(8, 10, 6.5, 4.8, S.leaf);
    p.ell(5, 8, 3.5, 3, S.leaf, { bias: 0.1 });
    p.ell(11, 8.5, 3.2, 2.8, S.leaf, { bias: 0.05 });
    if (S.snowy) p.ell(8, 6.5, 5, 1.8, S.snow, { bottom: 7.5 });
    const r = R(S.leaf);
    [[5, 7], [9, 8], [12, 10], [6, 11]].forEach(function (q) { p.set(q[0], q[1], r[4]); });
  };

  const sparkle = function (p, x, y, c) {
    p.set(x, y, c);
    p.set(x - 1, y, c);
    p.set(x + 1, y, c);
    p.set(x, y - 1, c);
    p.set(x, y + 1, c);
  };

  const TREE = {};
  TREE.round = function (p, S) {
    p.cap(8, 31, 8, 19, 1.8, 1.2, S.wood);
    p.cap(8, 30.5, 4.5, 31.3, 0.9, 0.5, S.wood);
    p.cap(8, 30.5, 11.5, 31.3, 0.9, 0.5, S.wood);
    p.ell(8, 16, 7.4, 5.4, S.leaf, { bias: -0.08 });
    p.ell(4.5, 12.5, 4, 4, S.leaf);
    p.ell(11.5, 12.5, 4, 4, S.leaf, { bias: -0.04 });
    p.ell(8, 8.5, 5.6, 5, S.leaf, { bias: 0.08 });
    p.ell(6.5, 5.2, 3.4, 3, S.leaf, { bias: 0.16 });
    const r = R(S.leaf);
    for (let k = 0; k < 16; k++) {
      const x = 2 + Math.floor(H(k, 1, 91) * 12);
      const y = 3 + Math.floor(H(k, 2, 91) * 17);
      if (!p.get(x, y) || !p.get(x + 1, y)) continue;
      const hi = (x + y) < 20;
      p.set(x, y, r[hi ? 4 : 1]);
      p.set(x + 1, y, r[hi ? 3 : 0]);
      p.set(x, y + 1, r[hi ? 3 : 1]);
    }
    if (S.fruit) [[5, 11], [11, 14], [8, 17], [10, 8]].forEach(function (q) { p.set(q[0], q[1], P(S.fruit)); p.set(q[0], q[1] - 1, P('#ffd0c0')); });
  };
  TREE.oak = function (p, S) {
    p.cap(8, 31, 8, 18, 2.4, 1.5, S.wood);
    p.cap(8, 30.4, 3.5, 31.4, 1.2, 0.5, S.wood);
    p.cap(8, 30.4, 12.5, 31.4, 1.2, 0.5, S.wood);
    p.cap(8, 22, 3, 17, 0.9, 0.6, S.wood);
    p.ell(8, 15, 7.8, 6.5, S.leaf, { bias: -0.12 });
    p.ell(3.8, 11, 3.8, 4.4, S.leaf, { bias: -0.04 });
    p.ell(12.2, 11, 3.8, 4.4, S.leaf, { bias: -0.08 });
    p.ell(8, 6.5, 6.4, 5.6, S.leaf, { bias: 0.06 });
    p.ell(9, 3, 3.4, 2.6, S.leaf, { bias: 0.18 });
    const r = R(S.leaf);
    for (let k = 0; k < 18; k++) {
      const x = 1 + Math.floor(H(k, 1, 93) * 14);
      const y = 1 + Math.floor(H(k, 2, 93) * 20);
      if (!p.get(x, y) || !p.get(x + 1, y + 1)) continue;
      const hi = (x + y * 0.8) < 15;
      p.set(x, y, r[hi ? 4 : 0]);
      p.set(x + 1, y + 1, r[hi ? 3 : 1]);
    }
    const vine = R('#5ef2c9');
    p.set(4, 19, vine[2]);
    p.set(4, 20, vine[1]);
    p.set(12, 18, vine[2]);
  };
  TREE.pine = function (p, S) {
    p.cap(8, 31, 8, 24, 1.4, 1.1, S.wood);
    const tiers = 4;
    for (let i = tiers - 1; i >= 0; i--) {
      const top = 1 + i * 5;
      const base = top + 10;
      const hw = 3 + i * 1.6;
      p.poly([8, top, 8 + hw, base, 8 + hw * 0.4, base - 1, 8, base + 0.6, 8 - hw * 0.4, base - 1, 8 - hw, base], S.leaf, { gx: -0.9, gy: -0.8, base: 0.5 });
    }
    if (S.snowy) {
      const s = R(S.snow);
      for (let i = 0; i < tiers; i++) {
        const top = 1 + i * 5;
        const hw = 3 + i * 1.6;
        for (let y = top; y < top + 5; y++) {
          const t = (y - top) / 10;
          const half = hw * t;
          for (let x = Math.ceil(8 - half); x <= Math.floor(8 + half * 0.6); x++) {
            if (y > top + 3 && H(x, y, i) < 0.5) continue;
            if (p.get(x, y)) p.set(x, y, s[x < 8 ? 4 : 3]);
          }
        }
      }
    } else {
      const r = R(S.leaf);
      for (let i = 0; i < tiers; i++) {
        const top = 1 + i * 5;
        p.set(7, top + 3, r[4]);
        p.set(6, top + 5, r[3]);
      }
    }
  };
  TREE.palm = function (p, S) {
    for (let i = 0; i < 12; i++) {
      const y = 31 - i * 1.8;
      const x = 7 + Math.sin(i * 0.22) * 3;
      p.cap(x, y, x, y - 1.4, 1.6, 1.4, i % 2 ? S.wood : A.shade(S.wood, 0.2));
    }
    const tx = 7 + Math.sin(11 * 0.22) * 3;
    const ty = 31 - 11 * 1.8;
    const fr = [[-7, 3], [-5, -3], [0, -6], [5, -4], [7, 3], [3, 6], [-3, 6]];
    fr.forEach(function (d, i) {
      const mx = tx + d[0] * 0.55;
      const my = ty + d[1] * 0.55 - 2;
      p.cap(tx, ty, mx, my, 1.3, 1.1, S.leaf, { bias: 0.1 });
      p.cap(mx, my, tx + d[0], ty + d[1] + 2, 1.1, 0.4, S.leaf, { bias: i % 2 ? -0.05 : 0.08 });
    });
    p.ell(tx - 1, ty + 1.5, 1.2, 1.2, '#7a4a2a');
    p.ell(tx + 1.2, ty + 2, 1.2, 1.2, '#6a3a20');
  };
  TREE.shroom = function (p, S) {
    p.cap(8, 31, 8, 15, 2.2, 1.6, '#d8c8e0');
    p.ell(8, 31, 3.5, 1, '#b8a8c8');
    const cap = A.mix(S.crystal, '#8a5ad8', 0.45);
    p.ell(8, 12, 7.6, 6, cap, { bottom: 13.5, bias: 0.05 });
    const r = R(cap);
    for (let x = 1; x < 16; x++) if (p.get(x, 13)) p.set(x, 13, P(S.crystal));
    [[5, 9], [10, 8], [8, 11], [12, 11], [3, 12]].forEach(function (q) { p.set(q[0], q[1], P('#e8fff8')); });
    p.set(6, 7, r[4]);
    p.set(7, 7, r[4]);
    p.set(8, 20, P(S.crystal));
    p.set(7, 24, P(S.crystal));
  };
  TREE.cypress = function (p, S) {
    p.cap(8, 31, 8, 25, 1.4, 1.1, S.wood);
    p.ell(8, 16, 5, 10, S.leaf, { bias: -0.05 });
    p.ell(8, 6.5, 3.4, 5.5, S.leaf, { bias: 0.1 });
    p.ell(8, 2.5, 1.6, 2.2, S.leaf, { bias: 0.15 });
    const r = R(S.leaf);
    for (let y = 3; y < 25; y += 3) {
      const x = 6 + (y % 2);
      if (p.get(x, y)) { p.set(x, y, r[4]); p.set(x + 3, y + 1, r[1]); }
    }
  };
  TREE.willow = function (p, S) {
    p.cap(8, 31, 9, 17, 1.9, 1.2, '#9a8aa0');
    p.cap(8.5, 30.5, 4.5, 31.3, 0.9, 0.5, '#9a8aa0');
    p.ell(8, 11, 7.4, 6.5, S.leaf, { bias: 0.02 });
    p.ell(8, 6, 5, 4.4, S.leaf, { bias: 0.12 });
    const r = R(S.leaf);
    for (let i = 0; i < 7; i++) {
      const x = 2 + i * 2;
      const len = 6 + Math.floor(H(i, 5, 7) * 8);
      for (let y = 14; y < 14 + len; y++) p.set(x + (y > 20 ? 1 : 0), y, r[y > 14 + len - 2 ? 4 : (i % 2 ? 2 : 3)]);
    }
    const gl = P(S.glow);
    p.set(5, 22, gl);
    p.set(11, 25, gl);
  };

  const tallMakers = {
    tree: function (S) {
      const p = A.painter(16, 32, 1);
      (TREE[S.tree] || TREE.round)(p, S);
      const body = p.finish({ rim: { color: PAL.aurora || '#5ef2c9', amt: 0.3, dx: 1, dy: 0 } });
      return compose(16, 32, [shadow(16, 32, 8, 30.5, 6, 1.8), body]);
    },
    lamp: function (S) {
      const p = A.painter(16, 32, 1);
      const iron = R('#3e3858');
      for (let y = 11; y < 29; y++) { p.set(7, y, iron[3]); p.set(8, y, iron[1]); }
      for (let x = 5; x < 11; x++) { p.set(x, 29, iron[2]); p.set(x, 30, iron[1]); }
      for (let x = 6; x < 10; x++) p.set(x, 28, iron[3]);
      for (let x = 5; x < 11; x++) p.set(x, 11, iron[2]);
      for (let x = 4; x < 12; x++) { p.set(x, 3, iron[3]); }
      for (let x = 5; x < 11; x++) p.set(x, 2, iron[2]);
      p.set(7, 1, iron[3]);
      p.set(8, 1, iron[2]);
      p.set(7, 0, iron[4]);
      const gl = R(S.glow);
      for (let y = 4; y < 11; y++) for (let x = 5; x < 11; x++) {
        const edge = x === 5 || x === 10;
        p.set(x, y, edge ? iron[1] : gl[y < 6 ? 4 : y > 8 ? 2 : 3]);
      }
      p.set(7, 6, P('#ffffff'));
      p.set(8, 7, P('#ffffff'));
      for (let x = 4; x < 12; x++) p.set(x, 22, iron[2]);
      p.set(4, 23, iron[2]);
      p.set(11, 23, iron[2]);
      const body = p.finish({ rim: { color: S.glow, amt: 0.35, dx: 0, dy: -1 } });
      return compose(16, 32, [shadow(16, 32, 8, 30.5, 4, 1.4), body]);
    },
    pillar: function (S) {
      const p = A.painter(16, 32, 1);
      const r = R(S.stone);
      const broken = S.wallStyle === 'ruin';
      const top = broken ? 7 : 5;
      for (let y = top; y < 28; y++) for (let x = 4; x < 12; x++) {
        let k = [1, 2, 3, 4, 3, 2, 2, 1][x - 4];
        if ((x === 6 || x === 9) && y > top + 1 && y < 27) k = Math.max(0, k - 1);
        if (broken && y < top + 3 && H(x, y, 3) < 0.4 + (top + 3 - y) * 0.15) continue;
        p.set(x, y, r[k]);
      }
      for (let x = 2; x < 14; x++) {
        if (!broken) { p.set(x, 2, r[4]); p.set(x, 3, r[3]); p.set(x, 4, r[1]); }
        p.set(x, 28, r[4]);
        p.set(x, 29, r[2]);
        p.set(x, 30, r[1]);
      }
      if (!broken) { for (let x = 3; x < 13; x++) p.set(x, 1, r[3]); }
      if (broken) {
        const m = R(S.moss);
        [[4, 10], [5, 11], [4, 12], [10, 18], [11, 19], [10, 20], [5, 27], [6, 27]].forEach(function (q) { p.set(q[0], q[1], m[2]); });
        const gl = P(S.glow);
        p.set(7, 16, gl); p.set(8, 16, gl); p.set(7, 17, gl); p.set(8, 18, gl); p.set(7, 19, gl);
      }
      if (S.pathStyle === 'carpet') {
        const red = R('#a8243a');
        for (let y = 7; y < 18; y++) for (let x = 5; x < 11; x++) {
          if (y > 15 && Math.abs(x - 7.5) < 17.5 - y) continue;
          p.set(x, y, red[x === 5 ? 3 : x === 10 ? 1 : 2]);
        }
        const gd = R('#ffcc4d');
        for (let x = 5; x < 11; x++) p.set(x, 7, gd[3]);
        p.set(7, 11, gd[3]); p.set(8, 11, gd[3]); p.set(7, 12, gd[2]); p.set(8, 10, gd[4]);
      }
      const body = p.finish({ rim: { color: PAL.aurora || '#5ef2c9', amt: 0.2 } });
      return compose(16, 32, [shadow(16, 32, 8, 30.5, 6.5, 1.6), body]);
    },
    crystal: function (S) {
      const p = A.painter(16, 32, 1);
      const c = S.crystal;
      p.poly([8, 2, 11.5, 9, 10.5, 30, 5.5, 30, 4.5, 9], c, { gx: -1.6, gy: -0.5 });
      p.poly([3, 13, 6.5, 18, 6, 30, 1.5, 30, 1, 19], A.mix(c, '#8a5ad8', 0.25), { gx: -1.3, gy: -0.4 });
      p.poly([13.5, 10, 15.5, 17, 14.5, 30, 10, 30, 10.5, 17], A.mix(c, '#ffffff', 0.15), { gx: -1.3, gy: -0.4 });
      const r = R(c);
      p.line(8, 3, 8, 28, r[4]);
      p.line(9, 9, 9, 22, r[3]);
      p.line(3, 15, 3, 28, r[4]);
      p.line(13, 12, 13, 27, r[3]);
      p.set(7, 5, P('#ffffff'));
      p.set(12, 13, P('#ffffff'));
      const rock = R(S.stone);
      for (let x = 1; x < 16; x++) { p.set(x, 30, rock[x % 3 === 0 ? 1 : 2]); if (x > 2 && x < 14) p.set(x, 31, rock[1]); }
      const body = p.finish({ rim: { color: '#ffffff', amt: 0.35 } });
      return compose(16, 32, [shadow(16, 32, 8, 30.5, 7, 1.5), body]);
    }
  };

  const ANIMATED = { water: 1, lava: 1, flowers: 1, tallgrass: 1, crystal: 1, void: 1 };
  const SHADOWED = { rock: [8, 14.5, 6.5, 1.6], sign: [8, 14.8, 3.5, 1.1], chest: [8, 14.2, 6.5, 1.4], gravestone: [8, 14.6, 5.5, 1.3], mushroom: [8, 15, 6, 1.1], stall: [8, 15, 7, 1], lamp: [8, 15, 3.5, 1], pillar: [8, 15, 6, 1], crystal: [8, 15, 6.5, 1.1], tree: [8, 15, 6.5, 1.4], barrel: [8, 15, 5.5, 1.2], crate: [8, 15, 6.5, 1.2], statue: [8, 15.5, 6.5, 1] };
  const FINISH_OFF = { flowers: 1, tallgrass: 1 };

  const groundFor = function (ts) {
    const S = setOf(ts);
    if (ts === 'cave' || ts === 'castle' || ts === 'ruins' || ts === 'interior') return 'floor';
    if (ts === 'snow' || S.snowy) return 'snow';
    if (ts === 'desert') return 'sand';
    return 'grass';
  };

  const groundCanvas = function (name, ts) {
    return A.cached('tile|' + name + '|' + ts + '|0', function () { return makeTile(name, ts, 0); });
  };

  const objCanvas = function (fn, S, f, name) {
    const p = A.painter(16, 16, 1);
    fn(p, S, f || 0);
    const body = FINISH_OFF[name] ? p.toCanvas() : p.finish({ rim: { color: name === 'crystal' ? '#ffffff' : (PAL.aurora || '#5ef2c9'), amt: 0.3 } });
    const sh = SHADOWED[name];
    return sh ? compose(16, 16, [shadow(16, 16, sh[0], sh[1], sh[2], sh[3]), body]) : body;
  };

  const makeTile = function (name, ts, f) {
    const S = setOf(ts);
    if (GROUND[name]) {
      const p = A.painter(16, 16, 1);
      GROUND[name](p, S, f);
      return p.toCanvas();
    }
    const simple = {
      water: drawWater, lava: drawLava, ice: drawIce, bridge: drawBridge, stairs: drawStairs, house: drawHouse,
      door: drawDoor, roof: drawRoof, wall: drawWall, cliff: drawCliff, void: drawVoid
    };
    if (simple[name]) {
      const p = A.painter(16, 16, 1);
      simple[name](p, S, f);
      if (name === 'void') {
        const k = f & 3;
        p.set([3, 12, 6, 9][k], [5, 2, 11, 7][k], P('#ffffff'));
      }
      return p.toCanvas();
    }
    if (name === 'bookshelf') {
      const p = A.painter(16, 16, 1);
      const w = R(S.wood);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const frame = x < 2 || x > 13 || y < 2 || y === 8 || y > 14;
        p.set(x, y, w[frame ? (y === 0 || x === 0 ? 3 : y === 8 || y === 15 ? 0 : 2) : 0]);
      }
      const cols = ['#c04a4a', '#4a7ac0', '#d8a83a', '#4aa060', '#8a4ac0', '#e07a3a', '#3ab8b0'];
      [[2, 7], [9, 14]].forEach(function (rg, ri) {
        let x = 2;
        let i = ri * 3;
        while (x < 14) {
          const bw = 1 + (H(i, ri, 4) < 0.5 ? 1 : 0);
          const top = rg[0] + Math.floor(H(i, ri, 6) * 2);
          const c = R(cols[i % cols.length]);
          if (H(i, ri, 8) < 0.12 && x < 12) { x += 1; i++; continue; }
          for (let yy = top; yy < rg[1]; yy++) for (let xx = x; xx < Math.min(14, x + bw); xx++) p.set(xx, yy, c[xx === x ? 3 : 2]);
          p.set(x, top + 2, c[4]);
          x += bw;
          i++;
        }
      });
      return p.toCanvas();
    }
    const OVER = { table: OBJ.table, counter: OBJ.counter, barrel: OBJ.barrel, crate: OBJ.crate, statue: OBJ.statue };
    if (OVER[name]) {
      const g = groundCanvas(ts === 'grass' || ts === 'forest' ? 'grass' : 'floor', ts);
      return compose(16, 16, [g, objCanvas(OVER[name], S, f, name)]);
    }
    const objMap = {
      rock: OBJ.rock, flowers: OBJ.flowers, tallgrass: OBJ.tallgrass, chest: OBJ.chest, sign: OBJ.sign, fence: OBJ.fence,
      gravestone: OBJ.gravestone, mushroom: OBJ.mushroom, stall: OBJ.stall, lamp: OBJ.lampSmall, pillar: OBJ.pillarSmall,
      crystal: OBJ.crystalSmall, tree: OBJ.bush
    };
    if (objMap[name]) return objCanvas(objMap[name], S, f, name);
    return groundCanvas(groundFor(ts), ts);
  };

  A.tileSets = Object.keys(SETS);
  A.tileNames = ['grass', 'tree', 'water', 'path', 'house', 'door', 'rock', 'flowers', 'fence', 'bridge', 'sand', 'wall', 'floor', 'chest', 'sign', 'tallgrass', 'lava', 'ice', 'pillar', 'roof', 'lamp', 'table', 'bookshelf', 'stall', 'gravestone', 'mushroom', 'crystal', 'snow', 'stairs', 'void', 'cliff', 'statue', 'counter', 'barrel', 'crate'];

  A.tile = function (name, tileset, frame) {
    const n = name || 'grass';
    const ts = SETS[tileset] ? tileset : 'grass';
    const f = ANIMATED[n] ? wrap((frame | 0), 4) : 0;
    return A.cached('tile|' + n + '|' + ts + '|' + f, function () { return makeTile(n, ts, f); });
  };

  A.tileTall = function (name, tileset) {
    const maker = tallMakers[name];
    if (!maker) return null;
    const ts = SETS[tileset] ? tileset : 'grass';
    return A.cached('tall|' + name + '|' + ts, function () { return maker(setOf(ts)); });
  };
})();

(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const PAL = G.PAL || {};
  const P = function (c, a) { return A.pack(c, a); };
  const R = function (c) { return A.rampP(c); };

  const ICON = {};
  const steel = '#c8cee6';
  const gold = '#ffc93d';

  ICON.potion = function (p, t, liquid) {
    const liq = liquid || '#e8384a';
    p.ell(8, 10.5, 5.2, 4.6, '#b8dcff');
    p.ell(8, 10.5, 5.2, 4.6, liq, { top: 8.6 });
    p.rect(6.5, 3.5, 3, 3.5, '#cfe8ff');
    p.rect(6, 1.5, 4, 2.2, '#9a6a3a');
    p.rect(5.5, 3.4, 5, 1, '#e8e0ff');
    p.set(5, 9, P('#ffffff'));
    p.set(5, 10, P('#ffffff'));
    p.set(6, 8, P('#ffffff'));
    p.set(10, 12, P(A.shade(liq, 0.5)));
  };
  ICON.ether = function (p) {
    p.cap(8, 6, 8, 12, 2.6, 3.8, '#b8dcff');
    p.cap(8, 9, 8, 12.5, 3.2, 3.6, '#3a7aff');
    p.rect(6.5, 2, 3, 3, '#cfe8ff');
    p.rect(6, 1, 4, 1.6, '#c8a8ff');
    p.set(6, 9, P('#ffffff'));
    p.set(6, 10, P('#ffffff'));
    p.set(9, 11, P('#c8f0ff'));
    p.set(8, 13, P('#ffffff'));
  };
  ICON.tonic = function (p) {
    p.rect(4, 6, 8, 9, '#bfe8d0');
    p.rect(4, 9, 8, 6, '#3ac860');
    p.rect(6, 2.5, 4, 3.5, '#cfeedd');
    p.rect(5.5, 1.5, 5, 1.5, '#9a6a3a');
    p.rect(5, 10, 6, 3, '#fff1cf');
    p.set(7, 11, P('#3ac860'));
    p.set(8, 11, P('#3ac860'));
    p.set(5, 7, P('#ffffff'));
    p.set(5, 8, P('#ffffff'));
  };
  ICON.elixir = function (p) {
    p.ell(8, 10, 5, 5, '#ffe9b0');
    p.ell(8, 10, 5, 5, '#ff6ad8', { top: 8 });
    p.rect(6.5, 2.5, 3, 3.5, '#ffe9b0');
    p.ell(8, 2, 2.2, 1.6, gold);
    p.rect(4, 5.5, 8, 1, gold);
    p.set(5, 8, P('#ffffff'));
    p.set(6, 7, P('#ffffff'));
    p.set(9, 11, P('#ffffff'));
    p.set(10, 10, P('#fff6a0'));
    p.set(8, 12, P('#fff6a0'));
  };
  ICON.scroll = function (p, t) {
    p.rect(3.5, 3.5, 9, 9, '#f0dcae');
    p.cap(3.5, 3, 12.5, 3, 1.7, 1.7, '#e6cc96');
    p.cap(3.5, 13, 12.5, 13, 1.7, 1.7, '#e6cc96');
    const ink = P('#7a5a4a');
    for (let x = 5; x < 11; x++) { if (x !== 8) p.set(x, 6, ink); p.set(x, 8, ink); if (x < 9) p.set(x, 10, ink); }
    p.ell(11, 11, 2, 2, t);
    p.set(10, 13, P('#c83a3a'));
    p.set(12, 14, P('#c83a3a'));
  };
  ICON.bomb = function (p) {
    p.ell(7.5, 10, 5.4, 5.2, '#4a4266');
    p.rect(6, 3.6, 3.4, 2, '#8a84a3');
    p.line(8, 3, 10, 1, P('#c8a070'));
    p.set(11, 1, P('#ffe14a'));
    p.set(12, 0, P('#ffffff'));
    p.set(12, 2, P('#ff7a3d'));
    p.set(10, 0, P('#ff7a3d'));
    p.set(5, 8, P('#c8c0e0'));
    p.set(5, 9, P('#9a94b8'));
    p.set(6, 7, P('#c8c0e0'));
  };
  ICON.coin = function (p) {
    p.ell(10, 6, 4.5, 4.5, '#e8a83a');
    p.ell(7, 10, 5.4, 5.4, gold);
    p.ell(7, 10, 3.4, 3.4, '#e8a83a', 'flat');
    p.ell(7, 10, 2.6, 2.6, gold);
    p.line(7, 8, 7, 12, P('#a86a1a'));
    p.set(5, 7, P('#fffbe0'));
    p.set(4, 8, P('#fffbe0'));
  };
  ICON.tome = function (p, t) {
    p.rect(3, 2, 10, 12, '#6a3aa0');
    p.rect(11, 3, 2, 11, '#fff1cf');
    for (let y = 3; y < 14; y++) p.set(12, y, P(y % 2 ? '#d8c8a0' : '#fff1cf'));
    p.rect(3, 2, 1.4, 12, '#4a2470');
    p.ell(7.6, 8, 2.4, 2.4, t);
    p.set(7, 7, P('#ffffff'));
    [[4, 3], [10, 3], [4, 12], [10, 12]].forEach(function (q) { p.set(q[0], q[1], P(gold)); });
    p.rect(4, 14, 8, 1, '#3a1a5a');
  };
  ICON.gem = function (p, t) {
    p.poly([4, 5, 6, 3, 10, 3, 12, 5, 8, 14], t, { gx: -1.2, gy: -0.3 });
    const r = R(t);
    for (let x = 4; x < 13; x++) p.set(x, 5, r[4]);
    p.line(6, 3, 5, 5, r[3]);
    p.line(10, 3, 11, 5, r[1]);
    p.line(5, 6, 8, 13, r[3]);
    p.line(11, 6, 8, 13, r[1]);
    p.set(7, 4, P('#ffffff'));
    p.set(6, 7, P('#ffffff'));
  };
  ICON.sword = function (p, t) {
    p.cap(13, 2, 6.2, 8.8, 1.3, 1.1, steel);
    p.line(12, 3, 7, 8, P('#ffffff'));
    p.cap(3.6, 7.4, 8.6, 12.4, 0.9, 0.9, gold);
    p.cap(5.6, 10.4, 3, 13, 0.9, 0.9, '#6a3a2a');
    p.ell(2.4, 13.6, 1.4, 1.4, t);
  };
  ICON.dagger = function (p, t) {
    p.cap(12, 4, 7.4, 8.6, 1.3, 0.8, steel);
    p.line(11, 5, 8, 8, P('#ffffff'));
    p.cap(5.4, 8, 8, 10.6, 0.8, 0.8, gold);
    p.cap(6.4, 9.6, 3.8, 12.2, 0.9, 0.9, '#4a2a3a');
    p.ell(3.2, 12.8, 1.2, 1.2, t);
  };
  ICON.axe = function (p, t) {
    p.cap(3.4, 14, 10.4, 2.6, 0.9, 0.9, '#8a5a32');
    p.poly([8.5, 3, 12, 1, 14.6, 4.6, 14, 9, 10.6, 8, 9.4, 6], steel, { gx: -1.1, gy: -0.6 });
    p.line(12, 2, 14, 5, P('#ffffff'));
    p.line(14, 5, 13.6, 8, P('#ffffff'));
    p.ell(9.6, 5.2, 1.2, 1.2, t);
    p.set(4, 12, P('#c89a5a'));
  };
  ICON.bow = function (p, t) {
    for (let i = 0; i <= 10; i++) {
      const a = -1.2 + i * 0.24;
      const a2 = a + 0.24;
      if (i === 10) break;
      p.cap(4 + Math.cos(a) * 8.5 - 2, 8 + Math.sin(a) * 6.5, 4 + Math.cos(a2) * 8.5 - 2, 8 + Math.sin(a2) * 6.5, 1, 1, '#9a6a3a');
    }
    const top = [4 + Math.cos(-1.2) * 8.5 - 2, 8 + Math.sin(-1.2) * 6.5];
    const bot = [4 + Math.cos(1.2) * 8.5 - 2, 8 + Math.sin(1.2) * 6.5];
    p.line(top[0], top[1], bot[0], bot[1], P('#e8e0ff'));
    p.ell(10.5, 8, 1.2, 1.6, t);
    p.set(top[0] | 0, (top[1] | 0) - 1, P(gold));
    p.set(bot[0] | 0, (bot[1] | 0) + 1, P(gold));
  };
  ICON.staff = function (p, t) {
    p.cap(3, 14.4, 10, 5.4, 0.9, 0.9, '#8a5a32');
    p.cap(8.6, 6.4, 13.4, 2.2, 0.7, 0.7, gold);
    p.cap(13.4, 7, 9, 1.4, 0.7, 0.7, gold);
    p.ell(11.3, 4.2, 2.6, 2.6, t);
    p.set(10, 3, P('#ffffff'));
    p.set(6, 10, P('#c89a5a'));
  };
  ICON.shield = function (p, t) {
    p.poly([2, 2, 14, 2, 14, 8, 8, 15, 2, 8], '#8a90b0', { gx: -1, gy: -0.6 });
    p.poly([4, 4, 12, 4, 12, 8, 8, 12.6, 4, 8], '#3a58b8', { gx: -1, gy: -0.6 });
    p.ell(8, 7, 2, 2, t);
    p.set(7, 6, P('#ffffff'));
    for (let x = 3; x < 14; x++) p.set(x, 2, P('#e8ecff'));
  };
  ICON.armor = function (p, t) {
    p.poly([3, 3, 6, 2, 8, 4, 10, 2, 13, 3, 13, 9, 11.5, 14, 4.5, 14, 3, 9], '#b8c0dc', { gx: -1.1, gy: -0.7 });
    p.ell(3.4, 4.2, 2.4, 2, '#9aa2c4');
    p.ell(12.6, 4.2, 2.4, 2, '#9aa2c4');
    p.rect(4.5, 10, 7, 1.6, '#8a5a32');
    p.set(8, 10, P(gold));
    p.ell(8, 7, 1.4, 1.4, t);
    p.line(8, 4, 8, 9, P('#7a80a0'));
  };
  ICON.robe = function (p, t) {
    p.poly([5, 2, 11, 2, 12, 6, 14, 15, 2, 15, 4, 6], '#4a3a9a', { gx: -1.1, gy: -0.5 });
    p.poly([6.5, 2, 9.5, 2, 9, 8, 8, 9.5, 7, 8], '#2a1f5c', 'flat');
    p.line(5, 14, 11, 14, P(gold));
    p.line(8, 9, 8, 14, P(gold));
    p.ell(8, 4.4, 1.2, 1.2, t);
  };
  ICON.griffin = function (p, t) {
    p.poly([1, 13, 4, 6, 8, 3, 7, 9, 10, 9, 6, 14], '#a8743a', { gx: -1, gy: -0.6 });
    p.ell(9.5, 6.4, 3.8, 3.6, '#f4f0e8');
    p.poly([12.4, 5, 15.6, 7, 12.4, 8.6], gold, 'flat');
    p.set(15, 8, P('#a86a1a'));
    p.set(10, 5, P('#1a1030'));
    p.set(10, 4, P('#ffffff'));
    p.cap(7, 3, 6, 1, 0.6, 0.3, '#f4f0e8');
    p.line(3, 10, 6, 7, P('#7a4a22'));
    p.line(4, 12, 7, 9, P('#7a4a22'));
    p.set(11, 7, P(t));
  };
  ICON.ring = function (p, t) {
    p.ell(8, 10, 5, 4.2, gold);
    p.fill(0, 0, 16, 16, function (lx, ly, px, py) { const nx = (lx - 8) / 2.8; const ny = (ly - 10.3) / 2.2; return nx * nx + ny * ny < 1 ? 0 : 0; });
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const nx = (x + 0.5 - 8) / 2.8;
      const ny = (y + 0.5 - 10.4) / 2.2;
      if (nx * nx + ny * ny < 1) p.set(x, y, 0);
    }
    p.poly([5.6, 5, 8, 1.6, 10.4, 5, 8, 7], t, { gx: -1.2, gy: -0.4 });
    p.set(7, 3, P('#ffffff'));
  };
  ICON.key = function (p, t) {
    p.ell(4.6, 5, 3.4, 3.4, gold);
    p.ell(4.6, 5, 1.3, 1.3, '#000000', 'flat');
    p.set(4, 4, 0); p.set(5, 4, 0); p.set(4, 5, 0); p.set(5, 5, 0);
    p.cap(6.6, 7, 13, 13.4, 1, 1, gold);
    p.rect(10, 13, 1.6, 2.4, gold);
    p.rect(12.4, 12.4, 2, 1.6, gold);
    p.set(3, 3, P('#fff6d0'));
    p.set(4, 8, P(t));
  };
  ICON.feather = function (p, t) {
    for (let i = 0; i < 9; i++) {
      const s = i / 8;
      const x = 3 + s * 9.6;
      const y = 14 - s * 11.6 - Math.sin(s * Math.PI) * 1.2;
      const w = Math.sin(Math.min(1, s * 1.15) * Math.PI) * 2.8 + 0.4;
      if (i > 1) p.ell(x, y, w, w * 0.8, i % 2 ? '#e8f4ff' : '#d0e4ff');
    }
    p.line(2, 15, 13, 2, P('#9a8ab0'));
    p.set(12, 3, P(t));
    p.set(11, 4, P(t));
    p.set(6, 8, P('#ffffff'));
  };
  ICON.cross = function (p, t) {
    p.rect(6.5, 1.5, 3, 13, gold);
    p.rect(2.5, 5, 11, 3, gold);
    p.ell(8, 6.5, 1.6, 1.6, t);
    p.set(7, 2, P('#fffbe0'));
    p.set(3, 5, P('#fffbe0'));
  };
  ICON.orb = function (p, t) {
    p.rect(4.5, 12, 7, 2.4, '#8a5a32');
    p.rect(3.5, 14, 9, 1.4, '#6a3a22');
    p.ell(8, 7.4, 5.2, 5.2, t);
    const r = R(t);
    p.ell(8, 7.4, 2.4, 2.4, A.shade(t, 0.4));
    p.set(6, 5, P('#ffffff'));
    p.set(5, 6, P('#ffffff'));
    p.set(10, 10, r[4]);
  };
  ICON.eye = function (p, t) {
    p.fill(0, 0, 16, 16, function (lx, ly) {
      const dx = (lx - 8) / 7;
      const dy = (ly - 8) / 4.6;
      return Math.abs(dy) < 1 - dx * dx ? P('#f4f0ff') : 0;
    });
    p.ell(8, 8, 3, 3, t);
    p.ell(8, 8, 1.3, 1.6, '#140b26', 'flat');
    p.set(7, 7, P('#ffffff'));
  };
  ICON.heart = function (p) {
    p.ell(5.4, 6, 3.4, 3.2, '#ff4a6a');
    p.ell(10.6, 6, 3.4, 3.2, '#ff4a6a');
    p.poly([2, 7, 14, 7, 8, 14], '#ff4a6a', { gx: -1, gy: -0.4 });
    p.set(4, 5, P('#ffffff'));
    p.set(5, 4, P('#ffffff'));
  };
  ICON.star = function (p, t) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 ? 2.8 : 7;
      pts.push(8 + Math.cos(a) * r, 8.4 + Math.sin(a) * r);
    }
    p.poly(pts, t, { gx: -1.2, gy: -0.6 });
    p.set(7, 5, P('#ffffff'));
  };

  const iconCache = new Map();
  A.iconNames = Object.keys(ICON);
  A.icon = function (name, tierColor) {
    const n = ICON[name] ? name : 'gem';
    const t = typeof tierColor === 'string' && tierColor.charAt(0) === '#' ? tierColor : ((A.TIER && A.TIER[tierColor]) || '#c8c8c8');
    const key = n + '|' + t;
    let c = iconCache.get(key);
    if (c) return c;
    const p = A.painter(16, 16, 1);
    ICON[n](p, t);
    const body = p.finish({ rim: { color: t, amt: 0.5, dx: 1, dy: 0 }, top: 0.25 });
    const mc = A.makeCanvas(16, 16);
    const fancy = A.lum(t) > 0.55 && t.toLowerCase() !== '#c8c8c8';
    const tierIdx = ['#c8c8c8', '#4aa3ff', '#b45cff', '#ffb02e', '#fff36a'].indexOf(t.toLowerCase());
    if (tierIdx >= 1 || fancy) {
      mc.ctx.globalAlpha = tierIdx >= 3 ? 0.55 : 0.35;
      const halo = A.flash(body, t);
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { mc.ctx.drawImage(halo, d[0], d[1]); });
      mc.ctx.globalAlpha = 1;
    }
    mc.ctx.drawImage(body, 0, 0);
    if (tierIdx >= 2) {
      mc.ctx.fillStyle = tierIdx >= 4 ? '#ffffff' : A.shade(t, 0.5);
      mc.ctx.fillRect(14, 0, 1, 3);
      mc.ctx.fillRect(13, 1, 3, 1);
    }
    iconCache.set(key, mc.canvas);
    return mc.canvas;
  };

  const BG = {
    field: {
      sky: [[0, '#140c34'], [0.3, '#3a2c7a'], [0.62, '#b8507a'], [0.86, '#ff9a5a'], [1, '#ffd08a']],
      sun: { x: 0.72, y: 0.34, r: 22, c: '#ffe2a0', halo: '#ff9a5a' }, stars: 0.35, aurora: ['#5ef2c9', '#7a6aff'], clouds: '#ffb0b8',
      layers: [
        { kind: 'mount', y: 0.3, amp: 0.12, col: '#5a4a9a', rim: '#ffb0c0', speed: 1.5, snow: '#e8d8ff' },
        { kind: 'mount', y: 0.36, amp: 0.07, col: '#3e3a80', rim: '#ffb38a', speed: 3 },
        { kind: 'hills', y: 0.41, amp: 0.03, col: '#2f6b4a', rim: '#ffd27a', speed: 6, trees: true }
      ],
      ground: { y: 0.43, top: '#5aa64a', bottom: '#2a5a38', style: 'grass', accent: '#ffd66b' }, parts: 'fireflies'
    },
    forest: {
      sky: [[0, '#08141e'], [0.4, '#123a3a'], [0.75, '#2a6a5a'], [1, '#6ab88a']],
      stars: 0, shafts: '#c8ffd8', mist: '#8affd0',
      layers: [
        { kind: 'trees', y: 0.36, amp: 0.2, col: '#1e4a48', rim: '#5ef2c9', speed: 2, density: 1.4 },
        { kind: 'trees', y: 0.4, amp: 0.22, col: '#163a32', rim: '#3ad6a0', speed: 4, density: 1 },
        { kind: 'trunks', y: 0.43, col: '#0e241e', rim: '#5ef2c9', speed: 8 }
      ],
      ground: { y: 0.43, top: '#2f7a4a', bottom: '#12301e', style: 'moss', accent: '#5ef2c9' }, parts: 'fireflies'
    },
    cave: {
      sky: [[0, '#0a0618'], [0.5, '#1a1236'], [1, '#2a2050']],
      stars: 0, glowSpots: '#5ef2c9',
      layers: [
        { kind: 'stalac', y: 0.22, amp: 0.16, col: '#2a2248', rim: '#5ef2c9', speed: 1.5 },
        { kind: 'crystals', y: 0.42, amp: 0.14, col: '#3a2f62', rim: '#5ef2c9', speed: 3, crystal: '#5ef2c9' },
        { kind: 'mount', y: 0.42, amp: 0.05, col: '#241c40', rim: '#8a6aff', speed: 6 }
      ],
      ground: { y: 0.43, top: '#4a4070', bottom: '#1a1430', style: 'stone', accent: '#5ef2c9' }, parts: 'motes', drips: true
    },
    town: {
      sky: [[0, '#1a1040'], [0.35, '#4a3a8c'], [0.7, '#e07a6a'], [1, '#ffc88a']],
      sun: { x: 0.25, y: 0.3, r: 14, c: '#fff1cf', halo: '#ffb38a' }, stars: 0.3, clouds: '#ffc0b0',
      layers: [
        { kind: 'mount', y: 0.3, amp: 0.06, col: '#5a4a8a', rim: '#ffb0c0', speed: 1.5 },
        { kind: 'roofs', y: 0.36, amp: 0.12, col: '#3a2c5a', rim: '#ffb38a', speed: 3, lit: '#ffd27a' },
        { kind: 'roofs', y: 0.42, amp: 0.14, col: '#241a3c', rim: '#ff9a5a', speed: 6, lit: '#ffcf6b', big: true }
      ],
      ground: { y: 0.43, top: '#8a84a3', bottom: '#3a3456', style: 'cobble', accent: '#ffd27a' }, parts: 'lanterns'
    },
    snow: {
      sky: [[0, '#070a22'], [0.4, '#1a2a5a'], [0.8, '#4a6aa8'], [1, '#9ac0e8']],
      moon: { x: 0.2, y: 0.18, r: 12, c: '#f4f8ff' }, stars: 0.9, aurora: ['#5ef2c9', '#c88aff'], auroraStrong: true,
      layers: [
        { kind: 'mount', y: 0.28, amp: 0.16, col: '#6a7ab8', rim: '#e8f4ff', speed: 1.5, snow: '#f4f8ff' },
        { kind: 'mount', y: 0.36, amp: 0.1, col: '#4a5a90', rim: '#c8e0ff', speed: 3, snow: '#e0ecff' },
        { kind: 'pines', y: 0.42, amp: 0.12, col: '#1e3a48', rim: '#ffffff', speed: 6 }
      ],
      ground: { y: 0.43, top: '#e8f0ff', bottom: '#8a9ac8', style: 'snow', accent: '#ffffff' }, parts: 'snow'
    },
    desert: {
      sky: [[0, '#3a1a5a'], [0.35, '#c04a6a'], [0.7, '#ff9a4a'], [1, '#ffe0a0']],
      sun: { x: 0.5, y: 0.3, r: 34, c: '#fff0b0', halo: '#ff7a3d' }, stars: 0.1, heat: true,
      layers: [
        { kind: 'mesa', y: 0.32, amp: 0.1, col: '#a04a5a', rim: '#ffc08a', speed: 1.5 },
        { kind: 'dunes', y: 0.38, amp: 0.05, col: '#c8784a', rim: '#ffd8a0', speed: 3 },
        { kind: 'dunes', y: 0.42, amp: 0.04, col: '#d89a5a', rim: '#ffe8b0', speed: 6 }
      ],
      ground: { y: 0.43, top: '#f0c47a', bottom: '#a86a3a', style: 'sand', accent: '#fff0c0' }, parts: 'dust'
    },
    castle: {
      sky: [[0, '#0c0818'], [1, '#2a1a3a']],
      stars: 0,
      layers: [
        { kind: 'hall', y: 0.43, col: '#3a3058', rim: '#ffb347', speed: 0 },
        { kind: 'columns', y: 0.43, col: '#2a2240', rim: '#ffb347', speed: 4 }
      ],
      ground: { y: 0.43, top: '#5a5276', bottom: '#1a142a', style: 'carpet', accent: '#ffcc4d' }, parts: 'embers', torches: true
    },
    ruins: {
      sky: [[0, '#1a2a6a'], [0.45, '#5a7ad8'], [0.8, '#b8a8f0'], [1, '#ffd8f0']],
      sun: { x: 0.8, y: 0.2, r: 16, c: '#ffffff', halo: '#c8a8ff' }, stars: 0.2, aurora: ['#5ef2c9', '#ffd66b'], clouds: '#ffffff',
      layers: [
        { kind: 'islands', y: 0.24, amp: 0.1, col: '#7a7ab0', rim: '#ffffff', speed: 1.5 },
        { kind: 'cloudbank', y: 0.38, amp: 0.04, col: '#d8d0f4', rim: '#ffffff', speed: 3 },
        { kind: 'ruinwall', y: 0.43, amp: 0.14, col: '#6a6890', rim: '#5ef2c9', speed: 6 }
      ],
      ground: { y: 0.43, top: '#b8b0d0', bottom: '#5a5478', style: 'marble', accent: '#5ef2c9' }, parts: 'motes'
    },
    void: {
      sky: [[0, '#05020c'], [0.5, '#1a0a2e'], [1, '#3a0e3a']],
      stars: 0.6, vortex: true, aurora: ['#ff3a8a', '#8a2aff'],
      layers: [
        { kind: 'shards', y: 0.36, amp: 0.2, col: '#1e0e34', rim: '#ff4aa0', speed: 2 },
        { kind: 'shards', y: 0.42, amp: 0.12, col: '#12081e', rim: '#c84aff', speed: 5 }
      ],
      ground: { y: 0.43, top: '#2a1438', bottom: '#08040e', style: 'void', accent: '#ff4aa0' }, parts: 'ash'
    }
  };
  BG.final = BG.void;
  BG.boss = BG.void;
  BG.route = BG.field;
  BG.grass = BG.field;
  BG.dungeon = BG.cave;

  const TAU = Math.PI * 2;
  const H = A.hash;

  const periodic = function (x, w, seed, harmonics) {
    let v = 0;
    let norm = 0;
    for (let i = 0; i < harmonics.length; i++) {
      const k = harmonics[i];
      const a = 1 / k;
      v += Math.sin(TAU * k * x / w + H(i, seed, 1) * TAU) * a;
      norm += a;
    }
    return v / norm;
  };

  const layerCanvas = function (L, w, h, seed) {
    const p = A.painter(w, h, 1);
    const base = Math.round(L.y * h);
    const amp = (L.amp || 0) * h;
    const col = R(L.col);
    const rim = P(L.rim);
    const heights = new Float32Array(w);
    const kind = L.kind;
    for (let x = 0; x < w; x++) {
      let top = base;
      if (kind === 'mount') {
        const r = 1 - Math.abs(periodic(x, w, seed, [2, 3, 5]));
        const d = periodic(x, w, seed + 7, [7, 11, 17]);
        top = base - amp * (r * 0.85 + d * 0.25);
      } else if (kind === 'hills' || kind === 'dunes' || kind === 'cloudbank') {
        top = base - amp * (0.5 + periodic(x, w, seed, [2, 3, 4]) * 0.6);
      } else if (kind === 'mesa') {
        const v = periodic(x, w, seed, [2, 3]);
        top = base - amp * (v > 0.1 ? 1 : v > -0.1 ? 0.5 + v * 5 : 0.15 + periodic(x, w, seed + 3, [9]) * 0.08);
      } else if (kind === 'trees' || kind === 'pines') {
        const n = Math.round(w / (kind === 'pines' ? 10 : 9) * (L.density || 1));
        let best = base - amp * 0.2;
        const cw = w / n;
        for (let i = -1; i <= n; i++) {
          const cx = (i + 0.5 + (H(i < 0 ? i + n : i % n, seed, 3) - 0.5) * 0.6) * cw;
          const th = amp * (0.55 + H(((i % n) + n) % n, seed, 5) * 0.45);
          const halfW = cw * (kind === 'pines' ? 0.75 : 0.9);
          const dx = Math.abs(x - cx);
          if (dx < halfW) {
            const saw = kind === 'pines' ? (1 - dx / halfW) * th + Math.sin((1 - dx / halfW) * 18) * 1.2 : Math.sqrt(1 - (dx / halfW) * (dx / halfW)) * th;
            best = Math.min(best, base - saw);
          }
        }
        top = best;
      } else if (kind === 'roofs') {
        const bw = L.big ? 34 : 24;
        const i = Math.floor(x / bw);
        const ix = x - i * bw;
        const n = Math.floor(w / bw);
        const ii = ((i % n) + n) % n;
        const hh = amp * (0.45 + H(ii, seed, 2) * 0.5);
        const roof = Math.min(ix, bw - ix) * 0.7;
        top = base - hh - Math.min(roof, bw * 0.3);
        if (ix < 2 || ix > bw - 2) top = base - hh * 0.6;
        if (H(ii, seed, 9) < 0.25 && Math.abs(ix - bw * 0.7) < 2) top = Math.min(top, base - hh - bw * 0.42);
      } else if (kind === 'stalac') {
        top = 0;
        const s = periodic(x, w, seed, [9, 13, 23]);
        heights[x] = base + amp * (s > 0.2 ? (s - 0.2) * 2.4 : 0) + amp * 0.2 * periodic(x, w, seed + 1, [31]);
        continue;
      } else if (kind === 'crystals') {
        top = base - amp * 0.25 - amp * 0.08 * periodic(x, w, seed, [5, 9]);
        const n = 7;
        const cw = w / n;
        const i = Math.floor(x / cw);
        const cx = (i + 0.5) * cw;
        const dx = Math.abs(x - cx);
        const th = amp * (0.6 + H(i, seed, 3) * 0.6);
        const hw = 6 + H(i, seed, 4) * 5;
        if (dx < hw) top = Math.min(top, base - amp * 0.25 - th * (1 - dx / hw) - (dx < 2 ? 2 : 0));
      } else if (kind === 'shards') {
        const s = periodic(x, w, seed, [3, 7, 13, 29]);
        top = base - amp * (0.3 + Math.max(0, s) * 1.6);
      } else if (kind === 'islands') {
        heights[x] = -1;
        continue;
      } else if (kind === 'ruinwall') {
        const seg = 46;
        const i = Math.floor(x / seg);
        const ix = x - i * seg;
        const n = Math.floor(w / seg);
        const ii = ((i % n) + n) % n;
        const hh = amp * (0.3 + H(ii, seed, 3) * 0.7);
        const jag = H(x, seed, 5) * 3;
        top = ix < seg * 0.62 ? base - hh - jag : base - amp * 0.12;
        if (Math.abs(ix - seg * 0.3) < 4) top = base - amp * 1.25 - H(ii, seed, 6) * 6;
      } else if (kind === 'trunks') {
        top = base;
      } else {
        top = base - amp * 0.5;
      }
      heights[x] = top;
    }
    if (kind === 'stalac') {
      for (let x = 0; x < w; x++) {
        const bot = heights[x];
        for (let y = 0; y < bot && y < h; y++) {
          const tt = y / Math.max(1, bot);
          let k = tt < 0.5 ? 1 : tt > 0.92 ? 3 : 2;
          if (H(x, y, seed) < 0.05) k = 0;
          p.set(x, y, col[k]);
        }
        if (bot > 1) p.set(x, Math.floor(bot), rim);
      }
      return p.toCanvas();
    }
    if (kind === 'islands') {
      const n = 4;
      for (let i = 0; i < n; i++) {
        const cx = (i + 0.3 + H(i, seed, 1) * 0.4) * w / n;
        const cy = base + (H(i, seed, 2) - 0.5) * amp * 2;
        const rw = 18 + H(i, seed, 3) * 16;
        const rh = rw * 0.8;
        for (let y = Math.floor(cy - 3); y < cy + rh; y++) for (let x = Math.floor(cx - rw); x < cx + rw; x++) {
          const dx = (x - cx) / rw;
          const dy = (y - cy) / rh;
          const inside = y < cy ? Math.abs(dx) < 1 && y >= cy - 3 : Math.abs(dx) < 1 - dy * 0.9 + Math.sin(x * 0.8) * 0.06;
          if (!inside) continue;
          let k = y < cy - 1 ? 4 : y < cy + 1 ? 3 : dx < -0.3 ? 2 : 1;
          if (y >= cy - 3 && y < cy - 1) { p.set(x, y, P('#7ad8a0')); continue; }
          if (H(x, y, seed) < 0.06) k = Math.max(0, k - 1);
          p.set(x, y, col[k]);
        }
        const px = Math.floor(cx - rw * 0.3);
        for (let y = Math.floor(cy - 3 - rw * 0.7); y < cy - 3; y++) { p.set(px, y, col[3]); p.set(px + 1, y, col[3]); p.set(px + 2, y, col[1]); }
        const px2 = Math.floor(cx + rw * 0.35);
        for (let y = Math.floor(cy - 3 - rw * 0.4); y < cy - 3; y++) { p.set(px2, y, col[3]); p.set(px2 + 1, y, col[2]); p.set(px2 + 2, y, col[1]); }
      }
      return p.toCanvas();
    }
    for (let x = 0; x < w; x++) {
      const top = Math.max(0, Math.round(heights[x]));
      for (let y = top; y < h; y++) {
        const depth = (y - top) / Math.max(1, h * 0.25);
        let k = depth < 0.08 ? 3 : depth < 0.5 ? 2 : depth < 1.2 ? 1 : 0;
        if (kind === 'mount' && L.snow && y - top < 3 + amp * 0.2 * (1 - Math.abs(periodic(x, w, seed, [2, 3, 5]))) && top < base - amp * 0.45) {
          p.set(x, y, P(L.snow));
          continue;
        }
        if (kind === 'mount' && periodic(x + y * 0.6, w, seed + 13, [11, 17]) > 0.45 && k > 0) k -= 1;
        if (kind === 'mesa' && (y % 7 === 0) && k > 0) k -= 1;
        if (H(x, y, seed) < 0.04 && k > 0) k -= 1;
        p.set(x, y, col[k]);
      }
      const prev = heights[(x - 1 + w) % w];
      if (top < prev + 0.5 || kind !== 'mount') p.set(x, top, rim);
      if (kind === 'mount' && heights[(x + 1) % w] > heights[x]) p.set(x, top + 1, col[3]);
    }
    if (kind === 'roofs') {
      const bw = L.big ? 34 : 24;
      const n = Math.floor(w / bw);
      for (let i = 0; i < n; i++) {
        const hh = amp * (0.45 + H(i, seed, 2) * 0.5);
        const wy = base - hh + 4;
        for (let k = 0; k < 3; k++) {
          if (H(i, k, seed + 4) < 0.4) continue;
          const wx = i * bw + 5 + k * Math.floor((bw - 10) / 3);
          const lit = P(H(i, k, seed + 5) < 0.6 ? L.lit : A.shade(L.lit, -0.3));
          for (let yy = 0; yy < 3; yy++) for (let xx = 0; xx < 2; xx++) p.set(wx + xx, Math.floor(wy + (k % 2) * 6 + yy), lit);
        }
      }
    }
    if (kind === 'crystals') {
      const c = R(L.crystal);
      const n = 7;
      const cw = w / n;
      for (let i = 0; i < n; i++) {
        const cx = Math.floor((i + 0.5) * cw);
        for (let y = Math.floor(heights[cx]); y < base; y++) {
          const hw = Math.max(1, (y - heights[cx]) * 0.35);
          for (let x = Math.floor(cx - hw); x <= cx + hw; x++) p.set(x, y, c[x < cx ? 3 : x === cx ? 4 : 1]);
        }
      }
    }
    if (kind === 'trees' || kind === 'pines') {
      for (let x = 0; x < w; x++) {
        const top = Math.round(heights[x]);
        for (let y = top + 2; y < h; y += 3) if (H(x, y, seed + 2) < 0.12) p.set(x, y, col[3]);
      }
    }
    if (kind === 'trunks') {
      const n = 6;
      for (let i = 0; i < n; i++) {
        const cx = Math.floor((i + 0.2 + H(i, seed, 1) * 0.6) * w / n);
        const tw = 5 + Math.floor(H(i, seed, 2) * 5);
        for (let y = 0; y < base + 3; y++) {
          const flare = y > base - 10 ? (y - (base - 10)) * 0.6 : 0;
          for (let x = Math.floor(cx - tw / 2 - flare); x < cx + tw / 2 + flare; x++) {
            const rel = (x - (cx - tw / 2 - flare)) / (tw + flare * 2);
            p.set(((x % w) + w) % w, y, x === Math.floor(cx - tw / 2 - flare) ? rim : col[rel < 0.3 ? 2 : rel > 0.7 ? 0 : 1]);
          }
        }
      }
    }
    if (kind === 'hall') {
      const brick = R(L.col);
      for (let y = 0; y < base; y++) {
        const row = Math.floor(y / 6);
        for (let x = 0; x < w; x++) {
          const off = row % 2 ? 7 : 0;
          const mortar = y % 6 === 5 || (x + off) % 14 === 13;
          const fade = y / base;
          let k = mortar ? 0 : 1 + (H(Math.floor((x + off) / 14), row, 3) < 0.3 ? 1 : 0);
          if (fade < 0.3 && k > 0) k -= 1;
          p.set(x, y, brick[k]);
        }
      }
      const nW = 4;
      for (let i = 0; i < nW; i++) {
        const cx = Math.floor((i + 0.5) * w / nW);
        const wy0 = Math.floor(base * 0.18);
        const wy1 = Math.floor(base * 0.62);
        for (let y = wy0 - 8; y < wy1; y++) for (let x = cx - 9; x <= cx + 9; x++) {
          const ax = Math.abs(x - cx);
          const arch = y < wy0 ? (wy0 - y) * (wy0 - y) + ax * ax < 81 : true;
          if (!arch) continue;
          const inner = ax < 7 && (y < wy0 ? (wy0 - y) * (wy0 - y) + ax * ax < 49 : y < wy1 - 2);
          if (inner) {
            const t = (y - wy0 + 8) / (wy1 - wy0 + 8);
            const c = A.mix('#a8c8ff', '#3a4a9a', t);
            p.set(x, y, P(ax === 0 || (y - wy0) % 10 === 4 ? '#1a1430' : c));
          } else p.set(x, y, brick[3]);
        }
        const bx = Math.floor((i + 1) * w / nW) - 2;
        const red = R('#a8243a');
        for (let y = 8; y < base * 0.7; y++) for (let x = bx - 6; x <= bx + 6; x++) {
          const tail = y > base * 0.7 - 8 ? Math.abs(x - bx) > (base * 0.7 - y) : false;
          if (tail) continue;
          p.set(x, y, Math.abs(x - bx) === 6 ? P('#ffcc4d') : red[Math.abs(x - bx) < 2 ? 3 : 2]);
        }
        p.set(bx, Math.floor(base * 0.35), P('#ffcc4d'));
        p.set(bx - 1, Math.floor(base * 0.35) + 1, P('#ffcc4d'));
        p.set(bx + 1, Math.floor(base * 0.35) + 1, P('#ffcc4d'));
        p.set(bx, Math.floor(base * 0.35) + 2, P('#ffcc4d'));
      }
    }
    if (kind === 'columns') {
      const n = 3;
      const cr = R('#4a4268');
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.set(x, y, 0);
      for (let i = 0; i < n; i++) {
        const cx = Math.floor((i + 0.5) * w / n + 20);
        for (let y = 0; y < base + 4; y++) for (let x = cx - 9; x <= cx + 9; x++) {
          const rel = (x - cx + 9) / 18;
          let k = rel < 0.15 ? 1 : rel < 0.35 ? 3 : rel < 0.55 ? 2 : rel < 0.85 ? 1 : 0;
          if (y > base - 6 || y < 6) k = y % 3 === 0 ? 0 : 2;
          p.set(((x % w) + w) % w, y, cr[k]);
        }
      }
    }
    return p.toCanvas();
  };

  const groundCanvas = function (g, w, h) {
    const p = A.painter(w, h, 1);
    const gy = Math.round(g.y * h);
    const top = g.top;
    const bot = g.bottom;
    const span = h - gy;
    const vx = w / 2;
    for (let y = gy; y < h; y++) {
      const t = (y - gy) / span;
      const persp = 1 / (0.12 + t);
      for (let x = 0; x < w; x++) {
        const u = t * 6;
        const k = Math.floor(u);
        const fr = u - k;
        let c = A.mix(top, bot, Math.min(1, (k + (fr > A.bayer(x, y) ? 1 : 0)) / 6));
        const wx = (x - vx) * persp * 0.06;
        const wz = persp * 2.2;
        if (g.style === 'grass' || g.style === 'moss') {
          const n = H(Math.floor(wx * 3), Math.floor(wz * 3), 5);
          if (n < 0.08) c = A.shade(c, 0.25);
          else if (n > 0.93) c = A.shade(c, -0.25);
          if (g.style === 'moss' && H(Math.floor(wx * 2), Math.floor(wz * 2), 9) < 0.02) c = g.accent;
        } else if (g.style === 'stone' || g.style === 'cobble' || g.style === 'marble' || g.style === 'carpet' || g.style === 'void') {
          const fx = wx * (g.style === 'cobble' ? 2.4 : 1.2);
          const fz = wz * (g.style === 'cobble' ? 1.2 : 0.6);
          const ex = Math.abs(fx - Math.round(fx));
          const ez = Math.abs(fz - Math.round(fz));
          const lw = 0.05 + t * 0.03;
          if (g.style === 'marble' && ((Math.round(fx) + Math.round(fz)) & 1)) c = A.shade(c, 0.12);
          if (ex < lw || ez < lw * 0.8) c = g.style === 'void' ? (H(Math.round(fx), Math.round(fz), 3) < 0.35 ? A.mix(g.accent, c, 0.3) : A.shade(c, -0.4)) : A.shade(c, -0.35);
          else if (g.style === 'cobble' && H(Math.round(fx), Math.round(fz), 4) < 0.3) c = A.shade(c, -0.12);
          if (g.style === 'carpet' && Math.abs(t - 0.45) < 0.32) {
            const edge = Math.abs(t - 0.45) > 0.28;
            c = edge ? (Math.abs(t - 0.45) > 0.3 ? '#ffcc4d' : '#6a1020') : A.mix('#b02a40', '#5a0e1e', t * 0.8);
            if (!edge && (Math.floor(wx * 3) + Math.floor(wz * 2)) % 5 === 0 && fr < 0.5) c = A.shade(c, 0.15);
          }
        } else if (g.style === 'sand') {
          const rip = Math.sin(wz * 3 + Math.sin(wx * 0.8) * 1.5);
          if (rip > 0.85) c = A.shade(c, 0.2);
          else if (rip < -0.9) c = A.shade(c, -0.2);
        } else if (g.style === 'snow') {
          if (H(x, y, 7) < 0.012) c = '#ffffff';
          const drift = Math.sin(wz * 1.6 + Math.sin(wx * 0.6) * 2);
          if (drift > 0.9) c = A.shade(c, -0.1);
        }
        p.set(x, y, P(c));
      }
    }
    for (let x = 0; x < w; x++) p.set(x, gy, P(A.shade(top, 0.35)));
    if (g.style === 'grass' || g.style === 'moss') {
      for (let i = 0; i < 160; i++) {
        const t = H(i, 1, 33);
        const y = Math.floor(gy + 2 + t * t * (span - 4));
        const x = Math.floor(H(i, 2, 33) * w);
        const hgt = 1 + Math.floor(t * 4);
        const c = R(top);
        for (let k = 0; k < hgt; k++) { p.set(x, y - k, c[k === hgt - 1 ? 4 : 3]); if (k < hgt - 1) p.set(x + 1, y - k, c[1]); }
        if (H(i, 3, 33) < 0.1) p.set(x, y - hgt, P(g.style === 'moss' ? '#5ef2c9' : (H(i, 4, 33) < 0.5 ? '#ff8ab8' : '#fff1cf')));
      }
    }
    return p.toCanvas();
  };

  const bgCache = new Map();
  const getBg = function (name, w, h) {
    const key = name + '|' + w + '|' + h;
    let b = bgCache.get(key);
    if (b) return b;
    const th = BG[name] || BG.field;
    const w2 = Math.ceil(w / 2);
    const h2 = Math.ceil(h / 2);
    const sky = A.gradientCanvas(w2, h2, th.sky);
    const sctx = sky.getContext('2d');
    if (th.stars) {
      const n = Math.floor(w2 * h2 * 0.004 * th.stars);
      for (let i = 0; i < n; i++) {
        const x = Math.floor(H(i, 1, 71) * w2);
        const y = Math.floor(Math.pow(H(i, 2, 71), 1.6) * h2 * 0.5);
        sctx.fillStyle = H(i, 3, 71) < 0.2 ? '#ffffff' : 'rgba(220,210,255,0.55)';
        sctx.fillRect(x, y, 1, 1);
      }
    }
    const layers = th.layers.map(function (L, i) { return { L: L, c: layerCanvas(L, w2, h2, 101 + i * 17 + A.strHash(name) % 50) }; });
    const ground = groundCanvas(th.ground, w2, h2);
    const vig = A.makeCanvas(w, h);
    const vg = vig.ctx.createRadialGradient(w / 2, h * 0.55, Math.min(w, h) * 0.35, w / 2, h * 0.55, Math.max(w, h) * 0.75);
    vg.addColorStop(0, 'rgba(10,6,24,0)');
    vg.addColorStop(1, 'rgba(10,6,24,0.55)');
    vig.ctx.fillStyle = vg;
    vig.ctx.fillRect(0, 0, w, h);
    const ribbon = A.makeCanvas(1, 64);
    b = { th: th, w2: w2, h2: h2, sky: sky, layers: layers, ground: ground, vig: vig.canvas, ribbon: ribbon };
    bgCache.set(key, b);
    return b;
  };

  const cloudCache = new Map();
  const cloudSprite = function (col, seed) {
    const key = col + seed;
    let c = cloudCache.get(key);
    if (c) return c;
    const w = 40 + Math.floor(H(seed, 1, 3) * 30);
    const h = 14;
    const p = A.painter(w, h, 1);
    const r = R(col);
    const puffs = 4 + Math.floor(H(seed, 2, 3) * 3);
    for (let i = 0; i < puffs; i++) {
      const cx = 6 + (i / (puffs - 1)) * (w - 12);
      const ry = 3 + H(i, seed, 4) * 4;
      p.fill(cx - ry * 1.6, h - 2 - ry * 2, cx + ry * 1.6, h - 1, function (lx, ly, px, py) {
        const dx = (lx - cx) / (ry * 1.6);
        const dy = (ly - (h - 3)) / (ry * 2);
        if (dx * dx + dy * dy > 1 || ly > h - 2) return 0;
        return dy < -0.55 ? r[4] : dy < -0.15 ? (A.bayer(px, py) < 0.5 ? r[4] : r[3]) : r[2];
      });
    }
    c = p.toCanvas();
    cloudCache.set(key, c);
    return c;
  };

  const drawAurora = function (ctx, w, h, t, cols, strong, yBase) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let band = 0; band < 2; band++) {
      const col = cols[band % cols.length];
      const rgb = A.rgb(col);
      for (let x = 0; x < w; x += 4) {
        const y = yBase + band * 16 + Math.sin(x * 0.011 + t * 0.45 + band * 2) * 18 + Math.sin(x * 0.027 - t * 0.3 + band) * 8;
        const hh = 34 + Math.sin(x * 0.02 + t * 0.7 + band) * 16;
        const a = (strong ? 0.22 : 0.12) * (0.55 + 0.45 * Math.sin(x * 0.03 + t * 1.1 + band * 3));
        const g = ctx.createLinearGradient(0, y - hh, 0, y);
        g.addColorStop(0, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0)');
        g.addColorStop(0.8, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a.toFixed(3) + ')');
        g.addColorStop(1, 'rgba(255,255,255,' + (a * 0.8).toFixed(3) + ')');
        ctx.fillStyle = g;
        ctx.fillRect(x, Math.round((y - hh) / 2) * 2, 4, Math.round(hh / 2) * 2);
      }
    }
    ctx.restore();
  };

  const drawParts = function (ctx, kind, w, h, t, gy) {
    const n = kind === 'snow' ? 90 : kind === 'ash' ? 70 : kind === 'dust' ? 50 : 36;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const r1 = H(i, 1, 13);
      const r2 = H(i, 2, 13);
      const r3 = H(i, 3, 13);
      let x;
      let y;
      let s = 2;
      let col;
      let a = 1;
      if (kind === 'snow') {
        const sp = 18 + r3 * 30;
        y = ((r2 * h + t * sp) % (h + 10)) - 5;
        x = ((r1 * w + Math.sin(t * 0.8 + i) * 14 - t * 12 * r3) % w + w) % w;
        s = r3 > 0.7 ? 4 : 2;
        col = '#ffffff';
        a = 0.5 + r3 * 0.5;
      } else if (kind === 'embers' || kind === 'ash') {
        const sp = 14 + r3 * 26;
        y = h - ((r2 * h + t * sp) % (h + 10));
        x = ((r1 * w + Math.sin(t * 1.3 + i * 2) * 10) % w + w) % w;
        col = kind === 'ash' ? (i % 3 ? '#b8a8c8' : '#ff4aa0') : (i % 2 ? '#ffb347' : '#ff6a3d');
        a = Math.min(1, (y / h) * 1.6) * (0.6 + 0.4 * Math.sin(t * 6 + i));
      } else if (kind === 'dust') {
        const sp = 30 + r3 * 50;
        x = ((r1 * w + t * sp) % (w + 20)) - 10;
        y = gy - 40 + r2 * (h - gy + 40) + Math.sin(t * 2 + i) * 6;
        col = '#fff0c8';
        a = 0.25 + 0.3 * r3;
      } else if (kind === 'lanterns') {
        x = (r1 * w + Math.sin(t * 0.5 + i) * 6) % w;
        y = h * 0.1 + r2 * h * 0.25 - ((t * 4 * r3) % 30);
        col = '#ffcf6b';
        a = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
        if (i > 14) continue;
      } else {
        x = ((r1 * w + Math.sin(t * 0.6 + i * 1.3) * 24) % w + w) % w;
        y = (kind === 'motes' ? h * 0.15 : gy - 70) + r2 * (kind === 'motes' ? h * 0.75 : 140) + Math.cos(t * 0.7 + i) * 12;
        col = kind === 'motes' ? (i % 2 ? '#5ef2c9' : '#c8a8ff') : (i % 3 ? '#e8ff8a' : '#ffd66b');
        a = Math.max(0, Math.sin(t * (1.2 + r3) + i * 2.1));
      }
      if (a <= 0.02) continue;
      const px = Math.round(x / 2) * 2;
      const py = Math.round(y / 2) * 2;
      if (kind === 'fireflies' || kind === 'motes' || kind === 'lanterns' || kind === 'embers') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a * 0.25;
        ctx.fillStyle = col;
        ctx.fillRect(px - 4, py - 4, 10, 10);
        ctx.globalAlpha = a * 0.45;
        ctx.fillRect(px - 2, py - 2, 6, 6);
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.globalAlpha = a;
      ctx.fillStyle = col;
      ctx.fillRect(px, py, s, s);
    }
    ctx.restore();
  };

  A.battleBgNames = ['field', 'forest', 'cave', 'town', 'snow', 'desert', 'castle', 'ruins', 'void'];
  A.battleBg = function (ctx, name, w, h, t) {
    if (!ctx || typeof ctx.drawImage !== 'function') return null;
    w = w || 640;
    h = h || 360;
    t = t || 0;
    const b = getBg(BG[name] ? name : 'field', w, h);
    const th = b.th;
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(b.sky, 0, 0, b.w2 * 2, b.h2 * 2);
    if (th.stars) {
      for (let i = 0; i < 14; i++) {
        const a = Math.sin(t * (1.5 + H(i, 9, 5)) + i * 4);
        if (a < 0.6) continue;
        const x = Math.floor(H(i, 7, 5) * b.w2) * 2;
        const y = Math.floor(H(i, 8, 5) * b.h2 * 0.35) * 2;
        ctx.fillStyle = 'rgba(255,255,255,' + ((a - 0.6) * 2.2).toFixed(2) + ')';
        ctx.fillRect(x, y, 2, 2);
        ctx.fillRect(x - 2, y, 6, 2);
        ctx.fillRect(x, y - 2, 2, 6);
      }
    }
    if (th.sun || th.moon) {
      const s = th.sun || th.moon;
      const sx = s.x * w;
      const sy = s.y * h + Math.sin(t * 0.2) * 2;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.85 + Math.sin(t * 1.3) * 0.15;
      const hg = ctx.createRadialGradient(sx, sy, s.r * 0.5, sx, sy, s.r * 5 * pulse);
      hg.addColorStop(0, A.alpha(s.halo || s.c, 0.55));
      hg.addColorStop(1, A.alpha(s.halo || s.c, 0));
      ctx.fillStyle = hg;
      ctx.fillRect(sx - s.r * 6, sy - s.r * 6, s.r * 12, s.r * 12);
      ctx.restore();
      ctx.fillStyle = s.c;
      for (let yy = -s.r; yy <= s.r; yy += 2) {
        const hw = Math.floor(Math.sqrt(Math.max(0, s.r * s.r - yy * yy)) / 2) * 2;
        ctx.fillRect(Math.round(sx / 2) * 2 - hw, Math.round((sy + yy) / 2) * 2, hw * 2, 2);
      }
      if (th.moon) {
        ctx.fillStyle = A.alpha('#c8d4f0', 0.8);
        ctx.fillRect(Math.round(sx / 2) * 2 - 4, Math.round(sy / 2) * 2 - 2, 4, 4);
        ctx.fillRect(Math.round(sx / 2) * 2 + 2, Math.round(sy / 2) * 2 + 4, 4, 2);
      }
      if (th.sun && th.heat) {
        ctx.fillStyle = A.alpha(th.sky[1][1], 0.5);
        for (let k = 0; k < 4; k++) ctx.fillRect(Math.round(sx / 2) * 2 - s.r, Math.round((sy + 8 + k * 8 + Math.sin(t * 2 + k) * 2) / 2) * 2, s.r * 2, 2);
      }
    }
    if (th.vortex) {
      const cx = w * 0.5;
      const cy = h * 0.26;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let arm = 0; arm < 3; arm++) {
        for (let k = 0; k < 60; k++) {
          const r = 6 + k * 2.6;
          const ang = arm * TAU / 3 + k * 0.16 - t * 0.6;
          const x = cx + Math.cos(ang) * r * 1.7;
          const y = cy + Math.sin(ang) * r * 0.6;
          const a = (1 - k / 60) * 0.5;
          ctx.fillStyle = k % 2 ? 'rgba(255,74,160,' + a.toFixed(3) + ')' : 'rgba(140,60,255,' + a.toFixed(3) + ')';
          const sz = 2 + Math.floor((1 - k / 60) * 4) * 2;
          ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, sz, 2);
        }
      }
      const pg = ctx.createRadialGradient(cx, cy, 2, cx, cy, 70);
      const pu = 0.6 + Math.sin(t * 2.2) * 0.25;
      pg.addColorStop(0, 'rgba(255,220,255,' + pu.toFixed(2) + ')');
      pg.addColorStop(0.3, 'rgba(255,60,160,' + (pu * 0.5).toFixed(2) + ')');
      pg.addColorStop(1, 'rgba(60,0,80,0)');
      ctx.fillStyle = pg;
      ctx.fillRect(cx - 120, cy - 70, 240, 140);
      ctx.restore();
      ctx.fillStyle = '#05020c';
      ctx.fillRect(Math.round(cx / 2) * 2 - 6, Math.round(cy / 2) * 2 - 2, 12, 4);
      ctx.fillRect(Math.round(cx / 2) * 2 - 2, Math.round(cy / 2) * 2 - 6, 4, 12);
    }
    if (th.aurora) drawAurora(ctx, w, h, t, th.aurora, th.auroraStrong, h * (th.auroraStrong ? 0.22 : 0.16));
    if (th.clouds) {
      for (let i = 0; i < 5; i++) {
        const cs = cloudSprite(th.clouds, i);
        const speed = 4 + i * 2;
        const x = ((H(i, 1, 9) * (w + 200) + t * speed) % (w + 200)) - 160;
        const y = h * (0.06 + H(i, 2, 9) * 0.2);
        ctx.globalAlpha = 0.5 + H(i, 3, 9) * 0.35;
        ctx.drawImage(cs, Math.round(x / 2) * 2, Math.round(y / 2) * 2, cs.width * 2, cs.height * 2);
      }
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < b.layers.length; i++) {
      const lay = b.layers[i];
      const sp = lay.L.speed || 0;
      const sway = Math.sin(t * 0.25) * sp * 0.8;
      let ox = (-(t * sp * 0.5) + sway) % b.w2;
      if (ox > 0) ox -= b.w2;
      const oxp = Math.round(ox) * 2;
      ctx.drawImage(lay.c, oxp, 0, b.w2 * 2, b.h2 * 2);
      if (sp) ctx.drawImage(lay.c, oxp + b.w2 * 2, 0, b.w2 * 2, b.h2 * 2);
      if (i === 0 && th.mist) {
        ctx.save();
        ctx.globalAlpha = 0.18 + Math.sin(t * 0.5) * 0.05;
        ctx.fillStyle = th.mist;
        const my = th.layers[1].y * h - 30;
        for (let k = 0; k < 4; k++) ctx.fillRect(0, Math.round((my + k * 8 + Math.sin(t * 0.7 + k) * 3) / 2) * 2, w, 6);
        ctx.restore();
      }
    }
    ctx.drawImage(b.ground, 0, 0, b.w2 * 2, b.h2 * 2);
    const gy = th.ground.y * h;
    if (th.shafts) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const x0 = w * (0.15 + i * 0.22) + Math.sin(t * 0.3 + i) * 10;
        const a = 0.06 + 0.04 * Math.sin(t * 0.8 + i * 1.7);
        ctx.fillStyle = A.alpha(th.shafts, a);
        ctx.beginPath();
        ctx.moveTo(x0, 0);
        ctx.lineTo(x0 + 26, 0);
        ctx.lineTo(x0 + 120, gy + 60);
        ctx.lineTo(x0 + 70, gy + 60);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    if (th.torches) {
      for (let i = 0; i < 4; i++) {
        const tx = Math.round(((i + 1) * w / 4 - 4) / 2) * 2;
        const ty = Math.round(h * 0.22 / 2) * 2;
        const fl = 0.75 + Math.sin(t * 9 + i * 3) * 0.15 + Math.sin(t * 23 + i) * 0.1;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const tg = ctx.createRadialGradient(tx, ty, 2, tx, ty, 60 * fl);
        tg.addColorStop(0, 'rgba(255,190,90,0.55)');
        tg.addColorStop(1, 'rgba(255,90,30,0)');
        ctx.fillStyle = tg;
        ctx.fillRect(tx - 70, ty - 70, 140, 140);
        ctx.restore();
        ctx.fillStyle = '#3a2a3a';
        ctx.fillRect(tx - 2, ty + 2, 6, 10);
        ctx.fillStyle = '#ff7a3d';
        ctx.fillRect(tx - 2, ty - 4 - Math.round(fl * 3) * 2, 6, 8 + Math.round(fl * 3) * 2);
        ctx.fillStyle = '#ffe48a';
        ctx.fillRect(tx, ty - 2 - Math.round(fl * 2) * 2, 2, 6);
      }
    }
    if (th.glowSpots) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const x = w * (0.1 + i * 0.2);
        const y = h * 0.36 + H(i, 1, 2) * 20;
        const a = 0.12 + 0.08 * Math.sin(t * 1.5 + i * 2);
        const g = ctx.createRadialGradient(x, y, 4, x, y, 70);
        g.addColorStop(0, A.alpha(th.glowSpots, a));
        g.addColorStop(1, A.alpha(th.glowSpots, 0));
        ctx.fillStyle = g;
        ctx.fillRect(x - 70, y - 70, 140, 140);
      }
      ctx.restore();
    }
    if (th.drips) {
      for (let i = 0; i < 6; i++) {
        const x = Math.round(H(i, 4, 8) * w / 2) * 2;
        const ph = (t * 0.6 + H(i, 5, 8)) % 1;
        const y = h * 0.12 + ph * ph * h * 0.4;
        ctx.fillStyle = A.alpha('#9fe8ff', 0.8 * (1 - ph * 0.6));
        ctx.fillRect(x, Math.round(y / 2) * 2, 2, 4);
      }
    }
    if (th.ground.style === 'void') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.25 + 0.15 * Math.sin(t * 2.4);
      const vg = ctx.createRadialGradient(w / 2, gy + 70, 10, w / 2, gy + 70, w * 0.5);
      vg.addColorStop(0, 'rgba(255,60,160,' + pulse.toFixed(2) + ')');
      vg.addColorStop(1, 'rgba(80,0,80,0)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, gy, w, h - gy);
      ctx.restore();
    }
    const stage = ctx.createRadialGradient(w / 2, gy + (h - gy) * 0.45, 10, w / 2, gy + (h - gy) * 0.45, w * 0.45);
    stage.addColorStop(0, A.alpha(th.ground.accent, 0.1));
    stage.addColorStop(1, A.alpha(th.ground.accent, 0));
    ctx.fillStyle = stage;
    ctx.fillRect(0, gy, w, h - gy);
    drawParts(ctx, th.parts, w, h, t, gy);
    ctx.drawImage(b.vig, 0, 0);
    ctx.imageSmoothingEnabled = prevSmooth;
    return true;
  };

  const GLYPHS = {
    A: ['..###..', '.##.##.', '##...##', '##...##', '##...##', '#######', '##...##', '##...##', '##...##'],
    U: ['##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '.#####.', '..###..'],
    R: ['######.', '##...##', '##...##', '##...##', '######.', '##.##..', '##..##.', '##...##', '##...##'],
    O: ['..###..', '.##.##.', '##...##', '##...##', '##...##', '##...##', '##...##', '.##.##.', '..###..'],
    D: ['#####..', '##..##.', '##...##', '##...##', '##...##', '##...##', '##...##', '##..##.', '#####..'],
    E: ['#######', '##.....', '##.....', '##.....', '######.', '##.....', '##.....', '##.....', '#######'],
    C: ['..####.', '.##..##', '##.....', '##.....', '##.....', '##.....', '##.....', '.##..##', '..####.'],
    I: ['####', '.##.', '.##.', '.##.', '.##.', '.##.', '.##.', '.##.', '####'],
    N: ['##...##', '###..##', '###..##', '##.#.##', '##.#.##', '##..###', '##..###', '##...##', '##...##'],
    Z: ['#######', '.....##', '....##.', '...##..', '..##...', '.##....', '##.....', '##.....', '#######'],
    S: ['.#####.', '##...##', '##.....', '.##....', '..###..', '....##.', '.....##', '##...##', '.#####.'],
    ' ': ['...', '...', '...', '...', '...', '...', '...', '...', '...']
  };

  const textWidth = function (str, s, gap) {
    let w = 0;
    for (let i = 0; i < str.length; i++) w += ((GLYPHS[str[i]] || GLYPHS[' '])[0].length) * s + (i < str.length - 1 ? gap : 0);
    return w;
  };

  const drawWord = function (p, str, x0, y0, s, gap, stops, bevel) {
    let x = x0;
    const hh = 9 * s;
    for (let i = 0; i < str.length; i++) {
      const g = GLYPHS[str[i]] || GLYPHS[' '];
      const gw = g[0].length;
      const on = function (cx, cy) { return cy >= 0 && cy < 9 && cx >= 0 && cx < gw && g[cy][cx] === '#'; };
      for (let cy = 0; cy < 9; cy++) for (let cx = 0; cx < gw; cx++) {
        if (!on(cx, cy)) continue;
        for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) {
          const py = y0 + cy * s + v;
          const px = x + cx * s + u;
          const tt = (cy * s + v) / hh;
          let si = 0;
          while (si < stops.length - 2 && tt > stops[si + 1][0]) si++;
          const a = stops[si];
          const b = stops[si + 1];
          const local = Math.max(0, Math.min(1, (tt - a[0]) / ((b[0] - a[0]) || 1)));
          const q = Math.floor(local * 4);
          const fr = local * 4 - q;
          let c = A.mix(a[1], b[1], Math.min(1, (q + (fr > A.bayer(px, py) ? 1 : 0)) / 4));
          const bw = Math.max(1, Math.floor(s * bevel));
          if (!on(cx, cy - 1) && v < bw) c = A.mix(c, '#ffffff', 0.55);
          else if (!on(cx - 1, cy) && u < bw) c = A.mix(c, '#ffffff', 0.3);
          else if (!on(cx, cy + 1) && v >= s - bw) c = A.shade(c, -0.45);
          else if (!on(cx + 1, cy) && u >= s - bw) c = A.shade(c, -0.3);
          p.set(px, py, P(c));
        }
      }
      x += gw * s + gap;
    }
  };

  let logoStatic = null;
  const buildLogo = function () {
    const W = 520;
    const Hh = 124;
    const p = A.painter(W, Hh, 1);
    const s1 = 7;
    const g1 = 7;
    const w1 = textWidth('AURORA', s1, g1);
    const y1 = 10;
    drawWord(p, 'AURORA', Math.round((W - w1) / 2), y1, s1, g1, [[0, '#fffbe6'], [0.3, '#ffe07a'], [0.6, '#ffa03d'], [0.85, '#e8506a'], [1, '#a83a7a']], 0.2);
    const s2 = 3;
    const g2 = 5;
    const w2 = textWidth('DE CINZAS', s2, g2);
    const y2 = y1 + 9 * s1 + 14;
    drawWord(p, 'DE CINZAS', Math.round((W - w2) / 2), y2, s2, g2, [[0, '#ffffff'], [0.4, '#d8d0f0'], [0.75, '#9a8fc0'], [1, '#6a5a9a']], 0.25);
    const orn = P('#ffcc4d');
    const ornD = P('#a86a1a');
    const oy = y2 + Math.floor(9 * s2 / 2);
    const lx0 = Math.round((W - w2) / 2) - 70;
    const rx0 = Math.round((W + w2) / 2) + 14;
    for (let x = 0; x < 56; x++) {
      p.set(lx0 + x, oy, x > 8 ? orn : ornD);
      p.set(lx0 + x, oy + 1, ornD);
      p.set(rx0 + x, oy, x < 48 ? orn : ornD);
      p.set(rx0 + x, oy + 1, ornD);
    }
    [lx0 + 56 - 4, rx0 + 4].forEach(function (cx) {
      for (let k = -3; k <= 3; k++) for (let j = -(3 - Math.abs(k)); j <= 3 - Math.abs(k); j++) p.set(cx + j, oy + k, Math.abs(j) + Math.abs(k) === 3 ? ornD : (k < 0 ? P('#fff1a8') : orn));
    });
    p.outline('#3a1240', 0);
    p.outline('#140b26', 0);
    const letters = p.toCanvas();
    const glow = A.makeCanvas(W, Hh);
    glow.ctx.filter = 'blur(6px)';
    glow.ctx.drawImage(A.flash(letters, '#ff9a4a'), 0, 0);
    glow.ctx.filter = 'none';
    const glow2 = A.makeCanvas(W, Hh);
    glow2.ctx.filter = 'blur(10px)';
    glow2.ctx.drawImage(A.flash(letters, '#5ef2c9'), 0, 0);
    glow2.ctx.filter = 'none';
    const shadowC = A.flash(letters, '#0a0414');
    const sparkPts = [];
    const lp = A.painter(W, Hh, 1);
    for (let i = 0; i < 9; i++) {
      const x = Math.round((W - w1) / 2 + H(i, 1, 5) * w1);
      let y = 0;
      const data = letters.getContext('2d').getImageData(x, 0, 1, Hh).data;
      for (let yy = 0; yy < Hh; yy++) if (data[yy * 4 + 3] > 0) { y = yy; break; }
      sparkPts.push([x, y + 3]);
    }
    logoStatic = { W: W, H: Hh, letters: letters, glow: glow.canvas, glow2: glow2.canvas, shadow: shadowC, frame: A.makeCanvas(W, Hh), shine: A.makeCanvas(W, Hh), spark: sparkPts, y2: y2, w2: w2, h2: 9 * s2, lp: lp };
    return logoStatic;
  };

  const logoFrame = function (t) {
    const L = logoStatic || buildLogo();
    const c = L.frame.ctx;
    const W = L.W;
    const Hh = L.H;
    c.clearRect(0, 0, W, Hh);
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let x = 0; x < W; x += 4) {
      const y = 46 + Math.sin(x * 0.014 + t * 0.9) * 14 + Math.sin(x * 0.031 - t * 0.6) * 6;
      const hh = 30 + Math.sin(x * 0.02 + t) * 10;
      const fade = Math.sin((x / W) * Math.PI);
      const a = 0.16 * fade * (0.6 + 0.4 * Math.sin(x * 0.05 + t * 1.6));
      const g = c.createLinearGradient(0, y - hh, 0, y + 6);
      g.addColorStop(0, 'rgba(94,242,201,0)');
      g.addColorStop(0.7, 'rgba(94,242,201,' + a.toFixed(3) + ')');
      g.addColorStop(1, 'rgba(160,120,255,' + (a * 0.9).toFixed(3) + ')');
      c.fillStyle = g;
      c.fillRect(x, Math.round(y - hh), 4, Math.round(hh + 6));
    }
    c.globalAlpha = 0.35 + 0.2 * Math.sin(t * 1.4);
    c.drawImage(L.glow2, 0, 0);
    c.globalAlpha = 0.55 + 0.25 * Math.sin(t * 2.1);
    c.drawImage(L.glow, 0, 0);
    c.restore();
    c.globalAlpha = 0.8;
    c.drawImage(L.shadow, 0, 4);
    c.globalAlpha = 1;
    c.drawImage(L.letters, 0, 0);
    const sh = L.shine.ctx;
    sh.clearRect(0, 0, W, Hh);
    sh.drawImage(L.letters, 0, 0);
    sh.globalCompositeOperation = 'source-in';
    sh.fillStyle = 'rgba(0,0,0,0)';
    sh.clearRect(0, 0, W, Hh);
    sh.globalCompositeOperation = 'source-over';
    const sweep = ((t * 0.4) % 1.8) - 0.4;
    if (sweep > -0.2 && sweep < 1.2) {
      sh.drawImage(L.letters, 0, 0);
      sh.globalCompositeOperation = 'source-atop';
      const sx = sweep * W;
      const g = sh.createLinearGradient(sx - 40, 0, sx + 40, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,240,0.75)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      sh.fillStyle = g;
      sh.save();
      sh.transform(1, 0, -0.5, 1, 30, 0);
      sh.fillRect(sx - 40, 0, 80, Hh);
      sh.restore();
      sh.globalCompositeOperation = 'source-over';
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.drawImage(L.shine.canvas, 0, 0);
      c.restore();
    }
    for (let i = 0; i < L.spark.length; i++) {
      const ph = Math.sin(t * 2.2 + i * 2.7);
      if (ph < 0.4) continue;
      const k = (ph - 0.4) / 0.6;
      const x = L.spark[i][0];
      const y = L.spark[i][1];
      const len = 1 + Math.round(k * 4);
      c.fillStyle = 'rgba(255,255,255,' + k.toFixed(2) + ')';
      c.fillRect(x - len, y, len * 2 + 1, 1);
      c.fillRect(x, y - len, 1, len * 2 + 1);
      c.fillStyle = 'rgba(255,240,180,' + (k * 0.6).toFixed(2) + ')';
      c.fillRect(x - 1, y - 1, 3, 3);
    }
    const ex0 = (W - L.w2) / 2;
    for (let i = 0; i < 26; i++) {
      const r1 = H(i, 1, 41);
      const r2 = H(i, 2, 41);
      const life = 1.8 + r2 * 1.6;
      const ph = ((t + r1 * 7) % life) / life;
      const x = ex0 + r1 * L.w2 + Math.sin(t * 2 + i) * 4 * ph;
      const y = L.y2 + L.h2 - ph * (L.y2 + L.h2 - 4) * (0.5 + r2 * 0.5);
      const a = Math.sin(ph * Math.PI);
      c.fillStyle = i % 3 === 0 ? 'rgba(255,240,200,' + a.toFixed(2) + ')' : i % 3 === 1 ? 'rgba(255,140,60,' + a.toFixed(2) + ')' : 'rgba(190,170,220,' + (a * 0.8).toFixed(2) + ')';
      const s = ph < 0.5 ? 2 : 1;
      c.fillRect(Math.round(x), Math.round(y), s, s);
    }
    return L.frame.canvas;
  };

  A.logo = function (a, b, c, d) {
    if (a && typeof a.drawImage === 'function') {
      const cv = logoFrame(d || 0);
      a.drawImage(cv, Math.round((b || 0) - cv.width / 2), Math.round((c || 0) - cv.height / 2));
      return cv;
    }
    return logoFrame(typeof b === 'number' ? b : 0);
  };
})();
