/* ===== Señales de distribución: cómo viajó una pieza =====
   Compartidos, guardados, comentarios y clics de la publicación contra lo normal de su red y formato (orgánico, por persona alcanzada).
   Las tasas (recomendación, conversación, CTR) se leen tal cual de la base; aquí no se inventa ninguna. */
const DSIG = [['sh', 'Compartidos', 'trec', 'tasa de recomendación'], ['sv', 'Guardados'], ['cmt', 'Comentarios', 'tcon', 'tasa de conversación'], ['clk', 'Clics', 'ctr', 'CTR'], ['rp', 'Repost']];
const DSEG = {};
function distBase(o) { const key = o.p + '|' + o.f; if (DSEG[key]) return DSEG[key]; const all = P.filter(x => x.p === o.p && x.f === o.f && !x.paid && x.reach > 0), cur = all.filter(x => x.w >= 1), use = cur.length >= MINN ? cur : all.filter(x => x.w < 1), b = { n: use.length, base: cur.length >= MINN ? YEAR : YEAR - 1 };
  DSIG.forEach(s => { const v = use.filter(x => x[s[0]] != null).map(x => x[s[0]] / x.reach); b[s[0]] = v.length >= MINN ? median(v) : null; }); return DSEG[key] = b; }
function distOf(o) { if (!o.reach || o.f === STORIES) return null; const b = distBase(o), rows = DSIG.filter(s => o[s[0]] != null && !(s[0] === 'rp' && !o.rp)).map(s => { const m = b[s[0]], rt = !o.paid && m > 0 ? (o[s[0]] / o.reach) / m : null; return { k: s[0], n: s[1], v: o[s[0]], rate: s[2] && o[s[2]] != null ? `${s[3]} ${pct(o[s[2]])}` : '', x: rt, zero: !o.paid && m === 0 }; });
  if (!rows.length) return null; const ctx = [];
  if (o.imp > 0 && o.imp >= o.reach) ctx.push(['Frecuencia', `${(o.imp / o.reach).toFixed(1)} veces por persona`, 'impresiones ÷ alcance']);
  if (o.rnf != null && o.rf != null && o.rnf + o.rf > 0) ctx.push(['Fuera de la comunidad', `${Math.round(o.rnf / (o.rnf + o.rf) * 100)}% del alcance`, 'personas que no siguen la cuenta']);
  if (o.tw > 0) ctx.push(['Tiempo promedio de vista', `${o.tw >= 10 ? Math.round(o.tw) : o.tw.toFixed(1)} s${o.dur ? ' de ' + Math.round(o.dur) + ' s' : ''}`, 'por reproducción']);
  const rk = rows.filter(r => r.x != null && r.v > 0).sort((a, b) => b.x - a.x), top = rk[0], low = rk.filter(r => r.x < .7);
  const hl = o.paid ? 'Lleva pauta: sus señales se muestran sin comparar contra lo orgánico' : !rk.length ? (b.n < MINN ? 'Su red y formato todavía no juntan 8 publicaciones para comparar' : 'Sin señales de distribución registradas') : top.x >= 1.5 ? `Lo que más la movió: ${top.n.toLowerCase()}, ${top.x >= 10 ? Math.round(top.x) : top.x.toFixed(1)}× lo normal de su red y formato` : rk.length >= 2 && low.length === rk.length ? 'Se movió menos de lo normal en todas sus señales' : 'Se movió parecido a lo normal de su red y formato';
  return { rows, ctx, hl, base: b }; }
function distHTML(o) { const d = distOf(o); if (!d) return ''; const X = 3, w = x => Math.max(1.5, Math.min(100, x / X * 100)).toFixed(1);
  return `<div class="dsg"><div class="eyebrow">Cómo viajó · señales de distribución</div><b class="dsh">${d.hl}</b>
    <div class="dsr">${d.rows.map(r => `<div class="${r.x == null ? 'na' : r.x >= 1 ? 'ok' : 'lo'}"><span>${r.n}</span><b>${fmt(r.v)}${r.rate ? `<small>${r.rate}</small>` : ''}</b><div class="dst">${r.x == null ? '' : `<i style="width:${w(r.x)}%"></i>`}<u></u></div><em>${r.x == null ? (o.paid ? 'con pauta' : r.zero ? 'lo normal es cero' : 'sin base') : r.v === 0 ? 'sin registro' : `${r.x >= 10 ? Math.round(r.x) : r.x.toFixed(1)}× lo normal`}</em></div>`).join('')}</div>
    ${d.ctx.length ? `<div class="dsc">${d.ctx.map(c => `<div><span>${c[0]}</span><b>${c[1]}</b><small>${c[2]}</small></div>`).join('')}</div>` : ''}
    <div class="note">${o.paid ? '' : `La línea marca lo normal: la mediana por persona alcanzada entre las publicaciones orgánicas de ${PL[o.p]} · ${esc(FM[o.f])} de ${d.base.base}. `}Las tasas se leen tal cual de la base.</div></div>`; }

/* ===== Promedios por red y formato: la respuesta lista para cuando el cliente pregunta =====
   «¿Cuánto alcanza en promedio un carrusel en X?» Se elige la red, se toca el formato y la respuesta queda escrita para copiarla. */
let avP = null, avF = null, avRows = [];
const avTile = () => `<section class="tile s12" id="av"><div class="hd"><div><div class="eyebrow">Respuesta rápida · promedios por red y formato</div><h2 id="avT"></h2></div><div class="hdr"><button class="btn ghost" id="avC">Copiar respuesta</button></div></div>
  <div class="pills" id="avP" role="group" aria-label="Red"></div>
  <div class="scroll" style="max-height:none"><table class="tbl avt"><thead><tr><th>Formato</th><th>Publicaciones</th><th>Alcance promedio</th><th>Interacciones básicas promedio</th><th>ER básico promedio</th><th>VTR · videos de 0 a 30 s</th></tr></thead><tbody id="avB"></tbody></table></div>
  <div class="note" id="avN"></div></section>`;
function avWire() { $('#avP').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; avP = +b.dataset.p; avF = null; updAv(); });
  $('#avB').addEventListener('click', e => { const tr = e.target.closest('tr[data-f]'); if (!tr) return; avF = +tr.dataset.f; updAv(); });
  $('#avB').addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const tr = e.target.closest('tr[data-f]'); if (tr) { e.preventDefault(); avF = +tr.dataset.f; updAv(); $(`#avB tr[data-f="${avF}"]`).focus(); } });
  $('#avC').addEventListener('click', async e => { const x = avRows.find(q => q.f === avF); if (!x) return; const b = e.currentTarget; try { await navigator.clipboard.writeText(avSay(x, 1)); b.textContent = '✓ Copiada'; } catch (err) { b.textContent = 'No se pudo copiar'; } setTimeout(() => b.textContent = 'Copiar respuesta', 1600); }); }
const avPer = () => { const r = range(); return S.pt === 'y' ? `en ${YEAR}` : S.pt === 'm' ? `en ${capT(r).toLowerCase()} de ${YEAR}` : `en la semana ${r[0]} de ${YEAR}`; };
const avSay = (x, full) => { const pa = S.pauta === 'org' ? ', solo orgánico' : S.pauta === 'paid' ? ', solo con pauta' : ', con y sin pauta';
  let s = `${x.name}${avP >= 0 ? ' en ' + PL[avP] : ''}: en promedio alcanza ${fmt(x.reach)} personas y deja ${fmt(x.basic)} interacciones básicas`; if (!full) return s;
  if (x.er != null) s += `, con ER básico de ${pct(x.er)}`; if (x.vtr != null) s += ` y VTR de ${pct(x.vtr, 1)} en videos de 0 a 30 s`; return s + ` (${fmt(x.n)} ${x.n === 1 ? 'publicación' : 'publicaciones'} ${avPer()}${pa}).`; };
function updAv() { if (!$('#av')) return; const r = range(), kp = S.flt.p, kf = S.flt.f; delete S.flt.p; delete S.flt.f; const base = pool(r); if (kp != null) S.flt.p = kp; if (kf != null) S.flt.f = kf;
  const nets = PL.map((n, p) => p).filter(p => base.some(o => o.p === p)); if (avP == null) avP = fOnly('p') != null ? fOnly('p') : -1; if (avP >= 0 && !nets.includes(avP)) avP = -1;
  const pe = $('#avP'), sig = nets.join(); if (pe.dataset.sig !== sig) { pe.dataset.sig = sig; pe.innerHTML = `<button data-p="-1">Todas las redes</button>` + nets.map(p => `<button data-p="${p}"><i class="pdot" style="background:${PCOL[p]}"></i>${PL[p]}</button>`).join(''); } $$('button', pe).forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === avP));
  const l = avP >= 0 ? base.filter(o => o.p === avP) : base, g = {}; l.forEach(o => (g[o.f] ||= []).push(o));
  avRows = Object.keys(g).map(f => { const a = g[f], v = a.filter(isVid).map(o => o.vtr), e = +f === STORIES ? [] : a.filter(o => o.er != null).map(o => o.er); return { f: +f, name: FM[f], n: a.length, reach: mean(a.map(o => o.reach || 0)), basic: mean(a.filter(o => o.basic != null).map(o => o.basic)) || 0, er: e.length ? mean(e) : null, vtr: v.length ? mean(v) : null, vn: v.length }; }).sort((a, b) => b.n - a.n);
  if (!avRows.some(x => x.f === avF)) avF = avRows.length ? avRows[0].f : null; const sel = avRows.find(x => x.f === avF), ig = avP === IG;
  $('#avB').innerHTML = avRows.map(x => `<tr data-f="${x.f}" tabindex="0" class="${x.f === avF ? 'on' : ''}${x.n < MINN ? ' few' : ''}" aria-selected="${x.f === avF}"><td><b>${esc(x.name)}</b>${x.n < MINN ? '<small>pocos datos</small>' : ''}</td><td>${fmt(x.n)}</td><td>${fmt(x.reach)}</td><td>${fmt(x.basic)}</td><td>${x.er == null ? '<span class="unit">—</span>' : pct(x.er) + (ig ? `<small class="${x.er >= META.er ? 'ok' : ''}">${x.er >= META.er ? 'cumple la meta' : 'debajo de la meta'}</small>` : '')}</td><td>${x.vtr == null ? '<span class="unit">sin videos</span>' : pct(x.vtr, 1) + `<small class="${x.vtr >= META.vtr ? 'ok' : ''}">${x.vtr >= META.vtr ? 'cumple la meta' : 'debajo de la meta'} · ${x.vn} ${x.vn === 1 ? 'video' : 'videos'}</small>`}</td></tr>`).join('') || '<tr><td colspan="6"><div class="empty"><b>Sin publicaciones</b>No hay datos con estos filtros en el periodo.</div></td></tr>';
  head($('#avT'), sel ? avSay(sel) : 'Sin publicaciones para promediar en el periodo'); $('#avC').hidden = !sel;
  $('#avN').textContent = `Promedio simple por publicación ${avPer()}${S.pauta === 'all' ? ', con y sin pauta' : S.pauta === 'org' ? ', solo orgánico' : ', solo con pauta'}${Object.keys(S.flt).some(k => k !== 'p' && k !== 'f') ? ' y con los filtros elegidos arriba' : ''}. Toca un formato para dejar escrita su respuesta. Con menos de ${MINN} publicaciones el promedio todavía se mueve mucho.${S.pt !== 'y' ? ' Para una respuesta de todo el año, elige «Año completo» arriba.' : ''}`; }

/* ===== Intención y Signal como cortes =====
   Las dos etiquetas nuevas de 2027 se vuelven dimensiones: sirven para filtrar todo el tablero, agrupar la consulta rápida y armar el mapa.
   Cada una aparece sola en cuanto la base trae al menos una publicación etiquetada. */
const LCUT = {};
[['Intención', 'li'], ['Signal', 'ls']].forEach(([name, key]) => { const k = DB.labs.indexOf(name), cnt = {}; if (k >= 0) P.forEach(o => { const v = o.lab && o.lab[k]; if (v) cnt[v] = (cnt[v] || 0) + 1; });
  const vals = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]); LCUT[key] = vals.length ? [...vals, 'Sin etiquetar'] : []; if (vals.length) P.forEach(o => { const v = o.lab && o.lab[k]; o[key] = v ? vals.indexOf(v) : vals.length; }); });
if (LCUT.li.length) MAPH.li = ['Intención y formato', 'li', 'f', () => LCUT.li.map(v => v === 'Sin etiquetar' ? 'NA' : v), () => FM, 'intención', 'intenciones', 'Ninguna'];
if (LCUT.ls.length) MAPH.ls = ['Signal y campaña', 'ls', 'c', () => LCUT.ls.map(v => v === 'Sin etiquetar' ? 'NA' : v), () => DB.c, 'signal', 'signals', 'Ningún'];

/* ===== Avance de etiquetado creativo (Control) =====
   Qué tanto de lo publicado ya trae sus etiquetas creativas, por red y por etiqueta, y cuáles piezas faltan.
   En 2027 cuentan las doce etiquetas de la base; en años anteriores, solo las que ese año sí se capturaban. */
const lbNeed = () => { const yr = P.filter(o => o.w >= 1); return DB.labs.map((n, k) => k).filter(k => YEAR >= 2027 || yr.some(o => o.lab && o.lab[k])); };
const lbTile = () => `<section class="tile s12" id="lb">${tileHd('Avance de etiquetado creativo · lo que alimenta a Creatividad', 'lb')}<div class="lbg"><div><div class="lbs">Por red · publicaciones con todas sus etiquetas</div><div id="lbR"></div></div><div><div class="lbs">Por etiqueta · de la que más falta a la más completa</div><div id="lbL"></div></div></div><div class="note" id="lbN"></div></section>`;
function updLb() { if (!$('#lb')) return; const r = range(), l = pool(r), need = lbNeed(), miss = o => need.filter(k => !(o.lab && o.lab[k])).length, done = l.filter(o => !miss(o)), per = rangeTxt(r);
  const row = (name, tot, ok, list, dot) => { const p = tot ? ok / tot : 0, full = tot > 0 && ok === tot; return `<button class="lbr${full ? ' ok' : ''}" ${tot - ok ? '' : 'disabled'}><span>${dot ? `<i class="pdot" style="background:${dot}"></i>` : ''}${esc(name)}</span><div class="lbt"><i style="width:${(p * 100).toFixed(1)}%"></i></div><b>${Math.round(p * 100)}%</b><em>${full ? 'completo' : `faltan ${fmt(tot - ok)}`}</em></button>`; };
  if (!l.length || !need.length) { $('#lbR').innerHTML = `<div class="empty"><b>${!l.length ? 'Sin publicaciones' : 'Sin etiquetas que revisar'}</b>${!l.length ? 'No hay publicaciones con estos filtros en el periodo.' : `En ${YEAR} la base no registró etiquetas creativas.`}</div>`; $('#lbL').innerHTML = ''; head($('#lbT'), !l.length ? 'Sin publicaciones para revisar su etiquetado' : `${YEAR} no tiene etiquetas creativas capturadas`); sum('lb', ''); $('#lbN').textContent = ''; return; }
  const nets = PL.map((n, p) => { const a = l.filter(o => o.p === p); return { n, p, a, ok: a.filter(o => !miss(o)).length }; }).filter(x => x.a.length), labs = need.map(k => { const a = l.filter(o => !(o.lab && o.lab[k])); return { k, n: DB.labs[k], a, ok: l.length - a.length }; }).sort((a, b) => a.ok - b.ok);
  $('#lbR').innerHTML = nets.map(x => row(x.n, x.a.length, x.ok, null, PCOL[x.p])).join(''); $('#lbL').innerHTML = labs.map(x => row(x.n, l.length, x.ok)).join('');
  const open = (el, ttl, list, why) => openSheet(el, bd => { bd.innerHTML = `<div class="eyebrow">Etiquetado creativo · ${per}</div><h2>${ttl}</h2><div class="find"><b>Qué hacer</b>${why}</div>` + postTable(list); wireTable(bd); }, 'Etiquetado creativo');
  $$('#lbR .lbr').forEach((b, i) => b.addEventListener('click', () => { const x = nets[i], list = x.a.filter(miss); open(b, `${x.n}: ${fmt(list.length)} ${list.length === 1 ? 'publicación sin terminar de etiquetar' : 'publicaciones sin terminar de etiquetar'}`, list, `A cada una le falta al menos una de las ${need.length} etiquetas creativas. Se llenan en la pestaña de ${x.n} de la base; abre cada ficha para ver cuáles faltan.`); }));
  $$('#lbL .lbr').forEach((b, i) => b.addEventListener('click', () => { const x = labs[i]; open(b, `${x.n}: ${fmt(x.a.length)} ${x.a.length === 1 ? 'publicación sin esta etiqueta' : 'publicaciones sin esta etiqueta'}`, x.a, `Falta llenar la columna «${x.n}» en la base. Sin ella, estas piezas no entran a la lectura de esa decisión en Creatividad.`); }));
  const p = done.length / l.length, k10 = Math.round(p * 10); head($('#lbT'), done.length === l.length ? `Todo etiquetado: las ${fmt(l.length)} publicaciones de ${per} traen sus ${need.length} etiquetas` : !done.length ? `Ninguna de las ${fmt(l.length)} publicaciones de ${per} tiene todavía sus ${need.length} etiquetas` : `${k10 === 0 ? 'Menos de 1' : k10 === 10 ? 'Casi 10' : k10} de cada 10 publicaciones de ${per} ya ${k10 === 1 || k10 === 0 ? 'trae' : 'traen'} sus ${need.length} etiquetas`);
  sum('lb', done.length === l.length ? '✓ Completo' : `Faltan ${fmt(l.length - done.length)}`, done.length === l.length ? 'good' : 'flat');
  $('#lbN').textContent = (YEAR >= 2027 ? `Cuentan las ${need.length} etiquetas creativas de la base.` : `En ${YEAR} solo se capturaban ${need.map(k => DB.labs[k]).join(', ')}: son las que cuentan aquí.`) + ' Toca una red o una etiqueta para ver las piezas que faltan.'; }

/* ---- Selección sin publicaciones: un solo estado claro, con las salidas que sí tienen datos ---- */
function noRes() {
  const r = S.space === 'cre' ? creRange() : range(); let el = $('#nores');
  if (pool(r).length) { el && el.remove(); return false; }
  const n = x => `${fmt(x)} ${x === 1 ? 'publicación' : 'publicaciones'}`, ks = Object.keys(S.flt).filter(k => FL[k]), acts = [];
  ks.forEach(k => { const c = poolSkip(r, k).length; if (c) acts.push([`f:${k}`, `Quitar «${FL[k][0]}: ${S.flt[k].length === 1 ? FL[k][1][S.flt[k][0]] : S.flt[k].length + ' elegidos'}»`, n(c)]); });
  if (ks.length > 1) { const keep = S.flt; S.flt = {}; const c = pool(r).length; S.flt = keep; if (c) acts.push(['f:*', 'Quitar todos los filtros', n(c)]); }
  if (S.pauta !== 'all') { const keep = S.pauta; S.pauta = 'all'; const c = pool(r).length; S.pauta = keep; if (c) acts.push(['a', 'Ver orgánico y pauta juntos', n(c)]); }
  if (S.pt !== 'y' && S.space !== 'cre') { let best = null; for (let d = 1; d <= LAST && !best; d++) for (const w of [S.end - d, S.end + d]) if (w >= 1 && w <= LAST) { const c = pool([w, w]).length; if (c) { best = [w, c]; break; } }
    if (best) acts.push([`w:${best[0]}`, `Ir a la semana ${best[0]}, la más cercana con datos`, n(best[1])]); const y = pool([1, LAST]).length; if (y) acts.push(['y', `Ver todo ${YEAR}`, n(y)]); }
  const what = [S.pauta === 'org' ? 'orgánicas' : S.pauta === 'paid' ? 'con pauta' : '', ks.length ? 'con ' + ks.map(k => `${FL[k][0].toLowerCase()} ${S.flt[k].length === 1 ? FL[k][1][S.flt[k][0]] : 'en ' + S.flt[k].length + ' opciones'}`).join(' y ') : ''].filter(Boolean).join(' ');
  if (!el) { el = h('<section class="tile s12" id="nores" data-noxp="1" aria-live="polite"></section>'); main.prepend(el); }
  if (setH(el, `<div class="nri" aria-hidden="true"><svg viewBox="0 0 64 64" width="64" height="64">${[0, 1, 2, 3, 4].map(c => [0, 1, 2, 3].map(q => `<circle cx="${10 + c * 11}" cy="${52 - q * 11}" r="4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.4 2.4" opacity="${q <= [1, 3, 2, 0, 1][c] ? 1 : 0}"/>`).join('')).join('')}</svg></div>
    <div><div class="eyebrow">${esc(capT(r))} · ${SNAME[S.space]}</div><h2>Ninguna publicación coincide con esta selección</h2>
    <p class="note">En ${esc(rangeTxt(r))} no hay publicaciones${what ? ' ' + esc(what) : ''}. ${acts.length ? 'No es un error de la base: así quedó la combinación. Estas salidas sí tienen datos:' : `Esta combinación tampoco tiene publicaciones en el resto de ${YEAR}.`}</p>
    <div class="nra">${acts.map((a, i) => `<button class="btn${i ? ' ghost' : ''}" data-a="${a[0]}">${esc(a[1])}<small>${a[2]}</small></button>`).join('') || '<button class="btn" data-a="f:*">Quitar los filtros</button>'}</div></div>`))
    $$('.nra button', el).forEach(b => b.addEventListener('click', () => { const a = b.dataset.a; if (a === 'f:*') S.flt = {}; else if (a[0] === 'f') delete S.flt[a.slice(2)]; else if (a === 'a') { S.pauta = 'all'; setPauta('all'); } else if (a === 'y') { S.pt = 'y'; setPer('y'); } else { S.end = +a.slice(2); S.pt = 'w'; setPer('w'); } update(); }));
  return true;
}
