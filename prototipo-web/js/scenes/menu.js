(function(){
  var G = window.G = window.G || {};
  G.Scenes = G.Scenes || {};

  const W = 640;
  const H = 360;
  const UI = G.UI;
  const C = UI.colors;
  const T = UI.t;
  const L = UI.L;
  const SLOTS = ['weapon', 'armor', 'clothes', 'griffin', 'accessory'];
  const EQUIP_KINDS = ['weapon', 'armor', 'clothes', 'griffin', 'accessory'];
  const KIND_ORDER = { consumable: 0, weapon: 1, armor: 2, clothes: 3, griffin: 4, accessory: 5, key: 6 };
  const TIER_RANK = { common: 1, rare: 2, superrare: 3, legendary: 4, divine: 5 };
  const TABS = [
    { id: 'items', key: 'menu_items' },
    { id: 'equip', key: 'menu_equip' },
    { id: 'skills', key: 'menu_skills' },
    { id: 'status', key: 'menu_status' },
    { id: 'quests', key: 'menu_quests' },
    { id: 'party', key: 'menu_party' },
    { id: 'journal', key: 'menu_journal' },
    { id: 'settings', key: 'menu_settings' },
    { id: 'save', key: 'menu_save' }
  ];
  const ALLOC_GAIN = { hp: 8, mp: 5, sp: 5, atk: 1, mag: 1, def: 1, res: 1, spd: 1, crit: 0.5 };
  const ELEMENT_COLORS = { none: '#e8c06a', fire: '#ff7a3a', ice: '#7cd8ff', thunder: '#ffe14a', holy: '#fff0b8', dark: '#b48cff', wind: '#8be3a6' };
  const MAX_PARTY = 4;

  UI.addFallback([
    ['effect_bonus_gold', '+{n}% de ouro ao fim da batalha', '+{n}% gold at the end of battle', '+{n}% oro a fine battaglia', '+{n}% de oro al final del combate', '戦闘終了時のゴールド+{n}%'],
    ['effect_bonus_xp', '+{n}% de EXP ao fim da batalha', '+{n}% EXP at the end of battle', '+{n}% EXP a fine battaglia', '+{n}% de EXP al final del combate', '戦闘終了時の経験値+{n}%'],
    ['effect_bonus_skill', '+{n} ponto(s) de habilidade para a equipe', '+{n} skill point(s) for the party', '+{n} punto/i abilità al gruppo', '+{n} punto(s) de habilidad al grupo', 'パーティにスキルポイント+{n}'],
    ['effect_bonus_stat', '+{n} ponto(s) de atributo para a equipe', '+{n} stat point(s) for the party', '+{n} punto/i statistica al gruppo', '+{n} punto(s) de atributo al grupo', 'パーティにステータスポイント+{n}'],
    ['effect_restore_pct', 'Restaura {n}% de {stat}', 'Restores {n}% {stat}', 'Ripristina {n}% di {stat}', 'Restaura {n}% de {stat}', '{stat}を{n}%回復'],
    ['effect_regen_stat', 'Regenera {n} {stat} por turno ({turns} turnos)', 'Regenerates {n} {stat} per turn ({turns} turns)', 'Rigenera {n} {stat} per turno ({turns} turni)', 'Regenera {n} {stat} por turno ({turns} turnos)', '毎ターン{stat}を{n}回復（{turns}ターン）'],
    ['menu_learned', 'Aprendida', 'Learned', 'Appresa', 'Aprendida', '習得済み'],
    ['journal_page', 'Página {n} de {max}', 'Page {n} of {max}', 'Pagina {n} di {max}', 'Página {n} de {max}', '{max}ページ中{n}ページ'],
    ['quest_stamp_done', 'CONCLUÍDA', 'COMPLETE', 'COMPLETATA', 'COMPLETADA', '達成'],
    ['party_picked', 'Escolha com quem trocar', 'Choose who to swap with', 'Scegli con chi scambiare', 'Elige con quién cambiar', '入れ替える相手を選択']
  ]);

  const S = function(){ return G.state || null; };
  const itemsDb = function(){ return UI.data('items'); };
  const skillsDb = function(){ return UI.data('skills'); };

  const statName = function(k){ return T('stat_' + k + '_abbr'); };

  const slotOf = function(item){
    if (!item) return null;
    if (G.KIND_SLOT && G.KIND_SLOT[item.kind]) return G.KIND_SLOT[item.kind];
    return EQUIP_KINDS.indexOf(item.kind) >= 0 ? item.kind : null;
  };

  const pct = function(v){
    v = v || 0;
    return Math.round(Math.abs(v) <= 1 ? v * 100 : v);
  };

  const sortItems = function(list){
    return list.sort(function(a, b){
      const ka = KIND_ORDER[a.item.kind] == null ? 9 : KIND_ORDER[a.item.kind];
      const kb = KIND_ORDER[b.item.kind] == null ? 9 : KIND_ORDER[b.item.kind];
      if (ka !== kb) return ka - kb;
      const ta = TIER_RANK[a.item.tier] || 0;
      const tb = TIER_RANK[b.item.tier] || 0;
      if (ta !== tb) return ta - tb;
      return (a.item.price || 0) - (b.item.price || 0);
    });
  };

  UI.inventory = function(filter){
    let list = null;
    if (G.Inv && G.Inv.list) {
      try { list = G.Inv.list(); } catch (e) { list = null; }
    }
    if (!list) {
      const inv = (S() && S().inventory) || {};
      list = Object.keys(inv).map(function(id){ return { id: id, count: inv[id] }; });
    }
    const db = itemsDb();
    list = list.map(function(e){ return { id: e.id, count: e.count, item: e.item || db[e.id] }; }).filter(function(e){
      return e.item && e.count > 0 && (!filter || filter(e.item));
    });
    return sortItems(list);
  };

  UI.itemCount = function(id){
    if (G.Inv && G.Inv.count) {
      try { return G.Inv.count(id) || 0; } catch (e) {}
    }
    const inv = (S() && S().inventory) || {};
    return inv[id] || 0;
  };

  UI.roster = function(){
    const s = S();
    if (!s) return [];
    return (s.roster || s.party || []).map(UI.member).filter(Boolean);
  };

  UI.activeIds = function(){
    const s = S();
    return s ? (s.party || []).slice() : [];
  };

  UI.canEquip = function(m, id){
    if (!m) return { ok: false, reason: '' };
    if (G.Stats && G.Stats.canEquip) {
      try {
        const r = G.Stats.canEquip(m, id);
        if (r) return { ok: !!r.ok, reason: r.reason ? L(r.reason) : '' };
      } catch (e) {}
    }
    return { ok: true, reason: '' };
  };

  UI.previewStats = function(m, slot, itemId){
    let clone;
    try { clone = G.U && G.U.deepCopy ? G.U.deepCopy(m) : JSON.parse(JSON.stringify(m)); } catch (e) { clone = Object.assign({}, m); }
    clone.equip = Object.assign({}, m.equip || {});
    clone.equip[slot] = itemId || null;
    return UI.memberStats(clone);
  };

  UI.itemLines = function(item){
    const out = [];
    if (!item) return out;
    const e = item.effect || {};
    if (e.heal) out.push({ text: T('effect_heal', { n: e.heal }), color: C.green });
    if (e.healPct) out.push({ text: T('effect_heal_pct', { n: pct(e.healPct) }), color: C.green });
    if (e.mp) out.push({ text: T('effect_mp', { n: e.mp }), color: C.blue });
    if (e.mpPct) out.push({ text: T('effect_restore_pct', { n: pct(e.mpPct), stat: statName('mp') }), color: C.blue });
    if (e.sp) out.push({ text: T('effect_sp', { n: e.sp }), color: '#a6ef6c' });
    if (e.spPct) out.push({ text: T('effect_restore_pct', { n: pct(e.spPct), stat: statName('sp') }), color: '#a6ef6c' });
    if (e.revive) out.push({ text: T('effect_revive'), color: C.goldLight });
    if (e.regen) {
      const turns = e.regen.turns || 3;
      ['hp', 'mp', 'sp'].forEach(function(k){
        if (e.regen[k]) out.push({ text: T('effect_regen_stat', { n: e.regen[k], stat: statName(k), turns: turns }), color: C.teal });
      });
    }
    (e.buff || []).forEach(function(b){ out.push({ text: T('effect_buff', { stat: UI.statLabel(b.stat), pct: pct(b.pct), turns: b.turns || 3 }), color: C.teal }); });
    (e.debuff || []).forEach(function(b){ out.push({ text: T('effect_debuff', { stat: UI.statLabel(b.stat), pct: pct(b.pct), turns: b.turns || 3 }), color: C.violet }); });
    if (e.cleanse) out.push({ text: T('effect_cleanse'), color: C.teal });
    if (e.damage) out.push({ text: T('effect_damage', { n: e.damage.power || e.damage }), color: C.red });
    if (e.bonus) {
      if (e.bonus.gold) out.push({ text: T('effect_bonus_gold', { n: pct(e.bonus.gold) }), color: C.goldLight });
      if (e.bonus.xp) out.push({ text: T('effect_bonus_xp', { n: pct(e.bonus.xp) }), color: C.goldLight });
      if (e.bonus.skillPts) out.push({ text: T('effect_bonus_skill', { n: e.bonus.skillPts }), color: C.goldLight });
      if (e.bonus.statPts) out.push({ text: T('effect_bonus_stat', { n: e.bonus.statPts }), color: C.goldLight });
    }
    return out;
  };

  UI.reqLines = function(item){
    const out = [];
    const req = (item && item.req) || {};
    if (req.level && req.level > 1) out.push(T('equip_req_level', { level: req.level }));
    if (req.classes && req.classes.length) out.push(T('equip_req_class', { class: req.classes.map(UI.className).join(', ') }));
    if (req.stats) Object.keys(req.stats).forEach(function(k){ out.push(T('equip_req_stat', { stat: statName(k), value: req.stats[k] })); });
    return out;
  };

  UI.statChips = function(ctx, stats, x, y, w){
    let cx = x;
    let cy = y;
    Object.keys(stats || {}).forEach(function(k){
      const v = stats[k];
      if (!v) return;
      const label = statName(k) + ' ' + (v > 0 ? '+' : '') + (k === 'crit' ? v + '%' : v);
      const tw = Math.ceil(UI.measure(ctx, label, 9)) + 10;
      if (cx + tw > x + w) { cx = x; cy += 15; }
      ctx.save();
      ctx.fillStyle = '#0b0817';
      ctx.fillRect(cx - 1, cy - 1, tw + 2, 14);
      ctx.fillStyle = v > 0 ? 'rgba(79,209,197,0.22)' : 'rgba(255,107,107,0.22)';
      ctx.fillRect(cx, cy, tw, 12);
      ctx.fillStyle = v > 0 ? 'rgba(79,209,197,0.6)' : 'rgba(255,107,107,0.6)';
      ctx.fillRect(cx, cy, tw, 1);
      ctx.restore();
      UI.text(ctx, label, cx + tw / 2, cy + 1, { size: 9, align: 'center', color: v > 0 ? '#bff5ee' : '#ffc0c0' });
      cx += tw + 4;
    });
    return cy + 15 - y;
  };

  UI.tierBadge = function(ctx, tier, x, y){
    const label = UI.tierName(tier || 'common');
    const col = UI.tierColor(tier || 'common');
    const w = Math.ceil(UI.measure(ctx, label, 8)) + 10;
    ctx.save();
    ctx.fillStyle = '#0b0817';
    ctx.fillRect(x - 1, y - 1, w + 2, 13);
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(x, y, w, 11);
    ctx.globalAlpha = 1;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 2, 11);
    ctx.restore();
    UI.text(ctx, label, x + w / 2 + 1, y + 1, { size: 8, align: 'center', color: col });
    return w;
  };

  UI.iconFrame = function(ctx, item, x, y, size){
    size = size || 36;
    const col = UI.tierColor((item && item.tier) || 'common');
    ctx.save();
    ctx.fillStyle = '#0b0817';
    ctx.fillRect(x - 2, y - 2, size + 4, size + 4);
    ctx.fillStyle = col;
    ctx.fillRect(x - 1, y - 1, size + 2, size + 2);
    const g = ctx.createRadialGradient(x + size / 2, y + size / 2, 2, x + size / 2, y + size / 2, size * 0.7);
    g.addColorStop(0, '#3a3270');
    g.addColorStop(1, '#100c26');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, size, size);
    if (item && (item.tier === 'legendary' || item.tier === 'divine')) {
      const p = 0.5 + 0.5 * Math.sin(UI.now() * 3);
      ctx.globalAlpha = 0.25 + p * 0.25;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, size, size);
    }
    ctx.restore();
    if (item) UI.itemIcon(ctx, item, x + (size - 32) / 2, y + (size - 32) / 2, 2);
  };

  UI.skillGlyph = function(ctx, sk, cx, cy, r, o){
    o = o || {};
    const col = ELEMENT_COLORS[(sk && sk.element) || 'none'] || C.gold;
    const type = (sk && sk.type) || 'physical';
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    ctx.fillStyle = o.dim ? '#4a4366' : col;
    ctx.strokeStyle = o.dim ? '#4a4366' : col;
    ctx.lineWidth = 2;
    if (type === 'physical') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.6, r * 0.6); ctx.lineTo(r * 0.55, -r * 0.55);
      ctx.stroke();
      ctx.fillRect(-r * 0.6, r * 0.15, r * 0.5, 2);
      ctx.fillRect(-r * 0.25, r * 0.1, 2, r * 0.5);
    } else if (type === 'magical') {
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const rr = k % 2 === 0 ? r * 0.7 : r * 0.28;
        const a = -Math.PI / 2 + k * Math.PI / 4;
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
    } else if (type === 'heal') {
      ctx.fillRect(-r * 0.18, -r * 0.6, r * 0.36, r * 1.2);
      ctx.fillRect(-r * 0.6, -r * 0.18, r * 1.2, r * 0.36);
    } else if (type === 'buff' || type === 'debuff') {
      const d = type === 'buff' ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(0, d * r * 0.65); ctx.lineTo(r * 0.55, -d * r * 0.05); ctx.lineTo(r * 0.2, -d * r * 0.05);
      ctx.lineTo(r * 0.2, -d * r * 0.6); ctx.lineTo(-r * 0.2, -d * r * 0.6); ctx.lineTo(-r * 0.2, -d * r * 0.05);
      ctx.lineTo(-r * 0.55, -d * r * 0.05);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  };

  UI.skillCostText = function(sk){
    const c = (sk && sk.cost) || {};
    if (c.mp) return { text: T('skill_cost_mp', { n: c.mp }), color: C.blue };
    if (c.sp) return { text: T('skill_cost_sp', { n: c.sp }), color: '#a6ef6c' };
    return { text: T('skill_cost_free'), color: C.dim };
  };

  UI.skillEffectLines = function(sk){
    const out = [];
    ((sk && sk.effects) || []).forEach(function(e){
      const chance = e.chance != null && e.chance < 1 ? ' (' + T('skill_chance', { n: pct(e.chance) }) + ')' : (e.chance > 1 && e.chance < 100 ? ' (' + T('skill_chance', { n: e.chance }) + ')' : '');
      if (e.kind === 'buff') out.push({ text: T('effect_buff', { stat: UI.statLabel(e.stat), pct: pct(e.pct), turns: e.turns || 3 }) + chance, color: C.teal });
      else if (e.kind === 'debuff') out.push({ text: T('effect_debuff', { stat: UI.statLabel(e.stat), pct: pct(e.pct), turns: e.turns || 3 }) + chance, color: C.violet });
      else if (e.kind === 'regen') out.push({ text: T('effect_regen', { turns: e.turns || 3 }), color: C.green });
      else if (e.kind === 'dot') out.push({ text: T('effect_dot', { turns: e.turns || 3 }) + chance, color: '#b6e36a' });
      else if (e.kind === 'stun') out.push({ text: T('effect_stun', { chance: pct(e.chance == null ? 1 : e.chance) }), color: C.amber });
      else if (e.kind === 'taunt') out.push({ text: T('effect_taunt'), color: C.amber });
      else if (e.kind === 'cleanse') out.push({ text: T('effect_cleanse'), color: C.teal });
    });
    return out;
  };

  function sectionLabel(ctx, label, x, y, w){
    UI.text(ctx, String(label).toUpperCase(), x, y, { size: 8, color: C.gold });
    const lw = UI.measure(ctx, String(label).toUpperCase(), 8);
    ctx.save();
    ctx.fillStyle = 'rgba(232,192,106,0.35)';
    ctx.fillRect(Math.round(x + lw + 6), Math.round(y + 5), Math.max(0, Math.round(w - lw - 6)), 1);
    ctx.restore();
  }

  const MENU_WEAPON = { spellblade: 'sword', knight: 'sword', tank: 'shield', assassin: 'dagger', bruiser: 'axe', mage: 'staff', cleric: 'staff', ranger: 'bow', summoner: 'staff' };
  const lookCache = {};
  function battlerImage(id, frame){
    const def = UI.charDef(id);
    if (!def || !def.look || !G.Art || !G.Art.battler) return null;
    const m = UI.member(id);
    const classId = (m && m.classId) || def.classId;
    const items = UI.data('items') || {};
    const wid = m && m.equip && m.equip.weapon;
    const wt = (wid && items[wid] && items[wid].wtype) || MENU_WEAPON[classId] || 'sword';
    const ck = id + '|' + wt;
    if (!lookCache[ck]) lookCache[ck] = Object.assign({}, def.look, { weapon: wt });
    try { return G.Art.battler(lookCache[ck], { pose: 'idle', frame: frame || 0 }); } catch (e) { return null; }
  }

  G.Scenes.Menu = function(opts){
    opts = opts || {};
    const tabIndex = typeof opts.tab === 'string' ? TABS.findIndex(function(tb){ return tb.id === opts.tab; }) : Number(opts.tab) || 0;
    let tab = UI.clamp(tabIndex >= 0 ? tabIndex : 0, 0, TABS.length - 1);
    let t = 0;
    let tabT = 0;
    let closing = false;
    let closeT = 0;
    let prompt = null;
    let promptCb = null;
    const motes = [];
    for (let i = 0; i < 26; i++) motes.push({ x: Math.random() * W, y: Math.random() * H, s: 4 + Math.random() * 10, p: Math.random() * 6 });

    const st = {
      items: { filter: 0, index: 0, mode: 'list', target: 0 },
      equip: { member: 0, focus: 'members', slot: 0, pick: 0 },
      skills: { member: 0, focus: 'members', node: 0, flash: 0, flashNode: -1 },
      status: { member: 0, focus: 'members', row: 0, pending: {} },
      quests: { kind: 0, index: 0 },
      party: { row: 0, col: 0, picked: null },
      journal: { index: 0, flip: 0 },
      save: { index: 0, slots: [] }
    };
    let settingsPanel = null;

    const ask = function(text, cb, options, o){
      prompt = UI.prompt(text, options || [T('ui_yes'), T('ui_no')], Object.assign({ cancelIndex: 1 }, o || {}));
      promptCb = cb;
    };

    const close = function(){
      if (closing) return;
      UI.sfx('cancel');
      closing = true;
      closeT = 0;
    };

    const refreshSaves = function(){
      st.save.slots = G.Save && G.Save.list ? G.Save.list() : [1, 2, 3].map(function(n){ return { slot: n, exists: false }; });
    };

    const switchTab = function(dir){
      tab = (tab + dir + TABS.length) % TABS.length;
      tabT = 0;
      UI.sfx('cursor');
      ['equip', 'skills', 'status'].forEach(function(k){ st[k].focus = 'members'; });
      st.status.pending = {};
      st.items.mode = 'list';
      st.party.picked = null;
      if (TABS[tab].id === 'save') refreshSaves();
      if (TABS[tab].id === 'settings') settingsPanel = UI.SettingsPanel ? UI.SettingsPanel({ key: 'menu' }) : null;
    };

    const tabLocked = function(){
      const id = TABS[tab].id;
      if (id === 'settings' && settingsPanel && settingsPanel.busy()) return true;
      if (id === 'status' && st.status.focus === 'content' && Object.keys(st.status.pending).some(function(k){ return st.status.pending[k] > 0; })) return false;
      return false;
    };

    const memberAt = function(i){ return UI.roster()[i] || null; };

    const updateMembers = function(s){
      const n = UI.roster().length;
      s.member = UI.nav(UI.clamp(s.member, 0, Math.max(0, n - 1)), n);
      if (UI.pressed('confirm') && n) { UI.sfx('confirm'); s.focus = 'content'; return 'enter'; }
      if (UI.pressed('cancel')) { close(); return 'close'; }
      return null;
    };

    const U = {};

    U.items = function(){
      const s = st.items;
      const filters = itemFilters();
      const list = UI.inventory(filters[s.filter].fn);
      if (s.mode === 'target') {
        const party = (G.Party && G.Party.active ? G.Party.active() : UI.activeIds().map(UI.member)).filter(Boolean);
        s.target = UI.nav(s.target, party.length);
        if (UI.pressed('cancel')) { UI.sfx('cancel'); s.mode = 'list'; return; }
        if (UI.pressed('confirm')) {
          const e = list[s.index];
          if (!e) { s.mode = 'list'; return; }
          const target = e.item.target;
          const ids = (target === 'party' || target === 'allAllies') ? party.map(function(m){ return m.id; }) : [party[s.target] && party[s.target].id];
          useItem(e, ids);
          if (!UI.itemCount(e.id)) s.mode = 'list';
        }
        return;
      }
      if (UI.rep('left')) { s.filter = (s.filter + filters.length - 1) % filters.length; s.index = 0; UI.sfx('cursor'); }
      else if (UI.rep('right')) { s.filter = (s.filter + 1) % filters.length; s.index = 0; UI.sfx('cursor'); }
      s.index = UI.nav(UI.clamp(s.index, 0, Math.max(0, list.length - 1)), list.length);
      if (UI.pressed('cancel')) { close(); return; }
      if (UI.pressed('confirm')) {
        const e = list[s.index];
        if (!e) return;
        const it = e.item;
        const fieldOk = it.kind === 'consumable' && (it.use === 'field' || it.use === 'both');
        if (!fieldOk) { UI.sfx('error'); UI.toast(T('menu_cannot_use_here'), 'error'); return; }
        if (it.target === 'enemy' || it.target === 'allEnemies') { UI.sfx('error'); UI.toast(T('menu_cannot_use_here'), 'error'); return; }
        UI.sfx('confirm');
        s.mode = 'target';
        s.target = 0;
      }
    };

    const useItem = function(e, ids){
      let r = null;
      if (G.Inv && G.Inv.useField) {
        try { r = G.Inv.useField(e.id, ids); } catch (err) { r = { ok: false, msg: T('menu_no_effect') }; }
      }
      if (!r) r = { ok: false, msg: T('menu_cannot_use_here') };
      if (r.ok) {
        UI.sfx(e.item.effect && (e.item.effect.heal || e.item.effect.healPct || e.item.effect.revive) ? 'heal' : 'confirm');
        UI.toast(r.msg ? L(r.msg) : T('menu_item_used', { item: L(e.item.name) }), 'info');
        if (r.close) close();
      } else {
        UI.sfx('error');
        UI.toast(r.msg ? L(r.msg) : T('menu_no_effect'), 'error');
      }
    };

    const itemFilters = function(){
      return [
        { label: T('menu_filter_all'), fn: null },
        { label: T('kind_consumable'), fn: function(it){ return it.kind === 'consumable'; } },
        { label: T('menu_equip'), fn: function(it){ return EQUIP_KINDS.indexOf(it.kind) >= 0; } },
        { label: T('kind_key'), fn: function(it){ return it.kind === 'key'; } }
      ];
    };

    const equipCandidates = function(m, slot){
      const list = UI.inventory(function(it){ return slotOf(it) === slot; });
      const out = [];
      if (m && m.equip && m.equip[slot]) out.push({ unequip: true });
      list.forEach(function(e){
        const r = UI.canEquip(m, e.id);
        out.push({ id: e.id, item: e.item, count: e.count, ok: r.ok, reason: r.reason });
      });
      return out;
    };

    U.equip = function(){
      const s = st.equip;
      if (s.focus === 'members') { updateMembers(s); return; }
      const m = memberAt(s.member);
      if (!m) { s.focus = 'members'; return; }
      if (s.focus === 'content') {
        s.slot = UI.nav(s.slot, SLOTS.length);
        if (UI.rep('left') || UI.rep('right')) {
          const n = UI.roster().length;
          s.member = (s.member + (UI.rep('left') ? -1 : 1) + n) % n;
          UI.sfx('cursor');
        }
        if (UI.pressed('cancel')) { UI.sfx('cancel'); s.focus = 'members'; return; }
        if (UI.pressed('confirm')) { UI.sfx('confirm'); s.focus = 'pick'; s.pick = 0; }
        return;
      }
      const slot = SLOTS[s.slot];
      const cands = equipCandidates(m, slot);
      s.pick = UI.nav(UI.clamp(s.pick, 0, Math.max(0, cands.length - 1)), cands.length);
      if (UI.pressed('cancel')) { UI.sfx('cancel'); s.focus = 'content'; return; }
      if (UI.pressed('confirm')) {
        const c = cands[s.pick];
        if (!c) { UI.sfx('error'); return; }
        if (c.unequip) {
          const old = m.equip[slot];
          if (G.Inv && G.Inv.unequip) G.Inv.unequip(m.id, slot);
          UI.sfx('confirm');
          UI.toast(T('equip_removed', { name: UI.charName(m.id), item: L((itemsDb()[old] || {}).name) }), 'info');
          s.focus = 'content';
          return;
        }
        if (!c.ok) { UI.sfx('error'); UI.toast(c.reason || T('equip_cannot'), 'error'); return; }
        let r = { ok: false };
        if (G.Inv && G.Inv.equip) {
          try { r = G.Inv.equip(m.id, c.id) || { ok: false }; } catch (e) { r = { ok: false }; }
        }
        if (r.ok) {
          UI.sfx('buff');
          UI.toast(T('equip_done', { name: UI.charName(m.id), item: L(c.item.name) }), 'item', { icon: c.item.icon, tier: c.item.tier });
          s.focus = 'content';
        } else {
          UI.sfx('error');
          UI.toast(r.reason ? L(r.reason) : T('equip_cannot'), 'error');
        }
      }
    };

    const treeCache = {};
    const treeLayout = function(m, area){
      const trees = UI.data('skillTrees');
      const nodes = (m && trees[m.id]) || (m && trees[m.classId]) || [];
      const key = (m ? m.id : '') + ':' + nodes.length + ':' + area.x + ':' + area.w;
      if (treeCache[key]) return treeCache[key];
      const byId = {};
      nodes.forEach(function(n, i){ byId[n.skill] = i; });
      const depth = {};
      const dfs = function(i, guard){
        if (depth[i] != null) return depth[i];
        if (guard > 20) return 0;
        const req = (nodes[i].req && nodes[i].req.skills) || [];
        let d = 0;
        req.forEach(function(id){ if (byId[id] != null) d = Math.max(d, dfs(byId[id], guard + 1) + 1); });
        depth[i] = d;
        return d;
      };
      nodes.forEach(function(n, i){ dfs(i, 0); });
      const rows = [];
      nodes.forEach(function(n, i){ (rows[depth[i]] = rows[depth[i]] || []).push(i); });
      const pos = [];
      const maxD = Math.max(1, rows.length - 1);
      const gap = Math.min(56, (area.h - 36) / maxD);
      rows.forEach(function(row, d){
        if (!row) return;
        if (d > 0) {
          row.sort(function(a, b){
            const pa = ((nodes[a].req && nodes[a].req.skills) || []).map(function(id){ return pos[byId[id]] ? pos[byId[id]].x : 0; });
            const pb = ((nodes[b].req && nodes[b].req.skills) || []).map(function(id){ return pos[byId[id]] ? pos[byId[id]].x : 0; });
            const avg = function(arr){ return arr.length ? arr.reduce(function(x, y){ return x + y; }, 0) / arr.length : 0; };
            return avg(pa) - avg(pb);
          });
        }
        row.forEach(function(i, k){
          pos[i] = { x: Math.round(area.x + (k + 0.5) * area.w / row.length), y: Math.round(area.y + 16 + d * gap) };
        });
      });
      const res = { nodes: nodes, pos: pos, byId: byId };
      treeCache[key] = res;
      return res;
    };

    const skillInfo = function(m, node){
      const sk = skillsDb()[node.skill] || { id: node.skill, name: node.skill, maxLevel: 5 };
      const lvl = (m.skills || {})[node.skill] || 0;
      const max = sk.maxLevel || 5;
      const req = node.req || {};
      const reasons = [];
      if (req.level && (m.level || 1) < req.level) reasons.push(T('skill_req_level', { level: req.level }));
      (req.skills || []).forEach(function(id){
        if (!((m.skills || {})[id] > 0)) reasons.push(T('skill_req_skill', { skill: L((skillsDb()[id] || {}).name) || id }));
      });
      const cost = node.cost || 1;
      return { sk: sk, lvl: lvl, max: max, reasons: reasons, cost: cost, maxed: lvl >= max, locked: reasons.length > 0, affordable: (m.skillPoints || 0) >= cost };
    };

    const learnSkill = function(m, node, info){
      let done = false;
      const fns = [
        G.Party && G.Party.learnSkill && function(){ return G.Party.learnSkill(m.id, node.skill); },
        G.Stats && G.Stats.learnSkill && function(){ return G.Stats.learnSkill(m, node.skill); }
      ].filter(Boolean);
      const before = (m.skills || {})[node.skill] || 0;
      for (let i = 0; i < fns.length && !done; i++) {
        try { fns[i](); } catch (e) {}
        done = ((m.skills || {})[node.skill] || 0) > before;
      }
      if (!done) {
        m.skills = m.skills || {};
        m.skills[node.skill] = before + 1;
        m.skillPoints = Math.max(0, (m.skillPoints || 0) - info.cost);
      }
      UI.sfx('levelup');
      const name = L(info.sk.name);
      UI.toast(before === 0 ? T('skill_learned', { skill: name }) : T('skill_upgraded', { skill: name, level: before + 1 }), 'done', { header: T('skill_tree') });
    };

    const TREE_AREA = { x: 182, y: 70, w: 250, h: 246 };

    U.skills = function(){
      const s = st.skills;
      if (s.flash > 0) s.flash -= 1 / 60;
      if (s.focus === 'members') { if (updateMembers(s) === 'enter') s.node = 0; return; }
      const m = memberAt(s.member);
      if (!m) { s.focus = 'members'; return; }
      const tree = treeLayout(m, TREE_AREA);
      if (UI.pressed('cancel')) { UI.sfx('cancel'); s.focus = 'members'; return; }
      if (!tree.nodes.length) return;
      const dirs = [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]];
      dirs.forEach(function(d){
        if (!UI.rep(d[0])) return;
        const p0 = tree.pos[s.node];
        let best = -1;
        let bestScore = 1e9;
        tree.pos.forEach(function(p, i){
          if (i === s.node || !p) return;
          const dx = p.x - p0.x;
          const dy = p.y - p0.y;
          const along = dx * d[1] + dy * d[2];
          if (along <= 0) return;
          const across = Math.abs(dx * d[2]) + Math.abs(dy * d[1]);
          const score = along + across * 2.2;
          if (score < bestScore) { bestScore = score; best = i; }
        });
        if (best >= 0) { s.node = best; UI.sfx('cursor'); }
      });
      if (UI.pressed('confirm')) {
        const node = tree.nodes[s.node];
        const info = skillInfo(m, node);
        if (info.maxed || info.locked || !info.affordable) {
          UI.sfx('error');
          UI.toast(info.maxed ? T('skill_maxed') : (info.locked ? info.reasons[0] : T('skill_no_points')), 'error');
          return;
        }
        UI.sfx('confirm');
        ask(T('skill_learn_confirm', { n: info.cost, skill: L(info.sk.name) }), function(r){
          if (r === 0) { learnSkill(m, node, info); s.flash = 0.6; s.flashNode = s.node; }
        });
      }
    };

    const STAT_ROWS = ['hp', 'mp', 'sp', 'atk', 'mag', 'def', 'res', 'spd', 'crit'];

    const pendingTotal = function(){
      const p = st.status.pending;
      return Object.keys(p).reduce(function(a, k){ return a + (p[k] || 0); }, 0);
    };

    U.status = function(){
      const s = st.status;
      if (s.focus === 'members') { if (updateMembers(s) === 'enter') { s.row = 0; s.pending = {}; } return; }
      const m = memberAt(s.member);
      if (!m) { s.focus = 'members'; return; }
      const rows = STAT_ROWS.length + 2;
      s.row = UI.nav(s.row, rows);
      const avail = (m.statPoints || 0) - pendingTotal();
      if (s.row < STAT_ROWS.length) {
        const k = STAT_ROWS[s.row];
        if (UI.rep('right')) {
          if (avail > 0) { s.pending[k] = (s.pending[k] || 0) + 1; UI.sfx('cursor'); }
          else UI.sfx('error');
        } else if (UI.rep('left')) {
          if (s.pending[k] > 0) { s.pending[k]--; UI.sfx('cursor'); }
        }
      }
      if (UI.pressed('cancel')) { UI.sfx('cancel'); s.pending = {}; s.focus = 'members'; return; }
      if (UI.pressed('confirm')) {
        if (s.row === STAT_ROWS.length + 1) { s.pending = {}; UI.sfx('cancel'); return; }
        if (s.row < STAT_ROWS.length && avail > 0) {
          const k = STAT_ROWS[s.row];
          s.pending[k] = (s.pending[k] || 0) + 1;
          UI.sfx('cursor');
          return;
        }
        if (pendingTotal() <= 0) { UI.sfx('error'); UI.toast(T('alloc_none'), 'error'); return; }
        Object.keys(s.pending).forEach(function(k){
          const n = s.pending[k];
          if (!n) return;
          let ok = false;
          if (G.Stats && G.Stats.allocate) {
            const before = (m.alloc || {})[k] || 0;
            try { G.Stats.allocate(m, k, n); } catch (e) {}
            ok = ((m.alloc || {})[k] || 0) > before;
          }
          if (!ok) {
            m.alloc = m.alloc || {};
            m.alloc[k] = (m.alloc[k] || 0) + n;
            m.statPoints = Math.max(0, (m.statPoints || 0) - n);
          }
        });
        s.pending = {};
        UI.sfx('levelup');
        UI.toast(T('alloc_done'), 'done', { header: UI.charName(m.id) });
      }
    };

    const questList = function(kind){
      const s = S();
      const db = UI.data('quests');
      const qs = (s && s.quests) || {};
      const fromEntry = function(e){ return { id: e.id, q: e.def || db[e.id], st: e.state || qs[e.id], entry: e }; };
      let active = [];
      if (G.Quests && typeof G.Quests.active === 'function') {
        active = (G.Quests.active(kind) || []).filter(function(e){ return e && (e.def || db[e.id]); }).map(fromEntry);
      } else {
        active = Object.keys(qs).filter(function(id){ return qs[id] && qs[id].status === 'active'; }).map(function(id){ return { id: id, q: db[id], st: qs[id] }; });
      }
      const seen = {};
      active.forEach(function(e){ seen[e.id] = true; });
      const done = Object.keys(qs).filter(function(id){ return !seen[id] && qs[id] && qs[id].status === 'done'; }).map(function(id){
        const ent = G.Quests && typeof G.Quests.entry === 'function' ? G.Quests.entry(id) : null;
        return ent ? fromEntry(ent) : { id: id, q: db[id], st: qs[id] };
      });
      return active.concat(done).filter(function(e){
        return e.q && e.st && (e.q.kind || 'side') === kind;
      }).sort(function(a, b){
        const da = a.st.status === 'done' ? 1 : 0;
        const db2 = b.st.status === 'done' ? 1 : 0;
        if (da !== db2) return da - db2;
        return (a.q.chapter || 0) - (b.q.chapter || 0);
      });
    };

    U.quests = function(){
      const s = st.quests;
      if (UI.rep('left') || UI.rep('right')) { s.kind = 1 - s.kind; s.index = 0; UI.sfx('cursor'); }
      const list = questList(s.kind === 0 ? 'main' : 'side');
      s.index = UI.nav(UI.clamp(s.index, 0, Math.max(0, list.length - 1)), list.length);
      if (UI.pressed('cancel')) close();
    };

    const partyGrid = function(){
      const active = UI.activeIds();
      const roster = (S() && (S().roster || S().party)) || [];
      const reserve = roster.filter(function(id){ return active.indexOf(id) < 0; });
      const top = [];
      for (let i = 0; i < MAX_PARTY; i++) top.push(active[i] || null);
      return { top: top, reserve: reserve, active: active };
    };

    const applyParty = function(ids){
      ids = ids.filter(Boolean).slice(0, MAX_PARTY);
      if (!ids.length) { UI.sfx('error'); UI.toast(T('party_min'), 'error'); return false; }
      if (G.Party && G.Party.setActive) {
        try { G.Party.setActive(ids); } catch (e) {}
      }
      if (S() && JSON.stringify(S().party) !== JSON.stringify(ids)) S().party = ids;
      return true;
    };

    U.party = function(){
      const s = st.party;
      const g = partyGrid();
      const rowLen = function(r){ return r === 0 ? MAX_PARTY : Math.max(1, g.reserve.length); };
      if (UI.rep('up') || UI.rep('down')) {
        if (g.reserve.length) { s.row = 1 - s.row; s.col = UI.clamp(s.col, 0, rowLen(s.row) - 1); UI.sfx('cursor'); }
      }
      if (UI.rep('left')) { s.col = (s.col + rowLen(s.row) - 1) % rowLen(s.row); UI.sfx('cursor'); }
      if (UI.rep('right')) { s.col = (s.col + 1) % rowLen(s.row); UI.sfx('cursor'); }
      if (s.row === 1 && !g.reserve.length) s.row = 0;
      if (UI.pressed('cancel')) {
        if (s.picked) { s.picked = null; UI.sfx('cancel'); }
        else close();
        return;
      }
      if (!UI.pressed('confirm')) return;
      const idAt = function(p){ return p.row === 0 ? g.top[p.col] : g.reserve[p.col]; };
      if (!s.picked) {
        if (!idAt(s) && s.row === 1) { UI.sfx('error'); return; }
        s.picked = { row: s.row, col: s.col };
        UI.sfx('confirm');
        return;
      }
      const a = s.picked;
      const b = { row: s.row, col: s.col };
      s.picked = null;
      if (a.row === b.row && a.col === b.col) { UI.sfx('cancel'); return; }
      const top = g.top.slice();
      const reserve = g.reserve.slice();
      const get = function(p){ return p.row === 0 ? top[p.col] : reserve[p.col]; };
      const set = function(p, v){ if (p.row === 0) top[p.col] = v; else reserve[p.col] = v; };
      const va = get(a);
      const vb = get(b);
      if (!va && !vb) { UI.sfx('error'); return; }
      if (a.row === 0 && b.row === 0) {
        set(a, vb); set(b, va);
      } else {
        const topP = a.row === 0 ? a : b;
        const resP = a.row === 0 ? b : a;
        const incoming = get(resP);
        const outgoing = get(topP);
        set(topP, incoming);
        if (outgoing) set(resP, outgoing);
      }
      const ids = top.filter(Boolean);
      if (applyParty(ids)) {
        UI.sfx('confirm');
        const ng = partyGrid();
        if (s.row === 1 && s.col >= ng.reserve.length) s.col = Math.max(0, ng.reserve.length - 1);
        if (!ng.reserve.length) s.row = 0;
      }
    };

    const journalEntries = function(){
      const s = S();
      const db = UI.data('journal');
      return ((s && s.journal) || []).map(function(id){ return { id: id, e: db[id] }; }).filter(function(x){ return x.e; });
    };

    U.journal = function(){
      const s = st.journal;
      const list = journalEntries();
      const prev = s.index;
      s.index = UI.nav(UI.clamp(s.index, 0, Math.max(0, list.length - 1)), list.length);
      if (UI.rep('left')) s.index = Math.max(0, s.index - 1);
      if (UI.rep('right')) s.index = Math.min(list.length - 1, s.index + 1);
      if (s.index !== prev) { s.flip = 1; UI.sfx('text'); }
      if (s.flip > 0) s.flip = Math.max(0, s.flip - 1 / 15);
      if (UI.pressed('cancel')) close();
    };

    U.settings = function(dt){
      if (!settingsPanel && UI.SettingsPanel) settingsPanel = UI.SettingsPanel({ key: 'menu' });
      if (!settingsPanel) { if (UI.pressed('cancel')) close(); return; }
      if (settingsPanel.update(dt) === 'back') close();
    };

    U.save = function(){
      const s = st.save;
      if (!s.slots.length) refreshSaves();
      const n = s.slots.length + 1;
      s.index = UI.nav(s.index, n);
      if (UI.pressed('cancel')) { close(); return; }
      if (!UI.pressed('confirm')) return;
      if (s.index === s.slots.length) {
        UI.sfx('confirm');
        ask(T('menu_to_title_confirm'), function(r){
          if (r !== 0) return;
          G.Engine.fade(function(){
            if (G.Engine.setScene && G.Scenes.Title) G.Engine.setScene(G.Scenes.Title());
          }, 0.6);
          closing = true;
          closeT = 0;
        });
        return;
      }
      const slot = s.slots[s.index];
      const doSave = function(){
        const ok = G.Save && G.Save.save ? G.Save.save(slot.slot) : false;
        if (ok) { UI.sfx('confirm'); UI.toast(T('save_done', { n: slot.slot }), 'save'); }
        else { UI.sfx('error'); UI.toast(T('save_failed'), 'error'); }
        refreshSaves();
      };
      UI.sfx('confirm');
      if (slot.exists) ask(T('save_overwrite', { n: slot.slot }), function(r){ if (r === 0) doSave(); });
      else doSave();
    };

    const D = {};

    function drawMembersColumn(ctx, s, focused){
      const list = UI.roster();
      UI.list(ctx, {
        key: 'menu:members',
        x: 20, y: 44, w: 148, h: 276, rowH: 46,
        items: list,
        index: s.member,
        focused: focused,
        cursor: focused,
        showSel: true,
        drawItem: function(c, m, x, y, w, h, sel){
          UI.memberCard(c, m, x + 6, y + 5, w - 10, { portrait: 32, key: 'mcol' });
          if (m.statPoints > 0 || m.skillPoints > 0) {
            const pts = TABS[tab].id === 'skills' ? m.skillPoints : (TABS[tab].id === 'status' ? m.statPoints : 0);
            if (pts > 0) {
              c.save();
              c.fillStyle = '#0b0817';
              c.beginPath(); c.arc(x + 34, y + 9, 6, 0, Math.PI * 2); c.fill();
              c.fillStyle = TABS[tab].id === 'skills' ? C.teal : C.gold;
              c.beginPath(); c.arc(x + 34, y + 9, 5, 0, Math.PI * 2); c.fill();
              c.restore();
              UI.text(c, pts, x + 34, y + 5, { size: 8, align: 'center', color: '#0b0817', shadow: false });
            }
          }
          if (!sel || !focused) {
            c.save();
            c.globalAlpha = sel ? 0 : 0.18;
            c.fillStyle = '#05030c';
            c.fillRect(x, y, w, h);
            c.restore();
          }
        }
      });
      ctx.save();
      ctx.fillStyle = 'rgba(232,192,106,0.25)';
      ctx.fillRect(173, 42, 1, 280);
      ctx.restore();
    }

    D.items = function(ctx){
      const s = st.items;
      const filters = itemFilters();
      UI.tabs(ctx, 22, 42, 308, filters.map(function(f){ return f.label; }), s.filter, { key: 'menu:itf', hints: false, h: 16 });
      UI.arrow(ctx, 16, 50, 'left', C.faint);
      UI.arrow(ctx, 336, 50, 'right', C.faint);
      const list = UI.inventory(filters[s.filter].fn);
      UI.list(ctx, {
        key: 'menu:items', x: 26, y: 66, w: 300, h: 254, rowH: 20,
        items: list, index: s.index, focused: s.mode === 'list', empty: T('menu_no_items'),
        drawItem: function(c, e, x, y, w, h, sel){
          const it = e.item;
          UI.itemIcon(c, it, x + 6, y + 2);
          const usable = it.kind === 'consumable' && (it.use === 'field' || it.use === 'both');
          UI.tierText(c, L(it.name), it.tier || 'common', x + 28, y + 4, { size: 11, maxW: w - 90 });
          if (it.kind === 'consumable' && !usable) {
            UI.text(c, '⚔', x + w - 46, y + 4, { size: 9, color: C.faint, align: 'right' });
          }
          UI.text(c, '×' + e.count, x + w - 8, y + 4, { size: 10, align: 'right', color: sel ? C.goldLight : C.dim });
        }
      });
      const e = list[UI.clamp(s.index, 0, list.length - 1)];
      drawItemDetail(ctx, e, 340, 42, 284, 278);
      if (s.mode === 'target' && e) drawTargetPicker(ctx, e);
    };

    function drawItemDetail(ctx, e, x, y, w, h){
      UI.panel(ctx, x, y, w, h, { style: 'dark', shadow: false });
      if (!e) {
        UI.text(ctx, T('menu_no_items'), x + w / 2, y + h / 2 - 6, { size: 11, align: 'center', color: C.faint });
        return;
      }
      const it = e.item;
      UI.iconFrame(ctx, it, x + 14, y + 14, 40);
      UI.tierText(ctx, L(it.name), it.tier || 'common', x + 64, y + 16, { size: 13, maxW: w - 76 });
      let bx = x + 64;
      bx += UI.tierBadge(ctx, it.tier, bx, y + 36) + 6;
      const kindLabel = T('kind_' + it.kind) + (it.wtype ? ' · ' + T('wtype_' + it.wtype) : '');
      UI.text(ctx, kindLabel, bx, y + 36, { size: 9, color: C.dim, maxW: x + w - bx - 8 });
      UI.divider(ctx, x + 12, y + 62, w - 24);
      let cy = y + 70;
      cy += UI.paragraph(ctx, L(it.desc), x + 14, cy, w - 28, { size: 10, color: C.text, maxLines: 4 }) + 6;
      const lines = UI.itemLines(it);
      if (lines.length) {
        sectionLabel(ctx, T('menu_effect'), x + 14, cy, w - 28);
        cy += 13;
        lines.slice(0, 5).forEach(function(l){
          UI.text(ctx, '◆', x + 16, cy + 1, { size: 7, color: l.color });
          UI.text(ctx, l.text, x + 26, cy, { size: 10, color: l.color, maxW: w - 40 });
          cy += 13;
        });
        cy += 4;
      }
      if (it.stats) {
        sectionLabel(ctx, T('equip_stats'), x + 14, cy, w - 28);
        cy += 14;
        cy += UI.statChips(ctx, it.stats, x + 14, cy, w - 28) + 4;
      }
      const req = UI.reqLines(it);
      if (req.length && cy < y + h - 40) {
        sectionLabel(ctx, T('equip_requirements'), x + 14, cy, w - 28);
        cy += 13;
        req.slice(0, 3).forEach(function(r){ UI.text(ctx, r, x + 18, cy, { size: 9, color: C.amber, maxW: w - 36 }); cy += 12; });
      }
      const fy = y + h - 22;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(x + 8, fy - 4, w - 16, 18);
      ctx.restore();
      UI.text(ctx, T('menu_owned') + ': ' + e.count, x + 14, fy, { size: 10, color: C.goldLight });
      if (it.kind === 'consumable' && it.use) UI.text(ctx, T('use_' + it.use), x + w - 14, fy, { size: 9, align: 'right', color: C.teal });
      else if (it.price) UI.text(ctx, T('shop_sell_price', { price: Math.floor(it.price / 2) }), x + w - 14, fy, { size: 9, align: 'right', color: C.dim });
    }

    function drawTargetPicker(ctx, e){
      const party = (G.Party && G.Party.active ? G.Party.active() : UI.activeIds().map(UI.member)).filter(Boolean);
      const all = e.item.target === 'party' || e.item.target === 'allAllies';
      const w = 230;
      const h = party.length * 50 + 36;
      const x = 372;
      const y = Math.round(H / 2 - h / 2);
      UI.dim(ctx, 0.35);
      UI.panel(ctx, x, y, w, h, { style: 'gold', title: T('menu_use_on') });
      party.forEach(function(m, i){
        const ry = y + 20 + i * 50;
        if (all || i === st.items.target) UI.highlight(ctx, x + 8, ry - 2, w - 16, 46);
        UI.memberCard(ctx, m, x + 16, ry + 2, w - 32, { portrait: 36, key: 'tp' });
      });
      if (!all) UI.cursor(ctx, x + 12, y + 20 + st.items.target * 50 + 20);
      else party.forEach(function(m, i){ UI.cursor(ctx, x + 12, y + 20 + i * 50 + 20); });
    }

    D.equip = function(ctx){
      const s = st.equip;
      drawMembersColumn(ctx, s, s.focus === 'members');
      const m = memberAt(s.member);
      if (!m) return;
      const slot = SLOTS[s.slot];
      UI.panel(ctx, 180, 42, 250, 126, { style: 'dark', shadow: false });
      SLOTS.forEach(function(sl, i){
        const ry = 50 + i * 23;
        const on = i === s.slot && s.focus !== 'members';
        if (on) UI.highlight(ctx, 188, ry, 234, 21, { dim: s.focus === 'pick' });
        UI.text(ctx, T('slot_' + sl), 196, ry + 6, { size: 9, color: on ? C.gold : C.dim, maxW: 64 });
        const id = m.equip && m.equip[sl];
        const it = id ? itemsDb()[id] : null;
        if (it) {
          UI.itemIcon(ctx, it, 264, ry + 2);
          UI.tierText(ctx, L(it.name), it.tier || 'common', 284, ry + 5, { size: 11, maxW: 132 });
        } else {
          UI.text(ctx, '— ' + T('equip_none') + ' —', 284, ry + 5, { size: 10, color: C.faint });
        }
      });
      if (s.focus === 'content') UI.cursor(ctx, 192, 50 + s.slot * 23 + 10);
      const cands = s.focus === 'pick' ? equipCandidates(m, slot) : [];
      const cur = cands[UI.clamp(s.pick, 0, Math.max(0, cands.length - 1))];
      UI.panel(ctx, 180, 174, 250, 146, { style: s.focus === 'pick' ? 'default' : 'dark', shadow: false, title: s.focus === 'pick' ? T('slot_' + slot) : null });
      if (s.focus === 'pick') {
        UI.list(ctx, {
          key: 'menu:pick', x: 190, y: 186, w: 230, h: 90, rowH: 18,
          items: cands, index: s.pick, empty: T('equip_no_items'),
          drawItem: function(c, e, x, y, w, h, sel){
            if (e.unequip) {
              UI.text(c, '✕ ' + T('equip_unequip'), x + 10, y + 4, { size: 10, color: C.red });
              return;
            }
            UI.itemIcon(c, e.item, x + 6, y + 1);
            if (e.ok) UI.tierText(c, L(e.item.name), e.item.tier || 'common', x + 26, y + 3, { size: 10, maxW: w - 60 });
            else UI.text(c, L(e.item.name), x + 26, y + 3, { size: 10, color: C.faint, maxW: w - 60 });
            UI.text(c, e.ok ? '×' + e.count : '⊘', x + w - 6, y + 3, { size: 10, align: 'right', color: e.ok ? C.dim : C.red });
          }
        });
        if (!cands.length) UI.text(ctx, T('equip_no_items'), 305, 220, { size: 10, align: 'center', color: C.faint });
        if (cur && !cur.unequip) {
          UI.divider(ctx, 190, 280, 230);
          if (cur.ok) UI.text(ctx, '✔ ' + T('shop_can_equip'), 194, 286, { size: 10, color: C.green });
          else {
            UI.text(ctx, '⊘ ' + T('equip_cannot'), 194, 286, { size: 10, color: C.red });
            UI.text(ctx, cur.reason, 194, 300, { size: 9, color: '#ffb0a0', maxW: 226 });
          }
        }
      } else {
        const id = m.equip && m.equip[slot];
        const it = id ? itemsDb()[id] : null;
        if (it) {
          UI.iconFrame(ctx, it, 192, 188, 32);
          UI.tierText(ctx, L(it.name), it.tier || 'common', 232, 190, { size: 11, maxW: 186 });
          UI.tierBadge(ctx, it.tier, 232, 206);
          UI.paragraph(ctx, L(it.desc), 192, 228, 226, { size: 9, color: C.dim, maxLines: 3 });
          UI.statChips(ctx, it.stats, 192, 270, 226);
        } else {
          UI.text(ctx, T('slot_' + slot) + ': ' + T('equip_none'), 305, 236, { size: 10, align: 'center', color: C.faint });
        }
      }
      let preview = null;
      if (s.focus === 'pick' && cur) preview = cur.unequip ? UI.previewStats(m, slot, null) : UI.previewStats(m, slot, cur.id);
      drawStatCompare(ctx, m, preview, 436, 42, 188, 278, cur && !cur.unequip && !cur.ok);
    };

    function drawStatCompare(ctx, m, preview, x, y, w, h, blocked){
      UI.panel(ctx, x, y, w, h, { style: 'dark', shadow: false });
      const img = battlerImage(m.id, Math.floor(t * 4) % 4);
      if (img) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        const sc = Math.min(1, 60 / img.height);
        ctx.drawImage(img, Math.round(x + 10), Math.round(y + 8), Math.round(img.width * sc), Math.round(img.height * sc));
        ctx.restore();
      } else {
        UI.portrait(ctx, m.id, x + 12, y + 12, 40, {});
      }
      UI.text(ctx, UI.charName(m.id), x + 66, y + 14, { size: 12, color: C.goldLight, maxW: w - 74 });
      UI.text(ctx, UI.className(m.classId), x + 66, y + 30, { size: 9, color: UI.classColor(m.classId), maxW: w - 74 });
      UI.text(ctx, T('menu_level_short') + ' ' + (m.level || 1), x + 66, y + 44, { size: 9, color: C.dim });
      UI.divider(ctx, x + 10, y + 72, w - 20);
      const cur = UI.memberStats(m);
      STAT_ROWS.forEach(function(k, i){
        const ry = y + 80 + i * 21;
        UI.text(ctx, statName(k), x + 14, ry + 4, { size: 10, color: C.dim });
        const v = cur[k] || 0;
        UI.text(ctx, UI.formatStat(k, v), x + 96, ry + 4, { size: 10, align: 'right', color: C.text });
        if (preview) {
          const nv = preview[k] || 0;
          const d = Math.round((nv - v) * 10) / 10;
          const col = blocked ? C.faint : (d > 0 ? C.green : (d < 0 ? C.red : C.dim));
          UI.text(ctx, '➜', x + 106, ry + 4, { size: 9, color: C.faint });
          UI.text(ctx, UI.formatStat(k, nv), x + 150, ry + 4, { size: 10, align: 'right', color: col });
          if (d !== 0) {
            UI.arrow(ctx, x + 160, ry + 9, d > 0 ? 'up' : 'down', col);
            UI.text(ctx, (d > 0 ? '+' : '') + d, x + w - 8, ry + 5, { size: 8, align: 'right', color: col });
          }
        }
        if (i < STAT_ROWS.length - 1) {
          ctx.save();
          ctx.fillStyle = 'rgba(255,255,255,0.04)';
          ctx.fillRect(x + 10, ry + 19, w - 20, 1);
          ctx.restore();
        }
      });
    }

    D.skills = function(ctx){
      const s = st.skills;
      drawMembersColumn(ctx, s, s.focus === 'members');
      const m = memberAt(s.member);
      if (!m) return;
      UI.panel(ctx, 180, 42, 258, 278, { style: 'dark', shadow: false });
      UI.text(ctx, T('skill_tree'), 192, 50, { size: 10, color: C.gold });
      const pts = m.skillPoints || 0;
      const label = T('skill_points') + ': ';
      const lw = UI.measure(ctx, label + pts, 10);
      UI.text(ctx, label, 426 - lw, 50, { size: 10, color: C.dim });
      UI.text(ctx, String(pts), 426, 50, { size: 10, align: 'right', color: pts > 0 ? C.teal : C.faint, glow: pts > 0 ? 'rgba(79,209,197,0.8)' : null });
      UI.divider(ctx, 190, 64, 238);
      const tree = treeLayout(m, TREE_AREA);
      if (!tree.nodes.length) {
        UI.text(ctx, T('skill_no_tree'), 309, 180, { size: 10, align: 'center', color: C.faint });
        return;
      }
      ctx.save();
      tree.nodes.forEach(function(n, i){
        const p = tree.pos[i];
        ((n.req && n.req.skills) || []).forEach(function(id){
          const pi = tree.byId[id];
          if (pi == null) return;
          const pp = tree.pos[pi];
          const learned = ((m.skills || {})[id] || 0) > 0;
          const open = learned && ((m.skills || {})[n.skill] || 0) > 0;
          ctx.strokeStyle = '#0b0817';
          ctx.lineWidth = 4;
          ctx.beginPath();
          const my = (pp.y + p.y) / 2;
          ctx.moveTo(pp.x, pp.y); ctx.lineTo(pp.x, my); ctx.lineTo(p.x, my); ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.strokeStyle = open ? C.gold : (learned ? 'rgba(79,209,197,0.7)' : '#3a3360');
          ctx.lineWidth = 2;
          ctx.stroke();
          if (learned) {
            const len = Math.abs(my - pp.y) + Math.abs(p.x - pp.x) + Math.abs(p.y - my);
            const d = ((t * 40) + i * 13) % len;
            let fx, fy;
            if (d < Math.abs(my - pp.y)) { fx = pp.x; fy = pp.y + Math.sign(my - pp.y) * d; }
            else if (d < Math.abs(my - pp.y) + Math.abs(p.x - pp.x)) { fx = pp.x + Math.sign(p.x - pp.x) * (d - Math.abs(my - pp.y)); fy = my; }
            else { fx = p.x; fy = my + Math.sign(p.y - my) * (d - Math.abs(my - pp.y) - Math.abs(p.x - pp.x)); }
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(Math.round(fx) - 1, Math.round(fy) - 1, 2, 2);
          }
        });
      });
      ctx.restore();
      tree.nodes.forEach(function(n, i){
        const p = tree.pos[i];
        const info = skillInfo(m, n);
        const sel = i === s.node && s.focus === 'content';
        drawSkillNode(ctx, info, p.x, p.y, sel, s.flash > 0 && s.flashNode === i ? s.flash : 0);
      });
      if (s.focus === 'content') {
        const p = tree.pos[s.node];
        if (p) UI.cursor(ctx, p.x - 16, p.y);
      }
      const node = tree.nodes[UI.clamp(s.node, 0, tree.nodes.length - 1)];
      drawSkillDetail(ctx, m, node, 444, 42, 180, 278, s.focus === 'content');
    };

    function drawSkillNode(ctx, info, x, y, sel, flash){
      const r = 12;
      const learned = info.lvl > 0;
      const can = !info.locked && !info.maxed && info.affordable;
      ctx.save();
      if (sel) {
        ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 6);
        ctx.fillStyle = 'rgba(79,209,197,0.45)';
        ctx.beginPath(); ctx.arc(x, y, r + 6, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
      if (can && !sel) {
        ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 4 + x);
        ctx.strokeStyle = C.teal;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = '#0b0817';
      ctx.beginPath();
      ctx.moveTo(x, y - r - 2); ctx.lineTo(x + r + 2, y); ctx.lineTo(x, y + r + 2); ctx.lineTo(x - r - 2, y);
      ctx.closePath(); ctx.fill();
      const rim = info.maxed ? '#fff36a' : (learned ? C.gold : (info.locked ? '#3a3360' : '#6a6188'));
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.moveTo(x, y - r - 1); ctx.lineTo(x + r + 1, y); ctx.lineTo(x, y + r + 1); ctx.lineTo(x - r - 1, y);
      ctx.closePath(); ctx.fill();
      const g = ctx.createLinearGradient(x, y - r, x, y + r);
      g.addColorStop(0, learned ? '#4a3a7a' : '#221c3e');
      g.addColorStop(1, learned ? '#1a1236' : '#0f0c22');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, y - r + 1); ctx.lineTo(x + r - 1, y); ctx.lineTo(x, y + r - 1); ctx.lineTo(x - r + 1, y);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      UI.skillGlyph(ctx, info.sk, x, y, 9, { dim: !learned && info.locked });
      if (info.locked && !learned) {
        ctx.save();
        ctx.fillStyle = '#0b0817';
        ctx.fillRect(x + 4, y + 3, 8, 7);
        ctx.fillStyle = '#8a82a8';
        ctx.fillRect(x + 5, y + 6, 6, 4);
        ctx.strokeStyle = '#8a82a8';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(x + 8, y + 6, 2, Math.PI, 0); ctx.stroke();
        ctx.restore();
      }
      for (let k = 0; k < info.max; k++) {
        const px = Math.round(x - (info.max * 4) / 2 + k * 4);
        ctx.save();
        ctx.fillStyle = '#0b0817';
        ctx.fillRect(px - 1, y + r + 4, 4, 4);
        ctx.fillStyle = k < info.lvl ? (info.maxed ? '#fff36a' : C.gold) : '#2c2547';
        ctx.fillRect(px, y + r + 5, 2, 2);
        ctx.restore();
      }
      if (flash > 0) {
        ctx.save();
        ctx.globalAlpha = flash;
        ctx.strokeStyle = '#fff0b8';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, y, r + (1 - flash) * 24, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        UI.sparkle(ctx, x + 10, y - 10, 3, flash);
        UI.sparkle(ctx, x - 12, y + 6, 2, flash);
      }
    }

    function drawSkillDetail(ctx, m, node, x, y, w, h, focused){
      UI.panel(ctx, x, y, w, h, { style: focused ? 'default' : 'dark', shadow: false });
      if (!node) return;
      const info = skillInfo(m, node);
      const sk = info.sk;
      const ec = ELEMENT_COLORS[sk.element || 'none'] || C.gold;
      ctx.save();
      ctx.fillStyle = '#0b0817';
      ctx.fillRect(x + 11, y + 11, 28, 28);
      const g = ctx.createRadialGradient(x + 25, y + 25, 2, x + 25, y + 25, 18);
      g.addColorStop(0, '#3a3270');
      g.addColorStop(1, '#100c26');
      ctx.fillStyle = g;
      ctx.fillRect(x + 12, y + 12, 26, 26);
      ctx.restore();
      UI.skillGlyph(ctx, sk, x + 25, y + 25, 11);
      UI.text(ctx, L(sk.name), x + 46, y + 12, { size: 11, color: C.goldLight, maxW: w - 54 });
      UI.text(ctx, T('skill_level', { level: info.lvl, max: info.max }), x + 46, y + 27, { size: 9, color: info.maxed ? '#fff36a' : C.teal });
      let cy = y + 46;
      UI.divider(ctx, x + 8, cy, w - 16);
      cy += 6;
      const cost = UI.skillCostText(sk);
      const rows = [
        [T('skill_type'), T('skill_type_' + (sk.type || 'physical')), C.text],
        [T('skill_cost'), cost.text, cost.color],
        [T('skill_target'), T('target_' + (sk.target || 'enemy')), C.text],
        [T('skill_element'), T('element_' + (sk.element || 'none')), ec]
      ];
      if (sk.power) {
        const scaled = Math.round(sk.power * (1 + 0.12 * Math.max(0, info.lvl - 1)) * 100) / 100;
        rows.splice(2, 0, [T('skill_power'), '×' + scaled + (info.lvl > 0 && !info.maxed ? '  ➜ ×' + Math.round(sk.power * (1 + 0.12 * info.lvl) * 100) / 100 : ''), C.amber]);
      }
      if (sk.hits > 1) rows.push([T('skill_hits'), '×' + sk.hits, C.text]);
      rows.forEach(function(r){
        UI.text(ctx, r[0], x + 12, cy, { size: 9, color: C.dim, maxW: 60 });
        UI.text(ctx, r[1], x + w - 10, cy, { size: 9, align: 'right', color: r[2], maxW: w - 80 });
        cy += 13;
      });
      cy += 2;
      cy += UI.paragraph(ctx, L(sk.desc), x + 12, cy, w - 24, { size: 9, color: C.text, maxLines: 4 }) + 3;
      UI.skillEffectLines(sk).slice(0, 3).forEach(function(l){
        UI.text(ctx, '◆ ' + l.text, x + 12, cy, { size: 8, color: l.color, maxW: w - 22 });
        cy += 11;
      });
      const by = y + h - 50;
      if (info.reasons.length && !info.lvl) {
        info.reasons.slice(0, 2).forEach(function(r, i){ UI.text(ctx, '⊘ ' + r, x + 12, by + i * 11, { size: 8, color: '#ff9a8a', maxW: w - 22 }); });
      } else if (info.reasons.length) {
        UI.text(ctx, '⊘ ' + info.reasons[0], x + 12, by + 6, { size: 8, color: '#ff9a8a', maxW: w - 22 });
      }
      const bx = x + 10;
      const bw = w - 20;
      const byy = y + h - 26;
      const can = !info.locked && !info.maxed && info.affordable;
      ctx.save();
      ctx.fillStyle = '#0b0817';
      ctx.fillRect(bx - 1, byy - 1, bw + 2, 18);
      const bg = ctx.createLinearGradient(0, byy, 0, byy + 16);
      bg.addColorStop(0, can ? '#2f8f8a' : '#2a2342');
      bg.addColorStop(1, can ? '#16585a' : '#1a1530');
      ctx.fillStyle = bg;
      ctx.fillRect(bx, byy, bw, 16);
      ctx.fillStyle = can ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.06)';
      ctx.fillRect(bx, byy, bw, 1);
      ctx.restore();
      const label = info.maxed ? T('skill_maxed') : ((info.lvl ? T('skill_upgrade') : T('skill_learn')) + '  ·  ' + info.cost + ' ' + T('skill_points').split(' ')[0]);
      UI.text(ctx, label, bx + bw / 2, byy + 3, { size: 9, align: 'center', color: can ? '#e8fffb' : C.faint, maxW: bw - 8 });
    }

    D.status = function(ctx){
      const s = st.status;
      drawMembersColumn(ctx, s, s.focus === 'members');
      const m = memberAt(s.member);
      if (!m) return;
      const def = UI.charDef(m.id) || {};
      const stats = UI.memberStats(m);
      UI.panel(ctx, 180, 42, 214, 278, { style: 'dark', shadow: false });
      UI.portrait(ctx, m.id, 192, 54, 64, {});
      UI.text(ctx, UI.charName(m.id), 266, 54, { size: 13, color: C.goldLight, maxW: 120 });
      UI.text(ctx, L(def.title), 266, 70, { size: 8, color: C.dim, weight: 'normal', maxW: 120 });
      const cls = UI.classDef(m.classId) || {};
      UI.text(ctx, UI.className(m.classId), 266, 84, { size: 9, color: UI.classColor(m.classId), maxW: 120 });
      UI.text(ctx, UI.roleName(cls.role), 266, 96, { size: 8, color: C.faint, maxW: 120 });
      UI.text(ctx, T('menu_level_short'), 266, 106, { size: 9, color: C.dim });
      UI.text(ctx, String(m.level || 1), 290, 103, { size: 14, color: '#ffffff', glow: 'rgba(255,220,150,0.6)' });
      const need = G.Stats && G.Stats.xpToNext ? G.Stats.xpToNext(m.level || 1) : 100;
      UI.bar(ctx, 192, 134, 190, 5, m.xp || 0, need, 'xp', { key: 'st:xp' + m.id, ticks: false, label: T('menu_xp'), text: (m.xp || 0) + '/' + need });
      UI.bar(ctx, 192, 152, 190, 9, m.hp, stats.hp, 'hp', { key: 'st:hp' + m.id, label: T('stat_hp_abbr') });
      UI.bar(ctx, 192, 166, 190, 9, m.mp, stats.mp, 'mp', { key: 'st:mp' + m.id, label: T('stat_mp_abbr') });
      UI.bar(ctx, 192, 180, 190, 9, m.sp, stats.sp, 'sp', { key: 'st:sp' + m.id, label: T('stat_sp_abbr') });
      sectionLabel(ctx, T('menu_bio'), 192, 196, 190);
      const rg = [['hpRegen', C.hp[0]], ['mpRegen', C.mp[0]], ['spRegen', C.sp[0]]];
      UI.paragraph(ctx, L(def.bio), 192, 210, 190, { size: 9, color: C.dim, maxLines: 5, lineH: 11 });
      UI.divider(ctx, 188, 270, 198);
      rg.forEach(function(r, i){
        const rx = 192 + i * 64;
        UI.text(ctx, T('stat_' + r[0]).split(' ')[0], rx, 278, { size: 8, color: C.faint, maxW: 60 });
        UI.text(ctx, '+' + UI.formatStat(r[0], stats[r[0]] || 0), rx, 290, { size: 10, color: r[1] });
      });
      UI.text(ctx, '⚔ ' + ((S() && S().stats && S().stats.battles) || 0), 192, 306, { size: 8, color: C.faint });

      const focused = s.focus === 'content';
      UI.panel(ctx, 400, 42, 224, 278, { style: focused ? 'default' : 'dark', shadow: false });
      const avail = (m.statPoints || 0) - pendingTotal();
      UI.text(ctx, T('stat_points'), 412, 50, { size: 10, color: C.gold, maxW: 140 });
      UI.text(ctx, String(avail), 600, 49, { size: 13, align: 'right', color: avail > 0 ? C.goldLight : C.faint, glow: avail > 0 ? 'rgba(255,200,120,0.7)' : null });
      UI.divider(ctx, 408, 66, 208);
      STAT_ROWS.forEach(function(k, i){
        const ry = 72 + i * 19;
        const on = focused && s.row === i;
        if (on) UI.highlight(ctx, 406, ry, 212, 18);
        const p = s.pending[k] || 0;
        UI.text(ctx, UI.statLabel(k), 416, ry + 4, { size: 10, color: on ? C.goldLight : C.text, maxW: 84 });
        UI.text(ctx, UI.formatStat(k, stats[k] || 0), 536, ry + 4, { size: 10, align: 'right', color: C.text });
        if (p > 0) UI.text(ctx, '+' + UI.formatStat(k, p * ALLOC_GAIN[k]).replace('%', ''), 570, ry + 4, { size: 10, align: 'right', color: C.green });
        if (on) {
          UI.arrow(ctx, 546, ry + 9, 'left', p > 0 ? C.gold : C.faint);
          UI.arrow(ctx, 580, ry + 9, 'right', avail > 0 ? C.gold : C.faint);
        }
        const al = (m.alloc || {})[k] || 0;
        if (al) UI.text(ctx, '(' + al + ')', 612, ry + 5, { size: 8, align: 'right', color: C.faint });
      });
      const by = 72 + STAT_ROWS.length * 19 + 4;
      [T('alloc_confirm'), T('alloc_reset')].forEach(function(lbl, i){
        const bx = 410 + i * 104;
        const on = focused && s.row === STAT_ROWS.length + i;
        const active = i === 0 ? pendingTotal() > 0 : pendingTotal() > 0;
        ctx.save();
        ctx.fillStyle = '#0b0817';
        ctx.fillRect(bx - 1, by - 1, 98, 18);
        ctx.fillStyle = on ? (i === 0 ? '#2f8f8a' : '#7a2e2e') : '#221c3e';
        ctx.fillRect(bx, by, 96, 16);
        ctx.fillStyle = 'rgba(255,255,255,' + (on ? 0.35 : 0.08) + ')';
        ctx.fillRect(bx, by, 96, 1);
        ctx.restore();
        UI.text(ctx, lbl, bx + 48, by + 3, { size: 9, align: 'center', color: on ? '#ffffff' : (active ? C.text : C.faint), maxW: 90 });
      });
      if (focused) {
        const k = STAT_ROWS[s.row];
        if (k) {
          UI.text(ctx, T('alloc_per_point', { value: UI.formatStat(k, ALLOC_GAIN[k]).replace('%', k === 'crit' ? '%' : '') }), 412, 268, { size: 9, color: C.teal });
          UI.paragraph(ctx, T('stat_' + k + '_long'), 412, 282, 204, { size: 8, color: C.dim, maxLines: 3, lineH: 10 });
        }
      } else {
        UI.paragraph(ctx, avail > 0 ? T('alloc_available', { n: avail }) : T('alloc_none'), 412, 270, 204, { size: 9, color: avail > 0 ? C.teal : C.faint, maxLines: 2 });
      }
    };

    D.quests = function(ctx){
      const s = st.quests;
      const main = questList('main');
      const side = questList('side');
      UI.tabs(ctx, 22, 42, 226, [T('quest_main') + ' (' + main.length + ')', T('quest_side') + ' (' + side.length + ')'], s.kind, { key: 'menu:qk', hints: false, h: 16 });
      UI.arrow(ctx, 16, 50, 'left', C.faint);
      UI.arrow(ctx, 254, 50, 'right', C.faint);
      const list = s.kind === 0 ? main : side;
      UI.list(ctx, {
        key: 'menu:quests', x: 26, y: 66, w: 218, h: 254, rowH: 26,
        items: list, index: s.index, empty: T('quest_none'),
        drawItem: function(c, e, x, y, w, h, sel){
          const done = e.st.status === 'done';
          UI.icon(c, done ? 'tome' : 'scroll', done ? '#7be38a' : (e.q.kind === 'main' ? '#ffb02e' : '#4aa3ff'), x + 4, y + 5);
          UI.text(c, L(e.q.title), x + 24, y + 3, { size: 10, color: done ? C.faint : (sel ? '#ffffff' : C.text), maxW: w - 30 });
          UI.stars(c, x + 24, y + 15, e.q.difficulty || 1, 5, 3);
          if (done) UI.text(c, '✔', x + w - 6, y + 13, { size: 9, align: 'right', color: C.green });
        }
      });
      const e = list[UI.clamp(s.index, 0, Math.max(0, list.length - 1))];
      drawQuestDetail(ctx, e, 262, 42, 362, 278);
    };

    function drawQuestDetail(ctx, e, x, y, w, h){
      UI.panel(ctx, x, y, w, h, { style: 'dark', shadow: false });
      if (!e) {
        UI.text(ctx, T('quest_none'), x + w / 2, y + h / 2 - 6, { size: 11, align: 'center', color: C.faint });
        return;
      }
      const q = e.q;
      const qs = e.st;
      const done = qs.status === 'done';
      const kindCol = q.kind === 'main' ? '#ffb02e' : '#4aa3ff';
      UI.text(ctx, (q.kind === 'main' ? T('quest_main') : T('quest_side')).toUpperCase() + (q.chapter ? '  ·  ' + T('quest_chapter', { n: q.chapter }) : ''), x + 14, y + 12, { size: 8, color: kindCol });
      UI.text(ctx, L(q.title), x + 14, y + 24, { size: 14, color: C.goldLight, maxW: w - 120 });
      UI.text(ctx, T('quest_difficulty'), x + w - 14, y + 12, { size: 8, align: 'right', color: C.dim });
      UI.stars(ctx, x + w - 14 - 5 * 13 + 3, y + 24, q.difficulty || 1, 5, 5);
      let cy = y + 46;
      if (q.giver) {
        UI.portrait(ctx, q.giver, x + 14, cy, 24, {});
        UI.text(ctx, T('quest_giver'), x + 46, cy + 1, { size: 8, color: C.faint });
        UI.text(ctx, UI.charName(q.giver), x + 46, cy + 11, { size: 10, color: C.text });
        cy += 32;
      }
      UI.divider(ctx, x + 10, cy, w - 20);
      cy += 6;
      cy += UI.paragraph(ctx, L(q.desc), x + 14, cy, w - 28, { size: 10, color: C.text, maxLines: 3 }) + 6;
      sectionLabel(ctx, T('quest_steps'), x + 14, cy, w - 28);
      cy += 14;
      const steps = q.steps || [];
      const cur = done ? steps.length : (qs.step || 0);
      steps.forEach(function(stp, i){
        if (i > cur) return;
        if (cy > y + h - 64) return;
        const prog = (qs.progress && qs.progress[i]) || 0;
        const count = stp.count || 1;
        const sd = done || i < cur || prog >= count;
        ctx.save();
        ctx.fillStyle = '#0b0817';
        ctx.fillRect(x + 16, cy + 1, 10, 10);
        ctx.fillStyle = sd ? '#2f8f8a' : (i === cur ? '#4f3719' : '#221c3e');
        ctx.fillRect(x + 17, cy + 2, 8, 8);
        ctx.restore();
        if (sd) UI.text(ctx, '✔', x + 21, cy + 1, { size: 9, align: 'center', color: '#e8fffb', shadow: false });
        UI.text(ctx, L(stp.text), x + 32, cy, { size: 10, color: sd ? C.faint : (i === cur ? '#ffffff' : C.text), maxW: w - 120 });
        if (count > 1) {
          UI.bar(ctx, x + w - 82, cy + 3, 50, 5, Math.min(prog, count), count, sd ? C.green : C.amber, { key: 'qp' + e.id + i, ticks: false });
          UI.text(ctx, Math.min(prog, count) + '/' + count, x + w - 14, cy, { size: 9, align: 'right', color: sd ? C.green : C.goldLight });
        }
        if (sd) {
          ctx.save();
          ctx.fillStyle = 'rgba(166,156,196,0.5)';
          ctx.fillRect(x + 32, cy + 6, Math.min(w - 120, UI.measure(ctx, L(stp.text), 10)), 1);
          ctx.restore();
        }
        cy += 16;
      });
      const rw = (e.entry && e.entry.rewards) || (G.Quests && G.Quests.rewardFor ? G.Quests.rewardFor(q) : (q.rewards || {}));
      const ry = y + h - 46;
      UI.panel(ctx, x + 8, ry, w - 16, 38, { style: 'gold', shadow: false });
      UI.text(ctx, T('quest_rewards').toUpperCase(), x + 20, ry + 7, { size: 8, color: C.gold });
      let rx = x + 20;
      const rline = ry + 19;
      if (rw.gold) {
        UI.coin(ctx, rx, rline - 3);
        rx += 18 + UI.text(ctx, UI.formatNum(rw.gold), rx + 18, rline, { size: 10, color: C.goldLight }) + 10;
      }
      if (rw.xp) {
        rx += UI.text(ctx, T('quest_reward_xp', { n: UI.formatNum(rw.xp) }), rx, rline, { size: 10, color: '#fff0a8' }) + 12;
      }
      Object.keys(rw.items || {}).forEach(function(id){
        const it = itemsDb()[id];
        if (!it || rx > x + w - 60) return;
        UI.itemIcon(ctx, it, rx, rline - 3);
        rx += 18 + UI.tierText(ctx, L(it.name) + ' ×' + rw.items[id], it.tier || 'common', rx + 18, rline, { size: 9, maxW: 110 }) + 10;
      });
      if (done) {
        ctx.save();
        ctx.translate(x + w - 70, y + 96);
        ctx.rotate(-0.22);
        ctx.globalAlpha = 0.85;
        const label = T('quest_stamp_done');
        const sw = UI.measure(ctx, label, 14) + 20;
        ctx.strokeStyle = '#ff6b6b';
        ctx.lineWidth = 2;
        ctx.strokeRect(-sw / 2, -12, sw, 24);
        ctx.strokeRect(-sw / 2 + 3, -9, sw - 6, 18);
        ctx.restore();
        ctx.save();
        ctx.translate(x + w - 70, y + 96);
        ctx.rotate(-0.22);
        UI.text(ctx, label, 0, -7, { size: 14, align: 'center', color: '#ff6b6b', alpha: 0.9 });
        ctx.restore();
      }
    }

    D.party = function(ctx){
      const s = st.party;
      const g = partyGrid();
      sectionLabel(ctx, T('party_active'), 22, 44, 596);
      UI.text(ctx, T('party_max', { n: MAX_PARTY }), 618, 42, { size: 8, align: 'right', color: C.faint, shadow: false });
      for (let i = 0; i < MAX_PARTY; i++) {
        const x = 22 + i * 150;
        drawPartyCard(ctx, g.top[i], x, 58, 144, 128, { row: 0, col: i }, i);
      }
      sectionLabel(ctx, T('party_reserve'), 22, 196, 596);
      if (!g.reserve.length) {
        UI.text(ctx, T('party_empty_reserve'), W / 2, 250, { size: 10, align: 'center', color: C.faint });
      }
      const start = Math.max(0, Math.min(s.row === 1 ? s.col - 3 : 0, g.reserve.length - 4));
      g.reserve.slice(start, start + 4).forEach(function(id, i){
        drawPartyCard(ctx, id, 22 + i * 150, 210, 144, 104, { row: 1, col: start + i }, -1);
      });
      if (start > 0) UI.arrow(ctx, 14, 262, 'left');
      if (start + 4 < g.reserve.length) UI.arrow(ctx, 626, 262, 'right');
    };

    function drawPartyCard(ctx, id, x, y, w, h, pos, order){
      const s = st.party;
      const sel = s.row === pos.row && s.col === pos.col;
      const picked = s.picked && s.picked.row === pos.row && s.picked.col === pos.col;
      const bob = picked ? Math.round(Math.sin(t * 8) * 2) - 3 : 0;
      UI.panel(ctx, x, y + bob, w, h, { style: picked ? 'gold' : (sel ? 'default' : 'dark'), shadow: true, selected: sel });
      if (order >= 0) {
        ctx.save();
        ctx.fillStyle = '#0b0817';
        ctx.fillRect(x + 8, y + 8 + bob, 15, 13);
        ctx.fillStyle = order === 0 ? '#4f3719' : '#221c3e';
        ctx.fillRect(x + 9, y + 9 + bob, 13, 11);
        ctx.restore();
        UI.text(ctx, String(order + 1), x + 15, y + 9 + bob, { size: 9, align: 'center', color: order === 0 ? C.goldLight : C.dim });
        if (order === 0 && id) UI.text(ctx, '♛ ' + T('party_leader'), x + w - 10, y + 9 + bob, { size: 8, align: 'right', color: C.gold });
      }
      if (!id) {
        ctx.save();
        ctx.strokeStyle = 'rgba(166,156,196,0.35)';
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(x + 14.5, y + 26.5 + bob, w - 29, h - 40);
        ctx.restore();
        UI.text(ctx, '+ ' + T('party_slot_empty'), x + w / 2, y + h / 2 + bob, { size: 10, align: 'center', color: C.faint });
        if (sel) UI.cursor(ctx, x - 2, y + h / 2 + bob);
        return;
      }
      const m = UI.member(id);
      if (!m) return;
      const st2 = UI.memberStats(m);
      const img = battlerImage(id, Math.floor(t * 4 + pos.col) % 4);
      const sy = y + bob;
      if (img) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        const sc = Math.min(1.25, (h - 36) / img.height);
        const iw = Math.round(img.width * sc);
        const ih = Math.round(img.height * sc);
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath(); ctx.ellipse(x + 34, sy + h - 14, 20, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(img, Math.round(x + 34 - iw / 2), Math.round(sy + h - 14 - ih), iw, ih);
        ctx.restore();
      } else {
        UI.portrait(ctx, id, x + 12, sy + 28, 44, { grey: m.hp <= 0 });
      }
      const tx = x + 66;
      const tw = w - 74;
      UI.text(ctx, UI.charName(id), tx, sy + 26, { size: 11, color: C.goldLight, maxW: tw });
      UI.text(ctx, UI.className(m.classId), tx, sy + 40, { size: 8, color: UI.classColor(m.classId), maxW: tw });
      UI.text(ctx, T('menu_level_short') + ' ' + (m.level || 1), tx, sy + 51, { size: 9, color: C.dim });
      UI.bar(ctx, tx, sy + 66, tw, 5, m.hp, st2.hp, 'hp', { key: 'pc:h' + id, ticks: false });
      UI.bar(ctx, tx, sy + 75, tw, 4, m.mp, st2.mp, 'mp', { key: 'pc:m' + id, ticks: false });
      UI.bar(ctx, tx, sy + 83, tw, 4, m.sp, st2.sp, 'sp', { key: 'pc:s' + id, ticks: false });
      if (h > 110) {
        const cls = UI.classDef(m.classId) || {};
        UI.text(ctx, UI.roleName(cls.role), tx, sy + 94, { size: 8, color: C.faint, maxW: tw });
      }
      if (sel) UI.cursor(ctx, x - 2, y + h / 2 + bob);
    }

    D.journal = function(ctx){
      const s = st.journal;
      const list = journalEntries();
      const bx = 30, by = 42, bw = 580, bh = 280;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(bx + 4, by + 6, bw, bh);
      ctx.fillStyle = '#2a1408';
      ctx.fillRect(bx - 6, by - 6, bw + 12, bh + 12);
      ctx.fillStyle = '#5a2e14';
      ctx.fillRect(bx - 4, by - 4, bw + 8, bh + 8);
      ctx.fillStyle = '#c9a04f';
      ctx.fillRect(bx - 4, by - 4, bw + 8, 1);
      ctx.fillRect(bx - 4, by + bh + 3, bw + 8, 1);
      const page = function(px, pw, flip){
        const g = ctx.createLinearGradient(px, 0, px + pw, 0);
        g.addColorStop(0, flip ? '#e9d6a8' : '#d8bf88');
        g.addColorStop(flip ? 0.15 : 0.85, '#f4e6c2');
        g.addColorStop(1, flip ? '#d8bf88' : '#e9d6a8');
        ctx.fillStyle = g;
        ctx.fillRect(px, by, pw, bh);
      };
      page(bx, bw / 2, false);
      page(bx + bw / 2, bw / 2, true);
      const sg = ctx.createLinearGradient(bx + bw / 2 - 14, 0, bx + bw / 2 + 14, 0);
      sg.addColorStop(0, 'rgba(90,50,20,0)');
      sg.addColorStop(0.5, 'rgba(90,50,20,0.45)');
      sg.addColorStop(1, 'rgba(90,50,20,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(bx + bw / 2 - 14, by, 28, bh);
      ctx.fillStyle = 'rgba(120,80,30,0.08)';
      for (let i = 0; i < 9; i++) ctx.fillRect(bx + 20, by + 64 + i * 22, bw / 2 - 40, 1);
      ctx.fillStyle = '#7a1e1e';
      ctx.fillRect(bx + bw - 60, by - 6, 10, 40);
      ctx.beginPath();
      ctx.moveTo(bx + bw - 60, by + 34); ctx.lineTo(bx + bw - 55, by + 28); ctx.lineTo(bx + bw - 50, by + 34);
      ctx.fillStyle = '#5a2e14';
      ctx.fill();
      ctx.restore();
      const ink = '#3a2410';
      const inkSoft = '#6a4a28';
      UI.text(ctx, T('journal_title'), bx + bw / 4, by + 14, { size: 14, align: 'center', color: ink, shadow: false });
      ctx.save();
      ctx.fillStyle = inkSoft;
      ctx.fillRect(Math.round(bx + bw / 4 - 60), by + 36, 120, 1);
      ctx.beginPath();
      const dx = bx + bw / 4, dy = by + 36;
      ctx.moveTo(dx, dy - 3); ctx.lineTo(dx + 3, dy); ctx.lineTo(dx, dy + 3); ctx.lineTo(dx - 3, dy);
      ctx.fill();
      ctx.restore();
      if (!list.length) {
        UI.text(ctx, T('journal_empty'), bx + bw / 4, by + 120, { size: 10, align: 'center', color: inkSoft, shadow: false });
        return;
      }
      const roman = function(n){
        const map = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
        let r = '';
        map.forEach(function(p){ while (n >= p[0]) { r += p[1]; n -= p[0]; } });
        return r;
      };
      const vis = 9;
      const start = UI.clamp(s.index - 4, 0, Math.max(0, list.length - vis));
      list.slice(start, start + vis).forEach(function(e, k){
        const i = start + k;
        const ry = by + 48 + k * 22;
        const on = i === s.index;
        if (on) {
          ctx.save();
          ctx.fillStyle = 'rgba(160,100,40,0.18)';
          ctx.fillRect(bx + 16, ry, bw / 2 - 32, 20);
          ctx.fillStyle = '#7a1e1e';
          ctx.fillRect(bx + 16, ry, 2, 20);
          ctx.restore();
        }
        UI.text(ctx, roman(i + 1) + '.', bx + 46, ry + 5, { size: 10, align: 'right', color: on ? '#7a1e1e' : inkSoft, shadow: false });
        UI.text(ctx, L(e.e.title), bx + 52, ry + 5, { size: 10, color: on ? ink : inkSoft, shadow: false, maxW: bw / 2 - 76 });
      });
      const e = list[UI.clamp(s.index, 0, list.length - 1)];
      const px = bx + bw / 2 + 24;
      const pw = bw / 2 - 48;
      const fa = 1 - s.flip;
      ctx.save();
      ctx.globalAlpha = fa;
      UI.text(ctx, T('journal_entry', { n: roman(s.index + 1) }), px, by + 16, { size: 8, color: '#7a1e1e', shadow: false });
      UI.text(ctx, L(e.e.title), px, by + 28, { size: 13, color: ink, shadow: false, maxW: pw });
      ctx.fillStyle = inkSoft;
      ctx.fillRect(px, by + 46, pw, 1);
      UI.paragraph(ctx, L(e.e.text), px, by + 56, pw, { size: 10, color: ink, shadow: false, maxLines: 15, lineH: 14 });
      ctx.restore();
      UI.text(ctx, T('journal_page', { n: s.index + 1, max: list.length }), bx + bw * 3 / 4, by + bh - 16, { size: 8, align: 'center', color: inkSoft, shadow: false });
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#3a2410';
      ctx.beginPath(); ctx.ellipse(bx + bw - 44, by + bh - 30, 6, 4, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bx + bw - 34, by + bh - 24, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (s.flip > 0) {
        ctx.save();
        const fx = bx + bw / 2 + (bw / 2) * (1 - s.flip);
        ctx.fillStyle = 'rgba(244,230,194,' + s.flip + ')';
        ctx.fillRect(Math.round(bx + bw / 2), by, Math.round(fx - bx - bw / 2), bh);
        ctx.restore();
      }
    };

    D.settings = function(ctx){
      if (!settingsPanel && UI.SettingsPanel) settingsPanel = UI.SettingsPanel({ key: 'menu' });
      if (!settingsPanel) return;
      UI.panel(ctx, 110, 42, 420, 278, { style: 'dark', shadow: false });
      settingsPanel.draw(ctx, 122, 50, 396, 262, true);
    };

    D.save = function(ctx){
      const s = st.save;
      if (!s.slots.length) refreshSaves();
      UI.text(ctx, T('save_title'), W / 2, 46, { size: 13, align: 'center', color: C.goldLight, glow: 'rgba(255,200,120,0.6)' });
      UI.divider(ctx, W / 2 - 120, 64, 240);
      s.slots.forEach(function(sl, i){
        UI.slotCard(ctx, sl, 120, 74 + i * 64, 400, 56, i === s.index);
      });
      const by = 74 + s.slots.length * 64 + 4;
      const on = s.index === s.slots.length;
      ctx.save();
      ctx.fillStyle = '#0b0817';
      ctx.fillRect(219, by - 1, 202, 22);
      const g = ctx.createLinearGradient(0, by, 0, by + 20);
      g.addColorStop(0, on ? '#7a2e2e' : '#2a1a2a');
      g.addColorStop(1, on ? '#3a1010' : '#150c18');
      ctx.fillStyle = g;
      ctx.fillRect(220, by, 200, 20);
      ctx.fillStyle = on ? 'rgba(255,200,180,0.5)' : 'rgba(255,255,255,0.06)';
      ctx.fillRect(220, by, 200, 1);
      ctx.restore();
      UI.text(ctx, T('menu_to_title'), W / 2, by + 5, { size: 10, align: 'center', color: on ? '#ffe0d8' : C.dim });
      if (on) UI.cursor(ctx, 216, by + 10);
    };

    function drawBackdrop(ctx, a){
      ctx.save();
      ctx.globalAlpha = 0.74 * a;
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0c0824');
      g.addColorStop(0.5, '#07051a');
      g.addColorStop(1, '#120818');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = a;
      const tg = ctx.createLinearGradient(0, 0, 0, 44);
      tg.addColorStop(0, '#0c0824');
      tg.addColorStop(0.75, 'rgba(12,8,36,0.95)');
      tg.addColorStop(1, 'rgba(12,8,36,0)');
      ctx.fillStyle = tg;
      ctx.fillRect(0, 0, W, 44);
      ctx.globalAlpha = a;
      ctx.globalCompositeOperation = 'lighter';
      for (let x = 0; x < W; x += 4) {
        const yy = 20 + Math.sin(x * 0.012 + t * 0.4) * 10 + Math.sin(x * 0.03 - t * 0.7) * 4;
        ctx.globalAlpha = a * 0.05 * (0.6 + 0.4 * Math.sin(x * 0.04 + t));
        ctx.fillStyle = x % 8 ? '#4fd1c5' : '#9a7aff';
        ctx.fillRect(x, 0, 4, yy + 10);
      }
      ctx.globalCompositeOperation = 'source-over';
      motes.forEach(function(m){
        const y = (m.y - t * m.s) % H;
        const yy = y < 0 ? y + H : y;
        ctx.globalAlpha = a * (0.25 + 0.25 * Math.sin(t * 2 + m.p));
        ctx.fillStyle = m.p > 3 ? '#ffb347' : '#bfeee6';
        ctx.fillRect(Math.round(m.x + Math.sin(t + m.p) * 6), Math.round(yy), 1, 1);
      });
      ctx.restore();
    }

    function drawFooter(ctx){
      const s = S();
      UI.panel(ctx, 8, 332, 624, 24, { style: 'dark', shadow: false });
      UI.coin(ctx, 18, 336);
      UI.text(ctx, UI.formatNum((s && s.gold) || 0), 38, 339, { size: 11, color: C.goldLight });
      ctx.save();
      ctx.strokeStyle = C.teal;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(126, 344, 5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(126, 344); ctx.lineTo(126, 341); ctx.moveTo(126, 344); ctx.lineTo(128.5, 344); ctx.stroke();
      ctx.restore();
      UI.text(ctx, UI.formatTime((s && s.playtime) || 0), 136, 339, { size: 10, color: C.text });
      ctx.save();
      ctx.fillStyle = C.red;
      ctx.beginPath(); ctx.arc(214, 342, 3.5, Math.PI, 0); ctx.lineTo(214, 349); ctx.closePath(); ctx.fill();
      ctx.restore();
      UI.text(ctx, UI.mapName(), 222, 339, { size: 10, color: C.text, maxW: 140 });
      UI.hintBar(ctx, 626, 344, hints(), 'right');
    }

    function hints(){
      const id = TABS[tab].id;
      const back = ['X', T('ui_back')];
      const ok = ['Z', T('ui_confirm')];
      if (id === 'items') return st.items.mode === 'target' ? [ok, back] : [['←→', T('menu_filter_all')], ['Z', T('menu_use')], back];
      if (id === 'status' && st.status.focus === 'content') return [['←→', T('alloc_confirm').length > 0 ? '±' : ''], ok, back];
      if (id === 'quests') return [['←→', T('quest_main') + '/' + T('quest_side')], back];
      if (id === 'party') return [['Z', st.party.picked ? T('party_swap') : T('party_reorder')], back];
      if (id === 'journal') return [['↑↓', T('ui_select')], back];
      if (id === 'settings') return [['←→', T('ui_change')], back];
      return [ok, back];
    }

    const scene = {
      name: 'Menu',
      opaque: false,
      enter: function(){
        UI.sfx('open');
        if (TABS[tab].id === 'save') refreshSaves();
      },
      update: function(dt){
        t += dt;
        tabT += dt;
        if (closing) {
          closeT += dt;
          if (closeT > 0.16 && G.Engine.top() === scene) G.Engine.pop();
          return;
        }
        if (prompt) {
          const r = prompt.update(dt);
          if (r !== undefined) {
            const cb = promptCb;
            prompt = null;
            promptCb = null;
            if (cb) cb(r);
          }
          return;
        }
        if (!tabLocked()) {
          if (UI.pressed('pageL')) { switchTab(-1); return; }
          if (UI.pressed('pageR')) { switchTab(1); return; }
          if (UI.pressed('menu') && !UI.pressed('cancel')) { close(); return; }
        }
        const fn = U[TABS[tab].id];
        if (fn) fn(dt);
      },
      draw: function(ctx){
        const a = closing ? Math.max(0, 1 - closeT / 0.16) : UI.slideIn(t, 0.22);
        drawBackdrop(ctx, a);
        ctx.save();
        ctx.globalAlpha = a;
        const off = Math.round((1 - a) * 10);
        ctx.translate(0, off);
        UI.tabs(ctx, 30, 8, 580, TABS.map(function(tb){ return T(tb.key); }), tab, { key: 'menu:tabs', h: 20 });
        UI.panel(ctx, 8, 34, 624, 294, { style: 'default' });
        const ta = UI.slideIn(tabT, 0.18);
        ctx.save();
        ctx.globalAlpha *= ta;
        ctx.translate(Math.round((1 - ta) * 8), 0);
        const fn = D[TABS[tab].id];
        if (fn) fn(ctx);
        ctx.restore();
        drawFooter(ctx);
        ctx.restore();
        if (TABS[tab].id === 'settings' && settingsPanel) settingsPanel.drawOverlays(ctx);
        if (prompt) prompt.draw(ctx);
      }
    };
    return scene;
  };
})();
