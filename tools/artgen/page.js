const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const SRC = ['palette', 'retro', 'sprites', 'monstros_veios', 'portraits', 'tiles', 'fx', 'walk', 'walk_hd', 'cat', 'battler', 'hero_hd', 'portrait_hero', 'tileset', 'tileset64', 'walk64', 'walk128', 'monster128', 'icons', 'bg', 'bg_hd', 'exporter', 'fxsheets'];

async function openPage() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('PAGE ERROR', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.error('console', m.text()); });
  await page.setContent('<html><body></body></html>');
  await page.evaluate(() => { window.G = {}; });
  for (const f of SRC) {
    const p = path.join(__dirname, 'src', f + '.js');
    if (fs.existsSync(p)) await page.addScriptTag({ path: p });
  }
  return { browser, page };
}

function savePng(file, dataUrl) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
}

function loadData(root) {
  const d = (n) => {
    const out = JSON.parse(fs.readFileSync(path.join(root, 'data', n + '.json'), 'utf8'));
    const dir = path.join(root, 'data', n);
    if (fs.existsSync(dir)) {
      fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().forEach((f) => {
        Object.assign(out, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
      });
    }
    return out;
  };
  return { characters: d('characters'), enemies: d('enemies'), maps: d('maps'), items: d('items') };
}

module.exports = { openPage, savePng, loadData };
