(function () {
  const G = window.G = window.G || {};
  G.Scenes = G.Scenes || {};

  const W = 640;
  const H = 360;
  const TAU = Math.PI * 2;

  const L5 = function (pt, en, it, es, ja) {
    return { pt: pt, en: en, it: it, es: es, ja: ja };
  };

  const STR = {
    cmd_attack: L5('Atacar', 'Attack', 'Attacca', 'Atacar', 'こうげき'),
    cmd_skills: L5('Habilidades', 'Skills', 'Abilità', 'Habilidades', 'スキル'),
    cmd_items: L5('Itens', 'Items', 'Oggetti', 'Objetos', 'アイテム'),
    cmd_guard: L5('Defender', 'Guard', 'Difendi', 'Defender', 'ぼうぎょ'),
    cmd_swap: L5('Trocar', 'Swap', 'Cambia', 'Cambiar', 'こうたい'),
    cmd_flee: L5('Fugir', 'Flee', 'Fuggi', 'Huir', 'にげる'),
    order: L5('Ordem', 'Order', 'Turni', 'Turnos', '行動順'),
    turn_of: L5('Vez de {name}', "{name}'s turn", 'Turno di {name}', 'Turno de {name}', '{name}のターン'),
    no_skills: L5('Nenhuma habilidade aprendida', 'No skills learned', 'Nessuna abilità appresa', 'Ninguna habilidad aprendida', '習得スキルなし'),
    no_items: L5('Nenhum item de batalha', 'No battle items', 'Nessun oggetto da battaglia', 'Sin objetos de batalla', '戦闘用アイテムがない'),
    no_reserve: L5('Ninguém na reserva', 'No one in reserve', 'Nessuno in riserva', 'Nadie en reserva', '控えがいない'),
    not_enough: L5('Recursos insuficientes', 'Not enough resources', 'Risorse insufficienti', 'Recursos insuficientes', 'コストが足りない'),
    cant_flee: L5('Não há como fugir!', 'There is no escape!', 'Impossibile fuggire!', '¡No hay escapatoria!', '逃げられない！'),
    flee_ok: L5('Fugiu com sucesso!', 'Got away safely!', 'Fuga riuscita!', '¡Huida exitosa!', 'うまく逃げきれた！'),
    flee_fail: L5('A fuga falhou!', "Couldn't escape!", 'Fuga fallita!', '¡La huida falló!', '逃げられなかった！'),
    guarding: L5('{name} se defende', '{name} guards', '{name} si difende', '{name} se defiende', '{name}は身を守っている'),
    stunned: L5('{name} está atordoado!', '{name} is stunned!', '{name} è stordito!', '¡{name} está aturdido!', '{name}は動けない！'),
    swap_in: L5('{name} entra na luta!', '{name} joins the fight!', '{name} entra in battaglia!', '¡{name} entra en combate!', '{name}が戦いに加わった！'),
    crit: L5('CRÍTICO!', 'CRITICAL!', 'CRITICO!', '¡CRÍTICO!', 'クリティカル！'),
    weak: L5('FRAQUEZA!', 'WEAK!', 'DEBOLE!', '¡DEBILIDAD!', '弱点！'),
    resist: L5('RESISTE', 'RESIST', 'RESISTE', 'RESISTE', '耐性'),
    revived: L5('REVIVEU!', 'REVIVED!', 'RIANIMATO!', '¡REVIVIDO!', '復活！'),
    cleansed: L5('PURIFICADO', 'CLEANSED', 'PURIFICATO', 'PURIFICADO', '浄化'),
    regen: L5('REGEN', 'REGEN', 'RIGEN', 'REGEN', 'リジェネ'),
    dot: L5('VENENO', 'POISON', 'VELENO', 'VENENO', '毒'),
    stun: L5('ATORDOADO', 'STUNNED', 'STORDITO', 'ATURDIDO', 'スタン'),
    taunt: L5('PROVOCAÇÃO', 'TAUNT', 'PROVOCAZIONE', 'PROVOCACIÓN', '挑発'),
    immune: L5('RESISTIU', 'RESISTED', 'RESISTITO', 'RESISTIÓ', '無効'),
    guard_tag: L5('DEFESA', 'GUARD', 'DIFESA', 'DEFENSA', '防御'),
    ko: L5('NOCAUTE', 'K.O.', 'K.O.', 'K.O.', '戦闘不能'),
    all_enemies: L5('Todos os inimigos', 'All enemies', 'Tutti i nemici', 'Todos los enemigos', '敵全体'),
    all_allies: L5('Todo o grupo', 'Whole party', 'Tutto il gruppo', 'Todo el grupo', '味方全体'),
    self: L5('Si mesmo', 'Self', 'Se stesso', 'Uno mismo', '自分'),
    one_enemy: L5('Um inimigo', 'One enemy', 'Un nemico', 'Un enemigo', '敵単体'),
    one_ally: L5('Um aliado', 'One ally', 'Un alleato', 'Un aliado', '味方単体'),
    victory: L5('VITÓRIA!', 'VICTORY!', 'VITTORIA!', '¡VICTORIA!', '勝利！'),
    defeat: L5('DERROTA', 'DEFEAT', 'SCONFITTA', 'DERROTA', '敗北'),
    defeat_sub: L5('A aurora se apaga...', 'The aurora fades...', "L'aurora si spegne...", 'La aurora se apaga...', 'オーロラが消えていく…'),
    level_up: L5('SUBIU DE NÍVEL!', 'LEVEL UP!', 'LIVELLO SU!', '¡SUBE DE NIVEL!', 'レベルアップ！'),
    new_skill: L5('Nova habilidade: {name}', 'New skill: {name}', 'Nuova abilità: {name}', 'Nueva habilidad: {name}', '新スキル：{name}'),
    points_gain: L5('+{a} atributo  +{s} habilidade', '+{a} stat  +{s} skill pts', '+{a} stat  +{s} abilità', '+{a} atributo  +{s} habilidad', 'ステP+{a}  スキルP+{s}'),
    exp: L5('EXP', 'EXP', 'EXP', 'EXP', 'EXP'),
    gold: L5('Ouro', 'Gold', 'Oro', 'Oro', 'ゴールド'),
    drops: L5('Espólios', 'Spoils', 'Bottino', 'Botín', '戦利品'),
    none: L5('Nenhum', 'None', 'Nessuno', 'Ninguno', 'なし'),
    bonus: L5('Bônus de batalha', 'Battle bonus', 'Bonus battaglia', 'Bonificación', '戦闘ボーナス'),
    bonus_gold: L5('Ouro +{p}%', 'Gold +{p}%', 'Oro +{p}%', 'Oro +{p}%', 'ゴールド+{p}%'),
    bonus_xp: L5('EXP +{p}%', 'EXP +{p}%', 'EXP +{p}%', 'EXP +{p}%', 'EXP+{p}%'),
    bonus_skill: L5('Pts. habilidade +{n}', 'Skill pts +{n}', 'Punti abilità +{n}', 'Pts. habilidad +{n}', 'スキルP+{n}'),
    bonus_stat: L5('Pts. atributo +{n}', 'Stat pts +{n}', 'Punti stat +{n}', 'Pts. atributo +{n}', 'ステータスP+{n}'),
    continue: L5('Continuar', 'Continue', 'Continua', 'Continuar', '次へ'),
    retry: L5('Tentar novamente', 'Retry battle', 'Riprova la battaglia', 'Reintentar combate', 'もう一度戦う'),
    load_save: L5('Carregar último save', 'Load last save', 'Carica ultimo salvataggio', 'Cargar última partida', '最後のセーブから'),
    to_title: L5('Voltar ao título', 'Return to title', 'Torna al titolo', 'Volver al título', 'タイトルへ'),
    boss: L5('CHEFE', 'BOSS', 'BOSS', 'JEFE', 'ボス'),
    appears: L5('{name} apareceu!', '{name} appears!', 'Appare {name}!', '¡Aparece {name}!', '{name}が現れた！'),
    enemies_appear: L5('Inimigos à vista!', 'Enemies approach!', 'Nemici in vista!', '¡Enemigos a la vista!', '敵が現れた！'),
    weak_to: L5('Fraco', 'Weak', 'Debole', 'Débil', '弱点'),
    resists: L5('Resiste', 'Resists', 'Resiste', 'Resiste', '耐性'),
    lv: L5('Nv', 'Lv', 'Lv', 'Nv', 'Lv'),
    reserve: L5('Reserva', 'Reserve', 'Riserva', 'Reserva', '控え'),
    confirm_hint: L5('Z confirmar · X voltar', 'Z confirm · X back', 'Z conferma · X indietro', 'Z confirmar · X volver', 'Z 決定 · X 戻る'),
    target_hint: L5('Escolha o alvo', 'Choose a target', 'Scegli il bersaglio', 'Elige objetivo', '対象を選択'),
    sp_gain: L5('+{n} SP', '+{n} SP', '+{n} SP', '+{n} SP', 'SP+{n}'),
    ends: L5('fim', 'ends', 'fine', 'fin', '終了')
  };

  const interpolate = function (s, params) {
    if (!params) return s;
    let out = String(s);
    Object.keys(params).forEach(function (k) {
      out = out.split('{' + k + '}').join(params[k]);
    });
    return out;
  };

  const T = function (key, params) {
    const k = 'battle_' + key;
    let s = typeof G.t === 'function' ? G.t(k, params) : k;
    if (!s || s === k || (STR[key] && /\{\w+\}/.test(s))) {
      const e = STR[key];
      if (!e) return key;
      if (typeof G.tr === 'function') return G.tr(e, params);
      return interpolate(e.pt, params);
    }
    return s;
  };

  const tk = function (key, fallback, params) {
    if (typeof G.t !== 'function') return fallback;
    const s = G.t(key, params);
    return !s || s === key ? fallback : s;
  };

  const tr = function (v, fallback) {
    if (v === undefined || v === null || v === '') return fallback || '';
    if (typeof v === 'string') return v;
    if (typeof G.tr === 'function') return G.tr(v);
    return v.pt || v.en || fallback || '';
  };

  const clamp = function (v, a, b) {
    return v < a ? a : v > b ? b : v;
  };

  const lerp = function (a, b, t) {
    return a + (b - a) * t;
  };

  const ease = {
    linear: function (t) { return t; },
    outQuad: function (t) { return 1 - (1 - t) * (1 - t); },
    inQuad: function (t) { return t * t; },
    inOut: function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
    outBack: function (t) {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    outCubic: function (t) { return 1 - Math.pow(1 - t, 3); }
  };

  const ELEMENT_COLORS = {
    none: '#ffffff', fire: '#ff7a2f', ice: '#8fe3ff', thunder: '#ffe14a', holy: '#fff1a8',
    dark: '#b06bff', wind: '#7dffb0', poison: '#a6e34a', heal: '#7bff9a', buff: '#ffd36b',
    debuff: '#d35cff', shield: '#6fc3ff', physical: '#ffffff'
  };

  const STAT_COLORS = {
    atk: '#ff6b4a', mag: '#b48cff', def: '#6f9fe0', res: '#4fd1c5', spd: '#ffe066', crit: '#ff7ad9',
    hp: '#7be38a', mp: '#5aa9ff', sp: '#a6ef6c', regen: '#7be38a', dot: '#a6e34a', stun: '#ffe14a',
    taunt: '#ff5a5a', guard: '#8fc8ff'
  };

  const STAT_SHORT = { atk: 'ATK', mag: 'MAG', def: 'DEF', res: 'RES', spd: 'SPD', crit: 'CRT', hp: 'HP', mp: 'MP', sp: 'SP' };

  const DEFAULT_WEAPON = { spellblade: 'sword', knight: 'sword', tank: 'shield', assassin: 'dagger', bruiser: 'axe', mage: 'staff', cleric: 'staff', ranger: 'bow', summoner: 'staff' };

  const BG_THEMES = {
    field: { sky: ['#1b1d4a', '#4b3f7a', '#f0a36b'], hill: '#2c4a4a', hill2: '#1f3534', ground: ['#3d6b3f', '#1d3524'], aurora: '#6ff7d8' },
    forest: { sky: ['#0f1a2e', '#24405a', '#6aa08a'], hill: '#163028', hill2: '#0f221d', ground: ['#2b4d2a', '#13251a'], aurora: '#9bffb3' },
    cave: { sky: ['#0b0a18', '#1d1838', '#3a2e5c'], hill: '#251f3c', hill2: '#17142a', ground: ['#3a3350', '#1a1628'], aurora: '#7fd4ff' },
    town: { sky: ['#1d1f4f', '#5b4a8a', '#ffb27a'], hill: '#3a3050', hill2: '#2a2238', ground: ['#6b5a48', '#3a2e26'], aurora: '#ffd38a' },
    snow: { sky: ['#1a2a52', '#5a7ab0', '#d8ecff'], hill: '#9fb6d8', hill2: '#7088b0', ground: ['#e6f0ff', '#9fb2d0'], aurora: '#b6fff2' },
    desert: { sky: ['#2a1d4a', '#a0507a', '#ffc27a'], hill: '#b0704a', hill2: '#7a4a38', ground: ['#e0b070', '#a0703a'], aurora: '#ffe38a' },
    castle: { sky: ['#150a1e', '#4a1a2e', '#a0403a'], hill: '#2e1a2a', hill2: '#1e1020', ground: ['#4a3a44', '#241a24'], aurora: '#ff8a6a' },
    ruins: { sky: ['#14183a', '#3e4a8a', '#b0a0e0'], hill: '#3a3a5a', hill2: '#26264a', ground: ['#6a6a7a', '#34344a'], aurora: '#e0c8ff' },
    void: { sky: ['#05030c', '#1a0a2e', '#4a1050'], hill: '#140820', hill2: '#0a0414', ground: ['#1e1030', '#0a0614'], aurora: '#ff5ad8' }
  };

  const safe = function (fn, fallback) {
    try {
      return fn();
    } catch (e) {
      return fallback;
    }
  };

  const sfx = function (name) {
    if (G.Audio && typeof G.Audio.sfx === 'function') safe(function () { G.Audio.sfx(name); });
  };

  const now = function () {
    return (G.Engine && typeof G.Engine.time === 'number') ? G.Engine.time : Date.now() / 1000;
  };

  const font = function (size, weight) {
    if (G.UI && typeof G.UI.font === 'function') return G.UI.font(size, weight);
    return (weight || 'bold') + ' ' + size + 'px "Trebuchet MS", "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif';
  };

  const text = function (ctx, str, x, y, o) {
    o = o || {};
    if (G.UI && typeof G.UI.text === 'function') {
      G.UI.text(ctx, str, x, y, o);
      return;
    }
    ctx.save();
    ctx.font = font(o.size || 12, o.weight);
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'top';
    ctx.fillStyle = '#000';
    ctx.fillText(String(str), x + 1, y + 1);
    ctx.fillStyle = o.color || '#fff';
    ctx.fillText(String(str), x, y);
    ctx.restore();
  };

  const measure = function (ctx, str, size, weight) {
    ctx.save();
    ctx.font = font(size || 12, weight);
    const w = ctx.measureText(String(str)).width;
    ctx.restore();
    return w;
  };

  const panel = function (ctx, x, y, w, h, o) {
    if (G.UI && typeof G.UI.panel === 'function') {
      G.UI.panel(ctx, x, y, w, h, o);
      return;
    }
    ctx.save();
    ctx.fillStyle = 'rgba(11,8,23,0.92)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#e8c06a';
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.restore();
  };

  const bar = function (ctx, x, y, w, h, value, max, color, o) {
    if (G.UI && typeof G.UI.bar === 'function') {
      G.UI.bar(ctx, x, y, w, h, value, max, color, o);
      return;
    }
    const cols = { hp: '#e0453a', mp: '#3f7ae0', sp: '#6fd04a', xp: '#e8c06a' };
    ctx.save();
    ctx.fillStyle = '#0b0817';
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = '#2c2347';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = cols[color] || color || '#4fd1c5';
    ctx.fillRect(x, y, Math.round(w * clamp(max > 0 ? value / max : 0, 0, 1)), h);
    ctx.restore();
  };

  const icon = function (ctx, name, color, x, y, scale) {
    if (G.UI && typeof G.UI.icon === 'function') {
      safe(function () { G.UI.icon(ctx, name, color, x, y, scale); });
      return;
    }
    ctx.save();
    ctx.fillStyle = color || '#ccc';
    ctx.fillRect(x + 3, y + 3, 10 * (scale || 1), 10 * (scale || 1));
    ctx.restore();
  };

  const tierColor = function (tier) {
    if (G.UI && typeof G.UI.tierColor === 'function') return G.UI.tierColor(tier);
    if (G.TIERS && G.TIERS[tier]) return G.TIERS[tier].color;
    return '#c8c8c8';
  };

  const outlinedText = function (ctx, str, x, y, size, fill, o) {
    o = o || {};
    ctx.save();
    ctx.font = font(size, o.weight);
    ctx.textAlign = o.align || 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = o.stroke || 3;
    ctx.strokeStyle = o.strokeColor || '#0b0817';
    ctx.strokeText(str, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(str, x, y);
    ctx.restore();
  };

  const makeCanvas = function (w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, w);
    c.height = Math.max(1, h);
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    return { canvas: c, ctx: x };
  };

  const silhouetteCache = new WeakMap();
  const silhouette = function (img, color) {
    let byColor = silhouetteCache.get(img);
    if (!byColor) {
      byColor = {};
      silhouetteCache.set(img, byColor);
    }
    if (byColor[color]) return byColor[color];
    const mc = makeCanvas(img.width, img.height);
    mc.ctx.drawImage(img, 0, 0);
    mc.ctx.globalCompositeOperation = 'source-atop';
    mc.ctx.fillStyle = color;
    mc.ctx.fillRect(0, 0, img.width, img.height);
    byColor[color] = mc.canvas;
    return mc.canvas;
  };

  const boundsCache = new WeakMap();
  const spriteBounds = function (img) {
    let b = boundsCache.get(img);
    if (b) return b;
    b = { top: 0, bottom: img.height, left: 0, right: img.width };
    safe(function () {
      const d = img.getContext('2d').getImageData(0, 0, img.width, img.height).data;
      let top = img.height;
      let bottom = 0;
      let left = img.width;
      let right = 0;
      for (let y = 0; y < img.height; y++) {
        for (let x = 0; x < img.width; x++) {
          if (d[(y * img.width + x) * 4 + 3] > 20) {
            if (y < top) top = y;
            if (y > bottom) bottom = y;
            if (x < left) left = x;
            if (x > right) right = x;
          }
        }
      }
      if (bottom >= top) b = { top: top, bottom: bottom + 1, left: left, right: right + 1 };
    });
    boundsCache.set(img, b);
    return b;
  };

  const fallbackSprites = {};
  const fallbackAlly = function (look, pose) {
    const key = 'a|' + [look.skin, look.hair, look.outfit, look.outfit2, pose].join('|');
    if (fallbackSprites[key]) return fallbackSprites[key];
    const mc = makeCanvas(48, 64);
    const c = mc.ctx;
    const lean = pose === 'attack' ? -4 : pose === 'hurt' ? 3 : 0;
    c.fillStyle = '#0b0817';
    c.fillRect(17 + lean, 28, 16, 24);
    c.fillStyle = look.outfit || '#3d5a99';
    c.fillRect(18 + lean, 29, 14, 22);
    c.fillStyle = look.outfit2 || '#2a3d66';
    c.fillRect(18 + lean, 44, 14, 7);
    c.fillRect(19, 51, 5, 11);
    c.fillRect(27, 51, 5, 11);
    c.fillStyle = '#0b0817';
    c.beginPath();
    c.arc(25 + lean, 20, 10, 0, TAU);
    c.fill();
    c.fillStyle = look.skin || '#f2c9a0';
    c.beginPath();
    c.arc(25 + lean, 20, 9, 0, TAU);
    c.fill();
    c.fillStyle = look.hair || '#6b4a2b';
    c.beginPath();
    c.arc(25 + lean, 17, 9, Math.PI, 0);
    c.fill();
    c.fillStyle = look.eyes || '#3b6fb6';
    c.fillRect(20 + lean, 20, 2, 3);
    c.fillStyle = '#c8c8d8';
    if (pose === 'attack') c.fillRect(4, 30, 16, 3);
    else c.fillRect(12, 26, 3, 20);
    fallbackSprites[key] = mc.canvas;
    return mc.canvas;
  };

  const fallbackEnemy = function (sp, pose) {
    const type = sp.type || 'slime';
    const col = (sp.colors && sp.colors[0]) || '#7ac36a';
    const col2 = (sp.colors && sp.colors[1]) || '#3a6a3a';
    const size = sp.size || 1;
    const key = 'e|' + type + '|' + col + '|' + col2 + '|' + size + '|' + pose;
    if (fallbackSprites[key]) return fallbackSprites[key];
    const w = Math.round(56 * size);
    const h = Math.round(56 * size);
    const mc = makeCanvas(w, h);
    const c = mc.ctx;
    c.save();
    c.scale(size, size);
    const blob = function (x, y, rx, ry, color) {
      c.fillStyle = '#0b0817';
      c.beginPath();
      c.ellipse(x, y, rx + 1, ry + 1, 0, 0, TAU);
      c.fill();
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, TAU);
      c.fill();
    };
    if (type === 'slime') {
      blob(28, 42, 20, 14, col);
      blob(24, 36, 6, 3, '#ffffff55');
    } else if (type === 'wolf' || type === 'beast') {
      blob(26, 40, 17, 9, col);
      blob(42, 32, 8, 7, col);
      c.fillStyle = col2;
      c.fillRect(14, 46, 4, 9);
      c.fillRect(32, 46, 4, 9);
      c.beginPath();
      c.moveTo(40, 26);
      c.lineTo(42, 18);
      c.lineTo(45, 26);
      c.fill();
    } else if (type === 'bat') {
      c.fillStyle = col2;
      c.beginPath();
      c.moveTo(28, 26);
      c.lineTo(4, 14);
      c.lineTo(10, 30);
      c.lineTo(28, 34);
      c.lineTo(46, 30);
      c.lineTo(52, 14);
      c.fill();
      blob(28, 28, 8, 8, col);
    } else if (type === 'golem') {
      c.fillStyle = '#0b0817';
      c.fillRect(11, 15, 34, 41);
      c.fillStyle = col;
      c.fillRect(12, 16, 32, 22);
      c.fillStyle = col2;
      c.fillRect(14, 38, 10, 17);
      c.fillRect(32, 38, 10, 17);
    } else {
      blob(28, 38, 13, 17, col);
      blob(28, 16, 9, 9, col2);
    }
    c.fillStyle = '#ffeb6b';
    c.fillRect(type === 'wolf' || type === 'beast' ? 44 : 31, type === 'slime' ? 40 : type === 'wolf' || type === 'beast' ? 30 : type === 'golem' ? 24 : 15, 3, 3);
    c.restore();
    fallbackSprites[key] = mc.canvas;
    return mc.canvas;
  };

  const bgCache = {};
  const drawFallbackBg = function (ctx, name, t) {
    const th = BG_THEMES[name] || BG_THEMES.field;
    if (!bgCache[name]) {
      const mc = makeCanvas(W, H);
      const c = mc.ctx;
      const g = c.createLinearGradient(0, 0, 0, 200);
      g.addColorStop(0, th.sky[0]);
      g.addColorStop(0.6, th.sky[1]);
      g.addColorStop(1, th.sky[2]);
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) {
        c.globalAlpha = 0.3 + ((i * 37) % 10) / 14;
        c.fillStyle = '#ffffff';
        c.fillRect((i * 97) % W, (i * 53) % 110, 1, 1);
      }
      c.globalAlpha = 1;
      const ridge = function (base, amp, freq, color, seed) {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(0, H);
        for (let x = 0; x <= W; x += 4) {
          const y = base - Math.abs(Math.sin(x * freq + seed)) * amp - Math.sin(x * freq * 2.7 + seed * 2) * amp * 0.3;
          c.lineTo(x, y);
        }
        c.lineTo(W, H);
        c.fill();
      };
      ridge(170, 50, 0.012, th.hill2, 1.3);
      ridge(190, 30, 0.02, th.hill, 4.1);
      const gg = c.createLinearGradient(0, 180, 0, H);
      gg.addColorStop(0, th.ground[0]);
      gg.addColorStop(1, th.ground[1]);
      c.fillStyle = gg;
      c.fillRect(0, 186, W, H - 186);
      c.globalAlpha = 0.18;
      c.strokeStyle = '#000';
      for (let i = -12; i <= 12; i++) {
        c.beginPath();
        c.moveTo(W / 2 + i * 20, 186);
        c.lineTo(W / 2 + i * 110, H);
        c.stroke();
      }
      for (let y = 196; y < H; y += Math.max(6, (y - 180) * 0.35)) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(W, y);
        c.stroke();
      }
      c.globalAlpha = 1;
      bgCache[name] = mc.canvas;
    }
    ctx.drawImage(bgCache[name], 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      ctx.globalAlpha = 0.08 + k * 0.03;
      ctx.fillStyle = th.aurora;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 8) {
        const y = 40 + k * 14 + Math.sin(x * 0.012 + t * 0.6 + k) * 16 + Math.sin(x * 0.03 - t * 0.4) * 6;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let x = W; x >= 0; x -= 8) {
        const y = 70 + k * 14 + Math.sin(x * 0.012 + t * 0.6 + k) * 16 + Math.sin(x * 0.02 + t * 0.3) * 10;
        ctx.lineTo(x, y);
      }
      ctx.fill();
    }
    ctx.restore();
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const px = (i * 71 + t * (8 + (i % 4) * 4)) % W;
      const py = 120 + ((i * 41) % 120) + Math.sin(t * 1.3 + i) * 8;
      ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t * 2 + i);
      ctx.fillStyle = name === 'snow' ? '#ffffff' : th.aurora;
      ctx.fillRect(Math.round(px), Math.round(py), name === 'snow' ? 2 : 1, name === 'snow' ? 2 : 1);
    }
    ctx.restore();
  };

  const drawBackground = function (ctx, name, t) {
    const A = G.Art;
    if (A && typeof A.battleBg === 'function') {
      const ok = safe(function () {
        if (A.battleBg.length >= 5) {
          A.battleBg(ctx, name, W, H, t);
          return true;
        }
        const r = A.battleBg(name, W, H, t);
        if (r && r.width) {
          ctx.drawImage(r, 0, 0, W, H);
          return true;
        }
        return false;
      }, false);
      if (ok) return;
    }
    drawFallbackBg(ctx, name, t);
  };

  G.Scenes.Battle = function (opts) {
    opts = opts || {};
    const C = G.Combat;
    const scene = { name: 'Battle', opaque: true };
    if (!C) {
      scene.update = function () {
        if (G.Engine.top() === scene) G.Engine.pop();
        if (typeof opts.onWin === 'function') opts.onWin();
      };
      scene.draw = function (ctx) {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, W, H);
      };
      return scene;
    }

    const bgName = BG_THEMES[opts.bg] || (G.Art && G.Art.battleBg) ? (opts.bg || 'field') : 'field';
    const canFlee = opts.canFlee !== undefined ? !!opts.canFlee : !opts.boss;
    const s = {
      t: 0,
      allies: [],
      enemies: [],
      fallen: [],
      bonus: { gold: 0, xp: 0, skillPts: 0, statPts: 0 },
      popups: [],
      effects: [],
      particles: [],
      tweens: [],
      banner: null,
      bossLine: null,
      menu: null,
      chosen: null,
      current: null,
      screen: null,
      lastTarget: null,
      flashScreen: 0,
      flashColor: '#fff',
      darken: 0,
      ended: false,
      runner: { co: null, wait: 0, cond: null }
    };

    const snapshot = (function () {
      const st = G.state || {};
      const mem = {};
      Object.keys(st.members || {}).forEach(function (id) {
        const m = st.members[id];
        mem[id] = { hp: m.hp, mp: m.mp, sp: m.sp };
      });
      return { members: mem, inventory: Object.assign({}, st.inventory || {}), gold: st.gold };
    })();

    const allUnits = function () {
      return s.allies.concat(s.enemies);
    };

    const buildUnits = function () {
      const st = G.state || {};
      const ids = (st.party || []).slice(0, 4);
      ids.forEach(function (id, i) {
        const u = safe(function () { return C.makeAlly(id, i); }, null);
        if (u) s.allies.push(u);
      });
      const counts = {};
      (opts.enemies || []).forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
      const seen = {};
      (opts.enemies || []).slice(0, 6).forEach(function (id, i) {
        const u = C.makeEnemy(id, i);
        if (counts[id] > 1) {
          seen[id] = (seen[id] || 0) + 1;
          u.name = u.name + ' ' + String.fromCharCode(64 + seen[id]);
        }
        s.enemies.push(u);
      });
      if (!s.enemies.length) s.enemies.push(C.makeEnemy('slime', 0));
      C.initTimes(allUnits());
      layout();
    };

    const ALLY_SLOTS = [[506, 176], [552, 204], [500, 234], [548, 262]];
    const ENEMY_SLOTS = {
      1: [[150, 222]],
      2: [[178, 188], [112, 238]],
      3: [[176, 176], [96, 206], [176, 250]],
      4: [[186, 174], [104, 192], [190, 246], [98, 262]],
      5: [[196, 172], [116, 180], [196, 246], [84, 226], [140, 262]],
      6: [[204, 168], [124, 172], [56, 200], [204, 246], [132, 256], [60, 264]]
    };

    const layout = function () {
      s.allies.forEach(function (u, i) {
        const p = ALLY_SLOTS[i] || ALLY_SLOTS[0];
        u.home = { x: p[0], y: p[1] };
        u.slot = i;
      });
      const n = s.enemies.length;
      const bossIdx = s.enemies.findIndex(function (u) { return u.boss; });
      if (bossIdx >= 0) {
        const others = s.enemies.filter(function (u, i) { return i !== bossIdx; });
        s.enemies[bossIdx].home = { x: n > 1 ? 120 : 150, y: 236 };
        const spots = [[236, 180], [236, 262], [60, 180], [60, 270], [200, 220]];
        others.forEach(function (u, i) {
          const p = spots[i] || spots[0];
          u.home = { x: p[0], y: p[1] };
        });
      } else {
        const slots = ENEMY_SLOTS[n] || ENEMY_SLOTS[6];
        s.enemies.forEach(function (u, i) {
          const p = slots[i] || slots[0];
          u.home = { x: p[0], y: p[1] };
        });
      }
    };

    const reserveMembers = function () {
      const st = G.state || {};
      const active = s.allies.map(function (u) { return u.memberId; });
      return (st.roster || []).filter(function (id) {
        if (active.indexOf(id) >= 0) return false;
        const m = st.members && st.members[id];
        return m && (m.hp === undefined || m.hp > 0);
      });
    };

    const allyLook = function (u) {
      if (!u.drawLook) {
        const w = u.wtype || DEFAULT_WEAPON[u.classId] || 'sword';
        u.drawLook = Object.assign({}, u.look || {}, { weapon: w });
      }
      return u.drawLook;
    };

    const poseOf = function (u) {
      if (u.side === 'ally' && !u.alive) return 'dead';
      let pose = u.pose || 'idle';
      if (pose === 'idle') {
        if (u.hurtT > 0) pose = 'hurt';
        else if (u.guard) pose = 'guard';
        else if (s.screen === 'victory' && u.side === 'ally') pose = 'victory';
      }
      return pose;
    };

    const frameOf = function (u, pose) {
      if (pose === 'attack') return u.frame | 0;
      if (pose === 'cast') return Math.floor(s.t * 8) % 2;
      if (pose === 'victory') return Math.floor(s.t * 3) % 2;
      return Math.floor(s.t * 2.2 + u.seed) % 2;
    };

    const spriteOf = function (u) {
      const pose = poseOf(u);
      const frame = frameOf(u, pose);
      const A = G.Art;
      let img = null;
      if (u.side === 'ally') {
        if (A && typeof A.battler === 'function') img = safe(function () { return A.battler(allyLook(u), { pose: pose, frame: frame }); }, null);
        if (!img || !img.width) img = fallbackAlly(allyLook(u), pose);
      } else {
        const sp = u.sprite || { type: 'slime' };
        if (A && typeof A.enemy === 'function') img = safe(function () { return A.enemy(sp, { pose: pose === 'dead' ? 'hurt' : pose, frame: frame }); }, null);
        if ((!img || !img.width) && A && typeof A.battler === 'function' && typeof A.enemy === 'function') img = safe(function () { return A.battler(sp, { pose: pose, frame: frame }); }, null);
        if (!img || !img.width) img = fallbackEnemy(sp, pose);
      }
      return img;
    };

    const metrics = function (u) {
      const img = spriteOf(u);
      const b = spriteBounds(img);
      const scale = u.drawScale || 1;
      const feetX = u.home.x + u.ox;
      const feetY = u.home.y + u.oy - u.hop;
      const bottomPad = (img.height - b.bottom) * scale;
      const top = feetY + bottomPad - (b.bottom - b.top) * scale;
      return { img: img, b: b, scale: scale, x: feetX, feetY: feetY, top: top, h: (b.bottom - b.top) * scale, w: (b.right - b.left) * scale, cy: (top + feetY) / 2 };
    };

    const center = function (u) {
      const m = metrics(u);
      return { x: m.x, y: m.cy, top: m.top, feet: m.feetY, h: m.h, w: m.w };
    };

    const homeCenter = function (u) {
      const img = spriteOf(u);
      const b = spriteBounds(img);
      const h = (b.bottom - b.top) * (u.drawScale || 1);
      return { x: u.home.x, y: u.home.y - h / 2, top: u.home.y - h, h: h };
    };

    const facing = function (u) {
      return u.side === 'ally' ? -1 : 1;
    };

    const popup = function (u, str, color, o) {
      o = o || {};
      const c = u ? center(u) : { x: o.x || W / 2, top: o.y || H / 2 };
      const stack = s.popups.filter(function (p) { return p.unit === u && u && p.t < 0.45; }).length;
      s.popups.push({
        unit: u,
        x: c.x + (o.dx || 0),
        y: c.top - 6 - stack * 14 + (o.dy || 0),
        text: str,
        color: color,
        size: o.size || 14,
        sub: o.sub || null,
        subColor: o.subColor || '#ffe38a',
        crit: !!o.crit,
        t: 0,
        life: o.life || 1.15,
        delay: o.delay || 0
      });
    };

    const tween = function (u, ox, oy, dur, ez, arc) {
      s.tweens = s.tweens.filter(function (tw) { return tw.u !== u; });
      s.tweens.push({ u: u, fx: u.ox, fy: u.oy, tx: ox, ty: oy, dur: Math.max(0.01, dur), t: 0, ease: ez || ease.outQuad, arc: arc || 0 });
      return dur;
    };

    const effect = function (type, x, y, o) {
      const e = Object.assign({ type: type, x: x, y: y, t: 0, life: 0.6 }, o || {});
      s.effects.push(e);
      return e;
    };

    const particles = function (x, y, n, o) {
      o = o || {};
      for (let i = 0; i < n; i++) {
        const a = o.angle !== undefined ? o.angle + (Math.random() - 0.5) * (o.spread || TAU) : Math.random() * TAU;
        const sp = (o.speed || 60) * (0.4 + Math.random() * 0.8);
        s.particles.push({
          x: x + (Math.random() - 0.5) * (o.jitter || 6),
          y: y + (Math.random() - 0.5) * (o.jitter || 6),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp + (o.vy || 0),
          g: o.gravity !== undefined ? o.gravity : 120,
          life: (o.life || 0.6) * (0.6 + Math.random() * 0.6),
          t: 0,
          color: Array.isArray(o.color) ? o.color[i % o.color.length] : (o.color || '#fff'),
          size: o.size || 2,
          shape: o.shape || 'square',
          drag: o.drag || 0
        });
      }
    };

    const fxSpawn = function (type, x, y, o) {
      if (G.FX && typeof G.FX.spawn === 'function') {
        const r = safe(function () { G.FX.spawn(type, x, y, o || {}); return true; }, false);
        if (r) return true;
      }
      return false;
    };

    const shake = function (i, d) {
      if (G.Engine && typeof G.Engine.shake === 'function') safe(function () { G.Engine.shake(i, d); });
    };

    const showBanner = function (str, color, o) {
      o = o || {};
      s.banner = { text: str, color: color || '#ffe9a8', t: 0, life: o.life || 1.3, icon: o.icon || null, iconColor: o.iconColor || null, big: !!o.big };
    };

    const impactFx = function (kind, x, y, o) {
      o = o || {};
      const col = ELEMENT_COLORS[kind] || '#fff';
      if (kind === 'slash' || kind === 'swoop' || kind === 'bite') {
        effect('slash', x, y, { life: 0.28, dir: o.dir || -1, color: kind === 'bite' ? '#ffd0d0' : '#ffffff', claws: kind === 'bite' });
        particles(x, y, 8, { color: ['#fff', '#ffe9a8'], speed: 90, life: 0.35, gravity: 60 });
      } else if (kind === 'thrust') {
        effect('thrust', x, y, { life: 0.22, dir: o.dir || -1 });
        particles(x, y, 6, { color: '#fff', speed: 80, life: 0.3, angle: o.dir > 0 ? 0 : Math.PI, spread: 1.2 });
      } else if (kind === 'heavy' || kind === 'slam') {
        effect('slash', x, y, { life: 0.32, dir: o.dir || -1, color: '#fff3c8', width: 6, big: true });
        effect('ring', x, y + 10, { life: 0.45, color: '#ffe9a8', r: 34 });
        particles(x, y + 14, 14, { color: ['#c8b89a', '#8a7a66'], speed: 90, life: 0.6, angle: -Math.PI / 2, spread: 2.4 });
      } else if (kind === 'fire') {
        effect('burst', x, y, { life: 0.5, color: '#ff7a2f', color2: '#ffe14a', r: 28 });
        particles(x, y, 22, { color: ['#ffe14a', '#ff9a3a', '#ff4a2a'], speed: 70, life: 0.7, gravity: -90, size: 3 });
      } else if (kind === 'ice') {
        effect('shards', x, y, { life: 0.6, color: '#bff4ff' });
        particles(x, y, 16, { color: ['#ffffff', '#8fe3ff', '#5ab0ff'], speed: 110, life: 0.5, gravity: 80, shape: 'diamond', size: 3 });
      } else if (kind === 'thunder') {
        effect('bolt', x, y, { life: 0.4, color: '#fff7b0' });
        s.flashScreen = 0.35;
        s.flashColor = '#fff7c0';
        particles(x, y, 14, { color: ['#ffffff', '#ffe14a'], speed: 140, life: 0.3, gravity: 0 });
      } else if (kind === 'holy') {
        effect('pillar', x, y, { life: 0.7, color: '#fff1a8' });
        particles(x, y, 18, { color: ['#ffffff', '#fff1a8', '#ffd36b'], speed: 40, life: 0.9, gravity: -60, shape: 'star', size: 2 });
      } else if (kind === 'dark') {
        effect('implode', x, y, { life: 0.55, color: '#b06bff' });
        particles(x, y, 18, { color: ['#5a1a8a', '#b06bff', '#1a0a2e'], speed: 70, life: 0.6, gravity: -20, size: 3 });
      } else if (kind === 'wind') {
        effect('swirl', x, y, { life: 0.6, color: '#b8ffd8' });
        particles(x, y, 14, { color: ['#d8ffe8', '#7dffb0'], speed: 120, life: 0.5, gravity: -10, shape: 'leaf' });
      } else if (kind === 'poison') {
        effect('burst', x, y, { life: 0.45, color: '#7ac33a', color2: '#d8ff8a', r: 20 });
        particles(x, y, 16, { color: ['#a6e34a', '#5a8a2a', '#d8ff8a'], speed: 60, life: 0.8, gravity: -50, shape: 'circle', size: 3 });
      } else if (kind === 'heal') {
        effect('aura', x, y, { life: 0.9, color: '#7bff9a' });
        particles(x, y + 10, 14, { color: ['#c8ffd8', '#7bff9a'], speed: 25, life: 1, gravity: -70, shape: 'plus', size: 3, jitter: 22 });
      } else if (kind === 'buff') {
        effect('aura', x, y, { life: 0.9, color: '#ffd36b' });
        particles(x, y + 10, 10, { color: ['#fff3b0', '#ffd36b'], speed: 20, life: 1, gravity: -90, shape: 'up', size: 3, jitter: 20 });
      } else if (kind === 'debuff') {
        effect('aura', x, y, { life: 0.9, color: '#d35cff', down: true });
        particles(x, y - 20, 10, { color: ['#e8a8ff', '#a03ad8'], speed: 20, life: 1, gravity: 70, shape: 'down', size: 3, jitter: 20 });
      } else if (kind === 'shield') {
        effect('hex', x, y, { life: 0.9, color: '#8fd0ff' });
      } else if (kind === 'crit') {
        effect('star', x, y, { life: 0.35, color: '#fff3a0', r: 30 });
      } else {
        effect('star', x, y, { life: 0.25, color: col, r: 18 });
        particles(x, y, 8, { color: ['#fff', col], speed: 80, life: 0.3, gravity: 40 });
      }
      fxSpawn(kind === 'swoop' || kind === 'bite' ? 'slash' : kind === 'slam' ? 'heavy' : kind, x, y, { color: col, dir: o.dir });
    };

    const elementOf = function (info) {
      if (info.element && info.element !== 'none') return info.element;
      if (['fire', 'ice', 'thunder', 'holy', 'dark', 'wind', 'poison'].indexOf(info.anim) >= 0) return info.anim;
      return 'none';
    };

    const fxKind = function (info) {
      const a = info.anim;
      if (info.type === 'heal') return 'heal';
      if (info.type === 'buff') return a === 'shield' ? 'shield' : 'buff';
      if (info.type === 'debuff') return a === 'poison' ? 'poison' : 'debuff';
      if (a === 'multi') return 'slash';
      if (a === 'arrow' || a === 'rain') return 'hit';
      if (a === 'bounce') return 'hit';
      return C.fxFor(info);
    };

    const startCo = function (gen) {
      s.runner.co = gen;
      s.runner.wait = 0;
      s.runner.cond = null;
    };

    const stepCo = function (dt) {
      const r = s.runner;
      if (!r.co) return;
      if (r.cond) {
        if (!r.cond()) return;
        r.cond = null;
        r.wait = 0;
      } else {
        r.wait -= dt;
      }
      let guard = 0;
      while (r.co && r.wait <= 0 && !r.cond && guard++ < 200) {
        let res;
        try {
          res = r.co.next();
        } catch (e) {
          if (window.console) console.error(e);
          if (G.Engine && G.Engine.error) G.Engine.error('Battle', e);
          recover();
          return;
        }
        if (res.done) {
          r.co = null;
          break;
        }
        if (typeof res.value === 'function') r.cond = res.value;
        else r.wait += res.value || 0;
      }
    };

    const recover = function () {
      allUnits().forEach(function (u) {
        u.ox = 0;
        u.oy = 0;
        u.hop = 0;
        u.pose = 'idle';
        u.sx = 1;
        u.sy = 1;
      });
      s.tweens = [];
      s.menu = null;
      if (s.current) C.advance(s.current);
      startCo(mainLoop(true));
    };

    const syncMembers = function (koToOne) {
      s.allies.concat(s.fallen).forEach(function (u) {
        if (!u.member) return;
        u.member.hp = koToOne ? Math.max(1, u.hp) : u.hp;
        u.member.mp = u.mp;
        u.member.sp = u.sp;
      });
    };

    const deathCheck = function* () {
      const dying = allUnits().filter(function (u) { return !u.alive && !u.deathDone; });
      if (!dying.length) return;
      dying.forEach(function (u) {
        u.deathDone = true;
        u.guard = false;
        u.buffs = [];
        u.regens = [];
        u.dots = [];
        u.stun = 0;
        if (u.side === 'enemy') {
          u.dying = 0.0001;
          sfx('defeat');
          const c = center(u);
          particles(c.x, c.y, 26, { color: ['#ffffff', '#c8b8ff', '#5a4a8a'], speed: 40, life: 1.1, gravity: -40, jitter: c.w * 0.8, size: 2 });
        } else {
          popup(u, T('ko'), '#ff6b6b', { size: 12 });
          shake(2, 0.2);
        }
      });
      yield 0.75;
    };

    const phaseCheck = function* () {
      for (let i = 0; i < s.enemies.length; i++) {
        const u = s.enemies[i];
        const ph = C.checkPhase(u);
        if (ph) yield* phaseBanner(u, ph);
      }
    };

    const phaseBanner = function* (u, ph) {
      const c = homeCenter(u);
      shake(4, 0.5);
      sfx('debuff');
      s.darken = 0.45;
      effect('aura', c.x, c.y, { life: 1.4, color: '#ff4a6a', big: true });
      particles(c.x, c.y, 30, { color: ['#ff4a6a', '#ffb0c0', '#5a0a1a'], speed: 80, life: 1.2, gravity: -40, jitter: 30 });
      const say = tr(ph.say, '');
      if (say) {
        s.bossLine = { unit: u, name: u.name, text: say, t: 0 };
        yield 0.5;
        const started = s.t;
        yield function () { return s.t - started > 3.5 || (G.Input && G.Input.pressed && (G.Input.pressed('confirm') || G.Input.pressed('cancel'))); };
        s.bossLine = null;
      } else {
        yield 0.9;
      }
      (ph.buff || []).forEach(function (b, i) {
        popup(u, (STAT_SHORT[b.stat] || String(b.stat || 'atk').toUpperCase()) + ' ▲', STAT_COLORS[b.stat] || '#ffd36b', { size: 11, delay: i * 0.12 });
      });
      if (ph.heal) popup(u, '+', '#7be38a');
      s.darken = 0;
      yield 0.4;
    };

    const revealOnHit = function (t, info, r) {
      const el = elementOf(info);
      if (el === 'none' || el === 'poison') return;
      if (r.weak || r.resist) t.revealed[el] = true;
    };

    const applyHit = function (actor, info, t, hitIdx) {
      if (!t.alive && info.type !== 'heal') return;
      const c = center(t);
      if (info.type === 'heal') {
        if (!t.alive) return;
        const amt = C.applyHp(t, C.healAmount(actor, t, info));
        if (amt > 0) popup(t, '+' + amt, '#7bff9a', { size: 14 });
        else popup(t, 'MAX', '#b8ffc8', { size: 11 });
        return;
      }
      const r = C.calcDamage(actor, t, info);
      C.applyHp(t, -r.amount);
      revealOnHit(t, info, r);
      t.flash = 1;
      t.hurtT = 0.4;
      const kb = (t.side === 'ally' ? 1 : -1) * (r.crit ? 12 : 6);
      t.ox += kb;
      s.tweens = s.tweens.filter(function (tw) { return tw.u !== t; });
      s.tweens.push({ u: t, fx: t.ox, fy: t.oy, tx: 0, ty: 0, dur: 0.3, t: 0, ease: ease.outQuad, arc: 0, delay: 0.08 });
      let color = '#ffffff';
      let sub = null;
      let subColor = '#ffe38a';
      if (info.type === 'magical') color = ELEMENT_COLORS[elementOf(info)] === '#ffffff' ? '#d8c8ff' : ELEMENT_COLORS[elementOf(info)];
      if (r.weak) {
        sub = T('weak');
        subColor = '#ffb347';
      } else if (r.resist) {
        sub = T('resist');
        subColor = '#a0a8c0';
      }
      if (r.crit) {
        color = '#ffd24a';
        sub = T('crit') + (sub ? ' ' + sub : '');
        subColor = '#ff8a3a';
        shake(4, 0.25);
        impactFx('crit', c.x, c.y);
        sfx('crit');
      } else {
        sfx('hit');
      }
      if (t.guard) sub = (sub ? sub + ' ' : '') + T('guard_tag');
      popup(t, String(r.amount), color, { size: r.crit ? 20 : 15, sub: sub, subColor: subColor, crit: r.crit, dx: hitIdx * 6 });
      if (t.side === 'ally' && G.Engine && t.hp > 0 && r.amount > t.stats.hp * 0.25) shake(2, 0.15);
    };

    const effectPopups = function (results) {
      const byUnit = new Map();
      results.forEach(function (r) {
        const list = byUnit.get(r.unit) || [];
        list.push(r);
        byUnit.set(r.unit, list);
      });
      byUnit.forEach(function (list, u) {
        const c = center(u);
        let hasUp = false;
        let hasDown = false;
        list.forEach(function (r, i) {
          const d = i * 0.12;
          if (r.kind === 'buff') {
            hasUp = true;
            popup(u, (STAT_SHORT[r.stat] || r.stat.toUpperCase()) + ' ▲', STAT_COLORS[r.stat] || '#ffd36b', { size: 11, delay: d });
          } else if (r.kind === 'debuff') {
            hasDown = true;
            popup(u, (STAT_SHORT[r.stat] || r.stat.toUpperCase()) + ' ▼', '#e07aff', { size: 11, delay: d });
          } else if (r.kind === 'regen') {
            popup(u, T('regen'), '#7be38a', { size: 10, delay: d });
          } else if (r.kind === 'dot') {
            popup(u, T('dot'), '#a6e34a', { size: 10, delay: d });
          } else if (r.kind === 'stun') {
            popup(u, T('stun'), '#ffe14a', { size: 10, delay: d });
            effect('stars', c.x, c.top - 4, { life: 1.2, unit: u });
          } else if (r.kind === 'resistStun') {
            popup(u, T('immune'), '#a0a8c0', { size: 10, delay: d });
          } else if (r.kind === 'taunt') {
            popup(u, T('taunt'), '#ff7a6a', { size: 10, delay: d });
            effect('ring', c.x, c.y, { life: 0.6, color: '#ff5a5a', r: 30 });
          } else if (r.kind === 'cleanse') {
            popup(u, T('cleansed'), '#bff4ff', { size: 10, delay: d });
            effect('pillar', c.x, u.home.y, { life: 0.5, color: '#bff4ff', thin: true });
          }
        });
        if (hasUp) impactFx('buff', c.x, c.y);
        if (hasDown) impactFx('debuff', c.x, c.y);
      });
      if (results.some(function (r) { return r.kind === 'buff' || r.kind === 'regen'; })) sfx('buff');
      if (results.some(function (r) { return r.kind === 'debuff' || r.kind === 'dot'; })) sfx('debuff');
    };

    const approachPoint = function (actor, targets) {
      const alive = targets.filter(function (t) { return t.alive; });
      const list = alive.length ? alive : targets;
      if (!list.length) return { x: 0, y: 0 };
      let tx = 0;
      let ty = 0;
      list.forEach(function (t) {
        tx += t.home.x;
        ty += t.home.y;
      });
      tx /= list.length;
      ty /= list.length;
      const tgt = list.length === 1 ? list[0] : null;
      const gap = tgt ? Math.max(30, center(tgt).w * 0.5 + 22) : 54;
      const x = tx - facing(actor) * gap;
      return { x: x - actor.home.x, y: ty - actor.home.y + 2 };
    };

    const hitAll = function (actor, info, targets, hitIdx, kind) {
      const k = kind || fxKind(info);
      targets.forEach(function (t) {
        if (!t.alive && info.type !== 'heal') return;
        const c = center(t);
        impactFx(k, c.x, c.y, { dir: facing(actor) });
        applyHit(actor, info, t, hitIdx);
      });
    };

    const strikes = function* (actor, info, targets, kind) {
      for (let h = 0; h < info.hits; h++) {
        if (!targets.some(function (t) { return t.alive; })) break;
        actor.pose = 'attack';
        actor.frame = 0;
        yield 0.07;
        actor.frame = 1;
        yield 0.05;
        hitAll(actor, info, targets, h, kind);
        actor.frame = 2;
        yield h < info.hits - 1 ? 0.14 : 0.22;
      }
    };

    const retreat = function* (actor, dur, arc) {
      actor.pose = 'idle';
      yield tween(actor, 0, 0, dur || 0.26, ease.inOut, arc || 10);
      actor.sx = 1;
      actor.sy = 1;
    };

    const castCircle = function (actor, color, life) {
      effect('circle', actor.home.x + actor.ox, actor.home.y + actor.oy, { life: life || 0.9, color: color });
      const c = center(actor);
      particles(c.x, actor.home.y, 14, { color: ['#ffffff', color], speed: 20, life: 0.8, gravity: -80, jitter: 26, size: 2 });
      sfx('magic');
    };

    const projectile = function (kind, from, to, dur, o) {
      effect('proj', from.x, from.y, Object.assign({ kind: kind, x1: to.x, y1: to.y, life: dur, arc: 0 }, o || {}));
      return dur;
    };

    const handPoint = function (actor) {
      const c = center(actor);
      return { x: c.x + facing(actor) * c.w * 0.45, y: c.y - 6 };
    };

    const MOTIONS = {
      melee: function* (actor, info, targets) {
        const p = approachPoint(actor, targets);
        actor.pose = 'idle';
        yield tween(actor, p.x, p.y, 0.24, ease.inOut, 6);
        yield* strikes(actor, info, targets);
        yield* retreat(actor);
      },
      leap: function* (actor, info, targets) {
        const p = approachPoint(actor, targets);
        actor.pose = 'attack';
        actor.frame = 0;
        actor.sy = 0.85;
        yield 0.14;
        actor.sy = 1.1;
        yield tween(actor, p.x, p.y, 0.32, ease.inOut, 46);
        actor.sy = 1;
        actor.frame = 1;
        yield 0.04;
        shake(5, 0.3);
        sfx('crit');
        hitAll(actor, info, targets, 0, 'heavy');
        actor.frame = 2;
        yield 0.3;
        if (info.hits > 1) yield* strikes(actor, Object.assign({}, info, { hits: info.hits - 1 }), targets);
        yield* retreat(actor, 0.32, 20);
      },
      lunge: function* (actor, info, targets) {
        const p = approachPoint(actor, targets);
        actor.sy = 0.8;
        actor.sx = 1.15;
        tween(actor, -facing(actor) * 8, 4, 0.16, ease.outQuad);
        yield 0.18;
        actor.sy = 0.9;
        actor.sx = 1.3;
        actor.pose = 'attack';
        actor.frame = 1;
        yield tween(actor, p.x + facing(actor) * 6, p.y - 4, 0.17, ease.inQuad, 18);
        actor.sx = 1;
        actor.sy = 1;
        for (let h = 0; h < info.hits; h++) {
          hitAll(actor, info, targets, h, info.basic ? 'bite' : fxKind(info));
          yield 0.14;
        }
        actor.frame = 2;
        yield 0.12;
        yield* retreat(actor, 0.3, 16);
      },
      bounce: function* (actor, info, targets) {
        const p = approachPoint(actor, targets);
        const hops = 3;
        for (let i = 1; i <= hops; i++) {
          actor.sy = 0.7;
          actor.sx = 1.25;
          yield 0.07;
          actor.sy = 1.2;
          actor.sx = 0.85;
          yield tween(actor, p.x * i / hops, p.y * i / hops, 0.16, ease.linear, i === hops ? 34 : 14);
          actor.sy = 0.75;
          actor.sx = 1.3;
          if (i === hops) {
            hitAll(actor, info, targets, 0, info.basic ? 'hit' : fxKind(info));
            shake(2, 0.12);
          }
          yield 0.06;
        }
        actor.sx = 1;
        actor.sy = 1;
        for (let h = 1; h < info.hits; h++) {
          hitAll(actor, info, targets, h);
          yield 0.15;
        }
        yield 0.12;
        actor.sy = 1.15;
        actor.sx = 0.9;
        yield tween(actor, 0, 0, 0.3, ease.inOut, 26);
        actor.sy = 0.8;
        actor.sx = 1.2;
        yield 0.06;
        actor.sx = 1;
        actor.sy = 1;
      },
      swoop: function* (actor, info, targets) {
        const p = approachPoint(actor, targets);
        yield tween(actor, p.x * 0.4, -56, 0.22, ease.outQuad);
        actor.pose = 'attack';
        actor.frame = 1;
        yield tween(actor, p.x, p.y - 8, 0.16, ease.inQuad);
        for (let h = 0; h < info.hits; h++) {
          hitAll(actor, info, targets, h, info.basic ? 'swoop' : fxKind(info));
          yield 0.12;
        }
        actor.frame = 2;
        yield tween(actor, p.x * 0.4, -48, 0.18, ease.outQuad);
        yield* retreat(actor, 0.22, 0);
      },
      slam: function* (actor, info, targets) {
        const p = approachPoint(actor, targets);
        yield tween(actor, p.x * 0.85, p.y, 0.4, ease.inOut, 4);
        actor.pose = 'attack';
        actor.frame = 0;
        actor.sy = 1.12;
        actor.sx = 0.94;
        yield tween(actor, p.x * 0.85, p.y - 16, 0.32, ease.outQuad);
        actor.frame = 1;
        actor.sy = 0.86;
        actor.sx = 1.12;
        yield tween(actor, p.x * 0.85, p.y, 0.07, ease.inQuad);
        shake(7, 0.45);
        sfx('crit');
        const fl = actor.home.y + p.y;
        effect('quake', actor.home.x + p.x * 0.85 + facing(actor) * 30, fl, { life: 0.7, dir: facing(actor) });
        particles(actor.home.x + p.x * 0.85 + facing(actor) * 30, fl, 24, { color: ['#c8b89a', '#8a7a66', '#5a4a3a'], speed: 110, life: 0.8, angle: -Math.PI / 2, spread: 2.6, size: 3 });
        hitAll(actor, info, targets, 0, 'slam');
        for (let h = 1; h < info.hits; h++) {
          yield 0.16;
          hitAll(actor, info, targets, h, 'heavy');
        }
        actor.frame = 2;
        yield 0.35;
        actor.sx = 1;
        actor.sy = 1;
        yield* retreat(actor, 0.45, 4);
      },
      whip: function* (actor, info, targets) {
        actor.pose = 'attack';
        actor.frame = 0;
        actor.sx = 0.9;
        yield 0.15;
        actor.sx = 1.2;
        actor.frame = 1;
        targets.forEach(function (t) {
          const a = handPoint(actor);
          const c = center(t);
          effect('vine', a.x, a.y, { life: 0.35, x1: c.x, y1: c.y });
        });
        yield 0.12;
        for (let h = 0; h < info.hits; h++) {
          hitAll(actor, info, targets, h, info.basic ? 'slash' : fxKind(info));
          yield 0.14;
        }
        actor.frame = 2;
        actor.sx = 1;
        yield 0.25;
        actor.pose = 'idle';
      },
      shoot: function* (actor, info, targets) {
        actor.pose = 'attack';
        actor.frame = 0;
        tween(actor, -facing(actor) * 4, 0, 0.15);
        yield 0.2;
        actor.frame = 1;
        const from = handPoint(actor);
        if (info.anim === 'rain') {
          effect('proj', from.x, from.y, { kind: 'arrow', x1: from.x + facing(actor) * 40, y1: -30, life: 0.25 });
          effect('proj', from.x, from.y, { kind: 'arrow', x1: from.x + facing(actor) * 60, y1: -30, life: 0.28 });
          sfx('cursor');
          yield 0.4;
          for (let h = 0; h < info.hits; h++) {
            targets.forEach(function (t, i) {
              const c = center(t);
              for (let k = 0; k < 3; k++) {
                const ox = (k - 1) * 10 + (Math.random() - 0.5) * 6;
                effect('proj', c.x + ox - facing(actor) * 30, -20 - k * 12, { kind: 'arrow', x1: c.x + ox, y1: c.y, life: 0.22 + k * 0.04 + i * 0.03 });
              }
            });
            yield 0.24;
            hitAll(actor, info, targets, h, 'hit');
            yield 0.12;
          }
        } else {
          for (let h = 0; h < info.hits; h++) {
            let dur = 0;
            targets.forEach(function (t) {
              if (!t.alive) return;
              const c = center(t);
              dur = Math.max(dur, projectile('arrow', from, { x: c.x, y: c.y }, 0.2 + Math.abs(c.x - from.x) / 1600, { arc: 14 }));
            });
            sfx('cursor');
            actor.frame = 2;
            yield dur;
            hitAll(actor, info, targets, h, 'hit');
            yield h < info.hits - 1 ? 0.12 : 0.1;
            actor.frame = 1;
          }
        }
        actor.frame = 2;
        yield 0.15;
        yield* retreat(actor, 0.15);
      },
      cast: function* (actor, info, targets) {
        const el = elementOf(info);
        const kind = fxKind(info);
        const col = info.type === 'heal' ? ELEMENT_COLORS.heal : info.type === 'buff' ? ELEMENT_COLORS[kind] || ELEMENT_COLORS.buff : info.type === 'debuff' ? ELEMENT_COLORS.debuff : ELEMENT_COLORS[el] || '#c8b8ff';
        actor.pose = 'cast';
        tween(actor, facing(actor) * 10, 0, 0.18);
        castCircle(actor, col, 1.0);
        yield 0.55;
        const support = info.type === 'heal' || info.type === 'buff' || info.type === 'debuff';
        for (let h = 0; h < info.hits; h++) {
          if (!support && !targets.some(function (t) { return t.alive; })) break;
          if (!support) yield* elementDelivery(actor, el, targets);
          if (info.type === 'heal') {
            sfx('heal');
            targets.forEach(function (t) {
              const c = center(t);
              impactFx('heal', c.x, c.y);
              applyHit(actor, info, t, h);
            });
          } else if (support) {
            targets.forEach(function (t) {
              const c = center(t);
              if (kind === 'shield') impactFx('shield', c.x, c.y);
              else effect('aura', c.x, c.y, { life: 0.8, color: col, down: info.type === 'debuff' });
            });
          } else {
            hitAll(actor, info, targets, h, el === 'none' ? (kind === 'hit' ? 'dark' : kind) : el);
          }
          yield 0.3;
        }
        yield* retreat(actor, 0.18);
      },
      breath: function* (actor, info, targets) {
        actor.pose = 'attack';
        actor.frame = 0;
        yield 0.25;
        actor.frame = 1;
        const from = handPoint(actor);
        targets.forEach(function (t) {
          const c = center(t);
          effect('cone', from.x, from.y, { life: 0.6, x1: c.x, y1: c.y, color: ELEMENT_COLORS[elementOf(info)] || '#ff7a2f' });
        });
        sfx('magic');
        yield 0.45;
        for (let h = 0; h < info.hits; h++) {
          hitAll(actor, info, targets, h, elementOf(info) === 'none' ? 'fire' : elementOf(info));
          yield 0.16;
        }
        actor.frame = 2;
        yield 0.2;
        actor.pose = 'idle';
      },
      spit: function* (actor, info, targets) {
        actor.pose = 'attack';
        actor.frame = 0;
        actor.sx = 0.9;
        yield 0.18;
        actor.sx = 1.15;
        actor.frame = 1;
        const from = handPoint(actor);
        let dur = 0;
        targets.forEach(function (t) {
          const c = center(t);
          dur = Math.max(dur, projectile('glob', from, { x: c.x, y: c.y }, 0.34, { arc: 40, color: ELEMENT_COLORS.poison }));
        });
        yield dur;
        for (let h = 0; h < info.hits; h++) {
          hitAll(actor, info, targets, h, 'poison');
          yield 0.15;
        }
        actor.sx = 1;
        actor.pose = 'idle';
        yield 0.15;
      }
    };

    const elementDelivery = function* (actor, el, targets) {
      const from = handPoint(actor);
      const alive = targets.filter(function (t) { return t.alive; });
      if (el === 'fire') {
        let dur = 0;
        alive.forEach(function (t, i) {
          const c = center(t);
          dur = Math.max(dur, projectile('fireball', from, { x: c.x, y: c.y }, 0.32 + i * 0.05, { arc: 20 }));
        });
        yield dur;
      } else if (el === 'dark') {
        let dur = 0;
        alive.forEach(function (t, i) {
          const c = center(t);
          dur = Math.max(dur, projectile('orb', from, { x: c.x, y: c.y }, 0.42 + i * 0.05, { arc: -16, color: '#b06bff' }));
        });
        yield dur;
      } else if (el === 'wind') {
        let dur = 0;
        alive.forEach(function (t, i) {
          const c = center(t);
          dur = Math.max(dur, projectile('gust', from, { x: c.x, y: c.y }, 0.3 + i * 0.04, { arc: 0, color: '#b8ffd8' }));
        });
        yield dur;
      } else if (el === 'ice') {
        alive.forEach(function (t) {
          const c = center(t);
          effect('icefall', c.x, c.y, { life: 0.3 });
        });
        yield 0.28;
      } else if (el === 'thunder') {
        alive.forEach(function (t) {
          const c = center(t);
          effect('charge', c.x, c.top - 40, { life: 0.2, color: '#fff7b0' });
        });
        yield 0.18;
      } else if (el === 'holy') {
        alive.forEach(function (t) {
          const c = center(t);
          effect('glyph', c.x, t.home.y, { life: 0.35, color: '#fff1a8' });
        });
        yield 0.3;
      } else if (el === 'poison') {
        let dur = 0;
        alive.forEach(function (t, i) {
          const c = center(t);
          dur = Math.max(dur, projectile('glob', from, { x: c.x, y: c.y }, 0.34 + i * 0.04, { arc: 36, color: ELEMENT_COLORS.poison }));
        });
        yield dur;
      } else {
        let dur = 0;
        alive.forEach(function (t, i) {
          const c = center(t);
          dur = Math.max(dur, projectile('orb', from, { x: c.x, y: c.y }, 0.34 + i * 0.05, { arc: -10, color: '#d8c8ff' }));
        });
        yield dur;
      }
    };

    const performSkill = function* (actor, act) {
      const info = act.info;
      const targets = act.targets || [];
      if (!info.basic) {
        C.pay(actor, info);
        const el = elementOf(info);
        showBanner(info.name, info.type === 'heal' ? '#a8ffc0' : info.type === 'buff' ? '#ffe38a' : info.type === 'debuff' ? '#f0b0ff' : el !== 'none' ? ELEMENT_COLORS[el] : '#ffe9a8', { life: 1.5 });
        yield 0.25;
      }
      let motion = C.motionFor(actor, info);
      if (!MOTIONS[motion]) motion = 'melee';
      yield* MOTIONS[motion](actor, info, targets);
      if (info.effects && info.effects.length) {
        const res = C.applyEffects(actor, info, targets);
        if (res.length) {
          effectPopups(res);
          yield 0.45;
        }
      }
      if (info.basic && actor.side === 'ally') {
        const gain = C.restore(actor, 'sp', Math.max(2, Math.round(actor.stats.sp * 0.08)));
        if (gain > 0) popup(actor, T('sp_gain', { n: gain }), '#b8f07a', { size: 10 });
      }
      yield 0.15;
    };

    const performItem = function* (actor, act) {
      const item = act.item;
      const eff = item.effect || {};
      if (G.Inv && typeof G.Inv.remove === 'function') safe(function () { G.Inv.remove(act.itemId, 1); });
      showBanner(tr(item.name, act.itemId), tierColor(item.tier), { icon: item.icon || 'potion', iconColor: item.tier || 'common', life: 1.5 });
      actor.pose = 'cast';
      yield 0.35;
      const targets = act.targets || [actor];
      if (eff.damage) {
        actor.pose = 'attack';
        actor.frame = 1;
        const from = handPoint(actor);
        let dur = 0;
        targets.forEach(function (t, i) {
          if (!t.alive) return;
          const c = center(t);
          dur = Math.max(dur, projectile('bomb', from, { x: c.x, y: c.y }, 0.4 + i * 0.05, { arc: 50 }));
        });
        yield dur;
        targets.forEach(function (t) {
          const c = center(t);
          const el = eff.damage.element && eff.damage.element !== 'none' ? eff.damage.element : 'fire';
          impactFx(el, c.x, c.y);
          effect('ring', c.x, c.y, { life: 0.4, color: '#ffe38a', r: 30 });
        });
        shake(3, 0.25);
        sfx('crit');
      }
      const results = C.applyItem(actor, item, targets, s.bonus);
      results.forEach(function (r) {
        const u = r.unit;
        const c = center(u);
        if (r.revived) {
          u.deathDone = false;
          u.pose = 'idle';
          u.alpha = 1;
          impactFx('holy', c.x, u.home.y - 24);
          popup(u, T('revived'), '#fff1a8', { size: 12 });
          sfx('heal');
        }
        if (r.hp > 0) {
          if (!r.revived) impactFx('heal', c.x, c.y);
          popup(u, '+' + r.hp, '#7bff9a', { size: 14 });
          sfx('heal');
        } else if ((eff.heal || eff.healPct) && u.alive && !r.revived && !r.mp && !r.sp) {
          popup(u, 'MAX', '#b8ffc8', { size: 11 });
        }
        if (r.mp > 0) {
          effect('aura', c.x, c.y, { life: 0.8, color: '#5aa9ff' });
          popup(u, '+' + r.mp + ' MP', '#8cc8ff', { size: 12, delay: 0.1 });
        }
        if (r.sp > 0) {
          effect('aura', c.x, c.y, { life: 0.8, color: '#a6ef6c' });
          popup(u, '+' + r.sp + ' SP', '#b8f07a', { size: 12, delay: 0.2 });
        }
        if (r.dmg > 0) {
          u.flash = 1;
          u.hurtT = 0.4;
          popup(u, String(r.dmg), '#ffb06a', { size: 15 });
        }
        if (r.regen) popup(u, T('regen'), '#7be38a', { size: 10, delay: 0.15 });
        if (r.cleansed) {
          popup(u, T('cleansed'), '#bff4ff', { size: 10, delay: 0.2 });
          effect('pillar', c.x, u.home.y, { life: 0.5, color: '#bff4ff', thin: true });
        }
        r.buffs.forEach(function (st, i) {
          popup(u, (STAT_SHORT[st] || st.toUpperCase()) + ' ▲', STAT_COLORS[st] || '#ffd36b', { size: 11, delay: 0.1 + i * 0.12 });
        });
        r.debuffs.forEach(function (st, i) {
          popup(u, (STAT_SHORT[st] || st.toUpperCase()) + ' ▼', '#e07aff', { size: 11, delay: 0.1 + i * 0.12 });
        });
        if (r.buffs.length) impactFx('buff', c.x, c.y);
        if (r.debuffs.length) impactFx('debuff', c.x, c.y);
      });
      if (results.some(function (r) { return r.buffs.length; })) sfx('buff');
      if (results.some(function (r) { return r.debuffs.length; })) sfx('debuff');
      if (eff.bonus) {
        const c = center(actor);
        const b = eff.bonus;
        let i = 0;
        const pctOf = function (v) { return Math.round(C.normPct(v, 0)); };
        if (b.gold) popup(actor, T('bonus_gold', { p: pctOf(b.gold) }), '#ffd24a', { size: 12, delay: 0.15 * i++ });
        if (b.xp) popup(actor, T('bonus_xp', { p: pctOf(b.xp) }), '#fff0a8', { size: 12, delay: 0.15 * i++ });
        if (b.skillPts) popup(actor, T('bonus_skill', { n: b.skillPts }), '#b48cff', { size: 12, delay: 0.15 * i++ });
        if (b.statPts) popup(actor, T('bonus_stat', { n: b.statPts }), '#4fd1c5', { size: 12, delay: 0.15 * i++ });
        effect('coins', c.x, c.top, { life: 1.1 });
        particles(c.x, c.top - 4, 18, { color: ['#ffd24a', '#fff3a0', '#e8a83a'], speed: 80, life: 1, gravity: 160, angle: -Math.PI / 2, spread: 1.6, shape: 'coin', size: 3 });
        fxSpawn('coins', c.x, c.top);
        sfx('coin');
        s.bonusPulse = 1;
      }
      yield 0.7;
      actor.pose = 'idle';
      yield 0.15;
    };

    const performGuard = function* (actor) {
      actor.guard = true;
      const c = center(actor);
      impactFx('shield', c.x, c.y);
      sfx('buff');
      showBanner(T('guarding', { name: actor.name }), '#bfe0ff', { life: 1.1 });
      const hp = C.restore(actor, 'hp', Math.round(actor.stats.hp * 0.05));
      const mp = C.restore(actor, 'mp', Math.round(actor.stats.mp * 0.08));
      const sp = C.restore(actor, 'sp', Math.round(actor.stats.sp * 0.12));
      if (hp > 0) popup(actor, '+' + hp, '#7bff9a', { size: 11 });
      if (mp > 0) popup(actor, '+' + mp + ' MP', '#8cc8ff', { size: 10, delay: 0.1 });
      if (sp > 0) popup(actor, '+' + sp + ' SP', '#b8f07a', { size: 10, delay: 0.2 });
      yield 0.8;
    };

    const performSwap = function* (actor, act) {
      const idx = s.allies.indexOf(actor);
      const nu = C.makeAlly(act.memberId, idx);
      if (idx < 0 || !nu) return;
      sfx('confirm');
      yield tween(actor, 160, 0, 0.35, ease.inQuad);
      syncMembers(false);
      s.fallen.push(actor);
      nu.next = actor.next;
      s.allies[idx] = nu;
      layout();
      nu.ox = 160;
      yield tween(nu, 0, 0, 0.35, ease.outQuad, 8);
      const c = center(nu);
      impactFx('buff', c.x, c.y);
      showBanner(T('swap_in', { name: nu.name }), '#bff4ff', { life: 1.2 });
      yield 0.6;
      return nu;
    };

    const performFlee = function* () {
      if (!canFlee) {
        showBanner(T('cant_flee'), '#ff8a8a', { life: 1.2 });
        sfx('error');
        yield 0.9;
        return false;
      }
      const ok = Math.random() < C.fleeChance(s.allies, s.enemies);
      if (ok) {
        sfx('confirm');
        showBanner(T('flee_ok'), '#bff4ff', { life: 1.4 });
        s.allies.forEach(function (u) {
          if (u.alive) tween(u, 220, 0, 0.6, ease.inQuad, 4);
        });
        yield 0.9;
        return true;
      }
      sfx('error');
      s.allies.forEach(function (u) {
        if (u.alive) tween(u, 30, 0, 0.25, ease.outQuad);
      });
      yield 0.3;
      showBanner(T('flee_fail'), '#ff8a8a', { life: 1.2 });
      s.allies.forEach(function (u) {
        if (u.alive) tween(u, 0, 0, 0.3, ease.inOut);
      });
      yield 0.8;
      return false;
    };

    const beginTurn = function* (u) {
      const ev = C.startTurn(u);
      let i = 0;
      if (ev.hp > 0) popup(u, '+' + ev.hp, '#7bff9a', { size: 10, delay: 0.08 * i++ });
      if (ev.mp > 0) popup(u, '+' + ev.mp + ' MP', '#8cc8ff', { size: 9, delay: 0.08 * i++ });
      if (ev.sp > 0 && u.side === 'ally') popup(u, '+' + ev.sp + ' SP', '#b8f07a', { size: 9, delay: 0.08 * i++ });
      if (ev.dot > 0) {
        const c = center(u);
        impactFx('poison', c.x, c.y);
        u.flash = 0.8;
        u.hurtT = 0.35;
        popup(u, String(ev.dot), '#c8ff6a', { size: 13 });
        sfx('debuff');
      }
      ev.expired.forEach(function (b, k) {
        popup(u, (STAT_SHORT[b.stat] || String(b.stat).toUpperCase()) + (b.pct > 0 ? ' ▲ ' : ' ▼ ') + T('ends'), '#a69cc4', { size: 9, delay: 0.1 * (i + k) });
      });
      if (ev.dot > 0 || i > 0 || ev.expired.length) yield 0.45;
      if (!u.alive) {
        yield* deathCheck();
        return false;
      }
      if (ev.stunned) {
        const c = center(u);
        effect('stars', c.x, c.top - 4, { life: 1, unit: u });
        showBanner(T('stunned', { name: u.name }), '#ffe14a', { life: 1.1 });
        yield 0.9;
        return false;
      }
      return true;
    };

    const outcome = function () {
      if (!s.enemies.some(function (u) { return u.alive; })) return 'win';
      if (!s.allies.some(function (u) { return u.alive; })) return 'lose';
      return null;
    };

    const intro = function* () {
      s.allies.forEach(function (u, i) {
        u.ox = 180 + i * 20;
      });
      s.enemies.forEach(function (u, i) {
        u.ox = -200 - i * 20;
      });
      sfx('encounter');
      s.allies.forEach(function (u, i) {
        s.tweens.push({ u: u, fx: u.ox, fy: 0, tx: 0, ty: 0, dur: 0.55, t: 0, ease: ease.outCubic, arc: 0, delay: 0.1 + i * 0.07 });
      });
      s.enemies.forEach(function (u, i) {
        s.tweens.push({ u: u, fx: u.ox, fy: 0, tx: 0, ty: 0, dur: 0.6, t: 0, ease: ease.outCubic, arc: 0, delay: i * 0.08 });
      });
      yield 0.8;
      const boss = s.enemies.find(function (u) { return u.boss; });
      if (boss || opts.boss) {
        const b = boss || s.enemies[0];
        s.bossIntro = { name: b.name, t: 0 };
        shake(3, 0.4);
        yield 1.8;
        s.bossIntro = null;
      } else {
        const label = s.enemies.length === 1 ? T('appears', { name: s.enemies[0].name }) : T('enemies_appear');
        showBanner(label, '#ffe9a8', { life: 1.1 });
        yield 0.7;
      }
    };

    const mainLoop = function* (skipIntro) {
      if (!skipIntro) yield* intro();
      for (;;) {
        const end = outcome();
        if (end) {
          yield* finish(end);
          return;
        }
        const actor = C.nextActor(allUnits());
        if (!actor) {
          yield* finish('win');
          return;
        }
        s.current = actor;
        const canAct = yield* beginTurn(actor);
        if (canAct && actor.alive) {
          let act = null;
          if (actor.side === 'ally') {
            s.chosen = null;
            openMenu(actor);
            yield function () { return !!s.chosen; };
            act = s.chosen;
            s.chosen = null;
            s.menu = null;
          } else {
            act = C.chooseAction(actor, s.enemies, s.allies);
            yield 0.25;
          }
          let next = actor;
          if (act.kind === 'guard') yield* performGuard(actor);
          else if (act.kind === 'item') yield* performItem(actor, act);
          else if (act.kind === 'swap') next = (yield* performSwap(actor, act)) || actor;
          else if (act.kind === 'flee') {
            const fled = yield* performFlee();
            if (fled) {
              yield* finish('flee');
              return;
            }
          } else yield* performSkill(actor, act);
          yield* deathCheck();
          yield* phaseCheck();
          C.advance(next);
        } else {
          C.advance(actor);
        }
        s.current = null;
        yield 0.12;
      }
    };

    const xpToNext = function (level) {
      if (G.Stats && typeof G.Stats.xpToNext === 'function') {
        const v = safe(function () { return G.Stats.xpToNext(level); }, null);
        if (typeof v === 'number' && v > 0) return v;
      }
      return Math.round(20 + Math.pow(level, 1.6) * 12);
    };

    const gainXp = function (member, amount) {
      if (G.Stats && typeof G.Stats.gainXp === 'function') {
        const ev = safe(function () { return G.Stats.gainXp(member, amount); }, null);
        if (Array.isArray(ev)) return ev;
      }
      const events = [];
      member.xp = (member.xp || 0) + amount;
      member.level = member.level || 1;
      while (member.xp >= xpToNext(member.level) && member.level < 99) {
        member.xp -= xpToNext(member.level);
        member.level++;
        const sp = 1 + (member.level % 5 === 0 ? 1 : 0);
        member.statPoints = (member.statPoints || 0) + 3;
        member.skillPoints = (member.skillPoints || 0) + sp;
        events.push({ level: member.level, gainedStatPoints: 3, gainedSkillPoints: sp, newSkills: [] });
      }
      return events;
    };

    const skillName = function (id) {
      const d = (G.DATA && G.DATA.skills && G.DATA.skills[id]) || null;
      return d ? tr(d.name, id) : id;
    };

    const applyVictory = function () {
      const st = G.state || {};
      const rw = C.rewards(s.enemies, s.bonus);
      st.gold = (st.gold || 0) + rw.gold;
      Object.keys(rw.drops).forEach(function (id) {
        if (G.Inv && typeof G.Inv.add === 'function') safe(function () { G.Inv.add(id, rw.drops[id]); });
        else {
          st.inventory = st.inventory || {};
          st.inventory[id] = (st.inventory[id] || 0) + rw.drops[id];
        }
      });
      syncMembers(true);
      const rows = [];
      s.allies.forEach(function (u) {
        const m = u.member;
        if (!m) return;
        const startLevel = m.level || 1;
        const startXp = m.xp || 0;
        const share = u.alive ? rw.xp : Math.floor(rw.xp / 2);
        const events = gainXp(m, share) || [];
        if (rw.skillPts) m.skillPoints = (m.skillPoints || 0) + rw.skillPts;
        if (rw.statPts) m.statPoints = (m.statPoints || 0) + rw.statPts;
        const segs = [];
        let lvl = startLevel;
        let from = clamp(startXp / xpToNext(startLevel), 0, 1);
        events.forEach(function (ev) {
          segs.push({ level: lvl, from: from, to: 1, up: ev });
          lvl = ev.level || lvl + 1;
          from = 0;
        });
        segs.push({ level: m.level || lvl, from: from, to: clamp((m.xp || 0) / xpToNext(m.level || lvl), 0, 1), up: null });
        rows.push({ unit: u, member: m, startLevel: startLevel, endLevel: m.level || lvl, gain: share, events: events, segs: segs, shown: 0, levelUps: [] });
      });
      if (st.stats) st.stats.battles = (st.stats.battles || 0) + 1;
      if (G.Quests && typeof G.Quests.notify === 'function') {
        s.enemies.forEach(function (u) {
          safe(function () { G.Quests.notify({ type: 'kill', enemy: u.id }); });
          if (u.boss || opts.boss) safe(function () { G.Quests.notify({ type: 'boss', enemy: u.id }); });
        });
      }
      return { rw: rw, rows: rows };
    };

    const finish = function* (result) {
      s.menu = null;
      s.current = null;
      if (result === 'win') {
        yield 0.3;
        if (G.Audio && G.Audio.stopMusic) safe(function () { G.Audio.stopMusic(0.3); });
        sfx('victory');
        s.screen = 'victory';
        s.allies.forEach(function (u) {
          u.pose = 'idle';
          u.guard = false;
        });
        s.victory = Object.assign({ t: 0, ready: false }, applyVictory());
        yield function () { return s.victory.closed; };
        exitBattle('win');
      } else if (result === 'flee') {
        syncMembers(true);
        exitBattle('flee');
      } else {
        yield 0.6;
        if (G.Audio && G.Audio.stopMusic) safe(function () { G.Audio.stopMusic(0.6); });
        sfx('defeat');
        if (typeof opts.onLose === 'function') {
          syncMembers(true);
          s.screen = 'defeatFade';
          yield 1.4;
          exitBattle('lose');
          return;
        }
        s.screen = 'defeat';
        const saveOk = !!(G.Save && typeof G.Save.latest === 'function' && safe(function () { return G.Save.latest(); }, null) !== null);
        s.defeat = { t: 0, idx: 0, options: ['retry'].concat(saveOk ? ['load'] : []).concat(['title']) };
      }
    };

    const exitBattle = function (result) {
      if (s.ended) return;
      s.ended = true;
      const done = function () {
        if (G.FX && typeof G.FX.clear === 'function') safe(function () { G.FX.clear(); });
        if (G.Engine.top() === scene) G.Engine.pop();
        else if (G.Engine.remove) G.Engine.remove(scene);
        if (s.prevMusic && G.Audio && G.Audio.music) safe(function () { G.Audio.music(s.prevMusic); });
        if (result === 'win' && typeof opts.onWin === 'function') opts.onWin(s.victory ? s.victory.rw : null);
        else if (result === 'lose' && typeof opts.onLose === 'function') opts.onLose();
        else if (result === 'flee') {
          if (typeof opts.onFlee === 'function') opts.onFlee();
        }
      };
      if (G.Engine && typeof G.Engine.fade === 'function') G.Engine.fade(done, 0.35);
      else done();
    };

    const defeatChoose = function (opt) {
      if (opt === 'retry') {
        const st = G.state || {};
        Object.keys(snapshot.members).forEach(function (id) {
          const m = st.members && st.members[id];
          if (m) Object.assign(m, snapshot.members[id]);
        });
        st.inventory = Object.assign({}, snapshot.inventory);
        if (snapshot.gold !== undefined) st.gold = snapshot.gold;
        s.ended = true;
        G.Engine.fade(function () { G.Engine.replace(G.Scenes.Battle(opts)); }, 0.4);
      } else if (opt === 'load') {
        s.ended = true;
        G.Engine.fade(function () {
          const slot = G.Save.latest();
          const ok = slot !== null && G.Save.load(slot);
          if (ok && G.Scenes.World) G.Engine.setScene(G.Scenes.World());
          else if (G.Scenes.Title) G.Engine.setScene(G.Scenes.Title());
        }, 0.5);
      } else {
        s.ended = true;
        G.Engine.fade(function () {
          if (G.Scenes.Title) G.Engine.setScene(G.Scenes.Title());
          else G.Engine.pop();
        }, 0.5);
      }
    };

    const openMenu = function (actor) {
      s.menu = { actor: actor, mode: 'command', idx: s.lastCmd || 0, skillIdx: 0, itemIdx: 0, swapIdx: 0, t: 0, msg: null, msgT: 0 };
      actor.pose = 'idle';
      tween(actor, -10, 0, 0.15);
      sfx('cursor');
    };

    const commandList = function (m) {
      const actor = m.actor;
      return [
        { id: 'attack', label: T('cmd_attack'), enabled: true, icon: 'sword' },
        { id: 'skills', label: T('cmd_skills'), enabled: actor.skills.length > 0, icon: 'tome' },
        { id: 'items', label: T('cmd_items'), enabled: C.itemList().length > 0, icon: 'potion' },
        { id: 'guard', label: T('cmd_guard'), enabled: true, icon: 'shield' },
        { id: 'swap', label: T('cmd_swap'), enabled: reserveMembers().length > 0, icon: 'feather' },
        { id: 'flee', label: T('cmd_flee'), enabled: canFlee, icon: 'feather' }
      ];
    };

    const skillRows = function (actor) {
      return actor.skills.map(function (sk) {
        const info = C.skillInfo(actor, sk.id, sk.level);
        return info ? { info: info, ok: C.canPay(actor, info) } : null;
      }).filter(Boolean);
    };

    const menuMsg = function (m, str) {
      m.msg = str;
      m.msgT = 1.4;
      sfx('error');
    };

    const beginTarget = function (m, mode, action, back) {
      const actor = m.actor;
      let list = [];
      if (mode === 'enemy' || mode === 'allEnemies') list = s.enemies.filter(function (u) { return u.alive; });
      else if (mode === 'ally' || mode === 'allAllies') list = s.allies.filter(function (u) { return u.alive || action.allowDead; });
      else if (mode === 'self') list = [actor];
      list.sort(function (a, b) { return a.home.y - b.home.y; });
      if (!list.length) {
        menuMsg(m, T('not_enough'));
        return;
      }
      let idx = 0;
      if (mode === 'enemy' && s.lastTarget && list.indexOf(s.lastTarget) >= 0) idx = list.indexOf(s.lastTarget);
      if (mode === 'ally') {
        if (action.allowDead) {
          const dead = list.findIndex(function (u) { return !u.alive; });
          if (dead >= 0) idx = dead;
        } else if (action.preferHurt) {
          let best = 0;
          list.forEach(function (u, i) {
            if (u.hp / u.stats.hp < list[best].hp / list[best].stats.hp) best = i;
          });
          idx = best;
        } else idx = Math.max(0, list.indexOf(actor));
      }
      m.target = { mode: mode, list: list, idx: idx, action: action, back: back };
      m.mode = 'target';
      sfx('confirm');
    };

    const commit = function (m, act) {
      if (act.kind !== 'swap' && act.kind !== 'flee' && act.kind !== 'guard') {
        const t = act.targets && act.targets.length === 1 ? act.targets[0] : null;
        if (t && t.side === 'enemy') s.lastTarget = t;
      }
      sfx('confirm');
      s.lastCmd = m.idx;
      tween(m.actor, 0, 0, 0.1);
      s.chosen = act;
    };

    const updateMenu = function (dt) {
      const m = s.menu;
      if (!m) return;
      m.t += dt;
      if (m.msgT > 0) m.msgT -= dt;
      const In = G.Input;
      if (!In) return;
      const pressed = function (a) { return In.pressed && In.pressed(a); };
      const rep = function (a) { return In.repeat ? In.repeat(a) : pressed(a); };
      const nav = function (idx, len, prev, next) {
        if (len <= 0) return 0;
        let i = idx;
        if (rep(prev || 'up')) i--;
        if (rep(next || 'down')) i++;
        i = (i + len) % len;
        if (i !== idx) sfx('cursor');
        return i;
      };
      if (m.mode === 'command') {
        const list = commandList(m);
        m.idx = nav(m.idx, list.length);
        if (pressed('confirm')) {
          const c = list[m.idx];
          if (c.id === 'attack') beginTarget(m, 'enemy', { kind: 'attack', info: C.basicAttack(m.actor) }, 'command');
          else if (c.id === 'skills') {
            if (!c.enabled) menuMsg(m, T('no_skills'));
            else {
              m.mode = 'skills';
              sfx('confirm');
            }
          } else if (c.id === 'items') {
            if (!c.enabled) menuMsg(m, T('no_items'));
            else {
              m.mode = 'items';
              m.itemIdx = clamp(m.itemIdx, 0, Math.max(0, C.itemList().length - 1));
              sfx('confirm');
            }
          } else if (c.id === 'guard') commit(m, { kind: 'guard' });
          else if (c.id === 'swap') {
            if (!c.enabled) menuMsg(m, T('no_reserve'));
            else {
              m.mode = 'swap';
              m.swapIdx = 0;
              sfx('confirm');
            }
          } else if (c.id === 'flee') commit(m, { kind: 'flee' });
        }
      } else if (m.mode === 'skills') {
        const rows = skillRows(m.actor);
        m.skillIdx = nav(m.skillIdx, rows.length);
        if (pressed('cancel')) {
          m.mode = 'command';
          sfx('cancel');
        } else if (pressed('confirm') && rows.length) {
          const r = rows[m.skillIdx];
          if (!r.ok) menuMsg(m, T('not_enough'));
          else {
            const tg = r.info.target;
            beginTarget(m, tg === 'self' ? 'self' : tg, { kind: 'skill', info: r.info, preferHurt: r.info.type === 'heal' }, 'skills');
          }
        }
      } else if (m.mode === 'items') {
        const items = C.itemList();
        if (!items.length) {
          m.mode = 'command';
          return;
        }
        m.itemIdx = nav(clamp(m.itemIdx, 0, items.length - 1), items.length);
        if (pressed('cancel')) {
          m.mode = 'command';
          sfx('cancel');
        } else if (pressed('confirm')) {
          const it = items[m.itemIdx];
          const mode = C.itemTargetMode(it.item);
          const eff = it.item.effect || {};
          const action = { kind: 'item', itemId: it.id, item: it.item, allowDead: !!eff.revive, preferHurt: !!(eff.heal || eff.healPct) };
          if (mode === 'none') commit(m, Object.assign(action, { targets: [m.actor] }));
          else beginTarget(m, mode, action, 'items');
        }
      } else if (m.mode === 'swap') {
        const res = reserveMembers();
        m.swapIdx = nav(m.swapIdx, res.length);
        if (pressed('cancel')) {
          m.mode = 'command';
          sfx('cancel');
        } else if (pressed('confirm') && res.length) commit(m, { kind: 'swap', memberId: res[m.swapIdx] });
      } else if (m.mode === 'target') {
        const tg = m.target;
        const single = tg.mode === 'enemy' || tg.mode === 'ally';
        if (single) {
          tg.idx = nav(tg.idx, tg.list.length, 'up', 'down');
          if (rep('left') || rep('right')) {
            tg.idx = (tg.idx + (rep('left') ? -1 : 1) + tg.list.length) % tg.list.length;
            sfx('cursor');
          }
        }
        if (pressed('cancel')) {
          m.mode = tg.back;
          m.target = null;
          sfx('cancel');
        } else if (pressed('confirm')) {
          const targets = single ? [tg.list[tg.idx]] : tg.list.slice();
          commit(m, Object.assign({}, tg.action, { targets: targets }));
        }
      }
    };

    const updateVictory = function (dt) {
      const v = s.victory;
      if (!v) return;
      v.t += dt;
      const dur = 1.4;
      let allDone = true;
      v.rows.forEach(function (r) {
        const total = r.segs.length;
        const prog = clamp((v.t - 0.6) / (dur + 0.45 * (total - 1)), 0, 1) * total;
        if (prog < total) allDone = false;
        const segIdx = Math.min(total - 1, Math.floor(prog));
        for (let i = 0; i < segIdx; i++) {
          if (r.segs[i].up && r.levelUps.indexOf(i) < 0) {
            r.levelUps.push(i);
            r.lastUpT = v.t;
            sfx('levelup');
            const c = homeCenter(r.unit);
            particles(c.x, c.y, 20, { color: ['#fff3a0', '#ffd24a', '#ffffff'], speed: 60, life: 1.2, gravity: -60, shape: 'star', jitter: 20 });
            fxSpawn('levelup', c.x, c.y);
          }
        }
        r.prog = prog;
      });
      if (v.t > 0.6 + dur && allDone) v.ready = true;
      const In = G.Input;
      if (In && In.pressed && In.pressed('confirm')) {
        if (!v.ready) {
          v.t = 100;
          v.ready = true;
        } else {
          sfx('confirm');
          v.closed = true;
        }
      }
    };

    const updateDefeat = function (dt) {
      const d = s.defeat;
      if (!d || s.ended) return;
      d.t += dt;
      if (d.t < 1.2) return;
      const In = G.Input;
      if (!In) return;
      const rep = function (a) { return In.repeat ? In.repeat(a) : In.pressed(a); };
      if (rep('up')) {
        d.idx = (d.idx + d.options.length - 1) % d.options.length;
        sfx('cursor');
      }
      if (rep('down')) {
        d.idx = (d.idx + 1) % d.options.length;
        sfx('cursor');
      }
      if (In.pressed('confirm')) {
        sfx('confirm');
        defeatChoose(d.options[d.idx]);
      }
    };

    const updateWorld = function (dt) {
      s.t += dt;
      for (let i = s.tweens.length - 1; i >= 0; i--) {
        const tw = s.tweens[i];
        if (tw.delay > 0) {
          tw.delay -= dt;
          continue;
        }
        tw.t += dt;
        const p = clamp(tw.t / tw.dur, 0, 1);
        const e = tw.ease(p);
        tw.u.ox = lerp(tw.fx, tw.tx, e);
        tw.u.oy = lerp(tw.fy, tw.ty, e);
        tw.u.hop = tw.arc ? Math.sin(p * Math.PI) * tw.arc : 0;
        if (p >= 1) {
          tw.u.hop = 0;
          s.tweens.splice(i, 1);
        }
      }
      allUnits().concat(s.fallen).forEach(function (u) {
        if (u.flash > 0) u.flash = Math.max(0, u.flash - dt * 4);
        if (u.hurtT > 0) u.hurtT -= dt;
        if (u.dying) u.dying += dt;
        const target = u.hp;
        if (u.dispHp === undefined) u.dispHp = target;
        u.dispHp += (target - u.dispHp) * (1 - Math.exp(-8 * dt));
      });
      for (let i = s.popups.length - 1; i >= 0; i--) {
        const p = s.popups[i];
        if (p.delay > 0) {
          p.delay -= dt;
          continue;
        }
        p.t += dt;
        if (p.t >= p.life) s.popups.splice(i, 1);
      }
      for (let i = s.effects.length - 1; i >= 0; i--) {
        const e = s.effects[i];
        e.t += dt;
        if (e.type === 'proj' && e.kind === 'fireball' && Math.random() < 0.8) {
          const p = projPos(e, clamp(e.t / e.life, 0, 1));
          particles(p.x, p.y, 1, { color: ['#ffe14a', '#ff7a2f'], speed: 10, life: 0.3, gravity: -40, size: 3 });
        }
        if (e.t >= e.life) s.effects.splice(i, 1);
      }
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.t += dt;
        p.vy += p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.t >= p.life) s.particles.splice(i, 1);
      }
      if (s.banner) {
        s.banner.t += dt;
        if (s.banner.t >= s.banner.life) s.banner = null;
      }
      if (s.bossIntro) s.bossIntro.t += dt;
      if (s.bossLine) s.bossLine.t += dt;
      if (s.flashScreen > 0) s.flashScreen = Math.max(0, s.flashScreen - dt * 2);
      if (s.bonusPulse > 0) s.bonusPulse = Math.max(0, s.bonusPulse - dt * 1.5);
      s.darkenV = lerp(s.darkenV || 0, s.darken, 1 - Math.exp(-6 * dt));
      if (G.FX && typeof G.FX.update === 'function') safe(function () { G.FX.update(dt); });
    };

    const projPos = function (e, p) {
      const x = lerp(e.x, e.x1, p);
      const y = lerp(e.y, e.y1, p) - Math.sin(p * Math.PI) * (e.arc || 0);
      return { x: x, y: y };
    };

    scene.enter = function () {
      if (s.entered) return;
      s.entered = true;
      if (G.FX && typeof G.FX.clear === 'function') safe(function () { G.FX.clear(); });
      if (G.Audio) {
        s.prevMusic = G.Audio.currentMusic ? safe(function () { return G.Audio.currentMusic(); }, null) : null;
        if (G.Audio.music) safe(function () { G.Audio.music(opts.music || (opts.boss ? 'boss' : 'battle')); });
      }
    };

    scene.exit = function () {
      if (G.FX && typeof G.FX.clear === 'function') safe(function () { G.FX.clear(); });
    };

    scene.update = function (dt) {
      if (!s.entered) scene.enter();
      updateWorld(dt);
      if (s.screen === 'victory') updateVictory(dt);
      else if (s.screen === 'defeat') updateDefeat(dt);
      else updateMenu(dt);
      stepCo(dt);
    };

    const drawShadow = function (ctx, u) {
      const m = metrics(u);
      const w = Math.max(18, m.w * 0.8);
      const lift = clamp(u.hop / 60 + Math.max(0, -u.oy) / 120, 0, 0.7);
      ctx.save();
      ctx.globalAlpha = (0.4 - lift * 0.4) * u.alpha * (u.dying ? Math.max(0, 1 - u.dying / 0.8) : 1);
      ctx.fillStyle = '#05030c';
      ctx.beginPath();
      ctx.ellipse(Math.round(u.home.x + u.ox), Math.round(u.home.y + (u.oy > 0 ? u.oy : 0)) - 1, w / 2 * (1 - lift * 0.5), 4 * (1 - lift * 0.5), 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    };

    const drawUnit = function (ctx, u) {
      if (u.dying && u.dying > 0.9) return;
      const m = metrics(u);
      const img = m.img;
      const scale = m.scale;
      ctx.save();
      let alpha = u.alpha;
      if (u.dying) alpha *= Math.max(0, 1 - u.dying / 0.9);
      ctx.globalAlpha = alpha;
      ctx.translate(Math.round(m.x), Math.round(m.feetY));
      const sx = (u.sx || 1) * scale;
      const sy = (u.sy || 1) * scale;
      ctx.scale(sx, sy);
      const dx = -Math.round(img.width / 2);
      const dy = -(spriteBounds(img).bottom);
      if (u.dying) {
        const k = clamp(u.dying / 0.9, 0, 1);
        const rows = 10;
        const rh = Math.ceil(img.height / rows);
        for (let r = 0; r < rows; r++) {
          const off = Math.sin(r * 1.7 + s.t * 30) * k * 8;
          ctx.drawImage(img, 0, r * rh, img.width, rh, dx + off, dy + r * rh - k * 6 * (rows - r) / rows, img.width, rh);
        }
        ctx.globalAlpha = alpha * k;
        ctx.drawImage(silhouette(img, '#ffffff'), dx, dy);
      } else {
        ctx.drawImage(img, dx, dy);
        if (u.flash > 0) {
          ctx.globalAlpha = alpha * Math.min(1, u.flash);
          ctx.drawImage(silhouette(img, '#ffffff'), dx, dy);
        }
        const isTarget = s.menu && s.menu.mode === 'target' && s.menu.target.list.indexOf(u) >= 0 && (s.menu.target.mode.indexOf('all') === 0 || s.menu.target.mode === 'self' || s.menu.target.list[s.menu.target.idx] === u);
        if (isTarget) {
          ctx.globalAlpha = alpha * (0.15 + 0.12 * Math.sin(s.t * 8));
          ctx.drawImage(silhouette(img, u.side === 'enemy' ? '#ffdd88' : '#88ffe8'), dx, dy);
        }
        if (u === s.current && u.side === 'ally' && s.menu) {
          ctx.globalAlpha = alpha * (0.08 + 0.06 * Math.sin(s.t * 5));
          ctx.drawImage(silhouette(img, '#fff3c8'), dx, dy);
        }
      }
      ctx.restore();
    };

    const unitNear = function (x, y) {
      let best = null;
      let bd = 40;
      allUnits().forEach(function (u) {
        if (!u.home || (u.dying && u.dying > 0.9)) return;
        const c = center(u);
        const d = Math.hypot(c.x - x, c.y - y);
        if (d < bd) { bd = d; best = u; }
      });
      return best;
    };

    const tintUnit = function (ctx, u, color, a) {
      if (a <= 0.01) return;
      const m = metrics(u);
      const img = m.img;
      if (!img) return;
      ctx.save();
      ctx.globalAlpha = Math.min(1, a) * (u.alpha === undefined ? 1 : u.alpha);
      ctx.translate(Math.round(m.x), Math.round(m.feetY));
      ctx.scale((u.sx || 1) * m.scale, (u.sy || 1) * m.scale);
      ctx.drawImage(silhouette(img, color), -Math.round(img.width / 2), -(spriteBounds(img).bottom));
      ctx.restore();
    };

    const drawBadge = function (ctx, x, y, b) {
      const col = STAT_COLORS[b.stat] || '#cccccc';
      ctx.save();
      ctx.fillStyle = '#0b0817';
      ctx.fillRect(x - 1, y - 1, 11, 11);
      ctx.fillStyle = b.up ? '#1f3a2a' : '#3a1a2e';
      ctx.fillRect(x, y, 9, 9);
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 9, 2);
      ctx.fillStyle = b.up ? '#9cffb8' : '#ff9ad0';
      if (b.stat === 'regen') {
        ctx.fillRect(x + 4, y + 3, 1, 5);
        ctx.fillRect(x + 2, y + 5, 5, 1);
      } else if (b.stat === 'dot') {
        ctx.fillStyle = '#b8ff6a';
        ctx.fillRect(x + 3, y + 4, 3, 4);
        ctx.fillRect(x + 4, y + 3, 1, 1);
      } else if (b.stat === 'stun') {
        ctx.fillStyle = '#ffe14a';
        ctx.fillRect(x + 4, y + 3, 1, 5);
        ctx.fillRect(x + 2, y + 5, 5, 1);
        ctx.fillRect(x + 3, y + 4, 3, 3);
      } else if (b.stat === 'taunt') {
        ctx.fillStyle = '#ff6a6a';
        ctx.fillRect(x + 4, y + 3, 1, 3);
        ctx.fillRect(x + 4, y + 7, 1, 1);
      } else if (b.stat === 'guard') {
        ctx.fillStyle = '#8fc8ff';
        ctx.fillRect(x + 2, y + 3, 5, 3);
        ctx.fillRect(x + 3, y + 6, 3, 1);
        ctx.fillRect(x + 4, y + 7, 1, 1);
      } else if (b.up) {
        ctx.fillRect(x + 4, y + 3, 1, 1);
        ctx.fillRect(x + 3, y + 4, 3, 1);
        ctx.fillRect(x + 2, y + 5, 5, 1);
        ctx.fillRect(x + 4, y + 6, 1, 2);
      } else {
        ctx.fillRect(x + 4, y + 3, 1, 2);
        ctx.fillRect(x + 2, y + 5, 5, 1);
        ctx.fillRect(x + 3, y + 6, 3, 1);
        ctx.fillRect(x + 4, y + 7, 1, 1);
      }
      ctx.restore();
      if (b.stat !== 'guard') {
        ctx.save();
        ctx.font = font(7);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'alphabetic';
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#0b0817';
        const tn = String(Math.min(99, b.turns));
        ctx.strokeText(tn, x + 11, y + 11);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(tn, x + 11, y + 11);
        ctx.restore();
      }
    };

    const drawUnitOverlay = function (ctx, u) {
      if (!u.alive || u.dying) return;
      const m = metrics(u);
      const list = C.buffSummary(u);
      const statLabelY = Math.round(m.top - 14);
      if (list.length) {
        const n = list.length;
        const bw = 12;
        let x = Math.round(m.x - (n * bw) / 2);
        list.forEach(function (b) {
          drawBadge(ctx, x, statLabelY, b);
          x += bw;
        });
      }
      if (u.side === 'enemy') {
        const w = clamp(Math.round(m.w * 0.9), 30, 64);
        const x = Math.round(u.home.x + u.ox - w / 2);
        const y = Math.round(u.home.y + 6);
        ctx.save();
        ctx.fillStyle = '#0b0817';
        ctx.fillRect(x - 1, y - 1, w + 2, 5);
        ctx.fillStyle = '#3a1a2a';
        ctx.fillRect(x, y, w, 3);
        const ghost = clamp(u.dispHp / u.stats.hp, 0, 1);
        const real = clamp(u.hp / u.stats.hp, 0, 1);
        ctx.fillStyle = '#ffe9c8';
        ctx.fillRect(x, y, Math.round(w * ghost), 3);
        ctx.fillStyle = real > 0.5 ? '#ff6a5a' : real > 0.25 ? '#ff9a3a' : '#ff3a5a';
        ctx.fillRect(x, y, Math.round(w * real), 3);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(x, y, Math.round(w * real), 1);
        ctx.restore();
        if (u.boss) {
          ctx.save();
          ctx.fillStyle = '#ffd24a';
          ctx.font = font(7);
          ctx.textAlign = 'center';
          ctx.fillText('★', x + w / 2, y + 13);
          ctx.restore();
        }
      }
      if (u === s.current && s.menu) {
        const bob = Math.sin(s.t * 6) * 2;
        drawArrow(ctx, m.x, statLabelY - 6 + bob - (list.length ? 2 : -10), '#ffe38a');
      }
    };

    const drawArrow = function (ctx, x, y, color) {
      x = Math.round(x);
      y = Math.round(y);
      ctx.save();
      ctx.fillStyle = '#0b0817';
      ctx.beginPath();
      ctx.moveTo(x - 6, y - 7);
      ctx.lineTo(x + 6, y - 7);
      ctx.lineTo(x, y + 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - 4, y - 6);
      ctx.lineTo(x + 4, y - 6);
      ctx.lineTo(x, y - 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillRect(x - 3, y - 6, 6, 1);
      ctx.restore();
    };

    const drawTargetCursors = function (ctx) {
      const m = s.menu;
      if (!m || m.mode !== 'target') return;
      const tg = m.target;
      const single = tg.mode === 'enemy' || tg.mode === 'ally';
      const list = single ? [tg.list[tg.idx]] : tg.list;
      list.forEach(function (u) {
        const mt = metrics(u);
        const bob = Math.sin(s.t * 7) * 2.5;
        const hasBadges = C.buffSummary(u).length > 0;
        drawArrow(ctx, mt.x, mt.top - (hasBadges ? 18 : 4) + bob, u.side === 'enemy' ? '#ffcf6e' : '#7ff0dc');
        ctx.save();
        ctx.globalAlpha = 0.5 + 0.3 * Math.sin(s.t * 6);
        ctx.strokeStyle = u.side === 'enemy' ? '#ffcf6e' : '#7ff0dc';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(Math.round(u.home.x + u.ox) + 0.5, Math.round(u.home.y) + 0.5, Math.max(14, mt.w * 0.5), 5, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
      });
    };

    const drawEffect = function (ctx, e) {
      const p = clamp(e.t / e.life, 0, 1);
      const col = e.color || '#fff';
      ctx.save();
      if (e.type === 'circle') {
        const a = p < 0.2 ? p / 0.2 : p > 0.75 ? (1 - p) / 0.25 : 1;
        const r = 26 * (0.6 + 0.4 * ease.outBack(Math.min(1, p * 3)));
        ctx.globalAlpha = a * 0.9;
        ctx.translate(Math.round(e.x), Math.round(e.y));
        ctx.scale(1, 0.32);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.shadowColor = col;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, TAU);
        ctx.stroke();
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, 0, TAU);
        ctx.stroke();
        ctx.rotate(s.t * 2);
        for (let i = 0; i < 6; i++) {
          const ang = i * TAU / 6;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
          ctx.lineTo(Math.cos(ang + TAU / 3) * r, Math.sin(ang + TAU / 3) * r);
          ctx.stroke();
        }
        for (let i = 0; i < 12; i++) {
          const ang = i * TAU / 12 - s.t * 3;
          ctx.fillStyle = col;
          ctx.fillRect(Math.cos(ang) * r * 0.86 - 1, Math.sin(ang) * r * 0.86 - 1, 2, 2);
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      } else if (e.type === 'aura') {
        const a = Math.sin(p * Math.PI);
        const big = e.big ? 1.6 : 1;
        ctx.globalCompositeOperation = 'lighter';
        const w = 30 * big;
        const tu = e.unit || unitNear(e.x, e.y);
        if (tu) tintUnit(ctx, tu, col, a * 0.55);
        else {
          const rg = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, w * 0.8);
          rg.addColorStop(0, col);
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = a * 0.35;
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(e.x, e.y, w * 0.8, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = a * 0.8;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
          const k = (p * 1.5 + i / 3) % 1;
          const yy = e.down ? e.y - 30 * big + k * 60 * big : e.y + 30 * big - k * 60 * big;
          ctx.globalAlpha = a * (1 - k) * 0.8;
          ctx.beginPath();
          ctx.ellipse(e.x, yy, w / 2 + 2, 4, 0, 0, TAU);
          ctx.stroke();
        }
      } else if (e.type === 'slash') {
        const dir = e.dir || -1;
        const r = e.big ? 30 : 22;
        const a0 = dir < 0 ? -2.2 : -0.9;
        const sweep = 2.0 * ease.outQuad(Math.min(1, p * 2));
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = e.color || '#fff';
        ctx.shadowColor = '#fff';
        ctx.shadowBlur = 6;
        if (e.claws) {
          ctx.lineWidth = 2;
          for (let k = -1; k <= 1; k++) {
            ctx.beginPath();
            ctx.moveTo(e.x - 12 + k * 6, e.y - 14);
            ctx.lineTo(e.x - 12 + k * 6 + 24 * Math.min(1, p * 3), e.y - 14 + 26 * Math.min(1, p * 3));
            ctx.stroke();
          }
        } else {
          ctx.lineWidth = (e.width || 4) * (1 - p);
          ctx.beginPath();
          if (dir < 0) ctx.arc(e.x, e.y, r, a0 + 3.4 - sweep, a0 + 3.4, false);
          else ctx.arc(e.x, e.y, r, a0, a0 + sweep, false);
          ctx.stroke();
          ctx.lineWidth = 1;
          ctx.beginPath();
          if (dir < 0) ctx.arc(e.x, e.y, r - 4, a0 + 3.4 - sweep, a0 + 3.4, false);
          else ctx.arc(e.x, e.y, r - 4, a0, a0 + sweep, false);
          ctx.stroke();
        }
      } else if (e.type === 'thrust') {
        const dir = e.dir || -1;
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3 * (1 - p);
        ctx.beginPath();
        ctx.moveTo(e.x - dir * 26 * (1 - p), e.y);
        ctx.lineTo(e.x + dir * 10, e.y);
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.fillRect(e.x - 1, e.y - 6 * (1 - p), 2, 12 * (1 - p));
      } else if (e.type === 'ring') {
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = col;
        ctx.lineWidth = 3 * (1 - p) + 1;
        ctx.beginPath();
        ctx.ellipse(e.x, e.y, (e.r || 26) * ease.outQuad(p), (e.r || 26) * 0.4 * ease.outQuad(p), 0, 0, TAU);
        ctx.stroke();
      } else if (e.type === 'star') {
        const r = (e.r || 18) * (0.4 + p);
        ctx.globalAlpha = 1 - p;
        ctx.fillStyle = col;
        ctx.beginPath();
        for (let k = 0; k < 16; k++) {
          const rr = k % 2 === 0 ? r : r * 0.3;
          const ang = k * Math.PI / 8 + 0.2;
          ctx.lineTo(e.x + Math.cos(ang) * rr, e.y + Math.sin(ang) * rr);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(e.x, e.y, r * 0.25, 0, TAU);
        ctx.fill();
      } else if (e.type === 'burst') {
        ctx.globalCompositeOperation = 'lighter';
        const r = (e.r || 24) * ease.outQuad(Math.min(1, p * 1.6));
        const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, Math.max(1, r));
        g.addColorStop(0, e.color2 || '#fff');
        g.addColorStop(0.5, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 1 - p;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(e.x, e.y, Math.max(1, r), 0, TAU);
        ctx.fill();
      } else if (e.type === 'shards') {
        ctx.globalAlpha = 1 - p * p;
        for (let k = 0; k < 7; k++) {
          const ang = k * TAU / 7 + 0.3;
          const d = 4 + 18 * ease.outQuad(p);
          const x = e.x + Math.cos(ang) * d;
          const y = e.y + Math.sin(ang) * d;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(ang);
          ctx.fillStyle = '#0b2a3a';
          ctx.beginPath();
          ctx.moveTo(-7, 0);
          ctx.lineTo(0, -3);
          ctx.lineTo(9, 0);
          ctx.lineTo(0, 3);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = k % 2 ? '#bff4ff' : '#7fd8ff';
          ctx.beginPath();
          ctx.moveTo(-6, 0);
          ctx.lineTo(0, -2);
          ctx.lineTo(8, 0);
          ctx.lineTo(0, 2);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else if (e.type === 'icefall') {
        const y = lerp(e.y - 90, e.y, ease.inQuad(p));
        ctx.fillStyle = '#bff4ff';
        ctx.strokeStyle = '#0b2a3a';
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.moveTo(e.x + k * 12, y - 20 + Math.abs(k) * 10);
          ctx.lineTo(e.x + k * 12 - 4, y - 34 + Math.abs(k) * 10);
          ctx.lineTo(e.x + k * 12 + 4, y - 34 + Math.abs(k) * 10);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (e.type === 'bolt' || e.type === 'charge') {
        if (e.type === 'charge') {
          ctx.globalAlpha = p;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(e.x, e.y, 3 + p * 5, 0, TAU);
          ctx.fill();
        } else {
          ctx.globalAlpha = p < 0.5 ? 1 : (1 - p) * 2;
          ctx.strokeStyle = '#fff';
          ctx.shadowColor = '#ffe14a';
          ctx.shadowBlur = 10;
          ctx.lineWidth = 3;
          ctx.beginPath();
          let x = e.x + 10;
          let y = 0;
          ctx.moveTo(x, y);
          const seg = 7;
          const seed = Math.floor(e.t * 20);
          for (let k = 1; k <= seg; k++) {
            y = e.y * k / seg;
            x = e.x + (k === seg ? 0 : Math.sin(k * 7.3 + seed) * 12);
            ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.strokeStyle = '#ffe14a';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      } else if (e.type === 'pillar') {
        const a = Math.sin(p * Math.PI);
        const w = (e.thin ? 14 : 28) * (0.5 + 0.5 * a);
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(e.x - w / 2, 0, e.x + w / 2, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.5, col);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = a;
        ctx.fillStyle = g;
        ctx.fillRect(e.x - w / 2, 0, w, e.y + 8);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = a * 0.7;
        ctx.fillRect(e.x - 1, 0, 2, e.y + 8);
      } else if (e.type === 'glyph') {
        ctx.globalAlpha = p;
        ctx.strokeStyle = col;
        ctx.translate(e.x, e.y);
        ctx.scale(1, 0.35);
        ctx.beginPath();
        ctx.arc(0, 0, 20 * p + 4, 0, TAU);
        ctx.stroke();
        ctx.rotate(p * 3);
        ctx.strokeRect(-12, -12, 24, 24);
      } else if (e.type === 'implode') {
        ctx.globalAlpha = 1 - p * 0.5;
        const r = 34 * (1 - ease.outQuad(p));
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x, e.y, Math.max(1, r), 0, TAU);
        ctx.stroke();
        ctx.fillStyle = '#1a0a2e';
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.8;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 10 * Math.sin(p * Math.PI) + 2, 0, TAU);
        ctx.fill();
      } else if (e.type === 'swirl') {
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          const r = 10 + k * 7;
          const a0 = p * 10 + k * 2;
          ctx.ellipse(e.x, e.y - k * 6, r, r * 0.45, 0, a0, a0 + 3.5);
          ctx.stroke();
        }
      } else if (e.type === 'hex') {
        const a = Math.sin(p * Math.PI);
        ctx.globalAlpha = a * 0.9;
        ctx.strokeStyle = col;
        ctx.fillStyle = 'rgba(111,195,255,0.18)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = k * TAU / 6 + Math.PI / 6;
          ctx.lineTo(e.x + Math.cos(ang) * 26, e.y + Math.sin(ang) * 30);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (e.type === 'quake') {
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = '#2a1a10';
        ctx.lineWidth = 2;
        ctx.beginPath();
        let x = e.x;
        ctx.moveTo(x, e.y);
        for (let k = 1; k < 8; k++) {
          x += e.dir * 14 * Math.min(1, p * 4);
          ctx.lineTo(x, e.y + Math.sin(k * 2.1) * 4);
        }
        ctx.stroke();
        ctx.strokeStyle = '#ffe9a8';
        ctx.lineWidth = 3 * (1 - p);
        ctx.beginPath();
        ctx.ellipse(e.x, e.y, 70 * ease.outQuad(p), 12 * ease.outQuad(p), 0, 0, TAU);
        ctx.stroke();
      } else if (e.type === 'vine') {
        const k = Math.sin(p * Math.PI);
        ctx.strokeStyle = '#2a4a1a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.quadraticCurveTo((e.x + e.x1) / 2, Math.min(e.y, e.y1) - 30, lerp(e.x, e.x1, k), lerp(e.y, e.y1, k));
        ctx.stroke();
        ctx.strokeStyle = '#7ac33a';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (e.type === 'cone') {
        const a = Math.sin(p * Math.PI);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a * 0.8;
        const ang = Math.atan2(e.y1 - e.y, e.x1 - e.x);
        const len = Math.hypot(e.x1 - e.x, e.y1 - e.y) * Math.min(1, p * 2);
        ctx.translate(e.x, e.y);
        ctx.rotate(ang);
        const g = ctx.createLinearGradient(0, 0, len, 0);
        g.addColorStop(0, '#fff3a0');
        g.addColorStop(0.5, col);
        g.addColorStop(1, 'rgba(255,60,20,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(len, -22);
        ctx.lineTo(len, 22);
        ctx.closePath();
        ctx.fill();
      } else if (e.type === 'stars') {
        const u = e.unit;
        const c = u ? metrics(u) : null;
        const cx = c ? c.x : e.x;
        const cy = c ? c.top - 4 : e.y;
        ctx.globalAlpha = p > 0.8 ? (1 - p) * 5 : 1;
        for (let k = 0; k < 3; k++) {
          const ang = s.t * 5 + k * TAU / 3;
          const x = cx + Math.cos(ang) * 10;
          const y = cy + Math.sin(ang) * 3;
          ctx.fillStyle = '#ffe14a';
          ctx.fillRect(Math.round(x) - 1, Math.round(y) - 2, 2, 4);
          ctx.fillRect(Math.round(x) - 2, Math.round(y) - 1, 4, 2);
        }
      } else if (e.type === 'coins') {
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = '#ffd24a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 6 + p * 24, 0, TAU);
        ctx.stroke();
      } else if (e.type === 'proj') {
        drawProjectile(ctx, e, p);
      }
      ctx.restore();
    };

    const drawProjectile = function (ctx, e, p) {
      const pos = projPos(e, p);
      const nxt = projPos(e, Math.min(1, p + 0.02));
      const ang = Math.atan2(nxt.y - pos.y, nxt.x - pos.x);
      ctx.translate(Math.round(pos.x), Math.round(pos.y));
      if (e.kind === 'arrow') {
        ctx.rotate(ang);
        ctx.scale(1.35, 1.35);
        ctx.fillStyle = '#0b0817';
        ctx.fillRect(-12, -1.5, 16, 3);
        ctx.fillStyle = '#c89a5a';
        ctx.fillRect(-11, -0.5, 14, 1);
        ctx.fillStyle = '#e8e8f0';
        ctx.beginPath();
        ctx.moveTo(7, 0);
        ctx.lineTo(2, -3);
        ctx.lineTo(2, 3);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ff6a5a';
        ctx.fillRect(-12, -3, 3, 2);
        ctx.fillRect(-12, 1, 3, 2);
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-28, -0.5, 16, 1);
      } else if (e.kind === 'fireball') {
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 10);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.35, '#ffe14a');
        g.addColorStop(0.7, '#ff7a2f');
        g.addColorStop(1, 'rgba(255,60,20,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, TAU);
        ctx.fill();
      } else if (e.kind === 'orb' || e.kind === 'glob' || e.kind === 'gust') {
        const col = e.color || '#b06bff';
        if (e.kind === 'gust') {
          ctx.rotate(ang);
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          for (let k = 0; k < 3; k++) {
            ctx.beginPath();
            ctx.arc(-k * 6, 0, 6 + k * 2, -1.2, 1.2);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = '#0b0817';
          ctx.beginPath();
          ctx.arc(0, 0, 6, 0, TAU);
          ctx.fill();
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, TAU);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-2, -3, 2, 2);
          ctx.globalAlpha = 0.4;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(-Math.cos(ang) * 6, -Math.sin(ang) * 6, 4, 0, TAU);
          ctx.fill();
        }
      } else if (e.kind === 'bomb') {
        ctx.rotate(p * 12);
        ctx.fillStyle = '#0b0817';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#3a3a5a';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#ffe14a';
        ctx.fillRect(3, -7, 2, 2);
      }
    };

    const drawParticles = function (ctx) {
      s.particles.forEach(function (p) {
        const a = 1 - p.t / p.life;
        ctx.globalAlpha = clamp(a, 0, 1);
        ctx.fillStyle = p.color;
        const x = Math.round(p.x);
        const y = Math.round(p.y);
        const z = p.size;
        if (p.shape === 'plus') {
          ctx.fillRect(x - z, y, z * 2 + 1, 1);
          ctx.fillRect(x, y - z, 1, z * 2 + 1);
        } else if (p.shape === 'star') {
          ctx.fillRect(x - 1, y, 3, 1);
          ctx.fillRect(x, y - 1, 1, 3);
        } else if (p.shape === 'up') {
          ctx.fillRect(x, y - 2, 1, 1);
          ctx.fillRect(x - 1, y - 1, 3, 1);
          ctx.fillRect(x - 2, y, 5, 1);
          ctx.fillRect(x, y + 1, 1, 2);
        } else if (p.shape === 'down') {
          ctx.fillRect(x, y - 2, 1, 2);
          ctx.fillRect(x - 2, y, 5, 1);
          ctx.fillRect(x - 1, y + 1, 3, 1);
          ctx.fillRect(x, y + 2, 1, 1);
        } else if (p.shape === 'diamond') {
          ctx.fillRect(x - 1, y, 3, 1);
          ctx.fillRect(x, y - 1, 1, 3);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(x, y, z * 0.7, 0, TAU);
          ctx.fill();
        } else if (p.shape === 'coin') {
          ctx.fillStyle = '#8a5a1a';
          ctx.fillRect(x - 2, y - 2, 4, 4);
          ctx.fillStyle = p.color;
          ctx.fillRect(x - 1, y - 2, 2, 4);
        } else if (p.shape === 'leaf') {
          ctx.fillRect(x - 1, y, 3, 1);
          ctx.fillRect(x, y - 1, 1, 1);
        } else {
          ctx.fillRect(x, y, z, z);
        }
      });
      ctx.globalAlpha = 1;
    };

    const drawPopups = function (ctx) {
      s.popups.forEach(function (p) {
        if (p.delay > 0) return;
        const t = p.t;
        const rise = 16 * ease.outCubic(Math.min(1, t / 0.3));
        const bounce = t > 0.3 ? Math.abs(Math.sin((t - 0.3) * 11)) * 5 * Math.exp(-(t - 0.3) * 6) : 0;
        const y = p.y - rise - bounce - Math.max(0, t - 0.75) * 12;
        const alpha = t > p.life - 0.3 ? (p.life - t) / 0.3 : 1;
        const pop = t < 0.12 ? 1.6 - (t / 0.12) * 0.6 : 1;
        ctx.save();
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.translate(Math.round(p.x), Math.round(y));
        ctx.scale(pop, pop);
        if (p.crit) {
          ctx.shadowColor = '#ff8a3a';
          ctx.shadowBlur = 8;
        }
        outlinedText(ctx, p.text, 0, 0, p.size, p.color, { stroke: p.size >= 14 ? 4 : 3 });
        ctx.shadowBlur = 0;
        if (p.sub) outlinedText(ctx, p.sub, 0, -p.size * 0.5 - 8, 9, p.subColor, { stroke: 3 });
        ctx.restore();
      });
    };

    const chipCache = new Map();
    const chipImage = function (u) {
      let c = chipCache.get(u);
      if (c) return c;
      const mc = makeCanvas(20, 20);
      const x = mc.ctx;
      let done = false;
      if (u.side === 'ally' && G.Art && typeof G.Art.portrait === 'function' && u.look) {
        const img = safe(function () { return G.Art.portrait(u.look, 'neutral'); }, null);
        if (img && img.width) {
          x.imageSmoothingEnabled = true;
          x.imageSmoothingQuality = 'high';
          x.drawImage(img, img.width * 0.18, img.height * 0.08, img.width * 0.64, img.height * 0.64, 0, 0, 20, 20);
          done = true;
        }
      }
      if (!done) {
        const saved = { pose: u.pose, hurtT: u.hurtT, guard: u.guard, alive: u.alive, dying: u.dying };
        u.pose = 'idle';
        u.hurtT = 0;
        u.guard = false;
        u.alive = true;
        const img = spriteOf(u);
        Object.assign(u, saved);
        const b = spriteBounds(img);
        const bw = b.right - b.left;
        const bh = b.bottom - b.top;
        const side = Math.max(8, Math.min(bw, bh, u.side === 'ally' ? 26 : 64));
        const sx = b.left + (bw - side) / 2;
        x.imageSmoothingEnabled = side > 24;
        x.drawImage(img, sx, b.top, side, side, 0, 0, 20, 20);
      }
      chipCache.set(u, mc.canvas);
      return mc.canvas;
    };

    const drawTimeline = function (ctx) {
      const order = C.predict(allUnits(), 8);
      if (!order.length) return;
      const n = order.length;
      const cw = 24;
      const x0 = Math.round(W / 2 - (n * cw + 8) / 2);
      const y0 = 6;
      ctx.save();
      ctx.fillStyle = 'rgba(11,8,23,0.6)';
      ctx.fillRect(x0 - 40, y0 - 2, n * cw + 52, 30);
      ctx.restore();
      text(ctx, T('order'), x0 - 36, y0 + 8, { size: 8, color: '#a69cc4' });
      order.forEach(function (u, i) {
        const first = i === 0;
        const size = first ? 24 : 20;
        const x = x0 + i * cw + (first ? 0 : 6);
        const y = y0 + (first ? 0 : 2);
        const col = u.side === 'ally' ? '#4fd1c5' : '#ff6b6b';
        ctx.save();
        ctx.fillStyle = '#0b0817';
        ctx.fillRect(x - 2, y - 2, size + 4, size + 4);
        ctx.fillStyle = first ? '#e8c06a' : col;
        ctx.fillRect(x - 1, y - 1, size + 2, size + 2);
        ctx.fillStyle = u.side === 'ally' ? '#1a2a3a' : '#3a1a2a';
        ctx.fillRect(x, y, size, size);
        ctx.drawImage(chipImage(u), x, y, size, size);
        if (first) {
          ctx.globalAlpha = 0.25 + 0.2 * Math.sin(s.t * 6);
          ctx.fillStyle = '#fff3c8';
          ctx.fillRect(x, y, size, size);
        }
        ctx.restore();
        if (i < n - 1) {
          ctx.save();
          ctx.fillStyle = '#6a6188';
          ctx.fillRect(x + size + 2, y + size / 2, 2, 1);
          ctx.restore();
        }
      });
    };

    const roleName = function (role) {
      const fb = { tank: 'Tank', assassin: 'Assassin', bruiser: 'Bruiser', mage: 'Mage', ranger: 'Ranger', support: 'Support', summoner: 'Summoner' };
      return tk('role_' + role, fb[role] || role);
    };

    const elementName = function (el) {
      return tk('element_' + el, el.charAt(0).toUpperCase() + el.slice(1));
    };

    const statShort = function (stat) {
      return tk('stat_' + stat + '_abbr', STAT_SHORT[stat] || String(stat).toUpperCase());
    };

    const drawInfoPanel = function (ctx, u, x, y) {
      const cls = C.classOf(u.classId);
      const role = C.roleOf(u.classId);
      const buffs = C.buffSummary(u).filter(function (b) { return b.stat !== 'regen' && b.stat !== 'dot' && b.stat !== 'stun' && b.stat !== 'taunt' && b.stat !== 'guard'; });
      const tags = C.buffSummary(u).filter(function (b) { return ['regen', 'dot', 'stun', 'taunt', 'guard'].indexOf(b.stat) >= 0; });
      const weak = u.side === 'enemy' ? u.weak.filter(function (e) { return u.revealed[e]; }) : [];
      const res = u.side === 'enemy' ? u.resist.filter(function (e) { return u.revealed[e]; }) : [];
      const unknown = u.side === 'enemy' && (u.weak.length + u.resist.length > weak.length + res.length);
      const w = 186;
      let h = 52;
      const buffLines = Math.ceil((buffs.length + tags.length) / 3);
      h += buffLines * 11;
      if (u.side === 'enemy') h += 11;
      panel(ctx, x, y, w, h, { style: u.side === 'enemy' ? 'dark' : 'default' });
      const nameCol = u.boss ? '#ffb02e' : '#fff0b8';
      text(ctx, u.name, x + 8, y + 6, { size: 11, color: nameCol, maxW: w - 60 });
      text(ctx, tr(STR.lv) + ' ' + u.level, x + w - 8, y + 7, { size: 9, color: '#a69cc4', align: 'right' });
      const clsColor = (cls && cls.color) || '#4fd1c5';
      const iconName = (cls && cls.icon) || C.ROLE_ICONS[role] || 'gem';
      icon(ctx, iconName, clsColor, x + 6, y + 18, 0.75);
      const clsName = cls ? tr(cls.name, u.classId) : tk('class_' + u.classId, u.classId);
      text(ctx, clsName + ' · ' + roleName(role), x + 20, y + 20, { size: 8, color: clsColor, weight: 'normal', maxW: w - 28 });
      bar(ctx, x + 8, y + 33, w - 16, 7, u.hp, u.stats.hp, 'hp', { key: 'bt_info_hp_' + u.uid, ticks: false });
      text(ctx, Math.max(0, Math.round(u.hp)) + '/' + u.stats.hp, x + w - 10, y + 32, { size: 8, align: 'right', color: '#ffffff' });
      text(ctx, 'HP', x + 10, y + 32, { size: 8, color: '#ffffff' });
      if (u.stats.mp > 0) bar(ctx, x + 8, y + 43, (w - 20) / 2, 3, u.mp, u.stats.mp, 'mp', { key: 'bt_info_mp_' + u.uid, ticks: false });
      if (u.stats.sp > 0) bar(ctx, x + 12 + (w - 20) / 2, y + 43, (w - 20) / 2, 3, u.sp, u.stats.sp, 'sp', { key: 'bt_info_sp_' + u.uid, ticks: false });
      let by = y + 50;
      const all = buffs.concat(tags);
      all.forEach(function (b, i) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const bx = x + 8 + col * 58;
        const yy = by + row * 11;
        drawBadge(ctx, bx, yy, b);
        let label;
        if (b.pct !== undefined) label = statShort(b.stat) + ' ' + (b.pct > 0 ? '+' : '') + Math.round(C.clamp(b.pct, -C.BUFF_CAP, C.BUFF_CAP)) + '%';
        else label = T(b.stat === 'guard' ? 'guard_tag' : b.stat);
        text(ctx, label, bx + 13, yy, { size: 8, color: b.up ? '#9cffb8' : '#ff9ad0', weight: 'normal', maxW: 44 });
      });
      by += buffLines * 11;
      if (u.side === 'enemy') {
        let tx = x + 8;
        const put = function (str, col) {
          text(ctx, str, tx, by, { size: 8, color: col, weight: 'normal' });
          tx += measure(ctx, str, 8, 'normal') + 5;
        };
        if (weak.length) put(T('weak_to') + ': ' + weak.map(elementName).join(', '), '#ffb347');
        if (res.length) put(T('resists') + ': ' + res.map(elementName).join(', '), '#a0a8c0');
        if (unknown) put('???', '#6a6188');
        if (!weak.length && !res.length && !unknown) put(T('weak_to') + ': —', '#6a6188');
      }
    };

    const drawPartyPanel = function (ctx) {
      const x = 128;
      const y = 274;
      const w = 508;
      const h = 82;
      panel(ctx, x, y, w, h);
      const rowH = 18;
      const n = s.allies.length;
      const y0 = y + Math.round((h - n * rowH) / 2) + 1;
      s.allies.forEach(function (u, i) {
        const ry = y0 + i * rowH;
        const active = u === s.current;
        const targeted = s.menu && s.menu.mode === 'target' && s.menu.target.list.indexOf(u) >= 0 && (s.menu.target.mode === 'allAllies' || s.menu.target.mode === 'self' || s.menu.target.list[s.menu.target.idx] === u);
        if (active || targeted) {
          ctx.save();
          ctx.fillStyle = targeted ? 'rgba(127,240,220,0.14)' : 'rgba(232,192,106,0.16)';
          ctx.fillRect(x + 5, ry - 1, w - 10, rowH - 1);
          ctx.fillStyle = targeted ? '#7ff0dc' : '#e8c06a';
          ctx.fillRect(x + 5, ry - 1, 2, rowH - 1);
          ctx.restore();
        }
        ctx.save();
        ctx.fillStyle = '#0b0817';
        ctx.fillRect(x + 10, ry, 16, 16);
        ctx.globalAlpha = u.alive ? 1 : 0.4;
        ctx.drawImage(chipImage(u), x + 10, ry, 16, 16);
        ctx.restore();
        const cls = C.classOf(u.classId);
        const nameCol = !u.alive ? '#ff6b6b' : active ? '#fff0b8' : '#f4ead5';
        text(ctx, u.name, x + 31, ry + 1, { size: 10, color: nameCol, maxW: 64 });
        text(ctx, tr(STR.lv) + u.level, x + 31, ry + 10, { size: 7, color: '#e8dcc0', weight: 'normal' });
        const hpCol = u.hp / u.stats.hp < 0.25 ? '#ff6b6b' : '#ffffff';
        bar(ctx, x + 100, ry + 4, 150, 8, u.hp, u.stats.hp, 'hp', { key: 'bt_hp_' + u.uid, ticks: false });
        text(ctx, 'HP', x + 103, ry + 3, { size: 8, color: '#ffffff' });
        text(ctx, Math.round(u.hp) + '/' + u.stats.hp, x + 247, ry + 3, { size: 8, align: 'right', color: hpCol });
        bar(ctx, x + 262, ry + 10, 96, 4, u.mp, u.stats.mp, 'mp', { key: 'bt_mp_' + u.uid, ticks: false });
        text(ctx, 'MP', x + 262, ry + 1, { size: 7, color: '#8cc8ff' });
        text(ctx, String(u.mp), x + 358, ry + 1, { size: 7, color: '#d8ecff', align: 'right' });
        bar(ctx, x + 370, ry + 10, 96, 4, u.sp, u.stats.sp, 'sp', { key: 'bt_sp_' + u.uid, ticks: false });
        text(ctx, 'SP', x + 370, ry + 1, { size: 7, color: '#b8f07a' });
        text(ctx, String(u.sp), x + 466, ry + 1, { size: 7, color: '#e4ffcc', align: 'right' });
        const tags = C.buffSummary(u);
        tags.slice(0, 3).forEach(function (b, k) {
          drawBadge(ctx, x + 472 + k * 11, ry + 3, b);
        });
      });
    };

    const drawCommandPanel = function (ctx) {
      const m = s.menu;
      const x = 4;
      const y = 274;
      const w = 120;
      const h = 82;
      panel(ctx, x, y, w, h, { style: m ? 'gold' : 'default' });
      if (!m) {
        const cur = s.current;
        if (cur && cur.side === 'enemy') {
          text(ctx, cur.name, x + w / 2, y + 30, { size: 10, color: '#ff9a8a', align: 'center', maxW: w - 12 });
        }
        return;
      }
      const list = commandList(m);
      list.forEach(function (c, i) {
        const ry = y + 6 + i * 11.6;
        const sel = i === m.idx && m.mode === 'command';
        const on = i === m.idx;
        if (on) {
          ctx.save();
          ctx.fillStyle = m.mode === 'command' ? 'rgba(232,192,106,0.22)' : 'rgba(255,255,255,0.08)';
          ctx.fillRect(x + 6, Math.round(ry), w - 12, 11);
          ctx.restore();
        }
        text(ctx, c.label, x + 22, Math.round(ry) + 1, { size: 9.5, maxW: w - 30, color: !c.enabled ? '#6a6188' : on ? '#fff0b8' : '#f4ead5' });
        if (sel) {
          if (G.UI && G.UI.cursor) G.UI.cursor(ctx, x + 19, Math.round(ry) + 6, s.t);
          else drawArrow(ctx, x + 14, Math.round(ry) + 9, '#ffe38a');
        }
      });
      if (m.msg && m.msgT > 0) {
        ctx.save();
        ctx.globalAlpha = clamp(m.msgT / 0.3, 0, 1);
        const tw = measure(ctx, m.msg, 10) + 20;
        panel(ctx, Math.round(W / 2 - tw / 2), 226, Math.round(tw), 22, { style: 'dark' });
        text(ctx, m.msg, W / 2, 232, { size: 10, align: 'center', color: '#ff9a8a' });
        ctx.restore();
      }
    };

    const targetLabel = function (t) {
      if (t === 'allEnemies') return T('all_enemies');
      if (t === 'allAllies') return T('all_allies');
      if (t === 'self') return T('self');
      if (t === 'ally') return T('one_ally');
      return T('one_enemy');
    };

    const drawListPanel = function (ctx, title, rows, idx, drawRow, desc) {
      const x = 268;
      const y = 128;
      const w = 206;
      const h = 142;
      panel(ctx, x, y, w, h, { title: title });
      const visible = 6;
      const start = clamp(idx - 2, 0, Math.max(0, rows.length - visible));
      for (let i = 0; i < Math.min(visible, rows.length); i++) {
        const ri = start + i;
        const ry = y + 12 + i * 14;
        const sel = ri === idx;
        if (sel) {
          ctx.save();
          ctx.fillStyle = 'rgba(232,192,106,0.2)';
          ctx.fillRect(x + 8, ry - 1, w - 16, 14);
          ctx.restore();
          if (G.UI && G.UI.cursor && s.menu.mode !== 'target') G.UI.cursor(ctx, x + 14, ry + 6, s.t);
        }
        drawRow(rows[ri], x + 18, ry, w - 30, sel);
      }
      if (rows.length > visible) {
        ctx.save();
        ctx.fillStyle = '#6a6188';
        ctx.fillRect(x + w - 6, y + 12, 2, visible * 14);
        ctx.fillStyle = '#e8c06a';
        const sh = Math.max(8, visible * 14 * visible / rows.length);
        ctx.fillRect(x + w - 6, y + 12 + (visible * 14 - sh) * (start / Math.max(1, rows.length - visible)), 2, sh);
        ctx.restore();
      }
      if (G.UI && G.UI.divider) G.UI.divider(ctx, x + 10, y + 99, w - 20);
      if (desc) {
        const lines = G.UI && G.UI.wrap ? G.UI.wrap(ctx, desc, w - 24, 8) : [desc];
        lines.slice(0, 2).forEach(function (ln, i) {
          text(ctx, ln, x + 12, y + 104 + i * 10, { size: 8, color: '#c8bfe0', weight: 'normal' });
        });
      }
      text(ctx, T('confirm_hint'), x + w - 10, y + h - 13, { size: 7, color: '#6a6188', align: 'right', weight: 'normal' });
    };

    const drawSubmenu = function (ctx) {
      const m = s.menu;
      if (!m) return;
      const mode = m.mode === 'target' ? m.target.back : m.mode;
      if (mode === 'skills') {
        const rows = skillRows(m.actor);
        const cur = rows[m.skillIdx];
        let desc = cur ? cur.info.desc : '';
        if (cur) desc = '[' + targetLabel(cur.info.target) + '] ' + desc;
        drawListPanel(ctx, T('cmd_skills'), rows, m.skillIdx, function (r, x, y, w) {
          const el = r.info.element;
          const col = r.info.type === 'heal' ? ELEMENT_COLORS.heal : r.info.type === 'buff' ? ELEMENT_COLORS.buff : r.info.type === 'debuff' ? ELEMENT_COLORS.debuff : el && el !== 'none' ? ELEMENT_COLORS[el] : '#e0d8f0';
          ctx.save();
          ctx.fillStyle = '#0b0817';
          ctx.fillRect(x, y + 3, 7, 7);
          ctx.fillStyle = col;
          ctx.fillRect(x + 1, y + 4, 5, 5);
          ctx.restore();
          text(ctx, r.info.name, x + 12, y, { size: 10, color: r.ok ? '#f4ead5' : '#6a6188', maxW: w - 88 });
          text(ctx, tr(STR.lv) + r.info.level, x + w - 66, y + 2, { size: 7, color: r.ok ? '#a69cc4' : '#4a4268', weight: 'normal' });
          const c = r.info.cost;
          let ctext = '—';
          let ccol = '#a69cc4';
          if (c.mp > 0 && c.sp > 0) {
            ctext = c.mp + ' MP ' + c.sp + ' SP';
            ccol = '#8cc8ff';
          } else if (c.mp > 0) {
            ctext = c.mp + ' MP';
            ccol = '#8cc8ff';
          } else if (c.sp > 0) {
            ctext = c.sp + ' SP';
            ccol = '#b8f07a';
          }
          text(ctx, ctext, x + w, y + 1, { size: ctext.length > 7 ? 7 : 9, color: r.ok ? ccol : '#6a4a5a', align: 'right' });
        }, desc);
      } else if (mode === 'items') {
        const items = C.itemList();
        const cur = items[clamp(m.itemIdx, 0, items.length - 1)];
        drawListPanel(ctx, T('cmd_items'), items, clamp(m.itemIdx, 0, items.length - 1), function (r, x, y, w) {
          icon(ctx, r.item.icon || 'potion', r.item.tier || 'common', x - 2, y - 2, 1);
          text(ctx, tr(r.item.name, r.id), x + 18, y, { size: 10, color: tierColor(r.item.tier), maxW: w - 50 });
          text(ctx, '×' + r.count, x + w, y + 1, { size: 9, color: '#f4ead5', align: 'right' });
        }, cur ? tr(cur.item.desc, '') : '');
      } else if (mode === 'swap') {
        const res = reserveMembers();
        drawListPanel(ctx, T('reserve'), res, m.swapIdx, function (id, x, y, w) {
          const mem = G.state.members[id];
          const ch = (G.DATA && G.DATA.characters && G.DATA.characters[id]) || {};
          const st = C.memberStats(mem);
          text(ctx, tr(ch.name, id), x, y, { size: 10, color: '#f4ead5', maxW: 90 });
          text(ctx, tr(STR.lv) + (mem.level || 1), x + 92, y + 2, { size: 8, color: '#a69cc4' });
          bar(ctx, x + 120, y + 4, w - 120, 5, mem.hp === undefined ? st.hp : mem.hp, st.hp, 'hp', { key: 'bt_sw_' + id, ticks: false });
        }, '');
      }
    };

    const drawTargetInfo = function (ctx) {
      const m = s.menu;
      if (!m || m.mode !== 'target') return;
      const tg = m.target;
      const u = tg.list[tg.idx] || tg.list[0];
      if (!u) return;
      const label = (tg.mode === 'allEnemies' || tg.mode === 'allAllies') ? targetLabel(tg.mode) : T('target_hint');
      const tw = measure(ctx, label, 10) + 24;
      panel(ctx, Math.round(W / 2 - tw / 2), 40, Math.round(tw), 20, { style: 'dark' });
      text(ctx, label, W / 2, 45, { size: 10, align: 'center', color: u.side === 'enemy' ? '#ffcf6e' : '#7ff0dc' });
      if (u.side === 'enemy') drawInfoPanel(ctx, u, 6, 40);
      else drawInfoPanel(ctx, u, W - 192, 40);
    };

    const drawBanner = function (ctx) {
      const b = s.banner;
      if (!b) return;
      const inT = clamp(b.t / 0.18, 0, 1);
      const outT = clamp((b.t - (b.life - 0.25)) / 0.25, 0, 1);
      const a = ease.outQuad(inT) * (1 - outT);
      const tw = measure(ctx, b.text, 12) + (b.icon ? 44 : 30);
      const w = Math.round(Math.max(120, tw));
      const x = Math.round(W / 2 - w / 2 + (1 - ease.outCubic(inT)) * -30);
      const y = 40;
      ctx.save();
      ctx.globalAlpha = a;
      panel(ctx, x, y, w, 24, { style: 'dark' });
      let tx = W / 2;
      if (b.icon) {
        icon(ctx, b.icon, b.iconColor, x + 10, y + 4, 1);
        tx += 8;
      }
      text(ctx, b.text, tx, y + 6, { size: 12, align: 'center', color: b.color });
      ctx.restore();
    };

    const drawBossIntro = function (ctx) {
      const bi = s.bossIntro;
      if (!bi) return;
      const t = bi.t;
      const a = t < 0.25 ? t / 0.25 : t > 1.5 ? Math.max(0, (1.8 - t) / 0.3) : 1;
      ctx.save();
      ctx.globalAlpha = a * 0.75;
      ctx.fillStyle = '#0b0817';
      ctx.fillRect(0, 120, W, 64);
      ctx.globalAlpha = a;
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, 'rgba(255,60,60,0)');
      g.addColorStop(0.5, '#ff4a4a');
      g.addColorStop(1, 'rgba(255,60,60,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 120, W, 2);
      ctx.fillRect(0, 182, W, 2);
      const slide = (1 - ease.outCubic(clamp(t / 0.4, 0, 1))) * 200;
      outlinedText(ctx, '⚠ ' + T('boss') + ' ⚠', W / 2 - slide, 136, 12, '#ff8a6a', { stroke: 3 });
      outlinedText(ctx, bi.name, W / 2 + slide, 162, 22, '#ffe38a', { stroke: 4 });
      ctx.restore();
    };

    const drawBossLine = function (ctx) {
      const bl = s.bossLine;
      if (!bl) return;
      const a = clamp(bl.t / 0.25, 0, 1);
      const x = 60;
      const y = 60;
      const w = W - 120;
      const h = 62;
      ctx.save();
      ctx.globalAlpha = a;
      panel(ctx, x, y, w, h, { style: 'dark' });
      const u = bl.unit;
      let pic = null;
      if (u.look && G.Art && G.Art.portrait) pic = safe(function () { return G.Art.portrait(u.look, 'angry'); }, null);
      ctx.fillStyle = '#0b0817';
      ctx.fillRect(x + 8, y + 7, 48, 48);
      if (pic) ctx.drawImage(pic, x + 8, y + 7, 48, 48);
      else ctx.drawImage(chipImage(u), x + 8, y + 7, 48, 48);
      text(ctx, bl.name, x + 66, y + 8, { size: 11, color: '#ff9a7a' });
      const shown = Math.floor(bl.t * 40);
      const str = bl.text.slice(0, shown);
      const lines = G.UI && G.UI.wrap ? G.UI.wrap(ctx, str, w - 80, 11) : [str];
      lines.slice(0, 3).forEach(function (ln, i) {
        text(ctx, ln, x + 66, y + 23 + i * 13, { size: 11, color: '#f4ead5', weight: 'normal' });
      });
      ctx.restore();
    };

    const drawBonusHud = function (ctx) {
      const b = s.bonus;
      const parts = [];
      if (b.gold) parts.push({ icon: 'coin', color: '#ffd24a', text: '×' + (1 + b.gold).toFixed(1).replace('.0', '') });
      if (b.xp) parts.push({ icon: 'tome', color: '#fff0a8', text: '×' + (1 + b.xp).toFixed(1).replace('.0', '') });
      if (b.skillPts) parts.push({ icon: 'gem', color: '#b48cff', text: '+' + b.skillPts });
      if (b.statPts) parts.push({ icon: 'gem', color: '#4fd1c5', text: '+' + b.statPts });
      if (!parts.length) return;
      const w = parts.length * 42 + 10;
      const x = W - w - 6;
      const y = 6;
      ctx.save();
      const k = s.bonusPulse || 0;
      panel(ctx, x, y, w, 24, { style: 'gold' });
      if (k > 0) {
        ctx.globalAlpha = k * 0.5;
        ctx.fillStyle = '#fff3a0';
        ctx.fillRect(x, y, w, 24);
        ctx.globalAlpha = 1;
      }
      parts.forEach(function (p, i) {
        const px = x + 6 + i * 42;
        icon(ctx, p.icon, p.color, px, y + 4, 1);
        text(ctx, p.text, px + 18, y + 7, { size: 9, color: p.color });
      });
      ctx.restore();
    };

    const drawVictory = function (ctx) {
      const v = s.victory;
      if (!v) return;
      const t = v.t;
      const a = clamp(t / 0.4, 0, 1);
      ctx.save();
      ctx.globalAlpha = a * 0.6;
      ctx.fillStyle = '#07051a';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      const titleScale = t < 0.35 ? 2 - ease.outBack(t / 0.35) : 1;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(W / 2, 30);
      ctx.scale(titleScale, titleScale);
      ctx.shadowColor = '#ffb02e';
      ctx.shadowBlur = 12;
      outlinedText(ctx, T('victory'), 0, 0, 26, '#ffe38a', { stroke: 5 });
      ctx.restore();
      for (let i = 0; i < 6; i++) {
        const sx = W / 2 - 90 + ((t * 60 + i * 37) % 180);
        const sy = 22 + Math.sin(t * 3 + i) * 10;
        ctx.save();
        ctx.globalAlpha = a * (0.4 + 0.4 * Math.sin(t * 5 + i));
        ctx.fillStyle = '#fff3a0';
        ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
        ctx.restore();
      }
      const slide = (1 - ease.outCubic(clamp((t - 0.2) / 0.4, 0, 1))) * 40;
      const px = 24;
      const py = 54 + slide;
      const pw = 380;
      const ph = 236;
      ctx.save();
      ctx.globalAlpha = clamp((t - 0.2) / 0.3, 0, 1);
      panel(ctx, px, py, pw, ph);
      const rowH = Math.min(56, Math.floor((ph - 12) / Math.max(1, v.rows.length)));
      v.rows.forEach(function (r, i) {
        const ry = py + 8 + i * rowH;
        const u = r.unit;
        ctx.save();
        ctx.fillStyle = '#0b0817';
        ctx.fillRect(px + 10, ry + 2, 34, 34);
        ctx.drawImage(chipImage(u), px + 11, ry + 3, 32, 32);
        ctx.restore();
        const prog = r.prog || 0;
        const segIdx = Math.min(r.segs.length - 1, Math.floor(prog));
        const seg = r.segs[segIdx];
        const f = prog >= r.segs.length ? 1 : prog - segIdx;
        const frac = lerp(seg.from, seg.to, f);
        const level = seg.level;
        text(ctx, u.name, px + 52, ry + 2, { size: 11, color: u.alive ? '#fff0b8' : '#ff9a8a' });
        text(ctx, tr(STR.lv) + ' ' + level, px + 160, ry + 3, { size: 10, color: r.levelUps.length ? '#ffe38a' : '#c8bfe0' });
        text(ctx, '+' + r.gain + ' ' + T('exp'), px + pw - 14, ry + 3, { size: 10, color: '#fff0a8', align: 'right' });
        bar(ctx, px + 52, ry + 18, pw - 66, 6, frac, 1, 'xp', { key: 'bt_vxp_' + u.uid, instant: true, ticks: false });
        if (r.levelUps.length) {
          const since = v.t - (r.lastUpT || 0);
          const pop = since < 0.25 ? 1.4 - since / 0.25 * 0.4 : 1;
          ctx.save();
          ctx.translate(px + 260, ry + 8);
          ctx.scale(pop, pop);
          ctx.shadowColor = '#ffd24a';
          ctx.shadowBlur = 6 + 3 * Math.sin(s.t * 6);
          outlinedText(ctx, T('level_up'), 0, 0, 10, '#ffe14a', { stroke: 3 });
          ctx.restore();
          const evs = r.levelUps.map(function (k) { return r.segs[k].up; });
          let line = '';
          const newSk = [];
          let sp = 0;
          let ap = 0;
          evs.forEach(function (ev) {
            (ev.newSkills || []).forEach(function (id) { newSk.push(skillName(id)); });
            sp += ev.gainedSkillPoints || 0;
            ap += ev.gainedStatPoints || 0;
          });
          if (newSk.length) line = T('new_skill', { name: newSk.join(', ') });
          else line = T('points_gain', { a: ap, s: sp });
          text(ctx, line, px + 52, ry + 27, { size: 8, color: newSk.length ? '#b48cff' : '#4fd1c5', weight: 'normal', maxW: pw - 66 });
        }
      });
      ctx.restore();
      const rx = 414;
      const ry0 = 54 + slide;
      const rw = 202;
      ctx.save();
      ctx.globalAlpha = clamp((t - 0.35) / 0.3, 0, 1);
      panel(ctx, rx, ry0, rw, 236);
      const rwd = v.rw;
      let y = ry0 + 10;
      icon(ctx, 'coin', '#ffd24a', rx + 10, y - 2, 1);
      text(ctx, T('gold'), rx + 30, y, { size: 10, color: '#c8bfe0' });
      const goldShown = Math.round(rwd.gold * clamp((t - 0.5) / 0.8, 0, 1));
      text(ctx, '+' + (G.UI && G.UI.formatNum ? G.UI.formatNum(goldShown) : goldShown), rx + rw - 12, y, { size: 11, color: '#ffd24a', align: 'right' });
      y += 16;
      icon(ctx, 'tome', '#fff0a8', rx + 10, y - 2, 1);
      text(ctx, T('exp'), rx + 30, y, { size: 10, color: '#c8bfe0' });
      text(ctx, '+' + rwd.xp, rx + rw - 12, y, { size: 11, color: '#fff0a8', align: 'right' });
      y += 18;
      const b = s.bonus;
      if (b.gold || b.xp || b.skillPts || b.statPts) {
        if (G.UI && G.UI.divider) G.UI.divider(ctx, rx + 10, y - 3, rw - 20);
        text(ctx, T('bonus'), rx + 10, y + 1, { size: 9, color: '#ffb02e' });
        y += 13;
        const lines = [];
        if (b.gold) lines.push([T('bonus_gold', { p: Math.round(b.gold * 100) }), '#ffd24a', rwd.baseGold + ' → ' + rwd.gold]);
        if (b.xp) lines.push([T('bonus_xp', { p: Math.round(b.xp * 100) }), '#fff0a8', rwd.baseXp + ' → ' + rwd.xp]);
        if (b.skillPts) lines.push([T('bonus_skill', { n: b.skillPts }), '#b48cff', '']);
        if (b.statPts) lines.push([T('bonus_stat', { n: b.statPts }), '#4fd1c5', '']);
        lines.forEach(function (ln) {
          const pulse = 0.75 + 0.25 * Math.sin(s.t * 4);
          ctx.save();
          ctx.globalAlpha *= pulse;
          text(ctx, '✦ ' + ln[0], rx + 12, y, { size: 9, color: ln[1], weight: 'normal' });
          ctx.restore();
          if (ln[2]) text(ctx, ln[2], rx + rw - 12, y, { size: 8, color: '#a69cc4', align: 'right', weight: 'normal' });
          y += 11;
        });
        y += 4;
      }
      if (G.UI && G.UI.divider) G.UI.divider(ctx, rx + 10, y - 3, rw - 20);
      text(ctx, T('drops'), rx + 10, y + 1, { size: 9, color: '#e8c06a' });
      y += 14;
      const ids = Object.keys(rwd.drops);
      if (!ids.length) text(ctx, T('none'), rx + 14, y, { size: 9, color: '#6a6188', weight: 'normal' });
      ids.slice(0, 6).forEach(function (id, i) {
        const it = G.DATA && G.DATA.items && G.DATA.items[id];
        const dy = y + i * 16;
        const appear = clamp((t - 0.8 - i * 0.15) / 0.2, 0, 1);
        ctx.save();
        ctx.globalAlpha *= appear;
        if (it) icon(ctx, it.icon || 'potion', it.tier || 'common', rx + 12, dy - 3, 1);
        text(ctx, it ? tr(it.name, id) : id, rx + 32, dy, { size: 9, color: it ? tierColor(it.tier) : '#f4ead5', maxW: rw - 70 });
        text(ctx, '×' + rwd.drops[id], rx + rw - 12, dy, { size: 9, color: '#f4ead5', align: 'right' });
        ctx.restore();
      });
      ctx.restore();
      if (v.ready) {
        const blink = 0.5 + 0.5 * Math.sin(s.t * 5);
        ctx.save();
        ctx.globalAlpha = 0.5 + blink * 0.5;
        text(ctx, '▶ ' + T('continue'), W - 20, H - 22, { size: 10, align: 'right', color: '#fff0b8' });
        ctx.restore();
      }
    };

    const drawDefeat = function (ctx) {
      const d = s.defeat;
      const t = d ? d.t : (s.screen === 'defeatFade' ? (s.defFadeT = (s.defFadeT || 0) + 1 / 60) : 0);
      const a = clamp(t / 1.0, 0, 1);
      ctx.save();
      ctx.globalAlpha = a * 0.8;
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1a0410');
      g.addColorStop(1, '#05020a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = a;
      ctx.shadowColor = '#ff2a4a';
      ctx.shadowBlur = 14;
      outlinedText(ctx, T('defeat'), W / 2, 110 - (1 - a) * 20, 30, '#ff6a7a', { stroke: 5 });
      ctx.shadowBlur = 0;
      text(ctx, T('defeat_sub'), W / 2, 136, { size: 11, align: 'center', color: '#c8a0b0', weight: 'normal' });
      for (let i = 0; i < 24; i++) {
        const x = (i * 53 + Math.sin(i) * 20) % W;
        const y = H - ((s.t * (10 + i % 5 * 4) + i * 31) % H);
        ctx.globalAlpha = a * 0.35;
        ctx.fillStyle = '#8a8098';
        ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
      }
      ctx.restore();
      if (!d || d.t < 1.2) return;
      const labels = { retry: T('retry'), load: T('load_save'), title: T('to_title') };
      const w = 200;
      const h = d.options.length * 18 + 14;
      const x = W / 2 - w / 2;
      const y = 170;
      panel(ctx, x, y, w, h, { style: 'dark' });
      d.options.forEach(function (o, i) {
        const ry = y + 8 + i * 18;
        if (i === d.idx) {
          ctx.save();
          ctx.fillStyle = 'rgba(255,106,122,0.18)';
          ctx.fillRect(x + 8, ry - 1, w - 16, 16);
          ctx.restore();
          if (G.UI && G.UI.cursor) G.UI.cursor(ctx, x + 22, ry + 7, s.t);
        }
        text(ctx, labels[o], x + 30, ry + 1, { size: 11, color: i === d.idx ? '#fff0b8' : '#c8bfe0' });
      });
    };

    scene.draw = function (ctx) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      drawBackground(ctx, bgName, s.t);
      if (s.darkenV > 0.01) {
        ctx.save();
        ctx.globalAlpha = s.darkenV;
        ctx.fillStyle = '#12030a';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      const units = allUnits().slice().sort(function (a, b) { return (a.home.y + a.oy) - (b.home.y + b.oy); });
      units.forEach(function (u) {
        if (!(u.dying && u.dying > 0.9)) drawShadow(ctx, u);
      });
      s.effects.forEach(function (e) {
        if (e.type === 'circle' || e.type === 'glyph' || e.type === 'quake') drawEffect(ctx, e);
      });
      units.forEach(function (u) { drawUnit(ctx, u); });
      s.effects.forEach(function (e) {
        if (e.type !== 'circle' && e.type !== 'glyph' && e.type !== 'quake') drawEffect(ctx, e);
      });
      drawParticles(ctx);
      if (G.FX && typeof G.FX.draw === 'function') safe(function () { G.FX.draw(ctx); });
      if (s.screen !== 'victory') {
        units.forEach(function (u) { drawUnitOverlay(ctx, u); });
        drawTargetCursors(ctx);
      }
      drawPopups(ctx);
      if (s.flashScreen > 0) {
        ctx.save();
        ctx.globalAlpha = s.flashScreen;
        ctx.fillStyle = s.flashColor;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      if (s.screen !== 'victory' && s.screen !== 'defeat' && s.screen !== 'defeatFade') {
        drawTimeline(ctx);
        drawBonusHud(ctx);
        drawPartyPanel(ctx);
        drawCommandPanel(ctx);
        drawSubmenu(ctx);
        drawTargetInfo(ctx);
        drawBanner(ctx);
        drawBossIntro(ctx);
        drawBossLine(ctx);
      }
      if (s.screen === 'victory') drawVictory(ctx);
      if (s.screen === 'defeat' || s.screen === 'defeatFade') drawDefeat(ctx);
      ctx.restore();
    };

    scene.state = s;
    buildUnits();
    startCo(mainLoop(false));
    return scene;
  };
})();
