(function () {
  const G = window.G = window.G || {};

  const ACTIONS = ['up', 'down', 'left', 'right', 'confirm', 'cancel', 'menu', 'speed', 'pageL', 'pageR'];
  const REPEAT_DELAY = 0.35;
  const REPEAT_RATE = 0.08;

  const KEYMAP = {
    ArrowUp: ['up'],
    KeyW: ['up'],
    ArrowDown: ['down'],
    KeyS: ['down'],
    ArrowLeft: ['left'],
    KeyA: ['left'],
    ArrowRight: ['right'],
    KeyD: ['right'],
    KeyZ: ['confirm'],
    Enter: ['confirm'],
    NumpadEnter: ['confirm'],
    Space: ['confirm'],
    KeyX: ['cancel'],
    Backspace: ['cancel'],
    Escape: ['cancel', 'menu'],
    KeyC: ['menu'],
    Tab: ['speed'],
    KeyQ: ['pageL'],
    KeyE: ['pageR']
  };

  const KEY_FALLBACK = {
    ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight',
    w: 'KeyW', a: 'KeyA', s: 'KeyS', d: 'KeyD', z: 'KeyZ', x: 'KeyX', c: 'KeyC', q: 'KeyQ', e: 'KeyE',
    Enter: 'Enter', ' ': 'Space', Backspace: 'Backspace', Escape: 'Escape', Tab: 'Tab'
  };

  const PREVENT = { Tab: true, Space: true, Backspace: true, ArrowUp: true, ArrowDown: true, ArrowLeft: true, ArrowRight: true };

  const state = {};
  for (const a of ACTIONS) state[a] = { held: 0, pressed: false, released: false, t: 0, next: REPEAT_DELAY, fired: false };

  const keysDown = {};
  let shift = false;
  let anyKey = false;
  let canvasEl = null;

  const codeOf = function (e) {
    if (e.code && (KEYMAP[e.code] || e.code.indexOf('Shift') === 0)) return e.code;
    const k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
    return KEY_FALLBACK[k] || e.code || e.key;
  };

  const onKeyDown = function (e) {
    const code = codeOf(e);
    if (e.key === 'Shift' || (code && code.indexOf('Shift') === 0)) shift = true;
    if (PREVENT[code]) e.preventDefault();
    if (keysDown[code]) return;
    keysDown[code] = true;
    anyKey = true;
    const acts = KEYMAP[code];
    if (!acts) return;
    for (const a of acts) {
      const s = state[a];
      if (s.held === 0) {
        s.pressed = true;
        s.t = 0;
        s.next = REPEAT_DELAY;
      }
      s.held++;
    }
  };

  const onKeyUp = function (e) {
    const code = codeOf(e);
    if (e.key === 'Shift' || (code && code.indexOf('Shift') === 0)) shift = false;
    if (PREVENT[code]) e.preventDefault();
    if (!keysDown[code]) return;
    delete keysDown[code];
    const acts = KEYMAP[code];
    if (!acts) return;
    for (const a of acts) {
      const s = state[a];
      s.held = Math.max(0, s.held - 1);
      if (s.held === 0) s.released = true;
    }
  };

  const releaseAll = function () {
    for (const k in keysDown) delete keysDown[k];
    for (const a of ACTIONS) {
      if (state[a].held) state[a].released = true;
      state[a].held = 0;
    }
    shift = false;
    G.Input.mouse.down = false;
  };

  const toInternal = function (clientX, clientY) {
    if (!canvasEl) return { x: 0, y: 0 };
    const r = canvasEl.getBoundingClientRect();
    const w = r.width || 1;
    const h = r.height || 1;
    return { x: Math.floor((clientX - r.left) * (G.W || 640) / w), y: Math.floor((clientY - r.top) * (G.H || 360) / h) };
  };

  const setMouse = function (clientX, clientY) {
    const p = toInternal(clientX, clientY);
    G.Input.mouse.x = p.x;
    G.Input.mouse.y = p.y;
    G.Input.mouse.moved = true;
  };

  G.Input = {
    ACTIONS: ACTIONS,
    mouse: { x: 0, y: 0, down: false, clicked: false, rightClicked: false, moved: false, wheel: 0 },

    attach: function (canvas) {
      canvasEl = canvas;
      canvas.addEventListener('mousemove', function (e) {
        setMouse(e.clientX, e.clientY);
      });
      canvas.addEventListener('mousedown', function (e) {
        setMouse(e.clientX, e.clientY);
        if (e.button === 2) {
          G.Input.mouse.rightClicked = true;
          return;
        }
        G.Input.mouse.down = true;
        if (canvas.focus) canvas.focus();
      });
      window.addEventListener('mouseup', function (e) {
        if (e.button === 2) return;
        if (G.Input.mouse.down) G.Input.mouse.clicked = true;
        G.Input.mouse.down = false;
      });
      canvas.addEventListener('contextmenu', function (e) {
        e.preventDefault();
      });
      canvas.addEventListener('wheel', function (e) {
        G.Input.mouse.wheel += e.deltaY > 0 ? 1 : e.deltaY < 0 ? -1 : 0;
      }, { passive: true });
      canvas.addEventListener('touchstart', function (e) {
        const t = e.changedTouches[0];
        if (t) setMouse(t.clientX, t.clientY);
        G.Input.mouse.down = true;
        e.preventDefault();
      }, { passive: false });
      canvas.addEventListener('touchmove', function (e) {
        const t = e.changedTouches[0];
        if (t) setMouse(t.clientX, t.clientY);
        e.preventDefault();
      }, { passive: false });
      canvas.addEventListener('touchend', function (e) {
        const t = e.changedTouches[0];
        if (t) setMouse(t.clientX, t.clientY);
        G.Input.mouse.down = false;
        G.Input.mouse.clicked = true;
        e.preventDefault();
      }, { passive: false });
    },

    update: function (dt) {
      for (const a of ACTIONS) {
        const s = state[a];
        if (s.held > 0) {
          s.t += dt;
          if (s.t >= s.next) {
            s.fired = true;
            s.next += REPEAT_RATE;
            if (s.t > s.next) s.next = s.t + REPEAT_RATE;
          }
        }
      }
    },

    down: function (action) {
      const s = state[action];
      return !!(s && s.held > 0);
    },

    pressed: function (action) {
      const s = state[action];
      return !!(s && s.pressed);
    },

    released: function (action) {
      const s = state[action];
      return !!(s && s.released);
    },

    repeat: function (action) {
      const s = state[action];
      return !!(s && (s.pressed || s.fired));
    },

    holdTime: function (action) {
      const s = state[action];
      return s && s.held > 0 ? s.t : 0;
    },

    anyPressed: function () {
      if (anyKey || G.Input.mouse.clicked) return true;
      for (const a of ACTIONS) if (state[a].pressed) return true;
      return false;
    },

    keyDown: function (code) {
      return !!keysDown[code];
    },

    shiftHeld: function () {
      return shift;
    },

    consume: function (action) {
      const s = state[action];
      if (!s) return;
      s.pressed = false;
      s.fired = false;
    },

    clearPressed: function () {
      for (const a of ACTIONS) {
        state[a].pressed = false;
        state[a].fired = false;
      }
      anyKey = false;
      G.Input.mouse.clicked = false;
    },

    endFrame: function () {
      for (const a of ACTIONS) {
        state[a].pressed = false;
        state[a].released = false;
        state[a].fired = false;
      }
      anyKey = false;
      G.Input.mouse.clicked = false;
      G.Input.mouse.rightClicked = false;
      G.Input.mouse.moved = false;
      G.Input.mouse.wheel = 0;
    },

    reset: releaseAll
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', releaseAll);
})();
