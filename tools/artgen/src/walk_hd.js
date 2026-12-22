(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const R = A.Retro;

  const FW = 24;
  const FH = 32;
  A.WALK_HD = [FW, FH];

  function has(L, k) { return (L.extra || []).indexOf(k) >= 0; }

  function layout(L) {
    const small = L.build === 'small';
    const o = { cx: 11.5, headCy: small ? 12.5 : 9.5, headRx: small ? 6.6 : 7.2, headRy: small ? 6.1 : 6.6 };
    o.torsoTop = small ? 18 : 16;
    o.torsoBot = small ? 23 : 23;
    o.legBot = 29;
    o.half = L.build === 'broad' ? 6 : L.build === 'slim' ? 4 : 5;
    if (small) o.half = 4;
    return o;
  }

  function shadeFn(base, lightC, darkC, ox, wid) {
    return function (x) {
      const t = (x - ox) / Math.max(1, wid);
      return t < 0.22 ? lightC : t > 0.72 ? darkC : base;
    };
  }

  function drawLegsDown(b, p, o, frame, view) {
    const lt = o.torsoBot + 1;
    const lift = [0, 2, 0, 0];
    const liftR = [0, 0, 0, 2];
    const xl = Math.round(o.cx - 3.5);
    const xr = Math.round(o.cx + 1.5);
    const legs = [[xl, lift[frame]], [xr, liftR[frame]]];
    if (view === 'up') legs.reverse();
    legs.forEach(function (lg, i) {
      const x = lg[0];
      const up = lg[1];
      const bot = o.legBot - up;
      for (let y = lt; y <= bot; y++) {
        b.set(x, y, p.P); b.set(x + 1, y, i === 0 ? p.P : p.p); b.set(x + 2, y, p.p);
      }
      b.hline(x - (view === 'up' ? 0 : 0), x + 2, bot + 1, p.B);
      b.hline(x, x + 2, bot + 2, p.b);
      b.set(x, bot + 1, R.light(p.B, 0.15));
    });
  }

  function drawLegsSide(b, p, o, frame) {
    const lt = o.torsoBot + 1;
    const cx = Math.round(o.cx);
    const poses = [
      [[cx - 1, 0], [cx - 2, 0]],
      [[cx + 2, 1], [cx - 4, -1]],
      [[cx, 0], [cx - 2, 0]],
      [[cx - 4, -1], [cx + 2, 1]]
    ];
    const ps = poses[frame];
    [1, 0].forEach(function (k) {
      const fx = ps[k][0];
      const back = k === 1;
      const col = back ? p.p : p.P;
      const col2 = back ? R.dark(p.p, 0.1) : p.p;
      const top = cx - 1;
      for (let y = lt; y <= o.legBot; y++) {
        const t = (y - lt) / Math.max(1, o.legBot - lt);
        const x = Math.round(top + (fx - top) * t);
        b.set(x, y, col); b.set(x + 1, y, col); b.set(x + 2, y, col2);
      }
      b.hline(fx, fx + 3, o.legBot + 1, back ? p.b : p.B);
      b.hline(fx, fx + 3, o.legBot + 2, p.b);
      if (!back) b.set(fx + 3, o.legBot + 1, R.light(p.B, 0.15));
    });
  }

  function drawSkirt(b, p, o, view, frame, robe) {
    const top = robe ? o.torsoBot - 1 : o.torsoBot - 1;
    const bot = robe ? o.legBot : o.legBot - 2;
    const c = robe ? p.C : p.D;
    const cs = robe ? p.c : p.d;
    const cl = robe ? p.X : R.light(p.D, 0.12);
    const w0 = o.half;
    const sway = frame === 1 ? 1 : frame === 3 ? -1 : 0;
    const narrow = view === 'side';
    for (let y = top; y <= bot; y++) {
      const t = (y - top) / Math.max(1, bot - top);
      const hw = (narrow ? w0 - 1 : w0) + t * (narrow ? 2 : 3);
      const x0 = Math.round(o.cx - hw + (narrow ? sway * t : 0));
      const x1 = Math.round(o.cx + hw + (narrow ? sway * t : 0));
      for (let x = x0; x <= x1; x++) {
        let col = c;
        if (x <= x0 + 1) col = cl;
        if (x >= x1 - 1) col = cs;
        if (y === bot) col = cs;
        if (!narrow && (x === Math.round(o.cx) - 2 || x === Math.round(o.cx) + 2) && t > 0.3) col = cs;
        b.set(x, y, col);
      }
    }
    const fy = bot + 1;
    if (view === 'side') {
      const k = frame === 1 ? 2 : frame === 3 ? -2 : 0;
      b.hline(Math.round(o.cx) - 2 + k, Math.round(o.cx) + 1 + k, fy, p.B);
      b.hline(Math.round(o.cx) - 2 - k, Math.round(o.cx) + 1 - k, fy + 1, p.b);
    } else {
      const l = frame === 1 ? 1 : 0;
      const r = frame === 3 ? 1 : 0;
      for (let y = fy; y <= 31; y++) {
        if (y < fy + 2 - l) b.hline(Math.round(o.cx) - 4, Math.round(o.cx) - 2, y, y === fy ? p.B : p.b);
        if (y < fy + 2 - r) b.hline(Math.round(o.cx) + 1, Math.round(o.cx) + 3, y, y === fy ? p.B : p.b);
      }
    }
  }

  function drawTorso(b, p, L, o, view, bob) {
    const x0 = Math.round(o.cx - o.half);
    const x1 = Math.round(o.cx + o.half);
    const top = o.torsoTop + bob;
    const bot = o.torsoBot;
    const narrow = view === 'side';
    const a0 = narrow ? x0 + 1 : x0;
    const a1 = narrow ? x1 - 1 : x1;
    const f = shadeFn(p.C, p.X, p.c, a0, a1 - a0);
    for (let y = top; y <= bot; y++) {
      const inset = y === top ? 1 : 0;
      for (let x = a0 + inset; x <= a1 - inset; x++) b.set(x, y, f(x));
    }
    if (view === 'down') {
      b.vline(Math.round(o.cx), top + 2, bot - 2, p.c);
      if (L.apron) b.rect(Math.round(o.cx) - 3, top + 3, 7, bot - top - 1, p.O);
    }
    if (view === 'side' && L.apron) b.rect(a1 - 1, top + 3, 2, bot - top - 1, p.O);
    const by = bot - 1;
    b.hline(a0, a1, by, p.Z);
    if (view === 'down') { b.set(Math.round(o.cx), by, p.Y); b.set(Math.round(o.cx) - 1, by, p.y); }
    if (L.armor && view !== 'up') {
      b.ellipse(a0 + 0.5, top + 1.5, 2.4, 2, null, function (nx, ny) { return ny < -0.2 ? p.G : ny > 0.4 ? p.g : p.G; });
      b.ellipse(a1 + 0.5, top + 1.5, 2.4, 2, null, function (nx, ny) { return ny < -0.2 ? p.G : p.g; });
      if (view === 'down') { b.hline(Math.round(o.cx) - 2, Math.round(o.cx) + 2, top + 2, p.G); b.hline(Math.round(o.cx) - 2, Math.round(o.cx) + 2, top + 3, p.g); }
    }
    if (L.armor && view === 'up') {
      b.ellipse(a0 + 0.5, top + 1.5, 2.4, 2, p.g);
      b.ellipse(a1 + 0.5, top + 1.5, 2.4, 2, p.g);
    }
  }

  function drawArmsDown(b, p, o, frame, view, bob) {
    const top = o.torsoTop + 1 + bob;
    const sw = frame === 1 ? 1 : frame === 3 ? -1 : 0;
    const xl = Math.round(o.cx - o.half) - 2;
    const xr = Math.round(o.cx + o.half) + 1;
    const ll = 6 + (view === 'up' ? -sw : sw);
    const rl = 6 + (view === 'up' ? sw : -sw);
    for (let i = 0; i < ll; i++) { b.set(xl, top + i, i < ll - 2 ? p.X : p.S); b.set(xl + 1, top + i, i < ll - 2 ? p.C : p.s); }
    for (let i = 0; i < rl; i++) { b.set(xr, top + i, i < rl - 2 ? p.c : p.S); b.set(xr + 1, top + i, i < rl - 2 ? p.x : p.s); }
  }

  function drawArmSide(b, p, o, frame, bob) {
    const sx = Math.round(o.cx) - 1;
    const sy = o.torsoTop + 1 + bob;
    const sw = [0, 3, 0, -3][frame];
    for (let i = 0; i < 6; i++) {
      const x = Math.round(sx + sw * i / 6);
      const hand = i >= 4;
      b.set(x, sy + i, hand ? p.S : p.C);
      b.set(x + 1, sy + i, hand ? p.s : p.c);
    }
  }

  function drawCapeBack(b, p, o, view, frame, bob) {
    const top = o.torsoTop + bob;
    const bot = o.legBot - 3;
    if (view === 'down') {
      for (let y = top + 2; y <= bot; y++) {
        const t = (y - top) / (bot - top);
        const hw = o.half + 1 + Math.round(t * 2);
        b.set(Math.round(o.cx - hw) - 1, y, p.v);
        b.set(Math.round(o.cx + hw) + 1, y, p.v);
      }
    } else if (view === 'side') {
      const fl = frame === 1 || frame === 3 ? 1 : 0;
      for (let y = top + 1; y <= bot; y++) {
        const t = (y - top) / (bot - top);
        const x1 = Math.round(o.cx) - 1;
        const x0 = Math.round(o.cx - 4 - t * (3 + fl));
        for (let x = x0; x <= x1; x++) b.set(x, y, x === x0 ? p.v : p.V);
      }
    }
  }

  function drawCapeFront(b, p, o, frame, bob) {
    const top = o.torsoTop + bob;
    const bot = o.legBot - 2;
    for (let y = top; y <= bot; y++) {
      const t = (y - top) / (bot - top);
      const hw = o.half + 1 + Math.round(t * 2);
      for (let x = Math.round(o.cx - hw); x <= Math.round(o.cx + hw); x++) {
        const edge = x === Math.round(o.cx - hw) || x === Math.round(o.cx + hw);
        const fold = (x - Math.round(o.cx) + 20 + (frame === 1 ? 1 : 0)) % 3 === 0 && t > 0.2;
        b.set(x, y, edge || fold ? p.v : p.V);
      }
    }
  }

  function drawScarf(b, p, L, o, view, frame, bob) {
    const y = o.torsoTop + bob;
    const x0 = Math.round(o.cx - o.half);
    const x1 = Math.round(o.cx + o.half);
    if (view === 'side') {
      b.hline(x0 + 2, x1 - 1, y, p.F); b.hline(x0 + 2, x1 - 1, y + 1, p.f);
      const fl = [0, 1, 0, 1][frame];
      b.set(x0 + 1, y + 1, p.F); b.set(x0, y + 1 + fl, p.F); b.set(x0 - 1, y + 2 + fl, p.f); b.set(x0 - 2, y + 2, p.f);
      return;
    }
    b.hline(x0 + 1, x1 - 1, y, p.F); b.hline(x0 + 1, x1 - 1, y + 1, p.f);
    if (view === 'down') { b.set(x1 - 2, y + 2, p.F); b.set(x1 - 2, y + 3, p.f); b.set(x1 - 1, y + 2, p.f); }
    else { b.set(x0 + 2, y + 2, p.F); b.set(x0 + 2, y + 3, p.f); b.set(x0 + 2, y + 4, p.f); }
  }

  function hairBack(b, p, L, o, view) {
    const s = L.hairStyle;
    const hy = o.headCy;
    if (s === 'long' || s === 'braid' && view === 'up') {
      const bot = s === 'long' ? o.torsoTop + 6 : o.torsoTop + 5;
      const x0 = view === 'side' ? Math.round(o.cx - 6) : Math.round(o.cx - 6);
      const x1 = view === 'side' ? Math.round(o.cx + 1) : Math.round(o.cx + 6);
      for (let y = Math.round(hy); y <= bot; y++) {
        const t = (y - hy) / Math.max(1, bot - hy);
        const a = x0 + Math.round(t * 1.5);
        const z = x1 - Math.round(t * 1.5);
        for (let x = a; x <= z; x++) b.set(x, y, x === a || x === z || y === bot ? p.h : (x - a) % 3 === 1 ? p.h : p.H);
      }
    }
    if (s === 'ponytail' && view !== 'down') {
      const bx = view === 'side' ? Math.round(o.cx - 7) : Math.round(o.cx);
      for (let i = 0; i < 8; i++) { b.set(bx - (view === 'side' ? Math.floor(i / 3) : 0), Math.round(hy) + i - 1, i % 3 ? p.H : p.h); b.set(bx + 1 - (view === 'side' ? Math.floor(i / 3) : 0), Math.round(hy) + i - 1, p.h); }
    }
    if (s === 'braid' && view === 'side') {
      for (let i = 0; i < 9; i++) { const x = Math.round(o.cx - 6) - (i > 4 ? 1 : 0); b.set(x, Math.round(hy) + 2 + i, i % 2 ? p.h : p.H); b.set(x + 1, Math.round(hy) + 2 + i, p.h); }
    }
  }

  function drawHead(b, p, L, o, view, bob) {
    const cy = o.headCy + bob;
    const rx = o.headRx;
    const ry = o.headRy;
    b.ellipse(o.cx, cy, rx, ry, null, function (nx, ny) {
      if (view === 'side') return nx < -0.55 ? p.s : ny > 0.55 ? p.s : p.S;
      return nx > 0.6 || ny > 0.62 ? p.s : nx < -0.5 && ny < 0 ? R.light(p.S, 0.06) : p.S;
    });
    if (view === 'side') {
      b.set(Math.round(o.cx + rx), Math.round(cy + 1), p.S);
      b.set(Math.round(o.cx + rx) - 1, Math.round(cy + 3), p.s);
    }
    if (L.build === 'old' && view === 'down') {
      b.set(Math.round(o.cx - 4), Math.round(cy + 2), p.s); b.set(Math.round(o.cx + 4), Math.round(cy + 2), p.s);
    }
  }

  function drawFace(b, p, L, o, view, bob, blink) {
    const cy = Math.round(o.headCy + bob);
    if (view === 'down') {
      const ey = cy + 1;
      const lx = Math.round(o.cx) - 4;
      const rx = Math.round(o.cx) + 2;
      [lx, rx].forEach(function (x) {
        if (blink) { b.hline(x, x + 1, ey + 1, p.K); return; }
        b.set(x, ey - 1, p.K); b.set(x + 1, ey - 1, p.K);
        b.set(x, ey, p.W); b.set(x + 1, ey, p.E);
        b.set(x, ey + 1, p.E); b.set(x + 1, ey + 1, p.K);
      });
      b.set(Math.round(o.cx) - 6, ey + 2, p.Q); b.set(Math.round(o.cx) + 5, ey + 2, p.Q);
      b.set(Math.round(o.cx), ey + 3, p.t);
      if (L.build === 'old') { b.hline(lx, lx + 1, ey - 2, p.h); b.hline(rx, rx + 1, ey - 2, p.h); }
    } else if (view === 'side') {
      const ey = cy + 1;
      const ex = Math.round(o.cx) + 4;
      if (blink) b.hline(ex, ex + 1, ey + 1, p.K);
      else { b.set(ex, ey - 1, p.K); b.set(ex + 1, ey - 1, p.K); b.set(ex, ey, p.E); b.set(ex + 1, ey, p.W); b.set(ex, ey + 1, p.K); b.set(ex + 1, ey + 1, p.E); }
      b.set(ex + 1, ey + 3, p.t);
      b.set(Math.round(o.cx) - 1, ey + 1, p.s); b.set(Math.round(o.cx) - 1, ey + 2, p.t);
      b.set(ex - 1, ey + 2, p.Q);
    }
  }

  function inHair(o, x, y, bob, grow) {
    const nx = (x + 0.5 - o.cx) / (o.headRx + 0.9 + (grow || 0));
    const ny = (y + 0.5 - (o.headCy + bob - 1.2)) / (o.headRy + 0.6 + (grow || 0));
    return nx * nx + ny * ny <= 1;
  }

  function drawHair(b, p, L, o, view, bob) {
    const s = L.hairStyle || 'short';
    if (s === 'bald') {
      if (view !== 'up') b.set(Math.round(o.cx) - 2, Math.round(o.headCy + bob) - 4, R.light(p.S, 0.25));
      return;
    }
    const hood = s === 'hood';
    const H = p.H, h = p.h, Lc = p.L, M = p.M;
    const cy = o.headCy + bob;
    const top = Math.floor(cy - o.headRy - 2);
    const spiky = s === 'hero' || s === 'spiky' || s === 'messy';
    const longSide = s === 'long' || s === 'bob' || hood || s === 'braid';
    for (let y = top; y <= Math.ceil(cy + o.headRy + 1); y++) {
      for (let x = 0; x < FW; x++) {
        if (!inHair(o, x, y, bob, hood ? 0.6 : 0)) continue;
        const rel = y - cy;
        const dx = x + 0.5 - o.cx;
        let fill = false;
        if (view === 'up') fill = rel < o.headRy - 1.5 || longSide;
        else if (view === 'down') {
          const jag = spiky ? ((x * 7) % 3 === 0 ? 2 : (x % 2 ? 1 : 0)) : (x % 3 === 0 ? 1 : 0);
          let bang = -2.9 + jag * 0.8;
          if (s === 'bob' || hood) bang = -1.6;
          const sideLock = Math.abs(dx) > o.headRx - (longSide ? 2.2 : 1.4) && rel < (longSide ? 5 : 0.5);
          fill = fill || rel < bang || sideLock;
          if (s === 'mohawk') fill = Math.abs(dx) < 2.2 && rel < -2;
        } else {
          const backCut = dx < 1.5;
          let bang = -2.4 + ((x * 5) % 3 === 0 && spiky ? 1 : 0);
          if (hood) bang = -1.4;
          fill = rel < bang || (backCut && rel < (longSide ? 5.5 : 2.5));
          if (s === 'mohawk') fill = rel < -2 && Math.abs(dx) < 3;
          if (!hood && dx > 0.5 && dx < 3.5 && rel > -1 && rel < 3 && !longSide) fill = fill && rel < -1;
        }
        if (!fill) continue;
        const shade = dx > o.headRx * 0.45 || rel > o.headRy * 0.4 ? h : (dx < -o.headRx * 0.2 && rel < -o.headRy * 0.35 ? Lc : H);
        b.set(x, y, shade);
      }
    }
    if (spiky) {
      const sp = s === 'hero' ? [[-6, -1, 3], [-3, -2, 4], [0, -2, 5], [3, -2, 4], [6, -1, 3]] : s === 'spiky' ? [[-4, -2, 3], [0, -2, 4], [4, -2, 3]] : [[-3, -2, 2], [2, -2, 2]];
      sp.forEach(function (q, i) {
        const bx = o.cx + q[0];
        const by = cy - o.headRy + 1 + q[1];
        const len = q[2];
        for (let k = 0; k < len; k++) {
          const w = Math.max(0, Math.round((len - k) / 2) - (k ? 0 : 0));
          const lean = view === 'side' ? -k * 0.6 : q[0] * k * 0.12;
          for (let xx = -w; xx <= w; xx++) b.set(Math.round(bx + lean + xx), Math.round(by - k), xx < 0 ? Lc : xx > 0 ? h : H);
        }
      });
      if (s === 'hero' && view === 'down') {
        b.set(Math.round(o.cx) - 1, Math.round(cy - 1), H); b.set(Math.round(o.cx), Math.round(cy), H);
      }
    }
    if (hood) {
      const H2 = p.D, h2 = p.d;
      for (let y = top; y <= Math.ceil(cy + o.headRy + 1); y++) for (let x = 0; x < FW; x++) {
        const c = b.get(x, y);
        if (c === H) b.set(x, y, H2); else if (c === h) b.set(x, y, h2); else if (c === Lc) b.set(x, y, R.light(H2, 0.12));
      }
    }
    if (view !== 'up' && !hood && s !== 'mohawk') {
      const hx = Math.round(o.cx - o.headRx * 0.35);
      const hy2 = Math.round(cy - o.headRy + 1);
      b.set(hx, hy2, M); b.set(hx + 1, hy2, M); b.set(hx - 1, hy2 + 1, M);
    }
    if (s === 'braid' && view === 'down') {
      for (let i = 0; i < 9; i++) { const x = Math.round(o.cx + o.headRx - 1); b.set(x, Math.round(cy) + 2 + i, i % 2 ? h : H); b.set(x + 1, Math.round(cy) + 2 + i, h); }
      b.set(Math.round(o.cx + o.headRx - 1), Math.round(cy) + 11, p.A);
    }
    if (s === 'ponytail' && view === 'down') { b.set(Math.round(o.cx + o.headRx), Math.round(cy) + 1, h); b.set(Math.round(o.cx + o.headRx), Math.round(cy) + 2, h); }
  }

  function drawExtras(b, p, L, o, view, bob) {
    const cy = Math.round(o.headCy + bob);
    const cx = Math.round(o.cx);
    if (has(L, 'beard')) {
      if (view === 'down') {
        b.ellipse(o.cx, cy + 4.5, 5.2, 3.2, null, function (nx, ny) { return ny > 0.3 ? p.h : p.H; });
        b.hline(cx - 1, cx, cy + 3, p.t);
      } else if (view === 'side') b.ellipse(o.cx + 3.5, cy + 4.5, 3.4, 2.8, null, function (nx, ny) { return ny > 0.3 ? p.h : p.H; });
    }
    if (has(L, 'glasses') && view !== 'up') {
      if (view === 'down') {
        [cx - 5, cx + 1].forEach(function (x) { b.hline(x, x + 3, cy - 1, p.g); b.vline(x, cy - 1, cy + 3, p.g); b.vline(x + 3, cy - 1, cy + 3, p.g); b.hline(x + 1, x + 2, cy + 3, p.g); });
        b.set(cx - 1, cy, p.g); b.set(cx, cy, p.g);
      } else { b.hline(cx + 3, cx + 6, cy, p.g); b.vline(cx + 6, cy, cy + 2, p.g); b.hline(cx, cx + 3, cy, p.g); }
    }
    if (has(L, 'mask') && view !== 'up') {
      if (view === 'down') { for (let y = cy + 2; y <= cy + 5; y++) b.hline(cx - 5, cx + 5, y, y === cy + 2 ? p.D : y > cy + 3 ? p.d : p.D); }
      else for (let y = cy + 2; y <= cy + 5; y++) b.hline(cx + 1, cx + 7, y, y > cy + 3 ? p.d : p.D);
    }
    if (has(L, 'eyepatch') && view !== 'up') {
      const x = view === 'down' ? cx + 2 : cx + 4;
      b.rect(x, cy, 2, 2, '#1a1418'); b.line(x - 3, cy - 3, x + 3, cy - 1, '#1a1418');
    }
    if (has(L, 'freckles') && view === 'down') { b.set(cx - 5, cy + 3, p.t); b.set(cx + 4, cy + 3, p.t); }
    if (has(L, 'scar') && view !== 'up') { b.set(cx + 4, cy - 1, '#c87070'); b.set(cx + 5, cy, '#c87070'); b.set(cx + 5, cy + 1, '#c87070'); }
    const top = Math.round(o.headCy + bob - o.headRy - 1);
    if (has(L, 'hat')) {
      b.ellipse(o.cx, top + 3, 10, 2, null, function (nx, ny) { return ny > 0.2 ? p.d : p.D; });
      b.ellipse(o.cx, top + 1, 5.5, 3.5, null, function (nx, ny) { return nx > 0.5 ? p.d : p.D; });
      b.hline(cx - 5, cx + 5, top + 2, p.A);
    }
    if (has(L, 'crown')) {
      b.hline(cx - 4, cx + 4, top + 1, p.Y); b.hline(cx - 4, cx + 4, top, p.y);
      [-4, 0, 4].forEach(function (d) { b.set(cx + d, top - 1, p.Y); b.set(cx + d, top - 2, p.Y); });
      b.set(cx, top, '#ff5a6a');
    }
    if (has(L, 'horns')) {
      [-1, 1].forEach(function (s) {
        for (let k = 0; k < 5; k++) b.set(cx + s * (6 + Math.floor(k / 2)), top + 3 - k, k > 2 ? p.O : R.dark(p.O, 0.15));
      });
    }
    if (has(L, 'ears')) {
      [-1, 1].forEach(function (s) { b.poly([cx + s * 4, top + 3, cx + s * 8, top - 3, cx + s * 7, top + 4], p.H); b.set(cx + s * 6, top + 1, p.Q); });
    }
    if (has(L, 'earring') && view !== 'up') {
      if (view === 'down') { b.set(cx - 7, cy + 3, p.Y); b.set(cx + 7, cy + 3, p.Y); } else b.set(cx - 1, cy + 3, p.Y);
    }
  }

  function drawWalkHD(L, dir, frame) {
    const p = A.walkPal(L);
    const o = layout(L);
    const b = R.buf(FW, FH);
    const view = dir === 'left' || dir === 'right' ? 'side' : dir;
    const step = frame === 1 || frame === 3;
    const bob = step ? -1 : 0;
    const skirt = L.dress || L.robe;
    hairBack(b, p, L, o, view);
    if (L.cape && view !== 'up') drawCapeBack(b, p, o, view, frame, bob);
    if (view === 'side') drawArmSide(b, p, o, (frame + 2) % 4, bob);
    if (skirt) drawSkirt(b, p, o, view, frame, !!L.robe);
    else if (view === 'side') drawLegsSide(b, p, o, frame);
    else drawLegsDown(b, p, o, frame, view);
    drawTorso(b, p, L, o, view, bob);
    if (skirt && view !== 'side') {
      const x0 = Math.round(o.cx - o.half);
      b.hline(x0, Math.round(o.cx + o.half), o.torsoBot - 1, p.Z);
    }
    if (view !== 'side') drawArmsDown(b, p, o, frame, view, bob);
    if (L.cape && view === 'up') drawCapeFront(b, p, o, frame, bob);
    if (L.scarf) drawScarf(b, p, L, o, view, frame, bob);
    else if (view === 'down') { b.set(Math.round(o.cx) - 1, o.torsoTop + bob, p.s); b.set(Math.round(o.cx), o.torsoTop + bob, p.s); }
    if (view === 'side') drawArmSide(b, p, o, frame, bob);
    drawHead(b, p, L, o, view, bob);
    drawFace(b, p, L, o, view, bob, false);
    drawHair(b, p, L, o, view, bob);
    drawExtras(b, p, L, o, view, bob);
    if (view === 'up' && L.hairStyle === 'braid') hairBack(b, p, L, o, 'up');
    b.outline(function (n) { return A.mix('#120a1e', n, 0.15); });
    const out = dir === 'left' ? b.flipX() : b;
    return out.toCanvas();
  }

  A.walkFrameHD = function (id, look, dir, frame) {
    const L = A.walkLook(id, look);
    if (L.species === 'cat' && A.catWalk) return A.catWalk(L, dir, frame);
    return drawWalkHD(L, dir, frame);
  };
})();
