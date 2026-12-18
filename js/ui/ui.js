(function(){
  var G = window.G = window.G || {};
  const UI = G.UI = G.UI || {};

  const C = UI.colors = {
    ink: '#0b0817',
    text: '#f4ead5',
    dim: '#a69cc4',
    faint: '#6a6188',
    gold: '#e8c06a',
    goldLight: '#fff0b8',
    goldDark: '#8a6428',
    teal: '#4fd1c5',
    tealDark: '#1f6f73',
    red: '#ff6b6b',
    green: '#7be38a',
    blue: '#5aa9ff',
    amber: '#ffb347',
    violet: '#b48cff',
    hp: ['#ff7a6e', '#c4162f'],
    mp: ['#7cc4ff', '#2846c4'],
    sp: ['#a6ef6c', '#3f9a2a'],
    spLow: ['#ffd27a', '#d0801c'],
    xp: ['#fff0a8', '#d8a03a']
  };

  const TIER_FALLBACK = {
    common: '#c8c8c8',
    rare: '#4aa3ff',
    superrare: '#b45cff',
    legendary: '#ffb02e',
    divine: '#fff36a'
  };

  const LANG_NAMES = { pt: 'Português', en: 'English', it: 'Italiano', es: 'Español', ja: '日本語' };
  UI.langs = ['pt', 'en', 'it', 'es', 'ja'];
  UI.langName = function(code){ return LANG_NAMES[code] || String(code || '').toUpperCase(); };

  UI.clamp = function(v, a, b){ return v < a ? a : (v > b ? b : v); };
  const clamp = UI.clamp;

  UI.now = function(){
    return (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()) / 1000;
  };

  const FB = UI.fallbackStrings = {};
  UI.addFallback = function(rows){
    rows.forEach(function(r){ FB[r[0]] = { pt: r[1], en: r[2], it: r[3], es: r[4], ja: r[5] }; });
  };
  UI.addFallback([
    ['ui_yes', 'Sim', 'Yes', 'Sì', 'Sí', 'はい'],
    ['ui_no', 'Não', 'No', 'No', 'No', 'いいえ'],
    ['ui_back', 'Voltar', 'Back', 'Indietro', 'Volver', '戻る'],
    ['ui_on', 'Ligado', 'On', 'Attivo', 'Activado', 'オン'],
    ['ui_off', 'Desligado', 'Off', 'Disattivo', 'Desactivado', 'オフ'],
    ['ui_confirm', 'Confirmar', 'Confirm', 'Conferma', 'Confirmar', '決定'],
    ['ui_cancel', 'Cancelar', 'Cancel', 'Annulla', 'Cancelar', 'キャンセル'],
    ['ui_select', 'Selecionar', 'Select', 'Seleziona', 'Seleccionar', '選択'],
    ['ui_change', 'Alterar', 'Change', 'Cambia', 'Cambiar', '変更'],
    ['settings_title', 'Configurações', 'Settings', 'Impostazioni', 'Ajustes', '設定'],
    ['settings_language', 'Idioma', 'Language', 'Lingua', 'Idioma', '言語'],
    ['settings_fps', 'Limite de FPS', 'FPS Cap', 'Limite FPS', 'Límite de FPS', 'FPS上限'],
    ['settings_fps_unlimited', 'Ilimitado', 'Unlimited', 'Illimitato', 'Ilimitado', '無制限'],
    ['settings_show_fps', 'Mostrar FPS', 'Show FPS', 'Mostra FPS', 'Mostrar FPS', 'FPS表示'],
    ['settings_speed', 'Velocidade do Jogo', 'Game Speed', 'Velocità di gioco', 'Velocidad del juego', 'ゲーム速度'],
    ['settings_text_speed', 'Velocidade do Texto', 'Text Speed', 'Velocità testo', 'Velocidad del texto', '文字送り速度'],
    ['settings_text_slow', 'Lenta', 'Slow', 'Lenta', 'Lenta', '遅い'],
    ['settings_text_normal', 'Normal', 'Normal', 'Normale', 'Normal', '普通'],
    ['settings_text_fast', 'Rápida', 'Fast', 'Veloce', 'Rápida', '速い'],
    ['settings_volume', 'Volume', 'Volume', 'Volume', 'Volumen', '音量'],
    ['settings_shake', 'Tremor de Tela', 'Screen Shake', 'Scossa schermo', 'Temblor de pantalla', '画面の揺れ'],
    ['settings_controls', 'Controles', 'Controls', 'Comandi', 'Controles', '操作方法'],
    ['settings_reset', 'Restaurar Padrões', 'Restore Defaults', 'Ripristina predefiniti', 'Restaurar valores', '初期設定に戻す'],
    ['settings_reset_confirm', 'Restaurar todas as configurações?', 'Restore all settings?', 'Ripristinare tutte le impostazioni?', '¿Restaurar todos los ajustes?', 'すべての設定を初期化しますか？'],
    ['settings_back', 'Voltar', 'Back', 'Indietro', 'Volver', '戻る'],
    ['settings_saved', 'Configurações salvas', 'Settings saved', 'Impostazioni salvate', 'Ajustes guardados', '設定を保存しました'],
    ['settings_preview', 'Prévia', 'Preview', 'Anteprima', 'Vista previa', 'プレビュー'],
    ['settings_text_sample', 'A aurora ainda brilha para quem não desiste.', 'The aurora still shines for those who never give up.', "L'aurora brilla ancora per chi non si arrende.", 'La aurora aún brilla para quien no se rinde.', '諦めない者のために、オーロラはまだ輝いている。'],
    ['settings_language_desc', 'Muda o idioma de todo o jogo imediatamente.', 'Changes the language of the whole game instantly.', "Cambia subito la lingua dell'intero gioco.", 'Cambia el idioma de todo el juego al instante.', 'ゲーム全体の言語をすぐに切り替えます。'],
    ['settings_fps_desc', 'Quadros por segundo máximos. Valores altos exigem um monitor rápido.', 'Maximum frames per second. High values need a fast display.', 'Fotogrammi al secondo massimi. Valori alti richiedono uno schermo veloce.', 'Fotogramas por segundo máximos. Valores altos requieren una pantalla rápida.', '最大フレームレート。高い値には高速なディスプレイが必要です。'],
    ['settings_show_fps_desc', 'Exibe um contador de FPS no canto da tela.', 'Shows an FPS counter in the corner of the screen.', "Mostra un contatore FPS nell'angolo dello schermo.", 'Muestra un contador de FPS en la esquina.', '画面の隅にFPSカウンターを表示します。'],
    ['settings_speed_desc', 'Acelera todo o jogo, como um emulador. Tab alterna; segure Shift para 4x.', 'Speeds up the whole game like an emulator. Tab cycles; hold Shift for 4x.', "Accelera tutto il gioco come un emulatore. Tab cambia; tieni Shift per 4x.", 'Acelera todo el juego como un emulador. Tab alterna; mantén Shift para 4x.', 'エミュレーターのようにゲーム全体を加速します。Tabで切替、Shift長押しで4倍。'],
    ['settings_text_speed_desc', 'Velocidade com que os diálogos aparecem.', 'How fast dialogue text appears.', 'Velocità di comparsa dei dialoghi.', 'Velocidad con la que aparecen los diálogos.', '会話文が表示される速さです。'],
    ['settings_volume_desc', 'Volume geral de música e efeitos.', 'Overall volume of music and effects.', 'Volume generale di musica ed effetti.', 'Volumen general de música y efectos.', '音楽と効果音の全体音量です。'],
    ['settings_shake_desc', 'Ativa o tremor de tela em golpes fortes.', 'Enables screen shake on heavy hits.', 'Attiva la scossa dello schermo nei colpi forti.', 'Activa el temblor de pantalla en golpes fuertes.', '強い攻撃で画面を揺らします。'],
    ['settings_controls_desc', 'Veja as teclas usadas no jogo.', 'See the keys used in the game.', 'Vedi i tasti usati nel gioco.', 'Consulta las teclas del juego.', 'ゲームで使うキーを確認します。'],
    ['settings_reset_desc', 'Volta todas as opções aos valores originais.', 'Returns every option to its original value.', 'Riporta ogni opzione al valore originale.', 'Devuelve cada opción a su valor original.', 'すべての項目を初期値に戻します。'],
    ['controls_move', 'Mover / Navegar', 'Move / Navigate', 'Muovi / Naviga', 'Mover / Navegar', '移動・選択'],
    ['controls_confirm', 'Confirmar / Falar', 'Confirm / Talk', 'Conferma / Parla', 'Confirmar / Hablar', '決定・話す'],
    ['controls_cancel', 'Cancelar / Correr', 'Cancel / Run', 'Annulla / Corri', 'Cancelar / Correr', 'キャンセル・ダッシュ'],
    ['controls_menu', 'Abrir menu', 'Open menu', 'Apri menu', 'Abrir menú', 'メニューを開く'],
    ['controls_speed', 'Velocidade 1x–4x', 'Speed 1x–4x', 'Velocità 1x–4x', 'Velocidad 1x–4x', '速度 1x–4x'],
    ['controls_fast', 'Segurar: 4x', 'Hold: 4x', 'Tieni premuto: 4x', 'Mantener: 4x', '長押し：4倍速'],
    ['controls_page', 'Trocar abas', 'Switch tabs', 'Cambia schede', 'Cambiar pestañas', 'タブ切替'],
    ['save_title', 'Salvar Jogo', 'Save Game', 'Salva partita', 'Guardar partida', 'セーブ'],
    ['load_title', 'Carregar Jogo', 'Load Game', 'Carica partita', 'Cargar partida', 'ロード'],
    ['save_slot', 'Espaço {n}', 'Slot {n}', 'Slot {n}', 'Ranura {n}', 'スロット{n}'],
    ['save_empty', 'Vazio', 'Empty', 'Vuoto', 'Vacío', '空き'],
    ['save_done', 'Jogo salvo no espaço {n}.', 'Game saved to slot {n}.', 'Partita salvata nello slot {n}.', 'Partida guardada en la ranura {n}.', 'スロット{n}にセーブしました。'],
    ['save_failed', 'Não foi possível salvar.', 'Could not save.', 'Impossibile salvare.', 'No se pudo guardar.', 'セーブできませんでした。'],
    ['save_overwrite', 'Sobrescrever o espaço {n}?', 'Overwrite slot {n}?', 'Sovrascrivere lo slot {n}?', '¿Sobrescribir la ranura {n}?', 'スロット{n}に上書きしますか？'],
    ['save_load_confirm', 'Carregar o espaço {n}? O progresso não salvo será perdido.', 'Load slot {n}? Unsaved progress will be lost.', 'Caricare lo slot {n}? I progressi non salvati andranno persi.', '¿Cargar la ranura {n}? Se perderá el progreso no guardado.', 'スロット{n}をロードしますか？未保存の進行は失われます。'],
    ['save_loaded', 'Jogo carregado.', 'Game loaded.', 'Partita caricata.', 'Partida cargada.', 'ロードしました。'],
    ['save_load_failed', 'Não foi possível carregar.', 'Could not load.', 'Impossibile caricare.', 'No se pudo cargar.', 'ロードできませんでした。'],
    ['skill_no_tree', 'Nenhuma habilidade disponível', 'No skills available', 'Nessuna abilità disponibile', 'No hay habilidades', '習得できるスキルがありません'],
    ['skill_learn_confirm', 'Gastar {n} ponto(s) em {skill}?', 'Spend {n} point(s) on {skill}?', 'Spendere {n} punto/i per {skill}?', '¿Gastar {n} punto(s) en {skill}?', '{skill}に{n}ポイント使いますか？'],
    ['alloc_pending', 'A distribuir', 'Pending', 'In attesa', 'Pendiente', '割り振り中'],
    ['quest_progress', 'Progresso', 'Progress', 'Progresso', 'Progreso', '進行度'],
    ['party_slot_empty', 'Vago', 'Empty', 'Libero', 'Vacío', '空き'],
    ['shop_compare_none', 'Ninguém equipa isto', 'No one can equip this', 'Nessuno può equipaggiarlo', 'Nadie puede equiparlo', '誰も装備できません'],
    ['shop_out_of_stock', 'Sem itens', 'Nothing here', 'Niente qui', 'Nada aquí', '品物がありません'],
    ['shop_max_owned', 'Limite atingido', 'Limit reached', 'Limite raggiunto', 'Límite alcanzado', '所持数の上限です'],
    ['menu_open_settings', 'Pressione Confirmar para ajustar', 'Press Confirm to adjust', 'Premi Conferma per regolare', 'Pulsa Confirmar para ajustar', '決定キーで調整']
  ]);

  const interp = function(s, params){
    if (!params) return s;
    return String(s).replace(/\{(\w+)\}/g, function(m, k){ return params[k] != null ? String(params[k]) : m; });
  };

  UI.t = function(key, params){
    const fb = FB[key];
    if (fb) {
      const has = G.i18n && G.i18n.has ? G.i18n.has(key) : false;
      if (!has) {
        const lang = (G.i18n && G.i18n.lang) || (G.settings && G.settings.lang) || 'pt';
        return interp(fb[lang] || fb.en || key, params);
      }
    }
    if (G.t) return G.t(key, params);
    return interp(key, params);
  };
  const T = UI.t;

  UI.L = function(v){
    if (v == null) return '';
    if (typeof v === 'string') return G.tr ? G.tr(v) : v;
    if (typeof v === 'number') return String(v);
    if (G.tr) return G.tr(v);
    return v.pt || v.en || v[Object.keys(v)[0]] || '';
  };

  UI.data = function(kind){ return (G.DATA && G.DATA[kind]) || {}; };
  UI.item = function(id){ return UI.data('items')[id] || null; };
  UI.state = function(){ return G.state || null; };

  UI.sfx = function(name){
    if (G.Audio && G.Audio.sfx) {
      try { G.Audio.sfx(name); } catch (e) {}
    }
  };

  UI.pressed = function(a){ return !!(G.Input && G.Input.pressed && G.Input.pressed(a)); };
  UI.rep = function(a){
    if (!G.Input) return false;
    if (G.Input.repeat) return !!G.Input.repeat(a);
    return UI.pressed(a);
  };

  UI.nav = function(index, len, o){
    o = o || {};
    if (len <= 0) return 0;
    const prev = o.prev || 'up';
    const next = o.next || 'down';
    let i = index;
    if (UI.rep(prev)) i -= (o.step || 1);
    if (UI.rep(next)) i += (o.step || 1);
    if (o.wrap === false) i = clamp(i, 0, len - 1);
    else i = ((i % len) + len) % len;
    if (i !== index && o.silent !== true) UI.sfx('cursor');
    return i;
  };

  const smoothState = {};
  UI.smooth = function(key, target, speed, snap){
    const now = UI.now();
    let s = smoothState[key];
    if (!s || snap) {
      s = smoothState[key] = { v: target, t: now };
      return target;
    }
    const dt = Math.min(0.1, Math.max(0, now - s.t));
    s.t = now;
    s.v += (target - s.v) * (1 - Math.exp(-(speed || 16) * dt));
    if (Math.abs(target - s.v) < 0.02) s.v = target;
    return s.v;
  };
  UI.resetSmooth = function(prefix){
    Object.keys(smoothState).forEach(function(k){ if (!prefix || k.indexOf(prefix) === 0) delete smoothState[k]; });
  };

  UI.font = function(size, weight){
    return (weight || 'bold') + ' ' + size + 'px "Trebuchet MS", "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif';
  };

  UI.measure = function(ctx, str, size, weight){
    ctx.save();
    ctx.font = UI.font(size || 12, weight);
    const w = ctx.measureText(String(str == null ? '' : str)).width;
    ctx.restore();
    return w;
  };

  UI.text = function(ctx, str, x, y, o){
    o = o || {};
    str = str == null ? '' : String(str);
    const size = o.size || 12;
    ctx.save();
    ctx.font = UI.font(size, o.weight);
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'top';
    let w = ctx.measureText(str).width;
    let sx = 1;
    if (o.maxW && w > o.maxW) sx = o.maxW / w;
    ctx.translate(Math.round(x), Math.round(y));
    if (sx !== 1) ctx.scale(sx, 1);
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    if (o.shadow !== false) {
      ctx.fillStyle = o.shadowColor || 'rgba(6,4,16,0.9)';
      ctx.fillText(str, 1, 1);
    }
    if (o.glow) {
      ctx.shadowColor = o.glow;
      ctx.shadowBlur = o.glowBlur || 6;
    }
    ctx.fillStyle = o.color || C.text;
    ctx.fillText(str, 0, 0);
    ctx.restore();
    return w * sx;
  };

  UI.wrap = function(ctx, str, maxW, size){
    str = str == null ? '' : String(str);
    ctx.save();
    ctx.font = UI.font(size || 12, 'normal');
    let lines = [];
    const paragraphs = str.split('\n');
    paragraphs.forEach(function(p){
      if (G.U && G.U.wrapText) {
        const r = G.U.wrapText(ctx, p, maxW);
        lines = lines.concat(r && r.length ? r : ['']);
        return;
      }
      const hasSpace = p.indexOf(' ') >= 0;
      const tokens = hasSpace ? p.split(' ') : p.split('');
      let line = '';
      tokens.forEach(function(tk){
        const test = line ? (hasSpace ? line + ' ' + tk : line + tk) : tk;
        if (ctx.measureText(test).width > maxW && line) {
          lines.push(line);
          line = tk;
        } else {
          line = test;
        }
      });
      lines.push(line);
    });
    ctx.restore();
    return lines;
  };

  UI.paragraph = function(ctx, str, x, y, maxW, o){
    o = o || {};
    const size = o.size || 10;
    const lh = o.lineH || Math.round(size * 1.35);
    let lines = UI.wrap(ctx, str, maxW, size);
    if (o.maxLines && lines.length > o.maxLines) {
      lines = lines.slice(0, o.maxLines);
      lines[lines.length - 1] = lines[lines.length - 1].replace(/.{0,2}$/, '…');
    }
    lines.forEach(function(l, i){
      UI.text(ctx, l, x, y + i * lh, { size: size, color: o.color || C.text, weight: o.weight || 'normal', shadow: o.shadow, align: o.align });
    });
    return lines.length * lh;
  };

  UI.makeCanvas = function(w, h){
    if (G.U && G.U.makeCanvas) return G.U.makeCanvas(w, h);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { canvas: canvas, ctx: ctx };
  };

  const PANEL_STYLES = {
    default: { top: '#2f2866', mid: '#1f1a48', bot: '#120f2c', hi: ['#fff0b8', '#d9ad55', '#7a5522'], inner: '#4fd1c5', gem: '#5fe3d6', gemDark: '#16585a', glow: 'rgba(140,120,255,0.16)' },
    dark: { top: '#1a1534', mid: '#110e24', bot: '#08060f', hi: ['#d8c48e', '#9c7e46', '#4a3820'], inner: '#2f8f8a', gem: '#43b8b0', gemDark: '#123e40', glow: 'rgba(80,90,200,0.10)' },
    gold: { top: '#4f3719', mid: '#33220f', bot: '#1a1007', hi: ['#fff6cc', '#f0c060', '#8a5a1c'], inner: '#ffd27a', gem: '#ff7466', gemDark: '#6a1616', glow: 'rgba(255,190,90,0.16)' },
    teal: { top: '#173f4a', mid: '#10303a', bot: '#081a22', hi: ['#d8fff8', '#6fd8cc', '#1f5c5a'], inner: '#e8c06a', gem: '#ffd27a', gemDark: '#7a5522', glow: 'rgba(90,230,210,0.14)' }
  };
  UI.panelStyles = PANEL_STYLES;

  let panelCache = {};
  let panelCount = 0;

  function drawGem(c, cx, cy, r, st){
    c.fillStyle = '#0b0817';
    c.beginPath();
    c.moveTo(cx, cy - r - 1); c.lineTo(cx + r + 1, cy); c.lineTo(cx, cy + r + 1); c.lineTo(cx - r - 1, cy);
    c.closePath(); c.fill();
    c.fillStyle = st.hi[1];
    c.beginPath();
    c.moveTo(cx, cy - r); c.lineTo(cx + r, cy); c.lineTo(cx, cy + r); c.lineTo(cx - r, cy);
    c.closePath(); c.fill();
    const g = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, st.gem);
    g.addColorStop(1, st.gemDark);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(cx, cy - r + 1.5); c.lineTo(cx + r - 1.5, cy); c.lineTo(cx, cy + r - 1.5); c.lineTo(cx - r + 1.5, cy);
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.9)';
    c.fillRect(Math.round(cx - 1), Math.round(cy - r + 2), 1, 1);
  }

  function buildPanel(w, h, styleName){
    const st = PANEL_STYLES[styleName] || PANEL_STYLES.default;
    const mc = UI.makeCanvas(w, h);
    const c = mc.ctx;
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, st.top);
    g.addColorStop(0.45, st.mid);
    g.addColorStop(1, st.bot);
    c.globalAlpha = 0.96;
    c.fillStyle = g;
    c.fillRect(2, 2, w - 4, h - 4);
    c.globalAlpha = 1;
    const rg = c.createRadialGradient(w / 2, 0, 4, w / 2, 0, Math.max(w, h) * 0.75);
    rg.addColorStop(0, st.glow);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = rg;
    c.fillRect(2, 2, w - 4, h - 4);
    c.fillStyle = 'rgba(255,255,255,0.025)';
    for (let yy = 6; yy < h - 6; yy += 3) c.fillRect(6, yy, w - 12, 1);
    c.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < 6; i++) c.fillRect(5 + i, h - 6 - i, w - 10 - i * 2, 1);

    c.fillStyle = '#0b0817';
    c.fillRect(0, 0, w, 1); c.fillRect(0, h - 1, w, 1); c.fillRect(0, 0, 1, h); c.fillRect(w - 1, 0, 1, h);
    c.fillStyle = st.hi[0];
    c.fillRect(1, 1, w - 2, 1); c.fillRect(1, 1, 1, h - 2);
    c.fillStyle = st.hi[1];
    c.fillRect(2, 2, w - 4, 1); c.fillRect(2, 2, 1, h - 4);
    c.fillRect(w - 3, 2, 1, h - 4); c.fillRect(2, h - 3, w - 4, 1);
    c.fillStyle = st.hi[2];
    c.fillRect(w - 2, 1, 1, h - 2); c.fillRect(1, h - 2, w - 2, 1);
    c.fillStyle = '#0b0817';
    c.globalAlpha = 0.85;
    c.fillRect(3, 3, w - 6, 1); c.fillRect(3, h - 4, w - 6, 1); c.fillRect(3, 3, 1, h - 6); c.fillRect(w - 4, 3, 1, h - 6);
    c.globalAlpha = 0.55;
    c.fillStyle = st.inner;
    c.fillRect(5, 5, w - 10, 1); c.fillRect(5, h - 6, w - 10, 1); c.fillRect(5, 5, 1, h - 10); c.fillRect(w - 6, 5, 1, h - 10);
    c.globalAlpha = 1;

    const arm = Math.min(16, Math.floor(Math.min(w, h) / 4));
    c.fillStyle = st.hi[0];
    [[7, 7, 1, 1], [w - 8, 7, -1, 1], [7, h - 8, 1, -1], [w - 8, h - 8, -1, -1]].forEach(function(p){
      const x = p[0], y = p[1], dx = p[2], dy = p[3];
      for (let i = 0; i < arm; i++) {
        c.globalAlpha = 1 - i / arm;
        c.fillRect(x + dx * i, y, 1, 1);
        c.fillRect(x, y + dy * i, 1, 1);
      }
      c.globalAlpha = 0.8;
      c.fillRect(x + dx * 2, y + dy * 2, 1, 1);
      c.fillRect(x + dx * 3, y + dy * 3, 1, 1);
      c.globalAlpha = 1;
    });
    const gr = Math.min(h, w) >= 40 ? 4 : 3;
    drawGem(c, 3.5, 3.5, gr, st);
    drawGem(c, w - 3.5, 3.5, gr, st);
    drawGem(c, 3.5, h - 3.5, gr, st);
    drawGem(c, w - 3.5, h - 3.5, gr, st);

    if (w >= 120 && h >= 40) {
      const cx = Math.round(w / 2);
      for (let i = 0; i < 26; i++) {
        c.globalAlpha = (1 - i / 26) * 0.9;
        c.fillStyle = st.hi[0];
        c.fillRect(cx + 6 + i, 5, 1, 1);
        c.fillRect(cx - 7 - i, 5, 1, 1);
      }
      c.globalAlpha = 1;
      drawGem(c, cx + 0.5, 2.5, 3, st);
      c.globalAlpha = 0.6;
      c.fillStyle = st.hi[1];
      c.fillRect(cx - 2, h - 2, 5, 1);
      c.globalAlpha = 1;
    }
    return mc.canvas;
  }

  UI.panel = function(ctx, x, y, w, h, o){
    o = o || {};
    x = Math.round(x); y = Math.round(y); w = Math.max(12, Math.round(w)); h = Math.max(12, Math.round(h));
    const style = o.style || 'default';
    const key = w + 'x' + h + ':' + style;
    let cv = panelCache[key];
    if (!cv) {
      if (panelCount > 220) { panelCache = {}; panelCount = 0; }
      cv = panelCache[key] = buildPanel(w, h, style);
      panelCount++;
    }
    ctx.save();
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    if (o.shadow !== false) {
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.fillRect(x + 3, y + 4, w, h);
    }
    ctx.drawImage(cv, x, y);
    if (o.selected) {
      const t = UI.now();
      ctx.globalAlpha *= 0.35 + 0.25 * Math.sin(t * 5);
      ctx.strokeStyle = C.teal;
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 1.5, y - 1.5, w + 3, h + 3);
    }
    ctx.restore();
    if (o.title) UI.titlePlate(ctx, x + w / 2, y - 6, o.title, o.titleStyle);
  };

  UI.titlePlate = function(ctx, cx, cy, label, style){
    const size = 10;
    const tw = Math.ceil(UI.measure(ctx, label, size)) + 24;
    const x = Math.round(cx - tw / 2);
    const y = Math.round(cy);
    const st = PANEL_STYLES[style || 'gold'] || PANEL_STYLES.gold;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(x + 2, y + 2, tw, 15);
    const g = ctx.createLinearGradient(0, y, 0, y + 15);
    g.addColorStop(0, st.top);
    g.addColorStop(1, st.bot);
    ctx.fillStyle = '#0b0817';
    ctx.fillRect(x - 1, y - 1, tw + 2, 17);
    ctx.fillStyle = st.hi[1];
    ctx.fillRect(x, y, tw, 15);
    ctx.fillStyle = g;
    ctx.fillRect(x + 1, y + 1, tw - 2, 13);
    ctx.fillStyle = st.hi[0];
    ctx.fillRect(x + 1, y + 1, tw - 2, 1);
    ctx.restore();
    const gst = PANEL_STYLES.default;
    ctx.save();
    drawGem(ctx, x + 6.5, y + 7.5, 2.5, gst);
    drawGem(ctx, x + tw - 6.5, y + 7.5, 2.5, gst);
    ctx.restore();
    UI.text(ctx, label, cx, y + 2, { size: size, align: 'center', color: C.goldLight });
  };

  UI.dim = function(ctx, alpha, color){
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.55 : alpha;
    ctx.fillStyle = color || '#07051a';
    ctx.fillRect(0, 0, G.W || 640, G.H || 360);
    ctx.restore();
  };

  UI.divider = function(ctx, x, y, w, color){
    ctx.save();
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    const c = color || C.gold;
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.15, c);
    g.addColorStop(0.85, c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = g;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), 1);
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#000';
    ctx.fillRect(Math.round(x), Math.round(y) + 1, Math.round(w), 1);
    ctx.restore();
    ctx.save();
    drawGem(ctx, Math.round(x + w / 2) + 0.5, Math.round(y) + 0.5, 2, PANEL_STYLES.default);
    ctx.restore();
  };

  const barState = {};
  function barColors(color, ratio){
    if (color === 'hp') return C.hp;
    if (color === 'mp') return C.mp;
    if (color === 'sp') return ratio < 0.35 ? C.spLow : C.sp;
    if (color === 'xp') return C.xp;
    if (Array.isArray(color)) return color;
    return [color || C.teal, color || C.teal];
  }

  UI.bar = function(ctx, x, y, w, h, value, max, color, o){
    o = o || {};
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const ratio = max > 0 ? clamp((value || 0) / max, 0, 1) : 0;
    const key = o.key || ('b' + x + '_' + y + '_' + w);
    const now = UI.now();
    let st = barState[key];
    if (!st || o.instant) st = barState[key] = { v: ratio, ghost: ratio, target: ratio, hold: 0, t: now };
    const dt = Math.min(0.1, Math.max(0, now - st.t));
    st.t = now;
    if (ratio !== st.target) {
      if (ratio < st.target) st.hold = 0.45;
      st.target = ratio;
    }
    st.v += (ratio - st.v) * (1 - Math.exp(-9 * dt));
    if (Math.abs(ratio - st.v) < 0.001) st.v = ratio;
    if (st.ghost > st.v) {
      st.hold -= dt;
      if (st.hold <= 0) st.ghost += (st.v - st.ghost) * (1 - Math.exp(-5 * dt));
    } else {
      st.ghost = st.v;
    }
    const cols = barColors(color, ratio);
    ctx.save();
    ctx.fillStyle = '#0b0817';
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    const bg = ctx.createLinearGradient(0, y, 0, y + h);
    bg.addColorStop(0, o.back || '#1a1430');
    bg.addColorStop(1, '#2c2347');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    const iw = w;
    const gw = Math.round(iw * st.ghost);
    if (gw > 0) {
      ctx.fillStyle = 'rgba(255,240,200,0.75)';
      ctx.fillRect(x, y, gw, h);
    }
    const fw = Math.round(iw * st.v);
    if (fw > 0) {
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, cols[0]);
      g.addColorStop(1, cols[1]);
      ctx.fillStyle = g;
      ctx.fillRect(x, y, fw, h);
      ctx.fillStyle = 'rgba(255,255,255,0.32)';
      ctx.fillRect(x, y, fw, 1);
      if (h >= 5) {
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(x, y + h - 1, fw, 1);
      }
      const period = 3.2;
      const ph = ((now + (x * 0.013)) % period) / period;
      const sx = x - 20 + ph * (w + 40);
      if (sx < x + fw) {
        const sg = ctx.createLinearGradient(sx - 10, 0, sx + 10, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0)');
        sg.addColorStop(0.5, 'rgba(255,255,255,0.35)');
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.rect(x, y, fw, h);
        ctx.clip();
        ctx.fillRect(sx - 10, y, 20, h);
      }
    }
    ctx.restore();
    if (w >= 60 && o.ticks !== false) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      for (let i = 1; i < 10; i++) ctx.fillRect(x + Math.round(w * i / 10), y + 1, 1, h - 1);
      ctx.restore();
    }
    const valText = o.showValue === false ? null : (o.text != null ? o.text : (o.label ? Math.round(value || 0) + '/' + Math.round(max || 0) : null));
    if (o.label || valText) {
      if (h >= 9) {
        const s = Math.min(10, h);
        const ty = y + Math.floor((h - s) / 2);
        if (o.label) UI.text(ctx, o.label, x + 3, ty, { size: s, color: '#fff' });
        if (valText) UI.text(ctx, valText, x + w - 3, ty, { size: s, color: '#fff', align: 'right' });
      } else {
        if (o.label) UI.text(ctx, o.label, x, y - 10, { size: 8, color: o.labelColor || cols[0] });
        if (valText) UI.text(ctx, valText, x + w, y - 10, { size: 8, color: C.text, align: 'right' });
      }
    }
  };

  UI.cursor = function(ctx, x, y, t){
    t = t == null ? UI.now() : t;
    const bob = Math.round(Math.sin(t * 8) * 2);
    x = Math.round(x + bob);
    y = Math.round(y);
    ctx.save();
    ctx.shadowColor = 'rgba(79,209,197,0.8)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#0b0817';
    ctx.beginPath();
    ctx.moveTo(x + 1, y);
    ctx.lineTo(x - 10, y - 7);
    ctx.lineTo(x - 7, y);
    ctx.lineTo(x - 10, y + 7);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    const g = ctx.createLinearGradient(0, y - 6, 0, y + 6);
    g.addColorStop(0, C.goldLight);
    g.addColorStop(0.5, C.gold);
    g.addColorStop(1, '#9a6a24');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - 1, y);
    ctx.lineTo(x - 9, y - 5);
    ctx.lineTo(x - 6.5, y);
    ctx.lineTo(x - 9, y + 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.teal;
    ctx.beginPath();
    ctx.moveTo(x - 3, y);
    ctx.lineTo(x - 6, y - 2);
    ctx.lineTo(x - 6, y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 6, y - 4, 1, 1);
    ctx.restore();
  };

  UI.highlight = function(ctx, x, y, w, h, o){
    o = o || {};
    const t = UI.now();
    const pulse = 0.75 + 0.25 * Math.sin(t * 5);
    ctx.save();
    ctx.globalAlpha = (o.dim ? 0.45 : 1) * pulse;
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    const col = o.color || '79,209,197';
    g.addColorStop(0, 'rgba(' + col + ',0.42)');
    g.addColorStop(0.6, 'rgba(' + col + ',0.14)');
    g.addColorStop(1, 'rgba(' + col + ',0.02)');
    ctx.fillStyle = g;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    const lg = ctx.createLinearGradient(x, 0, x + w, 0);
    lg.addColorStop(0, 'rgba(255,224,150,0.85)');
    lg.addColorStop(1, 'rgba(255,224,150,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), 1);
    ctx.fillRect(Math.round(x), Math.round(y + h - 1), Math.round(w), 1);
    ctx.fillStyle = C.gold;
    ctx.fillRect(Math.round(x), Math.round(y), 2, Math.round(h));
    ctx.restore();
  };

  const listState = {};
  UI.list = function(ctx, o){
    const key = o.key || 'list';
    const rowH = o.rowH || 18;
    const items = o.items || [];
    const vis = Math.max(1, Math.floor(o.h / rowH));
    const st = listState[key] || (listState[key] = { scroll: 0 });
    const idx = items.length ? clamp(o.index || 0, 0, items.length - 1) : -1;
    if (idx >= 0) {
      if (idx < st.scroll) st.scroll = idx;
      if (idx >= st.scroll + vis) st.scroll = idx - vis + 1;
    }
    st.scroll = clamp(st.scroll, 0, Math.max(0, items.length - vis));
    const sScroll = UI.smooth(key + ':scroll', st.scroll, 20);
    const hy = UI.smooth(key + ':hy', Math.max(0, idx) * rowH, 24);
    ctx.save();
    ctx.beginPath();
    ctx.rect(o.x - 2, o.y, o.w + 4, o.h);
    ctx.clip();
    if (idx >= 0 && o.showSel !== false) {
      UI.highlight(ctx, o.x, o.y + hy - sScroll * rowH, o.w, rowH, { dim: o.focused === false });
    }
    const first = Math.max(0, Math.floor(sScroll));
    const last = Math.min(items.length - 1, Math.ceil(sScroll + vis));
    for (let i = first; i <= last; i++) {
      const it = items[i];
      const ry = o.y + (i - sScroll) * rowH;
      if (o.drawItem) o.drawItem(ctx, it, o.x, ry, o.w, rowH, i === idx, i);
      else UI.listRow(ctx, it, o.x, ry, o.w, rowH, i === idx);
    }
    ctx.restore();
    if (items.length > vis) {
      const tx = o.x + o.w + 3;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(tx, o.y, 3, o.h);
      const th = Math.max(10, o.h * vis / items.length);
      const ty = o.y + (o.h - th) * (sScroll / Math.max(1, items.length - vis));
      ctx.fillStyle = C.gold;
      ctx.fillRect(tx, Math.round(ty), 3, Math.round(th));
      ctx.fillStyle = C.goldLight;
      ctx.fillRect(tx, Math.round(ty), 1, Math.round(th));
      ctx.restore();
      if (st.scroll > 0) UI.arrow(ctx, o.x + o.w / 2, o.y - 3, 'up');
      if (st.scroll + vis < items.length) UI.arrow(ctx, o.x + o.w / 2, o.y + o.h + 3, 'down');
    }
    if (!items.length && o.empty) {
      UI.text(ctx, o.empty, o.x + o.w / 2, o.y + 10, { size: 10, color: C.faint, align: 'center' });
    }
    if (idx >= 0 && o.focused !== false && o.cursor !== false) {
      const cy = o.y + hy - sScroll * rowH + rowH / 2;
      if (cy >= o.y && cy <= o.y + o.h) UI.cursor(ctx, o.x - 2, cy);
    }
  };

  UI.listRow = function(ctx, it, x, y, w, h, sel){
    if (!it) return;
    let lx = x + 8;
    if (it.icon) {
      UI.icon(ctx, it.icon, it.tier || it.iconColor, x + 6, y + Math.round((h - 16) / 2));
      lx = x + 26;
    }
    const size = it.size || 11;
    const ty = y + Math.round((h - size) / 2);
    const rightW = it.right != null ? UI.measure(ctx, it.right, 10) + 12 : 0;
    if (it.tier && !it.disabled) {
      UI.tierText(ctx, it.label, it.tier, lx, ty, { size: size, maxW: w - (lx - x) - rightW - 4 });
    } else {
      UI.text(ctx, it.label, lx, ty, { size: size, color: it.disabled ? C.faint : (it.color || (sel ? '#ffffff' : C.text)), maxW: w - (lx - x) - rightW - 4 });
    }
    if (it.right != null) UI.text(ctx, it.right, x + w - 6, y + Math.round((h - 10) / 2), { size: 10, align: 'right', color: it.rightColor || (it.disabled ? C.faint : C.dim) });
  };

  UI.arrow = function(ctx, x, y, dir, color){
    const t = UI.now();
    const off = Math.round(Math.sin(t * 6) * 1.5);
    x = Math.round(x); y = Math.round(y);
    ctx.save();
    ctx.fillStyle = color || C.gold;
    ctx.beginPath();
    if (dir === 'up') { ctx.moveTo(x, y - 3 - off); ctx.lineTo(x + 4, y + 1 - off); ctx.lineTo(x - 4, y + 1 - off); }
    else if (dir === 'down') { ctx.moveTo(x, y + 3 + off); ctx.lineTo(x + 4, y - 1 + off); ctx.lineTo(x - 4, y - 1 + off); }
    else if (dir === 'left') { ctx.moveTo(x - 3 - off, y); ctx.lineTo(x + 1 - off, y - 4); ctx.lineTo(x + 1 - off, y + 4); }
    else { ctx.moveTo(x + 3 + off, y); ctx.lineTo(x - 1 + off, y - 4); ctx.lineTo(x - 1 + off, y + 4); }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  UI.tabs = function(ctx, x, y, w, labels, index, o){
    o = o || {};
    const key = o.key || 'tabs';
    const n = Math.max(1, labels.length);
    const tw = w / n;
    const h = o.h || 18;
    ctx.save();
    ctx.fillStyle = 'rgba(5,3,14,0.55)';
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), h);
    ctx.fillStyle = 'rgba(232,192,106,0.35)';
    ctx.fillRect(Math.round(x), Math.round(y + h), Math.round(w), 1);
    ctx.restore();
    const sx = UI.smooth(key + ':tab', index * tw, 20);
    ctx.save();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(79,209,197,0.05)');
    g.addColorStop(1, 'rgba(79,209,197,0.38)');
    ctx.fillStyle = g;
    ctx.fillRect(Math.round(x + sx), Math.round(y), Math.round(tw), h);
    ctx.fillStyle = C.gold;
    ctx.fillRect(Math.round(x + sx + 4), Math.round(y + h - 1), Math.round(tw - 8), 2);
    ctx.fillStyle = C.goldLight;
    ctx.fillRect(Math.round(x + sx + 4), Math.round(y + h - 1), Math.round(tw - 8), 1);
    ctx.restore();
    labels.forEach(function(l, i){
      UI.text(ctx, l, x + tw * i + tw / 2, y + Math.round((h - 10) / 2), { size: 10, align: 'center', color: i === index ? C.goldLight : C.dim, maxW: tw - 8 });
    });
    if (o.hints !== false && n > 1) {
      UI.keyHint(ctx, x - 2, y + h / 2, o.prevKey || 'Q', 'right');
      UI.keyHint(ctx, x + w + 2, y + h / 2, o.nextKey || 'E', 'left');
    }
  };

  UI.keyHint = function(ctx, x, y, label, anchor){
    const w = Math.max(11, Math.ceil(UI.measure(ctx, label, 8)) + 6);
    const bx = Math.round(anchor === 'right' ? x - w : (anchor === 'center' ? x - w / 2 : x));
    const by = Math.round(y - 6);
    ctx.save();
    ctx.fillStyle = '#0b0817';
    ctx.fillRect(bx - 1, by - 1, w + 2, 14);
    ctx.fillStyle = '#3a3360';
    ctx.fillRect(bx, by, w, 12);
    ctx.fillStyle = '#5b5290';
    ctx.fillRect(bx, by, w, 1);
    ctx.fillStyle = '#1e1838';
    ctx.fillRect(bx, by + 11, w, 1);
    ctx.restore();
    UI.text(ctx, label, bx + w / 2, by + 2, { size: 8, align: 'center', color: C.goldLight, shadow: false });
    return w;
  };

  UI.hintBar = function(ctx, x, y, hints, align){
    let total = 0;
    const parts = hints.map(function(h){
      const kw = Math.max(11, Math.ceil(UI.measure(ctx, h[0], 8)) + 6);
      const lw = Math.ceil(UI.measure(ctx, h[1], 9, 'normal'));
      total += kw + 4 + lw + 10;
      return { k: h[0], l: h[1], kw: kw, lw: lw };
    });
    let cx = align === 'right' ? x - total : (align === 'center' ? x - total / 2 : x);
    parts.forEach(function(p){
      UI.keyHint(ctx, cx, y, p.k, 'left');
      UI.text(ctx, p.l, cx + p.kw + 4, y - 5, { size: 9, weight: 'normal', color: C.dim });
      cx += p.kw + 4 + p.lw + 10;
    });
  };

  UI.tierColor = function(tier){
    if (G.TIERS && G.TIERS[tier] && G.TIERS[tier].color) return G.TIERS[tier].color;
    return TIER_FALLBACK[tier] || TIER_FALLBACK.common;
  };

  UI.tierName = function(tier){
    if (G.TIERS && G.TIERS[tier] && G.TIERS[tier].name) return UI.L(G.TIERS[tier].name);
    return T('tier_' + (tier || 'common'));
  };

  UI.tierText = function(ctx, str, tier, x, y, o){
    o = o || {};
    const color = UI.tierColor(tier);
    const size = o.size || 11;
    if (tier !== 'legendary' && tier !== 'divine') {
      return UI.text(ctx, str, x, y, { size: size, color: color, maxW: o.maxW, align: o.align, alpha: o.alpha });
    }
    const t = UI.now();
    str = str == null ? '' : String(str);
    ctx.save();
    ctx.font = UI.font(size);
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = 'top';
    let w = ctx.measureText(str).width;
    let sx = 1;
    if (o.maxW && w > o.maxW) sx = o.maxW / w;
    const x0 = o.align === 'center' ? -w / 2 : (o.align === 'right' ? -w : 0);
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(sx, 1);
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    ctx.fillStyle = 'rgba(6,4,16,0.9)';
    ctx.fillText(str, 1, 1);
    const pulse = 0.5 + 0.5 * Math.sin(t * (tier === 'divine' ? 4 : 2.6));
    ctx.shadowColor = color;
    ctx.shadowBlur = (tier === 'divine' ? 6 : 4) + pulse * 4;
    const span = w + 60;
    const p = ((t * (tier === 'divine' ? 70 : 50)) % span) - 30;
    const g = ctx.createLinearGradient(x0 + p - 18, 0, x0 + p + 18, 0);
    const base = tier === 'divine' ? '#fff36a' : color;
    g.addColorStop(0, base);
    g.addColorStop(0.5, '#ffffff');
    g.addColorStop(1, base);
    ctx.fillStyle = base;
    ctx.fillText(str, 0, 0);
    ctx.shadowBlur = 0;
    ctx.fillStyle = g;
    ctx.globalAlpha *= 0.9;
    ctx.fillText(str, 0, 0);
    ctx.restore();
    if (tier === 'divine') {
      for (let i = 0; i < 3; i++) {
        const ph = (t * 0.9 + i / 3) % 1;
        const a = Math.sin(ph * Math.PI);
        const sxp = x + x0 * sx + ((i * 37 + Math.floor(t * 0.9 + i / 3) * 53) % Math.max(4, Math.floor(w * sx)));
        const syp = y - 2 + ((i * 7 + Math.floor(t * 0.9 + i / 3) * 11) % (size + 2));
        UI.sparkle(ctx, sxp, syp, 2 + a * 1.5, a);
      }
    }
    return w * sx;
  };

  UI.sparkle = function(ctx, x, y, r, a){
    ctx.save();
    ctx.globalAlpha = clamp(a, 0, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(x), Math.round(y - r), 1, Math.round(r * 2 + 1));
    ctx.fillRect(Math.round(x - r), Math.round(y), Math.round(r * 2 + 1), 1);
    ctx.fillStyle = '#fff36a';
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    ctx.restore();
  };

  UI.itemName = function(ctx, item, x, y, o){
    if (typeof item === 'string') item = UI.item(item) || { name: item, tier: 'common' };
    if (!item) return 0;
    return UI.tierText(ctx, UI.L(item.name), item.tier || 'common', x, y, o);
  };

  const iconCache = {};
  function fallbackIcon(name, color){
    const key = name + '|' + color;
    if (iconCache[key]) return iconCache[key];
    const mc = UI.makeCanvas(16, 16);
    const c = mc.ctx;
    const col = color || '#c8c8c8';
    c.fillStyle = '#0b0817';
    const px = function(x, y, w, h, f){ c.fillStyle = f; c.fillRect(x, y, w, h); };
    switch (name) {
      case 'potion': case 'ether': case 'tonic': case 'elixir': {
        const liquid = name === 'ether' ? '#5aa9ff' : name === 'tonic' ? '#8be36a' : name === 'elixir' ? '#ffd24a' : '#ff5d6c';
        px(6, 1, 4, 3, '#0b0817'); px(7, 2, 2, 2, '#c9a27a');
        px(4, 4, 8, 11, '#0b0817'); px(3, 6, 10, 8, '#0b0817');
        px(5, 5, 6, 9, '#dfe8ff'); px(4, 7, 8, 6, '#dfe8ff');
        px(5, 8, 6, 6, liquid); px(4, 9, 8, 4, liquid);
        px(5, 9, 1, 2, '#ffffff');
        break;
      }
      case 'sword': case 'dagger':
        for (let i = 0; i < (name === 'dagger' ? 6 : 9); i++) { px(13 - i - 1, 1 + i, 3, 2, '#0b0817'); px(13 - i, 2 + i, 1, 1, '#ffffff'); px(12 - i, 2 + i, 1, 1, col); }
        px(2, 10, 6, 2, '#0b0817'); px(3, 9, 2, 6, '#0b0817'); px(3, 10, 4, 1, '#e8c06a'); px(3, 11, 1, 3, '#8a5a2a');
        break;
      case 'bow':
        c.strokeStyle = '#0b0817'; c.lineWidth = 3; c.beginPath(); c.arc(4, 8, 8, -1.2, 1.2); c.stroke();
        c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); c.arc(4, 8, 8, -1.2, 1.2); c.stroke();
        px(6, 1, 1, 14, '#f4ead5');
        break;
      case 'staff':
        for (let i = 0; i < 11; i++) px(3 + i, 14 - i, 1, 1, '#8a5a2a');
        px(10, 1, 5, 5, '#0b0817'); px(11, 2, 3, 3, col); px(11, 2, 1, 1, '#fff');
        break;
      case 'axe':
        for (let i = 0; i < 11; i++) px(3 + i, 14 - i, 1, 1, '#8a5a2a');
        px(8, 1, 7, 7, '#0b0817'); px(9, 2, 5, 5, col); px(9, 2, 2, 1, '#fff');
        break;
      case 'shield': case 'armor': case 'robe':
        px(3, 2, 10, 9, '#0b0817'); px(4, 11, 8, 2, '#0b0817'); px(6, 13, 4, 2, '#0b0817');
        px(4, 3, 8, 8, col); px(5, 11, 6, 2, col); px(7, 13, 2, 1, col);
        px(4, 3, 8, 1, '#ffffff'); px(7, 4, 2, 7, 'rgba(0,0,0,0.25)');
        break;
      case 'ring': case 'gem':
        c.strokeStyle = '#0b0817'; c.lineWidth = 3; c.beginPath(); c.arc(8, 10, 4, 0, 7); c.stroke();
        c.strokeStyle = '#e8c06a'; c.lineWidth = 1; c.beginPath(); c.arc(8, 10, 4, 0, 7); c.stroke();
        px(6, 2, 5, 5, '#0b0817'); px(7, 3, 3, 3, col); px(7, 3, 1, 1, '#fff');
        break;
      case 'coin':
        c.fillStyle = '#0b0817'; c.beginPath(); c.arc(8, 8, 6.5, 0, 7); c.fill();
        c.fillStyle = '#e8b040'; c.beginPath(); c.arc(8, 8, 5.5, 0, 7); c.fill();
        px(6, 5, 1, 6, '#fff0a8'); px(9, 5, 1, 6, '#a06a1a');
        break;
      case 'scroll': case 'tome':
        px(2, 3, 12, 10, '#0b0817'); px(3, 4, 10, 8, '#f0dcae'); px(3, 4, 10, 1, col); px(3, 11, 10, 1, col);
        px(5, 6, 6, 1, '#8a6a4a'); px(5, 8, 5, 1, '#8a6a4a');
        break;
      case 'bomb':
        c.fillStyle = '#0b0817'; c.beginPath(); c.arc(7, 9, 5.5, 0, 7); c.fill();
        c.fillStyle = '#3a3a52'; c.beginPath(); c.arc(7, 9, 4.5, 0, 7); c.fill();
        px(5, 6, 2, 2, '#9aa0c0'); px(10, 2, 2, 3, '#e8c06a'); px(12, 1, 2, 2, '#ff7a3a');
        break;
      case 'griffin': case 'feather':
        px(3, 12, 2, 2, '#0b0817');
        for (let i = 0; i < 9; i++) { px(4 + i, 11 - i, 3, 3, '#0b0817'); }
        for (let i = 0; i < 9; i++) { px(5 + i, 11 - i, 1, 2, col); px(4 + i, 12 - i, 1, 1, '#ffffff'); }
        break;
      case 'key':
        c.fillStyle = '#0b0817'; c.beginPath(); c.arc(5, 6, 4, 0, 7); c.fill();
        c.fillStyle = '#e8c06a'; c.beginPath(); c.arc(5, 6, 3, 0, 7); c.fill();
        px(4, 5, 2, 2, '#0b0817'); px(7, 7, 8, 3, '#0b0817'); px(8, 8, 6, 1, '#e8c06a'); px(12, 9, 2, 3, '#e8c06a');
        break;
      default:
        px(3, 3, 10, 10, '#0b0817'); px(4, 4, 8, 8, col); px(4, 4, 8, 1, '#fff');
    }
    iconCache[key] = mc.canvas;
    return mc.canvas;
  }

  UI.icon = function(ctx, name, tierOrColor, x, y, scale){
    const color = tierOrColor && tierOrColor.charAt && tierOrColor.charAt(0) === '#' ? tierOrColor : UI.tierColor(tierOrColor || 'common');
    let cv = null;
    if (G.Art && G.Art.icon) {
      try { cv = G.Art.icon(name || 'gem', color); } catch (e) { cv = null; }
    }
    if (!cv) cv = fallbackIcon(name || 'gem', color);
    const s = scale || 1;
    ctx.drawImage(cv, Math.round(x), Math.round(y), Math.round(16 * s), Math.round(16 * s));
  };

  UI.itemIcon = function(ctx, item, x, y, scale){
    if (typeof item === 'string') item = UI.item(item);
    if (!item) return;
    UI.icon(ctx, item.icon || kindIcon(item), item.tier || 'common', x, y, scale);
  };

  function kindIcon(item){
    if (item.kind === 'weapon') return item.wtype || 'sword';
    if (item.kind === 'armor') return 'armor';
    if (item.kind === 'clothes') return 'robe';
    if (item.kind === 'griffin') return 'griffin';
    if (item.kind === 'accessory') return 'ring';
    if (item.kind === 'key') return 'key';
    return 'potion';
  }

  UI.coin = function(ctx, x, y){
    UI.icon(ctx, 'coin', '#ffd24a', x, y);
  };

  UI.stars = function(ctx, x, y, n, max, size){
    max = max || 5;
    size = size || 5;
    const t = UI.now();
    for (let i = 0; i < max; i++) {
      const cx = x + i * (size * 2 + 3) + size;
      const cy = y + size;
      const on = i < n;
      ctx.save();
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const r = k % 2 === 0 ? size : size * 0.45;
        const a = -Math.PI / 2 + k * Math.PI / 5;
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = '#0b0817';
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#0b0817';
      ctx.stroke();
      if (on) {
        const g = ctx.createLinearGradient(0, cy - size, 0, cy + size);
        g.addColorStop(0, '#fff3b0');
        g.addColorStop(1, n >= 4 ? '#ff7a3a' : '#e8a83a');
        ctx.fillStyle = g;
        ctx.shadowColor = n >= 4 ? '#ff7a3a' : '#e8c06a';
        ctx.shadowBlur = 3 + Math.sin(t * 4 + i) * 1.5;
      } else {
        ctx.fillStyle = '#2c2547';
      }
      ctx.fill();
      ctx.restore();
    }
  };

  UI.charDef = function(id){ return UI.data('characters')[id] || null; };
  UI.charName = function(id){
    const c = UI.charDef(id);
    if (c && c.name) return UI.L(c.name);
    return id ? id.charAt(0).toUpperCase() + id.slice(1) : '';
  };
  UI.classDef = function(id){ return UI.data('classes')[id] || null; };
  UI.className = function(id){
    const c = UI.classDef(id);
    if (c && c.name) return UI.L(c.name);
    return T('class_' + id);
  };
  UI.classColor = function(id){
    const c = UI.classDef(id);
    return (c && c.color) || C.teal;
  };
  UI.roleName = function(role){ return T('role_' + (role || 'bruiser')); };

  function fallbackPortrait(c, size, id, look){
    const g = c.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, '#3a3270');
    g.addColorStop(1, '#151030');
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
    const skin = (look && look.skin) || '#f0c8a0';
    const hair = (look && look.hair) || '#5a3a2a';
    const outfit = (look && look.outfit) || '#3f6fb0';
    c.fillStyle = outfit;
    c.beginPath();
    c.ellipse(size / 2, size * 1.02, size * 0.42, size * 0.3, 0, 0, 7);
    c.fill();
    c.fillStyle = skin;
    c.beginPath();
    c.ellipse(size / 2, size * 0.48, size * 0.22, size * 0.26, 0, 0, 7);
    c.fill();
    c.fillStyle = hair;
    c.beginPath();
    c.ellipse(size / 2, size * 0.34, size * 0.25, size * 0.17, 0, Math.PI, 0);
    c.fill();
    c.fillRect(size * 0.25, size * 0.32, size * 0.5, size * 0.06);
    c.fillStyle = (look && look.eyes) || '#2a4a8a';
    c.fillRect(Math.round(size * 0.4), Math.round(size * 0.48), Math.max(1, Math.round(size * 0.04)), Math.max(2, Math.round(size * 0.06)));
    c.fillRect(Math.round(size * 0.56), Math.round(size * 0.48), Math.max(1, Math.round(size * 0.04)), Math.max(2, Math.round(size * 0.06)));
  }

  const portraitCache = {};
  UI.portrait = function(ctx, charId, x, y, size, o){
    o = o || {};
    size = size || 48;
    x = Math.round(x); y = Math.round(y);
    const def = UI.charDef(charId);
    const look = def && def.look;
    let img = null;
    if (look && G.Art && G.Art.portrait) {
      try { img = G.Art.portrait(look, o.expr || 'neutral'); } catch (e) { img = null; }
    }
    if (o.frame !== false) {
      const col = o.color || (def ? UI.classColor(def.classId) : C.teal);
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(x + 2, y + 3, size + 4, size + 4);
      ctx.fillStyle = '#0b0817';
      ctx.fillRect(x - 2, y - 2, size + 4, size + 4);
      const bg = ctx.createLinearGradient(0, y, 0, y + size);
      bg.addColorStop(0, col);
      bg.addColorStop(1, '#100c26');
      ctx.fillStyle = '#c9a04f';
      ctx.fillRect(x - 1, y - 1, size + 2, size + 2);
      ctx.fillStyle = '#fff0b8';
      ctx.fillRect(x - 1, y - 1, size + 2, 1);
      ctx.fillStyle = bg;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(x, y, size, size);
      ctx.globalAlpha = 1;
      const rg = ctx.createRadialGradient(x + size / 2, y + size * 0.4, 2, x + size / 2, y + size * 0.4, size * 0.7);
      rg.addColorStop(0, 'rgba(255,240,200,0.25)');
      rg.addColorStop(1, 'rgba(0,0,0,0.35)');
      ctx.fillStyle = rg;
      ctx.fillRect(x, y, size, size);
      ctx.restore();
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, size, size);
    ctx.clip();
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    if (o.grey) ctx.filter = 'grayscale(1) brightness(0.7)';
    if (img) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, x, y, size, size);
    } else {
      const key = charId + ':' + size;
      let cv = portraitCache[key];
      if (!cv) {
        const mc = UI.makeCanvas(size, size);
        fallbackPortrait(mc.ctx, size, charId, look);
        cv = portraitCache[key] = mc.canvas;
      }
      ctx.drawImage(cv, x, y);
    }
    ctx.restore();
    if (o.frame !== false) {
      ctx.save();
      drawGem(ctx, x - 1.5, y - 1.5, 2.5, PANEL_STYLES.default);
      drawGem(ctx, x + size + 1.5, y + size + 1.5, 2.5, PANEL_STYLES.default);
      ctx.restore();
    }
  };

  UI.formatTime = function(sec){
    sec = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  };

  UI.formatNum = function(n){
    n = Math.round(n || 0);
    const l = G.i18n && G.i18n.lang;
    const sep = l === 'en' || l === 'ja' ? ',' : '.';
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  };

  UI.statKeys = ['hp', 'mp', 'sp', 'atk', 'mag', 'def', 'res', 'spd', 'crit'];
  UI.statLabel = function(stat){ return T('stat_' + stat); };
  UI.statShort = function(stat){ return T('stat_' + stat + '_abbr'); };
  UI.formatStat = function(stat, v){
    if (stat === 'crit') return (Math.round((v || 0) * 10) / 10) + '%';
    if (stat === 'hpRegen' || stat === 'mpRegen' || stat === 'spRegen') {
      const pct = (v || 0) <= 1 ? (v || 0) * 100 : v;
      return (Math.round(pct * 10) / 10) + '%';
    }
    return String(Math.round(v || 0));
  };

  UI.prompt = function(text, options, o){
    o = o || {};
    const p = {
      text: text,
      options: options || [T('ui_yes'), T('ui_no')],
      index: o.index || 0,
      result: undefined,
      t: 0,
      cancelIndex: o.cancelIndex == null ? -1 : o.cancelIndex,
      update: function(dt){
        p.t += dt || 0.016;
        if (p.result !== undefined) return p.result;
        p.index = UI.nav(p.index, p.options.length, { prev: o.horizontal === false ? 'up' : 'left', next: o.horizontal === false ? 'down' : 'right' });
        if (o.horizontal !== false) p.index = UI.nav(p.index, p.options.length, { silent: false });
        if (UI.pressed('confirm')) { UI.sfx('confirm'); p.result = p.index; }
        else if (UI.pressed('cancel')) { UI.sfx('cancel'); p.result = p.cancelIndex; }
        return p.result;
      },
      draw: function(ctx){
        const a = Math.min(1, p.t * 6);
        UI.dim(ctx, 0.5 * a);
        const W = G.W || 640, H = G.H || 360;
        const w = o.w || 300;
        const lines = UI.wrap(ctx, p.text, w - 32, 11);
        const h = 50 + lines.length * 15;
        const x = Math.round((W - w) / 2);
        const y = Math.round((H - h) / 2 + (1 - a) * 10);
        ctx.save();
        ctx.globalAlpha = a;
        UI.panel(ctx, x, y, w, h, { style: o.style || 'gold' });
        lines.forEach(function(l, i){
          UI.text(ctx, l, x + w / 2, y + 14 + i * 15, { size: 11, align: 'center', color: o.color || C.text });
        });
        const n = p.options.length;
        const bw = Math.min(110, (w - 40) / n - 8);
        const total = n * bw + (n - 1) * 10;
        const by = y + h - 26;
        for (let i = 0; i < n; i++) {
          const bx = x + (w - total) / 2 + i * (bw + 10);
          if (i === p.index) UI.highlight(ctx, bx, by, bw, 16);
          UI.text(ctx, p.options[i], bx + bw / 2, by + 3, { size: 11, align: 'center', color: i === p.index ? C.goldLight : C.dim, maxW: bw - 6 });
          if (i === p.index) UI.cursor(ctx, bx - 2, by + 8);
        }
        ctx.restore();
      }
    };
    return p;
  };

  const toasts = [];
  const toastQueue = [];
  const TOAST_KINDS = {
    start: { color: '#4fd1c5', label: 'toast_quest_start', icon: 'scroll' },
    update: { color: '#5aa9ff', label: 'toast_quest_update', icon: 'scroll' },
    done: { color: '#ffd24a', label: 'toast_quest_done', icon: 'tome' },
    item: { color: '#e8c06a', label: 'toast_item', icon: 'gem' },
    gold: { color: '#ffd24a', label: 'toast_gold', icon: 'coin' },
    info: { color: '#c8b8ff', label: null, icon: null },
    error: { color: '#ff6b6b', label: null, icon: null },
    save: { color: '#7be38a', label: null, icon: 'tome' }
  };

  UI.toast = function(text, kind, o){
    o = o || {};
    const entry = { text: UI.L(text), kind: kind || 'info', icon: o.icon, tier: o.tier, header: o.header, t: 0, life: o.life || 3.2 };
    const last = toasts[toasts.length - 1] || toastQueue[toastQueue.length - 1];
    if (last && last.text === entry.text && last.kind === entry.kind && last.t < 0.5) return;
    toastQueue.push(entry);
  };

  UI.toastItem = function(itemId, count){
    const it = UI.item(itemId);
    if (!it) return;
    const n = count || 1;
    UI.toast(UI.L(it.name) + (n > 1 ? ' ×' + n : ''), 'item', { icon: it.icon || kindIcon(it), tier: it.tier || 'common' });
  };

  UI.clearToasts = function(){ toasts.length = 0; toastQueue.length = 0; };

  let lastOverlay = 0;
  UI.updateToasts = function(dt){
    if (G.Quests && G.Quests.popNotice) {
      let n = null;
      let guard = 0;
      try {
        while ((n = G.Quests.popNotice()) && guard < 10) {
          UI.toast(n.text, n.kind || 'update');
          guard++;
        }
      } catch (e) {}
    }
    while (toasts.length < 3 && toastQueue.length) toasts.push(toastQueue.shift());
    for (let i = toasts.length - 1; i >= 0; i--) {
      toasts[i].t += dt;
      if (toasts[i].t >= toasts[i].life) toasts.splice(i, 1);
    }
  };

  UI.drawOverlay = function(ctx){
    const now = UI.now();
    const dt = lastOverlay ? Math.min(0.1, now - lastOverlay) : 0;
    lastOverlay = now;
    UI.updateToasts(dt);
    const W = G.W || 640;
    const Hh = G.H || 360;
    let yCursor = 8;
    const topScene = G.Engine && G.Engine.top ? G.Engine.top() : null;
    const bottom = !!(topScene && (topScene.name === 'Menu' || topScene.name === 'Shop'));
    if (bottom) yCursor = Hh - 8;
    toasts.forEach(function(tt){
      const k = TOAST_KINDS[tt.kind] || TOAST_KINDS.info;
      const header = tt.header || (k.label ? T(k.label) : null);
      const inT = Math.min(1, tt.t / 0.3);
      const outT = Math.max(0, (tt.t - (tt.life - 0.35)) / 0.35);
      const ease = 1 - Math.pow(1 - inT, 3);
      const a = Math.min(ease, 1 - outT);
      const size = 11;
      const tw = Math.max(UI.measure(ctx, tt.text, size), header ? UI.measure(ctx, header, 8) : 0);
      const iconSpace = (tt.icon || k.icon) ? 24 : 0;
      const w = Math.round(Math.min(W - 40, Math.max(170, tw + 36 + iconSpace)));
      const h = header ? 34 : 24;
      const x = Math.round(W / 2 - w / 2);
      const y = bottom ? Math.round(yCursor - h + (1 - ease) * 30 + outT * 12) : Math.round(yCursor - (1 - ease) * 30 - outT * 12);
      ctx.save();
      ctx.globalAlpha = a;
      UI.panel(ctx, x, y, w, h, { style: tt.kind === 'done' ? 'gold' : (tt.kind === 'start' ? 'teal' : 'default') });
      let tx = x + 14;
      if (tt.icon || k.icon) {
        UI.icon(ctx, tt.icon || k.icon, tt.tier || k.color, x + 10, y + Math.round((h - 16) / 2));
        tx += 20;
      }
      if (header) {
        UI.text(ctx, header.toUpperCase(), tx, y + 6, { size: 8, color: k.color });
        if (tt.tier) UI.tierText(ctx, tt.text, tt.tier, tx, y + 16, { size: size, maxW: w - (tx - x) - 12 });
        else UI.text(ctx, tt.text, tx, y + 16, { size: size, maxW: w - (tx - x) - 12 });
      } else {
        UI.text(ctx, tt.text, tx, y + 6, { size: size, maxW: w - (tx - x) - 12, color: tt.kind === 'error' ? C.red : C.text });
      }
      if (tt.kind === 'done') {
        const sp = (tt.t * 1.2) % 1;
        UI.sparkle(ctx, x + w * sp, y + 3, 2.5, Math.sin(sp * Math.PI));
      }
      ctx.restore();
      yCursor += (bottom ? -1 : 1) * (h + 6) * a;
    });
  };

  UI.slideIn = function(t, dur){
    const p = clamp(t / (dur || 0.25), 0, 1);
    return 1 - Math.pow(1 - p, 3);
  };

  UI.mapName = function(){
    const s = G.state;
    if (!s) return '';
    const m = UI.data('maps')[s.map];
    return m && m.name ? UI.L(m.name) : (s.map || '');
  };

  UI.member = function(id){
    if (G.Party && G.Party.member) {
      try { const m = G.Party.member(id); if (m) return m; } catch (e) {}
    }
    return G.state && G.state.members ? G.state.members[id] || null : null;
  };

  UI.memberStats = function(m){
    if (!m) return {};
    if (G.Stats && G.Stats.get) {
      try { return G.Stats.get(m) || {}; } catch (e) {}
    }
    const b = m.base || {};
    const s = {};
    UI.statKeys.forEach(function(k){ s[k] = b[k] || 0; });
    return s;
  };

  UI.memberCard = function(ctx, m, x, y, w, o){
    o = o || {};
    if (!m) return;
    const st = UI.memberStats(m);
    const ps = o.portrait || 40;
    UI.portrait(ctx, m.id, x, y, ps, { grey: m.hp <= 0 });
    const tx = x + ps + 8;
    const bw = w - ps - 10;
    UI.text(ctx, UI.charName(m.id), tx, y - 1, { size: 11, color: C.goldLight, maxW: bw - 40 });
    UI.text(ctx, T('menu_level_short') + ' ' + (m.level || 1), tx + bw, y, { size: 9, align: 'right', color: C.dim });
    UI.text(ctx, UI.className(m.classId), tx, y + 11, { size: 8, color: UI.classColor(m.classId), weight: 'normal', maxW: bw });
    const keyp = (o.key || 'mc') + m.id;
    UI.bar(ctx, tx, y + 22, bw, 4, m.hp, st.hp, 'hp', { key: keyp + 'h', ticks: false });
    UI.bar(ctx, tx, y + 29, bw, 3, m.mp, st.mp, 'mp', { key: keyp + 'm', ticks: false });
    UI.bar(ctx, tx, y + 35, bw, 3, m.sp, st.sp, 'sp', { key: keyp + 's', ticks: false });
  };
})();
