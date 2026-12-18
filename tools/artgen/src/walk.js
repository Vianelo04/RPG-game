(function () {
  const G = window.G = window.G || {};
  const A = G.Art = G.Art || {};
  const R = A.Retro;

  const OVERRIDES = {
    aren: { hairStyle: 'hero', scarf: '#c8343f', cape: '#c8343f', outfit: '#3f5f9a', outfit2: '#5a3c2a', hair: '#f6d060', eyes: '#3c9cff', belt: '#6b4428' },
    lyra: { dress: true, scarf: null },
    lyra_ash: { dress: true },
    edda: { dress: true, apron: true },
    ivone: { dress: true, apron: true },
    rosa: { dress: true, apron: true },
    aldea: { dress: true },
    zeferina: { dress: true, robe: true },
    mira: { robe: true },
    caelum: { robe: true },
    caelum_herald: { robe: true, cape: '#2a2433' },
    eco: { robe: true },
    vulto: { robe: true },
    varrick: { cape: '#6a0d12', armor: true },
    guarda: { armor: true },
    hakon: { cape: '#7a6a58' },
    kael: { scarf: null },
    brann: { armor: true }
  };
  A.lookOverrides = OVERRIDES;

  A.walkLook = function (id, look) {
    const L = Object.assign({ skin: '#f1c9a5', hair: '#6a4a2a', hairStyle: 'short', eyes: '#3a2a1a', outfit: '#4f6a8f', outfit2: '#6b4a2b', accent: '#ffb347', build: 'medium', extra: [] }, look || {});
    L.extra = (L.extra || []).slice();
    const o = OVERRIDES[id] || {};
    Object.keys(o).forEach(function (k) { L[k] = o[k]; });
    L.id = id;
    return L;
  };

  function pal(L) {
    const skin = L.skin;
    const hair = L.hair;
    const eye = L.eyes;
    const out = L.outfit;
    const o2 = L.outfit2;
    const acc = L.accent;
    const lum = A.lum(eye);
    const p = {
      S: skin, s: R.dark(skin, 0.13), t: R.dark(skin, 0.24),
      H: hair, h: R.dark(hair, 0.17), L: R.light(hair, 0.16), M: R.light(hair, 0.28),
      K: A.mix(eye, '#120a1e', 0.72), E: lum < 0.25 ? R.light(eye, 0.12) : eye, W: '#fbf7ff',
      C: out, c: R.dark(out, 0.14), X: R.light(out, 0.1), x: R.dark(out, 0.26),
      D: o2, d: R.dark(o2, 0.14),
      P: A.mix(o2, '#2a2238', 0.3), p: R.dark(A.mix(o2, '#2a2238', 0.3), 0.12),
      B: A.mix(o2, '#20141a', 0.6), b: R.dark(A.mix(o2, '#20141a', 0.6), 0.1),
      A: acc, a: R.dark(acc, 0.15), Y: '#ffd66b', y: '#c98f2e',
      F: L.scarf || acc, f: R.dark(L.scarf || acc, 0.16),
      V: L.cape || L.scarf || acc, v: R.dark(L.cape || L.scarf || acc, 0.15),
      G: '#b8c0d8', g: '#7a809a', O: '#f2f2f2', Q: '#ff8fa0', Z: L.belt || R.dark(o2, 0.22)
    };
    if (L.hairStyle === 'hood') {
      p.H = o2; p.h = R.dark(o2, 0.15); p.L = R.light(o2, 0.12); p.M = R.light(o2, 0.2);
    }
    return p;
  }

  const HEAD = {
    down: [
      '................',
      '................',
      '................',
      '.....SSSSSS.....',
      '....SSSSSSSS....',
      '...SSSSSSSSSS...',
      '...SSSSSSSSSS...',
      '..sSSSSSSSSSSs..',
      '..sSSSSSSSSSSs..',
      '...sSSSSSSSSs...',
      '....ssSSSSss....',
      '......tsst......'
    ],
    up: [
      '................',
      '................',
      '................',
      '.....SSSSSS.....',
      '....SSSSSSSS....',
      '...SSSSSSSSSS...',
      '...SSSSSSSSSS...',
      '..sSSSSSSSSSSs..',
      '..sSSSSSSSSSSs..',
      '...sSSSSSSSSs...',
      '....ssssssss....',
      '......tttt......'
    ],
    side: [
      '................',
      '................',
      '................',
      '.....SSSSSS.....',
      '....SSSSSSSS....',
      '....SSSSSSSSS...',
      '....SSSSSSSSS...',
      '....SSSsSSSSSS..',
      '....SSSsSSSSS...',
      '....sSSSSSSSS...',
      '.....ssSSSSs....',
      '......tst.......'
    ]
  };

  const HAIR = {
    short: {
      down: [
        '................',
        '................',
        '.....HHHHHH.....',
        '....HLLHHHHH....',
        '...HLLHHHHHHH...',
        '...HHHHHHHHHHH..',
        '...HHhHHHHhHhH..',
        '...Hh......hH...',
        '................'
      ],
      up: [
        '................',
        '................',
        '.....HHHHHH.....',
        '....HHLLHHHH....',
        '...HHLHHHHHHH...',
        '...HHHHHHHHHH...',
        '...HHHHHHHHHH...',
        '...HHHHHHHHHH...',
        '...hHHHHHHHHh...',
        '....hhHHHHhh....'
      ],
      side: [
        '................',
        '................',
        '.....HHHHHH.....',
        '....HLLLHHHH....',
        '...HHLHHHHHHH...',
        '...HHHHHHHHHHH..',
        '...HHHHHhHHHh...',
        '...HHHH.........',
        '...hHHh.........',
        '....hh..........'
      ]
    },
    hero: {
      down: [
        '.......H........',
        '....HH.HH.HH....',
        '...HLLHHHHHHH...',
        '..HLMLHHHHHHHH..',
        '..HLLHHHHHHHhHH.',
        '.HHHHHHHHHHHhHH.',
        '.HHhHHHHhHHHHhH.',
        '..Hh...HHh..hH..',
        '..h.....h....h..'
      ],
      up: [
        '.......H........',
        '....HH.HH.HH....',
        '...HHHLLHHHHH...',
        '..HHHLMLHHHHHH..',
        '..HHHHLHHHHHhHH.',
        '.HHHHHHHHHHHhHH.',
        '.HhHHHHHHHHHHhH.',
        '..HHHHHHHHHHHH..',
        '..hHHhHHHhHHHh..',
        '...h..hh..h.h...'
      ],
      side: [
        '.....H..........',
        '....HHHH.H......',
        '...HHLLHHHHH....',
        '..HHLMLLHHHHH...',
        '.HHHLLHHHHHHHH..',
        '.HHHHHHHHHHHHHH.',
        '..HHHHHhHHHHhH..',
        '..HHHH....h.....',
        '..hHHh..........',
        '...hh...........'
      ]
    },
    spiky: {
      down: [
        '.....H..H.......',
        '...H.HHHHH.H....',
        '...HHLLHHHHHH...',
        '..HHLHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '...HhHhHHhHhH...',
        '...h........h...'
      ],
      up: [
        '.....H..H.......',
        '...H.HHHHH.H....',
        '...HHHLLHHHHH...',
        '..HHHLHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '...HHHHHHHHHH...',
        '...HHHHHHHHHH...',
        '...hHhHHhHHhh...',
        '....h..hh..h....'
      ],
      side: [
        '......H.H.......',
        '....H.HHHHH.....',
        '...HHLLHHHHH....',
        '..HHHLHHHHHHH...',
        '..HHHHHHHHHHHH..',
        '...HHHHHHHHHH...',
        '..HHHHHhHhHh....',
        '...HHHH.........',
        '..hHHh..........',
        '...h............'
      ]
    },
    bob: {
      down: [
        '................',
        '................',
        '.....HHHHHH.....',
        '....HLLHHHHH....',
        '...HLLHHHHHHH...',
        '..HHHHHHHHHHHH..',
        '..HHhhHHHHhhHH..',
        '..HH........HH..',
        '..HH........HH..',
        '..hH........Hh..',
        '..hh........hh..'
      ],
      up: [
        '................',
        '................',
        '.....HHHHHH.....',
        '....HHLLHHHH....',
        '...HHLHHHHHHH...',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..hHHHHHHHHHHh..',
        '..hhhhhhhhhhhh..'
      ],
      side: [
        '................',
        '................',
        '.....HHHHHH.....',
        '....HLLLHHHH....',
        '...HHLHHHHHHH...',
        '..HHHHHHHHHHHH..',
        '..HHHHHHhHHHh...',
        '..HHHHH.........',
        '..HHHHH.........',
        '..hHHHh.........',
        '..hhhh..........'
      ]
    },
    long: {
      down: [
        '................',
        '................',
        '.....HHHHHH.....',
        '....HLLHHHHH....',
        '...HLLHHHHHHH...',
        '..HHHHHHHHHHHH..',
        '..HHHhHHHHhHHH..',
        '..HH........HH..',
        '..HH........HH..',
        '..HH........HH..',
        '..HH........HH..',
        '..Hh........hH..',
        '..hh........hh..',
        '..h..........h..'
      ],
      up: [
        '................',
        '................',
        '.....HHHHHH.....',
        '....HHLLHHHH....',
        '...HHLHHHHHHH...',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..hHHHHHHHHHHh..',
        '...hHHHHHHHHh...',
        '....hhhhhhhh....',
        '................'
      ],
      side: [
        '................',
        '................',
        '.....HHHHHH.....',
        '....HLLLHHHH....',
        '...HHLHHHHHHH...',
        '..HHHHHHHHHHHH..',
        '..HHHHHHhHHHh...',
        '..HHHHH.........',
        '..HHHHH.........',
        '..HHHHH.........',
        '..HHHHH.........',
        '..HHHHh.........',
        '..hHHh..........',
        '..hhh...........',
        '..h.............'
      ]
    },
    hood: {
      down: [
        '................',
        '.....HHHHHH.....',
        '....HHLLHHHH....',
        '...HHLHHHHHHH...',
        '..HHLHHHHHHHHH..',
        '..HHHhhhhhhHHH..',
        '..HHh......hHH..',
        '..HH........HH..',
        '..HH........HH..',
        '..hH........Hh..',
        '..hhH......Hhh..',
        '...hhH....Hhh...'
      ],
      up: [
        '................',
        '.....HHHHHH.....',
        '....HHLLHHHH....',
        '...HHLHHHHHHH...',
        '..HHLHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..HHHHHHHHHHHH..',
        '..hHHHHHHHHHHh..',
        '...hhhhhhhhhh...'
      ],
      side: [
        '................',
        '.....HHHHHH.....',
        '....HHLLHHHH....',
        '...HHLHHHHHHH...',
        '..HHLHHHHHHHHH..',
        '..HHHHHHhhhhh...',
        '..HHHHHHh.......',
        '..HHHHHH........',
        '..HHHHHH........',
        '..hHHHHh........',
        '..hhHHh.........',
        '...hhh..........'
      ]
    },
    mohawk: {
      down: [
        '................',
        '......HHHH......',
        '......HLHH......',
        '......HLHH......',
        '......HHHH......',
        '......HHHh......',
        '................'
      ],
      up: [
        '................',
        '......HHHH......',
        '......HHLH......',
        '......HHLH......',
        '......HHHH......',
        '......HHHH......',
        '......HHHH......',
        '......hHHh......',
        '.......hh.......'
      ],
      side: [
        '................',
        '....HHHHHH......',
        '...HHLLLHHH.....',
        '....HHHHHHH.....',
        '.....hhh........',
        '................'
      ]
    },
    bald: { down: [], up: [], side: [] }
  };
  HAIR.messy = {
    down: [
      '................',
      '.....H.HH.H.....',
      '....HHHHHHHH....',
      '...HLLHHHHHHH...',
      '..HLLHHHHHHHHH..',
      '..HHHHHHHHHHHH..',
      '..HHhHHhHHHhHH..',
      '...h.h....h..h..'
    ],
    up: HAIR.short.up.map(function (r, i) { return i === 1 ? '.....H.HH.H.....' : r; }),
    side: HAIR.short.side.map(function (r, i) { return i === 1 ? '....H.HH.H......' : r; })
  };
  HAIR.ponytail = {
    down: HAIR.short.down,
    up: HAIR.short.up.concat([
      '......hHHh......',
      '.......HH.......',
      '.......Hh.......',
      '.......h........'
    ]),
    side: [
      '................',
      '................',
      '.....HHHHHH.....',
      '....HLLLHHHH....',
      '...HHLHHHHHHH...',
      '.HHHHHHHHHHHHH..',
      'HHhHHHHHhHHHh...',
      'HH.HHHH.........',
      'Hh.hHHh.........',
      'h...hh..........'
    ]
  };
  HAIR.braid = {
    down: HAIR.bob.down.slice(0, 8).concat([
      '..HH............',
      '..Hh............',
      '..hH............',
      '..Hh............',
      '..hH............',
      '...h............'
    ]),
    up: HAIR.short.up.concat([
      '......hHHh......',
      '.......Hh.......',
      '.......hH.......',
      '.......Hh.......',
      '.......h........'
    ]),
    side: HAIR.bob.side.slice(0, 10).concat(['..hHh...........', '..Hh............', '..h.............'])
  };

  const BODY = {
    down: {
      torso: [
        '....fFFFFFFf....',
        '...cCXCCCCFFc...',
        '...cCXCCCCfFc...',
        '...cCCCCCCCfc...',
        '...cCCCCCCCCc...',
        '....ZZZYZZZZ....'
      ],
      legs: [
        '....PPPPPPPP....',
        '....PPPppPPP....',
        '....PPp..pPP....',
        '....BBb..bBB....',
        '....bBb..bBb....'
      ]
    },
    up: {
      torso: [
        '....xFFFFFFx....',
        '...cCFFFFFFCc...',
        '...cCCCCCCCCc...',
        '...cCCCCCCCCc...',
        '...cCCCCCCCCc...',
        '....ZZZZZZZZ....'
      ],
      legs: [
        '....PPPPPPPP....',
        '....PPPppPPP....',
        '....PPp..pPP....',
        '....BBb..bBB....',
        '....bBb..bBb....'
      ]
    },
    side: {
      torso: [
        '.....xCFFFx.....',
        '.....cCCFFf.....',
        '.....cCCCCC.....',
        '.....cCXCCC.....',
        '.....cCXCCC.....',
        '.....ZZZZZZ.....'
      ]
    }
  };

  const SIDE_LEGS = [
    [
      '......PPPP......',
      '......PPpP......',
      '......PPpP......',
      '......BBbB......',
      '......BBBBB.....'
    ],
    [
      '.....PPPPP......',
      '....pPP.PPP.....',
      '....pP...PP.....',
      '...bB....BB.....',
      '...bb....BBBB...'
    ],
    null,
    [
      '.....PPPPP......',
      '.....PPpPPP.....',
      '.....pP..PP.....',
      '....bBb..BBB....',
      '.........BBBB...'
    ]
  ];
  SIDE_LEGS[2] = SIDE_LEGS[0];

  function legsDown(frame) {
    const base = BODY.down.legs.slice();
    if (frame === 1) {
      return [
        '....PPPPPPPP....',
        '....PPPppPPP....',
        '....PPp..pPP....',
        '....BBb..bBB....',
        '.........bBb....'
      ];
    }
    if (frame === 3) {
      return [
        '....PPPPPPPP....',
        '....PPPppPPP....',
        '....PPp..pPP....',
        '....BBb..bBB....',
        '....bBb.........'
      ];
    }
    return base;
  }

  function stampExtrasDown(b, L, p, dy, dir) {
    const ex = L.extra || [];
    const has = function (x) { return ex.indexOf(x) >= 0; };
    if (dir === 'down') {
      if (has('beard')) {
        b.stamp(['...h........h...', '...hH......Hh...', '....HHHssHHH....', '.....hHHHHh.....'], p, 0, 8 + dy);
      }
      if (has('glasses')) {
        b.set(4, 7 + dy, p.g); b.set(4, 8 + dy, p.g); b.set(11, 7 + dy, p.g); b.set(11, 8 + dy, p.g);
        b.set(7, 7 + dy, p.g); b.set(8, 7 + dy, p.g); b.set(6, 8 + dy, '#e8f0ff'); b.set(9, 8 + dy, '#e8f0ff');
      }
      if (has('mask')) {
        b.stamp(['...DDDDDDDDDD...', '...dDDDDDDDDd...', '....ddDDDDdd....'], p, 0, 9 + dy);
      }
      if (has('eyepatch')) {
        b.set(10, 7 + dy, '#1a1418'); b.set(10, 8 + dy, '#1a1418'); b.set(9, 6 + dy, '#1a1418'); b.set(11, 6 + dy, '#1a1418');
      }
      if (has('freckles')) { b.set(4, 9 + dy, p.t); b.set(11, 9 + dy, p.t); }
      if (has('scar')) { b.set(11, 8 + dy, '#c87070'); b.set(12, 9 + dy, '#c87070'); }
    }
    if (dir === 'side') {
      if (has('beard')) b.stamp(['........h.......', '........HHsHH...', '.........hHHh...'], p, 0, 8 + dy);
      if (has('glasses')) { b.set(10, 7 + dy, p.g); b.set(10, 8 + dy, p.g); b.hline(8, 9, 7 + dy, p.g); }
      if (has('mask')) b.stamp(['........DDDDDD..', '........dDDDDd..', '.........dddd...'], p, 0, 9 + dy);
      if (has('eyepatch')) { b.set(11, 7 + dy, '#1a1418'); b.set(11, 8 + dy, '#1a1418'); b.line(8, 5 + dy, 11, 6 + dy, '#1a1418'); }
    }
    if (has('hat')) {
      if (dir === 'side') b.stamp(['....DDDDDD......', '...DDDDDDDD.....', '..ddDDDDDDddd...'.slice(0, 16)], p, 0, 1 + dy);
      else b.stamp(['.....DDDDDD.....', '....DDAAAADD....', '..dDDDDDDDDDDd..', '..ddddddddddddd.'.slice(0, 16)], p, 0, 0 + dy);
    }
    if (has('crown')) b.stamp(['....Y.Y.Y.Y.....', '....YYYYYYY.....'], p, dir === 'side' ? 0 : 1, 0 + dy);
    if (has('horns')) {
      b.stamp(['.O..........O...', '.OO........OO...', '..OO......OO....'], p, 1, 0 + dy);
    }
    if (has('ears')) {
      b.stamp(['..H........H....', '..HH......HH....', '..HQH....HQH....'], p, 1, 0 + dy);
    }
    if (has('earring') && dir === 'down') { b.set(2, 9 + dy, p.Y); b.set(13, 9 + dy, p.Y); }
    if (has('earring') && dir === 'side') b.set(7, 9 + dy, p.Y);
  }

  function faceDown(b, L, p, dy) {
    b.set(5, 7 + dy, p.K); b.set(6, 7 + dy, p.K); b.set(9, 7 + dy, p.K); b.set(10, 7 + dy, p.K);
    b.set(5, 8 + dy, p.E); b.set(6, 8 + dy, p.W); b.set(9, 8 + dy, p.W); b.set(10, 8 + dy, p.E);
    b.set(7, 10 + dy, p.t); b.set(8, 10 + dy, p.t);
    if (L.build === 'old') { b.set(4, 9 + dy, p.s); b.set(11, 9 + dy, p.s); }
  }

  function faceSide(b, L, p, dy) {
    b.set(11, 7 + dy, p.K); b.set(11, 8 + dy, p.E);
    b.set(12, 7 + dy, p.K); b.set(12, 8 + dy, p.W);
    b.set(12, 10 + dy, p.s);
  }

  function hairFor(L) { return HAIR[L.hairStyle] || HAIR.short; }

  function drawWalk(L, dir, frame) {
    const p = pal(L);
    const b = R.buf(16, 24);
    const view = dir === 'left' || dir === 'right' ? 'side' : dir;
    const step = frame === 1 || frame === 3;
    const dy = step ? 0 : 0;
    const small = L.build === 'small';
    const bodyY = small ? 13 : 12;
    const hy = (small ? 1 : 0) + (step ? 1 : 0) * 0;
    const H = hairFor(L);
    const hairRows = H[view] || [];

    const capeUp = function () {
      if (!(view === 'up' && L.cape)) return;
      b.stamp(['...vVVVVVVVVv...', '...vVVVVVVVVv...', '...vVVVVVVVVv...', '...vVVVVVVVVv...', '...vVVVVVVVVv...', '...vVvVVVvVVv...', '....v.vV.v.v....'], p, 0, bodyY + 1);
    };
    if (view === 'side' && L.cape) {
      b.stamp(['....VV..........', '...vVV..........', '...vVV..........', '..vVVV..........', '..vVV...........', '..v.v...........'], p, 0, bodyY + 1);
    }
    if (view === 'side' && L.hairStyle === 'hero' && !L.cape) {
      b.stamp(['....FF..........', '..fFF...........', '.fF.............'], p, 0, bodyY + 1);
    }

    let legs;
    if (view === 'side') legs = SIDE_LEGS[frame];
    else legs = legsDown(frame);
    const legY = bodyY + 6;
    if (L.dress || L.robe) {
      const sk = L.robe ? ['....CCCCCCCC....', '...cCCCCCCCCc...', '...cCCCCCCCCc...', '..cCCCCCCCCCCc..', '..ccCCCCCCCCcc..'] : ['....DDDDDDDD....', '...dDDDDDDDDd...', '...dDDDDDDDDd...', '..dDDDDDDDDDDd..', '..ddddddddddd...'];
      const shoe = view === 'side' ? (step ? ['.....BB..BB.....'] : ['.......BBB......']) : (frame === 1 ? ['.....BB...BB....'.replace('.....BB', '.....BB')] : frame === 3 ? ['....BB...BB.....'] : ['.....BB..BB.....']);
      if (view === 'side') b.stamp(sk.map(function (r) { return r.replace(/^\.\./, '..').slice(0, 16); }).slice(0, 4).concat(['...dDDDDDDDd....'.replace(/D/g, L.robe ? 'C' : 'D').replace(/d/g, L.robe ? 'c' : 'd')]), p, 0, legY - 1);
      else b.stamp(sk, p, 0, legY - 1);
      b.stamp(shoe, p, 0, 23);
      if (L.apron && view !== 'up') b.stamp(view === 'side' ? ['..........OO....', '..........OO....', '.........OOO....'] : ['.....OOOOOO.....', '.....OOOOOO.....', '.....OOOOOO.....', '....OOOOOOOO....'], p, 0, legY - 1);
    } else {
      b.stamp(legs, p, 0, legY - 1 + (view === 'side' ? 0 : 0));
    }

    const torso = BODY[view].torso.slice();
    b.stamp(torso, p, 0, bodyY);
    capeUp();
    if (L.build === 'broad' && view !== 'side') {
      b.stamp(['..xc........cx..', '..cC........Cc..', '..cC........Cc..', '...c........c...'], p, 0, bodyY);
    }
    if (L.armor && view !== 'up') {
      b.stamp(view === 'side' ? ['.....GGGG.......', '.....gGGG.......'] : ['...GG......GG...', '...gG......Gg...'], p, 0, bodyY);
    }
    if (!L.scarf && L.hairStyle !== 'hero') {
      const col = view === 'up' ? p.C : p.C;
      for (let x = 0; x < 16; x++) {
        if (b.get(x, bodyY) === p.F) b.set(x, bodyY, col);
        if (b.get(x, bodyY + 1) === p.F || b.get(x, bodyY + 1) === p.f) b.set(x, bodyY + 1, x === 7 || x === 8 ? p.A : col);
        if (b.get(x, bodyY + 2) === p.F || b.get(x, bodyY + 2) === p.f) b.set(x, bodyY + 2, col);
      }
      if (view === 'down') { b.set(7, bodyY, p.S); b.set(8, bodyY, p.S); b.set(7, bodyY + 1, p.s); b.set(8, bodyY + 1, p.s); }
    }

    if (view === 'down' || view === 'up') {
      const la = frame === 1 ? -1 : frame === 3 ? 1 : 0;
      const armL = ['c', 'c', 'c', 'S'];
      const armR = ['c', 'c', 'c', 'S'];
      for (let i = 0; i < 4; i++) {
        const yl = bodyY + 1 + i + (la > 0 ? -1 : 0);
        const yr = bodyY + 1 + i + (la < 0 ? -1 : 0);
        b.set(L.build === 'broad' ? 2 : 3, yl, p[armL[i]] || p.c);
        b.set(L.build === 'broad' ? 13 : 12, yr, p[armR[i]] || p.c);
      }
    } else {
      const sw = frame === 1 ? 1 : frame === 3 ? -1 : 0;
      b.set(7, bodyY + 2, p.c);
      b.set(7 + sw, bodyY + 3, p.c);
      b.set(7 + sw, bodyY + 4, p.c);
      b.set(7 + sw * 2, bodyY + 5, p.S);
    }

    const headOff = hy;
    b.stamp(HEAD[view], p, 0, headOff);
    if (view === 'down') faceDown(b, L, p, headOff);
    if (view === 'side') faceSide(b, L, p, headOff);
    if (L.hairStyle === 'bald') {
      if (view !== 'side') { b.set(5, 4 + headOff, p.X ? R.light(L.skin, 0.12) : p.S); b.set(6, 4 + headOff, R.light(L.skin, 0.12)); }
      else b.set(6, 4 + headOff, R.light(L.skin, 0.12));
    }
    b.stamp(hairRows, p, 0, headOff);
    stampExtrasDown(b, L, p, headOff, view);

    b.outline(function (n) { return A.mix('#140c22', n, 0.18); });
    let out = b;
    if (dir === 'left') out = b.flipX();
    if (step) {
      const shift = R.buf(16, 24);
      for (let y = 0; y < 24; y++) for (let x = 0; x < 16; x++) {
        const v = out.get(x, y);
        if (!v) continue;
        if (y < legY - 1) shift.set(x, y + 1, v); else if (!shift.get(x, y)) shift.set(x, y, v);
      }
      for (let y = 0; y < 24; y++) for (let x = 0; x < 16; x++) if (out.get(x, y) && y >= legY - 1 && !shift.get(x, y)) shift.set(x, y, out.get(x, y));
      out = shift;
    }
    return out.toCanvas();
  }

  A.walkPal = pal;
  A.walkFrame = function (id, look, dir, frame) {
    const L = A.walkLook(id, look);
    return drawWalk(L, dir, frame);
  };
})();
