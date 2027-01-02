const N = 128;
const hx = (q) => { const c = q.length === 4 ? '#' + [...q.slice(1)].map((k) => k + k).join('') : q; return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); };
const mix = (a, b, t) => '#' + hx(a).map((v, i) => Math.max(0, Math.min(255, Math.round(v + (hx(b)[i] - v) * t))).toString(16).padStart(2, '0')).join('');
const WINE = '#2a1024';

const PAL = {
  steel: ['#1e2038', '#343c5c', '#52648a', '#7890b0', '#a2b8ce', '#cfe0ea', '#ffffff'],
  iron: ['#1e1c2c', '#38384c', '#56586c', '#787c90', '#9ea4b4', '#c8ced8', '#f4f8fa'],
  gold: ['#4a1c20', '#843c20', '#b8682a', '#e09434', '#f6c050', '#ffe48c', '#fffbe0'],
  blue: ['#141640', '#1e2c70', '#2848a4', '#3a70cc', '#5c9ce8', '#98ccf8', '#e8faff'],
  violet: ['#1c1038', '#341e60', '#50308c', '#7048b4', '#946cd4', '#bc9cf0', '#ece0ff'],
  indigo: ['#12102e', '#201e52', '#322f7c', '#4844a4', '#6462c6', '#8c8ce4', '#c8ccfc'],
  red: ['#2e0618', '#5e0c20', '#981a2a', '#cc3034', '#ee5c48', '#ff9c78', '#ffe8d4'],
  ice: ['#1c2c50', '#34547c', '#5686a8', '#84b4cc', '#b0d8e4', '#d8f2f4', '#ffffff'],
  bone: ['#3c2428', '#6c4838', '#9c7454', '#c8a47c', '#e6ccA0'.toLowerCase(), '#f8eac8', '#fffcf0'],
  leather: ['#28121a', '#482420', '#6c3a28', '#905434', '#b47446', '#d49c68', '#f0c898'],
  wood: ['#2c161a', '#4c2a22', '#6e422c', '#925e3a', '#b67e4c', '#d6a468', '#f2cc94'],
  feather: ['#3c1a1c', '#6c3020', '#a04e26', '#cc7830', '#eca444', '#fcd070', '#fff4bc'],
  white: ['#3a3458', '#64648c', '#9498b8', '#bcc4d8', '#dce4ee', '#f2f8fa', '#ffffff'],
  amber: ['#5a1c10', '#983c10', '#d0660e', '#f4981c', '#ffc43c', '#ffe880', '#fffde0'],
  glass: ['#28305a', '#46608c', '#7094b8', '#9cc0d8', '#c4e0ee', '#e8f8fc', '#ffffff'],
  dark: ['#0e0a1c', '#1a1430', '#282044', '#3c305c', '#564878', '#786a98', '#a89cc4']
};
const TIER = {
  common: ['#70748c', '#606480', '#525570', '#454860', '#3a3c52', '#303245'],
  rare: ['#5c7ca4', '#4c6890', '#3f567a', '#344764', '#2b3a54', '#232f46'],
  superrare: ['#8468a4', '#6e558c', '#5b4676', '#4a3962', '#3c2e50', '#302542'],
  legendary: ['#a07c58', '#846250', '#6a4e48', '#563e42', '#45323a', '#372832'],
  divine: ['#6cb0b8', '#54929e', '#437886', '#356070', '#2a4c5e', '#223c4e']
};

const hash = (x, y, s = 0) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
const noise = (x, y, s = 0) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) + (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b;
};

function curve(pts, closed = true, n = 8) {
  const out = [], m = pts.length, at = (i) => (closed ? pts[(i + m) % m] : pts[Math.max(0, Math.min(m - 1, i))]);
  for (let i = 0; i < (closed ? m : m - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    if (b[2]) { out.push([b[0], b[1]]); if (c[2]) continue; }
    const pa = b[2] ? b : a, pd = c[2] ? c : d;
    for (let k = b[2] ? 1 : 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - pa[q]) * t + (2 * pa[q] - 5 * b[q] + 4 * c[q] - pd[q]) * t2 + (3 * b[q] - pa[q] - 3 * c[q] + pd[q]) * t3)));
    }
  }
  if (!closed) out.push(pts[m - 1].slice(0, 2));
  return out;
}
const circle = (x, y, rx, ry = rx, n = 48) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 2 * Math.PI) * rx, y + Math.sin(i / n * 2 * Math.PI) * ry]);
const flip = (p, c = 64) => p.map(([x, y, k]) => [2 * c - x, y, k]).reverse();
const both = (half, c = 64) => [...half, ...half.slice().reverse().filter(([x]) => x !== c).map(([x, y, k]) => [2 * c - x, y, k])];

const L = [-0.52, -0.62, 0.59];
const dome = (r) => (d) => { const t = 1 - Math.min(1, d / r); return r * Math.sqrt(1 - t * t); };
const bevel = (w, k = 1) => (d) => Math.min(d, w) * k;

const opts = { sparks: true };

function forge() {
  const g = Array.from({ length: N }, () => Array(N).fill(null));
  const own = Array.from({ length: N }, () => Array(N).fill(0));
  g.own = own;
  let id = 0;

  function back(tier, o = {}) {
    const c = TIER[tier];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const d = Math.hypot(x - 63.5, y - 63.5) * (1 + (o.rays ? 0.1 * Math.cos(Math.atan2(y - 63.5, x - 63.5) * o.rays) : 0));
      g[y][x] = c[Math.min(5, Math.max(0, Math.floor((d - 14) / 13)))];
    }
  }

  function field(poly, x, y) {
    let inside = false, best = 1e9, n = poly.length;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const [x0, y0] = poly[j], [x1, y1] = poly[i];
      if ((y1 > y) !== (y0 > y) && x < (x0 - x1) * (y - y1) / (y0 - y1) + x1) inside = !inside;
      const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
      const q = Math.hypot(x - x0 - dx * t, y - y0 - dy * t);
      if (q < best) best = q;
    }
    return inside ? best : -best;
  }

  function add(src, o) {
    id++;
    const pal = o.pal, P = o.ink === undefined ? WINE : o.ink;
    const D = Array.from({ length: N + 2 }, () => new Float32Array(N + 2).fill(-9));
    const T = o.line ? Array.from({ length: N + 2 }, () => new Float32Array(N + 2)) : null;
    const S = o.line ? Array.from({ length: N + 2 }, () => new Float32Array(N + 2)) : null;
    let x0 = N, x1 = 0, y0 = N, y1 = 0;
    const M = o.mask;
    if (M) {
      const far = 99;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) D[y + 1][x + 1] = M[y][x] ? far : 0;
      for (let y = 1; y <= N; y++) for (let x = 1; x <= N; x++) D[y][x] = Math.min(D[y][x], Math.max(0, D[y - 1][x]) + 1, Math.max(0, D[y][x - 1]) + 1, Math.max(0, D[y - 1][x - 1]) + 1.41, Math.max(0, D[y - 1][x + 1]) + 1.41);
      for (let y = N; y >= 1; y--) for (let x = N; x >= 1; x--) D[y][x] = Math.min(D[y][x], Math.max(0, D[y + 1][x]) + 1, Math.max(0, D[y][x + 1]) + 1, Math.max(0, D[y + 1][x + 1]) + 1.41, Math.max(0, D[y + 1][x - 1]) + 1.41);
    }
    for (const [x, y] of src) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const pad = (o.line ? 16 : 3);
    for (let j = Math.max(0, Math.floor(y0 - pad)); j < Math.min(N + 2, y1 + pad); j++) for (let i = Math.max(0, Math.floor(x0 - pad)); i < Math.min(N + 2, x1 + pad); i++) {
      const x = i - 0.5, y = j - 0.5;
      if (!o.line) { D[j][i] = field(src, x, y) - (o.inset || 0); continue; }
      let best = 1e9, bt = 0, bs = 0, n = src.length;
      for (let k = 1; k < n; k++) {
        const [ax, ay] = src[k - 1], [bx, by] = src[k], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)), q = Math.hypot(x - ax - dx * t, y - ay - dy * t);
        if (q < best) { best = q; bt = (k - 1 + t) / (n - 1); bs = dx * (y - ay) - dy * (x - ax) < 0 ? -q : q; }
      }
      const w = typeof o.line === 'function' ? o.line(bt) : o.line;
      D[j][i] = w - best; T[j][i] = bt; S[j][i] = bs;
    }
    let top = 0;
    for (const q of D) for (const v of q) if (v > top) top = v;
    const h = o.h ? o.h : dome(8);
    const H = D.map((r, j) => r.map((d, i) => (d > 0 ? h(d, i - 1, j - 1, top) + (o.tex ? o.tex(i - 1, j - 1, d, T && T[j][i], S && S[j][i], top) : 0) : 0)));
    const cut = o.clip, ok = (i, j) => D[j][i] > 0 && (!cut || cut(i - 1, j - 1));
    const out = Array.from({ length: N }, () => Array(N).fill(null));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = x + 1, j = y + 1;
      if (!ok(i, j)) continue;
      const z = (a, b) => (D[b] && D[b][a] > 0 ? H[b][a] : 0);
      const gx = (z(i + 1, j) - z(i - 1, j)) / 2, gy = (z(i, j + 1) - z(i, j - 1)) / 2, m = Math.hypot(gx, gy, 1);
      const nl = (-gx * L[0] - gy * L[1] + L[2]) / m;
      let v = (o.base === undefined ? 3 : o.base) + (nl - L[2]) * (o.gain || 4.2);
      if (o.spec) { const r = (2 * nl / m) - L[2]; if (nl > 0) v += Math.pow(Math.max(0, r), 10) * o.spec; }
      if (o.shade) v += o.shade(x, y, D[j][i], T && T[j][i], S && S[j][i], top);
      out[y][x] = Math.max(0, Math.min(6, Math.round(v)));
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const c = out[y][x];
      if (c === null || o.raw) continue;
      const q = [out[y][x - 1], out[y][x + 1], out[y - 1][x], out[y + 1][x]].filter((k) => k !== null);
      if (q.length > 2 && !q.includes(c)) out[y][x] = q.sort((a, b) => Math.abs(a - c) - Math.abs(b - c))[0];
    }
    if (o.drop !== 0) {
      const s = o.drop || 2;
      for (let y = N - 1; y >= 0; y--) for (let x = N - 1; x >= 0; x--) {
        const c = out[y - s] && out[y - s][x - Math.ceil(s / 2)];
        if (c !== undefined && c !== null && out[y][x] === null && own[y][x] && g[y][x]) g[y][x] = mix(g[y][x], '#1a0c28', 0.38);
      }
    }
    const put = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (out[y][x] !== null) {
        const p = o.paint && o.paint(x, y, D[y + 1][x + 1], out[y][x], T && T[y + 1][x + 1], S && S[y + 1][x + 1]);
        const c = p || pal[out[y][x]];
        g[y][x] = o.alpha ? mix(g[y][x], c, typeof o.alpha === 'function' ? o.alpha(x, y, D[y + 1][x + 1]) : o.alpha) : c;
        own[y][x] = id;
      } else if (P && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => out[y + b] && out[y + b][x + a] !== undefined && out[y + b][x + a] !== null)) put.push([x, y]);
    }
    for (const [x, y] of put) if (!cut || o.rim || cut(x, y)) { g[y][x] = P; own[y][x] = own[y][x] || id; }
  }

  const dot = (x, y, c) => { if (g[y] && g[y][x]) g[y][x] = c; };
  function spark(x, y, r, c = '#ffffff', c2) {
    if (!opts.sparks) return;
    for (let i = -r; i <= r; i++) { const q = Math.abs(i) > r / 2 && c2 ? c2 : c; dot(x + i, y, q); dot(x, y + i, q); }
    if (r > 2) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) dot(x + a, y + b, c2 || c);
  }
  function glow(x0, y0, r, c, k = 0.5) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const d = Math.hypot(x - x0, y - y0) / r;
      if (d < 1 && g[y][x]) g[y][x] = mix(g[y][x], c, k * (Math.ceil((1 - d) * 4) / 4));
    }
  }
  const stud = (x, y, r, pal) => add(circle(x, y, r, r, 20), { pal, h: dome(r), gain: 4.6, spec: 2, drop: 1 });
  return { g, own, back, field, add, dot, spark, glow, stud };
}

module.exports = { opts, N, hx, mix, WINE, PAL, TIER, hash, noise, curve, circle, flip, both, dome, bevel, forge };
