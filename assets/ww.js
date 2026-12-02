/* Wohnwagen-Tour (wohnmobile.html#dethleffs): eine Stelle groß, Liste zum Wählen, Fortschritt, weiter zur nächsten */
(function () {
  const g = document.querySelector('[data-ww]'); if (!g) return;
  const cards = [...g.querySelectorAll('[data-ww-card]')], btns = [...g.querySelectorAll('[data-ww-go]')], lis = btns.map(b => b.closest('li'));
  const sum = g.querySelector('[data-ww-sum]'), bar = g.querySelector('.ww-bar'), next = g.querySelector('[data-ww-next]'), list = g.querySelector('.ww-list');
  const n = cards.length, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, auto = null, msg = null;
  const isDone = i => cards[i].classList.contains('done');
  const show = (i, fromUser) => {
    clearTimeout(auto); i = (i + n) % n; if (i === cur && cards[i].classList.contains('on')) return;
    cards[cur].classList.remove('on'); cur = i; cards[cur].classList.add('on');
    btns.forEach((b, k) => b.setAttribute('aria-pressed', k === cur ? 'true' : 'false'));
    const li = lis[cur]; if (list.scrollWidth > list.clientWidth + 4) list.scrollTo({ left: li.offsetLeft - list.clientWidth / 2 + li.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
    if (fromUser) { const r = g.querySelector('.ww-stage').getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight + 80) g.querySelector('.ww-stage').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }
  };
  const nextUndone = () => { for (let k = 1; k <= n; k++) { const j = (cur + k) % n; if (!isDone(j)) return j; } return -1; };
  const update = () => {
    const d = cards.filter(c => c.classList.contains('done')).length;
    lis.forEach((li, k) => li.classList.toggle('done', isDone(k)));
    bar.style.setProperty('--p', (d / n * 100) + '%');
    const fertig = d === n; g.classList.toggle('fertig', fertig);
    sum.textContent = fertig ? 'Alle ' + n + ' Stellen sauber' : d + ' von ' + n + ' Stellen sauber';
    next.textContent = fertig ? 'Noch mal von vorn' : 'Nächste Stelle →';
    if (fertig && !msg) { msg = document.createElement('p'); msg.className = 'ww-done-msg'; msg.textContent = 'So ging der Wohnwagen vom Hof – bereit für die nächste Tour.'; g.querySelector('.ww-cta').after(msg); }
  };
  // „sauber" kommt aus app.js (Klasse done am Befund) – beobachten statt doppelt zählen
  cards.forEach((c, i) => new MutationObserver(() => {
    const was = c._d, now = c.classList.contains('done'); c._d = now; if (was === now) return; update();
    if (now && i === cur) { clearTimeout(auto); const j = nextUndone(); if (j > -1) auto = setTimeout(() => show(j), 1700); }
  }).observe(c, { attributes: true, attributeFilter: ['class'] }));
  btns.forEach((b, i) => b.addEventListener('click', () => show(i, true)));
  next.addEventListener('click', () => {
    if (g.classList.contains('fertig')) { cards.forEach(c => c._anim && c._anim(0, .01)); msg && msg.remove(); msg = null; show(0, true); setTimeout(update, 60); return; }
    const j = nextUndone(); show(j > -1 && j !== cur ? j : cur + 1, true);
  });
  // Direktlink auf eine Stelle: wohnmobile.html#ww-dach
  const h = location.hash.replace('#ww-', ''); const hi = cards.findIndex(c => c.id === 'ww-' + h); if (hi > 0) show(hi);
  // Handy: die Stellen-Leiste zeigt einmal kurz, dass sie sich wischen lässt
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); if (list.scrollWidth <= list.clientWidth + 4) return;
      setTimeout(() => { list.scrollTo({ left: 120, behavior: 'smooth' }); setTimeout(() => list.scrollTo({ left: 0, behavior: 'smooth' }), 900); }, 1200); }, { threshold: .6 });
    io.observe(list);
  }
  update();
})();
