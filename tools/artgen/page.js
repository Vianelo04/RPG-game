const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const SRC = ['palette', 'retro', 'sprites', 'portraits', 'tiles', 'fx', 'walk', 'battler', 'portrait_hero', 'tileset', 'icons', 'bg', 'exporter'];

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
  const d = (n) => JSON.parse(fs.readFileSync(path.join(root, 'data', n + '.json'), 'utf8'));
  return { characters: d('characters'), enemies: d('enemies'), maps: d('maps'), items: d('items') };
}

module.exports = { openPage, savePng, loadData };
