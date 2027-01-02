function arc(p) {
  const n = 80, pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push([u * u * p[0] + 2 * u * t * p[2] + t * t * p[4], u * u * p[1] + 2 * u * t * p[3] + t * t * p[5]]);
  }
  return (x, y) => {
    let best = 1e9, k = 0;
    for (let i = 0; i <= n; i++) { const d = Math.hypot(x - pts[i][0], y - pts[i][1]); if (d < best) { best = d; k = i; } }
    const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n, k + 1)];
    const cr = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    return { t: k / n, s: cr < 0 ? -best : best };
  };
}

module.exports = arc;
