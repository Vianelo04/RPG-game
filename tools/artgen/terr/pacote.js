(function () {
  const A = G.Art; let last = null;
  window.PACOTE = function (id) {
    const S = MAPAS[id](), seen = {}, uniq = [], props = [];
    const reg = (c) => { const u = c.toDataURL(); let k = seen[u]; if (k === undefined) { k = seen[u] = uniq.length; uniq.push({ c }); } return k; };
    S.items.forEach((q) => props.push([reg(q.c), q.x, q.y, q.z].concat(q.a ? [q.a] : []))); const spins = (S.spins || []).map((q) => [reg(q.c), q.x, q.y, q.z, q.v]);
    const barcos = S.barcos.map((q) => [reg(q.c), q.pts, q.quem || '', q.v || 10, !!q.luz]);
    const pecas = {}; Object.keys(S.nomes || {}).forEach((n) => { const q = S.nomes[n]; pecas[n] = [reg(q.c), q.ax, q.ay]; });
    const W = 4096, ord = uniq.map((q, i) => i).sort((a, b) => uniq[b].c.height - uniq[a].c.height); let x = 0, y = 0, h = 0;
    ord.forEach((i) => { const c = uniq[i].c; if (x + c.width + 2 > W) { x = 0; y += h + 2; h = 0; } uniq[i].x = x; uniq[i].y = y; x += c.width + 2; h = Math.max(h, c.height); });
    const at = A.makeCanvas(W, y + h + 2); uniq.forEach((q) => at.ctx.drawImage(q.c, q.x, q.y));
    let agua = null; const ag = S.agua ? Object.assign({}, S.agua) : {};
    if (S.agua && S.mask) {
      const { w, h, a, din, dout } = S.mask, m = A.makeCanvas(w * 2, h), d = m.ctx.createImageData(w * 2, h), bl = {}, mg = {};
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, o = (y * w * 2 + x) * 4, f = (y * w * 2 + w + x) * 4, g = Math.max(0, 1 - dout(i) * 4 / 170), k = (x >> 8) + '_' + (y >> 8), fl = S.flow ? S.flow(x * 4 / 64, y * 4 / 64) : null;
        d.data[o] = Math.min(255, Math.max(0, din(i) * 4 - 2) / 160 * 255); d.data[o + 1] = g * 255; d.data[o + 3] = 255; if (dout(i) < 3) bl[k] = 1; if (g > 0) mg[k] = 1;
        d.data[f] = 128 + (fl ? Math.max(-1.9, Math.min(1.9, fl[0])) * 64 : 0); d.data[f + 1] = 128 + (fl ? Math.max(-1.9, Math.min(1.9, fl[1])) * 64 : 0); d.data[f + 3] = 255;
      }
      m.ctx.putImageData(d, 0, 0); agua = m.canvas; const ls = (o) => Object.keys(o).map((k) => k.split('_').map(Number)); ag.blocos = ls(bl); if (ag.clarao) ag.margens = ls(mg);
    }
    let reflexo = null;
    if (agua && (S.agua.modo || '') !== 'lava') {
      const w = S.ground.width, h = S.ground.height, c = A.makeCanvas(w, h); c.ctx.drawImage(S.ground, 0, 0); S.items.slice().sort((a, b) => a.z - b.z).forEach((q) => c.ctx.drawImage(q.c, q.x, q.y));
      const D = c.ctx.getImageData(0, 0, w, h).data, O = S.ground.getContext('2d').getImageData(0, 0, w, h).data, W2 = w >> 1, H2 = h >> 1, r = A.makeCanvas(W2, H2), d = r.ctx.createImageData(W2, H2);
      for (let x = 0; x < W2; x++) { let y0 = -999; for (let y = 0; y < H2; y++) { const i = (y * 2 * w + x * 2) * 4; if (O[i + 3] > 200) { y0 = y; continue; } const k = y - y0 - 1; if (k > 100) continue; const j = (Math.max(0, y0 - k) * 2 * w + x * 2) * 4; if (D[j + 3] < 200) continue; const o = (y * W2 + x) * 4; d.data[o] = D[j]; d.data[o + 1] = D[j + 1]; d.data[o + 2] = D[j + 2]; d.data[o + 3] = 255 * Math.pow(1 - k / 101, 0.8); } }
      r.ctx.putImageData(d, 0, 0); reflexo = r.canvas; ag.reflexo = S.agua.reflexo === undefined ? 0.6 : S.agua.reflexo;
    }
    last = { S, agua };
    return { chao: S.ground.toDataURL(), pecas: at.canvas.toDataURL(), agua: agua && agua.toDataURL(), reflexo: reflexo && reflexo.toDataURL(), fundo: S.fundo && S.fundo.toDataURL(), rows: S.cells.map((r) => r.join('')), warps: S.warps, info: { w: S.cw, h: S.ch, water: !!agua, regions: uniq.map((q) => [q.x, q.y, q.c.width, q.c.height]), props: props.sort((a, b) => a[3] - b[3]), lights: S.lights, spins, fx: S.fx || [], agua: ag, quedas: S.quedas, barcos, bichos: S.bichos, veus: S.veus, fontes: S.fontes || [], fogos: S.fogos || [], fundo: !!S.fundo, pecas } };
  };
  window.PREVIA = function () {
    const S = last.S, m = A.makeCanvas(S.ground.width, S.ground.height);
    m.ctx.fillStyle = S.agua ? (S.agua.cores || ['', '', '#e4601c'])[2] : '#202020'; m.ctx.fillRect(0, 0, m.canvas.width, m.canvas.height);
    if (S.fundo) for (let y = 0; y < m.canvas.height; y += 2048) for (let x = 0; x < m.canvas.width; x += 2048) m.ctx.drawImage(S.fundo, x, y); m.ctx.drawImage(S.ground, 0, 0); S.quedas.forEach((q) => { m.ctx.fillStyle = q[4][1]; m.ctx.fillRect(q[0], q[1], q[2], q[3]); }); S.barcos.forEach((q) => m.ctx.drawImage(q.c, q.pts[0][0] - q.c.width / 2, q.pts[0][1] - q.c.height / 2)); S.items.slice().sort((a, b) => a.z - b.z).forEach((q) => m.ctx.drawImage(q.c, q.x, q.y)); (S.spins || []).forEach((q) => m.ctx.drawImage(q.c, q.x - q.c.width / 2, q.y - q.c.height / 2));
    return m.canvas.toDataURL();
  };
})();
