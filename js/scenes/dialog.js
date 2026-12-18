(function () {
  var G = window.G = window.G || {};
  G.Scenes = G.Scenes || {};

  const W = 640;
  const H = 360;
  const BOX = { x: 8, y: 250, w: 624, h: 102 };
  const PORTRAIT = 96;
  const FRAME_PAD = 5;
  const LINE_H = 20;
  const LINES_PER_PAGE = 3;
  const CPS = { 1: 26, 2: 48, 3: 95 };
  const VOICE_HZ = { low: 150, mid: 240, high: 380, deep: 120, child: 460 };
  const PARTY_IDS = ['aren', 'brann', 'sef', 'mira', 'kael', 'tova'];
  const CJK = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/;
  const NO_LINE_START = '、。，．！？）」』】〉》ー…!?,.:;)」';
  const LONG_PAUSE = '.!?。！？…';
  const SHORT_PAUSE = ',;:、，';

  const tr = function (v) {
    if (v === undefined || v === null) return '';
    if (typeof v === 'number') return String(v);
    if (typeof v === 'string') {
      if (G.t) {
        const s = G.t(v);
        return s || v;
      }
      return v;
    }
    if (G.tr) {
      try {
        return G.tr(v);
      } catch (e) {
        return '';
      }
    }
    return v.en || v.pt || Object.values(v)[0] || '';
  };

  const tt = function (key, fallback, params) {
    let s = null;
    if (G.t) {
      try {
        s = G.t(key, params);
      } catch (e) {
        s = null;
      }
    }
    if (s && s !== key) return s;
    let out = fallback || '';
    if (params) {
      for (const k in params) out = out.split('{' + k + '}').join(String(params[k]));
    }
    return out;
  };

  const font = function (size) {
    if (G.UI && typeof G.UI.font === 'function') {
      try {
        return G.UI.font(size);
      } catch (e) {
        return 'bold ' + size + 'px sans-serif';
      }
    }
    return 'bold ' + size + 'px "Trebuchet MS", "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif';
  };

  const sfx = function (name, opts) {
    try {
      if (G.Audio && typeof G.Audio.sfx === 'function') G.Audio.sfx(name, opts);
    } catch (e) {
      return;
    }
  };

  const toast = function (text, kind) {
    if (!text) return;
    try {
      if (G.UI && typeof G.UI.toast === 'function') G.UI.toast(text, kind || 'info');
    } catch (e) {
      return;
    }
  };

  const pumpQuestNotices = function () {
    if (!G.Quests || typeof G.Quests.popNotice !== 'function') return;
    for (let i = 0; i < 8; i++) {
      let n = null;
      try {
        n = G.Quests.popNotice();
      } catch (e) {
        n = null;
      }
      if (!n) break;
      toast(typeof n === 'string' ? n : tr(n.text), n.kind || 'quest');
    }
  };

  const ease = function (t) {
    const c = Math.max(0, Math.min(1, t));
    return 1 - (1 - c) * (1 - c);
  };

  const easeBack = function (t) {
    const c = Math.max(0, Math.min(1, t));
    const s = 1.70158;
    return 1 + (s + 1) * Math.pow(c - 1, 3) + s * Math.pow(c - 1, 2);
  };

  let measureCtx = null;
  const getMeasure = function () {
    if (!measureCtx) {
      const c = document.createElement('canvas');
      c.width = 4;
      c.height = 4;
      measureCtx = c.getContext('2d');
    }
    return measureCtx;
  };

  const tokenize = function (para) {
    const tokens = [];
    let cur = '';
    for (const ch of para) {
      if (CJK.test(ch)) {
        if (cur) tokens.push(cur);
        cur = '';
        if (NO_LINE_START.indexOf(ch) >= 0 && tokens.length) tokens[tokens.length - 1] += ch;
        else tokens.push(ch);
      } else if (ch === ' ') {
        cur += ch;
        tokens.push(cur);
        cur = '';
      } else {
        if (!cur && NO_LINE_START.indexOf(ch) >= 0 && tokens.length && CJK.test(tokens[tokens.length - 1])) tokens[tokens.length - 1] += ch;
        else cur += ch;
      }
    }
    if (cur) tokens.push(cur);
    return tokens;
  };

  const wrap = function (ctx, text, maxW) {
    const out = [];
    const paras = String(text === undefined || text === null ? '' : text).split('\n');
    for (const para of paras) {
      const tokens = tokenize(para);
      let line = '';
      for (const tok of tokens) {
        const test = line + tok;
        if (ctx.measureText(test.replace(/\s+$/, '')).width <= maxW || !line) {
          if (!line && ctx.measureText(tok).width > maxW) {
            let part = '';
            for (const ch of tok) {
              if (ctx.measureText(part + ch).width > maxW && part) {
                out.push(part);
                part = '';
              }
              part += ch;
            }
            line = part;
          } else {
            line = test;
          }
        } else {
          out.push(line.replace(/\s+$/, ''));
          line = tok.replace(/^\s+/, '');
        }
      }
      out.push(line.replace(/\s+$/, ''));
    }
    return out;
  };

  const heroId = function () {
    return (G.state && G.state.hero) || 'aren';
  };

  const DEFAULT_LOOK = { skin: '#f0c8a0', hair: '#6a4a3a', hairStyle: 'short', eyes: '#4a6aa0', outfit: '#5a6a8a', outfit2: '#3a4560', accent: '#e8b860', build: 'medium', extra: [] };

  const charInfo = function (id) {
    if (!id) return null;
    const realId = id === 'hero' ? heroId() : id;
    const c = (G.DATA && G.DATA.characters && G.DATA.characters[realId]) || null;
    const look = Object.assign({}, DEFAULT_LOOK, (c && c.look) || {});
    return {
      id: realId,
      name: c ? tr(c.name) : realId.charAt(0).toUpperCase() + realId.slice(1),
      title: c && c.title ? tr(c.title) : '',
      look: look,
      voice: (c && c.voice) || 'mid',
      accent: look.accent || '#e8b860',
      playable: !!(c && c.playable)
    };
  };

  const isPartySide = function (info) {
    if (!info) return false;
    if (info.id === heroId()) return true;
    if (G.state && Array.isArray(G.state.roster) && G.state.roster.indexOf(info.id) >= 0) return true;
    return PARTY_IDS.indexOf(info.id) >= 0 && info.playable;
  };

  const formatText = function (s) {
    const hero = charInfo(heroId());
    return String(s)
      .split('{hero}').join(hero ? hero.name : 'Aren')
      .split('{gold}').join(String((G.state && G.state.gold) || 0));
  };

  const shade = function (hex, amt) {
    let h = String(hex || '#888888').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    if (isNaN(n)) return hex;
    let r = (n >> 16) & 255;
    let g = (n >> 8) & 255;
    let b = n & 255;
    if (amt < 0) {
      r = Math.round(r * (1 + amt));
      g = Math.round(g * (1 + amt));
      b = Math.round(b * (1 + amt));
    } else {
      r = Math.round(r + (255 - r) * amt);
      g = Math.round(g + (255 - g) * amt);
      b = Math.round(b + (255 - b) * amt);
    }
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  };

  const textShadow = function (ctx, str, x, y, color, shadowColor) {
    ctx.fillStyle = shadowColor || 'rgba(0,0,0,0.75)';
    ctx.fillText(str, x + 1, y + 1);
    ctx.fillStyle = color || '#fff';
    ctx.fillText(str, x, y);
  };

  const diamond = function (ctx, cx, cy, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  };

  const drawBox = function (ctx, x, y, w, h, opts) {
    const o = opts || {};
    const t = (G.Engine && G.Engine.time) || 0;
    ctx.save();
    ctx.globalAlpha *= o.alpha === undefined ? 1 : o.alpha;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x + 3, y + 4, w, h);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(34,28,72,0.96)');
    g.addColorStop(0.55, 'rgba(20,16,46,0.97)');
    g.addColorStop(1, 'rgba(12,9,30,0.98)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha *= 0.06;
    ctx.fillStyle = '#ffffff';
    for (let yy = y + 3; yy < y + h; yy += 3) ctx.fillRect(x + 2, yy, w - 4, 1);
    ctx.globalAlpha /= 0.06;
    ctx.fillStyle = '#07040f';
    ctx.fillRect(x - 1, y - 1, w + 2, 1);
    ctx.fillRect(x - 1, y + h, w + 2, 1);
    ctx.fillRect(x - 1, y, 1, h);
    ctx.fillRect(x + w, y, 1, h);
    const gold = ctx.createLinearGradient(x, y, x, y + h);
    gold.addColorStop(0, '#fbe3a0');
    gold.addColorStop(0.5, '#c99a4c');
    gold.addColorStop(1, '#8a6128');
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.strokeStyle = 'rgba(255,240,200,0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 4.5, y + 4.5, w - 9, h - 9);
    const shimmer = ctx.createLinearGradient(x, 0, x + w, 0);
    const p = (t * 0.15) % 1;
    shimmer.addColorStop(0, 'rgba(90,240,220,0)');
    shimmer.addColorStop(Math.max(0, p - 0.15), 'rgba(90,240,220,0)');
    shimmer.addColorStop(p, 'rgba(140,255,230,0.75)');
    shimmer.addColorStop(Math.min(1, p + 0.15), 'rgba(190,120,255,0)');
    shimmer.addColorStop(1, 'rgba(190,120,255,0)');
    ctx.fillStyle = shimmer;
    ctx.fillRect(x + 3, y + 3, w - 6, 1);
    const corners = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]];
    for (const c of corners) {
      diamond(ctx, c[0], c[1], 5, '#f3d48a', '#5a3a14');
      diamond(ctx, c[0], c[1], 2, o.accent || '#5ef0d8');
    }
    if (w > 120) {
      diamond(ctx, x + w / 2, y + 1, 3, '#f3d48a', '#5a3a14');
      diamond(ctx, x + w / 2, y + h - 1, 3, '#f3d48a', '#5a3a14');
    }
    ctx.restore();
  };

  const drawFrame = function (ctx, x, y, size, accent, alpha) {
    ctx.save();
    ctx.globalAlpha *= alpha === undefined ? 1 : alpha;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(x + 3, y + 4, size, size);
    const bg = ctx.createRadialGradient(x + size / 2, y + size * 0.4, 6, x + size / 2, y + size / 2, size * 0.75);
    bg.addColorStop(0, shade(accent, 0.15));
    bg.addColorStop(0.45, shade(accent, -0.45));
    bg.addColorStop(1, '#0d0a22');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, size, size);
    ctx.restore();
  };

  const drawFrameBorder = function (ctx, x, y, size, accent, alpha) {
    ctx.save();
    ctx.globalAlpha *= alpha === undefined ? 1 : alpha;
    ctx.fillStyle = '#07040f';
    ctx.fillRect(x - 3, y - 3, size + 6, 2);
    ctx.fillRect(x - 3, y + size + 1, size + 6, 2);
    ctx.fillRect(x - 3, y - 3, 2, size + 6);
    ctx.fillRect(x + size + 1, y - 3, 2, size + 6);
    const gold = ctx.createLinearGradient(x, y, x + size, y + size);
    gold.addColorStop(0, '#fff0b8');
    gold.addColorStop(0.35, '#d7a956');
    gold.addColorStop(0.7, '#9a6c2c');
    gold.addColorStop(1, '#e8c070');
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 1.5, y - 1.5, size + 3, size + 3);
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
    ctx.fillStyle = accent;
    ctx.globalAlpha *= 0.85;
    ctx.fillRect(x + 1, y + size - 3, size - 2, 2);
    ctx.globalAlpha /= 0.85;
    const cs = [[x - 1, y - 1], [x + size + 1, y - 1], [x - 1, y + size + 1], [x + size + 1, y + size + 1]];
    for (const c of cs) {
      diamond(ctx, c[0], c[1], 6, '#f3d48a', '#4a2c0c');
      diamond(ctx, c[0], c[1], 3, accent);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillRect(c[0] - 1, c[1] - 2, 1, 1);
    }
    diamond(ctx, x + size / 2, y - 2, 4, '#f3d48a', '#4a2c0c');
    ctx.restore();
  };

  const fallbackPortrait = (function () {
    const cache = {};
    return function (look, expr) {
      const key = JSON.stringify(look) + expr;
      if (cache[key]) return cache[key];
      const c = document.createElement('canvas');
      c.width = PORTRAIT;
      c.height = PORTRAIT;
      const x = c.getContext('2d');
      x.fillStyle = look.outfit;
      x.beginPath();
      x.ellipse(48, 100, 40, 26, 0, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = look.skin;
      x.fillRect(40, 62, 16, 14);
      x.beginPath();
      x.ellipse(48, 46, 22, 25, 0, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = look.hair;
      x.beginPath();
      x.ellipse(48, 32, 25, 16, 0, Math.PI, Math.PI * 2);
      x.fill();
      x.fillRect(23, 30, 8, 22);
      x.fillRect(65, 30, 8, 22);
      x.fillStyle = '#fff';
      x.fillRect(36, 46, 8, 6);
      x.fillRect(52, 46, 8, 6);
      x.fillStyle = look.eyes;
      x.fillRect(39, 46, 4, 6);
      x.fillRect(54, 46, 4, 6);
      x.fillStyle = '#5a2a2a';
      if (expr === 'happy') x.fillRect(42, 60, 12, 2);
      else if (expr === 'surprised') x.fillRect(45, 58, 6, 6);
      else x.fillRect(43, 61, 10, 2);
      cache[key] = c;
      return c;
    };
  })();

  const getPortrait = function (look, expr, blink) {
    if (G.Art && typeof G.Art.portrait === 'function') {
      try {
        const p = G.Art.portrait(look, expr || 'neutral', blink ? { blink: true } : undefined);
        if (p) return p;
      } catch (e) {
        return fallbackPortrait(look, expr);
      }
    }
    return fallbackPortrait(look, expr);
  };

  const drawNamePlate = function (ctx, x, y, info, alignRight, alpha) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.font = font(13);
    const nameW = Math.ceil(ctx.measureText(info.name).width);
    ctx.font = font(10);
    const titleW = info.title ? Math.ceil(ctx.measureText(info.title).width) + 10 : 0;
    const w = nameW + titleW + 26;
    const h = 20;
    const bx = alignRight ? x - w : x;
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, shade(info.accent, 0.25));
    g.addColorStop(0.5, info.accent);
    g.addColorStop(1, shade(info.accent, -0.45));
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(bx + 2, y + 3, w, h);
    ctx.beginPath();
    ctx.moveTo(bx + 6, y);
    ctx.lineTo(bx + w - 6, y);
    ctx.lineTo(bx + w, y + h / 2);
    ctx.lineTo(bx + w - 6, y + h);
    ctx.lineTo(bx + 6, y + h);
    ctx.lineTo(bx, y + h / 2);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#2a1606';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,236,180,0.85)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(bx + 6, y + 2, w - 12, 1);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = font(13);
    textShadow(ctx, info.name, bx + 13, y + h / 2 + 1, '#ffffff', 'rgba(20,8,0,0.85)');
    if (info.title) {
      ctx.font = font(10);
      textShadow(ctx, info.title, bx + 13 + nameW + 8, y + h / 2 + 1, '#fff6dc', 'rgba(20,8,0,0.9)');
    }
    ctx.restore();
  };

  const drawArrow = function (ctx, x, y, t) {
    const bob = Math.round(Math.sin(t * 6) * 2);
    if (Math.floor(t * 2.5) % 2 === 1 && Math.sin(t * 6) > 0.8) return;
    ctx.save();
    ctx.font = font(12);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    textShadow(ctx, '\u25BC', x, y + bob, '#ffd36a', 'rgba(0,0,0,0.8)');
    ctx.restore();
  };

  G.Dialog = {
    tr: tr,
    tt: tt,
    font: font,
    sfx: sfx,
    toast: toast,
    wrap: wrap,
    shade: shade,
    ease: ease,
    easeBack: easeBack,
    charInfo: charInfo,
    drawBox: drawBox,
    drawFrame: drawFrame,
    drawFrameBorder: drawFrameBorder,
    drawNamePlate: drawNamePlate,
    textShadow: textShadow,
    diamond: diamond,
    pumpQuestNotices: pumpQuestNotices,
    getPortrait: getPortrait,
    measure: getMeasure
  };

  const world = function () {
    return G.World && G.World.active ? G.World : null;
  };

  const evalCond = function (c) {
    if (!c) return true;
    if (Array.isArray(c)) return c.every(evalCond);
    const flags = (G.state && G.state.flags) || {};
    if (c.flag !== undefined) {
      const v = G.Flags && G.Flags.get ? G.Flags.get(c.flag) : flags[c.flag];
      const want = c.is === undefined ? true : c.is;
      if (typeof want === 'boolean') return !!v === want;
      return v === want;
    }
    if (c.quest !== undefined) {
      const q = G.state && G.state.quests && G.state.quests[c.quest];
      const status = q ? q.status : 'none';
      if (c.status === undefined) return !!q;
      if (c.status === 'started') return !!q;
      return status === c.status;
    }
    if (c.item !== undefined) {
      const n = G.Inv && G.Inv.count ? G.Inv.count(c.item) : ((G.state && G.state.inventory && G.state.inventory[c.item]) || 0);
      return n >= (c.count === undefined ? 1 : c.count);
    }
    if (c.gold !== undefined) return ((G.state && G.state.gold) || 0) >= c.gold;
    if (c.party !== undefined) return !!(G.state && G.state.party && G.state.party.indexOf(c.party) >= 0);
    if (c.roster !== undefined) return !!(G.state && G.state.roster && G.state.roster.indexOf(c.roster) >= 0);
    if (c.not !== undefined) return !evalCond(c.not);
    return true;
  };

  const itemName = function (id) {
    const it = G.DATA && G.DATA.items && G.DATA.items[id];
    return it ? tr(it.name) : String(id);
  };

  const resolveScript = function (script) {
    if (Array.isArray(script)) return script;
    if (typeof script === 'string') {
      const s = G.DATA && G.DATA.scripts && G.DATA.scripts[script];
      return Array.isArray(s) ? s : [];
    }
    if (script && typeof script === 'object') return [script];
    return [];
  };

  const Runner = function (cmds, onDone) {
    const r = {
      name: 'Script',
      opaque: false,
      isScript: true,
      frames: [{ cmds: cmds, i: 0 }],
      wait: null,
      box: null,
      cast: { left: null, right: null },
      choice: null,
      narr: null,
      bars: 0,
      barsTarget: 0,
      t: 0,
      finished: false,
      boxAlpha: 0,
      closing: 0
    };

    const finish = function () {
      if (r.finished) return;
      r.finished = true;
      if (G.Engine.top() === r) G.Engine.pop();
      else if (G.Engine.remove) G.Engine.remove(r);
      G.Script.depth = Math.max(0, G.Script.depth - 1);
      pumpQuestNotices();
      if (typeof onDone === 'function') onDone();
    };

    const hideBox = function () {
      r.box = null;
      r.cast = { left: null, right: null };
      r.choice = null;
    };

    const pushFrame = function (list) {
      const l = resolveScript(list);
      if (l.length) r.frames.push({ cmds: l, i: 0 });
    };

    const gotoLabel = function (name) {
      for (let f = r.frames.length - 1; f >= 0; f--) {
        const cmds = r.frames[f].cmds;
        for (let i = 0; i < cmds.length; i++) {
          if (cmds[i] && cmds[i].label === name) {
            r.frames.length = f + 1;
            r.frames[f].i = i + 1;
            return true;
          }
        }
      }
      return false;
    };

    const layoutBox = function (box) {
      const ctx = getMeasure();
      ctx.font = font(14);
      const hasPortrait = !!box.info;
      const maxW = hasPortrait ? BOX.w - PORTRAIT - 50 : BOX.w - 44;
      const lines = wrap(ctx, box.text, maxW);
      box.pages = [];
      for (let i = 0; i < lines.length; i += LINES_PER_PAGE) box.pages.push(lines.slice(i, i + LINES_PER_PAGE));
      if (!box.pages.length) box.pages.push(['']);
      box.page = 0;
      box.startPage();
    };

    const makeBox = function (cmd) {
      const info = cmd.say ? charInfo(cmd.say) : null;
      const expr = cmd.expr || 'neutral';
      let side = cmd.side;
      if (!side) side = info && isPartySide(info) ? 'left' : 'right';
      const prev = r.box;
      const sameSpeaker = prev && prev.info && info && prev.info.id === info.id && prev.side === side;
      const box = {
        info: info,
        expr: expr,
        side: side,
        text: formatText(tr(cmd.text)),
        shown: 0,
        acc: 0,
        pause: 0,
        done: false,
        t: 0,
        blink: 2 + Math.random() * 2.5,
        blinkOn: 0,
        slide: sameSpeaker ? 1 : 0,
        shake: expr === 'angry' || expr === 'surprised' ? 0.45 : 0,
        hop: expr === 'happy' ? 0.35 : 0,
        lastBlip: 0,
        blipCount: 0
      };
      box.startPage = function () {
        box.lines = box.pages[box.page];
        box.total = box.lines.reduce(function (a, l) { return a + Array.from(l).length; }, 0);
        box.chars = Array.from(box.lines.join(''));
        box.shown = 0;
        box.acc = 0;
        box.done = box.total === 0;
      };
      layoutBox(box);
      if (info) {
        const other = side === 'left' ? 'right' : 'left';
        const prevSide = r.cast[side];
        r.cast[side] = { info: info, expr: expr, slideT: prevSide && prevSide.info.id === info.id ? 1 : 0 };
        if (r.cast[other] && r.cast[other].info.id === info.id) r.cast[other] = null;
      } else {
        r.cast = { left: null, right: null };
      }
      r.box = box;
      r.choice = null;
      if (G.World && G.World.active && typeof G.World.speakerTalking === 'function' && info) G.World.speakerTalking(info.id);
    };

    const exec = function (cmd) {
      if (!cmd || typeof cmd !== 'object') return false;
      if (Array.isArray(cmd)) {
        pushFrame(cmd);
        return false;
      }
      if (cmd.say !== undefined || (cmd.text !== undefined && !cmd.narrate && !cmd.choice)) {
        if (r.narr) r.narr = null;
        r.barsTarget = 0;
        makeBox(cmd);
        r.wait = { type: 'dialog' };
        return true;
      }
      if (cmd.choice) {
        const opts = cmd.choice.filter(function (o) { return evalCond(o.cond); });
        if (!opts.length) return false;
        r.choice = { opts: opts, idx: 0, t: 0 };
        r.wait = { type: 'choice' };
        return true;
      }
      if (cmd.narrate !== undefined) {
        hideBox();
        const ctx = getMeasure();
        ctx.font = font(15);
        r.narr = { lines: wrap(ctx, formatText(tr(cmd.narrate)), 440), t: 0, out: 0, ready: false };
        r.barsTarget = 1;
        r.wait = { type: 'narrate' };
        return true;
      }
      if (r.barsTarget && cmd.label === undefined && cmd.flag === undefined) r.barsTarget = 0;
      if (cmd.label !== undefined) return false;
      if (cmd.goto !== undefined) {
        gotoLabel(cmd.goto);
        return false;
      }
      if (cmd.if !== undefined) {
        if (evalCond(cmd.if)) pushFrame(cmd.then || []);
        else pushFrame(cmd.else || []);
        return false;
      }
      if (cmd.end) {
        r.frames.length = 0;
        return false;
      }
      if (cmd.flag !== undefined) {
        const v = cmd.value === undefined ? true : cmd.value;
        if (G.Flags && G.Flags.set) G.Flags.set(cmd.flag, v);
        else if (G.state) {
          G.state.flags = G.state.flags || {};
          G.state.flags[cmd.flag] = v;
        }
        if (G.Quests && G.Quests.notify) G.Quests.notify({ type: 'flag', flag: cmd.flag });
        return false;
      }
      if (cmd.give) {
        const n = cmd.give.count || 1;
        if (G.Inv && G.Inv.add) G.Inv.add(cmd.give.item, n);
        if (!cmd.silent) {
          sfx('open');
          toast(tt('got_item', 'Obtained {item} x{n}', { item: itemName(cmd.give.item), n: n }), 'item');
        }
        if (G.Quests && G.Quests.notify) G.Quests.notify({ type: 'collect', item: cmd.give.item });
        return false;
      }
      if (cmd.take) {
        if (G.Inv && G.Inv.remove) G.Inv.remove(cmd.take.item, cmd.take.count || 1);
        return false;
      }
      if (cmd.gold !== undefined) {
        if (G.state) G.state.gold = Math.max(0, (G.state.gold || 0) + Number(cmd.gold || 0));
        if (cmd.gold > 0) {
          sfx('coin');
          toast(tt('got_gold', '+{n} gold', { n: cmd.gold }), 'gold');
        }
        return false;
      }
      if (cmd.xp !== undefined) {
        const ids = (G.state && G.state.roster) || [];
        for (const id of ids) {
          const m = G.Party && G.Party.member ? G.Party.member(id) : (G.state.members || {})[id];
          if (m && G.Stats && G.Stats.gainXp) {
            const ev = G.Stats.gainXp(m, cmd.xp) || [];
            if (ev.length) sfx('levelup');
          }
        }
        toast(tt('got_xp', '+{n} XP', { n: cmd.xp }), 'xp');
        return false;
      }
      if (cmd.join !== undefined) {
        const id = cmd.join;
        if (G.Party && G.Party.recruit) G.Party.recruit(id);
        if (G.state) {
          G.state.roster = G.state.roster || [];
          G.state.party = G.state.party || [];
          if (G.state.roster.indexOf(id) < 0) G.state.roster.push(id);
          if (G.state.party.indexOf(id) < 0 && G.state.party.length < 4) G.state.party.push(id);
        }
        const info = charInfo(id);
        sfx('levelup');
        toast(tt('joined_party', '{name} joined the party!', { name: info ? info.name : id }), 'party');
        const w = world();
        if (w && w.rebuildFollowers) w.rebuildFollowers(true);
        return false;
      }
      if (cmd.leave !== undefined) {
        const id = cmd.leave;
        if (G.Party && typeof G.Party.leave === 'function') G.Party.leave(id);
        else if (G.state) {
          G.state.party = (G.state.party || []).filter(function (p) { return p !== id; });
          G.state.roster = (G.state.roster || []).filter(function (p) { return p !== id; });
        }
        const info = charInfo(id);
        toast(tt('left_party', '{name} left the party.', { name: info ? info.name : id }), 'party');
        const w = world();
        if (w && w.rebuildFollowers) w.rebuildFollowers(true);
        return false;
      }
      if (cmd.quest !== undefined) {
        if (G.Quests && G.Quests.start) G.Quests.start(cmd.quest);
        pumpQuestNotices();
        return false;
      }
      if (cmd.questNotify !== undefined) {
        if (G.Quests && G.Quests.notify) G.Quests.notify(cmd.questNotify);
        pumpQuestNotices();
        return false;
      }
      if (cmd.journal !== undefined) {
        if (G.state) {
          G.state.journal = G.state.journal || [];
          if (G.state.journal.indexOf(cmd.journal) < 0) G.state.journal.push(cmd.journal);
        }
        const j = G.DATA && G.DATA.journal && G.DATA.journal[cmd.journal];
        sfx('buff');
        toast(tt('journal_new', 'Journal: {title}', { title: j ? tr(j.title) : cmd.journal }), 'journal');
        return false;
      }
      if (cmd.unlockFastTravel) {
        if (G.state) {
          G.state.fastTravel = G.state.fastTravel || { unlocked: false, points: [] };
          G.state.fastTravel.unlocked = true;
          const w = world();
          if (w && w.registerWaystone) w.registerWaystone();
        }
        sfx('levelup');
        toast(tt('fasttravel_unlocked', 'Fast travel unlocked!'), 'unlock');
        return false;
      }
      if (cmd.sfx !== undefined) {
        sfx(cmd.sfx);
        return false;
      }
      if (cmd.music !== undefined) {
        try {
          if (G.Audio) {
            if (cmd.music) G.Audio.music(cmd.music);
            else G.Audio.stopMusic();
          }
        } catch (e) {
          return false;
        }
        return false;
      }
      if (cmd.shake !== undefined) {
        const d = typeof cmd.shake === 'number' ? cmd.shake : 0.4;
        if (G.Engine && G.Engine.shake) G.Engine.shake(6, d);
        return false;
      }
      if (cmd.face !== undefined) {
        const w = world();
        if (w && w.faceActor) w.faceActor(cmd.face.npc, cmd.face.dir);
        return false;
      }
      if (cmd.npcHide !== undefined || cmd.npcShow !== undefined) {
        const w = world();
        const hide = cmd.npcHide !== undefined;
        const id = hide ? cmd.npcHide : cmd.npcShow;
        if (w && w.setNpcHidden) w.setNpcHidden(id, hide);
        else if (G.state) {
          G.state.flags = G.state.flags || {};
          G.state.flags['npcHidden_' + id] = hide;
        }
        return false;
      }
      if (cmd.heal) {
        if (G.Party && G.Party.healAll) G.Party.healAll();
        sfx('heal');
        const w = world();
        if (w && w.sparkleHero) w.sparkleHero();
        toast(tt('party_healed', 'The party is fully restored.'), 'heal');
        return false;
      }
      hideBox();
      if (cmd.wait !== undefined) {
        r.wait = { type: 'time', t: Number(cmd.wait) || 0 };
        return true;
      }
      if (cmd.emote !== undefined) {
        const w = world();
        if (w && w.emote) w.emote(cmd.emote.npc || 'hero', cmd.emote.icon || '!');
        sfx(cmd.emote.icon === '!' ? 'encounter' : 'cursor');
        r.wait = { type: 'time', t: cmd.emote.wait === undefined ? 0.75 : cmd.emote.wait };
        return true;
      }
      if (cmd.fade) {
        r.wait = { type: 'cb', ready: false };
        const wt = r.wait;
        if (G.Engine && G.Engine.fade) G.Engine.fade(function () { wt.ready = true; }, typeof cmd.fade === 'number' ? cmd.fade : 0.45);
        else wt.ready = true;
        return true;
      }
      if (cmd.move) {
        const w = world();
        if (!w || !w.moveActor) return false;
        r.wait = { type: 'cb', ready: false };
        const wt = r.wait;
        w.moveActor(cmd.move.npc || 'hero', cmd.move.path || '', function () { wt.ready = true; }, cmd.move.speed);
        if (cmd.move.async) wt.ready = true;
        return true;
      }
      if (cmd.warp) {
        const w = world();
        if (!w || !w.warp) {
          if (G.state) {
            G.state.map = cmd.warp.map;
            G.state.x = cmd.warp.x;
            G.state.y = cmd.warp.y;
            G.state.dir = cmd.warp.dir || 'down';
          }
          return false;
        }
        r.wait = { type: 'cb', ready: false };
        const wt = r.wait;
        w.warp(cmd.warp.map, cmd.warp.x, cmd.warp.y, cmd.warp.dir, function () { wt.ready = true; }, { fade: cmd.warp.fade !== false, fromScript: true });
        return true;
      }
      if (cmd.tutorial !== undefined) {
        r.wait = { type: 'cb', ready: false };
        const wt = r.wait;
        G.Tutorial.show(cmd.tutorial, function () { wt.ready = true; });
        return true;
      }
      if (cmd.shop !== undefined) {
        if (!G.Scenes.Shop) return false;
        r.wait = { type: 'scene' };
        G.Engine.push(G.Scenes.Shop(cmd.shop));
        return true;
      }
      if (cmd.save) {
        r.wait = { type: 'scene' };
        if (G.Scenes.SavePrompt) G.Engine.push(G.Scenes.SavePrompt());
        else if (G.Scenes.Menu) G.Engine.push(G.Scenes.Menu({ tab: 'save' }));
        else {
          r.wait = null;
          if (G.Save && G.Save.save) G.Save.save(1);
          toast(tt('saved', 'Game saved.'), 'save');
          return false;
        }
        return true;
      }
      if (cmd.battle) {
        if (!G.Scenes.Battle) {
          if (Array.isArray(cmd.win)) pushFrame(cmd.win);
          return false;
        }
        const wt = { type: 'battle', result: null };
        r.wait = wt;
        const b = cmd.battle;
        const w = world();
        const opts = {
          enemies: b.enemies || [],
          boss: !!b.boss,
          bg: b.bg || (w && w.battleBg ? w.battleBg() : 'field'),
          canFlee: b.canFlee === undefined ? false : b.canFlee,
          music: b.music,
          onWin: function () { wt.result = 'win'; },
          onFlee: function () { wt.result = 'flee'; }
        };
        if (Array.isArray(cmd.lose)) opts.onLose = function () { wt.result = 'lose'; };
        const start = function () {
          wt.scene = G.Scenes.Battle(opts);
          G.Engine.push(wt.scene);
        };
        if (w && w.encounterTransition) w.encounterTransition(start, !!b.boss);
        else start();
        return true;
      }
      return false;
    };

    const advance = function () {
      while (!r.wait && !r.finished) {
        const f = r.frames[r.frames.length - 1];
        if (!f) {
          finish();
          return;
        }
        if (f.i >= f.cmds.length) {
          r.frames.pop();
          continue;
        }
        const cmd = f.cmds[f.i++];
        let blocked = false;
        try {
          blocked = exec(cmd);
        } catch (e) {
          if (G.Engine && G.Engine.error) G.Engine.error('script', e);
          blocked = false;
          r.wait = null;
        }
        pumpQuestNotices();
        if (blocked) return;
      }
    };

    const blip = function (box) {
      const voice = box.info ? box.info.voice : 'mid';
      const pitch = (VOICE_HZ[voice] || VOICE_HZ.mid) * (0.94 + Math.random() * 0.12);
      try {
        if (G.Audio && typeof G.Audio.blip === 'function') G.Audio.blip(pitch);
        else sfx('text', { pitch: pitch, voice: voice });
      } catch (e) {
        return;
      }
    };

    const updateBox = function (dt) {
      const box = r.box;
      box.t += dt;
      box.slide = Math.min(1, box.slide + dt / 0.22);
      for (const s of ['left', 'right']) if (r.cast[s]) r.cast[s].slideT = Math.min(1, r.cast[s].slideT + dt / 0.22);
      if (box.shake > 0) box.shake -= dt;
      if (box.hop > 0) box.hop -= dt;
      box.blink -= dt;
      if (box.blink <= 0) {
        box.blinkOn = 0.13;
        box.blink = 2.4 + Math.random() * 3;
      }
      if (box.blinkOn > 0) box.blinkOn -= dt;
      if (!box.done) {
        const speed = CPS[(G.settings && G.settings.textSpeed) || 2] || CPS[2];
        if (box.pause > 0) {
          box.pause -= dt;
        } else {
          box.acc += dt * speed;
          while (box.acc >= 1 && box.shown < box.total) {
            box.acc -= 1;
            const ch = box.chars[box.shown];
            box.shown++;
            if (ch && ch.trim()) {
              box.blipCount++;
              if (box.blipCount % 2 === 1 && box.t - box.lastBlip > 0.03) {
                box.lastBlip = box.t;
                blip(box);
              }
            }
            const next = box.chars[box.shown];
            const endish = next === undefined || next === ' ' || next === '\u3000' || CJK.test(ch);
            if (LONG_PAUSE.indexOf(ch) >= 0 && endish && box.shown < box.total) {
              box.pause = next === ch ? 0.06 : 0.28;
              box.acc = 0;
              break;
            }
            if (SHORT_PAUSE.indexOf(ch) >= 0 && endish && box.shown < box.total) {
              box.pause = 0.12;
              box.acc = 0;
              break;
            }
          }
          if (box.shown >= box.total) box.done = true;
        }
      }
      const confirm = G.Input.pressed('confirm');
      const cancel = G.Input.pressed('cancel');
      if (!box.done && (confirm || cancel)) {
        box.shown = box.total;
        box.done = true;
        return;
      }
      if (box.done && !r.choice && (confirm || cancel) && box.t > 0.12) {
        if (box.page < box.pages.length - 1) {
          box.page++;
          box.startPage();
          sfx('cursor');
          return;
        }
        sfx('cursor');
        r.wait = null;
      }
    };

    const updateChoice = function (dt) {
      const c = r.choice;
      c.t += dt;
      if (r.box && !r.box.done) {
        updateBox(dt);
        return;
      }
      if (r.box) {
        r.box.t += dt;
        r.box.blink -= dt;
        if (r.box.blink <= 0) {
          r.box.blinkOn = 0.13;
          r.box.blink = 2.4 + Math.random() * 3;
        }
        if (r.box.blinkOn > 0) r.box.blinkOn -= dt;
      }
      if (G.Input.repeat('up')) {
        c.idx = (c.idx + c.opts.length - 1) % c.opts.length;
        sfx('cursor');
      } else if (G.Input.repeat('down')) {
        c.idx = (c.idx + 1) % c.opts.length;
        sfx('cursor');
      } else if (G.Input.pressed('confirm') && c.t > 0.15) {
        const o = c.opts[c.idx];
        sfx('confirm');
        r.choice = null;
        r.wait = null;
        if (o.goto !== undefined) gotoLabel(o.goto);
        else if (o.script !== undefined) pushFrame(o.script);
        else if (Array.isArray(o.then)) pushFrame(o.then);
      }
    };

    const updateNarr = function (dt) {
      const n = r.narr;
      n.t += dt;
      if (n.out > 0) {
        n.out += dt;
        if (n.out > 0.35) {
          r.narr = null;
          r.wait = null;
        }
        return;
      }
      if ((G.Input.pressed('confirm') || G.Input.pressed('cancel'))) {
        if (n.t < 0.9) n.t = 0.9;
        else {
          n.out = 0.0001;
          sfx('cursor');
        }
      }
    };

    r.enter = function () {
      G.Script.depth++;
    };

    r.resume = function () {
      if (r.wait && r.wait.type === 'scene') r.wait.ready = true;
    };

    r.update = function (dt) {
      r.t += dt;
      const w = world();
      if (w && w.animate) w.animate(dt);
      r.bars += (r.barsTarget - r.bars) * Math.min(1, dt * 7);
      if (Math.abs(r.bars - r.barsTarget) < 0.01) r.bars = r.barsTarget;
      if (r.box || r.narr || r.choice) r.boxAlpha = Math.min(1, r.boxAlpha + dt * 8);
      else r.boxAlpha = 0;
      pumpQuestNotices();
      const wt = r.wait;
      if (!wt) {
        advance();
        return;
      }
      if (wt.type === 'dialog') {
        if (r.box) updateBox(dt);
        else r.wait = null;
      } else if (wt.type === 'choice') {
        updateChoice(dt);
      } else if (wt.type === 'narrate') {
        if (r.narr) updateNarr(dt);
        else r.wait = null;
      } else if (wt.type === 'time') {
        wt.t -= dt;
        if (wt.t <= 0) r.wait = null;
      } else if (wt.type === 'cb') {
        if (wt.ready) r.wait = null;
      } else if (wt.type === 'scene') {
        if (G.Engine.top() === r) r.wait = null;
      } else if (wt.type === 'battle') {
        if (G.Engine.top() === r && wt.scene) {
          r.wait = null;
          if (w && w.afterBattle) w.afterBattle();
          const cmd = r.frames.length ? r.frames[r.frames.length - 1].cmds[r.frames[r.frames.length - 1].i - 1] : null;
          if (cmd && cmd.battle) {
            if (wt.result === 'lose' && Array.isArray(cmd.lose)) pushFrame(cmd.lose);
            else if (wt.result !== 'lose' && wt.result !== 'flee' && Array.isArray(cmd.win)) pushFrame(cmd.win);
          }
        }
      }
      if (!r.wait) advance();
    };

    const drawPortraitAt = function (ctx, slot, x, y, active, box) {
      const info = slot.info;
      const t = r.t;
      const k = ease(slot.slideT);
      const dir = x < W / 2 ? -1 : 1;
      let ox = Math.round((1 - k) * 46 * dir);
      let oy = 0;
      const alpha = k;
      if (active && box) {
        oy = Math.round(Math.sin(t * 2.1) * 1.2);
        if (box.shake > 0) {
          const m = box.shake / 0.45 * 3;
          ox += Math.round((Math.random() * 2 - 1) * m);
          oy += Math.round((Math.random() * 2 - 1) * m * 0.6);
        }
        if (box.hop > 0) oy -= Math.round(Math.sin((0.35 - box.hop) / 0.35 * Math.PI) * 5);
        if ((box.expr === 'sad' || box.expr === 'hurt') && box.t < 0.6) oy += Math.round(ease(box.t / 0.6) * 2);
        else if (box.expr === 'sad' || box.expr === 'hurt') oy += 2;
      }
      drawFrame(ctx, x + ox, y, PORTRAIT, info.accent, alpha);
      const expr = active && box ? box.expr : slot.expr;
      const blinking = active && box && box.blinkOn > 0;
      const img = getPortrait(info.look, expr, blinking);
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.beginPath();
      ctx.rect(x + ox, y, PORTRAIT, PORTRAIT);
      ctx.clip();
      const flip = x > W / 2;
      if (flip) {
        ctx.translate(x + ox + PORTRAIT, y + oy);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, PORTRAIT, PORTRAIT);
      } else {
        ctx.drawImage(img, x + ox, y + oy, PORTRAIT, PORTRAIT);
      }
      ctx.restore();
      if (!active) {
        ctx.save();
        ctx.globalAlpha *= alpha * 0.55;
        ctx.fillStyle = '#0b0820';
        ctx.fillRect(x + ox, y, PORTRAIT, PORTRAIT);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha *= alpha * 0.18;
        const g = ctx.createLinearGradient(0, y, 0, y + PORTRAIT);
        g.addColorStop(0, 'rgba(255,255,255,0.9)');
        g.addColorStop(0.3, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x + ox, y, PORTRAIT, PORTRAIT);
        ctx.restore();
      }
      drawFrameBorder(ctx, x + ox, y, PORTRAIT, info.accent, alpha);
    };

    const drawDialog = function (ctx) {
      const box = r.box;
      const a = ease(r.boxAlpha);
      const by = BOX.y + Math.round((1 - a) * 14);
      const side = box.side;
      const other = side === 'left' ? 'right' : 'left';
      const inactive = box.info ? r.cast[other] : null;
      if (inactive) {
        const ix = other === 'left' ? 18 : W - 18 - PORTRAIT;
        ctx.save();
        ctx.globalAlpha = a;
        drawPortraitAt(ctx, inactive, ix, by - 78, false, null);
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = a;
      drawBox(ctx, BOX.x, by, BOX.w, BOX.h, { accent: box.info ? box.info.accent : '#5ef0d8' });
      let tx = BOX.x + 22;
      let px = 0;
      if (box.info) {
        const slot = r.cast[side] || { info: box.info, expr: box.expr, slideT: 1 };
        px = side === 'left' ? BOX.x + 12 : BOX.x + BOX.w - 12 - PORTRAIT;
        drawPortraitAt(ctx, slot, px, by - 12, true, box);
        tx = side === 'left' ? px + PORTRAIT + 18 : BOX.x + 22;
        const plateX = side === 'left' ? px + PORTRAIT + 12 : px - 8;
        const k = ease(box.slide);
        ctx.save();
        ctx.globalAlpha *= k;
        drawNamePlate(ctx, plateX + Math.round((1 - k) * (side === 'left' ? -10 : 10)), by - 11, box.info, side === 'right', 1);
        ctx.restore();
      }
      ctx.font = font(14);
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      let left = box.shown;
      const ty0 = by + (box.info ? 18 : 14);
      for (let i = 0; i < box.lines.length; i++) {
        if (left <= 0) break;
        const chars = Array.from(box.lines[i]);
        const n = Math.min(chars.length, left);
        left -= n;
        const s = chars.slice(0, n).join('');
        textShadow(ctx, s, tx, ty0 + i * LINE_H, '#fbf6ea', 'rgba(5,3,18,0.9)');
      }
      if (box.done && !r.choice) {
        const ax = box.info && side === 'right' ? px - 16 : BOX.x + BOX.w - 18;
        drawArrow(ctx, ax, by + BOX.h - 14, r.t);
      }
      if (box.pages.length > 1) {
        ctx.font = font(9);
        ctx.textAlign = 'right';
        const pxp = box.info && side === 'right' ? px - 26 : BOX.x + BOX.w - 30;
        textShadow(ctx, (box.page + 1) + '/' + box.pages.length, pxp, by + BOX.h - 19, 'rgba(255,230,170,0.7)');
      }
      ctx.restore();
    };

    const drawChoice = function (ctx) {
      const c = r.choice;
      ctx.save();
      ctx.font = font(13);
      let maxW = 80;
      const labels = c.opts.map(function (o) { return formatText(tr(o.text)); });
      for (const l of labels) maxW = Math.max(maxW, ctx.measureText(l).width);
      const w = Math.min(380, Math.ceil(maxW) + 46);
      const h = labels.length * 22 + 16;
      const x = Math.round((W - w) / 2);
      const k = easeBack(Math.min(1, c.t / 0.22));
      const y = Math.round((r.box ? BOX.y - h - 18 : (H - h) / 2) + (1 - k) * 10);
      ctx.globalAlpha = Math.min(1, c.t / 0.15);
      drawBox(ctx, x, y, w, h, { accent: '#ffd36a' });
      ctx.textBaseline = 'middle';
      for (let i = 0; i < labels.length; i++) {
        const ly = y + 8 + i * 22 + 11;
        const sel = i === c.idx;
        if (sel) {
          const g = ctx.createLinearGradient(x + 6, 0, x + w - 6, 0);
          g.addColorStop(0, 'rgba(255,211,106,0.32)');
          g.addColorStop(1, 'rgba(255,211,106,0)');
          ctx.fillStyle = g;
          ctx.fillRect(x + 6, ly - 10, w - 12, 20);
          const cx = x + 14 + Math.round(Math.sin(r.t * 8) * 2);
          ctx.fillStyle = '#ffd36a';
          ctx.beginPath();
          ctx.moveTo(cx, ly - 5);
          ctx.lineTo(cx + 7, ly);
          ctx.lineTo(cx, ly + 5);
          ctx.closePath();
          ctx.fill();
        }
        ctx.textAlign = 'left';
        textShadow(ctx, labels[i], x + 28, ly + 1, sel ? '#fff4cf' : '#b9b4d6');
      }
      ctx.restore();
    };

    const drawNarr = function (ctx) {
      const n = r.narr;
      ctx.save();
      const fin = Math.min(1, n.t / 0.8);
      const fout = n.out > 0 ? 1 - Math.min(1, n.out / 0.35) : 1;
      ctx.globalAlpha = 0.55 * r.bars;
      ctx.fillStyle = '#05030c';
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = fin * fout;
      ctx.font = font(15);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lh = 24;
      const y0 = H / 2 - (n.lines.length - 1) * lh / 2 - Math.round((1 - fin) * 6);
      for (let i = 0; i < n.lines.length; i++) {
        const la = Math.max(0, Math.min(1, n.t * 1.6 - i * 0.25));
        ctx.globalAlpha = la * fout;
        ctx.shadowColor = 'rgba(120,220,255,0.6)';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#f3ecda';
        ctx.fillText(n.lines[i], W / 2, y0 + i * lh);
      }
      ctx.shadowBlur = 0;
      if (n.t > 0.9 && !n.out) {
        ctx.globalAlpha = 0.5 + Math.sin(r.t * 4) * 0.4;
        ctx.font = font(10);
        ctx.fillStyle = '#ffd36a';
        ctx.fillText('\u25C6', W / 2, H - 52 + Math.round(Math.sin(r.t * 3) * 2));
      }
      ctx.restore();
    };

    r.draw = function (ctx) {
      if (r.narr) drawNarr(ctx);
      if (r.bars > 0.001) {
        const bh = Math.round(46 * ease(r.bars));
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, W, bh);
        ctx.fillRect(0, H - bh, W, bh);
        ctx.fillStyle = 'rgba(255,210,120,0.25)';
        ctx.fillRect(0, bh, W, 1);
        ctx.fillRect(0, H - bh - 1, W, 1);
      }
      if (r.box) drawDialog(ctx);
      if (r.choice) drawChoice(ctx);
    };

    return r;
  };

  G.Script = {
    depth: 0,
    run: function (script, onDone) {
      const cmds = resolveScript(script);
      if (!cmds.length) {
        if (typeof onDone === 'function') onDone();
        return null;
      }
      const r = Runner(cmds, onDone);
      G.Engine.push(r);
      return r;
    },
    running: function () {
      return G.Script.depth > 0;
    },
    evalCond: evalCond,
    resolve: resolveScript
  };

  const TUT_ICONS = { move: '\u2725', talk: '\u2709', dialog: '\u2709', battle: '\u2694', menu: '\u2630', skills: '\u2726', shop: '\u2696', fasttravel: '\u2708', items: '\u2697' };

  G.Tutorial = {
    isDone: function (id) {
      return !!(G.state && G.state.tutorialDone && G.state.tutorialDone[id]);
    },
    show: function (id, onDone) {
      const done = function () {
        if (typeof onDone === 'function') onDone();
      };
      if (!G.state || !G.Engine) {
        done();
        return false;
      }
      G.state.tutorialDone = G.state.tutorialDone || {};
      if (G.state.tutorialDone[id]) {
        done();
        return false;
      }
      const tKey = 'tut_' + id + '_title';
      const xKey = 'tut_' + id + '_text';
      const title = G.t ? G.t(tKey) : tKey;
      const text = G.t ? G.t(xKey) : xKey;
      if (!title || title === tKey || !text || text === xKey) {
        done();
        return false;
      }
      G.state.tutorialDone[id] = true;
      G.Engine.push(TutorialScene(id, title, text, done));
      sfx('buff');
      return true;
    }
  };

  const TutorialScene = function (id, title, text, onDone) {
    const s = { name: 'Tutorial', opaque: false, t: 0, out: 0 };
    const ctx0 = getMeasure();
    ctx0.font = font(13);
    const lines = wrap(ctx0, text, 340);
    const w = 400;
    const h = 74 + lines.length * 19;
    s.update = function (dt) {
      s.t += dt;
      if (s.out > 0) {
        s.out += dt;
        if (s.out > 0.25) {
          G.Engine.pop();
          onDone();
        }
        return;
      }
      if (s.t > 0.45 && (G.Input.pressed('confirm') || G.Input.pressed('cancel'))) {
        s.out = 0.0001;
        sfx('confirm');
      }
    };
    s.draw = function (ctx) {
      const kin = easeBack(Math.min(1, s.t / 0.35));
      const kout = s.out > 0 ? 1 - Math.min(1, s.out / 0.25) : 1;
      ctx.save();
      ctx.globalAlpha = 0.5 * Math.min(1, s.t / 0.25) * kout;
      ctx.fillStyle = '#04020c';
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = Math.min(1, s.t / 0.2) * kout;
      const x = Math.round((W - w) / 2);
      const y = Math.round((H - h) / 2 + (1 - kin) * 24 - (1 - kout) * 10);
      drawBox(ctx, x, y, w, h, { accent: '#5ef0d8' });
      const g = ctx.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, 'rgba(94,240,216,0)');
      g.addColorStop(0.5, 'rgba(94,240,216,0.22)');
      g.addColorStop(1, 'rgba(94,240,216,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x + 4, y + 8, w - 8, 28);
      const cx = x + 30;
      const cy = y + 22;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#1a1438';
      ctx.fillRect(-11, -11, 22, 22);
      ctx.strokeStyle = '#ffd36a';
      ctx.lineWidth = 2;
      ctx.strokeRect(-11, -11, 22, 22);
      ctx.restore();
      ctx.font = font(13);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      textShadow(ctx, TUT_ICONS[id] || '\u2605', cx, cy + 1, '#5ef0d8');
      ctx.textAlign = 'left';
      ctx.font = font(9);
      textShadow(ctx, tt('tutorial', 'Tutorial').toUpperCase(), x + 52, y + 15, '#5ef0d8');
      ctx.font = font(15);
      textShadow(ctx, title, x + 52, y + 29, '#ffe7a6');
      ctx.fillStyle = 'rgba(255,211,106,0.35)';
      ctx.fillRect(x + 20, y + 44, w - 40, 1);
      ctx.font = font(13);
      ctx.textBaseline = 'top';
      for (let i = 0; i < lines.length; i++) textShadow(ctx, lines[i], x + 24, y + 54 + i * 19, '#f1ecdf');
      if (s.t > 0.45) {
        ctx.textAlign = 'right';
        ctx.font = font(10);
        ctx.globalAlpha *= 0.6 + Math.sin(s.t * 5) * 0.35;
        textShadow(ctx, tt('tut_continue', 'Z / Enter \u25B6'), x + w - 16, y + h - 18, '#ffd36a');
      }
      ctx.restore();
    };
    return s;
  };
})();
