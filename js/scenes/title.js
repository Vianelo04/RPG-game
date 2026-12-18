(function(){
  var G = window.G = window.G || {};
  G.Scenes = G.Scenes || {};

  const W = 640;
  const H = 360;

  function rng(seed){
    let s = seed >>> 0;
    return function(){
      s = (s + 0x6d2b79f5) >>> 0;
      let r = Math.imul(s ^ (s >>> 15), 1 | s);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function mk(w, h){
    return G.UI.makeCanvas(w, h);
  }

  const cache = {};

  function skyCanvas(){
    if (cache.sky) return cache.sky;
    const mc = mk(W, H);
    const c = mc.ctx;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#05030f');
    g.addColorStop(0.28, '#120c33');
    g.addColorStop(0.52, '#2a1650');
    g.addColorStop(0.7, '#5a2350');
    g.addColorStop(0.82, '#a5412f');
    g.addColorStop(0.9, '#e2793a');
    g.addColorStop(1, '#3a1420');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    const r = rng(7);
    for (let y = 0; y < H; y += 2) {
      for (let x = (y / 2) % 2; x < W; x += 4) {
        if (r() < 0.06) {
          c.fillStyle = 'rgba(0,0,0,0.12)';
          c.fillRect(x, y, 1, 1);
        }
      }
    }
    const moon = c.createRadialGradient(560, 150, 4, 560, 150, 120);
    moon.addColorStop(0, 'rgba(255,236,200,0.35)');
    moon.addColorStop(0.25, 'rgba(255,190,150,0.12)');
    moon.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = moon;
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffe9c4';
    c.beginPath(); c.arc(560, 150, 22, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f3c99a';
    c.beginPath(); c.arc(564, 146, 21, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(160,90,90,0.35)';
    [[552, 144, 4], [568, 156, 3], [558, 160, 2], [572, 140, 2]].forEach(function(p){
      c.beginPath(); c.arc(p[0], p[1], p[2], 0, Math.PI * 2); c.fill();
    });
    c.fillStyle = '#2a1650';
    c.globalAlpha = 0.55;
    c.beginPath(); c.arc(572, 142, 21, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
    cache.sky = mc.canvas;
    return mc.canvas;
  }

  function ridge(seed, base, amp, rough){
    const r = rng(seed);
    const pts = new Array(W + 1);
    const p1 = r() * 6, p2 = r() * 6, p3 = r() * 6;
    for (let x = 0; x <= W; x++) {
      pts[x] = base + Math.sin(x * 0.009 + p1) * amp + Math.sin(x * 0.023 + p2) * amp * 0.45 + Math.sin(x * 0.061 + p3) * amp * 0.18 * rough;
    }
    let jag = 0;
    for (let x = 0; x <= W; x++) {
      if (x % 3 === 0) jag = (r() - 0.5) * rough * 3;
      pts[x] += jag;
    }
    return pts;
  }

  function mountainLayer(key, seed, base, amp, rough, top, bot, rim, extra){
    if (cache[key]) return cache[key];
    const mc = mk(W, H);
    const c = mc.ctx;
    const pts = ridge(seed, base, amp, rough);
    const g = c.createLinearGradient(0, base - amp, 0, H);
    g.addColorStop(0, top);
    g.addColorStop(1, bot);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= W; x++) c.lineTo(x, Math.round(pts[x]));
    c.lineTo(W, H);
    c.closePath();
    c.fill();
    if (rim) {
      c.fillStyle = rim;
      for (let x = 0; x <= W; x++) {
        const slope = (pts[Math.min(W, x + 1)] - pts[Math.max(0, x - 1)]);
        if (slope > -0.3) continue;
        c.globalAlpha = Math.min(1, -slope * 0.5);
        c.fillRect(x, Math.round(pts[x]), 1, 1);
      }
      c.globalAlpha = 1;
    }
    if (extra) extra(c, pts);
    cache[key] = mc.canvas;
    return mc.canvas;
  }

  function farMountains(){
    return mountainLayer('far', 11, 214, 30, 1.2, '#3b2563', '#5a2d58', 'rgba(255,190,140,0.55)', function(c, pts){
      const tx = 520;
      const ty = Math.round(pts[tx]);
      c.fillStyle = '#3a2460';
      c.fillRect(tx - 7, ty - 46, 14, 50);
      c.fillRect(tx - 10, ty - 50, 20, 6);
      for (let i = 0; i < 4; i++) c.fillRect(tx - 10 + i * 6, ty - 54, 3, 4);
      c.fillRect(tx + 9, ty - 28, 10, 30);
      c.fillRect(tx + 8, ty - 31, 13, 4);
      c.fillStyle = '#ffcf7a';
      c.globalAlpha = 0.9;
      c.fillRect(tx - 2, ty - 36, 3, 4);
      c.fillRect(tx + 13, ty - 20, 2, 3);
      c.globalAlpha = 1;
      c.fillStyle = 'rgba(255,190,140,0.5)';
      c.fillRect(tx + 6, ty - 46, 1, 46);
    });
  }

  function midMountains(){
    return mountainLayer('mid', 23, 252, 26, 1.6, '#24163f', '#2e1638', 'rgba(255,150,90,0.45)', function(c, pts){
      const r = rng(5);
      for (let i = 0; i < 70; i++) {
        const x = Math.floor(r() * W);
        const y = Math.round(pts[x]);
        const h = 6 + Math.floor(r() * 10);
        c.fillStyle = '#1a102e';
        c.beginPath();
        c.moveTo(x, y - h);
        c.lineTo(x + 3, y + 1);
        c.lineTo(x - 3, y + 1);
        c.closePath();
        c.fill();
      }
    });
  }

  function nearCliff(){
    if (cache.cliff) return cache.cliff;
    const mc = mk(W, H);
    const c = mc.ctx;
    const r = rng(41);
    const top = [];
    for (let x = 0; x <= W; x++) {
      let y;
      if (x < 250) y = 296 + Math.sin(x * 0.05) * 3 + (x > 200 ? (x - 200) * 0.5 : 0);
      else y = 322 + Math.sin(x * 0.02) * 6 + Math.sin(x * 0.07) * 3;
      top.push(y + (r() - 0.5) * 2);
    }
    const g = c.createLinearGradient(0, 290, 0, H);
    g.addColorStop(0, '#120a20');
    g.addColorStop(1, '#05030a');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= W; x++) c.lineTo(x, Math.round(top[x]));
    c.lineTo(W, H);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,170,100,0.55)';
    for (let x = 0; x <= W; x++) {
      if (x % 2 === 0 || r() < 0.6) c.fillRect(x, Math.round(top[x]), 1, 1);
    }
    c.fillStyle = 'rgba(255,120,60,0.18)';
    for (let x = 0; x <= W; x++) c.fillRect(x, Math.round(top[x]) + 1, 1, 1);
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(r() * W);
      const y = Math.round(top[x]);
      const h = 3 + Math.floor(r() * 7);
      c.fillStyle = '#0c0716';
      for (let k = 0; k < 3; k++) c.fillRect(x + k * 2 - 2, y - h + k * 2, 1, h - k * 2 + 1);
    }
    cache.cliff = mc.canvas;
    cache.cliffTop = top;
    return mc.canvas;
  }

  function ribbonStrip(color){
    const key = 'rib' + color;
    if (cache[key]) return cache[key];
    const mc = mk(1, 96);
    const c = mc.ctx;
    const g = c.createLinearGradient(0, 0, 0, 96);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.55, color.replace('A', '0.28'));
    g.addColorStop(0.88, color.replace('A', '0.75'));
    g.addColorStop(0.94, 'rgba(255,255,255,0.8)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 1, 96);
    cache[key] = mc.canvas;
    return mc.canvas;
  }

  const RIBBONS = [
    { color: 'rgba(80,240,200,A)', base: 92, amp: 20, f: 0.011, s: 0.35, h: 76, a: 0.7, ph: 0 },
    { color: 'rgba(150,120,255,A)', base: 64, amp: 16, f: 0.016, s: -0.25, h: 58, a: 0.42, ph: 2 },
    { color: 'rgba(120,255,160,A)', base: 112, amp: 14, f: 0.02, s: 0.5, h: 44, a: 0.3, ph: 4 }
  ];

  function drawAurora(ctx, t, fadeA){
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    RIBBONS.forEach(function(rb){
      const strip = ribbonStrip(rb.color);
      for (let x = 0; x < W; x += 2) {
        const y = rb.base + Math.sin(x * rb.f + t * rb.s + rb.ph) * rb.amp + Math.sin(x * rb.f * 2.7 - t * rb.s * 1.6) * rb.amp * 0.35;
        const hh = rb.h * (0.75 + 0.25 * Math.sin(x * 0.03 + t * 0.9 + rb.ph));
        const fl = 0.6 + 0.4 * Math.sin(x * 0.05 - t * 1.7 + rb.ph);
        const edge = Math.min(1, x / 90, (W - x) / 90);
        ctx.globalAlpha = rb.a * fl * edge * fadeA;
        ctx.drawImage(strip, x, Math.round(y - hh), 2, Math.round(hh));
      }
    });
    ctx.restore();
  }

  function makeStars(){
    const r = rng(99);
    const stars = [];
    for (let i = 0; i < 170; i++) {
      stars.push({ x: Math.floor(r() * W), y: Math.floor(Math.pow(r(), 1.6) * 230), b: 0.3 + r() * 0.7, s: 1 + r() * 3, p: r() * 6, big: r() < 0.08 });
    }
    return stars;
  }

  function drawStars(ctx, stars, t){
    ctx.save();
    stars.forEach(function(s){
      const a = s.b * (0.55 + 0.45 * Math.sin(t * s.s + s.p));
      ctx.globalAlpha = a;
      ctx.fillStyle = s.big ? '#fff4d8' : '#cfd8ff';
      ctx.fillRect(s.x, s.y, 1, 1);
      if (s.big && a > 0.55) {
        ctx.globalAlpha = (a - 0.55) * 1.6;
        ctx.fillRect(s.x - 1, s.y, 3, 1);
        ctx.fillRect(s.x, s.y - 1, 1, 3);
      }
    });
    ctx.restore();
  }

  function heroPath(ctx, x, y, t){
    const wave = Math.sin(t * 2.2);
    const wave2 = Math.sin(t * 3.1 + 1);
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 42);
    ctx.bezierCurveTo(x - 16, y - 34, x - 22 + wave * 3, y - 20, x - 34 + wave * 5, y - 6 + wave2 * 2);
    ctx.lineTo(x - 26 + wave * 4, y - 9 + wave2);
    ctx.lineTo(x - 30 + wave * 6, y - 1 + wave2 * 2);
    ctx.bezierCurveTo(x - 18, y - 8, x - 10, y - 18, x - 5, y - 26);
    ctx.closePath();
    ctx.moveTo(x - 7, y - 44);
    ctx.lineTo(x + 6, y - 44);
    ctx.lineTo(x + 8, y - 26);
    ctx.lineTo(x + 5, y - 24);
    ctx.lineTo(x - 6, y - 24);
    ctx.lineTo(x - 8, y - 30);
    ctx.closePath();
    ctx.moveTo(x - 6, y - 25);
    ctx.lineTo(x - 1, y - 25);
    ctx.lineTo(x - 7, y - 1);
    ctx.lineTo(x - 12, y);
    ctx.lineTo(x - 12, y - 2);
    ctx.closePath();
    ctx.moveTo(x, y - 25);
    ctx.lineTo(x + 6, y - 25);
    ctx.lineTo(x + 10, y - 1);
    ctx.lineTo(x + 14, y);
    ctx.lineTo(x + 6, y);
    ctx.closePath();
    ctx.moveTo(x + 5, y - 42);
    ctx.lineTo(x + 9, y - 40);
    ctx.lineTo(x + 15, y - 30);
    ctx.lineTo(x + 17, y - 27);
    ctx.lineTo(x + 14, y - 26);
    ctx.lineTo(x + 7, y - 34);
    ctx.closePath();
    ctx.moveTo(x + 2, y - 51);
    ctx.arc(x, y - 50, 5, 0, Math.PI * 2);
    ctx.moveTo(x - 5, y - 52);
    ctx.lineTo(x - 9 + wave * 0.8, y - 55);
    ctx.lineTo(x - 4, y - 55);
    ctx.lineTo(x - 7 + wave, y - 59);
    ctx.lineTo(x - 1, y - 56);
    ctx.lineTo(x + 1, y - 60);
    ctx.lineTo(x + 3, y - 56);
    ctx.lineTo(x + 7, y - 57);
    ctx.lineTo(x + 5, y - 52);
    ctx.closePath();
    ctx.moveTo(x - 6, y - 46);
    ctx.lineTo(x + 6, y - 46);
    ctx.lineTo(x + 5, y - 43);
    ctx.lineTo(x - 5, y - 43);
    ctx.closePath();
  }

  function drawHero(ctx, x, y, t){
    ctx.save();
    const glow = ctx.createRadialGradient(x, y - 30, 4, x, y - 30, 60);
    glow.addColorStop(0, 'rgba(255,200,120,0.16)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 60, y - 90, 120, 100);
    ctx.fillStyle = '#ffcf7a';
    ctx.globalAlpha = 0.9;
    ctx.save();
    ctx.translate(1, -1);
    heroPath(ctx, x, y, t);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#7fe8d8';
    ctx.globalAlpha = 0.5;
    ctx.save();
    ctx.translate(-1, 0);
    heroPath(ctx, x, y, t);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#07040e';
    heroPath(ctx, x, y, t);
    ctx.fill();
    const sx = x + 18;
    ctx.fillStyle = '#07040e';
    ctx.fillRect(sx - 1, y - 30, 3, 31);
    ctx.fillRect(sx - 4, y - 30, 9, 2);
    ctx.fillRect(sx, y - 35, 1, 5);
    ctx.fillStyle = '#fff0c8';
    ctx.fillRect(sx + 1, y - 27, 1, 26);
    ctx.fillStyle = '#ffcf7a';
    ctx.fillRect(sx - 4, y - 31, 9, 1);
    const glint = (t * 0.35) % 1;
    if (glint < 0.25) {
      const gy = y - 27 + glint * 4 * 26;
      G.UI.sparkle(ctx, sx + 1, gy, 3, Math.sin(glint * 4 * Math.PI));
    }
    ctx.fillStyle = '#ffd27a';
    ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 3);
    ctx.fillRect(x + 1, y - 41, 2, 2);
    ctx.restore();
  }

  function makeEmbers(){
    const r = rng(3);
    const list = [];
    for (let i = 0; i < 70; i++) list.push(spawnEmber(r, true));
    return { list: list, r: r };
  }

  function spawnEmber(r, any){
    const ash = r() < 0.35;
    return {
      ash: ash,
      x: r() * W,
      y: any ? r() * H : (ash ? -6 : H + 6),
      vx: (r() - 0.5) * 10,
      vy: ash ? 8 + r() * 10 : -(14 + r() * 26),
      ph: r() * 6,
      sw: 6 + r() * 14,
      life: 0,
      size: ash ? (r() < 0.3 ? 2 : 1) : (r() < 0.25 ? 2 : 1),
      hue: r()
    };
  }

  function updateEmbers(em, dt){
    em.list.forEach(function(e, i){
      e.life += dt;
      e.x += (e.vx + Math.sin(e.life * 1.3 + e.ph) * e.sw * 0.4) * dt;
      e.y += e.vy * dt;
      if (e.y < -10 || e.y > H + 10 || e.x < -10 || e.x > W + 10) em.list[i] = spawnEmber(em.r, false);
    });
  }

  function drawEmbers(ctx, em, t){
    ctx.save();
    em.list.forEach(function(e){
      if (e.ash) {
        ctx.globalAlpha = 0.35 + 0.2 * Math.sin(e.life * 2 + e.ph);
        ctx.fillStyle = '#b8adc8';
        ctx.fillRect(Math.round(e.x), Math.round(e.y), e.size, e.size);
        return;
      }
      const fl = 0.55 + 0.45 * Math.sin(t * 9 + e.ph * 3);
      const heat = Math.max(0, Math.min(1, e.y / H));
      ctx.globalAlpha = (0.35 + 0.65 * heat) * fl;
      ctx.fillStyle = e.hue < 0.5 ? '#ffb347' : (e.hue < 0.85 ? '#ff7a3a' : '#fff0a8');
      const x = Math.round(e.x), y = Math.round(e.y);
      ctx.fillRect(x, y, e.size, e.size);
      ctx.globalAlpha *= 0.35;
      ctx.fillRect(x - 1, y, e.size + 2, e.size);
      ctx.fillRect(x, y - 1, e.size, e.size + 2);
    });
    ctx.restore();
  }

  function drawFog(ctx, t){
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const y = 268 + i * 18;
      const off = ((t * (6 + i * 4)) % 240);
      ctx.globalAlpha = 0.09 + i * 0.03;
      ctx.fillStyle = i === 2 ? '#ff9a5a' : '#c890c8';
      for (let x = -240; x < W + 240; x += 240) {
        ctx.beginPath();
        ctx.ellipse(x + off, y, 150, 9 + i * 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function buildLogo(lang){
    const key = 'logo:' + lang;
    if (cache[key]) return cache[key];
    const mc = mk(W, 130);
    const c = mc.ctx;
    const UI = G.UI;
    const name = UI.t('title_name');
    let size = lang === 'ja' ? 46 : 44;
    c.font = UI.font(size);
    while (c.measureText(name).width > 520 && size > 24) {
      size -= 2;
      c.font = UI.font(size);
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const cx = W / 2;
    const cy = 62;
    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(0,0,0,0.55)';
    c.lineWidth = 10;
    c.strokeText(name, cx + 2, cy + 3);
    c.strokeStyle = '#120a22';
    c.lineWidth = 7;
    c.strokeText(name, cx, cy);
    c.strokeStyle = '#7a4a1c';
    c.lineWidth = 4;
    c.strokeText(name, cx, cy);
    c.strokeStyle = '#ffe9a8';
    c.lineWidth = 1.5;
    c.strokeText(name, cx, cy - 1);
    const g = c.createLinearGradient(0, cy - size / 2, 0, cy + size / 2);
    g.addColorStop(0, '#fffbe6');
    g.addColorStop(0.35, '#ffe08a');
    g.addColorStop(0.55, '#f0a83a');
    g.addColorStop(0.62, '#c86a1e');
    g.addColorStop(1, '#ffcf6a');
    c.fillStyle = g;
    c.fillText(name, cx, cy);
    c.save();
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.fillRect(0, cy - size / 2, W, Math.round(size * 0.22));
    c.fillStyle = 'rgba(80,240,210,0.18)';
    c.fillRect(0, cy + size * 0.18, W, Math.round(size * 0.3));
    c.restore();
    const tw = Math.min(560, c.measureText(name).width);
    const fy = cy + size / 2 + 12;
    const fl = c.createLinearGradient(cx - tw / 2 - 30, 0, cx + tw / 2 + 30, 0);
    fl.addColorStop(0, 'rgba(232,192,106,0)');
    fl.addColorStop(0.2, '#e8c06a');
    fl.addColorStop(0.8, '#e8c06a');
    fl.addColorStop(1, 'rgba(232,192,106,0)');
    c.fillStyle = fl;
    c.fillRect(Math.round(cx - tw / 2 - 30), fy, Math.round(tw + 60), 1);
    c.fillStyle = 'rgba(0,0,0,0.5)';
    c.fillRect(Math.round(cx - tw / 2 - 30), fy + 1, Math.round(tw + 60), 1);
    [-1, 1].forEach(function(d){
      const ex = cx + d * (tw / 2 + 34);
      c.fillStyle = '#e8c06a';
      c.beginPath();
      c.moveTo(ex, fy - 4); c.lineTo(ex + 4 * d, fy); c.lineTo(ex, fy + 4); c.lineTo(ex - 4 * d, fy);
      c.closePath(); c.fill();
    });
    const ey = cy - size / 2 - 12;
    c.fillStyle = '#120a22';
    c.beginPath();
    c.moveTo(cx, ey - 9); c.lineTo(cx + 9, ey); c.lineTo(cx, ey + 9); c.lineTo(cx - 9, ey);
    c.closePath(); c.fill();
    const eg = c.createLinearGradient(cx - 7, ey - 7, cx + 7, ey + 7);
    eg.addColorStop(0, '#ffffff');
    eg.addColorStop(0.4, '#5fe3d6');
    eg.addColorStop(1, '#16585a');
    c.fillStyle = '#e8c06a';
    c.beginPath();
    c.moveTo(cx, ey - 8); c.lineTo(cx + 8, ey); c.lineTo(cx, ey + 8); c.lineTo(cx - 8, ey);
    c.closePath(); c.fill();
    c.fillStyle = eg;
    c.beginPath();
    c.moveTo(cx, ey - 6); c.lineTo(cx + 6, ey); c.lineTo(cx, ey + 6); c.lineTo(cx - 6, ey);
    c.closePath(); c.fill();
    for (let i = 0; i < 40; i++) {
      c.globalAlpha = (1 - i / 40) * 0.9;
      c.fillStyle = '#e8c06a';
      c.fillRect(cx + 12 + i * 2, ey, 1, 1);
      c.fillRect(cx - 13 - i * 2, ey, 1, 1);
    }
    c.globalAlpha = 1;
    const res = { canvas: mc.canvas, width: tw, size: size, cy: cy, ey: ey };
    cache[key] = res;
    return res;
  }

  G.Scenes.Title = function(){
    const UI = G.UI;
    const C = UI.colors;
    const T = UI.t;
    let t = 0;
    let phase = 'intro';
    let index = 0;
    let mode = 'main';
    let loadIndex = 0;
    let prompt = null;
    let promptAction = null;
    let leaving = false;
    let slots = [];
    let langFlash = 0;
    const stars = makeStars();
    const embers = makeEmbers();
    let menuT = 0;
    let modeT = 0;

    const hasSave = function(){
      return !!(G.Save && G.Save.latest && G.Save.latest() != null);
    };

    const refreshSlots = function(){
      slots = G.Save && G.Save.list ? G.Save.list() : [1, 2, 3].map(function(n){ return { slot: n, exists: false }; });
    };

    const options = function(){
      const any = hasSave();
      return [
        { id: 'new', label: T('title_new') },
        { id: 'continue', label: T('title_continue'), disabled: !any },
        { id: 'load', label: T('title_load'), disabled: !any },
        { id: 'settings', label: T('title_settings') },
        { id: 'lang', label: T('title_language') }
      ];
    };

    const startWorld = function(afterLoad){
      if (!G.Scenes.World) {
        UI.toast(T('save_load_failed'), 'error');
        leaving = false;
        return;
      }
      if (G.Audio && G.Audio.stopMusic) {
        try { G.Audio.stopMusic(); } catch (e) {}
      }
      G.Engine.replace(G.Scenes.World());
      if (!afterLoad && G.Script && G.Script.run) {
        const scripts = (G.DATA && G.DATA.scripts) || {};
        if (scripts.intro) G.Script.run('intro');
      }
      if (afterLoad) UI.toast(T('save_loaded'), 'save');
    };

    const doNewGame = function(){
      leaving = true;
      UI.sfx('confirm');
      G.Engine.fade(function(){
        if (G.Party && G.Party.newGame) G.Party.newGame();
        else if (G.newGame) G.newGame();
        startWorld(false);
      }, 0.8);
    };

    const doLoad = function(slot){
      if (!G.Save || !G.Save.load) return;
      leaving = true;
      UI.sfx('confirm');
      G.Engine.fade(function(){
        if (G.Save.load(slot)) startWorld(true);
        else {
          leaving = false;
          UI.toast(T('save_load_failed'), 'error');
        }
      }, 0.6);
    };

    const switchLang = function(dir){
      const langs = UI.langs;
      const cur = (G.i18n && G.i18n.lang) || G.settings.lang || 'pt';
      const i = langs.indexOf(cur);
      const next = langs[(i + dir + langs.length) % langs.length];
      if (G.i18n && G.i18n.setLang) G.i18n.setLang(next);
      G.settings.lang = next;
      document.documentElement.lang = next;
      if (G.Save && G.Save.saveSettings) G.Save.saveSettings();
      langFlash = 1;
      UI.sfx('cursor');
    };

    const activate = function(opt){
      if (opt.disabled) { UI.sfx('error'); return; }
      if (opt.id === 'new') {
        if (hasSave()) {
          prompt = UI.prompt(T('title_new_confirm'), [T('ui_yes'), T('ui_no')], { cancelIndex: 1 });
          promptAction = function(r){ if (r === 0) doNewGame(); };
        } else doNewGame();
      } else if (opt.id === 'continue') {
        doLoad(G.Save.latest());
      } else if (opt.id === 'load') {
        UI.sfx('open');
        refreshSlots();
        mode = 'load';
        modeT = 0;
        loadIndex = Math.max(0, slots.findIndex(function(s){ return s.slot === G.Save.latest(); }));
      } else if (opt.id === 'settings') {
        UI.sfx('open');
        if (G.Scenes.Settings) G.Engine.push(G.Scenes.Settings({ from: 'title' }));
      } else if (opt.id === 'lang') {
        switchLang(1);
      }
    };

    const mouseIndex = function(n){
      const m = G.Input && G.Input.mouse;
      if (!m) return -1;
      const L = layout(n);
      if (m.x < L.x || m.x > L.x + L.w) return -1;
      const i = Math.floor((m.y - L.y) / L.rowH);
      return i >= 0 && i < n ? i : -1;
    };

    const layout = function(n){
      const rowH = 22;
      const w = 230;
      const h = n * rowH + 20;
      return { x: Math.round(W / 2 - w / 2), y: 196, w: w, h: h, rowH: rowH, innerY: 206 };
    };

    const scene = {
      name: 'Title',
      opaque: true,
      enter: function(){
        refreshSlots();
        if (hasSave()) index = 1;
        if (G.Audio && G.Audio.music) {
          try { G.Audio.music('title'); } catch (e) {}
        }
      },
      resume: function(){
        refreshSlots();
      },
      update: function(dt){
        t += dt;
        menuT += dt;
        modeT += dt;
        if (langFlash > 0) langFlash = Math.max(0, langFlash - dt * 2);
        updateEmbers(embers, dt);
        if (leaving) return;
        if (phase === 'intro') {
          if (t > 2.2 || UI.pressed('confirm') || UI.pressed('cancel')) {
            phase = 'press';
            if (t < 2.2) t = 2.2;
          }
          return;
        }
        if (phase === 'press') {
          if (UI.pressed('confirm') || (G.Input && G.Input.mouse && G.Input.mouse.clicked)) {
            UI.sfx('confirm');
            phase = 'menu';
            menuT = 0;
          }
          return;
        }
        if (prompt) {
          const r = prompt.update(dt);
          if (r !== undefined) {
            const act = promptAction;
            prompt = null;
            promptAction = null;
            if (act) act(r);
          }
          return;
        }
        if (mode === 'load') {
          loadIndex = UI.nav(loadIndex, slots.length);
          if (UI.pressed('confirm')) {
            const s = slots[loadIndex];
            if (s && s.exists) doLoad(s.slot);
            else UI.sfx('error');
          } else if (UI.pressed('cancel')) {
            UI.sfx('cancel');
            mode = 'main';
          }
          return;
        }
        const opts = options();
        index = UI.nav(index, opts.length);
        const mi = mouseIndex(opts.length);
        if (mi >= 0 && G.Input.mouse.moved && mi !== index) { index = mi; UI.sfx('cursor'); }
        if (UI.pressed('pageL') || (opts[index].id === 'lang' && UI.rep('left'))) switchLang(-1);
        else if (UI.pressed('pageR') || (opts[index].id === 'lang' && UI.rep('right'))) switchLang(1);
        if (UI.pressed('confirm')) activate(opts[index]);
        else if (G.Input && G.Input.mouse && G.Input.mouse.clicked && mi >= 0) { index = mi; activate(opts[mi]); }
      },
      draw: function(ctx){
        const intro = Math.min(1, t / 1.6);
        ctx.drawImage(skyCanvas(), 0, 0);
        drawStars(ctx, stars, t);
        drawAurora(ctx, t, intro);
        const far = farMountains();
        const mid = midMountains();
        const drift = Math.sin(t * 0.1) * 2;
        ctx.drawImage(far, Math.round(drift * 0.5), 0);
        ctx.drawImage(mid, Math.round(drift), 0);
        drawFog(ctx, t);
        ctx.drawImage(nearCliff(), 0, 0);
        const top = cache.cliffTop;
        const hx = 110;
        ctx.save();
        ctx.translate(hx, Math.round(top[hx]) + 1);
        ctx.scale(1.6, 1.6);
        drawHero(ctx, 0, 0, t);
        ctx.restore();
        drawEmbers(ctx, embers, t);
        const vg = ctx.createRadialGradient(W / 2, H / 2, 140, W / 2, H / 2, 420);
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(1, 'rgba(0,0,0,0.55)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, W, H);

        drawLogo(ctx);

        if (phase === 'press') {
          const a = 0.55 + 0.45 * Math.sin(t * 3.5);
          UI.text(ctx, T('title_press'), W / 2, 248, { size: 13, align: 'center', color: C.goldLight, alpha: a, glow: 'rgba(255,200,120,0.8)' });
        } else if (phase === 'menu') {
          drawMenu(ctx);
        }
        if (mode === 'load' && phase === 'menu') drawLoad(ctx);
        if (prompt) prompt.draw(ctx);

        UI.text(ctx, '© ' + T('title_credits'), W - 8, H - 14, { size: 8, align: 'right', color: 'rgba(240,220,200,0.55)', weight: 'normal' });
        UI.text(ctx, 'v1.0', 8, H - 14, { size: 8, color: 'rgba(240,220,200,0.45)', weight: 'normal' });
        if (intro < 1) {
          ctx.save();
          ctx.globalAlpha = 1 - intro;
          ctx.fillStyle = '#000';
          ctx.fillRect(0, 0, W, H);
          ctx.restore();
        }
      }
    };

    function drawLogo(ctx){
      const lang = (G.i18n && G.i18n.lang) || 'pt';
      const la = UI.slideIn(t - 0.4, 1.2);
      const yOff = Math.round((1 - la) * -20) + Math.round(Math.sin(t * 1.2) * 2);
      let art = null;
      if (G.Art && typeof G.Art.logo === 'function') {
        try { art = G.Art.logo(lang, t); } catch (e) { art = null; }
      }
      ctx.save();
      ctx.globalAlpha = la;
      let logoBottom = 142;
      if (art && art.width && art.height) {
        const s = Math.min(1, 520 / art.width, 112 / art.height);
        const w = Math.round(art.width * s), h = Math.round(art.height * s);
        ctx.drawImage(art, Math.round(W / 2 - w / 2), 18 + yOff, w, h);
        logoBottom = 18 + h;
      } else {
        const L = buildLogo(lang);
        logoBottom = 22 + L.cy + L.size / 2 + 18;
        const pulse = 0.5 + 0.5 * Math.sin(t * 1.8);
        ctx.save();
        ctx.globalAlpha = la * (0.25 + pulse * 0.2);
        ctx.globalCompositeOperation = 'lighter';
        const hg = ctx.createRadialGradient(W / 2, 22 + yOff + L.cy, 10, W / 2, 22 + yOff + L.cy, 240);
        hg.addColorStop(0, 'rgba(255,170,80,0.5)');
        hg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = hg;
        ctx.fillRect(0, 0, W, 180);
        ctx.restore();
        ctx.drawImage(L.canvas, 0, 22 + yOff);
        const sweep = ((t * 0.45) % 1.6) - 0.3;
        if (sweep > 0 && sweep < 1) {
          const sx = W / 2 - L.width / 2 + sweep * L.width;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = la * 0.5 * Math.sin(sweep * Math.PI);
          const sg = ctx.createLinearGradient(sx - 30, 0, sx + 30, 0);
          sg.addColorStop(0, 'rgba(255,255,255,0)');
          sg.addColorStop(0.5, 'rgba(255,250,220,0.8)');
          sg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.rect(sx - 30, 22 + yOff + L.cy - L.size / 2, 60, L.size);
          ctx.clip();
          ctx.fillRect(sx - 30, 0, 60, 200);
          ctx.restore();
        }
        UI.sparkle(ctx, W / 2 + L.width / 2 - 4, 22 + yOff + L.cy - L.size / 2 + 4, 3 + pulse * 2, pulse);
        UI.sparkle(ctx, W / 2 - L.width / 2 + 10, 22 + yOff + L.cy + L.size / 2 - 8, 2 + (1 - pulse) * 2, 1 - pulse);
      }
      ctx.restore();
      const sa = UI.slideIn(t - 1.2, 0.8);
      UI.text(ctx, T('title_subtitle'), W / 2, Math.min(176, logoBottom + 6) + yOff, { size: 12, baseline: 'top', align: 'center', color: '#bfeee6', alpha: sa, glow: 'rgba(79,209,197,0.7)', glowBlur: 8 });
    }

    function drawMenu(ctx){
      const opts = options();
      const L = layout(opts.length);
      const a = UI.slideIn(menuT, 0.35);
      ctx.save();
      ctx.globalAlpha = a;
      const y = L.y + Math.round((1 - a) * 14);
      UI.panel(ctx, L.x, y, L.w, L.h, { style: 'dark' });
      const sel = UI.smooth('title:sel', index * L.rowH, 22);
      UI.highlight(ctx, L.x + 10, y + 10 + sel, L.w - 20, L.rowH - 2);
      opts.forEach(function(o, i){
        const ry = y + 10 + i * L.rowH;
        const on = i === index;
        let label = o.label;
        if (o.id === 'lang') {
          const cur = (G.i18n && G.i18n.lang) || 'pt';
          const nameW = 0;
          UI.text(ctx, label, L.x + 30, ry + 5, { size: 11, color: on ? C.goldLight : C.dim });
          const lx = L.x + L.w - 30;
          const ln = UI.langName(cur);
          const lw = UI.measure(ctx, ln, 11);
          const bump = langFlash > 0 ? Math.round(Math.sin(langFlash * Math.PI) * -2) : nameW;
          UI.text(ctx, ln, lx - lw / 2 - 4, ry + 5 + bump, { size: 11, align: 'center', color: on ? '#bfeee6' : C.teal });
          UI.arrow(ctx, lx - lw - 14, ry + 10, 'left', on ? C.gold : C.faint);
          UI.arrow(ctx, lx + 6, ry + 10, 'right', on ? C.gold : C.faint);
          return;
        }
        const col = o.disabled ? C.faint : (on ? C.goldLight : C.text);
        UI.text(ctx, label, L.x + L.w / 2, ry + 5, { size: on ? 12 : 11, align: 'center', color: col, glow: on && !o.disabled ? 'rgba(255,200,120,0.6)' : null });
      });
      UI.cursor(ctx, L.x + 14, y + 10 + sel + L.rowH / 2 - 1);
      ctx.restore();
      UI.hintBar(ctx, W / 2, H - 22, [['Z', T('ui_confirm')], ['Q/E', T('title_language')]], 'center');
      const cur = (G.i18n && G.i18n.lang) || 'pt';
      const bx = W - 16;
      let x = bx;
      for (let i = UI.langs.length - 1; i >= 0; i--) {
        const code = UI.langs[i];
        const on = code === cur;
        const label = code.toUpperCase();
        const w = 22;
        x -= w + 3;
        ctx.save();
        ctx.fillStyle = '#0b0817';
        ctx.fillRect(x - 1, 9, w + 2, 15);
        ctx.fillStyle = on ? '#4f3719' : 'rgba(30,24,60,0.85)';
        ctx.fillRect(x, 10, w, 13);
        ctx.fillStyle = on ? C.gold : '#3a3360';
        ctx.fillRect(x, 10, w, 1);
        if (on) {
          ctx.fillStyle = C.gold;
          ctx.fillRect(x, 22, w, 1);
        }
        ctx.restore();
        UI.text(ctx, label, x + w / 2, 12, { size: 8, align: 'center', color: on ? C.goldLight : C.dim });
      }
    }

    function drawLoad(ctx){
      const a = UI.slideIn(modeT, 0.25);
      UI.dim(ctx, 0.55 * a);
      const w = 400;
      const rowH = 54;
      const h = slots.length * (rowH + 6) + 40;
      const x = Math.round(W / 2 - w / 2);
      const y = Math.round(H / 2 - h / 2 + (1 - a) * 16);
      ctx.save();
      ctx.globalAlpha = a;
      UI.panel(ctx, x, y, w, h, { style: 'default', title: T('load_title') });
      slots.forEach(function(s, i){
        drawSlotCard(ctx, s, x + 16, y + 22 + i * (rowH + 6), w - 32, rowH, i === loadIndex);
      });
      ctx.restore();
      UI.hintBar(ctx, W / 2, y + h + 14, [['Z', T('ui_confirm')], ['X', T('ui_back')]], 'center');
    }

    return scene;
  };

  G.UI.slotCard = function(ctx, s, x, y, w, h, sel){
    drawSlotCard(ctx, s, x, y, w, h, sel);
  };

  function drawSlotCard(ctx, s, x, y, w, h, sel){
    const UI = G.UI;
    const C = UI.colors;
    const T = UI.t;
    UI.panel(ctx, x, y, w, h, { style: sel ? 'gold' : 'dark', shadow: false });
    if (sel) UI.cursor(ctx, x - 2, y + h / 2);
    UI.text(ctx, T('save_slot', { n: s.slot }), x + 14, y + 8, { size: 10, color: sel ? C.goldLight : C.gold });
    if (!s.exists) {
      UI.text(ctx, '— ' + T('save_empty') + ' —', x + w / 2, y + h / 2 - 6, { size: 11, align: 'center', color: C.faint });
      return;
    }
    const party = s.party || [];
    party.slice(0, 4).forEach(function(id, i){
      UI.portrait(ctx, id, x + 14 + i * 30, y + 22, 24, {});
    });
    const tx = x + 14 + Math.max(1, Math.min(4, party.length)) * 30 + 8;
    UI.text(ctx, s.place || '', tx, y + 22, { size: 11, color: C.text, maxW: x + w - tx - 90 });
    UI.text(ctx, T('menu_level_short') + ' ' + (s.level || 1), tx, y + 36, { size: 9, color: C.teal });
    UI.text(ctx, UI.formatTime(s.playtime), x + w - 14, y + 8, { size: 10, align: 'right', color: C.text });
    if (s.gold != null) {
      UI.coin(ctx, x + w - 14 - UI.measure(ctx, UI.formatNum(s.gold), 10) - 18, y + 30);
      UI.text(ctx, UI.formatNum(s.gold), x + w - 14, y + 33, { size: 10, align: 'right', color: C.goldLight });
    }
    if (s.time) {
      const d = new Date(s.time);
      const pad = function(n){ return (n < 10 ? '0' : '') + n; };
      UI.text(ctx, pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()), x + w - 14, y + 20, { size: 8, align: 'right', color: C.faint, weight: 'normal' });
    }
  }
})();
