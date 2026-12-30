/* ===== Acabado e interacción: pastillas que se deslizan, tarjetas con profundidad, entrada al hacer scroll, orbe de Pregúntale y menú radial ===== */
(() => {
  /* 1. Pastillas: la selección se desliza de una opción a otra en lugar de saltar */
  const place = g => { let t = g.querySelector(':scope > .pth'); if (!t) { t = document.createElement('span'); t.className = 'pth'; t.setAttribute('aria-hidden', 'true'); g.prepend(t); g.classList.add('pt'); onWide(g, () => place(g)); }
    rd(() => { const on = g.querySelector(':scope > button[aria-pressed="true"]'), w = on ? on.offsetWidth : 0, x = on ? on.offsetLeft : 0; return () => { if (!w) { t.style.opacity = 0; return; } t.style.opacity = 1; t.style.width = w + 'px'; t.style.transform = `translateX(${x}px)`; }; }); };
  const allP = () => $$('.pills').forEach(place);
  new MutationObserver(ms => { const gs = new Set(); ms.forEach(m => { if (m.type === 'attributes') { const g = m.target.parentNode; g && g.classList && g.classList.contains('pills') && gs.add(g); return; }
    m.addedNodes.forEach(n => { if (n.nodeType !== 1 || n.classList.contains('pth')) return; if (n.classList.contains('pills')) gs.add(n); n.querySelectorAll('.pills').forEach(g => gs.add(g)); const up = n.parentNode; up && up.classList && up.classList.contains('pills') && gs.add(up); }); }); gs.forEach(place); })
    .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed'] });
  allP(); addEventListener('resize', allP); FONTS.then(allP);

  /* 2. Tarjetas de contenido con profundidad: se inclinan hacia el cursor; en pantallas angostas, la del centro queda al frente */
  if (!RM && matchMedia('(hover:hover)').matches) { let cur = null; const rst = () => { if (cur) { cur.style.transform = ''; cur = null; } };
    document.addEventListener('pointermove', e => { const c = e.target.closest ? e.target.closest('.ccs:not(.fan) .cc') : null; /* en el abanico no: su lugar va en el mismo transform y la carta saltaba al centro */ if (cur && cur !== c) rst(); if (!c || c.querySelector('iframe')) return; cur = c; const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      c.style.transform = `perspective(900px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 5).toFixed(2)}deg) translateY(-4px)`; c.style.setProperty('--gx', ((x + .5) * 100).toFixed(0) + '%'); c.style.setProperty('--gy', ((y + .5) * 100).toFixed(0) + '%'); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', rst); }
  if (!RM) document.addEventListener('scroll', e => { const g = e.target; if (!g.classList || !g.classList.contains('ccs') || g.scrollWidth <= g.clientWidth + 4) return; const b = g.getBoundingClientRect(), mid = b.left + b.width / 2;
    [...g.children].forEach(c => { if (c.querySelector('iframe')) { c.style.transform = ''; c.style.opacity = ''; return; } const q = c.getBoundingClientRect(), d = Math.min(1, Math.abs(q.left + q.width / 2 - mid) / b.width); c.style.transform = `scale(${(1 - d * .1).toFixed(3)})`; c.style.opacity = (1 - d * .4).toFixed(2); }); }, true);

  /* 3. Las tarjetas que quedan abajo entran cuando se llega a ellas */
  if (!RM && 'IntersectionObserver' in window) { /* Entrada coreografiada: lo que entra junto no entra de golpe. Primero el título del capítulo, luego sus tarjetas de izquierda a derecha,
       y dentro de cada tarjeta sus marcas (barras, tacómetros, renglones, piezas) un momento después. `cho` solo vive mientras dura la entrada */
    const io = new IntersectionObserver(es => { const l = es.filter(e => e.isIntersecting).map(e => [e.target, e.boundingClientRect]).sort((x, y) => x[1].top - y[1].top || x[1].left - y[1].left);
      l.forEach(([t], i) => { const d = Math.min(i * 90, 360); io.unobserve(t); if (d) t.style.transitionDelay = d + 'ms'; t.style.setProperty('--cd', d + 'ms'); TCH ? t.classList.add('in') : t.classList.add('in', 'cho'); setTimeout(() => { t.style.transitionDelay = ''; t.style.removeProperty('--cd'); t.classList.remove('cho'); }, d + 2000); }); }, { rootMargin: '0px 0px -6% 0px' });
    /* Primero se mide todo y después se marca: marcar una por una obligaba a acomodar la página una vez por tarjeta */
    const arm = () => { const l = $$('#main > .tile:not(.rv), #main > .chap:not(.rv), #main > .brg:not(.rv)').filter(t => t.getBoundingClientRect().top > VH * .94); return () => l.forEach(t => { t.classList.add('rv'); io.observe(t); }); };
    let armQ = 0; new MutationObserver(() => { if (armQ) return; armQ = 1; rd(() => { armQ = 0; return arm(); }); }).observe(main, { childList: true }); arm()(); }

  /* 4. Orbe de Pregúntale: quieto en espera, se acelera mientras se escribe y se asienta cuando hay respuesta */
  const orb = c => h(`<i class="orb${c || ''}" aria-hidden="true"></i>`); { const s = $('#bAsk svg'); s && s.replaceWith(orb(' s')); }
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('ask')) { const s = n.querySelector('.askh > svg'); s && s.replaceWith(orb()); } }))).observe(document.body, { childList: true });
  let ot; document.addEventListener('input', e => { const a = e.target.closest ? e.target.closest('.ask') : null; if (!a) return; a.classList.add('typing'); a.classList.remove('ans'); clearTimeout(ot); ot = setTimeout(() => { a.classList.remove('typing'); a.classList.toggle('ans', !!e.target.value.trim()); }, 900); });

  /* 5. Menú radial: se arrastra desde el botón hacia una acción y, si se sigue, hasta una de sus opciones. También funciona con clic y con teclado */
  const IC = { ask: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>', flt: '<path d="M4 6h16M7 12h10M10 18h4"/>', per: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>', pau: '<path d="M4 18l5-6 4 3 7-9"/><path d="M15 6h5v5"/>', sp: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>' };
  const opt = (list, cur, f) => list.map(x => ({ t: x[1], on: cur() === x[0], f: () => f(x[0]) }));
  const TOOLS = [{ k: 'ask', t: 'Preguntar a la base', f: () => openAsk() }, { k: 'flt', t: 'Filtros', f: () => openFilters(fab) },
    { k: 'per', t: 'Periodo', subs: () => opt([['w', 'Semana'], ['m', 'Mes'], ['y', 'Año']], () => S.pt, v => setPt(v)) },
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
  /* Al bajar, el botón se aparta para no tapar cifras; vuelve al subir, al final de la página o al acercar el puntero a su esquina */
  let ry = scrollY, away = false; const aw = v => { if (v === away) return; away = v; rad.classList.toggle('aw', v); };
  onScr(y => { const d = y - ry; if (Math.abs(d) < 6) return; ry = y; if (open) return; const v = VW <= 640 && y < 140 || d > 0 && y > 80 && y + VH < document.documentElement.scrollHeight - 60; return () => aw(v); });
  if (VW <= 640) aw(true); /* en teléfono, arriba de la página esos mismos botones ya están a la vista y aquí taparía el tacómetro */
  if (!TCH) document.addEventListener('pointermove', e => { if (away && e.clientX > innerWidth - 110 && e.clientY > innerHeight - 110) aw(false); }, { passive: true });
  fab.addEventListener('focus', () => aw(false));
  document.addEventListener('pointerdown', e => { if (open && !rad.contains(e.target)) show(false); }); document.addEventListener('keydown', e => { if (open && e.key === 'Escape') { show(false); fab.focus(); } });

  /* 6. Desplegables propios: el <select> guarda el valor, pero lo que se ve y se abre es del tablero */
  const vDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value'); let ddOpen = null;
  const ddClose = () => { if (!ddOpen) return; const { m, b } = ddOpen; ddOpen = null; b.setAttribute('aria-expanded', 'false'); m.classList.remove('in'); setTimeout(() => m.remove(), 180); };
  const dd = sel => { if (sel.dataset.dd) return; sel.dataset.dd = 1; const lab = sel.getAttribute('aria-label') || '';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'dd'; b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'; sel.after(b); sel.classList.add('ddn'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    const sync = () => { const o = sel.options[sel.selectedIndex], t = o ? o.textContent : ''; b.firstChild.textContent = t; b.setAttribute('aria-label', lab ? lab + ': ' + t : t); b.style.display = sel.style.display; };
    Object.defineProperty(sel, 'value', { configurable: true, get() { return vDesc.get.call(sel); }, set(v) { vDesc.set.call(sel, v); sync(); } });
    new MutationObserver(sync).observe(sel, { childList: true, attributes: true, attributeFilter: ['style'] }); sel.addEventListener('change', sync); sync();
    const open = () => { ddClose(); const m = document.createElement('div'), cur = sel.selectedIndex; m.className = 'ddm'; m.setAttribute('role', 'listbox'); lab && m.setAttribute('aria-label', lab);
      m.innerHTML = [...sel.options].map((o, i) => o.hidden ? '' : `<button type="button" role="option" data-i="${i}" aria-selected="${i === cur}"><span>${esc(o.textContent)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`).join('');
      document.body.appendChild(m); const r = b.getBoundingClientRect(), mh = Math.min(m.scrollHeight + 12, 336), up = r.bottom + mh + 12 > innerHeight && r.top - mh - 12 > 0;
      m.style.minWidth = Math.max(r.width, 176) + 'px'; m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + 'px'; m.style.top = (up ? r.top - mh - 6 : r.bottom + 6) + 'px'; m.classList.toggle('up', up);
      const its = [...m.children], at = its.findIndex(x => +x.dataset.i === cur), pick = i => { ddClose(); if (i !== sel.selectedIndex) { sel.selectedIndex = i; sel.dispatchEvent(new Event('change', { bubbles: true })); } b.focus({ preventScroll: true }); };
      if (its[at]) m.scrollTop = its[at].offsetTop - mh / 2 + 17; (its[at] || its[0]) && (its[at] || its[0]).focus({ preventScroll: true });
      requestAnimationFrame(() => m.classList.add('in')); b.setAttribute('aria-expanded', 'true'); ddOpen = { m, b };
      m.addEventListener('click', e => { const t = e.target.closest('button'); t && pick(+t.dataset.i); });
      m.addEventListener('keydown', e => { const k = its.indexOf(document.activeElement), to = n => { const t = its[Math.max(0, Math.min(its.length - 1, n))]; t && t.focus(); };
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); to(k + (e.key === 'ArrowDown' ? 1 : -1)); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); to(e.key === 'Home' ? 0 : its.length - 1); }
        else if (e.key === 'Escape') { e.stopPropagation(); ddClose(); b.focus({ preventScroll: true }); } else if (e.key === 'Tab') ddClose();
        else if (e.key.length === 1 && e.key !== ' ') { const c = e.key.toLowerCase(), hit = (x, j) => x.textContent.trim().toLowerCase().startsWith(c); let n = its.findIndex((x, j) => j > k && hit(x)); if (n < 0) n = its.findIndex(hit); n >= 0 && to(n); } }); };
    b.addEventListener('click', () => ddOpen && ddOpen.b === b ? ddClose() : open());
    b.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } }); };
  document.addEventListener('pointerdown', e => { if (ddOpen && !ddOpen.m.contains(e.target) && !ddOpen.b.contains(e.target)) ddClose(); }, true);
  addEventListener('scroll', e => { if (!ddOpen || e.target === ddOpen.m) return; const r = ddOpen.b.getBoundingClientRect(), m = ddOpen.m; if (r.bottom < 0 || r.top > innerHeight) return ddClose(); m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + 'px'; m.style.top = (m.classList.contains('up') ? r.top - m.offsetHeight - 6 : r.bottom + 6) + 'px'; }, true); addEventListener('resize', ddClose);

  /* 7. Contenidos que se ven solos: el reproductor oficial se monta cuando su tarjeta se acerca a la pantalla. Los que piden un ancho fijo (Instagram, X, LinkedIn…) se escalan al ancho de la tarjeta */
  /* Instagram entrega su tarjeta completa (cabecera, pieza y pie con botones). Aquí se deja solo la pieza: la cabecera mide 54 px y el pie hasta 157 px con el reproductor a 326 px de ancho,
     y el propio reproductor avisa su alto total. Un Reel llena la tarjeta; una foto o carrusel se ve completa, centrada sobre fondo oscuro. */
  const IGW = 326, IGH = 54, IGF = 157;
  const fitIg = cv => { const W = cv.clientWidth, H = cv.clientHeight, f = cv.querySelector('iframe'), w = cv.querySelector('.cvw'); if (!W || !H || !f || !w) return; const hm = +cv.dataset.hm || IGW * 1.25, s = cv.dataset.ig === 'reel' ? Math.max(W / IGW, H / hm) : Math.min(W / IGW, H / hm), mw = Math.min(W, IGW * s), mh = Math.min(H, hm * s);
    w.style.cssText = `left:${((W - mw) / 2).toFixed(1)}px;top:${((H - mh) / 2).toFixed(1)}px;width:${mw.toFixed(1)}px;height:${mh.toFixed(1)}px`;
    f.style.cssText = `inset:auto;left:${((mw - IGW * s) / 2).toFixed(1)}px;top:${(-IGH * s - (hm * s - mh) / 2).toFixed(1)}px;width:${IGW}px;height:${Math.ceil(IGH + hm + IGF + 60)}px;transform:scale(${s.toFixed(4)});transform-origin:0 0`; };
  addEventListener('message', e => { if (e.origin !== 'https://www.instagram.com') return; let d = e.data; try { if (typeof d === 'string') d = JSON.parse(d); } catch (x) { return; } if (!d || d.type !== 'MEASURE' || !d.details || !(d.details.height > 0)) return;
    const f = [...document.querySelectorAll('.cv[data-ig] iframe')].find(x => x.contentWindow === e.source); if (!f) return; const cv = f.closest('.cv'); cv.dataset.hm = Math.max(170, Math.min(600, d.details.height - IGH - IGF)); cv.classList.add('ok'); fitIg(cv); });
  /* Piezas que son una tarjeta (X, Threads, Facebook, LinkedIn; clase «pc»): flotan sobre el marco oscuro con un margen parejo, centradas con su alto real.
     Si la tarjeta es un poco más alta que el marco se encoge hasta caber (máximo 20%); si aun así no cabe, empieza arriba y el marco la corta. Nunca queda un bloque blanco. */
  const PCP = 8, PCH = 1500;
  const fitS = cv => { const W = cv.clientWidth, H = cv.clientHeight, fw = +cv.dataset.fw, f = cv.querySelector('iframe.sc'), eh = +cv.dataset.eh; if (!W || !fw) return;
    if (cv.classList.contains('pc')) { let s = (W - 2 * PCP) / fw; const av = H - 2 * PCP; if (eh && H && eh * s > av) s = Math.max(av / eh, s * .8); cv.style.setProperty('--s', s.toFixed(4));
      if (f && H) { f.style.height = Math.ceil(eh || PCH) + 'px'; f.style.left = ((W - fw * s) / 2).toFixed(1) + 'px'; f.style.top = (eh && eh * s < av ? (H - eh * s) / 2 : PCP).toFixed(1) + 'px'; } return; }
    const s = W / fw; cv.style.setProperty('--s', s.toFixed(4)); if (f && eh && H) { f.style.height = Math.ceil(eh) + 'px'; f.style.top = (eh * s < H ? (H - eh * s) / 2 : 0).toFixed(1) + 'px'; } };
  addEventListener('message', e => { let hh = 0, fbw = 0; if (e.origin === 'https://platform.twitter.com') { const d = e.data && e.data['twttr.embed']; if (d && d.method === 'twttr.private.resize' && d.params && d.params[0]) hh = +d.params[0].height; } else if (/^https:\/\/www\.threads\.(net|com)$/.test(e.origin)) hh = +e.data;
    else if (e.origin === 'https://www.facebook.com' && typeof e.data === 'string' && /(^|&)type=resize(&|$)/.test(e.data)) { const q = new URLSearchParams(e.data); hh = +q.get('height'); fbw = +q.get('width'); } if (!(hh > 40)) return;
    const f = [...document.querySelectorAll('.cv iframe.sc')].find(x => x.contentWindow === e.source); if (!f) return; const cv = f.closest('.cv'); cv.dataset.eh = Math.min(2400, hh);
    if (cv.classList.contains('fb') && fbw > 100) { cv.dataset.fw = fbw; cv.style.setProperty('--fw', fbw + 'px'); } if (cv.classList.contains('pc')) cv.classList.add('rdy'); fitS(cv); });
  const fit = cv => cv.dataset.ig ? fitIg(cv) : fitS(cv), ro = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => fit(e.target))) : null;
  /* Reproductores que se conservan. Cada vez que una rejilla se rearma (otro orden, otro filtro, otro espacio) sus reproductores ya cargados se guardan
     fuera de pantalla y vuelven a su tarjeta si la misma pieza reaparece: así no se pide el mismo video una y otra vez, que es cuando las redes dejan el marco vacío.
     Solo se guardan los que nadie tocó (uno que se está reproduciendo se destruye, para que no siga sonando escondido). Requiere moveBefore; sin él todo sigue como antes. */
  const PARK = document.createElement('div'), canMove = 'moveBefore' in Element.prototype, PKEEP = 22; PARK.id = 'cvPark'; PARK.setAttribute('aria-hidden', 'true'); PARK.inert = true; document.body.appendChild(PARK);
  addEventListener('blur', () => { const a = document.activeElement, cv = a && a.tagName === 'IFRAME' && a.closest('.cv'); if (cv) cv.dataset.used = '1'; });
  window.cvPark = root => { if (!canMove || !root || root === PARK) return; root.querySelectorAll('.cv.au.on').forEach(cv => { if (cv.dataset.used || cv.classList.contains('gone') || !cv.querySelector('iframe') || cv.classList.contains('tk') && !cv.dataset.rdy) return; const k = cv.dataset.src; [...PARK.children].forEach(x => x.dataset.src === k && x.remove()); try { PARK.moveBefore(cv, null); } catch (e) {} }); while (PARK.children.length > PKEEP) PARK.firstElementChild.remove(); };
  const take = cv => { if (!canMove || !cv.parentNode || cv.parentNode === PARK) return false; const k = cv.dataset.src, old = [...PARK.children].find(x => x.dataset.src === k); if (!old) return false; if (cv.classList.contains('tk') && !old.dataset.rdy) { old.remove(); return false; } try { cv.parentNode.moveBefore(old, cv); } catch (e) { old.remove(); return false; } cv.remove(); ro || (old.dataset.fw || old.dataset.ig) && fit(old); return true; };
  /* TikTok: su reproductor se queda en blanco cuando se piden varios muy seguidos (comprobado con reproductores reales: el documento carga, pero el
     reproductor no arranca y no manda su aviso "[tea-sdk]ready"; pedido de nuevo un par de segundos después, sí arranca). Por eso se piden con cuentagotas
     (hasta 3 de golpe y después uno cada 1.6 s) y, si uno no avisa que arrancó, se vuelve a pedir, hasta 3 veces. El reintento solo se usa cuando ya se
     vio llegar ese aviso en la sesión: si TikTok dejara de mandarlo, no se recarga nada a ciegas. */
  const TQ = [], TGAP = 1600; let tTok = 3, tLast = performance.now(), tTimer = 0, tSeen = false;
  const tPump = () => { const now = performance.now(); tTok = Math.min(3, tTok + (now - tLast) / TGAP); tLast = now;
    while (tTok >= 1 && TQ.length) { const cv = TQ.splice(Math.max(0, TQ.findIndex(x => !x.dataset.mini)), 1)[0]; if (!cv.isConnected || cv.dataset.rdy) continue; if (cv.dataset.mini) { if (miVis.has(cv)) { tTok--; miMount(cv); } continue; } tTok--; tStart(cv); } /* primero las tarjetas, después las miniaturas de los renglones */
    clearTimeout(tTimer); if (TQ.length) tTimer = setTimeout(tPump, Math.max(60, (1 - tTok) * TGAP + 20)); };
  const tStart = cv => { const n = +cv.dataset.tries || 0; cv.dataset.tries = n + 1; const f = cv.querySelector('iframe'); if (f) f.src = cv.dataset.src; else mount(cv);
    setTimeout(() => { if (!cv.isConnected || cv.dataset.rdy || cv.dataset.used || cv.parentNode === PARK) return; const t = cv.querySelector('.cld');
      if (tSeen && n < 3) { TQ.includes(cv) || TQ.push(cv); tPump(); } else { cv.classList.add('tko'); if (t) t.textContent = 'TikTok no mostró el video aquí: ábrelo con la liga de abajo'; } }, 4200); };
  addEventListener('message', e => { if (e.origin !== 'https://www.tiktok.com') return; const f = [...document.querySelectorAll('.cv.tk iframe')].find(x => x.contentWindow === e.source); if (!f) return; tSeen = true; const cv = f.closest('.cv'); cv.dataset.rdy = '1'; cv.classList.add('rdy'); });
  /* Miniaturas de los renglones (`.rth[data-mini]`): el reproductor oficial, encogido, sin interacción. Solo en computadora, solo en renglones que llevan un momento a la vista
     y nunca más de MIMAX a la vez: al pasar de ahí se sueltan los que ya salieron de pantalla y vuelven a su dibujo. */
  const MIMAX = 14, miVis = new Set(), miOn = [], MIW = { tk: 325, fv: 350, pc: 350 };
  const miDrop = t => { const f = t.querySelector('iframe'); f && f.remove(); t.classList.remove('mon'); delete t.dataset.rdy; const i = miOn.indexOf(t); i >= 0 && miOn.splice(i, 1); };
  const miReady = t => { if (!t.isConnected) return; t.dataset.rdy = '1'; t.classList.add('mon'); };
  const miMount = t => { if (t.querySelector('iframe') || !t.isConnected) return; for (let i = 0; i < miOn.length;) { if (!miOn[i].isConnected) miOn.splice(i, 1); else i++; }
    while (miOn.length >= MIMAX) { const v = miOn.find(x => !miVis.has(x)); if (!v) return; miDrop(v); }
    const f = document.createElement('iframe'), k = t.dataset.mk, w = MIW[k], W = t.offsetWidth, H = t.offsetHeight, s = k === 'tk' ? W * 1.22 / w : k === 'fv' ? W * 1.12 / w : W / w, h = k === 'pc' ? Math.ceil(H / s) : k === 'tk' ? 578 : 622;
    f.title = 'Miniatura del contenido'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.scrolling = 'no'; f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.style.cssText = `width:${w}px;height:${h}px;left:${k === 'fv' ? ((W - w * s) / 2).toFixed(1) : 0}px;top:${k === 'pc' ? 0 : ((H - h * s) / 2).toFixed(1)}px;transform:scale(${s.toFixed(4)})`;
    f.addEventListener('load', () => { if (k !== 'tk') setTimeout(miReady, k === 'fv' ? 500 : 900, t); else setTimeout(() => { if (t.isConnected && !t.dataset.rdy && f.parentNode === t) { const n = +t.dataset.tries || 0; miDrop(t); if (tSeen && n < 2) { t.dataset.tries = n + 1; miAsk(t); } } }, 6000); });
    f.src = t.dataset.mini; t.appendChild(f); miOn.push(t); };
  const miAsk = t => { if (t.dataset.mk === 'tk') { TQ.includes(t) || TQ.push(t); tPump(); } else miMount(t); };
  const mio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { const t = e.target; if (!e.isIntersecting) { miVis.delete(t); return; } miVis.add(t); if (!t.querySelector('iframe')) setTimeout(() => miVis.has(t) && t.isConnected && miAsk(t), 160); }), { threshold: .4 }) : null;
  addEventListener('message', e => { if (e.origin !== 'https://www.tiktok.com') return; const f = [...document.querySelectorAll('.rth[data-mk="tk"] iframe')].find(x => x.contentWindow === e.source); if (f) { tSeen = true; setTimeout(miReady, 120, f.parentNode); } });
  const queue = cv => { if (cv.querySelector('iframe')) return; if (cv.classList.contains('tk')) { TQ.includes(cv) || TQ.push(cv); tPump(); } else mount(cv); };
  const mount = cv => { if (!cv.dataset.src || cv.querySelector('iframe')) return; const f = document.createElement('iframe'); f.title = cv.dataset.ttl || 'Contenido'; f.allow = 'autoplay; encrypted-media; picture-in-picture; clipboard-write; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; if (cv.dataset.fn) f.name = cv.dataset.fn; f.scrolling = 'no'; /* ningún reproductor muestra su propia barra de desplazamiento: en equipos con barras siempre visibles le robaba ancho a la pieza y dejaba una franja (clara en X y LinkedIn, negra en Instagram) */
    if (cv.dataset.fw) { f.className = 'sc'; cv.style.setProperty('--fw', cv.dataset.fw + 'px'); cv.style.setProperty('--ft', (cv.dataset.ft || 0) + 'px'); ro ? ro.observe(cv) : fit(cv); } /* el observador mide ya acomodada la página, antes de pintar: medir aquí la obligaba a acomodarse una vez más por reproductor */
    f.addEventListener('load', () => { cv.classList.add('on'); if (cv.dataset.nh) { cv.classList.add('rdy'); fitS(cv); } else if (cv.classList.contains('pc')) setTimeout(() => { if (!cv.isConnected || cv.classList.contains('rdy') || f.parentNode !== cv) return; if (!cv.dataset.rt) { cv.dataset.rt = '1'; f.src = cv.dataset.src; return; } /* a veces la red no termina de armar la pieza y no avisa su alto: se pide una vez más antes de mostrarla con un alto estimado */ cv.dataset.eh = cv.dataset.eh || cv.dataset.eh0 || 425; cv.classList.add('rdy'); fitS(cv); }, 4500); if (cv.dataset.ig) setTimeout(() => { if (!cv.classList.contains('ok') && cv.isConnected) { cv.classList.remove('on'); cv.classList.add('gone'); const t = cv.querySelector('.cld'); if (t) t.textContent = 'Esta publicación ya no está disponible en Instagram'; } }, 9000); }); cv.classList.add('ld'); cv.dataset.at = Math.round(performance.now()); f.src = cv.dataset.src;
    if (cv.dataset.ig) { const w = document.createElement('div'); w.className = 'cvw'; w.appendChild(f); cv.appendChild(w); ro ? ro.observe(cv) : fitIg(cv); } else cv.appendChild(f); };
  /* En teléfono los reproductores se piden con la página quieta: mientras algo se mueve (una hoja que entra, un cambio de periodo, el dedo desplazando) esperan su turno,
     y entran de uno en uno, el siguiente cuando el anterior terminó de cargar. Ahí cada reproductor carga el código de su red en el mismo hilo que mueve la página; pedirlo a media animación la traba.
     Ninguno espera más de 6 s. En computadora cada reproductor corre aparte y se pide de inmediato. */
  const CALM = TCH;
  ['https://www.instagram.com', 'https://i.ytimg.com', 'https://www.tiktok.com', 'https://www.facebook.com'].forEach(u => { const l = document.createElement('link'); l.rel = 'preconnect'; l.href = u; document.head.appendChild(l); }); /* la conexión con cada red queda abierta antes de la primera portada */
  const CQ = []; let cqT = 0, cqL = null, cqAt = 0; /* cqL: el último que se pidió; el siguiente espera a que ese termine de cargar */
  const cqRun = () => { cqT = 0; if (!CQ.length) return; const now = performance.now(), free = !cqL || !cqL.isConnected || cqL.classList.contains('on') && now - cqAt > 700 || now - cqAt > 3500, calm = now > MOVT + (CQ[0].cv.closest('.sheet') ? 700 : 0) && (!SP.size || now - CQ[0].t > 900);
    if (free && (calm || now - CQ[0].t > 6000)) { const x = CQ.shift(); if (x.cv.isConnected && x.cv.parentNode !== PARK) { cqL = x.cv; cqAt = now; queue(x.cv); } } if (CQ.length) cqT = setTimeout(cqRun, 90); };
  /* En computadora la cubierta ya está a la vista, así que los reproductores entran cuando termina el movimiento de entrada (o a los 900 ms) y de uno en uno:
     diez marcos creados a media entrada (el muro de Creatividad) le costaban cinco cuadros */
  const DQ = []; let dqT = 0, dqAt = 0; const dqGo = ms => { dqT = dqT || setTimeout(dqRun, ms); };
  const dqRun = () => { dqT = 0; const now = performance.now(); if (!DQ.length) return; if ((now < MOVT || SP.size) && now - dqAt < 900) return dqGo(60);
    let cv; while ((cv = DQ.shift()) && !(cv.isConnected && cv.parentNode !== PARK && !cv.querySelector('iframe'))); cv && requestAnimationFrame(() => cv.isConnected && queue(cv)); if (DQ.length) dqGo(70); };
  const ask = cv => { if (!CALM) { if (!DQ.length) dqAt = performance.now(); DQ.includes(cv) || DQ.push(cv); dqGo(30); return; } CQ.some(x => x.cv === cv) || CQ.push({ cv, t: performance.now() }); cqT || (cqT = setTimeout(cqRun, 40)); };
  const eio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { eio.unobserve(e.target); ask(e.target); } }), { rootMargin: CALM ? '160px' : '900px' }) : null;
  /* Reproductores listos antes de llegar: con la página quieta, los de las piezas más altas y más bajas del periodo se montan fuera de pantalla, uno cada 1.2 s.
     Cuando su tarjeta aparece, `take` le pasa el reproductor ya cargado. */
  let preT = 0; window.cvPre = list => { clearTimeout(preT); if (!canMove) return; const l = list.slice(), next = () => { const o = l.shift(); if (!o) return; const src = embedOf(o).src;
      if (![...document.querySelectorAll('.cv.au')].some(x => x.dataset.src === src)) { const b = document.createElement('div'); b.innerHTML = cvHTML(o, PL[o.p], `${FM[o.f]} · ${o.d}`); const cv = b.querySelector('.cv.au'); if (cv) { while (PARK.children.length >= PKEEP) PARK.firstElementChild.remove(); PARK.appendChild(cv); queue(cv); } }
      preT = setTimeout(restRun, 1200, next); }; preT = setTimeout(restRun, 900, next); };
  /* Al cerrar la ficha: un reproductor que apenas está arrancando ocupa justo los cuadros del cierre, y uno que ya suena debe callarse. Se quitan antes de mover la hoja; los demás se guardan al final */
  window.cvDrop = root => root.querySelectorAll('.cv.au iframe').forEach(f => { const cv = f.closest('.cv'); if (cv.dataset.used || performance.now() - (+cv.dataset.at || 0) < 2400) { f.remove(); cv.classList.remove('ld', 'on', 'rdy'); cv.classList.add('off'); } });
  /* Instagram: la portada se cambia por su reproductor al acercarse al botón; en la ficha de computadora, solo, con la página quieta */
  document.addEventListener('pointerover', e => { const b = e.pointerType === 'mouse' && e.target.closest && e.target.closest('.cv.igc .cplay'); if (b) setTimeout(() => b.isConnected && b.matches(':hover') && igLive(b, 1), 90); });
  window.cvAsk = (cv, now) => now ? queue(cv) : eio ? eio.observe(cv) : ask(cv);
  const scan = n => { if (n.nodeType !== 1) return; if (!CALM) n.querySelectorAll('.ficL .cv.igc').forEach(cv => setTimeout(restRun, 500, () => cv.isConnected && cv.classList.contains('igc') && cv.classList.contains('th') && igLive(cv.querySelector('.cplay'), 1))); if (mio && !CALM) (n.matches('.rth[data-mini]') ? [n] : n.querySelectorAll('.rth[data-mini]')).forEach(t => mio.observe(t)); if (n.matches('select')) dd(n); else n.querySelectorAll('select').forEach(dd); if (n === PARK || n.parentNode === PARK) return; (n.matches('.cv.au') ? [n] : [...n.querySelectorAll('.cv.au')]).forEach(cv => { if (cv.querySelector('iframe') || take(cv)) return; eio ? eio.observe(cv) : ask(cv); }); };
  /* Concordancia de número en todo lo que se pinta ("1 videos" pasa a "1 video"), venga de donde venga */
  const agree = n => { if (n.nodeType === 1) sgDom(n); else if (n.nodeType === 3 && n.data.length > 3 && n.data.indexOf('1 ') >= 0) { const t = sg1(n.data); if (t !== n.data && !(n.parentElement && n.parentElement.closest(SGX))) n.data = t; } };
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { scan(n); agree(n); n.isConnected && giDom(n); }))).observe(document.body, { subtree: true, childList: true }); scan(document.body); giDom(document.body);
})();
