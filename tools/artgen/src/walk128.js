(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const F = 128;
  const FOOT = 123;
  const NWALK = 8;
  const DIRS = ['down', 'left', 'right', 'up'];

  const TEMPLATE = {
    edda: 'mira', ivone: 'sef', zeferina: 'mira', ilsa: 'kael', marisa: 'sef', rosa: 'sef', aldea: 'lyra', oriana: 'lyra',
    nara: 'mira', dalva: 'mira', yara: 'kael', ilda: 'mira', lia: 'kael', eco: 'lyra', vulto: 'caelum',
    oswin: 'brann', dario: 'guarda', durval: 'brann', bento: 'caelum', gaspar: 'mao_torta', hakon: 'brann', aldeao: 'brann',
    marinheiro: 'brann', estudante: 'sef', orlo: 'brann', ordo: 'guarda', ruy: 'guarda', pescador: 'kael', cavaleiro_aldren: 'guarda',
    nilo: 'caelum', anselmo: 'caelum', tito: 'aren_64', pino: 'aren_64', caco: 'aren_64', jonas: 'aren_64', bartolomeu: 'aren_64'
  };
  const BY_BUILD = { broad: 'brann', old: 'caelum', small: 'aren_64', slim: 'sef', medium: 'sef' };
  const ROLES = ['skin', 'hair', 'outfit', 'outfit2', 'accent'];

  A.walk128Meta = { frame: [F, F], walk_frames: NWALK, idle_col: 0, walk_col: 1, rows: DIRS, fps: 10, foot_y: FOOT };

  A.walk128Template = function (id, look) {
    if (TEMPLATE[id]) return TEMPLATE[id];
    return BY_BUILD[(look && look.build) || 'medium'] || 'sef';
  };

  function loadImage(url) {
    return new Promise(function (res, rej) {
      const im = new Image();
      im.onload = function () { res(im); };
      im.onerror = rej;
      im.src = url;
    });
  }

  function Pix(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  Pix.prototype.get = function (x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null;
    const i = (y * this.w + x) * 4;
    if (this.d[i + 3] < 128) return null;
    return [this.d[i], this.d[i + 1], this.d[i + 2]];
  };
  Pix.prototype.set = function (x, y, c) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4;
    if (!c) { this.d[i + 3] = 0; return; }
    this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = 255;
  };
  Pix.prototype.bbox = function () {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.get(x, y)) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    return { x0: x0, y0: y0, x1: x1, y1: y1 };
  };

  function fromImage(im) {
    const mc = A.makeCanvas(im.width, im.height);
    mc.ctx.drawImage(im, 0, 0);
    const p = new Pix(im.width, im.height);
    p.d.set(mc.ctx.getImageData(0, 0, im.width, im.height).data);
    return p;
  }

  function normalize(src, k) {
    const b = src.bbox();
    const out = new Pix(F, F);
    const bw = b.x1 - b.x0 + 1, bh = b.y1 - b.y0 + 1;
    const nw = Math.round(bw * k), nh = Math.round(bh * k);
    const ox = Math.round(F / 2 - nw / 2), oy = FOOT + 1 - nh;
    for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
      const c = src.get(b.x0 + Math.floor(x / k), b.y0 + Math.floor(y / k));
      if (c) out.set(ox + x, oy + y, c);
    }
    return out;
  }

  function rgb2lab(c) {
    const f = function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const r = f(c[0]), g = f(c[1]), b = f(c[2]);
    const X = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
    const Y = r * 0.2126 + g * 0.7152 + b * 0.0722;
    const Z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
    const t = function (v) { return v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; };
    const fx = t(X), fy = t(Y), fz = t(Z);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
  }

  function hsl(c) {
    const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (mx + mn) / 2;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }

  function fromHsl(h, s, l) {
    h = ((h % 1) + 1) % 1; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l));
    if (s === 0) return [l * 255, l * 255, l * 255].map(Math.round);
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const f = function (t) {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(function (v) { return Math.round(v * 255); });
  }

  function remap(c, s, t) {
    const P = hsl(c), S = hsl(s), T = hsl(t);
    let dh = P[0] - S[0];
    if (dh > 0.5) dh -= 1;
    if (dh < -0.5) dh += 1;
    const h = T[0] + dh * 0.5;
    const sat = Math.min(1, P[1] * Math.min(2.5, T[1] / Math.max(0.06, S[1])));
    let l;
    if (P[2] <= S[2]) l = P[2] * T[2] / Math.max(0.04, S[2]);
    else l = T[2] + (P[2] - S[2]) * (1 - T[2]) / Math.max(0.04, 1 - S[2]);
    l = Math.min(0.97, l);
    return fromHsl(h, T[1] < 0.06 ? sat * 0.3 : sat, l);
  }

  const SPEC = {
    sef: [['skin', '#e09965', 'ht'], ['hair', '#252832', 'h'], ['outfit', '#2f4a52', 't'], ['outfit2', '#252832', 'tl'], ['keep', '#693c2d', 'tl']],
    mira: [['skin', '#daab7e', 'h'], ['hair', '#7e5478', 'ht'], ['hair', '#462a47', 'ht'], ['outfit', '#e2d0ae', 'tl'], ['outfit2', '#344566', 'tl'], ['keep', '#693633', 't']],
    kael: [['skin', '#d49e71', 'h'], ['hair', '#a23022', 'ht'], ['outfit', '#405f39', 'htl'], ['outfit2', '#c4a27a', 'l'], ['keep', '#6b3e2d', 'tl']],
    lyra: [['skin', '#f2cfb4', 'h'], ['hair', '#e6bf72', 'ht'], ['outfit', '#bacedc', 'tl'], ['outfit', '#5d6f90', 'tl']],
    brann: [['skin', '#f3c8a4', 'ht'], ['skin', '#cf9879', 'ht'], ['hair', '#89342a', 'h'], ['hair', '#9f4c2e', 'h'], ['outfit', '#605f60', 'tl'], ['outfit2', '#89342a', 'tl'], ['keep', '#5a2f27', 'l']],
    caelum: [['skin', '#e7b58c', 'ht'], ['hair', '#d0ccc3', 'h'], ['outfit', '#938f86', 'htl'], ['outfit', '#686762', 'htl'], ['accent', '#826d88', 'tl']],
    guarda: [['skin', '#ebb58e', 'h'], ['outfit', '#8c2c2c', 'tl'], ['keep', '#7e7e82', 'htl'], ['keep', '#402c29', 'tl']],
    mao_torta: [['skin', '#d18f69', 'ht'], ['hair', '#4e362e', 'h'], ['outfit', '#5f3748', 'tl']],
    aren_64: [['skin', '#fecb9c', 'ht'], ['hair', '#f5bf67', 'h'], ['outfit', '#447193', 't'], ['outfit', '#25314b', 't'], ['accent', '#c1392d', 'ht'], ['outfit2', '#694938', 'l'], ['keep', '#965133', 'l']]
  };

  function recolor(pix, tpl, to) {
    const spec = SPEC[tpl] || [];
    const g = geom(pix);
    const anchors = spec.filter(function (e) { return e[0] === 'keep' || to[e[0]]; }).map(function (e) {
      return { r: e[0], s: A.rgb(e[1]), t: e[0] === 'keep' ? null : A.rgb(to[e[0]]), lab: rgb2lab(A.rgb(e[1])), z: e[2] };
    });
    const cache = {};
    for (let y = 0; y < pix.h; y++) for (let x = 0; x < pix.w; x++) {
      const c = pix.get(x, y);
      if (!c) continue;
      const zone = y < g.neck ? 'h' : y < g.legTop ? 't' : 'l';
      const rim = !pix.get(x - 1, y) || !pix.get(x + 1, y) || !pix.get(x, y - 1) || !pix.get(x, y + 1);
      if (hsl(c)[2] < 0.13 || (rim && hsl(c)[2] < 0.3)) continue;
      const key = zone + c.join(',');
      if (!cache[key]) {
        const L = rgb2lab(c);
        let best = null, bd = 1e9;
        anchors.forEach(function (a) {
          if (a.z.indexOf(zone) < 0) return;
          const d = Math.sqrt(Math.pow(L[1] - a.lab[1], 2) + Math.pow(L[2] - a.lab[2], 2) + Math.pow((L[0] - a.lab[0]) * 0.3, 2));
          if (d < bd) { bd = d; best = a; }
        });
        const chroma = Math.sqrt(L[1] * L[1] + L[2] * L[2]);
        if (!best || best.r === 'keep' || bd > 30 || (L[0] > 90 && chroma < 8)) cache[key] = c;
        else cache[key] = remap(c, best.s, best.t);
      }
      pix.set(x, y, cache[key]);
    }
    return pix;
  }

  function near(c, ref, th) {
    const a = rgb2lab(c), b = rgb2lab(ref);
    return Math.sqrt(Math.pow(a[0] - b[0], 2) * 0.5 + Math.pow(a[1] - b[1], 2) + Math.pow(a[2] - b[2], 2)) < th;
  }

  function geom(pix) {
    const b = pix.bbox();
    const h = b.y1 - b.y0 + 1;
    let cx = 0, n = 0;
    for (let y = b.y1 - Math.round(h * 0.3); y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (pix.get(x, y)) { cx += x; n++; }
    return { top: b.y0, foot: b.y1, h: h, cx: n ? cx / n : F / 2, legTop: b.y1 - Math.round(h * 0.28), neck: b.y0 + Math.round(h * 0.36), x0: b.x0, x1: b.x1 };
  }

  function backView(pix, look) {
    const g = geom(pix);
    const out = new Pix(F, F);
    out.d.set(pix.d);
    const hair = A.rgb((look && look.hairStyle === 'bald') ? look.skin : ((look && look.hair) || '#3a2a2a'));
    const H = hsl(hair);
    const tones = [fromHsl(H[0], H[1], H[2] * 0.55), fromHsl(H[0], H[1], H[2] * 0.8), hair, fromHsl(H[0], H[1] * 0.9, Math.min(0.95, H[2] + (1 - H[2]) * 0.18))];
    const faceTop = g.top + Math.round(g.h * 0.12);
    const inner = function (x, y) { return pix.get(x - 1, y) && pix.get(x + 1, y) && pix.get(x, y - 1) && pix.get(x, y + 1); };
    for (let y = faceTop; y <= g.neck; y++) for (let x = g.x0; x <= g.x1; x++) {
      const c = pix.get(x, y);
      if (!c || !inner(x, y)) continue;
      if (Math.abs(x - g.cx) > g.h * 0.22) continue;
      if (near(c, hair, 22)) continue;
      const L = hsl(c)[2];
      const t = L < 0.25 ? tones[0] : L < 0.45 ? tones[1] : L < 0.7 ? tones[2] : tones[3];
      out.set(x, y, t);
    }
    for (let y = faceTop; y <= g.neck; y++) for (let x = g.x0; x <= g.x1; x++) {
      const c = out.get(x, y);
      if (!c || !inner(x, y) || Math.abs(x - g.cx) > g.h * 0.22) continue;
      if ((x * 7 + y * 3) % 11 === 0) out.set(x, y, tones[1]);
      if ((x * 5 + y * 13) % 17 === 0 && y < g.top + g.h * 0.25) out.set(x, y, tones[3]);
    }
    return out;
  }

  function frame(src, g, k, side) {
    const out = new Pix(F, F);
    const ph = (k / NWALK) * Math.PI * 2;
    const s = Math.sin(ph);
    const walking = k >= 0;
    const liftL = walking ? Math.round(Math.max(0, s) * 3) : 0;
    const liftR = walking ? Math.round(Math.max(0, -s) * 3) : 0;
    const bob = walking && Math.abs(s) > 0.5 ? -1 : 0;
    const stride = walking && side ? Math.round(s * 3) : 0;
    const swing = walking ? Math.round(s * 1.4) : 0;
    for (let y = g.legTop - 2; y < F; y++) for (let x = 0; x < F; x++) {
      const c = src.get(x, y);
      if (!c) continue;
      const left = x < g.cx;
      const lift = left ? liftL : liftR;
      const dx = side ? (left ? stride : -stride) : 0;
      out.set(x + dx, y - lift, c);
    }
    for (let y = 0; y < g.legTop; y++) for (let x = 0; x < F; x++) {
      const c = src.get(x, y);
      if (!c) continue;
      let dx = 0;
      if (side && y <= g.neck) dx = 1;
      const armZone = y > g.neck + 2 && (x < g.cx - g.h * 0.17 || x > g.cx + g.h * 0.17);
      let dy = bob;
      if (armZone && y > g.neck + g.h * 0.12) dy += (x < g.cx ? -swing : swing) > 0 ? 1 : 0;
      out.set(x + dx, y + dy, c);
    }
    return out;
  }

  function flip(p) {
    const o = new Pix(p.w, p.h);
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) o.set(p.w - 1 - x, y, p.get(x, y));
    return o;
  }

  function toCanvas(p) {
    const mc = A.makeCanvas(p.w, p.h);
    const id = mc.ctx.createImageData(p.w, p.h);
    id.data.set(p.d);
    mc.ctx.putImageData(id, 0, 0);
    return mc.canvas;
  }

  A.walk128Sheet = async function (id, look, opt) {
    const im = await loadImage(opt.url);
    let base = normalize(fromImage(im), opt.scale || 1);
    if (opt.tpl) base = recolor(base, opt.tpl, look || {});
    const front = base;
    const back = backView(front, look);
    const g = geom(front);
    const mc = A.makeCanvas(F * (NWALK + 1), F * DIRS.length);
    DIRS.forEach(function (d, r) {
      const src = d === 'up' ? back : front;
      const side = d === 'left' || d === 'right';
      for (let c = 0; c <= NWALK; c++) {
        let fr = frame(src, g, c === 0 ? -1 : c - 1, side);
        if (d === 'left') fr = flip(fr);
        mc.ctx.drawImage(toCanvas(fr), c * F, r * F);
      }
    });
    return mc.canvas.toDataURL();
  };
})();
