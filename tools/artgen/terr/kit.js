(function () {
  const A = G.Art, R = A.Retro, I = A.int64;
  const { tone, tone5, lightV, vnoise, dk, outline, fin, toCanvas, shadowEll, OBJ, H } = I;
  const K = window.K = {};
  const SETS = A.tileSetPal64;
  function N(x, y, s, cell) {
    const gx = x / cell, gy = y / cell, x0 = Math.floor(gx), y0 = Math.floor(gy);
    const fx = gx - x0, fy = gy - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const v = (i, j) => A.hash(i, j, s);
    const a = v(x0, y0), b = v(x0 + 1, y0), c = v(x0, y0 + 1), d = v(x0 + 1, y0 + 1);
    return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
  }
  const wob = (x, y, s, amp) => ((N(x, y, s, 26) - 0.5) * 1.3 + (N(x, y, s + 5, 9) - 0.5) * 0.7) * (amp || 8);
  Object.assign(K, { N, wob, R, A, SETS, I });
  K.box = (x, y, x0, y0, x1, y1, r) => {
    r = r || 0; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r;
    const dx = Math.abs(x - cx) - hx, dy = Math.abs(y - cy) - hy;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  };
  K.ell = (x, y, cx, cy, rx, ry) => (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * Math.min(rx, ry);
  K.pline = (x, y, pts, w) => {
    let m = 1e9;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t));
    }
    return m - w / 2;
  };
  K.set = (name, base, over) => { SETS[name] = Object.assign({}, SETS[base], over); return name; };


  const dist = (ins, w, h) => {
    const X = new Float32Array(w * h), Y = new Float32Array(w * h), L = (i) => X[i] * X[i] + Y[i] * Y[i];
    for (let i = 0; i < w * h; i++) X[i] = Y[i] = ins[i] ? 9999 : 0;
    const t = (i, x, y, a, b) => { const u = x + a, v = y + b; if (u < 0 || v < 0 || u >= w || v >= h) return; const j = v * w + u, p = X[j] + Math.abs(a), q = Y[j] + Math.abs(b); if (p * p + q * q < L(i)) { X[i] = p; Y[i] = q; } };
    for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) { const i = y * w + x; t(i, x, y, -1, 0); t(i, x, y, 0, -1); t(i, x, y, -1, -1); t(i, x, y, 1, -1); } for (let x = w - 1; x >= 0; x--) t(y * w + x, x, y, 1, 0); }
    for (let y = h - 1; y >= 0; y--) { for (let x = w - 1; x >= 0; x--) { const i = y * w + x; t(i, x, y, 1, 0); t(i, x, y, 0, 1); t(i, x, y, 1, 1); t(i, x, y, -1, 1); } for (let x = 0; x < w; x++) t(y * w + x, x, y, -1, 0); }
    return (i) => Math.sqrt(L(i));
  };
  const mask = (B, W, H) => { const w = W / 4, h = H / 4, a = new Uint8Array(w * h), b = new Uint8Array(w * h); let n = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = B[(y * 4 + 2) * W + x * 4 + 2] === 1 ? 1 : 0; n += v; a[y * w + x] = v; b[y * w + x] = 1 - v; } return n ? { w, h, a, din: dist(a, w, h), dout: dist(b, w, h) } : null; };

  K.terrain = function (mats, fn, cw, ch) {
    const T = 64, W = cw * T, HH = ch * T, keys = Object.keys(mats), M = new Uint8Array(W * HH), BLK = new Uint8Array(W * HH), tex = {}, L = keys.map((k) => mats[k].lev || 0);
    keys.forEach((k) => { const m = mats[k]; tex[k] = []; if (m.px) return; for (let v = 0; v < (m.vars || 1); v++) tex[k].push(A.tile64Buf(m.ts, m.tile, 0, m.anim ? 0 : v)); });
    for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) M[y * W + x] = keys.indexOf(fn(x, y));
    const ix = (x, y) => M[Math.max(0, Math.min(HH - 1, y)) * W + Math.max(0, Math.min(W - 1, x))];
    const mc = A.makeCanvas(W, HH), img = mc.ctx.createImageData(W, HH), D = img.data, cache = {};
    const put = (o, c) => { let q = cache[c]; if (!q) q = cache[c] = A.rgb(c); D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; D[o + 3] = 255; };
    const putA = (o, c, a) => { const q = A.rgb(c); D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; D[o + 3] = Math.round(a * 255); };
    const last = []; for (let l = 0; l < 8; l++) last.push(new Int32Array(W).fill(-9999));
    const noise = (s, cell, q) => { const g = new Float32Array(Math.ceil(W / q) * Math.ceil(HH / q)), gw = Math.ceil(W / q); for (let y = 0; y < Math.ceil(HH / q); y++) for (let x = 0; x < gw; x++) g[y * gw + x] = N(x * q, y * q, s, cell); return (x, y) => g[Math.floor(y / q) * gw + Math.floor(x / q)]; };
    const b1 = noise(900, 150, 8), b2 = noise(901, 60, 4);
    for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) {
      const i = M[y * W + x], k = keys[i], m = mats[k], lv = L[i] + 2, o = (y * W + x) * 4;
      for (let l = 0; l < 8; l++) if (lv >= l) last[l][x] = y;
      const tx = x >> 6, ty = y >> 6, h = A.hash(tx, ty, 77), list = tex[k], vi = m.anim ? 0 : h < 0.45 ? 0 : Math.floor(h * 97) % (list.length || 1);
      let c = m.px ? m.px(x, y) : list[vi].get(x & 63, y & 63) || '#000000', keep = true;
      if (m.liquid) BLK[y * W + x] = 1;
      const big = b1(x, y) * 0.65 + b2(x, y) * 0.35;
      if (!m.liquid) c = big > 0.6 ? A.mix(c, m.hi || '#fff0c0', Math.min(0.1, (big - 0.6) * 0.8)) : big < 0.42 ? A.mix(c, '#22151e', Math.min(m.dark || 0.07, (0.42 - big) * 0.5)) : c;
      const up = last[lv + 1] ? last[lv + 1][x] : -9999, d = y - up, um = up >= 0 ? mats[keys[M[up * W + x]]] : null;
      const dl = um ? (um.lev || 0) - (m.lev || 0) : 0, bh = um ? (m.liquid ? (m.bankH || 24) + (m.raso ? 0 : Math.max(0, um.lev || 0) * 60) : dl * 60) : 0;
      if (um && d <= bh) {
        BLK[y * W + x] = 2; const p = um.bank || m.bank, t = d / bh;
        if (typeof um.wall === 'function') c = um.wall(x, d, bh, p);
        else if (um.wall === 'stone' && d > 7) c = A.mix(wallPx('stone', p, x, d, 1, 1, null, 6), '#22151e', 0.1 + t * 0.3);
        else if (um.wall === 'stone') c = d === 1 ? p[4] : d < 5 ? p[3] : d === 7 ? p[0] : p[2];
        else { const n = N(x, y * 0.4, 31, 5); c = d === 1 ? p[4] : d === 2 ? p[3] : tone(p, 0.5 - t * 1.5 + (n - 0.5) * 1.3); }
        if (um.moss && t > 0.5 && N(x, y, 44, 9) > 0.62) c = N(x, y, 45, 3) > 0.5 ? '#4e6a3c' : '#3a5234';
        if (d >= bh - 1) c = p[0];
      } else if (m.liquid) {
        if (um && d <= bh + 1) c = dk(m.bank[0], 0.35);
        else if (um && d < bh + 16 && !m.solidpx) { keep = false; putA(o, '#08101c', 0.46 * (1 - (d - bh) / 16)); }
        else { let near = 0; for (let q = 1; q <= 3; q++) if (!near && (!mats[keys[ix(x - q, y)]].liquid || !mats[keys[ix(x + q, y)]].liquid || !mats[keys[ix(x, y + q)]].liquid)) near = q; if (near === 1) c = dk(m.bank[1], 0.3); else keep = !!m.solidpx; }
      } else {
        if (um && d < bh + 12) c = A.mix(c, '#22151e', 0.36 * (1 - (d - bh) / 12));
        const lvl = m.lev || 0, el = (a, b) => L[ix(a, b)];
        let side = 0; for (let q = 1; q <= 14; q += 2) if (!side && el(x - q, y) > lvl) side = q;
        if (side) c = side < 2 ? dk(c, 0.5) : A.mix(c, '#22151e', 0.4 * (1 - side / 15));
        if (el(x + 1, y) > lvl) c = dk(c, 0.45);
        if (el(x, y + 1) < lvl || el(x + 1, y) < lvl || el(x - 1, y) < lvl || el(x, y - 1) < lvl) c = A.mix(c, m.bank ? m.bank[4] : '#ffffff', 0.5);
        else if (m.edge) { let e = 9; for (let q = 1; q <= 4 && e > q; q++) if (ix(x, y - q) !== i || ix(x - q, y) !== i || ix(x + q, y) !== i || ix(x, y + q) !== i) e = q; if (e === 1) c = m.edge[0]; else if (e === 2) c = A.mix(c, m.edge[0], 0.4); else if (e === 3) c = A.mix(c, m.edge[1], 0.5); }
      }
      if (keep) put(o, c);
    }
    mc.ctx.putImageData(img, 0, 0);
    const share = (cx, cy, v) => { let n = 0; for (let y = 4; y < T; y += 8) for (let x = 4; x < T; x += 8) if (BLK[(cy * T + y) * W + cx * T + x] === v) n++; return n / 64; };
    const cells = []; for (let y = 0; y < ch; y++) { const r = []; for (let x = 0; x < cw; x++) { const a = share(x, y, 1), b = share(x, y, 2), k = mats[keys[ix(x * T + 32, y * T + 40)]]; r.push(a + b > 0.42 ? (a >= b ? 'W' : 'w') : k.ch || '.'); } cells.push(r); }
    const lvl = cells.map((r, y) => r.map((c, x) => L[ix(x * T + 32, y * T + 32)]));
    return { canvas: mc.canvas, cells, lvl, mask: mask(BLK, W, HH) };
  };

  K.map = function (cw, ch, mats, fn) {
    const g = K.terrain(mats, fn, cw, ch), items = [], lights = [], C = g.cells, T = 64;
    const S = {
      cells: C, items, lights, cw, ch, warps: [], spins: [], fx: [], quedas: [], barcos: [], bichos: [], veus: [], tag: '', mask: g.mask, stair: {}, lvl: g.lvl,
      seal() { const ok = (x, y) => y >= 0 && x >= 0 && y < ch && x < cw && '.,='.includes(C[y][x]), hit = []; for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (ok(x, y) && !S.stair[x + '_' + y]) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + d[0], b = y + d[1]; if (ok(a, b) && !S.stair[a + '_' + b] && g.lvl[b][a] < g.lvl[y][x]) hit.push([x, y]); } hit.forEach((q) => { C[q[1]][q[0]] = 'x'; }); },
      wood(fn, trees, fill) { for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { if (!'.,'.includes(C[y][x]) || !fn(x, y)) continue; const h = A.hash(x, y, 191); if ((x + y) % 2 === 0) { const t = trees[Math.floor(h * trees.length)]; if (typeof t === 'function') { t(S, x, y); S.cell(x, y, '#'); } else S.tall(t[0], 'tree', x, y, t[1]); } else { if (h < 0.5 && fill) S.obj(fill, 'bush', x, y, 0, null); S.cell(x, y, '#'); } } },
      spin(b, x, y, z, v) { fin(b); S.spins.push({ c: toCanvas(b), x: Math.round(x), y: Math.round(y), z: Math.round(z), v }); },
      plume(x, y, k, z) { S.fx.push([Math.round(x), Math.round(y), k || 'smoke', Math.round(z || y + 200)]); },
      cell(x, y, c) { if (x % 1 || y % 1) return; if (y >= 0 && y < ch && x >= 0 && x < cw) C[y][x] = c; },
      block(x0, y0, x1, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) S.cell(x, y, c || 'w'); },
      put(b, x, y, foot, z) { if (S.filt) S.filt(b); fin(b); items.push({ c: toCanvas(b), x: Math.round(x), y: Math.round(y), z: Math.round(z === undefined ? y + (foot === undefined ? b.h : foot) : z), a: S.tag }); },
      tall(ts, n, x, y, v, c) { if (n === 'tree') S.tag = 'copa'; if (n === 'crystal') S.tag = 'cristal'; S.put(A.tall64Buf(ts, n, v | 0, 0), x * T + 32 - 64, y * T + 58 - 154, 154); S.tag = ''; S.cell(x, y, c || (n === 'tree' ? '#' : 'p')); if (n === 'lamp') S.light(x * T + 32, y * T - 58, 'lamp'); },
      obj(ts, n, x, y, f, c) { if (n === 'flowers' || n === 'bush') S.tag = 'planta'; S.put(A.tile64Buf(ts, n, f | 0, 0), x * T, y * T, 58); S.tag = ''; if (c !== null) S.cell(x, y, c || 'x'); },
      nomes: {},
      viva(n) { if (S.nomes[n]) return; const b = K.pecaViva(n); fin(b); S.nomes[n] = { c: toCanvas(b), ax: Math.round(b.ax), ay: Math.round(b.ay) }; },
      brilho(x, y, k, r) { lights.push([Math.round(x), Math.round(y), k, Math.round(r)]); },
      light(x, y, k) { lights.push([Math.round(x), Math.round(y), k || 'lamp']); },
      dec(b, x, y) { fin(b); g.canvas.getContext('2d').drawImage(toCanvas(b), Math.round(x), Math.round(y)); },
      foot(b, x, y, z) { S.put(b, x * T + 32 - b.w / 2, y * T + 60 - b.h, b.h, z); }
    };
    S.ground = g.canvas;
    return S;
  };
  K.solidUnder = function (S, x0, x1, top, base, c) { const T = 64; for (let y = Math.floor((top + 60) / T); y <= Math.floor((base - 4) / T); y++) for (let x = Math.floor((x0 + 20) / T); x <= Math.floor((x1 - 20) / T); x++) S.cell(x, y, c || 'R'); };
  const WOOD = SETS.town.wood, DW = SETS.town.darkwood;
  K.window = function (b, x, y, w, h, o) {
    o = o || {}; const f = o.frame || DW, lit = o.lit, g = lit ? ['#b06a2a', '#e8a040', '#ffd070', '#fff0b0'] : (o.glass || ['#2a3a4c', '#3c5468', '#577890', '#86a6b6']);
    b.rect(x - 3, y - 3, w + 6, h + 6, f[1]); b.hline(x - 3, x + w + 2, y - 3, f[3]);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b.set(x + i, y + j, (i + j) % 17 < 4 && !lit ? g[3] : j < h * 0.35 ? g[1] : g[2]);
    if (lit) b.rect(x + 3, y + 3, w - 6, h - 6, g[3]);
    if (o.arch) { for (let j = 0; j < 8; j++) for (let i = 0; i < w; i++) if (Math.hypot(i - w / 2 + 0.5, (8 - j) * w / 16) > w / 2) b.set(x + i, y + j, f[1]); }
    b.vline(x + (w >> 1), y, y + h - 1, f[1]); b.hline(x, x + w - 1, y + (h >> 1), f[1]);
    b.rect(x - 5, y + h + 3, w + 10, 3, f[2]); b.hline(x - 5, x + w + 4, y + h + 3, f[4]);
    if (o.shut) for (const s of [-1, 1]) { const sx = s < 0 ? x - 14 : x + w + 3; b.rect(sx, y - 2, 11, h + 4, o.shut[2]); b.vline(sx, y - 2, y + h + 1, o.shut[3]); b.vline(sx + 10, y - 2, y + h + 1, o.shut[0]); for (let j = 1; j < h; j += 5) b.hline(sx + 2, sx + 8, y + j, o.shut[1]); }
    if (o.box) { b.rect(x - 4, y + h + 6, w + 8, 6, WOOD[2]); b.hline(x - 4, x + w + 3, y + h + 6, WOOD[4]); for (let i = 0; i < w + 6; i += 3) { b.rect(x - 3 + i, y + h + 1 + (i % 2) * 2, 3, 4, ['#5a7a40', '#76964e'][i % 2]); b.rect(x - 3 + i, y + h + (i * 7) % 4, 3, 3, o.box[(i / 3 | 0) % o.box.length]); } }
  };
  K.door = function (b, x, y, w, h, o) {
    o = o || {}; const p = o.pal || WOOD;
    b.rect(x - 4, y - 4, w + 8, h + 4, o.frame || DW[1]);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const r = w / 2, top = j < r && Math.hypot(i - r + 0.5, r - j) > r;
      if (o.arch !== false && top) { b.set(x + i, y + j, o.frame || DW[1]); continue; }
      const k = i % 9; b.set(x + i, y + j, k === 0 ? p[0] : k === 1 ? p[3] : p[2]);
    }
    b.hline(x, x + w - 1, y + Math.round(h * 0.45), '#8a8a92'); b.hline(x, x + w - 1, y + Math.round(h * 0.45) + 1, '#4a4a54');
    b.hline(x, x + w - 1, y + h - 9, '#8a8a92'); b.rect(x + w - 8, y + (h * 0.62 | 0), 3, 3, '#e0b860');
  };
  function wallPx(kind, p, x, y, w, h, wd, seed) {
    if (kind === 'plank') { const r = y % 11, off = (Math.floor(y / 11) * 37) % 60; if (r === 10) return p[0]; if ((x + off) % 60 === 0) return p[0]; if (r === 0) return p[3]; return ((x * 5 + y * 3) % 31 === 0) ? p[1] : p[2]; }
    if (kind === 'vplank') { const r = x % 12; if (r === 11) return p[0]; if (r === 0) return p[3]; return N(x, y * 0.2, seed, 3) > 0.72 ? p[1] : p[2]; }
    if (kind === 'stone') { const r = Math.floor(y / 12), xx = x + (r % 2) * 11 + Math.floor(A.hash(r, 0, seed) * 5), id = Math.floor(xx / 22), t = A.hash(r, id, seed + 2); const c = t < 0.3 ? p[1] : t > 0.75 ? p[3] : p[2]; if (y % 12 === 11 || xx % 22 === 21) return dk(p[0], 0.2); if (y % 12 === 0 || xx % 22 === 0) return p[4]; return c; }
    const n = N(x, y, seed, 14) * 0.6 + N(x, y, seed + 1, 5) * 0.4; let c = n < 0.34 ? p[2] : n > 0.7 ? p[4] : p[3]; if (y < 12) c = p[1]; else if (y < 16) c = p[2]; if (y > h - 10 && n < 0.5) c = p[1]; return c;
  }
  K.roofPx = function (kind, r, x, v, len, seed, X) {
    if (kind === 'thatch') { const row = Math.floor(v / 15), vv = v % 15; const n = N(x, v * 0.12, seed + row, 2.2); let c = n < 0.35 ? r[1] : n > 0.68 ? r[3] : r[2]; if (vv > 12 - (N(x, row, seed, 4) * 4)) c = r[0]; else if (vv < 2) c = r[4]; return c; }
    const rh = kind === 'slate' ? 8 : 9, pw = kind === 'tile' ? 10 : 14; const row = Math.floor(v / rh), vv = v % rh, xx = x + (row % 2) * (pw >> 1) + 1000, id = Math.floor(xx / pw), t = A.hash(row, id, seed);
    let c = t < 0.22 ? r[1] : t > 0.8 ? r[3] : r[2];
    if (kind === 'tile') { const q = xx % pw; c = q < 2 ? r[1] : q < 5 ? r[4] : q < 8 ? r[2] : r[1]; if (vv === rh - 1) c = r[0]; return c; }
    if (vv === rh - 1) c = r[0]; else if (vv === 0) c = A.mix(c, r[4], 0.55); if (xx % pw === 0 && vv > 1) c = r[0];
    return c;
  };
  K.house = function (o) {
    const mx = o.curl ? 46 : 26, D = o.curl ? 0 : o.side === undefined ? 30 : o.side, st = o.stilts || 0, top = 24 + (o.chimney ? 14 : 0) + (o.curl ? 20 : 0);
    const w = o.w, h = o.h, rh = o.rh, bw = mx * 2 + w + D + 10, bh = top + rh + h + st + 14, b = R.buf(bw, bh);
    const x0 = mx, x1 = mx + w, yE = top + rh, yB = yE + h, seed = o.seed || 1, P = o.wallP, rp = o.roofP, wd = o.beams || DW, sk = Math.round(D * 0.42);
    if (!st) { shadowEll(b, x0 + w / 2 + D / 2 + 6, yB - 2, w / 2 + D / 2 + 12, 11, '58'); }
    if (st) for (let i = 0; i <= Math.round(w / 46); i++) { const px = x0 + 4 + i * (w - 12) / Math.round(w / 46); b.rect(px, yB - 4, 7, st + 8, DW[2]); b.vline(px, yB, yB + st + 3, DW[4]); b.vline(px + 6, yB, yB + st + 3, DW[0]); }
    for (let i = 0; i < D; i++) { const s = Math.round(i / D * sk); for (let y = yE - 6; y < yB; y++) { const c = wallPx(o.wall, P, i + 7, y - yE + 6, w, h, wd, seed + 9); b.set(x1 + i, y - s, A.mix(c, '#22151e', 0.34)); } if (o.wall === 'plaster' && (i < 4 || i > D - 5)) for (let y = yE - 6; y < yB; y++) b.set(x1 + i, y - s, i < 4 ? wd[1] : wd[0]); if (o.found !== false) for (let q = 0; q < 9; q++) b.set(x1 + i, yB - 1 - q - s, q === 8 ? '#6a6670' : '#46424c'); }
    for (let y = yE - 4; y < yB; y++) for (let x = x0; x < x1; x++) b.set(x, y, wallPx(o.wall, P, x - x0, y - yE + 4, w, h, wd, seed));
    if (o.wall === 'plaster') {
      const posts = o.posts || Math.max(2, Math.round(w / 64)); const fl = o.floors || 1;
      for (let i = 0; i <= posts; i++) { const px = Math.min(x1 - 6, Math.round(x0 + i * (w - 6) / posts)); b.rect(px, yE - 4, 6, h + 4, wd[2]); b.vline(px, yE - 4, yB - 1, wd[3]); b.vline(px + 5, yE - 4, yB - 1, wd[0]); }
      for (let f = 1; f < fl; f++) { const y = yE + Math.round(h * f / fl); b.rect(x0, y - 4, w, 7, wd[2]); b.hline(x0, x1 - 1, y - 4, wd[4]); b.hline(x0, x1 - 1, y + 2, wd[0]); }
      if (o.brace !== false) for (let i = 0; i < posts; i++) { if ((i + seed) % 2) continue; const px = x0 + i * (w - 6) / posts + 8, y = yB - 14; for (let k = 0; k < 5; k++) b.line(px + k, y, px + 18 + k, y - 34, k === 0 ? wd[3] : k === 4 ? wd[0] : wd[2]); }
    } else { for (const px of [x0, x1 - 6]) { b.rect(px, yE - 4, 6, h + 4, o.wall === 'stone' ? P[3] : wd[2]); b.vline(px, yE - 4, yB - 1, o.wall === 'stone' ? P[4] : wd[4]); b.vline(px + 5, yE - 4, yB - 1, o.wall === 'stone' ? P[0] : wd[0]); } }
    if (o.found !== false) for (let q = 0; q < 9; q++) for (let x = x0 - 2; x < x1 + 1; x++) b.set(x, yB - 1 - q, q === 8 ? '#a8a4a8' : (x + (q > 4 ? 6 : 0)) % 13 === 0 || q === 4 ? '#4a4650' : '#807c84');
    if (st || o.deck) { const dy = yB; b.rect(x0 - 14, dy - 2, w + D + 20, 9, WOOD[2]); b.hline(x0 - 14, x1 + D + 5, dy - 2, WOOD[4]); b.hline(x0 - 14, x1 + D + 5, dy + 6, WOOD[0]); for (let x = x0 - 12; x < x1 + D + 4; x += 12) b.vline(x, dy - 1, dy + 5, WOOD[0]); }
    (o.wins || []).forEach((q) => K.window(b, x0 + q[0], yE + q[1], q[2] || 26, q[3] || 28, Object.assign({}, o.winO, q[4])));
    if (o.door !== undefined) K.door(b, x0 + o.door, yB - (o.dh || 60) - (o.found === false ? 0 : 0), o.dw || 32, o.dh || 60, o.doorO);
    if (o.extra) o.extra(b, { x0, x1, yE, yB, top });
    for (let y = yE + 6; y < yE + 14; y++) for (let x = x0; x < x1; x++) { const c = b.get(x, y); if (c && c.length === 7) b.set(x, y, A.mix(c, '#22151e', 0.34 - (y - yE - 6) * 0.03)); }
    const ex = x1 + 8, ry = top, ap = [ex + D - 6, yE - sk + 2];
    if (!o.curl) b.poly([ex - 4, ry + 4, ex + D - 4, yE - sk + 4, ex - 4, yE + 8], null, (x, y) => A.mix(wallPx(o.wall, P, x, y, w, h, wd, seed + 5), '#22151e', 0.38));
    const xl = x0 - 12, xr = x1 + 8, len = yE + 8 - ry;
    if (o.curl) K.telhadoCurvo(b, o, x0 - 14, x1 + 14, ry, yE, rp);
    else {
    for (let y = ry; y < yE + 8; y++) for (let x = xl; x < xr; x++) {
      const v = y - ry, t = v / len; let yy = y;
      let c = K.roofPx(o.roof || 'shingle', rp, x - xl, v, len, seed, 0);
      if (t < 0.25) c = A.mix(c, rp[4], 0.16 * (1 - t * 4)); if (t > 0.8) c = A.mix(c, rp[0], 0.22);
      if (y >= yE + 5) c = o.roof === 'thatch' ? rp[0] : y === yE + 5 ? rp[4] : rp[0];
      b.set(x, yy, c);
    }
    for (let k = 0; k < 6; k++) { b.line(ex - 2 + k, ry + 2, ex + D - 6 + k, yE - sk + 4, k === 0 ? wd[4] : k === 5 ? wd[0] : wd[2]); }
    for (let k = 0; k < 6; k++) for (let x = xl - 2; x < xr + 4; x++) b.set(x, ry - 3 + k, o.roof === 'thatch' ? (k < 2 ? rp[4] : x % 14 < 2 ? rp[0] : rp[3]) : k === 0 ? rp[4] : k === 5 ? rp[0] : x % 16 === 0 ? rp[1] : rp[3]);
    }
    if (o.chimney) { const cx = x0 + o.chimney; b.rect(cx, ry - 26, 18, 44, '#6e6a72'); for (let y = 0; y < 44; y++) for (let x = 0; x < 18; x++) b.set(cx + x, ry - 26 + y, wallPx('stone', SETS.town.stone, x, y, 1, 1, wd, 4)); b.rect(cx - 2, ry - 30, 22, 6, '#958f92'); b.hline(cx - 2, cx + 19, ry - 30, '#c1bbbb'); b.hline(cx - 2, cx + 19, ry - 25, '#45424a'); b.rect(cx + 3, ry - 29, 12, 2, '#1c1022'); b.vline(cx + 17, ry - 24, ry + 17, '#45424a'); }
    if (o.after) o.after(b, { x0, x1, yE, yB, top, ry });
    outline(b, 0.6);
    b.footY = yB + st; b.mx = mx; b.ax = x0 + w / 2;
    return b;
  };
  K.putHouse = (S, o, x, y) => { const b = K.house(o); S.put(b, x - b.mx, y - b.footY, b.footY); const yb = y - (o.stilts || 0), dx = o.door === undefined || !o.to ? -1 : Math.floor((x + o.door + (o.dw || 32) / 2) / 64), dy = Math.floor((yb - 4) / 64); K.solidUnder(S, x, x + o.w + (o.side || 30) * 0.6, yb - o.h - o.rh, yb); if (dx >= 0) { S.cell(dx, dy, 'D'); S.warps.push({ x: dx, y: dy, to: o.to }); } return b; };
  K.lantern = function (b, x, y, col, s) { s = s || 1; const p = col || ['#8a2a20', '#c8442c', '#f0803c', '#ffd070']; b.vline(x, y - 7, y, '#2a1c1a'); b.rect(x - 4, y, 9, 2, '#3a2a24'); b.ellipse(x + 0.5, y + 10, 8 * s, 9 * s, null, (nx, ny, d) => d < 0.25 ? '#fff4c8' : d < 0.6 ? p[3] : nx > 0.4 ? p[1] : p[2]); for (let q = -5; q < 7; q += 4) b.hline(x - 5, x + 6, y + 10 + q, p[2]); b.rect(x - 3, y + 18, 8, 2, '#3a2a24'); b.vline(x, y + 20, y + 25, p[1]); };
  K.string = function (S, x0, y0, x1, y1, sag, n, cols, kind) {
    const mnx = Math.min(x0, x1) - 14, mny = Math.min(y0, y1) - 6, b = R.buf(Math.ceil(Math.abs(x1 - x0)) + 28, Math.ceil(Math.abs(y1 - y0)) + sag + 50);
    const P = (t) => [x0 + (x1 - x0) * t - mnx, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t) - mny];
    for (let i = 0; i < 160; i++) { const a = P(i / 160), c = P((i + 1) / 160); b.line(a[0], a[1], c[0], c[1], '#3a2820'); }
    for (let i = 1; i <= n; i++) { const q = P(i / (n + 1)), c = cols[i % cols.length], x = Math.round(q[0]), y = Math.round(q[1]);
      if (kind === 'lamp') { K.lantern(b, x, y + 5, c); if (i % 2) S.light(x + mnx, y + mny + 14, 'cordao'); }
      else { b.poly([x - 8, y, x + 9, y, x, y + 17], null, (px, py, u) => u < 0.4 ? A.mix(c, '#ffffff', 0.25) : u > 0.7 ? A.mix(c, '#22151e', 0.25) : c); } }
    outline(b, 0.5); S.put(b, mnx, mny, 0, Math.max(y0, y1) + 170);
  };
  K.dock = function (S, x0, y0, x1, y1, posts) {
    const w = x1 - x0, h = y1 - y0, hor = w > h, b = R.buf(w + 4, h + 34), p = WOOD;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = hor ? x : y, o = hor ? y : x, id = Math.floor(a / 13), q = a % 13, t = A.hash(id, x0, 5); let c = t < 0.3 ? p[1] : t > 0.75 ? p[3] : p[2]; if (q === 12) c = p[0]; else if (q === 0) c = p[4]; if ((o === 4 || o === (hor ? h : w) - 5) && q === 6) c = '#3a3a44'; if (N(x, y, 8, 3) > 0.8) c = A.mix(c, p[0], 0.4); b.set(x + 2, y, c); }
    for (let x = 0; x < w; x++) { b.rect(x + 2, h, 1, 7, p[1]); b.set(x + 2, h, p[3]); b.set(x + 2, h + 6, p[0]); }
    if (posts !== false) for (let x = 6; x < w - 6; x += Math.max(40, Math.min(64, w - 18))) { b.rect(x, h + 4, 7, 22, DW[2]); b.vline(x, h + 6, h + 25, DW[4]); b.vline(x + 6, h + 6, h + 25, DW[0]); }
    outline(b, 0.6); S.dec(b, x0 - 2, y0);
  };
  K.reeds = function (S, x, y, n, pal, seed) { const b = R.buf(n * 7 + 20, 60), p = pal || ['#2c4030', '#3e5a3c', '#5c7c48', '#86a25c']; for (let i = 0; i < n * 2; i++) { const rx = 8 + H(i, 1, seed) * n * 7, hh = 22 + H(i, 2, seed) * 26, ln = (H(i, 3, seed) - 0.5) * 12; for (let k = 0; k < hh; k++) { const t = k / hh; b.set(rx + ln * t * t, 58 - k, p[t > 0.7 ? 3 : t > 0.3 ? 2 : 1]); if (t < 0.6) b.set(rx + ln * t * t + 1, 58 - k, p[1]); } if (i % 3 === 0) { const tx = rx + ln, ty = 58 - hh; b.rect(tx - 1, ty - 8, 4, 10, '#6a4428'); b.vline(tx - 1, ty - 8, ty + 1, '#96683c'); } } outline(b, 0.5); S.put(b, x, y - 58, 58); };
  K.lily = function (S, x, y, r, fl) { const b = R.buf(r * 2 + 8, r + 14), p = ['#24482c', '#3a6838', '#54884a', '#78a85c']; b.ellipse(r + 4, r / 2 + 6, r, r * 0.52, null, (nx, ny, d) => { const a = Math.atan2(ny, nx); if (a > -0.9 && a < -0.5) return null; return d > 0.86 ? p[1] : Math.abs(Math.sin(a * 4)) < 0.12 ? p[1] : ny < -0.2 ? p[3] : p[2]; }); outline(b, 0.4); if (fl) { const c = ['#c86a90', '#eca0b8', '#fad4dc']; for (const q of [[-6, 0], [6, 0], [-3, -4], [3, -4], [0, 1]]) b.ellipse(r + 4 + q[0], r / 2 + 2 + q[1], 4, 5, null, (nx, ny) => ny > 0.3 ? c[0] : nx < 0 ? c[2] : c[1]); b.rect(r + 3, r / 2, 3, 2, '#ffe080'); } S.dec(b, x - r, y - r / 2); };
  K.deadTree = function (S, x, y, s, seed, pal, moss) {
    const b = R.buf(260, 260), p = pal || ['#2a2220', '#40342e', '#5a4a3e', '#78644e', '#96806a'];
    const br = (x, y, a, l, w, d) => { let px = x, py = y; for (let i = 0; i < l; i++) { a += (H(i, d * 7 + (l | 0), seed) - 0.5) * 0.16; px += Math.cos(a); py += Math.sin(a); const ww = Math.max(1, w * (1 - i / l * 0.55)); for (let k = -ww; k <= ww; k++) b.set(px + k, py, tone(p, -k / ww * 1.1 + 0.05 - (N(px + k, py, seed, 4) - 0.5) * 0.6)); } if (d > 0) { const n = 2 + (H(d, l | 0, seed) > 0.5 ? 1 : 0); for (let i = 0; i < n; i++) br(px, py, a + (i - (n - 1) / 2) * 0.8 + (H(i, d, seed + 3) - 0.5) * 0.4, l * 0.68, w * 0.55, d - 1); } else if (moss) for (let i = 0; i < 3; i++) for (let k = 0; k < 12 + H(i, px | 0, seed) * 22; k++) b.set(px + i * 3 - 3 + Math.sin(k * 0.4), py + k, k % 3 ? moss[1] : moss[2]); };
    shadowEll(b, 134, 250, 34, 9, '50');
    for (const r of [-1, 1, 0.3]) for (let i = 0; i < 24; i++) b.rect(130 + r * i, 236 + i * 0.6 * Math.abs(r), 5, 6 - i / 6, p[r < 0 ? 2 : 1]);
    br(130, 250, -Math.PI / 2, 62 * s, 10 * s, 3); outline(b, 0.6); S.put(b, x - 130, y - 250, 250);
  };
  K.canopyTree = function (S, x, y, pal, wood, seed, sc) {
    const w = Math.round(190 * sc), h = Math.round(210 * sc), b = R.buf(w, h), cx = w / 2; shadowEll(b, cx + 5, h - 8, 48 * sc, 11 * sc, '50');
    const p = wood; for (let yy = Math.round(h * 0.4); yy < h - 6; yy++) { const t = (yy - h * 0.4) / (h * 0.6), hw = (9 + 13 * t * t * t) * sc; const ox = Math.sin(t * 2.4 + seed) * 9 * sc; for (let k = -hw; k <= hw; k++) b.set(cx + ox + k, yy, tone(p, -k / hw * 1.1 + 0.1 + (N(k, yy * 0.4, seed, 3) - 0.5) * 0.7)); }
    for (const s of [-1, 1]) for (let k = 0; k < 7 * sc; k++) b.line(cx + k - 3, h * 0.62, cx + s * 44 * sc + k, h * 0.4, p[k < 2 ? 3 : 1]);
    const bl = []; for (let i = 0; i < 15; i++) { const a = H(i, 1, seed) * 6.28, r = Math.sqrt(H(i, 2, seed)); bl.push([cx + Math.cos(a) * r * 62 * sc, h * 0.32 + Math.sin(a) * r * 42 * sc, (20 + H(i, 3, seed) * 12) * sc, (17 + H(i, 4, seed) * 9) * sc]); }
    bl.sort((a, c) => a[1] - c[1]).reverse(); bl.forEach((t, i) => b.ellipse(t[0], t[1], t[2], t[3], null, (nx, ny, d, X, Y) => { let v = lightV(nx, ny) * 0.85 + (h * 0.32 - t[1]) / (60 * sc) * 0.35 - d * 0.2 + (N(X, Y, seed + i, 6) * 0.6 + N(X, Y, seed + 50, 3) * 0.4 - 0.5) * 1.05; return v > 0.95 ? pal[4] : tone(pal, v); }));
    outline(b, 0.55); S.put(b, x - cx, y - h + 8, h - 8);
  };
  K.rockPile = function (S, x, y, w, h, pal, seed, glow) {
    const b = R.buf(w + 20, h + 20); shadowEll(b, w / 2 + 14, h + 8, w / 2 + 2, 8, '58');
    for (let i = 0; i < 7; i++) { const t = i / 6, rx = w * (0.18 + H(i, 1, seed) * 0.14), ry = h * (0.55 - Math.abs(t - 0.5) * 0.6) * (0.8 + H(i, 2, seed) * 0.4), cx = 10 + rx + t * (w - rx * 2), cy = h + 8 - ry; const pts = []; for (let a = 0; a < 9; a++) { const an = a / 9 * 6.28, r = 0.82 + H(a, i, seed + 4) * 0.25; pts.push(cx + Math.cos(an) * rx * r, cy + Math.sin(an) * ry * r); } b.poly(pts, null, (X, Y) => { const nx = (X - cx) / rx, ny = (Y - cy) / ry; let v = lightV(nx, ny) + (Math.floor(N(X, Y, seed + i, 9) * 4) / 4 - 0.4) * 0.8; if (glow && Math.abs(N(X, Y, seed + 40, 14) - 0.5) < 0.025) return glow[(X + Y) % 3 ? 1 : 2]; return tone5(pal, v); }); }
    outline(b, 0.6); S.put(b, x - w / 2 - 10, y - h - 8, h + 8);
  };
  K.tileFront = K.wallPx = wallPx;
})();
