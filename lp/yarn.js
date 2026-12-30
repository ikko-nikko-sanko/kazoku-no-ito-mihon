/* Yarn and knitting for the landing page. The shapes and dyes are the ones of the app (src/components/yarn/shape.ts, src/data/yarn.ts). */
window.YARN = (() => {
  // base, shade, light: worked out by dyesOf() for the sample family
  const DYE = {
    kenta: ['#257597', '#00506d', '#659bb5'], lucia: ['#b96142', '#8c3c1f', '#d69078'], sora: ['#8c60a0', '#643d76', '#ae8dbe'], aoi: ['#527bb4', '#305688', '#83a3cf'],
    makoto: ['#2d8288', '#005c62', '#6ea7ab'], haruko: ['#6a67af', '#474383', '#9292ca'], elena: ['#cb7f55', '#9e5a32', '#e9ae8e'], miguel: ['#a54134', '#781c12', '#c27467'],
    shoichi: ['#22716b', '#004b47', '#60958f'], yoshiko: ['#9480bb', '#6e5a90', '#baabda'], fumi: ['#4c92a3', '#276a7a', '#85b7c5'], astrid: ['#c16d5e', '#94483c', '#df9c90'], ingrid: ['#c4757f', '#97505a', '#e3a4ab'],
    wool: ['#EFE7D8', '#CBBFA9', '#FFFFFF'],
  };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => `#${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
  const blend = (a, b, t) => a.map((c, i) => mix(c, b[i], t));
  const P = (tag, at, up) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); up?.append(e); return e; };

  /** Points on a soft line through the given places, or on one cubic curve. */
  function through(pts, k = 0.17, step = 3) {
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, c, e] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
      out.push(...cubic(b, [b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k], [c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k], c, step).slice(1));
    }
    return out;
  }
  function cubic(a, b, c, d, step = 3) {
    const n = Math.max(6, Math.round((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]) + Math.hypot(d[0] - c[0], d[1] - c[1])) / step));
    return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
  }

  /**
   * Strands wound around a line, cut where one passes over the other. set(p) shows it up to p (0..1), smoothly.
   * tint(t, strand) = the colour at t.
   */
  function rope(up, line, { n = 2, w = 5, tint, loose = 0 }) {
    const g = P('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, up);
    const far = [0]; for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    const whole = far.at(-1) || 1, wide = w * (n > 2 ? 0.8 : 0.52), turn = w * (n > 2 ? 9 : 6.4), round = (whole * 2) / Math.max(1, Math.round((whole * 2) / turn));
    const at = (d) => { let lo = 0, hi = far.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (far[m] <= d) lo = m; else hi = m; } const t = (d - far[lo]) / (far[hi] - far[lo] || 1), a = line[lo], b = line[hi], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const strand = (k, d) => { const [x, y, ux, uy] = at(d), o = Math.sin((d / round) * 2 * Math.PI + (k * 2 * Math.PI) / n) * (wide + loose * (1 - d / whole) ** 3); return [x - uy * o, y + ux * o]; };
    const cut = n > 2 ? round / (2 * n) : round / 2, pieces = [];
    for (let s = 0; s < whole - 0.5;) {
      const e = Math.min(whole, s ? s + cut : n > 2 ? cut : cut / 2), mid = (s + e) / 2, t = mid / whole, steps = Math.max(2, Math.ceil((e - s) / 2.5));
      const own = [...Array(n).keys()].sort((a, b) => Math.cos((mid / round) * 2 * Math.PI + (a * 2 * Math.PI) / n) - Math.cos((mid / round) * 2 * Math.PI + (b * 2 * Math.PI) / n));
      const box = P('g', { visibility: 'hidden' }, g), ps = [];
      own.forEach((k, rank) => {
        const c = tint(t, k); let d = '';
        for (let i = 0; i <= steps; i++) { const q = strand(k, Math.min(whole, s + ((e - s + 0.4) * i) / steps)); d += `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }
        ps.push(P('path', { d, stroke: c[1], 'stroke-width': w + 1.3, 'stroke-linecap': 'butt', pathLength: 1 }, box), P('path', { d, stroke: c[0], 'stroke-width': w, pathLength: 1 }, box));
        if (rank === n - 1 && w > 3) ps.push(P('path', { d, stroke: c[2], 'stroke-width': w * 0.26, 'stroke-opacity': 0.6, pathLength: 1 }, box));
      });
      pieces.push({ box, ps, s: s / whole, e: e / whole }); s = e;
    }
    let shown = 0, part = null;
    const whole_ = (q) => q.ps.forEach((p) => p.removeAttribute('stroke-dasharray'));
    return { g, whole, set(p) {
      let i = shown;
      while (i < pieces.length && pieces[i].e <= p) pieces[i++].box.setAttribute('visibility', 'visible');
      while (i > 0 && pieces[i - 1].e > p) pieces[--i].box.setAttribute('visibility', 'hidden');
      if (part) { whole_(part); if (pieces.indexOf(part) > i) part.box.setAttribute('visibility', 'hidden'); part = null; }
      shown = i;
      const q = pieces[i];
      if (q) { const t = (p - q.s) / (q.e - q.s); q.box.setAttribute('visibility', t > 0.02 ? 'visible' : 'hidden'); if (t > 0.02) { q.ps.forEach((x) => { x.setAttribute('stroke-dasharray', `${t.toFixed(2)} 2`); }); part = q; } }
    } };
  }

  const MOTIFS = [['x...x...', '.x.x.x.x', '..x...x.', '.x.x.x.x', 'x...x...'], ['.x.x....', 'xxxxx...', 'xxxxx...', '.xxx....', '..x.....'], ['...x....', '..xxx...', '.xx.xx..', '..xxx...', '...x....'], ['x.....', '.x...x', '..x.x.', '...x..', '......'], ['.x..x.', 'xxxxxx', '.x..x.', 'xxxxxx', '.x..x.'], ['...x...', '...x...', '.xxxxx.', '...x...', '...x...']];
  const gap = (a, b) => Math.hypot(...rgb(a[0]).map((v, i) => v - rgb(b[0])[i]));
  /** Knitted cloth on a canvas. set(p) = how much of it is knitted, stitch by stitch, there and back. */
  function cloth(canvas, { tints, rows, size, seed = 0, first }) {
    const box = canvas.parentElement, W = box.clientWidth, dpr = Math.min(2, devicePixelRatio || 1), cols = Math.max(1, Math.round(W / size)), w = W / cols, h = w * 0.8, H = Math.ceil((rows + 0.4) * h);
    canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    const c = canvas.getContext('2d'); c.scale(dpr, dpr); c.globalCompositeOperation = 'destination-over'; c.lineCap = 'round';
    const leaf = new Path2D(), light = new Path2D(), q = (u, v) => [u * w, v * h];
    for (const m of [0, 1]) { const x = (u) => (m ? 1 - u : u); leaf.moveTo(...q(x(0.05), 0.02)); leaf.bezierCurveTo(...q(x(0.2), -0.16), ...q(x(0.49), 0.3), ...q(x(0.485), 1.12)); leaf.bezierCurveTo(...q(x(0.3), 1.3), ...q(x(0), 0.6), ...q(x(0.05), 0.02)); light.moveTo(...q(x(0.15), 0.14)); light.quadraticCurveTo(...q(x(0.3), 0.36), ...q(x(0.39), 0.86)); }
    const from = Math.floor(cols / 2), total = rows * cols, back = first === undefined ? 0 : Math.round((first / W) * cols);
    const colour = (x, y) => { const band = Math.floor(y / 6), own = tints[band % tints.length], next = tints[(band + 1) % tints.length], m = MOTIFS[(seed + band) % MOTIFS.length][(y % 6) - 1]; if (!m) return own; const L = m.length; return m[(((x - from + (L >> 1)) % L) + L) % L] === 'x' ? (gap(own, next) < 95 ? DYE.wool : next) : own; };
    let done = 0;
    const api = { cols, w, h, H, at: (p) => { const k = Math.min(total - 1, Math.floor(p * total)), y = Math.floor(k / cols); return [((y % 2 ? cols - 1 - (k % cols) : k % cols) + 0.5) * w, (y + 0.6) * h]; }, set(p) {
      const to = Math.round(Math.min(1, p) * total);
      if (to < done) { c.clearRect(0, 0, W, H); done = 0; }
      for (; done < to; done++) {
        const y = Math.floor(done / cols), x = y % 2 ? cols - 1 - (done % cols) : done % cols, t = colour(x, y);
        c.save(); c.translate(x * w, y * h);
        c.globalAlpha = 0.6; c.strokeStyle = t[2]; c.lineWidth = w * 0.07; c.stroke(light); c.globalAlpha = 1;
        c.strokeStyle = t[1]; c.lineWidth = w * 0.05; c.stroke(leaf); c.fillStyle = t[0]; c.fill(leaf);
        c.fillStyle = colour(0, y)[1]; c.fillRect(-0.3, 0, w + 0.6, h * (y === rows - 1 ? 0.8 : 1.05)); c.restore();
      }
    } };
    return api;
  }

  /** The slanting stitches of a crocheted ring, for a 100 × 100 box. */
  function ring(r = 46, w = 6) { let d = ''; const n = Math.round((2 * Math.PI * r) / (w * 1.15)); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, b = a + (w * 0.62) / r; d += `M${(50 + Math.cos(a) * (r - w * 0.3)).toFixed(1)} ${(50 + Math.sin(a) * (r - w * 0.3)).toFixed(1)}L${(50 + Math.cos(b) * (r + w * 0.3)).toFixed(1)} ${(50 + Math.sin(b) * (r + w * 0.3)).toFixed(1)}`; } return d; }

  return { DYE, blend, through, cubic, rope, cloth, ring };
})();
