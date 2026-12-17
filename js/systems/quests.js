(function () {
  const G = window.G = window.G || {};

  const L = (pt, en, it, es, ja) => ({ pt, en, it, es, ja });

  const DIFF_MULT = { 1: 1, 2: 1.8, 3: 3, 4: 4.5, 5: 7 };

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const defs = () => (G.DATA && G.DATA.quests) || {};
  const store = () => {
    if (!G.state) return {};
    G.state.quests = G.state.quests || {};
    return G.state.quests;
  };

  const tr = (v, d) => {
    if (v === undefined || v === null) return d || '';
    if (typeof v === 'string') return v;
    if (typeof G.tr === 'function') return G.tr(v);
    return v.en || v.pt || d || '';
  };

  const say = (key, params, fallback) => {
    if (typeof G.t === 'function') {
      const s = G.t(key, params);
      if (s && s !== key) return s;
    }
    let out = tr(fallback);
    Object.keys(params || {}).forEach((k) => {
      out = out.split('{' + k + '}').join(params[k]);
    });
    return out;
  };

  const TEXT = {
    quest_new: L('Nova missão: {name}', 'New quest: {name}', 'Nuova missione: {name}', 'Nueva misión: {name}', '新クエスト：{name}'),
    quest_updated: L('Missão atualizada: {name}', 'Quest updated: {name}', 'Missione aggiornata: {name}', 'Misión actualizada: {name}', 'クエスト更新：{name}'),
    quest_completed: L('Missão concluída: {name}', 'Quest complete: {name}', 'Missione completata: {name}', 'Misión completada: {name}', 'クエスト達成：{name}')
  };

  let queue = [];
  let busy = false;

  const push = (kind, quest, key, extra) => {
    const n = Object.assign({ kind, questId: quest.id, text: say(key, { name: tr(quest.title, quest.id) }, TEXT[key]) }, extra || {});
    queue.push(n);
    if (queue.length > 30) queue.shift();
    return n;
  };

  const rewardFor = (quest) => {
    const q = typeof quest === 'string' ? defs()[quest] : quest;
    if (!q) return { gold: 0, xp: 0, items: {} };
    const r = q.rewards || {};
    const d = Math.max(1, Math.min(5, Math.round(num(q.difficulty, 1))));
    const m = DIFF_MULT[d];
    return {
      gold: Math.round(num(r.gold, 0) * m),
      xp: Math.round(num(r.xp, 0) * m),
      items: Object.assign({}, r.items || {}),
      multiplier: m
    };
  };

  const targets = (t) => (Array.isArray(t) ? t : [t]);

  const matchTarget = (stepTarget, value) => {
    if (stepTarget === undefined || stepTarget === null || stepTarget === '*' || stepTarget === 'any') return true;
    return targets(stepTarget).indexOf(value) >= 0;
  };

  const eventMatches = (step, ev) => {
    if (!step || !ev) return false;
    const t = step.type;
    if (t === 'kill') return ev.type === 'kill' && matchTarget(step.target, ev.enemy);
    if (t === 'boss') return (ev.type === 'boss' || ev.type === 'kill') && matchTarget(step.target, ev.enemy);
    if (t === 'talk') return ev.type === 'talk' && matchTarget(step.target, ev.npc);
    if (t === 'reach') return ev.type === 'reach' && matchTarget(step.target, ev.map);
    if (t === 'flag') return ev.type === 'flag' && matchTarget(step.target, ev.flag);
    if (t === 'collect') return ev.type === 'collect' && matchTarget(step.target, ev.item);
    return false;
  };

  const passive = (step) => {
    if (!step) return 0;
    if (step.type === 'flag') {
      const v = G.Flags ? G.Flags.get(step.target) : (G.state && G.state.flags || {})[step.target];
      return v ? num(step.count, 1) : 0;
    }
    if (step.type === 'collect' && G.Inv) return targets(step.target).reduce((a, id) => a + G.Inv.count(id), 0);
    if (step.type === 'reach' && G.state && matchTarget(step.target, G.state.map) && step.target !== undefined) return num(step.count, 1);
    return 0;
  };

  const grant = (q) => {
    const r = rewardFor(q);
    const st = G.state;
    if (!st) return r;
    st.gold = num(st.gold, 0) + r.gold;
    const levelUps = [];
    if (r.xp > 0 && G.Party && G.Stats) {
      G.Party.allMembers().forEach((m) => {
        const ev = G.Stats.gainXp(m, r.xp) || [];
        ev.forEach((e) => levelUps.push(Object.assign({ memberId: m.id }, e)));
      });
    }
    Object.keys(r.items).forEach((id) => {
      if (G.Inv) G.Inv.add(id, r.items[id]);
    });
    r.levelUps = levelUps;
    return r;
  };

  const advance = (id) => {
    const q = defs()[id];
    const s = store()[id];
    if (!q || !s || s.status !== 'active') return;
    const steps = q.steps || [];
    let guard = 0;
    while (s.status === 'active' && guard++ < 50) {
      const step = steps[s.step];
      if (!step) {
        s.status = 'done';
        const r = grant(q);
        push('done', q, 'quest_completed', { rewards: r });
        if (q.next && defs()[q.next]) start(q.next);
        return;
      }
      const need = Math.max(1, num(step.count, 1));
      s.progress[s.step] = Math.max(num(s.progress[s.step], 0), Math.min(need, passive(step)));
      if (s.progress[s.step] < need) return;
      s.progress[s.step] = need;
      s.step += 1;
      if (steps[s.step]) push('update', q, 'quest_updated', { step: s.step });
    }
  };

  const start = (id) => {
    const q = defs()[id];
    const all = store();
    if (!q || all[id]) return false;
    all[id] = { status: 'active', progress: (q.steps || []).map(() => 0), step: 0 };
    push('start', q, 'quest_new');
    advance(id);
    return true;
  };

  const notify = (ev) => {
    if (!ev || !ev.type || busy) return;
    busy = true;
    try {
      const all = store();
      Object.keys(all).forEach((id) => {
        const s = all[id];
        const q = defs()[id];
        if (!q || !s || s.status !== 'active') return;
        const step = (q.steps || [])[s.step];
        if (step && eventMatches(step, ev)) {
          s.progress[s.step] = num(s.progress[s.step], 0) + Math.max(1, Math.round(num(ev.count, 1)));
        }
        advance(id);
      });
    } finally {
      busy = false;
    }
  };

  const recheck = () => {
    if (busy) return;
    busy = true;
    try {
      Object.keys(store()).forEach(advance);
    } finally {
      busy = false;
    }
  };

  const entry = (id) => {
    const q = defs()[id];
    const s = store()[id];
    if (!q || !s) return null;
    const step = (q.steps || [])[s.step] || null;
    return {
      id,
      def: q,
      state: s,
      kind: q.kind || 'side',
      status: s.status,
      title: tr(q.title, id),
      desc: tr(q.desc, ''),
      difficulty: num(q.difficulty, 1),
      step,
      stepIndex: s.step,
      stepText: step ? tr(step.text, '') : '',
      progress: step ? num(s.progress[s.step], 0) : 0,
      need: step ? Math.max(1, num(step.count, 1)) : 0,
      rewards: rewardFor(q)
    };
  };

  const active = (kind) => Object.keys(store())
    .map(entry)
    .filter((e) => e && e.status === 'active' && (!kind || e.kind === kind));

  const all = (kind) => Object.keys(store())
    .map(entry)
    .filter((e) => e && (!kind || e.kind === kind))
    .sort((a, b) => (a.status === b.status ? 0 : a.status === 'active' ? -1 : 1));

  const status = (id) => {
    const s = store()[id];
    return s ? s.status : null;
  };

  const objective = () => {
    const main = active('main')[0] || active()[0];
    if (!main) return '';
    return main.stepText || main.title;
  };

  const popNotice = () => {
    return queue.length ? queue.shift() : null;
  };

  const reset = () => {
    queue = [];
  };

  G.Quests = {
    DIFF_MULT,
    start,
    notify,
    recheck,
    active,
    all,
    status,
    entry,
    objective,
    popNotice,
    rewardFor,
    reset
  };
})();
