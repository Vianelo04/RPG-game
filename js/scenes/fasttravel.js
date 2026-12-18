(function () {
  var G = window.G = window.G || {};
  G.Scenes = G.Scenes || {};

  const W = 640;
  const H = 360;
  const MAP = { x: 12, y: 34, w: 420, h: 314 };
  const LOW_W = 210;
  const LOW_H = 157;

  const DEFAULT_POS = [
    { keys: ['aurora', 'vila'], x: 0.2, y: 0.74 },
    { keys: ['vagalume', 'trilha'], x: 0.3, y: 0.6 },
    { keys: ['bosque', 'sussurr'], x: 0.4, y: 0.47 },
    { keys: ['porto', 'lumen'], x: 0.66, y: 0.72 },
    { keys: ['caverna', 'cristal'], x: 0.76, y: 0.5 },
    { keys: ['pico', 'gelid', 'neve'], x: 0.56, y: 0.26 },
    { keys: ['fortaleza', 'rubra'], x: 0.82, y: 0.26 },
    { keys: ['ruina', 'celest'], x: 0.32, y: 0.2 },
    { keys: ['santuario', 'veu'], x: 0.52, y: 0.1 }
  ];

  const DX = function () { return G.Dialog || {}; };
  const tr = function (v) {
    if (DX().tr) return DX().tr(v);
    if (v === undefined || v === null) return '';
    return typeof v === 'string' ? v : v.en || v.pt || '';
  };
  const tt = function (key, fallback, params) {
    if (DX().tt) return DX().tt(key, fallback, params);
    let out = fallback || key;
    if (params) for (const k in params) out = out.split('{' + k + '}').join(String(params[k]));
    return out;
  };
  const font = function (size) {
    if (G.UI && typeof G.UI.font === 'function') return G.UI.font(size);
    return 'bold ' + size + 'px "Trebuchet MS", sans-serif';
  };
  const sfx = function (name) {
    try {
      if (G.Audio && G.Audio.sfx) G.Audio.sfx(name);
    } catch (e) {
      return;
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
    return h >>> 0;
  };

  const mapName = function (id) {
    const m = G.DATA && G.DATA.maps && G.DATA.maps[id];
    if (m && m.name) return tr(m.name);
    const p = dataPoint(id);
    if (p && p.name) return tr(p.name);
    return String(id).split('_').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  };

  const dataPoint = function (id) {
    const d = G.DATA && G.DATA.fastTravelPoints;
    if (!d) return null;
    if (Array.isArray(d)) {
      for (const p of d) if (p && (p.map === id || p.id === id)) return p;
      return null;
    }
    return d[id] || null;
  };

  const posFor = function (id) {
    const p = dataPoint(id);
    if (p && typeof p.x === 'number' && typeof p.y === 'number') {
      if (p.x <= 1 && p.y <= 1) return { x: p.x, y: p.y };
      return { x: p.x / MAP.w, y: p.y / MAP.h };
    }
    const m = G.DATA && G.DATA.maps && G.DATA.maps[id];
    if (m && m.worldPos) return { x: m.worldPos.x, y: m.worldPos.y };
    const low = String(id).toLowerCase();
    for (const d of DEFAULT_POS) {
      for (const k of d.keys) if (low.indexOf(k) >= 0) return { x: d.x, y: d.y };
    }
    const h = hash(id);
    return { x: 0.2 + (h % 600) / 1000, y: 0.2 + ((h >> 10) % 600) / 1000 };
  };

  const noiseGrid = function (seed, gw, gh) {
    const g = [];
    let s = seed;
    for (let i = 0; i < gw * gh; i++) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      g.push(s / 0x7fffffff);
    }
    return function (x, y) {
      const fx = x * (gw - 1);
      const fy = y * (gh - 1);
      const ix = Math.max(0, Math.min(gw - 2, Math.floor(fx)));
      const iy = Math.max(0, Math.min(gh - 2, Math.floor(fy)));
      const tx = fx - ix;
      const ty = fy - iy;
      const sx = tx * tx * (3 - 2 * tx);
      const sy = ty * ty * (3 - 2 * ty);
      const a = g[iy * gw + ix];
      const b = g[iy * gw + ix + 1];
      const c = g[(iy + 1) * gw + ix];
      const d = g[(iy + 1) * gw + ix + 1];
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    };
  };

  let mapCache = null;

  const buildWorldMap = function (anchors) {
    const key = anchors.map(function (a) { return a.x.toFixed(3) + ',' + a.y.toFixed(3) + (a.coast ? 'c' : ''); }).join('|');
    if (mapCache && mapCache.key === key) return mapCache;
    const n1 = noiseGrid(7331, 9, 7);
    const n2 = noiseGrid(9157, 19, 15);
    const n3 = noiseGrid(4421, 41, 31);
    const c = document.createElement('canvas');
    c.width = LOW_W;
    c.height = LOW_H;
    const x = c.getContext('2d');
    const img = x.createImageData(LOW_W, LOW_H);
    const elev = new Float32Array(LOW_W * LOW_H);
    for (let py = 0; py < LOW_H; py++) {
      for (let px = 0; px < LOW_W; px++) {
        const u = px / (LOW_W - 1);
        const v = py / (LOW_H - 1);
        const dx = (u - 0.5) / 0.5;
        const dy = (v - 0.5) / 0.5;
        const fall = 1 - Math.pow(Math.min(1, Math.sqrt(dx * dx * 0.9 + dy * dy)), 2.2);
        let e = n1(u, v) * 0.5 + n2(u, v) * 0.32 + n3(u, v) * 0.18;
        e = e * 0.55 + fall * 0.62 - 0.32;
        for (const a of anchors) {
          const ax = (u - a.x) * 1.3;
          const ay = v - a.y;
          const wgt = Math.exp(-(ax * ax + ay * ay) / 0.004);
          e = e * (1 - wgt) + 0.3 * wgt;
          if (a.coast) {
            for (let k = 1; k <= 4; k++) {
              const cx = (u - (a.x + 0.012 * k)) * 1.3;
              const cy = v - (a.y + 0.05 * k + 0.01);
              e -= Math.exp(-(cx * cx + cy * cy) / 0.0022) * 0.75;
            }
          }
        }
        elev[py * LOW_W + px] = e;
      }
    }
    const pal = function (e, u, v, px, py) {
      const dither = ((px + py) & 1) * 0.012;
      const ee = e + dither;
      if (ee < 0.12) {
        const deep = Math.max(0, Math.min(1, (0.12 - ee) / 0.35));
        return [Math.round(28 - deep * 14), Math.round(44 - deep * 22), Math.round(96 - deep * 34)];
      }
      if (ee < 0.16) return [62, 104, 150];
      if (ee < 0.2) return [214, 196, 140];
      const cold = v < 0.32 ? (0.32 - v) / 0.32 : 0;
      const hot = u > 0.7 && v < 0.45 ? Math.min(1, (u - 0.7) / 0.2) * 0.8 : 0;
      if (ee > 0.62) return cold > 0.2 ? [238, 244, 255] : [214, 210, 226];
      if (ee > 0.5) return cold > 0.3 ? [190, 204, 228] : hot > 0.3 ? [140, 88, 84] : [120, 112, 128];
      if (ee > 0.38) {
        const f = n3(u * 1.7, v * 1.7);
        if (cold > 0.25) return [164, 190, 200];
        if (f > 0.55) return [40, 98, 64];
        return hot > 0.3 ? [126, 96, 70] : [70, 130, 76];
      }
      if (cold > 0.35) return [200, 218, 232];
      if (hot > 0.4) return [180, 150, 104];
      return [96, 160, 88];
    };
    for (let py = 0; py < LOW_H; py++) {
      for (let px = 0; px < LOW_W; px++) {
        const e = elev[py * LOW_W + px];
        const col = pal(e, px / (LOW_W - 1), py / (LOW_H - 1), px, py);
        let shade = 0;
        if (e >= 0.2 && px > 0 && py > 0) {
          const d = elev[py * LOW_W + px] - elev[(py - 1) * LOW_W + px - 1];
          shade = Math.max(-28, Math.min(28, d * 260));
        }
        const i = (py * LOW_W + px) * 4;
        img.data[i] = Math.max(0, Math.min(255, col[0] + shade));
        img.data[i + 1] = Math.max(0, Math.min(255, col[1] + shade));
        img.data[i + 2] = Math.max(0, Math.min(255, col[2] + shade));
        img.data[i + 3] = 255;
      }
    }
    for (let py = 1; py < LOW_H - 1; py++) {
      for (let px = 1; px < LOW_W - 1; px++) {
        const e = elev[py * LOW_W + px];
        if (e < 0.12) continue;
        const sea = elev[py * LOW_W + px - 1] < 0.12 || elev[py * LOW_W + px + 1] < 0.12 || elev[(py - 1) * LOW_W + px] < 0.12 || elev[(py + 1) * LOW_W + px] < 0.12;
        if (sea) {
          const i = (py * LOW_W + px) * 4;
          img.data[i] = 30;
          img.data[i + 1] = 22;
          img.data[i + 2] = 40;
        }
      }
    }
    x.putImageData(img, 0, 0);
    const deco = [];
    for (let py = 4; py < LOW_H - 4; py += 5) {
      for (let px = 4; px < LOW_W - 4; px += 6) {
        const jx = px + (hash(px + ',' + py) % 4);
        const jy = py + (hash(py + ':' + px) % 3);
        const e = elev[jy * LOW_W + jx];
        const v = jy / LOW_H;
        if (e > 0.5) deco.push({ k: 'mount', x: jx, y: jy, snow: v < 0.36 || e > 0.6 });
        else if (e > 0.39 && e < 0.48 && n3(jx / LOW_W * 1.7, jy / LOW_H * 1.7) > 0.55) deco.push({ k: 'tree', x: jx, y: jy });
        else if (e < 0.06 && (hash(jx * 7 + jy) % 5 === 0)) deco.push({ k: 'wave', x: jx, y: jy });
      }
    }
    mapCache = { key: key, canvas: c, deco: deco, elev: elev };
    return mapCache;
  };

  const drawGriffin = function (ctx, x, y, t, scale, flip) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(flip ? -scale : scale, scale);
    const flap = Math.sin(t * 14);
    const outline = '#1c1028';
    const fur = '#c88a3a';
    const furD = '#8a5420';
    const wing = '#e8d6b0';
    const wingD = '#a88a64';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = outline;
    ctx.fillStyle = wingD;
    ctx.beginPath();
    ctx.moveTo(-2, -3);
    ctx.lineTo(-10, -10 - flap * 10);
    ctx.lineTo(-20, -6 - flap * 14);
    ctx.lineTo(-14, -2 - flap * 4);
    ctx.lineTo(-6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.ellipse(-2, 2, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = furD;
    ctx.beginPath();
    ctx.moveTo(-13, 1);
    ctx.quadraticCurveTo(-22, -2 + flap * 2, -24, 4);
    ctx.lineTo(-21, 5);
    ctx.quadraticCurveTo(-19, 2, -13, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-9, 6, 3, 4);
    ctx.fillRect(4, 6, 3, 4);
    ctx.fillStyle = '#f4f0e6';
    ctx.beginPath();
    ctx.ellipse(11, -3, 5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffb838';
    ctx.beginPath();
    ctx.moveTo(15, -4);
    ctx.lineTo(20, -2);
    ctx.lineTo(15, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outline;
    ctx.fillRect(12, -5, 1.5, 1.5);
    const look = G.DATA && G.DATA.characters && G.state && G.DATA.characters[G.state.hero || 'aren'];
    const hair = (look && look.look && look.look.hair) || '#f2d16b';
    const outfit = (look && look.look && look.look.outfit) || '#4f6a8f';
    ctx.fillStyle = outfit;
    ctx.fillRect(-3, -9, 6, 7);
    ctx.strokeRect(-3, -9, 6, 7);
    ctx.fillStyle = '#f1c9a5';
    ctx.fillRect(-2, -14, 5, 5);
    ctx.fillStyle = hair;
    ctx.fillRect(-3, -15, 6, 3);
    ctx.fillStyle = 'rgba(255,240,200,0.5)';
    ctx.fillRect(-4, -15 + Math.sin(t * 9), -4, 1);
    ctx.fillStyle = wing;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(-6, -12 - flap * 12);
    ctx.lineTo(-18, -14 - flap * 16);
    ctx.lineTo(-22, -10 - flap * 14);
    ctx.lineTo(-12, -2 - flap * 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = wingD;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-6, -4 - flap * 3);
    ctx.lineTo(-16, -11 - flap * 13);
    ctx.moveTo(-3, -3);
    ctx.lineTo(-10, -11 - flap * 11);
    ctx.stroke();
    ctx.restore();
  };

  G.Scenes.FastTravel = function (opts) {
    const o = opts || {};
    const st = G.state || {};
    const ft = st.fastTravel || { unlocked: false, points: [] };
    const current = (G.World && G.World.mapId && G.World.mapId()) || st.map || null;
    const ids = (ft.points || []).filter(function (id, i, a) { return a.indexOf(id) === i; });
    const all = {};
    for (const id of ids) all[id] = true;
    if (current) all[current] = true;
    const d = G.DATA && G.DATA.fastTravelPoints;
    if (d) {
      const list = Array.isArray(d) ? d.map(function (p) { return p.map || p.id; }) : Object.keys(d);
      for (const id of list) if (id) all[id] = true;
    }
    const nodes = Object.keys(all).map(function (id) {
      const p = posFor(id);
      return { id: id, x: p.x, y: p.y, unlocked: ids.indexOf(id) >= 0, current: id === current };
    });
    const anchors = nodes.map(function (n) { return { x: n.x, y: n.y, coast: /porto|port/.test(n.id) }; });
    const entries = ids.map(function (id) { return nodes.find(function (n) { return n.id === id; }); });
    let idx = Math.max(0, entries.findIndex(function (n) { return n.current; }));
    if (entries.length > 1 && entries[idx] && entries[idx].current) idx = (idx + 1) % entries.length;

    const s = { name: 'FastTravel', opaque: true, t: 0, out: 0, flight: null, clouds: [], locked: !ft.unlocked };
    for (let i = 0; i < 9; i++) s.clouds.push({ x: Math.random() * W, y: 40 + Math.random() * 280, w: 40 + Math.random() * 70, v: 4 + Math.random() * 8, a: 0.12 + Math.random() * 0.12 });

    const toScreen = function (n) {
      return { x: MAP.x + n.x * MAP.w, y: MAP.y + n.y * MAP.h };
    };

    const close = function () {
      s.out = 0.0001;
      sfx('cancel');
    };

    const startFlight = function (target) {
      const from = nodes.find(function (n) { return n.current; }) || target;
      s.flight = { t: 0, dur: 2.3, from: toScreen(from), to: toScreen(target), target: target, done: false };
      sfx('magic');
    };

    s.update = function (dt) {
      s.t += dt;
      for (const c of s.clouds) {
        c.x += c.v * dt;
        if (c.x > W + 80) c.x = -c.w - 20;
      }
      if (s.out > 0) {
        s.out += dt;
        if (s.out > 0.25) G.Engine.pop();
        return;
      }
      if (s.flight) {
        const f = s.flight;
        f.t += dt;
        if (Math.random() < dt * 30) f.trail = (f.trail || []).concat([{ x: f.px, y: f.py, life: 0 }]).slice(-40);
        if (f.trail) for (const p of f.trail) p.life += dt;
        if (!f.done && f.t >= f.dur) {
          f.done = true;
          const target = f.target;
          G.Engine.pop();
          const name = mapName(target.id);
          const ok = G.World && G.World.travelTo && G.World.travelTo(target.id, function () {
            if (G.UI && G.UI.toast) G.UI.toast(tt('ft_arrived', 'Arrived at {name}.', { name: name }), 'info');
          }, true);
          if (!ok && G.UI && G.UI.toast) G.UI.toast(tt('ft_locked', 'You can\'t fast travel yet.'), 'error');
        }
        return;
      }
      if (s.t < 0.3) return;
      if (s.locked || !entries.length) {
        if (G.Input.pressed('confirm') || G.Input.pressed('cancel') || G.Input.pressed('menu')) close();
        return;
      }
      if (G.Input.repeat('up') || G.Input.repeat('left')) {
        idx = (idx + entries.length - 1) % entries.length;
        sfx('cursor');
      } else if (G.Input.repeat('down') || G.Input.repeat('right')) {
        idx = (idx + 1) % entries.length;
        sfx('cursor');
      } else if (G.Input.pressed('confirm')) {
        const tgt = entries[idx];
        if (tgt.current) {
          sfx('error');
          return;
        }
        sfx('confirm');
        startFlight(tgt);
      } else if (G.Input.pressed('cancel') || G.Input.pressed('menu')) close();
    };

    const drawMapLayer = function (ctx, zoom, fx, fy) {
      const wm = buildWorldMap(anchors);
      ctx.save();
      ctx.beginPath();
      ctx.rect(MAP.x, MAP.y, MAP.w, MAP.h);
      ctx.clip();
      ctx.translate(fx, fy);
      ctx.scale(zoom, zoom);
      ctx.translate(-fx, -fy);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(wm.canvas, MAP.x, MAP.y, MAP.w, MAP.h);
      const sx = MAP.w / LOW_W;
      const sy = MAP.h / LOW_H;
      for (const dd of wm.deco) {
        const x = MAP.x + dd.x * sx;
        const y = MAP.y + dd.y * sy;
        if (dd.k === 'mount') {
          ctx.fillStyle = '#3c3450';
          ctx.beginPath();
          ctx.moveTo(x - 6, y + 4);
          ctx.lineTo(x, y - 6);
          ctx.lineTo(x + 6, y + 4);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = dd.snow ? '#f4f8ff' : '#9a90b0';
          ctx.beginPath();
          ctx.moveTo(x - 2.4, y - 2);
          ctx.lineTo(x, y - 6);
          ctx.lineTo(x + 2.4, y - 2);
          ctx.closePath();
          ctx.fill();
        } else if (dd.k === 'tree') {
          ctx.fillStyle = '#1e4a30';
          ctx.beginPath();
          ctx.moveTo(x - 3, y + 3);
          ctx.lineTo(x, y - 4);
          ctx.lineTo(x + 3, y + 3);
          ctx.closePath();
          ctx.fill();
        } else {
          const off = Math.sin(s.t * 1.5 + dd.x) * 2;
          ctx.strokeStyle = 'rgba(140,180,240,0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - 4 + off, y);
          ctx.quadraticCurveTo(x + off, y - 2, x + 4 + off, y);
          ctx.stroke();
        }
      }
      const order = nodes.slice().sort(function (a, b) { return (a.x + (1 - a.y)) - (b.x + (1 - b.y)); });
      ctx.setLineDash([3, 4]);
      ctx.lineDashOffset = -s.t * 8;
      ctx.strokeStyle = 'rgba(255,220,150,0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < order.length; i++) {
        const p = toScreen(order[i]);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else {
          const q = toScreen(order[i - 1]);
          ctx.quadraticCurveTo((p.x + q.x) / 2 + (p.y - q.y) * 0.2, (p.y + q.y) / 2 - (p.x - q.x) * 0.2, p.x, p.y);
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);
      const sel = entries[idx];
      for (const n of nodes) {
        const p = toScreen(n);
        const isSel = sel && sel.id === n.id && !s.locked;
        const pulse = 0.5 + Math.sin(s.t * 4) * 0.5;
        if (n.unlocked || n.current) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const r = isSel ? 16 + pulse * 4 : 9;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          g.addColorStop(0, isSel ? 'rgba(255,220,120,0.7)' : 'rgba(110,255,230,0.5)');
          g.addColorStop(1, 'rgba(110,255,230,0)');
          ctx.fillStyle = g;
          ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
          ctx.restore();
        }
        ctx.save();
        ctx.translate(Math.round(p.x), Math.round(p.y));
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#140c24';
        ctx.fillRect(-5, -5, 10, 10);
        ctx.fillStyle = n.unlocked ? (isSel ? '#ffd36a' : '#5ef0d8') : '#5a5470';
        ctx.fillRect(-3.5, -3.5, 7, 7);
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillRect(-3.5, -3.5, 3, 1);
        ctx.restore();
        ctx.font = font(9);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        const label = n.unlocked || n.current ? mapName(n.id) : tt('ft_unknown', '???');
        textShadow(ctx, label, Math.round(p.x), Math.round(p.y - 8), isSel ? '#fff1cc' : n.unlocked ? '#e0f4f0' : '#8a84a0');
        if (n.current) {
          const by = Math.round(p.y - 22 + Math.sin(s.t * 3) * 2);
          ctx.fillStyle = '#ff6a6a';
          ctx.beginPath();
          ctx.moveTo(p.x - 4, by - 6);
          ctx.lineTo(p.x + 4, by - 6);
          ctx.lineTo(p.x, by);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    };

    const drawFrameAround = function (ctx) {
      ctx.save();
      ctx.strokeStyle = '#07040f';
      ctx.lineWidth = 4;
      ctx.strokeRect(MAP.x - 2, MAP.y - 2, MAP.w + 4, MAP.h + 4);
      const gold = ctx.createLinearGradient(MAP.x, MAP.y, MAP.x + MAP.w, MAP.y + MAP.h);
      gold.addColorStop(0, '#fff0b8');
      gold.addColorStop(0.5, '#c99a4c');
      gold.addColorStop(1, '#8a6128');
      ctx.strokeStyle = gold;
      ctx.lineWidth = 2;
      ctx.strokeRect(MAP.x - 1, MAP.y - 1, MAP.w + 2, MAP.h + 2);
      if (DX().diamond) {
        for (const c of [[MAP.x, MAP.y], [MAP.x + MAP.w, MAP.y], [MAP.x, MAP.y + MAP.h], [MAP.x + MAP.w, MAP.y + MAP.h]]) {
          DX().diamond(ctx, c[0], c[1], 6, '#f3d48a', '#4a2c0c');
          DX().diamond(ctx, c[0], c[1], 3, '#5ef0d8');
        }
      }
      const cx = MAP.x + MAP.w - 34;
      const cy = MAP.y + MAP.h - 34;
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(s.t * 0.5) * 0.05);
      ctx.fillStyle = 'rgba(14,10,38,0.55)';
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(243,212,138,0.8)';
      ctx.lineWidth = 1;
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate(i * Math.PI / 2);
        ctx.fillStyle = i === 0 ? '#ff7a6a' : '#f3d48a';
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(4, 0);
        ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.font = font(8);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      textShadow(ctx, 'N', 0, -27, '#fff1cc');
      ctx.restore();
    };

    const drawSky = function (ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#120c30');
      g.addColorStop(0.5, '#1c1446');
      g.addColorStop(1, '#0a0820');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let b = 0; b < 3; b++) {
        const hue = b === 0 ? '90,255,200' : b === 1 ? '150,120,255' : '255,140,200';
        ctx.beginPath();
        for (let x = 0; x <= W; x += 12) {
          const y = 14 + b * 6 + Math.sin(x * 0.015 + s.t * 0.5 + b * 1.9) * 8;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineTo(W, 0);
        ctx.lineTo(0, 0);
        ctx.closePath();
        const ag = ctx.createLinearGradient(0, 0, 0, 34);
        ag.addColorStop(0, 'rgba(' + hue + ',0)');
        ag.addColorStop(0.8, 'rgba(' + hue + ',0.18)');
        ag.addColorStop(1, 'rgba(' + hue + ',0)');
        ctx.fillStyle = ag;
        ctx.fill();
      }
      ctx.restore();
    };

    const drawPanel = function (ctx) {
      const px = 446;
      const py = 34;
      const pw = 184;
      const ph = 314;
      if (DX().drawBox) DX().drawBox(ctx, px, py, pw, ph, { accent: '#5ef0d8' });
      else {
        ctx.fillStyle = 'rgba(14,10,38,0.92)';
        ctx.fillRect(px, py, pw, ph);
      }
      ctx.save();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = font(9);
      textShadow(ctx, tt('waystones', 'Waystones').toUpperCase(), px + 14, py + 16, '#5ef0d8');
      ctx.font = font(12);
      textShadow(ctx, tt('ft_choose', 'Where to fly?'), px + 14, py + 32, '#ffe7a6');
      ctx.fillStyle = 'rgba(255,211,106,0.35)';
      ctx.fillRect(px + 12, py + 44, pw - 24, 1);
      if (s.locked || !entries.length) {
        ctx.font = font(11);
        const msg = s.locked ? tt('ft_locked', 'You can\'t fast travel yet.') : tt('ft_no_points', 'No waystones visited.');
        const lines = DX().wrap ? DX().wrap(ctx, msg, pw - 28) : [msg];
        for (let i = 0; i < lines.length; i++) textShadow(ctx, lines[i], px + 14, py + 62 + i * 15, '#d8d0ec');
      } else {
        const rowH = 24;
        const maxRows = 10;
        const start = Math.max(0, Math.min(entries.length - maxRows, idx - Math.floor(maxRows / 2)));
        for (let i = start; i < Math.min(entries.length, start + maxRows); i++) {
          const n = entries[i];
          const y = py + 58 + (i - start) * rowH;
          const sel = i === idx;
          if (sel) {
            const g = ctx.createLinearGradient(px + 8, 0, px + pw - 8, 0);
            g.addColorStop(0, 'rgba(255,211,106,0.32)');
            g.addColorStop(1, 'rgba(255,211,106,0)');
            ctx.fillStyle = g;
            ctx.fillRect(px + 8, y - 10, pw - 16, 20);
            const cx = px + 14 + Math.round(Math.sin(s.t * 8) * 2);
            ctx.fillStyle = '#ffd36a';
            ctx.beginPath();
            ctx.moveTo(cx, y - 5);
            ctx.lineTo(cx + 6, y);
            ctx.lineTo(cx, y + 5);
            ctx.closePath();
            ctx.fill();
          }
          ctx.font = font(11);
          const name = mapName(n.id);
          const maxW = pw - 44;
          const w = ctx.measureText(name).width;
          ctx.save();
          ctx.translate(px + 26, y + 1);
          if (w > maxW) ctx.scale(maxW / w, 1);
          textShadow(ctx, name, 0, 0, n.current ? '#8a84a0' : sel ? '#fff4cf' : '#cfc8e8');
          ctx.restore();
          if (n.current) {
            ctx.font = font(8);
            ctx.textAlign = 'right';
            textShadow(ctx, tt('ft_current', 'You are here'), px + pw - 12, y + 9, '#ff8a7a');
            ctx.textAlign = 'left';
          }
        }
      }
      ctx.font = font(9);
      ctx.textAlign = 'center';
      ctx.globalAlpha = 0.65 + Math.sin(s.t * 4) * 0.25;
      textShadow(ctx, tt('ft_hint', 'Z: fly \u00B7 X: back'), px + pw / 2, py + ph - 14, '#ffd36a');
      ctx.restore();
    };

    s.draw = function (ctx) {
      drawSky(ctx);
      const f = s.flight;
      let zoom = 1;
      let fx = W / 2;
      let fy = H / 2;
      let gx = 0;
      let gy = 0;
      let alt = 0;
      if (f) {
        const k = Math.min(1, f.t / (f.dur - 0.35));
        const kk = easeInOut(k);
        const midX = (f.from.x + f.to.x) / 2;
        const midY = Math.min(f.from.y, f.to.y) - 70;
        const ix = (1 - kk) * (1 - kk) * f.from.x + 2 * (1 - kk) * kk * midX + kk * kk * f.to.x;
        const iy = (1 - kk) * (1 - kk) * f.from.y + 2 * (1 - kk) * kk * midY + kk * kk * f.to.y;
        alt = Math.sin(k * Math.PI);
        gx = ix;
        gy = iy;
        f.px = gx;
        f.py = gy - alt * 20;
        zoom = 1 + alt * 0.35;
        fx = gx;
        fy = gy;
      }
      drawMapLayer(ctx, zoom, fx, fy);
      ctx.save();
      ctx.beginPath();
      ctx.rect(MAP.x, MAP.y, MAP.w, MAP.h);
      ctx.clip();
      for (const c of s.clouds) {
        ctx.fillStyle = 'rgba(230,236,255,' + (c.a * (1 + alt)) + ')';
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.w / 2, c.w / 6, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x + c.w * 0.2, c.y - c.w / 10, c.w / 3, c.w / 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (f) {
        if (f.trail) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (const p of f.trail) {
            const a = Math.max(0, 1 - p.life / 0.8);
            if (a <= 0 || p.x === undefined) continue;
            ctx.fillStyle = 'rgba(255,230,150,' + a * 0.8 + ')';
            ctx.fillRect(Math.round(p.x + 8 * (Math.random() - 0.5)), Math.round(p.y + 6), 2, 2);
          }
          ctx.restore();
        }
        ctx.fillStyle = 'rgba(8,4,24,' + (0.35 - alt * 0.15) + ')';
        ctx.beginPath();
        ctx.ellipse(gx, gy + 6, 14 - alt * 5, 4 - alt, 0, 0, Math.PI * 2);
        ctx.fill();
        drawGriffin(ctx, f.px, f.py, s.t, 1.4 + alt * 0.4, f.to.x < f.from.x);
        if (f.t > 0.25 && f.t < f.dur - 0.4) {
          ctx.font = font(13);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.globalAlpha = Math.min(1, (f.t - 0.25) / 0.3);
          textShadow(ctx, tt('ft_flying', 'Flying to {name}...', { name: mapName(f.target.id) }), MAP.x + MAP.w / 2, MAP.y + MAP.h - 18, '#fff1cc');
          ctx.globalAlpha = 1;
        }
      }
      ctx.restore();
      drawFrameAround(ctx);
      ctx.save();
      ctx.font = font(16);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(255,200,110,0.5)';
      ctx.shadowBlur = 8;
      textShadow(ctx, tt('ft_title', 'Fast Travel'), 16, 18, '#fff1cc');
      ctx.shadowBlur = 0;
      ctx.font = font(10);
      textShadow(ctx, '\u25C6 ' + tt('ft_map_name', 'Valdoria'), 140, 19, '#5ef0d8');
      ctx.restore();
      drawPanel(ctx);
      const intro = 1 - ease(s.t / 0.35);
      let black = intro;
      if (s.out > 0) black = Math.max(black, s.out / 0.25);
      if (f && f.t > f.dur - 0.35) black = Math.max(black, (f.t - (f.dur - 0.35)) / 0.35);
      if (black > 0) {
        ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, black) + ')';
        ctx.fillRect(0, 0, W, H);
      }
    };

    s.enter = function () {
      if (G.Tutorial && G.Tutorial.show) G.Tutorial.show('fasttravel');
      if (o.target) {
        const n = entries.find(function (e) { return e.id === o.target; });
        if (n) startFlight(n);
      }
    };

    return s;
  };
})();
