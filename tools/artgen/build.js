const path = require('path');
const fs = require('fs');
const { openPage, savePng, loadData } = require('./page.js');
const { buildTiles64, buildWalk } = require('./build_map.js');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'assets');

const FX_LOOP = /^(orb_|fireball|circle_|aura_|tornado|wave|anger|star|spark$)/;
const FX_ADD = /^(aura_|circle_|pillar_|nova$|explode_holy|glint|sparkle|bolt|spark|orb_|fireball|slash_fire|slash_holy|wave|rune|arrow_light|hit_big)/;
const FX_FPS = { aura: 10, circle: 10, orb: 10, fireball: 12, tornado: 12, bolt: 20, wave: 12, anger: 6, star: 10, pillar: 14, nova: 16 };

async function buildFx(page) {
  const list = await page.evaluate(() => G.FxSheets.build());
  const dir = path.join(OUT, 'fx');
  fs.mkdirSync(dir, { recursive: true });
  const man = {};
  list.forEach((f) => {
    savePng(path.join(dir, f.name + '.png'), f.url);
    const pre = f.name.split('_')[0];
    man[f.name] = { file: 'res://assets/fx/' + f.name + '.png', frame: [f.w, f.h], frames: f.frames, fps: FX_FPS[pre] || FX_FPS[f.name] || 18, loop: FX_LOOP.test(f.name), add: FX_ADD.test(f.name) };
  });
  fs.writeFileSync(path.join(dir, 'fx.json'), JSON.stringify(man, null, 1));
  return list.length;
}

async function main() {
  const D = loadData(ROOT);
  const { browser, page } = await openPage();
  if (process.argv.includes('fx')) {
    const n = await buildFx(page);
    await browser.close();
    console.log('fx sprites: ' + n);
    return;
  }
  if (process.argv.includes('monsters')) {
    const D = loadData(ROOT);
    const ids = await page.evaluate(() => G.Art.monster128Ids);
    const mpath = path.join(OUT, 'manifest.json');
    const man = JSON.parse(fs.readFileSync(mpath, 'utf8'));
    for (const id of ids) {
      if (!D.enemies[id]) continue;
      const url = await page.evaluate(([id, def]) => {
        const P = G.Art.Export.POSES;
        const mc = G.Art.makeCanvas(128 * 5, 128 * P.length);
        P.forEach((p, r) => { for (let f = 0; f < p[1]; f++) mc.ctx.drawImage(G.Art.monster128(id, def, p[0], f).toCanvas(), f * 128, r * 128); });
        return mc.canvas.toDataURL();
      }, [id, D.enemies[id].sprite || { type: 'slime' }]);
      savePng(path.join(OUT, 'battlers', 'enemy_' + id + '.png'), url);
      man.battler.files[id] = { file: 'res://assets/battlers/enemy_' + id + '.png', frame: [128, 128], facing: 'right', hd: false, px: true };
    }
    fs.writeFileSync(mpath, JSON.stringify(man, null, 1));
    await browser.close();
    console.log('monsters: ' + ids.length);
    return;
  }
  if (process.argv.includes('bg')) {
    const names = await page.evaluate(() => G.Art.bgNames);
    for (const n of names) {
      const L = await page.evaluate((n) => G.Art.Export.bg(n), n);
      L.forEach((u, i) => savePng(path.join(OUT, 'bg', n + '_' + i + '.png'), u));
    }
    await browser.close();
    console.log('bg sets: ' + names.length);
    return;
  }
  await page.evaluate(() => { G.Art.DITHER_K = 4; G.Art.PORTRAIT_BARE = true; });
  const info = await page.evaluate(() => ({
    tiles: G.Art.tileInfo,
    dirs: G.Art.Export.DIRS,
    poses: G.Art.Export.POSES,
    expr: G.Art.Export.EXPR,
    bgs: G.Art.bgNames
  }));
  const manifest = {
    version: 2,
    walk: { frame: [24, 32], cols: 5, rows: 4, dirs: info.dirs, idle_col: 0, walk_cols: [1, 2, 3, 4], fps: 8, files: {} },
    battler: { poses: {}, files: {} },
    portrait: { size: [96, 96], expressions: info.expr, blink_row: 1, files: {}, hd_dir: 'res://assets/portraits_hd' },
    tiles: { size: 16, sets: {}, names: {}, legend: info.tiles.legend, solid: Object.keys(info.tiles.solid), objects: Object.keys(info.tiles.objects).filter((k) => info.tiles.objects[k]), anim_fps: 4 },
    tall: { size: [16, 32], names: info.tiles.tall, files: {} },
    icons: {},
    bg: { size: [640, 360], layers: {}, parallax: [0.0, 0.15, 0.4, 1.0] },
    logo: 'res://assets/logo.png',
    cg_dir: 'res://assets/cg'
  };
  info.poses.forEach((p, r) => { manifest.battler.poses[p[0]] = { row: r, frames: p[1], fps: p[2], loop: p[0] === 'idle' || p[0] === 'victory' || p[0] === 'cast' }; });
  info.tiles.names.forEach((n, r) => { manifest.tiles.names[n] = { row: r, frames: info.tiles.anim[n] || 1 }; });

  for (const id of Object.keys(D.characters)) {
    const ch = D.characters[id];
    const w = await page.evaluate(([id, look]) => G.Art.Export.walkSheet(id, look), [id, ch.look]);
    savePng(path.join(OUT, 'walk', id + '.png'), w);
    manifest.walk.files[id] = 'res://assets/walk/' + id + '.png';
    const b = await page.evaluate(([id, ch]) => G.Art.Export.charBattler(id, ch), [id, ch]);
    savePng(path.join(OUT, 'battlers', id + '.png'), b.url);
    manifest.battler.files[id] = { file: 'res://assets/battlers/' + id + '.png', frame: [b.w, b.h], facing: 'left', hd: true };
    const pt = await page.evaluate(([id, ch]) => G.Art.Export.portraitSheet(id, ch), [id, ch]);
    savePng(path.join(OUT, 'portraits', id + '.png'), pt);
    manifest.portrait.files[id] = 'res://assets/portraits/' + id + '.png';
    process.stdout.write('.');
  }
  for (const id of Object.keys(D.enemies)) {
    const e = D.enemies[id];
    const b = await page.evaluate(([id, e]) => G.Art.Export.enemyBattler(id, e), [id, e]);
    const fname = 'enemy_' + id;
    savePng(path.join(OUT, 'battlers', fname + '.png'), b.url);
    manifest.battler.files[id] = b.px ? { file: 'res://assets/battlers/' + fname + '.png', frame: [b.w, b.h], facing: 'right', hd: false, px: true } : { file: 'res://assets/battlers/' + fname + '.png', frame: [b.w, b.h], facing: 'right', hd: true };
    process.stdout.write('+');
  }
  for (const ts of info.tiles.sets) {
    const t = await page.evaluate((ts) => G.Art.Export.tileSheet(ts), ts);
    savePng(path.join(OUT, 'tiles', ts + '.png'), t);
    manifest.tiles.sets[ts] = 'res://assets/tiles/' + ts + '.png';
    const tl = await page.evaluate((ts) => G.Art.Export.tallSheet(ts), ts);
    savePng(path.join(OUT, 'tiles', ts + '_tall.png'), tl);
    manifest.tall.files[ts] = 'res://assets/tiles/' + ts + '_tall.png';
  }
  const ic = await page.evaluate(() => G.Art.Export.iconSheet());
  savePng(path.join(OUT, 'icons.png'), ic.url);
  manifest.icons = { file: 'res://assets/icons.png', size: 16, cols: ic.cols, rows: ic.rows, names: ic.names };
  for (const n of info.bgs) {
    const L = await page.evaluate((n) => G.Art.Export.bg(n), n);
    manifest.bg.layers[n] = [];
    L.forEach((u, i) => {
      savePng(path.join(OUT, 'bg', n + '_' + i + '.png'), u);
      manifest.bg.layers[n].push('res://assets/bg/' + n + '_' + i + '.png');
    });
  }
  const logo = await page.evaluate(() => G.Art.Export.logo());
  savePng(path.join(OUT, 'logo.png'), logo);
  fs.mkdirSync(path.join(OUT, 'portraits_hd'), { recursive: true });
  fs.mkdirSync(path.join(OUT, 'cg'), { recursive: true });
  await buildTiles64(page, manifest);
  await buildWalk(page, manifest, D, '');
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1));
  await buildFx(page);
  await browser.close();
  console.log('\ndone');
}

main().catch((e) => { console.error(e); process.exit(1); });
