(function () {
  const G = window.G = window.G || {};

  const L = (pt, en, it, es, ja) => ({ pt, en, it, es, ja });

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const data = (key) => (G.DATA && G.DATA[key]) || {};

  const tr = (v, d) => {
    if (v === undefined || v === null) return d || '';
    if (typeof v === 'string') return v;
    if (typeof G.tr === 'function') return G.tr(v);
    return v.en || v.pt || d || '';
  };

  const fill = (text, params) => {
    let out = String(text);
    Object.keys(params || {}).forEach((k) => {
      out = out.split('{' + k + '}').join(params[k]);
    });
    return out;
  };

  const MSG = {
    used: L('{item} usado.', 'Used {item}.', '{item} usato.', 'Usaste {item}.', '{item}を使った。'),
    noEffect: L('Não teve efeito.', 'It had no effect.', 'Non ha avuto effetto.', 'No tuvo efecto.', '効果がなかった。'),
    noItem: L('Você não tem esse item.', 'You don\'t have that item.', 'Non hai questo oggetto.', 'No tienes ese objeto.', 'そのアイテムを持っていない。'),
    notField: L('Não pode ser usado aqui.', 'It can\'t be used here.', 'Non si può usare qui.', 'No se puede usar aquí.', 'ここでは使えない。'),
    camp: L('O grupo acampou e recuperou todas as forças.', 'The party made camp and fully recovered.', 'Il gruppo si è accampato e ha recuperato tutte le forze.', 'El grupo acampó y recuperó todas sus fuerzas.', '野営して仲間全員が全回復した。'),
    repel: L('Os monstros vão evitar você por {steps} passos.', 'Monsters will avoid you for {steps} steps.', 'I mostri ti eviteranno per {steps} passi.', 'Los monstruos te evitarán durante {steps} pasos.', '{steps}歩の間、魔物が寄りつかない。'),
    noGriffin: L('Você ainda não tem um grifo para voar.', 'You don\'t have a griffin to fly yet.', 'Non hai ancora un grifone per volare.', 'Aún no tienes un grifo para volar.', 'まだ乗れるグリフォンがいない。'),
    fly: L('Seu grifo atende ao chamado!', 'Your griffin answers the call!', 'Il tuo grifone risponde al richiamo!', '¡Tu grifo acude a la llamada!', 'グリフォンが呼びかけに応えた！'),
    equipped: L('{item} equipado.', '{item} equipped.', '{item} equipaggiato.', '{item} equipado.', '{item}を装備した。'),
    removed: L('{item} removido.', '{item} removed.', '{item} rimosso.', '{item} quitado.', '{item}を外した。')
  };

  const say = (key, params) => fill(tr(MSG[key]), params);

  const inv = () => {
    const st = G.state;
    if (!st) return {};
    st.inventory = st.inventory || {};
    return st.inventory;
  };

  const add = (id, n) => {
    const k = Math.round(num(n, 1));
    if (!id || k <= 0) return 0;
    const bag = inv();
    bag[id] = num(bag[id], 0) + k;
    return bag[id];
  };

  const remove = (id, n) => {
    const k = Math.round(num(n, 1));
    const bag = inv();
    if (!id || k <= 0 || num(bag[id], 0) < k) return false;
    bag[id] -= k;
    if (bag[id] <= 0) delete bag[id];
    return true;
  };

  const count = (id) => num(inv()[id], 0);

  const TIER_RANK = { common: 1, rare: 2, superrare: 3, legendary: 4, divine: 5 };
  const KIND_ORDER = { consumable: 1, weapon: 2, armor: 3, clothes: 4, griffin: 5, accessory: 6, key: 7 };

  const list = (filterFn) => {
    const items = data('items');
    const bag = inv();
    const out = [];
    Object.keys(bag).forEach((id) => {
      const item = items[id];
      if (!item || num(bag[id], 0) <= 0) return;
      if (typeof filterFn === 'function' && !filterFn(item, id)) return;
      out.push({ id, count: bag[id], item });
    });
    out.sort((a, b) => (KIND_ORDER[a.item.kind] || 9) - (KIND_ORDER[b.item.kind] || 9)
      || (TIER_RANK[a.item.tier] || 0) - (TIER_RANK[b.item.tier] || 0)
      || num(a.item.price, 0) - num(b.item.price, 0)
      || (a.id < b.id ? -1 : 1));
    return out;
  };

  const memberOf = (id) => (G.Party && G.Party.member ? G.Party.member(id) : null);

  const equip = (memberId, itemId) => {
    const m = memberOf(memberId);
    const item = data('items')[itemId];
    if (!m || !item) return { ok: false, reason: G.Stats.canEquip(m, itemId).reason };
    if (count(itemId) <= 0) return { ok: false, reason: say('noItem') };
    const check = G.Stats.canEquip(m, itemId);
    if (!check.ok) return check;
    const slot = G.Stats.slotOf(item);
    m.equip = m.equip || {};
    const old = m.equip[slot];
    remove(itemId, 1);
    if (old) add(old, 1);
    m.equip[slot] = itemId;
    if (G.Party.clampVitals) G.Party.clampVitals(m);
    return { ok: true, reason: '', slot, previous: old || null, msg: say('equipped', { item: tr(item.name, itemId) }) };
  };

  const unequip = (memberId, slot) => {
    const m = memberOf(memberId);
    if (!m || !m.equip || !m.equip[slot]) return { ok: false, reason: '' };
    const old = m.equip[slot];
    m.equip[slot] = null;
    add(old, 1);
    if (G.Party.clampVitals) G.Party.clampVitals(m);
    const item = data('items')[old];
    return { ok: true, reason: '', item: old, msg: say('removed', { item: tr(item && item.name, old) }) };
  };

  const applyToMember = (m, eff) => {
    const s = G.Stats.get(m);
    const before = { hp: num(m.hp, 0), mp: num(m.mp, 0), sp: num(m.sp, 0) };
    if (before.hp <= 0) {
      if (!eff.revive) return false;
      const r = typeof eff.revive === 'number' ? (eff.revive <= 1 ? eff.revive : eff.revive / 100) : 0.3;
      m.hp = Math.max(1, Math.round(s.hp * r));
    }
    const pct = (v) => (Math.abs(v) <= 1.5 ? v : v / 100);
    let hp = num(eff.heal, 0) + (eff.healPct ? s.hp * pct(eff.healPct) : 0);
    let mp = num(eff.mp, 0) + (eff.mpPct ? s.mp * pct(eff.mpPct) : 0);
    let sp = num(eff.sp, 0) + (eff.spPct ? s.sp * pct(eff.spPct) : 0);
    if (eff.regen) {
      const turns = Math.max(1, num(eff.regen.turns, 3));
      const amt = (k) => {
        const v = num(eff.regen[k], 0);
        return (v <= 1 ? s[k] * v : v) * turns;
      };
      hp += amt('hp');
      mp += amt('mp');
      sp += amt('sp');
    }
    m.hp = Math.min(s.hp, Math.round(num(m.hp, 0) + hp));
    m.mp = Math.min(s.mp, Math.round(num(m.mp, 0) + mp));
    m.sp = Math.min(s.sp, Math.round(num(m.sp, 0) + sp));
    if (eff.cleanse && Array.isArray(m.fieldBuffs)) {
      m.fieldBuffs = m.fieldBuffs.filter((b) => num(b.pct, 0) > 0);
    }
    return m.hp !== before.hp || m.mp !== before.mp || m.sp !== before.sp || !!(eff.cleanse && before.hp > 0);
  };

  const useField = (itemId, targetMemberIds) => {
    const item = data('items')[itemId];
    const st = G.state;
    if (!item || !st) return { ok: false, msg: say('noItem') };
    if (count(itemId) <= 0) return { ok: false, msg: say('noItem') };
    if (item.kind !== 'consumable' || (item.use !== 'field' && item.use !== 'both')) return { ok: false, msg: say('notField') };
    const eff = item.effect || {};
    const name = tr(item.name, itemId);
    if (eff.fastTravel) {
      if (!st.fastTravel || !st.fastTravel.unlocked) return { ok: false, msg: say('noGriffin') };
      remove(itemId, 1);
      if (G.Scenes && typeof G.Scenes.FastTravel === 'function' && G.Engine && G.Engine.push) {
        G.Engine.push(G.Scenes.FastTravel());
      }
      return { ok: true, msg: say('fly'), action: 'fastTravel' };
    }
    if (eff.repel) {
      remove(itemId, 1);
      st.repel = Math.max(num(st.repel, 0), Math.round(num(eff.repel, 100)));
      return { ok: true, msg: say('repel', { steps: st.repel }), action: 'repel' };
    }
    const all = item.target === 'party' || item.target === 'allAllies';
    let ids = all ? (st.roster || []).slice() : (Array.isArray(targetMemberIds) ? targetMemberIds : [targetMemberIds]);
    ids = ids.filter((id) => !!memberOf(id));
    if (!ids.length) return { ok: false, msg: say('noEffect') };
    let changed = false;
    ids.forEach((id) => {
      if (applyToMember(memberOf(id), eff)) changed = true;
    });
    if (!changed) return { ok: false, msg: say('noEffect') };
    remove(itemId, 1);
    if (eff.camp) return { ok: true, msg: say('camp'), action: 'camp' };
    return { ok: true, msg: say('used', { item: name }) };
  };

  G.Inv = {
    add,
    remove,
    count,
    list,
    equip,
    unequip,
    useField
  };
})();
