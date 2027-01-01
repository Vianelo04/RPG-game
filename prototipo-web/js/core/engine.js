(function () {
  const G = window.G = window.G || {};

  G.W = 640;
  G.H = 360;

  if (!G.settings) G.settings = {};
  const defaults = G.defaultSettings || { lang: 'pt', fpsCap: 60, showFps: false, speed: 1, textSpeed: 2, volume: 0.6, screenShake: true };
  for (const k in defaults) {
    if (G.settings[k] === undefined) G.settings[k] = defaults[k];
  }

  const FPS_CAPS = [30, 60, 120, 240, 0];
  const MAX_RAW_DT = 0.1;

  const stack = [];
  const fades = [];
  const errorLog = {};
  const fpsSamples = [];

  let canvas = null;
  let ctx = null;
  let running = false;
  let lastTime = 0;
  let nextFrameTime = 0;
  let refreshInterval = 1000 / 60;
  let lastRafTs = 0;
  let fastLoopActive = false;
  let channel = null;
  let fade = null;
  let shakeState = { intensity: 0, duration: 0, time: 0 };
  let errorMessage = null;
  let errorTimer = 0;
  let speedFlash = 0;
  let fpsCurrent = 0;
  let fpsAverage = 0;
  let fpsWindowFrames = 0;
  let fpsWindowStart = 0;
  let fpsTotalFrames = 0;
  let fpsTotalTime = 0;

  const now = function () {
    return (window.performance && performance.now) ? performance.now() : Date.now();
  };

  const overlayFont = function (size) {
    if (G.UI && typeof G.UI.font === 'function') {
      try {
        return G.UI.font(size);
      } catch (e) {
        return 'bold ' + size + 'px monospace';
      }
    }
    return 'bold ' + size + 'px "Trebuchet MS", "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif';
  };

  const reportError = function (where, err) {
    const msg = (err && err.message) ? err.message : String(err);
    const key = where + '|' + msg;
    if (!errorLog[key]) {
      errorLog[key] = true;
      if (window.console && console.error) console.error('[' + where + ']', err);
    }
    errorMessage = where + ': ' + msg;
    errorTimer = 6;
  };

  const safeCall = function (scene, method, arg, label) {
    if (!scene || typeof scene[method] !== 'function') return;
    try {
      scene[method](arg);
    } catch (e) {
      reportError((label || scene.name || 'scene') + '.' + method, e);
    }
  };

  const sceneLabel = function (scene) {
    return (scene && (scene.name || scene.id)) || 'scene';
  };

  const currentSpeed = function () {
    if (G.Input && typeof G.Input.shiftHeld === 'function' && G.Input.shiftHeld()) return 4;
    const s = Math.floor(G.settings.speed || 1);
    return s < 1 ? 1 : s > 4 ? 4 : s;
  };

  const fpsCap = function () {
    const cap = Number(G.settings.fpsCap);
    return isFinite(cap) && cap > 0 ? cap : 0;
  };

  const useFastLoop = function () {
    const cap = fpsCap();
    return cap === 0 || cap > (1000 / refreshInterval) * 1.15;
  };

  const handleHotkeys = function () {
    if (!G.Input) return;
    if (G.Input.pressed('speed')) {
      const s = Math.floor(G.settings.speed || 1);
      G.settings.speed = s >= 4 ? 1 : s + 1;
      speedFlash = 1.2;
      if (G.Save && typeof G.Save.saveSettings === 'function') {
        try {
          G.Save.saveSettings();
        } catch (e) {
          reportError('settings', e);
        }
      }
      if (G.Audio && typeof G.Audio.sfx === 'function') G.Audio.sfx('cursor');
    }
  };

  const updateFade = function (dt) {
    if (!fade && fades.length) fade = fades.shift();
    if (!fade) return;
    fade.t += dt;
    if (fade.phase === 'out') {
      if (fade.t >= fade.dur) {
        fade.phase = 'hold';
        fade.t = 0;
        if (typeof fade.cb === 'function') {
          try {
            fade.cb();
          } catch (e) {
            reportError('fade', e);
          }
        }
      }
    } else if (fade.phase === 'hold') {
      fade.phase = 'in';
      fade.t = 0;
    } else if (fade.t >= fade.dur) {
      fade = null;
    }
  };

  const fadeAlpha = function () {
    if (!fade) return 0;
    if (fade.phase === 'out') return Math.min(1, fade.t / fade.dur);
    if (fade.phase === 'hold') return 1;
    return Math.max(0, 1 - fade.t / fade.dur);
  };

  const shakeOffset = function () {
    if (!G.settings.screenShake || shakeState.time <= 0 || shakeState.duration <= 0) return { x: 0, y: 0 };
    const k = shakeState.time / shakeState.duration;
    const m = shakeState.intensity * k;
    return { x: Math.round((Math.random() * 2 - 1) * m), y: Math.round((Math.random() * 2 - 1) * m) };
  };

  const drawScenes = function () {
    let start = 0;
    for (let i = stack.length - 1; i >= 0; i--) {
      if (stack[i] && stack[i].opaque) {
        start = i;
        break;
      }
    }
    for (let i = start; i < stack.length; i++) {
      const scene = stack[i];
      if (!scene || typeof scene.draw !== 'function') continue;
      ctx.save();
      try {
        scene.draw(ctx);
      } catch (e) {
        reportError(sceneLabel(scene) + '.draw', e);
      }
      ctx.restore();
    }
  };

  const drawBadge = function (text, x, y, align, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = overlayFont(10);
    ctx.textBaseline = 'middle';
    const w = Math.ceil(ctx.measureText(text).width) + 10;
    const bx = align === 'right' ? x - w : x;
    ctx.fillStyle = 'rgba(10, 8, 30, 0.75)';
    ctx.fillRect(bx, y, w, 15);
    ctx.strokeStyle = 'rgba(255, 200, 90, 0.8)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, y + 0.5, w - 1, 14);
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.fillText(text, bx + 5, y + 8);
    ctx.restore();
  };

  const drawHud = function () {
    const speed = currentSpeed();
    if (speed > 1) {
      drawBadge('\u25B6\u25B6 ' + speed + 'x', 4, 4, 'left', 1);
    } else if (speedFlash > 0) {
      drawBadge('\u25B6 1x', 4, 4, 'left', Math.min(1, speedFlash));
    }
    if (G.settings.showFps) {
      const cap = fpsCap();
      const text = 'FPS ' + Math.round(fpsCurrent) + '  avg ' + fpsAverage.toFixed(1) + '  [' + (cap ? cap : '\u221E') + ']';
      drawBadge(text, G.W - 4, 4, 'right', 1);
    }
    if (errorMessage && errorTimer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, errorTimer);
      ctx.font = overlayFont(10);
      const lines = G.U && G.U.wrapText ? G.U.wrapText(ctx, errorMessage, G.W - 24) : [errorMessage];
      const shown = lines.slice(0, 3);
      const h = shown.length * 12 + 8;
      ctx.fillStyle = 'rgba(80, 0, 0, 0.85)';
      ctx.fillRect(4, G.H - h - 4, G.W - 8, h);
      ctx.fillStyle = '#ffd0d0';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      for (let i = 0; i < shown.length; i++) ctx.fillText(shown[i], 10, G.H - h + i * 12);
      ctx.restore();
    }
  };

  const trackFps = function (t, rawDt) {
    fpsWindowFrames++;
    fpsTotalFrames++;
    fpsTotalTime += rawDt;
    if (!fpsWindowStart) fpsWindowStart = t;
    const span = t - fpsWindowStart;
    if (span >= 500) {
      fpsCurrent = fpsWindowFrames * 1000 / span;
      fpsWindowFrames = 0;
      fpsWindowStart = t;
      fpsSamples.push(fpsCurrent);
      if (fpsSamples.length > 20) fpsSamples.shift();
      let sum = 0;
      for (const v of fpsSamples) sum += v;
      fpsAverage = sum / fpsSamples.length;
    }
  };

  const frame = function (t) {
    let rawDt = (t - lastTime) / 1000;
    lastTime = t;
    if (!(rawDt > 0)) rawDt = 0;
    if (rawDt > MAX_RAW_DT) rawDt = MAX_RAW_DT;
    trackFps(t, rawDt);

    if (G.Input && typeof G.Input.update === 'function') {
      try {
        G.Input.update(rawDt);
      } catch (e) {
        reportError('input', e);
      }
    }
    handleHotkeys();

    const speed = currentSpeed();
    const dt = rawDt * speed;
    G.Engine.time += dt;
    G.Engine.realTime += rawDt;
    G.Engine.speed = speed;
    G.Engine.rawDt = rawDt;
    G.Engine.dt = dt;
    if (G.state && typeof G.state.playtime === 'number') G.state.playtime += rawDt;

    if (fade && G.Input && typeof G.Input.clearPressed === 'function') G.Input.clearPressed();

    const top = stack[stack.length - 1];
    if (top && typeof top.update === 'function') {
      try {
        top.update(dt);
      } catch (e) {
        reportError(sceneLabel(top) + '.update', e);
      }
    }

    updateFade(dt);
    if (shakeState.time > 0) shakeState.time = Math.max(0, shakeState.time - dt);
    if (speedFlash > 0) speedFlash -= rawDt;
    if (errorTimer > 0) errorTimer -= rawDt;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, G.W, G.H);

    const off = shakeOffset();
    ctx.save();
    ctx.translate(off.x, off.y);
    drawScenes();
    ctx.restore();

    const a = fadeAlpha();
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = (fade && fade.color) || '#000';
      ctx.fillRect(0, 0, G.W, G.H);
      ctx.restore();
    }

    if (G.UI && typeof G.UI.drawOverlay === 'function') {
      ctx.save();
      try {
        G.UI.drawOverlay(ctx);
      } catch (e) {
        reportError('UI.drawOverlay', e);
      }
      ctx.restore();
    }

    drawHud();

    if (G.Input && typeof G.Input.endFrame === 'function') G.Input.endFrame();
  };

  const tryFrame = function (t) {
    const cap = fpsCap();
    if (cap > 0) {
      const interval = 1000 / cap;
      const tolerance = Math.min(interval * 0.3, refreshInterval * 0.5);
      if (t < nextFrameTime - tolerance) return false;
      nextFrameTime += interval;
      if (t - nextFrameTime > interval) nextFrameTime = t + interval;
    } else {
      nextFrameTime = t;
    }
    try {
      frame(t);
    } catch (e) {
      reportError('engine', e);
    }
    return true;
  };

  const scheduleFast = function () {
    if (!fastLoopActive) return;
    if (document.hidden) {
      setTimeout(fastTick, 100);
      return;
    }
    const cap = fpsCap();
    if (cap > 0) {
      const wait = nextFrameTime - now();
      if (wait > 4) {
        setTimeout(fastTick, Math.max(0, wait - 2));
        return;
      }
    }
    channel.port2.postMessage(0);
  };

  const fastTick = function () {
    if (!running || !useFastLoop()) {
      fastLoopActive = false;
      return;
    }
    tryFrame(now());
    scheduleFast();
  };

  const startFastLoop = function () {
    if (fastLoopActive) return;
    fastLoopActive = true;
    if (!channel) {
      channel = new MessageChannel();
      channel.port1.onmessage = fastTick;
    }
    nextFrameTime = now();
    scheduleFast();
  };

  const rafLoop = function (ts) {
    if (!running) return;
    requestAnimationFrame(rafLoop);
    const t = now();
    if (lastRafTs) {
      const d = t - lastRafTs;
      if (d > 2 && d < 100) refreshInterval = refreshInterval * 0.95 + d * 0.05;
    }
    lastRafTs = t;
    if (useFastLoop()) {
      if (typeof MessageChannel !== 'undefined') {
        startFastLoop();
        return;
      }
    }
    tryFrame(t);
  };

  const fitCanvas = function () {
    if (!canvas) return;
    const vw = window.innerWidth || G.W;
    const vh = window.innerHeight || G.H;
    let scale = Math.min(vw / G.W, vh / G.H);
    if (scale >= 1) {
      const whole = Math.floor(scale);
      if (whole / scale >= 0.85) scale = whole;
    }
    canvas.style.width = Math.floor(G.W * scale) + 'px';
    canvas.style.height = Math.floor(G.H * scale) + 'px';
  };

  G.Engine = {
    time: 0,
    realTime: 0,
    speed: 1,
    dt: 0,
    rawDt: 0,
    canvas: null,
    ctx: null,
    FPS_CAPS: FPS_CAPS,

    init: function (canvasElement) {
      canvas = canvasElement || document.getElementById('game');
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'game';
        document.body.appendChild(canvas);
      }
      canvas.width = G.W;
      canvas.height = G.H;
      ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      this.canvas = canvas;
      this.ctx = ctx;
      fitCanvas();
      window.addEventListener('resize', fitCanvas);
      if (G.Input && typeof G.Input.attach === 'function') G.Input.attach(canvas);
      window.addEventListener('error', function (ev) {
        if (ev && ev.message) reportError('runtime', ev.error || ev.message);
      });
    },

    start: function () {
      if (running) return;
      running = true;
      lastTime = now();
      nextFrameTime = lastTime;
      requestAnimationFrame(rafLoop);
    },

    stop: function () {
      running = false;
      fastLoopActive = false;
    },

    push: function (scene) {
      if (!scene) return;
      stack.push(scene);
      safeCall(scene, 'enter', undefined, sceneLabel(scene));
    },

    pop: function () {
      const scene = stack.pop();
      if (scene) safeCall(scene, 'exit', undefined, sceneLabel(scene));
      const top = stack[stack.length - 1];
      if (top) safeCall(top, 'resume', undefined, sceneLabel(top));
      return scene;
    },

    replace: function (scene) {
      const old = stack.pop();
      if (old) safeCall(old, 'exit', undefined, sceneLabel(old));
      this.push(scene);
    },

    setScene: function (scene) {
      while (stack.length) {
        const old = stack.pop();
        safeCall(old, 'exit', undefined, sceneLabel(old));
      }
      this.push(scene);
    },

    remove: function (scene) {
      const i = stack.indexOf(scene);
      if (i < 0) return;
      if (i === stack.length - 1) {
        this.pop();
        return;
      }
      stack.splice(i, 1);
      safeCall(scene, 'exit', undefined, sceneLabel(scene));
    },

    top: function () {
      return stack[stack.length - 1] || null;
    },

    scenes: function () {
      return stack.slice();
    },

    fade: function (cb, duration, color) {
      const dur = duration > 0 ? duration : 0.4;
      fades.push({ phase: 'out', t: 0, dur: dur, cb: cb, color: color || '#000' });
    },

    isFading: function () {
      return !!fade || fades.length > 0;
    },

    shake: function (intensity, duration) {
      const i = intensity > 0 ? intensity : 4;
      const d = duration > 0 ? duration : 0.3;
      if (shakeState.time <= 0 || i >= shakeState.intensity * (shakeState.time / (shakeState.duration || 1))) {
        shakeState = { intensity: i, duration: d, time: d };
      }
    },

    setSpeed: function (s) {
      G.settings.speed = Math.max(1, Math.min(4, Math.floor(s) || 1));
      speedFlash = 1.2;
    },

    setFpsCap: function (cap) {
      G.settings.fpsCap = FPS_CAPS.indexOf(cap) >= 0 ? cap : 60;
      nextFrameTime = now();
    },

    fps: function () {
      return { current: fpsCurrent, avg: fpsAverage, total: fpsTotalTime > 0 ? fpsTotalFrames / fpsTotalTime : 0 };
    },

    error: function (where, err) {
      reportError(where, err);
    }
  };
})();
