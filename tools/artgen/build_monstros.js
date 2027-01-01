const fs = require('fs'), path = require('path');
const { openPage, savePng, loadData } = require('./page.js');
const ROOT = path.resolve(__dirname, '..', '..'), OUT = path.join(ROOT, 'assets');
(async () => {
  const ids = process.argv.slice(2), D = loadData(ROOT), { browser, page } = await openPage(), mf = path.join(OUT, 'manifest.json'), man = JSON.parse(fs.readFileSync(mf, 'utf8'));
  await page.evaluate(() => { G.Art.DITHER_K = 4; G.Art.PORTRAIT_BARE = true; });
  for (const id of ids) {
    const b = await page.evaluate(([i, e]) => G.Art.Export.enemyBattler(i, e), [id, D.enemies[id]]);
    savePng(path.join(OUT, 'battlers', 'enemy_' + id + '.png'), b.url);
    man.battler.files[id] = { file: 'res://assets/battlers/enemy_' + id + '.png', frame: [b.w, b.h], facing: 'right', hd: true };
  }
  fs.writeFileSync(mf, JSON.stringify(man, null, 1));
  await browser.close();
})();
