(function () {
  const G = window.G = window.G || {};

  const MAX_ACTIVE = 4;

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const data = (key) => (G.DATA && G.DATA[key]) || {};
  const state = () => G.state || null;

  const makeMember = (id, level) => {
    const ch = data('characters')[id] || {};
    const classId = ch.classId || 'knight';
    const lv = Math.max(1, Math.round(num(level, 1)));
    const alloc = {};
    G.Stats.KEYS.forEach((k) => { alloc[k] = 0; });
    const m = {
      id,
      level: lv,
      xp: 0,
      classId,
      base: G.Stats.classBase(classId, lv),
      alloc,
      hp: 1,
      mp: 0,
      sp: 0,
      equip: { weapon: null, armor: null, clothes: null, griffin: null, accessory: null },
      skills: {},
      skillPoints: Math.max(0, lv - 1),
      statPoints: Math.max(0, (lv - 1) * 3)
    };
    const cls = data('classes')[classId] || {};
    const items = data('items');
    const starter = cls.starter || {};
    Object.keys(starter).forEach((slot) => {
      if (items[starter[slot]] && m.equip[slot] !== undefined) m.equip[slot] = starter[slot];
    });
    G.Stats.starterSkills(m);
    G.Stats.healFull(m);
    return m;
  };

  const newGame = () => {
    const hero = 'aren';
    G.state = {
      hero,
      party: [hero],
      roster: [hero],
      members: {},
      gold: 120,
      inventory: { pocao_menor: 3, eter_menor: 1, tonico: 1 },
      flags: {},
      quests: {},
      map: 'vila_aurora',
      x: 10,
      y: 12,
      dir: 'down',
      fastTravel: { unlocked: false, points: ['vila_aurora'] },
      playtime: 0,
      stats: { battles: 0, steps: 0 },
      tutorialDone: {},
      journal: [],
      repel: 0,
      fieldBuffs: []
    };
    const items = data('items');
    Object.keys(G.state.inventory).forEach((id) => {
      if (!items[id]) delete G.state.inventory[id];
    });
    G.state.members[hero] = makeMember(hero, 1);
    if (G.Quests && G.Quests.reset) G.Quests.reset();
    return G.state;
  };

  const member = (id) => {
    const st = state();
    if (!st || !st.members) return null;
    return st.members[id] || null;
  };

  const averageLevel = () => {
    const st = state();
    if (!st) return 1;
    const list = (st.party || []).map(member).filter(Boolean);
    if (!list.length) return 1;
    return Math.max(1, Math.round(list.reduce((a, m) => a + num(m.level, 1), 0) / list.length));
  };

  const recruit = (id, level) => {
    const st = state();
    if (!st || !id) return null;
    const ch = data('characters')[id];
    if (!st.members[id]) {
      if (!ch) return null;
      st.members[id] = makeMember(id, level === undefined ? averageLevel() : level);
    }
    if (st.roster.indexOf(id) < 0) st.roster.push(id);
    if (st.party.indexOf(id) < 0 && st.party.length < MAX_ACTIVE) st.party.push(id);
    if (ch && ch.joinsAt) {
      st.flags = st.flags || {};
      if (st.flags[ch.joinsAt] === undefined) st.flags[ch.joinsAt] = true;
    }
    return st.members[id];
  };

  const leave = (id) => {
    const st = state();
    if (!st || id === st.hero) return false;
    const m = st.members[id];
    st.party = st.party.filter((p) => p !== id);
    st.roster = st.roster.filter((p) => p !== id);
    if (m && m.equip) {
      Object.keys(m.equip).forEach((slot) => {
        if (m.equip[slot]) {
          st.inventory[m.equip[slot]] = (st.inventory[m.equip[slot]] || 0) + 1;
          m.equip[slot] = null;
        }
      });
    }
    if (!st.party.length && st.roster.length) st.party.push(st.roster[0]);
    return true;
  };

  const setActive = (ids) => {
    const st = state();
    if (!st || !Array.isArray(ids)) return false;
    const seen = {};
    const list = ids.filter((id) => {
      if (seen[id] || st.roster.indexOf(id) < 0 || !st.members[id]) return false;
      seen[id] = true;
      return true;
    }).slice(0, MAX_ACTIVE);
    if (!list.length) return false;
    st.party = list;
    return true;
  };

  const active = () => {
    const st = state();
    if (!st) return [];
    return (st.party || []).map(member).filter(Boolean);
  };

  const allMembers = () => {
    const st = state();
    if (!st) return [];
    return (st.roster || []).map(member).filter(Boolean);
  };

  const reserve = () => {
    const st = state();
    if (!st) return [];
    return (st.roster || []).filter((id) => st.party.indexOf(id) < 0).map(member).filter(Boolean);
  };

  const healAll = () => {
    allMembers().forEach((m) => G.Stats.healFull(m));
  };

  const clampVitals = (m) => {
    if (!m) return;
    const s = G.Stats.get(m);
    m.hp = Math.max(0, Math.min(s.hp, Math.round(num(m.hp, s.hp))));
    m.mp = Math.max(0, Math.min(s.mp, Math.round(num(m.mp, s.mp))));
    m.sp = Math.max(0, Math.min(s.sp, Math.round(num(m.sp, s.sp))));
  };

  G.Party = {
    MAX_ACTIVE,
    makeMember,
    newGame,
    recruit,
    leave,
    setActive,
    active,
    member,
    allMembers,
    reserve,
    healAll,
    clampVitals,
    averageLevel
  };

  G.newGame = newGame;
})();
