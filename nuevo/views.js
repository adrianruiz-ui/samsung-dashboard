/* ===== Vistas ===== */
const main = $('#main');
main.addEventListener('click', e => { const ex = e.target.closest('.emxA'); if (ex) { e.stopPropagation(); return void exGo(ex.closest('.tile')); } const g = e.target.closest('[data-mem]'); if (g) { e.stopPropagation(); return void (window.EMAR ? Promise.resolve() : smxLoad('memoria.js')).then(() => EMAR.open(g)); } const b = e.target.closest('[data-why]'); if (!b) return; e.stopPropagation(); qpAll(b, b.dataset.why, range(), prevRange(), true); });
/* EMA explica cualquier gráfica (explica.js): su símbolo va en la esquina de estas tarjetas, siempre junto a los tres puntos. Se pone al armar el espacio, antes de pintar, para que nada se recorra.
   Una tarjeta nueva entra aquí y en READ de explica.js. Mientras alguien no lo ha usado nunca, el de la primera tarjeta dice «Explícame» */
const EXI = new Set('kE kV gr fm pl cm sg tb pz wk rt mzI av ex hm mzV mzR rta pgr mzN cd ca tc cr wl cu cw ax gp cx ob rc sgI sgS sgX sgW dg sl ks kl pb hy mp mk mi mr mc cz q1 q2 lb q3'.split(' '));
const exId = t => t.id || (($(':scope > .hd h2', t) || {}).id || '').replace(/T$/, '');
let exNew = false; try { exNew = !localStorage.getItem('smx-ex'); } catch (e) {}
function exDeco() { if (EMPTY || S.space === 'rep' || S.space === 'his') return; $$('.tile', main).forEach(t => { if ($('.emxA', t)) return; const id = exId(t); if (!EXI.has(id) && !/^dc-/.test(id)) return; const hd = $(':scope > .hd', t); if (!hd) return; let hr = $(':scope > .hdr', hd); if (!hr) { hr = document.createElement('div'); hr.className = 'hdr'; hd.appendChild(hr); const m = $(':scope > .more', hd); m && hr.appendChild(m); }
  const b = h(`<button class="emxA${exNew && !$('.emxN', main) ? ' emxN' : ''}" aria-label="Que EMA explique esta gráfica" title="Que EMA me la explique">${EMA_I}<span>Explícame</span></button>`); hr.insertBefore(b, $(':scope > .more, :scope > .xb', hr)); }); }
const exGo = t => { const m = $('.menu'); m && m.remove(); exNew = false; return (window.EMAG ? Promise.resolve() : smxLoad('explica.js')).then(() => EMAG.on === t ? EMAG.close(1) : EMAG.open(t)); };
/* Se trae en un rato libre, para que hasta la primera vez conteste al momento */
const exWarm = n => setTimeout(() => restRun(() => { if (window.EMAG) return; if (SH || SP.size || performance.now() - lzScr < 400) return n > 0 && exWarm(n - 1); smxLoad('explica.js'); }), 1600);
/* Parte de un total sin redondeos que engañen: ni «100%» cuando falta algo, ni «0.0%» cuando hay algo */
const shareTxt = f => !f ? '0%' : f >= .9995 && f < 1 ? '99.9%' : f >= .995 && f < 1 ? (f * 100).toFixed(1) + '%' : f >= .1 ? Math.round(f * 100) + '%' : f > 0 && f < .0005 ? 'menos de 0.1%' : (f * 100).toFixed(1) + '%';
const poolSkip = (r, skip, extra) => { const keep = S.flt[skip]; delete S.flt[skip]; const out = pool(r, extra); if (keep != null) S.flt[skip] = keep; return out; };
const vtrOf = l => { const a = l.filter(isVid).map(o => o.vtr); return { v: mean(a), n: a.length, a }; };
/* Registradas pero todavía sin métricas: no es lo mismo que no haber publicado */
const pendN = (l, k) => l.filter(o => o.f !== STORIES && (k === 'er' ? o.p === IG && o.er == null : o.vtr == null && o.dur > 0 && o.dur <= 30)).length, noMx = l => l.length > 0 && !l.some(o => o.reach > 0 || o.er != null || o.vtr != null);
const erOf = l => { const a = l.filter(isFeed).map(o => o.er); return { v: mean(a), n: a.length, a }; };
/* Orgánico y con pauta por separado, solo cuando la selección mezcla las dos cosas. El número que se mide contra la meta es siempre el total; esto es su apoyo */
const opOf = (l, of) => { if (S.pauta !== 'all') return null; const a = of(l.filter(o => !o.paid)), b = of(l.filter(o => o.paid)); return a.n && b.n ? [a, b] : null; };
const opTxt = (l, of, d) => { const q = opOf(l, of); return q ? `Orgánico ${pct(q[0].v, d)} · Con pauta ${pct(q[1].v, d)}` : ''; };
/* La misma lectura con sus dos barras contra la meta. Cada mitad abre sus contenidos */
function opRow(el, id, l, of, o) { let b = $('.opr', el); if (!b) { b = h('<div class="opr" role="group" aria-label="Orgánico y con pauta"></div>'); $('.row', el).after(b); } const q = opOf(l, of); b.hidden = !q; if (!q) return void (b.innerHTML = '');
  const mx = Math.max(o.meta * 1.5, q[0].v, q[1].v), un = n => n === 1 ? o.unit.replace(/^posts/, 'post').replace(/^videos/, 'video') : o.unit;
  if (!b.firstChild) { b.innerHTML = [0, 1].map(k => `<button data-k="${k}"><span>${k ? 'Con pauta' : 'Orgánico'}</span><b></b><div class="opb"><i></i><u></u></div><small></small></button>`).join(''); $$('button', b).forEach(x => x.addEventListener('click', () => { const k = +x.dataset.k, f = QPU[o.k].f; qpSet(x, { n: k ? 'Con pauta' : 'Orgánico', l: pool(range(), p => f(p) && !!p.paid === !!k), m: o.k, ey: `${o.k === 'er' ? 'Feed de Instagram' : 'Videos de 0 a 30 s'} · ${capT(range())}` }); })); }
  $$('button', b).forEach((x, k) => { const v = q[k]; $('b', x).textContent = pct(v.v); $('small', x).textContent = `${fmt(v.n)} ${un(v.n)}`; x.className = v.v >= o.meta ? 'ok' : ''; $('i', x).style.transform = `scaleX(${Math.min(1, v.v / mx).toFixed(4)})`; $('u', x).style.left = (o.meta / mx * 100).toFixed(2) + '%'; x.setAttribute('aria-label', `${k ? 'Con pauta' : 'Orgánico'}: ${pct(v.v)} en ${fmt(v.n)} ${un(v.n)}. Ver los contenidos`); }); }
const MESES = [, 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const FL = { /* lo que EMA juntó con una frase (lente.js) */ lx: ['EMA', []], m: ['Mes', MESES], p: ['Red', PL], f: ['Formato', FM], c: ['Campaña', DB.c], sc: ['Subcampaña', DB.sc], pr: ['Producto', DB.pr], t: ['Tipo de contenido', DB.t], e: ['Etapa', DB.e], inf: ['Influencer', ['Sin influencer', 'Con influencer']], ...(LCUT.li.length ? { li: ['Intención', LCUT.li] } : {}), ...(LCUT.ls.length ? { ls: ['Signal', LCUT.ls] } : {}) };
const tileHd = (eyebrow, id, why) => `<div class="hd"><div><div class="eyebrow">${eyebrow.replace(/ · /g, '\u00a0· ')}</div><h2 id="${id}T"></h2></div><div class="hdr"><span class="pill flat sum" id="${id}P" hidden></span>${why ? `<button class="whB" ${why === 'mem' ? 'data-mem hidden' : `data-why="${why}"`}>${EMA_I}<span>${why === 'mem' ? '¿Ya había pasado?' : '¿Por qué?'}</span></button>` : ''}<button class="more" data-menu="${id}" aria-label="Más opciones de esta tarjeta">⋯</button></div></div>`;
/* Pastilla resumen de la tarjeta y caja de hallazgo */
const sum = (id, txt, tone) => { const e = $('#' + id + 'P'); if (!e) return; e.hidden = !txt; e.textContent = txt || ''; e.className = 'pill sum ' + (tone || 'flat'); };
const find = (id, ttl, txt) => { const e = $('#' + id + 'F'); if (e) e.innerHTML = ttl ? `<b>${esc(ttl)}</b>${esc(txt || '')}` : ''; };
function toggleF(k, v) { const a = S.flt[k] || []; const i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); if (a.length) S.flt[k] = a; else delete S.flt[k]; return i < 0; }
function setFilter(k, v, fromEl) { if (toggleF(k, v)) fly(FL[k][1][v], fromEl, k === 't' ? $('#tipoSeg') : $('#chips')); update(); }

/* ---- Barra de contexto ---- */
const setSpace = seg($('#spaceSeg'), b => go(b.dataset.s));
/* Al cambiar entre semana y mes se conserva el momento que se estaba viendo */
function syncPt(p) { if (p === 'm' && S.pt === 'w') S.mon = Math.min(MLAST, monOfWeek(S.end)); if (p === 'w' && S.pt === 'm') S.end = Math.max(1, Math.min(LAST, monRange(S.mon)[1])); S.pt = p; }
const setPer = seg($('#perSeg'), b => { syncPt(b.dataset.p); update(); });
function setPt(p) { syncPt(p); setPer(p); update(); }
const setPauta = seg($('#pautaSeg'), b => { S.pauta = b.dataset.a; update(); });
/* Tipo de contenido: uno de los filtros principales. Tocar el que ya está elegido lo suelta; con dos o más (desde el panel de filtros) quedan marcados todos */
const TIPOS = DB.t.map((n, i) => [n, i]).filter(x => x[0] && !/^(na|n\/a|-)$/i.test(x[0])).sort((a, b) => { const o = ['local', 'global', 'regional'], f = x => { const k = o.indexOf(x[0].toLowerCase()); return k < 0 ? 9 : k; }; return f(a) - f(b); });
$('#tipoG').hidden = !TIPOS.length; $('#tipoSeg').insertAdjacentHTML('beforeend', `<button data-t="all" aria-pressed="true">Todo</button>` + TIPOS.map(x => `<button data-t="${x[1]}" aria-pressed="false">${esc(x[0])}</button>`).join(''));
let tipoV = 'all';
const setTipo = seg($('#tipoSeg'), b => { const v = b.dataset.t, one = tipoV === v && v !== 'all'; if (v === 'all' || one) delete S.flt.t; else S.flt.t = [+v]; tipoV = one ? '' : v; update(); });
function tipoSync() { const a = S.flt.t || [], v = !a.length ? 'all' : a.length === 1 ? String(a[0]) : a.join('+'), el = $('#tipoSeg'); if (v !== tipoV) { tipoV = v; setTipo(a.length > 1 ? String(a[0]) : v); }
  el.classList.toggle('on', v !== 'all'); el.classList.toggle('mul', a.length > 1); if (a.length > 1) $$('button', el).forEach(b => b.setAttribute('aria-pressed', a.includes(+b.dataset.t))); }
/* Año: menú corto; cambiar de año vuelve a leer la base */
let yrEl = null;
{ const btn = $('#yearBtn'); $('span', btn).textContent = YEAR;
  const close = () => { if (!yrEl) return; const m = yrEl; yrEl = null; m.classList.remove('in'); btn.setAttribute('aria-expanded', 'false'); setTimeout(() => m.remove(), 180); removeEventListener('pointerdown', out, true); removeEventListener('keydown', key, true); removeEventListener('scroll', close, true); };
  const out = e => { if (yrEl && !yrEl.contains(e.target) && !btn.contains(e.target)) close(); }, key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); btn.focus(); } if (yrEl && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); const l = $$('button', yrEl), i = l.indexOf(document.activeElement); l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length].focus(); } };
  btn.addEventListener('click', () => { if (yrEl) return close(); const r = btn.getBoundingClientRect(); yrEl = h(`<div class="ddm" role="listbox" aria-label="Año">${[...new Set([...DB.years, YEAR, 2027])].sort().map(y => `<button type="button" role="option" data-y="${y}" aria-selected="${y === YEAR}"><span>${y}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`).join('')}</div>`); document.body.appendChild(yrEl);
    yrEl.style.minWidth = Math.max(132, r.width) + 'px'; yrEl.style.left = r.left + 'px'; yrEl.style.top = r.bottom + 8 + 'px'; btn.setAttribute('aria-expanded', 'true'); requestAnimationFrame(() => yrEl && yrEl.classList.add('in'));
    yrEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const y = b.dataset.y; close(); if (+y !== YEAR) goYear(y, 260); });
    addEventListener('pointerdown', out, true); addEventListener('keydown', key, true); addEventListener('scroll', close, true); }); }
/* Teléfono: el renglón resumen abre y cierra el tablero */
{ const c = $('#ctx'), b = $('#ctxS'), set = v => { c.classList.toggle('open', v); b.setAttribute('aria-expanded', v); if (v) dispatchEvent(new Event('resize')); };
  b.addEventListener('click', () => set(!c.classList.contains('open')));
  document.addEventListener('pointerdown', e => { if (c.classList.contains('open') && !c.contains(e.target) && !e.target.closest('.perp,.ddm,.sheet,.scrim')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && c.classList.contains('open') && !perEl && !yrEl) set(false); });
  $('#bFlt').addEventListener('click', () => set(false)); }
/* Selector de periodo: en Semana se elige la semana viendo sus fechas; en Mes, uno o varios meses. En Año completo no hay nada que elegir: el año son los botones de la izquierda. */
const wkDay = (w, k) => { const d = new Date(W1D); d.setDate(d.getDate() + (w - 1) * 7 + k); return d; };
/* Contexto de la línea de tiempo. Sale de la base con los filtros puestos (menos el de pauta): hitos = primer posteo de una etapa (Unpacked, Launch) o de una campaña; pauta fuerte = semanas con al menos el doble del alcance pagado de una semana típica con pauta */
let CTXC = null;
function ctxBase() { const sig = YEAR + '|' + JSON.stringify(S.flt) + '|' + S.pauta + '|' + P.length; if (CTXC && CTXC.sig === sig) return CTXC;
  const base = P.filter(o => o.w >= 1 && passF(o) && passA(o)), by = {}, pw = {}; let w00 = 99;
  base.forEach(o => { if (o.paid) pw[o.w] = (pw[o.w] || 0) + (o.reach || 0); if (o.w < w00) w00 = o.w; const c = DB.c[o.c]; if (!c || c === 'NA' || c === 'Sin dato') return; const b = by[c] || (by[c] = { n: 0, reach: 0, w0: 99, w1: 0, first: null, fk: 1e9, st: {} }), k = o.w * 10 + (o.wd || 0); b.n++; b.reach += o.reach || 0; if (o.w < b.w0) b.w0 = o.w; if (o.w > b.w1) b.w1 = o.w; if (k < b.fk) { b.fk = k; b.first = o; }
    const e = DB.e[o.e] || '', st = /unpacked/i.test(e) ? 'u' : /launch/i.test(e) ? 'l' : ''; if (st) { const q = b.st[st] || (b.st[st] = { n: 0, o: null, k: 1e9 }); q.n++; if (k < q.k) { q.k = k; q.o = o; } } });
  const ev = []; Object.entries(by).forEach(([c, b]) => { let any = 0;
    [['u', 'Unpacked'], ['l', 'Lanzamiento']].forEach(([st, nm]) => { const q = b.st[st]; if (!q || q.n < 5) return; any = 1; const own = new RegExp('^' + nm, 'i').test(c); ev.push({ o: q.o, t: own ? c : nm + ' · ' + c, tt: `${own ? c : nm + ' de ' + c}: primer posteo de la etapa`, p: b.reach + (st === 'l' ? 1 : 0) }); });
    if (any) return;
    if (b.w1 - b.w0 <= 2 && b.n >= 5) ev.push({ o: b.first, t: c, tt: `${c}: campaña de ${b.w1 === b.w0 ? 'una semana' : (b.w1 - b.w0 + 1) + ' semanas'}, ${fmt(b.n)} piezas`, p: b.reach });
    else if (b.n >= 20 && b.w0 > w00 + 1) ev.push({ o: b.first, t: 'Arranca ' + c, tt: `Arranca ${c}: primer posteo de la campaña`, p: b.reach }); });
  const pv = Object.values(pw).filter(v => v > 0), med = pv.length >= 4 ? median(pv) : null, heavy = {}; if (med) for (const w in pw) if (pw[w] >= med * 2) heavy[w] = pw[w];
  return CTXC = { sig, ev, heavy }; }
/* El contexto de una semana, para las gráficas chicas que solo lo cuentan al pasar el cursor */
function ctxWeek(w) { const C = ctxBase(), a = C.ev.filter(e => e.o.w === w).sort((x, y) => y.p - x.p).map(e => e.tt); if (C.heavy[w]) a.unshift(`Pauta fuerte: ${C.heavy[w] >= 1e6 ? (C.heavy[w] / 1e6).toFixed(C.heavy[w] >= 1e7 ? 0 : 1) + ' M' : fmt(Math.round(C.heavy[w]))} de alcance pagado`); return a.length > 3 ? [...a.slice(0, 3), `y ${a.length - 3} más`] : a; }
/* Lleva el contexto a las barras de una gráfica: inP dice si una publicación cae en el periodo, ix su barra y days las barras que cubre una semana */
function ctxMap(n, inP, ix, days) { const C = ctxBase(), ev = [], pa = [], tip = {}, add = (i, t) => (tip[i] = tip[i] || []).push(t), M = v => v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + ' M' : fmt(Math.round(v));
  [...C.ev].sort((a, b) => b.p - a.p).forEach(e => { if (!inP(e.o)) return; const i = ix(e.o); if (i >= 0 && i < n) { ev.push({ i, t: e.t, p: e.p }); add(i, e.tt); } });
  for (const i in tip) if (tip[i].length > 3) tip[i] = [...tip[i].slice(0, 3), `y ${tip[i].length - 3} ${tip[i].length - 3 === 1 ? 'hito' : 'hitos'} más`];
  Object.keys(C.heavy).map(Number).sort((a, b) => a - b).forEach(w => { const sp = days(w); if (!sp || sp[0] > n - 1 || sp[1] < 0) return; sp[0] = Math.max(0, sp[0]); sp[1] = Math.min(n - 1, sp[1]); pa.push(sp); for (let i = sp[0]; i <= sp[1]; i++) add(i, `Pauta fuerte${sp[1] > sp[0] ? ' en la semana ' + w : ''}: ${M(C.heavy[w])} de alcance pagado`); });
  return { ev, pa, tip, sig: ev.map(e => e.i + e.t).join('~') + '|' + pa.join('~'), note: (ev.length ? 'Hitos: primer posteo de una etapa o de una campaña (con nombre, los de más alcance; el resto, al pasar el cursor). ' : '') + (pa.length ? 'Pauta: semanas con al menos el doble del alcance pagado de una semana típica con pauta.' : '') }; }
const wkDates = w => { const a = wkDay(w, 0), b = wkDay(w, 6), s = d => MES[d.getMonth() + 1].slice(0, 3); return a.getMonth() === b.getMonth() ? `${a.getDate()} al ${b.getDate()} de ${s(b)}` : `${a.getDate()} de ${s(a)} al ${b.getDate()} de ${s(b)}`; };
/* Las mismas fechas con su año: una semana que cruza el año dice los dos */
const wkDatesY = w => { const a = wkDay(w, 0), b = wkDay(w, 6); return a.getFullYear() === b.getFullYear() ? `${wkDates(w)} de ${b.getFullYear()}` : wkDates(w).replace(' al ', ` de ${a.getFullYear()} al `) + ` de ${b.getFullYear()}`; };
let perEl = null, perMulti = false;
function perClose() { if (!perEl) return; const m = perEl; perEl = null; m.classList.remove('in'); setTimeout(() => m.remove(), 180); $('#perBtn').setAttribute('aria-expanded', 'false'); removeEventListener('pointerdown', perOut, true); removeEventListener('keydown', perKey, true); removeEventListener('scroll', perPos, true); removeEventListener('resize', perPos); }
const perOut = e => { if (perEl && !perEl.contains(e.target) && !e.target.closest('#perBtn')) perClose(); };
const perKey = e => { if (e.key === 'Escape') { e.stopPropagation(); perClose(); $('#perBtn').focus(); } };
const perPos = e => { if (!perEl || (e && e.target && e.target.nodeType === 1 && perEl.contains(e.target))) return; const q = $('#perBtn').getBoundingClientRect(); if (q.bottom < 0 || q.top > innerHeight) return perClose(); perEl.style.left = Math.max(8, Math.min(innerWidth - perEl.offsetWidth - 8, q.left)) + 'px'; perEl.style.top = Math.min(innerHeight - perEl.offsetHeight - 8, q.bottom + 8) + 'px'; };
function perFill() { if (!perEl) return; const cnt = {}, base = P.filter(o => (o.w >= 1 || o.ey) && passF(o) && passA(o));
  if (S.pt === 'w') { base.forEach(o => cnt[o.w] = (cnt[o.w] || 0) + 1); let h = '', lm = 0; for (let w = LAST; w >= 1; w--) { const m = monOfWeek(w); if (m !== lm) { h += `<div class="pph">${MESES[m]}</div>`; lm = m; } h += `<button class="ppw" data-w="${w}" aria-pressed="${w === S.end}"><b>Semana ${w}</b><span>${wkDates(w)}</span><em>${fmt(cnt[w] || 0)} pub.</em></button>`; }
    perEl.innerHTML = `<div class="ppt"><b>Elige la semana</b></div><div class="ppl">${h}</div>`; const cur = $('[aria-pressed="true"]', perEl); cur && cur.scrollIntoView({ block: 'center' }); }
  else { base.forEach(o => { if (o.ny) return; const m = mo(o); cnt[m] = (cnt[m] || 0) + 1; }); const n = pool(range()).length;
    perEl.innerHTML = `<div class="ppt"><b>${perMulti ? 'Elige los meses' : 'Elige el mes'}</b><div class="seg" id="perMode" role="group" aria-label="Cuántos meses"><span class="thumb"></span><button data-v="0" aria-pressed="${!perMulti}">Un mes</button><button data-v="1" aria-pressed="${perMulti}">Varios</button></div></div>
    <div class="ppg">${MESES.slice(1).map((t, i) => `<button class="ppm" data-m="${i + 1}" aria-pressed="${S.mons.includes(i + 1)}"${i + 1 > MLAST ? ' disabled' : ''}>${t}<small>${i + 1 > MLAST ? 'sin datos' : fmt(cnt[i + 1] || 0) + ' pub.'}</small></button>`).join('')}</div>
    ${perMulti ? `<div class="ppf"><span>${capT(range())} · ${fmt(n)} publicaciones</span><button class="btn" id="perOk" style="min-height:32px;padding:0 16px">Listo</button></div>` : ''}`;
    seg($('#perMode', perEl), b => { perMulti = b.dataset.v === '1'; if (!perMulti && S.mons.length > 1) { S.mon = S.mon; update(); } setTimeout(perFill, 240); }); }
  perPos(); }
function perOpen() { if (perEl) return perClose(); perMulti = S.mons.length > 1; perEl = h('<div class="perp" role="dialog" aria-label="Elegir periodo"></div>'); document.body.appendChild(perEl); $('#perBtn').setAttribute('aria-expanded', 'true');
  perEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.w) { S.end = +b.dataset.w; update(); perClose(); }
    else if (b.dataset.m) { const m = +b.dataset.m; if (!perMulti) { S.mon = m; update(); perClose(); } else { const has = S.mons.includes(m); if (has && S.mons.length === 1) return; S.mons = normMons(has ? S.mons.filter(x => x !== m) : [...S.mons, m]); update(); perFill(); } }
    else if (b.id === 'perOk') perClose(); });
  perFill(); requestAnimationFrame(() => perEl && perEl.classList.add('in')); addEventListener('pointerdown', perOut, true); addEventListener('keydown', perKey, true); addEventListener('scroll', perPos, true); addEventListener('resize', perPos); }
$('#perBtn').addEventListener('click', perOpen);
/* Las flechas avanzan una semana, o mueven el mes o el bloque de meses seguidos */
const monStep = d => { const ms = S.mons, n = ms.length, run = ms[n - 1] - ms[0] === n - 1; return run ? ms.map(m => m + d) : [d > 0 ? ms[n - 1] + 1 : ms[0] - 1]; };
function step(d) { if (S.pt === 'y') return; if (S.pt === 'm') { const nx = monStep(d); if (nx[0] < 1 || nx[nx.length - 1] > MLAST) return; S.mons = nx; } else S.end = Math.max(1, Math.min(LAST, S.end + d)); update(); perEl && perFill(); }
$('#bPrev').addEventListener('click', () => step(-1)); $('#bNext').addEventListener('click', () => step(1));
$('#bnav').addEventListener('click', e => { const b = e.target.closest('button'); b && go(b.dataset.s); });
/* ---- Filtros elegidos: un riel dentro del centro de control. Cada celda abre su lista; la cruz la quita. Se actualiza por celda, sin rehacer lo que ya está a la vista ---- */
const FIC = { p: '', f: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M10.2 8.8v6.4l5-3.2z"/>', c: '<path d="M5 10v4l9 4V6z"/><path d="M17.5 9.5a3.6 3.6 0 010 5M7.5 14.8V19h3v-2.9"/>', sc: '<path d="M6 5v8a3 3 0 003 3h9"/><path d="M14.5 12.5L18 16l-3.5 3.5"/>', pr: '<rect x="7" y="3.5" width="10" height="17" rx="2.4"/><path d="M12 6.4h.01"/>', t: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c5 5.200 5 10.800 0 16-5-5.200-5-10.800 0-16z"/>', e: '<path d="M6 20V4.500h11l-2.200 3.800L17 12H6"/>', inf: '<circle cx="12" cy="8.500" r="3.600"/><path d="M5 19.500c.8-3.500 3.500-5.300 7-5.300s6.200 1.800 7 5.300"/>', li: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.200"/>', ls: '<path d="M12 13v7M8.300 15.700a5.200 5.200 0 010-7.400M15.700 8.300a5.200 5.200 0 010 7.400M5.400 18.600a9.300 9.300 0 010-13.200M18.600 5.400a9.300 9.300 0 010 13.200"/>', m: '<rect x="4" y="5.500" width="16" height="14.500" rx="3"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>' };
function fRail(r, fk, n) { const box = $('#chips'), nm = k => S.flt[k].map(v => String(FL[k][1][v]));
  if (!fk.length) { box.firstChild && box.replaceChildren(); return; }
  let R = $('.frl', box); if (!R) { R = h('<div class="frl"><div class="frc"></div><div class="fre"><span id="frN"></span><button class="fall" type="button">Quitar todos</button></div></div>'); box.replaceChildren(R);
    R.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('fall')) { Object.keys(S.flt).forEach(k => k !== 't' && delete S.flt[k]); return update(); } const k = b.parentElement.dataset.k; if (b.classList.contains('fcx')) { delete S.flt[k]; update(); } else openFilters(b, k); }); }
  const C = $('.frc', R), old = new Map([...C.children].map(e => [e.dataset.k, e]));
  fk.forEach((k, i) => { const a = nm(k), all = a.join(', '), val = a.length === 1 ? a[0] : all.length <= 22 ? hsAnd(a) : `${a[0]} y ${a.length - 1} más`, ic = k === 'p' ? S.flt.p.slice(0, 4).map(pIc).join('') : `<svg viewBox="0 0 24 24" aria-hidden="true">${FIC[k] || FIC.f}</svg>`;
    let c = old.get(k); old.delete(k); if (!c) { c = h(`<div class="fchip" data-k="${k}"><button class="fcb" type="button"><span class="fci"></span><span class="fct"><small>${FL[k][0]}</small><b></b></span></button><button class="fcx" type="button" aria-label="Quitar el filtro de ${FL[k][0].toLowerCase()}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8l8 8M16 8l-8 8"/></svg></button></div>`); }
    setH($('.fci', c), ic); const b = $('b', c); b.textContent !== val && (b.textContent = val); const w = poolSkip(r, k).length; $('.fcb', c).title = `${FL[k][0]}: ${all}\nSin este filtro: ${fmt(w)} ${w === 1 ? 'publicación' : 'publicaciones'}`; $('.fcb', c).setAttribute('aria-label', `${FL[k][0]}: ${all}. Cambiar`);
    C.children[i] !== c && C.insertBefore(c, C.children[i] || null); });
  old.forEach(e => e.remove()); R.classList.toggle('z', !n); const kp = S.flt; S.flt = kp.t ? { t: kp.t } : {}; const all = pool(r).length; S.flt = kp; setH($('#frN', R), n ? n < all ? `<b>${fmt(n)}</b> <span>de</span> ${fmt(all)} publicaciones` : `<b>${fmt(n)}</b> ${n === 1 ? 'publicación' : 'publicaciones'}` : 'Sin publicaciones'); $('.fall', R).hidden = fk.length < 2; }
function ctx() {
  const r = range(), pr = prevRange(), n = pool(r).length;
  const isY = S.pt === 'y', isM = S.pt === 'm'; $('#pstep').classList.toggle('yy', isY); $('#perBtn').tabIndex = isY ? -1 : 0; if (isY && perEl) perClose();
  $('#perTxt').textContent = isY ? (LAST === 1 ? 'Semana 1' : `Semanas 1 a ${LAST}`) : isM ? capT(r) : `Semana ${S.end}`;
  if (!isY) { const nx = isM ? monStep(1) : [S.end + 1], pv = isM ? monStep(-1) : [S.end - 1], top = isM ? MLAST : LAST; $('#bNext').disabled = nx[nx.length - 1] > top; $('#bPrev').disabled = pv[0] < 1; }
  $('#sub').textContent = isY ? `Año ${YEAR}${LAST === 1 ? ', semana 1' : ` completo, semanas 1 a ${LAST}`}` : isM ? `${capT(r)} de ${YEAR}` : `Semana ${r[0]} de ${YEAR} · ${wkDates(r[0])}`;
  $('#cmpv').textContent = S.pt === 'w' ? wkDates(S.end) : pr ? 'contra ' + rangeTxt(pr) : '';
  $('#pautaSeg').classList.toggle('on', S.pauta !== 'all'); tipoSync();
  /* Cada opción dice cuántas publicaciones tiene con lo demás que está elegido; las que no tienen quedan tenues */
  { const c = {}; let all = 0; poolSkip(r, 't').forEach(o => { c[o.t] = (c[o.t] || 0) + 1; all++; }); $$('#tipoSeg button').forEach(b => { const v = b.dataset.t, k = v === 'all' ? all : c[v] || 0; b.classList.toggle('z', !k); b.title = `${b.textContent}: ${fmt(k)} ${k === 1 ? 'publicación' : 'publicaciones'}`; }); }
  const fk = Object.keys(S.flt).filter(k => k !== 't' && k !== 'lx'), /* lo que puso EMA tiene su propia franja */ nfl = fk.length; $('#bFlt').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4"/></svg><span>Filtros</span>${nfl ? `<i>${nfl}</i>` : ''}`;
  fRail(r, fk, n);
  { const x = [S.pauta === 'org' ? 'Orgánico' : S.pauta === 'paid' ? 'Pauta' : '', hsAnd((S.flt.t || []).map(i => FL.t[1][i])), LENS.n, nfl ? `${nfl} ${nfl === 1 ? 'filtro' : 'filtros'}` : ''].filter(Boolean); $('#ctsA').textContent = isY ? `Año ${YEAR}` : isM ? `${capT(r)} de ${YEAR}` : `Semana ${S.end} · ${wkDates(S.end)}`; const s = $('#ctsB'); s.textContent = x.length ? x.join(' · ') : 'Todo el contenido, con y sin pauta'; s.classList.toggle('on', !!x.length); }
  { const nm = k => S.flt[k].map(i => String(FL[k][1][i])), few = a => a.length < 3 ? hsAnd(a) : `${a[0]} y ${a.length - 1} más`, x = [S.pauta === 'org' ? 'Orgánico' : S.pauta === 'paid' ? 'Pauta' : '', S.flt.t ? few(nm('t')) : '', LENS.n, ...fk.map(k => few(nm(k)))].filter(Boolean);
    stTx(isY ? `Año ${YEAR}` : isM ? capT(r) : `Semana ${S.end}`, x, n); }
  /* .sv y .sx se guardan cuando el encabezado viaja en la franja: las publicaciones ya van al centro */
  setH($('#state'), `<span class="sv">En vivo · </span>corte ${esc(DB.cut)}<span class="sx"> · ${fmt(n)} posts${DB.no26 && YEAR === 2026 ? DB.no26 === 2 ? ' · falta traer la hoja 2026' : ' · sin la hoja 2026' : ''}</span>`); $('#state').title = DB.no26 && YEAR === 2026 ? DB.no26 === 2 ? 'La BDD 2026 tardó en contestar. El tablero la vuelve a pedir solo en la siguiente revisión, cada minuto.' : 'Tu cuenta no pudo abrir la BDD 2026, donde se siguen capturando las últimas semanas del año: aquí ves la copia que hay en la BDD 2027. Pide a Data que te comparta la hoja 2026 como lector.' : '';
  ctxNav(); ctxK = ctxSig();
}
const ctxNav = () => $$('#bnav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === S.space));
/* Al pasar de un espacio a otro el centro de control no cambia: se vuelve a escribir solo si cambió el periodo, un filtro o la base */
let ctxK = '', ctxP = null; const ctxSig = () => { ctxP = P; return [YEAR, LAST, MLAST, S.pt, S.end, S.mons, S.pauta, JSON.stringify(S.flt), P.length, DB.cut, DB.no26, EMPTY].join('|'); };
/* ---- La franja: al bajar, el centro de control queda en una línea que dice dónde vas y qué está elegido (estilos en index.html, «La franja») ----
   stTx: lo elegido, lo escribe ctx(). stCap: el capítulo que se está leyendo, lo escribe spy(). En teléfono lo mismo va en el renglón que ya existe, cuando queda pegado arriba. */
const FRJ = { on: false, stk: false, per: '', x: [], cap: '', sp: '' };
const stRoll = (e, t) => { if (e.textContent === t) return; e.textContent = t; if (!FRJ.on && !FRJ.stk) return; e.classList.remove('stUp'); requestAnimationFrame(() => e.classList.add('stUp')); };
function stTx(per, x, n) { FRJ.per = per; FRJ.x = x; FRJ.hold = performance.now() + 1500; FRJ.a = $('#ctsA').textContent; FRJ.b = $('#ctsB').textContent; stFit();
  setH($('#stN'), `<b>${fmt(n)}</b> ${n === 1 ? 'post' : 'posts'}`); $('#ctxF').title = [per, ...x].join(' · '); stPh(); }
/* Con más de dos filtros se lee el primero y cuántos más; con poco ancho, solo cuántos. Cuando hay filtros, el lado del título cede lugar */
function stFit() { const tp = $('.top'), w = tp._w, k = tp.dataset.w, x = FRJ.x, n = x.length; if (!w || VW <= 640) return; const few = k === 's' || k === 'x', l = n < 2 || n === 2 && k === 'l' ? x : few ? [`${n} filtros`] : [x[0], `${n - 1} más`];
  setH($('#stC'), `<i class="p">${esc(FRJ.per)}</i>${l.map((t, i) => `<i${i || few && n > 1 ? ' class="m"' : ''}>${esc(t)}</i>`).join('')}`);
  const lw = Math.round(w * ({ l: .35, m: .33 }[k] || .31) - (n ? few ? 20 : 54 : 0)); for (const e of [tp, $('#ctx')]) e.style.setProperty('--lw', lw + 'px'); }
function stCap(t) { const sp = SNAME[S.space]; if (sp !== FRJ.sp) { FRJ.sp = sp; $('#stA').textContent = sp; stPh(); } if (t !== FRJ.cap) { FRJ.cap = t; stRoll($('#stB'), t); stPh(); } }
function stPh() { if (VW > 640 || FRJ.a == null) return; const on = FRJ.stk; stRoll($('#ctsA'), on ? FRJ.cap || FRJ.sp || SNAME[S.space] : FRJ.a); const t = on ? [FRJ.per, ...(FRJ.x.length ? FRJ.x : ['corte ' + DB.cut])].join(' · ') : FRJ.b, b = $('#ctsB'); b.textContent !== t && (b.textContent = t); }
{ const c = $('#ctx'), f = $('#ctxF'), tp = $('.top'); let H = 0, Y0 = 0, Yc = 0, TH = 0, M = 72, mg = false, mgT = -1e3, cy = NaN, t = 0, at0 = 0, opT = 0, op = false;
  const put = (k, v) => c.classList.contains(k) !== v && c.classList.toggle(k, v), busy = () => perEl || yrEl || SH;
  const open = v => { if (op === v) return; op = v; opT = performance.now(); at0 = scrollY; put('opn', v); f.setAttribute('aria-expanded', v); if (v) dispatchEvent(new Event('resize')); else perClose(); };
  let szT = 0;
  /* mg: la barra ya toca al encabezado y lo abraza. cy: dónde va su orilla de arriba; solo se escribe mientras se mueve */
  const merge = (y, f) => { if (VW <= 640) return; const t = Math.max(56 - H, Yc - y), on = y > 3 && t <= (mg ? M + 6 : M); if (on !== mg) { mg = on; mgT = performance.now(); put('mrg', on); tp.classList.toggle('in', on); } const v = on ? t : M; if (v !== cy || f) { cy = v; c.style.setProperty('--cy', v.toFixed(1) + 'px'); put('tuck', v < 51); } };
  const at = y => { const dn = VW > 640 && y > Y0, sk = VW <= 640 && y > 84, ch = dn !== FRJ.on || sk !== FRJ.stk; FRJ.on = dn; FRJ.stk = sk; if (op && performance.now() < FRJ.hold) at0 = y; /* al elegir algo la página cambia de alto y se recorre sola: eso no cuenta como bajar */ if (op && (!dn || Math.abs(y - at0) > 70 && !SH)) { clearTimeout(t); open(false); } put('small', dn); put('stk', sk); if (ch) { stPh(); spyLater(); } };
  /* Dónde se vuelve línea: cuando los controles ya van saliendo por arriba. Se mide al cambiar de alto, nunca al bajar */
  const size = () => { if (VW <= 640) { if (mg) { mg = false; put('mrg', false); tp.classList.remove('in'); } return at(scrollY); }
    const w = tp.offsetWidth, k = w >= 1130 ? 'l' : w >= 900 ? 'm' : w >= 740 ? 's' : 'x'; tp.dataset.w = k;
    /* El alto del encabezado se mide como es arriba de la página, no dentro de la franja */
    const soon = performance.now() - mgT < 450; if (soon) { clearTimeout(szT); szT = setTimeout(size, 480); }
    if (!soon && !mg || w !== tp._w) { mg && tp.classList.remove('in'); tp.style.setProperty('--th', '0px'); tp.style.setProperty('--rh', 'auto'); TH = tp.offsetHeight; const b = $('.brand'), rh = Math.max(b.offsetHeight, 36); tp.style.setProperty('--th', TH + 'px'); tp.style.setProperty('--rh', rh + 'px'); tp.style.setProperty('--tt', (31.5 - rh / 2).toFixed(1) + 'px'); M = Math.max(66, 31.5 - rh / 2 + TH + 8); mg && tp.classList.add('in'); }
    tp._w = w;
    stFit(); const rw = (k === 'x' ? 64 : 154) + { l: 5, m: 4, s: 3, x: 3 }[k] * 44; for (const e of [tp, c]) e.style.setProperty('--rw', rw + 'px');
    const h = c.offsetHeight; if (h !== H) { H = h; c.style.setProperty('--ch', h + 'px'); }
    const W = tp.parentElement, cs = getComputedStyle(W); Yc = W.offsetTop + parseFloat(cs.paddingTop) + TH + (parseFloat(cs.rowGap) || 0);
    Y0 = Yc + H - 87; merge(scrollY, true); at(scrollY); };
  const ro = new ResizeObserver(size); ro.observe(c); const rt = new ResizeObserver(() => requestAnimationFrame(size)); rt.observe(tp); rt.observe($('.brand', tp)); addEventListener('resize', () => requestAnimationFrame(size)); size();
  onScr(y => () => { merge(y); at(y); });
  { const e = $('#ctxE'); e.appendChild(h(EMA_W)); e.addEventListener('click', () => openAsk()); }
  f.addEventListener('click', () => { clearTimeout(t); if (op && performance.now() - opT < 450) return; open(!op); });
  const leave = () => { clearTimeout(t); t = setTimeout(() => busy() ? leave() : c.contains(document.activeElement) && document.activeElement.matches(':focus-visible') ? 0 : open(false), 420); };
  c.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(t); if (FRJ.on && !op) t = setTimeout(() => FRJ.on && open(true), 170); });
  c.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') leave(); });
  c.addEventListener('focusout', e => { if (op && e.relatedTarget && !c.contains(e.relatedTarget)) leave(); });
  document.addEventListener('pointerdown', e => { if (op && !c.contains(e.target) && !e.target.closest('.perp,.ddm,.sheet,.scrim')) open(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && op && !busy()) { const in_ = c.contains(document.activeElement); open(false); in_ && f.focus({ preventScroll: true }); } }); }

/* ---- Panel de filtros: dimensiones a la izquierda, opciones en lista alineada a la derecha ---- */
const FGRP = [['Red y formato', ['p', 'f']], ['Campaña y producto', ['c', 'sc', 'pr']], ['Contenido', ['t', 'e', 'inf', ...(LCUT.li.length ? ['li'] : []), ...(LCUT.ls.length ? ['ls'] : [])]]];
let fK = 'c', fSort = 'n';
function openFilters(from, key) { if (key && key !== 'm') fK = key; openSheet(from, body => { body.classList.add('fpin'); let q = '';
  const r = range(), opts = k => { const vals = FL[k][1], cnt = {}; poolSkip(r, k).forEach(o => cnt[o[k]] = (cnt[o[k]] || 0) + 1);
    let ids = Object.keys(cnt).map(Number).filter(i => vals[i] && vals[i] !== 'NA'); (S.flt[k] || []).forEach(i => ids.includes(i) || ids.push(i)); return { ids, cnt, vals }; };
  const list = () => { const { ids, cnt, vals } = opts(fK), mx = Math.max(1, ...ids.map(i => cnt[i] || 0)), nq = q.trim().toLowerCase();
    const srt = [...ids].sort((x, y) => fK === 'm' ? x - y : fSort === 'az' ? String(vals[x]).localeCompare(vals[y], 'es') : (cnt[y] || 0) - (cnt[x] || 0)).filter(i => !nq || String(vals[i]).toLowerCase().includes(nq));
    const row = i => `<button class="frow${cnt[i] ? '' : ' zero'}" data-v="${i}" aria-pressed="${fHas(fK, i)}"><i class="chk" aria-hidden="true">✓</i><span>${esc(vals[i])}</span><div class="fb"><u style="width:${((cnt[i] || 0) / mx * 100).toFixed(1)}%"></u></div><small>${fmt(cnt[i] || 0)}</small></button>`, box = $('.fpR', body), n0 = TCH && !nq && !RM ? 10 : 999, sg = box._sg = {};
    box.innerHTML = srt.slice(0, n0).map(row).join('') || `<div class="note" style="padding:18px 12px">${nq ? 'Ninguna opción coincide con la búsqueda.' : 'Sin opciones en este periodo.'}</div>`;
    /* En teléfono entran primero las que caben; el resto, de pocas en pocas cuando ya nada se mueve, o de una vez en cuanto se toca la lista */
    if (srt.length > n0) { let k = n0; const more = m => { if (box._sg !== sg || !box.isConnected) return k = srt.length; box.insertAdjacentHTML('beforeend', srt.slice(k, k += m).map(row).join('')); }, all = () => { ['pointerdown', 'scroll'].forEach(t => box.removeEventListener(t, all)); k < srt.length && more(999); };
      ['pointerdown', 'scroll'].forEach(t => box.addEventListener(t, all, { passive: true })); const n = () => { if (k >= srt.length) return all(); more(10); setTimeout(n, 60); }; restRun(n); }
    $('#fpU', body).textContent = `${ids.length} ${ids.length === 1 ? 'opción' : 'opciones'}${S.flt[fK] ? ' · ' + S.flt[fK].length + (S.flt[fK].length === 1 ? ' elegida' : ' elegidas') : ''}`; $('#fpX', body).hidden = !S.flt[fK]; };
  const nav = () => { $('.fpN', body).innerHTML = FGRP.map(g => `<div class="sg">${g[0]}</div>` + g[1].map(k => `<button data-k="${k}" aria-pressed="${k === fK}"><span>${FL[k][0]}</span>${S.flt[k] ? `<em>${S.flt[k].length}</em>` : `<small>${opts(k).ids.length}</small>`}</button>`).join('')).join(''); $('#fpN', body).textContent = fmt(pool(r).length); };
  let go1 = false; const pane = () => { $('.fpT', body).innerHTML = `<b>${FL[fK][0]}</b><span class="unit" id="fpU"></span><button class="lnk" id="fpX" hidden style="min-height:28px">Quitar selección</button>${fK === 'm' ? '' : `<div class="mini" role="group" aria-label="Orden"><button data-s="n" aria-pressed="${fSort === 'n'}">Más publicaciones</button><button data-s="az" aria-pressed="${fSort === 'az'}">A a Z</button></div>`}<input type="search" placeholder="Buscar ${FL[fK][0].toLowerCase()}" aria-label="Buscar ${FL[fK][0]}">`; q = ''; go1 || list(); };
  body.innerHTML = `<div class="fp"><div class="fpH"><div><div class="eyebrow">${capT(r)}</div><h2><span id="fpN"></span> publicaciones con esta selección</h2></div><div style="display:flex;gap:8px"><button class="btn ghost" id="fClr">Limpiar todo</button><button class="btn" id="fOk">Ver resultados</button></div></div>
    <div class="fpB"><nav class="fpN" aria-label="Grupos de filtro"></nav><div class="fpL"><div class="fpT"></div><div class="fpC"><span></span><span>Opción</span><span>Peso</span><span>Posts</span></div><div class="fpR"></div></div></div></div>`;
  stage(body, [nav, () => { go1 = true; pane(); go1 = false; }, list]);
  $('#fClr', body).addEventListener('click', () => { S.flt = {}; update(); nav(); list(); }); $('#fOk', body).addEventListener('click', closeSheet);
  $('.fpN', body).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; fK = b.dataset.k; nav(); pane(); });
  $('.fpT', body).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'fpX') { delete S.flt[fK]; update(); nav(); list(); } else if (b.dataset.s) { fSort = b.dataset.s; $$('.mini button', body).forEach(x => x.setAttribute('aria-pressed', x === b)); list(); } });
  $('.fpT', body).addEventListener('input', e => { q = e.target.value; list(); });
  $('.fpR', body).addEventListener('click', e => { const b = e.target.closest('.frow'); if (!b) return; const on = toggleF(fK, +b.dataset.v); b.setAttribute('aria-pressed', on); update(); nav(); $('#fpU', body).textContent = `${opts(fK).ids.length} opciones${S.flt[fK] ? ' · ' + S.flt[fK].length + (S.flt[fK].length === 1 ? ' elegida' : ' elegidas') : ''}`; $('#fpX', body).hidden = !S.flt[fK]; });
}, 'Filtros'); }
$('#bFlt').addEventListener('click', e => openFilters(e.currentTarget));

/* Del link de la publicación sale lo necesario para mostrarla: la miniatura (YouTube) y el reproductor oficial de cada red */
let tbM = 'er';
const DARK = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; };
function embedOf(o) { const u = o.link || '', ck = covKey(u), m = re => (u.match(re) || [])[1]; let x;
  if ((x = m(/(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/|live\/)|youtu\.be\/)([\w-]{6,})/))) return /\/shorts\//.test(u) || /short/i.test(FM[o.f] || '') ? { thumb: `https://i.ytimg.com/vi/${x}/oar2.jpg`, hi: `https://i.ytimg.com/vi/${x}/oardefault.jpg`, alt: `https://i.ytimg.com/vi/${x}/hqdefault.jpg`, fit: 'cover', out: 'Ver en YouTube', rk: ck } : { thumb: `https://i.ytimg.com/vi/${x}/hq720.jpg`, hi: `https://i.ytimg.com/vi/${x}/maxresdefault.jpg`, alt: `https://i.ytimg.com/vi/${x}/mqdefault.jpg`, hz: 1, out: 'Ver en YouTube', rk: ck }; /* el canal no permite reproducir sus videos fuera de YouTube: se muestra la portada */
  if ((x = m(/instagram\.com\/(?:[^/]+\/)?(?:p|reel|reels|tv)\/([\w-]+)/))) return { src: `https://www.instagram.com/p/${x}/embed/`, ig: /\/(reel|reels|tv)\//.test(u) || /reel/i.test(FM[o.f] || '') ? 'reel' : 'post', rk: ck }; /* se recorta la cabecera y el pie de Instagram: queda solo la pieza */
  if ((x = m(/tiktok\.com\/.*\/(?:video|photo)\/(\d+)/))) return { src: `https://www.tiktok.com/player/v1/${x}?controls=1&description=0&music_info=0&rel=0`, w: 325, cls: 'tk', tk: x, ck: x };
  if ((x = m(/(?:twitter|x)\.com\/[^/]+\/status\/(\d+)/))) return { src: `https://platform.twitter.com/embed/Tweet.html?id=${x}&theme=${DARK() ? 'dark' : 'light'}`, w: 340, cls: DARK() ? 'pc xd' : 'pc', eh: 420, ck };
  if ((x = m(/threads\.(?:net|com)\/(@[^/]+\/post\/[\w-]+)/))) return { src: `https://www.threads.net/${x}/embed`, w: 340, cls: 'pc', eh: 420, ck };
  if ((x = m(/(urn:li:(?:activity|share|ugcPost):\d+)/)) || ((x = m(/linkedin\.com\/posts\/[^?]*activity-(\d+)/)) && (x = 'urn:li:activity:' + x))) return { src: `https://www.linkedin.com/embed/feed/update/${x}`, w: 400, cls: 'pc', nh: 1, ck }; /* LinkedIn no avisa su alto: su tarjeta se muestra desde arriba sobre el marco oscuro (su página es transparente debajo de la tarjeta) */
  /* Facebook: con «channel» y «sdk=joey» su plugin avisa el alto real de la pieza (mensaje type=resize), igual que con su SDK pero sin cargarlo. Con ese alto la pieza se centra en el marco y no deja hueco blanco. */
  if (/facebook\.com|fb\.watch/.test(u)) { const cb = 'f' + [...u].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7).toString(16), vid = /\/videos\/|\/reel\/|fb\.watch|\/watch/.test(u), ch = `https://staticxx.facebook.com/x/connect/xd_arbiter/?version=46#cb=${cb}&domain=${location.hostname}&is_canvas=false&origin=${encodeURIComponent(location.origin + '/f0')}&relation=parent.parent`;
    return { src: `https://www.facebook.com/plugins/${vid ? 'video' : 'post'}.php?href=${encodeURIComponent(u)}&show_text=false&width=350&channel=${encodeURIComponent(ch)}&container_width=350&sdk=joey`, w: 350, cls: 'pc fb', fn: cb, eh: vid ? 622 : 425, ck }; }
  if (/^https:\/\/[^?#]+\.(?:png|jpe?g|webp|gif)(?:[?#]|$)/i.test(u)) return { thumb: u };
  return {}; }
/* Nitidez: con la portada ya a la vista se prueba una de más resolución. Solo se cambia si de verdad es más grande y hace falta para el tamaño en pantalla (YouTube contesta con una imagen chica cuando no la tiene) */
const CVHI = new Map();
function cvHi(im) { const hi = im.dataset.hi; if (!hi) return; im.removeAttribute('data-hi'); const need = im.clientWidth * (devicePixelRatio || 1), nw = im.naturalWidth; if (need && nw >= need * 1.05) return;
  const th = im.src, put = w => { if (w > nw * 1.15) { PBEST.set(th, hi); if (im.isConnected) im.src = hi; } }; if (CVHI.has(hi)) return put(CVHI.get(hi));
  const p = new Image(); p.referrerPolicy = 'no-referrer'; p.onload = () => { CVHI.set(hi, p.naturalWidth); put(p.naturalWidth); }; p.onerror = () => CVHI.set(hi, 0); p.src = hi; }
/* Abrir ahí mismo el reproductor de Instagram: entra por detrás de la portada, que se queda a la vista hasta que ya está listo. Sin `now` (la portada no llegó) se monta como cualquier otro */
function igLive(e, now) { const cv = e.closest('.cv'); if (!cv || !cv.classList.contains('igc')) return; cv.classList.remove('igc'); cv.classList.add('au'); if (now) cv.classList.add('igw'); else { cv.classList.remove('th'); cv.querySelectorAll('img,.cplay').forEach(x => x.remove()); } window.cvAsk && cvAsk(cv, now); }
/* ===== Portadas listas antes de pedirlas =====
   Una portada que ya se bajó en esta sesión se vuelve a pintar al instante (0 ms, comprobado) mientras alguien la conserve: PST guarda las del periodo a la vista. De una visita a otra las guarda sw.js.
   pstPlan corre con la página quieta: primero las piezas que abre el espacio donde se está, después las de los demás espacios y luego el resto del periodo, de seis en seis (dos en teléfono).
   Al terminar, en computadora, sigue con las que abrirían Semana, Mes y Año: así cambiar de periodo tampoco espera.
   TikTok, Facebook, X, Threads y LinkedIn no dan su portada a otros sitios: sale de la hoja de portadas (portadas.js); de las que falten se dejan montados sus reproductores fuera de pantalla (cvPre, en fx.js, solo en computadora). */
const PST = new Map(), PSQ = [], PBEST = new Map(), PMAX = TCH ? 20 : 100; let psN = 0, psK = '', pstT = 0, psE = 0;
const pstHas = u => { const i = PST.get(u); return !!(i && i.complete && i.naturalWidth); };
const pstBad = u => { if (u && window.caches) setTimeout(() => { try { caches.open('smx-portadas-1').then(c => c.delete(u)).catch(() => {}); } catch (e) {} }, 1200); };
const pstKeep = u => { if (!u || PST.has(u)) return; const i = new Image(); i.referrerPolicy = 'no-referrer'; i.decoding = 'async'; PST.set(u, i); while (PST.size > PMAX + 20) PST.delete(PST.keys().next().value); i.src = u; return i; };
const pstUrl = em => em.ig ? em.src.replace('/embed/', '/media/?size=l') : em.thumb ? PBEST.get(em.thumb) || em.thumb : '';
/* Si varias portadas seguidas fallan (la red dejó de contestar) se deja de preparar: las que hagan falta se piden al verlas */
function pstRun() { while (psN < (TCH ? 2 : 6) && PSQ.length) { if (!resting()) return void setTimeout(pstRun, 300); const u = PSQ.shift(); if (PST.has(u)) continue; psN++; const i = pstKeep(u), end = () => { psN--; pstRun(); }; i.onload = () => { psE = 0; end(); }; i.onerror = () => { PST.delete(u); pstBad(u); if (++psE > 4) PSQ.length = 0; end(); }; } }
/* Las piezas que enseña cada espacio para un periodo, con las mismas reglas con que las elige */
const HOTC = new Map(), hotKey = r => [r, r.ms || '', S.pauta, JSON.stringify(S.flt)].join('|');
function hotOf(r) { const k = hotKey(r); let h = HOTC.get(k); if (h) return h; HOTC.size > 12 && HOTC.clear();
  const l = pool(r).filter(o => o.f !== STORIES && /^https:/.test(o.link || '')), by = (a, f, d, n) => a.filter(o => o[f] != null).sort((x, y) => d * (y[f] - x[f])).slice(0, n), big = l.filter(o => o.reach >= 1000), e = big.filter(o => o.er <= 100), v = l.filter(o => o.vtr != null && o.dur > 0 && o.vtr <= 100), ends = (a, f, n) => [...by(a, f, 1, n), ...by(a, f, -1, n)], w = big.length >= 5 ? big : l, ba = [...l].sort((a, b) => (b.basic || 0) - (a.basic || 0)), net = PL.flatMap((_, p) => ba.filter(o => o.p === p).slice(0, 6));
  h = { hoy: { er: ends(e, 'er', 5), vtr: ends(v, 'vtr', 5) }, cre: { er: ends(w.filter(o => o.ix != null && o.er <= 100), 'er', 10), vtr: ends(w.filter(o => o.vx != null && o.vtr <= 100), 'vtr', 10) }, map: { er: ends(l.filter(o => isFeed(o) && o.er <= 100), 'er', 5), vtr: ends(l.filter(o => isVid(o) && o.vtr <= 100), 'vtr', 5) }, inf: ba.filter(o => o.inf).slice(0, 5), net, ba: ba.slice(0, 200) }; HOTC.set(k, h); return h; }
function hotList(r, sp) { const h = hotOf(r), f = (k, m) => { const a = h[k][m], b = h[k][m === 'er' ? 'vtr' : 'er']; return [a.slice(0, a.length / 2), a.slice(a.length / 2), b]; }, H = f('hoy', tbM), C = f('cre', S.vara === 'vtr' ? 'vtr' : 'er'), M = f('map', MP.mode), top = [H[0], H[1], C[0], M[0], h.inf], first = { hoy: [H[0], H[1], H[2]], cre: [C[0], C[1], C[2]], map: M, res: [h.inf, h.net] }[sp] || [];
  return [...new Set([...first, ...top, H[2], C[1], C[2], h.net, h.ba].flat())]; }
function pstPlan() { if (EMPTY || document.hidden || (navigator.connection || {}).saveData) return; const k = [hotKey(range()), S.space, S.vara, tbM, MP.mode].join('|'); if (k === psK) return; psK = k; psE = 0;
  const all = hotList(range(), S.space), put = (a, n) => { for (const o of a) { const u = pstUrl(embedOf(o)); u && !PST.has(u) && !PSQ.includes(u) && n-- > 0 && PSQ.push(u); if (n <= 0) break; } };
  PSQ.length = 0; put(all, TCH ? 10 : 48); pstRun(); covPre(all);
  if (TCH) return; if (window.cvPre) cvPre(all.filter(o => { const e = embedOf(o); return e.src && !e.ig && !covHas(e.ck) && !((o.copy || '').trim() && /^texto$/i.test(FM[o.f] || '')); }).slice(0, 40));
  setTimeout(restRun, 5000, () => { if (k !== psK) return; [S.pt !== 'w' && [S.end, S.end], S.pt === 'w' && S.end - 1 >= 1 && [S.end - 1, S.end - 1], S.pt !== 'm' && S.mons && S.mons.length && monsRange(S.mons), S.pt !== 'y' && [1, LAST]].filter(Boolean).forEach(r => put(hotList(r, S.space).slice(0, 40), 14)); pstRun(); }); }
/* Un clic en la tarjeta (la portada incluida) abre su ficha; las ligas y los botones propios hacen lo suyo */
const ccHit = e => !!e.target.closest('[data-ficha]') || !e.target.closest('a,button'), ccWire = (c, o) => c.addEventListener('click', e => ccHit(e) && openPost(o, c));
/* La cubierta de cada contenido: red, texto de la pieza y formato, con el color de su red. Está desde el primer cuadro y es lo que se ve hasta que entra la portada o el reproductor */
function cvCov(o, name, sub, cp, why) { const ps = o.p != null && PL[o.p] ? o.p : PL.indexOf(o.platform), camp = o.campaign || (DB.c[o.c] && DB.c[o.c] !== 'NA' ? DB.c[o.c] : ''), t = cp.replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim() || camp || sub;
  return `<div class="cph cvr" style="--pc:${PCOL[ps] || '#5b6b8c'}"><i class="cvg">${ps >= 0 ? pIc(ps) : ''}</i><span class="cvh">${ps >= 0 ? pIc(ps) : ''}<b>${esc(name)}</b></span><q${t.length > 90 ? ' class="l"' : ''}>${esc(t.slice(0, 170))}${t.length > 170 ? '…' : ''}</q><small>${esc(sub)}</small><span class="cld"${why ? ' data-why="1"' : ''}>${why || ''}</span><u></u></div>`; }
/* La portada aparece ya descifrada: una de 1080 por 1920 que se descifra al pintarse le quitaba un cuadro a la hoja que venía subiendo */
const cvShow = im => { const f = () => im.classList.add('pok'); im.decode ? im.decode().then(f, f) : f(); };
function cvImg(im, err) { if (!err && im.naturalWidth >= 200) { cvShow(im); pstKeep(im.src); return cvHi(im); } pstBad(im.src); if (im.dataset.alt) { const a = im.dataset.alt; im.removeAttribute('data-alt'); im.src = a; return; } const cv = im.closest('.cv'); if (!cv) return im.remove(); if (covHas(cv.dataset.rk) && !im.dataset.cov) { if (im.classList.contains('bg')) return im.remove(); cv.querySelectorAll('img.bg').forEach(x => x.remove()); cv.classList.remove('hz'); im.style.objectFit = ''; return covAlt(im); } cv.querySelectorAll('img').forEach(x => x.remove()); cv.classList.remove('hz'); cv.classList.add('noimg'); }
/* El marco de cada contenido. Con link de una red, el reproductor oficial se monta solo cuando la tarjeta se acerca a la pantalla (lo hace fx.js) */
function cvHTML(o, name, sub) { const em = embedOf(o), cp = String(o.copy || '').replace(/\n{3,}/g, '\n\n').trim(), img = c => `<img${c && pstHas(pstUrl(em)) ? c.replace('bg', 'bg pok') : c}${pstHas(pstUrl(em)) ? (c ? '' : ' class="pok"') : ''} src="${esc(pstUrl(em))}"${em.alt ? ` data-alt="${esc(em.alt)}"` : ''}${em.hi ? ` data-hi="${esc(em.hi)}"` : ''} onload="${em.out ? 'cvImg(this)' : 'cvShow(this)'}" alt="" loading="${pstHas(pstUrl(em)) ? 'eager' : 'lazy'}" decoding="async" referrerpolicy="no-referrer" onerror="cvImg(this,1)"${em.hz ? '' : ` style="object-fit:${em.fit || 'cover'}"`}>`, why = em.src ? '' : em.thumb ? 'La portada no está disponible' : o.f === STORIES ? 'Las Stories no dejan liga para verlas aquí' : o.link ? 'Esta liga no se puede mostrar aquí' : 'Sin liga en la base';
  /* Un post de texto se lee mejor como texto: con su copy en la base se arma la tarjeta aquí, sin esperar al reproductor de la red */
  if (cp && /^texto$/i.test(FM[o.f] || '')) return `<div class="cv tx${cp.length <= 90 ? ' s' : cp.length > 240 ? ' l' : ''}" style="--pc:${PCOL[o.p] || 'var(--neu)'}"><div class="txh">${pIc(o.p)}${esc(name)} · texto</div><blockquote>${esc(cp.slice(0, 420))}${cp.length > 420 ? '…' : ''}</blockquote></div>`;
  /* Instagram entra con su portada en alta (medio segundo, o al instante si ya se preparó) en vez de su página completa, que tardaba varios segundos y trababa la entrada del muro. El reproductor se abre al tocar «Ver aquí», o solo si la portada no llega. */
  if (em.ig) return `<div class="cv th dk igc" data-src="${esc(em.src)}" data-ttl="Contenido de ${esc(name)}" data-ig="${em.ig}"${em.rk ? ` data-rk="${em.rk}"` : ''}>${cvCov(o, name, sub, cp)}<img${pstHas(pstUrl(em)) ? ' class="pok"' : ''} src="${esc(pstUrl(em))}" alt="" loading="${pstHas(pstUrl(em)) ? 'eager' : 'lazy'}" decoding="async" referrerpolicy="no-referrer" onload="cvShow(this);pstKeep(this.src)" onerror="pstBad(this.src);covAlt(this)||igLive(this)" style="object-fit:${em.ig === 'reel' ? 'cover' : 'contain'}"><button class="cplay" onclick="event.stopPropagation();igLive(this,1)">${em.ig === 'reel' ? '▶ Ver aquí' : 'Ver completo'}</button></div>${cp ? `<div class="ccp">${esc(cp.slice(0, 180))}</div>` : ''}`;
  /* Con portada guardada (TikTok, Facebook, X, Threads y LinkedIn): la imagen al instante y el reproductor detrás, igual que Instagram (portadas.js) */
  const ply = (em.fn ? ` data-fn="${em.fn}"` : '') + (em.eh ? ` data-eh0="${em.eh}"` : '') + (em.nh ? ' data-nh="1"' : ''), vio = em.tk || o.dur > 0 || /video|reel|short|live|clip|gif/i.test(FM[o.f] || ''), red = em.ck ? ` data-ck="${em.ck}" data-red="${esc(PL[o.p] || name)}" data-href="${esc(o.link)}"${em.tk ? '' : ` data-k="${em.cls}"`}${vio ? '' : ' data-tx="Ver completo"'}` : '';
  if (covHas(em.ck)) return `<div class="cv th dk tkc${covCls(em.ck)}" data-src="${esc(em.src)}" data-ttl="Contenido de ${esc(name)}"${red}${em.tk ? '' : ` data-fw="${em.w}" data-ft="0"${ply}`}>${cvCov(o, name, sub, cp)}${covIn(em.ck, o.link, vio ? '' : 'Ver completo')}</div>${cp ? `<div class="ccp">${esc(cp.slice(0, 180))}</div>` : ''}`;
  return `<div class="cv${em.src ? ' au' : em.thumb ? ' th' : ' nl'}${em.ig ? ' dk' : ''}${em.hz ? ' hz' : ''}${em.cls ? ' ' + em.cls : ''}"${em.src ? ` data-src="${esc(em.src)}" data-ttl="Contenido de ${esc(name)}"${em.w ? ` data-fw="${em.w}" data-ft="${em.top || 0}"` : ''}${ply}${red}` : em.thumb ? em.rk ? ` data-rk="${em.rk}"` : '' : ` style="--pc:${PCOL[o.p] || 'var(--neu)'}"`}>${em.src || em.thumb ? cvCov(o, name, sub, cp, em.src ? '' : why) : `<div class="cph"><b>${esc(name)}</b>${esc(sub)}<span class="cld" data-why="1">${why}</span></div>`}${em.thumb ? (em.hz ? img(' class="bg" aria-hidden="true"') : '') + img('') : ''}${em.out ? `<a class="cplay" href="${esc(o.link)}" target="_blank" rel="noopener">▶ ${em.out}</a>` : ''}</div>${cp ? `<div class="ccp">${esc(cp.slice(0, 180))}</div>` : ''}`; }

/* ---- Hoy ---- */
/* ===== Preguntas fijadas desde Pregúntale: capítulo de Hoy que solo aparece si hay alguna =====
   Aquí solo se guarda y se lee la lista (localStorage «smx-fijadas», en este navegador). La respuesta la calcula ask.js con la base del momento,
   con el periodo, la pauta y los filtros del centro de control en todo lo que la pregunta no fija. El motor se carga en un rato libre. */
const pinList = () => { try { const a = JSON.parse(localStorage.getItem('smx-fijadas') || '[]'); return Array.isArray(a) ? a.filter(z => z && Array.isArray(z.chain) && z.chain.length).slice(0, 6) : []; } catch (e) { return []; } };
const pinsHTML = n => { const a = pinList(); return a.length ? `<h3 class="chap s12"><b>${n}</b>Lo que fijaste desde Pregúntale</h3>` + a.map((p, i) => `<section class="tile s6 pnT" data-pin="${i}"><div class="hd"><div><div class="eyebrow">Pregunta fijada</div><h2>${esc(p.chain[p.chain.length - 1])}</h2></div></div><div class="pnB"><div class="note">Leyendo la base completa…</div></div><div class="pnF"><span title="${esc(p.chain.join(' → '))}">«${esc(p.chain.join(' → '))}»${p.ed ? `, con ${esc(p.ed)}` : ''}</span><button class="lnk" data-pa="open">Abrir en Pregúntale</button><button class="lnk" data-pa="rm" aria-label="Quitar esta pregunta de Hoy">Quitar</button></div></section>`).join('') : ''; };
let pinRun = 0;
function updPins() { const ts = $$('.pnT', main); if (!ts.length) return; const a = pinList(), my = ++pinRun;
  restRun(() => { if (my !== pinRun) return;
    (askReady || (askReady = smxLoad([!window.PAL && 'palabras.js', 'ask-engine.js', 'ema.js', 'contexto.js', 'charla.js', 'entendi.js', 'entiende.js', 'pendientes.js', 'tono.js', 'cuento.js', 'cruza.js', 'cuantos.js', 'cada.js', 'promedio.js', 'criterio.js', 'hizo.js', 'parejo.js', 'llega.js', 'escena.js', 'piezas.js', 'campo.js', 'pensando.js', 'nucleo.js', 'razona.js', 'visto.js', 'mensaje.js', 'territorios.js', 'investiga.js', 'ask.js'].filter(Boolean)))).then(async () => { for (const t of ts) { if (my !== pinRun || !t.isConnected) return; const p = a[+t.dataset.pin]; if (!p) continue;
      try { const o = await askPins.render(p); if (my !== pinRun || !t.isConnected) return; $('.eyebrow', t).textContent = o.ey; head($('h2', t), o.title); $('.pnB', t).innerHTML = o.html; t._list = o.list; }
      catch (e) { $('.pnB', t).innerHTML = '<div class="note">No se pudo leer la base para esta pregunta.</div>'; } } }).catch(() => { askReady = null; }); }, { timeout: 1500 }); }
window.pinsChanged = () => { if (S.space === 'hoy') { built = ''; update(); } };
function buildHoy() {
  main.className = 'grid'; main.innerHTML = `
  <section class="eaA s12" id="ea" role="note" aria-label="Aviso de EMA" hidden></section>
  <section class="rel s12 cl" id="rl"><div class="eyebrow" id="rlE"></div><button class="lnk" id="rlC">Copiar relato</button><p class="relp" id="rlP"></p><button class="lnk" id="rlM" aria-expanded="false">Leer completo</button></section>
  <h3 class="chap s12"><b>1</b>¿Cumplimos las metas?</h3>
  ${wstHTML()}
  <section class="tile s6" id="kE">${tileHd(term('ER básico') + ' · feed de Instagram', 'kE', 'er')}<div class="row"><div class="big"><span class="roll"></span><small>%</small></div><span class="pill"></span><div class="kg"></div></div><div class="chart"></div><div class="stats"></div><div class="note gap"></div></section>
  <section class="tile s6" id="kV">${tileHd(term('VTR') + ' · videos de 0 a 30 s', 'kV', 'vtr')}<div class="row"><div class="big"><span class="roll"></span><small>%</small></div><span class="pill"></span><div class="kg"></div></div><div class="chart"></div><div class="stats"></div><div class="note gap"></div></section>
  <section class="tile s12" id="gr"><div class="hd"><div><div class="eyebrow" id="grEy"></div><h2 id="grT"></h2></div></div><div class="wfs" id="grB"></div></section>
  <h3 class="chap s12"><b>2</b>¿Dónde se gana y dónde se pierde la meta?</h3><p class="brg s12" id="bg2"></p>
  <section class="tile s6" id="fm">${tileHd(term('ER básico') + ' por formato · Instagram', 'fm')}<div class="bars" id="fmB"></div><div class="fmi" id="fmI"></div><div class="find" id="fmF"></div></section>
  <section class="tile s6" id="pl">${tileHd(term('VTR') + ' por red · videos de 0 a 30 s', 'pl')}<div class="bars" id="plB"></div><div class="find" id="plF"></div></section>
  <h3 class="chap s12" id="cmQ"><b>3</b>¿Qué cambió contra el periodo anterior?</h3><p class="brg s12" id="bg3"></p>
  <section class="tile s7" id="cm">${tileHd('<span id="cmEy"></span>', 'cm', 'mem')}<div class="cmp" id="cmB"></div><div class="find" id="cmF"></div><div class="cmn" id="cmN"></div></section>
  <section class="tile s5" id="sg">${tileHd('Seguidores ganados por las cuentas', 'sg')}<div class="big" style="font-size:36px"><span id="sgN">0</span></div><div class="note" id="sgS"></div><div class="eyebrow" id="sgE" style="margin-top:6px"></div><div class="sgl" id="sgL"><div class="note">Leyendo la captura de seguidores…</div></div></section>
  <h3 class="chap s12"><b>4</b>¿Qué piezas lo explican?</h3><p class="brg s12" id="bg4"></p>
  <section class="tile s12" id="tb"><div class="hd"><div><div class="eyebrow">Los 5 contenidos más altos y los 5 más bajos del periodo · sin Stories, porque no generan link</div><h2 id="tbT"></h2></div><div class="hdr"><div class="pills" id="tbM" role="group" aria-label="Indicador"><button data-m="er" aria-pressed="true">Por interacción (ER básico)</button><button data-m="vtr" aria-pressed="false">Por retención (VTR)</button></div></div></div>
    <div class="fanP" id="tbP"><div class="fanH"><div class="tbh"><i>▲</i><b>Los que mejor funcionaron</b><span id="tbAs"></span></div><div class="ccs" id="tbA"></div><div class="fanR" id="tbAr" hidden></div></div>
    <div class="fanH"><div class="tbh lo"><i>▼</i><b>Los que menos funcionaron</b><span id="tbBs"></span></div><div class="ccs" id="tbB"></div><div class="fanR" id="tbBr" hidden></div></div></div>
    <div class="find" id="tbF"></div><div class="note" id="tbN"></div></section>
  <section class="tile s12" id="inv" aria-label="EMA investigó un caso" hidden></section>
  ${pinsHTML(5)}<h3 class="chap s12"><b>${pinList().length ? 6 : 5}</b>Entonces, ¿qué hay que atender?</h3><p class="brg s12" id="bgZ"></p>
  <section class="tile s12" id="qj" role="note" aria-label="Quejas de servicio en los comentarios" hidden></section>
  <section class="s12" id="fx"><div class="fxh"><span id="fxR"></span></div><div class="fxs" id="fxB"></div></section>
  <section class="tile s12" id="nx" style="flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px"><div class="nxc"><div class="eyebrow">Siguiente paso</div><h2>¿Qué decisiones creativas están detrás de estos números?</h2><p class="note" id="nxS" hidden></p></div><button class="btn" id="goCre">Abrir Creatividad</button></section>`;
  $('#goCre').addEventListener('click', () => go('cre')); wstWire();
  { const P0 = $('#rlP'), jump = a => { if (a.dataset.c === 'cre') return go('cre'); lzFlush(); const c = $$('.chap', main)[+a.dataset.c]; c && scrollTo({ top: c.getBoundingClientRect().top + scrollY - (VW > 640 ? 76 : 120), behavior: RM ? 'auto' : 'smooth' }); };
    P0.addEventListener('click', e => { const a = e.target.closest('a[data-c]'); a && jump(a); }); P0.addEventListener('keydown', e => { const a = e.target.closest('a[data-c]'); if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); jump(a); } });
    $('#rlM').addEventListener('click', e => { const on = $('#rl').classList.toggle('cl'); e.currentTarget.textContent = on ? 'Leer completo' : 'Leer menos'; e.currentTarget.setAttribute('aria-expanded', !on); });
    $('#rlC').addEventListener('click', () => { const t = ('Samsung MX · ' + ($('#rlE').dataset.per || '')) + '\n\n' + (P0._txt || ''); (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => xpToast('Relato copiado: pégalo donde lo necesites'), () => xpToast('No se pudo copiar el relato', 1)); }); }
  $$('.pnT', main).forEach(t => t.addEventListener('click', e => { const b = e.target.closest('[data-pa],[data-post]'); if (!b) return; const i = +t.dataset.pin, p = pinList()[i]; if (!p) return;
    if (b.dataset.post != null) return t._list && t._list[+b.dataset.post] && askPins.pick(t._list[+b.dataset.post]);
    if (b.dataset.pa === 'open') return openAsk('', p);
    if (b.dataset.pa === 'rm') { const a = pinList(); a.splice(i, 1); try { localStorage.setItem('smx-fijadas', JSON.stringify(a)); } catch (x) {} xpToast('Pregunta quitada de Hoy'); pinsChanged(); } }));
  $('#tbM').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tbM = b.dataset.m; updHoy(); });
}
/* Qué movió un promedio entre dos periodos: la diferencia se reparte exacta entre los grupos (suma del grupo entre el total de cada periodo) y se nombra el que más pesó */
function moved(name, unit, of, curL, prvL, groups) { const A = of(curL), B = of(prvL); if (A.v == null || B.v == null) return ''; const d = A.v - B.v, sm = a => a.reduce((s, v) => s + v, 0);
  if (Math.abs(d) < .05) return `${name} quedó prácticamente igual, en ${pct(A.v)}.`; const base = `${name} ${d > 0 ? 'subió' : 'bajó'} ${Math.abs(d).toFixed(2)} puntos`;
  const g = groups.map(x => { const a = of(curL.filter(x[1])), b = of(prvL.filter(x[1])); return { l: x[0], a, b, t: sm(a.a) / A.n - sm(b.a) / B.n }; }).filter(x => x.a.n || x.b.n).sort((x, y) => d > 0 ? y.t - x.t : x.t - y.t)[0];
  if (!g || g.t * d <= 0) return base + '.';
  const how = !g.b.n ? g.a.n === 1 ? `entró con 1 ${unit.replace(/s$/, '')} de ${pct(g.a.v, 1)}` : `entró con ${fmt(g.a.n)} ${unit} que promedian ${pct(g.a.v, 1)}` : !g.a.n ? `no tuvo ${unit} esta vez; antes eran ${fmt(g.b.n)} con ${pct(g.b.v, 1)}` : (g.a.v - g.b.v) * d > 0 ? `pasó de ${pct(g.b.v, 1)} a ${pct(g.a.v, 1)} con ${fmt(g.a.n)} ${unit}` : `promedia ${pct(g.a.v, 1)} y ahora pesa ${g.a.n / A.n > g.b.n / B.n ? 'más' : 'menos'} en el total: ${fmt(g.a.n)} de ${fmt(A.n)} ${unit}, antes ${fmt(g.b.n)} de ${fmt(B.n)}`;
  return `${base}. Lo que más pesó fue ${g.l}, que ${how}.`; }
const lastStatus = {};
/* El año completo no tiene periodo anterior: se lee por trimestres */
const qtA = A => [[1, 13], [14, 26], [27, 39], [40, 53]].filter(q => q[0] <= LAST).map(q => { const x = [q[0], Math.min(q[1], LAST)], l = pool(x); return { q: x, l, a: A(l) }; });
function qtT(q) { const mb = q.reduce((a, x, k) => x.a.basic > q[a].a.basic ? k : a, 0), wE = q.map((x, k) => x.a.er == null ? -1 : k).filter(k => k >= 0), me = wE.length ? wE.reduce((a, k) => q[k].a.er > q[a].a.er ? k : a, wE[0]) : -1;
  if (!q.some(x => x.a.n)) return `Sin publicaciones en ${YEAR}`; if (q.length < 2) return `El T1 lleva ${fmt(q[0].a.basic)} interacciones básicas${me === 0 ? ` y ${pct(q[0].a.er)} de ER básico` : ''}`;
  return me < 0 ? `El T${mb + 1} fue el trimestre con más interacciones básicas: ${fmt(q[mb].a.basic)}` : me === mb ? `El T${mb + 1} fue el trimestre más alto en interacciones básicas y en ER básico: ${pct(q[me].a.er)}` : `El T${mb + 1} sumó más interacciones básicas y el T${me + 1} tuvo el ER básico más alto: ${pct(q[me].a.er)}`; }
/* Con menos de MINN publicaciones se dice qué va arriba y con cuántas, sin darlo por patrón */
const thinT = (x, f) => `${x.label} va arriba con ${f(x.v)}, pero con solo ${x.n === 1 ? '1 publicación' : fmt(x.n) + ' publicaciones'}`;
/* Titular de una lista con meta: dice cuántas cumplen y cuál queda más lejos, solo con las que tienen datos suficientes */
function story(items, meta, one, many, none) { if (!items.length) return none; const ok = items.filter(x => x.n >= MINN); if (!ok.length) return thinT(items[0], v => pct(v, 1));
  const hit = ok.filter(x => x.v >= meta), worst = ok[ok.length - 1], best = ok[0];
  if (ok.length === 1) return `${best.label} promedia ${pct(best.v, 1)}, ${Math.abs(best.v - meta).toFixed(1)} puntos ${best.v >= meta ? 'arriba' : 'debajo'} de la meta`;
  const fem = /^(red|campaña|subcampaña)$/.test(one); if (!hit.length) return `${fem ? 'Ninguna' : 'Ningún'} ${one} llega a la meta de ${meta}%; ${best.label} es ${fem ? 'la más cercana' : 'el más cercano'} con ${pct(best.v, 1)}`;
  if (hit.length === ok.length) return `${fem ? 'Las' : 'Los'} ${ok.length} ${many} cumplen la meta de ${meta}%; ${best.label} va al frente con ${pct(best.v, 1)}`;
  return `${hit.length} de ${ok.length} ${many} ${hit.length === 1 ? 'cumple' : 'cumplen'} la meta de ${meta}%; ${worst.label} queda más lejos con ${pct(worst.v, 1)}`; }
/* Etiqueta de un día en la vista de un mes: el 1 y los múltiplos de 5; los días de la orilla del año solo dicen su nombre al pasar el cursor */
const moLab = (d, m) => d.getMonth() + 1 !== m ? '' : d.getDate() === 1 || d.getDate() % 5 === 0 ? String(d.getDate()) : '';
/* Columnas de un periodo corto: los días de la semana o del mes elegido, o las semanas de los meses elegidos */
function perCols(r) { const DN = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], cap = t => t[0].toUpperCase() + t.slice(1), one = S.pt === 'w', mon = S.pt === 'm' && r.ms && r.ms.length === 1;
  if (one) return { unit: 'día', ix: o => o.wd, cols: DN.map((d, i) => { const x = wkDay(S.end, i); return { lab: cap(d.slice(0, 3)) + ' ' + x.getDate(), tip: `${cap(d)} ${x.getDate()} de ${MES[x.getMonth() + 1]}` }; }) };
  if (mon) { const D = moDays(r.ms[0]), at = {}; D.forEach((d, i) => at[dKey(d)] = i); return { unit: 'día', ix: o => at[o.d] ?? -1, cols: D.map(d => ({ lab: moLab(d, r.ms[0]), tip: `${cap(DN[d.getDay()])} ${d.getDate()} de ${MES[d.getMonth() + 1]}` })) }; }
  const n = r[1] - r[0] + 1; return { unit: 'semana', ix: o => o.w - r[0], cols: Array.from({ length: n }, (_, i) => ({ lab: n <= 14 || i % 2 === 0 ? 'S' + (r[0] + i) : '', tip: 'Semana ' + (r[0] + i), w: r[0] + i })) }; }
/* El recorrido semana por semana del año no cambia al moverse de semana: se guarda por indicador y selección, y solo se vuelve a sumar si cambian los filtros o la base */
const KWK = { p: null, m: {} };
function kpi(id, o) {
  const el = $('#' + id), r = range(), pr = prevRange(), cur = o.of(pool(r)), prev = pr ? o.of(pool(pr)) : null, yr = poolSkip([DOTW0, LAST], '_'); let wk;
  { if (KWK.p !== P) { KWK.p = P; KWK.m = {}; } const k = [id, DOTW0, LAST, S.pauta, JSON.stringify(S.flt)].join('|'), byW = {}; wk = KWK.m[k]; if (!wk) { if (Object.keys(KWK.m).length > 40) KWK.m = {}; wk = KWK.m[k] = {}; yr.forEach(p => (byW[p.w] || (byW[p.w] = [])).push(p)); for (let w = DOTW0; w <= LAST; w++) { const x = o.of(byW[w] || []); wk[w] = { v: x.v, n: x.n }; } } }
  if (o.need && !o.need()) { const q = $('.opr', el); q && (q.hidden = true); $('.roll', el).textContent = '—'; $('.roll', el).dataset.len = ''; $('.pill', el).className = 'pill flat'; $('.pill', el).textContent = 'No aplica'; head($('#' + id + 'T'), o.naTxt); $('.chart', el).innerHTML = `<div class="empty"><b>${o.naTxt}</b>Quita el filtro de red para ver este indicador.</div>`; $('.chart', el).dataset.sig = ''; $('.stats', el).innerHTML = ''; $('.gap', el).textContent = ''; $('.kg', el).innerHTML = ''; $('.kg', el).dataset.g = ''; return; }
  opRow(el, id, pool(r), o.of, o);
  const ok = cur.v != null && cur.v >= o.meta, st = cur.v == null ? 'na' : ok ? 'good' : 'warn', pill = $('.pill', el);
  if (cur.v == null) { $('.roll', el).dataset.len = ''; $('.roll', el).textContent = '—'; } else roll($('.roll', el), cur.v.toFixed(2));
  pill.className = 'pill ' + (st === 'na' ? 'flat' : st) + (lastStatus[id] && lastStatus[id] !== st && st !== 'na' ? ' cross' : ''); lastStatus[id] = st;
  pill.textContent = st === 'na' ? 'Sin publicaciones' : ok ? '✓ Meta cumplida' : '! Debajo de la meta';
  gauge($('.kg', el), cur.v, { id: id + 'g', meta: o.meta, max: o.meta * 2, mini: 1, label: o.aria });
  const diff = cur.v == null ? 0 : cur.v - o.meta;
  const pdn = cur.v == null ? pendN(pool(r), o.k) : 0; if (pdn) pill.textContent = 'Sin métricas'; head($('#' + id + 'T'), cur.v == null ? pdn ? `${fmt(pdn)} ${pdn === 1 ? o.unit.replace(/^posts/, 'post').replace(/^videos/, 'video') : o.unit} en ${rangeTxt(r)}, todavía sin métricas` : `Sin ${o.unit} en ${rangeTxt(r)}` : ok ? `${Math.abs(diff).toFixed(1)} puntos arriba de la meta de ${o.meta}%` : `${Math.abs(diff).toFixed(2)} puntos debajo de la meta de ${o.meta}%`);
  kgVa(el, o); const spn = (pc, l) => ({ tip: (a, b) => spanTip(pc, l, a, b, o.k), done: (a, b) => spanOpen($('.chart', el), pc, l, a, b, o.k, QPU[o.k]) }), pcY = { unit: 'semana', ix: q => q.w - DOTW0, cols: Array.from({ length: LAST - DOTW0 + 1 }, (_, i) => ({ w: DOTW0 + i, tip: 'Semana ' + (DOTW0 + i) })) };
  if (S.pt === 'y') dotChart($('.chart', el), wk, { span: spn(pcY, yr), gid: id + 'c', sig: id + JSON.stringify(S.flt) + S.pauta, meta: o.meta, max: o.max, unit: o.unit, aria: o.aria, pick: w => qpTime($(`.col[data-w="${w}"]`, el), { unit: 'semana', ix: q => q.w - DOTW0, cols: Array.from({ length: LAST - DOTW0 + 1 }, (_, i) => ({ w: DOTW0 + i })) }, poolSkip([DOTW0, LAST], '_'), w - DOTW0, o.k, QPU[o.k]) });
  else { /* Periodo corto: la gráfica muestra solo ese periodo, día por día o semana por semana */
    const pc = perCols(r), l = pool(r), cols = pc.cols.map((c, i) => { const x = o.of(l.filter(p => pc.ix(p) === i)); return { ...c, v: x.v, n: x.n, pick: () => qpTime($(`.col[data-i="${i}"]`, el), pc, l, i, o.k, QPU[o.k]) }; });
    dotCols($('.chart', el), cols, { span: spn(pc, l), sig: id + 'P' + S.pt + (S.pt === 'w' ? S.end : r.ms.join('.')) + JSON.stringify(S.flt) + S.pauta + cols.map(c => (c.v == null ? 'x' : c.v.toFixed(1)) + '.' + Math.min(c.n, 2)).join(','), gid: id + 'c', meta: o.meta, max: o.max, unit: o.unit, aria: o.aria.replace('por semana', 'por ' + pc.unit + ' del periodo elegido') }); }
  const hit = cur.a.filter(v => v >= o.meta).length, wks = []; for (let w = Math.max(DOTW0, r[1] - 11); w <= r[1]; w++) wks.push(!wk[w] ? null : wk[w].v);
  const d = prev && prev.v != null && cur.v != null ? cur.v - prev.v : null;
  $('.stats', el).innerHTML = `<div class="stat"><span>${o.unit[0].toUpperCase() + o.unit.slice(1)}</span><b>${fmt(cur.n)}</b></div>${o.extra ? (x => (Array.isArray(x[0]) ? x : [x]).map(x => `<div class="stat"><span>${x[0]}</span><b>${x[1]}</b></div>`).join(''))(o.extra(pool(r))) : ''}
   ${pr ? `<div class="stat"><span>Contra ${rangeTxt(pr)}</span><b>${d == null ? '—' : (d >= 0 ? '+' : '−') + Math.abs(d).toFixed(2) + ' pts'}</b></div>` : ''}
   <div class="srow"><div class="ringw"><span class="rg0"></span><div class="stat"><span>Llegan a la meta</span><b>${cur.n ? `${fmt(hit)} de ${fmt(cur.n)}` : '—'}</b></div></div>
   <div class="stat"><span>Últimas ${wks.length} semanas · la raya es la meta</span><div class="streak" style="--n:${wks.length}" role="img" aria-label="${wks.filter(x => x != null && x >= o.meta).length} de ${wks.length} semanas con meta cumplida">${wks.map(x => `<i class="${x == null ? 'z' : x >= o.meta ? 'y' : ''}" style="--h:${x == null ? 3 : Math.max(3, Math.min(26, x / o.meta * 13)).toFixed(1)}px"></i>`).join('')}<span>${wks.filter(x => x != null && x >= o.meta).length} de ${wks.length} cumplen</span></div></div></div>`;
  ring($('.rg0', el), cur.n ? hit / cur.n : 0, id + 'ring');
  $('.gap', el).textContent = (cur.v == null ? '' : ok ? `Margen sobre la meta: ${diff.toFixed(2)} puntos. ${fmt(cur.n - hit)} de ${fmt(cur.n)} ${o.unit} quedaron debajo.` : `Lo que falta: ${Math.abs(diff).toFixed(2)} puntos de promedio. ${fmt(cur.n - hit)} de ${fmt(cur.n)} ${o.unit} quedaron debajo de ${o.meta}%.`);
}
function updHoy(sync) { lzRun(updHoyG, sync); }
/* Se llena de arriba hacia abajo y por tramos (ver «Armado por partes»): primero las cuentas, que son baratas y alimentan el relato; después cada tarjeta en el orden de la página */
function* updHoyG() {
  const r = range(), pr = prevRange(), cur = pool(r), prv = pr ? pool(pr) : null, RL = {};
  const A = l => ({ n: l.length, reach: l.reduce((s, o) => s + o.reach, 0), basic: l.reduce((s, o) => s + o.basic, 0), vtr: vtrOf(l).v, er: erOf(l).v });
  const M = [['Interacciones básicas', 'basic', fmt], ['ER básico · feed de Instagram', 'er', pct], ['Alcance', 'reach', fmt], ['Publicaciones', 'n', fmt], ['VTR 0 a 30 s', 'vtr', pct]];
  const cmA = prv ? A(cur) : null, cmB = prv ? A(prv) : null; if (prv) { RL.up = RL.dn = 0; M.forEach(m => { const x = cmA[m[1]], y = cmB[m[1]], d = x != null && y ? (x - y) / y * 100 : null; d > 0 ? RL.up++ : d < 0 && RL.dn++; }); }
  if (!prv) RL.qt = qtA(A); { const e = $('#cmQ').lastChild, x = prv ? '¿Qué cambió contra el periodo anterior?' : '¿Cómo se movió el año?'; if (e.data !== x) e.data = x; }
  /* Pide atención: máximo tres */
  const al = [], er = erOf(cur), vt = vtrOf(cur);
  if (er.v != null && er.v < META.er && (!S.flt.p || fHas('p', IG))) al.push(['!', `ER de feed en ${pct(er.v)}, debajo de la meta`, `Faltan ${(META.er - er.v).toFixed(2)} puntos para llegar a ${META.er}%, con ${er.n} posts de feed.`, 'Ver los posts de feed', e => goDet('kE', e)]);
  if (vt.v != null && vt.v < META.vtr) al.push(['!', `VTR en ${pct(vt.v)}, debajo de la meta`, `Debajo de la meta de 25% con ${vt.n} videos de 0 a 30 s.`, 'Ver los videos', e => goDet('kV', e)]);
  const low = PL.map((name, p) => ({ name, ...vtrOf(pool(r, o => o.p === p)) })).filter(x => x.n >= MINN && x.v < META.vtr); if (low.length) al.push(['!', `${low.map(x => x.name).join(', ').replace(/, ([^,]*)$/, (m, a) => (/^I/.test(a) ? ' e ' : ' y ') + a)} debajo de 25% de VTR`, low.map(x => `${x.name} ${pct(x.v, 1)} con ${x.n} videos`).join(' · '), 'Ver VTR por red', () => { lzFlush(); const t = $('#pl'); t && scrollTo({ top: t.getBoundingClientRect().top + scrollY - 110, behavior: 'smooth' }); }]);
  const quiet = PL.filter((n, p) => (!S.flt.p || fHas('p', p)) && !pool(r, o => o.p === p).length); if (quiet.length && S.pt !== 'y') al.push(['!', `Sin publicaciones en ${quiet.slice(0, 3).join(', ')}${quiet.length > 3 ? ' y ' + (quiet.length - 3) + ' más' : ''}`, `En ${rangeTxt(r)} no hay posts registrados en ${quiet.length === 1 ? 'esa red' : 'esas redes'}.`, 'Revisar en Control', () => go('ctl')]);
  const bad = cur.filter(o => o.vtr > 100).length; if (bad) al.push(['!', `${bad} ${bad === 1 ? 'video' : 'videos'} con VTR mayor a 100%`, 'Conviene revisar la captura antes de reportar.', 'Abrir Control', () => go('ctl')]);
  /* Barras */
  const byF = (l, f) => erOf(l.filter(o => o.f === f)), ig = pool(r, o => o.p === IG), igP = pr ? pool(pr, o => o.p === IG) : null;
  const fi = FM.map((n, f) => ({ key: n, id: f, label: n, sel: fHas('f', f), ...byF(ig, f), prev: igP ? byF(igP, f).v : null })).filter(x => x.n).sort((a, b) => b.v - a.v);
  const pi = PL.map((n, p) => ({ key: n, id: p, label: n, color: PCOL[p], pi: p, sel: fHas('p', p), ...vtrOf(pool(r, o => o.p === p)), prev: pr ? vtrOf(pool(pr, o => o.p === p)).v : null })).filter(x => x.n).sort((a, b) => b.v - a.v);
  const isE = tbM === 'er', get = o => isE ? o.er : o.vtr, base = pool(r, o => o.f !== STORIES && o.link && (isE ? o.er != null && o.er <= 100 && o.reach >= 1000 : o.vtr != null && o.dur > 0 && o.vtr <= 100)).sort((x, y) => get(y) - get(x));
    const odd = isE ? pool(r, o => o.f !== STORIES && o.link && o.er > 100 && o.reach >= 1000).length : 0, k = Math.min(5, Math.floor(base.length / 2)) || Math.min(5, base.length), top = base.slice(0, k), bot = base.length > k ? base.slice(-Math.min(k, base.length - k)).reverse() : [];
  RL.top = top[0]; RL.isE = isE;
  yield; rd(wkStrip); yield; const rlGo = () => relato(r, pr, cur, er, vt, al, fi, pi, RL); rlGo(); emaAviso();
  updPins();
  yield 'kE';
  kpi('kE', { k: 'er', of: erOf, meta: META.er, max: 14, unit: 'posts de feed', aria: 'ER básico promedio por semana contra la meta de 5%', need: () => !S.flt.p || fHas('p', IG), naTxt: 'La meta de ER aplica solo a Instagram', extra: l => { const a = l.filter(isFeed), v = ervOf(l), q = a.filter(o => o.erl != null).map(o => o.erl); return [[term('ER con views'), v.t], ...(v.d ? [['ER con views · la de en medio', v.d]] : []), [term('ER LAO'), q.length ? pct(mean(q)) : '—']]; } });
  yield 'kV';
  kpi('kV', { k: 'vtr', of: vtrOf, meta: META.vtr, max: 70, unit: 'videos', aria: 'VTR promedio por semana contra la meta de 25%', extra: l => { const a = l.filter(isVidAll).map(o => o.vtr); return ['VTR total · todos los videos', a.length ? pct(mean(a)) : '—']; } });
  yield 'gr';
  { /* Cuántas llegan a la meta, contadas con las publicaciones reales: una barra por publicación, de la más alta a la más baja, y la línea de la meta.
       Con más de RKM publicaciones cada barra reúne a varias vecinas de la fila (su altura es el promedio de esas). La barra que se sale de la escala lleva un corte arriba. */
    const RKM = VW <= 640 ? 60 : 96, igOk = !S.flt.p || fHas('p', IG), per = rangeTxt(r), cs = [], RKL = {};
    const half = (k, ttl, list, get, meta, unit, one, typ) => { const n = list.length; if (!n) return `<div class="wf"><div class="empty"><b>${ttl}</b>${k === 'kE' && !igOk ? 'La interacción (ER básico) se mide solo en el feed de Instagram. Quita el filtro de red para verla.' : pendN(cur, k === 'kE' ? 'er' : 'vtr') ? `${hsUp(unit)} registrados en ${per}, todavía sin métricas.` : 'Sin ' + unit + ' en ' + per + '.'}</div></div>`;
      const l = list.slice().sort((x, y) => get(y) - get(x)), vals = l.map(get), hit = vals.filter(v => v >= meta).length, sh = shareTxt(hit / n), un = n === 1 ? one : unit, med = median(vals), q1 = quant(vals, .25), q3 = quant(vals, .75), avg = mean(vals), f1 = v => pct(v, k === 'kV' ? 0 : 1); cs.push(`${fmt(hit)} de ${n === 1 ? '1 ' + one : fmt(n) + ' ' + unit} (${sh})`);
      const why = n < MINN ? `Con menos de ${MINN} ${unit} todavía no hay lectura firme.` : `${typ(med)}. Uno de cada cuatro pasa de ${f1(q3)} y uno de cada cuatro queda debajo de ${f1(q1)}.` + (avg >= meta && hit * 2 < n ? ` El promedio (${pct(avg)}) cumple la meta gracias a unos pocos muy altos.` : avg < meta && hit * 2 >= n ? ` La mayoría llega, pero unos pocos muy bajos jalan el promedio a ${pct(avg)}.` : '');
      /* La fila se parte en la meta, para que ningún grupo mezcle publicaciones que llegan con otras que no */
      const st = Math.ceil(n / RKM), G = []; [[0, hit], [hit, n]].forEach(([i0, i1]) => { for (let i = i0; i < i1; i += st) G.push(l.slice(i, Math.min(i1, i + st))); }); RKL[k] = G;
      const gv = G.map(g => mean(g.map(get))), top = Math.max(meta * 1.7, Math.min(gv[0] * 1.04, Math.max(quant(gv, .92) * 1.25, meta * 2.4)));
      return `<div class="wf"><div class="wft"><div class="eyebrow">${ttl}</div><div class="wfn"><b data-to="${hit}">0</b><span>de ${fmt(n)} ${un}<br>${hit === 1 ? 'llega' : 'llegan'} a la meta de ${meta}%</span><em>${sh}</em></div></div>
        <div class="rkw" data-k="${k}" style="--mt:${(meta / top * 100).toFixed(2)}%"><div class="rkb${G.length > 60 ? ' d' : G.length > 34 ? ' m' : ''}">${G.map((g, i) => `<button data-i="${i}" class="${gv[i] >= meta ? 'on' : ''}${gv[i] > top ? ' ct' : ''}" tabindex="${i ? -1 : 0}" aria-label="${g.length === 1 ? `${esc(FM[g[0].f])} de ${PL[g[0].p]} del ${g[0].d}: ${pct(gv[i])}` : `${g.length} ${unit}, en promedio ${pct(gv[i])}`}"><i style="height:${Math.max(1.2, Math.min(100, gv[i] / top * 100)).toFixed(2)}%;--d:${Math.round(i / G.length * 420)}ms"></i></button>`).join('')}</div><div class="rkm"><span>Meta ${meta}%</span></div></div>
        <div class="rkx" style="max-width:${Math.max(330, G.length * 38 + 62)}px"><span>La más alta: ${f1(vals[0])}</span>${n > 1 ? `<span>La más baja: ${f1(vals[n - 1])}</span>` : ''}</div>
        <div class="wft"><p>${why}</p>${st > 1 ? `<small>Cada barra reúne ${st} ${unit}; su altura es el promedio de esos ${st}.</small>` : ''}<button class="lnk" data-w="${k}">Ver ${n === 1 ? 'el contenido' : `los ${fmt(n)} contenidos`}</button></div></div>`; };
    $('#grB').innerHTML = half('kE', 'Interacción · feed de Instagram', igOk ? cur.filter(isFeed) : [], o => o.er, META.er, 'posts de feed', 'post de feed', m => `El post típico tiene ${pct(m, 1)} de ER básico`) + half('kV', 'Retención · videos de 0 a 30 s', cur.filter(isVid), o => o.vtr, META.vtr, 'videos', 'video', m => `El video típico se ve al ${pct(m, 0)}`);
    $$('#grB .wfn b').forEach(b => count(b, +b.dataset.to)); $$('#grB [data-w]').forEach(b => qpOn(b, el => qpAll(el, el.dataset.w === 'kE' ? 'er' : 'vtr'), 'Ver los contenidos'));
    $$('#grB .rkw').forEach(w => { const k = w.dataset.k, G = RKL[k], isR = k === 'kE', get = o => isR ? o.er : o.vtr, un = isR ? 'posts de feed' : 'videos', box = $('.rkb', w);
      const show = b => { const g = G[+b.dataset.i], q = $('i', b).getBoundingClientRect(), o = g[0]; tip(g.length === 1 ? `<b>${pct(get(o))}</b><small>${esc(FM[o.f])} de ${PL[o.p]} del ${esc(o.d)}${DB.c[o.c] && DB.c[o.c] !== 'NA' ? ' · ' + esc(DB.c[o.c]) : ''}</small>` : `<b>${pct(get(g[g.length - 1]))} a ${pct(get(o))}</b><small>${fmt(g.length)} ${un}</small>`, q.left + q.width / 2, q.top); };
      box.addEventListener('pointerover', e => { const b = e.target.closest('button'); b && show(b); }); box.addEventListener('pointerleave', untip); box.addEventListener('focusin', e => e.target.matches(':focus-visible') && show(e.target)); box.addEventListener('focusout', untip);
      box.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, n = d && box.children[[...box.children].indexOf(e.target) + d]; if (n) { e.preventDefault(); e.target.tabIndex = -1; n.tabIndex = 0; n.focus(); } });
      box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; untip(); const g = G[+b.dataset.i]; if (g.length === 1) return openPost(g[0], b); const i0 = G.slice(0, +b.dataset.i).reduce((a, x) => a + x.length, 0); qpSet(b, { n: `Del lugar ${i0 + 1} al ${i0 + g.length}`, ey: `${isR ? 'Interacción · feed de Instagram' : 'Retención · videos de 0 a 30 s'} · ${per}`, main: `De ${pct(get(g[g.length - 1]))} a ${pct(get(g[0]))}`, l: g, m: isR ? 'er' : 'vtr' }); }); });
    $('#grEy').textContent = `Cuántas publicaciones llegan a la meta · ${per}`; head($('#grT'), cs.length ? `Llegan a la meta ${hsAnd(cs)}` : pendN(cur, 'er') + pendN(cur, 'vtr') ? 'Se podrá contar cuando se capturen las métricas' : `Sin publicaciones con meta en ${per}`); }
  yield 'fm';
  bars($('#fmB'), fi, { id: 'fm', none: pendN(cur, 'er') ? '<div class="empty"><b>Sin métricas todavía</b>Las publicaciones ya están registradas; aquí aparecen cuando se capturen sus resultados.</div>' : '', max: 10, meta: META.er, fmt: v => pct(v), pick: (i, b) => qpEnt(b, 'f', i.id, { ids: fi.map(x => x.id), m: 'er', use: QPU.er, and: o => o.p === IG, sub: ' en Instagram' }) });
  { const ok = fi.filter(x => x.n >= MINN), hit = ok.filter(x => x.v >= META.er), tot = fi.reduce((a, x) => a + x.n, 0), big = [...fi].sort((a, b) => b.n - a.n)[0]; sum('fm', ok.length ? `${hit.length} de ${ok.length} cumplen` : '', hit.length === ok.length ? 'good' : hit.length ? 'flat' : 'warn');
    find('fm', big ? `${big.label} es el formato que más pesa` : '', big ? `Son ${fmt(big.n)} de ${fmt(tot)} posts de feed (${Math.round(big.n / tot * 100)}%) y promedian ${pct(big.v)}. Lo que pase ahí mueve el promedio de la cuenta.` : ''); }
  { const q = fi.map(x => ({ ...x, b: ig.filter(o => o.f === x.id).reduce((a, o) => a + (o.basic || 0), 0) })).sort((a, b) => b.b - a.b), tot = q.reduce((a, x) => a + x.b, 0), mx = Math.max(1, ...q.map(x => x.b));
    setH($('#fmI'), q.length && tot ? `<div class="eyebrow">Interacciones básicas por formato · ${fmt(tot)} en el feed</div>${q.map(x => `<div class="lbl3"><span>${esc(x.label)}</span><i class="lvb"><i style="width:${(x.b / mx * 100).toFixed(1)}%;background-color:var(--ink2)"></i></i><b>${fmt(x.b)}</b><small>${shareTxt(x.b / tot)}</small></div>`).join('')}` : ''); }
  head($('#fmT'), story(fi, META.er, 'formato', 'formatos', pendN(cur, 'er') ? 'Los posts de feed todavía no tienen métricas' : 'Sin posts de feed en el periodo'));
  yield 'pl';
  const vK = pi.length === 1 ? cutOf(pool(r, isVid), ['f', 'c', 'sc', 'pr'])[0] : null, vN = HX_CUT[vK || 'p'], vWho = vK ? cutWho(pool(r, isVid)) : '', vG = k => { const g = {}; pool(r, isVid).forEach(o => cutNA(k, o[k]) || (g[o[k]] = (g[o[k]] || 0) + 1)); return Object.keys(g).map(Number).sort((a, b) => g[b] - g[a]).slice(0, 8); };
  const vi = vK ? vG(vK).map(v => ({ key: vK + v, id: v, label: FL[vK][1][v], sel: fHas(vK, v), ...vtrOf(pool(r, o => o[vK] === v)), prev: pr ? vtrOf(pool(pr, o => o[vK] === v)).v : null })).sort((a, b) => b.v - a.v) : pi;
  { const e = $('#pl .eyebrow'), t = ` por ${vN[0]} · ${vWho ? vWho + ' · ' : ''}videos de 0 a 30 s`, n = e && e.lastChild; n && n.nodeType === 3 && n.data !== t && (n.data = t); }
  bars($('#plB'), vi, { id: 'pl', none: pendN(cur, 'vtr') ? '<div class="empty"><b>Sin métricas todavía</b>Las publicaciones ya están registradas; aquí aparecen cuando se capturen sus resultados.</div>' : '', max: 100, meta: META.vtr, unit: 'videos', fmt: v => pct(v, 1), pick: (i, b) => qpEnt(b, vK || 'p', i.id, { ids: vi.map(x => x.id), m: 'vtr', use: QPU.vtr }) });
  { const ok = vi.filter(x => x.n >= MINN), hit = ok.filter(x => x.v >= META.vtr), tot = pool(r, isVid).length, big = [...vi].sort((a, b) => b.n - a.n)[0]; sum('pl', ok.length ? `${hit.length} de ${ok.length} cumplen` : '', hit.length === ok.length ? 'good' : hit.length ? 'flat' : 'warn');
    find('pl', big ? `${big.label} concentra más videos` : '', big ? `Son ${fmt(big.n)} de ${fmt(tot)} videos de 0 a 30 s (${Math.round(big.n / tot * 100)}%) y promedian ${pct(big.v, 1)}.` : ''); }
  head($('#plT'), story(vi, META.vtr, vN[0], vN[1], pendN(cur, 'vtr') ? 'Los videos de 0 a 30 s todavía no tienen métricas' : 'Sin videos de 0 a 30 s en el periodo'));
  yield 'cm';
  /* Qué cambió */
  if (prv) { const a = cmA, b = cmB; let up = 0, dn = 0;
    const ec = enCurso(r); $('#cmEy').textContent = `${capT(r)} contra ${rangeTxt(pr)}${ec ? ` · ${rangeTxt(r)} sigue en curso, va al ${ec}` : ''}`;
    $('#cmB').innerHTML = M.map((m, k) => { const x = a[m[1]], y = b[m[1]], d = x != null && y ? (x - y) / y * 100 : null, eq = d != null && Math.abs(d) < .5; eq || (d > 0 ? up++ : d < 0 && dn++); return `<div data-m="${m[1]}"><span>${m[0]}</span><div class="pair" title="arriba: periodo anterior · abajo: actual"><i data-v="${y || 0}" data-m="${Math.max(x || 0, y || 0)}"></i><i data-v="${x || 0}" data-m="${Math.max(x || 0, y || 0)}"></i></div><b>${x == null ? '—' : m[2](x)}</b><span class="pill ${d == null || eq || !x && noMx(cur) ? 'flat' : d >= 0 ? 'dt good' : 'dt'}">${!x && noMx(cur) ? 'sin métricas' : d == null ? 'sin base' : eq ? 'igual' : (d >= 0 ? '▲ ' : '▼ ') + (d >= 900 ? (x / y >= 100 ? '+99' : Math.round(x / y)) + '×' : d < -99.4 && x ? '>99%' : Math.abs(d).toFixed(0) + '%')}</span></div>`; }).join('');
    $$('#cmB > [data-m]').forEach(d => qpOn(d, el => qpAll(el, d.dataset.m)));
    $$('#cmB .pair i').forEach((i, k) => spring(kobj('pair' + k), +i.dataset.m ? i.dataset.v / i.dataset.m * 100 : 0, v => i.style.width = Math.max(0, v) + '%', { from: 0, delay: T.chart + k * 30 }));
    { const g = $('#cm [data-mem]'); if (g) g.hidden = !!ec || noMx(cur) || !cur.length || S.pt === 'y' || (S.pt === 'm' && S.mons.length > 1); }
    const nox = noMx(cur); RL.up = nox ? null : up; RL.dn = dn; sum('cm', nox ? 'Sin métricas' : `▲ ${up} · ▼ ${dn}`, nox ? 'flat' : dn > up ? 'dt' : up > dn ? 'dt good' : 'flat'); head($('#cmT'), nox ? 'La comparación aparece cuando se capturen las métricas' : ec ? (up ? `Con el periodo en curso, ${up} de 5 indicadores ya ${up === 1 ? 'va' : 'van'} arriba del anterior` : 'Con el periodo en curso, ningún indicador rebasa todavía al anterior') : dn > up ? `${dn} de 5 indicadores bajaron contra el periodo anterior` : up > dn ? `${up} de 5 indicadores subieron contra el periodo anterior` : 'El periodo quedó parejo contra el anterior');
    const mv = [moved('El VTR', 'videos', vtrOf, cur, prv, PL.map((nm, p) => [nm, o => o.p === p])), !S.flt.p || fHas('p', IG) ? moved('El ER de feed', 'posts', erOf, cur, prv, FM.map((nm, f) => [nm, o => o.f === f])) : ''].filter(Boolean);
    $('#cmF').innerHTML = mv.length ? '<b>Qué movió la cifra</b>' + mv.map(x => `<span>${esc(x)}</span>`).join('') : '';
    /* Red por red: quién publicó más, quién llegó a más gente y quién retuvo mejor que en el periodo anterior */
    { const cK = cutOf(cur.concat(prv))[0] || 'p', cN = HX_CUT[cK], cW = cK === 'p' ? '' : cutWho(cur), ks = new Set(nox ? [] : cur.concat(prv).map(o => o[cK]).filter(v => !cutNA(cK, v))), rows = [...ks].map(p => ({ p, nm: FL[cK][1][p], a: A(cur.filter(o => o[cK] === p)), b: A(prv.filter(o => o[cK] === p)) })).sort((x, y) => y.a.basic - x.a.basic || y.a.reach - x.a.reach).slice(0, 8);
      const dp = (x, y) => !y ? (x ? '<small>antes sin dato</small>' : '') : Math.abs((x - y) / y) < .005 ? '<small>igual</small>' : `<small class="${x > y ? 'up' : 'dn'}">${x > y ? '▲' : '▼'} ${Math.abs((x - y) / y * 100) >= 1000 ? '<span class="wd">más de 10 veces</span><span class="nw" aria-hidden="true">+10×</span>' : x < y && x > 0 && (y - x) / y > .994 ? '<span class="wd">más de 99%</span><span class="nw" aria-hidden="true">&gt;99%</span>' : Math.abs((x - y) / y * 100).toFixed(0) + '%'}</small>`,
        dt = (x, y) => x == null ? '' : y == null ? '<small>antes sin dato</small>' : Math.abs(x - y) < .05 ? '<small>igual</small>' : `<small class="${x > y ? 'up' : 'dn'}">${x > y ? '▲' : '▼'} ${Math.abs(x - y).toFixed(1)} pts</small>`;
      $('#cmN').innerHTML = rows.length > 1 ? `<div class="eyebrow">${hsUp(cN[0])} por ${cN[0]}${cW ? ' · ' + esc(cW) : ''} · ${capT(r)} contra ${rangeTxt(pr)}</div><div class="scroll"><table class="tbl cmnt"><thead><tr><th>${hsUp(cN[0])}</th><th><span class="wd">Publicaciones</span><span class="nw" aria-hidden="true">Pub.</span></th><th><span class="wd">Interacciones básicas</span><span class="nw" aria-hidden="true">Inter.</span></th><th>Alcance</th><th>VTR <span class="wd">0 a 30 s</span></th></tr></thead><tbody>${rows.map(x => `<tr data-p="${x.p}" tabindex="0" role="button" aria-label="Ver los contenidos de ${esc(x.nm)}"><td>${cK === 'p' ? pIc(x.p) : ''}${esc(x.nm)}</td><td><b>${fmt(x.a.n)}</b>${dp(x.a.n, x.b.n)}</td><td><b>${fmt(x.a.basic)}</b>${dp(x.a.basic, x.b.basic)}</td><td><b>${fmt(x.a.reach)}</b>${dp(x.a.reach, x.b.reach)}</td><td><b>${x.a.vtr == null ? '—' : pct(x.a.vtr, 1)}</b>${dt(x.a.vtr, x.b.vtr)}</td></tr>`).join('')}</tbody></table></div>` : '';
      $$('#cmN tr[data-p]').forEach(tr => { const f = () => qpEnt(tr, cK, +tr.dataset.p, { ids: rows.map(x => x.p), m: 'basic' }); tr.addEventListener('click', f); tr.addEventListener('keydown', e => { if (e.key === 'Enter') f(); }); }); }
  } else { { const g = $('#cm [data-mem]'); if (g) g.hidden = true; } $('#cmF').innerHTML = ''; $('#cmEy').textContent = 'El año por trimestre · toca uno para ver sus contenidos'; sum('cm', ''); const q = RL.qt, mxB = Math.max(1, ...q.map(x => x.a.basic)), mE = Math.max(META.er * 1.6, ...q.map(x => x.a.er || 0)), mV = Math.max(META.vtr * 1.6, ...q.map(x => x.a.vtr || 0));
    head($('#cmT'), qtT(q));
    const ln = (nm, v, mx, meta, txt, sub, ok) => `<div class="qtl"><span>${nm}</span><i class="lvb"><i class="${meta ? '' : 'v '}${ok ? 'on' : ''}" style="width:${v == null ? 0 : Math.max(1, v / mx * 100).toFixed(1)}%"></i>${meta ? `<u style="left:${(meta / mx * 100).toFixed(1)}%"></u>` : ''}</i><b>${txt}</b><small class="${ok ? 'ok' : ''}">${sub}</small></div>`;
    setH($('#cmB'), q.map((x, k) => { const a = x.a, p = k ? q[k - 1].a.basic : 0, d = p ? (a.basic - p) / p * 100 : null; return `<div class="qt" data-q="${k}"><div class="qth"><b>T${k + 1}</b><span>${rangeTxt(x.q)}</span><span>${fmt(a.n)} ${a.n === 1 ? 'publicación' : 'publicaciones'}</span></div><div class="qtb">${ln('Interacciones básicas', a.basic, mxB, 0, fmt(a.basic), d == null ? '' : Math.abs(d) < .5 ? `igual que T${k}` : `${d >= 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(0)}% contra T${k}`, a.basic === mxB)}${ln('ER básico · feed', a.er, mE, META.er, a.er == null ? '—' : pct(a.er), a.er == null ? 'sin feed' : a.er >= META.er ? 'cumple la meta' : 'debajo de la meta', a.er >= META.er)}${ln('VTR 0 a 30 s', a.vtr, mV, META.vtr, a.vtr == null ? '—' : pct(a.vtr, 1), a.vtr == null ? 'sin videos' : a.vtr >= META.vtr ? 'cumple la meta' : 'debajo de la meta', a.vtr >= META.vtr)}</div></div>`; }).join(''));
    $$('#cmB .qt').forEach((d, k) => qpOn(d, el => qpAll(el, 'basic', q[k].q, k ? q[k - 1].q : null)));
    { const cK = cutOf(cur)[0] || 'p', cN = HX_CUT[cK], cW = cK === 'p' ? '' : cutWho(cur), ks = [...new Set(cur.map(o => o[cK]).filter(v => !cutNA(cK, v)))], sB = (l, v) => l.reduce((s, o) => s + (o[cK] === v ? o.basic || 0 : 0), 0), rows = ks.map(p => ({ p, nm: FL[cK][1][p], v: q.map(x => sB(x.l, p)) })).sort((x, y) => y.v.reduce((a, b) => a + b, 0) - x.v.reduce((a, b) => a + b, 0)).slice(0, 8);
      setH($('#cmN'), rows.length > 1 && q.length > 1 ? `<div class="eyebrow">Interacciones básicas por ${cN[0]} y trimestre${cW ? ' · ' + esc(cW) : ''}</div><div class="scroll"><table class="tbl cmnt qtt"><thead><tr><th>${hsUp(cN[0])}</th>${q.map((_, k) => `<th>T${k + 1}</th>`).join('')}</tr></thead><tbody>${rows.map(x => { const m = Math.max(...x.v); return `<tr data-p="${x.p}" tabindex="0" role="button" aria-label="Ver los contenidos de ${esc(x.nm)}"><td>${cK === 'p' ? pIc(x.p) : ''}${esc(x.nm)}</td>${x.v.map(v => `<td class="${v && v === m ? 'mx' : ''}">${v ? fmt(v) : '—'}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div><div class="note">En color, el trimestre más alto de cada ${cN[0]}.</div>` : '');
      $$('#cmN tr[data-p]').forEach(tr => { if (tr._w) return; tr._w = 1; const f = () => qpEnt(tr, cK, +tr.dataset.p, { ids: rows.map(x => x.p), m: 'basic' }); tr.addEventListener('click', f); tr.addEventListener('keydown', e => { if (e.key === 'Enter') f(); }); }); } }
  yield 'sg';
  /* Seguidores */
  const nf = cur.filter(o => o.nf != null).reduce((s, o) => s + o.nf, 0), sgK = S.pt + r.join() + JSON.stringify(S.flt) + S.pauta; if ($('#sgS').dataset.k !== sgK) { $('#sgS').dataset.k = sgK; $('#sgS').textContent = ''; } sum('sg', '');
  /* Lo que ganó cada cuenta en el periodo sale de la pestaña de captura: el último corte del periodo contra el último de antes. Con filtro de red solo cuentan sus cuentas */
  window.smxFollowers && window.smxFollowers().then(f => { const L = $('#sgL'); if (!L || $('#sgS').dataset.k !== sgK) return; const tw = x => x.y === YEAR ? x.w : x.y === YEAR - 1 ? x.w - (PREVLAST || 52) : -999, acP = n => PL.findIndex(q => n === q || n.startsWith(q + ' ')), inP = n => !S.flt.p || fHas('p', acP(n));
    const yr = f.rows.filter(x => x.y === YEAR && x.w <= r[1] && inP(x.name)), last = yr[yr.length - 1], none = m => { $('#sgE').textContent = ''; $('#sgN').textContent = '—'; head($('#sgT'), 'Seguidores de las cuentas'); L.innerHTML = `<div class="note">${m}</div>`; }; if (!last) return none(S.flt.p && f.rows.some(x => x.y === YEAR) ? 'La captura de seguidores no tiene esa red en el periodo.' : `La captura de seguidores todavía no tiene semanas de ${YEAR}.`);
    const wkT = S.pt === 'w' ? 'en la semana' : 'en el periodo', rows = [...new Set(yr.map(x => x.name))].map(n => { const sr = f.rows.filter(x => x.name === n && tw(x) <= r[1]), cur = sr[sr.length - 1], inR = tw(cur) >= r[0], bs = sr.filter(x => tw(x) < r[0]).pop() || sr[0], d = inR && bs !== cur ? cur.v - bs.v : null; return { n, v: cur.v, d, sv: sr.filter(x => x.y === YEAR).map(x => x.v) }; }).sort((a, b) => b.v - a.v), tot = rows.reduce((q, x) => q + x.v, 0);
    const wd = rows.filter(x => x.d != null), net = wd.length ? wd.reduce((s, x) => s + x.d, 0) : null, hi = wd.length ? wd.reduce((a, x) => x.d > a.d ? x : a, wd[0]) : null, N = $('#sgN');
    N.dataset.v = net == null ? '' : net; /* la cifra final, para EMA: en pantalla se va contando */ if (net == null) N.textContent = '—'; else { const sgF = v => (net < 0 ? '−' : net > 0 ? '+' : '') + fmt(Math.abs(Math.round(v))); spring(N, net, v => numTx(N, sgF(v), sgF(net)), { from: 0, delay: T.num }); }
    head($('#sgT'), !hi ? `Sin captura de seguidores en ${rangeTxt(r)}` : hi.d > 0 ? (wd.length > 1 ? `${hi.n} es la cuenta que más creció: +${fmt(hi.d)}` : `${hi.n} ganó ${fmt(hi.d)} seguidores`) : 'Ninguna cuenta creció en el periodo');
    $('#sgS').textContent = `${net == null ? 'El último corte es anterior al periodo elegido.' : `Seguidores ${net < 0 ? 'perdidos' : 'ganados'} ${wkT}, ya con las bajas.`}${nf ? ` La columna de nuevos seguidores de la base suma ${fmt(nf)}.` : ''}${Object.keys(S.flt).some(k => k !== 'p') || S.pauta !== 'all' ? ' Son de la cuenta completa: no cambian con campaña, formato ni pauta.' : ''}`;
    /* Metas del año: mismo cálculo que Pregúntale (ritmo de las últimas 4 semanas) */
    const gl = f.goals.filter(g => g.y === YEAR && g.goal > 0 && inP(g.name)).map(g => { const v = f.rows.filter(x => x.name === g.name && x.y === YEAR).map(x => x.v), k = v.length; if (!k) return null; const base = g.base ?? v[0], gained = v[k - 1] - base, lb = Math.min(4, k - 1), pace = lb > 0 ? (v[k - 1] - v[k - 1 - lb]) / lb : 0, proj = gained + pace * Math.max(0, NWY - k); return { n: g.name, goal: g.goal, gained, p: gained / g.goal, pp: proj / g.goal, st: gained >= g.goal ? 'Cumplida' : proj >= g.goal ? 'En ruta' : 'En riesgo' }; }).filter(Boolean);
    $('#sgE').textContent = `Total por cuenta · corte del ${last.d.slice(0, 5)} (S${last.w}) · ${fmt(tot)} en ${rows.length} ${rows.length === 1 ? 'cuenta' : 'cuentas'}`;
    L.innerHTML = (gl.length ? `<div class="sgm"><div class="eyebrow">Meta de seguidores ganados en ${YEAR}</div>${gl.map(g => `<div class="sgg"><div><span>${esc(g.n)}</span><b>${Math.round(g.p * 100)}% de la meta</b><em class="${g.st === 'En riesgo' ? 'no' : 'ok'}">${g.st === 'Cumplida' ? '✓ ' : ''}${g.st}</em></div><div class="gbar"><i class="pj${g.st === 'En riesgo' ? ' no' : ''}" style="width:${(Math.max(0, Math.min(1, g.st === 'Cumplida' ? 0 : g.pp)) * 100).toFixed(1)}%"></i><i class="on${g.st === 'En riesgo' ? ' no' : ''}" style="width:${(Math.max(0, Math.min(1, g.p)) * 100).toFixed(1)}%"></i></div><small>${g.gained >= 0 ? '+' : '−'}${fmt(Math.abs(g.gained))} de ${fmt(g.goal)}${g.st === 'Cumplida' ? '' : `. Al ritmo de las últimas 4 semanas cerraría en ${Math.max(0, Math.round(g.pp * 100))}%`}</small></div>`).join('')}</div>` : '') + rows.map((x, i) => `<div data-fo="${i}"><span>${esc(x.n)}</span>${sparkS(x.sv)}<b>${fmt(x.v)}</b><small class="${!x.d ? '' : x.d > 0 ? 'up' : 'dn'}">${x.d == null ? '' : !x.d ? 'sin cambio' : (x.d > 0 ? '+' : '−') + fmt(Math.abs(x.d)) + ' ' + wkT}</small></div>`).join('') + '<button class="lnk" id="sgA">Preguntar por seguidores y metas</button>';
    $$('#sgL [data-fo]').forEach(d => { const x = rows[+d.dataset.fo]; qpFol(d, x.n, () => pool(range()), `${fmt(x.v)} seguidores${x.d == null ? '' : `, ${x.d >= 0 ? '+' : '−'}${fmt(Math.abs(x.d))} ${wkT}`}`, `Cuenta · ${capT(range())}`); });
    $('#sgA').addEventListener('click', () => openAsk('¿Cómo vamos con la meta de seguidores?')); }).catch(() => { const L = $('#sgL'); if (L) L.innerHTML = '<div class="note">No se pudo leer la captura de seguidores.</div>'; });
  yield 'tb';
  /* Top y bottom de contenidos por ER o VTR; cada tarjeta muestra el contenido desde su link */
  {
    const say = o => isE ? `${fmt(o.basic)} ${o.basic === 1 ? 'interacción básica' : 'interacciones básicas'} con ${fmt(o.reach)} de alcance.` : `En promedio se vio ${Math.round(o.vtr)}% del video, que dura ${Math.round(o.dur)} s.`;
    const card = (o, i) => `<article class="cc" data-i="${o.i}">${cvHTML(o, PL[o.p], `${FM[o.f]} · ${o.d}`)}
      <div class="cmv"><span class="crk">${i + 1}</span><b>${pct(get(o), isE ? 2 : 1)}</b><span>${isE ? 'ER básico' : 'VTR'}</span></div><p>${say(o)}</p><small>${pIc(o.p)}${PL[o.p]} · ${FM[o.f]} · ${o.d}${DB.c[o.c] && DB.c[o.c] !== 'NA' ? ' · ' + esc(DB.c[o.c]) : ''}</small><div class="cl"><a href="${esc(o.link)}" target="_blank" rel="noopener" aria-label="Abrir en ${PL[o.p]}">Abrir ↗</a><button data-ficha="1">Ver datos</button></div></article>`;
    const nA = setH($('#tbA'), top.map(card).join('') || '<div class="note">No hay contenidos con link y datos suficientes en este periodo.</div>'), nB = setH($('#tbB'), bot.map(card).join(''));
    $$('#tbM button').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === tbM)); $('#tbAs').textContent = top.length ? (isE ? 'más gente interactuó' : 'se vieron por más tiempo') : ''; $('#tbBs').textContent = bot.length ? (isE ? 'menos gente interactuó' : 'se dejaron de ver antes') : ''; $$('#tb .tbh.lo').forEach(x => x.hidden = !bot.length);
    $$('#tb .cc').forEach(c => { if (c._w) return; c._w = 1; const o = P[+c.dataset.i]; c.addEventListener('click', e => ccHit(e) && !c.parentNode.classList.contains('fan') && openPost(o, c)); });
    /* Con espacio, los dos grupos quedan frente a frente, cada uno en su abanico y con la lectura de la pieza elegida debajo */
    if (nA || nB || !$('#tbA')._f) { const half = { wrap: $('#tbP'), w: w => (w - 32) / 2, ok: top.length > 2 && bot.length > 2 }, rdg = o => { const nm = DB.c[o.c] && DB.c[o.c] !== 'NA' ? DB.c[o.c] : wkTxt(o.w), v = get(o), mt = isE ? META.er : META.vtr; return `<div class="eyebrow">${pIc(o.p)}${PL[o.p]} · ${esc(FM[o.f])} · ${o.d} · ${o.paid ? 'con pauta' : 'orgánico'}</div><h3>${esc(nm)}</h3><div class="fanV"><b class="${v >= mt ? 'ok' : ''}">${pct(v, isE ? 2 : 1)}</b><span>${isE ? 'ER básico' : 'VTR'}<small>${say(o)}</small></span></div><div class="fanA"><button class="btn" data-o="${o.i}">Ver la ficha completa</button><a href="${esc(o.link)}" target="_blank" rel="noopener">Abrir en ${PL[o.p]} ↗</a></div>`; };
      fan($('#tbA'), $('#tbAr'), top, rdg, half); fan($('#tbB'), $('#tbBr'), bot, rdg, half); }
    const mode = l => { const m = {}; l.forEach(o => { const key = `${FM[o.f]} de ${PL[o.p]}`; m[key] = (m[key] || 0) + 1; }); return Object.entries(m).sort((x, y) => y[1] - x[1])[0]; }, mt = top.length ? mode(top) : null, mb = bot.length ? mode(bot) : null;
    head($('#tbT'), !top.length ? 'Sin contenidos comparables en este periodo' : isE ? `El contenido con más interacción llegó a ${pct(top[0].er)} de ER básico${bot.length ? `; el más bajo, a ${pct(bot[0].er)}` : ''}` : `El video que más retuvo se vio en promedio al ${Math.round(top[0].vtr)}%${bot.length ? `; el que menos, al ${Math.round(bot[0].vtr)}%` : ''}`);
    RL.top = top[0]; RL.isE = isE; find('tb', mt && mt[1] >= 2 ? `${mt[1]} de los ${top.length} mejores son ${mt[0]}` : '', mt && mt[1] >= 2 ? (mb && mb[1] >= 2 ? `Entre los más bajos, ${mb[1]} de ${bot.length} son ${mb[0]}. ` : '') + 'Míralos juntos para ver qué tienen en común: gancho, duración, tema o formato.' : '');
    $('#tbN').textContent = isE ? `Se comparan ${fmt(base.length)} publicaciones con link y al menos 1,000 de alcance, para que un post con muy poca gente no gane por azar.${odd ? ` ${odd === 1 ? 'Se deja fuera 1 publicación' : 'Se dejan fuera ' + odd + ' publicaciones'} con ER mayor a 100%: ahí suele haber un alcance mal capturado y conviene revisarlo en la base.` : ''} Respeta los filtros y la pauta elegidos arriba.` : `Se comparan ${fmt(base.length)} videos con link, duración y VTR de hasta 100%. Respeta los filtros y la pauta elegidos arriba.`; }
  yield 'inv'; updInv({ list: cur, yr: S.pt === 'y' ? null : pool(yrR(), o => o.f !== STORIES), where: S.pt === 'w' ? `la semana ${S.end}` : S.pt === 'y' ? `${YEAR}` : rangeTxt(r) });
  yield 'qj'; updQj(cur, r);
  yield 'fx';
  const fx = al.slice(0, 3).map(x => ({ tone: '', ic: '!', t: x[1], s: x[2], cta: x[3], f: x[4] })), bestO = pool(r, o => o.ix != null && o.er <= 100 && o.reach >= 1000).sort(byTop('ix'))[0];
  if (fx.length < 3 && er.v != null && er.v >= META.er && vt.v != null && vt.v >= META.vtr) fx.push({ tone: 'ok', ic: '✓', t: 'Las dos metas se cumplen', s: `ER básico de feed ${pct(er.v)} y VTR ${pct(vt.v)} en ${rangeTxt(r)}.`, cta: 'Ver los resultados', f: () => go('res') });
  if (fx.length < 3 && bestO && bestO.ix >= 1.5) fx.push({ tone: 'ok', ic: '★', t: `La pieza con más interacción logró ${pct(bestO.er)} de ER básico`, s: `${xN(bestO.ix)} lo normal · ${PL[bestO.p]} · ${FM[bestO.f]} · ${bestO.d} · ${DB.c[bestO.c] || ''}. Vale la pena ver qué hizo distinto.`, cta: 'Abrir la publicación', f: e => openPost(bestO, e) });
  if (fx.length < 3) fx.push({ tone: 'info', ic: '?', t: 'Pregúntale a EMA', s: 'Cualquier duda puntual se la escribes y te contesta con la base completa.', cta: 'Escribir una pregunta', f: () => openAsk() });
  $('#fxR').textContent = `${capT(r)}: ${al.length ? Math.min(3, al.length) + (al.length === 1 ? ' punto pide' : ' puntos piden') + ' revisión' : 'nada urgente'}`;
  $('#fxB').dataset.n = Math.min(3, fx.length); $('#fxB').innerHTML = fx.slice(0, 3).map((x, i) => `<button class="fx ${x.tone}" data-i="${i}" style="animation-delay:${i * 60}ms"><div class="ft"><span class="fi" aria-hidden="true">${x.ic}</span><span class="fa" aria-hidden="true">→</span></div><b>${esc(x.t)}</b><small>${esc(x.s)}</small><em>${esc(x.cta)}</em></button>`).join('');
  $$('#fxB .fx').forEach(b => b.addEventListener('click', () => fx[+b.dataset.i].f(b)));
  /* Lo que Creatividad encontró: el barrido va por tramos; al terminar entra como una frase más del relato y bajo «Siguiente paso» */
  yield 'nx'; if (cur.length) { const cw = Math.min(LAST, r[1]), cl = cvList(cw); if (cl.length >= MINN * 3) { for (const _ of axScanG(cl, 'ix', cvSalt(cw))) yield 'nx'; if (cw >= LAST) { yield 'nx'; const G = dgScan('ix'); yield 'nx'; dgRelay(G, 'ix'); yield 'nx'; } } }
  { const cv = cur.length ? cvFind(r) : null, e = $('#nxS'); if (e) { e.hidden = !cv; cv && setH(e, cv.html); } cv && rlGo(); }
}
/* Hoy como relato continuo: el periodo en un párrafo (cada frase lleva a su capítulo) y, bajo cada pregunta, una frase puente que arrastra lo que se acaba de ver.
   Todo sale de las mismas cifras que pintan las tarjetas, así que obedece al periodo, la pauta y los filtros */
let RLH = { w: 0, h: 0 };
function relato(r, pr, cur, er, vt, al, fi, pi, RL) {
  const igOk = !S.flt.p || fHas('p', IG), E = igOk && er.v != null ? er : null, V = vt.v != null ? vt : null, B = t => `<b>${t}</b>`, n = cur.length, out = [];
  const gap = (x, m) => { const d = Math.abs(x - m); return d.toFixed(d < 10 ? 2 : 1); }, pts = (x, m) => `${gap(x, m)} puntos ${x >= m ? 'arriba' : 'debajo'} de la meta de ${m}%`;
  const okF = fi.filter(x => x.n >= MINN), okP = pi.filter(x => x.n >= MINN), lowF = okF.filter(x => x.v < META.er), lowP = okP.filter(x => x.v < META.vtr), wf = lowF[lowF.length - 1], wp = lowP[lowP.length - 1];
  const yE = (a, b) => a + (/^h?i(?!e)/i.test(b) ? ' e ' : ' y ') + b, nA = Math.min(3, al.length), cmp = pr && RL.up != null, last = $$('.chap', main).length - 1;
  if (!n) out.push([null, `Sin publicaciones en ${rangeTxt(r)} con la selección actual.`]);
  else {
    out.push([null, `${S.pt === 'y' ? 'En ' + YEAR : capT(r)}: ${B(fmt(n))} ${n === 1 ? 'publicación' : 'publicaciones'}${noMx(cur) ? (n === 1 ? ' registrada, todavía sin métricas.' : ' registradas, todavía sin métricas.') : `, ${B(fmt(cur.reduce((s, o) => s + (o.basic || 0), 0)))} interacciones básicas y ${B(fmt(cur.reduce((s, o) => s + o.reach, 0)))} de alcance.`}`]);
    out.push([0, V && E ? `El ER básico del feed de Instagram está en ${B(pct(E.v))}, ${gap(E.v, META.er)} puntos ${E.v >= META.er ? 'arriba' : 'debajo'} de su meta; el VTR de videos de 0 a 30 s, en ${B(pct(V.v))}, ${gap(V.v, META.vtr)} puntos ${V.v >= META.vtr ? 'arriba' : 'debajo'} de la suya.`
      : V ? `El VTR de videos de 0 a 30 s está en ${B(pct(V.v))}, ${pts(V.v, META.vtr)}.${igOk ? ' No hay posts de feed de Instagram para medir el ER.' : ''}`
      : E ? `El ER básico del feed de Instagram está en ${B(pct(E.v))}, ${pts(E.v, META.er)}. No hay videos de 0 a 30 s para medir el VTR.`
      : pendN(cur, 'er') + pendN(cur, 'vtr') ? 'Las metas se podrán leer cuando se capturen las métricas de estas publicaciones.' : 'No hay videos de 0 a 30 s ni posts de feed de Instagram para medir las metas.']);
    if (wf && wp) out.push([1, `Donde la meta queda más lejos: ${B(esc(wf.label))} en ER, con ${pct(wf.v)}, ${yE('', B(esc(wp.label))).trim().replace(/^(e|y) /, (m, c) => (/^h?i(?!e)/i.test(wp.label) ? 'e' : 'y') + ' ')} en VTR, con ${pct(wp.v, 1)}.`]);
    else if (wf || wp) out.push([1, `Donde la meta queda más lejos: ${B(esc((wf || wp).label))} en ${wf ? 'ER' : 'VTR'}, con ${wf ? pct(wf.v) : pct(wp.v, 1)}.`]);
    else if (okF.length || okP.length) out.push([1, 'Todos los formatos y redes con datos suficientes llegan a su meta.']);
    else if (fi.length || pi.length) out.push([1, `Con tan pocas piezas todavía no hay patrón: ${yE(fi.length ? B(esc(fi[0].label)) + ' va arriba en ER' : '', pi.length ? B(esc(pi[0].label)) + ' en VTR' : '').replace(/^ [ey] /, '').replace(/ [ey] $/, '')}.`]);
    if (cmp && !noMx(cur)) out.push([2, !RL.up && RL.dn ? `Contra ${rangeTxt(pr)}, ${RL.dn === 5 ? 'bajaron ' + B('los 5') + ' indicadores' : B(RL.dn) + ' de 5 indicadores ' + (RL.dn === 1 ? 'bajó' : 'bajaron') + ' y ninguno subió'}.` : RL.up && !RL.dn ? `Contra ${rangeTxt(pr)}, ${RL.up === 5 ? 'subieron ' + B('los 5') + ' indicadores' : B(RL.up) + ' de 5 indicadores ' + (RL.up === 1 ? 'subió' : 'subieron') + ' y ninguno bajó'}.` : RL.up ? `Contra ${rangeTxt(pr)}, ${B(RL.up)} de 5 indicadores ${RL.up === 1 ? 'subió' : 'subieron'} y ${B(RL.dn)} ${RL.dn === 1 ? 'bajó' : 'bajaron'}.` : `Contra ${rangeTxt(pr)}, el periodo quedó parejo.`]), enCurso(r) && (out[out.length - 1][1] += ` ${capT(r)} sigue en curso: va al ${enCurso(r)}.`);
    else if (RL.qt) out.push([2, qtT(RL.qt) + '.']);
    if (RL.top) { const o = RL.top; out.push([3, `La pieza más alta por ${RL.isE ? 'interacción' : 'retención'}: ${esc(FM[o.f])} de ${esc(PL[o.p])} del ${esc(String(o.d).slice(0, 5))}, con ${B(pct(RL.isE ? o.er : o.vtr, RL.isE ? 2 : 1))} de ${RL.isE ? 'ER básico' : 'VTR'}.`]); }
    out.push([last, nA ? `${nA === 1 ? 'Un punto pide' : nA + ' puntos piden'} revisión. El primero: ${esc(al[0][1])}.` : noMx(cur) ? 'Lo que sigue: capturar alcance, interacciones y tiempo de vista.' : 'Nada urgente por atender.']);
  }
  /* Lo que Creatividad encuentra llega un par de segundos después y empujaba las tarjetas: mientras se busca, su renglón ya tiene apartado el lugar */
  let rlW = ''; { const cv = n ? cvFind(r, true) : null; if (cv) out.push(['cre', cv.html]); else if (n && !TCH && VW >= 900) { const w = Math.min(LAST, r[1]), has = cvList(w); if (has.length >= MINN * 3 && !AXC.has(axSig(has, 'ix', cvSalt(w)))) rlW = ' <span class="rlw" aria-hidden="true">' + 'Creatividad encontró una combinación que rinde más que lo normal. '.repeat(4) + '</span>'; } }
  const P0 = $('#rlP'), html = out.map(x => x[0] == null ? `<span>${x[1]}</span>` : `<a role="link" tabindex="0" data-c="${x[0]}"><span><i aria-hidden="true">${x[0] === 'cre' ? '→' : x[0] + 1}</i>${x[1].replace(/^(\S+) /, '$1</span> ')}</a>`).join(' ') + rlW;
  if (P0.dataset.h !== html) { P0.dataset.h = html; P0.innerHTML = html; }
  /* El relato cambia de largo con cada semana y todo lo de abajo brincaba: en computadora su alto solo crece, nunca se encoge, mientras no cambie el ancho de la ventana */
  if (!TCH && VW >= 900) { if (RLH.w === VW && RLH.h) P0.style.minHeight = RLH.h + 'px'; rd(() => { const h = P0.offsetHeight; return () => { if (RLH.w !== VW) RLH = { w: VW, h: 0 }; if (h > RLH.h) { RLH.h = h; P0.style.minHeight = h + 'px'; } }; }); }
  P0._txt = out.map(x => x[1].replace(/<[^>]+>/g, '')).join(' ');
  { const e = $('#rlE'), per = viewTxt().split(' · ').slice(1).join(' · '); let nm = ''; try { nm = localStorage.getItem('smx-nombre') || ''; } catch (x) {} e.dataset.per = per; e.innerHTML = EMA_I + `<span><span class="rlh">Hola${nm ? ', ' + esc(nm) : ''}. </span>Esto es lo importante<i class="rlp"> · ${esc(per)}</i></span>`; } /* EMA cuenta el periodo */
  /* Puentes */
  const both = V && E, m1 = V || E, okV = V && V.v >= META.vtr, okE = E && E.v >= META.er;
  const b2 = !n || !m1 ? '' : both ? (okV && okE ? 'Las dos metas se cumplen. Aquí se ve qué formatos y qué redes las sostienen.' : !okV && !okE ? 'Ninguna de las dos metas se cumple. Aquí se ve en qué formatos y redes queda más cerca y más lejos.'
      : `${okV ? 'El VTR' : 'El ER de feed'} cumple y ${okV ? 'el ER de feed' : 'el VTR'} queda ${okV ? gap(E.v, META.er) : gap(V.v, META.vtr)} puntos debajo de su meta. Aquí se ve en qué formatos y redes pasa.`)
    : `${V ? 'El VTR' : 'El ER de feed'} ${(V ? okV : okE) ? 'cumple la meta' : 'queda ' + (V ? gap(V.v, META.vtr) : gap(E.v, META.er)) + ' puntos debajo de la meta'}. Aquí se ve dónde pasa.`;
  const far = [wf, wp].filter(Boolean).map(x => x.label), b3 = !n ? '' : !pr ? 'Así se repartió el año, trimestre por trimestre.'
    : far.length ? `${far.length > 1 ? yE(far[0], far[1]) : far[0]} ${far.length > 1 ? 'son' : 'es'} donde la meta queda más lejos. ¿Viene de antes o es de este periodo?` : okF.length || okP.length ? 'Formatos y redes llegan a su meta. ¿Venía así o es de este periodo?' : '¿Cómo viene el periodo contra el anterior?';
  const b4 = !n ? '' : (cmp ? (RL.dn > RL.up ? 'El periodo viene abajo del anterior' : RL.up > RL.dn ? 'El periodo viene arriba del anterior' : 'El periodo viene parejo con el anterior') + '. Detrás de esos promedios' : 'Detrás de los promedios') + ' hay piezas concretas: estas son las más altas y las más bajas.';
  const bz = !n ? '' : nA ? 'De todo lo anterior, esto es lo que conviene revisar primero.' : 'De todo lo anterior, nada pide atención urgente.';
  [['bg2', b2], ['bg3', b3], ['bg4', b4], ['bgZ', bz]].forEach(x => { const e = $('#' + x[0]); if (e && e.textContent !== x[1]) e.textContent = x[1]; });
}

/* ---- Resultados ---- */
let rtK = '', rtAll = '', sortK = 'basic', sortD = -1, exD = 'f', exM = 'basic', wkM = 'basic';
const DIM = { f: ['Formato', FM], p: ['Red', PL], c: ['Campaña', DB.c], sc: ['Subcampaña', DB.sc], pr: ['Producto', DB.pr], t: ['Tipo de contenido', DB.t], e: ['Etapa', DB.e], m: ['Mes', MESES], ...(LCUT.li.length ? { li: ['Intención', LCUT.li] } : {}), ...(LCUT.ls.length ? { ls: ['Signal', LCUT.ls] } : {}) };
const MET = { basic: ['Interacciones básicas promedio', l => mean(l.map(o => o.basic)), fmt], er: ['ER básico promedio', l => mean(l.filter(o => o.er != null && o.f !== STORIES).map(o => o.er)), v => pct(v)], reach: ['Alcance promedio', l => mean(l.map(o => o.reach)), fmt], vtr: ['VTR promedio', l => mean(l.filter(o => o.vtr != null).map(o => o.vtr)), v => pct(v)] };
const lcm = s => /^(ER|VTR)/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
function buildRes() {
  main.className = 'grid'; main.innerHTML = `
  <h3 class="chap s12" id="pzC"><b>1</b>¿Cuánto suma lo que elegiste?</h3>
  <section class="tile s12" id="pz"><div class="hd"><div><div class="eyebrow" id="pzEy"></div><h2 id="pzT"></h2></div><div class="hdr"><button class="btn" id="pzAll"></button></div></div><div class="ovs" id="pzO"></div></section>
  <h3 class="chap s12"><b>2</b><span id="wkQ">¿Cómo se movió el año, semana por semana?</span></h3>
  <section class="tile s12" id="wk"><div class="hd"><div><div class="eyebrow" id="wkEy"></div><h2 id="wkT"></h2></div><div class="hdr"><span class="pill flat sum" id="wkP" hidden></span></div></div><div class="wkm"><div class="pills" id="wkM" role="group" aria-label="Indicador"><button data-m="basic" aria-pressed="true">Interacciones<span class="hidem">&nbsp;básicas</span></button><button data-m="er" aria-pressed="false">ER básico</button><button data-m="reach" aria-pressed="false">Alcance</button><button data-m="n" aria-pressed="false">Publicaciones</button><button data-m="vtr" aria-pressed="false">VTR 0 a 30 s</button><button data-m="vt" aria-pressed="false">VTR total</button></div></div><div id="wkB"></div>${lupHTML()}<div class="find" id="wkF"></div></section>
  <h3 class="chap s12"><b>3</b><span id="rtQ">¿Cómo le fue a cada red?</span></h3>
  <section class="tile s12" id="rt"><div class="hd"><div><div class="eyebrow" id="rtEy">Por red</div><h2 id="rtT"></h2></div><div class="hdr" style="display:flex;gap:8px;align-items:center"><div class="pills" id="rtD" role="group" aria-label="Comparar por"></div><button class="btn ghost" id="bDense"></button><button class="more" data-menu="rt" aria-label="Más opciones">⋯</button></div></div><div class="sgb" id="rtS"></div><div class="scroll" style="max-height:none"><table class="tbl cards" id="rtB"><thead><tr>${[['name', 'Red'], ['n', 'Posts'], ['basic', 'Inter. básicas'], ['er', 'ER básico'], ['reach', 'Alcance'], ['vtr', 'VTR 0 a 30 s']].map(c => `<th data-k="${c[0]}" tabindex="0">${c[1]} <span></span></th>`).join('')}<th id="rtW">ER por semana</th></tr></thead><tbody></tbody></table></div><div class="rtz" id="rtN"></div></section>
  ${mzIT()}
  <h3 class="chap s12"><b>3</b>¿Cuánto rinde en promedio cada formato, red o campaña?</h3>
  ${avTile()}
  <section class="tile s12" id="ex"><div class="hd"><div><div class="eyebrow">Consulta rápida</div><h2 id="exT"></h2></div><button class="more" data-menu="ex" aria-label="Más opciones">⋯</button></div><div style="display:flex;gap:8px;flex-wrap:wrap"><select id="exM" aria-label="Indicador">${Object.keys(MET).map(k => `<option value="${k}">${MET[k][0]}</option>`).join('')}</select><select id="exD" aria-label="Agrupar por">${Object.keys(DIM).map(k => `<option value="${k}">por ${DIM[k][0].toLowerCase()}</option>`).join('')}</select></div><div class="bars" id="exB"></div><div class="note">Promedio simple por publicación, con los filtros y la pauta elegidos arriba. Toca una barra para ver sus contenidos.</div></section>
  <section class="tile s12" id="hm">${tileHd('Formato por red · usa el indicador elegido arriba', 'hm')}<div class="scroll" style="max-height:none"><div class="hmx" id="hmB"></div></div><div class="legend"><span class="lsc">Lo más bajo<i></i>Lo más alto</span><span><i class="rk">1</i>Las tres combinaciones que mejor funcionan</span><span><i class="hat"></i>Menos de ${MINN} publicaciones: todavía no se puede leer</span><span>Toca una celda para ver sus publicaciones</span></div></section>
  ${mzVT()}
  <h3 class="chap s12"><b>4</b>¿Cómo le fue a cada campaña?</h3>
  ${rtaHTML()}
  <section class="tile s12" id="pgr">${tileHd('Las campañas con más interacciones básicas del periodo, contra las dos metas', 'pgr')}<div class="cpt" id="pgB"></div><div class="legend"><span>La marca vertical de cada barra es la meta</span><span><i class="hat"></i>Menos de ${MINN} publicaciones: todavía no se puede leer</span><span>Toca una campaña para ver sus contenidos</span></div></section>
  ${mzNT()}
  <h3 class="chap s12"><b>5</b>¿Cuándo publicamos?</h3>
  <section class="tile s5" id="cd">${tileHd('Publicaciones por día de la semana', 'cd')}<div class="bars" id="cdB"></div></section>
  <section class="tile s7" id="ca">${tileHd('Cada semana, día por día', 'ca')}<div id="caB"></div><div class="legend hql" id="caL"></div></section>
  <h3 class="chap s12"><b>6</b>¿Cuántas piezas llevamos por tipo de contenido?</h3>
  ${tcTile()}`;
  $('#exM').value = exM; $('#exD').value = exD; avWire(); mzWire(); lupWire(); rtaWire();
  $('#pzAll').addEventListener('click', e => qpAll(e.currentTarget, 'basic'));
  $('#wkM').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; wkM = b.dataset.m; $$('#wkM button').forEach(x => x.setAttribute('aria-pressed', x === b)); updRes(); });
  $('#exM').addEventListener('change', e => { exM = e.target.value; updRes(); }); $('#exD').addEventListener('change', e => { exD = e.target.value; updRes(); });
  $('#rtD').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) { rtK = b.dataset.k; updRes(true); } }); $('#rtN').addEventListener('click', e => { if (e.target.closest('button')) { rtAll = rtAll ? '' : $('#rtN').dataset.k; updRes(true); } });
  $('#bDense').addEventListener('click', () => { S.dense = !S.dense; updRes(); });
  $$('#rtB th[data-k]').forEach(th => { const f = () => { sortK === th.dataset.k ? sortD *= -1 : (sortK = th.dataset.k, sortD = -1); trv($('#rtB tbody'), 'tr', () => updRes(true)); }; th.addEventListener('click', f); th.addEventListener('keydown', e => e.key === 'Enter' && f()); });
}
function updRes(sync) { lzRun(updResG, sync); }
/* Por tramos y en el orden de la página (ver «Armado por partes»). Las piezas de la selección van arriba cuando son pocas y al final cuando son muchas */
function* updResG() {
  const r = range();
    $$('.chap', main).forEach((c, i) => c.firstElementChild.textContent = i + 1);
  { /* Lo que suma la selección. Los contenidos ya no van aquí: cada cifra y el botón abren la ventana que los enseña */
    const l = pool(r), n = l.length, nf = Object.keys(S.flt).length, org = l.filter(o => !o.paid).length, v = vtrOf(l), e = erOf(l), sumk = k => l.reduce((a, o) => a + (o[k] || 0), 0);
    const flt = Object.keys(S.flt).map(k => S.flt[k].length === 1 ? FL[k][1][S.flt[k][0]] : `${S.flt[k].length} ${FL[k][0].toLowerCase()}s`).join(' · ');
    const per = S.pt === 'y' ? String(YEAR) : S.pt === 'w' ? 'la semana ' + S.end : rangeTxt(r);
    $('#pzEy').textContent = `${S.pt === 'y' ? 'Año ' + YEAR : S.pt === 'w' ? 'Semana ' + S.end + ' · ' + wkDates(S.end) : capT(r)}${flt ? ' · ' + flt : ''}${S.pauta !== 'all' ? ' · ' + (S.pauta === 'org' ? 'solo orgánico' : 'solo pauta') : ''}`;
    const st = (k, lab, val, sub, tone) => `<div class="ov${tone ? ' ' + tone : ''}" data-m="${k}"><span>${lab}</span><b>${val}</b><small>${sub.replace(/ · /g, '\u00a0· ')}</small></div>`, meta = (x, m, unit, k) => x.v == null ? ['—', pendN(l, k) ? 'todavía sin métricas' : `sin ${unit} en la selección`, ''] : [pct(x.v), `${x.v >= m ? 'cumple' : 'debajo de'} la meta de ${m}% · ${fmt(x.n)} ${unit}`, x.v >= m ? 'ok' : 'lo'];
    const mv = meta(v, META.vtr, n === 1 || v.n === 1 ? 'video' : 'videos', 'vtr'), me = meta(e, META.er, e.n === 1 ? 'post de feed' : 'posts de feed', 'er');
    $('#pzO').innerHTML = !n ? '' : st('basic', 'Interacciones básicas', fmt(sumk('basic')), noMx(l) ? 'todavía sin métricas' : `${fmt(sumk('basic') / n)} por contenido`) + st('er', 'ER básico · feed de Instagram', me[0], me[1] + (opTxt(l, erOf) ? `<i class="ops">${opTxt(l, erOf)}</i>` : ''), me[2]) + st('reach', 'Alcance', fmt(sumk('reach')), noMx(l) ? 'todavía sin métricas' : `${fmt(sumk('reach') / n)} por contenido`) + st('vtr', 'VTR · videos de 0 a 30 s', mv[0], mv[1] + (opTxt(l, vtrOf, 1) ? `<i class="ops">${opTxt(l, vtrOf, 1)}</i>` : ''), mv[2]) + st('n', 'Publicaciones', fmt(n), org === n ? 'todas orgánicas' : org ? `${fmt(org)} orgánicas y ${fmt(n - org)} con pauta` : 'todas con pauta');
    $$('#pzO .ov').forEach(d => qpOn(d, el => qpAll(el, d.dataset.m))); $('#pzAll').hidden = !n; $('#pzAll').textContent = n === 1 ? 'Ver el contenido' : `Ver los ${fmt(n)} contenidos`;
    const verdict = [e.v != null ? `ER básico de feed de ${pct(e.v)}, ${e.v >= META.er ? 'arriba' : 'debajo'} de la meta` : '', v.v != null ? `VTR de ${pct(v.v)}, ${v.v >= META.vtr ? 'arriba' : 'debajo'} de la meta` : ''].filter(Boolean).join(' y ');
    head($('#pzT'), !n ? 'No hay publicaciones con esta selección' : `${n === 1 ? '1 publicación' : fmt(n) + ' publicaciones'} en ${per}${nf ? ' con los filtros elegidos' : ''}${verdict ? ': ' + verdict : ''}`);
DET.pz = () => ({ t: 'Publicaciones de la selección', list: l }); }
  yield 'wk';
  { /* Semana por semana contra el año anterior: totales (alcance, publicaciones, interacciones) o promedios (VTR y ER, con su meta) */
    const RT = { vtr: [isVid, META.vtr, 'VTR en videos de 0 a 30 s', 'videos de 0 a 30 s', 'vtr'], vt: [isVidAll, null, 'VTR total, con todos los videos', 'videos', 'vtr'], er: [isFeed, META.er, 'ER básico en el feed de Instagram', 'posts de feed', 'er'] }[wkM], rate = !!RT;
    const val = o => rate ? o[RT[4]] : wkM === 'n' ? 1 : o[wkM] || 0, use = o => passF(o) && passA(o) && (!rate || RT[0](o)), NWK = MINW < 1 ? Math.max(LAST, Math.min(12, PREVLAST)) : LAST, sC = Array(NWK).fill(0), nC = Array(NWK).fill(0), sP = Array(NWK).fill(0), nP = Array(NWK).fill(0);
    P.forEach(o => { if (!use(o)) return; if (o.w >= 1 && o.w <= LAST) { sC[o.w - 1] += val(o); nC[o.w - 1]++; } else { const j = o.w + PREVLAST; if (j >= 1 && j <= NWK) { sP[j - 1] += val(o); nP[j - 1]++; } } });
    const cur = sC.map((s, i) => i >= LAST ? null : rate ? (nC[i] ? s / nC[i] : null) : s), prev = sP.map((s, i) => nP[i] ? (rate ? s / nP[i] : s) : null), nm = rate ? RT[2] : { reach: 'alcance', n: 'publicaciones', basic: 'interacciones básicas' }[wkM], fv = rate ? v => pct(v) : fmt;
    $$('#wkM button').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === wkM));
    /* La gráfica se adapta al periodo: con una semana elegida se ve día por día contra la semana anterior; con un mes, día por día contra el mes anterior;
       con varios meses, solo sus semanas contra las mismas del año pasado. Con el año completo sigue la vista de 52 semanas. */
    const wkQ = $('#wkQ'), wkOne = S.pt === 'w', wkMon = S.pt === 'm' && r.ms && r.ms.length === 1;
    wkQ.textContent = S.pt === 'y' ? '¿Cómo se movió el año, semana por semana?' : wkOne ? `¿Cómo se movió la semana ${S.end}, día por día?` : wkMon ? `¿Cómo se movió ${MES[r.ms[0]]}, día por día?` : `¿Cómo se movieron ${rangeTxt(r)}, semana por semana?`;
    S.pt === 'y' || lupa(null); /* en el año la lupa se queda: se vuelve a llenar unos cuadros después y esconderla movía lo de abajo */
    cwOf($('#wkB')); /* el ancho se lee antes de escribir nada en este cuadro */
    if (S.pt !== 'y') { const DN = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], pr = prevRange(), okR = o => !rate || RT[0](o), byDay = wkOne || wkMon, m0 = wkMon ? r.ms[0] : 0;
      const mD = wkMon ? moDays(m0) : null, mAt = {}; mD && mD.forEach((d, i) => mAt[dKey(d)] = i);
      const n = wkOne ? 7 : wkMon ? mD.length : r[1] - r[0] + 1, ix = wkOne ? o => o.wd : wkMon ? o => mAt[o.d] ?? -1 : o => o.w - r[0];
      const curL = pool(r, okR), prevL = byDay ? (pr ? pool(pr, okR) : []) : P.filter(o => o.w < 1 && !o.ey && use(o) && r.ms.includes(mo(o))), pix = wkMon ? o => Math.min(n, +String(o.d).slice(0, 2)) - 1 : byDay ? ix : o => o.w + PREVLAST - r[0];
      const sC = Array(n).fill(0), nC = Array(n).fill(0), sP = Array(n).fill(0), nP = Array(n).fill(0), put = (S2, N2, f) => o => { const i = f(o); if (i >= 0 && i < n) { S2[i] += val(o); N2[i]++; } }; curL.forEach(put(sC, nC, ix)); prevL.forEach(put(sP, nP, pix));
      const hasP = prevL.length > 0, line = hasP && !wkMon, cur = sC.map((s, i) => rate ? (nC[i] ? s / nC[i] : null) : s), prev = sP.map((s, i) => !hasP ? null : rate ? (nP[i] ? s / nP[i] : null) : s);
      const perT = wkOne ? 'la semana ' + S.end : rangeTxt(r), perC = wkOne ? 'Semana ' + S.end : capT(r), prevT = byDay ? (pr ? (wkOne ? (pr[0] >= 1 ? 'la semana ' + pr[0] : rangeTxt(pr)) : rangeTxt(pr)) : wkOne ? 'la semana anterior' : 'el mes anterior') : String(YEAR - 1), prevC = (t => t[0].toUpperCase() + t.slice(1))(prevT.replace(/^(la|el) /, '')), unitB = byDay ? 'día' : 'semana';
      const dayDate = i => wkOne ? wkDay(S.end, i) : mD[i], dayTxt = i => { const d = dayDate(i); return `${DN[d.getDay()]} ${d.getDate()} de ${MES[d.getMonth() + 1]}`; }, barTxt = i => byDay ? dayTxt(i) : 'semana ' + (r[0] + i), capS = t => t[0].toUpperCase() + t.slice(1);
      const lab = wkOne ? i => capS(DN[i].slice(0, 3)) + ' ' + wkDay(S.end, i).getDate() : wkMon ? i => moLab(mD[i], m0) : i => n <= 16 || i % 2 === 0 ? 'S' + (r[0] + i) : '';
      $('#wkEy').textContent = rate ? `Promedio de cada ${unitB} · ${RT[2]} · ${RT[1] != null ? 'meta ' + RT[1] + '% · en color, ' + (byDay ? 'los días' : 'las semanas') + ' que la cumplen' : 'sin meta'}${line ? ' · la línea es ' + prevT : ''}` : `Cada barra es ${byDay ? 'un día' : 'una semana'} de ${perT}${wkOne ? ' (' + wkDates(S.end) + ')' : ''}${line ? `; la línea es ${byDay ? 'el mismo día de ' : 'la misma semana de '}${prevT}` : ''}`;
      if (!curL.length) { const ig = wkM === 'er' && S.flt.p && !fHas('p', IG); $('#wkB').innerHTML = `<div class="empty"><b>${ig ? 'La meta de ER aplica solo a Instagram' : rate ? 'Sin ' + RT[3] + ' en ' + perT : 'Sin publicaciones en ' + perT}</b>${ig ? 'Quita el filtro de red para ver este indicador.' : 'Prueba con otro periodo u otros filtros.'}</div>`; $('#wkB').dataset.sig = ''; head($('#wkT'), ig ? 'El ER básico se mide solo en el feed de Instagram' : rate ? `Sin ${RT[3]} en ${perT}` : `Sin publicaciones en ${perT}`); sum('wk', ''); find('wk', '', ''); }
      else { const withD = cur.map((v, i) => nC[i] ? i : -1).filter(i => i >= 0), hi = withD.reduce((a, i) => cur[i] > cur[a] ? i : a, withD[0]), notes = [], art = { reach: 'del alcance', n: 'de las publicaciones', basic: 'de las interacciones' }[wkM];
        { const l = curL.filter(o => ix(o) === hi), by = {}, k = l.filter(o => o.paid).length; l.forEach(o => { const c = DB.c[o.c]; if (c && c !== 'NA') by[c] = (by[c] || 0) + val(o); }); const tp = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
          withD.length > 1 && cur[hi] && notes.push({ i: hi, t: `${byDay ? capS(dayTxt(hi)).replace(/ de \S+$/, '') : 'S' + (r[0] + hi)} · ${byDay ? 'el día más alto' : 'la semana más alta'}`, s: rate ? `${fv(cur[hi])} en promedio en ${fmt(l.length)} ${RT[3]}.` : `${tp && wkM !== 'n' && cur[hi] ? `${tp[0]} aportó ${shareTxt(tp[1] / cur[hi])} ${art}. ` : ''}${fmt(l.length)} ${l.length === 1 ? 'publicación' : 'publicaciones'}, ${k ? k + ' con pauta' : 'ninguna con pauta'}.` }); }
        const dy = d => Math.round((d - new Date(YEAR, 0, 1)) / 864e5), dom = wkOne ? [dy(wkDay(S.end, 0)), dy(wkDay(S.end, 0)) + 7] : wkMon ? [dy(mD[0]), dy(mD[n - 1]) + 1] : [dy(wkDay(r[0], 0)), dy(wkDay(r[1], 0)) + 7];
        yield 'wk';
        weekChart($('#wkB'), cur, line ? prev : prev.map(() => null), { dom, r: [1, n], year: YEAR, fmt: fv, notes, meta: rate ? RT[1] : null, floor: rate ? (RT[1] || 20) * 1.5 : 0, cap: rate, sh: rate ? v => +v.toFixed(v < 10 ? 1 : 0) + '%' : null, cnt: nC, unit: rate ? RT[3] : 'publicaciones', aria: `${nm} por ${unitB} de ${perT}${line ? ' contra ' + prevT : ''}`, ctx: ctxMap(n, o => inR(o, r), ix, w => wkOne ? (w === S.end ? [0, 6] : null) : wkMon ? (a => a.length ? [a[0], a[a.length - 1]] : null)([0, 1, 2, 3, 4, 5, 6].map(k => mD.findIndex(d => +d === +wkDay(w, k))).filter(i => i >= 0)) : [w - r[0], w - r[0]]),
          lab, lsig: S.pt + '|' + (wkOne ? S.end : r.ms.join('.')), tipT: i => capS(barTxt(i)), names: [perC, line ? prevC : null], vals: n <= 12, maxBar: n <= 12 ? 64 : 0, span: { tip: (a, b) => spanTip({ ...perCols(r), ix }, pool(r), a, b, wkM), done: (a, b) => spanOpen($('#wkB'), { ...perCols(r), ix }, pool(r), a, b, wkM, QPU[wkM]) }, pick: i => qpTime($(`#wkB [data-i="${i}"]`) || $('#wkB'), { ...perCols(r), ix }, pool(r), i - 1, wkM, QPU[wkM]) });
        const tail = byDay ? ' Toca una barra para ver los contenidos de ese día.' : ' Toca una barra para ver los contenidos de esa semana.';
        if (rate) { const sc = mean(curL.map(val)), spv = hasP ? mean(prevL.map(val)) : null, d = spv == null ? null : sc - spv, hit = RT[1] != null ? withD.filter(i => cur[i] >= RT[1]).length : 0;
          head($('#wkT'), RT[1] != null ? (withD.length === 1 ? `${capS(barTxt(withD[0]))}: ${byDay ? 'el único día' : 'la única semana'} con ${RT[3]} ${hit ? 'llegó a' : 'quedó debajo de'} la meta de ${RT[1]}%` : `${hit} de ${withD.length} ${byDay ? 'días' : 'semanas'} con ${RT[3]} ${hit === 1 ? 'llegó' : 'llegaron'} a la meta de ${RT[1]}%`) : `El VTR total de ${perT} es ${pct(sc)}, contando videos de cualquier duración`);
          sum('wk', d == null ? `Sin ${prevT} para comparar` : Math.abs(d) < .05 ? `Igual que ${prevT}` : `${d >= 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(1)} puntos contra ${prevT}`, d == null || Math.abs(d) < .05 ? 'flat' : d >= 0 ? 'dt good' : 'dt');
          find('wk', `${perC}: ${pct(sc)} en ${fmt(curL.length)} ${RT[3]}`, (RT[1] != null ? (sc >= RT[1] ? `Cumple la meta de ${RT[1]}%. ` : `Queda ${(RT[1] - sc).toFixed(2)} puntos debajo de la meta de ${RT[1]}%. `) : 'Este indicador no tiene meta: da contexto al VTR de 0 a 30 s, que es el que se mide contra 25%. ') + (spv == null ? `No hay ${RT[3]} en ${prevT} para comparar.` : `${capS(prevT)} cerró en ${pct(spv)}.`) + (byDay ? ' Con pocas piezas por día, una sola mueve el promedio.' : '') + tail); }
        else { const ec = enCurso(r), sc = sC.reduce((a, b) => a + b, 0), spv = sP.reduce((a, b) => a + b, 0), d = hasP && spv ? (sc - spv) / spv * 100 : null;
          head($('#wkT'), !sc && noMx(curL) ? `${fmt(curL.length)} ${curL.length === 1 ? 'publicación' : 'publicaciones'} en ${perT}, todavía sin métricas` : withD.length === 1 ? `${capS(barTxt(hi))} concentró ${wkM === 'n' ? 'todas las publicaciones' : 'todo el ' + nm.replace('interacciones básicas', 'movimiento de interacciones')} de ${perT}: ${fmt(cur[hi])}` : `${byDay ? 'El ' + dayTxt(hi) + ' fue el día' : 'La semana ' + (r[0] + hi) + ' fue la'} de más ${nm} de ${perT}: ${fmt(cur[hi])}`);
          const nox = !sc && noMx(curL); sum('wk', nox ? 'Sin métricas' : d == null ? `Sin ${prevT} para comparar` : ec && d < 0 ? `En curso · va al ${ec}` : d > 900 ? `▲ más de 10 veces lo de ${prevT}` : Math.abs(d) < .5 ? `Igual que ${prevT}` : `${d >= 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(0)}% contra ${prevT}`, nox || d == null || ec && d < 0 || Math.abs(d) < .5 ? 'flat' : d >= 0 ? 'dt good' : 'dt');
          find('wk', `${perC}: ${fmt(sc)} ${wkM === 'reach' ? 'de ' : ''}${nm}`, (d == null ? `No hay publicaciones en ${prevT} con los filtros actuales.` : `${ec ? `${perC} sigue en curso, con corte al ${ec}. ` : ''}${capS(prevT)} ${ec ? 'cerró con' : wkM === 'n' ? 'tuvo' : 'sumó'} ${fmt(spv)}.`) + tail); } } }
    else {
    $('#wkEy').textContent = rate ? `Promedio de cada semana de ${YEAR} · ${RT[2]} · ${RT[1] != null ? 'meta ' + RT[1] + '% · en color, las semanas que la cumplen' : 'sin meta'}${prev.some(v => v != null) ? ` · la línea es ${YEAR - 1}` : ''}` : `Cada barra es una semana de ${YEAR}${prev.some(v => v != null) ? `; la línea es la misma semana de ${YEAR - 1}` : ''}${NWK > LAST ? ` · ${YEAR} lleva ${LAST} ${LAST === 1 ? 'semana' : 'semanas'}: lo demás es lo que pasó en ${YEAR - 1}` : ''}`;
    if (rate && !nC.some(x => x)) { lupa(null); const ig = wkM === 'er' && S.flt.p && !fHas('p', IG); $('#wkB').innerHTML = `<div class="empty"><b>${ig ? 'La meta de ER aplica solo a Instagram' : 'Sin ' + RT[3] + ' en ' + YEAR}</b>${ig ? 'Quita el filtro de red para ver este indicador.' : 'Prueba con otros filtros.'}</div>`; head($('#wkT'), ig ? 'El ER básico se mide solo en el feed de Instagram' : `Sin ${RT[3]} con los filtros actuales`); sum('wk', ''); find('wk', '', ''); }
    else {
    const art = { reach: 'del alcance', n: 'de las publicaciones', basic: 'de las interacciones' }[wkM], inW = w => P.filter(o => use(o) && o.w === w), notes = [], pau = l => { const k = l.filter(o => o.paid).length; return k ? `${k} con pauta` : 'ninguna con pauta'; };
    const cand = cur.map((v, i) => (rate ? nC[i] >= MINN : v > 0) ? i : -1).filter(i => i >= 0), hi0 = cand.length ? cand.reduce((a, i) => cur[i] > cur[a] ? i : a, cand[0]) : -1, lowC = cand.filter(i => i < LAST - 1), lo0 = lowC.length >= (rate ? 4 : 8) ? lowC.reduce((a, i) => cur[i] < cur[a] ? i : a, lowC[0]) : -1;
    if (hi0 >= 0 && LAST > 1) { const l = inW(hi0 + 1), by = {}; l.forEach(o => { const c = DB.c[o.c]; if (c && c !== 'NA') by[c] = (by[c] || 0) + val(o); }); const tp = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
      notes.push({ i: hi0, t: `S${hi0 + 1} · la semana más alta`, s: rate ? `${fv(cur[hi0])} en promedio en ${fmt(l.length)} ${RT[3]}, ${pau(l)}.` : `${tp ? `${tp[0]} aportó ${shareTxt(tp[1] / cur[hi0])} ${art}. ` : ''}${fmt(l.length)} publicaciones, ${pau(l)}.` }); }
    if (lo0 >= 0 && lo0 !== hi0) { const l = inW(lo0 + 1); notes.push({ i: lo0, t: `S${lo0 + 1} · la semana más baja`, s: rate ? `${fv(cur[lo0])} en promedio en ${fmt(l.length)} ${RT[3]}, ${pau(l)}.` : `${fmt(l.length)} ${l.length === 1 ? 'publicación' : 'publicaciones'}, ${pau(l)}.` }); }
    yield 'wk';
    weekChart($('#wkB'), cur, prev, { dom: [Math.round((wkDay(1, 0) - new Date(YEAR, 0, 1)) / 864e5), Math.round((wkDay(NWK, 0) - new Date(YEAR, 0, 1)) / 864e5) + 7], r, year: YEAR, fmt: fv, notes, meta: rate ? RT[1] : null, floor: rate ? (RT[1] || 20) * 1.5 : 0, cap: rate, sh: rate ? v => +v.toFixed(v < 10 ? 1 : 0) + '%' : null, cnt: rate ? nC : null, unit: rate ? RT[3] : '', aria: `${nm} por semana de ${YEAR} contra ${YEAR - 1}`, last: LAST, hov: w => w ? w <= LAST && lupHov(w) : clearTimeout(LUP.t), ctx: ctxMap(NWK, o => o.w >= 1 && o.w <= LAST, o => o.w - 1, w => [w - 1, w - 1]), span: { tip: (a, b) => spanTip(qpNow(), pool([1, LAST]), a, b, wkM), done: (a, b) => spanOpen($('#wkB'), qpNow(), pool([1, LAST]), a, b, wkM, QPU[wkM]) }, pick: w => { if (w <= LAST) qpTime($(`#wkB [data-i="${w}"]`) || $('#wkB'), qpNow(), pool([1, LAST]), w - 1, wkM, QPU[wkM]); } });
    lupa({ m: wkM, cur, f: o => !rate || RT[0](o), val, rate, meta: rate ? RT[1] : null, fv, un: rate ? 'en promedio de ' + RT[3] : wkM === 'reach' ? 'de alcance' : nm });
    yield 'wk';
    /* Con una sola semana de año, la referencia es la última del anterior (S1 contra S53): la misma semana de hace un año queda lejos y no es lo que se reporta */
    const ini = LAST === 1 && !r.ms && P.some(o => o.w === 0 && use(o)), yT = ini ? rangeTxt([0, 0]) : String(YEAR - 1), yEn = ini ? yT : 'en ' + yT;
    const pm = P.filter(o => o.w < 1 && use(o) && (ini ? o.w === 0 : r.ms ? !o.ey && r.ms.includes(mo(o)) : o.w + PREVLAST >= r[0] && o.w + PREVLAST <= r[1]));
    if (rate) { const lc = pool(r, RT[0]).map(val), sc = mean(lc), spv = pm.length ? mean(pm.map(val)) : null, d = spv == null || sc == null ? null : sc - spv, wd = cur.filter(v => v != null), hitW = RT[1] != null ? wd.filter(v => v >= RT[1]).length : 0, yr = mean(P.filter(o => inY(o) && use(o)).map(val));
      head($('#wkT'), RT[1] != null ? (wd.length === 1 ? `La única semana con ${RT[3]} ${hitW ? 'llegó a' : 'quedó debajo de'} la meta de ${RT[1]}%` : `${hitW} de ${wd.length} semanas con ${RT[3]} llegaron a la meta de ${RT[1]}%`) : `El VTR total de ${YEAR} es ${pct(yr)}, contando videos de cualquier duración`);
      sum('wk', d == null ? `Sin ${yT} para comparar` : Math.abs(d) < .05 ? `Igual que ${yEn}` : `${d >= 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(1)} puntos contra ${yT}`, d == null || Math.abs(d) < .05 ? 'flat' : d >= 0 ? 'dt good' : 'dt');
      find('wk', sc == null ? `${capT(r)}: sin ${RT[3]}` : `${capT(r)}: ${pct(sc)} en ${fmt(lc.length)} ${RT[3]}`, (sc == null ? '' : RT[1] != null ? (sc >= RT[1] ? `Cumple la meta de ${RT[1]}%. ` : `Queda ${(RT[1] - sc).toFixed(2)} puntos debajo de la meta de ${RT[1]}%. `) : 'Este indicador no tiene meta: da contexto al VTR de 0 a 30 s, que es el que se mide contra 25%. ') + (spv == null ? `No hay ${RT[3]} de ${YEAR - 1} en ${r.ms ? (r.ms.length > 1 ? 'esos mismos meses' : 'ese mismo mes') : 'esas mismas semanas'}.` : ini ? `${yT} cerró en ${pct(spv)}.` : `${r.ms ? 'En ' + monTxt(r.ms) : 'En las mismas semanas'} de ${YEAR - 1} fue ${pct(spv)}.`) + ' Toca una barra para ver los contenidos de esa semana.'); }
    else { const hi = cur.indexOf(Math.max(...cur)), sc = r.ms ? pool(r).reduce((a, o) => a + val(o), 0) : cur.slice(r[0] - 1, r[1]).reduce((a, b) => a + b, 0), hasP = pm.length > 0, spv = pm.reduce((a, o) => a + val(o), 0), ec = LAST === 1 && enCurso([1, 1]), d = hasP && spv ? (sc - spv) / spv * 100 : null;
      head($('#wkT'), LAST === 1 ? `La semana 1 abre ${YEAR} con ${fmt(cur[0])} ${wkM === 'reach' ? 'de ' : ''}${nm}${d == null || !ini ? '' : ec && d < 0 ? ` al corte del ${ec}` : d > 900 ? `, más de 10 veces lo de ${yT}` : Math.abs(d) < .5 ? `, igual que ${yT}` : `, ${Math.abs(d).toFixed(0)}% ${d > 0 ? 'más' : 'menos'} que ${yT}`}` : `La semana ${hi + 1} fue la de más ${nm} del año: ${fmt(cur[hi])}`); sum('wk', d == null ? `Sin ${yT} para comparar` : ec && d < 0 ? `En curso · va al ${ec}` : (d > 900 ? `▲ más de 10 veces lo de ${yT}` : Math.abs(d) < .5 ? `Igual que ${yEn}` : `${d >= 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(0)}% contra ${yT}`), d == null || ec && d < 0 || Math.abs(d) < .5 ? 'flat' : d >= 0 ? 'dt good' : 'dt');
      find('wk', `${capT(r)}: ${fmt(sc)} ${wkM === 'reach' ? 'de ' : ''}${nm}`, d == null ? `No hay publicaciones de ${YEAR - 1} en ${r.ms ? (r.ms.length > 1 ? 'esos mismos meses' : 'ese mismo mes') : 'esas mismas semanas'} con los filtros actuales.` : `${ini ? `${yT} ${wkM === 'n' ? 'tuvo' : 'sumó'} ${fmt(spv)}` : `${r.ms ? 'En ' + monTxt(r.ms) : 'En las mismas semanas'} de ${YEAR - 1} fueron ${fmt(spv)}`}. Toca una barra para ver los contenidos de esa semana.`); }
    }
    }
  }
  yield 'rt';
  const rtPC = S.pt === 'y' ? null : perCols(r); $('#rtW').textContent = rtPC ? 'ER por ' + rtPC.unit : 'ER por semana';
  const rtL = pool(r), rtDs = cutOf(rtL), K = rtDs.includes(rtK) ? rtK : rtDs[0] || 'p', KN = HX_CUT[K], who = K === 'p' ? '' : cutWho(rtL), wIn = who ? ' en ' + who : '', noNm = K === 'p' ? '' : 'Sin ' + KN[0];
  const rtG = new Map(); rtL.forEach(o => { const v = cutNA(K, o[K]) ? -1 : o[K]; rtG.has(v) || rtG.set(v, []); rtG.get(v).push(o); });
  const yrL = rtPC ? null : pool(yrR()), erM = l => mean(l.filter(o => o.er != null && o.f !== STORIES).map(o => o.er));
  const rowsA = [...rtG].map(([p, l]) => ({ p, l, name: p < 0 ? noNm : FL[K][1][p], n: l.length, reach: qpSum(l, 'reach'), basic: qpSum(l, 'basic'), er: erM(l), vtr: vtrOf(l).v }))
    .sort((a, b) => sortK === 'name' ? sortD * a.name.localeCompare(b.name) * -1 : sortD * ((a[sortK] ?? -1) - (b[sortK] ?? -1)));
  const rtX = rtAll === K, rows = rtX ? rowsA : rowsA.slice(0, 10), byR = [...rowsA].sort((a, b) => b.basic - a.basic), rank = new Map(byR.map((x, i) => [x.p, i])), ic = x => K === 'p' ? pIc(x.p) : `<i class="rtc" style="background:${cutCol(K, x.p, rank.get(x.p))}"></i>`;
  rows.forEach(x => { const f = o => (cutNA(K, o[K]) ? -1 : o[K]) === x.p, yr = rtPC ? null : yrL.filter(f); x.wk = rtPC ? rtPC.cols.map((c, i) => erM(x.l.filter(o => rtPC.ix(o) === i))) : Array.from({ length: LAST }, (_, i) => erM(yr.filter(o => o.w === i + 1))); });
  const rtOpen = (el, p) => qpEnt(el, K, p, { ids: rowsA.map(x => x.p), m: 'basic', sub: wIn, name: v => v < 0 ? noNm : FL[K][1][v], src: null, and: null });
  { const q = K === 'p' ? '¿Cómo le fue a cada red?' : K === 'c' ? `¿Qué campañas movieron ${who || 'lo elegido'}?` : `¿Cómo le fue a cada ${KN[0]}${wIn}?`; $('#rtQ').textContent !== q && ($('#rtQ').textContent = q); $('#rtEy').textContent = 'Por ' + KN[0] + wIn; $('#rtB th[data-k="name"]').firstChild.data = hsUp(KN[0]) + ' ';
    const D = $('#rtD'), sg = rtDs.join('') + K; D.hidden = rtDs.length < 2; if (D.dataset.sg !== sg) { D.dataset.sg = sg; D.innerHTML = rtDs.map(k => `<button data-k="${k}" aria-pressed="${k === K}">${hsUp(k === 't' ? 'tipo' : HX_CUT[k][0])}</button>`).join(''); } }
  $('#rtB').classList.toggle('dense', S.dense); $('#bDense').textContent = S.dense ? 'Vista cómoda' : 'Vista compacta';
  $$('#rtB th[data-k]').forEach(th => { $('span', th).textContent = th.dataset.k === sortK ? (sortD < 0 ? '↓' : '↑') : ''; th.setAttribute('aria-sort', th.dataset.k === sortK ? (sortD < 0 ? 'descending' : 'ascending') : 'none'); });
  $('#rtB tbody').innerHTML = rows.map(x => `<tr data-key="${x.p}"><td>${ic(x)}${esc(x.name)}</td><td data-l="Posts">${fmt(x.n)}</td><td data-l="Inter. básicas">${fmt(x.basic)}</td><td data-l="ER básico">${pct(x.er)}</td><td data-l="Alcance" class="hidem">${fmt(x.reach)}</td><td data-l="VTR">${pct(x.vtr)}</td><td class="hidem">${rtPC ? sparkB(x.wk) : spark(x.wk, r)}</td></tr>`).join('');
  $$('#rtB tbody tr').forEach((tr, i) => qpOn(tr, el => rtOpen(el, rows[i].p), 'Ver los contenidos de ' + rows[i].name));
  /* Lo que no publicó se dice en una línea, no en renglones de ceros */
  { const N = $('#rtN'), off = K === 'p' && !S.flt.p ? PL.filter((_, p) => !rtG.has(p)) : [], more = rowsA.length - 10; N.dataset.k = K; N.innerHTML = (more > 0 ? `<button class="btn ghost">${rtX ? 'Ver solo las primeras 10' : `Ver ${more === 1 ? 'una más' : fmt(more) + ' más'}`}</button>` : '') + (off.length && rtL.length ? `<span>Sin publicaciones en esta selección: ${off.length > 1 ? off.slice(0, -1).join(', ') + ' y ' + off[off.length - 1] : off[0]}.</span>` : ''); }
  { const mk = 'basic', nm = 'interacciones básicas', sgA = byR.filter(x => x[mk] > 0), sg = sgA.slice(0, 7), T = sgA.reduce((s, x) => s + x[mk], 0), rs = sgA.length - sg.length, rv = T - sg.reduce((s, x) => s + x[mk], 0);
    $('#rtS').innerHTML = !T ? '' : `<div class="sgh"><b>${fmt(T)}</b><span>${nm} en ${rangeTxt(r)}${sgA.length > 1 ? ', repartidas por ' + KN[0] : ''}</span></div>` + (sgA.length < 2 ? '' : `<div class="sgt" role="img" aria-label="Reparto por ${KN[0]}">${sg.map((x, k) => `<button data-p="${x.p}" style="flex:${Math.max(x[mk] / T, .012).toFixed(4)} 0 0;background:${cutCol(K, x.p, k)};animation-delay:${k * 55}ms" aria-label="${esc(x.name)}: ${shareTxt(x[mk] / T)}"></button>`).join('')}${rs ? `<button disabled tabindex="-1" style="flex:${Math.max(rv / T, .012).toFixed(4)} 0 0;background:var(--dim)" aria-label="${rs} más"></button>` : ''}</div><div class="sgk">${sg.map(x => `<button data-p="${x.p}">${ic(x)}${esc(x.name)}<b>${shareTxt(x[mk] / T)}</b></button>`).join('')}${rs ? `<button disabled>${rs === 1 ? 'Una más' : rs + ' más'}<b>${shareTxt(rv / T)}</b></button>` : ''}</div>`);
    $$('#rtS button[data-p]').forEach(b => { const x = sg.find(q => q.p === +b.dataset.p); b.addEventListener('click', () => rtOpen(b, x.p)); if (b.parentNode.className === 'sgt') { b.addEventListener('pointerenter', () => { const c = b.getBoundingClientRect(); tip(`<b>${esc(x.name)} · ${(x[mk] / T * 100).toFixed(1)}%</b><small>${fmt(x[mk])} ${nm}</small>`, c.left + c.width / 2, c.top); }); b.addEventListener('pointerleave', untip); } }); }
  const tot = rtL.length, topR = byR.find(x => x.p >= 0) || byR[0], allR = qpSum(rtL, 'basic');
  head($('#rtT'), sg1(!tot ? 'Sin publicaciones en el periodo' : !allR ? `${fmt(tot)} publicaciones sin interacciones básicas registradas` : rowsA.length < 2 ? `${fmt(tot)} publicaciones${wIn || (topR ? ' en ' + topR.name : '')} suman ${fmt(allR)} interacciones básicas` : `${topR.name} concentra ${topR.basic / allR >= .995 && topR.basic < allR ? 'casi todas las interacciones básicas' : Math.round(topR.basic / allR * 100) + '% de las interacciones básicas'} de ${fmt(tot)} publicaciones${wIn}`));
  yield 'mzI'; mzInt();
  yield 'av'; updAv();
  yield 'ex';
  const [dn, dv] = DIM[exD], m = MET[exM], l = pool(r), g = {}; l.forEach(o => (g[o[exD]] ||= []).push(o));
  let items = Object.keys(g).map(k => ({ key: dv[k] || 'Sin dato', id: +k, label: dv[k] || 'Sin dato', v: m[1](g[k]), n: g[k].length, sel: fHas(exD, +k), color: exD === 'p' ? PCOL[k] : null, pi: exD === 'p' ? +k : null })).filter(x => x.v != null && x.label !== 'NA').sort((a, b) => b.v - a.v);
  const more = items.length - 10; items = items.slice(0, 10); const ok = items.filter(x => x.n >= MINN), vs = items.map(x => x.v), md = median(vs) || 0, mx = Math.max(...(ok.length ? ok : items).map(x => x.v), ...vs.filter(v => v <= md * 4), 1) * 1.08;
  bars($('#exB'), items, { id: 'ex' + exD, max: mx, fmt: m[2], pick: (i, b) => qpEnt(b, exD, i.id, { ids: items.map(x => x.id), name: id => dv[id] || 'Sin dato', m: { vtr30: 'vtr', vt: 'vtr' }[exM] || exM }) });
  head($('#exT'), ok.length === 1 && items.length > 1 ? `Solo ${ok[0].label} llega a ${MINN} publicaciones, con ${m[2](ok[0].v)} de ${lcm(m[0])}` : ok.length ? `${ok[0].label} va al frente en ${lcm(m[0])}${fOnly('p') != null && exD !== 'p' ? ' en ' + PL[fOnly('p')] : ''}: ${m[2](ok[0].v)}${more > 0 ? ` · primeros 10 de ${items.length + more}` : ''}` : items.length ? `${items[0].label} va arriba en ${lcm(m[0])}: ${m[2](items[0].v)}, con solo ${items[0].n === 1 ? '1 publicación' : items[0].n + ' publicaciones'}` : 'Sin datos para esta consulta');
  yield 'hm';
  { /* Mapa de calor: cada celda es un formato en una red, con el indicador de la consulta rápida */
    const l = pool(r), cell = {}; l.forEach(o => (cell[o.f + '|' + o.p] ||= []).push(o)); const fs = FM.map((n, f) => f).filter(f => l.some(o => o.f === f)).sort((a, b) => l.filter(o => o.f === b).length - l.filter(o => o.f === a).length), ps = PL.map((n, p) => p).filter(p => l.some(o => o.p === p));
    const val = {}, okc = []; let mxv = 0, mnv = Infinity, best = null, bw = null; fs.forEach(f => ps.forEach(p => { const c = cell[f + '|' + p]; if (!c) return; const v = m[1](c); if (v == null) return; val[f + '|' + p] = v; if (!bw || v > bw.v) bw = { f, p, v, n: c.length }; if (c.length >= MINN) { okc.push({ k: f + '|' + p, v }); if (v > mxv) mxv = v; if (v < mnv) mnv = v; if (!best || v > best.v) best = { f, p, v, n: c.length }; } }));
    /* el color sigue el lugar de cada combinación, de la más baja a la más alta, para que siempre se distinga cuál funciona mejor; las tres primeras llevan su número */
    const rank = {}, pos = {}; okc.sort((a, b) => b.v - a.v).forEach((x, i) => { pos[x.k] = i; if (i < 3) rank[x.k] = i + 1; }); const fsv = fs.filter(f => ps.some(p => val[f + '|' + p] != null));
    $('#hmB').style.gridTemplateColumns = `minmax(96px,1.1fr) repeat(${ps.length},minmax(82px,1fr))`;
    $('#hmB').innerHTML = !fs.length ? '<div class="note">Sin publicaciones en este periodo.</div>' : '<span></span>' + ps.map(p => `<span class="hc">${pIc(p)}${PL[p]}</span>`).join('') + fsv.map(f => `<span class="hr">${esc(FM[f])}</span>` + ps.map(p => { const k = f + '|' + p, c = cell[k], v = val[k]; if (!c || v == null) return '<i class="e"></i>'; const weak = c.length < MINN, t = weak ? 0 : okc.length < 2 ? 1 : Math.pow(1 - pos[k] / (okc.length - 1), 1.5), op = .07 + .93 * t, rk = rank[k]; return `<button class="${weak ? 'w' : op > .5 ? op > .62 ? 'd dd' : 'dd' : ''}${rk ? ' top t' + rk : ''}" data-k="${k}" style="${weak ? '' : `--t:${op.toFixed(3)}`}">${rk ? `<em aria-label="Lugar ${rk}">${rk}</em>` : ''}<b>${m[2](v)}</b><small>${fmt(c.length)} ${c.length === 1 ? 'post' : 'posts'}</small></button>`; }).join('')).join('');
    $$('#hmB button').forEach(b => { const [f, p] = b.dataset.k.split('|').map(Number), c = cell[b.dataset.k]; b.addEventListener('pointerenter', () => { const q = b.getBoundingClientRect(); tip(`<b>${esc(FM[f])} en ${PL[p]}</b><small>${m[0]}: ${m[2](val[b.dataset.k])} · ${fmt(c.length)} publicaciones${c.length < MINN ? ' · pocos datos' : ''}</small>`, q.left + q.width / 2, q.top); }); b.addEventListener('pointerleave', untip);
      b.addEventListener('click', () => qpEnt(b, 'f', f, { ids: fsv.filter(q => cell[q + '|' + p]), and: o => o.p === p, sub: ' en ' + PL[p], m: { vtr30: 'vtr', vt: 'vtr' }[exM] || exM, acts: () => qpFltAct('p', p).slice(0, 1) })); });
    head($('#hmT'), best ? `${FM[best.f]} en ${PL[best.p]} va al frente en ${lcm(m[0])}: ${m[2](best.v)}` : bw ? `${FM[bw.f]} en ${PL[bw.p]} va arriba: ${m[2](bw.v)}, con solo ${bw.n === 1 ? '1 publicación' : bw.n + ' publicaciones'}` : fs.length ? 'Sin este dato en las publicaciones del periodo' : 'Sin publicaciones en el periodo'); sum('hm', best ? `${fmt(best.n)} publicaciones` : ''); $$('#hm .legend>span').forEach((x, i) => { if (i < 2) x.hidden = !best; }); }
  yield 'mzV'; mzVol(); yield 'mzR'; mzOut();
  yield 'rta'; ruta();
  yield 'pgr';
  { /* Una fila por campaña: interacción y retención contra su meta, y cuántos posts superan lo normal de su red y formato */
    const l = pool(r), by = {}, sB = a => a.reduce((s, o) => s + (o.basic || 0), 0); l.forEach(o => (by[o.c] = by[o.c] || []).push(o)); const cs = Object.keys(by).filter(c => DB.c[c] && DB.c[c] !== 'NA').sort((a, b) => sB(by[b]) - sB(by[a]) || by[b].length - by[a].length).slice(0, 8), thin = cs.every(c => by[c].length < MINN); let okV = 0, nV = 0, okE = 0, nE = 0;
    const kc = (lab, x, meta, unit, d) => x.n ? `<div class="cpk ${x.n < MINN ? 'weak' : x.v >= meta ? 'ok' : 'lo'}" data-l="${lab}"><div class="cpv"><b>${pct(x.v, d)}</b><span>${x.n < MINN && !thin ? 'Pocos datos' : x.v >= meta ? 'Cumple' : 'Debajo'}</span></div><div class="cpb"><i style="width:${Math.min(100, x.v / meta * 50).toFixed(1)}%"></i><u></u></div><small>${fmt(x.n)} ${unit}</small></div>` : `<div class="cpk na" data-l="${lab}"><div class="cpv"><span>Sin ${unit}</span></div></div>`;
    $('#pgB').innerHTML = !cs.length ? '<div class="note">Sin campañas en este periodo.</div>' : `<div class="cpth"><span>Campaña</span><span>Interacción<small>ER básico en feed de Instagram · meta ${META.er}%</small></span><span>Retención<small>VTR en videos de 0 a 30 s · meta ${META.vtr}%</small></span><span>Contra lo normal<small>Posts${paA('os')} que igualan o superan lo normal de su red y formato</small></span></div>` + cs.map(c => { const ps = by[c], v = vtrOf(ps), e = erOf(ps), wi = ps.filter(o => o.ix != null), up = wi.filter(o => o.ix >= 1).length, sh = wi.length ? Math.round(up / wi.length * 100) : 0; if (v.n >= MINN) { nV++; if (v.v >= META.vtr) okV++; } if (e.n >= MINN) { nE++; if (e.v >= META.er) okE++; }
      return `<button class="cpr" data-c="${c}"><div class="cpn"><b title="${esc(DB.c[c])}">${esc(DB.c[c])}</b><small>${fmt(sB(ps))} interacciones básicas · ${fmt(ps.length)} ${ps.length === 1 ? 'post' : 'posts'}</small></div>${kc('Interacción · ER básico en feed de Instagram', e, META.er, 'posts de feed', 2)}${kc('Retención · VTR de 0 a 30 s', v, META.vtr, 'videos', 1)}${wi.length ? `<div class="cpk ${wi.length < MINN ? 'weak' : sh >= 50 ? 'ok' : 'lo'}" data-l="Contra lo normal de su red y formato"><div class="cpv"><b>${fmt(up)} de ${fmt(wi.length)}</b><span>${wi.length < MINN ? (thin ? '' : 'Pocos datos') : sh >= 50 ? 'La mayoría lo supera' : 'Menos de la mitad'}</span></div><div class="cpb"><i style="width:${sh}%"></i></div><small>${sh}% de los posts${paA('os')}</small></div>` : '<div class="cpk na" data-l="Contra lo normal de su red y formato"><div class="cpv"><span>Sin posts comparables</span></div></div>'}</button>`; }).join('');
    $$('#pgB .cpr').forEach(b => b.addEventListener('click', () => qpEnt(b, 'c', +b.dataset.c, { ids: cs.map(Number), m: 'basic' })));
    head($('#pgrT'), nE ? `${nE === 1 ? (okE ? 'La única campaña con posts de feed suficientes cumple' : 'La única campaña con posts de feed suficientes no cumple') : `${okE} de ${nE} campañas ${okE === 1 ? 'cumple' : 'cumplen'}`} la meta de ER básico${nV ? ` y ${okV} de ${nV} ${okV === 1 ? 'cumple' : 'cumplen'} la de VTR` : ''}` : nV ? `${nV === 1 ? (okV ? 'La única campaña con videos suficientes cumple' : 'La única campaña con videos suficientes no cumple') : `${okV} de ${nV} campañas ${okV === 1 ? 'cumple' : 'cumplen'}`} la meta de VTR` : cs.length ? `${DB.c[cs[0]]} sumó ${shareTxt(sB(by[cs[0]]) / (sB(l) || 1))} de las interacciones básicas, con ${by[cs[0]].length === 1 ? '1 publicación' : fmt(by[cs[0]].length) + ' publicaciones'}` : 'Sin campañas en el periodo'); { const nT = Object.keys(by).filter(c => DB.c[c] && DB.c[c] !== 'NA').length; sum('pgr', nT > cs.length ? `${cs.length} de ${nT} campañas` : ''); }
  }
  yield 'mzN'; mzInf();
  yield 'cd';
  /* Calendario: semana por día */
  /* Tonos del mapa de días: hasta cinco escalones bien separados. Los cortes salen de cómo se reparten los días que sí tienen publicaciones (por partes iguales), no del día más alto:
     así uno o dos días fuera de serie ya no dejan todo lo demás en el mismo tono. La leyenda dice el rango real de cada escalón. */
  const heatQ = vals => { const v = vals.filter(c => c > 0).sort((a, b) => a - b), u = [...new Set(v)]; let hi = u; if (u.length > 5) { hi = []; for (let i = 1; i < 5; i++) { const q = v[Math.min(v.length - 1, Math.ceil(i * v.length / 5) - 1)]; q < u[u.length - 1] && hi[hi.length - 1] !== q && hi.push(q); } hi.push(u[u.length - 1]); }
    const n = hi.length, tone = i => n < 2 ? 2 : Math.round(i * 4 / (n - 1)), ix = c => hi.findIndex(h => c <= h), few = u.length <= 5;
    return { of: c => { if (!c) return ''; const t = tone(ix(c)); return 'ht' + t + (t > 2 ? ' htd' : ''); }, leg: `<span><i class="hte"></i>Sin posts</span>` + hi.map((h, i) => { const lo = few ? h : i ? hi[i - 1] + 1 : u[0]; return `<span><i class="ht${tone(i)}"></i>${lo === h ? fmt(h) : !few && i === n - 1 ? `${fmt(lo)} o más` : `${fmt(lo)} a ${fmt(h)}`}${i === n - 1 ? (h === 1 && lo === 1 ? ' post' : ' posts') + ' en el día' : ''}</span>`; }).join('') }; };
  const all = pool(r), wd = o => o.wd, cnt = {}; let mxc = 1;
  all.forEach(o => { const k = o.w + '-' + wd(o); cnt[k] = (cnt[k] || 0) + 1; mxc = Math.max(mxc, cnt[k]); });
  const nW = r[1] - r[0] + 1, days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], tot7 = days.map((_, d) => all.filter(o => wd(o) === d).length), best = tot7.indexOf(Math.max(...tot7));
  /* Con una sola semana la columna repetiría la gráfica de al lado: se ve qué red publicó cada día */
  const w1 = nW === 1, wP = w1 ? PL.map((n, p) => p).filter(p => all.some(o => o.p === p)).map(p => ({ p, c: days.map((_, d) => all.filter(o => o.p === p && wd(o) === d).length) })) : []; $('#ca .eyebrow').firstChild.data = w1 ? 'Qué publicó cada red, día por día' : 'Cada semana, día por día';
  const HQ = heatQ(w1 ? wP.flatMap(x => x.c) : Object.values(cnt)); $('#caL').innerHTML = all.length ? HQ.leg : '';
  if (w1) { $('#caB').innerHTML = `<div class="cal num" style="grid-template-columns:34px repeat(${Math.max(1, wP.length)},minmax(0,1fr))"><span></span>${wP.map(x => `<em title="${PL[x.p]}">${pIc(x.p)}</em>`).join('')}${days.map((dn, d) => `<span>${dn}</span>` + wP.map(x => { const c = x.c[d]; return `<i data-t="${PL[x.p]} · ${dn}: ${c} ${c === 1 ? 'post' : 'posts'}"${c ? ` data-p="${x.p}" data-d="${d}"` : ''} class="${HQ.of(c)}">${c || ''}</i>`; }).join('')).join('')}</div>`;
    $$('#caB i[data-p]').forEach(i => qpOn(i, el => { const d = +i.dataset.d; qpEnt(el, 'p', +i.dataset.p, { ids: wP.filter(x => x.c[d]).map(x => x.p), and: o => o.wd === d, sub: ' el ' + ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][d], m: 'basic' }); }, i.dataset.t)); }
  else $('#caB').innerHTML = nW <= 13 ? `<div class="cal num" style="grid-template-columns:34px repeat(${nW},minmax(0,1fr))"><span></span>${Array.from({ length: nW }, (_, i) => `<em>S${r[0] + i}</em>`).join('')}${days.map((dn, d) => `<span>${dn}</span>` + Array.from({ length: nW }, (_, i) => { const c = cnt[(r[0] + i) + '-' + d] || 0; return `<i data-t="S${r[0] + i} · ${dn}: ${c} ${c === 1 ? 'post' : 'posts'}"${c ? ` data-w="${r[0] + i}" data-d="${d}"` : ''} class="${HQ.of(c)}">${c || ''}</i>`; }).join('')).join('')}</div>`
    : `<div class="cal yr" style="grid-template-columns:34px repeat(${LAST},minmax(0,1fr))"><span></span>${(() => { const g = []; for (let w = 1; w <= LAST; w++) { const m = wkDay(w, 4).getMonth() + 1, q = g[g.length - 1]; q && q.m === m ? q.n++ : g.push({ m, n: 1 }); } return g.map(q => `<em style="grid-column:span ${q.n}">${q.n > 1 ? MES[q.m].slice(0, 3) : ''}</em>`).join(''); })()}${days.map((dn, d) => `<span>${dn}</span>` + Array.from({ length: LAST }, (_, i) => { const c = cnt[(i + 1) + '-' + d] || 0; return `<i data-t="S${i + 1} · ${dn}: ${c} ${c === 1 ? 'post' : 'posts'}"${c ? ` data-w="${i + 1}" data-d="${d}"` : ''} class="${HQ.of(c)}"></i>`; }).join('')).join('')}</div>`;
  $$('#caB i[data-w]').forEach(i => qpOn(i, el => { const cs = Object.keys(cnt).map(k => k.split('-').map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([w, d]) => { const D = wkDay(w, d); return { kk: w + '-' + d, tip: `${['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][d]} ${D.getDate()} de ${MES[D.getMonth() + 1]}` }; }), at = cs.findIndex(c => c.kk === i.dataset.w + '-' + i.dataset.d); qpTime(el, { unit: 'día', cols: cs, ix: o => cs.findIndex(c => c.kk === o.w + '-' + o.wd) }, all, at, 'basic'); }, i.dataset.t));
  $$('#caB i').forEach(i => { i.addEventListener('pointerenter', () => { const b = i.getBoundingClientRect(); tip(`<b>${i.dataset.t}</b>`, b.left + b.width / 2, b.top); }); i.addEventListener('pointerleave', untip); });
  const DN = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  bars($('#cdB'), DN.map((n, d) => ({ key: n, label: n, v: tot7[d], n: Math.max(MINN, tot7[d]) })), { id: 'cd', max: Math.max(...tot7, 1) * 1.05, fmt, unit: 'posts', pick: (i, b) => qpTime(b, { unit: 'día', ix: o => o.wd, cols: DN.map(n => ({ tip: n })) }, all, DN.indexOf(i.key), 'n') }); $$('#cdB .bl small').forEach(x => x.remove());
  head($('#cdT'), all.length ? `${DN[best]} es el día con más publicaciones: ${fmt(tot7[best])} de ${fmt(all.length)}` : 'Sin publicaciones en el periodo');
  { const qs = wP.map(x => ({ p: x.p, k: x.c.filter(Boolean).length })).sort((a, b) => b.k - a.k), q = qs[0], tie = qs.filter(x => x.k === q.k).length; head($('#caT'), !all.length ? 'Sin publicaciones en el periodo' : w1 ? tie > 1 ? `${tie === qs.length ? tie === 2 ? 'Las dos redes publicaron' : `Las ${tie} redes publicaron` : `${hsAnd(qs.slice(0, tie).map(x => PL[x.p]))} publicaron`} en ${q.k} de los 7 días${tie === qs.length ? '' : ': son las redes con más presencia'}` : `${PL[q.p]} publicó en ${q.k} de los 7 días${wP.length > 1 ? ': es la red con más presencia' : ''}` : `${fmt(all.length)} publicaciones en ${nW} ${nW === 1 ? 'semana' : 'semanas'}, ${(all.length / nW).toFixed(0)} por semana en promedio`); }
  yield 'tc'; updTc();
}

/* ---- Creatividad: la guía de decisiones creativas ----
   Lee las publicaciones que pide el centro de control (periodo, pauta y filtros), sin Stories. Cada publicación se compara con lo normal de su propia red y formato (o.ix para interacción, o.vx para retención),
   así un Reel no compite contra un carrusel. Con menos de 8 publicaciones no se afirma nada. */
const CI = new Map();
let creAll = false, crePer = null, crA = 'dur', crB = 'p', setCreScope = null, crPart = 'p';
const DURB = [[10, 'Hasta 10 s'], [20, '11 a 20 s'], [30, '21 a 30 s'], [60, '31 a 60 s'], [Infinity, 'Más de 60 s']];
const noVal = v => v == null || /^(|na|n\/a|sin dato|-)$/i.test(String(v).trim());
/* Cada decisión: nombre, pregunta, valores y cómo se lee en una publicación. x = solo sirve para cruzar (el índice ya descuenta red y formato). */
const CDEC = [
  { k: 'dur', n: 'Duración del video', q: '¿Cuánto debe durar un video?', vals: DURB.map(b => b[1]), get: o => o.vtr != null && o.dur > 0 ? DURB.findIndex(b => o.dur <= b[0]) : null, ord: 1, pre: 'Videos de ' },
  { k: 'wd', n: 'Día de publicación', q: '¿Qué día conviene publicar?', vals: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], get: o => o.wd, ord: 1, pre: 'Publicar en ' },
  { k: 't', n: 'Tipo de contenido', q: '¿Qué tipo de contenido conecta más?', vals: DB.t, get: o => o.t, pre: 'Contenido ' },
  { k: 'e', n: 'Etapa de campaña', q: '¿En qué etapa rinde más el contenido?', vals: DB.e.map(v => String(v).replace(/^\d+\.\s*/, '')), get: o => o.e, ord: 1, pre: 'Etapa ', keep: 1 },
  { k: 'pr', n: 'Producto', q: '¿Qué productos jalan más?', vals: DB.pr, get: o => o.pr, pre: '' },
  { k: 'inf', n: 'Influencer', q: '¿Suma trabajar con influencer?', vals: ['Sin influencer', 'Con influencer'], get: o => o.inf, pre: '' },
  { k: 'sub', n: 'Subtítulos', q: '¿Ayudan los subtítulos?', vals: ['Sin subtítulos', 'Con subtítulos'], get: o => o.lab && o.lab[10] ? +!!o.sub : null, pre: '' },
  { k: 'ia', n: 'Uso de IA', q: '¿Cómo le va a las piezas hechas con IA?', vals: ['Sin IA', 'Con IA'], get: o => o.lab && o.lab[11] ? +!!o.ia : null, pre: '' },
  ...LABELS.filter(L => L.real && L.k !== 'Subtítulos' && L.k !== 'IA').map(L => ({ k: 'L' + L.k, n: L.k, q: L.q, vals: L.vals, get: L.get, pre: L.k + ': ' })),
  ...CPDEC,
  { k: 'p', n: 'Red', vals: PL, get: o => o.p, x: 1, pre: '' }, { k: 'f', n: 'Formato', vals: FM, get: o => o.f, x: 1, pre: '' }];
const cdec = k => CDEC.find(D => D.k === k);
const creKey = () => S.vara === 'er' ? 'ix' : 'vx', creNoun = () => S.vara === 'er' ? 'interacción' : 'retención', creRaw = () => S.vara === 'er' ? ['er', 'ER básico'] : ['vtr', 'VTR'];
/* Arranque de año: con menos de 40 publicaciones medibles (de la pauta elegida), la guía suma el año anterior para no quedarse sin lectura */
const creNC = {}, creN = () => creNC[S.pauta] ??= P.filter(o => inY(o) && passA(o) && o.f !== STORIES && (o.ix != null || o.vx != null)).length, CRE_MIN = 40; let creBaseOff = false;
const creThin = () => MINW < 1 && creN() < CRE_MIN, creBase = () => creThin() && !creBaseOff;
const creRange = () => creBase() ? [MINW, LAST] : creAll || S.pt === 'y' ? yrR() : range();
const creList = () => pool(creRange(), o => o.f !== STORIES);
const eff = m => { const r = Math.round(Math.abs(m - 1) * 100); return r ? (m >= 1 ? '+' : '−') + r + '%' : '0%'; };
const valName = (D, v) => D.say ? D.say(v) : D.pre + (D.pre && !D.keep && !/: $/.test(D.pre) ? lcm(String(D.vals[v])) : D.vals[v]);
const pairName = (A, a, B, b) => valName(A, a) + (B.x ? ' en ' + B.vals[b] : ' + ' + lcm(valName(B, b)));
/* Lectura de un grupo: mediana del índice y un rango de confianza de 95% (se remuestrea 200 veces). «Clara» = el rango no toca lo normal. */
/* Remuestreo de la mediana (200 veces), con las mismas cifras de siempre pero sin ordenar cada muestra:
   los valores se ordenan una sola vez y cada muestra solo cuenta cuántas veces salió cada lugar. Los números al azar se guardan en una tabla que se llena
   conforme se usa: llenarla completa la primera vez (260 mil números) era un cuadro entero al entrar a Creatividad. */
let RNDT = new Float64Array(0);
function bootCI(a, n) {
  const need = 199 * 977 + (n - 1) * 31 + n + 1; if (RNDT.length < need) { const t = new Float64Array(Math.max(need, 262144)).fill(NaN); t.set(RNDT); RNDT = t; }
  const ord = Array.from({ length: n }, (_, i) => i).sort((x, y) => a[x] - a[y]), as = new Float64Array(n), rank = new Int32Array(n); ord.forEach((ix, r) => { as[r] = a[ix]; rank[ix] = r; });
  const cnt = new Int32Array(n), ms = new Float64Array(200), h = (n - 1) * .5, f = Math.floor(h), g = Math.min(f + 1, n - 1), w = h - f, T = RNDT;
  for (let b = 0; b < 200; b++) { cnt.fill(0); const base = b * 977 + n; for (let i = 0, k = base; i < n; i++, k += 31) { let q = T[k]; if (q !== q) q = T[k] = rnd(k); cnt[rank[Math.floor(q * n)]]++; }
    let c = 0, r = 0, vf = 0, vg = 0; for (; r < n; r++) { c += cnt[r]; if (c > f) { vf = as[r]; break; } } if (c > g) vg = vf; else { for (r++; r < n; r++) { c += cnt[r]; if (c > g) { vg = as[r]; break; } } }
    ms[b] = vf + (vg - vf) * w; }
  ms.sort(); const qs = q => { const i = 199 * q, k = Math.floor(i); return ms[k] + (ms[Math.min(k + 1, 199)] - ms[k]) * (i - k); }; return [qs(.025), qs(.975)]; }
function rdOf(a, ck) { const n = a.length; if (!n) return { n: 0 }; const med = median(a); let lo = null, hi = null;
  if (n >= MINN) { let sm = 0; for (const x of a) sm += x; ck += '|' + n + '|' + med.toFixed(4) + '|' + sm.toFixed(4); if (!CI.has(ck)) CI.set(ck, bootCI(a, n)); [lo, hi] = CI.get(ck); }
  const clear = lo != null && (lo > 1 || hi < 1); return { n, med, lo, hi, clear, lvl: clear ? (n >= 20 ? 2 : 1) : 0 }; }
/* Contra qué se compara. Si toda la selección va arriba o abajo de lo normal (un mes flojo, una campaña muy pautada), casi todas las opciones saldrían del mismo lado y la guía no
   ayudaría a elegir. En ese caso cada opción se compara con el nivel típico de la propia selección, y la página lo dice. o._cx es esa cifra; o.ix y o.vx no cambian. */
let CVS = { on: false, k: 'ix', b: 1, t: 'lo normal' };
function creVs(list, key) { const a = list.filter(o => o[key] != null).map(o => o[key]), b = a.length >= MINN ? median(a) : 1, on = a.length >= MINN && b > 0 && (b < .93 || b > 1.07), nf = Object.keys(S.flt).length;
  if (on) list.forEach(o => { o._cx = o[key] == null ? null : o[key] / b; });
  const r = creRange(), w = creBase() || creAll || S.pt === 'y' ? null : S.pt === 'w' ? 'la semana ' + S.end : rangeTxt(r);
  return CVS = { on, k: on ? '_cx' : key, b, t: !on ? 'lo normal' : nf || !w ? 'lo típico de esta selección' : 'lo típico de ' + w }; }
const vsN = v => v >= .95 && v < 1.05 ? 'en lo normal' : xN(v) + ' lo normal';
const lvlTxt = x => x.lvl === 2 ? 'patrón firme' : x.lvl === 1 ? 'primera señal' : x.n && Math.abs(x.med - 1) >= .05 ? 'puede ser casualidad' : 'sin diferencia';
const grp = (D, list, key) => { const g = {}; list.forEach(o => { if (o[key] == null) return; const v = D.get(o); if (v == null || v < 0 || noVal(D.vals[v])) return; (g[v] ||= []).push(o); }); return g; };
function decide(D, list, key, salt) { const g = grp(D, list, key), rows = Object.keys(g).map(v => ({ D, v: +v, name: D.vals[v], posts: g[v], x: rdOf(g[v].map(o => o[key]), (salt || '') + D.k + v + key) }));
  const ok = rows.filter(r => r.x.n >= MINN), weak = rows.filter(r => r.x.n < MINN), by = [...ok].sort((a, b) => b.x.med - a.x.med);
  return { D, rows, ok, weak, by, best: by[0], worst: by[by.length - 1], spread: by.length > 1 ? by[0].x.med - by[by.length - 1].x.med : 0, n: ok.reduce((a, r) => a + r.x.n, 0) }; }


/* ===== Muro de piezas: lo que mejor (o menos) rindió, a la vista =====
   Mismas piezas y misma medida que el resto de la guía (contra lo normal de su red y formato). Las pastillas son los patrones claros de la guía:
   al tocar uno, el muro enseña las piezas que tomaron esa decisión. Quedan fuera los datos raros (ER o VTR mayor a 100%). */
let wlLow = false, wlPat = null, wlN = 10, wlPats = [];
function updWall(list, key, ups, dns, where) { const B = $('#wlB'); if (!B) return; const raw = creRaw(), noun = creNoun(), sane = o => o[key] != null && (key === 'ix' ? o.er <= 100 : o.vtr <= 100);
  wlPats = (wlLow ? dns : ups).slice(0, 8); let pat = wlPats.find(x => x.D.k + ':' + x.v === wlPat) || null; if (!pat) wlPat = null;
  const all0 = (pat ? pat.posts : list).filter(sane), big = all0.filter(o => o.reach >= 1000), base = (big.length >= 5 ? big : all0).sort((wlLow ? byLow : byTop)(key)), show = base.slice(0, wlN);
  $$('#wlS button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === '1') === wlLow));
  $('#wlF').innerHTML = wlPats.length ? `<button data-k="" aria-pressed="${!pat}">Todas las piezas</button>` + wlPats.map(x => `<button data-k="${esc(x.D.k + ':' + x.v)}" aria-pressed="${pat === x}">${esc(valName(x.D, x.v))}<small>${eff(x.x.med)}</small></button>`).join('') : ''; $('#wlF').hidden = !wlPats.length;
  const g = {}; show.forEach(o => { const k = o.p + '|' + o.f; g[k] = (g[k] || 0) + 1; }); const dom = Object.keys(g).sort((a, b) => g[b] - g[a])[0], dn = dom ? g[dom] : 0, [dp, df] = dom ? dom.split('|') : [], kind = wlLow ? 'menos' : 'más';
  $('#wlEy').textContent = `Muro de piezas · ${where} · ${paEy()}${Object.keys(S.flt).length ? ' · con los filtros elegidos' : ''} · ordenadas por ${raw[1]}`;
  head($('#wlT'), !show.length ? `Todavía no hay piezas${paA()} con ${raw[1]} para armar el muro` : pat ? `${valName(pat.D, pat.v)}: así se ven sus piezas con ${kind} ${noun} (${eff(pat.x.med)} contra ${CVS.t}, ${fmt(pat.x.n)} piezas)` : dn >= 3 && show.length >= 5 ? `Entre las ${show.length} piezas con ${kind} ${noun}, lo que más se repite es ${esc(FM[df])} de ${PL[dp]}: ${dn} piezas` : `Las ${show.length} piezas con ${kind} ${noun} de ${where}`);
  const sig = show.map(o => o.i).join(',') + '|' + key; if (B.dataset.sig !== sig) { B.dataset.sig = sig;
    setH(B, show.map((o, i) => `<article class="cc" data-i="${o.i}">${cvHTML(o, PL[o.p], `${FM[o.f]} · ${o.d}`)}<div class="cmv"><span class="crk">${i + 1}</span><b>${pct(o[raw[0]], key === 'ix' ? 2 : 1)}</b><span>${raw[1]}<br>${vsN(o[key]).replace('más de ', '+')}</span></div><small>${pIc(o.p)}${PL[o.p]} · ${esc(FM[o.f])} · ${o.d}${DB.c[o.c] && DB.c[o.c] !== 'NA' ? ' · ' + esc(DB.c[o.c]) : ''}</small><div class="cl">${o.link ? `<a href="${esc(o.link)}" target="_blank" rel="noopener" aria-label="Abrir en ${PL[o.p]}">Abrir ↗</a>` : ''}<button data-ficha="1">Ver datos</button></div></article>`).join('')); }
  $('#wlN').textContent = show.length ? `${show.length} de ${fmt(base.length)} piezas${pat ? ' con esta decisión' : ''}${base.length < all0.length ? ' y al menos 1,000 de alcance' : ''}. ${wlPats.length ? 'Las pastillas son los patrones claros de la guía: toca uno para ver sus piezas.' : ''}` : ''; $('#wlMore').hidden = show.length >= base.length || wlN >= 30; }

function buildCre() {
  main.className = 'grid cre'; main.innerHTML = `
  <section class="tile s12 creh"><div class="hd"><div><div class="eyebrow" id="crEy"></div><h2 id="crT"></h2></div>
    <div class="hdr" style="flex-wrap:wrap;justify-content:flex-end"><div class="seg" id="creScope" role="group" aria-label="Qué publicaciones leer"><span class="thumb"></span><button data-v="1"></button><button data-v="0"></button></div><div class="seg" id="varSeg" role="group" aria-label="Qué medir"><span class="thumb"></span><button data-v="er" aria-pressed="${S.vara === 'er'}">Interacción (ER básico)</button><button data-v="vtr" aria-pressed="${S.vara === 'vtr'}">Retención (VTR)</button></div></div></div>
    <p class="crp">Esta guía lee lo que esté elegido en el centro de control y compara cada publicación con ${term('lo típico')} de su misma red y formato, lo orgánico contra lo orgánico y la pauta contra la pauta. Dice qué decisiones creativas suelen rendir más. Son patrones para decidir mejor, no garantías: toca cualquiera para ver las piezas que lo respaldan.</p><div class="crb" id="crBase" hidden></div><div class="crb" id="crRel" hidden></div>
    <div class="insg" id="crI"></div></section>
  <h3 class="chap s12"><b>1</b>¿Cómo se ven las piezas que mejor rinden?</h3>
  <section class="tile s12" id="wl"><div class="hd"><div><div class="eyebrow" id="wlEy"></div><h2 id="wlT"></h2></div><div class="hdr"><div class="pills" id="wlS" role="group" aria-label="Qué piezas ver"><button data-v="0">Las que más rinden</button><button data-v="1">Las que menos</button></div></div></div>
    <div class="wlf" id="wlF" role="group" aria-label="Ver las piezas de un patrón"></div><div class="ccs wlg" id="wlB"></div>
    <div class="pzf"><span class="note" id="wlN" style="margin:0"></span><span style="flex:1"></span><button class="btn ghost" id="wlMore">Mostrar más piezas</button></div></section>
  <h3 class="chap s12"><b>2</b>¿Qué conviene repetir y qué conviene repensar?</h3>
  <section class="tile s6" id="cu"><div class="hd"><div><div class="eyebrow" id="cuE"></div><h2 id="cuT"></h2></div></div><div id="cuB"></div></section>
  <section class="tile s6" id="cw"><div class="hd"><div><div class="eyebrow" id="cwE"></div><h2 id="cwT"></h2></div></div><div id="cwB"></div></section>
  <h3 class="chap s12"><b>3</b>¿Qué dice la data de cada decisión creativa?</h3>
  <div class="s12 dcp" id="dcP"><div class="pills" id="dcS" role="group" aria-label="Qué decisiones ver"><button data-v="p">La pieza</button><button data-v="t">El texto</button></div><span id="dcPn"></span></div>
  <div class="s12 dcg" id="dcB"></div>
  <div class="s12 note" id="dcN" style="margin:0"></div>
  <section class="tile s12 crm" id="crMo" hidden><div><h2 id="crMoT"></h2><p id="crMoS"></p></div><button class="btn" id="crMoB">Ver la guía con todo ${YEAR}</button></section>
  <h3 class="chap s12"><b>4</b>¿Qué combinación funciona mejor?</h3>
  ${axHTML()}
  <section class="tile s12" id="cx"><div class="hd"><div><div class="eyebrow">Explora por tu cuenta · cruza dos decisiones y mira dónde se juntan los mejores resultados</div><h2 id="cxT"></h2></div><div class="hdr cxs"><span>Cruzar</span><select id="cxA" aria-label="Primera decisión"></select><span>con</span><select id="cxB" aria-label="Segunda decisión"></select></div></div>
    <div class="scroll" style="max-height:none"><div class="hmx dvg" id="cxG"></div></div>
    <div class="legend"><span><i style="background:var(--accent)"></i>Arriba</span><span><i style="background:var(--mark);opacity:.45"></i>Debajo</span><span><i class="rk">1</i>Las tres mejores combinaciones</span><span><i class="hat"></i>Menos de ${MINN} publicaciones: todavía no se puede leer</span><span>Toca una celda para ver sus piezas</span></div>
    <div class="find" id="cxF"></div></section>
  <h3 class="chap s12"><b>5</b>¿Cuál es la receta de cada red y de cada objetivo?</h3>
  ${obHTML()}
  <div class="s12" id="rcB"></div>` + sigHTML(6) + dgHTML(7) + nubHTML(8) + cgHTML(9) + msHTML(10) + ttHTML(11) + caHTML(12) + copyHTML(13) + hypHTML(14);
  $('#wlS').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; wlLow = b.dataset.v === '1'; wlPat = null; wlN = 10; updCre(); });
  $('#wlF').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; wlPat = b.dataset.k || null; wlN = 10; updCre(); });
  $('#wlMore').addEventListener('click', () => { wlN = Math.min(30, wlN + 10); updCre(); });
  $('#wlB').addEventListener('click', e => { const c = e.target.closest('.cc'); if (c && ccHit(e)) openPost(P[+c.dataset.i], c); });
  wireCopy(); $('#dcS').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; crPart = b.dataset.v; updCre(); });
  seg($('#varSeg'), b => { S.vara = b.dataset.v; updCre(); });
  setCreScope = seg($('#creScope'), b => { creAll = b.dataset.v === '1'; updCre(); });
  $('#cxA').addEventListener('change', e => { crA = e.target.value; if (crB === crA) crB = CDEC.find(D => D.k !== crA).k; updCre(); });
  $('#cxB').addEventListener('change', e => { crB = e.target.value; if (crB === crA) crA = CDEC.find(D => !D.x && D.k !== crB).k; updCre(); });
}
/* Las piezas que respaldan una lectura de Creatividad: la ventana de contenidos, ordenada contra lo normal de su red y formato. Con def, se puede guardar como hipótesis */
function openEx(from, ttl, posts, key, note, def) { const l = posts.filter(o => o[key] != null); if (!l.length) return xpToast('Este grupo no tiene piezas medibles con los filtros elegidos'); const c = ttl.lastIndexOf(': '), acts = [];
  if (def) { const id = hypId({ key, a: def.a, b: def.b || null, flt: hypFltNames(), pa: S.pauta }), on = () => hypGet().some(h => h.id === id);
    acts.push([() => on() ? 'Quitar de la bitácora' : 'Guardar como hipótesis', () => { if (on()) { hypSet(hypGet().filter(h => h.id !== id)); xpToast('Quitada de la bitácora'); } else { const r = hypSave(def, key); xpToast(r < 0 ? 'No se pudo guardar: este grupo no tiene piezas medibles' : 'Guardada. El tablero la revisa solo con cada pieza nueva; está al final de Creatividad', r < 0); } updHyp(); }, 1]);
    acts.push([() => pbHas(def, key) ? 'Quitar la prueba' : 'Planear prueba', () => { const x = rdOf(l.map(o => o[key]), 'px' + id); pbToggle(def, key, { med: x.med, n: x.n }); }, 1]); }
  qpSet(from, { n: c > 0 ? ttl.slice(0, c) : ttl, main: c > 0 ? ttl.slice(c + 2) : `${fmt(l.length)} publicaciones`, say: note, ey: `Las piezas detrás de esta lectura · ${key === 'ix' ? 'interacción (ER básico)' : 'retención (VTR)'} · ${creBase() ? `${YEAR - 1} y ${YEAR}` : creAll || S.pt === 'y' ? 'todo ' + YEAR : capT(creRange())}`, l, m: key === 'ix' ? 'er' : 'vtr', ix: key, acts }); }

function updCre(sync) { lzRun(updCreG, sync); }
/* Por tramos y en el orden de la página (ver «Armado por partes») */
function* updCreG() {
  /* «Todo el año» es una elección de esta sección: si cambia el periodo en el centro de control, manda el centro de control */
  { const sg = S.pt + '|' + S.end + '|' + S.mons.join('.'); if (crePer !== sg) { if (crePer != null) creAll = false; crePer = sg; } }
  const key = creKey(), noun = creNoun(), list = creList(), r = creRange(), raw = creRaw(), has = list.filter(o => o[key] != null), vs = creVs(list, key), K = vs.k;
  const sc = $('#creScope'), sb = $$('button', sc); sc.hidden = S.pt === 'y' || creBase(); if (S.pt !== 'y') { sb[0].textContent = 'Todo ' + YEAR; sb[1].textContent = S.pt === 'w' ? 'Semana ' + S.end : capT(range()); setCreScope(creAll ? '1' : '0'); }
  const where = creBase() ? `${YEAR - 1} y lo que va de ${YEAR}` : creAll || S.pt === 'y' ? 'todo ' + YEAR : S.pt === 'w' ? 'la semana ' + S.end : rangeTxt(r), nf = Object.keys(S.flt).length;
  /* La nube a la vista no espera su turno: quien cambia el periodo mirándola la ve cambiar primero, y lo demás se arma después */
  const nub = () => updNube({ list: list.filter(o => o.copy), all: list, /* para «El año»: toda la base con los filtros puestos, sin el periodo. El 1 y 2 de enero de la semana 53 son del año que sigue: si entraran, los 12 meses empezarían en febrero y se perdería enero */ yr: () => P.filter(o => !o.ny && o.f !== STORIES && o.copy && passF(o) && passA(o)), full: creAll || creBase() || S.pt === 'y', key, noun, where, sig: JSON.stringify([r, r.ms || 0, S.flt, S.pauta]) });
  if (nubVis()) { nub(); yield; }
  { const cb = $('#crBase'); cb.hidden = !creThin(); if (creThin()) { cb.innerHTML = creBase() ? `<div><b>${YEAR} apenas empieza: por ahora la guía también usa ${YEAR - 1}</b>${YEAR} lleva ${fmt(creN())} ${creN() === 1 ? `publicación${paA('a')} medible` : `publicaciones${paA()} medibles`}. Para no dejarte sin guía, estas lecturas suman todo ${YEAR - 1}; al llegar a ${CRE_MIN} la guía pasa sola a usar solo ${YEAR}.</div><button class="btn ghost" id="crBaseT">Ver solo ${YEAR}</button>` : `<div><b>Viendo solo ${YEAR}</b>Con ${fmt(creN())} ${creN() === 1 ? `publicación${paA('a')} medible` : `publicaciones${paA()} medibles`} todavía hay poco que leer.</div><button class="btn ghost" id="crBaseT">Sumar ${YEAR - 1} como base</button>`; $('#crBaseT').onclick = () => { creBaseOff = !creBaseOff; updCre(); }; } }
  $('#crEy').textContent = `Guía creativa · ${where}${nf ? ' · con los filtros elegidos' : ''} · ${fmt(has.length)} publicaciones${paA()} con ${raw[1]}`;
  { const el = $('#crRel'), nm = Object.keys(S.flt).length || creAll || S.pt === 'y' ? 'Esta selección' : S.pt === 'w' ? 'La semana ' + S.end : capT(r); el.hidden = !vs.on; if (vs.on) setH(el, `<div><b>${nm} va ${eff(vs.b).slice(1)} ${vs.b < 1 ? 'debajo' : 'arriba'} de lo normal en ${noun}</b>Para que la guía ayude a elegir, aquí cada opción se compara contra ${vs.t}: así se ve qué funcionó mejor dentro de lo que se publicó.</div>`); }
  const say = (D, v) => valName(D, v), ex = (el, row) => openEx(el, `${say(row.D, row.v)}: ${eff(row.x.med)} de ${noun} contra ${vs.t}`, row.posts, key, `Este grupo tiene ${fmt(row.x.n)} publicaciones; cada una se mide contra lo normal de su red y formato${vs.on ? `, y el grupo contra ${vs.t}` : ''} (${lvlTxt(row.x)}). Mira las piezas antes de volverlo regla: puede haber una campaña o un tema detrás.`, { a: [row.D.k, String(row.name)], ttl: say(row.D, row.v) });
  /* La primera vez cada decisión se calcula de cero: una por tramo; ya calculadas salen todas en el mismo cuadro */
  const decs = []; for (const D of CDEC.filter(D => !D.x)) { decs.push(decide(D, list, K)); yield; }
  const live = decs.filter(d => d.ok.length >= 2), all = live.flatMap(d => d.ok);
  const ups = all.filter(x => x.x.clear && x.x.med > 1).sort((a, b) => (b.x.lvl - a.x.lvl) || b.x.med - a.x.med), dns = all.filter(x => x.x.clear && x.x.med < 1).sort((a, b) => (b.x.lvl - a.x.lvl) || a.x.med - b.x.med);
  /* Titular y tres hallazgos generales */
  const empty = has.length < MINN; const scoped = !creAll && S.pt !== 'y' && !creBase(), thinMsg = `${S.pt === 'w' ? 'La semana ' + S.end : capT(range())} tiene ${fmt(has.length)} ${has.length === 1 ? 'publicación' + paA('a') : 'publicaciones' + paA()} con ${raw[1]}: son pocas para leer patrones. Cambia a «Todo ${YEAR}» para ver la guía completa`;
  head($('#crT'), empty ? (scoped ? thinMsg : `Aún no hay suficientes publicaciones${paA()} con ${raw[1]} para leer patrones`) : ups.length || dns.length ? `${ups.length + dns.length} ${ups.length + dns.length === 1 ? 'patrón claro' : 'patrones claros'} en ${noun}: ${ups.length} para repetir y ${dns.length} para repensar` : scoped && has.length < CRE_MIN ? thinMsg : `Ninguna decisión se separa de ${vs.t} en ${noun}: la data todavía no marca diferencias`);
  const firm = live.map(d => { const f = d.by.filter(x => x.x.n >= 20); return { D: d.D, best: f[0], worst: f[f.length - 1], spread: f.length > 1 ? f[0].x.med - f[f.length - 1].x.med : 0 }; }), heavy = firm.sort((a, b) => b.spread - a.spread)[0], safe = ups[0], twice = has.filter(o => o[key] >= 2), half = has.filter(o => o[key] <= .5);
  const ins = [];
  if (heavy && heavy.spread > 0) ins.push({ k: 'h', t: 'La decisión que más pesa', b: heavy.D.n, p: `Entre su mejor y su peor opción hay ${Math.round(heavy.spread * 100)} puntos de diferencia en ${noun}. Mejor: ${esc(String(heavy.best.name))}. Más baja: ${esc(String(heavy.worst.name))}.`, a: 'Ver esta decisión', f: el => { lzFlush(); /* las decisiones del copy y las de la pieza viven en pestañas distintas: primero se abre la suya */ const want = heavy.D.cp ? 't' : 'p'; if (crPart !== want) { const sw = $(`#dcS button[data-v="${want}"]`); sw && sw.click(); lzFlush(); } const t = document.getElementById('dc-' + heavy.D.k); t && t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); } });
  if (safe) ins.push({ k: 'up', t: 'La apuesta más segura', b: say(safe.D, safe.v), p: `Rinde ${eff(safe.x.med)} en ${noun} contra ${vs.t}, con ${fmt(safe.x.n)} publicaciones que lo respaldan.`, a: 'Ver las piezas', f: el => ex(el, safe) });
  if (has.length >= MINN) { ins.push({ k: 'x', t: 'Los grandes éxitos son pocos', b: twice.length ? `${fmt(twice.length)} de ${fmt(has.length)} publicaciones ${twice.length === 1 ? 'logra' : 'logran'} el doble de lo normal` : 'Ninguna publicación llega al doble de lo normal', p: `Se comparan con lo normal de su red y formato. ${half.length ? `Del otro lado, ${fmt(half.length)} ${half.length === 1 ? 'se queda' : 'se quedan'} en la mitad o menos.` : 'Ninguna se queda en la mitad o menos.'} Estudiar esos extremos enseña más que el promedio.`, a: twice.length ? 'Ver las que duplican' : '', f: el => openEx(el, `Las ${fmt(twice.length)} publicaciones que logran el doble de lo normal`, twice, key, 'Son las piezas que rindieron al menos el doble de lo que normalmente logra una publicación de su misma red y formato.') }); }
  $('#crI').innerHTML = ins.map((x, i) => `<button class="ins ${x.k}" data-k="${i}"><span>${x.t}</span><b>${esc(x.b)}</b><p>${x.p}</p>${x.a ? `<em>${x.a} →</em>` : ''}</button>`).join(''); $('#crI').hidden = !ins.length;
  $$('#crI .ins').forEach(b => b.addEventListener('click', () => ins[+b.dataset.k].f(b)));
  yield 'wl';
  updWall(list, key, ups, dns, where);
  yield 'cu';
  /* Reglas: qué repetir y qué repensar */
  const near = up => empty ? [] : all.filter(x => !x.x.clear && (up ? x.x.med > 1.04 : x.x.med < .96)).sort((a, b) => up ? b.x.med - a.x.med : a.x.med - b.x.med).slice(0, 4);
  const fill = (id, arr, up) => { const el = $('#' + id + 'B'), ap = arr.length ? [] : near(up), show = arr.length ? arr.slice(0, 6) : ap; el.classList.toggle('apx', !!ap.length);
    el.innerHTML = (ap.length ? `<div class="note" style="margin:0 0 6px">${up ? 'Esto es lo que más se acerca, pero con estas piezas todavía puede ser casualidad.' : 'Esto es lo que más abajo queda, pero con estas piezas todavía puede ser casualidad.'}</div>` : '') + show.map((x, i) => evRow(x, i, up, key, K)).join('') || `<div class="empty"><b>${empty ? 'Sin lectura todavía' : up ? 'Nada destaca hacia arriba todavía' : 'Nada queda claramente debajo'}</b>${empty ? 'Hacen falta al menos 8 publicaciones' + paA() + '.' : 'Las diferencias que hay caben dentro de lo normal. Con más publicaciones se irán aclarando.'}</div>`;
    evWire(el, show, ex); };
  $('#cuE').textContent = `Haz más de esto · rinde arriba de ${vs.t}`; $('#cwE').textContent = `Piénsalo dos veces · rinde debajo de ${vs.t}`;
  fill('cu', ups, 1);
  yield 'cw';
  fill('cw', dns, 0);
  head($('#cuT'), ups.length ? `${say(ups[0].D, ups[0].v)} es lo que más ayuda: ${eff(ups[0].x.med)} de ${noun}` : 'Todavía no hay una opción que gane con claridad');
  head($('#cwT'), dns.length ? `${say(dns[0].D, dns[0].v)} es lo que más resta: ${eff(dns[0].x.med)} de ${noun}` : 'Ninguna opción queda claramente debajo');
  yield 'dcB';
  /* Decisión por decisión: barras contra lo normal, cada renglón dice su estado */
  const clearD = d => d.ok.some(x => x.x.clear) ? 1 : 0; live.sort((a, b) => clearD(b) - clearD(a));
  const liveT = live.filter(d => d.D.cp), liveP = live.filter(d => !d.D.cp); if (!liveT.length) crPart = 'p'; $('#dcP').hidden = !liveT.length; $$('#dcS button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === crPart));
  $('#dcPn').textContent = crPart === 't' ? `${liveT.length} decisiones del copy, leídas del texto de cada publicación` : `${liveP.length} decisiones de la pieza: formato, duración, día, contenido y etiquetas`;
  const dcs = (crPart === 't' ? liveT : liveP).map(d => { let rows = d.D.ord ? [...d.ok].sort((a, b) => a.v - b.v) : d.by; const cut = rows.length > 7; if (cut) rows = d.by.slice(0, 4).concat(d.by.slice(-3));
    const scl = Math.max(.2, ...rows.map(x => Math.abs(x.x.med - 1))) * 1.05, b = d.by.find(x => x.x.clear && x.x.med > 1), w = [...d.by].reverse().find(x => x.x.clear && x.x.med < 1), ttl = b ? `${say(d.D, b.v)} ${b === d.best ? `es lo que más ${noun} logra` : 'queda arriba con claridad'}: ${raw[1]} ${eff(b.x.med)} contra ${vs.t}` : w ? `${say(d.D, w.v)} queda debajo de ${vs.t}: ${raw[1]} ${eff(w.x.med)}` : `Ninguna opción se separa con claridad de ${vs.t}`;
    return `<section class="tile dct" id="dc-${d.D.k}"><div class="hd"><div><div class="eyebrow">${esc(d.D.n)} · ${esc(d.D.q)}</div><h2>${esc(ttl)}</h2></div></div><div>${rows.map(x => { const dl = x.x.med - 1, wd = Math.min(50, Math.abs(dl) / scl * 50); return `<button class="dv" data-d="${d.D.k}" data-v="${x.v}"><div>${esc(String(x.name))}<small>${fmt(x.x.n)} publicaciones</small></div><div class="axis"><i class="${dl >= 0 ? 'up' : 'down'}${x.x.clear ? '' : ' weak'}${x.x.clear && x.x.lvl === 1 ? ' sig' : ''}" data-w="${wd.toFixed(1)}"></i></div><b>${eff(x.x.med)}<small>${lvlTxt(x.x)}</small></b></button>`; }).join('')}</div>
      ${cut ? `<div class="note" style="margin:0">Se muestran las 4 opciones más altas y las 3 más bajas de ${d.ok.length}.</div>` : ''}${d.weak.length ? `<div class="note" style="margin:0">Con menos de ${MINN} publicaciones, todavía sin lectura: ${d.weak.slice(0, 6).map(x => `${esc(String(x.name))} (${x.x.n})`).join(', ')}${d.weak.length > 6 ? ` y ${d.weak.length - 6} más` : ''}.</div>` : ''}</section>`; });
  /* Dos columnas que se llenan parejo: cada tarjeta entra en la que va más corta, así no quedan huecos entre tarjetas de distinto alto */
  { const cols = ['', ''], hh = [0, 0]; dcs.forEach((s, i) => { const d = (crPart === 't' ? liveT : liveP)[i], c = hh[1] < hh[0] ? 1 : 0; cols[c] += s; hh[c] += 2.4 + Math.min(7, d.ok.length) + (d.weak.length ? .7 : 0); });
    $('#dcB').classList.toggle('one', dcs.length === 1); $('#dcB').innerHTML = dcs.length ? cols.map(c => `<div class="dcl">${c}</div>`).join('') : `<div class="empty" style="grid-column:1/-1"><b>Sin lectura todavía</b>Ninguna decisión junta dos opciones con al menos ${MINN} publicaciones${paA()} en ${where}.</div>`; }
  $$('#dcB .dv').forEach(b => b.addEventListener('click', () => { const d = decs.find(q => q.D.k === b.dataset.d), x = d.rows.find(q => q.v === +b.dataset.v); ex(b, x); }));
  $$('#dcB .axis i').forEach((i, k) => spring(kobj('dc' + k), +i.dataset.w, v => i.style.width = Math.max(0, v) + '%', { from: 0, delay: T.chart + (k % 8) * 40 }));
  const off = decs.filter(d => !d.D.cp && d.ok.length < 2 && d.rows.length).map(d => d.D.n), next = LABELS.filter(L => !L.real).map(L => L.k);
  $('#dcN').innerHTML = [`Cómo leer las barras: la línea del centro es ${vs.on ? vs.t : 'lo normal de cada red y formato'}. A la derecha rinde más; a la izquierda, menos. Con rayas, es una primera señal; en lila claro, la diferencia todavía puede ser casualidad.`, off.length ? `Aún sin publicaciones suficientes para leer: ${off.join(', ')}.` : '', next.length ? `Esta guía crece sola: en cuanto la base registre ${next.length === 1 ? 'la decisión' : 'las decisiones'} de ${hsAnd(next)}, aparecen aquí con su lectura.` : ''].filter(Boolean).join(' ');
  yield 'ax'; for (const _ of axScanG(has, K)) yield 'ax'; updAx(has, K, key, where);
  yield 'gp'; updGp(has, K, key, where);
  yield 'cx';
  /* Cruce de dos decisiones */
  { const opts = CDEC.filter(D => D.x || decs.find(d => d.D === D).rows.length); if (!opts.find(D => D.k === crA && !D.x)) crA = (opts.find(D => !D.x) || opts[0] || {}).k; if (!opts.find(D => D.k === crB) || crB === crA) crB = (opts.find(D => D.k === 'p' && D.k !== crA) || opts.find(D => D.k !== crA) || {}).k;
    const fillS = (el, cur, skipX) => { el.innerHTML = opts.filter(D => !(skipX && D.x)).map(D => `<option value="${D.k}">${D.n}</option>`).join(''); el.value = cur; }; fillS($('#cxA'), crA, 1); fillS($('#cxB'), crB, 0);
    const A = cdec(crA), B = cdec(crB), cell = {}; if (A && B) has.forEach(o => { const a = A.get(o), b = B.get(o); if (a == null || b == null || a < 0 || b < 0 || noVal(A.vals[a]) || noVal(B.vals[b])) return; (cell[a + '|' + b] ||= []).push(o); });
    const cntA = {}, cntB = {}; Object.keys(cell).forEach(k => { const [a, b] = k.split('|'); cntA[a] = (cntA[a] || 0) + cell[k].length; cntB[b] = (cntB[b] || 0) + cell[k].length; });
    const pick = (D, cnt) => { let v = Object.keys(cnt).map(Number).sort((x, y) => cnt[y] - cnt[x]).slice(0, 7); return D.ord || D.k === 'p' ? v.sort((x, y) => x - y) : v; }, as = A ? pick(A, cntA) : [], bs = B ? pick(B, cntB) : [];
    const val = {}, okc = []; as.forEach(a => bs.forEach(b => { const c = cell[a + '|' + b]; if (!c) return; const m = median(c.map(o => o[K])); val[a + '|' + b] = m; if (c.length >= MINN) okc.push({ k: a + '|' + b, a, b, m, n: c.length }); }));
    okc.sort((x, y) => y.m - x.m); const rank = {}; okc.slice(0, 3).forEach((x, i) => { if (x.m > 1) rank[x.k] = i + 1; }); const mxU = Math.max(.2, ...okc.map(x => x.m - 1)), mxD = Math.max(.2, ...okc.map(x => 1 - x.m));
    const g = $('#cxG'); g.style.gridTemplateColumns = `minmax(110px,1.2fr) repeat(${bs.length || 1},minmax(78px,1fr))`;
    g.innerHTML = !okc.length ? `<div class="empty" style="grid-column:1/-1"><b>Este cruce aún no se puede leer</b>Ninguna combinación de ${A ? lcm(A.n) : ''} con ${B ? lcm(B.n) : ''} junta ${MINN} publicaciones. Prueba otro cruce o lee todo el año.</div>` : '<span></span>' + bs.map(b => `<span class="hc">${B.k === 'p' ? `${pIc(b)}` : ''}${esc(String(B.vals[b]))}</span>`).join('') + as.map(a => `<span class="hr">${esc(String(A.vals[a]))}</span>` + bs.map(b => { const k = a + '|' + b, c = cell[k]; if (!c) return '<i class="e"></i>'; const m = val[k], weak = c.length < MINN, up = m >= 1, t = weak ? 0 : up ? Math.min(1, (m - 1) / mxU) : Math.min(1, (1 - m) / mxD), op = up ? .1 + .9 * Math.pow(t, .8) : .08 + .34 * t, rk = rank[k];
      return `<button class="${weak ? 'w' : up ? (op > .5 ? op > .62 ? 'd dd' : 'dd' : '') : 'n'}${rk ? ' top t' + rk : ''}" data-k="${k}" style="${weak ? '' : `--t:${op.toFixed(3)}`}">${rk ? `<em aria-label="Lugar ${rk}">${rk}</em>` : ''}<b>${eff(m)}</b><small>${fmt(c.length)} pub.</small></button>`; }).join('')).join('');
    $$('button', g).forEach(b => { const [a, bb] = b.dataset.k.split('|').map(Number), c = cell[b.dataset.k], nm = pairName(A, a, B, bb); b.addEventListener('pointerenter', () => { const q = b.getBoundingClientRect(); tip(`<b>${esc(nm)}</b><small>${eff(val[b.dataset.k])} de ${noun} contra ${vs.t} · ${fmt(c.length)} publicaciones${c.length < MINN ? ' · pocos datos' : ''}</small>`, q.left + q.width / 2, q.top); }); b.addEventListener('pointerleave', untip);
      b.addEventListener('click', () => { untip(); openEx(b, `${nm}: ${eff(val[b.dataset.k])} de ${noun} contra ${vs.t}`, c, key, `Son las ${fmt(c.length)} publicaciones que cumplen las dos condiciones.${c.length < MINN ? ' Son pocas: tómalo como pista, no como regla.' : ''}`, { a: [A.k, String(A.vals[a])], b: [B.k, String(B.vals[bb])], ttl: nm }); }); });
    const bst = okc[0], wst = okc[okc.length - 1];
    head($('#cxT'), !A || !B ? 'Sin decisiones para cruzar todavía' : !okc.length ? `${A.n} con ${lcm(B.n)}: aún sin publicaciones suficientes` : bst.m > 1 ? `La mejor combinación: ${pairName(A, bst.a, B, bst.b)}, ${eff(bst.m)} de ${noun}` : `Ninguna combinación de ${lcm(A.n)} con ${lcm(B.n)} supera ${vs.t}`);
    find('cx', okc.length > 1 ? `La más baja: ${pairName(A, wst.a, B, wst.b)}, ${eff(wst.m)}` : '', okc.length > 1 ? `Con ${fmt(wst.n)} publicaciones. Entre la mejor y la más baja hay ${Math.round((bst.m - wst.m) * 100)} puntos: ${bst.m - wst.m >= .5 ? 'aquí la combinación sí cambia el resultado.' : 'la combinación mueve poco el resultado.'}` : ''); }
  yield 'ob'; updOb(has, K, key, where);
  yield 'rcB';
  /* Receta por red: una fila por red y una columna por decisión. Las columnas en las que ninguna red tiene lectura no se dibujan: se dicen abajo en una línea */
  { const nets = PL.map((n, p) => p).filter(p => has.filter(o => o.p === p).length >= MINN), RC = [['dur', 'Duración'], ['wd', 'Día'], ['t', 'Contenido'], ['cpopen', 'Apertura del copy'], ['cplen', 'Largo del copy']];
    const recs = nets.map(p => { const l = has.filter(o => o.p === p), g = {}; l.forEach(o => { if (o[raw[0]] != null) (g[o.f] ||= []).push(o); });
      const fs = Object.keys(g).filter(f => g[f].length >= MINN).map(f => ({ f: +f, m: median(g[f].map(o => o[raw[0]])), posts: g[f] })).sort((a, b) => b.m - a.m), wc = l.filter(o => cpOf(o)).length >= MINN;
      const lines = [fs.length ? { b: FM[fs[0].f], e: `${raw[1]} típico ${pct(fs[0].m, 1)}`, ok: 1, posts: fs[0].posts, t: `${FM[fs[0].f]} en ${PL[p]}` } : null].concat(RC.map(([k]) => { if (/^cp/.test(k) && !wc) return null; const D = cdec(k), d = decide(D, l, K, 'p' + p), b = d.ok.length > 1 ? d.best : null; return b && b.x.med > 1 ? { b: String(b.name), e: eff(b.x.med), ok: b.x.clear, posts: b.posts, t: `${valName(D, b.v)} en ${PL[p]}`, x: b.x } : null; }));
      return { p, n: l.length, lines }; });
    const heads = ['Formato', ...RC.map(x => x[1])], cols = heads.map((n, j) => j).filter(j => recs.some(R => R.lines[j])), off = heads.filter((n, j) => !cols.includes(j)), can = !creAll && S.pt !== 'y' && !creBase();
    $('#rcB').innerHTML = recs.length ? `<section class="tile s12 rct" id="rc" style="--c:${cols.length}"><div class="hd"><div><div class="eyebrow">Lo que mejor le funciona a cada red · ${where}${Object.keys(S.flt).length ? ' · con los filtros elegidos' : ''}</div><h2 id="rcT"></h2></div></div>
      <div class="rch"><span>Red</span>${cols.map(j => `<span>${heads[j]}</span>`).join('')}</div>${recs.map((R, i) => `<div class="rcr"><div class="rcn"><b>${pIc(R.p)}${PL[R.p]}</b><small>${fmt(R.n)} publicaciones</small></div>${cols.map(j => { const x = R.lines[j]; return x ? `<button class="rcc${x.ok ? '' : ' wk'}" data-k="${i}|${j}"><span>${heads[j]}</span><b>${esc(x.b)}</b><em>${x.e}${x.ok ? '' : ' · por confirmar'}</em></button>` : `<div class="rcc no"><span>${heads[j]}</span><i aria-label="Sin lectura todavía">—</i></div>`; }).join('')}</div>`).join('')}
      <div class="rcf"><span>${off.length ? `Todavía sin lectura en ${where}: ${off.join(', ').toLowerCase()}. ` : ''}La raya es una decisión que en esa red aún no junta publicaciones o no marca una opción mejor.</span>${can && (off.length || cols.length < 4) ? `<button class="lnk" id="rcY">Ver la receta con todo ${YEAR}</button>` : ''}</div></section>` : `<div class="empty" style="grid-column:1/-1"><b>Sin recetas todavía</b>Ninguna red junta ${MINN} publicaciones${paA()} con ${raw[1]} en ${where}.</div>`;
    if (recs.length) { const sure = recs.flatMap(R => R.lines.filter((x, j) => x && j && x.ok).map(x => ({ R, x }))).sort((a, b) => b.x.x.lvl - a.x.x.lvl || b.x.x.med - a.x.x.med)[0]; head($('#rcT'), sure ? `Lo más claro: ${sure.x.t}, ${sure.x.e} de ${noun} contra ${vs.t}` : `${recs.length} ${recs.length === 1 ? 'red con lectura' : 'redes con lectura'}: por ahora la señal más firme es el formato`); }
    const y = $('#rcY'); y && y.addEventListener('click', () => { creAll = true; updCre(); });
    $$('#rcB .rcc[data-k]').forEach(b => b.addEventListener('click', () => { const [i, j] = b.dataset.k.split('|').map(Number), x = recs[i].lines[j]; openEx(b, `${x.t}: ${x.e}${x.x ? ` de ${noun} contra ${vs.t}` : ''}`, x.posts, key, x.x ? `Dentro de ${PL[recs[i].p]}, este grupo tiene ${fmt(x.x.n)} publicaciones (${lvlTxt(x.x)}).` : `Es el formato con el ${raw[1]} típico más alto dentro de ${PL[recs[i].p]}.`); })); }
  yield 'sgE'; updSig(list, key, where, K);
  yield 'dg'; for (const _ of axScanG(dgList(key), key, 'dg')) yield 'dg'; updDg(key);
  yield 'nu'; nub();
  yield 'cg'; updCg({ list: creList(), where });
  yield 'ms'; updMs({ list: creList(), where });
  yield 'tt'; updTt({ list: creList(), where, yr: creRange().y ? null : pool(yrR(), o => o.f !== STORIES) });
  yield 'ca'; updCa({ list: creList(), where, yr: creRange().y ? null : pool(yrR(), o => o.f !== STORIES) });
  yield 'ks'; updCopy({ key, noun, raw, where });
  yield 'pb'; updPb();
  yield 'hy'; updHyp();
  /* Una semana o un mes con pocas piezas alcanza para ver qué rindió, no para leer patrones: los capítulos que saldrían vacíos se guardan y una sola tarjeta dice cuáles son y cómo verlos. Los números de capítulo se recorren */
  { const hd = id => { let e = $('#' + id); while (e && !e.matches('h3.chap')) e = e.previousElementSibling; return e; }, no = [], H = cpHist(key), can = scoped && !creThin();
    const put = (id, els, bare, name) => { const off = can && bare; hd(id).hidden = off; els.forEach(x => { $('#' + x).classList.toggle('crOff', off); }); off && no.push(name); };
    put('cx', ['ax', 'gp', 'cx'], !!$('#cxG .empty') && !$('#axB .axc'), 'combinaciones'); put('rcB', ['ob', 'rcB'], !$('#rc'), 'receta por red y por objetivo'); put('sgE', ['sgE'], !$('#sgE').hidden, 'intención y contexto cultural'); /* la nube no se guarda: con pocos copys, o sin ninguno, ella misma lo dice */ put('ks', ['ks', 'kl'], !H.nets.length, 'estudio de copy');
    $('#crMo').hidden = !no.length; if (no.length) { $('#crMoT').textContent = `${S.pt === 'w' ? 'La semana ' + S.end : capT(range())} alcanza para ver qué piezas rindieron, no para leer todos los patrones`; $('#crMoS').textContent = `Con ${fmt(has.length)} ${has.length === 1 ? 'publicación medible' : 'publicaciones medibles'} todavía no se puede leer esta parte de la guía: ${no.join(', ')}. Con el año completo sí.`; $('#crMoB').onclick = () => { creAll = true; updCre(); scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); }; }
    let n = 0; $$('h3.chap', main).forEach(x => { if (!x.hidden) $('b', x).textContent = ++n; }); }
}
/* ---- Lo que dijo la gente (conversa.js): el capítulo de Creatividad y el aviso de quejas de Hoy. Si en la selección no hay conversaciones leídas, no aparecen ---- */
const cgHTML = n => `
  <h3 class="chap s12" id="cgH" hidden><b>${n}</b>¿De qué habló la gente en estos contenidos?</h3>
  <section class="tile s12" id="cg" hidden><div class="hd"><div><div class="eyebrow" id="cgEy"></div><h2 id="cgT"></h2></div><div class="hdr"></div></div><div id="cgB"></div></section>`;
let cgCtx = null, qjCtx = null; const convErr = () => xpToast('No pude abrir los comentarios. Inténtalo otra vez.', 1);
function updCg(c) { cgCtx = c; const pinta = () => { const b = $('#cgB'); if (!b || cgCtx !== c) return; const on = CONV.cruce(b, c), was = !$('#cg').hidden; $('#cgH').hidden = $('#cg').hidden = !on; if (on !== was && !LZ) { let n = 0; $$('h3.chap', main).forEach(x => { if (!x.hidden) $('b', x).textContent = ++n; }); side(); } };
  window.CONV && CONV.M ? pinta() : convLd().then(M => M && pinta()).catch(() => {}); }
/* ---- El copy, los comentarios y el resultado, juntos (mensaje.js). Aparece cuando hay comentarios guardados y la persona puede leerlos ---- */
const msHTML = n => `
  <h3 class="chap s12" id="msH" hidden><b>${n}</b>¿Llegó lo que quisimos decir?</h3>
  <section class="tile s12" id="ms" hidden><div class="hd"><div><div class="eyebrow" id="msE"></div><h2 id="msT"></h2></div><div class="hdr"></div></div><div id="msB"></div></section>`;
let msCtx = null, msLd0 = null; const msLd = () => msLd0 || (msLd0 = smxLoad(['mensaje.js', 'investiga.js'].filter(f => !(f[0] === 'm' ? window.MENS : window.CASO))).then(() => MENS.lee()).then(M => { if (!M) msLd0 = null; return M; }, e => { msLd0 = null; throw e; }));
function updMs(c) { msCtx = c; const pinta = () => { const b = $('#msB'); if (!b || msCtx !== c) return; const was = !$('#ms').hidden, on = MENS.pinta(b, { ...c, eye: $('#msE'), tit: $('#msT') }); $('#msH').hidden = $('#ms').hidden = !on; if (on !== was && !LZ) { let n = 0; $$('h3.chap', main).forEach(x => { if (!x.hidden) $('b', x).textContent = ++n; }); side(); } };
  window.MENS && MENS.M ? pinta() : restRun(() => msLd().then(M => M && pinta()).catch(() => {})); }
/* ---- El mapa de la conversación (territorios.js) ---- */
const ttHTML = n => `
  <h3 class="chap s12" id="ttH" hidden><b>${n}</b>¿Qué contenidos se parecen por lo que provocaron?</h3>
  <section class="tile s12" id="tt" hidden><div class="hd"><div><div class="eyebrow" id="ttE"></div><h2 id="ttT"></h2></div><div class="hdr"></div></div><div id="ttB"></div></section>`;
let ttCtx = null, ttP = null; const ttLd = () => ttP || (ttP = msLd().then(M => M && smxLoad(['piezas.js', 'territorios.js'].filter(f => !(f[0] === 'p' ? window.EMAJ : window.TERR))).then(() => M)).then(M => { if (!M) ttP = null; return M; }, e => { ttP = null; throw e; }));
function updTt(c) { ttCtx = c; const pinta = () => { const b = $('#ttB'); if (!b || ttCtx !== c) return; const was = !$('#tt').hidden; $('#ttH').hidden = $('#tt').hidden = false; const on = TERR.pinta(b, { ...c, eye: $('#ttE'), tit: $('#ttT') }); $('#ttH').hidden = $('#tt').hidden = !on; if (on !== was && !LZ) { let n = 0; $$('h3.chap', main).forEach(x => { if (!x.hidden) $('b', x).textContent = ++n; }); side(); } };
  window.TERR && MENS.M ? pinta() : restRun(() => ttLd().then(M => M && pinta()).catch(() => {})); }
/* ---- EMA investigadora (investiga.js): un caso en Hoy y los que encontró en Creatividad ---- */
const caHTML = n => `
  <h3 class="chap s12" id="caH" hidden><b>${n}</b>¿Qué se salió de lo normal, y por qué?</h3>
  <section class="tile s12" id="ca" hidden><div class="hd"><div><div class="eyebrow" id="caE"></div><h2 id="caT"></h2></div><div class="hdr"></div></div><div id="caB"></div></section>`;
let caCtx = null, caHoy = null;
function updCa(c) { caCtx = c; const pinta = () => { const b = $('#caB'); if (!b || caCtx !== c) return; const was = !$('#ca').hidden, on = CASO.pinta(b, { ...c, eye: $('#caE'), tit: $('#caT') }); $('#caH').hidden = $('#ca').hidden = !on; if (on !== was && !LZ) { let n = 0; $$('h3.chap', main).forEach(x => { if (!x.hidden) $('b', x).textContent = ++n; }); side(); } };
  window.CASO && MENS.M ? pinta() : restRun(() => msLd().then(M => M && pinta()).catch(() => {})); }
function updInv(c) { caHoy = c; restRun(() => msLd().then(M => { const b = $('#inv'); M && b && caHoy === c && CASO.hoy(b, c); }).catch(() => {})); }
function updQj(list, r) { const c = qjCtx = {}, pinta = () => { const b = $('#qj'); if (!b || qjCtx !== c) return; const t = CONV.hoy(list, S.pt === 'w' ? `en la semana ${S.end}` : S.pt === 'y' ? `en ${YEAR}` : `en ${rangeTxt(r)}`); b.hidden = !t; if (!t || !setH(b, t) || b._co) return; b._co = 1;
    b.addEventListener('click', e => { const o = P[+$('.coJc', b).dataset.i], k = e.target.closest('[data-co]'); if (k && k.dataset.co === 'quejas') { k.disabled = true; return void CONV.escena(o, 1).catch(convErr).finally(() => { k.disabled = false; }); } if (k || e.target.closest('.coJc') && ccHit(e)) openPost(o, k || $('.coJc', b)); }); };
  window.CONV && CONV.M ? pinta() : restRun(() => convLd().then(M => M && pinta()).catch(() => {})); }
/* ---- Control ---- */
function buildCtl() { main.className = 'grid'; main.innerHTML = `
  <h3 class="chap s12"><b>1</b>¿La captura está limpia y completa?</h3>
  <section class="tile s12" id="q1">${tileHd('Corrige primero · avisos de captura del periodo', 'q1')}<div class="clnG" id="q1C" hidden></div><div class="scroll" id="q1S" style="max-height:none"><table class="tbl fixt" id="q1B"></table></div></section>
  <section class="tile s12" id="q2">${tileHd('Publicaciones por red y semana', 'q2')}<div id="q2B"></div><div class="note">Cada celda es una semana. Vacía: sin publicaciones registradas.</div></section>
  ${lbTile()}
  <h3 class="chap s12"><b>2</b>¿Qué resultados conviene verificar antes de reportar?</h3>
  <section class="tile s12" id="q3">${tileHd('Resultados fuera de lo común · cada publicación contra lo normal de su red y formato', 'q3')}<div id="q3B"></div></section>
  <section class="tile s12" id="q4">${tileHd('Cómo se calcula', 'q4')}<div class="gloG">${Object.keys(GLOS).map(k => `<div class="read"><b>${k}</b><small>${GLOS[k]}</small></div>`).join('')}</div></section>`; }
function updCtl(sync) { lzRun(updCtlG, sync); }
function* updCtlG() { const r = range(), l = pool(r), links = {}; l.forEach(o => { if (o.link) links[o.link] = (links[o.link] || 0) + 1; });
  const Q = [['Alcance vacío o en cero', o => !o.reach, 'e', 'Sin alcance no se puede calcular el ER del post y baja el total de la red.', 'Alcance'], ['Con VTR pero sin duración', o => o.vtr != null && !o.dur, 'e', 'Sin duración el video no entra a la meta de VTR de 0 a 30 s.', 'Duración (seg)'], ['Enlace repetido', o => o.link && links[o.link] > 1, 'e', 'Puede ser la misma publicación capturada dos veces: duplica alcance e interacciones.', 'Link'],
    ['VTR mayor a 100%', o => o.vtr > 100, 'a', 'Es posible en videos cortos que se repiten, pero también es señal de un dato mal copiado.', 'VTR % o Views'], ['Sin ER básico (no Stories)', o => o.er == null && o.f !== STORIES, 'a', 'El post no entra al promedio de ER de su red ni a la meta de Instagram.', 'Inter. Básicas y Alcance'], ['Sin enlace a la publicación (no Stories)', o => !o.link && o.f !== STORIES, 'a', 'No se puede abrir ni mostrar el contenido desde el tablero. Las Stories no cuentan: no generan link.', 'Link']].map(q => ({ t: q[0], list: l.filter(q[1]), sev: q[2], why: q[3], col: q[4] })).sort((a, b) => (a.sev === b.sev ? 0 : a.sev === 'e' ? -1 : 1) || b.list.length - a.list.length);
  $('#q1B').innerHTML = `<thead><tr><th>Aviso</th><th>Gravedad</th><th style="text-align:right">Posts</th><th>Por qué importa</th><th>Columna a corregir</th><th></th></tr></thead><tbody>${Q.map((q, k) => `<tr data-k="${k}" class="${q.list.length ? '' : 'cln'}"><td><b style="font-weight:600">${q.t}</b></td><td><span class="sev ${q.list.length ? q.sev === 'e' ? 'e' : '' : 'ok'}">${q.list.length ? q.sev === 'e' ? 'Error' : 'Aviso' : '✓ Limpio'}</span></td><td style="text-align:right">${fmt(q.list.length)}</td><td>${q.why}</td><td>${q.col}</td><td>${q.list.length ? '<button class="btn ghost" style="padding:6px 12px;min-height:30px">Ver filas</button>' : ''}</td></tr>`).join('')}</tbody>`;
  $$('#q1B tbody tr').forEach(d => { const q = Q[+d.dataset.k]; q.list.length && qpOn(d, el => qpSet(el, { n: q.t, ey: `Corrige primero · ${rangeTxt(r)}`, main: `${fmt(q.list.length)} ${q.list.length === 1 ? 'publicación' : 'publicaciones'}`, say: `${q.why} Se corrige en la columna ${q.col} de la hoja.`, l: q.list, m: 'basic', tab: true }), q.t); });
  yield;
  { const cl = !Q.some(q => q.list.length); $('#q1S').hidden = cl; $('#q1C').hidden = !cl; if (cl) setH($('#q1C'), Q.map(q => `<div><i>✓</i><span>${q.t}<small>${q.why}</small></span></div>`).join('')); }
  const tot = Q.reduce((a, q) => a + q.list.length, 0), ne = Q.filter(q => q.sev === 'e').reduce((a, q) => a + q.list.length, 0); head($('#q1T'), tot ? `${fmt(tot)} avisos en ${fmt(l.length)} publicaciones; ${ne ? ne === 1 ? '1 es un error que cambia las cifras' : fmt(ne) + ' son errores que cambian las cifras' : 'ninguno cambia las cifras'}` : 'Captura limpia en este periodo'); sum('q1', tot ? `${ne ? fmt(ne) + (ne === 1 ? ' error · ' : ' errores · ') : ''}${fmt(tot - ne)} ${tot - ne === 1 ? 'aviso' : 'avisos'}` : '✓ Limpio', ne ? 'warn' : tot ? 'flat' : 'good');
  yield 'q2';
  const cnt = {}; let mx = 1; const qP = PL.map((n, p) => p).filter(p => !S.flt.p || fHas('p', p)); pool([1, LAST]).forEach(o => { const k = o.p + '-' + o.w; cnt[k] = (cnt[k] || 0) + 1; mx = Math.max(mx, cnt[k]); });
  $('#q2B').innerHTML = `<div class="cal" style="grid-template-columns:70px repeat(${Math.max(LAST, 26)},minmax(0,1fr));gap:2px">${qP.map(p => [PL[p], p]).map(([n, p]) => `<span style="font-size:11px;color:var(--ink2)">${n}</span>` + Array.from({ length: Math.max(LAST, 26) }, (_, i) => { if (i >= LAST) return '<i class="fut"></i>'; const c = cnt[p + '-' + (i + 1)] || 0, inr = i + 1 >= r[0] && i + 1 <= r[1]; return `<i data-t="${n} · S${i + 1}: ${c} posts"${c ? ` data-p="${p}" data-w="${i + 1}"` : ''} style="border-radius:2px;${c ? `background:color-mix(in srgb,var(--${inr ? 'accent' : 'neu'}) ${(inr ? 14 + 86 * c / mx : 22 + 78 * c / mx).toFixed(0)}%,var(--${inr ? 'hm0' : 'soft'}))` : ''}"></i>`; }).join('')).join('')}</div>`;
  $$('#q2B i[data-w]').forEach(i => qpOn(i, el => { const p = +i.dataset.p; qpTime(el, qpWeeks(), pool([1, LAST], o => o.p === p), +i.dataset.w - 1, 'basic', null, PL[p]); }, i.dataset.t));
  $$('#q2B i[data-t]').forEach(i => { i.addEventListener('pointerenter', () => { const b = i.getBoundingClientRect(); tip(`<b>${i.dataset.t}</b>`, b.left + b.width / 2, b.top); }); i.addEventListener('pointerleave', untip); });
  const gaps = qP.map(p => { const n = PL[p]; let g = 0; for (let w = r[0]; w <= r[1]; w++) if (!cnt[p + '-' + w]) g++; return [n, g]; }).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  head($('#q2T'), gaps.length ? r[0] === r[1] ? `${gaps.length === 1 ? gaps[0][0] + ' no tiene' : fmt(gaps.length) + ' redes no tienen'} publicaciones en ${rangeTxt(r)}` : gaps.length > 1 && gaps[1][1] === gaps[0][1] ? `${hsAnd(gaps.filter(x => x[1] === gaps[0][1]).map(x => x[0]))} tienen ${gaps[0][1]} ${gaps[0][1] === 1 ? 'semana' : 'semanas'} sin publicaciones en el periodo` : `${gaps[0][0]} tiene ${gaps[0][1]} ${gaps[0][1] === 1 ? 'semana' : 'semanas'} sin publicaciones en el periodo` : qP.length === 1 ? `${PL[qP[0]]} publicó cada semana del periodo` : 'Todas las redes publicaron cada semana del periodo');
  yield 'lb'; updLb();
  yield 'q3';
  const out = l.filter(o => o.ix != null && (o.ix >= 3 || o.ix <= .2)).sort(byTop('ix')); $('#q3B').innerHTML = out.length ? postTable(out, 6).replace(/<div class="note">Se muestran.*$/, '') + (out.length > 6 ? `<button class="btn ghost" id="q3V" style="margin-top:12px">Ver los ${fmt(out.length)}</button>` : '') : '<div class="alert ok"><i>✓</i><div>Nada fuera de lo común<small>Ningún post' + paA('o') + ' rindió 3 veces más o 5 veces menos que lo típico.</small></div></div>'; wireTable($('#q3B'));
  $('#q3V') && qpOn($('#q3V'), el => qpSet(el, { n: 'Resultados fuera de lo común', ey: `Verificar antes de reportar · ${rangeTxt(r)}`, main: `${fmt(out.length)} publicaciones`, say: 'Rindieron 3 veces o más, o una quinta parte o menos, de lo normal de su red y formato.', l: out, m: 'er', tab: true }), 'Ver todas');
  sum('q3', out.length ? `${out.length} posts` : '✓ Sin atípicos', out.length ? 'flat' : 'good'); sum('q2', gaps.length ? `${gaps.length} ${gaps.length === 1 ? 'red' : 'redes'} con huecos` : '✓ Sin huecos', gaps.length ? 'warn' : 'good'); head($('#q3T'), out.length ? (u => (h => `${h} ${h === 1 ? 'post rindió' : 'posts rindieron'} 3× o más; ${u} ${u === 1 ? 'quedó' : 'quedaron'} en una quinta parte`)(out.filter(o => o.ix >= 3).length))(out.filter(o => o.ix <= .2).length) : 'Sin resultados atípicos'); head($('#q4T'), 'Definiciones que usa este tablero');
}

/* ---- Detalle y menú de cada tarjeta ---- */
const DET = {
  kV: () => ({ t: 'VTR · videos de 0 a 30 s', list: pool(range()).filter(isVid), get: o => o.vtr, meta: META.vtr, max: 100, f: v => pct(v, 0) }),
  kE: () => ({ t: 'ER básico · feed de Instagram', list: pool(range()).filter(isFeed), get: o => o.er, meta: META.er, max: 15, f: v => pct(v, 1) }),
  fm: () => ({ t: 'ER básico por formato · Instagram', list: pool(range()).filter(isFeed), get: o => o.er, meta: META.er, max: 15, f: v => pct(v, 1) }),
  pl: () => ({ t: 'VTR por red', list: pool(range()).filter(isVid), get: o => o.vtr, meta: META.vtr, max: 100, f: v => pct(v, 0) }),
};
/* El detalle de una tarjeta con meta abre la ventana de contenidos; el resto, la tabla */
const goDet = (id, el) => DET[id] && DET[id]().list.length ? qpAll(el, id === 'kE' || id === 'fm' ? 'er' : 'vtr') : openDetail(id, el);
function openDetail(id, from) { const d = (DET[id] || (() => ({ t: 'Publicaciones del periodo', list: pool(range()) })))(), ttl = ($('#' + id + 'T') || {}).textContent || d.t;
  const hero = from && from.querySelector && $('.big', from), fig = hero ? figTxt(hero) : '';
  openSheet(from, body => { body.innerHTML = `<div class="dhd"><div><div class="eyebrow">${d.t} · ${rangeTxt(range())} · ${fmt(d.list.length)} publicaciones</div><h2>${esc(ttl)}</h2></div>${FIGRX.test(fig) ? `<b class="dfig">${esc(fig)}</b>` : ''}</div><div id="dTb"></div>`;
    const tb = $('#dTb', body); tb.innerHTML = postTable([...d.list].sort((a, b) => d.get ? d.get(b) - d.get(a) : b.reach - a.reach)); wireTable(tb); }, d.t); }
/* Un menú sale debajo de su botón; si ahí no cabe, sale arriba, y nunca queda cortado por la orilla ni por la barra del teléfono */
function menuAt(m, r) { const w = m.offsetWidth, a = m.offsetHeight, lim = VH - (VW <= 640 ? 84 : 12), y = r.bottom + 6 + a <= lim ? r.bottom + 6 : r.top - 6 - a >= 8 ? r.top - 6 - a : Math.max(8, lim - a);
  m.style.left = Math.max(8, r.right - w + scrollX) + 'px'; m.style.top = y + scrollY + 'px'; m.style.transformOrigin = y < r.top ? '100% 100%' : ''; }
document.addEventListener('click', e => { const old = $('.menu'); old && old.remove(); const b = e.target.closest('[data-menu]'); if (!b) return; e.stopPropagation(); const id = b.dataset.menu, tile = b.closest('.tile'), r = b.getBoundingClientRect();
  const m = h(`<div class="menu" role="menu">${$('.emxA', tile) ? '<button data-a="ex">Que EMA me la explique</button>' : ''}<button data-a="d">Abrir detalle</button><button data-a="t">Ver datos en tabla</button><button data-a="c">Copiar titular y cifra</button><button data-a="xs">Descargar como imagen</button><button data-a="xc">Copiar como imagen</button><button data-a="lk">Copiar liga a esta tarjeta</button><button data-a="p">Presentar desde aquí</button></div>`); document.body.appendChild(m); menuAt(m, r);
  m.addEventListener('click', async ev => { const a = ev.target.dataset.a; if (a === 'ex') exGo(tile); if (a === 'd') goDet(id, tile); if (a === 't') openDetail(id, tile); if (a === 'c') { try { const bg = $('.big', tile); await navigator.clipboard.writeText(tile.innerText.replace(/\u00a0/g, ' ').split('\n').filter(x => x.trim() && !/^(¿Por qué\?|¿Ya había pasado\?|Explícame|⋯)$/.test(x.trim())).slice(0, bg ? 2 : 3).concat(bg ? figTxt(bg) || [] : []).join(' · ')); const pp = $('.sum', tile); if (pp) { const o = [pp.textContent, pp.className, pp.hidden]; pp.hidden = false; pp.textContent = '✓ Copiado'; pp.className = 'pill sum done'; setTimeout(() => { pp.textContent = o[0]; pp.className = o[1]; pp.hidden = o[2]; }, 1500); } } catch (x) {} } if (a === 'xs') xpSave(tile, { name: xpTitle(tile) }); if (a === 'xc') xpCopy(tile, { name: xpTitle(tile) }); if (a === 'lk') copyLink(tile && tile.id ? { t: tile.id } : {}); if (a === 'p') present(tile); }); });
/* Un clic sobre la tarjeta abre su detalle (antes había que ir a los tres puntos). No aplica si el clic cayó en algo que ya hace otra cosa:
   un botón, una liga, un renglón, una pieza o una marca de gráfica que reaccionó (se detecta porque el tablero cambió con ese mismo clic), ni al terminar de arrastrar o de seleccionar texto. */
{ const NOCLK = 'button,a,input,textarea,select,label,summary,iframe,canvas,video,[contenteditable],[data-i],[data-post],[data-open],[data-ficha],.cc,.cv,.ccs,.bar,.item,.grn,.ins,.dv,th,tbody tr,.menu';
  const mo = new MutationObserver(() => {}); let st = null, dn = null;
  addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }, true);
  addEventListener('click', e => { st = { sh: SH, hash: location.hash, over: !!$('.menu,.pal,.ask,.perp,.scrim') }; mo.observe(main, { subtree: true, childList: true, attributes: true, characterData: true }); }, true);
  addEventListener('click', e => { const moved = mo.takeRecords().length; mo.disconnect(); const s = st; st = null; if (!s || e.defaultPrevented || e.button || e.detail > 1 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const t = e.target.closest && e.target.closest('.tile'), mb = t && main.contains(t) && $('[data-menu]', t); if (!mb || e.target.closest(NOCLK)) return;
    if (moved || s.over || SH !== s.sh || location.hash !== s.hash || $('.menu,.pal,.ask,.perp') || document.body.classList.contains('present')) return;
    if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) return; if (String(getSelection() || '').trim()) return;
    goDet(mb.dataset.menu, t); }); }

/* ---- Navegación ---- */
const BUILD = { hoy: [buildHoy, updHoy], res: [buildRes, updRes], cre: [buildCre, updCre], ctl: [buildCtl, updCtl], map: [buildMap, updMap], rep: [buildRep, updRep], his: [buildHis, updHis] }; let built = null, stillT = 0;
function build27() { const sp = SNAME[S.space], prevN = P.filter(o => o.w < 1).length; main.className = 'grid'; main.innerHTML = `
  <section class="tile s7 y27"><div><div class="eyebrow">${sp} · ${YEAR}</div><h2>${YEAR} todavía no tiene publicaciones en la BDD</h2></div>
   <ol><li>Este espacio se llena solo en cuanto se capture la primera semana.<small>El tablero lee la BDD en vivo; basta con actualizar la página.</small></li>
   <li>La semana 1 se compara contra la última semana de ${YEAR - 1}.<small>Así el reporte semanal no arranca en blanco.</small></li>
   <li>«Lo típico» de cada red y formato sale de ${YEAR - 1} hasta que ${YEAR} junte 8 posts por segmento.<small>Después cada año usa su propia base.</small></li>
   <li>Las etiquetas creativas se leen conforme se llenen en la BDD.<small>${DB.labs.join(', ')}.</small></li></ol>
   <div><button class="btn" id="b26">Ver ${YEAR - 1}</button></div></section>
  <section class="tile s5"><div><div class="eyebrow">Lo que se conserva</div><h2>${YEAR - 1} queda completo como histórico</h2></div>
   <div class="cmp"><div style="grid-template-columns:1fr auto"><span>Publicaciones de ${YEAR - 1}</span><b>${fmt(prevN)}</b></div><div style="grid-template-columns:1fr auto"><span>Semanas capturadas</span><b>${PREVLAST ? '1 a ' + PREVLAST : '—'}</b></div><div style="grid-template-columns:1fr auto"><span>Redes</span><b>${PL.length}</b></div></div>
   <div class="note">Las cifras de un año no se mezclan con las del otro: cada año se consulta con el selector de arriba.</div></section>`;
  $('#b26').addEventListener('click', () => goYear(YEAR - 1)); }
/* ---- Barra lateral: espacios por grupo y, debajo del activo, sus preguntas ---- */
const SIDE = [['Seguimiento', [['hoy', 'Hoy', '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>'], ['res', 'Resultados', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'], ['rep', 'Reporte semanal', '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>']]], ['Análisis', [['cre', 'Creatividad', '<path d="M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4z"/>'], ['map', 'Mapa de campañas', '<path d="M12 21v-8M12 13c0-4-5-3-6-7M12 13c0-4 5-3 6-7M12 15c-2-1-5 0-6 2M12 15c2-1 5 0 6 2"/><circle cx="6" cy="5" r="1.4"/><circle cx="18" cy="5" r="1.4"/>'], ['his', 'Historias', '<path d="M12 6.5C10 5.2 7.4 4.5 4 4.5v13c3.4 0 6 .7 8 2 2-1.3 4.6-2 8-2v-13c-3.4 0-6 .7-8 2zM12 6.5v13"/>']]], ['Operación', [['ctl', 'Control', '<path d="M9 12l2 2 4-4"/><path d="M12 3l8 3v6c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V6z"/>']]]];
const SNAME = { hoy: 'Hoy', res: 'Resultados', rep: 'Reporte semanal', cre: 'Creatividad', map: 'Mapa de campañas', ctl: 'Control', his: 'Historias' };
/* En teléfono la barra de abajo lleva los mismos espacios con su icono; solo el activo muestra su nombre */
$('#bnav').innerHTML = SIDE.flatMap(g => g[1]).map(x => `<button data-s="${x[0]}" aria-label="${x[1]}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${x[2]}</svg><span>${{ map: 'Mapa', rep: 'Reporte' }[x[0]] || x[1]}</span></button>`).join('');
try { sideMn(localStorage.getItem('smx-side') === 'mini'); } catch (e) {}
const STIP = {}; let sideAn = null;
/* Plegar o abrir la barra: un solo acomodo de la página y después solo se desliza, el contenido no se recalcula en cada cuadro. Un cuadro antes se guarda lo que está más abajo
   de la pantalla (como al cambiar de tema): el acomodo nuevo solo pinta lo que se ve, y lo demás toma su ancho al terminar, una tarjeta por cuadro */
function sideFold() { const free = RM ? () => {} : thPark(0, 1), go = () => {
    const W = $('.wrap'), a = W.getBoundingClientRect(), m = sideMn(!sideMn()); try { localStorage.setItem('smx-side', m ? 'mini' : ''); } catch (x) {}
    const r = W.getBoundingClientRect(); dispatchEvent(new Event('resize')); if (RM || !W.animate || !r.width) return free();
    sideAn && sideAn.cancel(); const o = { transformOrigin: '0 0' }, an = sideAn = W.animate([{ ...o, transform: `translateX(${(a.left - r.left).toFixed(2)}px) scaleX(${(a.width / r.width).toFixed(5)})` }, { ...o, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' }); an.onfinish = an.oncancel = () => { sideAn === an && (sideAn = null); free(); }; };
  RM ? go() : requestAnimationFrame(go); }
/* Con la barra plegada, el rótulo de cada icono lleva su lectura del periodo */
function sideInfo() { const r = range(), l = EMPTY ? [] : pool(r), v = vtrOf(l).v, e = !S.flt.p || fHas('p', IG) ? erOf(l).v : null, ms = [[v, META.vtr], [e, META.er]].filter(x => x[0] != null), met = ms.filter(x => x[0] >= x[1]).length, nf = Object.keys(S.flt).length, per = rangeTxt(r);
  const grp = k => { const g = {}; l.forEach(o => { if (isVid(o)) (g[o[k]] ||= []).push(o.vtr); }); const ok = Object.values(g).filter(a => a.length >= MINN); return [ok.filter(a => mean(a) >= META.vtr).length, ok.length]; }, nets = grp('p'), cams = grp('c'), org = l.filter(o => o.f !== STORIES && o.ix != null), lab = org.filter(o => o.ix > 1).length, act = new Set(l.map(o => o.p)).size;
  Object.assign(STIP, { hoy: ms.length ? `${met} de ${ms.length} ${ms.length === 1 ? 'meta cumplida' : 'metas cumplidas'} en ${per}` : 'Sin publicaciones en el periodo', res: nets[1] ? `${nets[0]} de ${nets[1]} redes cumplen la meta de VTR en ${per}` : `${fmt(l.length)} publicaciones en ${per}`, cre: org.length ? `${fmt(lab)} de ${fmt(org.length)} publicaciones${paA()} de ${per} rinden arriba de lo normal` : 'Qué decisiones creativas rinden más', map: cams[1] ? `${cams[0]} de ${cams[1]} campañas cumplen la meta de VTR en ${per}` : 'Cada punto es una publicación, por campaña', ctl: l.length ? `${act} de ${PL.length} redes con publicaciones en ${per}` : 'Calidad de la captura y avisos', his: l.length ? `${fmt(l.length)} publicaciones de ${per} contadas con figuras y pasos` : 'La data contada con figuras y pasos', ask: 'Escribe tu duda · tecla ?', flt: (nf ? `${nf} ${nf === 1 ? 'filtro activo' : 'filtros activos'}` : 'Sin filtros') + ' · tecla F' }); }
let sideB = 0;
/* Los capítulos del espacio: títulos dentro de la página o, en Historias, los del relato (un solo escenario) */
const chaps = () => S.space === 'his' && built === 'his' ? main.classList.contains('nores') ? [] : hxChaps() : $$('.chap', main).filter(c => !c.hidden); /* un capítulo sin datos en este periodo no se pinta: tampoco va en el menú, ni cuenta para saber dónde se está leyendo */
function side() { const el = $('#side'), ch = chaps(); sideInfo();
  /* La barra se arma una sola vez y después solo se actualiza: así las listas de capítulos se abren y cierran con movimiento, sin redibujar todo */
  if (!sideB) { sideB = 1;
    el.innerHTML = `<div class="sbrand"><div class="sbl"><i>${LOGO_GM}</i>${brandHTML()}</div><div class="sbt"><div>${sealHTML()}</div><button id="sMini" aria-label="Contraer o abrir la barra lateral"><svg viewBox="0 0 24 24"><path d="M14.5 6.5L9 12l5.5 5.5"/></svg></button></div></div>` + SIDE.map(g => `<div class="sg"><span>${g[0]}</span></div>` + g[1].map(x => `<button class="sit" data-s="${x[0]}" aria-label="${x[1]}"><svg viewBox="0 0 24 24">${x[2]}</svg><span>${x[1]}</span></button><div class="ssub"><div class="ssi"></div></div>`).join('')).join('') +
      `<div class="sg"><span>Atajos</span></div><button class="sit" data-a="ask">${EMA_I}<span>Pregúntale a EMA</span><kbd>?</kbd></button><button class="sit" data-a="flt"><svg viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4"/></svg><span>Filtros</span><kbd>F</kbd></button><button class="sit" data-a="vw"><svg viewBox="0 0 24 24"><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z"/></svg><span>Vistas guardadas</span><kbd>V</kbd></button>
    <div class="sfoot"><span id="sbE"></span><a href="../anterior/">Dashboard anterior</a><button data-a="out">Cerrar sesión</button></div>`;
    /* Si la barra no cabe completa se desvanece abajo, en lugar de mostrar una barra de desplazamiento */
    new IntersectionObserver(q => el.classList.toggle('sfade', q[q.length - 1].intersectionRatio < .9), { root: el, threshold: [0, .9] }).observe($('.sfoot', el)); }
  $('#sbE').textContent = DB.email || '';
  $$('.sit[data-s]', el).forEach(b => { const k = b.dataset.s, on = k === S.space, sb = b.nextElementSibling;
    on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    if (on && ch.length) { const tx = ch.map(c => c.textContent.replace(/^\d+/, '')), sig = tx.join('\n'); if (sb.dataset.sig !== sig) { sb.dataset.sig = sig; sb.firstChild.innerHTML = tx.map((t, i) => `<button data-c="${i}">${esc(t)}</button>`).join(''); } }
    sb.classList.toggle('open', on && ch.length > 0); });
  if (VW > 1020) $('.brand b').textContent = SNAME[S.space]; $('#stA').textContent = SNAME[S.space]; spyLater(); }
/* En teléfono la barra lateral no se ve: se pone al día con la página quieta */
let sideT = 0; const sideSoon = () => { if (VW > 1020) return side(); clearTimeout(sideT); sideT = setTimeout(restRun, 900, () => side()); };
/* Se calcula cuando el cuadro ya se pintó: pedir posiciones a medio cuadro obligaba a acomodar la página dos veces */
let spyT = 0; const spyLater = () => { spyT || (spyT = requestAnimationFrame(() => setTimeout(() => { spyT = 0; spy(); }, 0))); };
let spyAt = 0, spyEnd = 0;
function spy(lazy) { if (VW <= 1020 && !FRJ.on && !FRJ.stk) return; if (lazy === 1 && VW <= 1020) { /* sin menú lateral basta con revisar el capítulo unas seis veces por segundo, y una más al parar */ clearTimeout(spyEnd); spyEnd = setTimeout(spyLater, 170); const now = performance.now(); if (now - spyAt < 160) return; spyAt = now; } const bs = VW > 1020 ? $$('#side .ssub.open button') : []; if (!bs.length && !FRJ.on && !FRJ.stk) return; const his = S.space === 'his', ch = chaps(), tx = i => i < 0 || !ch[i] ? '' : ch[i].textContent.replace(/^\d+/, '').trim(); let k = 0, in_ = false;
  if (his) { k = hxAt(); in_ = true; } else { /* con la franja, el capítulo cambia cuando su título llega a ella; arriba, donde va la mirada */ const lim = FRJ.on || FRJ.stk ? 150 : Math.max(190, innerHeight * .45); ch.forEach((c, i) => { if (c.getBoundingClientRect().top < lim) { k = i; in_ = true; } }); if (ch.length && innerHeight + scrollY >= document.documentElement.scrollHeight - 8) { k = ch.length - 1; in_ = true; } }
  const w = () => { bs.forEach((b, i) => b.classList.contains('on') !== (i === k) && b.classList.toggle('on', i === k)); stCap(in_ ? tx(k) : ''); }; if (lazy === 1) return w; w(); }
$('#side').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'sMini') return sideFold();
  if (b.dataset.s) return go(b.dataset.s); if (b.dataset.c && S.space === 'his') { const t = $('#hs').getBoundingClientRect(); hxGo(+b.dataset.c); return (t.top < 60 || t.bottom > innerHeight + 40) && scrollTo({ top: t.top + scrollY - 170, behavior: RM ? 'auto' : 'smooth' }); } if (b.dataset.c) { const c = $$('.chap', main).filter(x => !x.hidden)[+b.dataset.c]; lzFlush(); return c && scrollTo({ top: c.getBoundingClientRect().top + scrollY - (VW > 640 ? 76 : 120), behavior: 'smooth' }); }
  if (b.dataset.a === 'ask') openAsk(); if (b.dataset.a === 'flt') openFilters(b); if (b.dataset.a === 'vw') openViews(b); if (b.dataset.a === 'out') smxSignOut(); });
onScr(() => spy(1));
/* Con la barra plegada, cada icono muestra su nombre y su estado al pasar el cursor */
{ const st = h('<div class="stip" role="tooltip"></div>'); document.body.appendChild(st); const off = () => st.classList.remove('on');
  $('#side').addEventListener('pointerover', e => { const b = e.target.closest('.sit'); if (!b || !sideMn()) return off(); const k = b.dataset.s || b.dataset.a, rc = b.getBoundingClientRect(); st.innerHTML = `<b>${esc(SNAME[k] || $('span', b).textContent)}</b><small>${esc(STIP[k] || '')}</small>`; st.style.left = Math.min(rc.right, $('#side').getBoundingClientRect().right - 12) + 12 + 'px'; st.style.top = rc.top + rc.height / 2 + 'px'; st.classList.add('on'); });
  $('#side').addEventListener('pointerleave', off); $('#side').addEventListener('click', off); }
/* Calentamiento: mientras el tablero está en reposo se dejan listas las lecturas de Creatividad (las mismas, guardadas en CI),
   para que la primera entrada a ese espacio sea tan rápida como las siguientes. Va por pedacitos y solo en ratos libres. */
/* Se repite cuando cambia lo elegido (periodo, pauta, filtros, vara): si no, la primera entrada tras cambiar de periodo volvía a hacer toda la cuenta en el cuadro de entrada */
let creWarmed = '', creWarmT = 0; const creSig = () => [S.pt, S.end, S.mons, S.pauta, S.vara, JSON.stringify(S.flt)].join('|');
function creWarm() { const sg = creSig(); if (creWarmed === sg || EMPTY || S.space === 'cre') return; creWarmed = sg;
  const key0 = creKey(), list = creList(), has = list.filter(o => o[key0] != null), key = creVs(list, key0).k, jobs = [];
  CDEC.filter(D => !D.x).forEach(D => jobs.push(() => decide(D, list, key)));
  [...new Set(has.map(o => o.p))].forEach(p => { const l = has.filter(o => o.p === p); ['dur', 'wd', 't', 'cpopen', 'cplen'].forEach(k => jobs.push(() => { const D = cdec(k); D && decide(D, l, key, 'p' + p); })); });
  typeof cpHist === 'function' && jobs.push(() => cpHist(key0));
  const next = dl => { const calm = resting() && !document.querySelector('.sheet,.pal,.ask'); let n = 0; while (calm && jobs.length && (dl ? dl.timeRemaining() > 9 || dl.didTimeout : n < 1)) { n++; try { jobs.shift()(); } catch (e) { jobs.length = 0; } } jobs.length && setTimeout(restRun, calm ? 0 : 700, next); }; restRun(next); }
/* El esqueleto de un espacio entra por partes: el primer cuadro solo pinta por dentro las tarjetas que caben en la pantalla; las demás ya ocupan su lugar y se abren una por cuadro */
function inPark() { if (!CSV || RM || document.body.classList.contains('present')) return; const l = [...main.children].slice(VW <= 640 ? 3 : 6).filter(e => !e.hidden && e.classList.contains('tile') && !e.querySelector('iframe,canvas')); if (!l.length) return;
  l.forEach(e => { e.style.contentVisibility = 'hidden'; e.style.containIntrinsicSize = 'auto 420px'; });
  const one = () => { const e = l.shift(); if (e) { e.style.contentVisibility = ''; e.style.containIntrinsicSize = ''; } }, all = () => { while (l.length) one(); }; inPark.all = all; lzWatch();
  /* En teléfono lo que está a la vista o cerca se abre de inmediato, una por cuadro; lo demás espera a que la página esté quieta, de una en una y separadas para que dos cuadros caros no caigan juntos.
     Todo sale del observador (lzAt) y del oyente de scroll (lzY): preguntarle scrollY a la página en cada cuadro la obligaba a recalcularse entera a media entrada */
  const t0 = performance.now(); let t1 = 0; requestAnimationFrame(function n(t) { if (!TCH) one(); else if (lzIO) { const k = l.findIndex(lzAt); k > 0 && l.unshift(l.splice(k, 1)[0]); if (k >= 0 && (lzY <= 40 || lzBz !== t)) { one(); if (lzY > 40) lzBz = t; } } else if (lzY > 40) one();
    if (TCH && t > t1 && ((t - t0 > 900 && resting()) || t - t0 > (t - lzScr > 160 ? 8000 : 20000))) { one(); t1 = t + 90; } l.length && requestAnimationFrame(n); }); }
/* ---- Armado por partes ----
   Cada espacio se llena de arriba hacia abajo en tramos: los `yield` de su función, que avisan qué tarjeta sigue. Ningún cuadro carga con la página entera:
   - Al entrar a un espacio, el primer cuadro solo pone el esqueleto; las tarjetas a la vista se llenan en los cuadros siguientes, unos milisegundos cada uno.
   - Al cambiar algo sin salir del espacio (periodo, filtro, indicador), lo que está arriba o a la vista se actualiza en ese mismo cuadro mientras quepa en
     LZB milisegundos, y lo que no cupo entra en el cuadro siguiente.
   - Lo que queda más abajo espera a que termine el movimiento y entra en ratos libres, sin animar lo que nadie ve (LZOFF apaga los resortes).
   Un `yield` sin nombre solo parte el trabajo: sigue en el cuadro siguiente sin esperar a que nada esté a la vista.
   lzFlush() termina todo de una vez: lo llama lo que necesita la página completa (saltar a un capítulo, presentar, imprimir, abrir una liga).
   Quien necesite el resultado en el mismo cuadro (por ejemplo, para animar un reacomodo) llama a su función con `true`. */
let LZ = null, LZF = false, lzScr = 0, lzY = 0, lzBz = 0; const LZB = 5; /* lzBz: el cuadro en que ya se abrió una tarjeta guardada; en teléfono ese cuadro no carga además con llenar otra */
onScr(y => { lzScr = performance.now(); lzY = y; });
/* Qué bloques de la página están a la vista (o arriba de ella) lo lleva un observador: preguntarle la posición a cada bloque obligaba a recalcular la página en cada cuadro.
   Un bloque del que todavía no hay noticia (acaba de crearse) espera un cuadro. El margen de arriba es enorme a propósito: al bajar de un jalón un bloque pasa de «abajo» a «arriba» sin haber estado
   a la vista, y sin ese margen el observador no avisaba y la fila se detenía ahí, con tarjetas vacías en pantalla más de un segundo. */
const LZP = new WeakMap(), lzObs = (M, below) => new IntersectionObserver(es => es.forEach(e => M.set(e.target, e.isIntersecting || e.boundingClientRect.top < 0)), { rootMargin: `200000px 0px ${below} 0px` }), lzIO = 'IntersectionObserver' in window ? lzObs(LZP, '30%') : null;
/* En teléfono, en cuanto se empieza a bajar, «cerca» pasa a ser pantalla y media: con el margen corto un jalón rápido alcanzaba tarjetas todavía sin abrir */
const LZQ = new WeakMap(), lzIQ = lzIO && TCH ? lzObs(LZQ, '150%') : null, lzAt = e => (lzIQ && lzY > 40 ? LZQ : LZP).get(e);
const lzWatch = () => { if (lzIO) for (const c of main.children) { lzIO.observe(c); lzIQ && lzIQ.observe(c); } };
const lzNear = id => { if (!lzIO) return true; let e = document.getElementById(id); while (e && e.parentNode !== main) e = e.parentNode; return e && !e.hidden ? lzAt(e) : true; }; /* un bloque oculto nunca «se ve»: esperar por él detenía a todos los que siguen */
const lzSig = () => chaps().map(c => c.textContent).join('|');
/* Entrar a un espacio en computadora: las tarjetas de arriba se llenan en varios cuadros y, mientras tanto, se veían vacías, con su título de fábrica y otro alto; al llenarse brincaba todo.
   Ahora el espacio espera oculto esos pocos cuadros y aparece ya armado. lzFar: el bloque que sigue ya se sabe que queda lejos de la vista. */
let lzwT = 0; const lzFar = id => { if (id == null || !lzIO) return false; let e = document.getElementById(id); while (e && e.parentNode !== main) e = e.parentNode; return !!e && !e.hidden && lzAt(e) === false; },
  lzShow = () => { if (!lzwT) return; clearTimeout(lzwT); lzwT = 0; rdNow(); main.classList.remove('lzw'); }, lzHold = () => { main.classList.add('lzw'); clearTimeout(lzwT); lzwT = setTimeout(lzShow, 420); };
function lzStep(st, off) { LZOFF = !!off; try { const x = st.it.next(); st.done = x.done; st.next = x.value; } catch (e) { st.done = true; vgFail(st, e); setTimeout(() => { throw e; }); } LZOFF = false; if (st.done && LZ === st) LZ = null; }
function lzRun(gen, sync) { const st = { it: gen(), t0: performance.now(), done: false, next: null, sig: lzSig() }; LZ = st; lzWatch();
  if ((LZF || TCH && !sync) && !RM) return lzPump(st); /* en teléfono el cuadro del toque solo mueve el control; las cifras entran en el siguiente */
  lzStep(st);
  while (!st.done && LZ === st && lzNear(st.next) && (sync === true || performance.now() - st.t0 < LZB)) lzStep(st);
  lzWatch(); if (!st.done && LZ === st) lzPump(st); }
function lzPump(st) { requestAnimationFrame(now => { if (LZ !== st) return;
  /* En teléfono medir y llenar van en cuadros distintos: juntos, la medida obligaba a acomodar la página y el llenado a acomodarla otra vez en el mismo cuadro */
  if (TCH && rdT && !st.rd && now - lzScr > 200) { st.rd = 1; return lzPump(st); } if (TCH && lzBz === now) return lzPump(st); st.rd = 0; rdNow(); const t = performance.now();
  /* En teléfono, con una ventana encima: mientras sube no se arma nada detrás; después entra ya en su lugar, sin animar lo que la ventana tapa */
  if (TCH && SH && !SH.dk) { if (now < SH.t1) return lzPump(st); if (st.next == null || lzNear(st.next) || now > MOVT) lzStep(st, true); else return lzPump(st); }
  else if (st.next == null || lzNear(st.next)) { do lzStep(st, TCH && S.space === 'map' && st.next != null); while (!st.done && LZ === st && lzNear(st.next) && performance.now() - t < (TCH ? 1 : lzwT ? 14 : LZB)); } /* en el Mapa del teléfono crece el árbol; la tarjeta que se asoma abajo entra ya en su lugar, para no animar las dos cosas a la vez */
  else if ((!SP.size && now - lzScr > 160 && now - st.t0 > 420 && (!TCH || now > MOVT)) || now - st.t0 > (TCH ? now - lzScr > 160 ? 6000 : 20000 : 3200)) lzStep(st, true); /* el tope no cae a media bajada: lo que se acerca ya se llena solo */
  else { lzwT && lzFar(st.next) && lzShow(); return lzPump(st); }
  lzwT && (st.done || LZ !== st || lzFar(st.next)) && lzShow();
  if (lzY > 40) lzBz = now; /* solo si de verdad llenó algo en este cuadro */
  lzWatch(); xpDecor(); const sg = lzSig(); if (sg !== st.sig) { st.sig = sg; sideSoon(); } else if (st.done) spyLater(); if (LZ === st) lzPump(st); }); }
function lzFlush() { inPark.all && inPark.all(); const st = LZ; if (!st) return lzShow(); while (!st.done && LZ === st) lzStep(st, true); xpDecor(); lzSig() !== st.sig && side(); lzShow(); }
addEventListener('beforeprint', lzFlush);
/* ---- Revisor de gráficas ----
   Ninguna gráfica puede quedarse en blanco sin que el tablero se dé cuenta. Con la página quieta y en un rato libre se revisan las tarjetas a la vista:
   - Una marca (barra, columna, relleno) que en reposo sigue con escala cero por una hoja de estilos es siempre un error: se muestra y queda anotada en VG.log.
   - Una barra horizontal lleva en `data-w` el ancho que le toca; si su resorte no llegó, se le pone.
   Si una tarjeta falla al armarse (vgFail), el espacio se vuelve a armar una vez; si falla de nuevo, lo que quedó vacío lo dice y ofrece reintentar.
   Nunca inventa un valor: solo muestra lo que ya estaba calculado. La prueba de fluidez reporta cuántas veces hizo falta. */
const VG = { n: 0, log: [], err: {}, t: 0 };
const vgFlat = e => { const c = getComputedStyle(e); if (c.display === 'none') return false; const m = c.transform.match(/^matrix\(([^)]+)\)/); if (!m) return false; const v = m[1].split(',').map(Number); return Math.abs(v[0] * v[3] - v[1] * v[2]) < 1e-4; };
const vgNote = (t, what) => { VG.n++; VG.log.length < 40 && VG.log.push([S.space, t.id || '', what]); console.warn('Gráfica reparada:', S.space, t.id, what); };
function vgTile(t) { let bad = 0;
  for (const e of [...t.querySelectorAll('.bar,.col,svg path[class],svg rect[class],svg g[class]')].slice(0, 500)) { if (e.style.transform || !vgFlat(e) || (e.getAnimations && e.getAnimations().length)) continue; e.style.transition = 'none'; e.style.transform = 'none'; bad++; }
  if (!SP.size) for (const e of t.querySelectorAll('.fill[data-w]')) if (Math.abs((parseFloat(e.style.width) || 0) - e.dataset.w) > 1.5) { e.style.width = e.dataset.w + '%'; bad++; }
  bad && vgNote(t, bad + (bad === 1 ? ' marca' : ' marcas')); }
function vgRun() { VG.t = 0; if (document.hidden || LZ || SP.size || performance.now() - lzScr < 500) return vgSoon(900);
  const l = $$('.tile', main).filter(t => { if (t.hidden || t._vg === t.innerHTML.length) return false; const b = t.getBoundingClientRect(); return b.height && b.bottom > 0 && b.top < innerHeight; });
  const next = () => { const t = l.shift(); if (!t) return; if (t.isConnected) { vgTile(t); t._vg = t.innerHTML.length; } l.length && restRun(next); }; next(); }
const vgSoon = ms => { clearTimeout(VG.t); VG.t = setTimeout(() => restRun(vgRun), ms); };
onScr(() => vgSoon(900));
function vgFail(st, e) { const k = S.space + '|' + (st.next || ''), n = VG.err[k] = (VG.err[k] || 0) + 1; VG.log.length < 40 && VG.log.push([S.space, st.next || '', String(e && e.message || e)]);
  if (n === 1) return void setTimeout(() => { built = ''; update(); }, 350);
  setTimeout(() => $$('.tile', main).forEach(t => { const h2 = $('h2', t); if (!h2 || h2.textContent.trim() || $('.verr', t)) return; const b = h('<div class="verr" role="status"><span><b>No se pudo dibujar esta tarjeta.</b> Es un error del tablero, no de la base.</span><button class="btn ghost">Reintentar</button></div>'); $('button', b).addEventListener('click', () => { VG.err = {}; built = ''; update(); }); t.appendChild(b); }), 60); }
function update() { LENS.sync(); window.EMAG && EMAG.sync(); if (SH && SH.dk && SH.sig !== dkSig()) closeSheet(); stir(TCH ? 1800 : 1000); LZ = null; let fresh = false; { const p0 = ctxP; goT && !EMPTY && ctxK && ctxK === ctxSig() && p0 === P ? ctxNav() : ctx(); } saveSoon(); document.body.classList.toggle('y2027', EMPTY); if (EMPTY) { built = '27' + S.space; $('#sub').textContent = `Año ${YEAR}, sin publicaciones todavía`; $('#state').textContent = 'En vivo · sin publicaciones'; build27(); side(); return; } if (built !== S.space) { built = S.space; fresh = true; clearTimeout(stillT); main.classList.remove('still'); window.cvPark && cvPark(main); BUILD[S.space][0](); exDeco(); !TCH && !RM && lzHold(); $$('.tile', main).forEach((t, i) => t.style.animationDelay = Math.min(i, 12) * 50 + 'ms'); stillT = setTimeout(() => main.classList.add('still'), 1700); } else main.classList.add('still'); const nr = S.space !== 'rep' && noRes(); main.classList.toggle('nores', !!nr); if (!nr) { LZF = fresh; try { BUILD[S.space][1](); } finally { LZF = false; } fresh && inPark(); xpDecor(); srcBar(); sgDom(main); folLater(); } sideSoon(); vgSoon(2600); if (creWarmed !== creSig()) { clearTimeout(creWarmT); creWarmT = setTimeout(creWarm, 2400); } clearTimeout(pstT); pstT = setTimeout(restRun, TCH ? 1500 : 500, pstPlan); LZ || lzShow(); LENS.draw(); }
function go(s) { if (S.space === s) return; stir(TCH ? 1500 : 700); scrollTo({ top: 0 }); /* antes de tocar nada: después obligaba a acomodar la página */ S.space = s; setSpace(s); lzY = 0; window.mchOff && mchOff(); goT = true; try { update(); } finally { goT = false; } }
let goT = false;

/* ---- Buscador unificado (Ctrl K) ---- */

/* ===== Ligas y vistas guardadas =====
   Copiar liga: la dirección ya lleva la vista completa; aquí solo se copia y se avisa. Una vista guardada es esa misma liga con nombre, en este navegador. */
async function copyLink(x, btn) { const url = linkURL(x || {}); let ok = true; try { await navigator.clipboard.writeText(url); } catch (e) { ok = false; }
  if (btn && btn.classList.contains('btn')) { const t = btn.dataset.t0 || (btn.dataset.t0 = btn.textContent); btn.textContent = ok ? '✓ Liga copiada' : 'No se pudo copiar'; setTimeout(() => btn.textContent = t, 1600); } else xpToast(ok ? 'Liga copiada: abre justo esta vista' : 'No se pudo copiar la liga', !ok); return ok; }
const linkFlt = f => { const flt = {}; String(f || '').split(';').forEach(p => { const i = p.indexOf(':'), k = p.slice(0, i); if (i < 1 || !FL[k]) return; const ix = p.slice(i + 1).split(',').map(v => { let n = v; try { n = decodeURIComponent(v); } catch (e) {} return FL[k][1].indexOf(n); }).filter(n => n >= 0); if (ix.length) flt[k] = ix; }); return flt; };
/* Lo que una liga trae además de la vista: la pieza abierta o la tarjeta señalada */
function linkAfter(q) { if (!q) return; if (q.k) { const o = P.find(x => pKey(x) === q.k); o ? openPost(o, null) : xpToast('La pieza de esta liga ya no está en la base', true); }
  else if (q.xl) { let t = '', ov = {}; try { t = decodeURIComponent(q.xl); ov = q.xo ? JSON.parse(decodeURIComponent(q.xo)) : {}; } catch (e) {} t && xlsGo(null, { q: t.slice(0, 2000), ov: ov && typeof ov === 'object' ? ov : {} }); }
  else if (q.t && /^[\w-]+$/.test(q.t)) { lzFlush(); const t = document.getElementById(q.t); if (t && main.contains(t)) { scrollTo({ top: t.getBoundingClientRect().top + scrollY - (VW > 640 ? 76 : 150), behavior: RM ? 'auto' : 'smooth' }); t.classList.remove('lkh'); void t.offsetWidth; t.classList.add('lkh'); setTimeout(() => t.classList.remove('lkh'), 2600); } } }
function linkOpen(hs) { const L = linkParse(hs); if (!L) return false; const y = +L.q.y || YEAR; if (y !== YEAR) { LK.lock = true; try { localStorage.setItem('smx-year', y); sessionStorage.setItem('smx-keep', '1'); } catch (e) {} history.replaceState(null, '', '#' + String(hs).replace(/^#/, '')); location.reload(); return true; }
  if (SH) closeSheet(); linkState(L); S.flt = linkFlt(L.q.f); { let t = ''; try { t = decodeURIComponent(L.q.lx || ''); } catch (e) {} t && LENS.from(t); } fixPt(); setPer(S.pt); setPauta(S.pauta); setSpace(S.space); scrollTo({ top: 0 }); update(); setTimeout(() => linkAfter(L.q), 60); return true; }
const VKEY = 'smx-vistas', viewsGet = () => { try { const v = JSON.parse(localStorage.getItem(VKEY) || '[]'); return Array.isArray(v) ? v.filter(x => x && x.n && x.h) : []; } catch (e) { return []; } }, viewsSet = v => { try { localStorage.setItem(VKEY, JSON.stringify(v.slice(0, 40))); } catch (e) {} };
const viewTxt = () => { const nf = Object.keys(S.flt).filter(k => FL[k] && S.flt[k].length), r = range(); return [SNAME[S.space], S.pt === 'y' ? `Año ${YEAR}` : rangeTxt(r) + (S.pt === 'w' ? '' : ' de ' + YEAR), S.pauta === 'org' ? 'Solo orgánico' : S.pauta === 'paid' ? 'Solo pauta' : '', ...nf.map(k => FL[k][0] + ': ' + S.flt[k].map(i => FL[k][1][i]).slice(0, 2).join(', ') + (S.flt[k].length > 2 ? ` y ${S.flt[k].length - 2} más` : ''))].filter(Boolean).join(' · '); };
function openViews(from) { openSheet(from, body => { const draw = () => { const vs = viewsGet();
    body.innerHTML = `<div><div class="eyebrow">Vistas guardadas · se guardan en este navegador</div><h2>${vs.length ? `${vs.length} ${vs.length === 1 ? 'vista guardada' : 'vistas guardadas'}: ábrelas con un toque o comparte su liga` : 'Guarda la vista actual para volver a ella con un toque'}</h2></div>
      <div class="vwn"><div class="vwc"><span>Vista actual</span><b>${esc(viewTxt())}</b></div><form class="vwf"><input id="vwI" maxlength="60" placeholder="Ponle un nombre, por ejemplo: Lanzamientos orgánico" aria-label="Nombre de la vista"><button class="btn" type="submit">Guardar esta vista</button><button class="btn ghost" type="button" id="vwL">Copiar liga</button></form></div>
      <div class="vwl">${vs.map((v, i) => `<div class="vwr"><button class="vwo" data-o="${i}"><b>${esc(v.n)}</b><small>${esc(v.d || '')}</small></button><button class="klk" data-c="${i}">Copiar liga</button><button class="klk vwx" data-x="${i}" aria-label="Borrar la vista ${esc(v.n)}">Borrar</button></div>`).join('') || '<div class="note">Todavía no hay vistas guardadas. Una vista recuerda el espacio, el periodo, la pauta, el año y los filtros.</div>'}</div>`;
    $('.vwf', body).addEventListener('submit', e => { e.preventDefault(); const n = $('#vwI', body).value.trim() || viewTxt().slice(0, 60), cur = viewsGet().filter(x => x.n !== n); cur.unshift({ n, h: linkBase() + '?' + linkQ({ k: '' }).replace(/&k=[^&]*/, ''), d: viewTxt() }); viewsSet(cur); draw(); xpToast('Vista guardada'); });
    $('#vwL', body).addEventListener('click', e => copyLink({}, e.currentTarget));
    $('.vwl', body).addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const vs2 = viewsGet(); if (b.dataset.o) { const v = vs2[+b.dataset.o]; closeSheet(); setTimeout(() => linkOpen(v.h), 30); } else if (b.dataset.c) { const v = vs2[+b.dataset.c]; let ok = true; try { await navigator.clipboard.writeText(location.origin + location.pathname + '#' + v.h + '&l=1'); } catch (x) { ok = false; } xpToast(ok ? 'Liga copiada' : 'No se pudo copiar la liga', !ok); } else if (b.dataset.x) { vs2.splice(+b.dataset.x, 1); viewsSet(vs2); draw(); } }); };
  draw(); }, 'Vistas guardadas', { w: 720, h: 640 }); }
function palette() { if ($('.pal')) return; const el = h('<div class="pal"><div><input placeholder="Busca red, campaña, semana, acción, copy o ID" aria-label="Buscar"><div id="palL"></div></div></div>'); document.body.appendChild(el); const inp = $('input', el); inp.focus(); let sel = 0, res = [];
  const items = [...[['hoy', 'Hoy'], ['res', 'Resultados'], ['rep', 'Reporte semanal'], ['cre', 'Creatividad'], ['map', 'Mapa de campañas'], ['his', 'Historias'], ['ctl', 'Control']].map(x => ({ t: x[1], k: 'Espacio', f: () => go(x[0]) })), ...Object.keys(FL).flatMap(k => FL[k][1].map((n, i) => ({ t: n, k: FL[k][0], f: () => { S.flt[k] = [i]; update(); } })).filter(x => x.t && x.t !== 'NA')),
    ...Array.from({ length: LAST }, (_, i) => ({ t: 'Semana ' + (LAST - i), k: 'Periodo', f: () => { S.end = LAST - i; S.pt = 'w'; setPer('w'); update(); } })), ...Array.from({ length: MLAST }, (_, i) => ({ t: MESES[MLAST - i], k: 'Mes', f: () => { S.mon = MLAST - i; S.pt = 'm'; setPer('m'); update(); } })), { t: 'Pregúntale a EMA', k: 'Acción', f: () => openAsk() }, { t: 'Copiar liga de esta vista', k: 'Acción', f: () => copyLink({}) }, { t: 'Vistas guardadas: guardar o abrir', k: 'Acción', f: () => openViews(null) }, { t: 'Exportar a Excel', k: 'Acción', f: () => xlsGo(null) }, { t: 'Bitácora de aprendizajes', k: 'Acción', f: () => { go('cre'); setTimeout(() => linkAfter({ t: 'hy' }), 700); setTimeout(() => { const e = $('#hy'); if (e && Math.abs(e.getBoundingClientRect().top - 150) > 90) scrollTo({ top: e.getBoundingClientRect().top + scrollY - 150 }); }, 2000); } }, ...viewsGet().map(v => ({ t: v.n, k: 'Vista guardada', f: () => linkOpen(v.h) })), ...xlsSaved().map(x => ({ t: x.n, k: 'Excel guardado', f: () => xlsGo(null, { q: x.q, ov: x.ov }) })), { t: 'Cambiar tema claro u oscuro', k: 'Acción', f: theme }, { t: 'Modo presentación', k: 'Acción', f: () => present() }, { t: 'Pantalla de oficina: el tablero rota solo', k: 'Acción', f: () => tvStart() }, { t: 'Prueba de fluidez', k: 'Acción', f: () => fluidez() }, { t: 'Actualizar datos de la BDD', k: 'Acción', f: () => smxRefresh() }, { t: 'Cerrar sesión', k: 'Acción', f: () => smxSignOut() }, { t: 'Quitar todos los filtros', k: 'Acción', f: () => { S.flt = {}; update(); } }, { t: 'Solo orgánico', k: 'Pauta', f: () => { S.pauta = 'org'; setPauta('org'); update(); } }];
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), draw = () => { const q = norm(inp.value.trim().replace(/^s(\d+)$/i, 'semana $1')); res = items.filter(x => !q || norm(x.t).includes(q)).slice(0, 8); const pz = palPosts(q, norm); if (pz.length) res = [...res.slice(0, Math.max(3, 8 - pz.length)), ...pz]; sel = Math.min(sel, Math.max(0, res.length - (inp.value.trim().length >= 3 ? 0 : 1))); $('#palL').innerHTML = res.map((x, i) => `<button class="${i === sel ? 'on' : ''}${x.pz ? ' pz' : ''}" data-i="${i}"><span>${x.pz ? `${pIc(x.pz.p)}<b>${esc(x.t)}</b>` : esc(x.t)}</span><small>${x.k}</small></button>`).join('') + (inp.value.trim().length >= 3 ? `<button class="${res.length === sel ? 'on' : ''}" data-i="${res.length}"><span>${/\b(?:excel|xlsx)\b/i.test(inp.value) ? 'Armar el Excel' : 'Pedirle a EMA'}: «${esc(inp.value.trim())}»</span><small>${/\b(?:excel|xlsx)\b/i.test(inp.value) ? 'Excel' : 'Pregunta'}</small></button>` : '') || '<div class="note" style="padding:16px 20px">Sin coincidencias.</div>'; };
  const close = () => el.remove(), run = i => { const x = res[i], qq = inp.value.trim(); close(); if (!x && /\b(?:excel|xlsx)\b/i.test(qq)) return xlsGo(null, qq); x ? x.f() : i === res.length && qq.length >= 3 && openAsk(qq); };
  inp.addEventListener('input', () => { sel = 0; draw(); }); inp.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { sel = Math.min(res.length - (inp.value.trim().length >= 3 ? 0 : 1), sel + 1); draw(); e.preventDefault(); } if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } if (e.key === 'Enter') { e.preventDefault(); run(sel); } if (e.key === 'Escape') close(); e.stopPropagation(); });
  el.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); b ? run(+b.dataset.i) : e.target === el && close(); }); draw(); }
$('#bSearch').addEventListener('click', palette);
/* Exportar a Excel: el archivo que lo arma se lee hasta que se pide */
const xlsSaved = () => { try { const a = JSON.parse(localStorage.getItem('smx-xls-guardados') || '[]'); return Array.isArray(a) ? a.filter(x => x && x.n && x.q) : []; } catch (e) { return []; } };
const xlsGo = (from, ask) => (window.xlsReady || (window.xlsReady = smxLoad(['pedido.js', 'platica.js', 'grafica.js', 'xlsx.js']))).then(() => xlsOpen(from, ask)).catch(err => { window.xlsReady = null; console.error(err); xpToast('No se pudo abrir la exportación. Intenta de nuevo.', true); });
$('#bXls').addEventListener('click', e => xlsGo(e.currentTarget));
/* ---- Vista previa al pasar por la miniatura de un renglón: la pieza en su marco de siempre, sin abrir la ficha ---- */
{ let pvT = null, pvEl = null, pvRow = null; const off = () => { clearTimeout(pvT); pvRow = null; if (pvEl) { const e = pvEl; pvEl = null; e.classList.remove('in'); setTimeout(() => { window.cvPark && (cvPark(e), cvBack()); e.remove(); }, 180); } };
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const th = e.target.closest && e.target.closest('tr[data-i] .rth,.evt[data-i] .rth'); if (!th) return; const tr = th.closest('[data-i]'); if (tr === pvRow) return; off(); pvRow = tr; setTimeout(() => pvRow === tr && window.cvWarm && cvWarm(P[+tr.dataset.i]), 90);
    pvT = setTimeout(() => { if (pvRow !== tr || !tr.isConnected) return; const o = P[+tr.dataset.i]; if (!o) return; const r = th.getBoundingClientRect(), cb = $('#ctx').getBoundingClientRect(), ce = SH || cb.bottom > r.top ? 0 : Math.max(0, cb.bottom), /* la vista previa nunca tapa la barra de filtros */ w = Math.max(120, Math.min(204, Math.floor((innerHeight - ce - 50) * 9 / 16))), hh = w * 16 / 9 + 34, el = h(`<div class="rpv" role="tooltip">${cvHTML(o, PL[o.p], `${FM[o.f]} · ${o.d}`)}<small>${pIc(o.p)}${PL[o.p]} · ${esc(FM[o.f])} · ${o.d}</small></div>`);
      el.style.left = (r.left - w - 28 >= 8 ? r.left - w - 28 : Math.max(8, Math.min(innerWidth - w - 8, r.right + 12))) + 'px'; el.style.width = w + 'px'; el.style.top = Math.max(ce + 8, Math.min(innerHeight - hh - 8, r.top + r.height / 2 - hh / 2)) + 'px'; window.cvLend && cvLend(embedOf(o).src, 1); document.body.appendChild(el); pvEl = el; requestAnimationFrame(() => el.classList.add('in')); }, 320); });
  document.addEventListener('pointerout', e => { const th = e.target.closest && e.target.closest('tr[data-i] .rth,.evt[data-i] .rth'); if (!th) return; const to = e.relatedTarget; if (to && to.closest && (to.closest('.rth') === th)) return; off(); });
  addEventListener('scroll', off, { passive: true, capture: true }); document.addEventListener('pointerdown', off, true); }

/* Buscar una pieza por su texto, por el ID que trae su liga o por su fecha (dd/mm). Primero las del año, de la más reciente a la más antigua */
let palIx = null;
function palPosts(q, norm) { if (!q || q.length < 3) return []; palIx ||= P.map(o => ({ o, s: norm((o.copy || '') + ' ' + (o.link || '') + ' ' + o.d) })).sort((a, b) => b.o.w - a.o.w || b.o.i - a.o.i);
  const out = []; for (const x of palIx) { const i = x.s.indexOf(q); if (i < 0) continue; const o = x.o, cp = o.copy || '', inCopy = i < cp.length, a = Math.max(0, i - 24);
    out.push({ pz: o, t: inCopy ? (a ? '…' : '') + cp.slice(a, a + 76).replace(/\s+/g, ' ') + (a + 76 < cp.length ? '…' : '') : (cp ? cp.slice(0, 60).replace(/\s+/g, ' ') + (cp.length > 60 ? '…' : '') : (DB.c[o.c] && DB.c[o.c] !== 'NA' ? DB.c[o.c] : 'Pieza sin texto')), k: `${PL[o.p]} · ${FM[o.f]} · ${o.d}${o.w < 1 ? ' · ' + (YEAR - 1) : ''}`, f: () => openPost(o, null) }); if (out.length >= 5) break; } return out; }

/* ---- Pregúntale a EMA: el motor del dashboard anterior se carga al primer uso ---- */
let askReady = null;
/* Prueba fija de fluidez: se carga solo cuando se pide */
let flzReady = null;
function fluidez() { (flzReady || (flzReady = smxLoad('fluidez.js'))).then(() => openFluidez()).catch(() => { flzReady = null; }); }
$('#bFlz') && $('#bFlz').addEventListener('click', fluidez);
const askNow = () => askReady || (askReady = smxLoad([!window.PAL && 'palabras.js', 'ask-engine.js', 'ema.js', 'contexto.js', 'charla.js', 'entendi.js', 'entiende.js', 'pendientes.js', 'tono.js', 'cuento.js', 'cruza.js', 'cuantos.js', 'cada.js', 'promedio.js', 'criterio.js', 'hizo.js', 'parejo.js', 'llega.js', 'escena.js', 'piezas.js', 'campo.js', 'pensando.js', 'nucleo.js', 'razona.js', 'visto.js', 'mensaje.js', 'territorios.js', 'investiga.js', 'ask.js'].filter(Boolean)));
function openAsk(q, pin) {
  askNow().then(() => { askOpen(q, pin); restRun(() => window.VISTO && VISTO.lee(), 1500); }).catch(() => { askReady = null; }); }
$('#bAsk').addEventListener('click', () => openAsk());
/* Llegó con una pregunta en la dirección (#ema=…): se abre en cuanto el tablero está puesto, o si la dirección cambia con el tablero ya abierto */
const askFromLink = () => { const t = EMAQ; EMAQ = null; if (t != null) openAsk(t); };
addEventListener('hashchange', () => { const t = emaQ(location.hash); if (t == null) return; EMAQ = t; save(); const o = $('.ask .askesc'); o && o.click(); askFromLink(); });
/* El motor se lee en un rato libre: así el primer clic abre de inmediato en vez de esperar a leerlo en ese momento */
const askWarm = n => { if (!window.requestIdleCallback || askReady) return; setTimeout(() => restRun(() => { if (askReady) return; if (SH || SP.size || performance.now() - lzScr < 400) return n > 0 && askWarm(n - 1); askReady = smxLoad([!window.PAL && 'palabras.js', 'ask-engine.js', 'ema.js', 'contexto.js', 'charla.js', 'entendi.js', 'entiende.js', 'pendientes.js', 'tono.js', 'cuento.js', 'cruza.js', 'cuantos.js', 'cada.js', 'promedio.js', 'criterio.js', 'hizo.js', 'parejo.js', 'llega.js', 'escena.js', 'piezas.js', 'campo.js', 'pensando.js', 'nucleo.js', 'razona.js', 'visto.js', 'mensaje.js', 'territorios.js', 'investiga.js', 'ask.js'].filter(Boolean)); askReady.then(() => askHeat()).then(() => restRun(() => { window.VISTO && VISTO.lee(); window.MENS && MENS.lee(); })).catch(() => { askReady = null; }); }), 5000); }; askWarm(3); exWarm(5);
/* Una pregunta que pidió otro año vuelve aquí después de recargar, con sus filtros */
try { const a = JSON.parse(sessionStorage.getItem('smx-ask-apply') || 'null'); if (a) { sessionStorage.removeItem('smx-ask-apply'); const src = { p: PL, f: FM, c: DB.c, sc: DB.sc, pr: DB.pr, t: DB.t, e: DB.e }, flt = { ...(a.st.flt.m ? { m: a.st.flt.m } : {}) };
  for (const k in src) { const ix = (a.names[k] || []).map(v => src[k].indexOf(v)).filter(i => i >= 0); if (ix.length) flt[k] = ix; }
  S.flt = flt; S.pauta = a.st.pauta; S.pt = a.st.pt; if (a.st.end) S.end = Math.min(LAST, a.st.end); fixPt(); S.space = 'res'; } } catch (e) {}

/* ---- Tema ---- */
/* El tema cambia de una sola vez, en un solo recálculo de estilos. Lo que tiene transición propia de color se manda a su final en ese mismo cuadro (antes se apagaban con una
   clase en la raíz: ponerla y quitarla costaba otros dos recálculos de toda la página, que eran los cuadros perdidos). Las tarjetas que no están a la vista se guardan mientras dura
   y toman el tema después, una por cuadro. En computadora la vista nueva se abre en círculo desde el botón; en teléfono la pantalla pasa por el color de fondo nuevo. */
const CSV = !!(window.CSS && CSS.supports && CSS.supports('content-visibility', 'hidden'));
const thFin = live => { if (document.getAnimations) for (let k = 0; k < 4; k++) { const l = document.getAnimations().filter(a => a.transitionProperty && !live.has(a) && !(a.effect && a.effect.target && a.effect.target.closest('.thm'))); if (!l.length) break; l.forEach(a => { live.add(a); try { a.finish(); } catch (e) {} }); } };
const thLive = () => new Set(document.getAnimations ? document.getAnimations() : []);
/* Lo que está a la vista nunca se guarda. low: solo lo que está más abajo de la pantalla.
   En teléfono (deep) se guardan con display:none por dentro (clase thk) y no con content-visibility: Safari recalcula los colores de lo que está guardado con content-visibility aunque no lo pinte, y ese
   recálculo era el cuadro lento del cambio de tema. Lo que se había deslizado a un lado regresa a su lugar al abrir (THS), y lo que entra con animación aparece ya en su lugar.
   Las tarjetas con lienzo, marco o video siguen con content-visibility: con display:none el lienzo mide cero y se borra, y un reproductor puede volver a cargarse */
const THS = new Map(); TCH && document.addEventListener('scroll', e => { const t = e.target; t.nodeType === 1 && THS.set(t, [t.scrollLeft, t.scrollTop]); }, { capture: true, passive: true });
const thBack = e => THS.forEach(([x, y], t) => { if (!t.isConnected) return void THS.delete(t); if (e.contains(t)) { x && (t.scrollLeft = x); y && (t.scrollTop = y); } });
const thDone = e => e.getAnimations && e.getAnimations({ subtree: true }).forEach(a => { try { a.animationName && a.effect.getComputedTiming().endTime !== Infinity && a.finish(); } catch (x) {} });
function thPark(deep, low) { if (!CSV && !deep) return () => {}; const H = innerHeight, vis = x => x[1].bottom >= -40 && x[1].top <= H + 40, l = [...main.children].map(e => [e, e.getBoundingClientRect()]).filter(x => x[1].height > 40 && (low ? x[1].top > H + 40 : !vis(x)));
  l.forEach(([e, r]) => { e.style.height = r.height / (window.smxZoom ? smxZoom() : 1) + 'px'; if (deep && !(CSV && $('canvas,iframe,video', e))) e.classList.add('thk'); else e.style.contentVisibility = 'hidden'; }); l.sort((p, q) => Math.abs(p[1].top) - Math.abs(q[1].top));
  const show = x => { x[0].style.height = x[0].style.contentVisibility = ''; if (!x[0].classList.contains('thk')) return; x[0].classList.remove('thk'); thBack(x[0]); thDone(x[0]); }, out = () => { const x = l.shift(); x && show(x); }, all = () => { while (l.length) out(); removeEventListener('scroll', all); }; addEventListener('scroll', all, { passive: true, once: true });
  return () => { const n = () => { if (!l.length) return removeEventListener('scroll', all); out(); requestAnimationFrame(n); }; requestAnimationFrame(n); }; }
/* La barra del navegador (Safari y Chrome en teléfono) acompaña al tema elegido a mano, no solo al del sistema */
function thBar() { const t = document.documentElement.dataset.theme; if (t) $$('meta[name=theme-color]').forEach(m => { m.content = t === 'dark' ? '#0D0C26' : '#FFF6EE'; }); }
function theme() { const de = document.documentElement; if (theme.busy) return; stir(900);
  const dark = de.dataset.theme ? de.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; let free = () => {};
  const apply = () => { const live = thLive(); de.dataset.theme = dark ? 'light' : 'dark'; thBar(); thFin(live);
    setTimeout(() => { try { localStorage.setItem('smx-tema', de.dataset.theme); } catch (e) {} }, 700); };
  const fin = () => { theme.busy = false; free(); };
  theme.busy = true;
  if (RM) { apply(); return requestAnimationFrame(() => requestAnimationFrame(fin)); }
  if (document.startViewTransition && VW > 640) {
    const b = $('#bTheme').getBoundingClientRect(), W = innerWidth, H = innerHeight, x = b.left + b.width / 2, y = b.top + b.height / 2;
    /* En porcentajes, para que no dependa de la escala de la página: el radio de circle() se mide contra la diagonal entre raíz de 2 */
    const r = (Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) / (Math.hypot(W, H) / Math.SQRT2) * 100 + 1).toFixed(2), at = `at ${(x / W * 100).toFixed(2)}% ${(y / H * 100).toFixed(2)}%`;
    free = thPark(); /* guardar lo que no se ve es un cuadro aparte: el del cambio solo repinta lo que está a la vista */ requestAnimationFrame(() => { try { const vt = document.startViewTransition(apply); vt.ready.then(() => { de.animate({ clipPath: [`circle(0% ${at})`, `circle(${r}% ${at})`] }, { duration: 620, easing: 'cubic-bezier(.45,0,.15,1)', fill: 'both', pseudoElement: '::view-transition-new(root)' }); }, () => {}); vt.finished.then(fin, fin); } catch (e) { apply(); fin(); } });
    return; }
  /* En teléfono el tema nuevo se abre como una mancha de luz desde el botón: crece sola en la tarjeta gráfica y, ya que cubre todo, se cambian los colores debajo y se levanta */
  const b = $('#bTheme').getBoundingClientRect(), x = b.left + b.width / 2, y = Math.max(-60, b.top + b.height / 2), R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)), at = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`, c = dark ? '#FFF6EE' : '#0D0C26';
  free = thPark(true); /* lo que no se ve se guarda al tocar el botón, mientras crece la mancha: junto con el cambio de colores era el cuadro más lento de todo el tablero */
  const veil = h('<i class="thd" aria-hidden="true"></i>'); veil.style.background = `radial-gradient(closest-side,${c} 66%,${c}00)`; document.body.appendChild(veil); const big = `${at} scale(${(R / 118).toFixed(3)})`;
  const off = () => { veil.remove(); fin(); }, out = () => { apply(); requestAnimationFrame(() => requestAnimationFrame(() => veil.animate({ opacity: [1, 0] }, { duration: 240, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished.then(off, off))); };
  veil.animate({ transform: [`${at} scale(.02)`, big] }, { duration: 300, easing: 'cubic-bezier(.45,0,.6,1)', fill: 'forwards' }).finished.then(out, out); }
thBar(); /* el tema inicial (oscuro, o el último que se eligió a mano) lo pone index.html antes del primer cuadro */
$('#bTheme').addEventListener('click', theme);
$('#skip').addEventListener('click', () => { main.tabIndex = -1; main.focus({ preventScroll: true }); const t = $('.tile, .chap', main); t && t.scrollIntoView({ block: 'center' }); });

/* ---- Modo presentación: la cámara se acerca a cada tarjeta ---- */
let PR = null; const cam = {};
function present(start) { if (PR) return endPresent(); lzFlush(); const tiles = (TV ? $$('.tile, #fx', main).filter(t => t.id) : $$('.tile', main)).filter(t => t.offsetParent && !t.hidden); if (!tiles.length) return; scrollTo({ top: 0 }); PR = { tiles, i: Math.max(0, tiles.indexOf(start)), x: 0, y: 0, s: 1 };
  document.body.classList.add('present'); main.style.transformOrigin = '0 0'; const hud = h('<div id="phud"><button data-d="-1" aria-label="Anterior">←</button><span></span><button data-d="1" aria-label="Siguiente">→</button><button data-d="0">Salir</button></div>'); document.body.appendChild(hud);
  hud.addEventListener('click', e => { const d = e.target.dataset.d; if (d == null) return; +d ? focusTile(PR.i + +d) : TV ? tvEnd() : endPresent(); }); setTimeout(() => focusTile(PR.i), 30); }
function focusTile(i) { if (!PR) return; if (S.space === 'his' && PR.his) return hxStep(i > PR.i ? 1 : -1); if (S.space === 'his') PR.his = 1; PR.i = (i + PR.tiles.length) % PR.tiles.length; const t = PR.tiles[PR.i]; main.style.transform = ''; const m = main.getBoundingClientRect(), r = t.getBoundingClientRect(); const top = TV ? 92 : 0, s = Math.min((innerWidth - 80) / r.width, (innerHeight - top - (TV ? 44 : 140)) / r.height, 2.2), x = innerWidth / 2 - (r.left + r.width / 2 - m.left) * s - m.left, y = top + (innerHeight - top - (TV ? 20 : 50)) / 2 - (r.top + r.height / 2 - m.top) * s - m.top;
  const ap = () => main.style.transform = `translate(${PR ? PR.x : 0}px,${PR ? PR.y : 0}px) scale(${PR ? PR.s : 1})`; ap();
  spring(kobj('camx'), x, v => { if (PR) { PR.x = v; ap(); } }, { from: 0, k: 90, c: 19 }); spring(kobj('camy'), y, v => { if (PR) { PR.y = v; ap(); } }, { from: 0, k: 90, c: 19 }); spring(kobj('cams'), s, v => { if (PR) { PR.s = v; ap(); } }, { from: 1, k: 90, c: 19 });
  PR.tiles.forEach(o => { o.style.opacity = o === t ? 1 : .12; o.style.transition = 'opacity .5s'; }); $('#phud span').textContent = `${PR.i + 1} de ${PR.tiles.length}`; TV && tvStep(); }
function endPresent() { if (!PR) return; PR.tiles.forEach(o => o.style.opacity = ''); PR = null; ['camx', 'camy', 'cams'].forEach(k => { SP.delete(kobj(k)); REST.delete(kobj(k)); }); main.style.transition = 'transform .5s var(--ease)'; main.style.transform = ''; setTimeout(() => main.style.transition = '', 520); document.body.classList.remove('present'); $('#phud').remove(); }
/* ---- Modo pantalla de oficina: el tablero rota solo, tarjeta por tarjeta, para dejarlo en una pantalla de la oficina. Se apoya en el modo presentación.
   Recorre Hoy y Resultados con el periodo y los filtros que estén puestos, dice arriba la pregunta que contesta cada tarjeta, mantiene la pantalla despierta
   y sobrevive a la recarga automática cuando llegan datos nuevos (también arranca solo con ?tv=1 en la dirección) ---- */
let TV = null; const TV_MS = 20000, TV_SP = ['hoy', 'res'];
const tvLock = async () => { try { if (TV && navigator.wakeLock) TV.lock = await navigator.wakeLock.request('screen'); } catch (e) {} };
const tvSave = () => { try { TV ? sessionStorage.setItem('smx-tv', String(PR ? PR.i : TV.i0 || 0)) : sessionStorage.removeItem('smx-tv'); } catch (e) {} };
function tvStart(o = {}) { if (TV || EMPTY) return; if (PR) endPresent(); $$('.menu,.pal').forEach(m => m.remove()); SH && closeSheet(); if (!TV_SP.includes(S.space)) go('hoy');
  TV = { t: 0, lock: null, i0: o.i || 0 }; document.body.classList.add('tv');
  document.body.append(h(`<div id="tvh"><div class="tvl">${brandHTML()}<div><b></b><span></span></div></div>`+'<div class="tvq" role="status"></div><div class="tvr"><span></span><b></b></div></div>'), h('<div id="tvp" aria-hidden="true"><i></i></div>'));
  const tk = () => { if (!TV) return; $('#tvh .tvr b').textContent = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false }); const lv = $('#live'); $('#tvh .tvr span').textContent = lv ? lv.textContent.replace(/\s· .*/, '') : ''; }; tk(); TV.ck = setInterval(tk, 5000);
  TV.mv = () => { if (!TV) return; document.body.classList.add('tvm'); clearTimeout(TV.mt); TV.mt = setTimeout(() => document.body.classList.remove('tvm'), 3000); }; addEventListener('pointermove', TV.mv);
  TV.rs = () => { clearTimeout(TV.rt); TV.rt = setTimeout(() => TV && PR && focusTile(PR.i), 250); }; addEventListener('resize', TV.rs);
  if (!o.resume) { const de = document.documentElement; try { de.requestFullscreen && de.requestFullscreen().catch(() => {}); } catch (e) {} xpToast('Pantalla de oficina: rota sola cada 20 segundos. Esc para salir'); }
  tvLock(); tvSave(); setTimeout(tvShow, o.resume ? 80 : 450); }
function tvShow() { if (!TV || PR) return; present(); if (PR && TV.i0) { PR.i = Math.min(TV.i0, PR.tiles.length - 1); TV.i0 = 0; } }
function tvStep() { const t = PR.tiles[PR.i]; let c = t.previousElementSibling; while (c && !c.classList.contains('chap')) c = c.previousElementSibling;
  const q = $('#tvh .tvq'), txt = c ? c.textContent.replace(/^\d+/, '') : SNAME[S.space]; if (q.textContent !== txt) { q.textContent = txt; RM || q.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  $('#tvh .tvl>div b').textContent = SNAME[S.space]; $('#tvh .tvl>div span').textContent = viewTxt().split(' · ').slice(1).join(' · ');
  TV.an && TV.an.cancel(); TV.an = $('#tvp i').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: TV_MS, easing: 'linear', fill: 'forwards' });
  clearTimeout(TV.t); TV.t = setTimeout(tvNext, TV_MS); tvSave(); }
function tvNext() { if (!TV || !PR) return; if (document.hidden || SH || $('.pal,.ask,.menu')) { TV.t = setTimeout(tvNext, 4000); return; }
  if (PR.i < PR.tiles.length - 1) return focusTile(PR.i + 1);
  const nx = TV_SP[(TV_SP.indexOf(S.space) + 1) % TV_SP.length]; TV.an && TV.an.cancel(); endPresent(); setTimeout(() => { if (!TV) return; go(nx); setTimeout(tvShow, 1500); }, 560); }
function tvEnd() { if (!TV) return; const s = TV; TV = null; clearTimeout(s.t); clearTimeout(s.mt); clearTimeout(s.rt); clearInterval(s.ck); s.an && s.an.cancel(); removeEventListener('pointermove', s.mv); removeEventListener('resize', s.rs); try { s.lock && s.lock.release(); } catch (e) {}
  tvSave(); document.body.classList.remove('tv', 'tvm'); $$('#tvh,#tvp').forEach(x => x.remove()); endPresent(); try { document.fullscreenElement && document.exitFullscreen(); } catch (e) {} }
document.addEventListener('visibilitychange', () => { TV && !document.hidden && tvLock(); });
$('#bPresent').addEventListener('click', e => { e.stopPropagation(); const old = $('.menu'); if (old) { old.remove(); if (old.dataset.k === 'pr') return; } if (PR) return TV ? tvEnd() : endPresent();
  const r = e.currentTarget.getBoundingClientRect(), m = h('<div class="menu" role="menu" data-k="pr"><button data-a="p">Presentar tarjeta por tarjeta</button><button data-a="tv">Pantalla de oficina: rota sola</button></div>'); document.body.appendChild(m);
  menuAt(m, r); m.addEventListener('click', ev => { const a = ev.target.dataset.a; if (a === 'p') present(); if (a === 'tv') tvStart(); }); });
{ let tv = null; try { tv = sessionStorage.getItem('smx-tv'); } catch (e) {} if (tv != null || /[?&]tv=1\b/.test(location.search)) setTimeout(() => tvStart({ resume: 1, i: +tv || 0 }), RM ? 400 : 1500); }

/* ---- Teclado y gestos ---- */
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return palette(); } if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.target.isContentEditable) return;
  if (e.key === 'Escape') { if ($('.pal')) $('.pal').remove(); else if (SH) closeSheet(); else if (TV) tvEnd(); else if (PR) endPresent(); untip(); return; }
  if (TV && !PR) return;
  /* En Historias las flechas mueven el relato y la barra espaciadora lo pausa */
  if (S.space === 'his' && !SH && !$('.pal') && (/^Arrow(Left|Right)$/.test(e.key) || (e.key === ' ' && e.target.tagName !== 'BUTTON'))) { e.preventDefault(); return e.key === ' ' ? HS_ST.hs && hsPlay('hs', !HS_ST.hs.on) : hxStep(e.key === 'ArrowLeft' ? -1 : 1); }
  if (PR) { if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); focusTile(PR.i + 1); } if (e.key === 'ArrowLeft') focusTile(PR.i - 1); return; } if (SH) { if (e.key === 'Tab' && !SH.dk) { const f = $$('button,a,[tabindex="0"]', SH.el).filter(x => x.offsetParent); if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { f[f.length - 1].focus(); e.preventDefault(); } else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); } } return; }
  if (e.key === '?') { e.preventDefault(); return openAsk(); } if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); const sp = ['hoy', 'res', 'rep', 'cre', 'map', 'ctl', 'his'][+e.key - 1]; if (sp) go(sp); if (e.key === 'f') openFilters($('#bFlt')); if (e.key === 'v') openViews(null); if (e.key === 't') theme(); if (e.key === 'p') present(); if (e.key === 'o') tvStart(); if (e.key === '/') { e.preventDefault(); palette(); } });
/* ---- Gestos en teléfono ---- */
/* ¿El dedo cayó en algo que ya se desliza de lado (un carrusel de piezas, una fila de botones)? Entonces el gesto es de eso y no del tablero */
const hScr = t => { for (let e = t; e && e !== document.body; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return true; return false; };
/* 1. Deslizar de lado cambia de periodo. Una pastilla en la orilla dice a dónde se va y se enciende cuando ya se puede soltar */
let tx = null, swh = null;
const swT = d => S.pt === 'y' ? null : S.pt === 'm' ? (nx => nx[0] < 1 || nx[nx.length - 1] > MLAST ? null : monTxt(nx))(monStep(d)) : S.end + d < 1 || S.end + d > LAST ? null : 'Semana ' + (S.end + d);
main.addEventListener('touchstart', e => { tx = e.touches.length !== 1 || SH || PR || e.target.closest('.chart,.scroll,svg,.mwrap,.hst,.hxN') || hScr(e.target) ? null : [e.touches[0].clientX, e.touches[0].clientY, 0]; }, { passive: true });
main.addEventListener('touchmove', e => { if (!tx) return; const dx = e.touches[0].clientX - tx[0], dy = e.touches[0].clientY - tx[1];
  if (!tx[2]) { if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { tx = null; return; } if (Math.abs(dx) < 16 || Math.abs(dx) < Math.abs(dy) * 1.6) return; tx[2] = 1; }
  const d = dx < 0 ? 1 : -1, t = swT(d), p = Math.min(1, (Math.abs(dx) - 16) / 54);
  if (!swh) { swh = h('<div class="swh" aria-hidden="true"><span></span></div>'); document.body.appendChild(swh); }
  const sig = d + '|' + t; if (swh.dataset.s !== sig) { swh.dataset.s = sig; swh.className = 'swh ' + (d > 0 ? 'r' : 'l') + (t ? '' : ' no'); swh.firstChild.textContent = t ? (d > 0 ? t + ' →' : '← ' + t) : S.pt === 'y' ? 'El año completo no se desliza' : d > 0 ? 'No hay periodo siguiente' : 'No hay periodo anterior'; }
  swh.style.opacity = p; swh.style.transform = `translate(${(d > 0 ? 1 : -1) * (1 - p) * 24}px,-50%)`; swh.classList.toggle('go', p >= 1 && !!t); }, { passive: true });
const swEnd = e => { const s = swh; swh = null; if (s) { s.style.transition = 'opacity .2s'; s.style.opacity = 0; setTimeout(() => s.remove(), 220); } if (!tx || SH || PR) { tx = null; return; }
  const dx = e.changedTouches[0].clientX - tx[0], dy = e.changedTouches[0].clientY - tx[1]; if (e.type === 'touchend' && tx[2] && Math.abs(dx) > 70 && Math.abs(dy) < 60 && swT(dx < 0 ? 1 : -1)) { step(dx < 0 ? 1 : -1); navigator.vibrate && navigator.vibrate(8); } tx = null; };
main.addEventListener('touchend', swEnd, { passive: true }); main.addEventListener('touchcancel', swEnd, { passive: true });
/* 2. La hoja de detalle se cierra arrastrándola hacia abajo: sigue al dedo y, al soltar, se va o regresa a su lugar según qué tanto y qué tan rápido se jaló */
{ let sd = null; const cl = x => Math.max(0, Math.min(1, x));
  document.addEventListener('touchstart', e => { sd = null; if (!SH || innerWidth > 640 || e.touches.length !== 1 || !SH.el.contains(e.target)) return;
    const bar = !!e.target.closest('.bar0') || e.target === SH.el; if (!bar && (SH.body.scrollTop > 0 || e.target.closest('.chart,.scroll,svg,iframe,input,textarea,.mwrap') || hScr(e.target))) return;
    sd = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now(), h: SH.el.offsetHeight || 1, on: 0, bar, s: SH }; }, { passive: true });
  document.addEventListener('touchmove', e => { if (!sd) return; if (SH !== sd.s) { sd = null; return; } const dx = e.touches[0].clientX - sd.x, dy = e.touches[0].clientY - sd.y, now = performance.now();
    if (!sd.on) { if (dy > 10 && dy > Math.abs(dx) * 1.4 && (sd.bar || SH.body.scrollTop <= 0)) { sd.on = 1; SP.delete(SH.k); if (SH.mv) { SH.mv.cancel(); SH.mv = null; } SH.el.style.willChange = 'transform'; SH.scrim.style.transition = 'none'; } else { if (dy < -8 || Math.abs(dx) > 16) sd = null; return; } }
    e.cancelable && e.preventDefault(); sd.v = (dy - (sd.dy || 0)) / Math.max(1, now - (sd.lt || sd.t)); sd.dy = dy; sd.lt = now; const t = 1 - cl(dy / sd.h); SH.t = t; SH.ap(t); SH.scrim.style.opacity = .35 + .65 * t; }, { passive: false });
  const end = () => { const d = sd; sd = null; if (!d || !d.on || SH !== d.s) return; const t = 1 - cl((d.dy || 0) / d.h); REST.set(SH.k, t); SH.scrim.style.transition = ''; SH.el.style.willChange = '';
    if (d.dy > 120 || (d.dy > 36 && d.v > .55)) { navigator.vibrate && navigator.vibrate(8); closeSheet(); } else { SH.scrim.style.opacity = 1; const s = SH; sheetGo(s, 1, () => { s.el.style.transform = ''; }); } };
  document.addEventListener('touchend', end, { passive: true }); document.addEventListener('touchcancel', end, { passive: true }); }
/* 3. Mantener el dedo sobre una tarjeta abre su menú (imagen, liga, tabla) justo donde está el dedo, sin buscar los tres puntos */
{ let lp = null, lpAt = 0; const off = () => { if (lp) { clearTimeout(lp.t); lp = null; } };
  main.addEventListener('touchstart', e => { off(); if (e.touches.length !== 1 || SH || PR) return; const tile = e.target.closest('.tile'), b = tile && $('[data-menu]', tile); if (!b || e.target.closest('button,a,input,textarea,iframe,[role=button],[tabindex],.cv')) return;
    const x = e.touches[0].clientX, y = e.touches[0].clientY; lp = { x, y, t: setTimeout(() => { lp = null; tx = null; const s = window.getSelection && getSelection(); s && s.removeAllRanges(); navigator.vibrate && navigator.vibrate(10); b.click(); lpAt = Date.now();
      const m = $('.menu'); if (m) { m.style.transformOrigin = '50% 0'; m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, x - m.offsetWidth / 2)) + scrollX + 'px'; m.style.top = Math.max(8, Math.min(y + 14, innerHeight - m.offsetHeight - 84)) + scrollY + 'px'; } }, 480) }; }, { passive: true });
  main.addEventListener('touchmove', e => { if (lp && Math.hypot(e.touches[0].clientX - lp.x, e.touches[0].clientY - lp.y) > 9) off(); }, { passive: true });
  ['touchend', 'touchcancel'].forEach(k => main.addEventListener(k, off, { passive: true }));
  /* El toque que sigue a una pulsación larga no cuenta como clic: si no, cerraría el menú recién abierto */
  addEventListener('click', e => { if (Date.now() - lpAt < 650 && !e.target.closest('.menu')) { e.stopPropagation(); e.preventDefault(); lpAt = 0; } }, true);
  main.addEventListener('contextmenu', e => { if (Date.now() - lpAt < 900) e.preventDefault(); }); }

/* ---- Arranque: silueta de carga y luego la coreografía ---- */
if (LK.q0 && LK.q0.f) S.flt = linkFlt(LK.q0.f);
LENS.wake(LK.q0);
setPer(S.pt); setPauta(S.pauta); setSpace(S.space); ctx(); BUILD[S.space][0](); exDeco(); built = S.space; $$('.tile', main).forEach(t => t.classList.add('sk'));
setTimeout(() => { $$('.tile', main).forEach(t => t.classList.remove('sk')); built = null; update(); askFromLink(); if (LK.q0) { const q = LK.q0; LK.q0 = null; setTimeout(() => linkAfter(q), 350); } }, RM ? 0 : 420);

$('#bRefresh').addEventListener('click', () => smxRefresh()); $('#bOut').addEventListener('click', () => smxSignOut()); $('#who').textContent = DB.email || '';
