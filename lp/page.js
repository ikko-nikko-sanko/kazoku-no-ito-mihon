(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const W = window.WORDS, Q = window.QUESTIONS, NAMES = { ja: '日本語', en: 'English', es: 'Español', sv: 'Svenska' };
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const asked = new URLSearchParams(location.search).get('lang');
  let lang = [asked, ...(navigator.languages || [])].map((l) => (l || '').slice(0, 2)).find((l) => W[l]) || 'en';
  let theme = 'childhood', tongue = lang;

  // the drawings the app uses for its themes
  const ICON = {
    childhood: 'M12 3 L18 10 L12 17 L6 10 Z M12 3 V17 M6 10 H18 M12 17 C12 19 9 18.5 9 21',
    food: 'M3.5 11.5 H20.5 C20.5 16.5 17 20 12 20 C7 20 3.5 16.5 3.5 11.5 Z M9 8 C8 6.5 10 5.5 9 4 M14 8 C13 6.5 15 5.5 14 4',
    work: 'M4 8 H20 V19 H4 Z M9 8 V5 H15 V8 M4 13 H20 M12 12 V14.5',
    love: 'M12 20 C5 15 3 11.5 3 8.5 A4.5 4.5 0 0 1 12 7 A4.5 4.5 0 0 1 21 8.5 C21 11.5 19 15 12 20 Z',
    parents: 'M8.5 11 A3.5 3.5 0 1 0 8.5 4 A3.5 3.5 0 1 0 8.5 11 M2.5 20 C2.5 15.5 5 13.5 8.5 13.5 C12 13.5 14.5 15.5 14.5 20 M16.5 11.5 A2.8 2.8 0 1 0 16.5 5.9 M17 14 C20 14 21.5 16 21.5 19.5',
    places: 'M12 21 C7 15.5 5.5 12.5 5.5 9.5 A6.5 6.5 0 0 1 18.5 9.5 C18.5 12.5 17 15.5 12 21 Z M12 12 A2.4 2.4 0 1 0 12 7.2 A2.4 2.4 0 1 0 12 12',
    handed: 'M4 6 C10 6 8 12 12 12 C16 12 14 18 20 18 M4 8.2 A2.2 2.2 0 1 0 4 3.8 A2.2 2.2 0 1 0 4 8.2 M20 20.2 A2.2 2.2 0 1 0 20 15.8 A2.2 2.2 0 1 0 20 20.2',
    future: 'M3.5 6 H20.5 V18.5 H3.5 Z M4 6.5 L12 13 L20 6.5',
  };

  // --- questions ------------------------------------------------------------------------------------------------
  function question() {
    const q = $('.q'); q.textContent = Q[theme][tongue]; q.lang = tongue;
    $$('.things button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === theme));
    $$('.tongues button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === tongue));
  }
  const things = $('.things');
  Object.keys(Q).forEach((k) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k;
    b.innerHTML = `<i><svg class="hook" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><path d="${YARN.ring(46, 5)}"/></svg><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg></i><span></span>`; b.onclick = () => { theme = k; question(); }; things.append(b);
  });
  for (const l in NAMES) { const b = document.createElement('button'); b.type = 'button'; b.dataset.l = l; b.lang = l; b.textContent = NAMES[l]; b.onclick = () => { tongue = l; question(); }; $('.tongues').append(b); }

  // --- language -------------------------------------------------------------------------------------------------
  const SHOTS = ['tree', 'map', 'story'], CAPTION = [0, 4, 1];
  function speak(l) {
    lang = tongue = l; const w = W[l]; document.documentElement.lang = l; document.title = w.title;
    $$('[data-t]').forEach((e) => { e.innerHTML = w[e.dataset.t]; });
    $$('[data-label]').forEach((e) => e.setAttribute('aria-label', w[e.dataset.label].replace(/<br>/g, ' ')));
    $$('.things button').forEach((b) => { $('span', b).textContent = w.themes[b.dataset.k]; });
    $$('.langs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === l));
    $('.phones').innerHTML = SHOTS.map((s, n) => `<figure><img src="img/${l}/${s}.webp" alt="" loading="lazy" width="750" height="1520"><figcaption>${w.shots[CAPTION[n]]}</figcaption></figure>`).join('');
    question(); requestAnimationFrame(() => lay());
  }
  $$('.langs button').forEach((b) => { b.onclick = () => { speak(b.dataset.lang); history.replaceState(null, '', `?lang=${b.dataset.lang}`); }; });
  $('.credits').innerHTML = window.CREDITS.map(([by, url]) => `<a href="${url}" rel="noopener" aria-label="${by}, Unsplash">${by}</a>`).join('');
  $$('.voice i').forEach((e, n) => e.style.setProperty('--h', [0.35, 0.6, 0.9, 0.55, 1, 0.7, 0.4, 0.8, 0.5, 0.95, 0.6, 0.35][n]));

  // --- yarn ------------------------------------------------------------------------------------------------------
  const { DYE, blend, through, cubic, rope, cloth } = YARN;
  $$('.face').forEach((e) => { const t = DYE[e.dataset.who]; e.style.setProperty('--dye', t[0]); });
  const main = $('main'), svg = $('.thread'), clamp = (v) => Math.max(0, Math.min(1, v)), ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (1 - t) ** 2 * 2);
  const place = (box) => { const o = box.getBoundingClientRect(); return (s, x = 0.5, y = 0.5) => { const r = (typeof s === 'string' ? $(s) : s).getBoundingClientRect(); return [r.left - o.left + r.width * x, r.top - o.top + r.height * y]; }; };
  const size = () => (innerWidth < 761 ? 10 : 13);

  // 1. two families: each couple's yarns twist and become the colour of their child; the child's yarn is knitted
  let hero = [], heroCloth, began = still.matches ? -1e9 : 0, clock = 0;
  function layHero() {
    const kin = $('.kin'), s = $('svg', kin), at = place(kin); s.replaceChildren(); s.setAttribute('viewBox', `0 0 ${kin.clientWidth} ${kin.clientHeight}`);
    const small = innerWidth < 761, w = small ? 3.6 : 5.4; hero = [];
    const own = (n) => () => DYE[n];
    const couple = (a, b, kid, t0, dip) => {
      const [A, B, K] = [at(`.k-${a}`, 0.5, 0.95), at(`.k-${b}`, 0.5, 0.95), at(`.k-${kid}`, 0.5, 0.05)], J = [K[0], K[1] - dip];
      for (const [n, p] of [[a, A], [b, B]]) { const down = Math.max(14, (J[1] - p[1]) * (kid === 'sora' ? 1.25 : 0.9)), side = Math.sign(p[0] - J[0]);
        hero.push({ r: rope(s, cubic(p, [p[0], p[1] + down], [J[0] + side * Math.abs(p[0] - J[0]) * 0.12, J[1] - Math.max(18, (J[1] - p[1]) * 0.35)], J), { w: w * 0.62, tint: own(n) }), from: t0, ms: 850 }); }
      hero.push({ r: rope(s, cubic(J, [J[0], J[1] + dip / 3], [K[0], K[1] - dip / 3], K), { w, tint: (t, k) => blend(DYE[k ? b : a], DYE[kid], clamp((t - 0.25) / 0.65)) }), from: t0 + 800, ms: 650 });
    };
    const drop = kin.clientHeight;
    couple('makoto', 'haruko', 'kenta', 500, drop * 0.075); couple('miguel', 'elena', 'lucia', 700, drop * 0.075); couple('kenta', 'lucia', 'sora', 2150, drop * (small ? 0.15 : 0.115));
    const S = at('.k-sora', 0.5, 0.95); hero.push({ r: rope(s, cubic(S, [S[0], S[1] + 12], [S[0], kin.clientHeight - 6], [S[0], kin.clientHeight + 3]), { w, tint: own('sora') }), from: 3700, ms: 350 });
    if (clock > 7600 || still.matches) { hero.forEach((h) => h.r.set(1)); heroCloth.set(1); $$('.kin .face').forEach((e) => e.classList.add('in')); }
  }
  const COMES = { makoto: 100, haruko: 200, miguel: 300, elena: 400, kenta: 1900, lucia: 2100, sora: 3500 };
  function play(now) {
    if (!began) began = now; clock = now - began;
    hero.forEach((h) => h.r.set(ease(clamp((clock - h.from) / h.ms))));
    for (const n in COMES) if (clock > COMES[n]) $(`.k-${n}`).classList.add('in');
    heroCloth.set(clamp((clock - 4000) / 3400));
    if (clock < 7600) requestAnimationFrame(play);
  }

  // 2. the thread: from the voice to the kitchen, through the people who baked, and on in its new colour
  let runs = [], kitchen;
  /** A rope that keeps to the reader's place on the page. */
  function add(line, o) {
    const r = rope(svg, line, o), marks = []; let deep = -1e9, far = 0; const span = [0];
    for (let i = 1; i < line.length; i++) span.push(far += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    line.forEach((p) => marks.push((deep = Math.max(deep, p[1]))));
    runs.push({ r, marks, span, far, now: -1, ...o });
  }
  let had = '';
  function lay() {
    const W0 = main.clientWidth, small = W0 < 761; let H0 = main.scrollHeight;
    if (`${W0} ${H0} ${lang}` === had) return;
    // the knitted pieces first: they have a height of their own
    heroCloth = cloth($('.hero canvas'), { tints: [DYE.sora, DYE.kenta, DYE.lucia], rows: 12, size: size(), seed: 5 });
    kitchen = cloth($('.line canvas'), { tints: [DYE.ingrid, DYE.astrid, DYE.lucia], rows: 18, size: size(), seed: 3 }); kitchen.now = -1;
    cloth($('.end canvas'), { tints: [DYE.kenta, DYE.sora, DYE.lucia], rows: 12, size: size(), seed: 0 }).set(1);
    H0 = main.scrollHeight; had = `${W0} ${H0} ${lang}`;
    const at = place(main); svg.replaceChildren(); svg.setAttribute('viewBox', `0 0 ${W0} ${H0}`); svg.style.height = `${H0}px`; runs = [];
    const side = small ? 8 : W0 * 0.03, w = small ? 3.4 : 5, faces = $$('.years .face');
    const start = small ? [side, at('.line', 0, 0.02)[1]] : [-24, at(faces[0])[1] - 40];
    add(through([at('.voice'), small ? [W0 - side, at('.after')[1]] : at('.after', 0.8), [W0 - side, at('.ask', 0, 0.2)[1]], at('.ask .sheet', 0.97, 0.5), ...(small ? [] : [at('.ask .sheet', 0.94, 1.12)]), [W0 * 0.5, at('.field', 0, -0.03)[1]], [side, at('.field', 0, 0.35)[1]], [side, at('.cap', 0, 0.9)[1]], start, ...(small ? [[side, at('.lead', 0, 0.9)[1]], [side + 1, at('.lead', 0, 1)[1] + 14]] : []), at(faces[0])], 0.17, 4), { w, tint: () => DYE.ingrid });
    // every person adds a strand; after the last one it is one new colour
    const names = ['ingrid', 'astrid', 'lucia'], c = faces.map((f) => at(f)), sag = (a, b) => (small ? through([a, [(a[0] + b[0]) / 2 - 7, (a[1] + b[1]) / 2], b], 0.2, 2) : cubic(a, [a[0] + (b[0] - a[0]) * 0.3, a[1] + 26], [a[0] + (b[0] - a[0]) * 0.7, b[1] + 26], b, 2));
    const t0 = small ? 0 : 0.08; // side by side, they come one after another
    add(sag(c[0], c[1]), { w: w * 1.1, order: small ? undefined : t0, tint: () => DYE.ingrid });
    add(sag(c[1], c[2]), { w: w * 1.35, order: small ? undefined : t0 + 1, tint: (t, k) => DYE[names[k]] });
    const end = sag(c[2], c[3]), stop = Math.round(end.length * 0.62);
    add(end.slice(0, stop), { n: 3, w: w * 1.35, order: small ? undefined : t0 + 2, tint: (t, k) => blend(DYE[names[k]], DYE.sora, clamp((t - 0.25) / 0.5)) });
    const dash = document.createElementNS('http://www.w3.org/2000/svg', 'path'); dash.setAttribute('class', 'yet'); dash.setAttribute('d', 'M' + end.slice(stop + 2).map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')); svg.append(dash);
    const tail = kitchen.at(KNIT), base = at('.line .cloth', 0, 0), row = $$('.row .face').filter((e) => e.offsetWidth);
    const out = [base[0] + tail[0], base[1] + tail[1]];
    add(through([out, [Math.min(W0 - side, out[0] + (small ? 30 : 70)), out[1] + 34], [W0 - side, at('.screens', 0, 0.12)[1]], ...(small ? [[W0 - side, at('.screens > p', 0, 1)[1]]] : []), [small ? W0 - side : W0 * 0.9, at('.phones', 0, 0.5)[1]], at('.safe .sheet', 0.5, 0), at('.safe .sheet', 0.5, 1), [small ? side : W0 * 0.2, at('.end h2', 0, small ? -0.8 : 0.5)[1]], [small ? side : W0 * (W0 < 1100 ? 0.07 : 0.12), at('.end .small', 0, small ? 0.2 : 1)[1]], ...(small ? [[side, at('.end .small', 0, 1)[1] + 10]] : []), at(row[0])], 0.17, 4), { w, tint: (t) => blend(DYE.sora, DYE.shoichi, clamp((t - 0.86) / 0.12)) });
    row.slice(1).forEach((f, i) => { const [a, b] = [row[i], f].map((e) => at(e)); add(through([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 6], b], 0.17, 2), { w, order: i, late: true, tint: (t, k) => DYE[k ? f.dataset.who : row[i].dataset.who] }); });
    layHero(); draw();
  }
  const KNIT = 0.86; // the piece is not finished: there is room for whoever comes next
  function draw() {
    const box = main.getBoundingClientRect(), eye = innerHeight * 0.72 - box.top;
    const lineTop = $('.years').getBoundingClientRect().top, rowTop = $('.row').getBoundingClientRect().top;
    for (const q of runs) {
      let p;
      if (still.matches) p = 1;
      else if (q.order !== undefined) { const d = q.late ? (innerHeight * 0.9 - rowTop) / (innerHeight * 0.3) * 6 : (innerHeight * 0.78 - lineTop) / (innerHeight * 0.4) * 3; p = clamp(d - q.order); }
      else { let i = q.marks.findIndex((y) => y > eye); p = i < 0 ? 1 : q.span[i] / q.far; }
      if (Math.abs(p - q.now) > 0.0005) { q.r.set(p); q.now = p; }
    }
    const k = still.matches ? KNIT : KNIT * clamp((innerHeight * 0.95 - $('.line .cloth').getBoundingClientRect().top) / (innerHeight * 0.42));
    if (k !== kitchen.now) { kitchen.set(k); kitchen.now = k; }
    const r = $('.prints').getBoundingClientRect(), f = still.matches ? 0.8 : clamp((innerHeight * 0.62 - r.top) / (innerHeight * 0.5));
    ['.f1', '.f2', '.f3'].forEach((s, n) => $(s).style.setProperty('--f', clamp(f * 1.6 - n * 0.3).toFixed(3)));
  }
  let due = 0;
  addEventListener('scroll', () => { if (!due) due = requestAnimationFrame(() => { due = 0; draw(); }); }, { passive: true });
  const field = $('.field');
  if (still.matches || !('IntersectionObserver' in window)) field.classList.add('set');
  else new IntersectionObserver((es, io) => es.forEach((e) => { if (e.isIntersecting) { field.classList.add('set'); io.disconnect(); } }), { threshold: 0.3 }).observe(field);
  speak(lang); lay();
  new ResizeObserver(() => lay()).observe(main);
  if (!still.matches) requestAnimationFrame(play);
})();
