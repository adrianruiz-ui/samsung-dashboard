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
  if (on) { B.style.setProperty('--dkw', dkW() + 'px'); dkMi = !B.classList.contains('mini'); dkMi && B.classList.add('mini'); } else if (dkMi) { B.classList.remove('mini'); dkMi = false; }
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
   Las mejores piezas como un juego de cartas: el cursor elige por la zona en la que está (no por la carta, que se mueve), la elegida pasa al frente y su lectura queda a un lado. */
const fanOn = () => matchMedia('(hover:hover)').matches && VW >= 1100 && !RMP();
function fan(box, side, list, read) { const cs = $$('.cc', box), on = fanOn() && cs.length > 2; box.classList.toggle('fan', on); side.hidden = !on; box.parentNode.classList.toggle('fanon', on); box._f = null; if (!on) { cs.forEach(c => { c.style.transform = c.style.zIndex = ''; }); return; }
  const F = box._f = { at: -1, open: 0, n: cs.length }, lay = () => { const w = box.clientWidth, cw = cs[0].offsetWidth, m = (F.n - 1) / 2, gap = Math.min(F.open ? 150 : 128, (w / 2 - cw / 2 - 78) / m); cs.forEach((c, i) => { const k = i - m, d = i - F.at, x = k * gap + (d ? Math.sign(d) * Math.max(0, 40 - Math.abs(d) * 8) * (F.open ? 1 : .6) : 0), r = d ? k * 4.2 : 0, y = d ? Math.abs(k) * Math.abs(k) * 5 + 16 : 0; c.style.transform = `translate(-50%,0) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${d ? .94 : 1})`; c.style.zIndex = 20 - Math.abs(d); c.classList.toggle('on', !d); c.classList.toggle('rr', d > 0); }); };
  const pick = i => { i = Math.max(0, Math.min(F.n - 1, i)); if (i === F.at) return; const first = F.at < 0; F.at = i; lay(); side.innerHTML = `<div class="fanN"><button data-d="-1" aria-label="Pieza anterior"${i ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="M14.5 6.5L9 12l5.5 5.5"/></svg></button><span>${i + 1} de ${F.n}</span><button data-d="1" aria-label="Pieza siguiente"${i < F.n - 1 ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="M9.5 6.5L15 12l-5.5 5.5"/></svg></button></div><div class="fanX">${read(list[i], i)}</div>`; first || RM || $('.fanX', side).animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); };
  box.onpointermove = e => { const r = box.getBoundingClientRect(), cw = cs[0].offsetWidth, m = (F.n - 1) / 2, gap = Math.min(150, (r.width / 2 - cw / 2 - 78) / m), x = e.clientX - r.left - r.width / 2; if (Math.abs(x) > m * gap + cw * .7) return; if (!F.open) { F.open = 1; lay(); } const i = Math.round(x / gap + m); if (Math.abs(x / gap + m - F.at) > .62) pick(i); };
  box.onpointerleave = () => { F.open = 0; lay(); }; box.onclick = e => { const c = e.target.closest('.cc'); c && !e.target.closest('a,button') && openPost(P[+c.dataset.i], c); }; side.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) return pick(F.at + +b.dataset.d); if (b.dataset.o) openPost(P[+b.dataset.o], cs[F.at]); }; F.lay = lay; pick(0); }
addEventListener('resize', () => $$('.fan').forEach(b => b._f && b._f.lay && b._f.lay()));
