(function () {
  const A = G.Art; let last = null;
  window.PACOTE = function (id) {
    const S = MAPAS[id](), seen = {}, uniq = [], props = [];
    S.items.forEach((q) => { const u = q.c.toDataURL(); let k = seen[u]; if (k === undefined) { k = seen[u] = uniq.length; uniq.push({ c: q.c }); } props.push([k, q.x, q.y, q.z]); });
    const W = 4096, ord = uniq.map((q, i) => i).sort((a, b) => uniq[b].c.height - uniq[a].c.height); let x = 0, y = 0, h = 0;
    ord.forEach((i) => { const c = uniq[i].c; if (x + c.width + 2 > W) { x = 0; y += h + 2; h = 0; } uniq[i].x = x; uniq[i].y = y; x += c.width + 2; h = Math.max(h, c.height); });
    const at = A.makeCanvas(W, y + h + 2); uniq.forEach((q) => at.ctx.drawImage(q.c, q.x, q.y));
    let agua = null;
    if (S.liquid) { const m = A.makeCanvas(256, 64); for (let f = 0; f < 4; f++) m.ctx.drawImage(A.toCanvas64(A.tile64Buf(S.liquid[0], S.liquid[1], f, 0)), f * 64, 0); agua = m.canvas; }
    last = { S, agua };
    return { chao: S.ground.toDataURL(), pecas: at.canvas.toDataURL(), agua: agua && agua.toDataURL(), rows: S.cells.map((r) => r.join('')), warps: S.warps, info: { w: S.cw, h: S.ch, water: !!agua, regions: uniq.map((q) => [q.x, q.y, q.c.width, q.c.height]), props: props.sort((a, b) => a[3] - b[3]), lights: S.lights } };
  };
  window.PREVIA = function () {
    const S = last.S, m = A.makeCanvas(S.ground.width, S.ground.height);
    if (last.agua) for (let y = 0; y < S.ch; y++) for (let x = 0; x < S.cw; x++) m.ctx.drawImage(last.agua, 0, 0, 64, 64, x * 64, y * 64, 64, 64);
    m.ctx.drawImage(S.ground, 0, 0); S.items.slice().sort((a, b) => a.z - b.z).forEach((q) => m.ctx.drawImage(q.c, q.x, q.y));
    return m.canvas.toDataURL();
  };
})();
