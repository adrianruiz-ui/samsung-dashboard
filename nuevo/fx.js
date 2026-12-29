/* ===== Acabado e interacción: pastillas que se deslizan, tarjetas con profundidad, entrada al hacer scroll, orbe de Pregúntale y menú radial ===== */
(() => {
  /* 1. Pastillas: la selección se desliza de una opción a otra en lugar de saltar */
  const place = g => { let t = g.querySelector(':scope > .pth'); if (!t) { t = document.createElement('span'); t.className = 'pth'; t.setAttribute('aria-hidden', 'true'); g.prepend(t); g.classList.add('pt'); }
    const on = g.querySelector(':scope > button[aria-pressed="true"]'); if (!on || !on.offsetWidth) { t.style.opacity = 0; return; } t.style.opacity = 1; t.style.width = on.offsetWidth + 'px'; t.style.transform = `translateX(${on.offsetLeft}px)`; };
  const allP = () => $$('.pills').forEach(place);
  new MutationObserver(ms => { const gs = new Set(); ms.forEach(m => { if (m.type === 'attributes') { const g = m.target.parentNode; g && g.classList && g.classList.contains('pills') && gs.add(g); return; }
    m.addedNodes.forEach(n => { if (n.nodeType !== 1 || n.classList.contains('pth')) return; if (n.classList.contains('pills')) gs.add(n); n.querySelectorAll('.pills').forEach(g => gs.add(g)); const up = n.parentNode; up && up.classList && up.classList.contains('pills') && gs.add(up); }); }); gs.forEach(place); })
    .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed'] });
  allP(); addEventListener('resize', allP); document.fonts && document.fonts.ready.then(allP);

  /* 2. Tarjetas de contenido con profundidad: se inclinan hacia el cursor; en pantallas angostas, la del centro queda al frente */
  if (!RM && matchMedia('(hover:hover)').matches) { let cur = null; const rst = () => { if (cur) { cur.style.transform = ''; cur = null; } };
    document.addEventListener('pointermove', e => { const c = e.target.closest ? e.target.closest('.cc') : null; if (cur && cur !== c) rst(); if (!c || c.querySelector('iframe')) return; cur = c; const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      c.style.transform = `perspective(900px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 5).toFixed(2)}deg) translateY(-4px)`; c.style.setProperty('--gx', ((x + .5) * 100).toFixed(0) + '%'); c.style.setProperty('--gy', ((y + .5) * 100).toFixed(0) + '%'); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', rst); }
  if (!RM) document.addEventListener('scroll', e => { const g = e.target; if (!g.classList || !g.classList.contains('ccs') || g.scrollWidth <= g.clientWidth + 4) return; const b = g.getBoundingClientRect(), mid = b.left + b.width / 2;
    [...g.children].forEach(c => { if (c.querySelector('iframe')) { c.style.transform = ''; c.style.opacity = ''; return; } const q = c.getBoundingClientRect(), d = Math.min(1, Math.abs(q.left + q.width / 2 - mid) / b.width); c.style.transform = `scale(${(1 - d * .1).toFixed(3)})`; c.style.opacity = (1 - d * .4).toFixed(2); }); }, true);

  /* 3. Las tarjetas que quedan abajo entran cuando se llega a ellas */
  if (!RM && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    const arm = () => $$('#main > .tile:not(.rv), #main > .chap:not(.rv)').forEach(t => { if (t.getBoundingClientRect().top > innerHeight * .94) { t.classList.add('rv'); io.observe(t); } });
    new MutationObserver(() => requestAnimationFrame(arm)).observe(main, { childList: true }); arm(); }

  /* 4. Orbe de Pregúntale: quieto en espera, se acelera mientras se escribe y se asienta cuando hay respuesta */
  const orb = c => h(`<i class="orb${c || ''}" aria-hidden="true"></i>`); { const s = $('#bAsk svg'); s && s.replaceWith(orb(' s')); }
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('ask')) { const s = n.querySelector('.askh > svg'); s && s.replaceWith(orb()); } }))).observe(document.body, { childList: true });
  let ot; document.addEventListener('input', e => { const a = e.target.closest ? e.target.closest('.ask') : null; if (!a) return; a.classList.add('typing'); a.classList.remove('ans'); clearTimeout(ot); ot = setTimeout(() => { a.classList.remove('typing'); a.classList.toggle('ans', !!e.target.value.trim()); }, 900); });

  /* 5. Menú radial: se arrastra desde el botón hacia una acción y, si se sigue, hasta una de sus opciones. También funciona con clic y con teclado */
  const IC = { ask: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>', flt: '<path d="M4 6h16M7 12h10M10 18h4"/>', per: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>', pau: '<path d="M4 18l5-6 4 3 7-9"/><path d="M15 6h5v5"/>', sp: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>' };
  const opt = (list, cur, f) => list.map(x => ({ t: x[1], on: cur() === x[0], f: () => f(x[0]) }));
  const TOOLS = [{ k: 'ask', t: 'Preguntar a la base', f: () => openAsk() }, { k: 'flt', t: 'Filtros', f: () => openFilters(fab) },
    { k: 'per', t: 'Periodo', subs: () => opt([['w', 'Semana'], ['4', '4 semanas'], ['q', 'Trimestre'], ['y', 'Año']], () => S.pt, v => { S.pt = v; setPer(v); update(); }) },
    { k: 'pau', t: 'Pauta', subs: () => opt([['all', 'Todo'], ['org', 'Orgánico'], ['paid', 'Con pauta']], () => S.pauta, v => { S.pauta = v; setPauta(v); update(); }) },
    { k: 'sp', t: 'Ir a', subs: () => opt(Object.keys(SNAME).map(k => [k, SNAME[k]]), () => S.space, v => go(v)) }];
  const R = 118, ANG = i => 180 + i * 22.5, rad = h(`<div class="rad" data-noprint><div class="rcol" role="group"></div>${TOOLS.map((t, i) => { const a = ANG(i) * Math.PI / 180; return `<button class="rt" data-i="${i}" aria-label="${t.t}" tabindex="-1" style="--x:${(R * Math.cos(a)).toFixed(1)}px;--y:${(R * Math.sin(a)).toFixed(1)}px;--d:${i * 28}ms"><svg viewBox="0 0 24 24">${IC[t.k]}</svg></button>`; }).join('')}<button class="rfab" aria-label="Acciones rápidas" aria-expanded="false" title="Acciones rápidas: arrastra hacia una acción"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button></div>`);
  document.body.appendChild(rad); const fab = $('.rfab', rad), col = $('.rcol', rad), rts = $$('.rt', rad); let open = false, act = -1, subs = [], hot = -1, drag = null;
  const setCol = (i) => { const a = (i < 0 ? 225 : ANG(i)) * Math.PI / 180, rr = R + 44; col.style.left = (rr * Math.cos(a) + (i >= 0 && ANG(i) > 250 ? 26 : 0)).toFixed(1) + 'px'; col.style.top = (rr * Math.sin(a) + (i >= 0 && ANG(i) < 200 ? 20 : 0)).toFixed(1) + 'px';
    subs = i >= 0 && TOOLS[i].subs ? TOOLS[i].subs() : []; col.innerHTML = i < 0 ? '<b>Acciones rápidas</b><small>Arrastra hacia una acción y sigue hasta su opción. También puedes tocar.</small>' : `<b>${TOOLS[i].t}</b>` + (subs.length ? subs.map((s, k) => `<button class="rs${s.on ? ' on' : ''}" data-k="${k}" tabindex="${open ? 0 : -1}">${esc(s.t)}</button>`).join('') : '<small>Suelta para abrir</small>'); hot = -1; };
  const setAct = i => { if (i === act) return; act = i; rts.forEach((b, k) => b.classList.toggle('on', k === i)); rad.classList.toggle('sub', i >= 0 && !!TOOLS[i].subs); setCol(i); };
  const setHot = k => { if (k === hot) return; hot = k; $$('.rs', col).forEach((b, j) => b.classList.toggle('hot', j === k)); };
  const show = v => { if (open === v) return; open = v; rad.classList.toggle('open', v); fab.setAttribute('aria-expanded', v); rts.forEach(b => b.tabIndex = v ? 0 : -1); act = -2; setAct(-1); };
  const run = f => { show(false); f(); };
  fab.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, was: open, moved: false }; try { fab.setPointerCapture(e.pointerId); } catch (x) {} show(true); });
  fab.addEventListener('pointermove', e => { if (!drag) return; const b = fab.getBoundingClientRect(), x = e.clientX - (b.left + b.width / 2), y = e.clientY - (b.top + b.height / 2), d = Math.hypot(x, y); if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) drag.moved = true; if (!drag.moved) return;
    const el = document.elementFromPoint(e.clientX, e.clientY), s = el && el.closest ? el.closest('.rs') : null; if (s) return setHot(+s.dataset.k); setHot(-1);
    if (d < 34) return setAct(-1); if (act >= 0 && TOOLS[act].subs && d > R + 26) return; let a = Math.atan2(y, x) * 180 / Math.PI; if (a < 0) a += 360; if (a < 164 || a > 286) return setAct(-1); setAct(Math.max(0, Math.min(TOOLS.length - 1, Math.round((a - 180) / 22.5)))); });
  const end = e => { if (!drag) return; const g = drag; drag = null; try { fab.releasePointerCapture(e.pointerId); } catch (x) {} if (!g.moved) return g.was ? show(false) : null; if (hot >= 0 && subs[hot]) return run(subs[hot].f); if (act >= 0 && !TOOLS[act].subs) return run(TOOLS[act].f); if (act < 0) show(false); };
  fab.addEventListener('pointerup', end); fab.addEventListener('pointercancel', end);
  fab.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(!open); open && rts[0].focus(); } });
  rts.forEach((b, i) => { b.addEventListener('pointerenter', () => open && !drag && setAct(i)); b.addEventListener('focus', () => open && setAct(i)); b.addEventListener('click', () => { if (!TOOLS[i].subs) return run(TOOLS[i].f); setAct(i); const f = $('.rs', col); f && f.focus(); }); });
  col.addEventListener('click', e => { const s = e.target.closest('.rs'); s && subs[+s.dataset.k] && run(subs[+s.dataset.k].f); });
  document.addEventListener('pointerdown', e => { if (open && !rad.contains(e.target)) show(false); }); document.addEventListener('keydown', e => { if (open && e.key === 'Escape') { show(false); fab.focus(); } });
})();
