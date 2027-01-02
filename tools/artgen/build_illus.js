const path = require('path');
const fs = require('fs');
const { openPage, savePng } = require('./page.js');
const HD = require('./items_hd.js');
const MINI = require('./items_mini.js');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'assets', 'illus');

function load(n) {
  const f = path.join(ROOT, 'data', n + '.json');
  const out = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
  const dir = path.join(ROOT, 'data', n);
  if (fs.existsSync(dir)) {
    fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort().forEach((x) => {
      Object.assign(out, JSON.parse(fs.readFileSync(path.join(dir, x), 'utf8')));
    });
  }
  return out;
}

function itemHd(page, id) {
  return page.evaluate((g) => {
    const c = document.createElement('canvas');
    c.width = c.height = g.length;
    const x = c.getContext('2d');
    g.forEach((row, j) => row.forEach((col, i) => { x.fillStyle = col; x.fillRect(i, j, 1, 1); }));
    return c.toDataURL('image/png');
  }, HD.draw(id));
}

async function runMini(page) {
  const cols = 16, z = MINI.size, names = {};
  MINI.ids.forEach((id, i) => { names[id] = [i % cols, Math.floor(i / cols)]; });
  const url = await page.evaluate(([list, cols, z]) => {
    const c = document.createElement('canvas');
    c.width = cols * z;
    c.height = Math.ceil(list.length / cols) * z;
    const x = c.getContext('2d');
    list.forEach((g, i) => g.forEach((row, v) => row.forEach((col, u) => {
      if (!col) return;
      x.fillStyle = col;
      x.fillRect(i % cols * z + u, Math.floor(i / cols) * z + v, 1, 1);
    })));
    return c.toDataURL('image/png');
  }, [MINI.ids.map(MINI.draw), cols, z]);
  savePng(path.join(ROOT, 'assets', 'items_mini.png'), url);
  fs.writeFileSync(path.join(ROOT, 'assets', 'items_mini.json'), JSON.stringify({ file: 'res://assets/items_mini.png', size: z, names }));
}

async function runHd(page) {
  for (const id of HD.ids) savePng(path.join(OUT, 'item_' + id + '.png'), await itemHd(page, id));
  await runMini(page);
}

async function run(page) {
  await page.addScriptTag({ path: path.join(__dirname, 'src', 'illus.js') });
  const skills = load('skills');
  const items = load('items');
  const combos = load('combos');
  const chars = load('characters');
  const colors = {};
  for (const id of Object.keys(chars)) {
    const lk = chars[id].look || {};
    colors[id] = chars[id].color || lk.accent || lk.outfit || '#4a6ad0';
  }
  fs.mkdirSync(OUT, { recursive: true });
  const man = { size: 64, skills: {}, combos: {}, items: {}, cmds: {}, tpl_skill: {}, tpl_item: {} };
  const res = 'res://assets/illus/';
  const put = (name, url) => { savePng(path.join(OUT, name + '.png'), url); return res + name + '.png'; };
  for (const id of Object.keys(skills)) {
    const u = await page.evaluate(([id, sk]) => G.Art.Illus.skill(id, sk), [id, skills[id]]);
    man.skills[id] = put('skill_' + id, u);
  }
  for (const id of Object.keys(combos)) {
    const u = await page.evaluate(([id, c, col]) => G.Art.Illus.combo(id, c, col), [id, combos[id], colors]);
    man.combos[id] = put('combo_' + id, u);
  }
  for (const id of Object.keys(items)) {
    const u = HD.ids.includes(id) ? await itemHd(page, id) : await page.evaluate(([id, it]) => G.Art.Illus.item(id, it), [id, items[id]]);
    man.items[id] = put('item_' + id, u);
  }
  const lists = await page.evaluate(() => ({ anims: G.Art.Illus.anims, icons: G.Art.Illus.icons, cmds: G.Art.Illus.cmds }));
  for (const k of lists.cmds) man.cmds[k] = put('cmd_' + k, await page.evaluate((k) => G.Art.Illus.cmd(k), k));
  for (const k of lists.anims) man.tpl_skill[k] = put('tpl_skill_' + k, await page.evaluate((k) => G.Art.Illus.tplSkill(k), k));
  for (const k of lists.icons) man.tpl_item[k] = put('tpl_item_' + k, await page.evaluate((k) => G.Art.Illus.tplItem(k), k));
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(man, null, 1));
  return man;
}

module.exports = { run, runHd };

if (require.main === module) {
  (async () => {
    const { browser, page } = await openPage();
    if (process.argv.includes('--hd')) {
      await runHd(page);
      await browser.close();
      return;
    }
    const man = await run(page);
    await browser.close();
    console.log('illus', Object.keys(man.skills).length, Object.keys(man.items).length, Object.keys(man.combos).length);
  })().catch((e) => { console.error(e); process.exit(1); });
}
