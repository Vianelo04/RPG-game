(function () {
  const A = G.Art; let last = null;
  window.PACOTE = function (id) {
    const S = MAPAS[id](), seen = {}, uniq = [], props = [];
    const reg = (c) => { const u = c.toDataURL(); let k = seen[u]; if (k === undefined) { k = seen[u] = uniq.length; uniq.push({ c }); } return k; };
    S.items.forEach((q) => props.push([reg(q.c), q.x, q.y, q.z])); const spins = (S.spins || []).map((q) => [reg(q.c), q.x, q.y, q.z, q.v]);
    const pecas = {}; Object.keys(S.nomes || {}).forEach((n) => { const q = S.nomes[n]; pecas[n] = [reg(q.c), q.ax, q.ay]; });
    const W = 4096, ord = uniq.map((q, i) => i).sort((a, b) => uniq[b].c.height - uniq[a].c.height); let x = 0, y = 0, h = 0;
    ord.forEach((i) => { const c = uniq[i].c; if (x + c.width + 2 > W) { x = 0; y += h + 2; h = 0; } uniq[i].x = x; uniq[i].y = y; x += c.width + 2; h = Math.max(h, c.height); });
    const at = A.makeCanvas(W, y + h + 2); uniq.forEach((q) => at.ctx.drawImage(q.c, q.x, q.y));
    let agua = null;
    if (typeof S.liquid === 'function') { const n = 256, m = A.makeCanvas(n * 4, n), d = m.ctx.createImageData(n * 4, n); for (let f = 0; f < 4; f++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = A.rgb(S.liquid(x, y, f)), o = (y * n * 4 + f * n + x) * 4; d.data[o] = c[0]; d.data[o + 1] = c[1]; d.data[o + 2] = c[2]; d.data[o + 3] = 255; } m.ctx.putImageData(d, 0, 0); agua = m.canvas; }
    else if (S.liquid) { const m = A.makeCanvas(256, 64); for (let f = 0; f < 4; f++) m.ctx.drawImage(A.toCanvas64(A.tile64Buf(S.liquid[0], S.liquid[1], f, 0)), f * 64, 0); agua = m.canvas; }
    last = { S, agua };
    return { chao: S.ground.toDataURL(), pecas: at.canvas.toDataURL(), agua: agua && agua.toDataURL(), rows: S.cells.map((r) => r.join('')), warps: S.warps, info: { w: S.cw, h: S.ch, water: !!agua, regions: uniq.map((q) => [q.x, q.y, q.c.width, q.c.height]), props: props.sort((a, b) => a[3] - b[3]), lights: S.lights, spins, fx: S.fx || [], pecas } };
  };
  window.PREVIA = function () {
    const S = last.S, m = A.makeCanvas(S.ground.width, S.ground.height);
    if (last.agua) { const n = last.agua.height; for (let y = 0; y < m.canvas.height; y += n) for (let x = 0; x < m.canvas.width; x += n) m.ctx.drawImage(last.agua, 0, 0, n, n, x, y, n, n); }
    m.ctx.drawImage(S.ground, 0, 0); S.items.slice().sort((a, b) => a.z - b.z).forEach((q) => m.ctx.drawImage(q.c, q.x, q.y)); (S.spins || []).forEach((q) => m.ctx.drawImage(q.c, q.x - q.c.width / 2, q.y - q.c.height / 2));
    return m.canvas.toDataURL();
  };
})();
