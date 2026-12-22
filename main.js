(async () => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], html = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => x * x * (3 - 2 * x), lang = document.body.dataset.lang;
  const stage = $('.stage'), panels = $$('.p'), secs = $$('.sec'), dots = $$('.dots i'), N = panels.length, STEP = 1.25, HOLD = .52, tall = () => innerWidth / innerHeight < .85 || innerWidth < 850;
  let W = null, lenis = null; const stops = panels.map(p => p.dataset.stop), TAIL = 1.1, unit = () => stage.offsetHeight / (N * STEP + TAIL), at = i => stage.offsetTop + (i ? (i + HOLD * .5) * STEP * unit() : 0);   // unit: высота экрана, от которой считается сцена. innerHeight не годится: в Safari он растёт, когда прячется панель
  if (!calm) { lenis = new Lenis({ lerp: .11, anchors: false }); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const LD = window.__load || { to() {}, done: 1 }; LD.to(.5); if (lenis && !LD.done) lenis.stop(); let live = LD.done, warm = 0; LD.open = () => { live = 1; lenis && lenis.start(); const h = panels.find(p => p.classList.contains('on')) || panels[0]; decode($('h1,h2', h)); };
  const flat = () => html.classList.contains('flat');
  const go = (id, now) => { const i = panels.findIndex(p => p.dataset.id === id), e = i >= 0 ? panels[i] : document.getElementById(id); if (!e) return; const y = id === 'top' ? 0 : i >= 0 && !flat() ? at(i) : e.getBoundingClientRect().top + scrollY; lenis && !now ? lenis.scrollTo(y, { duration: 1.6, easing: t => 1 - Math.pow(1 - t, 4) }) : lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip')) return; e.preventDefault(); const id = a.hash.slice(1); go(id); history.replaceState(null, '', id === 'top' ? location.pathname : a.hash); });

  /* пример с лимитом: ползунок меняет склон */
  const k = +document.body.dataset.rate, cur = document.body.dataset.cur, money = v => cur === 'KZT' ? Math.round(v * k).toString().replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₸' : new Intl.NumberFormat(lang, { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(v * k), sp = $('#sp'), ex = $('[data-ex]'); ex.textContent = ex.dataset.ex.replace('{a}', money(1800));
  const calc = () => { const v = +sp.value, tm = Math.round((1800 - v) / 11); $('.sp-v').textContent = money(v); $('.tm-v').textContent = money(tm); sp.style.setProperty('--v', v / 4.5 + '%'); sp.setAttribute('aria-valuetext', money(v)); if (W) W.month.spend = v; }; sp.addEventListener('input', calc); calc();

  /* заголовок расшифровывается из собственных букв, поэтому работает на любом языке */
  const split = h => { h._w = []; h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim()); const tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), ns = []; while (tw.nextNode()) ns.push(tw.currentNode);
    for (const n of ns) { const f = document.createDocumentFragment(); for (const s of n.data.split(/([ \n\t]+)/)) if (s.trim()) { const e = document.createElement('span'); e.className = 'dw'; e.textContent = s; f.append(e); h._w.push([e, [...s]]); } else if (s) f.append(s); n.replaceWith(f); } };
  const decode = h => { if (calm || !h || h._d) return; if (!h._w) split(h);
    const L = h._w.flatMap(w => w[1]).filter(x => /\p{L}/u.test(x)); if (!L.length) return; const wd = h._w.map(([e]) => e.getBoundingClientRect().width); h._w.forEach(([e], i) => { e.style.width = wd[i] + 'px'; });
    h._d = 1; const n = h._w.reduce((a, w) => a + w[1].length, 0), t0 = performance.now(), D = Math.min(950, 420 + n * 14);
    const step = () => { const k = (performance.now() - t0) / D * (n + 9) - 1; let i = 0;
      for (const [e, cs] of h._w) { let s = ''; for (const c of cs) { const d = k - i++; s += d > 8 ? c : d > 0 ? /\p{L}/u.test(c) ? L[Math.random() * L.length | 0] : c : ''; } e.textContent = s || '\u00a0'; }
      if (k < n + 8) requestAnimationFrame(step); else { for (const [e, cs] of h._w) { e.textContent = cs.join(''); e.style.width = ''; } h._d = 0; } }; step(); };
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); decode(e.target); } }), { threshold: .4 }); $$('.sec h2').forEach(h => io.observe(h)); }

  const breath = () => new Promise(r => { const t = setTimeout(r, 120); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); r(); })); });
  await breath(); let w0 = null; try { w0 = new World($('.gl'), { calm }); w0.lock(); LD.to(.65); await breath(); await Promise.race([w0.ready(), new Promise(r => setTimeout(r, 6000))]); W = w0; calc(); } catch (e) { html.classList.add('flat'); LD.to(1); console.warn('WebGL недоступен, показываю обычную версию:', e.message); }
  if (W) {
    window.__world = W; const src = JSON.parse($('#screens').textContent); W.start('gate'); LD.to(.85);
    const GR = { alt: 0, sx: 0, sy: 0, night: 0 }, SK = { alt: 1, ty: 0, night: 1, sx: .19, sy: 0 };
    const POSE = { hero: { ...GR, fill: .62, yaw: -.30, h: 1.5, ty: 5, sx: .17, sy: -.10 }, bars: { ...GR, fill: .50, yaw: -.42, h: 4.2, ty: 4.4, sx: .20, sy: .06, night: .5 }, ring: { ...SK, fill: .62, yaw: -.25, h: .4, sx: .22 },
      price: { ...GR, fill: .60, yaw: .62, h: 1.4, ty: 5, sx: .25, night: 1 }, faq: { ...GR, fill: .60, yaw: -.8, h: 3, ty: 5, sx: -.25, night: 1 }, end: { ...GR, fill: .58, yaw: -.3, h: .9, ty: 5.2, sx: .24, sy: -.08, night: 1 } };
    const YAW = [-.34, .30, -.26, .34, -.30, .24, -.36, .28], VIA = ['flip', 'vortex', 'rows'];
    const pose = s => { const i = src.findIndex(x => x[0] === s), T = tall(), p = i >= 0 ? { ...SK, fill: .80, yaw: YAW[i], h: i % 2 ? 1.4 : -1.2 } : { ...POSE[s] }; if (T) { p.sx = 0; const asp = innerWidth / innerHeight; if (i >= 0) { const H = innerHeight, pn = panels.find(x => x.dataset.stop === s), top = 74, bot = H - pn.offsetHeight + 4, room = Math.max(H * .36, bot - top); p.fill = Math.min(.66, asp * 1.35, room / H / 1.09); p.sy = (top + room / 2) / H - .5; p.h = 0; p.yaw *= .7; } else if (s === 'bars') { p.fill = asp * .60; p.sy = -.16; p.yaw = -.35; } else if (s === 'ring') { p.fill = asp * .82; p.sy = -.18; } else { p.fill = asp * 1.0; p.sy = s === 'hero' ? -.13 : s === 'end' ? -.12 : 0; } } return p; };
    const F = s => src.some(x => x[0] === s) ? { form: 'screen', key: s } : { form: s === 'hero' ? 'gate' : s }, load = s => { const o = src.find(x => x[0] === s); o && W.add(o[0], o[1]); };
    Object.assign(W.p, pose('hero'), { fill: pose('hero').fill * .7, yaw: -1, h: 6, dim: calm ? 1 : 0 }); let last = 0, acc = 0, cnt = 0, ups = 0, shown = -1, ground = 0;
    gsap.ticker.add(t => {
      if (!live) { if (warm > 2) { last = t; return; } if (++warm === 3) Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 2500))]).then(() => LD.to(1)); }   // под загрузкой рисуем три кадра, чтобы видеокарта собрала шейдеры, и ждём открытия
      const dt = Math.min(.05, t - last || .016); if (last && t - last < .5) { acc += t - last; cnt++; } last = t; if (cnt === 90) { const f = acc / cnt; if (W.age > 4 && f > 1 / 42 && W.q > .7) { W.q = Math.max(.7, W.q * .85); W.resize(); } else if (f < 1 / 56 && W.q < 1 && ups < 3) { ups++; W.q = Math.min(1, W.q / .85); W.resize(); } acc = cnt = 0; }   // слабое устройство: чуть меньше пикселей, но экран телефона остаётся читаемым
      const vh = innerHeight, un = unit(), y = -stage.getBoundingClientRect().top / un, end = (stage.offsetHeight - vh) / un; let P;
      W.month.x += (W.month.spend - W.month.x) * (1 - Math.exp(-dt * 9));
      if (y < end + .25) {
        const f = clamp(y / STEP, 0, N - .001), i = Math.floor(f), l = f - i, h = i ? HOLD : .12, tr = i === N - 1 ? 0 : clamp((l - h) / (1 - h)), c = tr > .5 ? i + 1 : i, a = stops[i], b = stops[Math.min(N - 1, i + 1)]; ground = 0;
        load(a); load(b); if (y > .2 || W.age > 3) load(stops[Math.min(N - 1, i + 2)]);
        W.scrub(F(a), F(b), i === N - 1 ? 0 : calm ? +(tr > .5) : tr, F(a).form === 'screen' && F(b).form === 'screen' ? VIA[i % 3] : 'cloud');
        const hop = F(a).form === 'screen' && F(b).form === 'screen'; W.fx = { wipe: tr, wk: b === 'ring' || i === N - 1 ? 0 : hop ? .5 : 1, burst: b === 'ring' && i < N - 1 ? tr : 0 };
        const A = pose(a), B = pose(b), e = calm ? +(tr > .5) : ss(tr); P = {}; for (const q in A) P[q] = A[q] + ((B[q] ?? A[q]) - A[q]) * e; if (P.alt === 1) P.fill -= .07 * Math.sin(tr * Math.PI);
        const mid = tr > .28 && tr < .72, on = mid ? -1 : c; if (on !== shown) { shown = on; panels.forEach((p, j) => { if (live && j === on && !p.classList.contains('on')) decode($('h1,h2', p)); p.classList.toggle('on', j === on); p.classList.toggle('past', j < c || (mid && j === i)); p.inert = j !== on; }); }
        const d = src.findIndex(x => x[0] === stops[c]); dots.forEach((x, j) => x.classList.toggle('on', j === d)); $('.dots').classList.toggle('on', d >= 0);
      } else {
        if (shown !== -2) { shown = -2; panels.forEach(p => { p.classList.remove('on'); p.inert = true; }); }
        let c = secs[0]; for (const s of secs) if (s.getBoundingClientRect().top < vh * .6) c = s; W.show('gate'); P = pose(c.dataset.pose); const sw = W.T < 1 && W.A.form !== W.B.form; W.fx = { wipe: sw ? W.T : 0, wk: +sw, burst: 0 };
      }
      panels[N - 1].style.setProperty('--o', 1 - clamp((y - end + .12) / .12));
      Object.assign(W.pose, P, { dim: 1 }); W.frame(t, dt);
    });
    addEventListener('pointermove', e => { if (e.pointerType !== 'touch') W.move(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); }, { passive: true });
    let rw = innerWidth, rh = innerHeight; addEventListener('resize', () => { if (innerWidth === rw && Math.abs(innerHeight - rh) < 120) return; rw = innerWidth; rh = innerHeight; W.resize(); });
  }
  // вопросы: плавно открываются и закрываются, открыт только один
  const acc = [...document.querySelectorAll('.faq details')], shut = d => { if (!d.classList.contains('on')) return; d.classList.remove('on'); clearTimeout(d._t); if (calm) d.open = false; else d._t = setTimeout(() => { d.open = false; d._t = 0; }, 560); };
  const show = d => { acc.forEach(o => o !== d && shut(o)); clearTimeout(d._t); d._t = 0; d.open = true; if (!calm) d.offsetHeight; d.classList.add('on'); };
  acc.forEach(d => { d.removeAttribute('name'); d.classList.add('acc'); if (d.open) d.classList.add('on'); $('summary', d).addEventListener('click', e => { e.preventDefault(); d.classList.contains('on') ? shut(d) : show(d); }); d.addEventListener('toggle', () => { if (d.open && !d.classList.contains('on') && !d._t) show(d); }); });
  const lg = $('details.langs'); lg.addEventListener('click', e => { const a = e.target.closest('a'); if (a) try { localStorage['slope-lang'] = a.dataset.l; } catch (e) {} });
  document.addEventListener('pointerdown', e => { if (!lg.contains(e.target)) lg.open = false; }); addEventListener('keydown', e => { if (e.key === 'Escape' && lg.open) { lg.open = false; $('summary', lg).focus(); } }); lg.addEventListener('focusout', e => { if (e.relatedTarget && !lg.contains(e.relatedTarget)) lg.open = false; });
  const bar = $('.bar'); let ly = scrollY; addEventListener('scroll', () => { const y = scrollY, d = y - ly; if (y < 80) bar.classList.remove('away'); else if (Math.abs(d) > 4) { bar.classList.toggle('away', d > 0); lg.open = false; } if (Math.abs(d) > 4) ly = y; }, { passive: true });
  if (location.hash.length > 1) { const j = () => go(location.hash.slice(1), true); document.readyState === 'complete' ? j() : addEventListener('load', j); }
})();
