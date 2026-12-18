(function () {
  const G = window.G = window.G || {};

  const STAT_KEYS = ['hp', 'mp', 'sp', 'atk', 'mag', 'def', 'res', 'spd', 'crit'];
  const BUFF_CAP = 60;
  const ELEMENTS = ['fire', 'ice', 'thunder', 'holy', 'dark', 'wind'];
  const MAGIC_ANIMS = ['fire', 'ice', 'thunder', 'holy', 'dark', 'wind', 'poison'];
  const SUPPORT_ANIMS = ['heal', 'buff', 'debuff', 'shield'];
  const ROLE_ICONS = { tank: 'shield', assassin: 'dagger', bruiser: 'axe', mage: 'orb', ranger: 'bow', support: 'cross', summoner: 'eye' };
  const DEFAULT_LOOK = { skin: '#f2c9a0', hair: '#6b4a2b', hairStyle: 'short', eyes: '#3b6fb6', outfit: '#3d5a99', outfit2: '#2a3d66', accent: '#ffcc55', build: 'medium', extra: [] };

  let uidCounter = 0;

  const num = function (v, d) {
    return typeof v === 'number' && isFinite(v) ? v : d;
  };

  const clamp = function (v, a, b) {
    return v < a ? a : v > b ? b : v;
  };

  const randf = function (a, b) {
    return a + Math.random() * (b - a);
  };

  const data = function (key) {
    return (G.DATA && G.DATA[key]) || {};
  };

  const normPct = function (p, fallback) {
    const v = num(p, fallback);
    return Math.abs(v) <= 1.5 ? v * 100 : v;
  };

  const normChance = function (c) {
    if (typeof c !== 'number') return 1;
    return c > 1 ? c / 100 : c;
  };

  const text = function (v, fallback) {
    if (v === undefined || v === null || v === '') return fallback || '';
    if (typeof G.tr === 'function') return G.tr(v);
    if (typeof v === 'string') return v;
    return v.pt || v.en || fallback || '';
  };

  const classOf = function (classId) {
    return data('classes')[classId] || null;
  };

  const roleOf = function (classId) {
    const c = classOf(classId);
    if (c && c.role) return c.role;
    const guess = { knight: 'tank', tank: 'tank', assassin: 'assassin', bruiser: 'bruiser', mage: 'mage', ranger: 'ranger', cleric: 'support', spellblade: 'bruiser', summoner: 'summoner' };
    return guess[classId] || 'bruiser';
  };

  const regenFrac = function (v, max, d) {
    const r = num(v, d);
    if (r <= 0) return 0;
    if (r < 1) return Math.max(1, Math.round(max * r));
    return Math.round(r);
  };

  const skillDef = function (id) {
    return data('skills')[id] || null;
  };

  const C = G.Combat = {
    STAT_KEYS: STAT_KEYS,
    ELEMENTS: ELEMENTS,
    BUFF_CAP: BUFF_CAP,
    ROLE_ICONS: ROLE_ICONS,
    clamp: clamp,
    normPct: normPct,
    text: text,
    classOf: classOf,
    roleOf: roleOf,
    skillDef: skillDef
  };

  C.memberStats = function (member) {
    let s = null;
    if (G.Stats && typeof G.Stats.get === 'function') {
      try {
        s = G.Stats.get(member);
      } catch (e) {
        s = null;
      }
    }
    if (!s) {
      s = {};
      const base = member.base || {};
      const alloc = member.alloc || {};
      STAT_KEYS.forEach(function (k) {
        s[k] = num(base[k], k === 'hp' ? 100 : 10) + num(alloc[k], 0);
      });
      const cls = classOf(member.classId);
      const rg = (cls && cls.regen) || {};
      s.hpRegen = num(rg.hp, 0.02);
      s.mpRegen = num(rg.mp, 0.04);
      s.spRegen = num(rg.sp, 0.05);
    }
    return s;
  };

  C.makeAlly = function (memberId, slot) {
    const st = G.state || {};
    const member = (st.members && st.members[memberId]) || (G.Party && G.Party.member && G.Party.member(memberId));
    if (!member) return null;
    const ch = data('characters')[memberId] || {};
    const s = C.memberStats(member);
    const maxHp = Math.max(1, Math.round(num(s.hp, 100)));
    const maxMp = Math.max(0, Math.round(num(s.mp, 20)));
    const maxSp = Math.max(0, Math.round(num(s.sp, 20)));
    const hp = clamp(Math.round(num(member.hp, maxHp)), 0, maxHp);
    const skills = [];
    const owned = member.skills || {};
    Object.keys(owned).forEach(function (sid) {
      if (owned[sid] > 0 && skillDef(sid)) skills.push({ id: sid, level: owned[sid] });
    });
    const weapon = member.equip && member.equip.weapon ? data('items')[member.equip.weapon] : null;
    const u = C.baseUnit('ally', slot);
    Object.assign(u, {
      id: memberId,
      memberId: memberId,
      member: member,
      name: text(ch.name, memberId),
      look: ch.look || DEFAULT_LOOK,
      classId: member.classId || ch.classId || 'knight',
      level: num(member.level, 1),
      stats: {
        hp: maxHp, mp: maxMp, sp: maxSp,
        atk: num(s.atk, 10), mag: num(s.mag, 10), def: num(s.def, 5), res: num(s.res, 5),
        spd: Math.max(1, num(s.spd, 10)), crit: num(s.crit, 5)
      },
      regen: {
        hp: regenFrac(s.hpRegen, maxHp, 0.02),
        mp: regenFrac(s.mpRegen, maxMp, 0.04),
        sp: regenFrac(s.spRegen, maxSp, 0.05)
      },
      hp: hp,
      mp: clamp(Math.round(num(member.mp, maxMp)), 0, maxMp),
      sp: clamp(Math.round(num(member.sp, maxSp)), 0, maxSp),
      alive: hp > 0,
      skills: skills,
      wtype: weapon ? weapon.wtype : null,
      weak: [],
      resist: []
    });
    u.dispHp = u.hp;
    return u;
  };

  C.makeEnemy = function (enemyId, slot) {
    const def = data('enemies')[enemyId];
    const e = def || { id: enemyId, name: enemyId, classId: 'bruiser', level: 1, stats: {}, skills: [], ai: 'aggressive', sprite: { type: 'slime', colors: ['#6fd06f'], size: 1 }, xp: 5, gold: 5, drops: [] };
    const st = e.stats || {};
    const maxHp = Math.max(1, Math.round(num(st.hp, 40)));
    const maxMp = Math.max(0, Math.round(num(st.mp, 20)));
    const maxSp = Math.max(0, Math.round(num(st.sp, 20)));
    const cls = classOf(e.classId);
    const rg = (cls && cls.regen) || {};
    const u = C.baseUnit('enemy', slot);
    Object.assign(u, {
      id: enemyId,
      def: e,
      name: text(e.name, enemyId),
      sprite: e.sprite || { type: 'slime', colors: [], size: 1 },
      look: e.look || null,
      classId: e.classId || 'bruiser',
      level: num(e.level, 1),
      boss: !!e.boss,
      ai: e.ai || 'aggressive',
      stats: {
        hp: maxHp, mp: maxMp, sp: maxSp,
        atk: num(st.atk, 8), mag: num(st.mag, 8), def: num(st.def, 4), res: num(st.res, 4),
        spd: Math.max(1, num(st.spd, 8)), crit: num(st.crit, 3)
      },
      regen: {
        hp: e.boss ? 0 : regenFrac(rg.hp, maxHp, 0.01),
        mp: regenFrac(rg.mp, maxMp, 0.04),
        sp: regenFrac(rg.sp, maxSp, 0.05)
      },
      hp: maxHp,
      mp: maxMp,
      sp: maxSp,
      alive: true,
      skills: (e.skills || []).filter(function (sid) { return !!skillDef(sid); }).map(function (sid) { return { id: sid, level: 1 + Math.min(4, Math.floor(num(e.level, 1) / 12)) }; }),
      weak: (e.weak || []).slice(),
      resist: (e.resist || []).slice(),
      phases: (e.phases || []).slice().sort(function (a, b) { return num(b.hpBelow, 0) - num(a.hpBelow, 0); }),
      phaseIndex: 0
    });
    u.dispHp = u.hp;
    return u;
  };

  C.baseUnit = function (side, slot) {
    uidCounter++;
    return {
      uid: uidCounter,
      side: side,
      slot: slot,
      buffs: [],
      regens: [],
      dots: [],
      stun: 0,
      taunt: 0,
      guard: false,
      revealed: {},
      next: 0,
      home: { x: 0, y: 0 },
      ox: 0,
      oy: 0,
      hop: 0,
      pose: 'idle',
      flash: 0,
      alpha: 1,
      sx: 1,
      sy: 1,
      shake: 0,
      tint: 0,
      seed: Math.random() * 10
    };
  };

  C.buffTotal = function (u, stat) {
    let t = 0;
    for (let i = 0; i < u.buffs.length; i++) if (u.buffs[i].stat === stat) t += u.buffs[i].pct;
    return clamp(t, -BUFF_CAP, BUFF_CAP);
  };

  C.stat = function (u, key) {
    const base = num(u.stats[key], 0);
    const pct = C.buffTotal(u, key);
    return Math.max(key === 'crit' ? 0 : 1, base * (1 + pct / 100));
  };

  C.addBuff = function (u, stat, pct, turns) {
    const p = Math.round(pct);
    if (!p) return;
    const t = Math.max(1, Math.round(num(turns, 3)));
    const same = u.buffs.find(function (b) { return b.stat === stat && Math.sign(b.pct) === Math.sign(p) && b.pct === p; });
    if (same) {
      same.turns = Math.max(same.turns, t);
      return;
    }
    u.buffs.push({ stat: stat, pct: p, turns: t });
    let total = 0;
    u.buffs.forEach(function (b) { if (b.stat === stat) total += b.pct; });
    while (Math.abs(total) > BUFF_CAP + 40 && u.buffs.length) {
      const idx = u.buffs.findIndex(function (b) { return b.stat === stat; });
      if (idx < 0) break;
      total -= u.buffs[idx].pct;
      u.buffs.splice(idx, 1);
    }
  };

  C.buffSummary = function (u) {
    const out = [];
    const seen = {};
    u.buffs.forEach(function (b) {
      const key = b.stat + (b.pct > 0 ? '+' : '-');
      if (!seen[key]) {
        seen[key] = { stat: b.stat, up: b.pct > 0, turns: b.turns, pct: 0 };
        out.push(seen[key]);
      }
      seen[key].pct += b.pct;
      seen[key].turns = Math.max(seen[key].turns, b.turns);
    });
    if (u.regens.length) out.push({ stat: 'regen', up: true, turns: Math.max.apply(null, u.regens.map(function (r) { return r.turns; })) });
    if (u.dots.length) out.push({ stat: 'dot', up: false, turns: Math.max.apply(null, u.dots.map(function (r) { return r.turns; })) });
    if (u.stun > 0) out.push({ stat: 'stun', up: false, turns: u.stun });
    if (u.taunt > 0) out.push({ stat: 'taunt', up: true, turns: u.taunt });
    if (u.guard) out.push({ stat: 'guard', up: true, turns: 1 });
    return out;
  };

  C.skillInfo = function (u, sid, level) {
    const sk = skillDef(sid);
    if (!sk) return null;
    const lvl = Math.max(1, num(level, 1));
    let power = num(sk.power, 1);
    let cost = sk.cost || {};
    let scaled = false;
    if (u.side === 'ally' && u.member && G.Stats && typeof G.Stats.effectiveSkill === 'function') {
      try {
        const eff = G.Stats.effectiveSkill(u.member, sid);
        if (eff && typeof eff === 'object') {
          if (typeof eff.power === 'number') {
            power = eff.power;
            scaled = true;
          }
          if (eff.cost) cost = eff.cost;
        }
      } catch (e) {
        scaled = false;
      }
    }
    if (!scaled) power = power * (1 + (lvl - 1) * 0.12);
    return {
      id: sid,
      skill: sk,
      name: text(sk.name, sid),
      desc: text(sk.desc, ''),
      type: sk.type || 'physical',
      target: sk.target || 'enemy',
      power: power,
      hits: Math.max(1, num(sk.hits, 1)),
      anim: sk.anim || (sk.type === 'magical' ? 'fire' : 'slash'),
      element: sk.element || 'none',
      effects: sk.effects || [],
      cost: { mp: Math.max(0, Math.round(num(cost.mp, 0))), sp: Math.max(0, Math.round(num(cost.sp, 0))) },
      level: lvl
    };
  };

  C.canPay = function (u, info) {
    return u.mp >= info.cost.mp && u.sp >= info.cost.sp;
  };

  C.pay = function (u, info) {
    u.mp = Math.max(0, u.mp - info.cost.mp);
    u.sp = Math.max(0, u.sp - info.cost.sp);
  };

  C.basicAnim = function (u) {
    if (u.side === 'ally') {
      if (u.wtype === 'bow') return 'arrow';
      if (!u.wtype && roleOf(u.classId) === 'ranger') return 'arrow';
      if (u.wtype === 'dagger') return 'thrust';
      if (u.wtype === 'axe') return 'heavy';
      return 'slash';
    }
    const t = u.sprite && u.sprite.type;
    const map = { wolf: 'bite', beast: 'bite', slime: 'bounce', bat: 'swoop', golem: 'heavy', mage: 'dark', spirit: 'wind', plant: 'poison', drake: 'fire', skeleton: 'slash', bandit: 'slash', knight: 'slash', humanoid: 'slash', boss: 'heavy' };
    return map[t] || 'slash';
  };

  C.basicAttack = function (u) {
    const anim = C.basicAnim(u);
    const magic = u.side === 'enemy' && ['dark', 'wind', 'fire'].indexOf(anim) >= 0 && (u.sprite.type === 'mage' || u.sprite.type === 'spirit');
    return {
      id: 'attack',
      basic: true,
      name: '',
      type: magic ? 'magical' : 'physical',
      target: 'enemy',
      power: 1,
      hits: 1,
      anim: anim,
      element: 'none',
      effects: [],
      cost: { mp: 0, sp: 0 },
      level: 1
    };
  };

  C.motionFor = function (u, info) {
    const anim = info.anim;
    const t = u.side === 'enemy' && u.sprite ? u.sprite.type : null;
    if (info.type === 'heal' || info.type === 'buff' || info.type === 'debuff') return 'cast';
    if (SUPPORT_ANIMS.indexOf(anim) >= 0) return 'cast';
    if (info.type === 'magical' || MAGIC_ANIMS.indexOf(anim) >= 0) {
      if (t === 'drake' && anim === 'fire') return 'breath';
      if (t === 'plant' && anim === 'poison') return 'spit';
      return 'cast';
    }
    if (anim === 'arrow' || anim === 'rain') return 'shoot';
    if (t) {
      const m = { wolf: 'lunge', beast: 'lunge', slime: 'bounce', bat: 'swoop', golem: 'slam', drake: 'lunge', boss: 'leap', plant: 'whip', spirit: 'swoop', mage: 'melee' };
      if (m[t]) return m[t];
    }
    if (anim === 'heavy') return 'leap';
    return 'melee';
  };

  C.fxFor = function (info) {
    const map = { bite: 'slash', bounce: 'hit', swoop: 'slash' };
    return map[info.anim] || info.anim || 'hit';
  };

  C.calcDamage = function (actor, target, info) {
    const magical = info.type === 'magical';
    const off = magical ? C.stat(actor, 'mag') : C.stat(actor, 'atk');
    const dfn = magical ? C.stat(target, 'res') : C.stat(target, 'def');
    let dmg = off * info.power * (100 / (100 + dfn)) * randf(0.9, 1.1) * 4;
    const critChance = clamp(C.stat(actor, 'crit') / 100, 0, 0.75);
    const crit = Math.random() < critChance;
    if (crit) dmg *= 1.75;
    let weak = false;
    let resist = false;
    if (info.element && info.element !== 'none') {
      if (target.weak.indexOf(info.element) >= 0) {
        dmg *= 1.5;
        weak = true;
      } else if (target.resist.indexOf(info.element) >= 0) {
        dmg *= 0.5;
        resist = true;
      }
    }
    if (target.guard) dmg *= 0.5;
    return { amount: Math.max(1, Math.round(dmg)), crit: crit, weak: weak, resist: resist };
  };

  C.healAmount = function (actor, target, info) {
    const v = C.stat(actor, 'mag') * info.power * 2.2 + target.stats.hp * 0.08;
    return Math.max(1, Math.round(v * randf(0.95, 1.05)));
  };

  C.itemDamage = function (user, target, dmg) {
    const magical = dmg.type === 'magical';
    const p = num(dmg.power, 1);
    const dfn = magical ? C.stat(target, 'res') : C.stat(target, 'def');
    let base;
    if (p > 10) base = p;
    else base = Math.max(C.stat(user, magical ? 'mag' : 'atk'), 12) * p * 4;
    let v = base * (100 / (100 + dfn)) * randf(0.9, 1.1);
    if (dmg.element && target.weak.indexOf(dmg.element) >= 0) v *= 1.5;
    if (target.guard) v *= 0.5;
    return Math.max(1, Math.round(v));
  };

  C.applyHp = function (u, delta) {
    const before = u.hp;
    u.hp = clamp(Math.round(u.hp + delta), 0, u.stats.hp);
    if (u.hp <= 0) u.alive = false;
    return u.hp - before;
  };

  C.restore = function (u, key, delta) {
    const before = u[key];
    u[key] = clamp(Math.round(u[key] + delta), 0, u.stats[key]);
    return u[key] - before;
  };

  C.startTurn = function (u) {
    const ev = { hp: 0, mp: 0, sp: 0, dot: 0, stunned: false, expired: [] };
    if (u.guard) {
      u.guard = false;
    }
    let hpGain = u.regen.hp;
    let mpGain = u.regen.mp;
    let spGain = u.regen.sp;
    u.regens.forEach(function (r) {
      if (r.stat === 'mp') mpGain += r.amount;
      else if (r.stat === 'sp') spGain += r.amount;
      else hpGain += r.amount;
      r.turns--;
    });
    u.regens = u.regens.filter(function (r) { return r.turns > 0; });
    let dot = 0;
    u.dots.forEach(function (d) {
      dot += d.amount;
      d.turns--;
    });
    u.dots = u.dots.filter(function (d) { return d.turns > 0; });
    ev.hp = C.restore(u, 'hp', hpGain);
    ev.mp = C.restore(u, 'mp', mpGain);
    ev.sp = C.restore(u, 'sp', spGain);
    if (dot > 0) {
      ev.dot = -C.applyHp(u, -Math.min(dot, u.hp - (u.boss ? 1 : 0)));
      if (u.hp <= 0) u.alive = false;
    }
    u.buffs.forEach(function (b) { b.turns--; });
    const expired = u.buffs.filter(function (b) { return b.turns <= 0; });
    u.buffs = u.buffs.filter(function (b) { return b.turns > 0; });
    ev.expired = expired;
    if (u.taunt > 0) u.taunt--;
    if (u.stun > 0 && u.alive) {
      u.stun--;
      ev.stunned = true;
    }
    return ev;
  };

  C.effectRecipients = function (actor, info, targets, kind) {
    const offensiveTarget = info.target === 'enemy' || info.target === 'allEnemies';
    const friendly = ['buff', 'regen', 'cleanse', 'taunt', 'shield'].indexOf(kind) >= 0;
    if (kind === 'taunt') return [actor];
    if (friendly) return offensiveTarget ? [actor] : targets.filter(function (t) { return t.alive; });
    return offensiveTarget ? targets.filter(function (t) { return t.alive; }) : [];
  };

  C.applyEffects = function (actor, info, targets) {
    const out = [];
    (info.effects || []).forEach(function (eff) {
      const kind = eff.kind;
      const list = C.effectRecipients(actor, info, targets, kind);
      const chance = normChance(eff.chance);
      list.forEach(function (t) {
        if (Math.random() > chance) return;
        if (kind === 'buff' || kind === 'shield') {
          const stat = eff.stat || (kind === 'shield' ? 'def' : 'atk');
          C.addBuff(t, stat, Math.abs(normPct(eff.pct, 0.2)), eff.turns);
          out.push({ unit: t, kind: 'buff', stat: stat });
        } else if (kind === 'debuff') {
          const stat = eff.stat || 'def';
          C.addBuff(t, stat, -Math.abs(normPct(eff.pct, 0.2)), eff.turns);
          out.push({ unit: t, kind: 'debuff', stat: stat });
        } else if (kind === 'regen') {
          const stat = eff.stat === 'mp' || eff.stat === 'sp' ? eff.stat : 'hp';
          const amount = Math.max(1, Math.round(t.stats[stat] * Math.abs(normPct(eff.pct, 0.08)) / 100));
          t.regens.push({ stat: stat, amount: amount, turns: Math.max(1, num(eff.turns, 3)) });
          out.push({ unit: t, kind: 'regen', stat: stat });
        } else if (kind === 'dot') {
          const pct = Math.abs(normPct(eff.pct, 0.06)) / 100;
          const casterStat = Math.max(C.stat(actor, 'mag'), C.stat(actor, 'atk'));
          const amount = Math.max(1, Math.round(Math.min(t.stats.hp * pct, casterStat * 1.6 + t.stats.hp * 0.02)));
          t.dots.push({ amount: amount, turns: Math.max(1, num(eff.turns, 3)) });
          out.push({ unit: t, kind: 'dot' });
        } else if (kind === 'stun') {
          if (t.boss && Math.random() < 0.6) {
            out.push({ unit: t, kind: 'resistStun' });
            return;
          }
          t.stun = Math.max(t.stun, Math.max(1, num(eff.turns, 1)));
          out.push({ unit: t, kind: 'stun' });
        } else if (kind === 'taunt') {
          t.taunt = Math.max(t.taunt, Math.max(1, num(eff.turns, 2)));
          out.push({ unit: t, kind: 'taunt' });
        } else if (kind === 'cleanse') {
          C.cleanse(t);
          out.push({ unit: t, kind: 'cleanse' });
        }
      });
    });
    return out;
  };

  C.cleanse = function (u) {
    u.buffs = u.buffs.filter(function (b) { return b.pct > 0; });
    u.dots = [];
    u.stun = 0;
  };

  C.alive = function (list) {
    return list.filter(function (u) { return u.alive; });
  };

  C.speedOf = function (u) {
    return Math.max(1, C.stat(u, 'spd'));
  };

  C.initTimes = function (units) {
    units.forEach(function (u) {
      u.next = (100 / C.speedOf(u)) * randf(0.35, 1);
    });
  };

  C.nextActor = function (units) {
    let best = null;
    units.forEach(function (u) {
      if (u.alive && (!best || u.next < best.next)) best = u;
    });
    return best;
  };

  C.advance = function (u) {
    u.next += (100 / C.speedOf(u)) * randf(0.92, 1.08);
  };

  C.predict = function (units, n) {
    const sim = units.filter(function (u) { return u.alive; }).map(function (u) { return { u: u, t: u.next }; });
    const out = [];
    if (!sim.length) return out;
    for (let i = 0; i < n; i++) {
      let best = sim[0];
      for (let j = 1; j < sim.length; j++) if (sim[j].t < best.t) best = sim[j];
      out.push(best.u);
      best.t += 100 / C.speedOf(best.u);
    }
    return out;
  };

  C.fleeChance = function (allies, enemies) {
    const avg = function (l) {
      const a = C.alive(l);
      if (!a.length) return 1;
      return a.reduce(function (s, u) { return s + C.speedOf(u); }, 0) / a.length;
    };
    const ratio = avg(allies) / Math.max(1, avg(enemies));
    return clamp(0.3 + (ratio - 1) * 0.6 + 0.15, 0.1, 0.95);
  };

  const pickTarget = function (list, mode) {
    const alive = C.alive(list);
    if (!alive.length) return null;
    const taunters = alive.filter(function (u) { return u.taunt > 0; });
    if (taunters.length && Math.random() < 0.8) return taunters[Math.floor(Math.random() * taunters.length)];
    if (mode === 'weakest' && Math.random() < 0.65) {
      return alive.slice().sort(function (a, b) { return a.hp / a.stats.hp - b.hp / b.stats.hp; })[0];
    }
    if (mode === 'lowres' && Math.random() < 0.6) {
      return alive.slice().sort(function (a, b) { return C.stat(a, 'res') - C.stat(b, 'res'); })[0];
    }
    return alive[Math.floor(Math.random() * alive.length)];
  };

  const targetsFor = function (actor, info, friends, foes, mode) {
    const t = info.target;
    if (t === 'self') return [actor];
    if (t === 'allAllies') return C.alive(friends);
    if (t === 'allEnemies') return C.alive(foes);
    if (t === 'ally') {
      const hurt = C.alive(friends).sort(function (a, b) { return a.hp / a.stats.hp - b.hp / b.stats.hp; });
      if (info.type === 'heal') return hurt.length ? [hurt[0]] : [actor];
      const pool = C.alive(friends);
      return [pool[Math.floor(Math.random() * pool.length)] || actor];
    }
    const one = pickTarget(foes, mode);
    return one ? [one] : [];
  };

  C.chooseAction = function (actor, friends, foes) {
    const options = actor.skills.map(function (s) { return C.skillInfo(actor, s.id, s.level); }).filter(function (i) { return i && C.canPay(actor, i); });
    const ai = actor.ai || 'aggressive';
    const hurtFriends = C.alive(friends).filter(function (u) { return u.hp / u.stats.hp < 0.5; });
    const heals = options.filter(function (i) { return i.type === 'heal'; });
    const buffs = options.filter(function (i) { return i.type === 'buff'; });
    const debuffs = options.filter(function (i) { return i.type === 'debuff'; });
    const attacks = options.filter(function (i) { return i.type === 'physical' || i.type === 'magical'; });
    const pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
    let choice = null;
    let mode = 'random';
    const noBuffs = function () { return !actor.buffs.some(function (b) { return b.pct > 0; }); };
    if (heals.length && hurtFriends.length && (ai === 'support' || Math.random() < 0.5)) choice = pick(heals);
    if (!choice && ai === 'support') {
      if (buffs.length && Math.random() < 0.45) choice = pick(buffs);
      else if (debuffs.length && Math.random() < 0.4) choice = pick(debuffs);
    }
    if (!choice && ai === 'tank') {
      if ((buffs.length && noBuffs() && Math.random() < 0.5)) choice = pick(buffs);
      mode = 'random';
    }
    if (!choice && ai === 'caster') {
      const mag = attacks.filter(function (i) { return i.type === 'magical'; });
      if (mag.length && Math.random() < 0.8) choice = pick(mag);
      else if (debuffs.length && Math.random() < 0.3) choice = pick(debuffs);
      mode = 'lowres';
    }
    if (!choice && ai === 'aggressive') {
      if (attacks.length && Math.random() < 0.6) {
        choice = attacks.slice().sort(function (a, b) { return b.power * (b.target === 'allEnemies' ? 1.3 : 1) - a.power * (a.target === 'allEnemies' ? 1.3 : 1); })[0];
      } else if (buffs.length && noBuffs() && Math.random() < 0.25) choice = pick(buffs);
      mode = 'weakest';
    }
    if (!choice && ai === 'random' && options.length && Math.random() < 0.5) choice = pick(options);
    if (!choice && actor.boss && options.length && Math.random() < 0.65) choice = pick(attacks.length ? attacks : options);
    if (!choice && options.length && Math.random() < 0.3) choice = pick(attacks.length ? attacks : options);
    if (choice && choice.type === 'heal' && !hurtFriends.length && choice.target !== 'self') choice = null;
    if (!choice) choice = C.basicAttack(actor);
    const targets = targetsFor(actor, choice, friends, foes, mode);
    return { kind: choice.basic ? 'attack' : 'skill', info: choice, targets: targets };
  };

  C.checkPhase = function (u) {
    if (!u.phases || u.phaseIndex >= u.phases.length || !u.alive) return null;
    const ph = u.phases[u.phaseIndex];
    if (u.hp / u.stats.hp <= num(ph.hpBelow, 0.5)) {
      u.phaseIndex++;
      (ph.addSkills || []).forEach(function (sid) {
        if (skillDef(sid) && !u.skills.some(function (s) { return s.id === sid; })) u.skills.push({ id: sid, level: 1 + Math.min(4, Math.floor(u.level / 12)) });
      });
      (ph.buff || []).forEach(function (b) {
        const p = normPct(b.pct, 0.2);
        C.addBuff(u, b.stat || 'atk', p, num(b.turns, 99));
      });
      if (ph.heal) C.applyHp(u, u.stats.hp * Math.abs(normPct(ph.heal, 0)) / 100);
      return ph;
    }
    return null;
  };

  C.itemList = function () {
    if (!G.Inv || typeof G.Inv.list !== 'function') return [];
    let list = [];
    try {
      list = G.Inv.list(function (it) {
        return it && it.kind === 'consumable' && (it.use === 'battle' || it.use === 'both');
      }) || [];
    } catch (e) {
      list = [];
    }
    return list.filter(function (r) { return r && r.item && r.count > 0; });
  };

  C.applyItem = function (user, item, targets, bonus) {
    const eff = item.effect || {};
    const results = [];
    targets.forEach(function (t) {
      const r = { unit: t, hp: 0, mp: 0, sp: 0, dmg: 0, revived: false, buffs: [], debuffs: [], cleansed: false, regen: false };
      if (eff.revive && !t.alive) {
        const pct = typeof eff.revive === 'number' ? (eff.revive <= 1 ? eff.revive : eff.revive / 100) : 0.3;
        t.alive = true;
        t.hp = 0;
        r.hp += C.applyHp(t, Math.max(1, t.stats.hp * pct));
        r.revived = true;
      }
      if (t.alive && t.side === user.side) {
        if (eff.heal) r.hp += C.applyHp(t, num(eff.heal, 0));
        if (eff.healPct) r.hp += C.applyHp(t, t.stats.hp * Math.abs(normPct(eff.healPct, 0)) / 100);
        if (eff.mp) r.mp += C.restore(t, 'mp', num(eff.mp, 0));
        if (eff.mpPct) r.mp += C.restore(t, 'mp', t.stats.mp * Math.abs(normPct(eff.mpPct, 0)) / 100);
        if (eff.sp) r.sp += C.restore(t, 'sp', num(eff.sp, 0));
        if (eff.spPct) r.sp += C.restore(t, 'sp', t.stats.sp * Math.abs(normPct(eff.spPct, 0)) / 100);
        if (eff.regen) {
          const turns = Math.max(1, num(eff.regen.turns, 3));
          ['hp', 'mp', 'sp'].forEach(function (k) {
            if (eff.regen[k]) {
              const v = num(eff.regen[k], 0);
              const amount = v <= 1 ? Math.max(1, Math.round(t.stats[k] * v)) : Math.round(v);
              t.regens.push({ stat: k, amount: amount, turns: turns });
              r.regen = true;
            }
          });
        }
        (eff.buff || []).forEach(function (b) {
          C.addBuff(t, b.stat || 'atk', Math.abs(normPct(b.pct, 0.2)), b.turns);
          r.buffs.push(b.stat || 'atk');
        });
        if (eff.cleanse) {
          C.cleanse(t);
          r.cleansed = true;
        }
      }
      if (t.alive && t.side !== user.side) {
        if (eff.damage) {
          r.dmg = C.itemDamage(user, t, eff.damage);
          C.applyHp(t, -r.dmg);
          if (eff.damage.element && eff.damage.element !== 'none') t.revealed[eff.damage.element] = true;
        }
        (eff.debuff || []).forEach(function (b) {
          C.addBuff(t, b.stat || 'def', -Math.abs(normPct(b.pct, 0.2)), b.turns);
          r.debuffs.push(b.stat || 'def');
        });
      }
      results.push(r);
    });
    if (eff.bonus && bonus) {
      if (eff.bonus.gold) bonus.gold += normPct(eff.bonus.gold, 0) / 100;
      if (eff.bonus.xp) bonus.xp += normPct(eff.bonus.xp, 0) / 100;
      if (eff.bonus.skillPts) bonus.skillPts += Math.round(num(eff.bonus.skillPts, 0));
      if (eff.bonus.statPts) bonus.statPts += Math.round(num(eff.bonus.statPts, 0));
    }
    return results;
  };

  C.itemTargetMode = function (item) {
    const t = item.target || 'ally';
    const eff = item.effect || {};
    if (t === 'party' || t === 'allAllies') return 'allAllies';
    if (t === 'self') return eff.bonus ? 'none' : 'self';
    if (t === 'allEnemies') return 'allEnemies';
    if (t === 'enemy') return 'enemy';
    return 'ally';
  };

  C.rewards = function (enemies, bonus) {
    let xp = 0;
    let gold = 0;
    const drops = {};
    enemies.forEach(function (u) {
      const d = u.def || {};
      xp += num(d.xp, 5);
      gold += num(d.gold, 3);
      (d.drops || []).forEach(function (dr) {
        if (dr && dr.item && Math.random() < normChance(dr.chance)) drops[dr.item] = (drops[dr.item] || 0) + 1;
      });
    });
    return {
      baseXp: xp,
      baseGold: gold,
      xp: Math.round(xp * (1 + bonus.xp)),
      gold: Math.round(gold * (1 + bonus.gold)),
      drops: drops,
      skillPts: bonus.skillPts,
      statPts: bonus.statPts
    };
  };
})();
