(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const R = A.Retro;
  const X = A.Export = {};

  const DIRS = ['down', 'left', 'right', 'up'];
  const POSES = [['idle', 4, 4], ['attack', 5, 12], ['cast', 2, 4], ['hurt', 1, 1], ['dead', 1, 1], ['guard', 1, 1], ['victory', 2, 3]];
  const COLS = 5;
  const RES = 2;
  const EXPR = ['neutral', 'happy', 'sad', 'angry', 'surprised', 'determined', 'smirk', 'hurt', 'fear'];
  const HUMANOID = { bandit: 1, skeleton: 1, mage: 1, knight: 1, humanoid: 1, boss: 1 };

  X.DIRS = DIRS;
  X.POSES = POSES;
  X.EXPR = EXPR;

  function sheet(w, h) {
    const mc = A.makeCanvas(w, h);
    mc.ctx.imageSmoothingEnabled = false;
    return mc;
  }

  X.walkSheet = function (id, look) {
    const fw = A.WALK_HD[0];
    const fh = A.WALK_HD[1];
    const mc = sheet(fw * 5, fh * 4);
    DIRS.forEach(function (d, r) {
      mc.ctx.drawImage(A.walkFrameHD(id, look, d, 0), 0, r * fh);
      for (let f = 0; f < 4; f++) mc.ctx.drawImage(A.walkFrameHD(id, look, d, f), (f + 1) * fw, r * fh);
    });
    return mc.canvas.toDataURL();
  };

  function enemyLook(def) {
    const c = def.colors || ['#6a6a7a', '#3a3a4a', '#ff7a3d'];
    if (def.look) return Object.assign({}, def.look);
    const t = def.type;
    if (t === 'bandit') return { skin: '#c99366', hair: '#2a1f2a', hairStyle: 'hood', eyes: '#ffd66b', outfit: c[0], outfit2: c[1], accent: c[2], build: 'slim', extra: ['mask'] };
    if (t === 'skeleton') return { skin: c[0], hair: c[0], hairStyle: 'bald', eyes: c[2], outfit: c[1], outfit2: R.dark(c[1], 0.15), accent: '#8a6a4a', build: 'slim', extra: [] };
    if (t === 'mage') return { skin: '#cdbfe0', hair: '#2a1f3a', hairStyle: 'hood', eyes: c[1], outfit: c[0], outfit2: R.dark(c[0], 0.12), accent: c[1], build: 'slim', extra: ['mask'] };
    if (t === 'knight') return { skin: '#c8b8a8', hair: '#3a2a2a', hairStyle: 'hood', eyes: c[1], outfit: c[0], outfit2: c[2], accent: c[1], build: 'broad', extra: [] };
    if (t === 'boss') return { skin: '#cfc6d6', hair: '#f0f0ff', hairStyle: 'hood', eyes: c[1], outfit: c[0], outfit2: R.dark(c[0], 0.1), accent: c[1], build: 'medium', extra: ['horns'] };
    return { skin: '#e0b48c', hair: '#3a2a2a', hairStyle: 'short', eyes: '#3a2a1a', outfit: c[0], outfit2: c[1], accent: c[2], build: 'medium', extra: [] };
  }

  function enemyOpts(def) {
    const t = def.type;
    const o = { weapon: def.weapon };
    if (!o.weapon) o.weapon = t === 'mage' || t === 'boss' ? 'staff' : t === 'bandit' ? 'dagger' : t === 'knight' ? 'shield' : 'sword';
    if (o.weapon === 'dagger' && t !== 'bandit') o.weapon = 'dagger';
    return o;
  }

  function scaleCanvas(cv, k) {
    if (k === 1) return cv;
    const mc = sheet(cv.width * k, cv.height * k);
    mc.ctx.drawImage(cv, 0, 0, cv.width * k, cv.height * k);
    return mc.canvas;
  }

  function flipCanvas(cv) {
    const mc = sheet(cv.width, cv.height);
    mc.ctx.translate(cv.width, 0);
    mc.ctx.scale(-1, 1);
    mc.ctx.drawImage(cv, 0, 0);
    return mc.canvas;
  }

  function battlerSheet(frameFn, fw, fh) {
    const mc = sheet(fw * COLS, fh * POSES.length);
    POSES.forEach(function (p, r) {
      for (let f = 0; f < p[1]; f++) mc.ctx.drawImage(frameFn(p[0], f), f * fw, r * fh);
    });
    return mc.canvas.toDataURL();
  }

  X.charBattler = function (id, ch) {
    const fw = A.heroHDSize(1.2);
    if (ch.look && ch.look.species === 'cat') {
      const L = A.walkLook(id, ch.look);
      return { url: battlerSheet(function (pose, f) { return A.catBattler(L, pose, f, fw); }, fw, fw), w: fw, h: fw };
    }
    const url = battlerSheet(function (pose, f) {
      return A.heroHD(id, ch.look, pose, f, { classId: ch.classId, gear: { scale: 1.2 } });
    }, fw, fw);
    return { url: url, w: fw, h: fw };
  };

  function enemyGear(t, c, def, boss) {
    const g = { weapon: def.weapon };
    if (t === 'knight') Object.assign(g, { helmet: def.look ? null : A.shade(c[2], -0.05), plume: def.look ? null : c[1], glowEye: c[1], armor: A.shade(A.mix(c[2], '#8a90a0', 0.5), -0.1), mail: A.shade(A.mix(c[2], '#6a7080', 0.6), -0.25), tabard: c[0], emblem: c[1], pants: A.shade(A.mix(c[2], '#4a4a58', 0.5), -0.3), boots: A.shade(c[0], -0.4), cape: A.shade(c[0], -0.2) });
    if (t === 'knight' && !g.helmet) { delete g.helmet; delete g.plume; }
    if (t === 'mage') Object.assign(g, { robe: true, trim: c[1], cape: A.shade(c[0], -0.25), orb: c[1] });
    if (t === 'bandit') Object.assign(g, { scarf: c[2], vest: true, bareArms: false, pants: A.shade(c[1], -0.1) });
    if (t === 'boss') Object.assign(g, { robe: true, trim: c[1], cape: A.shade(c[0], -0.2), orb: c[1] });
    if (t === 'humanoid') Object.assign(g, { tunic: true });
    if (!g.weapon) delete g.weapon;
    g.scale = boss ? 1.6 : 1.2;
    if (boss && (t === 'knight' || t === 'bandit')) {
      g.space = 1.28;
      g.tall = 1.3;
    }
    return g;
  }

  function hdAura(cv, c, pose, f) {
    const w = cv.width;
    const h = cv.height;
    const P = A.painter(w, h, w / 64);
    P.dither = false;
    const sp = pose === 'cast' ? 2 : 0;
    P.ell(32, 61.5, 22 + sp, 3.2, A.mix(c[1], '#000000', 0.35), 'flat');
    P.ell(32, 61.5, 17 + sp, 2.2, A.mix(c[1], '#ffffff', 0.1), 'flat');
    for (let i = 0; i < 4; i++) {
      const x = 16 + ((i * 41 + f * 9) % 32);
      const y = 22 + ((i * 29 + f * 13) % 34);
      P.ell(x, y, 0.7, 1.4, A.shade(c[1], 0.45), 'flat');
    }
    const aura = P.finish({ rim: false, top: false, outline: false });
    const mc = sheet(w, h);
    mc.ctx.globalAlpha = 0.75;
    mc.ctx.drawImage(aura, 0, 0);
    mc.ctx.globalAlpha = 1;
    mc.ctx.drawImage(cv, 0, 0);
    return mc.canvas;
  }

  X.enemyBattler = function (id, e) {
    const def = e.sprite || { type: 'slime' };
    if (A.monster128Body && A.monster128Body(id)) {
      return { url: battlerSheet(function (pose, f) { return A.monster128(id, def, pose, f).toCanvas(); }, 128, 128), w: 128, h: 128, px: true };
    }
    const size = +def.size || 1;
    const boss = !!e.boss;
    if (HUMANOID[def.type] && def.type !== 'skeleton') {
      const look = enemyLook(def);
      const c = A._enemyColors(def);
      const lid = def.look ? (id === 'capitao_varrick' ? 'varrick' : id === 'lyra_corrompida' ? 'lyra_ash' : id === 'caelum_arauto' ? 'caelum_herald' : id) : '__enemy';
      const g = enemyGear(def.type, c, def, boss || size >= 1.5);
      if (def.type === 'bandit' && !def.look) look.hairStyle = 'hood';
      const fw = A.heroHDSize(g.scale);
      const url = battlerSheet(function (pose, f) {
        let cv = flipCanvas(A.heroHD(lid, look, pose, f, { gear: g, enemy: true, lookId: lid, rim: boss ? c[1] : '#ffb38a' }));
        if (boss && pose !== 'dead') {
          cv = hdAura(cv, c, pose, f);
          cv = A._bossExtras(id, cv, c, A._enemyQ(pose, f), true);
        }
        return cv;
      }, fw, fw);
      return { url: url, w: fw, h: fw };
    }
    const fw = Math.round(64 * size * RES);
    const cdef = boss ? Object.assign({}, def, { variant: id }) : def;
    const url = battlerSheet(function (pose, f) {
      const cv = A.enemy(cdef, { pose: pose, frame: f, res: RES });
      return R.cleanCanvas(cv, { despeckle: true, alphaCut: 120 });
    }, fw, fw);
    return { url: url, w: fw, h: fw };
  };

  X.portraitSheet = function (id, ch) {
    const L = A.walkLook(id, ch.look);
    const mc = sheet(96 * EXPR.length, 96 * 2);
    EXPR.forEach(function (e, i) {
      mc.ctx.drawImage(A.portrait(L, e, {}), i * 96, 0);
      mc.ctx.drawImage(A.portrait(L, e, { blink: true }), i * 96, 96);
    });
    return mc.canvas.toDataURL();
  };

  X.tileSheet = function (ts) {
    const I = A.tileInfo;
    const mc = sheet(16 * 4, 16 * I.names.length);
    I.names.forEach(function (n, r) {
      const fr = I.anim[n] || 1;
      for (let f = 0; f < fr; f++) mc.ctx.drawImage(A.tileCanvas(ts, n, f), f * 16, r * 16);
    });
    return mc.canvas.toDataURL();
  };

  X.tallSheet = function (ts) {
    const I = A.tileInfo;
    const mc = sheet(16 * I.tall.length, 32);
    I.tall.forEach(function (n, i) { mc.ctx.drawImage(A.tallCanvas(ts, n), i * 16, 0); });
    return mc.canvas.toDataURL();
  };

  X.iconSheet = function () {
    const items = ['potion', 'ether', 'tonic', 'elixir', 'scroll', 'bomb', 'coin', 'tome', 'gem', 'sword', 'dagger', 'axe', 'bow', 'staff', 'shield', 'armor', 'robe', 'griffin', 'ring', 'key', 'feather', 'cross', 'orb', 'eye', 'heart', 'star'];
    const ui = A.uiIconNames.filter(function (n) { return items.indexOf(n) < 0; });
    const all = items.concat(ui);
    const cols = 16;
    const rows = Math.ceil(all.length / cols);
    const mc = sheet(16 * cols, 16 * rows);
    const names = {};
    all.forEach(function (n, i) {
      const cv = items.indexOf(n) >= 0 ? R.cleanCanvas(A.icon(n, '#c8c8c8'), { alphaCut: 100 }) : A.uiIcon(n);
      mc.ctx.drawImage(cv, (i % cols) * 16, Math.floor(i / cols) * 16);
      names[n] = [i % cols, Math.floor(i / cols)];
    });
    return { url: mc.canvas.toDataURL(), names: names, cols: cols, rows: rows };
  };

  X.bg = function (name) {
    return A.bgLayers(name).map(function (cv) { return cv.toDataURL(); });
  };

  X.logo = function () {
    const cv = A.logo(0);
    return R.cleanCanvas(cv, { alphaCut: 230 }).toDataURL();
  };
})();
