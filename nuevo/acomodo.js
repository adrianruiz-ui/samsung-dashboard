/* ===== Las cosas viajan a su lugar =====
   trv(): renglones o tarjetas que cambian de orden van de su lugar anterior al nuevo. Solo se mueven los que están a la vista, y los mueve el compositor.
   Tablas con encabezados que ordenan, contenidos a un lado de la gráfica y abanico de piezas. */
function trv(box, sel, mutate) { if (!box || RM || !document.body.animate) return mutate(); const id = e => e.dataset.key || e.dataset.i || e.dataset.f, near = r => r.bottom > -60 && r.top < VH + 60;
  const was = new Map($$(sel, box).map(e => [id(e), e.getBoundingClientRect()])); mutate(); if (!was.size) return;
  const mv = []; $$(sel, box).forEach(e => { const b = e.getBoundingClientRect(), a = was.get(id(e)); if (!near(b) && !(a && near(a))) return; mv.push([e, a, b]); });
  let k = 0; mv.sort((x, y) => x[2].top - y[2].top || x[2].left - y[2].left).forEach(([e, a, b]) => { const o = { duration: 520, delay: Math.min(k++, 14) * 14, easing: 'cubic-bezier(.22,1,.3,1)', fill: 'backwards' };
    if (!a) { e.animate([{ opacity: 0 }, { opacity: 1 }], { ...o, duration: 300 }); return; }
    /* Lo que viene de muy lejos entra desde el borde de la pantalla, no desde diez pantallas abajo */
    const dx = a.left - b.left, dy = Math.max(-VH * .7, Math.min(VH * .7, a.top - b.top)); if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    e.classList.add('trv'); e.style.zIndex = dy > 0 ? 2 : 1; const an = e.animate([{ transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)` }, { transform: 'none' }], o); an.onfinish = an.oncancel = () => { e.classList.remove('trv'); e.style.zIndex = ''; }; }); }

/* ---- Las barras viajan de un periodo a otro ----
   Al cambiar de semana, mes o filtro una tarjeta se vuelve a escribir. vjA(el) toma nota de dónde estaba cada barra antes y, ya escrita la nueva, la lleva de su valor anterior al actual.
   Se reconoce la misma barra por el texto de su renglón sin cifras; si no tiene texto (columnas), por su lugar. Solo lo que está a la vista, y lo mueve el compositor. */
const VJR = /(?:^|[;\s])(?:width|height|flex|--[a-z]+|left|top):|scale/, vjL = el => { const l = []; for (const e of el.querySelectorAll('[style]:empty,[style*="--"] :empty')) { if (e.namespaceURI.endsWith('svg') || /^(IMG|BR|INPUT|IFRAME|VIDEO)$/.test(e.tagName) || e.closest(".cc,.fan,.rth,.sk")) continue; const s = e.hasAttribute('style') ? e : e.closest('[style*="--"]'); if (!VJR.test(s.getAttribute('style'))) continue; l.push(e); if (l.length > 90) return []; } return l; };
const vjK = (el, l) => { const n = new Map(); return l.map(e => { let r = e.parentElement, t = ''; for (let i = 0; i < 4 && r && r !== el; i++, r = r.parentElement) { t = r.textContent.replace(/[\d.,%×▲▼+\-–—]+|\b(mil|publicaci[oó]n(es)?|videos?|posts?|contenidos?|pts)\b/g, '').replace(/\s+/g, ' ').trim(); if (t) break; } if (!r || r === el) { r = e.parentElement; t = ''; } const k = e.tagName + '|' + t.slice(0, 60), c = n.get(k) || 0; n.set(k, c + 1); return { e, r, k: k + '#' + c }; }); };
const vjT = (e, r) => { const a = e.getBoundingClientRect(), b = r.getBoundingClientRect(), t = getComputedStyle(e).transform; return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, t: t === 'none' ? '' : t, in: b.bottom > -40 && b.top < VH + 40 }; };
/* Lo mismo para lo que se escribe con innerHTML y no con setH */
const vjH = (el, html) => { const v = vjA(el); el.innerHTML = html; v && v(); };
function vjA(el) { if (RM || LZOFF || !el.firstChild || !el.isConnected || !document.body.animate || document.hidden) return null; const bx = el.getBoundingClientRect(); if (!bx.height || bx.bottom < 0 || bx.top > VH) return null;
  const l = vjL(el); if (!l.length) return null; const was = new Map(vjK(el, l).map(q => [q.k, vjT(q.e, q.r)])), n0 = l.length;
  return () => { const now = vjL(el); if (!now.length) return; const jobs = []; vjK(el, now).forEach(q => { const a = was.get(q.k); if (!a || !a.in || (/\|#/.test(q.k) && now.length !== n0)) return; q.e.getAnimations().forEach(x => x.cancel()); jobs.push([q, a]); });
    jobs.map(([q, a]) => [q.e, a, vjT(q.e, q.r)]).forEach(([e, a, b], i) => { if (!b.in) return; let k0, k1 = 'none'; if (a.t || b.t) { if (!a.t || !b.t || a.t === b.t) return; k0 = a.t; k1 = b.t; } else { if (!b.w || !b.h || Math.abs(a.w - b.w) + Math.abs(a.h - b.h) + Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 1) return; k0 = `translate(${(a.x - b.x).toFixed(1)}px,${(a.y - b.y).toFixed(1)}px) scale(${(a.w / b.w).toFixed(4)},${(a.h / b.h).toFixed(4)})`; }
      const o = { duration: 620, delay: Math.min(i * 10, 160), easing: 'cubic-bezier(.22,1,.3,1)', fill: 'backwards' }; if (!a.t) e.style.transformOrigin = '0 0'; const an = e.animate([{ transform: k0 }, { transform: k1 }], o); if (!a.t) an.onfinish = an.oncancel = () => { e.style.transformOrigin = ''; }; }); }; }

/* ---- Las publicaciones salen de lo que se tocó ----
   saleDe(r, G): al abrir una ventana de contenidos, las portadas que se alcanzan a ver salen del lugar de la barra tocada (o del borde de la ventana más cercano) y se acomodan. r es el rectángulo de la barra, tomado antes de abrir. */
function saleDe(r, G, wait) { if (RM || LZOFF || !r || !SH || !G.animate || G.hidden) return; const el = SH.el, W = el.offsetWidth, H = el.offsetHeight, ex = el.classList.contains('dkS') ? VW - W : el.offsetLeft, ey = el.offsetTop, sc = SH.body.scrollTop, cl = (v, m) => Math.max(18, Math.min(m - 18, v)), ox = cl(r.left + r.width / 2 - ex, W), oy = cl(r.top + r.height / 2 - ey, H);
  const pos = e => { let x = 0, y = 0; while (e && e !== el) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y - sc]; }; let k = 0;
  const jobs = []; for (const c of G.querySelectorAll('.cc')) { const [x, y] = pos(c), w = c.offsetWidth, h = c.offsetHeight; if (y > H || k > 11) break; if (y + h < 0) continue; jobs.push([c, ox - x - w / 2, oy - y - h / 2, k++]); }
  /* Si las portadas quedan más abajo (teléfono, ventana a un lado), salen del reparto cuando se llega a ellas */
  if (jobs.length < 2 || jobs[0][0].offsetHeight && pos(jobs[0][0])[1] > H - 90) { if (G._io || !window.IntersectionObserver) return; G._io = new IntersectionObserver(l => { if (!l.some(x => x.isIntersecting)) return; G._io.disconnect(); const d = $('#qpD .sgt,#qpD .qpx', SH && SH.el || document); d && d.offsetHeight && saleDe(d.getBoundingClientRect(), G, 0); }, { root: SH.body, rootMargin: '0px 0px -120px 0px' }); return G._io.observe(G); }
  jobs.forEach(([c, dx, dy, i]) => { c.getAnimations().forEach(a => a.cancel()); c.animate([{ transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(.16)`, opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], { duration: 640, delay: wait + i * 34, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }); }); }

/* ---- Encabezados que ordenan. Las listas de publicaciones ordenan por el dato completo (no solo por lo que se alcanza a ver); las demás, por la cifra de la celda ---- */
const TBK = [o => PL[o.p] + ' ' + FM[o.f], o => o.w * 10 + (o.wd || 0), o => o.basic, o => o.er, o => o.reach, o => o.vtr, o => o.ix], tbL = new Map(); let tbN = 0;
const tbKeep = l => { const k = 'l' + ++tbN; tbL.set(k, l); if (tbL.size > 24) tbL.delete(tbL.keys().next().value); return k; };
const tbNum = td => { const n = td && [...td.childNodes].find(x => x.nodeType === 3 && x.data.trim()) || td, t = n ? n.textContent.trim() : '', m = t.replace(/,/g, '').match(/-?\d+(\.\d+)?/); return !m || t === '—' ? null : /^</.test(t) ? +m[0] / 2 : +m[0]; };
const tbCmp = (a, b, d) => a == null || b == null ? (a == null) - (b == null) : typeof a === 'string' ? -d * a.localeCompare(b, 'es') : d * (a - b);
function tbSort(tb, i, d) { const B = tb.tBodies[0], rows = [...B.rows], l = tbL.get(tb.dataset.pt); tb._so = [i, d];
  [...tb.tHead.rows[0].cells].forEach((c, k) => c.setAttribute('aria-sort', k !== i ? 'none' : d < 0 ? 'descending' : 'ascending'));
  if (l) { const g = TBK[i], own = new Map(rows.map(r => [r.dataset.i, r])), top = [...l].sort((a, b) => tbCmp(g(a), g(b), d)).slice(0, rows.length); B.replaceChildren(...top.map(o => { const r = own.get('' + o.i); if (r) return r; const n = h(`<table><tbody>${ptRow(o)}</tbody></table>`).querySelector('tr'); wireRow(n); return n; })); return; }
  B.append(...rows.map((r, k) => [r, i ? tbNum(r.cells[i]) : r.cells[0].textContent.trim(), k]).sort((a, b) => tbCmp(a[1], b[1], d) || a[2] - b[2]).map(x => x[0])); }
/* Tras rearmar una tabla se conserva el orden que la persona eligió */
const tbRe = tb => { if (!tb || !tb.tHead || !tb.tHead.rows[0]) return; const ok = tb.tBodies[0] && tb.tBodies[0].rows.length > 1; tb.classList.toggle('srt', ok); if (!ok) return; [...tb.tHead.rows[0].cells].forEach(c => { c.tabIndex = 0; c.hasAttribute('aria-sort') || c.setAttribute('aria-sort', 'none'); }); const s = tb._so; if (s && s[0] < tb.tHead.rows[0].cells.length) tbSort(tb, ...s); };
{ const go1 = e => { const th = e.target.closest && e.target.closest('table.srt thead th'); if (!th) return; e.preventDefault(); e.stopPropagation(); const tb = th.closest('table'), i = th.cellIndex, s = tb._so, d = s && s[0] === i ? -s[1] : -1; untip(); trv(tb.tBodies[0], 'tr', () => tbSort(tb, i, d)); };
  document.addEventListener('click', go1); document.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') go1(e); }); }

/* ===== Contenidos a un lado =====
   En pantallas grandes la ventana de contenidos se acomoda a la derecha y el tablero se recorre para hacerle lugar: la gráfica sigue viva y tocar otro punto cambia lo que se ve al lado.
   El tablero se acomoda una sola vez; lo que se ve moverse es transform y opacity. El botón de la ventana la lleva al centro y la preferencia se recuerda. */
const DKW = 1500, dkW = () => Math.round(Math.max(470, Math.min(570, VW - 68 - 1060))), dkFit = () => VW >= DKW && !RMP() && ['hoy', 'res', 'map', 'cre', 'ctl'].includes(S.space), RMP = () => document.body.classList.contains('present') || document.body.classList.contains('tv');
let dkPref = '1', dkMi = false, dkAn = null; try { dkPref = localStorage.getItem('smx-dk') || '1'; } catch (e) {}
const dkSig = () => [S.pt, S.end, S.mons, S.pauta, S.space, YEAR, Object.entries(S.flt).map(([k, v]) => k + (v instanceof Set ? [...v] : v))].join('|');
const DKI = { side: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M14 5v14"/></svg>', mid: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="3"/><rect x="7.5" y="8.5" width="9" height="7" rx="1.5"/></svg>' };
const dkBtn = on => `<button class="ib dkb" aria-label="${on ? 'Llevar al centro' : 'Dejar a un lado del tablero'}" title="${on ? 'Llevar al centro' : 'Dejar a un lado del tablero'}">${on ? DKI.mid : DKI.side}</button>`;
function dkMain(on, from) { const W = $('.wrap'), B = document.body, f = from && from.isConnected && main.contains(from) ? from.closest('.tile') || from : [...main.children].find(e => e.getBoundingClientRect().bottom > 140), a = W.getBoundingClientRect(), y0 = f ? f.getBoundingClientRect().top : 0;
  if (on) { B.style.setProperty('--dkw', dkW() + 'px'); dkMi = !sideMn(); dkMi && sideMn(true); } else if (dkMi) { sideMn(false); dkMi = false; }
  B.classList.toggle('dk', on); dispatchEvent(new Event('resize')); const y1 = f ? f.getBoundingClientRect().top : 0; Math.abs(y1 - y0) > 1 && scrollBy({ top: y1 - y0, behavior: 'instant' });
  if (RM || !W.animate) return; dkAn && dkAn.cancel(); const b = W.getBoundingClientRect(); dkAn = W.animate([{ transform: `translateX(${(a.left - b.left).toFixed(1)}px)`, opacity: .35 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.22,1,.3,1)' }); dkAn.onfinish = dkAn.oncancel = () => dkAn = null; dkRe(); }
/* Ya acomodado, las gráficas se dibujan a su ancho nuevo para que sus textos conserven su tamaño */
let dkT = 0; function dkRe() { clearTimeout(dkT); dkT = setTimeout(() => restRun(() => BUILD[S.space] && update()), 460); }
function dkOpen(from, stack) { stir(650); const el = h(`<div class="sheet dkS" role="dialog" aria-label="Contenidos"><div class="shw"><div class="bar0"><div class="crumb"></div><button class="ib" aria-label="Cerrar">✕</button>${dkBtn(true)}</div><div class="in"></div></div></div>`), w = dkW(), prev = document.activeElement;
  Object.assign(el.style, { width: w + 'px', transform: `translate3d(${w + 30}px,0,0)` }); dkMain(true, from); document.body.append(el);
  const s = SH = { el, scrim: h('<i></i>'), shw: $('.shw', el), body: $('.in', el), stack, prevFocus: prev, k: {}, dk: 1, sig: dkSig() }; s.ap = t => { el.style.transform = `translate3d(${((1 - t) * (w + 30)).toFixed(1)}px,0,0)`; }; if (stack.length < 2) el.classList.add('qp1');
  $('.ib', el).addEventListener('click', closeSheet); $('.dkb', el).addEventListener('click', () => dkFlip(false));
  spring(s.k, 1, s.ap, { from: 0, k: 210, c: 27, delay: 60, done: () => { if (SH === s) el.style.transform = ''; } }); drawSheet(1); }
/* Con la ventana a un lado, tocar otro punto cambia su contenido sin volver a abrirla */
function dkSwap(build, crumb) { stir(400); window.cvPark && cvPark(SH.body); SH.stack = [{ build, crumb }]; drawSheet(); RM || SH.body.animate([{ opacity: .15, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.22,1,.3,1)' }); }
function dkFlip(on) { if (!SH) return; dkPref = on ? '1' : '0'; try { localStorage.setItem('smx-dk', dkPref); } catch (e) {} const st = SH.stack; closeSheet(); if (on) return dkOpen(null, st); const t = st[st.length - 1]; openSheet(null, t.build, t.crumb, { w: 1340, h: 960, dk: 2, st }); }
addEventListener('resize', e => { if (e.isTrusted && SH && SH.dk && VW < DKW) closeSheet(); });

/* ===== Abanico de piezas =====
   Las piezas como un juego de cartas con su lectura al lado o debajo. REGLA DEL MOUSE: ninguna carta cambia de lugar ni de giro. Señalar una solo la pone encima y la agranda un poco
   desde su centro, así que la carta que está bajo el cursor es siempre la que se resalta, la que se lee y la que se abre con el clic. Cruzar el abanico de paso no cambia nada (FDW ms de espera).
   o.w(ancho del contenedor) da el ancho que le queda al abanico; sin espacio, sin mouse o en presentación se queda la rejilla de siempre. */
const fanOn = () => matchMedia('(hover:hover)').matches && VW >= 1100 && !RMP(), FDW = 70, FMIN = 520;
const fanRO = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => { const F = e.target._fan; F && Math.abs(e.contentRect.width - F.w0) > 1 && F.forEach(f => f()); })) : null;
function fan(box, side, list, read, o = {}) { const cs = $$('.cc', box), wrap = o.wrap || box.parentNode, F = box._f = { at: -1, n: cs.length, t: 0 }, m = (F.n - 1) / 2; box.onpointermove = box.onpointerleave = box.onpointerdown = box.onclick = side.onclick = null;
  const lay = w0 => { const w = o.w ? o.w(w0) : w0, on = F.on = fanOn() && cs.length > 2 && (o.ok == null || o.ok) && w >= FMIN; box.classList.toggle('fan', on); side.hidden = !on; wrap.classList.toggle('fanon', on);
    if (!on) { box.style.height = ''; cs.forEach(c => { c.style.transform = c.style.zIndex = c.style.width = ''; c.classList.remove('on', 'rr'); }); return; }
    const cw = Math.round(Math.min(236, w / 3.4)), ch = (cw - 16) * 16 / 9 + 62; F.gap = Math.min(cw * .74, (w / 2 - cw * .525 - ch * .052) / m); F.cw = cw; box.style.height = Math.round(ch * 1.05 + 44) + 'px'; cs.forEach(c => { c.style.width = cw + 'px'; }); F.at < 0 ? pick(0) : put(); };
  const put = () => cs.forEach((c, i) => { const q = i - m, d = i - F.at; c.style.transform = `translate(-50%,0) translate(${(q * F.gap).toFixed(1)}px,${(q * q * 5).toFixed(1)}px) rotate(${(q * 3).toFixed(2)}deg) scale(${d ? 1 : 1.05})`; c.style.zIndex = 20 - Math.abs(d); c.classList.toggle('on', !d); c.classList.toggle('rr', d > 0); });
  const pick = i => { clearTimeout(F.t); F.nx = -1; i = Math.max(0, Math.min(F.n - 1, i)); if (i === F.at) return; const first = F.at < 0; F.at = i; put(); side.innerHTML = `<div class="fanN"><button data-d="-1" aria-label="Pieza anterior"${i ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="M14.5 6.5L9 12l5.5 5.5"/></svg></button><span>${i + 1} de ${F.n}</span><button data-d="1" aria-label="Pieza siguiente"${i < F.n - 1 ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="M9.5 6.5L15 12l-5.5 5.5"/></svg></button></div><div class="fanX">${read(list[i], i)}</div>`; first || RM || $('.fanX', side).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' }); };
  const of = e => { const c = e.target.closest && e.target.closest('.cc'); return c ? cs.indexOf(c) : -1; };
  box.onpointermove = e => { if (!F.on || !(e.movementX || e.movementY)) return; const i = of(e); if (i === F.nx) return; clearTimeout(F.t); F.nx = i; if (i >= 0 && i !== F.at) F.t = setTimeout(pick, FDW, i); };
  box.onpointerleave = () => { clearTimeout(F.t); F.nx = -1; };
  /* La pieza se decide al presionar, no al soltar: si justo entonces cambia la de encima, se abre la que se señaló */
  box.onpointerdown = e => { F.dn = F.on ? of(e) : -1; F.dn >= 0 && pick(F.dn); };
  box.onclick = e => { if (!F.on) return; const i = F.dn >= 0 ? F.dn : of(e); F.dn = -1; i >= 0 && openPost(list[i], cs[i]); };
  side.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) return pick(F.at + +b.dataset.d); if (b.dataset.o) openPost(P[+b.dataset.o], cs[F.at]); };
  const me = () => rd(() => { if (box._f !== F || !wrap.isConnected) return; const w = wrap.clientWidth; return () => { wrap._fan && (wrap._fan.w0 = w); lay(w); }; }); me();
  if (fanRO) { const l = (wrap._fan || []).filter(f => f.box !== box); me.box = box; l.push(me); l.w0 = wrap._fan ? wrap._fan.w0 : 0; wrap._fan = l; fanRO.observe(wrap); } }
