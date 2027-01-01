const path = require('path');
const fs = require('fs');
const { openPage, savePng, loadData } = require('./page.js');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'assets');

const LEGEND_EXTRA = { m: 'rug', G: 'forge' };

function baseTiles(manifest) {
  if (manifest.tiles && manifest.tiles.size === 16) manifest.tiles16 = Object.assign({}, manifest.tiles);
  if (manifest.tall && manifest.tall.size && manifest.tall.size[0] === 16) manifest.tall16 = Object.assign({}, manifest.tall);
  const cur = manifest.tiles || {};
  const t16 = manifest.tiles16 || cur;
  manifest.tiles = Object.assign({}, t16, { legend: cur.legend || t16.legend, solid: cur.solid || t16.solid, objects: cur.objects || t16.objects });
  if (manifest.tall16) manifest.tall = Object.assign({}, manifest.tall16);
}

async function buildTiles64(page, manifest) {
  baseTiles(manifest);
  const info = await page.evaluate(() => G.Art.tile64Info);
  const names = {};
  info.names.forEach((n, r) => {
    const e = { row: r, frames: info.anim[n] || 1 };
    if (info.variants[n]) e.variants = info.variants[n];
    names[n] = e;
  });
  const tiles = { size: info.size, sets: {}, names, anim_fps: 4, variants: info.variants };
  const tall = { size: info.tallSize, names: info.tall, variants: info.tallVariants, frames: info.tallFrames, fps: 5, files: {} };
  const dir = path.join(OUT, 'tiles64');
  const only = process.argv.slice(2).find((a) => a.startsWith('--sets='));
  const pick = only ? only.slice(7).split(',') : null;
  const prev = manifest.tiles64 || {};
  for (const ts of info.sets) {
    if (pick && !pick.includes(ts)) {
      if (prev.sets && prev.sets[ts]) { tiles.sets[ts] = prev.sets[ts]; tall.files[ts] = manifest.tall64.files[ts]; }
      continue;
    }
    savePng(path.join(dir, ts + '.png'), await page.evaluate((ts) => G.Art.tileSheet64(ts), ts));
    tiles.sets[ts] = 'res://assets/tiles64/' + ts + '.png';
    savePng(path.join(dir, ts + '_tall.png'), await page.evaluate((ts) => G.Art.tallSheet64(ts), ts));
    tall.files[ts] = 'res://assets/tiles64/' + ts + '_tall.png';
    process.stdout.write('T');
  }
  manifest.tiles64 = tiles;
  manifest.tall64 = tall;
  const t32 = manifest.tiles;
  for (const ch of Object.keys(LEGEND_EXTRA)) {
    const nm = LEGEND_EXTRA[ch];
    t32.legend[ch] = nm;
    if (nm === 'forge') {
      if (!t32.solid.includes(nm)) t32.solid.push(nm);
      if (!t32.objects.includes(nm)) t32.objects.push(nm);
    }
  }
}

async function buildWalk(page, manifest, D, only) {
  const meta = await page.evaluate(() => G.Art.walk64Meta);
  const dir = path.join(OUT, 'walk64');
  fs.mkdirSync(dir, { recursive: true });
  const files = (manifest.walk64 && manifest.walk64.files) || {};
  for (const id of Object.keys(D.characters)) {
    if (only && only !== id) continue;
    const png = path.join(dir, id + '.png');
    const js = path.join(dir, id + '.json');
    if (fs.existsSync(js)) {
      const cur = JSON.parse(fs.readFileSync(js, 'utf8'));
      if (cur.source !== 'artgen') { files[id] = 'res://assets/walk64/' + id + '.png'; continue; }
    }
    const u = await page.evaluate(([id, look]) => G.Art.walk64Sheet(id, look), [id, D.characters[id].look]);
    savePng(png, u);
    fs.writeFileSync(js, JSON.stringify(Object.assign({ source: 'artgen' }, meta), null, 1));
    files[id] = 'res://assets/walk64/' + id + '.png';
    process.stdout.write('w');
  }
  manifest.walk64 = { frame: meta.frame, walk_frames: meta.walk_frames, idle_col: meta.idle_col, rows: meta.rows, fps: meta.fps, files };
}

const REF128 = path.join(__dirname, 'ref', 'walk128');

function dataUrl(file) { return 'data:image/png;base64,' + fs.readFileSync(file).toString('base64'); }

async function buildWalk128(page, manifest, D, only) {
  const meta = await page.evaluate(() => G.Art.walk128Meta);
  const dir = path.join(OUT, 'walk128');
  fs.mkdirSync(dir, { recursive: true });
  const files = (manifest.walk128 && manifest.walk128.files) || {};
  for (const id of Object.keys(D.characters)) {
    if (only && only !== id) continue;
    const png = path.join(dir, id + '.png');
    const js = path.join(dir, id + '.json');
    if (fs.existsSync(js)) {
      const cur = JSON.parse(fs.readFileSync(js, 'utf8'));
      if (cur.source !== 'artgen') { files[id] = 'res://assets/walk128/' + id + '.png'; continue; }
    }
    const look = D.characters[id].look || {};
    const own = path.join(REF128, id + '.png');
    let opt;
    if (fs.existsSync(own)) opt = { url: dataUrl(own), scale: 1 };
    else if (id === 'aren') opt = { url: dataUrl(path.join(REF128, 'aren_64.png')), scale: 1.5 };
    else {
      const tpl = await page.evaluate(([id, look]) => G.Art.walk128Template(id, look), [id, look]);
      opt = { url: dataUrl(path.join(REF128, tpl + '.png')), scale: 1, tpl: tpl };
    }
    const u = await page.evaluate(([id, look, opt]) => G.Art.walk128Sheet(id, look, opt), [id, look, opt]);
    savePng(png, u);
    fs.writeFileSync(js, JSON.stringify(Object.assign({ source: 'artgen' }, meta), null, 1));
    files[id] = 'res://assets/walk128/' + id + '.png';
    process.stdout.write('W');
  }
  manifest.walk128 = { frame: meta.frame, walk_frames: meta.walk_frames, idle_col: meta.idle_col, walk_col: meta.walk_col, rows: meta.rows, fps: meta.fps, foot_y: meta.foot_y, files };
}

async function main() {
  const D = loadData(ROOT);
  const { browser, page } = await openPage();
  const mpath = path.join(OUT, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(mpath, 'utf8'));
  const args = process.argv.slice(2);
  const only = (args.find((a) => a.startsWith('--only=')) || '').slice(7);
  if (args.includes('tiles64')) await buildTiles64(page, manifest);
  else if (args.includes('walk128')) await buildWalk128(page, manifest, D, only);
  else {
    if (!args.includes('walk')) await buildTiles64(page, manifest);
    if (!args.includes('tiles')) { await buildWalk(page, manifest, D, only); await buildWalk128(page, manifest, D, only); }
  }
  fs.writeFileSync(mpath, JSON.stringify(manifest, null, 1));
  await browser.close();
  console.log('\nmap done');
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });

module.exports = { buildTiles64, buildWalk, buildWalk128 };
