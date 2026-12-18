(function () {
  const G = window.G = window.G || {};

  const L = (pt, en, it, es, ja) => ({ pt, en, it, es, ja });

  const STAT_KEYS = ['hp', 'mp', 'sp', 'atk', 'mag', 'def', 'res', 'spd', 'crit'];
  const REGEN_KEYS = ['hpRegen', 'mpRegen', 'spRegen'];
  const PER_POINT = { hp: 8, mp: 5, sp: 5, atk: 1, mag: 1, def: 1, res: 1, spd: 1, crit: 0.5 };
  const MAX_LEVEL = 60;

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const data = (key) => (G.DATA && G.DATA[key]) || {};

  const say = (key, params, fallback) => {
    if (typeof G.t === 'function') {
      const s = G.t(key, params);
      if (s && s !== key) return s;
    }
    let out = fallback;
    if (typeof G.tr === 'function') out = G.tr(fallback);
    else if (fallback && typeof fallback === 'object') out = fallback.en || fallback.pt || '';
    Object.keys(params || {}).forEach((k) => {
      out = String(out).split('{' + k + '}').join(params[k]);
    });
    return out;
  };

  const tr = (v, d) => {
    if (v === undefined || v === null) return d || '';
    if (typeof v === 'string') return v;
    if (typeof G.tr === 'function') return G.tr(v);
    return v.en || v.pt || d || '';
  };

  const roundStat = (k, v) => (k === 'crit' ? Math.round(v * 10) / 10 : Math.round(v));

  const classBase = (classId, level) => {
    const cls = data('classes')[classId] || data('classes').knight || {};
    const base = cls.base || {};
    const growth = cls.growth || {};
    const lv = Math.max(1, num(level, 1));
    const out = {};
    STAT_KEYS.forEach((k) => {
      out[k] = roundStat(k, num(base[k], k === 'hp' ? 100 : 5) + num(growth[k], 0) * (lv - 1));
    });
    return out;
  };

  const emptyStats = () => {
    const o = {};
    STAT_KEYS.forEach((k) => { o[k] = 0; });
    return o;
  };

  const fieldBuffs = (member) => {
    const list = [];
    const st = G.state || {};
    if (Array.isArray(st.fieldBuffs)) st.fieldBuffs.forEach((b) => list.push(b));
    if (member && Array.isArray(member.fieldBuffs)) member.fieldBuffs.forEach((b) => list.push(b));
    return list.filter((b) => b && b.stat);
  };

  const get = (member) => {
    const out = {};
    if (!member) {
      STAT_KEYS.forEach((k) => { out[k] = 0; });
      REGEN_KEYS.forEach((k) => { out[k] = 0; });
      return out;
    }
    const base = member.base || classBase(member.classId, member.level);
    const alloc = member.alloc || {};
    const flat = {};
    STAT_KEYS.forEach((k) => {
      flat[k] = num(base[k], 0) + num(alloc[k], 0) * PER_POINT[k];
    });
    const cls = data('classes')[member.classId] || {};
    const rg = cls.regen || {};
    const regen = { hpRegen: num(rg.hp, 0.02), mpRegen: num(rg.mp, 0.04), spRegen: num(rg.sp, 0.05) };
    const items = data('items');
    const equip = member.equip || {};
    Object.keys(equip).forEach((slot) => {
      const it = equip[slot] ? items[equip[slot]] : null;
      if (!it || !it.stats) return;
      Object.keys(it.stats).forEach((k) => {
        if (flat[k] !== undefined) flat[k] += num(it.stats[k], 0);
        else if (regen[k] !== undefined) regen[k] += num(it.stats[k], 0);
      });
    });
    const pct = {};
    fieldBuffs(member).forEach((b) => {
      const p = num(b.pct, 0);
      pct[b.stat] = (pct[b.stat] || 0) + (Math.abs(p) <= 1.5 ? p : p / 100);
    });
    STAT_KEYS.forEach((k) => {
      let v = flat[k] * (1 + Math.max(-0.6, Math.min(0.6, pct[k] || 0)));
      if (k === 'crit') v = Math.max(0, Math.min(100, v));
      else v = Math.max(k === 'hp' || k === 'spd' ? 1 : 0, v);
      out[k] = roundStat(k, v);
    });
    REGEN_KEYS.forEach((k) => { out[k] = Math.round(regen[k] * 1000) / 1000; });
    return out;
  };

  const xpToNext = (level) => {
    const lv = Math.max(1, num(level, 1));
    return Math.round(20 * Math.pow(lv, 1.6) + 15 * lv);
  };

  const treeFor = (member) => {
    if (!member) return [];
    const trees = data('skillTrees');
    return trees[member.id] || trees[member.classId] || [];
  };

  const unlockedAt = (member, level) => treeFor(member)
    .filter((n) => n && num(n.req && n.req.level, 1) === level && data('skills')[n.skill])
    .map((n) => n.skill);

  const healFull = (member) => {
    const s = get(member);
    member.hp = s.hp;
    member.mp = s.mp;
    member.sp = s.sp;
  };

  const gainXp = (member, amount) => {
    const events = [];
    if (!member) return events;
    member.xp = num(member.xp, 0) + Math.max(0, Math.round(num(amount, 0)));
    member.level = num(member.level, 1);
    while (member.level < MAX_LEVEL && member.xp >= xpToNext(member.level)) {
      member.xp -= xpToNext(member.level);
      member.level += 1;
      member.base = classBase(member.classId, member.level);
      const sp = 1 + (member.level % 5 === 0 ? 1 : 0);
      member.statPoints = num(member.statPoints, 0) + 3;
      member.skillPoints = num(member.skillPoints, 0) + sp;
      healFull(member);
      events.push({ level: member.level, gainedStatPoints: 3, gainedSkillPoints: sp, newSkills: unlockedAt(member, member.level), memberId: member.id });
    }
    if (member.level >= MAX_LEVEL) member.xp = 0;
    return events;
  };

  const allocate = (member, stat, n) => {
    const k = Math.max(1, Math.floor(num(n, 1)));
    if (!member || PER_POINT[stat] === undefined) return false;
    if (num(member.statPoints, 0) < k) return false;
    const before = get(member);
    member.alloc = member.alloc || emptyStats();
    member.alloc[stat] = num(member.alloc[stat], 0) + k;
    member.statPoints -= k;
    const after = get(member);
    if (stat === 'hp' || stat === 'mp' || stat === 'sp') {
      member[stat] = Math.min(after[stat], num(member[stat], before[stat]) + (after[stat] - before[stat]));
    }
    return true;
  };

  const SLOTS = ['weapon', 'armor', 'clothes', 'griffin', 'accessory'];

  const slotOf = (it) => {
    if (!it) return null;
    if (G.KIND_SLOT && G.KIND_SLOT[it.kind]) return G.KIND_SLOT[it.kind];
    return SLOTS.indexOf(it.kind) >= 0 ? it.kind : null;
  };

  const canEquip = (member, itemId) => {
    const it = data('items')[itemId];
    if (!member || !it) return { ok: false, reason: say('equip_cannot', {}, L('Não pode equipar', 'Cannot equip', 'Impossibile equipaggiare', 'No se puede equipar', '装備できません')) };
    const slot = slotOf(it);
    if (!slot) return { ok: false, reason: say('equip_cannot', {}, L('Não pode equipar', 'Cannot equip', 'Impossibile equipaggiare', 'No se puede equipar', '装備できません')) };
    const req = it.req || {};
    if (req.level && num(member.level, 1) < req.level) {
      return { ok: false, reason: say('equip_req_level', { level: req.level }, L('Requer nível {level}', 'Requires Level {level}', 'Richiede livello {level}', 'Requiere nivel {level}', 'レベル{level}以上が必要')) };
    }
    if (Array.isArray(req.classes) && req.classes.length && req.classes.indexOf(member.classId) < 0) {
      const names = req.classes.map((c) => tr((data('classes')[c] || {}).name, c)).join(', ');
      return { ok: false, reason: say('equip_req_class', { class: names }, L('Classe exigida: {class}', 'Class required: {class}', 'Classe richiesta: {class}', 'Clase requerida: {class}', '必要クラス：{class}')) };
    }
    if (it.kind === 'weapon' && it.wtype) {
      const cls = data('classes')[member.classId] || {};
      const allowed = cls.weaponTypes || [];
      if (allowed.indexOf(it.wtype) < 0) {
        const wname = typeof G.t === 'function' && G.t('wtype_' + it.wtype) !== 'wtype_' + it.wtype ? G.t('wtype_' + it.wtype) : it.wtype;
        return { ok: false, reason: say('equip_req_wtype', { wtype: wname }, L('Esta classe não usa {wtype}', 'This class can\'t wield a {wtype}', 'Questa classe non può usare {wtype}', 'Esta clase no puede usar {wtype}', 'このクラスは{wtype}を装備できない')) };
      }
    }
    if (req.stats) {
      const eq = Object.assign({}, member.equip || {});
      eq[slot] = null;
      const s = get(Object.assign({}, member, { equip: eq }));
      const keys = Object.keys(req.stats);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (num(s[k], 0) < num(req.stats[k], 0)) {
          const sname = typeof G.t === 'function' && G.t('stat_' + k) !== 'stat_' + k ? G.t('stat_' + k) : k.toUpperCase();
          return { ok: false, reason: say('equip_req_stat', { stat: sname, value: req.stats[k] }, L('Requer {stat} {value}', 'Requires {stat} {value}', 'Richiede {stat} {value}', 'Requiere {stat} {value}', '{stat}{value}以上が必要')) };
        }
      }
    }
    return { ok: true, reason: '' };
  };

  const effectiveSkill = (member, skillId) => {
    const sk = data('skills')[skillId];
    if (!sk) return null;
    const owned = member && member.skills ? num(member.skills[skillId], 0) : 0;
    const level = Math.max(1, Math.min(num(sk.maxLevel, 5), owned || 1));
    const power = Math.round(num(sk.power, 1) * (1 + (level - 1) * 0.12) * 1000) / 1000;
    return Object.assign({}, sk, { level, power, cost: Object.assign({}, sk.cost || {}) });
  };

  const treeNode = (member, skillId) => treeFor(member).find((n) => n && n.skill === skillId) || null;

  const canLearn = (member, skillId) => {
    const node = treeNode(member, skillId);
    const sk = data('skills')[skillId];
    if (!member || !node || !sk) return { ok: false, reason: say('skill_locked', {}, L('Bloqueada', 'Locked', 'Bloccata', 'Bloqueada', '未解放')) };
    const cur = num((member.skills || {})[skillId], 0);
    if (cur >= num(sk.maxLevel, 5)) return { ok: false, reason: say('skill_maxed', {}, L('Nível máximo', 'Maxed', 'Livello massimo', 'Nivel máximo', '最大レベル')) };
    const req = node.req || {};
    if (num(member.level, 1) < num(req.level, 1)) {
      return { ok: false, reason: say('skill_req_level', { level: req.level }, L('Requer nível {level}', 'Requires Level {level}', 'Richiede livello {level}', 'Requiere nivel {level}', 'レベル{level}以上が必要')) };
    }
    const missing = (req.skills || []).find((id) => !num((member.skills || {})[id], 0));
    if (missing) {
      const nm = tr((data('skills')[missing] || {}).name, missing);
      return { ok: false, reason: say('skill_req_skill', { skill: nm }, L('Requer: {skill}', 'Requires: {skill}', 'Richiede: {skill}', 'Requiere: {skill}', '前提スキル：{skill}')) };
    }
    const cost = Math.max(1, num(node.cost, 1));
    if (num(member.skillPoints, 0) < cost) {
      return { ok: false, reason: say('skill_no_points', {}, L('Pontos insuficientes', 'Not enough points', 'Punti insufficienti', 'Puntos insuficientes', 'ポイントが足りません')) };
    }
    return { ok: true, reason: '', cost };
  };

  const learn = (member, skillId) => {
    const r = canLearn(member, skillId);
    if (!r.ok) return r;
    member.skills = member.skills || {};
    member.skills[skillId] = num(member.skills[skillId], 0) + 1;
    member.skillPoints -= r.cost;
    return { ok: true, level: member.skills[skillId] };
  };

  const starterSkills = (member) => {
    member.skills = member.skills || {};
    treeFor(member).forEach((n) => {
      if (n && (n.starter || num(n.cost, 1) === 0) && num(n.req && n.req.level, 1) <= num(member.level, 1) && data('skills')[n.skill]) {
        if (!member.skills[n.skill]) member.skills[n.skill] = 1;
      }
    });
  };

  G.Stats = {
    KEYS: STAT_KEYS,
    PER_POINT,
    MAX_LEVEL,
    classBase,
    get,
    xpToNext,
    gainXp,
    allocate,
    canEquip,
    effectiveSkill,
    tree: treeFor,
    canLearn,
    learn,
    starterSkills,
    healFull,
    slotOf
  };
})();
