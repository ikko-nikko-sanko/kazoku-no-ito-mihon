(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const W = window.WORDS, Q = window.QUESTIONS, NAMES = { ja: '日本語', en: 'English', es: 'Español', sv: 'Svenska' };
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const asked = new URLSearchParams(location.search).get('lang');
  let lang = [asked, ...(navigator.languages || [])].map((l) => (l || '').slice(0, 2)).find((l) => W[l]) || 'en';
  let theme = 'childhood', tongue = lang;

  // --- letters cut from magazines -------------------------------------------------------------------------------
  const PAPER = [['#9A3B26', '#FBF8F2'], ['#FDFCF9', '#23211E'], ['#23211E', '#F8F5EF'], ['#D8CDBB', '#23211E'], ['#FDFCF9', '#9A3B26'], ['#8C877E', '#FFFFFF'], ['#E9E3D7', '#23211E']];
  const FACE = ['600 1em/1.24 var(--serif)', '800 1em/1.24 var(--sans)', '400 1em/1.24 var(--serif)'];
  function cut(el, text) {
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', text); el.textContent = '';
    let n = 0;
    for (const word of text.split(' ')) {
      const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const i = document.createElement('i'), [bg, ink] = PAPER[(n * 3) % PAPER.length];
        i.textContent = ch; i.style.cssText = `background:${bg};color:${ink};font:${FACE[n % 3]};--a:${((n * 37) % 11) - 5}deg;--y:${(((n * 53) % 9) - 4) / 60}em`;
        w.append(i); n++;
      }
      el.append(w);
    }
    // long names in letters that still fit side by side
    const long = Math.max(...text.split(' ').map((x) => [...x].length)); el.style.setProperty('--n', long);
  }

  // --- questions ------------------------------------------------------------------------------------------------
  function question() {
    const q = $('.q'); q.textContent = Q[theme][tongue]; q.lang = tongue;
    $$('.things button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === theme));
    $$('.tongues button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === tongue));
  }
  const things = $('.things');
  Object.keys(Q).forEach((k, n) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.style.setProperty('--a', `${[-6, 4, -3, 7][n % 4]}deg`);
    b.innerHTML = `<img src="img/${Q[k].thing}.webp" alt="" loading="lazy"><span></span>`; b.onclick = () => { theme = k; question(); }; things.append(b);
  });
  for (const l in NAMES) { const b = document.createElement('button'); b.type = 'button'; b.dataset.l = l; b.lang = l; b.textContent = NAMES[l]; b.onclick = () => { tongue = l; question(); }; $('.tongues').append(b); }

  // --- language -------------------------------------------------------------------------------------------------
  const SHOTS = ['tree', 'ask', 'timeline'], CAPTION = [0, 2, 3];
  function speak(l) {
    lang = tongue = l; const w = W[l]; document.documentElement.lang = l; document.title = w.title;
    $$('[data-t]').forEach((e) => { e.innerHTML = w[e.dataset.t]; });
    $$('[data-cut]').forEach((e) => cut(e, w[e.dataset.cut]));
    $$('[data-label]').forEach((e) => e.setAttribute('aria-label', w[e.dataset.label].replace(/<br>/g, ' ')));
    $$('.things button').forEach((b) => { $('span', b).textContent = w.themes[b.dataset.k]; });
    $$('.langs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === l));
    $('.phones').innerHTML = SHOTS.map((s, n) => `<figure><img src="img/${l}/${s}.webp" alt="" loading="lazy" width="750" height="1520"><figcaption>${w.shots[CAPTION[n]]}</figcaption></figure>`).join('');
    question(); requestAnimationFrame(lay);
  }
  $$('.langs button').forEach((b) => { b.onclick = () => { speak(b.dataset.lang); history.replaceState(null, '', `?lang=${b.dataset.lang}`); }; });
  $('.credits').innerHTML = window.CREDITS.map(([by, url]) => `<a href="${url}" rel="noopener" aria-label="${by}, Unsplash">${by}</a>`).join('');
  $$('.voice i').forEach((e, n) => e.style.setProperty('--h', [0.35, 0.6, 0.9, 0.55, 1, 0.7, 0.4, 0.8, 0.5, 0.95, 0.6, 0.35][n]));

  // --- the thread: a gentle line from scene to scene, as far as one has read ------------------------------------------
  const main = $('main'), svg = $('.thread'), [ghost, live] = $$('path', svg);
  let len = 0, marks = [];
  function lay() {
    const o = main.getBoundingClientRect(), W0 = main.clientWidth, H0 = main.scrollHeight, small = W0 < 761;
    svg.setAttribute('viewBox', `0 0 ${W0} ${H0}`);
    const at = (s, x, y) => { const r = $(s).getBoundingClientRect(); return [r.left - o.left + r.width * x, r.top - o.top + r.height * y]; };
    const side = small ? 7 : W0 * 0.03;
    const pts = [at('.voice', 0.5, 0.5), at('.after', small ? 0.97 : 0.8, 0.5), [W0 - side, at('.ask', 0, 0.2)[1]], at('.ask .sheet', 0.96, 0.5), ...(small ? [] : [at('.ask .sheet', 0.94, 1.12)]), [W0 * 0.5, at('.field', 0, -0.03)[1]], [side, at('.field', 0, 0.35)[1]], [side, at('.cap', 0, 0.9)[1]],
      ...(small ? [[side, at('.line', 0, 0.02)[1]], [side, at('.lead', 0, 0.97)[1]], ...$$('.who').map((e) => { const r = e.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height * 0.6]; }), [side, at('.line', 0, 1)[1]], [side, at('.screens', 0, 0.1)[1]], [side, at('.screens > p', 0, 1)[1]]] : [[-20, at('.years', 0, 0.5)[1]], ...$$('.tick').map((e) => { const r = e.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]; }), [W0 + 20, at('.years', 0, 0.55)[1]], [W0 - side, at('.screens', 0, 0.1)[1]]]),
      [small ? W0 - side : W0 * 0.88, at('.phones', 0, 0.5)[1]], at('.safe .sheet', 0.5, 0), at('.safe .sheet', 0.5, 1), [small ? side : W0 * 0.2, at('.end h2', 0, 0.5)[1]], [small ? side : W0 * 0.24, at('.end .small', 0, 1)[1]], at('.pair', small ? 0.5 : 0.6, 0.8)];
    let d = `M${pts[0]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, c, e] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]], k = 0.17;
      d += `C${(b[0] + (c[0] - a[0]) * k).toFixed(1)} ${(b[1] + (c[1] - a[1]) * k).toFixed(1)} ${(c[0] - (e[0] - b[0]) * k).toFixed(1)} ${(c[1] - (e[1] - b[1]) * k).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
    }
    ghost.setAttribute('d', d); live.setAttribute('d', d);
    len = live.getTotalLength(); live.style.strokeDasharray = `${len} ${len}`;
    // how long the thread is at each height, so that its end keeps to the reader's place
    marks = []; let deep = 0;
    for (let i = 0; i <= 240; i++) { const y = live.getPointAtLength((len * i) / 240).y; deep = Math.max(deep, y); marks.push(deep); }
    draw();
  }
  function draw() {
    const top = main.getBoundingClientRect().top, eye = innerHeight * 0.72 - top;
    let i = marks.findIndex((y) => y > eye); if (i < 0) i = marks.length - 1;
    live.style.strokeDashoffset = still.matches ? 0 : len * (1 - i / 240);
    const r = $('.prints').getBoundingClientRect(); const f = still.matches ? 0.8 : Math.max(0, Math.min(1, (innerHeight * 0.62 - r.top) / (innerHeight * 0.5)));
    ['.f1', '.f2', '.f3'].forEach((s, n) => $(s).style.setProperty('--f', Math.max(0, Math.min(1, f * 1.6 - n * 0.3)).toFixed(3)));
  }
  let due = 0;
  addEventListener('scroll', () => { if (!due) due = requestAnimationFrame(() => { due = 0; draw(); }); }, { passive: true });
  new ResizeObserver(() => lay()).observe(main);
  const field = $('.field');
  if (still.matches || !('IntersectionObserver' in window)) field.classList.add('set');
  else new IntersectionObserver((es, io) => es.forEach((e) => { if (e.isIntersecting) { field.classList.add('set'); io.disconnect(); } }), { threshold: 0.3 }).observe(field);
  speak(lang);
})();
