(function () {
  const G = window.G = window.G || {};

  const store = () => {
    if (!G.state) return {};
    G.state.flags = G.state.flags || {};
    return G.state.flags;
  };

  const set = (key, value) => {
    if (!key) return;
    const v = value === undefined ? true : value;
    const flags = store();
    const before = flags[key];
    flags[key] = v;
    if (before !== v && G.Quests && typeof G.Quests.recheck === 'function') {
      G.Quests.recheck();
    }
  };

  const get = (key, fallback) => {
    const flags = store();
    return flags[key] === undefined ? fallback : flags[key];
  };

  const has = (key) => !!store()[key];

  const clear = (key) => {
    delete store()[key];
  };

  const toggle = (key) => {
    set(key, !has(key));
    return has(key);
  };

  G.Flags = { set, get, has, clear, toggle };
})();
