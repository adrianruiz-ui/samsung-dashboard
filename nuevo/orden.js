/* ===== Orden de la página =====
   Cada espacio cuenta pocas cosas a la vez. Lo principal está abierto; lo demás se guarda en renglones que dicen su conclusión y se abren con un clic.
   .chap  título de un capítulo (numerado). En teléfono también se pliega: se ve el título y su conclusión, y se abre el que interese.
   .dwr   «cajón»: un renglón que guarda las tarjetas que le siguen, hasta el próximo .dwr, .chap o .dwe (marca de fin).
   data-tb  la tarjeta solo se ve con esa pestaña elegida (el lugar único del copy).
   Lo guardado NO se quita con display:none: conserva su ancho, así el armado por partes llena sus gráficas igual que siempre y al abrir ya están listas.
   Lo que está guardado se arma al final, con la página quieta (odSort); si se abre antes, se termina en ese momento. */
const OD = { st: {}, tb: { cre: 'pal', res: 'hm' }, all: false, get tab() { return this.tb[S.space]; }, set tab(v) { this.tb[S.space] = v; } }, odPh = () => VW <= 640;
const odHas = () => S.space !== 'his' && S.space !== 'rep' && !EMPTY;
const odN = c => c._nm ? c._nm.textContent.trim() : c.textContent.replace(/^\d+/, '').trim();
const odK = h => h._k || (h._k = S.space + '|' + (h.id || [...main.children].indexOf(h)));
const dwr = (id, n, open) => `<h4 class="dwr s12" id="${id}"${open ? ' data-o="1"' : ''}>${n}</h4>`, dwe = '<i class="dwe" hidden></i>';
/* ¿Está abierto? En teléfono, de fábrica solo el primer capítulo */
const odIs = h => { if (OD.all) return true; const k = OD.st[odK(h)]; if (k != null) return k; return h.classList.contains('dwr') ? !!h.dataset.o : !odPh() || h === main.querySelector(':scope>.chap:not([hidden])'); };
/* Las tarjetas que guarda un título */
function odOf(h) { const a = [], c = h.classList.contains('chap'); for (let e = h.nextElementSibling; e; e = e.nextElementSibling) { if (e.classList.contains('chap') || (!c && (e.classList.contains('dwr') || e.classList.contains('dwe')))) break; a.push(e); } return a; }
const odGone = e => e.hidden || e.classList.contains('crOff') || e.classList.contains('dwe');
/* El renglón: número (solo capítulos), nombre, conclusión y flecha */
function odWire() { if (!odHas()) return; const ph = odPh();
  for (const h of main.querySelectorAll(':scope>.chap,:scope>.dwr')) { const c = h.classList.contains('chap'); if (h._ph === ph) continue; h._ph = ph;
    if (!h._nm) { const b = c && h.querySelector('b'); h._num = b ? b.textContent : ''; h._src = [...h.childNodes].filter(x => x !== b); }
    const fold = !c || ph, nm = h._nm || (h._nm = (() => { const s = document.createElement('span'); s.className = 'odn'; s.append(...h._src); return s; })()), b = c ? `<b>${(h.querySelector('b') || { textContent: h._num }).textContent}</b>` : '';
    h.innerHTML = b; h.classList.toggle('odf', fold);
    if (!fold) { h.append(nm); continue; }
    const bt = document.createElement('button'), s = document.createElement('small'), v = document.createElement('i'); bt.className = 'odb'; s.className = 'ods'; v.className = 'odv'; v.setAttribute('aria-hidden', 'true'); bt.append(...h.childNodes, nm, s, v); h.append(bt); bt.addEventListener('click', () => odTog(h)); } }
/* Guarda o enseña, según lo elegido. Solo toca lo que cambia */
function odApply() { if (!odHas()) return; let c = false, d = false; const put = (e, off) => { if (e.classList.contains('fdx') === off) return; e.classList.toggle('fdx', off); e.inert = off; };
  for (const e of main.children) { const k = e.classList;
    if (k.contains('chap')) { const on = odIs(e); c = odPh() && !on; d = false; odFace(e, on); continue; }
    if (k.contains('dwr')) { const on = odIs(e); d = !on; put(e, c); odFace(e, on); continue; }
    if (k.contains('dwe')) { d = false; continue; }
    put(e, c || d || (!!e.dataset.tb && !e.dataset.tb.split(' ').includes(OD.tab))); } }
const odFace = (h, on) => { const b = h.querySelector('.odb'); if (!b) return; h.classList.toggle('odc', !on); const v = String(on); b.getAttribute('aria-expanded') !== v && b.setAttribute('aria-expanded', v); };
/* Conclusión de cada renglón: el titular de su primera tarjeta con texto. Los títulos sin nada adentro no se pintan, y los capítulos se numeran solos */
function odSum() { if (!odHas() || !main.firstElementChild) return; let n = 0;
  for (const h of main.querySelectorAll(':scope>.chap,:scope>.dwr')) { const l = odOf(h), on = l.some(e => !odGone(e) && !e.matches('.brg,.dwr') && (e.matches('.tile,section,div,nav'))); if (h.hidden === on) h.hidden = !on;
    if (h.classList.contains('chap') && !h.hidden) { const b = h.querySelector('b'), t = String(++n); b && b.textContent !== t && (b.textContent = t); }
    const s = h.querySelector('.ods'); if (!s) continue; const q = l.find(e => !odGone(e) && e.querySelector && e.querySelector('h2') && e.querySelector('h2').textContent.trim()), t = h.dataset.s || (q ? q.querySelector('h2').textContent.trim() : ''); s.textContent !== t && (s.textContent = t); } }
/* Abrir y cerrar: un solo acomodo de la página y después solo se desliza (transform y opacidad). Lo que sigue baja desde donde estaba; lo que se abre aparece en su lugar */
const OE = 'cubic-bezier(.22,.8,.2,1)';
function odTog(h, on, quiet) { const want = on == null ? !odIs(h) : on; if (odIs(h) === want) return; stir(900);
  const go = () => { const seen = e => !odGone(e) && !e.classList.contains('fdx'), mv = !quiet && !RM && main.animate; if (want) lzFlush();
    const mine = new Set(odOf(h)), rest = []; if (mv) { const H = innerHeight + 120; for (let e = h.nextElementSibling; e; e = e.nextElementSibling) { if (mine.has(e) || !seen(e)) continue; const t = e.getBoundingClientRect().top; if (want && t > H) break; rest.push([e, t]); } }
    OD.st[odK(h)] = want; odApply(); if (!mv) return odDone(want);
    const H = innerHeight, b = rest.map(([e, t]) => [e, t, e.getBoundingClientRect().top]); let k = 0;
    if (want) for (const e of mine) { if (!seen(e)) continue; const t = e.getBoundingClientRect().top; if (t > H) break; e.animate([{ opacity: 0, transform: 'translateY(-18px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 60 + Math.min(k++, 3) * 45, easing: OE, fill: 'backwards' }); }
    for (const [e, t0, t1] of b) { const d = t1 - t0; if (Math.abs(d) < 1 || (!want && t1 > H)) continue; const m = Math.sign(d) * Math.min(Math.abs(d), H);
      e.animate(want ? [{ transform: `translateY(${-d}px)` }, { transform: `translateY(${m - d}px)` }] : [{ transform: `translateY(${-m}px)` }, { transform: 'none' }], { duration: 420, easing: OE }); }
    odDone(want); };
  odFace(h, want); RM || quiet ? go() : requestAnimationFrame(() => requestAnimationFrame(go)); }
const odDone = on => { spyLater(); on && vgSoon(700); dispatchEvent(new Event('odopen')); };
/* Antes de saltar a una tarjeta hay que abrir lo que la guarda. Devuelve la tarjeta */
function odShow(e) { if (typeof e === 'string') e = document.getElementById(e); if (!e || !main.contains(e) || !odHas()) return e; let t = e; while (t.parentNode !== main) t = t.parentNode; let ch = false;
  if (t.dataset.tb && !t.dataset.tb.split(' ').includes(OD.tab)) { OD.tab = t.dataset.tb.split(' ')[0]; ch = true; cpTabs(); pmTabs(); }
  const up = h => { if (h && !odIs(h)) { OD.st[odK(h)] = true; ch = true; } };
  if (t.matches('.chap,.dwr')) up(t); let d = !t.matches('.chap,.dwr'); for (let p = t; p; p = p.previousElementSibling) { if (p.classList.contains('dwe')) d = false; if (p.classList.contains('dwr')) { d && up(p); d = false; } if (p.classList.contains('chap')) { up(p); break; } }
  ch && odApply(); return e; }
/* Cambiar de pestaña: lo que sale ya está listo y solo aparece */
function odTab(v, pinta) { if (OD.tab === v) return; lzFlush(); OD.tab = v; pinta(); odApply(); xpDecor(); RM || [...main.children].filter(e => e.dataset.tb && e.dataset.tb.split(' ').includes(v) && !e.hidden).forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: i * 50, easing: OE, fill: 'backwards' })); vgSoon(600); }
/* Armado por partes: primero lo que está a la vista, en el orden de la página; lo guardado, al final. Cada tarea es [id de su tarjeta, función] */
const odShut = id => { let e = document.getElementById(id); while (e && e.parentNode !== main) e = e.parentNode; return !!e && e.classList.contains('fdx'); };
function* odRun(jobs) { const a = [], z = []; jobs.forEach(j => (odShut(j[0]) ? z : a).push(j)); for (const [id, f] of a.concat(z)) { yield id; const g = f(); if (g && g.next) yield* g; } }
/* Todo abierto mientras se imprime o gira en la pantalla de la oficina */
const odAll = v => { if (OD.all === v) return; OD.all = v; odApply(); };
addEventListener('beforeprint', () => odAll(true)); addEventListener('afterprint', () => odAll(false));
{ let ph = odPh(); addEventListener('resize', () => { if (odPh() === ph) return; ph = odPh(); odWire(); odApply(); odSum(); }); }
