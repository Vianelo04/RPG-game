(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const R = A.Retro;

  const W = 320;
  const H = 180;
  const HOR = 112;
  const TAU = Math.PI * 2;

  function per(x, k, ph) { return Math.sin((x / W) * TAU * k + (ph || 0)); }

  function skyBands(b, cols, y0, y1) {
    const n = cols.length;
    for (let y = y0; y < y1; y++) {
      const t = (y - y0) / Math.max(1, y1 - y0) * (n - 1);
      const i = Math.min(n - 2, Math.floor(t));
      const f = t - i;
      for (let x = 0; x < W; x++) {
        const k = Math.max(0, Math.min(1, (f - 0.35) * 3.3));
        b.set(x, y, A.bayer(x, y) < k ? cols[i + 1] : cols[i]);
      }
    }
  }

  function stars(b, n, yMax, col, seed) {
    for (let i = 0; i < n; i++) {
      const x = Math.floor(A.hash(i, 1, seed) * W);
      const y = Math.floor(A.hash(i, 2, seed) * yMax);
      b.set(x, y, col);
      if (i % 7 === 0) { b.set(x - 1, y, A.mix(col, '#000000', 0.4)); b.set(x + 1, y, A.mix(col, '#000000', 0.4)); b.set(x, y - 1, A.mix(col, '#000000', 0.4)); b.set(x, y + 1, A.mix(col, '#000000', 0.4)); }
    }
  }

  function aurora(b, y, amp, cols) {
    for (let x = 0; x < W; x++) {
      const yy = y + Math.round(per(x, 2, 0.5) * amp + per(x, 5, 1.3) * amp * 0.3);
      for (let k = 0; k < 10; k++) {
        const c = cols[Math.min(cols.length - 1, Math.floor(k / 3.4))];
        if (A.bayer(x, yy + k) < 1 - k / 11) b.set(x, yy + k, c);
      }
    }
  }

  function ridge(b, base, amp, ks, cols, seed, yLimit) {
    const lim = yLimit || H;
    for (let x = 0; x < W; x++) {
      let h = 0;
      ks.forEach(function (k, i) { h += per(x, k, seed * (i + 1)) * amp / (i + 1); });
      const top = Math.round(base - Math.abs(h));
      for (let y = top; y < lim; y++) {
        let c = cols[1];
        if (y <= top + 1) c = cols[2] || cols[1];
        const slope = (per(x + 1, ks[0], seed) - per(x, ks[0], seed));
        if (cols[0] && slope * (h > 0 ? 1 : -1) > 0 && y > top + 1) c = cols[0];
        b.set(x, y, c);
      }
    }
  }

  function snowCap(b, base, amp, ks, seed, col) {
    for (let x = 0; x < W; x++) {
      let h = 0;
      ks.forEach(function (k, i) { h += per(x, k, seed * (i + 1)) * amp / (i + 1); });
      const top = Math.round(base - Math.abs(h));
      const depth = Math.max(0, Math.round((Math.abs(h) - amp * 0.45) * 0.7));
      for (let y = top; y < top + depth; y++) b.set(x, y, col);
    }
  }

  function pines(b, baseY, count, hMin, hMax, cols, seed, snow) {
    for (let i = 0; i < count; i++) {
      const cx = Math.floor((i + A.hash(i, 3, seed) * 0.6) * W / count);
      const h = Math.floor(hMin + A.hash(i, 4, seed) * (hMax - hMin));
      for (let y = 0; y < h; y++) {
        const hw = Math.floor((y / h) * h * 0.32) + (y % 6 > 3 ? 1 : 0);
        for (let x = -hw; x <= hw; x++) {
          const xx = ((cx + x) % W + W) % W;
          b.set(xx, baseY - h + y, x < 0 ? cols[1] : cols[0]);
        }
        if (snow && y % 6 === 2) for (let x = -hw; x <= 0; x++) b.set(((cx + x) % W + W) % W, baseY - h + y, snow);
      }
      for (let y = baseY - 3; y < baseY + 2; y++) b.set(cx, y, cols[0]);
    }
  }

  function roundTrees(b, baseY, count, r0, r1, cols, seed) {
    for (let i = 0; i < count; i++) {
      const cx = Math.floor((i + A.hash(i, 5, seed) * 0.5) * W / count);
      const r = r0 + A.hash(i, 6, seed) * (r1 - r0);
      for (let y = baseY - r * 2.2; y < baseY + 2; y++) for (let x = cx - r; x <= cx + r; x++) {
        const dx = (x - cx) / r, dy = (y - (baseY - r * 1.3)) / r;
        if (dx * dx + dy * dy > 1) continue;
        const v = -0.5 * dx - 0.8 * dy;
        b.set(((Math.round(x) % W) + W) % W, Math.round(y), v > 0.45 ? cols[2] : v < -0.2 ? cols[0] : cols[1]);
      }
      for (let y = baseY - 4; y < baseY + 4; y++) { b.set(cx, y, cols[0]); b.set(cx + 1, y, cols[0]); }
    }
  }

  function groundPlane(b, y0, cols, style) {
    for (let y = y0; y < H; y++) {
      const t = (y - y0) / (H - y0);
      const i = Math.min(cols.length - 1, Math.floor(Math.pow(t, 0.8) * cols.length));
      for (let x = 0; x < W; x++) b.set(x, y, cols[i]);
    }
    for (let y = y0; y < H; y++) b.set(0, y, b.get(0, y));
    if (style === 'grass') {
      for (let i = 0; i < 160; i++) {
        const x = Math.floor(A.hash(i, 7, 3) * W);
        const t = A.hash(i, 8, 3);
        const y = Math.floor(y0 + 3 + t * t * (H - y0 - 4));
        const hh = 1 + Math.floor(t * 3);
        for (let k = 0; k < hh; k++) b.set(x, y - k, cols[0]);
        if (t > 0.5) b.set(x + 1, y - hh + 1, cols[0]);
      }
    } else if (style === 'tiles' || style === 'carpet' || style === 'marble' || style === 'cobble') {
      let y = y0 + 2, gap = 6;
      while (y < H) {
        for (let x = 0; x < W; x++) b.set(x, y, cols[0]);
        y += gap; gap = Math.round(gap * 1.35) + 1;
      }
      const vx = W / 2;
      for (let k = -12; k <= 12; k++) {
        for (let yy = y0 + 2; yy < H; yy++) {
          const t = (yy - y0) / (H - y0);
          const x = Math.round(vx + k * 26 * (0.35 + t * 1.3));
          b.set(((x % W) + W) % W, yy, cols[0]);
        }
      }
      if (style === 'carpet') {
        for (let yy = y0 + 4; yy < H; yy++) {
          const t = (yy - y0) / (H - y0);
          const hw = Math.round(40 + t * 90);
          for (let x = vx - hw; x <= vx + hw; x++) b.set(x, yy, Math.abs(x - vx) > hw - 3 ? '#e0b050' : (Math.abs(x - vx) > hw - 5 ? '#4a0f1e' : '#8a1a2a'));
        }
      }
    } else if (style === 'sand') {
      for (let k = 0; k < 6; k++) {
        const yy = y0 + 6 + k * k * 2 + k * 5;
        for (let x = 0; x < W; x++) {
          const y = yy + Math.round(per(x, 3 + k, k) * 1.5);
          if (y < H) b.set(x, y, cols[0]);
        }
      }
    } else if (style === 'snow') {
      for (let i = 0; i < 90; i++) {
        const x = Math.floor(A.hash(i, 9, 5) * W);
        const y = Math.floor(y0 + 4 + A.hash(i, 10, 5) * (H - y0 - 6));
        b.set(x, y, cols[cols.length - 1] === '#ffffff' ? '#c8d4ee' : cols[0]);
        b.set(x + 1, y, '#ffffff');
      }
    } else if (style === 'rock') {
      for (let i = 0; i < 40; i++) {
        const x = Math.floor(A.hash(i, 11, 6) * W);
        const t = A.hash(i, 12, 6);
        const y = Math.floor(y0 + 4 + t * (H - y0 - 6));
        const w = 2 + Math.floor(t * 6);
        for (let k = 0; k < w; k++) b.set(x + k, y, cols[0]);
        for (let k = 1; k < w - 1; k++) b.set(x + k, y - 1, cols[cols.length - 1]);
      }
    }
  }

  function fadeEdge(b, y, col) {
    for (let x = 0; x < W; x++) b.set(x, y, col);
  }

  function crystals(b, baseY, count, cols, seed, hMin, hMax) {
    for (let i = 0; i < count; i++) {
      const cx = Math.floor((i + A.hash(i, 13, seed) * 0.7) * W / count);
      const h = hMin + Math.floor(A.hash(i, 14, seed) * (hMax - hMin));
      const w = Math.max(3, Math.floor(h / 3.2));
      b.poly([cx - w, baseY, cx, baseY - h, cx + w, baseY], null, function (x) { return x < cx ? cols[2] : x === cx ? cols[3] : cols[1]; });
    }
  }

  function stalactites(b, count, cols, seed) {
    for (let i = 0; i < count; i++) {
      const cx = Math.floor((i + A.hash(i, 15, seed) * 0.6) * W / count);
      const h = 8 + Math.floor(A.hash(i, 16, seed) * 30);
      const w = 3 + Math.floor(h / 6);
      b.poly([cx - w, 0, cx + w, 0, cx, h], null, function (x) { return x < cx ? cols[1] : cols[0]; });
    }
    for (let x = 0; x < W; x++) for (let y = 0; y < 6 + Math.round(per(x, 7, 1) * 3); y++) b.set(x, y, cols[0]);
  }

  function rooftops(b, baseY, cols, lit, seed) {
    let x = 0, i = 0;
    while (x < W) {
      const w = 22 + Math.floor(A.hash(i, 17, seed) * 22);
      const h = 18 + Math.floor(A.hash(i, 18, seed) * 22);
      const top = baseY - h;
      for (let yy = top; yy < baseY + 2; yy++) for (let xx = x; xx < Math.min(W, x + w); xx++) b.set(xx, yy, cols[1]);
      for (let k = 0; k <= w / 2 + 2; k++) {
        for (let xx = x - 2 + k; xx <= x + w + 1 - k; xx++) b.set(xx, top - Math.floor(k * 0.8), xx < x + w / 2 ? cols[2] : cols[0]);
      }
      for (let wy = top + 5; wy < baseY - 4; wy += 8) for (let wx = x + 4; wx < x + w - 5; wx += 8) {
        if (A.hash(wx, wy, seed) < 0.6) { b.rect(wx, wy, 3, 4, lit); b.set(wx, wy, '#fff6d0'); }
      }
      x += w + 4; i++;
    }
  }

  function columns(b, baseY, count, h, cols, seed, broken) {
    for (let i = 0; i < count; i++) {
      const cx = Math.floor((i + 0.5) * W / count);
      const hh = broken ? Math.floor(h * (0.5 + A.hash(i, 19, seed) * 0.5)) : h;
      for (let y = baseY - hh; y < baseY; y++) for (let x = cx - 7; x <= cx + 7; x++) {
        const k = x - cx;
        b.set(x, y, k < -3 ? cols[3] : k > 3 ? cols[1] : (k === -1 || k === 2) ? cols[1] : cols[2]);
      }
      b.rect(cx - 10, baseY - 4, 21, 4, cols[1]); b.hline(cx - 10, cx + 10, baseY - 4, cols[3]);
      if (!broken) { b.rect(cx - 10, baseY - hh - 4, 21, 4, cols[2]); b.hline(cx - 10, cx + 10, baseY - hh - 4, cols[3]); }
      else for (let x = cx - 7; x <= cx + 7; x++) if (A.hash(x, i, seed) < 0.5) b.clear(x, baseY - hh);
    }
  }

  function castleWall(b, cols, seed) {
    for (let y = 0; y < HOR + 4; y++) for (let x = 0; x < W; x++) b.set(x, y, cols[1]);
    for (let y = 0; y < HOR + 4; y += 10) {
      const off = (y / 10) % 2 ? 10 : 0;
      for (let x = 0; x < W; x++) b.set(x, y, cols[0]);
      for (let x = off; x < W; x += 20) for (let yy = y; yy < y + 10; yy++) b.set(x, yy, cols[0]);
      for (let x = 0; x < W; x++) if ((x - off + 20) % 20 !== 0) b.set(x, y + 1, cols[2]);
    }
    for (let i = 0; i < 4; i++) {
      const cx = 80 + i * 160;
      if (cx >= W) continue;
      b.rect(cx - 10, 18, 20, 40, '#120a1e');
      b.ellipse(cx, 18, 10, 10, '#120a1e');
      for (let y = 10; y < 58; y++) for (let x = cx - 8; x <= cx + 8; x++) if (b.get(x, y) === '#120a1e' && A.bayer(x, y) < 0.3 + (58 - y) / 120) b.set(x, y, '#3a2a6a');
      b.vline(cx, 9, 57, cols[0]); b.hline(cx - 9, cx + 9, 34, cols[0]);
      const bx = i * 160;
      b.rect(bx - 7, 8, 14, 46, '#8a1a2a'); b.vline(bx - 7, 8, 53, '#b8303a'); b.vline(bx + 6, 8, 53, '#5a0f1e');
      b.poly([bx - 7, 54, bx + 7, 54, bx, 62], '#8a1a2a');
      b.rect(bx - 3, 20, 6, 6, '#e0b050'); b.set(bx, 22, '#fff0a0');
      b.hline(bx - 9, bx + 9, 7, '#e0b050');
    }
  }

  const THEMES = {
    field: function () {
      const L = [R.buf(W, H), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#1c1440', '#2e2060', '#4a2c78', '#7a3a7a', '#c45a6a', '#f09a5a'], 0, HOR + 2);
      stars(L[0], 50, 50, '#fff6d0', 1);
      aurora(L[0], 18, 6, ['#5ef2c9', '#3aa8a0', '#2a6a80']);
      ridge(L[1], HOR - 18, 16, [2, 5], ['#3a2a5a', '#4a3470', '#6a4a8a'], 1.3, HOR + 2);
      ridge(L[2], HOR - 4, 7, [3, 8], ['#1f5030', '#2c6a3a', '#3e8a48'], 2.1, HOR + 4);
      roundTrees(L[2], HOR - 2, 7, 6, 10, ['#173e26', '#255c32', '#3a7d3e'], 3);
      groundPlane(L[3], HOR + 2, ['#3d8442', '#4a9448', '#55a24c', '#5aa84e'], 'grass');
      fadeEdge(L[3], HOR + 2, '#2c6338');
      return L;
    },
    forest: function () {
      const L = [R.buf(W, H), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#0c1a1e', '#12302e', '#1a4a40', '#2a6a52', '#4a8a5a'], 0, HOR + 2);
      pines(L[1], HOR - 4, 22, 30, 60, ['#0f2a22', '#16382a'], 4);
      pines(L[2], HOR + 4, 9, 50, 90, ['#081a12', '#0f2a1c'], 7);
      groundPlane(L[3], HOR + 2, ['#1f4a30', '#2a5a36', '#2d6a3c', '#357040'], 'grass');
      for (let i = 0; i < 18; i++) { const x = Math.floor(A.hash(i, 1, 9) * W), y = HOR + 10 + Math.floor(A.hash(i, 2, 9) * 60); L[3].set(x, y, '#d8ff8a'); }
      return L;
    },
    cave: function () {
      const L = [R.buf(W, H), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#08061a', '#120e2a', '#1c163c', '#28204e'], 0, HOR + 2);
      stalactites(L[1], 16, ['#1a1430', '#2a2246'], 2);
      ridge(L[1], HOR - 10, 14, [3, 7], ['#1a1430', '#241c3e', '#342a56'], 0.7, HOR + 2);
      crystals(L[2], HOR + 2, 7, ['#1f5a6a', '#2fa8a8', '#5ef2c9', '#d8fff4'], 3, 16, 40);
      groundPlane(L[3], HOR + 2, ['#2a2444', '#3e3660', '#463e6a', '#564c80'], 'rock');
      return L;
    },
    town: function () {
      const L = [R.buf(W, H), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#1a1438', '#2a1e54', '#4a2a6a', '#8a3a6a', '#d0705a'], 0, HOR + 2);
      stars(L[0], 40, 40, '#fff6d0', 2);
      rooftops(L[1], HOR - 6, ['#2a1e3a', '#3a2a4a', '#4a3a5a'], '#ffc860', 1);
      rooftops(L[2], HOR + 2, ['#3a2228', '#5a3438', '#7a4a42'], '#ffd27a', 5);
      groundPlane(L[3], HOR + 2, ['#5a5670', '#6a6680', '#7e7a96', '#8a86a0'], 'cobble');
      return L;
    },
    snow: function () {
      const L = [R.buf(W, H), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#2a3a6a', '#3a5a8a', '#5a7aaa', '#8aa6cc', '#c0d4ee'], 0, HOR + 2);
      ridge(L[1], HOR - 20, 22, [2, 5], ['#4a5a8a', '#6a7aaa', '#8a9ac8'], 0.9, HOR + 2);
      snowCap(L[1], HOR - 20, 22, [2, 5], 0.9, '#eef4ff');
      pines(L[2], HOR + 4, 10, 34, 56, ['#123a3a', '#1e5a50'], 8, '#e8f0ff');
      groundPlane(L[3], HOR + 2, ['#b8c6e6', '#cad6ee', '#dce6f6', '#e8eefa'], 'snow');
      return L;
    },
    desert: function () {
      const L = [R.buf(W, H), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#3a1a4a', '#7a2a5a', '#c04a4a', '#f08a4a', '#ffc070'], 0, HOR + 2);
      L[0].ellipse(240, 70, 18, 18, '#fff0b0');
      L[0].ellipse(240, 70, 14, 14, '#fff8d8');
      ridge(L[1], HOR - 14, 10, [2, 3], ['#8a3a3a', '#a84a3a', '#c86a4a'], 1.7, HOR + 2);
      ridge(L[2], HOR, 6, [3, 4], ['#b06a3a', '#cf8a4a', '#e0a860'], 2.6, HOR + 4);
      groundPlane(L[3], HOR + 2, ['#cf9e5a', '#d8aa64', '#e2b870', '#e9c47e'], 'sand');
      return L;
    },
    castle: function () {
      const L = [R.buf(W, H), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#0e0a18', '#16102a', '#1e1636'], 0, HOR + 2);
      castleWall(L[1], ['#1e1a2e', '#342e4c', '#443c62'], 1);
      columns(L[2], HOR + 4, 4, 100, ['#1e1a2e', '#342e4c', '#4c446c', '#6c6290'], 2, false);
      groundPlane(L[3], HOR + 2, ['#26203a', '#3a3254', '#423a5e', '#524870'], 'carpet');
      return L;
    },
    ruins: function () {
      const L = [R.buf(W, H), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#2a2260', '#4a3a8a', '#6a5aaa', '#9a8acc', '#d0c0ee'], 0, HOR + 2);
      aurora(L[0], 22, 8, ['#c88aff', '#8a6ad8', '#5a4aa8']);
      for (let i = 0; i < 5; i++) {
        const cx = 30 + i * 64, cy = 40 + (i % 2) * 18;
        L[1].poly([cx - 16, cy, cx + 16, cy, cx + 10, cy + 8, cx - 8, cy + 10], null, function (x, y, u, v) { return v < 0.3 ? '#a8a4cc' : '#58528a'; });
        L[1].rect(cx - 6, cy - 10, 4, 10, '#7a74aa'); L[1].rect(cx + 4, cy - 6, 4, 6, '#7a74aa');
      }
      columns(L[2], HOR + 4, 5, 70, ['#3a3460', '#58528a', '#7a74aa', '#a8a4cc'], 3, true);
      groundPlane(L[3], HOR + 2, ['#7e78a6', '#8a84b0', '#a29ec4', '#aeaad0'], 'marble');
      return L;
    },
    void: function () {
      const L = [R.buf(W, H), R.buf(W, H), R.buf(W, H), R.buf(W, H)];
      skyBands(L[0], ['#040208', '#0c0618', '#160a2a', '#22103c', '#2e1448'], 0, H);
      stars(L[0], 120, H, '#d8c8ff', 7);
      aurora(L[0], 30, 10, ['#ff7a3d', '#b45cff', '#3a1a6a']);
      aurora(L[1], 60, 14, ['#5ef2c9', '#2a8a9a', '#1a3a5a']);
      for (let i = 0; i < 9; i++) {
        const cx = Math.floor(A.hash(i, 1, 11) * W), cy = 20 + Math.floor(A.hash(i, 2, 11) * 80), s = 3 + Math.floor(A.hash(i, 3, 11) * 8);
        L[2].poly([cx - s, cy, cx, cy - s * 0.6, cx + s, cy, cx + s * 0.4, cy + s], null, function (x, y, u, v) { return v < 0.35 ? '#6a4a9a' : '#2a1a4a'; });
      }
      for (let y = HOR + 2; y < H; y++) {
        const t = (y - HOR) / (H - HOR);
        const hw = Math.round(90 + t * 150);
        for (let x = 160 - hw; x <= 160 + hw; x++) L[3].set(x, y, Math.abs(x - 160) > hw - 2 ? '#b45cff' : (A.bayer(x, y) < 0.15 ? '#2a1a4a' : '#160c28'));
      }
      L[3].hline(70, 250, HOR + 2, '#d8a8ff');
      return L;
    }
  };

  A.bgNames = Object.keys(THEMES);
  A.bgLayers = function (name) {
    const L = (THEMES[name] || THEMES.field)();
    return L.map(function (b) {
      const cv = b.toCanvas();
      const mc = A.makeCanvas(W * 2, H * 2);
      mc.ctx.imageSmoothingEnabled = false;
      mc.ctx.drawImage(cv, 0, 0, W * 2, H * 2);
      return mc.canvas;
    });
  };
})();
