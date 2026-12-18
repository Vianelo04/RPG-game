(function () {
  var G = window.G = window.G || {};
  G.Scenes = G.Scenes || {};

  const W = 640;
  const H = 360;
  const TS = 32;
  const WALK_SPEED = 4.2;
  const RUN_SPEED = 7.4;
  const NPC_SPEED = 2.6;
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };
  const PATH_DIRS = { U: 'up', D: 'down', L: 'left', R: 'right' };

  const DEFAULT_LEGEND = {
    '.': 'grass', '#': 'tree', 'W': 'water', '=': 'path', 'H': 'house', 'D': 'door', 'r': 'rock', 'f': 'flowers',
    'F': 'fence', 'b': 'bridge', 's': 'sand', 'w': 'wall', 'o': 'floor', 'c': 'chest', 'S': 'sign', 'T': 'tallgrass',
    'X': 'lava', 'i': 'ice', 'p': 'pillar', 'R': 'roof', 'L': 'lamp', 't': 'table', 'B': 'bookshelf', 'k': 'stall',
    'g': 'gravestone', 'M': 'mushroom', 'C': 'crystal', 'n': 'snow', 'u': 'stairs'
  };

  const SOLID = {
    tree: 1, water: 1, house: 1, rock: 1, fence: 1, wall: 1, chest: 1, sign: 1, lava: 1, pillar: 1, roof: 1, lamp: 1,
    table: 1, bookshelf: 1, stall: 1, gravestone: 1, crystal: 1, void: 1, cliff: 1, statue: 1, counter: 1, barrel: 1, crate: 1
  };
  const ON_GROUND = { tree: 1, rock: 1, flowers: 1, sign: 1, chest: 1, lamp: 1, stall: 1, gravestone: 1, mushroom: 1, crystal: 1, pillar: 1, fence: 1, tallgrass: 1 };
  const TALL = { tree: 1, lamp: 1, pillar: 1, crystal: 1 };
  const ANIM = { water: 0.28, lava: 0.22, flowers: 0.4, tallgrass: 0.35 };
  const NO_ENCOUNTER = { path: 1, bridge: 1, door: 1, stairs: 1, floor: 0 };
  const GROUND_BY_SET = { grass: 'grass', town: 'grass', forest: 'grass', cave: 'floor', snow: 'snow', desert: 'sand', castle: 'floor', ruins: 'floor', interior: 'floor' };
  const BG_BY_SET = { grass: 'field', town: 'town', forest: 'forest', cave: 'cave', snow: 'snow', desert: 'desert', castle: 'castle', ruins: 'ruins', interior: 'town' };

  const LIGHT_PROFILES = {
    town: { dark: 0.16, tint: 'rgba(255,170,90,0.07)', top: 'rgba(255,190,120,0.10)', heroLight: 0, aurora: true },
    route: { dark: 0.04, tint: 'rgba(120,200,190,0.05)', top: 'rgba(160,220,255,0.10)', heroLight: 0, aurora: true },
    dungeon: { dark: 0.62, tint: 'rgba(60,40,140,0.12)', top: null, heroLight: 130, aurora: false },
    castle: { dark: 0.46, tint: 'rgba(160,40,50,0.10)', top: null, heroLight: 120, aurora: false },
    cave: { dark: 0.5, tint: 'rgba(40,80,160,0.12)', top: null, heroLight: 165, aurora: false },
    ruins: { dark: 0.30, tint: 'rgba(150,90,220,0.10)', top: 'rgba(190,150,255,0.10)', heroLight: 110, aurora: true },
    snow: { dark: 0.06, tint: 'rgba(170,210,255,0.10)', top: 'rgba(220,240,255,0.12)', heroLight: 0, aurora: true },
    desert: { dark: 0.02, tint: 'rgba(255,190,100,0.08)', top: 'rgba(255,220,150,0.10)', heroLight: 0, aurora: false }
  };
  const LIGHT_TILES = {
    lamp: { r: 78, color: 'rgba(255,190,100,', flick: true },
    crystal: { r: 64, color: 'rgba(110,240,230,', flick: false },
    lava: { r: 46, color: 'rgba(255,110,40,', flick: true },
    mushroom: { r: 30, color: 'rgba(170,120,255,', flick: false }
  };

  const GENERIC_LINES = [
    { pt: 'Que dia estranho... a aurora parece mais fraca a cada noite.', en: 'Strange days... the aurora looks fainter every night.', it: 'Giorni strani... l\'aurora sembra più debole ogni notte.', es: 'Días extraños... la aurora parece más débil cada noche.', ja: '妙な日々だ……オーロラが夜ごとに弱くなっていく。' },
    { pt: 'Cuidado lá fora. As Cinzas deixam as criaturas agitadas.', en: 'Careful out there. The Ash makes the creatures restless.', it: 'Fai attenzione là fuori. La Cenere rende le creature irrequiete.', es: 'Ten cuidado ahí fuera. La Ceniza inquieta a las criaturas.', ja: '外では気をつけて。灰のせいで獣たちが荒れている。' },
    { pt: 'Olá, viajante! Precisa de alguma coisa?', en: 'Hello, traveler! Need anything?', it: 'Ciao, viaggiatore! Ti serve qualcosa?', es: '¡Hola, viajero! ¿Necesitas algo?', ja: 'やあ、旅の人！何か用かい？' }
  ];
  const SHOP_GREET = { pt: 'Bem-vindo! Dê uma olhada.', en: 'Welcome! Have a look.', it: 'Benvenuto! Dai un\'occhiata.', es: '¡Bienvenido! Echa un vistazo.', ja: 'いらっしゃい！見ていってくれ。' };
  const SIGN_DEFAULT = { pt: 'As letras estão gastas pelo tempo.', en: 'The letters are worn away by time.', it: 'Le lettere sono consumate dal tempo.', es: 'Las letras están gastadas por el tiempo.', ja: '文字は時の流れで擦り切れている。' };
  const DEFEAT_TEXT = { pt: 'Você desperta, exausto, em um lugar seguro...', en: 'You wake, exhausted, somewhere safe...', it: 'Ti risvegli, esausto, in un luogo sicuro...', es: 'Despiertas, exhausto, en un lugar seguro...', ja: '疲れ果てて目を覚ますと、安全な場所にいた……' };

  const DX = function () { return G.Dialog || {}; };
  const tr = function (v) {
    if (DX().tr) return DX().tr(v);
    if (v === undefined || v === null) return '';
    if (typeof v === 'string') return v;
    return v.en || v.pt || '';
  };
  const tt = function (key, fallback, params) {
    if (DX().tt) return DX().tt(key, fallback, params);
    let out = fallback || key;
    if (params) for (const k in params) out = out.split('{' + k + '}').join(String(params[k]));
    return out;
  };
  const font = function (size) {
    if (G.UI && typeof G.UI.font === 'function') return G.UI.font(size);
    return 'bold ' + size + 'px "Trebuchet MS", "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif';
  };
  const sfx = function (name) {
    try {
      if (G.Audio && G.Audio.sfx) G.Audio.sfx(name);
    } catch (e) {
      return;
    }
  };
  const toast = function (text, kind, o) {
    if (!text) return;
    try {
      if (G.UI && G.UI.toast) G.UI.toast(text, kind || 'info', o);
    } catch (e) {
      return;
    }
  };
  const pump = function () {
    if (DX().pumpQuestNotices) DX().pumpQuestNotices();
  };
  const notify = function (ev) {
    try {
      if (G.Quests && G.Quests.notify) G.Quests.notify(ev);
    } catch (e) {
      if (G.Engine && G.Engine.error) G.Engine.error('quests', e);
    }
  };
  const textShadow = function (ctx, s, x, y, color, sh) {
    ctx.fillStyle = sh || 'rgba(4,2,14,0.85)';
    ctx.fillText(s, x + 1, y + 1);
    ctx.fillStyle = color || '#fff';
    ctx.fillText(s, x, y);
  };
  const ease = function (t) {
    const c = Math.max(0, Math.min(1, t));
    return 1 - (1 - c) * (1 - c);
  };
  const easeInOut = function (t) {
    const c = Math.max(0, Math.min(1, t));
    return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
  };
  const hash = function (str) {
    let h = 2166136261;
    const s = String(str);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  };
  const flags = function () {
    if (!G.state) return {};
    G.state.flags = G.state.flags || {};
    return G.state.flags;
  };
  const getFlag = function (k) {
    if (G.Flags && G.Flags.get) return G.Flags.get(k);
    return flags()[k];
  };
  const setFlag = function (k, v) {
    if (G.Flags && G.Flags.set) G.Flags.set(k, v === undefined ? true : v);
    else flags()[k] = v === undefined ? true : v;
  };
  const condOk = function (c) {
    if (!c) return true;
    if (G.Script && G.Script.evalCond) return G.Script.evalCond(c);
    if (c.flag !== undefined) return !!getFlag(c.flag) === (c.is === undefined ? true : !!c.is);
    return true;
  };
  const scriptRunning = function () {
    return !!(G.Script && G.Script.running && G.Script.running());
  };

  const makeCanvas = function (w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    return { canvas: c, ctx: x };
  };

  const FALLBACK_COLORS = {
    grass: ['#3f8a4a', '#4f9c55', '#2f6e3c'], tree: ['#2a6a3a', '#1c4a2c', '#5a3a22'], water: ['#2f6fb0', '#4a8fd0', '#1d4f86'],
    path: ['#b99560', '#a88450', '#c9a670'], house: ['#c9a27a', '#9a7450', '#6a4a30'], door: ['#6a4024', '#4a2a14', '#c9a24a'],
    rock: ['#8a8a96', '#6a6a76', '#aaaab6'], flowers: ['#4f9c55', '#ff7aa0', '#ffe070'], fence: ['#a07040', '#7a5030', '#4f9c55'],
    bridge: ['#a0703c', '#7a5028', '#2f6fb0'], sand: ['#e0c88a', '#d0b070', '#f0d8a0'], wall: ['#5a5470', '#3e3a52', '#76708e'],
    floor: ['#6a5a5a', '#5a4a4a', '#7a6a6a'], chest: ['#a06a30', '#ffd060', '#5a3a1a'], sign: ['#a07040', '#4f9c55', '#e0c080'],
    tallgrass: ['#3a8a40', '#5ab060', '#2a6a30'], lava: ['#e05020', '#ffb040', '#a02010'], ice: ['#b0e0f0', '#d8f4ff', '#80c0e0'],
    pillar: ['#b0aac0', '#8a84a0', '#6a6480'], roof: ['#a03a3a', '#7a2a2a', '#c05050'], lamp: ['#3a3a4a', '#ffd070', '#4f9c55'],
    table: ['#8a5a30', '#6a4020', '#6a5a5a'], bookshelf: ['#6a4020', '#c04a4a', '#4a7ac0'], stall: ['#c04a4a', '#f0e0c0', '#8a5a30'],
    gravestone: ['#8a8a96', '#5a5a66', '#4f9c55'], mushroom: ['#c04a7a', '#f0e0e0', '#4f9c55'], crystal: ['#60e0e0', '#b0ffff', '#307a9a'],
    snow: ['#e8f0f8', '#d0e0f0', '#ffffff'], stairs: ['#8a8a96', '#5a5a66', '#aaaab6']
  };
  const fallbackCache = {};
  const fallbackTile = function (name, frame) {
    const key = name + '|' + (frame || 0);
    if (fallbackCache[key]) return fallbackCache[key];
    const cv = makeCanvas(16, 16);
    const x = cv.ctx;
    const c = FALLBACK_COLORS[name] || ['#4a4a5a', '#3a3a4a', '#5a5a6a'];
    x.fillStyle = c[0];
    x.fillRect(0, 0, 16, 16);
    const rnd = (function (s) {
      let v = s;
      return function () {
        v = (v * 1103515245 + 12345) & 0x7fffffff;
        return v / 0x7fffffff;
      };
    })(hash(name) + 7);
    x.fillStyle = c[1];
    for (let i = 0; i < 6; i++) x.fillRect(Math.floor(rnd() * 15), Math.floor(rnd() * 15), 1, 1);
    if (name === 'tree') {
      x.fillStyle = '#3f8a4a';
      x.fillRect(0, 0, 16, 16);
      x.fillStyle = c[2];
      x.fillRect(7, 10, 3, 6);
      x.fillStyle = c[1];
      x.beginPath();
      x.arc(8, 7, 7, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = c[0];
      x.beginPath();
      x.arc(7, 6, 5, 0, Math.PI * 2);
      x.fill();
    } else if (name === 'water' || name === 'lava') {
      x.fillStyle = c[1];
      const o = (frame || 0) * 2;
      for (let yy = 2; yy < 16; yy += 5) x.fillRect((o + yy * 3) % 16, yy, 5, 1);
    } else if (name === 'house' || name === 'wall') {
      x.fillStyle = c[2];
      for (let yy = 3; yy < 16; yy += 4) x.fillRect(0, yy, 16, 1);
    } else if (name === 'roof') {
      x.fillStyle = c[1];
      for (let yy = 0; yy < 16; yy += 3) x.fillRect(0, yy, 16, 1);
    } else if (name === 'door') {
      x.fillStyle = c[1];
      x.fillRect(3, 2, 10, 14);
      x.fillStyle = c[2];
      x.fillRect(10, 9, 2, 2);
    } else if (name === 'flowers' || name === 'tallgrass') {
      x.fillStyle = c[1];
      const o = (frame || 0) % 2;
      for (let i = 0; i < 5; i++) x.fillRect(2 + i * 3 + o, 4 + (i % 2) * 5, 2, name === 'tallgrass' ? 6 : 2);
    } else if (name === 'chest' || name === 'sign' || name === 'stall' || name === 'table' || name === 'gravestone' || name === 'lamp' || name === 'rock' || name === 'crystal' || name === 'pillar' || name === 'mushroom') {
      x.fillStyle = c[2];
      x.fillRect(0, 0, 16, 16);
      x.fillStyle = c[0];
      x.fillRect(3, 3, 10, 11);
      x.fillStyle = c[1];
      x.fillRect(4, 4, 8, 3);
    } else if (name === 'fence') {
      x.fillStyle = c[2];
      x.fillRect(0, 0, 16, 16);
      x.fillStyle = c[0];
      x.fillRect(0, 6, 16, 3);
      x.fillRect(2, 3, 3, 11);
      x.fillRect(11, 3, 3, 11);
    }
    fallbackCache[key] = cv.canvas;
    return cv.canvas;
  };

  const tileArt = function (name, tileset, frame) {
    if (G.Art && typeof G.Art.tile === 'function') {
      try {
        const a = G.Art.tile(name, tileset, frame || 0);
        if (a) return a;
      } catch (e) {
        return fallbackTile(name, frame);
      }
    }
    return fallbackTile(name, frame);
  };
  const tallArt = function (name, tileset) {
    if (G.Art && typeof G.Art.tileTall === 'function') {
      try {
        return G.Art.tileTall(name, tileset) || null;
      } catch (e) {
        return null;
      }
    }
    return null;
  };

  const DEFAULT_LOOK = { skin: '#f0c8a0', hair: '#6a4a3a', hairStyle: 'short', eyes: '#4a6aa0', outfit: '#5a6a8a', outfit2: '#3a4560', accent: '#e8b860', build: 'medium', extra: [] };
  const RANDOM_HAIR = ['#3a2a20', '#6a4a3a', '#c09050', '#2a2a3a', '#8a3a2a', '#d0d0d0'];
  const RANDOM_OUTFIT = ['#6a4a8a', '#4a7a6a', '#8a5a3a', '#3a5a8a', '#8a3a4a', '#5a6a3a'];
  const RANDOM_STYLE = ['short', 'long', 'bob', 'ponytail', 'messy', 'braid'];
  const lookFor = function (charId) {
    const c = G.DATA && G.DATA.characters && G.DATA.characters[charId];
    if (c && c.look) return Object.assign({}, DEFAULT_LOOK, c.look);
    const h = hash(charId || 'npc');
    return Object.assign({}, DEFAULT_LOOK, {
      hair: RANDOM_HAIR[h % RANDOM_HAIR.length],
      outfit: RANDOM_OUTFIT[(h >> 3) % RANDOM_OUTFIT.length],
      hairStyle: RANDOM_STYLE[(h >> 6) % RANDOM_STYLE.length]
    });
  };

  const spriteFallbackCache = {};
  const spriteArt = function (look, dir, frame) {
    if (G.Art && typeof G.Art.character === 'function') {
      try {
        const s = G.Art.character(look, { dir: dir, frame: frame });
        if (s) return s;
      } catch (e) {
        return null;
      }
    }
    const key = JSON.stringify(look) + dir + frame;
    if (spriteFallbackCache[key]) return spriteFallbackCache[key];
    const cv = makeCanvas(16, 24);
    const x = cv.ctx;
    const step = frame === 1 ? 1 : frame === 3 ? -1 : 0;
    x.fillStyle = '#1a1028';
    x.fillRect(4, 9, 8, 13);
    x.fillStyle = look.outfit;
    x.fillRect(5, 10, 6, 9);
    x.fillStyle = look.outfit2;
    x.fillRect(5, 19, 2, 3 + step);
    x.fillRect(9, 19, 2, 3 - step);
    x.fillStyle = look.skin;
    x.fillRect(4, 2, 8, 8);
    x.fillStyle = look.hair;
    x.fillRect(4, 1, 8, dir === 'up' ? 8 : 3);
    if (dir !== 'up') {
      x.fillStyle = '#1a1028';
      if (dir !== 'right') x.fillRect(5, 5, 1, 2);
      if (dir !== 'left') x.fillRect(10, 5, 1, 2);
    }
    spriteFallbackCache[key] = cv.canvas;
    return cv.canvas;
  };

  const fallbackMap = function (id) {
    const rows = [];
    const w = 30;
    const h = 20;
    for (let y = 0; y < h; y++) {
      let r = '';
      for (let x = 0; x < w; x++) {
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) r += '#';
        else if (y === 10) r += '=';
        else if ((x > 18 && y > 12 && y < 17) || (x > 20 && y > 3 && y < 7)) r += 'T';
        else if ((x * 7 + y * 13) % 29 === 0) r += 'f';
        else r += '.';
      }
      rows.push(r);
    }
    return { id: id || 'void', name: { pt: 'Terras Desconhecidas', en: 'Unknown Lands', it: 'Terre Ignote', es: 'Tierras Desconocidas', ja: '未知の地' }, type: 'route', tileset: 'grass', rows: rows, spawn: { x: 5, y: 10 }, npcs: [], warps: [], chests: [], signs: [], triggers: [], encounters: null };
  };

  const mapDef = function (id) {
    return (G.DATA && G.DATA.maps && G.DATA.maps[id]) || null;
  };

  const charName = function (id) {
    const c = G.DATA && G.DATA.characters && G.DATA.characters[id];
    return c ? tr(c.name) : String(id || '');
  };

  const itemDef = function (id) {
    return (G.DATA && G.DATA.items && G.DATA.items[id]) || null;
  };

  const tierColor = function (tier) {
    if (G.UI && G.UI.tierColor) {
      try {
        return G.UI.tierColor(tier);
      } catch (e) {
        return '#c8c8c8';
      }
    }
    return '#c8c8c8';
  };

  G.Scenes.World = function (opts) {
    const o = opts || {};
    const S = {
      map: null,
      hero: null,
      followers: [],
      npcs: [],
      chests: [],
      waystone: null,
      parts: [],
      weather: [],
      weatherType: null,
      cam: { x: 0, y: 0 },
      lastCam: null,
      banner: null,
      trans: null,
      reveal: 0,
      pendingCb: null,
      pendingEnter: false,
      grace: 4,
      lost: false,
      goldShown: null,
      hudAlpha: 1,
      t: 0,
      lastDir: null,
      started: false,
      lightCanvas: null,
      lights: [],
      encTiles: false,
      emotes: []
    };

    const scene = { name: 'World', opaque: true, isWorld: true };

    const inBounds = function (x, y) {
      return S.map && x >= 0 && y >= 0 && x < S.map.w && y < S.map.h;
    };
    const tileAt = function (x, y) {
      if (!inBounds(x, y)) return null;
      return S.map.tiles[y][x];
    };

    const makeActor = function (x, y, dir, look) {
      return { x: x, y: y, fx: x, fy: y, px: x * TS, py: y * TS, dir: dir || 'down', moving: false, prog: 0, speed: WALK_SPEED, walk: 0, look: look, path: null, pathCb: null, hop: 0, alpha: 1 };
    };

    const heroLook = function () {
      return lookFor((G.state && G.state.hero) || 'aren');
    };

    const npcAt = function (x, y) {
      for (const n of S.npcs) {
        if (n.hidden) continue;
        if (n.x === x && n.y === y) return n;
        if (n.moving && n.fx === x && n.fy === y) return n;
      }
      return null;
    };
    const chestAt = function (x, y) {
      for (const c of S.chests) if (c.x === x && c.y === y) return c;
      return null;
    };
    const signAt = function (x, y) {
      const list = (S.map.def.signs || []);
      for (const s of list) if (s.x === x && s.y === y) return s;
      if (tileAt(x, y) === 'sign') return { x: x, y: y, text: null };
      return null;
    };
    const warpAt = function (x, y) {
      for (const wp of (S.map.def.warps || [])) {
        if (wp.x === x && wp.y === y && condOk(wp.cond)) return wp;
      }
      return null;
    };
    const isWaystone = function (x, y) {
      return S.waystone && S.waystone.x === x && S.waystone.y === y;
    };
    const tileSolid = function (x, y) {
      if (!inBounds(x, y)) return true;
      return !!S.map.solid[y][x];
    };
    const passable = function (x, y, forNpc) {
      if (tileSolid(x, y)) return false;
      if (chestAt(x, y) || isWaystone(x, y)) return false;
      if (npcAt(x, y)) return false;
      if (forNpc) {
        const h = S.hero;
        if ((h.x === x && h.y === y) || (h.moving && h.fx === x && h.fy === y)) return false;
        for (const f of S.followers) if (f.x === x && f.y === y) return false;
        if (warpAt(x, y)) return false;
      }
      return true;
    };

    const VOID_WALL_SETS = { interior: 1, ruins: 1, castle: 1 };
    const CAP_COLORS = { interior: ['#3a2a22', '#6a4e3a', '#1a120e'], ruins: ['#2e2850', '#5a5288', '#140f28'], castle: ['#2a1622', '#5a3448', '#12080e'] };
    const isWallAt = function (m, tx, ty) {
      if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return true;
      return m.tiles[ty][tx] === 'wall';
    };
    const wallRole = function (m, tx, ty) {
      if (ty + 1 < m.h && !isWallAt(m, tx, ty + 1)) return 'face';
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!isWallAt(m, tx + dx, ty + dy)) return 'cap';
      if (ty + 2 < m.h && !isWallAt(m, tx, ty + 2)) return 'cap';
      return 'void';
    };
    const drawWallCap = function (x, m, tx, ty) {
      const role = wallRole(m, tx, ty);
      if (role === 'void') return;
      const px = tx * TS;
      const py = ty * TS;
      const cols = CAP_COLORS[m.tileset] || CAP_COLORS.interior;
      x.fillStyle = cols[0];
      x.fillRect(px, py, TS, TS);
      x.fillStyle = cols[1];
      const capBelow = ty + 1 < m.h && wallRole(m, tx, ty + 1) === 'face';
      const sideL = !isWallAt(m, tx - 1, ty) || (!capBelow && !isWallAt(m, tx - 1, ty + 1)) || (capBelow && ty + 2 < m.h && !isWallAt(m, tx - 1, ty + 2) && isWallAt(m, tx, ty + 2));
      const sideR = !isWallAt(m, tx + 1, ty) || (!capBelow && !isWallAt(m, tx + 1, ty + 1)) || (capBelow && ty + 2 < m.h && !isWallAt(m, tx + 1, ty + 2) && isWallAt(m, tx, ty + 2));
      if (sideL) x.fillRect(px, py, 2, TS);
      if (sideR) x.fillRect(px + TS - 2, py, 2, TS);
      if (!isWallAt(m, tx, ty - 1)) x.fillRect(px, py, TS, 2);
      if (capBelow) {
        x.fillRect(px, py + TS - 3, TS, 3);
        x.fillStyle = cols[2];
        x.fillRect(px, py + TS - 1, TS, 1);
      }
    };

    const buildStatic = function (m) {
      const cv = makeCanvas(m.w * TS, m.h * TS);
      const x = cv.ctx;
      x.fillStyle = m.def.bg || '#101018';
      x.fillRect(0, 0, m.w * TS, m.h * TS);
      for (let ty = 0; ty < m.h; ty++) {
        for (let tx = 0; tx < m.w; tx++) {
          const name = m.tiles[ty][tx];
          if (ANIM[name] !== undefined) {
            if (name === 'flowers' || name === 'tallgrass') x.drawImage(tileArt(m.ground, m.tileset, 0), tx * TS, ty * TS, TS, TS);
            continue;
          }
          const onGround = ON_GROUND[name] || (m.tall[ty][tx]);
          if (onGround || name === 'chest') x.drawImage(tileArt(m.ground, m.tileset, 0), tx * TS, ty * TS, TS, TS);
          if (m.tall[ty][tx] || name === 'chest') continue;
          if (name === 'wall' && VOID_WALL_SETS[m.tileset] && wallRole(m, tx, ty) !== 'face') {
            drawWallCap(x, m, tx, ty);
            continue;
          }
          x.drawImage(tileArt(name, m.tileset, 0), tx * TS, ty * TS, TS, TS);
          if (m.tileset === 'interior' && name === 'floor') {
            for (let hb = 0; hb < 2; hb++) {
              const hv = Math.imul(tx + 7, 73856093) ^ Math.imul(ty * 2 + hb + 3, 19349663);
              const hu = (hv >>> 0) % 997;
              if (hu % 100 < 40) {
                const sx = tx * TS + 4 + (hu % 12) * 2;
                x.fillStyle = 'rgba(46,24,10,0.85)';
                x.fillRect(sx, ty * TS + hb * 16, 2, 14);
                x.fillStyle = 'rgba(255,220,170,0.18)';
                x.fillRect(sx + 2, ty * TS + hb * 16, 2, 14);
              }
            }
          }
        }
      }
      if (m.ground === 'snow') {
        for (let ty = 0; ty < m.h; ty++) {
          for (let tx = 0; tx < m.w; tx++) {
            if (m.tiles[ty][tx] !== 'snow') continue;
            const hu = ((Math.imul(tx + 11, 73856093) ^ Math.imul(ty + 5, 19349663)) >>> 0) % 1000;
            if (hu > 260) continue;
            const ox = tx * TS + 4 + (hu % 20);
            const oy = ty * TS + 6 + ((hu >> 3) % 18);
            if (hu % 3 === 0) {
              x.fillStyle = 'rgba(120,140,190,0.35)';
              x.fillRect(ox, oy, 8, 2);
              x.fillRect(ox + 2, oy + 2, 8, 2);
              x.fillStyle = 'rgba(255,255,255,0.7)';
              x.fillRect(ox, oy - 2, 8, 2);
            } else if (hu % 3 === 1) {
              x.fillStyle = 'rgba(255,255,255,0.85)';
              x.fillRect(ox, oy, 2, 2);
              x.fillRect(ox + 6, oy + 4, 2, 2);
            } else {
              x.fillStyle = 'rgba(110,130,180,0.3)';
              x.fillRect(ox, oy, 4, 2);
              x.fillRect(ox + 8, oy + 6, 4, 2);
            }
          }
        }
      }
      for (let ty = 0; ty < m.h; ty++) {
        for (let tx = 0; tx < m.w; tx++) {
          if (!m.solid[ty][tx] || m.tiles[ty][tx] === 'water' || m.tiles[ty][tx] === 'lava') continue;
          if (ty + 1 < m.h && !m.solid[ty + 1][tx] && !m.tall[ty][tx]) {
            x.fillStyle = 'rgba(10,6,30,0.22)';
            x.fillRect(tx * TS, (ty + 1) * TS, TS, 4);
          }
        }
      }
      return cv.canvas;
    };

    const buildMap = function (id) {
      const real = mapDef(id);
      const def = real || fallbackMap(id);
      const rows = Array.isArray(def.rows) && def.rows.length ? def.rows : fallbackMap(id).rows;
      let w = 0;
      for (const r of rows) w = Math.max(w, String(r).length);
      const h = rows.length;
      const tileset = def.tileset || 'grass';
      const ground = def.ground || GROUND_BY_SET[tileset] || 'grass';
      const legend = Object.assign({}, DEFAULT_LEGEND, def.legend || {});
      const tiles = [];
      const solid = [];
      const tall = [];
      const tallCache = {};
      let grassCount = 0;
      const lights = [];
      const chestCells = {};
      for (const c of (def.chests || [])) chestCells[c.y + ',' + c.x] = true;
      for (let y = 0; y < h; y++) {
        const row = String(rows[y]);
        const tr0 = [];
        const sr = [];
        const tl = [];
        for (let x = 0; x < w; x++) {
          const ch = row[x];
          let name = ch === undefined ? ground : legend[ch] || ground;
          if (name === 'chest') chestCells[y + ',' + x] = true;
          tr0.push(name);
          sr.push(SOLID[name] ? 1 : 0);
          if (TALL[name]) {
            if (tallCache[name] === undefined) tallCache[name] = tallArt(name, tileset);
            tl.push(tallCache[name] ? name : null);
          } else tl.push(null);
          if (name === 'tallgrass') grassCount++;
          if (LIGHT_TILES[name]) lights.push({ x: x * TS + TS / 2, y: y * TS + TS / 2, kind: name, seed: (x * 31 + y * 17) % 100 });
        }
        tiles.push(tr0);
        solid.push(sr);
        tall.push(tl);
      }
      if (Array.isArray(def.solidTiles)) {
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (def.solidTiles.indexOf(tiles[y][x]) >= 0) solid[y][x] = 1;
      }
      if (Array.isArray(def.walkTiles)) {
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (def.walkTiles.indexOf(tiles[y][x]) >= 0) solid[y][x] = 0;
      }
      const m = { id: def.id || id, def: def, real: !!real, w: w, h: h, tiles: tiles, solid: solid, tall: tall, tallCache: tallCache, ground: ground, tileset: tileset, type: def.type || 'route', grassCount: grassCount, lights: lights, chestCells: chestCells };
      m.staticCanvas = buildStatic(m);
      return m;
    };

    const findWaystoneSpot = function (m, spawn) {
      if (m.def.waystone && typeof m.def.waystone.x === 'number') return { x: m.def.waystone.x, y: m.def.waystone.y };
      const ok = function (x, y) {
        if (x < 1 || y < 1 || x >= m.w - 1 || y >= m.h - 1) return false;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const n = m.tiles[y + dy][x + dx];
            if (m.solid[y + dy][x + dx] || n === 'door') return false;
          }
        }
        const n = m.tiles[y][x];
        if (n === 'path' || n === 'bridge' || n === 'tallgrass') return false;
        for (const wp of (m.def.warps || [])) if (Math.abs(wp.x - x) + Math.abs(wp.y - y) < 2) return false;
        for (const np of (m.def.npcs || [])) if (Math.abs(np.x - x) + Math.abs(np.y - y) < 2) return false;
        if (Math.abs(spawn.x - x) + Math.abs(spawn.y - y) < 2) return false;
        return true;
      };
      for (let r = 2; r < 10; r++) {
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
            if (ok(spawn.x + dx, spawn.y + dy)) return { x: spawn.x + dx, y: spawn.y + dy };
          }
        }
      }
      return null;
    };

    const buildNpcs = function () {
      S.npcs = [];
      for (const d of (S.map.def.npcs || [])) {
        if (!d || typeof d.x !== 'number') continue;
        const id = d.id || d.char || ('npc' + S.npcs.length);
        const n = makeActor(d.x, d.y, d.dir || 'down', lookFor(d.char || id));
        n.id = id;
        n.char = d.char || id;
        n.def = d;
        n.script = d.script || null;
        n.shop = d.shop || null;
        n.wander = !!d.wander;
        n.homeX = d.x;
        n.homeY = d.y;
        n.baseDir = n.dir;
        n.speed = NPC_SPEED;
        n.wanderT = 1 + Math.random() * 3;
        n.talkT = 0;
        n.breath = Math.random() * 6;
        n.hidden = false;
        refreshNpcVisibility(n);
        S.npcs.push(n);
      }
    };

    const refreshNpcVisibility = function (n) {
      const hiddenFlag = getFlag('npcHidden_' + n.id);
      n.hidden = !condOk(n.def.cond) || hiddenFlag === true;
      if (n.def.hideIf && condOk(n.def.hideIf)) n.hidden = true;
    };

    const chestKey = function (c) {
      return 'chest_' + S.map.id + '_' + (c.id || (c.x + '_' + c.y));
    };

    const buildChests = function () {
      S.chests = [];
      const seen = {};
      for (const d of (S.map.def.chests || [])) {
        if (!d || typeof d.x !== 'number') continue;
        const c = { x: d.x, y: d.y, id: d.id, item: d.item, count: d.count || 1, gold: d.gold || 0, cond: d.cond };
        c.opened = !!getFlag(chestKey(c));
        c.anim = c.opened ? 1 : 0;
        c.state = c.opened ? 'open' : 'closed';
        S.chests.push(c);
        seen[d.y + ',' + d.x] = true;
      }
      for (let y = 0; y < S.map.h; y++) {
        for (let x = 0; x < S.map.w; x++) {
          if (S.map.tiles[y][x] !== 'chest' || seen[y + ',' + x]) continue;
          const c = { x: x, y: y, id: null, item: null, count: 0, gold: 10 + (hash(S.map.id + x + ',' + y) % 7) * 5 };
          c.opened = !!getFlag(chestKey(c));
          c.anim = c.opened ? 1 : 0;
          c.state = c.opened ? 'open' : 'closed';
          S.chests.push(c);
        }
      }
    };

    const rebuildFollowers = function (animate) {
      const st = G.state || {};
      const heroId = st.hero || 'aren';
      const ids = (st.party || []).filter(function (id) { return id !== heroId; }).slice(0, 3);
      const old = {};
      for (const f of S.followers) old[f.id] = f;
      const h = S.hero;
      const list = [];
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        let f = old[id];
        if (!f) {
          const prev = list[i - 1] || h;
          f = makeActor(prev.x, prev.y, h.dir, lookFor(id));
          f.id = id;
          if (animate) {
            f.alpha = 0;
            for (let k = 0; k < 14; k++) spawnPart('sparkle', f.px + 16, f.py + 10);
          }
        }
        f.look = lookFor(id);
        list.push(f);
      }
      S.followers = list;
    };

    const placeHero = function (x, y, dir) {
      const h = S.hero || makeActor(x, y, dir, heroLook());
      h.x = h.fx = x;
      h.y = h.fy = y;
      h.px = x * TS;
      h.py = y * TS;
      h.moving = false;
      h.prog = 0;
      h.path = null;
      h.dir = dir || h.dir || 'down';
      h.look = heroLook();
      S.hero = h;
      for (const f of S.followers) {
        f.x = f.fx = x;
        f.y = f.fy = y;
        f.px = x * TS;
        f.py = y * TS;
        f.moving = false;
        f.dir = h.dir;
      }
    };

    const initWeather = function () {
      S.weather = [];
      S.weatherType = S.map.def.weather || null;
      const type = S.weatherType;
      if (!type) return;
      const counts = { leaves: 26, snow: 90, embers: 50, rain: 120, fireflies: 34, dust: 40, ash: 60 };
      const n = counts[type] || 30;
      for (let i = 0; i < n; i++) S.weather.push(newWeatherPart(type, true));
    };

    const newWeatherPart = function (type, initial) {
      const p = { x: Math.random() * W, y: initial ? Math.random() * H : -10, t: Math.random() * 10, life: 0 };
      if (type === 'leaves') {
        p.vx = 14 + Math.random() * 18;
        p.vy = 18 + Math.random() * 16;
        p.rot = Math.random() * 6;
        p.vr = (Math.random() - 0.5) * 4;
        p.color = ['#e8a040', '#d0603a', '#f0c050', '#9ac050'][Math.floor(Math.random() * 4)];
        p.size = 2 + Math.random() * 2;
      } else if (type === 'snow') {
        p.vx = -8 + Math.random() * 6;
        p.vy = 16 + Math.random() * 26;
        p.size = Math.random() < 0.3 ? 2 : 1;
        p.depth = 0.5 + Math.random() * 0.7;
      } else if (type === 'embers' || type === 'ash') {
        p.y = initial ? Math.random() * H : H + 10;
        p.vx = (Math.random() - 0.5) * 12;
        p.vy = type === 'ash' ? 10 + Math.random() * 14 : -(14 + Math.random() * 28);
        if (type === 'ash') p.y = initial ? Math.random() * H : -10;
        p.size = Math.random() < 0.25 ? 2 : 1;
        p.color = type === 'ash' ? '#a8a0b8' : ['#ffb040', '#ff7030', '#ffe080'][Math.floor(Math.random() * 3)];
      } else if (type === 'rain') {
        p.vx = -90;
        p.vy = 420 + Math.random() * 160;
        p.len = 8 + Math.random() * 8;
        p.y = initial ? Math.random() * H : -20 - Math.random() * 60;
        p.x = Math.random() * (W + 120);
      } else if (type === 'fireflies') {
        p.vx = 0;
        p.vy = 0;
        p.phase = Math.random() * 6.28;
        p.ox = p.x;
        p.oy = p.y;
      } else {
        p.vx = 6 + Math.random() * 10;
        p.vy = -2 + Math.random() * 4;
        p.size = 1;
      }
      return p;
    };

    const updateWeather = function (dt) {
      const type = S.weatherType;
      if (!type) return;
      const cdx = S.lastCam ? S.cam.x - S.lastCam.x : 0;
      const cdy = S.lastCam ? S.cam.y - S.lastCam.y : 0;
      for (let i = 0; i < S.weather.length; i++) {
        const p = S.weather[i];
        p.t += dt;
        const par = p.depth || 1;
        p.x -= cdx * par;
        p.y -= cdy * par;
        if (type === 'leaves') {
          p.x += (p.vx + Math.sin(p.t * 2) * 16) * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;
        } else if (type === 'snow') {
          p.x += (p.vx + Math.sin(p.t * 1.5 + i) * 8) * dt * par;
          p.y += p.vy * dt * par;
        } else if (type === 'fireflies') {
          p.ox += Math.sin(p.t * 0.4 + i) * 6 * dt - cdx;
          p.oy += Math.cos(p.t * 0.3 + i * 2) * 5 * dt - cdy;
          p.x = p.ox + Math.sin(p.t * 1.3 + p.phase) * 10;
          p.y = p.oy + Math.cos(p.t * 1.1 + p.phase) * 8;
          if (p.ox < -20) p.ox += W + 40;
          if (p.ox > W + 20) p.ox -= W + 40;
          if (p.oy < -20) p.oy += H + 40;
          if (p.oy > H + 20) p.oy -= H + 40;
          continue;
        } else {
          p.x += (p.vx + Math.sin(p.t * 2 + i) * 6) * dt;
          p.y += p.vy * dt;
        }
        if (p.y > H + 20 || p.y < -30 || p.x < -40 || p.x > W + 140) {
          const np = newWeatherPart(type, false);
          if (type === 'embers') np.y = H + 8;
          if (p.x < -40 && type !== 'rain') np.x = W + 10;
          if (p.x > W + 140) np.x = -10;
          if (type !== 'rain' && type !== 'embers' && (p.x < -40 || p.x > W + 140)) np.y = Math.random() * H;
          if (type === 'rain' && Math.random() < 0.5) spawnSplash(p.x, Math.random() * H);
          S.weather[i] = np;
        }
      }
    };

    const spawnSplash = function (sx, sy) {
      S.parts.push({ kind: 'splash', x: sx + S.cam.x, y: sy + S.cam.y, life: 0, max: 0.25 });
    };

    const spawnPart = function (kind, x, y) {
      if (S.parts.length > 300) return;
      const p = { kind: kind, x: x, y: y, life: 0, max: 0.6, vx: 0, vy: 0 };
      if (kind === 'dust') {
        p.vx = (Math.random() - 0.5) * 30;
        p.vy = -10 - Math.random() * 14;
        p.max = 0.35 + Math.random() * 0.2;
        p.size = 2 + Math.random() * 2;
      } else if (kind === 'sparkle') {
        const a = Math.random() * Math.PI * 2;
        const sp = 20 + Math.random() * 50;
        p.vx = Math.cos(a) * sp;
        p.vy = Math.sin(a) * sp - 20;
        p.max = 0.6 + Math.random() * 0.5;
        p.color = Math.random() < 0.5 ? '#ffe9a0' : '#8ff0e0';
      } else if (kind === 'leaf') {
        p.vx = (Math.random() - 0.5) * 50;
        p.vy = -30 - Math.random() * 30;
        p.max = 0.5;
        p.color = Math.random() < 0.5 ? '#6ac060' : '#3a8a40';
      } else if (kind === 'coin') {
        p.vx = (Math.random() - 0.5) * 60;
        p.vy = -80 - Math.random() * 50;
        p.max = 0.8;
      } else if (kind === 'rune') {
        p.vx = (Math.random() - 0.5) * 10;
        p.vy = -16 - Math.random() * 14;
        p.max = 1.2 + Math.random();
      }
      S.parts.push(p);
    };

    const updateParts = function (dt) {
      for (let i = S.parts.length - 1; i >= 0; i--) {
        const p = S.parts[i];
        p.life += dt;
        if (p.life >= p.max) {
          S.parts.splice(i, 1);
          continue;
        }
        p.x += (p.vx || 0) * dt;
        p.y += (p.vy || 0) * dt;
        if (p.kind === 'leaf' || p.kind === 'coin') p.vy += 220 * dt;
        if (p.kind === 'sparkle') {
          p.vx *= 0.94;
          p.vy *= 0.94;
        }
      }
    };

    const showBanner = function () {
      const name = tr(S.map.def.name) || S.map.id;
      const type = S.map.type;
      const sub = tt('region_' + type, type.charAt(0).toUpperCase() + type.slice(1));
      S.banner = { text: name, sub: sub, t: 0, dur: 3.2 };
    };

    const registerWaystone = function (silent) {
      if (!G.state || !S.map || !S.map.def.fastTravel) return false;
      G.state.fastTravel = G.state.fastTravel || { unlocked: false, points: [] };
      const pts = G.state.fastTravel.points = G.state.fastTravel.points || [];
      if (pts.indexOf(S.map.id) >= 0) return false;
      pts.push(S.map.id);
      if (!silent && G.state.fastTravel.unlocked) {
        toast(tt('ft_new_point', 'New waystone: {name}', { name: tr(S.map.def.name) }), 'info');
        for (let k = 0; k < 20; k++) if (S.waystone) spawnPart('sparkle', S.waystone.x * TS + 16, S.waystone.y * TS);
      }
      return true;
    };

    const loadMap = function (id, x, y, dir, lopts) {
      const lo = lopts || {};
      S.map = buildMap(id);
      const def = S.map.def;
      const spawn = def.spawn || { x: Math.floor(S.map.w / 2), y: Math.floor(S.map.h / 2) };
      const hx = typeof x === 'number' ? x : spawn.x;
      const hy = typeof y === 'number' ? y : spawn.y;
      S.parts = [];
      S.emotes = [];
      buildNpcs();
      buildChests();
      S.waystone = def.fastTravel ? findWaystoneSpot(S.map, { x: hx, y: hy }) : null;
      if (S.waystone) S.map.lights.push({ x: S.waystone.x * TS + 16, y: S.waystone.y * TS + 4, kind: 'waystone', seed: 3 });
      placeHero(hx, hy, dir || (G.state && G.state.dir) || 'down');
      rebuildFollowers(false);
      placeHero(hx, hy, S.hero.dir);
      initWeather();
      updateCamera(true);
      S.lastCam = { x: S.cam.x, y: S.cam.y };
      S.grace = 4 + Math.floor(Math.random() * 4);
      if (G.state) {
        G.state.map = S.map.id;
        G.state.x = hx;
        G.state.y = hy;
        G.state.dir = S.hero.dir;
        if (S.map.type === 'town' || def.respawn) G.state.respawn = { map: S.map.id, x: hx, y: hy, dir: S.hero.dir };
        G.state.visited = G.state.visited || {};
        G.state.visited[S.map.id] = true;
      }
      registerWaystone(true);
      try {
        if (def.music && G.Audio && G.Audio.music) G.Audio.music(def.music);
      } catch (e) {
        G.Engine.error('music', e);
      }
      if (!lo.noBanner) showBanner();
      notify({ type: 'reach', map: S.map.id });
      S.pendingEnter = !lo.fromScript;
    };

    const updateCamera = function (snap) {
      const h = S.hero;
      const mw = S.map.w * TS;
      const mh = S.map.h * TS;
      let tx = h.px + TS / 2 - W / 2;
      let ty = h.py + TS / 2 - H / 2 - 8;
      tx = mw <= W ? (mw - W) / 2 : Math.max(0, Math.min(mw - W, tx));
      ty = mh <= H ? (mh - H) / 2 : Math.max(0, Math.min(mh - H, ty));
      if (snap) {
        S.cam.x = tx;
        S.cam.y = ty;
      } else {
        S.cam.x += (tx - S.cam.x) * 0.35;
        S.cam.y += (ty - S.cam.y) * 0.35;
        if (Math.abs(tx - S.cam.x) < 0.3) S.cam.x = tx;
        if (Math.abs(ty - S.cam.y) < 0.3) S.cam.y = ty;
      }
    };

    const startMove = function (a, dir, speed) {
      const d = DIRS[dir];
      a.dir = dir;
      a.fx = a.x;
      a.fy = a.y;
      a.x += d[0];
      a.y += d[1];
      a.moving = true;
      a.prog = 0;
      a.speed = speed || a.speed;
    };

    const moveFollowers = function (ox, oy, speed) {
      let tx = ox;
      let ty = oy;
      for (const f of S.followers) {
        const px = f.x;
        const py = f.y;
        if (px !== tx || py !== ty) {
          f.fx = px;
          f.fy = py;
          f.x = tx;
          f.y = ty;
          if (tx > px) f.dir = 'right';
          else if (tx < px) f.dir = 'left';
          else if (ty > py) f.dir = 'down';
          else f.dir = 'up';
          f.moving = true;
          f.prog = 0;
          f.speed = speed;
        }
        tx = px;
        ty = py;
      }
    };

    const stepActor = function (a, dt) {
      if (!a.moving) {
        a.px = a.x * TS;
        a.py = a.y * TS;
        return false;
      }
      a.prog += dt * a.speed;
      a.walk += dt * a.speed;
      let arrived = false;
      if (a.prog >= 1) {
        a.prog = 1;
        a.moving = false;
        arrived = true;
      }
      a.px = (a.fx + (a.x - a.fx) * a.prog) * TS;
      a.py = (a.fy + (a.y - a.fy) * a.prog) * TS;
      return arrived;
    };

    const actorFrame = function (a) {
      if (!a.moving) return 0;
      return (Math.floor(a.walk * 2) + 1) % 4;
    };

    const findActor = function (id) {
      if (!id || id === 'hero' || id === 'player' || (G.state && id === G.state.hero)) return S.hero;
      for (const n of S.npcs) if (n.id === id) return n;
      for (const n of S.npcs) if (n.char === id) return n;
      for (const f of S.followers) if (f.id === id) return f;
      return null;
    };

    const runPath = function (a, dt) {
      if (!a.path || a.moving) return;
      if (!a.path.length) {
        const cb = a.pathCb;
        a.path = null;
        a.pathCb = null;
        if (a === S.hero) syncHeroState();
        if (typeof cb === 'function') cb();
        return;
      }
      const c = a.path.shift();
      const dir = PATH_DIRS[c] || (DIRS[c] ? c : null);
      if (!dir) return;
      const ox = a.x;
      const oy = a.y;
      startMove(a, dir, a.pathSpeed || (a === S.hero ? WALK_SPEED : NPC_SPEED));
      if (a === S.hero) moveFollowers(ox, oy, a.speed);
      stepActor(a, dt * 0);
    };

    const syncHeroState = function () {
      if (!G.state || !S.hero) return;
      G.state.x = S.hero.x;
      G.state.y = S.hero.y;
      G.state.dir = S.hero.dir;
    };

    const emote = function (id, icon) {
      const a = findActor(id);
      if (!a) return;
      S.emotes = S.emotes.filter(function (e) { return e.actor !== a; });
      S.emotes.push({ actor: a, icon: icon || '!', t: 0, dur: 1.3 });
    };

    const updateNpcs = function (dt, frozen) {
      const h = S.hero;
      for (const n of S.npcs) {
        if (n.hidden) continue;
        n.breath += dt;
        if (n.talkT > 0) n.talkT -= dt;
        const arrived = stepActor(n, dt);
        if (n.path) {
          runPath(n, dt);
          continue;
        }
        if (arrived) n.wanderT = 1.2 + Math.random() * 2.6;
        if (frozen || n.moving || n.talking) continue;
        n.wanderT -= dt;
        if (n.wanderT > 0) continue;
        n.wanderT = 1.4 + Math.random() * 3;
        const dist = Math.abs(h.x - n.x) + Math.abs(h.y - n.y);
        if (dist <= 2 && Math.random() < 0.6) {
          if (Math.abs(h.x - n.x) > Math.abs(h.y - n.y)) n.dir = h.x > n.x ? 'right' : 'left';
          else n.dir = h.y > n.y ? 'down' : 'up';
          continue;
        }
        if (n.wander) {
          const keys = ['up', 'down', 'left', 'right'];
          const dir = keys[Math.floor(Math.random() * 4)];
          const d = DIRS[dir];
          const nx = n.x + d[0];
          const ny = n.y + d[1];
          const range = n.def.range || 3;
          if (Math.abs(nx - n.homeX) <= range && Math.abs(ny - n.homeY) <= range && passable(nx, ny, true)) startMove(n, dir, NPC_SPEED);
          else n.dir = dir;
        } else if (!n.shop && n.def.idleTurn !== false && Math.random() < 0.35) {
          const keys = ['up', 'down', 'left', 'right'];
          n.dir = Math.random() < 0.5 ? n.baseDir : keys[Math.floor(Math.random() * 4)];
        }
      }
    };

    const animate = function (dt) {
      S.t += dt;
      const h = S.hero;
      if (h.path || (h.moving && scriptRunning())) {
        stepActor(h, dt);
        for (const f of S.followers) stepActor(f, dt);
        runPath(h, dt);
      }
      for (const f of S.followers) {
        if (f.alpha < 1) f.alpha = Math.min(1, f.alpha + dt * 2.5);
        if (f.path) {
          stepActor(f, dt);
          runPath(f, dt);
        }
      }
      updateNpcs(dt, scriptRunning());
      updateParts(dt);
      updateWeather(dt);
      S.lastCam = { x: S.cam.x, y: S.cam.y };
      updateCamera(false);
      for (let i = S.emotes.length - 1; i >= 0; i--) {
        S.emotes[i].t += dt;
        if (S.emotes[i].t > S.emotes[i].dur) S.emotes.splice(i, 1);
      }
      for (const c of S.chests) {
        if (c.state === 'opening') {
          c.anim += dt / 0.55;
          if (c.anim >= 1) {
            c.anim = 1;
            c.state = 'open';
            if (c.onOpened) c.onOpened();
          }
        }
        if (c.reveal !== undefined && c.reveal < 1.6) c.reveal += dt;
      }
      if (S.banner) {
        S.banner.t += dt;
        if (S.banner.t > S.banner.dur) S.banner = null;
      }
      if (S.pendingCb) {
        S.pendingCb.t -= dt;
        if (S.pendingCb.t <= 0) {
          const cb = S.pendingCb.cb;
          S.pendingCb = null;
          if (typeof cb === 'function') cb();
        }
      }
      if (S.trans) {
        S.trans.t += dt;
        if (!S.trans.fired && S.trans.t >= S.trans.dur) {
          S.trans.fired = true;
          const cb = S.trans.cb;
          if (typeof cb === 'function') cb();
          if (G.Engine.top() === scene || (G.Engine.top() && G.Engine.top().isScript)) {
            S.trans = null;
            S.reveal = 0.5;
          }
        }
      }
      if (S.reveal > 0) S.reveal = Math.max(0, S.reveal - dt);
      if (Math.random() < dt * 1.5 && S.waystone) spawnPart('rune', S.waystone.x * TS + 8 + Math.random() * 16, S.waystone.y * TS + 6);
      const gold = (G.state && G.state.gold) || 0;
      if (S.goldShown === null) S.goldShown = gold;
      S.goldShown += (gold - S.goldShown) * Math.min(1, dt * 8);
      if (Math.abs(gold - S.goldShown) < 0.5) S.goldShown = gold;
      const busy = scriptRunning() || G.Engine.top() !== scene;
      S.hudAlpha += ((busy ? 0 : 1) - S.hudAlpha) * Math.min(1, dt * 8);
    };

    const warp = function (mapId, x, y, dir, cb, wopts) {
      const wo = wopts || {};
      S.busy = true;
      const go = function () {
        loadMap(mapId, x, y, dir, { fromScript: !!wo.fromScript });
        if (S.hero.moving) S.hero.moving = false;
      };
      const finish = function () {
        S.busy = false;
        if (typeof cb === 'function') cb();
      };
      if (wo.fade === false) {
        go();
        finish();
        return;
      }
      const dur = wo.duration || 0.32;
      G.Engine.fade(function () {
        go();
        S.pendingCb = { t: dur, cb: finish };
      }, dur);
    };

    const groupsFor = function (region) {
      const all = G.DATA && G.DATA.encounters && G.DATA.encounters[region];
      if (!Array.isArray(all)) return [];
      const enemies = G.DATA.enemies || null;
      return all.filter(function (g) {
        if (!g || !Array.isArray(g.enemies) || !g.enemies.length) return false;
        if (!enemies) return true;
        return g.enemies.every(function (id) { return !!enemies[id]; });
      });
    };

    const battleBg = function () {
      return S.map.def.battleBg || BG_BY_SET[S.map.tileset] || 'field';
    };

    const encounterTransition = function (cb, boss) {
      sfx('encounter');
      if (G.Engine.shake) G.Engine.shake(boss ? 7 : 4, 0.35);
      S.trans = { t: 0, dur: boss ? 1.35 : 1.05, cb: cb, boss: !!boss, fired: false, seed: Math.random() * 6.28 };
    };

    const startEncounter = function (enemies) {
      if (!G.Scenes.Battle) return;
      emote('hero', '!');
      S.busy = true;
      encounterTransition(function () {
        S.busy = false;
        const battle = G.Scenes.Battle({
          enemies: enemies,
          bg: battleBg(),
          canFlee: true,
          boss: false,
          onWin: function () {
            pump();
          },
          onLose: function () {
            S.lost = true;
          }
        });
        G.Engine.push(battle);
      }, false);
    };

    const checkEncounter = function () {
      const enc = S.map.def.encounters;
      if (!enc || !enc.region) return false;
      const h = S.hero;
      const tile = tileAt(h.x, h.y);
      if (S.map.grassCount > 0) {
        if (tile !== 'tallgrass') return false;
      } else if (NO_ENCOUNTER[tile]) return false;
      if (G.state && G.state.repel > 0) return false;
      if (S.grace > 0) {
        S.grace--;
        return false;
      }
      const rate = typeof enc.rate === 'number' ? enc.rate : 0.08;
      if (Math.random() >= rate) return false;
      const groups = groupsFor(enc.region);
      if (!groups.length) return false;
      let total = 0;
      for (const g of groups) total += g.weight || 1;
      let r = Math.random() * total;
      let pick = groups[0];
      for (const g of groups) {
        r -= g.weight || 1;
        if (r <= 0) {
          pick = g;
          break;
        }
      }
      startEncounter(pick.enemies.slice());
      return true;
    };

    const triggerKey = function (tg, i) {
      return 'trig_' + S.map.id + '_' + (tg.id || i);
    };

    const checkTriggers = function () {
      const list = S.map.def.triggers || [];
      const h = S.hero;
      for (let i = 0; i < list.length; i++) {
        const tg = list[i];
        if (!tg) continue;
        const tw = tg.w || 1;
        const th = tg.h || 1;
        if (h.x < tg.x || h.y < tg.y || h.x >= tg.x + tw || h.y >= tg.y + th) continue;
        const key = triggerKey(tg, i);
        if (tg.once && getFlag(key)) continue;
        if (!condOk(tg.cond)) continue;
        if (tg.once) setFlag(key, true);
        if (tg.block) {
          G.Script.run(tg.script, function () {
            if (tg.push !== false) pushBack();
          });
        } else G.Script.run(tg.script);
        return true;
      }
      return false;
    };

    const pushBack = function () {
      const h = S.hero;
      const back = OPPOSITE[h.dir];
      const d = DIRS[back];
      if (passable(h.x + d[0], h.y + d[1])) {
        const ox = h.x;
        const oy = h.y;
        const keep = h.dir;
        startMove(h, back, WALK_SPEED);
        h.dir = keep;
        moveFollowers(ox, oy, WALK_SPEED);
        h.pushing = true;
      }
    };

    const runEnterScripts = function () {
      const def = S.map.def;
      if (def.onEnter && condOk(def.onEnterCond)) {
        const key = 'enter_' + S.map.id;
        if (!(def.onEnterOnce !== false && getFlag(key))) {
          if (def.onEnterOnce !== false) setFlag(key, true);
          G.Script.run(def.onEnter);
          return true;
        }
      }
      return checkTriggers();
    };

    const onHeroArrive = function () {
      const h = S.hero;
      if (h.pushing) {
        h.pushing = false;
        syncHeroState();
        return true;
      }
      syncHeroState();
      if (G.state) {
        G.state.stats = G.state.stats || { battles: 0, steps: 0 };
        G.state.stats.steps = (G.state.stats.steps || 0) + 1;
        if (G.state.repel > 0) {
          G.state.repel--;
          if (G.state.repel <= 0) {
            G.state.repel = 0;
            toast(tt('world_repel_end', 'The repellent wore off.'), 'info');
          }
        }
      }
      const tile = tileAt(h.x, h.y);
      if (tile === 'tallgrass') for (let k = 0; k < 4; k++) spawnPart('leaf', h.px + 16, h.py + 22);
      const wp = warpAt(h.x, h.y);
      if (wp) {
        if (wp.cond && !condOk(wp.cond)) return false;
        sfx(tile === 'door' ? 'open' : 'step');
        warp(wp.to, wp.tx, wp.ty, wp.dir || h.dir, null, { fade: true });
        return true;
      }
      if (checkTriggers()) return true;
      if (checkEncounter()) return true;
      if (G.state && G.state.stats && G.state.stats.steps >= 45 && G.Tutorial && !G.Tutorial.isDone('menu')) {
        G.Tutorial.show('menu');
        return true;
      }
      return false;
    };

    const facing = function () {
      const d = DIRS[S.hero.dir];
      return { x: S.hero.x + d[0], y: S.hero.y + d[1] };
    };

    const interactTarget = function () {
      const f = facing();
      const n = npcAt(f.x, f.y);
      if (n) return { kind: 'npc', npc: n, x: f.x, y: f.y };
      const c = chestAt(f.x, f.y);
      if (c) return { kind: 'chest', chest: c, x: f.x, y: f.y };
      if (isWaystone(f.x, f.y)) return { kind: 'waystone', x: f.x, y: f.y };
      const s = signAt(f.x, f.y);
      if (s) return { kind: 'sign', sign: s, x: f.x, y: f.y };
      const t = tileAt(f.x, f.y);
      if (t === 'stall' || t === 'table') {
        const d = DIRS[S.hero.dir];
        const n2 = npcAt(f.x + d[0], f.y + d[1]);
        if (n2) return { kind: 'npc', npc: n2, x: n2.x, y: n2.y };
      }
      return null;
    };

    const talkTo = function (n) {
      n.talking = true;
      n.prevDir = n.dir;
      n.dir = OPPOSITE[S.hero.dir];
      n.talkT = 0.3;
      notify({ type: 'talk', npc: n.id });
      if (n.char && n.char !== n.id) notify({ type: 'talk', npc: n.char });
      pump();
      let script = n.script ? (G.Script.resolve ? G.Script.resolve(n.script) : n.script) : null;
      if (script && !script.length) script = null;
      if (!script) {
        if (n.shop) script = [{ say: n.char, expr: 'happy', text: SHOP_GREET }, { shop: n.shop }];
        else script = [{ say: n.char, text: GENERIC_LINES[hash(n.id) % GENERIC_LINES.length] }];
      } else if (n.shop && JSON.stringify(script).indexOf('"shop"') < 0) {
        script = script.concat([{ shop: n.shop }]);
      }
      const first = !(G.Tutorial && G.Tutorial.isDone('talk'));
      G.Script.run(script, function () {
        n.talking = false;
        if (!n.wander && n.prevDir) n.dir = n.prevDir;
        n.wanderT = 1.5 + Math.random() * 2;
        if (first && G.Tutorial) G.Tutorial.show('talk');
      });
    };

    const openChest = function (c) {
      if (c.state !== 'closed') {
        G.Script.run([{ text: tt('world_chest_empty', 'The chest is empty.') }]);
        return;
      }
      setFlag(chestKey(c), true);
      c.opened = true;
      c.state = 'opening';
      c.anim = 0;
      c.reveal = 0;
      sfx('open');
      S.busy = true;
      c.onOpened = function () {
        S.busy = false;
        for (let k = 0; k < 18; k++) spawnPart('sparkle', c.x * TS + 16, c.y * TS + 8);
        const lines = [];
        if (c.item) {
          const it = itemDef(c.item);
          const n = c.count || 1;
          if (G.Inv && G.Inv.add) G.Inv.add(c.item, n);
          else if (G.state) {
            G.state.inventory = G.state.inventory || {};
            G.state.inventory[c.item] = (G.state.inventory[c.item] || 0) + n;
          }
          if (G.UI && G.UI.toastItem) G.UI.toastItem(c.item, n);
          lines.push({ text: tt('world_found_item', 'Found {item} x{n}!', { item: it ? tr(it.name) : c.item, n: n }) });
          notify({ type: 'collect', item: c.item });
          sfx('confirm');
        }
        if (c.gold) {
          if (G.state) G.state.gold = (G.state.gold || 0) + c.gold;
          for (let k = 0; k < 10; k++) spawnPart('coin', c.x * TS + 16, c.y * TS + 6);
          sfx('coin');
          lines.push({ text: tt('world_found_gold', 'Found {n} gold!', { n: c.gold }) });
        }
        if (!lines.length) lines.push({ text: tt('world_chest_empty', 'The chest is empty.') });
        pump();
        G.Script.run(lines);
      };
    };

    const useWaystone = function () {
      const ft = (G.state && G.state.fastTravel) || { unlocked: false };
      registerWaystone(false);
      for (let k = 0; k < 12; k++) spawnPart('sparkle', S.waystone.x * TS + 16, S.waystone.y * TS);
      sfx('magic');
      if (!ft.unlocked || !G.Scenes.FastTravel) {
        G.Script.run([{ text: tt('world_waystone_locked', 'The waystone is dormant. Perhaps a griffin could awaken it.') }]);
        return;
      }
      const yes = tt('ui_yes', 'Yes');
      const no = tt('ui_no', 'No');
      G.Script.run([
        { text: tt('world_waystone_use', 'A waystone glows softly. Travel?') },
        { choice: [{ text: yes, goto: 'go' }, { text: no, goto: 'stop' }] },
        { label: 'go' },
        { tutorial: 'fasttravel' },
        { flag: '_ft_open', value: true },
        { end: true },
        { label: 'stop' }
      ], function () {
        if (getFlag('_ft_open')) {
          setFlag('_ft_open', false);
          G.Engine.push(G.Scenes.FastTravel());
        }
      });
    };

    const interact = function () {
      const tg = interactTarget();
      if (!tg) return false;
      if (tg.kind === 'npc') talkTo(tg.npc);
      else if (tg.kind === 'chest') openChest(tg.chest);
      else if (tg.kind === 'waystone') useWaystone();
      else if (tg.kind === 'sign') {
        sfx('cursor');
        const s = tg.sign;
        if (s.script) G.Script.run(s.script);
        else G.Script.run([{ text: s.text || SIGN_DEFAULT }]);
      }
      return true;
    };

    const heldDir = function () {
      const I = G.Input;
      for (const k of ['up', 'down', 'left', 'right']) if (I.pressed(k)) S.lastDir = k;
      if (S.lastDir && I.down(S.lastDir)) return S.lastDir;
      for (const k of ['up', 'down', 'left', 'right']) {
        if (I.down(k)) {
          S.lastDir = k;
          return k;
        }
      }
      return null;
    };

    const handleDefeat = function () {
      S.lost = false;
      if (G.Party && G.Party.healAll) G.Party.healAll();
      if (G.state) G.state.gold = Math.floor((G.state.gold || 0) * 0.75);
      const rp = (G.state && G.state.respawn) || null;
      const target = rp && mapDef(rp.map) ? rp : { map: S.map.id, x: (S.map.def.spawn || {}).x, y: (S.map.def.spawn || {}).y, dir: 'down' };
      warp(target.map, target.x, target.y, target.dir || 'down', function () {
        G.Script.run([{ narrate: DEFEAT_TEXT }]);
      }, { fade: true, duration: 0.5 });
    };

    const updateHero = function (dt) {
      const h = S.hero;
      const I = G.Input;
      const running = I.down('cancel');
      const speed = running ? RUN_SPEED : WALK_SPEED;
      let chain = false;
      if (h.moving) {
        const over = h.prog + dt * h.speed - 1;
        const arrived = stepActor(h, dt);
        for (const f of S.followers) {
          if (f.moving) {
            f.prog = h.prog;
            f.walk += dt * f.speed;
            if (!h.moving) f.prog = 1;
            f.px = (f.fx + (f.x - f.fx) * f.prog) * TS;
            f.py = (f.fy + (f.y - f.fy) * f.prog) * TS;
            if (f.prog >= 1) f.moving = false;
          }
        }
        if (h.moving) return;
        if (arrived) {
          if (running) spawnPart('dust', h.px + 16, h.py + 28);
          if (onHeroArrive()) return;
          if (G.Engine.top() !== scene || S.busy) return;
          chain = true;
          h.carry = Math.max(0, Math.min(0.5, over));
        }
      }
      if (S.busy) return;
      if (G.Input.pressed('menu') && !G.Input.pressed('confirm')) {
        if (G.Scenes.Menu) {
          sfx('confirm');
          G.Engine.push(G.Scenes.Menu());
        }
        return;
      }
      if (G.Input.pressed('confirm') && !h.moving) {
        if (interact()) return;
      }
      const dir = heldDir();
      if (!dir) {
        h.turnHold = 0;
        h.walk = 0;
        return;
      }
      if (!chain && h.dir !== dir) {
        h.dir = dir;
        h.turnHold = 0.075;
        syncHeroState();
        return;
      }
      if (h.turnHold > 0) {
        h.turnHold -= dt;
        return;
      }
      const d = DIRS[dir];
      const nx = h.x + d[0];
      const ny = h.y + d[1];
      if (passable(nx, ny)) {
        const ox = h.x;
        const oy = h.y;
        startMove(h, dir, speed);
        moveFollowers(ox, oy, speed);
        if (chain && h.carry) {
          h.prog = h.carry;
          h.carry = 0;
          for (const f of S.followers) if (f.moving) f.prog = h.prog;
          h.px = (h.fx + (h.x - h.fx) * h.prog) * TS;
          h.py = (h.fy + (h.y - h.fy) * h.prog) * TS;
        }
      } else {
        h.dir = dir;
        h.walk = 0;
        if (!inBounds(nx, ny)) {
          const edgeWarp = warpAt(h.x, h.y);
          if (edgeWarp) {
            warp(edgeWarp.to, edgeWarp.tx, edgeWarp.ty, edgeWarp.dir || dir, null, { fade: true });
          }
        }
      }
    };

    scene.enter = function () {
      G.World = api;
      api.active = true;
      const st = G.state || {};
      const id = o.map || st.map || (G.DATA && G.DATA.maps ? Object.keys(G.DATA.maps)[0] : null) || 'vila_aurora';
      const x = typeof o.x === 'number' ? o.x : st.x;
      const y = typeof o.y === 'number' ? o.y : st.y;
      loadMap(id, x, y, o.dir || st.dir || 'down', {});
      S.reveal = 0.6;
    };

    scene.exit = function () {
      api.active = false;
    };

    scene.resume = function () {
      G.World = api;
      api.active = true;
      if (S.trans && S.trans.fired) {
        S.trans = null;
        S.reveal = 0.55;
      }
      rebuildFollowers(true);
      S.hero.look = heroLook();
      for (const n of S.npcs) refreshNpcVisibility(n);
      pump();
    };

    scene.update = function (dt) {
      animate(dt);
      if (G.Engine.top() !== scene) return;
      if (S.lost) {
        handleDefeat();
        return;
      }
      if (S.trans) return;
      if (G.Engine.isFading && G.Engine.isFading()) return;
      if (!S.started) {
        S.started = true;
        if (G.Tutorial && !G.Tutorial.isDone('move') && G.Tutorial.show('move')) return;
      }
      if (S.pendingEnter) {
        S.pendingEnter = false;
        if (runEnterScripts()) return;
      }
      updateHero(dt);
      if (S.hero.pushing && !S.hero.moving) S.hero.pushing = false;
    };

    const drawActor = function (ctx, a, ox, oy, opts) {
      const op = opts || {};
      const frame = actorFrame(a);
      const img = spriteArt(a.look, a.dir, frame);
      let bob = 0;
      if (!a.moving && op.breath !== undefined) bob = Math.sin(op.breath * 2.2) > 0.6 ? -1 : 0;
      if (a.talkT > 0) bob -= Math.round(Math.sin((0.3 - a.talkT) / 0.3 * Math.PI) * 3);
      const x = Math.round(a.px - ox);
      const y = Math.round(a.py - oy);
      ctx.save();
      ctx.globalAlpha *= a.alpha === undefined ? 1 : a.alpha;
      ctx.fillStyle = 'rgba(8,4,24,0.35)';
      ctx.beginPath();
      ctx.ellipse(x + 16, y + 29, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      if (img) ctx.drawImage(img, x + 16 - img.width, y + 32 - img.height * 2 + bob - 1, img.width * 2, img.height * 2);
      ctx.restore();
      const tile = S.map.tiles[a.y] && S.map.tiles[a.y][a.x];
      const fromTile = a.moving && S.map.tiles[a.fy] ? S.map.tiles[a.fy][a.fx] : null;
      if (tile === 'tallgrass' && (!a.moving || a.prog > 0.5) || fromTile === 'tallgrass' && a.prog <= 0.5) {
        const sway = Math.sin(S.t * 3 + a.x) * 1.5;
        ctx.fillStyle = '#2f7a38';
        for (let i = 0; i < 6; i++) {
          const gx = x + 3 + i * 5;
          ctx.fillRect(gx + sway, y + 20, 3, 12);
        }
        ctx.fillStyle = '#58b25c';
        for (let i = 0; i < 6; i++) {
          const gx = x + 4 + i * 5;
          ctx.fillRect(gx + sway, y + 21 + (i % 2) * 2, 1, 7);
        }
      }
    };

    const drawChest = function (ctx, c, ox, oy) {
      const x = Math.round(c.x * TS - ox);
      const y = Math.round(c.y * TS - oy);
      const k = ease(c.anim);
      ctx.save();
      ctx.fillStyle = 'rgba(8,4,24,0.35)';
      ctx.beginPath();
      ctx.ellipse(x + 16, y + 28, 13, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      const bx = x + 4;
      const by = y + 12;
      ctx.fillStyle = '#2a1408';
      ctx.fillRect(bx - 1, by - 1, 26, 18);
      const g = ctx.createLinearGradient(0, by, 0, by + 16);
      g.addColorStop(0, '#b4743a');
      g.addColorStop(1, '#6a3c18');
      ctx.fillStyle = g;
      ctx.fillRect(bx, by, 24, 16);
      ctx.fillStyle = '#e0b050';
      ctx.fillRect(bx, by + 2, 24, 2);
      ctx.fillRect(bx + 3, by, 2, 16);
      ctx.fillRect(bx + 19, by, 2, 16);
      ctx.fillStyle = '#8a5a20';
      ctx.fillRect(bx, by + 14, 24, 2);
      if (c.state !== 'closed') {
        const glow = c.state === 'opening' ? k : Math.max(0, 1 - (c.reveal || 0) / 1.6);
        if (glow > 0) {
          ctx.globalCompositeOperation = 'lighter';
          const rg = ctx.createRadialGradient(x + 16, by, 1, x + 16, by - 8, 26);
          rg.addColorStop(0, 'rgba(255,230,140,' + (0.8 * glow) + ')');
          rg.addColorStop(1, 'rgba(255,200,80,0)');
          ctx.fillStyle = rg;
          ctx.fillRect(x - 12, by - 36, 56, 44);
          ctx.fillStyle = 'rgba(255,240,180,' + (0.35 * glow) + ')';
          ctx.beginPath();
          ctx.moveTo(x + 8, by);
          ctx.lineTo(x + 24, by);
          ctx.lineTo(x + 32, by - 40);
          ctx.lineTo(x, by - 40);
          ctx.closePath();
          ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        }
        ctx.fillStyle = '#1a0c04';
        ctx.fillRect(bx + 1, by, 22, 3);
      }
      const lidH = Math.round(10 - 14 * k);
      const ly = by - 10 + (k > 0 ? Math.round(-6 * k) : 0);
      if (lidH > 0) {
        ctx.fillStyle = '#2a1408';
        ctx.fillRect(bx - 1, ly - 1, 26, lidH + 2);
        const lg = ctx.createLinearGradient(0, ly, 0, ly + lidH);
        lg.addColorStop(0, '#d08a48');
        lg.addColorStop(1, '#8a5024');
        ctx.fillStyle = lg;
        ctx.fillRect(bx, ly, 24, lidH);
        ctx.fillStyle = '#f0c860';
        ctx.fillRect(bx + 3, ly, 2, lidH);
        ctx.fillRect(bx + 19, ly, 2, lidH);
        if (c.state === 'closed') {
          ctx.fillStyle = '#ffe080';
          ctx.fillRect(bx + 10, ly + lidH - 3, 4, 5);
          ctx.fillStyle = '#5a3a10';
          ctx.fillRect(bx + 11, ly + lidH - 1, 2, 2);
          if (Math.sin(S.t * 2.5 + c.x) > 0.92) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(bx + 2 + ((S.t * 30) | 0) % 20, ly + 1, 2, 1);
          }
        }
      } else {
        ctx.fillStyle = '#5a3418';
        ctx.fillRect(bx, by - 6, 24, 6);
        ctx.fillStyle = '#2a1408';
        ctx.fillRect(bx, by - 7, 24, 1);
      }
      if (c.reveal !== undefined && c.reveal < 1.6 && c.state === 'open') {
        const r = c.reveal;
        const rise = ease(Math.min(1, r / 0.5)) * 26;
        const alpha = r < 1.2 ? 1 : 1 - (r - 1.2) / 0.4;
        const it = c.item ? itemDef(c.item) : null;
        ctx.globalAlpha = Math.max(0, alpha);
        let icon = null;
        if (it && G.Art && G.Art.icon) {
          try {
            icon = G.Art.icon(it.icon || 'gem', tierColor(it.tier));
          } catch (e) {
            icon = null;
          }
        }
        const ix = x + 8;
        const iy = by - 12 - rise;
        if (icon) ctx.drawImage(icon, ix, iy, 16, 16);
        else {
          ctx.fillStyle = c.item ? '#8ff0e0' : '#ffd24a';
          ctx.beginPath();
          ctx.arc(ix + 8, iy + 8, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff6c0';
          ctx.fillRect(ix + 5, iy + 5, 2, 2);
        }
      }
      ctx.restore();
    };

    const drawWaystone = function (ctx, ox, oy) {
      const w = S.waystone;
      const x = Math.round(w.x * TS - ox);
      const y = Math.round(w.y * TS - oy);
      const active = !!(G.state && G.state.fastTravel && G.state.fastTravel.unlocked);
      const pulse = 0.5 + Math.sin(S.t * 2.4) * 0.5;
      ctx.save();
      ctx.fillStyle = 'rgba(8,4,24,0.4)';
      ctx.beginPath();
      ctx.ellipse(x + 16, y + 28, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a3450';
      ctx.fillRect(x + 4, y + 22, 24, 8);
      ctx.fillStyle = '#5a5274';
      ctx.fillRect(x + 4, y + 22, 24, 2);
      const top = y - 22 + Math.round(Math.sin(S.t * 1.6) * 1);
      ctx.fillStyle = '#16122a';
      ctx.beginPath();
      ctx.moveTo(x + 16, top - 2);
      ctx.lineTo(x + 26, top + 8);
      ctx.lineTo(x + 24, y + 24);
      ctx.lineTo(x + 8, y + 24);
      ctx.lineTo(x + 6, top + 8);
      ctx.closePath();
      ctx.fill();
      const g = ctx.createLinearGradient(x + 6, 0, x + 26, 0);
      g.addColorStop(0, '#8a84b0');
      g.addColorStop(0.5, '#5e587e');
      g.addColorStop(1, '#3a3456');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x + 16, top);
      ctx.lineTo(x + 24, top + 8);
      ctx.lineTo(x + 22, y + 23);
      ctx.lineTo(x + 10, y + 23);
      ctx.lineTo(x + 8, top + 8);
      ctx.closePath();
      ctx.fill();
      const rc = active ? 'rgba(120,255,230,' : 'rgba(150,140,200,';
      const ra = active ? 0.55 + pulse * 0.45 : 0.25 + pulse * 0.15;
      ctx.fillStyle = rc + ra + ')';
      ctx.fillRect(x + 15, top + 6, 2, 8);
      ctx.fillRect(x + 12, top + 9, 8, 2);
      ctx.fillRect(x + 13, top + 18, 6, 2);
      ctx.fillRect(x + 15, top + 20, 2, 8);
      ctx.fillRect(x + 12, top + 30, 2, 4);
      ctx.fillRect(x + 18, top + 30, 2, 4);
      if (active) {
        ctx.globalCompositeOperation = 'lighter';
        const rg = ctx.createRadialGradient(x + 16, top + 16, 2, x + 16, top + 16, 30);
        rg.addColorStop(0, 'rgba(110,255,230,' + (0.35 + pulse * 0.25) + ')');
        rg.addColorStop(1, 'rgba(110,255,230,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(x - 20, top - 16, 72, 70);
        ctx.strokeStyle = 'rgba(160,255,240,' + (0.3 + pulse * 0.3) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(x + 16, top + 18 + Math.sin(S.t * 2) * 6, 14, 4, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawParts = function (ctx, ox, oy) {
      for (const p of S.parts) {
        const k = p.life / p.max;
        const x = Math.round(p.x - ox);
        const y = Math.round(p.y - oy);
        if (p.kind === 'dust') {
          ctx.globalAlpha = 0.5 * (1 - k);
          ctx.fillStyle = '#e8dcc0';
          const s = Math.round(p.size * (1 + k));
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        } else if (p.kind === 'sparkle') {
          ctx.globalAlpha = 1 - k;
          ctx.fillStyle = p.color;
          ctx.fillRect(x - 1, y, 3, 1);
          ctx.fillRect(x, y - 1, 1, 3);
        } else if (p.kind === 'leaf') {
          ctx.globalAlpha = 1 - k;
          ctx.fillStyle = p.color;
          ctx.fillRect(x, y, 2, 3);
        } else if (p.kind === 'coin') {
          ctx.globalAlpha = 1 - k * k;
          ctx.fillStyle = '#ffd24a';
          ctx.fillRect(x - 2, y - 2, 4, 4);
          ctx.fillStyle = '#fff4b0';
          ctx.fillRect(x - 1, y - 1, 1, 1);
        } else if (p.kind === 'rune') {
          ctx.globalAlpha = Math.sin(k * Math.PI) * 0.8;
          ctx.fillStyle = '#8ff0e0';
          ctx.fillRect(x, y, 1, 2);
          ctx.fillRect(x - 1, y + 1, 3, 1);
        } else if (p.kind === 'splash') {
          ctx.globalAlpha = 0.6 * (1 - k);
          ctx.strokeStyle = '#b8d0ff';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(x, y, 2 + k * 6, 1 + k * 2, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    const drawWeather = function (ctx) {
      const type = S.weatherType;
      if (!type) return;
      ctx.save();
      if (type === 'rain') {
        ctx.fillStyle = 'rgba(30,40,80,0.16)';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(180,200,255,0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const p of S.weather) {
          ctx.moveTo(Math.round(p.x), Math.round(p.y));
          ctx.lineTo(Math.round(p.x + p.vx * p.len / p.vy), Math.round(p.y + p.len));
        }
        ctx.stroke();
      } else if (type === 'snow') {
        for (const p of S.weather) {
          ctx.fillStyle = p.size > 1 ? 'rgba(255,255,255,0.95)' : 'rgba(230,240,255,0.75)';
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size * 2, p.size * 2);
        }
      } else if (type === 'leaves') {
        for (const p of S.weather) {
          ctx.save();
          ctx.translate(Math.round(p.x), Math.round(p.y));
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size, -1, p.size * 2, 3);
          ctx.fillStyle = 'rgba(0,0,0,0.25)';
          ctx.fillRect(-p.size, 1, p.size * 2, 1);
          ctx.restore();
        }
      } else if (type === 'fireflies') {
        ctx.globalCompositeOperation = 'lighter';
        for (const p of S.weather) {
          const a = 0.35 + Math.max(0, Math.sin(p.t * 2.2 + p.phase)) * 0.65;
          const rg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 9);
          rg.addColorStop(0, 'rgba(220,255,140,' + a + ')');
          rg.addColorStop(1, 'rgba(160,255,120,0)');
          ctx.fillStyle = rg;
          ctx.fillRect(p.x - 9, p.y - 9, 18, 18);
          ctx.fillStyle = 'rgba(255,255,220,' + a + ')';
          ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
        }
      } else if (type === 'embers') {
        ctx.globalCompositeOperation = 'lighter';
        for (const p of S.weather) {
          ctx.globalAlpha = 0.5 + Math.sin(p.t * 6) * 0.3;
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size * 2, p.size * 2);
        }
      } else {
        for (const p of S.weather) {
          ctx.globalAlpha = 0.25 + Math.sin(p.t * 1.7) * 0.15;
          ctx.fillStyle = type === 'ash' ? '#b0a8c0' : '#f0e0b0';
          ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
        }
      }
      ctx.restore();
    };

    const profile = function () {
      const def = S.map.def;
      if (def.light && LIGHT_PROFILES[def.light]) return LIGHT_PROFILES[def.light];
      if (S.map.tileset === 'cave') return LIGHT_PROFILES.cave;
      if (S.map.tileset === 'snow' && S.map.type !== 'dungeon') return LIGHT_PROFILES.snow;
      if (S.map.tileset === 'desert') return LIGHT_PROFILES.desert;
      if (S.map.tileset === 'ruins') return LIGHT_PROFILES.ruins;
      return LIGHT_PROFILES[S.map.type] || LIGHT_PROFILES.route;
    };

    const drawAurora = function (ctx) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let b = 0; b < 3; b++) {
        const hue = b === 0 ? '90,255,200' : b === 1 ? '140,120,255' : '255,140,200';
        ctx.beginPath();
        for (let x = 0; x <= W; x += 16) {
          const y = 10 + b * 9 + Math.sin(x * 0.012 + S.t * 0.4 + b * 1.7) * 9 + Math.sin(x * 0.031 - S.t * 0.25) * 4;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineTo(W, 0);
        ctx.lineTo(0, 0);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, 0, 0, 50);
        g.addColorStop(0, 'rgba(' + hue + ',0)');
        g.addColorStop(0.7, 'rgba(' + hue + ',0.07)');
        g.addColorStop(1, 'rgba(' + hue + ',0)');
        ctx.fillStyle = g;
        ctx.fill();
      }
      ctx.restore();
    };

    const drawLighting = function (ctx, ox, oy) {
      const pf = profile();
      if (pf.tint) {
        ctx.fillStyle = pf.tint;
        ctx.fillRect(0, 0, W, H);
      }
      if (pf.top) {
        const g = ctx.createLinearGradient(0, 0, 0, H * 0.6);
        g.addColorStop(0, pf.top);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      const visible = [];
      for (const l of S.map.lights) {
        const sx = l.x - ox;
        const sy = l.y - oy;
        if (sx < -100 || sy < -100 || sx > W + 100 || sy > H + 100) continue;
        visible.push({ l: l, x: sx, y: sy });
      }
      if (pf.dark > 0) {
        if (!S.lightCanvas) S.lightCanvas = makeCanvas(W, H);
        const lc = S.lightCanvas.ctx;
        lc.globalCompositeOperation = 'source-over';
        lc.clearRect(0, 0, W, H);
        lc.fillStyle = 'rgba(8,5,26,' + pf.dark + ')';
        lc.fillRect(0, 0, W, H);
        lc.globalCompositeOperation = 'destination-out';
        const cut = function (x, y, r, a) {
          const g = lc.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, 'rgba(0,0,0,' + a + ')');
          g.addColorStop(0.6, 'rgba(0,0,0,' + (a * 0.55) + ')');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          lc.fillStyle = g;
          lc.fillRect(x - r, y - r, r * 2, r * 2);
        };
        if (pf.heroLight) cut(S.hero.px - ox + 16, S.hero.py - oy + 14, pf.heroLight + Math.sin(S.t * 3) * 3, 0.95);
        for (const v of visible) {
          const info = LIGHT_TILES[v.l.kind] || { r: 60, flick: false };
          const fl = info.flick ? Math.sin(S.t * 9 + v.l.seed) * 3 + Math.sin(S.t * 13.7 + v.l.seed) * 2 : 0;
          cut(v.x, v.l.kind === 'lamp' ? v.y - 20 : v.y, info.r + fl, 0.9);
        }
        ctx.drawImage(S.lightCanvas.canvas, 0, 0);
      }
      if (visible.length) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const v of visible) {
          const info = LIGHT_TILES[v.l.kind] || { r: 50, color: 'rgba(110,255,230,', flick: false };
          const fl = info.flick ? 0.8 + Math.sin(S.t * 11 + v.l.seed) * 0.2 : 0.9 + Math.sin(S.t * 2 + v.l.seed) * 0.1;
          const r = info.r * 0.55;
          const cy = v.l.kind === 'lamp' ? v.y - 20 : v.y;
          const g = ctx.createRadialGradient(v.x, cy, 0, v.x, cy, r);
          g.addColorStop(0, info.color + (0.22 * fl) + ')');
          g.addColorStop(1, info.color + '0)');
          ctx.fillStyle = g;
          ctx.fillRect(v.x - r, cy - r, r * 2, r * 2);
        }
        ctx.restore();
      }
      const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(6,3,20,' + (0.38 + pf.dark * 0.25) + ')');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    };

    const drawEmotes = function (ctx, ox, oy) {
      for (const e of S.emotes) {
        const a = e.actor;
        const k = Math.min(1, e.t / 0.15);
        const out = e.t > e.dur - 0.2 ? (e.dur - e.t) / 0.2 : 1;
        const x = Math.round(a.px - ox + 16);
        const y = Math.round(a.py - oy - 26 - ease(k) * 6);
        ctx.save();
        ctx.globalAlpha = Math.max(0, out);
        ctx.translate(x, y);
        const s = 0.6 + 0.4 * ease(k) + (e.t < 0.25 ? Math.sin(e.t / 0.25 * Math.PI) * 0.2 : 0);
        ctx.scale(s, s);
        ctx.fillStyle = '#0e0a22';
        ctx.beginPath();
        ctx.ellipse(0, 0, 13, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-4, 8);
        ctx.lineTo(0, 16);
        ctx.lineTo(4, 8);
        ctx.fill();
        ctx.fillStyle = '#fff8e8';
        ctx.beginPath();
        ctx.ellipse(0, 0, 11, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-3, 7);
        ctx.lineTo(0, 13);
        ctx.lineTo(3, 7);
        ctx.fill();
        const icon = e.icon;
        const color = icon === '!' ? '#e04040' : icon === '?' ? '#3a7ae0' : icon === '\u2665' ? '#e0508a' : icon === '\u266A' ? '#30a080' : '#3a2a50';
        ctx.font = font(icon === '...' ? 11 : 14);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = color;
        ctx.fillText(icon, 0, 1);
        ctx.restore();
      }
    };

    const drawPrompt = function (ctx, ox, oy) {
      if (S.hero.moving || S.busy || G.Engine.top() !== scene) return;
      const tg = interactTarget();
      if (!tg) return;
      let x = tg.x * TS - ox + 16;
      let y = tg.y * TS - oy - (tg.kind === 'npc' ? 22 : tg.kind === 'waystone' ? 30 : 6);
      if (tg.kind === 'chest' && tg.chest.state !== 'closed') return;
      y += Math.round(Math.sin(S.t * 5) * 2);
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.fillStyle = '#0e0a22';
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(7, 0);
      ctx.lineTo(0, 7);
      ctx.lineTo(-7, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = tg.kind === 'npc' ? '#ffd36a' : '#8ff0e0';
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(5, 0);
      ctx.lineTo(0, 5);
      ctx.lineTo(-5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0e0a22';
      ctx.font = font(8);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tg.kind === 'npc' ? '\u2026' : 'Z', 0, 1);
      ctx.restore();
    };

    const objective = function () {
      const st = G.state;
      if (!st || !st.quests) return null;
      const quests = (G.DATA && G.DATA.quests) || {};
      let id = null;
      try {
        if (G.Quests && G.Quests.active) {
          const a = G.Quests.active('main');
          const first = Array.isArray(a) ? a[0] : a;
          if (first) id = typeof first === 'string' ? first : first.id || (first.quest && first.quest.id) || null;
        }
      } catch (e) {
        id = null;
      }
      if (!id) {
        for (const k in st.quests) {
          const q = quests[k];
          if (st.quests[k] && st.quests[k].status === 'active' && q && q.kind === 'main') {
            id = k;
            break;
          }
        }
      }
      if (!id || !quests[id] || !st.quests[id]) return null;
      const q = quests[id];
      const qs = st.quests[id];
      const step = (q.steps || [])[qs.step || 0];
      let text = step ? tr(step.text) : tr(q.desc);
      let prog = '';
      if (step && step.count > 1) {
        const p = Array.isArray(qs.progress) ? (qs.progress[qs.step || 0] || 0) : 0;
        prog = ' (' + Math.min(p, step.count) + '/' + step.count + ')';
      }
      return { title: tr(q.title), text: text + prog };
    };

    const drawHud = function (ctx) {
      const a = S.hudAlpha;
      if (a < 0.02) return;
      ctx.save();
      ctx.globalAlpha = a;
      const ob = objective();
      const title = ob ? ob.title : '';
      const text = ob ? ob.text : tt('world_no_objective', 'Explore Valdoria');
      ctx.font = font(10);
      const lines = DX().wrap ? DX().wrap(ctx, text, 196).slice(0, 2) : [text];
      const bw = 216;
      const ty0 = title ? 26 : 14;
      const bh = ty0 + lines.length * 12;
      const bx = 6;
      const by = 22;
      const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      g.addColorStop(0, 'rgba(14,10,38,0.86)');
      g.addColorStop(1, 'rgba(14,10,38,0)');
      ctx.fillStyle = g;
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#ffcf6e';
      ctx.fillRect(bx, by, 2, bh);
      const lg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      lg.addColorStop(0, 'rgba(255,207,110,0.7)');
      lg.addColorStop(1, 'rgba(255,207,110,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(bx, by, bw, 1);
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.font = font(8);
      textShadow(ctx, '\u25C6 ' + tt('world_objective', 'Objective').toUpperCase(), bx + 8, by + 4, '#5ef0d8');
      ctx.font = font(11);
      const tw = ctx.measureText(title).width;
      ctx.save();
      if (tw > bw - 16) {
        ctx.translate(bx + 8, by + 13);
        ctx.scale((bw - 16) / tw, 1);
        textShadow(ctx, title, 0, 0, '#ffe7a6');
      } else textShadow(ctx, title, bx + 8, by + 13, '#ffe7a6');
      ctx.restore();
      ctx.font = font(10);
      for (let i = 0; i < lines.length; i++) textShadow(ctx, lines[i], bx + 8, by + ty0 + i * 12, '#e8e2f4');
      const gold = Math.round(S.goldShown || 0);
      const gs = G.UI && G.UI.formatNum ? G.UI.formatNum(gold) : String(gold);
      ctx.font = font(12);
      const gw = Math.ceil(ctx.measureText(gs).width) + 34;
      const gx = W - gw - 8;
      const gy = H - 26;
      ctx.fillStyle = 'rgba(14,10,38,0.82)';
      ctx.beginPath();
      ctx.moveTo(gx + 9, gy);
      ctx.lineTo(gx + gw, gy);
      ctx.lineTo(gx + gw, gy + 18);
      ctx.lineTo(gx + 9, gy + 18);
      ctx.lineTo(gx, gy + 9);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,207,110,0.75)';
      ctx.lineWidth = 1;
      ctx.stroke();
      const cx = gx + 14;
      const cy = gy + 9;
      const spin = Math.abs(Math.cos(S.t * 2));
      ctx.fillStyle = '#8a5a10';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 5 * Math.max(0.25, spin) + 0.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd24a';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 4 * Math.max(0.25, spin), 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff6c0';
      ctx.fillRect(Math.round(cx - 1), cy - 3, 1, 2);
      ctx.textBaseline = 'middle';
      textShadow(ctx, gs, gx + 24, gy + 10, '#ffe7a6');
      if (G.state && G.state.repel > 0) {
        ctx.font = font(9);
        ctx.textAlign = 'right';
        textShadow(ctx, '\u2727 ' + G.state.repel, gx - 6, gy + 10, '#b8a8ff');
      }
      ctx.restore();
    };

    const drawBanner = function (ctx) {
      const b = S.banner;
      if (!b) return;
      const tin = ease(Math.min(1, b.t / 0.5));
      const tout = b.t > b.dur - 0.5 ? 1 - ease((b.t - (b.dur - 0.5)) / 0.5) : 1;
      const a = Math.min(tin, tout);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = font(18);
      const tw = Math.ceil(ctx.measureText(b.text).width);
      const w = Math.max(200, tw + 90);
      const x = Math.round((W - w) / 2);
      const y = Math.round(30 - (1 - tin) * 16);
      const g = ctx.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, 'rgba(12,8,34,0)');
      g.addColorStop(0.15, 'rgba(12,8,34,0.88)');
      g.addColorStop(0.85, 'rgba(12,8,34,0.88)');
      g.addColorStop(1, 'rgba(12,8,34,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, 46);
      const line = ctx.createLinearGradient(x, 0, x + w, 0);
      line.addColorStop(0, 'rgba(255,207,110,0)');
      line.addColorStop(0.5, 'rgba(255,207,110,0.95)');
      line.addColorStop(1, 'rgba(255,207,110,0)');
      const lw = w * ease(Math.min(1, b.t / 0.7));
      ctx.fillStyle = line;
      ctx.fillRect(x + (w - lw) / 2, y, lw, 1);
      ctx.fillRect(x + (w - lw) / 2, y + 45, lw, 1);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = font(8);
      ctx.save();
      const sub = b.sub.toUpperCase().split('').join(' ');
      textShadow(ctx, sub, W / 2, y + 10, '#5ef0d8');
      ctx.restore();
      ctx.font = font(18);
      ctx.shadowColor = 'rgba(255,200,110,0.55)';
      ctx.shadowBlur = 10;
      textShadow(ctx, b.text, W / 2, y + 28, '#fff1cc', 'rgba(30,10,0,0.9)');
      ctx.shadowBlur = 0;
      const dx = tw / 2 + 18;
      if (DX().diamond) {
        DX().diamond(ctx, W / 2 - dx, y + 28, 4, '#f3d48a', '#5a3a14');
        DX().diamond(ctx, W / 2 + dx, y + 28, 4, '#f3d48a', '#5a3a14');
      }
      ctx.restore();
    };

    const drawTransition = function (ctx) {
      const tr0 = S.trans;
      if (!tr0) {
        if (S.reveal > 0) {
          ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, S.reveal / 0.5) + ')';
          ctx.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = tr0.t;
      const flashEnd = 0.32;
      ctx.save();
      if (t < flashEnd) {
        const f = Math.abs(Math.sin(t / flashEnd * Math.PI * 2));
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = tr0.boss ? 'rgba(255,80,60,' + (f * 0.7) + ')' : 'rgba(255,255,255,' + (f * 0.75) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
        return;
      }
      const k = easeInOut((t - flashEnd) / (tr0.dur - flashEnd));
      const cx = W / 2;
      const cy = H / 2;
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = tr0.boss ? 'rgba(255,90,70,0.5)' : 'rgba(140,255,230,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 40; i++) {
        const a = tr0.seed + i * 2.399;
        const r0 = 60 + ((i * 53) % 140) + (1 - k) * 200;
        const r1 = r0 + 40 + k * 120;
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      }
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      const R = Math.hypot(W, H) * 0.6 * (1 - k);
      const n = 10;
      const rot = tr0.seed + k * Math.PI * 1.4;
      ctx.beginPath();
      ctx.rect(-10, -10, W + 20, H + 20);
      for (let i = 0; i <= n * 2; i++) {
        const a = rot - i * Math.PI / n;
        const r = i % 2 === 0 ? R : R * 0.62;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = tr0.boss ? '#1a0408' : '#05030f';
      ctx.fill('evenodd');
      ctx.strokeStyle = tr0.boss ? 'rgba(255,90,70,0.9)' : 'rgba(255,211,106,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= n * 2; i++) {
        const a = rot - i * Math.PI / n;
        const r = i % 2 === 0 ? R : R * 0.62;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      const bars = 8;
      for (let i = 0; i < bars; i++) {
        const delay = i / bars * 0.4;
        const kk = Math.max(0, Math.min(1, (k - delay) / 0.6));
        const bh = H / bars;
        const bw = W * ease(kk) * 0.5;
        ctx.fillStyle = tr0.boss ? '#1a0408' : '#05030f';
        if (i % 2 === 0) ctx.fillRect(0, i * bh, bw, bh + 1);
        else ctx.fillRect(W - bw, i * bh, bw, bh + 1);
      }
      if (k > 0.25 && k < 0.95) {
        ctx.font = font(22);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = Math.sin((k - 0.25) / 0.7 * Math.PI);
        ctx.shadowColor = tr0.boss ? '#ff5040' : '#5ef0d8';
        ctx.shadowBlur = 14;
        textShadow(ctx, tt('world_encounter', 'Enemies ahead!'), cx, cy, '#fff4d8', 'rgba(0,0,0,0.9)');
        ctx.shadowBlur = 0;
      }
      if (k >= 0.98) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
    };

    scene.draw = function (ctx) {
      if (!S.map) return;
      const ox = Math.round(S.cam.x);
      const oy = Math.round(S.cam.y);
      ctx.fillStyle = S.map.def.bg || '#0b0818';
      ctx.fillRect(0, 0, W, H);
      const x0 = Math.max(0, Math.floor(ox / TS) - 1);
      const y0 = Math.max(0, Math.floor(oy / TS) - 1);
      const x1 = Math.min(S.map.w - 1, Math.ceil((ox + W) / TS) + 1);
      const y1 = Math.min(S.map.h - 1, Math.ceil((oy + H) / TS) + 2);
      ctx.drawImage(S.map.staticCanvas, ox < 0 ? 0 : ox, oy < 0 ? 0 : oy, Math.min(W, S.map.w * TS), Math.min(H, S.map.h * TS), ox < 0 ? -ox : 0, oy < 0 ? -oy : 0, Math.min(W, S.map.w * TS), Math.min(H, S.map.h * TS));
      for (let ty = y0; ty <= y1; ty++) {
        const row = S.map.tiles[ty];
        for (let tx = x0; tx <= x1; tx++) {
          const name = row[tx];
          const rate = ANIM[name];
          if (rate === undefined) continue;
          const frame = Math.floor(S.t / rate + (name === 'flowers' || name === 'tallgrass' ? (tx * 3 + ty) * 0.37 : 0)) % 4;
          ctx.drawImage(tileArt(name, S.map.tileset, frame), tx * TS - ox, ty * TS - oy, TS, TS);
        }
      }
      const list = [];
      for (let ty = y0; ty <= y1; ty++) {
        const trow = S.map.tall[ty];
        for (let tx = x0; tx <= x1; tx++) {
          const tn = trow[tx];
          if (tn) list.push({ k: (ty + 1) * TS - 1, kind: 'tall', name: tn, x: tx, y: ty });
        }
      }
      for (const c of S.chests) list.push({ k: (c.y + 1) * TS - 2, kind: 'chest', c: c });
      if (S.waystone) list.push({ k: (S.waystone.y + 1) * TS - 2, kind: 'way' });
      for (const n of S.npcs) if (!n.hidden) list.push({ k: n.py + TS, kind: 'actor', a: n, breath: n.breath });
      for (let i = S.followers.length - 1; i >= 0; i--) list.push({ k: S.followers[i].py + TS - 0.1 - i * 0.01, kind: 'actor', a: S.followers[i], breath: S.t + i });
      list.push({ k: S.hero.py + TS + 0.05, kind: 'actor', a: S.hero });
      list.sort(function (a, b) { return a.k - b.k; });
      for (const e of list) {
        if (e.kind === 'tall') {
          const img = S.map.tallCache[e.name];
          const sway = e.name === 'tree' ? Math.round(Math.sin(S.t * 1.2 + e.x * 0.7 + e.y) * 0.6) : 0;
          ctx.drawImage(img, e.x * TS - ox + sway, (e.y + 1) * TS - img.height * 2 - oy, img.width * 2, img.height * 2);
        } else if (e.kind === 'chest') drawChest(ctx, e.c, ox, oy);
        else if (e.kind === 'way') drawWaystone(ctx, ox, oy);
        else drawActor(ctx, e.a, ox, oy, { breath: e.breath });
      }
      drawParts(ctx, ox, oy);
      drawWeather(ctx);
      drawLighting(ctx, ox, oy);
      if (profile().aurora) drawAurora(ctx);
      drawPrompt(ctx, ox, oy);
      drawEmotes(ctx, ox, oy);
      drawBanner(ctx);
      drawHud(ctx);
      drawTransition(ctx);
    };

    const api = {
      active: false,
      scene: scene,
      animate: function (dt) {
        if (S.map) animate(dt);
      },
      warp: warp,
      travelTo: function (mapId, cb, instant) {
        const def = mapDef(mapId);
        if (!def) return false;
        const probe = buildMap(mapId);
        const spawn = def.spawn || { x: Math.floor(probe.w / 2), y: Math.floor(probe.h / 2) };
        const ws = def.fastTravel ? findWaystoneSpot(probe, spawn) : null;
        let tx = spawn.x;
        let ty = spawn.y;
        if (ws && !probe.solid[ws.y + 1][ws.x]) {
          tx = ws.x;
          ty = ws.y + 1;
        }
        if (instant) {
          warp(mapId, tx, ty, 'down', cb, { fade: false });
          S.reveal = 0.6;
        } else warp(mapId, tx, ty, 'down', cb, { fade: true, duration: 0.45 });
        return true;
      },
      moveActor: function (id, path, cb, speed) {
        const a = findActor(id);
        if (!a) {
          if (typeof cb === 'function') cb();
          return;
        }
        a.path = String(path || '').toUpperCase().split('').filter(function (c) { return PATH_DIRS[c]; });
        a.pathCb = cb;
        a.pathSpeed = speed || (a === S.hero ? WALK_SPEED : NPC_SPEED * 1.3);
        if (!a.path.length) {
          a.path = null;
          a.pathCb = null;
          if (typeof cb === 'function') cb();
        }
      },
      faceActor: function (id, dir) {
        const a = findActor(id);
        if (!a) return;
        if (dir === 'hero' || dir === 'player') {
          const h = S.hero;
          if (Math.abs(h.x - a.x) > Math.abs(h.y - a.y)) a.dir = h.x > a.x ? 'right' : 'left';
          else a.dir = h.y > a.y ? 'down' : 'up';
        } else if (DIRS[dir]) a.dir = dir;
        if (a.prevDir) a.prevDir = a.dir;
        if (a === S.hero) syncHeroState();
      },
      setNpcHidden: function (id, hide) {
        setFlag('npcHidden_' + id, !!hide);
        for (const n of S.npcs) {
          if (n.id === id || n.char === id) {
            if (!hide && n.hidden) for (let k = 0; k < 8; k++) spawnPart('sparkle', n.px + 16, n.py + 8);
            n.hidden = !!hide;
          }
        }
      },
      speakerTalking: function (id) {
        const a = findActor(id);
        if (a && a !== S.hero) a.talkT = 0.3;
      },
      rebuildFollowers: rebuildFollowers,
      registerWaystone: function () {
        registerWaystone(false);
      },
      sparkleHero: function () {
        for (let k = 0; k < 20; k++) spawnPart('sparkle', S.hero.px + 16, S.hero.py + 10);
      },
      emote: emote,
      battleBg: battleBg,
      encounterTransition: encounterTransition,
      afterBattle: function () {
        S.trans = null;
        S.reveal = 0.5;
      },
      startEncounter: startEncounter,
      mapId: function () {
        return S.map ? S.map.id : null;
      },
      mapName: function () {
        return S.map ? tr(S.map.def.name) : '';
      },
      hero: function () {
        return S.hero;
      },
      npcs: function () {
        return S.npcs;
      },
      state: S
    };

    return scene;
  };

  G.World = G.World || { active: false };
})();
