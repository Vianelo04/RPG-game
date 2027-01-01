const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const SRC = path.join(__dirname, 'src'), TERR = path.join(__dirname, 'terr'), ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'assets', 'terr'), DATA = path.join(ROOT, 'data', 'terr');
const EXPOSE = 'A.toCanvas64 = toCanvas; A.int64={tone,tone5,lightV,vnoise,dk,outline,fin,toCanvas,shadowEll,OBJ,H,flame,S_GLOW,box,groundFor};';

(async () => {
  const args = process.argv.slice(2), prev = args.find((a) => a.startsWith('--previa=')), pick = args.filter((a) => !a.startsWith('--'));
  const br = await chromium.launch(), page = await br.newPage();
  page.on('pageerror', (e) => console.error('ERRO', e.stack));
  page.on('console', (m) => { if (!m.text().startsWith('Canvas2D')) console.log(m.text()); });
  await page.setContent('<body></body>');
  await page.evaluate(() => { window.G = {}; window.MAPAS = {}; });
  for (const f of ['palette', 'retro', 'sprites', 'tiles', 'tileset', 'tileset64']) {
    let s = fs.readFileSync(path.join(SRC, f + '.js'), 'utf8');
    if (f === 'tileset64') s = s.replace('A.toCanvas64 = toCanvas;', EXPOSE);
    await page.addScriptTag({ content: s });
  }
  for (const f of ['kit.js', 'torre.js', 'pecas.js', 'natureza.js', 'guerra.js', 'polimento.js', 'encaixes.js', 'prisma.js']) await page.addScriptTag({ path: path.join(TERR, f) });
  for (const f of fs.readdirSync(path.join(TERR, 'mapas'))) await page.addScriptTag({ path: path.join(TERR, 'mapas', f) });
  await page.addScriptTag({ path: path.join(TERR, 'pacote.js') });
  const png = (f, u) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); };
  if (args.includes('--pedra')) { const q = await page.evaluate(() => K.pedra()); png(path.join(OUT, 'fx', 'pedra.png'), q[0]); png(path.join(OUT, 'fx', 'gema.png'), q[1]); return br.close(); }
  for (const id of await page.evaluate(() => Object.keys(MAPAS))) {
    if (pick.length && !pick.includes(id)) continue;
    const t = Date.now(), r = await page.evaluate((id) => PACOTE(id), id);
    if (prev) png(path.join(prev.slice(9), id + '.png'), await page.evaluate(() => PREVIA()));
    png(path.join(OUT, id + '_chao.png'), r.chao); png(path.join(OUT, id + '_pecas.png'), r.pecas); if (r.agua) png(path.join(OUT, id + '_agua.png'), r.agua); if (r.reflexo) png(path.join(OUT, id + '_reflexo.png'), r.reflexo); if (r.fundo) png(path.join(OUT, id + '_fundo.png'), r.fundo);
    fs.mkdirSync(DATA, { recursive: true });
    fs.writeFileSync(path.join(DATA, id + '.json'), JSON.stringify(r.info));
    for (const f of fs.readdirSync(path.join(ROOT, 'data', 'maps'))) {
      const p = path.join(ROOT, 'data', 'maps', f), d = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (d[id]) { d[id].rows = r.rows; fs.writeFileSync(p, JSON.stringify(d, null, 1) + '\n'); }
    }
    console.log(id, Date.now() - t, 'ms', r.info.props.length, 'pecas'); console.log(r.rows.map((l, i) => String(i).padStart(2) + ' ' + l).join('\n')); console.log(JSON.stringify(r.warps));
  }
  await br.close();
})().catch((e) => { console.error(e); process.exit(1); });
