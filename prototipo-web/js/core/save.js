(function () {
  const G = window.G = window.G || {};

  const PREFIX = 'aurora_';
  const SLOTS = [1, 2, 3];
  const VERSION = 1;

  const storage = function () {
    try {
      const s = window.localStorage;
      if (!s) return null;
      return s;
    } catch (e) {
      return null;
    }
  };

  const slotKey = function (slot) {
    return PREFIX + 'slot_' + slot;
  };

  const readJson = function (key) {
    const s = storage();
    if (!s) return null;
    try {
      const raw = s.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  };

  const writeJson = function (key, value) {
    const s = storage();
    if (!s) return false;
    try {
      s.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  };

  const textOf = function (obj) {
    if (obj === undefined || obj === null) return '';
    if (typeof obj === 'string') return obj;
    if (typeof G.tr === 'function') {
      try {
        return G.tr(obj);
      } catch (e) {
        return obj.pt || obj.en || '';
      }
    }
    return obj.pt || obj.en || '';
  };

  const placeName = function (mapId) {
    const maps = G.DATA && G.DATA.maps;
    const map = maps && maps[mapId];
    if (map && map.name) return textOf(map.name);
    return mapId || '';
  };

  const heroLevel = function (state) {
    if (!state || !state.members) return 1;
    const hero = state.members[state.hero] || state.members[(state.party || [])[0]];
    return hero && hero.level ? hero.level : 1;
  };

  const normalizeState = function (state) {
    if (!state.party) state.party = [state.hero || 'aren'];
    if (!state.roster) state.roster = state.party.slice();
    if (!state.members) state.members = {};
    if (!state.inventory) state.inventory = {};
    if (!state.flags) state.flags = {};
    if (!state.quests) state.quests = {};
    if (!state.fastTravel) state.fastTravel = { unlocked: false, points: [] };
    if (typeof state.playtime !== 'number') state.playtime = 0;
    if (!state.stats) state.stats = { battles: 0, steps: 0 };
    if (!state.tutorialDone) state.tutorialDone = {};
    if (!state.journal) state.journal = [];
    if (typeof state.gold !== 'number') state.gold = 0;
    return state;
  };

  const validSettings = function (s) {
    const d = G.defaultSettings || {};
    const out = {};
    for (const k in d) out[k] = d[k];
    if (!s || typeof s !== 'object') return out;
    if (typeof s.lang === 'string') out.lang = s.lang;
    if ([30, 60, 120, 240, 0].indexOf(s.fpsCap) >= 0) out.fpsCap = s.fpsCap;
    if (typeof s.showFps === 'boolean') out.showFps = s.showFps;
    if ([1, 2, 3, 4].indexOf(s.speed) >= 0) out.speed = s.speed;
    if ([1, 2, 3].indexOf(s.textSpeed) >= 0) out.textSpeed = s.textSpeed;
    if (typeof s.volume === 'number' && isFinite(s.volume)) out.volume = Math.max(0, Math.min(1, s.volume));
    if (typeof s.screenShake === 'boolean') out.screenShake = s.screenShake;
    for (const k in s) if (out[k] === undefined) out[k] = s[k];
    return out;
  };

  G.Save = {
    SLOTS: SLOTS,

    available: function () {
      return !!storage();
    },

    save: function (slot) {
      if (!G.state) return false;
      const state = G.state;
      const data = {
        version: VERSION,
        time: Date.now(),
        level: heroLevel(state),
        map: state.map,
        place: placeName(state.map),
        playtime: state.playtime || 0,
        gold: state.gold || 0,
        party: (state.party || []).slice(),
        state: state
      };
      const ok = writeJson(slotKey(slot), data);
      if (ok) writeJson(PREFIX + 'last', { slot: slot, time: data.time });
      return ok;
    },

    load: function (slot) {
      const data = readJson(slotKey(slot));
      if (!data || !data.state) return false;
      G.state = normalizeState(data.state);
      writeJson(PREFIX + 'last', { slot: slot, time: Date.now() });
      return true;
    },

    exists: function (slot) {
      const data = readJson(slotKey(slot));
      return !!(data && data.state);
    },

    remove: function (slot) {
      const s = storage();
      if (!s) return false;
      try {
        s.removeItem(slotKey(slot));
        return true;
      } catch (e) {
        return false;
      }
    },

    list: function () {
      return SLOTS.map(function (slot) {
        const data = readJson(slotKey(slot));
        if (!data || !data.state) return { slot: slot, exists: false, time: 0, level: 0, place: '', playtime: 0 };
        const place = data.map && G.DATA && G.DATA.maps && G.DATA.maps[data.map] ? placeName(data.map) : (data.place || '');
        return {
          slot: slot,
          exists: true,
          time: data.time || 0,
          level: data.level || 1,
          place: place,
          playtime: data.playtime || 0,
          gold: data.gold || 0,
          party: data.party || []
        };
      });
    },

    latest: function () {
      let best = null;
      for (const entry of this.list()) {
        if (entry.exists && (!best || entry.time > best.time)) best = entry;
      }
      return best ? best.slot : null;
    },

    hasAny: function () {
      return this.latest() !== null;
    },

    saveSettings: function () {
      return writeJson(PREFIX + 'settings', G.settings || {});
    },

    loadSettings: function () {
      const loaded = validSettings(readJson(PREFIX + 'settings'));
      if (!G.settings) G.settings = {};
      for (const k in loaded) G.settings[k] = loaded[k];
      return G.settings;
    }
  };
})();
