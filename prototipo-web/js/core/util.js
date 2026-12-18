(function () {
  const G = window.G = window.G || {};

  const isCjk = function (ch) {
    const c = ch.charCodeAt(0);
    return (c >= 0x3000 && c <= 0x9fff) || (c >= 0xac00 && c <= 0xd7af) || (c >= 0xf900 && c <= 0xfaff) || (c >= 0xff00 && c <= 0xffef);
  };

  const noLineStart = '、。，．・：；？！ー」』）］｝〉》…ぁぃぅぇぉっゃゅょァィゥェォッャュョ,.!?:;)';

  const splitTokens = function (text) {
    const tokens = [];
    let word = '';
    for (const ch of text) {
      if (ch === ' ') {
        if (word) tokens.push(word);
        tokens.push(' ');
        word = '';
      } else if (isCjk(ch)) {
        if (word) tokens.push(word);
        word = '';
        if (tokens.length && noLineStart.indexOf(ch) >= 0 && tokens[tokens.length - 1] !== ' ') {
          tokens[tokens.length - 1] += ch;
        } else {
          tokens.push(ch);
        }
      } else {
        word += ch;
      }
    }
    if (word) tokens.push(word);
    return tokens;
  };

  const breakLong = function (ctx, token, maxWidth) {
    const parts = [];
    let cur = '';
    for (const ch of token) {
      if (cur && ctx.measureText(cur + ch).width > maxWidth) {
        parts.push(cur);
        cur = ch;
      } else {
        cur += ch;
      }
    }
    if (cur) parts.push(cur);
    return parts;
  };

  const wrapParagraph = function (ctx, text, maxWidth) {
    const lines = [];
    let line = '';
    const tokens = splitTokens(text);
    for (const token of tokens) {
      if (token === ' ') {
        if (line) line += ' ';
        continue;
      }
      const test = line + token;
      if (ctx.measureText(test).width <= maxWidth) {
        line = test;
        continue;
      }
      if (line.trim()) lines.push(line.replace(/\s+$/, ''));
      line = '';
      if (ctx.measureText(token).width > maxWidth) {
        const parts = breakLong(ctx, token, maxWidth);
        for (let i = 0; i < parts.length - 1; i++) lines.push(parts[i]);
        line = parts[parts.length - 1] || '';
      } else {
        line = token;
      }
    }
    if (line.trim() || !lines.length) lines.push(line.replace(/\s+$/, ''));
    return lines;
  };

  G.defaultSettings = {
    lang: 'pt',
    fpsCap: 60,
    showFps: false,
    speed: 1,
    textSpeed: 2,
    volume: 0.6,
    screenShake: true
  };

  G.settings = G.settings || JSON.parse(JSON.stringify(G.defaultSettings));

  G.U = {
    clamp: function (v, a, b) {
      return v < a ? a : v > b ? b : v;
    },
    lerp: function (a, b, t) {
      return a + (b - a) * t;
    },
    rand: function (a, b) {
      return Math.floor(Math.random() * (b - a + 1)) + a;
    },
    randf: function (a, b) {
      return Math.random() * (b - a) + a;
    },
    pick: function (arr) {
      if (!arr || !arr.length) return undefined;
      return arr[Math.floor(Math.random() * arr.length)];
    },
    chance: function (p) {
      return Math.random() < p;
    },
    ease: {
      outQuad: function (t) {
        return t * (2 - t);
      },
      inQuad: function (t) {
        return t * t;
      },
      easeInOut: function (t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      },
      outBack: function (t) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      },
      outCubic: function (t) {
        return 1 - Math.pow(1 - t, 3);
      }
    },
    deepCopy: function (o) {
      if (o === undefined) return undefined;
      return JSON.parse(JSON.stringify(o));
    },
    wrapText: function (ctx, text, maxWidth) {
      const str = text === undefined || text === null ? '' : String(text);
      const out = [];
      const paragraphs = str.split('\n');
      for (const p of paragraphs) {
        const lines = wrapParagraph(ctx, p, maxWidth);
        for (const l of lines) out.push(l);
      }
      return out;
    },
    makeCanvas: function (w, h) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.floor(w));
      canvas.height = Math.max(1, Math.floor(h));
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      return { canvas: canvas, ctx: ctx };
    },
    formatTime: function (seconds) {
      const s = Math.max(0, Math.floor(seconds || 0));
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const sec = s % 60;
      const pad = function (n) {
        return n < 10 ? '0' + n : '' + n;
      };
      return h + ':' + pad(m) + ':' + pad(sec);
    }
  };
})();
