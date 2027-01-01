const path = require('path');
const fs = require('fs');
const { openPage, savePng } = require('./page.js');

const ROOT = path.resolve(__dirname, '..', '..');

(async () => {
  const all = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/enemies', process.argv[2] + '.json'), 'utf8'));
  const mf = path.join(ROOT, 'assets/manifest.json'), man = JSON.parse(fs.readFileSync(mf, 'utf8'));
  const { browser, page } = await openPage();
  await page.evaluate(() => { G.Art.DITHER_K = 4; G.Art.PORTRAIT_BARE = true; });
  for (const id of Object.keys(all)) {
    const b = await page.evaluate(([id, e]) => G.Art.Export.enemyBattler(id, e), [id, all[id]]);
    savePng(path.join(ROOT, 'assets/battlers', 'enemy_' + id + '.png'), b.url);
    man.battler.files[id] = { file: 'res://assets/battlers/enemy_' + id + '.png', frame: [b.w, b.h], facing: 'right', hd: true };
  }
  fs.writeFileSync(mf, JSON.stringify(man, null, 1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
