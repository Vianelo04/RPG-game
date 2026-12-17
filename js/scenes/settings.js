(function(){
  var G = window.G = window.G || {};
  G.Scenes = G.Scenes || {};

  const W = 640;
  const H = 360;
  const FPS = [30, 60, 120, 240, 0];
  const DEFAULTS = { lang: 'pt', fpsCap: 60, showFps: false, speed: 1, textSpeed: 2, volume: 0.6, screenShake: true };

  const CONTROLS = [
    { keys: ['↑↓←→', 'WASD'], label: 'controls_move' },
    { keys: ['Z', 'Enter', 'Space'], label: 'controls_confirm' },
    { keys: ['X', 'Esc', '⌫'], label: 'controls_cancel' },
    { keys: ['C', 'Esc'], label: 'controls_menu' },
    { keys: ['Q', 'E'], label: 'controls_page' },
    { keys: ['Tab'], label: 'controls_speed' },
    { keys: ['Shift'], label: 'controls_fast' }
  ];

  function save(){
    if (G.Save && G.Save.saveSettings) {
      try { G.Save.saveSettings(); } catch (e) {}
    }
  }

  function setLang(code){
    if (G.i18n && G.i18n.setLang) G.i18n.setLang(code);
    G.settings.lang = code;
    if (typeof document !== 'undefined') document.documentElement.lang = code;
  }

  function cycle(list, cur, dir){
    let i = list.indexOf(cur);
    if (i < 0) i = 0;
    return list[(i + dir + list.length) % list.length];
  }

  G.UI.SettingsPanel = function(o){
    o = o || {};
    const UI = G.UI;
    const C = UI.colors;
    const T = UI.t;
    let index = 0;
    let t = 0;
    let sampleT = 0;
    let prompt = null;
    let controlsOpen = 0;
    let controlsT = 0;
    let changedT = 0;
    const s = G.settings;

    const rows = function(){
      const list = [
        { id: 'lang', label: T('settings_language'), desc: 'settings_language_desc' },
        { id: 'fpsCap', label: T('settings_fps'), desc: 'settings_fps_desc' },
        { id: 'showFps', label: T('settings_show_fps'), desc: 'settings_show_fps_desc' },
        { id: 'speed', label: T('settings_speed'), desc: 'settings_speed_desc' },
        { id: 'textSpeed', label: T('settings_text_speed'), desc: 'settings_text_speed_desc' },
        { id: 'volume', label: T('settings_volume'), desc: 'settings_volume_desc' },
        { id: 'screenShake', label: T('settings_shake'), desc: 'settings_shake_desc' },
        { id: 'controls', label: T('settings_controls'), desc: 'settings_controls_desc', action: true },
        { id: 'reset', label: T('settings_reset'), desc: 'settings_reset_desc', action: true }
      ];
      if (o.back) list.push({ id: 'back', label: T('settings_back'), action: true });
      return list;
    };

    const changed = function(){
      changedT = 1.2;
      save();
    };

    const adjust = function(id, dir){
      if (id === 'lang') {
        setLang(cycle(UI.langs, (G.i18n && G.i18n.lang) || s.lang, dir));
      } else if (id === 'fpsCap') {
        const v = cycle(FPS, s.fpsCap, dir);
        if (G.Engine && G.Engine.setFpsCap) G.Engine.setFpsCap(v);
        else s.fpsCap = v;
      } else if (id === 'showFps') {
        s.showFps = !s.showFps;
      } else if (id === 'speed') {
        const v = UI.clamp((s.speed || 1) + dir, 1, 4);
        if (v === s.speed) return false;
        if (G.Engine && G.Engine.setSpeed) G.Engine.setSpeed(v);
        else s.speed = v;
      } else if (id === 'textSpeed') {
        const v = UI.clamp((s.textSpeed || 2) + dir, 1, 3);
        if (v === s.textSpeed) return false;
        s.textSpeed = v;
        sampleT = 0;
      } else if (id === 'volume') {
        const v = Math.round(UI.clamp((s.volume == null ? 0.6 : s.volume) + dir * 0.1, 0, 1) * 10) / 10;
        if (v === s.volume) return false;
        s.volume = v;
        if (G.Audio && G.Audio.setVolume) {
          try { G.Audio.setVolume(v); } catch (e) {}
        }
      } else if (id === 'screenShake') {
        s.screenShake = !s.screenShake;
        if (s.screenShake && G.Engine && G.Engine.shake) G.Engine.shake(4, 0.3);
      } else {
        return false;
      }
      changed();
      return true;
    };

    const resetAll = function(){
      const d = G.defaultSettings || DEFAULTS;
      const lang = (G.i18n && G.i18n.lang) || s.lang;
      Object.keys(d).forEach(function(k){ s[k] = d[k]; });
      s.lang = lang;
      if (G.Engine && G.Engine.setFpsCap) G.Engine.setFpsCap(s.fpsCap);
      if (G.Engine && G.Engine.setSpeed) G.Engine.setSpeed(s.speed);
      changed();
    };

    const api = {
      index: function(){ return index; },
      busy: function(){ return !!prompt || controlsOpen > 0; },
      update: function(dt){
        t += dt;
        sampleT += dt;
        if (changedT > 0) changedT -= dt;
        if (prompt) {
          const r = prompt.update(dt);
          if (r !== undefined) {
            prompt = null;
            if (r === 0) { resetAll(); UI.toast(T('settings_saved'), 'save'); }
          }
          return null;
        }
        if (controlsOpen) {
          controlsT += dt;
          if (UI.pressed('confirm') || UI.pressed('cancel')) {
            UI.sfx('cancel');
            controlsOpen = 0;
          }
          return null;
        }
        const list = rows();
        const prev = index;
        index = UI.nav(index, list.length);
        if (prev !== index && list[index].id === 'textSpeed') sampleT = 0;
        const row = list[index];
        let dir = 0;
        if (UI.rep('left')) dir = -1;
        else if (UI.rep('right')) dir = 1;
        if (dir && !row.action) {
          if (adjust(row.id, dir)) UI.sfx('cursor');
        }
        if (UI.pressed('confirm')) {
          if (row.id === 'controls') { UI.sfx('open'); controlsOpen = 1; controlsT = 0; }
          else if (row.id === 'reset') { UI.sfx('confirm'); prompt = UI.prompt(T('settings_reset_confirm'), [T('ui_yes'), T('ui_no')], { cancelIndex: 1 }); }
          else if (row.id === 'back') { UI.sfx('cancel'); return 'back'; }
          else if (!row.action) { if (adjust(row.id, 1)) UI.sfx('confirm'); }
        } else if (UI.pressed('cancel')) {
          UI.sfx('cancel');
          return 'back';
        }
        return null;
      },
      draw: function(ctx, x, y, w, h, focused){
        const list = rows();
        const rowH = 22;
        const listH = list.length * rowH;
        const labelW = Math.round(w * 0.42);
        const sel = UI.smooth('settings:sel:' + (o.key || 'p'), index * rowH, 22);
        if (focused !== false) UI.highlight(ctx, x, y + sel, w, rowH - 2);
        list.forEach(function(r, i){
          const ry = y + i * rowH;
          const on = i === index && focused !== false;
          if (i > 0) {
            ctx.save();
            ctx.fillStyle = 'rgba(232,192,106,0.08)';
            ctx.fillRect(x + 8, ry - 1, w - 16, 1);
            ctx.restore();
          }
          if (r.action) {
            UI.text(ctx, r.label, x + 16, ry + 5, { size: 11, color: on ? C.goldLight : (r.id === 'back' ? C.dim : C.text) });
            if (r.id !== 'back') UI.arrow(ctx, x + w - 14, ry + 10, 'right', on ? C.gold : C.faint);
            return;
          }
          UI.text(ctx, r.label, x + 16, ry + 5, { size: 11, color: on ? C.goldLight : C.text, maxW: labelW - 20 });
          drawValue(ctx, r.id, x + labelW, ry + 2, w - labelW - 10, rowH - 6, on);
        });
        if (focused !== false) UI.cursor(ctx, x + 10, y + sel + rowH / 2 - 1);
        const dy = y + listH + 8;
        const dh = h - listH - 8;
        if (dh > 30) {
          UI.panel(ctx, x, dy, w, dh, { style: 'dark', shadow: false });
          const r = list[index];
          if (r && r.desc) UI.paragraph(ctx, T(r.desc), x + 14, dy + 10, w - 28, { size: 10, color: C.dim, maxLines: 2 });
          drawPreview(ctx, r ? r.id : '', x + 14, dy + 38, w - 28, dh - 44);
        }
        if (changedT > 0) {
          UI.text(ctx, '✔ ' + T('settings_saved'), x + w - 10, y - 16, { size: 9, align: 'right', color: C.green, alpha: Math.min(1, changedT * 2) });
        }
      },
      drawOverlays: function(ctx){
        if (controlsOpen) drawControls(ctx);
        if (prompt) prompt.draw(ctx);
      }
    };

    function pills(ctx, labels, selIdx, x, y, w, h, on){
      const n = labels.length;
      const gap = 3;
      const pw = (w - gap * (n - 1)) / n;
      labels.forEach(function(l, i){
        const px = Math.round(x + i * (pw + gap));
        const active = i === selIdx;
        ctx.save();
        ctx.fillStyle = '#0b0817';
        ctx.fillRect(px - 1, y - 1, Math.round(pw) + 2, h + 2);
        if (active) {
          const g = ctx.createLinearGradient(0, y, 0, y + h);
          g.addColorStop(0, '#fff0b8');
          g.addColorStop(0.5, '#e8c06a');
          g.addColorStop(1, '#8a6428');
          ctx.fillStyle = g;
        } else {
          ctx.fillStyle = on ? '#2e2756' : '#1d1838';
        }
        ctx.fillRect(px, y, Math.round(pw), h);
        ctx.fillStyle = active ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.06)';
        ctx.fillRect(px, y, Math.round(pw), 1);
        ctx.restore();
        UI.text(ctx, l, px + pw / 2, y + Math.round((h - 9) / 2), { size: 9, align: 'center', color: active ? '#2a1606' : C.dim, shadow: !active, maxW: pw - 4 });
      });
    }

    function toggle(ctx, val, x, y, h, on){
      const w = 34;
      const k = UI.smooth('settings:tg:' + x + ':' + y, val ? 1 : 0, 18);
      ctx.save();
      ctx.fillStyle = '#0b0817';
      ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
      ctx.fillStyle = val ? '#1f6f73' : '#2a2342';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(x, y, w, 2);
      const kx = Math.round(x + 1 + k * (w - h));
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, val ? '#d8fff8' : '#cfc6e8');
      g.addColorStop(1, val ? '#4fd1c5' : '#6a6188');
      ctx.fillStyle = g;
      ctx.fillRect(kx, y + 1, h - 2, h - 2);
      ctx.restore();
      UI.text(ctx, val ? T('ui_on') : T('ui_off'), x + w + 8, y + Math.round((h - 10) / 2), { size: 10, color: val ? C.teal : C.faint });
    }

    function drawValue(ctx, id, x, y, w, h, on){
      if (id === 'lang') {
        const cur = (G.i18n && G.i18n.lang) || s.lang;
        UI.arrow(ctx, x + 6, y + h / 2, 'left', on ? C.gold : C.faint);
        UI.arrow(ctx, x + w - 6, y + h / 2, 'right', on ? C.gold : C.faint);
        UI.text(ctx, UI.langName(cur), x + w / 2, y + Math.round((h - 11) / 2), { size: 11, align: 'center', color: on ? C.goldLight : C.teal });
        const n = UI.langs.length;
        UI.langs.forEach(function(code, i){
          ctx.save();
          ctx.fillStyle = code === cur ? C.gold : 'rgba(166,156,196,0.35)';
          ctx.fillRect(Math.round(x + w / 2 - n * 4 + i * 8), y + h, 5, 1);
          ctx.restore();
        });
      } else if (id === 'fpsCap') {
        pills(ctx, FPS.map(function(v){ return v ? String(v) : '∞'; }), Math.max(0, FPS.indexOf(s.fpsCap)), x, y + 1, w, h - 2, on);
      } else if (id === 'speed') {
        pills(ctx, ['1x', '2x', '3x', '4x'], (s.speed || 1) - 1, x, y + 1, w, h - 2, on);
      } else if (id === 'textSpeed') {
        pills(ctx, [T('settings_text_slow'), T('settings_text_normal'), T('settings_text_fast')], (s.textSpeed || 2) - 1, x, y + 1, w, h - 2, on);
      } else if (id === 'showFps') {
        toggle(ctx, !!s.showFps, x, y + 2, h - 4, on);
      } else if (id === 'screenShake') {
        toggle(ctx, !!s.screenShake, x, y + 2, h - 4, on);
      } else if (id === 'volume') {
        const v = s.volume == null ? 0.6 : s.volume;
        const bw = w - 40;
        UI.bar(ctx, x, y + Math.round(h / 2) - 3, bw, 6, v, 1, ['#ffe08a', '#d0801c'], { key: 'settings:vol:' + (o.key || 'p'), ticks: true });
        const kx = Math.round(x + bw * v);
        ctx.save();
        ctx.fillStyle = '#0b0817';
        ctx.fillRect(kx - 3, y + Math.round(h / 2) - 7, 7, 14);
        ctx.fillStyle = on ? '#fff0b8' : '#cfc6e8';
        ctx.fillRect(kx - 2, y + Math.round(h / 2) - 6, 5, 12);
        ctx.restore();
        UI.text(ctx, Math.round(v * 100) + '%', x + w, y + Math.round((h - 10) / 2), { size: 10, align: 'right', color: on ? C.goldLight : C.dim });
      }
    }

    function drawPreview(ctx, id, x, y, w, h){
      if (h < 14) return;
      if (id === 'textSpeed') {
        const cps = { 1: 26, 2: 48, 3: 95 }[s.textSpeed || 2];
        const full = T('settings_text_sample');
        const n = Math.min(full.length, Math.floor(sampleT * cps));
        if (n >= full.length && sampleT * cps > full.length + cps * 1.5) sampleT = 0;
        UI.text(ctx, '“' + full.slice(0, n) + (n < full.length && Math.floor(t * 4) % 2 ? '▌' : '') + '”', x, y, { size: 10, color: C.goldLight, maxW: w });
      } else if (id === 'fpsCap' || id === 'showFps') {
        const f = G.Engine && G.Engine.fps ? G.Engine.fps() : { current: 0, avg: 0 };
        UI.text(ctx, 'FPS ' + Math.round(f.current || 0) + '   avg ' + (f.avg || 0).toFixed(1), x, y, { size: 10, color: C.teal });
      } else if (id === 'speed') {
        const sp = (G.Engine && G.Engine.speed) || s.speed || 1;
        for (let i = 0; i < 4; i++) {
          const px = x + ((t * 60 * sp + i * 40) % w);
          ctx.save();
          ctx.fillStyle = i % 2 ? C.teal : C.gold;
          ctx.globalAlpha = 0.85;
          ctx.fillRect(Math.round(px), y + 4, 6, 3);
          ctx.restore();
        }
        UI.text(ctx, '▶▶ ' + (s.speed || 1) + 'x', x + w, y, { size: 10, align: 'right', color: C.goldLight });
      } else if (id === 'volume') {
        const v = s.volume == null ? 0.6 : s.volume;
        for (let i = 0; i < 24; i++) {
          const hh = Math.max(1, Math.round((Math.sin(t * 6 + i * 0.7) * 0.5 + 0.5) * 12 * v + 1));
          ctx.save();
          ctx.fillStyle = i / 24 < v ? C.gold : C.faint;
          ctx.fillRect(x + i * 5, y + 12 - hh, 3, hh);
          ctx.restore();
        }
      } else if (id === 'lang') {
        let lx = x;
        UI.langs.forEach(function(code){
          const on = code === ((G.i18n && G.i18n.lang) || s.lang);
          lx += UI.text(ctx, UI.langName(code), lx, y, { size: 10, color: on ? C.goldLight : C.faint }) + 12;
        });
      }
    }

    function drawControls(ctx){
      const a = UI.slideIn(controlsT, 0.2);
      UI.dim(ctx, 0.6 * a);
      const w = 360;
      const rowH = 22;
      const h = CONTROLS.length * rowH + 40;
      const x = Math.round(W / 2 - w / 2);
      const y = Math.round(H / 2 - h / 2 + (1 - a) * 12);
      ctx.save();
      ctx.globalAlpha = a;
      UI.panel(ctx, x, y, w, h, { style: 'default', title: T('settings_controls') });
      CONTROLS.forEach(function(c, i){
        const ry = y + 24 + i * rowH;
        let kx = x + 18;
        c.keys.forEach(function(k){ kx += UI.keyHint(ctx, kx, ry + 6, k, 'left') + 4; });
        UI.text(ctx, T(c.label), x + w - 18, ry + 1, { size: 10, align: 'right', color: C.text });
      });
      ctx.restore();
    }

    return api;
  };

  G.Scenes.Settings = function(opts){
    opts = opts || {};
    const UI = G.UI;
    const T = UI.t;
    let t = 0;
    let closing = false;
    let closeT = 0;
    const panel = UI.SettingsPanel({ back: true, key: 'scene' });
    const scene = {
      name: 'Settings',
      opaque: false,
      update: function(dt){
        t += dt;
        if (closing) {
          closeT += dt;
          if (closeT > 0.16) G.Engine.pop();
          return;
        }
        if (panel.update(dt) === 'back') {
          save();
          closing = true;
        }
      },
      draw: function(ctx){
        const a = closing ? Math.max(0, 1 - closeT / 0.16) : UI.slideIn(t, 0.25);
        UI.dim(ctx, 0.62 * a);
        const w = 440;
        const h = 318;
        const x = Math.round(W / 2 - w / 2);
        const y = Math.round(H / 2 - h / 2 + 6 + (1 - a) * 14);
        ctx.save();
        ctx.globalAlpha = a;
        UI.panel(ctx, x, y, w, h, { style: 'default', title: T('settings_title') });
        panel.draw(ctx, x + 14, y + 18, w - 28, h - 30, true);
        ctx.restore();
        UI.hintBar(ctx, W / 2, H - 8, [['↑↓', T('ui_select')], ['←→', T('ui_change')], ['X', T('ui_back')]], 'center');
        panel.drawOverlays(ctx);
      }
    };
    return scene;
  };
})();
