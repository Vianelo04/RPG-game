(function(){
  var G = window.G = window.G || {};
  G.Scenes = G.Scenes || {};

  const W = 640;
  const H = 360;
  const UI = G.UI;
  const C = UI.colors;
  const T = UI.t;
  const L = UI.L;
  const MAX_STACK = 99;
  const EQUIP_KINDS = ['weapon', 'armor', 'clothes', 'griffin', 'accessory'];
  const KIND_ORDER = { consumable: 0, weapon: 1, armor: 2, clothes: 3, griffin: 4, accessory: 5, key: 6 };
  const LIST = { x: 20, y: 152, w: 284, h: 168, rowH: 21 };
  const DETAIL = { x: 316, y: 126, w: 316, h: 200 };

  const itemsDb = function(){ return UI.data('items'); };
  const S = function(){ return G.state || null; };
  const gold = function(){ const s = S(); return (s && s.gold) || 0; };
  const owned = function(id){
    if (G.Inv && G.Inv.count) return G.Inv.count(id) || 0;
    const s = S();
    return (s && s.inventory && s.inventory[id]) || 0;
  };
  const slotOf = function(item){
    if (!item) return null;
    if (G.KIND_SLOT && G.KIND_SLOT[item.kind]) return G.KIND_SLOT[item.kind];
    return EQUIP_KINDS.indexOf(item.kind) >= 0 ? item.kind : null;
  };
  const isEquip = function(item){ return !!slotOf(item); };

  const partyMembers = function(){
    const s = S();
    if (!s) return [];
    const ids = (s.party && s.party.length ? s.party : (s.roster || [])).slice(0, 4);
    return ids.map(function(id){ return UI.member(id); }).filter(Boolean);
  };

  const statsWith = function(m, slot, itemId){
    const eq = Object.assign({}, m.equip || {});
    eq[slot] = itemId;
    return UI.memberStats(Object.assign({}, m, { equip: eq }));
  };

  const canEquip = function(m, itemId){
    if (G.Stats && G.Stats.canEquip) {
      try { return G.Stats.canEquip(m, itemId) || { ok: true }; } catch (e) {}
    }
    return { ok: true };
  };

  const reqText = function(item){
    const req = (item && item.req) || {};
    const parts = [];
    if (req.level) parts.push(T('ui_lv_short') + ' ' + req.level);
    if (req.classes && req.classes.length) parts.push(req.classes.map(function(c){ return UI.className(c); }).join(', '));
    if (req.stats) Object.keys(req.stats).forEach(function(k){ parts.push(UI.statShort(k) + ' ' + req.stats[k]); });
    return parts.join('  ·  ');
  };

  G.Scenes.Shop = function(arg){
    const shopId = typeof arg === 'string' ? arg : ((arg && (arg.id || arg.shop)) || '');
    const shop = UI.data('shops')[shopId] || {};
    const keeper = shop.keeper || null;
    const keeperDef = keeper ? UI.charDef(keeper) : null;
    const buyRate = shop.buyRate == null ? 1 : shop.buyRate;
    const sellRate = shop.sellRate;
    const onClose = arg && typeof arg === 'object' ? arg.onClose : null;

    let t = 0;
    let tab = 0;
    let index = [0, 0];
    let qty = null;
    let closing = false;
    let closeT = 0;
    let shake = 0;
    let rowFlash = 0;
    let speech = { text: '', shown: 0, expr: 'happy', t: 0 };
    const coins = [];
    const motes = [];
    for (let i = 0; i < 40; i++) motes.push({ x: Math.random() * W, y: Math.random() * H, s: 4 + Math.random() * 10, p: Math.random() * 6 });

    const buyPrice = function(item){ return Math.max(1, Math.round((item.price || 0) * buyRate)); };
    const sellPrice = function(item){
      if (!item || item.kind === 'key' || !item.price) return 0;
      if (sellRate == null && item.sell != null) return item.sell;
      return Math.max(1, Math.floor((item.price || 0) * (sellRate == null ? 0.5 : sellRate)));
    };

    const say = function(text, expr){
      speech = { text: String(text || ''), shown: 0, expr: expr || 'neutral', t: 0 };
    };

    const buyList = function(){
      return (shop.items || []).map(function(id){
        const it = itemsDb()[id];
        return it ? { id: id, item: it, price: buyPrice(it) } : null;
      }).filter(Boolean);
    };

    const sellList = function(){
      const s = S();
      const inv = (s && s.inventory) || {};
      return Object.keys(inv).filter(function(id){ return inv[id] > 0 && itemsDb()[id]; }).map(function(id){
        const it = itemsDb()[id];
        return { id: id, item: it, price: sellPrice(it), count: inv[id] };
      }).sort(function(a, b){
        const ka = a.price > 0 ? 0 : 1;
        const kb = b.price > 0 ? 0 : 1;
        if (ka !== kb) return ka - kb;
        const oa = KIND_ORDER[a.item.kind] == null ? 9 : KIND_ORDER[a.item.kind];
        const ob = KIND_ORDER[b.item.kind] == null ? 9 : KIND_ORDER[b.item.kind];
        if (oa !== ob) return oa - ob;
        return L(a.item.name).localeCompare(L(b.item.name));
      });
    };

    const current = function(){ return tab === 0 ? buyList() : sellList(); };
    const selected = function(){
      const list = current();
      if (!list.length) return null;
      index[tab] = UI.clamp(index[tab], 0, list.length - 1);
      return list[index[tab]];
    };

    const greeting = function(){
      if (shop.greeting) return L(shop.greeting);
      return T('shop_welcome');
    };

    const spawnCoins = function(fromX, fromY, toX, toY, n){
      for (let i = 0; i < n; i++) {
        coins.push({ fx: fromX + (Math.random() - 0.5) * 20, fy: fromY + (Math.random() - 0.5) * 8, tx: toX, ty: toY, t: -i * 0.04, d: 0.45 + Math.random() * 0.2, arc: 20 + Math.random() * 30 });
      }
    };

    const fail = function(msg, expr){
      UI.sfx('error');
      shake = 0.35;
      rowFlash = 0.5;
      say(msg, expr || 'sad');
    };

    const openQty = function(){
      const e = selected();
      if (!e) return;
      if (tab === 0) {
        const have = owned(e.id);
        if (have >= MAX_STACK) { fail(T('shop_max_owned'), 'surprised'); return; }
        if (e.price > gold()) { fail(T('shop_no_gold'), 'sad'); return; }
        qty = { e: e, n: 1, max: Math.max(1, MAX_STACK - have), t: 0, shake: 0 };
      } else {
        if (e.price <= 0) { fail(T('shop_cant_sell'), 'neutral'); return; }
        qty = { e: e, n: 1, max: Math.max(1, e.count), t: 0, shake: 0 };
      }
      UI.sfx('confirm');
    };

    const afterChange = function(id){
      if (G.Quests) {
        try {
          if (G.Quests.recheck) G.Quests.recheck();
        } catch (e) {}
      }
    };

    const commit = function(){
      const e = qty.e;
      const n = qty.n;
      const total = e.price * n;
      const s = S();
      if (!s) return;
      const name = L(e.item.name);
      if (tab === 0) {
        if (total > gold()) {
          UI.sfx('error');
          qty.shake = 0.35;
          say(T('shop_no_gold'), 'sad');
          return;
        }
        s.gold = gold() - total;
        if (G.Inv && G.Inv.add) G.Inv.add(e.id, n);
        else { s.inventory = s.inventory || {}; s.inventory[e.id] = (s.inventory[e.id] || 0) + n; }
        UI.sfx('coin');
        spawnCoins(560, 64, LIST.x + 40, LIST.y + (index[0] - scrollOf()) * LIST.rowH + 10, Math.min(12, 3 + n));
        say(T('shop_bought', { item: name, n: n }), 'happy');
        afterChange(e.id);
      } else {
        let ok = true;
        if (G.Inv && G.Inv.remove) ok = G.Inv.remove(e.id, n) !== false;
        else { s.inventory[e.id] = Math.max(0, (s.inventory[e.id] || 0) - n); if (!s.inventory[e.id]) delete s.inventory[e.id]; }
        if (!ok) { fail(T('shop_cant_sell')); qty = null; return; }
        s.gold = gold() + total;
        UI.sfx('coin');
        spawnCoins(LIST.x + 40, LIST.y + (index[1] - scrollOf()) * LIST.rowH + 10, 560, 64, Math.min(12, 3 + n));
        say(T('shop_sold', { item: name, n: n }), 'happy');
        afterChange(e.id);
        const list = sellList();
        index[1] = UI.clamp(index[1], 0, Math.max(0, list.length - 1));
      }
      qty = null;
    };

    let listScroll = [0, 0];
    const scrollOf = function(){
      const vis = Math.floor(LIST.h / LIST.rowH);
      const i = index[tab];
      if (i < listScroll[tab]) listScroll[tab] = i;
      if (i >= listScroll[tab] + vis) listScroll[tab] = i - vis + 1;
      listScroll[tab] = Math.max(0, listScroll[tab]);
      return listScroll[tab];
    };

    const close = function(){
      if (closing) return;
      closing = true;
      closeT = 0;
      UI.sfx('cancel');
      say(T('shop_thanks'), 'happy');
    };

    const switchTab = function(dir){
      tab = (tab + dir + 2) % 2;
      UI.sfx('cursor');
      UI.resetSmooth('shop:list');
      if (tab === 1 && !sellList().length) say(T('shop_nothing_to_sell'), 'neutral');
    };

    const updateQty = function(dt){
      qty.t += dt;
      qty.shake = Math.max(0, qty.shake - dt);
      let n = qty.n;
      if (UI.rep('right')) n += 1;
      if (UI.rep('left')) n -= 1;
      if (UI.rep('up')) n += 10;
      if (UI.rep('down')) n -= 10;
      if (n > qty.max) n = qty.n === qty.max ? 1 : qty.max;
      if (n < 1) n = qty.n === 1 ? qty.max : 1;
      if (n !== qty.n) { qty.n = n; UI.sfx('cursor'); }
      if (UI.pressed('confirm')) { commit(); return; }
      if (UI.pressed('cancel')) { qty = null; UI.sfx('cancel'); }
    };

    const scene = {
      name: 'Shop',
      opaque: false,
      enter: function(){
        UI.sfx('open');
        say(greeting(), 'happy');
        if (G.Tutorial && G.Tutorial.show) {
          try { G.Tutorial.show('shop'); } catch (e) {}
        }
      },
      update: function(dt){
        t += dt;
        speech.t += dt;
        const prev = Math.floor(speech.shown);
        speech.shown = Math.min(speech.text.length, speech.shown + dt * 55);
        if (Math.floor(speech.shown) !== prev && Math.floor(speech.shown) % 4 === 0 && speech.shown < speech.text.length) UI.sfx('text');
        shake = Math.max(0, shake - dt);
        rowFlash = Math.max(0, rowFlash - dt);
        for (let i = coins.length - 1; i >= 0; i--) {
          coins[i].t += dt;
          if (coins[i].t > coins[i].d) coins.splice(i, 1);
        }
        if (closing) {
          closeT += dt;
          if (closeT > 0.55 && G.Engine.top() === scene) {
            G.Engine.pop();
            if (onClose) onClose();
          }
          return;
        }
        if (qty) { updateQty(dt); return; }
        if (UI.pressed('pageL') || UI.pressed('left')) { switchTab(-1); return; }
        if (UI.pressed('pageR') || UI.pressed('right')) { switchTab(1); return; }
        const list = current();
        if (list.length) {
          const prevI = index[tab];
          index[tab] = UI.nav(UI.clamp(index[tab], 0, list.length - 1), list.length);
          if (prevI !== index[tab]) rowFlash = 0;
        }
        if (UI.pressed('confirm')) {
          if (!list.length) { fail(tab === 1 ? T('shop_nothing_to_sell') : T('shop_out_of_stock'), 'neutral'); return; }
          openQty();
          return;
        }
        if (UI.pressed('cancel') || UI.pressed('menu')) close();
      },
      draw: function(ctx){
        const a = closing ? Math.max(0, 1 - Math.max(0, closeT - 0.3) / 0.25) : UI.slideIn(t, 0.25);
        drawBackdrop(ctx, a);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(0, Math.round((1 - a) * 12));
        drawHeader(ctx);
        drawTabs(ctx);
        drawList(ctx);
        drawDetail(ctx);
        drawFooter(ctx);
        drawCoins(ctx);
        ctx.restore();
        if (qty) drawQty(ctx);
      }
    };

    function drawBackdrop(ctx, a){
      ctx.save();
      ctx.globalAlpha = 0.78 * a;
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#140b22');
      g.addColorStop(0.55, '#0a0718');
      g.addColorStop(1, '#1a0d10');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      motes.forEach(function(m){
        const y = (m.y - t * m.s) % H;
        const yy = y < 0 ? y + H : y;
        ctx.globalAlpha = a * (0.2 + 0.25 * Math.sin(t * 2 + m.p));
        ctx.fillStyle = m.p > 3 ? '#ffb347' : '#ffe2a0';
        ctx.fillRect(Math.round(m.x + Math.sin(t + m.p) * 6), Math.round(yy), 1, 1);
      });
      ctx.restore();
    }

    function drawHeader(ctx){
      UI.panel(ctx, 8, 8, 624, 112, { style: 'gold' });
      const sway = Math.round(Math.sin(t * 1.6) * 1);
      UI.portrait(ctx, keeper, 18, 16 + sway, 96, { expr: speech.expr });
      const nameX = 128;
      const plateCol = keeperDef ? UI.classColor(keeperDef.classId) : C.gold;
      const kname = keeper ? UI.charName(keeper) : T('shop_title');
      const nw = Math.ceil(UI.measure(ctx, kname, 11)) + 18;
      ctx.save();
      ctx.fillStyle = '#0b0817';
      ctx.fillRect(nameX - 1, 15, nw + 2, 18);
      const pg = ctx.createLinearGradient(0, 16, 0, 32);
      pg.addColorStop(0, plateCol);
      pg.addColorStop(1, '#2a1a0c');
      ctx.fillStyle = pg;
      ctx.fillRect(nameX, 16, nw, 16);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(nameX, 16, nw, 1);
      ctx.restore();
      UI.text(ctx, kname, nameX + 9, 19, { size: 11, color: '#ffffff' });
      const sname = shop.name ? L(shop.name) : T('shop_title');
      UI.text(ctx, sname, nameX + nw + 10, 19, { size: 10, color: C.gold, maxW: 300 - nw });
      ctx.save();
      ctx.fillStyle = 'rgba(8,5,16,0.55)';
      ctx.fillRect(nameX, 38, 330, 72);
      ctx.fillStyle = 'rgba(255,210,122,0.25)';
      ctx.fillRect(nameX, 38, 330, 1);
      ctx.fillStyle = 'rgba(8,5,16,0.55)';
      ctx.beginPath();
      ctx.moveTo(nameX, 52);
      ctx.lineTo(nameX - 8, 58);
      ctx.lineTo(nameX, 64);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      const shown = speech.text.slice(0, Math.floor(speech.shown));
      UI.paragraph(ctx, shown, nameX + 10, 46, 310, { size: 11, color: C.text, maxLines: 4, lineH: 15 });
      if (speech.shown >= speech.text.length && Math.sin(t * 6) > 0) UI.arrow(ctx, nameX + 320, 102, 'down', C.gold);
      drawGoldBox(ctx, 474, 22, 146, 84);
    }

    function drawGoldBox(ctx, x, y, w, h){
      UI.panel(ctx, x, y, w, h, { style: 'dark', shadow: false });
      UI.text(ctx, T('shop_your_gold').toUpperCase(), x + w / 2, y + 10, { size: 8, align: 'center', color: C.dim });
      const shown = UI.smooth('shop:gold', gold(), 8);
      const pulse = Math.abs(shown - gold()) > 0.5;
      UI.coin(ctx, x + 14, y + 30);
      UI.text(ctx, UI.formatNum(shown), x + w - 14, y + 30, { size: 16, align: 'right', color: pulse ? '#ffffff' : C.goldLight, glow: pulse ? 'rgba(255,210,74,0.9)' : null });
      UI.divider(ctx, x + 10, y + 54, w - 20);
      const e = selected();
      if (e) {
        const have = owned(e.id);
        UI.text(ctx, T('shop_owned', { n: have }), x + w / 2, y + 62, { size: 9, align: 'center', color: have > 0 ? C.teal : C.faint });
      }
    }

    function drawTabs(ctx){
      UI.tabs(ctx, 20, 128, 284, [T('shop_buy'), T('shop_sell')], tab, { key: 'shop:tabs', h: 16 });
    }

    function drawList(ctx){
      UI.panel(ctx, 8, 146, 300, 180, { style: 'default' });
      const list = current();
      const off = shake > 0 ? Math.round(Math.sin(t * 70) * 3 * (shake / 0.35)) : 0;
      ctx.save();
      ctx.translate(off, 0);
      UI.list(ctx, {
        key: 'shop:list' + tab, x: LIST.x, y: LIST.y, w: LIST.w, h: LIST.h, rowH: LIST.rowH,
        items: list, index: index[tab], empty: tab === 1 ? T('shop_nothing_to_sell') : T('shop_out_of_stock'),
        drawItem: function(c, e, x, y, w, h, sel){
          const tier = e.item.tier || 'common';
          const cantAfford = tab === 0 && e.price > gold();
          const unsellable = tab === 1 && e.price <= 0;
          if (tier === 'legendary' || tier === 'divine') {
            c.save();
            const gl = c.createLinearGradient(x, 0, x + w, 0);
            const col = tier === 'divine' ? '255,243,106' : '255,176,46';
            gl.addColorStop(0, 'rgba(' + col + ',' + (0.16 + 0.08 * Math.sin(t * 3)) + ')');
            gl.addColorStop(1, 'rgba(' + col + ',0)');
            c.fillStyle = gl;
            c.fillRect(x, y + 1, w, h - 2);
            c.restore();
          }
          if (sel && rowFlash > 0) {
            c.save();
            c.fillStyle = 'rgba(255,80,80,' + (rowFlash * 0.7) + ')';
            c.fillRect(x, y, w, h);
            c.restore();
          }
          c.save();
          if (cantAfford || unsellable) c.globalAlpha *= 0.55;
          UI.itemIcon(c, e.item, x + 6, y + 3);
          UI.tierText(c, L(e.item.name), tier, x + 26, y + 5, { size: 11, maxW: w - 104 });
          c.restore();
          if (tab === 1) UI.text(c, '×' + e.count, x + w - 70, y + 6, { size: 9, align: 'right', color: C.dim });
          else if (owned(e.id) > 0) UI.text(c, '×' + owned(e.id), x + w - 70, y + 6, { size: 9, align: 'right', color: C.faint });
          if (unsellable) {
            UI.text(c, '—', x + w - 8, y + 5, { size: 10, align: 'right', color: C.faint });
          } else {
            UI.icon(c, 'coin', '#ffd24a', x + w - 62, y + 3, 0.75);
            UI.text(c, UI.formatNum(e.price), x + w - 8, y + 5, { size: 10, align: 'right', color: cantAfford ? C.red : C.goldLight });
          }
          if (tab === 0 && isEquip(e.item)) drawUpgradeMark(c, e, x + w - 82, y + 5);
        }
      });
      ctx.restore();
    }

    function drawUpgradeMark(ctx, e, x, y){
      const slot = slotOf(e.item);
      let best = 0;
      partyMembers().forEach(function(m){
        if (!canEquip(m, e.id).ok) return;
        const cur = UI.memberStats(m);
        const nx = statsWith(m, slot, e.id);
        let score = 0;
        UI.statKeys.forEach(function(k){ score += ((nx[k] || 0) - (cur[k] || 0)) * (k === 'hp' || k === 'mp' || k === 'sp' ? 0.15 : 1); });
        if (score > best) best = score;
      });
      if (best > 0) UI.arrow(ctx, x, y + 5, 'up', C.green);
    }

    function drawDetail(ctx){
      UI.panel(ctx, DETAIL.x, DETAIL.y, DETAIL.w, DETAIL.h, { style: 'dark' });
      const e = selected();
      const x = DETAIL.x;
      const y = DETAIL.y;
      const w = DETAIL.w;
      if (!e) {
        UI.text(ctx, tab === 1 ? T('shop_nothing_to_sell') : T('shop_out_of_stock'), x + w / 2, y + DETAIL.h / 2 - 6, { size: 11, align: 'center', color: C.faint });
        return;
      }
      const it = e.item;
      const tier = it.tier || 'common';
      const tc = UI.tierColor(tier);
      ctx.save();
      if (tier === 'legendary' || tier === 'divine') {
        const rg = ctx.createRadialGradient(x + 28, y + 26, 2, x + 28, y + 26, 26);
        const pulse = 0.5 + 0.5 * Math.sin(t * (tier === 'divine' ? 4 : 2.6));
        rg.addColorStop(0, tier === 'divine' ? 'rgba(255,243,106,' + (0.55 + pulse * 0.3) + ')' : 'rgba(255,176,46,' + (0.45 + pulse * 0.25) + ')');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(x + 2, y + 2, 54, 50);
      }
      ctx.fillStyle = '#0b0817';
      ctx.fillRect(x + 11, y + 9, 34, 34);
      ctx.fillStyle = tc;
      ctx.globalAlpha *= 0.35;
      ctx.fillRect(x + 12, y + 10, 32, 32);
      ctx.restore();
      UI.itemIcon(ctx, it, x + 12, y + 10, 2);
      if (tier === 'divine') UI.sparkle(ctx, x + 12 + ((t * 20) % 32), y + 12 + Math.abs(Math.sin(t * 2)) * 26, 2.5, Math.abs(Math.sin(t * 3)));
      UI.tierText(ctx, L(it.name), tier, x + 54, y + 10, { size: 13, maxW: w - 64 });
      const kindLbl = T('kind_' + (it.kind || 'consumable')) + (it.wtype ? ' · ' + T('wtype_' + it.wtype) : '');
      UI.text(ctx, UI.tierName(tier).toUpperCase(), x + 54, y + 28, { size: 8, color: tc });
      UI.text(ctx, kindLbl, x + w - 12, y + 28, { size: 8, align: 'right', color: C.dim, maxW: 150 });
      const unit = tab === 0 ? T('shop_price') + ': ' + UI.formatNum(e.price) : T('shop_sell_price', { price: UI.formatNum(e.price) });
      UI.text(ctx, unit, x + 54, y + 38, { size: 9, color: tab === 0 && e.price > gold() ? C.red : C.goldLight });
      let cy = y + 54;
      UI.divider(ctx, x + 10, cy, w - 20);
      cy += 6;
      if (!isEquip(it)) {
        cy += UI.paragraph(ctx, L(it.desc), x + 14, cy, w - 28, { size: 10, color: C.text, maxLines: 6, lineH: 14 }) + 8;
        if (it.use) UI.text(ctx, T('kind_' + it.kind) + ' · ' + T('use_' + it.use), x + 14, cy, { size: 9, color: C.teal });
        if (tab === 1 && e.price <= 0) UI.text(ctx, T('shop_cant_sell'), x + 14, y + DETAIL.h - 22, { size: 9, color: C.red });
        return;
      }
      cy += UI.paragraph(ctx, L(it.desc), x + 14, cy, w - 28, { size: 9, color: C.dim, maxLines: 2, lineH: 11 }) + 2;
      const statLine = Object.keys(it.stats || {}).map(function(k){
        const v = it.stats[k];
        return UI.statShort(k) + ' ' + (v > 0 ? '+' : '') + UI.formatStat(k, v);
      }).join('  ');
      if (statLine) {
        UI.text(ctx, statLine, x + 14, cy, { size: 9, color: C.goldLight, maxW: w - 28 });
        cy += 12;
      }
      const rq = reqText(it);
      if (rq) {
        UI.text(ctx, T('equip_requirements') + ': ' + rq, x + 14, cy, { size: 8, color: C.amber, maxW: w - 28 });
        cy += 11;
      }
      drawCompare(ctx, e, x + 8, cy + 2, w - 16, y + DETAIL.h - cy - 8);
    }

    function drawCompare(ctx, e, x, y, w, h){
      const slot = slotOf(e.item);
      const members = partyMembers();
      UI.text(ctx, T('shop_equipped_cmp').toUpperCase(), x + 4, y, { size: 8, color: C.gold });
      ctx.save();
      ctx.fillStyle = 'rgba(232,192,106,0.3)';
      ctx.fillRect(x + 4 + UI.measure(ctx, T('shop_equipped_cmp').toUpperCase(), 8) + 6, y + 4, w - 14 - UI.measure(ctx, T('shop_equipped_cmp').toUpperCase(), 8), 1);
      ctx.restore();
      const top = y + 12;
      const rowH = Math.max(16, Math.min(24, Math.floor((h - 14) / Math.max(1, members.length))));
      let anyOk = false;
      members.forEach(function(m, i){
        const ry = top + i * rowH;
        const check = canEquip(m, e.id);
        if (check.ok) anyOk = true;
        if (i % 2 === 0) {
          ctx.save();
          ctx.fillStyle = 'rgba(255,255,255,0.03)';
          ctx.fillRect(x, ry, w, rowH - 2);
          ctx.restore();
        }
        const ps = Math.min(20, rowH - 4);
        const my = ry + Math.round((rowH - 2) / 2);
        UI.portrait(ctx, m.id, x + 3, my - ps / 2, ps, { grey: !check.ok, frame: false });
        UI.text(ctx, UI.charName(m.id), x + ps + 7, my - 6, { size: 9, color: check.ok ? C.text : C.faint, maxW: 44 });
        const curId = (m.equip || {})[slot];
        const curIt = curId ? itemsDb()[curId] : null;
        if (curIt) UI.itemIcon(ctx, curIt, x + ps + 54, my - 6, 0.75);
        else UI.text(ctx, '—', x + ps + 60, my - 6, { size: 9, color: C.faint });
        const dx = x + ps + 72;
        if (!check.ok) {
          drawWarn(ctx, dx, my - 1);
          UI.text(ctx, L(check.reason) || T('shop_req_warning'), dx + 12, my - 6, { size: 9, color: C.red, maxW: w - (dx - x) - 16 });
          return;
        }
        if (curId === e.id) {
          UI.text(ctx, T('equip_equipped'), dx, my - 6, { size: 9, color: C.teal });
          return;
        }
        const cur = UI.memberStats(m);
        const nx = statsWith(m, slot, e.id);
        const diffs = [];
        UI.statKeys.forEach(function(k){
          const d = Math.round(((nx[k] || 0) - (cur[k] || 0)) * 10) / 10;
          if (d !== 0) diffs.push({ k: k, d: d });
        });
        if (!diffs.length) {
          UI.text(ctx, T('equip_same'), dx, my - 6, { size: 9, color: C.dim });
          return;
        }
        let cx = dx;
        const maxX = x + w - 4;
        for (let j = 0; j < diffs.length; j++) {
          const df = diffs[j];
          const col = df.d > 0 ? C.green : C.red;
          const lbl = UI.statShort(df.k);
          const val = (df.d > 0 ? '+' : '') + (df.k === 'crit' ? df.d + '%' : df.d);
          const need = UI.measure(ctx, lbl, 8) + UI.measure(ctx, val, 9) + 14;
          if (cx + need > maxX) {
            UI.text(ctx, '…', maxX, my - 6, { size: 9, align: 'right', color: C.dim });
            break;
          }
          UI.text(ctx, lbl, cx, my - 5, { size: 8, color: C.dim });
          cx += UI.measure(ctx, lbl, 8) + 2;
          UI.arrow(ctx, cx + 3, my - 1, df.d > 0 ? 'up' : 'down', col);
          cx += 7;
          cx += UI.text(ctx, val, cx, my - 6, { size: 9, color: col }) + 6;
        }
      });
      if ((!members.length || !anyOk) && top + members.length * rowH + 12 <= y + h) {
        UI.text(ctx, T('shop_none_equip'), x + w / 2, top + members.length * rowH + 2, { size: 8, align: 'center', color: C.red, maxW: w - 8 });
      }
    }

    function drawWarn(ctx, x, y){
      const pulse = 0.7 + 0.3 * Math.sin(t * 6);
      ctx.save();
      ctx.globalAlpha *= pulse;
      ctx.fillStyle = '#0b0817';
      ctx.beginPath();
      ctx.moveTo(x + 5, y - 6);
      ctx.lineTo(x + 11, y + 5);
      ctx.lineTo(x - 1, y + 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.moveTo(x + 5, y - 4);
      ctx.lineTo(x + 9, y + 4);
      ctx.lineTo(x + 1, y + 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0b0817';
      ctx.fillRect(x + 4, y - 2, 2, 3);
      ctx.fillRect(x + 4, y + 2, 2, 1);
      ctx.restore();
    }

    function drawFooter(ctx){
      UI.panel(ctx, 8, 332, 624, 24, { style: 'dark', shadow: false });
      const hints = qty ? [['←→', '±1'], ['↑↓', '±10'], ['Z', T('ui_confirm')], ['X', T('ui_back')]]
        : [['←→', T('shop_buy') + '/' + T('shop_sell')], ['Z', tab === 0 ? T('shop_buy') : T('shop_sell')], ['X', T('shop_leave')]];
      UI.hintBar(ctx, 626, 344, hints, 'right');
      const e = selected();
      if (e && !qty) {
        const desc = tab === 0 && e.price > gold() ? T('shop_no_gold') : '';
        if (desc) UI.text(ctx, desc, 18, 339, { size: 10, color: C.red, alpha: 0.6 + 0.4 * Math.sin(t * 5) });
      }
    }

    function drawCoins(ctx){
      coins.forEach(function(c){
        if (c.t < 0) return;
        const p = UI.clamp(c.t / c.d, 0, 1);
        const e = 1 - Math.pow(1 - p, 2);
        const x = c.fx + (c.tx - c.fx) * e;
        const y = c.fy + (c.ty - c.fy) * e - Math.sin(p * Math.PI) * c.arc;
        ctx.save();
        ctx.globalAlpha *= 1 - Math.max(0, p - 0.8) * 5;
        UI.icon(ctx, 'coin', '#ffd24a', x - 6, y - 6, 0.75);
        ctx.restore();
        if (p > 0.85) UI.sparkle(ctx, c.tx, c.ty, 3, (1 - p) * 6);
      });
    }

    function drawQty(ctx){
      const e = qty.e;
      const a = Math.min(1, qty.t * 7);
      UI.dim(ctx, 0.5 * a);
      const w = 330;
      const h = 154;
      const off = qty.shake > 0 ? Math.round(Math.sin(qty.t * 80) * 4 * (qty.shake / 0.35)) : 0;
      const x = Math.round((W - w) / 2) + off;
      const y = Math.round((H - h) / 2 + (1 - a) * 10);
      const total = e.price * qty.n;
      const buying = tab === 0;
      const after = buying ? gold() - total : gold() + total;
      const bad = buying && after < 0;
      ctx.save();
      ctx.globalAlpha = a;
      UI.panel(ctx, x, y, w, h, { style: 'gold', title: buying ? T('shop_buy') : T('shop_sell') });
      UI.itemIcon(ctx, e.item, x + 16, y + 16);
      UI.tierText(ctx, L(e.item.name), e.item.tier || 'common', x + 38, y + 18, { size: 12, maxW: w - 54 });
      const conf = buying ? T('shop_confirm_buy', { item: L(e.item.name), n: qty.n, price: UI.formatNum(total) }) : T('shop_confirm_sell', { item: L(e.item.name), n: qty.n, price: UI.formatNum(total) });
      UI.paragraph(ctx, conf, x + 16, y + 37, w - 32, { size: 10, color: '#ddd4f0', maxLines: 2, lineH: 12 });
      UI.text(ctx, T('shop_qty'), x + 16, y + 68, { size: 10, color: C.text });
      const qx = x + w - 112;
      ctx.save();
      ctx.fillStyle = '#0b0817';
      ctx.fillRect(qx - 1, y + 63, 62, 20);
      ctx.fillStyle = '#221c3e';
      ctx.fillRect(qx, y + 64, 60, 18);
      ctx.restore();
      UI.arrow(ctx, qx - 8, y + 73, 'left', qty.n > 1 ? C.gold : C.faint);
      UI.arrow(ctx, qx + 68, y + 73, 'right', qty.n < qty.max ? C.gold : C.faint);
      UI.text(ctx, '×' + qty.n, qx + 30, y + 66, { size: 13, align: 'center', color: '#ffffff' });
      UI.text(ctx, '/' + qty.max, qx + 84, y + 69, { size: 8, color: C.faint });
      UI.divider(ctx, x + 12, y + 90, w - 24);
      UI.text(ctx, UI.formatNum(e.price) + ' ' + T('shop_each') + ' × ' + qty.n, x + 16, y + 98, { size: 10, color: '#cfc6e6' });
      UI.coin(ctx, x + w - 120, y + 95);
      const blink = bad ? 0.65 + 0.35 * Math.sin(qty.t * 10) : 1;
      UI.text(ctx, T('shop_total', { n: UI.formatNum(total) }), x + w - 16, y + 97, { size: 12, align: 'right', color: bad ? C.red : C.goldLight, alpha: blink });
      UI.text(ctx, T('shop_after', { n: UI.formatNum(after) }), x + w - 16, y + 115, { size: 10, align: 'right', color: bad ? C.red : (buying ? '#cfc6e6' : C.green) });
      if (bad) UI.text(ctx, T('shop_no_gold'), x + 16, y + 115, { size: 10, color: C.red, alpha: blink });
      if (buying && isEquip(e.item)) {
        const okCount = partyMembers().filter(function(m){ return canEquip(m, e.id).ok; }).length;
        if (!okCount) {
          drawWarn(ctx, x + 16, y + 134);
          UI.text(ctx, T('shop_req_warning'), x + 30, y + 131, { size: 10, color: C.amber, maxW: w - 46 });
        }
      }
      ctx.restore();
    }

    return scene;
  };
})();
