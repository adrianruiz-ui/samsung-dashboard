/* ===== Vistas ===== */
const main = $('#main');
const poolSkip = (r, skip, extra) => { const keep = S.flt[skip]; delete S.flt[skip]; const out = pool(r, extra); if (keep != null) S.flt[skip] = keep; return out; };
const vtrOf = l => { const a = l.filter(isVid).map(o => o.vtr); return { v: mean(a), n: a.length, a }; };
const erOf = l => { const a = l.filter(isFeed).map(o => o.er); return { v: mean(a), n: a.length, a }; };
const MESES = [, 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const FL = { m: ['Mes', MESES], p: ['Red', PL], f: ['Formato', FM], c: ['Campaña', DB.c], sc: ['Subcampaña', DB.sc], pr: ['Producto', DB.pr], t: ['Tipo de contenido', DB.t], e: ['Etapa', DB.e], inf: ['Influencer', ['Sin influencer', 'Con influencer']] };
const tileHd = (eyebrow, id) => `<div class="hd"><div><div class="eyebrow">${eyebrow}</div><h2 id="${id}T"></h2></div><button class="more" data-menu="${id}" aria-label="Más opciones de esta tarjeta">⋯</button></div>`;
function toggleF(k, v) { const a = S.flt[k] || []; const i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); if (a.length) S.flt[k] = a; else delete S.flt[k]; return i < 0; }
function setFilter(k, v, fromEl) { if (toggleF(k, v)) fly(FL[k][1][v], fromEl, $('#chips')); update(); }

/* ---- Barra de contexto ---- */
const setSpace = seg($('#spaceSeg'), b => go(b.dataset.s));
const setPer = seg($('#perSeg'), b => { S.pt = b.dataset.p; update(); });
const setPauta = seg($('#pautaSeg'), b => { S.pauta = b.dataset.a; update(); });
$('#yearSeg').insertAdjacentHTML('beforeend', [...new Set([...DB.years, YEAR, 2027])].sort().map(y => `<button data-y="${y}" aria-pressed="${y === YEAR}">${y}</button>`).join(''));
const setYear = seg($('#yearSeg'), b => { if (+b.dataset.y === YEAR) return; try { localStorage.setItem('smx-year', b.dataset.y); } catch (e) {} setTimeout(() => location.reload(), 260); });
$('#selWeek').innerHTML = Array.from({ length: LAST }, (_, i) => `<option value="${LAST - i}">Semana ${LAST - i}</option>`).join('');
$('#selWeek').addEventListener('change', e => { S.end = +e.target.value; if (S.pt === 'y') { S.pt = 'w'; setPer('w'); } update(); });
function step(d) { if (S.pt === 'y') { S.pt = 'w'; setPer('w'); } else S.end = Math.max(LEN[S.pt] > LAST ? 1 : 1, Math.min(LAST, S.end + d * (S.pt === 'w' ? 1 : LEN[S.pt]))); update(); }
$('#bPrev').addEventListener('click', () => step(-1)); $('#bNext').addEventListener('click', () => step(1));
$('#bnav').addEventListener('click', e => { const b = e.target.closest('button'); b && go(b.dataset.s); });
function ctx() {
  const r = range(), pr = prevRange(), n = pool(r).length;
  $('#selWeek').value = S.end; $('#bNext').disabled = S.pt === 'y' || S.end >= LAST; $('#bPrev').disabled = S.pt === 'y' || r[0] <= 1;
  [$('#bNext'), $('#bPrev')].forEach(b => b.style.opacity = b.disabled ? .35 : 1);
  $('#sub').textContent = S.pt === 'y' ? `Año ${YEAR}, semanas 1 a ${LAST}` : r[0] === r[1] ? `Semana ${r[0]} de ${YEAR}` : `Semanas ${r[0]} a ${r[1]} de ${YEAR}`;
  $('#cmpv').textContent = pr ? 'vs ' + rangeTxt(pr) : S.pt === 'y' ? 'año completo' : 'sin periodo anterior';
  const nfl = Object.keys(S.flt).length; $('#bFlt').innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" style="stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round"><path d="M4 6h16M7 12h10M10 18h4"/></svg> Filtros${nfl ? ' · ' + nfl : ''}`;
  $('#chips').innerHTML = Object.keys(S.flt).map(k => `<button class="fchip" data-k="${k}" aria-label="Quitar filtro ${FL[k][0]}"><span>${FL[k][0]}: <b>${S.flt[k].length === 1 ? esc(FL[k][1][S.flt[k][0]]) : S.flt[k].length + ' elegidos'}</b></span><i>✕</i></button>`).join('');
  $$('#chips button').forEach(b => b.addEventListener('click', () => { delete S.flt[b.dataset.k]; update(); }));
  $('#state').textContent = `En vivo · corte ${DB.cut} · ${fmt(n)} posts`;
  $$('#bnav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === S.space));
}
addEventListener('scroll', () => $('#ctx').classList.toggle('small', scrollY > 60), { passive: true });

/* ---- Panel de filtros: selección múltiple por dimensión, con conteo de publicaciones del periodo ---- */
function openFilters(from) { openSheet(from, body => {
  const r = range(), sec = k => { const [name, vals] = FL[k], base = poolSkip(r, k), cnt = {}; base.forEach(o => cnt[o[k]] = (cnt[o[k]] || 0) + 1);
    let ids = Object.keys(cnt).map(Number).filter(i => vals[i] && vals[i] !== 'NA'); (S.flt[k] || []).forEach(i => ids.includes(i) || ids.push(i));
    ids.sort((a, b) => k === 'm' ? a - b : (cnt[b] || 0) - (cnt[a] || 0)); const long = ids.length > 14;
    return `<div class="fsec" data-k="${k}"><div class="fh"><b>${name}</b><span class="unit">${S.flt[k] ? S.flt[k].length + ' de ' : ''}${ids.length}</span>${long ? `<input type="search" placeholder="Buscar ${name.toLowerCase()}" aria-label="Buscar ${name}">` : ''}</div><div class="fopts${long ? ' long' : ''}">${ids.map(i => `<button class="opt" data-v="${i}" aria-pressed="${fHas(k, i)}">${esc(vals[i])}<small>${fmt(cnt[i] || 0)}</small></button>`).join('') || '<span class="note">Sin opciones en este periodo.</span>'}</div></div>`; };
  const draw = () => { const n = pool(r).length; body.innerHTML = `<div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-end;flex-wrap:wrap"><div><div class="eyebrow">Filtros · ${rangeTxt(r)}</div><h2>${fmt(n)} publicaciones con esta selección</h2></div><div style="display:flex;gap:8px"><button class="btn ghost" id="fClr">Limpiar todo</button><button class="btn" id="fOk">Ver resultados</button></div></div><div class="note">Puedes elegir varios valores en cada grupo. El número junto a cada opción son sus publicaciones en el periodo, con los demás filtros aplicados.</div>` + Object.keys(FL).map(sec).join('');
    $('#fClr', body).addEventListener('click', () => { S.flt = {}; update(); draw(); }); $('#fOk', body).addEventListener('click', closeSheet);
    $$('.opt', body).forEach(b => b.addEventListener('click', () => { const st = body.scrollTop; toggleF(b.closest('.fsec').dataset.k, +b.dataset.v); update(); draw(); body.scrollTop = st; }));
    $$('.fsec input', body).forEach(inp => inp.addEventListener('input', () => { const q = inp.value.trim().toLowerCase(); $$('.opt', inp.closest('.fsec')).forEach(o => o.hidden = q && !o.textContent.toLowerCase().includes(q)); })); };
  draw(); }, 'Filtros'); }
$('#bFlt').addEventListener('click', e => openFilters(e.currentTarget));

/* ---- Hoy ---- */
function buildHoy() {
  main.className = 'grid'; main.innerHTML = `
  <h3 class="chap s12"><b>1</b>¿Cumplimos las metas?</h3>
  <section class="tile s6" id="kV">${tileHd(term('VTR') + ' · videos de 0 a 30 s', 'kV')}<div class="row"><div class="big"><span class="roll"></span><small>%</small></div><span class="pill"></span></div><div class="chart"></div><div class="stats"></div><div class="note gap"></div></section>
  <section class="tile s6" id="kE">${tileHd(term('ER básico') + ' · feed de Instagram', 'kE')}<div class="row"><div class="big"><span class="roll"></span><small>%</small></div><span class="pill"></span></div><div class="chart"></div><div class="stats"></div><div class="note gap"></div></section>
  <h3 class="chap s12"><b>2</b>¿Qué cambió y qué hay que atender?</h3>
  <section class="tile s5" id="cm">${tileHd('<span id="cmEy"></span>', 'cm')}<div class="cmp" id="cmB"></div></section>
  <section class="tile s4" id="al">${tileHd('Pide atención', 'al')}<div id="alB"></div></section>
  <section class="tile s3" id="sg">${tileHd('Seguidores', 'sg')}<div class="big" style="font-size:36px"><span id="sgN">0</span></div><div class="note" id="sgS"></div><div class="empty"><b>Total por red: pendiente</b>La pestaña de captura de seguidores se conecta en la siguiente etapa.</div></section>
  <h3 class="chap s12"><b>3</b>¿Dónde se gana y dónde se pierde la meta?</h3>
  <section class="tile s6" id="fm">${tileHd(term('ER básico') + ' por formato · Instagram', 'fm')}<div class="bars" id="fmB"></div><div class="legend"><span><i style="background:var(--accent)"></i>Cumple la meta</span><span><i style="background:var(--ink3)"></i>Debajo de la meta</span><span><i style="background:var(--ink);width:2px"></i>Meta</span></div></section>
  <section class="tile s6" id="pl">${tileHd(term('VTR') + ' por red · videos de 0 a 30 s', 'pl')}<div class="bars" id="plB"></div><div class="legend"><span><i style="background:var(--accent)"></i>Cumple la meta</span><span><i style="background:var(--ink3)"></i>Debajo de la meta</span><span><i style="background:var(--ink);width:2px"></i>Meta</span></div></section>
  <h3 class="chap s12"><b>4</b>¿Qué piezas lo explican?</h3>
  <section class="tile s12" id="tp">${tileHd('Lo mejor y lo más bajo contra ' + term('lo típico') + ' · solo ' + term('orgánico'), 'tp')}<div class="two"><div><div class="eyebrow">Arriba de lo típico</div><div class="list" id="tpA"></div></div><div><div class="eyebrow">Debajo de lo típico</div><div class="list" id="tpB"></div></div></div></section>
  <section class="tile s12" style="flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><div class="eyebrow">Siguiente paso</div><h2>¿Qué decisiones creativas están detrás de estos números?</h2></div><button class="btn" id="goCre">Abrir Creatividad</button></section>`;
  $('#goCre').addEventListener('click', () => go('cre'));
}
const lastStatus = {};
/* Titular de una lista con meta: dice cuántas cumplen y cuál queda más lejos, solo con las que tienen datos suficientes */
function story(items, meta, one, many, none) { if (!items.length) return none; const ok = items.filter(x => x.n >= MINN); if (!ok.length) return `Menos de ${MINN} publicaciones por ${one}: aún no hay lectura`;
  const hit = ok.filter(x => x.v >= meta), worst = ok[ok.length - 1], best = ok[0];
  if (ok.length === 1) return `${best.label} promedia ${pct(best.v, 1)}, ${Math.abs(best.v - meta).toFixed(1)} puntos ${best.v >= meta ? 'arriba' : 'debajo'} de la meta`;
  if (!hit.length) return `Ningún ${one} llega a la meta de ${meta}%; ${best.label} es el más cercano con ${pct(best.v, 1)}`;
  if (hit.length === ok.length) return `Los ${ok.length} ${many} cumplen la meta de ${meta}%; ${best.label} va al frente con ${pct(best.v, 1)}`;
  return `${hit.length} de ${ok.length} ${many} ${hit.length === 1 ? 'cumple' : 'cumplen'} la meta de ${meta}%; ${worst.label} queda más lejos con ${pct(worst.v, 1)}`; }
function kpi(id, o) {
  const el = $('#' + id), r = range(), pr = prevRange(), cur = o.of(pool(r)), prev = pr ? o.of(pool(pr)) : null, yr = poolSkip([1, LAST], '_'), wk = {};
  for (let w = 1; w <= LAST; w++) { const x = o.of(yr.filter(p => p.w === w)); wk[w] = { v: x.v, n: x.n }; }
  if (o.need && !o.need()) { $('.roll', el).textContent = '—'; $('.roll', el).dataset.len = ''; $('.pill', el).className = 'pill flat'; $('.pill', el).textContent = 'No aplica'; head($('#' + id + 'T'), o.naTxt); $('.chart', el).innerHTML = `<div class="empty"><b>${o.naTxt}</b>Quita el filtro de red para ver este indicador.</div>`; $('.chart', el).dataset.sig = ''; $('.stats', el).innerHTML = ''; $('.gap', el).textContent = ''; return; }
  const ok = cur.v != null && cur.v >= o.meta, st = cur.v == null ? 'na' : ok ? 'good' : 'warn', pill = $('.pill', el);
  if (cur.v == null) { $('.roll', el).dataset.len = ''; $('.roll', el).textContent = '—'; } else roll($('.roll', el), cur.v.toFixed(2));
  pill.className = 'pill ' + (st === 'na' ? 'flat' : st) + (lastStatus[id] && lastStatus[id] !== st && st !== 'na' ? ' cross' : ''); lastStatus[id] = st;
  pill.textContent = st === 'na' ? 'Sin publicaciones' : ok ? '✓ Meta cumplida' : '! Debajo de la meta';
  const diff = cur.v == null ? 0 : cur.v - o.meta;
  head($('#' + id + 'T'), cur.v == null ? `Sin ${o.unit} en ${rangeTxt(r)}` : ok ? `${Math.abs(diff).toFixed(1)} puntos arriba de la meta de ${o.meta}%` : `${Math.abs(diff).toFixed(2)} puntos debajo de la meta de ${o.meta}%`);
  dotChart($('.chart', el), wk, { sig: id + JSON.stringify(S.flt) + S.pauta, meta: o.meta, max: o.max, unit: o.unit, aria: o.aria, pick: w => { S.end = w; if (S.pt === 'y') { S.pt = 'w'; setPer('w'); } update(); } });
  const hit = cur.a.filter(v => v >= o.meta).length, wks = []; for (let w = Math.max(1, r[1] - 11); w <= r[1]; w++) wks.push(!wk[w] || wk[w].v == null ? null : wk[w].v >= o.meta);
  const d = prev && prev.v != null && cur.v != null ? cur.v - prev.v : null;
  $('.stats', el).innerHTML = `<div class="stat"><span>${o.unit[0].toUpperCase() + o.unit.slice(1)}</span><b>${fmt(cur.n)}</b></div>
   <div class="stat"><span>${pr ? 'Contra ' + rangeTxt(pr) : 'Periodo anterior'}</span><b>${d == null ? '—' : (d >= 0 ? '+' : '−') + Math.abs(d).toFixed(2) + ' pts'}</b></div>
   <div class="ringw"><span class="rg0"></span><div class="stat"><span>Llegan solos a la meta</span><b>${cur.n ? Math.round(hit / cur.n * 100) + '%' : '—'}</b></div></div>
   <div class="stat"><span>Últimas 12 semanas</span><div class="streak" role="img" aria-label="${wks.filter(x => x).length} de ${wks.length} semanas con meta cumplida">${wks.map(x => `<i class="${x ? 'y' : ''}" style="${x == null ? 'opacity:.3' : ''}"></i>`).join('')}<span>${wks.filter(x => x).length} de ${wks.length} con meta</span></div></div>`;
  ring($('.rg0', el), cur.n ? hit / cur.n : 0, id + 'ring');
  $('.gap', el).textContent = (cur.v == null ? '' : ok ? `Margen sobre la meta: ${diff.toFixed(2)} puntos. ${fmt(cur.n - hit)} de ${fmt(cur.n)} ${o.unit} quedaron debajo.` : `Lo que falta: ${Math.abs(diff).toFixed(2)} puntos de promedio. ${fmt(cur.n - hit)} de ${fmt(cur.n)} ${o.unit} quedaron debajo de ${o.meta}%.`);
}
function updHoy() {
  const r = range(), pr = prevRange(), cur = pool(r), prv = pr ? pool(pr) : null;
  kpi('kV', { of: vtrOf, meta: META.vtr, max: 70, unit: 'videos', aria: 'VTR promedio por semana contra la meta de 25%' });
  kpi('kE', { of: erOf, meta: META.er, max: 14, unit: 'posts de feed', aria: 'ER básico promedio por semana contra la meta de 5%', need: () => !S.flt.p || fHas('p', IG), naTxt: 'La meta de ER aplica solo a Instagram' });
  /* Qué cambió */
  const A = l => ({ n: l.length, reach: l.reduce((s, o) => s + o.reach, 0), basic: l.reduce((s, o) => s + o.basic, 0), vtr: vtrOf(l).v, er: erOf(l).v });
  const M = [['Publicaciones', 'n', fmt], ['Alcance', 'reach', fmt], ['Interacciones básicas', 'basic', fmt], ['VTR 0 a 30 s', 'vtr', pct], ['ER feed Instagram', 'er', pct]];
  if (prv) { const a = A(cur), b = A(prv); let up = 0, dn = 0;
    $('#cmEy').textContent = `${rangeTxt(r)} contra ${rangeTxt(pr)}`;
    $('#cmB').innerHTML = M.map((m, k) => { const x = a[m[1]], y = b[m[1]], d = x != null && y ? (x - y) / y * 100 : null; d > 0 ? up++ : d < 0 && dn++; return `<div><span>${m[0]}</span><div class="pair" title="arriba: periodo anterior · abajo: actual"><i data-v="${y || 0}" data-m="${Math.max(x || 0, y || 0)}"></i><i data-v="${x || 0}" data-m="${Math.max(x || 0, y || 0)}"></i></div><b>${x == null ? '—' : m[2](x)}</b><span class="pill ${d == null ? 'flat' : d >= 0 ? 'good' : 'warn'}">${d == null ? 'sin base' : (d >= 0 ? '▲ ' : '▼ ') + Math.abs(d).toFixed(0) + '%'}</span></div>`; }).join('');
    $$('#cmB .pair i').forEach((i, k) => spring(kobj('pair' + k), +i.dataset.m ? i.dataset.v / i.dataset.m * 100 : 0, v => i.style.width = Math.max(0, v) + '%', { from: 0, delay: T.chart + k * 30 }));
    head($('#cmT'), dn > up ? `${dn} de 5 indicadores bajaron contra el periodo anterior` : up > dn ? `${up} de 5 indicadores subieron contra el periodo anterior` : 'El periodo quedó parejo contra el anterior');
  } else { $('#cmEy').textContent = 'El año por trimestre'; head($('#cmT'), `Así se movió ${YEAR} por trimestre`);
    $('#cmB').innerHTML = [[1, 13], [14, 26], [27, 39], [40, 53]].filter(q => q[0] <= LAST).map(q => [q[0], Math.min(q[1], LAST)]).map((q, k) => { const a = A(pool(q)); return `<div style="grid-template-columns:1fr auto auto auto"><span>T${k + 1} · ${rangeTxt(q)}</span><b>${fmt(a.n)} <small class="unit">posts</small></b><b>${pct(a.vtr, 1)} <small class="unit">VTR</small></b><b>${pct(a.er, 1)} <small class="unit">ER</small></b></div>`; }).join(''); }
  /* Pide atención: máximo tres */
  const al = [], er = erOf(cur), vt = vtrOf(cur);
  if (er.v != null && er.v < META.er && (!S.flt.p || fHas('p', IG))) al.push(['!', `ER de feed en ${pct(er.v)}`, `${(META.er - er.v).toFixed(2)} puntos debajo de la meta, con ${er.n} posts.`]);
  if (vt.v != null && vt.v < META.vtr) al.push(['!', `VTR en ${pct(vt.v)}`, `Debajo de la meta de 25% con ${vt.n} videos.`]);
  const low = PL.map((name, p) => ({ name, ...vtrOf(poolSkip(r, 'p', o => o.p === p)) })).filter(x => x.n >= MINN && x.v < META.vtr); if (low.length) al.push(['!', `${low.map(x => x.name).join(', ').replace(/, ([^,]*)$/, (m, a) => (/^I/.test(a) ? ' e ' : ' y ') + a)} debajo de 25% de VTR`, low.map(x => `${x.name} ${pct(x.v, 1)} con ${x.n} videos`).join(' · ')]);
  const quiet = PL.filter((n, p) => !poolSkip(r, 'p', o => o.p === p).length); if (quiet.length && S.pt !== 'y') al.push(['!', `Sin publicaciones en ${quiet.slice(0, 3).join(', ')}${quiet.length > 3 ? ' y ' + (quiet.length - 3) + ' más' : ''}`, `En ${rangeTxt(r)} no hay posts registrados en ${quiet.length === 1 ? 'esa red' : 'esas redes'}.`]);
  const bad = cur.filter(o => o.vtr > 100).length; if (bad) al.push(['!', `${bad} ${bad === 1 ? 'video' : 'videos'} con VTR mayor a 100%`, 'Conviene revisar la captura en Control.']);
  $('#alB').innerHTML = al.slice(0, 3).map(a => `<div class="alert"><i aria-hidden="true">${a[0]}</i><div>${esc(a[1])}<small>${esc(a[2])}</small></div></div>`).join('') || '<div class="alert ok"><i aria-hidden="true">✓</i><div>Nada urgente en este periodo<small>Las dos metas se cumplen y no hay capturas raras.</small></div></div>';
  head($('#alT'), al.length ? `${Math.min(3, al.length)} ${al.length === 1 ? 'punto' : 'puntos'} para revisar` : 'Todo en orden');
  /* Seguidores */
  const nf = cur.filter(o => o.nf != null); count($('#sgN'), nf.reduce((s, o) => s + o.nf, 0)); head($('#sgT'), 'Nuevos seguidores atribuidos a posts'); $('#sgS').textContent = `Suma de la columna «Nuevos seguidores» en ${fmt(nf.length)} posts que la traen.`;
  /* Barras */
  const byF = (l, f) => erOf(l.filter(o => o.f === f)), ig = poolSkip(r, 'f', o => o.p === IG), igP = pr ? poolSkip(pr, 'f', o => o.p === IG) : null;
  const fi = FM.map((n, f) => ({ key: n, id: f, label: n, sel: fHas('f', f), ...byF(ig, f), prev: igP ? byF(igP, f).v : null })).filter(x => x.n).sort((a, b) => b.v - a.v);
  bars($('#fmB'), fi, { id: 'fm', max: 10, meta: META.er, fmt: v => pct(v), pick: (i, b) => setFilter('f', i.id, b) });
  head($('#fmT'), story(fi, META.er, 'formato', 'formatos', 'Sin posts de feed en el periodo'));
  const pi = PL.map((n, p) => ({ key: n, id: p, label: n, color: PCOL[p], sel: fHas('p', p), ...vtrOf(poolSkip(r, 'p', o => o.p === p)), prev: pr ? vtrOf(poolSkip(pr, 'p', o => o.p === p)).v : null })).filter(x => x.n).sort((a, b) => b.v - a.v);
  bars($('#plB'), pi, { id: 'pl', max: 100, meta: META.vtr, unit: 'videos', fmt: v => pct(v, 1), pick: (i, b) => setFilter('p', i.id, b) });
  head($('#plT'), story(pi, META.vtr, 'red', 'redes', 'Sin videos de 0 a 30 s en el periodo'));
  /* Mejores y más bajos contra lo típico */
  const org = pool(r, o => !o.paid && o.ix != null).sort((a, b) => b.ix - a.ix), it = o => `<button class="item" data-i="${o.i}"><span class="thumb2" style="--pc:${PCOL[o.p]}">${FM[o.f].slice(0, 2).toUpperCase()}</span><p>${PL[o.p]} · ${FM[o.f]}<span>${o.d} · ${esc(DB.c[o.c] || '')} · ER ${pct(o.er)}</span></p><span class="x">${o.ix.toFixed(o.ix < 1 ? 2 : 1)}×<small>lo típico</small></span></button>`;
  $('#tpA').innerHTML = org.slice(0, 5).map(it).join('') || '<div class="note">Sin posts orgánicos comparables.</div>'; $('#tpB').innerHTML = org.length > 5 ? org.slice(-5).reverse().map(it).join('') : '';
  $$('#tp .item').forEach(b => b.addEventListener('click', () => openPost(P[+b.dataset.i], b)));
  head($('#tpT'), org.length ? `El mejor post rindió ${org[0].ix.toFixed(1)} veces lo típico de su red y formato` : 'Sin base para comparar en este periodo');
}

/* ---- Resultados ---- */
let sortK = 'n', sortD = -1, exD = 'f', exM = 'reach';
const DIM = { f: ['Formato', FM], p: ['Red', PL], c: ['Campaña', DB.c], sc: ['Subcampaña', DB.sc], pr: ['Producto', DB.pr], t: ['Tipo de contenido', DB.t], e: ['Etapa', DB.e], m: ['Mes', MESES] };
const MET = { reach: ['Alcance promedio', l => mean(l.map(o => o.reach)), fmt], basic: ['Interacciones básicas promedio', l => mean(l.map(o => o.basic)), fmt], er: ['ER básico promedio', l => mean(l.filter(o => o.er != null && o.f !== STORIES).map(o => o.er)), v => pct(v)], vtr: ['VTR promedio', l => mean(l.filter(o => o.vtr != null).map(o => o.vtr)), v => pct(v)] };
function buildRes() {
  main.className = 'grid'; main.innerHTML = `
  <h3 class="chap s12"><b>1</b>¿Cómo le fue a cada red?</h3>
  <section class="tile s12" id="rt"><div class="hd"><div><div class="eyebrow">Por red</div><h2 id="rtT"></h2></div><div style="display:flex;gap:8px"><button class="btn ghost" id="bDense"></button><button class="more" data-menu="rt" aria-label="Más opciones">⋯</button></div></div><div class="scroll" style="max-height:none"><table class="tbl cards" id="rtB"><thead><tr>${[['name', 'Red'], ['n', 'Posts'], ['reach', 'Alcance'], ['basic', 'Inter. básicas'], ['er', 'ER básico'], ['vtr', 'VTR 0 a 30 s']].map(c => `<th data-k="${c[0]}" tabindex="0">${c[1]} <span></span></th>`).join('')}<th>ER por semana</th></tr></thead><tbody></tbody></table></div></section>
  <h3 class="chap s12"><b>2</b>¿Cuánto rinde en promedio cada formato, red o campaña?</h3>
  <section class="tile s12" id="ex"><div class="hd"><div><div class="eyebrow">Consulta rápida</div><h2 id="exT"></h2></div><button class="more" data-menu="ex" aria-label="Más opciones">⋯</button></div><div style="display:flex;gap:8px;flex-wrap:wrap"><select id="exM" aria-label="Indicador">${Object.keys(MET).map(k => `<option value="${k}">${MET[k][0]}</option>`).join('')}</select><select id="exD" aria-label="Agrupar por">${Object.keys(DIM).map(k => `<option value="${k}">por ${DIM[k][0].toLowerCase()}</option>`).join('')}</select></div><div class="bars" id="exB"></div><div class="note">Promedio simple por publicación, con los filtros y la pauta elegidos arriba. Toca una barra para filtrar.</div></section>
  <h3 class="chap s12"><b>3</b>¿Cuándo publicamos?</h3>
  <section class="tile s5" id="cd">${tileHd('Publicaciones por día de la semana', 'cd')}<div class="bars" id="cdB"></div></section>
  <section class="tile s7" id="ca">${tileHd('Cada semana, día por día', 'ca')}<div id="caB"></div><div class="legend"><span><i style="background:var(--soft)"></i>Sin posts</span><span><i style="background:var(--accent);opacity:.35"></i>Pocos</span><span><i style="background:var(--accent)"></i>Muchos</span></div></section>`;
  $('#exM').value = exM; $('#exD').value = exD;
  $('#exM').addEventListener('change', e => { exM = e.target.value; updRes(); }); $('#exD').addEventListener('change', e => { exD = e.target.value; updRes(); });
  $('#bDense').addEventListener('click', () => { S.dense = !S.dense; updRes(); });
  $$('#rtB th[data-k]').forEach(th => { const f = () => { sortK === th.dataset.k ? sortD *= -1 : (sortK = th.dataset.k, sortD = -1); flip($('#rtB tbody'), 'tr', () => updRes(true)); }; th.addEventListener('click', f); th.addEventListener('keydown', e => e.key === 'Enter' && f()); });
}
function updRes() {
  const r = range();
  const rows = PL.map((name, p) => { const l = poolSkip(r, 'p', o => o.p === p), yr = poolSkip([1, LAST], 'p', o => o.p === p); return { p, name, n: l.length, reach: l.reduce((s, o) => s + o.reach, 0), basic: l.reduce((s, o) => s + o.basic, 0), er: mean(l.filter(o => o.er != null && o.f !== STORIES).map(o => o.er)), vtr: vtrOf(l).v, wk: Array.from({ length: LAST }, (_, i) => mean(yr.filter(o => o.w === i + 1 && o.er != null && o.f !== STORIES).map(o => o.er))) }; })
    .sort((a, b) => sortK === 'name' ? sortD * a.name.localeCompare(b.name) * -1 : sortD * ((a[sortK] ?? -1) - (b[sortK] ?? -1)));
  $('#rtB').classList.toggle('dense', S.dense); $('#bDense').textContent = S.dense ? 'Vista cómoda' : 'Vista compacta';
  $$('#rtB th[data-k]').forEach(th => { $('span', th).textContent = th.dataset.k === sortK ? (sortD < 0 ? '↓' : '↑') : ''; th.setAttribute('aria-sort', th.dataset.k === sortK ? (sortD < 0 ? 'descending' : 'ascending') : 'none'); });
  $('#rtB tbody').innerHTML = rows.map(x => `<tr data-key="${x.p}" style="${S.flt.p && !fHas('p', x.p) ? 'opacity:.4' : ''}"><td><i class="pdot" style="background:${PCOL[x.p]}"></i>${x.name}</td><td data-l="Posts">${fmt(x.n)}</td><td data-l="Alcance">${fmt(x.reach)}</td><td data-l="Inter. básicas" class="hidem">${fmt(x.basic)}</td><td data-l="ER básico">${pct(x.er)}</td><td data-l="VTR">${pct(x.vtr)}</td><td class="hidem">${spark(x.wk, r)}</td></tr>`).join('');
  $$('#rtB tbody tr').forEach(tr => tr.addEventListener('click', () => setFilter('p', +tr.dataset.key, tr.firstChild)));
  const tot = rows.reduce((s, x) => s + x.n, 0), topR = [...rows].sort((a, b) => b.reach - a.reach)[0];
  const allR = rows.reduce((s, x) => s + x.reach, 0); head($('#rtT'), tot ? `${topR.name} concentra ${Math.round(topR.reach / allR * 100)}% del alcance de ${fmt(tot)} publicaciones` : 'Sin publicaciones en el periodo');
  const [dn, dv] = DIM[exD], m = MET[exM], l = poolSkip(r, exD), g = {}; l.forEach(o => (g[o[exD]] ||= []).push(o));
  let items = Object.keys(g).map(k => ({ key: dv[k] || 'Sin dato', id: +k, label: dv[k] || 'Sin dato', v: m[1](g[k]), n: g[k].length, sel: fHas(exD, +k), color: exD === 'p' ? PCOL[k] : null })).filter(x => x.v != null && x.label !== 'NA').sort((a, b) => b.v - a.v);
  const more = items.length - 10; items = items.slice(0, 10); const ok = items.filter(x => x.n >= MINN), mx = Math.max(...(ok.length ? ok : items).map(x => x.v), 1) * 1.08;
  bars($('#exB'), items, { id: 'ex' + exD + exM, max: mx, fmt: m[2], pick: FL[exD] ? (i, b) => setFilter(exD, i.id, b) : null });
  head($('#exT'), ok.length ? `${ok[0].label} tiene el mayor ${m[0].toLowerCase()}${fOnly('p') != null && exD !== 'p' ? ' en ' + PL[fOnly('p')] : ''}: ${m[2](ok[0].v)}${more > 0 ? ` · primeros 10 de ${items.length + more}` : ''}` : items.length ? 'Pocas publicaciones por grupo: aún no hay lectura' : 'Sin datos para esta consulta');
  /* Calendario: semana por día */
  const all = pool(r), wd = o => o.wd, cnt = {}; let mxc = 1;
  all.forEach(o => { const k = o.w + '-' + wd(o); cnt[k] = (cnt[k] || 0) + 1; mxc = Math.max(mxc, cnt[k]); });
  const nW = r[1] - r[0] + 1, days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], tot7 = days.map((_, d) => all.filter(o => wd(o) === d).length), best = tot7.indexOf(Math.max(...tot7));
  $('#caB').innerHTML = nW <= 13 ? `<div class="cal" style="grid-template-columns:34px repeat(${nW},minmax(0,1fr))">${days.map((dn, d) => `<span>${dn}</span>` + Array.from({ length: nW }, (_, i) => { const c = cnt[(r[0] + i) + '-' + d] || 0; return `<i data-t="S${r[0] + i} · ${dn}: ${c} posts" style="${c ? `background:var(--accent);opacity:${.25 + .75 * c / mxc}` : ''};max-height:34px"></i>`; }).join('')).join('')}</div>`
    : `<div class="cal" style="grid-template-columns:34px repeat(${LAST},minmax(0,1fr));gap:2px">${days.map((dn, d) => `<span>${dn}</span>` + Array.from({ length: LAST }, (_, i) => { const c = cnt[(i + 1) + '-' + d] || 0; return `<i data-t="S${i + 1} · ${dn}: ${c} posts" style="border-radius:2px;${c ? `background:var(--accent);opacity:${.25 + .75 * c / mxc}` : ''}"></i>`; }).join('')).join('')}</div>`;
  $$('#caB i').forEach(i => { i.addEventListener('pointerenter', () => { const b = i.getBoundingClientRect(); tip(`<b>${i.dataset.t}</b>`, b.left + b.width / 2, b.top); }); i.addEventListener('pointerleave', untip); });
  const DN = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  bars($('#cdB'), DN.map((n, d) => ({ key: n, label: n, v: tot7[d], n: Math.max(MINN, tot7[d]) })), { id: 'cd', max: Math.max(...tot7, 1) * 1.05, fmt, unit: 'posts' }); $$('#cdB .bl small').forEach(x => x.remove());
  head($('#cdT'), all.length ? `${DN[best]} es el día con más publicaciones: ${fmt(tot7[best])} de ${fmt(all.length)}` : 'Sin publicaciones en el periodo');
  head($('#caT'), all.length ? `${fmt(all.length)} publicaciones en ${nW} ${nW === 1 ? 'semana' : 'semanas'}, ${(all.length / nW).toFixed(0)} por semana en promedio` : 'Sin publicaciones en el periodo');
}

/* ---- Creatividad ---- */
const CI = new Map();
function reading(L, vi, list, key) { const a = list.filter(o => L.get(o) === vi && o[key] != null).map(o => o[key]); if (a.length < 1) return { n: 0 }; const med = median(a); let lo = null, hi = null;
  if (a.length >= MINN) { const ck = L.k + vi + key + a.length + med; if (!CI.has(ck)) { const ms = []; for (let b = 0; b < 200; b++) { const s = []; for (let i = 0; i < a.length; i++) s.push(a[Math.floor(rnd(b * 977 + i * 31 + a.length) * a.length)]); ms.push(median(s)); } CI.set(ck, [quant(ms, .05), quant(ms, .95)]); } [lo, hi] = CI.get(ck); }
  return { n: a.length, med, lo, hi, clear: lo != null && (lo > 1 || hi < 1) }; }
const matOf = n => n >= 20 ? [2, 'Lectura firme'] : n >= MINN ? [1, 'Señal temprana'] : [0, 'Aún no se puede leer'];
const creList = () => pool(range(), o => !o.paid && o.f !== STORIES);
const say = (L, v, x, key) => { const d = (x.med - 1) * 100, m = key === 'ix' ? 'ER básico' : 'VTR'; return x.clear ? `${L.k} «${L.vals[v]}»: ${m} ${Math.abs(d).toFixed(0)}% ${d >= 0 ? 'arriba' : 'debajo'} de lo típico` : `${L.k} «${L.vals[v]}»: sin diferencia clara en ${m}`; };
function buildCre() {
  main.className = 'grid'; main.innerHTML = `
  <div class="s12 banner" id="ejBan" hidden>Modo ejemplo encendido: las etiquetas que aún no tienen datos llevan valores simulados en las últimas 12 semanas para mostrar cómo se verá la vista. No son resultados reales.</div>
  <section class="tile s12" style="flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between"><div><div class="eyebrow">Solo ${term('orgánico')}, contra ${term('lo típico')} de su red y formato · mínimo 8 posts</div><h2 id="crT"></h2></div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><div class="seg" id="varSeg" role="group" aria-label="Vara"><span class="thumb"></span><button data-v="er" aria-pressed="${S.vara === 'er'}">ER básico</button><button data-v="vtr" aria-pressed="${S.vara === 'vtr'}">VTR</button></div><button class="btn ghost" id="bEj"></button></div></section>
  <h3 class="chap s12"><b>1</b>¿Qué nos dicen las etiquetas hoy?</h3>
  <section class="tile s7" id="rd">${tileHd('Tres lecturas del periodo', 'rd')}<div id="rdB"></div></section>
  <section class="tile s5" id="mx">${tileHd('Subtítulos cruzado con IA', 'mx')}<div id="mxB"></div><div class="note">Cada celda: mediana del índice contra lo típico y número de posts. Contorno punteado: menos de 8.</div></section>
  <h3 class="chap s12"><b>2</b>¿Qué etiquetas ya se pueden leer?</h3>
  <div class="s12 lab3" id="labs"></div>
  <h3 class="chap s12"><b>3</b>¿Qué falta etiquetar y qué le llevamos al equipo creativo?</h3>
  <section class="tile s7" id="cv">${tileHd('Cobertura: posts orgánicos con cada etiqueta', 'cv')}<div class="bars" id="cvB"></div></section>
  <section class="tile s5" id="br">${tileHd('Brief de la semana', 'br')}<div id="brB" style="font-size:13.5px;display:flex;flex-direction:column;gap:8px"></div><div><button class="btn" id="bCopy">Copiar brief</button></div></section>
  <section class="tile s12" id="qd" hidden>${tileHd('Mapa de uso contra rendimiento · datos de ejemplo', 'qd')}<div id="qdB"></div></section>`;
  seg($('#varSeg'), b => { S.vara = b.dataset.v; updCre(); });
  $('#bEj').addEventListener('click', () => { S.ej = !S.ej; updCre(); });
  $('#bCopy').addEventListener('click', async e => { const t = $('#brB').innerText; let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (x) { try { const ta = h('<textarea style="position:fixed;opacity:0"></textarea>'); ta.value = t; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (y) {} } e.target.textContent = ok ? '✓ Copiado' : 'Selecciona el texto y copia'; setTimeout(() => e.target.textContent = 'Copiar brief', 1800); });
}
function updCre() {
  const key = S.vara === 'er' ? 'ix' : 'vx', list = creList(), r = range(), act = LABELS.filter(L => L.real || S.ej);
  $('#ejBan').hidden = !S.ej; $('#bEj').textContent = S.ej ? 'Apagar datos de ejemplo' : 'Ver con datos de ejemplo'; $('#qd').hidden = !S.ej;
  head($('#crT'), `${fmt(list.length)} posts orgánicos en ${rangeTxt(r)}; ${S.ej ? `12 etiquetas (${LABELS.filter(L => !L.real).length} simuladas)` : `${LABELS.filter(L => L.real).length} de 12 etiquetas tienen datos en ${YEAR}`}`);
  const all = []; act.forEach(L => L.vals.forEach((_, v) => { const x = reading(L, v, list, key); if (x.n >= MINN) all.push({ L, v, x }); }));
  const top = [...all].sort((a, b) => (b.x.clear - a.x.clear) || Math.abs(b.x.med - 1) - Math.abs(a.x.med - 1)).slice(0, 3);
  $('#rdB').innerHTML = top.map(t => { const x = t.x, d = x.med - 1, sc = .8, w = Math.min(50, Math.abs(d) / sc * 50); return `<div class="dv"><div>${esc(t.L.k)} «${esc(t.L.vals[t.v])}»${!t.L.real ? ' <span class="unit">ejemplo</span>' : ''}<small>${x.n} posts</small></div><div class="axis"><i class="${d >= 0 ? 'up' : 'down'}${x.clear ? '' : ' weak'}" data-w="${w}"></i><u style="left:${50 + Math.max(-50, Math.min(50, (x.lo - 1) / sc * 50))}%;width:${Math.max(1, Math.min(50, (x.hi - 1) / sc * 50) - Math.max(-50, (x.lo - 1) / sc * 50))}%"></u></div><b>${(d >= 0 ? '+' : '−') + Math.abs(d * 100).toFixed(0)}%<small><br>${x.clear ? 'diferencia clara' : 'sin diferencia clara'}</small></b></div>`; }).join('') + (top.length ? `<div class="legend" style="margin-top:10px"><span><i style="background:var(--accent)"></i>Arriba de lo típico</span><span><i style="background:var(--low)"></i>Debajo</span><span><i style="background:var(--dim)"></i>Sin diferencia clara</span><span><i style="background:var(--ink);height:2px;vertical-align:3px"></i>Rango probable</span><span>Línea central = lo típico</span></div>` : '<div class="empty"><b>Aún no hay lectura</b>Ningún valor junta 8 posts orgánicos en este periodo. Amplía a 4 semanas o trimestre.</div>');
  $$('#rdB .axis i').forEach((i, k) => spring(kobj('rd' + k), +i.dataset.w, v => i.style.width = Math.max(0, v) + '%', { from: 0, delay: T.chart + k * 60 }));
  head($('#rdT'), top.length ? (top.filter(t => t.x.clear).length ? `${top.filter(t => t.x.clear).length} ${top.filter(t => t.x.clear).length === 1 ? 'diferencia clara' : 'diferencias claras'} en ${S.vara === 'er' ? 'ER básico' : 'VTR'}` : `${S.vara === 'er' ? 'ER básico' : 'VTR'}: ninguna etiqueta se separa de lo típico en este periodo`) : 'Muestra insuficiente');
  /* Matriz real */
  const cell = (s, a) => { const v = list.filter(o => o.lab && o.lab[10] && o.lab[11] && +!!o.sub === s && +!!o.ia === a && o[key] != null).map(o => o[key]), m = median(v); return `<div style="border-radius:var(--r2);padding:12px;${v.length < MINN ? 'border:1.5px dashed var(--dim)' : 'background:var(--soft)'}"><div class="eyebrow">Subtítulos ${s ? 'sí' : 'no'} · IA ${a ? 'sí' : 'no'}</div><b style="font:500 22px var(--display)">${v.length >= MINN ? m.toFixed(2) + '×' : '—'}</b><div class="unit">${v.length} posts${v.length < MINN ? ' · muestra chica' : ''}</div></div>`; };
  $('#mxB').innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${cell(1, 0)}${cell(1, 1)}${cell(0, 0)}${cell(0, 1)}</div>`; { const c = [[1, 0], [1, 1], [0, 0], [0, 1]].map(([a, b]) => ({ t: `subtítulos ${a ? 'sí' : 'no'} e IA ${b ? 'sí' : 'no'}`, v: list.filter(o => o.lab && o.lab[10] && o.lab[11] && +!!o.sub === a && +!!o.ia === b && o[key] != null).map(o => o[key]) })).filter(x => x.v.length >= MINN).map(x => ({ ...x, m: median(x.v) })).sort((a, b) => b.m - a.m); head($('#mxT'), c.length > 1 ? (c[0].m - c[c.length - 1].m < .15 ? 'Las combinaciones rinden parecido: ninguna se separa' : `Rinde más: ${c[0].t}, con ${c[0].m.toFixed(2)}× lo típico`) : 'Faltan posts para comparar combinaciones'); }
  /* Tarjetas por etiqueta */
  $('#labs').innerHTML = LABELS.map((L, li) => { const on = L.real || S.ej, lab = on ? list.filter(o => L.get(o) != null) : [], n = lab.length, [mi, mt] = matOf(on ? Math.max(0, ...L.vals.map((_, v) => reading(L, v, list, key).n)) : 0);
    return `<button class="lcard" data-li="${li}" style="animation:rise .5s var(--ease) ${li * 50}ms backwards"><span class="mat m${mi}">${mt}</span><b>${L.k}${!L.real && S.ej ? ' <span class="unit">ejemplo</span>' : ''}</b><p>${L.q}</p><div class="prog"><i data-w="${list.length ? n / list.length * 100 : 0}"></i></div><em>${on ? `${fmt(n)} de ${fmt(list.length)} posts etiquetados` : 'Sin datos en ' + YEAR + ': se llena al etiquetar en la BDD'}</em></button>`; }).join('');
  $$('#labs .prog i').forEach((i, k) => spring(kobj('prog' + k), +i.dataset.w, v => i.style.width = Math.max(0, v) + '%', { from: 0, delay: T.chart + k * 30 }));
  $$('#labs .lcard').forEach(b => b.addEventListener('click', () => openLabel(LABELS[+b.dataset.li], b)));
  /* Cobertura por etiqueta */
  const cov = LABELS.map(L => { const n = (L.real || S.ej) ? list.filter(o => L.get(o) != null).length : 0; return { key: L.k, label: L.k, v: list.length ? n / list.length * 100 : 0, n }; }).sort((a, b) => b.v - a.v);
  const none = cov.filter(c => !c.n); bars($('#cvB'), cov.filter(c => c.n).map(c => ({ ...c, n: Math.max(c.n, MINN) })), { id: 'cv', max: 100, fmt: v => pct(v, 0), unit: 'posts' }); if (none.length) $('#cvB').insertAdjacentHTML('beforeend', `<div class="bsep"><b style="color:var(--ink)">Sin datos todavía (${none.length}):</b> ${none.map(c => c.label).join(', ')}. Se llenan al etiquetar las publicaciones en la BDD.</div>`); const full = cov.filter(c => c.v >= 99).length;
  head($('#cvT'), `${full} de 12 etiquetas están completas${S.ej ? ' en el ejemplo' : '; las otras ' + (12 - full) + ' aún no'}`);
  /* Brief */
  const clear = all.filter(t => t.x.clear).sort((a, b) => b.x.med - a.x.med), up = clear.filter(t => t.x.med > 1).slice(0, 2), dn = clear.filter(t => t.x.med < 1).slice(-2);
  $('#brB').innerHTML = `<div><b>Periodo:</b> ${rangeTxt(r)}, ${fmt(list.length)} posts orgánicos, vara ${S.vara === 'er' ? 'ER básico' : 'VTR'}.${S.ej ? ' Incluye datos de ejemplo.' : ''}</div><div><b>Repetir:</b> ${up.map(t => `${t.L.k} «${t.L.vals[t.v]}» (${t.x.med.toFixed(2)}×, ${t.x.n} posts)`).join('; ') || 'nada con diferencia clara todavía.'}</div><div><b>Revisar:</b> ${dn.map(t => `${t.L.k} «${t.L.vals[t.v]}» (${t.x.med.toFixed(2)}×, ${t.x.n} posts)`).join('; ') || 'nada con diferencia clara todavía.'}</div><div><b>Falta etiquetar:</b> ${LABELS.filter(L => !L.real).map(L => L.k).join(', ') || 'nada, las 12 etiquetas tienen datos'}.${S.ej ? ' (El ejemplo las simula.)' : ''}</div>`;
  head($('#brT'), 'Listo para pegar en el reporte');
  /* Mapa de valores (solo ejemplo) */
  if (S.ej) { const pts = [], tot = list.filter(o => o.w >= Math.max(1, LAST - 11)).length || 1; LABELS.filter(L => !L.real).forEach(L => L.vals.forEach((_, v) => { const a = reading(L, v, list, key); if (a.n >= MINN) pts.push({ t: L.k + ' · ' + L.vals[v], x: a.n / tot * 100, y: a.med, n: a.n }); }));
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y).concat(1), x0 = Math.min(...xs) - 2, x1 = Math.max(...xs) + 2, y0 = Math.min(...ys) - .06, y1 = Math.max(...ys) + .06;
    const W = 900, H = 320, X = v => 40 + (v - x0) / (x1 - x0) * (W - 220), Y = v => H - 34 - (v - y0) / (y1 - y0) * (H - 60), far = []; [...pts].sort((a, b) => Math.abs(b.y - 1) - Math.abs(a.y - 1)).forEach(p => { if (far.length < 4 && far.every(q => Math.abs(Y(q.y) - Y(p.y)) > 16 || Math.abs(X(q.x) - X(p.x)) > 190)) far.push(p); });
    $('#qdB').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa de valores de etiqueta, datos de ejemplo"><line x1="40" x2="${W - 180}" y1="${Y(1)}" y2="${Y(1)}" stroke="var(--ink3)"/><text x="${W - 20}" y="${H - 8}" text-anchor="end" font-size="11" fill="var(--ink2)">Uso: % de posts etiquetados con ese valor →</text><text x="44" y="20" font-size="11" fill="var(--ink2)">↑ ${S.vara === 'er' ? 'ER básico' : 'VTR'} contra lo típico</text><text x="44" y="${Y(1) - 6}" font-size="10" fill="var(--ink3)">1.00× = lo típico</text><text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="42" font-weight="600" fill="var(--ink)" opacity=".05">DATOS DE EJEMPLO</text>${pts.map((p, k) => `<circle data-k="${k}" cx="${X(p.x)}" cy="${Y(p.y)}" r="${4 + Math.sqrt(p.n) / 2}" fill="var(--accent)" fill-opacity=".55" stroke="var(--card)" stroke-width="2"/>`).join('')}${far.map(p => `<text x="${X(p.x) + 10}" y="${Y(p.y) + 4}" font-size="11" fill="var(--ink)">${esc(p.t)}</text>`).join('')}</svg>`;
    $$('#qdB circle').forEach(c => { const p = pts[+c.dataset.k]; c.addEventListener('pointerenter', e => tip(`<b>${esc(p.t)}</b><small>uso ${p.x.toFixed(0)}% · ${p.y.toFixed(2)}× lo típico · ${p.n} posts · ejemplo</small>`, e.clientX, e.clientY)); c.addEventListener('pointerleave', untip); });
    head($('#qdT'), 'Arriba a la izquierda: lo que rinde y casi no se usa'); }
}
function openLabel(L, from) { openSheet(from, body => { const on = L.real || S.ej, list = creList(), key = S.vara === 'er' ? 'ix' : 'vx';
  if (!on) { body.innerHTML = `<div class="eyebrow">Etiqueta creativa</div><h2>${L.k}: ${L.q}</h2><div class="empty"><b>Sin datos en ${YEAR}</b>Aquí verás cada valor contra lo típico en cuanto junte 8 posts orgánicos etiquetados.</div><div class="note">Valores que usa el modo ejemplo: ${L.vals.join(', ')}. El catálogo real es el de la BDD.</div>`; return; }
  const rows = L.vals.map((n, v) => ({ n, v, x: reading(L, v, list, key), posts: list.filter(o => L.get(o) === v && o[key] != null).sort((a, b) => b[key] - a[key]) })), sc = .8;
  body.innerHTML = `<div class="eyebrow">Etiqueta creativa${L.real ? '' : ' · datos de ejemplo'} · vara ${S.vara === 'er' ? 'ER básico' : 'VTR'}</div><h2>${L.q}</h2>
  <div>${rows.map(r => { const x = r.x, mi = matOf(x.n), ok = x.n >= MINN, d = ok ? x.med - 1 : 0, w = Math.min(50, Math.abs(d) / sc * 50); return `<div class="dv"><div>${esc(r.n)}<small>${x.n} posts · ${mi[1].toLowerCase()}</small></div><div class="axis">${ok ? `<i class="${d >= 0 ? 'up' : 'down'}${x.clear ? '' : ' weak'}" data-w="${w}"></i><u style="left:${50 + Math.max(-50, Math.min(50, (x.lo - 1) / sc * 50))}%;width:${Math.max(1, Math.min(50, (x.hi - 1) / sc * 50) - Math.max(-50, (x.lo - 1) / sc * 50))}%"></u>` : ''}</div><b>${ok ? (d >= 0 ? '+' : '−') + Math.abs(d * 100).toFixed(0) + '%' : '—'}<small><br>${ok ? (x.clear ? 'diferencia clara' : 'sin diferencia clara') : 'faltan ' + (MINN - x.n)}</small></b></div>`; }).join('')}</div>
  <div class="legend"><span><i style="background:var(--accent)"></i>Arriba de lo típico</span><span><i style="background:var(--low)"></i>Debajo</span><span><i style="background:var(--dim)"></i>Sin diferencia clara</span><span><i style="background:var(--ink);height:2px;vertical-align:3px"></i>Rango probable (90%)</span></div>
  <div class="two">${rows.filter(r => r.posts.length).slice(0, 2).map(r => `<div><div class="eyebrow">${esc(r.n)}: mejor y más bajo</div><div class="list">${[r.posts[0], r.posts[r.posts.length - 1]].filter((o, i, a) => a.indexOf(o) === i).map(o => `<button class="item" data-i="${o.i}"><span class="thumb2" style="--pc:${PCOL[o.p]}">${FM[o.f].slice(0, 2).toUpperCase()}</span><p>${PL[o.p]} · ${FM[o.f]}<span>${o.d} · ${esc(DB.c[o.c] || '')}</span></p><span class="x">${o[key].toFixed(1)}×</span></button>`).join('')}</div></div>`).join('')}</div>
  <div class="note">Índice = resultado del post ÷ mediana orgánica de su red y formato. El rango sale de remuestrear 200 veces los posts de cada valor.</div>`;
  $$('.axis i', body).forEach((i, k) => spring({}, +i.dataset.w, v => i.style.width = Math.max(0, v) + '%', { from: 0, delay: 200 + k * 60, kind: 'elastico' }));
  $$('.item', body).forEach(b => b.addEventListener('click', () => openPost(P[+b.dataset.i], b)));
}, L.k); }

/* ---- Control ---- */
function buildCtl() { main.className = 'grid'; main.innerHTML = `
  <h3 class="chap s12"><b>1</b>¿La captura está limpia y completa?</h3>
  <section class="tile s5" id="q1">${tileHd('Calidad de captura', 'q1')}<div class="cmp" id="q1B"></div></section>
  <section class="tile s7" id="q2">${tileHd('Publicaciones por red y semana', 'q2')}<div id="q2B"></div><div class="note">Cada celda es una semana. Vacía: sin publicaciones registradas.</div></section>
  <h3 class="chap s12"><b>2</b>¿Qué resultados conviene verificar antes de reportar?</h3>
  <section class="tile s7" id="q3">${tileHd('Resultados fuera de lo común · orgánico contra orgánico', 'q3')}<div id="q3B"></div></section>
  <section class="tile s5" id="q4">${tileHd('Cómo se calcula', 'q4')}<div>${Object.keys(GLOS).map(k => `<div class="read"><b>${k}</b><small>${GLOS[k]}</small></div>`).join('')}</div></section>`; }
function updCtl() { const r = range(), l = pool(r), links = {}; l.forEach(o => { if (o.link) links[o.link] = (links[o.link] || 0) + 1; });
  const Q = [['VTR mayor a 100%', o => o.vtr > 100], ['Alcance vacío o en cero', o => !o.reach], ['Sin ER básico (no Stories)', o => o.er == null && o.f !== STORIES], ['Con VTR pero sin duración', o => o.vtr != null && !o.dur], ['Sin enlace a la publicación', o => !o.link], ['Enlace repetido', o => o.link && links[o.link] > 1]].map(q => ({ t: q[0], list: l.filter(q[1]) }));
  $('#q1B').innerHTML = Q.map((q, k) => `<div style="grid-template-columns:1fr auto auto;cursor:${q.list.length ? 'pointer' : 'default'}" data-k="${k}" ${q.list.length ? 'tabindex="0" role="button"' : ''}><span>${q.t}</span><b>${fmt(q.list.length)}</b><span class="pill ${q.list.length ? 'warn' : 'good'}">${q.list.length ? '! Revisar' : '✓ Limpio'}</span></div>`).join('');
  $$('#q1B > div').forEach(d => { const q = Q[+d.dataset.k]; if (q.list.length) d.addEventListener('click', () => openSheet(d, b => { b.innerHTML = `<div class="eyebrow">Calidad de captura · ${rangeTxt(r)}</div><h2>${q.t}: ${fmt(q.list.length)} publicaciones</h2>` + postTable(q.list); wireTable(b); }, q.t)); });
  const tot = Q.reduce((s, q) => s + q.list.length, 0); head($('#q1T'), tot ? `${fmt(tot)} avisos en ${fmt(l.length)} publicaciones` : 'Captura limpia en este periodo');
  const cnt = {}; let mx = 1; poolSkip([1, LAST], 'p').forEach(o => { const k = o.p + '-' + o.w; cnt[k] = (cnt[k] || 0) + 1; mx = Math.max(mx, cnt[k]); });
  $('#q2B').innerHTML = `<div class="cal" style="grid-template-columns:70px repeat(${LAST},minmax(0,1fr));gap:2px">${PL.map((n, p) => `<span style="font-size:11px;color:var(--ink2)">${n}</span>` + Array.from({ length: LAST }, (_, i) => { const c = cnt[p + '-' + (i + 1)] || 0, inr = i + 1 >= r[0] && i + 1 <= r[1]; return `<i data-t="${n} · S${i + 1}: ${c} posts" style="border-radius:2px;${c ? `background:var(--${inr ? 'accent' : 'ink3'});opacity:${.3 + .7 * c / mx}` : ''}"></i>`; }).join('')).join('')}</div>`;
  $$('#q2B i').forEach(i => { i.addEventListener('pointerenter', () => { const b = i.getBoundingClientRect(); tip(`<b>${i.dataset.t}</b>`, b.left + b.width / 2, b.top); }); i.addEventListener('pointerleave', untip); });
  const gaps = PL.map((n, p) => { let g = 0; for (let w = r[0]; w <= r[1]; w++) if (!cnt[p + '-' + w]) g++; return [n, g]; }).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  head($('#q2T'), gaps.length ? `${gaps[0][0]} tiene ${gaps[0][1]} ${gaps[0][1] === 1 ? 'semana' : 'semanas'} sin publicaciones en el periodo` : 'Todas las redes publicaron cada semana del periodo');
  const out = l.filter(o => o.ix != null && (o.ix >= 3 || o.ix <= .2)).sort((a, b) => b.ix - a.ix); $('#q3B').innerHTML = out.length ? postTable(out, 12) : '<div class="alert ok"><i>✓</i><div>Nada fuera de lo común<small>Ningún post orgánico rindió 3 veces más o 5 veces menos que lo típico.</small></div></div>'; wireTable($('#q3B'));
  head($('#q3T'), out.length ? `${out.filter(o => o.ix >= 3).length} posts rindieron 3× o más; ${out.filter(o => o.ix <= .2).length} quedaron en una quinta parte` : 'Sin resultados atípicos'); head($('#q4T'), 'Definiciones que usa este tablero');
}

/* ---- Detalle y menú de cada tarjeta ---- */
const DET = {
  kV: () => ({ t: 'VTR · un punto por video', list: pool(range()).filter(isVid), get: o => o.vtr, meta: META.vtr, max: 100, f: v => pct(v, 0) }),
  kE: () => ({ t: 'ER básico · un punto por post de feed', list: pool(range()).filter(isFeed), get: o => o.er, meta: META.er, max: 15, f: v => pct(v, 1) }),
  fm: () => ({ t: 'ER básico por formato · Instagram', list: pool(range()).filter(isFeed), get: o => o.er, meta: META.er, max: 15, f: v => pct(v, 1) }),
  pl: () => ({ t: 'VTR por red', list: pool(range()).filter(isVid), get: o => o.vtr, meta: META.vtr, max: 100, f: v => pct(v, 0) }),
};
function openDetail(id, from) { const d = (DET[id] || (() => ({ t: 'Publicaciones del periodo', list: pool(range()) })))(), ttl = ($('#' + id + 'T') || {}).textContent || d.t;
  openSheet(from, body => { body.innerHTML = `<div><div class="eyebrow">${d.t} · ${rangeTxt(range())} · ${fmt(d.list.length)} publicaciones</div><h2>${esc(ttl)}</h2></div>${d.get ? '<div class="chart" id="dS"></div><div class="legend"><span><i style="background:var(--accent);border-radius:50%"></i>Llega a la meta</span><span><i style="background:var(--dim);border-radius:50%"></i>Debajo de la meta</span></div>' : ''}<div><button class="btn ghost" id="dTg">Ver datos en tabla</button></div><div id="dTb" hidden></div>`;
    d.get && d.list.length && strip($('#dS', body), d.list, d.get, { meta: d.meta, max: d.max, fmt: d.f, aria: d.t });
    const tb = $('#dTb', body); tb.innerHTML = postTable([...d.list].sort((a, b) => d.get ? d.get(b) - d.get(a) : b.reach - a.reach)); wireTable(tb);
    if (!d.get) tb.hidden = false, $('#dTg', body).hidden = true; $('#dTg', body).addEventListener('click', e => { tb.hidden = !tb.hidden; e.target.textContent = tb.hidden ? 'Ver datos en tabla' : 'Ocultar tabla'; }); }, d.t); }
document.addEventListener('click', e => { const old = $('.menu'); old && old.remove(); const b = e.target.closest('[data-menu]'); if (!b) return; e.stopPropagation(); const id = b.dataset.menu, tile = b.closest('.tile'), r = b.getBoundingClientRect();
  const m = h(`<div class="menu" role="menu"><button data-a="d">Abrir detalle</button><button data-a="t">Ver datos en tabla</button><button data-a="c">Copiar titular y cifra</button><button data-a="p">Presentar desde aquí</button></div>`); document.body.appendChild(m); m.style.left = Math.max(8, r.right - 200 + scrollX) + 'px'; m.style.top = r.bottom + 6 + scrollY + 'px';
  m.addEventListener('click', async ev => { const a = ev.target.dataset.a; if (a === 'd') openDetail(id, tile); if (a === 't') { openDetail(id, tile); const t = $('#dTg'); t && !t.hidden && t.click(); } if (a === 'c') { try { await navigator.clipboard.writeText(tile.innerText.split('\n').slice(0, 3).join(' · ')); } catch (x) {} } if (a === 'p') present(tile); }); });
main.addEventListener('dblclick', e => { const t = e.target.closest('.tile[id]'); if (t && !e.target.closest('button,.bar,select,svg')) openDetail(t.id, t); });

/* ---- Navegación ---- */
const BUILD = { hoy: [buildHoy, updHoy], res: [buildRes, updRes], cre: [buildCre, updCre], ctl: [buildCtl, updCtl] }; let built = null;
function build27() { const sp = { hoy: 'Hoy', res: 'Resultados', cre: 'Creatividad', ctl: 'Control' }[S.space], prevN = P.filter(o => o.w < 1).length; main.className = 'grid'; main.innerHTML = `
  <section class="tile s7 y27"><div><div class="eyebrow">${sp} · ${YEAR}</div><h2>${YEAR} todavía no tiene publicaciones en la BDD</h2></div>
   <ol><li>Este espacio se llena solo en cuanto se capture la primera semana.<small>El tablero lee la BDD en vivo; basta con actualizar la página.</small></li>
   <li>La semana 1 se compara contra la última semana de ${YEAR - 1}.<small>Así el reporte semanal no arranca en blanco.</small></li>
   <li>«Lo típico» de cada red y formato sale de ${YEAR - 1} hasta que ${YEAR} junte 8 posts por segmento.<small>Después cada año usa su propia base.</small></li>
   <li>Las etiquetas creativas se leen conforme se llenen en la BDD.<small>${DB.labs.join(', ')}.</small></li></ol>
   <div><button class="btn" id="b26">Ver ${YEAR - 1}</button></div></section>
  <section class="tile s5"><div><div class="eyebrow">Lo que se conserva</div><h2>${YEAR - 1} queda completo como histórico</h2></div>
   <div class="cmp"><div style="grid-template-columns:1fr auto"><span>Publicaciones de ${YEAR - 1}</span><b>${fmt(prevN)}</b></div><div style="grid-template-columns:1fr auto"><span>Semanas capturadas</span><b>${PREVLAST ? '1 a ' + PREVLAST : '—'}</b></div><div style="grid-template-columns:1fr auto"><span>Redes</span><b>${PL.length}</b></div></div>
   <div class="note">Las cifras de un año no se mezclan con las del otro: cada año se consulta con el selector de arriba.</div></section>`;
  $('#b26').addEventListener('click', () => { try { localStorage.setItem('smx-year', YEAR - 1); } catch (e) {} location.reload(); }); }
function update() { ctx(); save(); document.body.classList.toggle('y2027', EMPTY); if (EMPTY) { built = '27' + S.space; $('#sub').textContent = `Año ${YEAR}, sin publicaciones todavía`; $('#state').textContent = 'En vivo · sin publicaciones'; build27(); return; } if (built !== S.space) { built = S.space; BUILD[S.space][0](); $$('.tile', main).forEach((t, i) => t.style.animationDelay = i * 50 + 'ms'); } BUILD[S.space][1](); }
function go(s) { if (S.space === s) return; S.space = s; setSpace(s); scrollTo({ top: 0 }); update(); }

/* ---- Buscador unificado (Ctrl K) ---- */
function palette() { if ($('.pal')) return; const el = h('<div class="pal"><div><input placeholder="Busca una red, formato, campaña, producto, semana o acción" aria-label="Buscar"><div id="palL"></div></div></div>'); document.body.appendChild(el); const inp = $('input', el); inp.focus(); let sel = 0, res = [];
  const items = [...[['hoy', 'Hoy'], ['res', 'Resultados'], ['cre', 'Creatividad'], ['ctl', 'Control']].map(x => ({ t: x[1], k: 'Espacio', f: () => go(x[0]) })), ...Object.keys(FL).flatMap(k => FL[k][1].map((n, i) => ({ t: n, k: FL[k][0], f: () => { S.flt[k] = [i]; update(); } })).filter(x => x.t && x.t !== 'NA')),
    ...Array.from({ length: LAST }, (_, i) => ({ t: 'Semana ' + (LAST - i), k: 'Periodo', f: () => { S.end = LAST - i; S.pt = 'w'; setPer('w'); update(); } })), { t: 'Pregúntale a la base', k: 'Acción', f: () => openAsk() }, { t: 'Cambiar tema claro u oscuro', k: 'Acción', f: theme }, { t: 'Modo presentación', k: 'Acción', f: () => present() }, { t: 'Actualizar datos de la BDD', k: 'Acción', f: () => smxRefresh() }, { t: 'Cerrar sesión', k: 'Acción', f: () => smxSignOut() }, { t: 'Quitar todos los filtros', k: 'Acción', f: () => { S.flt = {}; update(); } }, { t: 'Solo orgánico', k: 'Pauta', f: () => { S.pauta = 'org'; setPauta('org'); update(); } }];
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), draw = () => { const q = norm(inp.value.trim().replace(/^s(\d+)$/i, 'semana $1')); res = items.filter(x => !q || norm(x.t).includes(q)).slice(0, 8); sel = Math.min(sel, Math.max(0, res.length - (inp.value.trim().length >= 3 ? 0 : 1))); $('#palL').innerHTML = res.map((x, i) => `<button class="${i === sel ? 'on' : ''}" data-i="${i}"><span>${esc(x.t)}</span><small>${x.k}</small></button>`).join('') + (inp.value.trim().length >= 3 ? `<button class="${res.length === sel ? 'on' : ''}" data-i="${res.length}"><span>Preguntar a la base: «${esc(inp.value.trim())}»</span><small>Pregunta</small></button>` : '') || '<div class="note" style="padding:16px 20px">Sin coincidencias.</div>'; };
  const close = () => el.remove(), run = i => { const x = res[i], qq = inp.value.trim(); close(); x ? x.f() : i === res.length && qq.length >= 3 && openAsk(qq); };
  inp.addEventListener('input', () => { sel = 0; draw(); }); inp.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { sel = Math.min(res.length - (inp.value.trim().length >= 3 ? 0 : 1), sel + 1); draw(); e.preventDefault(); } if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } if (e.key === 'Enter') run(sel); if (e.key === 'Escape') close(); e.stopPropagation(); });
  el.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); b ? run(+b.dataset.i) : e.target === el && close(); }); draw(); }
$('#bSearch').addEventListener('click', palette);

/* ---- Pregúntale a la base: el motor del dashboard anterior se carga al primer uso ---- */
let askReady = null;
function openAsk(q) { const ld = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error(src)); document.body.appendChild(s); });
  (askReady || (askReady = ld('ask-engine.js').then(() => ld('ask.js')))).then(() => askOpen(q)).catch(() => { askReady = null; }); }
$('#bAsk').addEventListener('click', () => openAsk());
/* Una pregunta que pidió otro año vuelve aquí después de recargar, con sus filtros */
try { const a = JSON.parse(sessionStorage.getItem('smx-ask-apply') || 'null'); if (a) { sessionStorage.removeItem('smx-ask-apply'); const src = { p: PL, f: FM, c: DB.c, sc: DB.sc, pr: DB.pr, t: DB.t, e: DB.e }, flt = { ...(a.st.flt.m ? { m: a.st.flt.m } : {}) };
  for (const k in src) { const ix = (a.names[k] || []).map(v => src[k].indexOf(v)).filter(i => i >= 0); if (ix.length) flt[k] = ix; }
  S.flt = flt; S.pauta = a.st.pauta; S.pt = a.st.pt; if (a.st.end) S.end = Math.min(LAST, a.st.end); S.space = 'res'; } } catch (e) {}

/* ---- Tema ---- */
function theme() { const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; document.documentElement.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('smx-theme', document.documentElement.dataset.theme); } catch (e) {} }
try { const t = localStorage.getItem('smx-theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
$('#bTheme').addEventListener('click', theme);

/* ---- Modo presentación: la cámara se acerca a cada tarjeta ---- */
let PR = null; const cam = {};
function present(start) { if (PR) return endPresent(); const tiles = $$('.tile', main).filter(t => t.offsetParent && !t.hidden); if (!tiles.length) return; scrollTo({ top: 0 }); PR = { tiles, i: Math.max(0, tiles.indexOf(start)), x: 0, y: 0, s: 1 };
  document.body.classList.add('present'); main.style.transformOrigin = '0 0'; const hud = h('<div id="phud"><button data-d="-1" aria-label="Anterior">←</button><span></span><button data-d="1" aria-label="Siguiente">→</button><button data-d="0">Salir</button></div>'); document.body.appendChild(hud);
  hud.addEventListener('click', e => { const d = e.target.dataset.d; if (d == null) return; +d ? focusTile(PR.i + +d) : endPresent(); }); setTimeout(() => focusTile(PR.i), 30); }
function focusTile(i) { if (!PR) return; PR.i = (i + PR.tiles.length) % PR.tiles.length; const t = PR.tiles[PR.i]; main.style.transform = ''; const m = main.getBoundingClientRect(), r = t.getBoundingClientRect(); const s = Math.min((innerWidth - 80) / r.width, (innerHeight - 140) / r.height, 2.2), x = innerWidth / 2 - (r.left + r.width / 2 - m.left) * s - m.left, y = (innerHeight - 50) / 2 - (r.top + r.height / 2 - m.top) * s - m.top;
  const ap = () => main.style.transform = `translate(${PR ? PR.x : 0}px,${PR ? PR.y : 0}px) scale(${PR ? PR.s : 1})`; ap();
  spring(kobj('camx'), x, v => { if (PR) { PR.x = v; ap(); } }, { from: 0, k: 90, c: 19 }); spring(kobj('camy'), y, v => { if (PR) { PR.y = v; ap(); } }, { from: 0, k: 90, c: 19 }); spring(kobj('cams'), s, v => { if (PR) { PR.s = v; ap(); } }, { from: 1, k: 90, c: 19 });
  PR.tiles.forEach(o => { o.style.opacity = o === t ? 1 : .12; o.style.transition = 'opacity .5s'; }); $('#phud span').textContent = `${PR.i + 1} de ${PR.tiles.length}`; }
function endPresent() { if (!PR) return; PR.tiles.forEach(o => o.style.opacity = ''); PR = null; ['camx', 'camy', 'cams'].forEach(k => { SP.delete(kobj(k)); REST.delete(kobj(k)); }); main.style.transition = 'transform .5s var(--ease)'; main.style.transform = ''; setTimeout(() => main.style.transition = '', 520); document.body.classList.remove('present'); $('#phud').remove(); }
$('#bPresent').addEventListener('click', () => present());

/* ---- Teclado y gestos ---- */
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return palette(); } if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.key === 'Escape') { if ($('.pal')) $('.pal').remove(); else if (SH) closeSheet(); else if (PR) endPresent(); untip(); return; }
  if (PR) { if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); focusTile(PR.i + 1); } if (e.key === 'ArrowLeft') focusTile(PR.i - 1); return; } if (SH) { if (e.key === 'Tab') { const f = $$('button,a,[tabindex="0"]', SH.el).filter(x => x.offsetParent); if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { f[f.length - 1].focus(); e.preventDefault(); } else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); } } return; }
  if (e.key === '?') { e.preventDefault(); return openAsk(); } if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); const sp = ['hoy', 'res', 'cre', 'ctl'][+e.key - 1]; if (sp) go(sp); if (e.key === 'f') openFilters($('#bFlt')); if (e.key === 't') theme(); if (e.key === 'p') present(); if (e.key === '/') { e.preventDefault(); palette(); } });
let tx = null; main.addEventListener('touchstart', e => { tx = e.target.closest('.chart,.scroll,svg') ? null : [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
main.addEventListener('touchend', e => { if (!tx || SH || PR) return; const dx = e.changedTouches[0].clientX - tx[0], dy = e.changedTouches[0].clientY - tx[1]; if (Math.abs(dx) > 70 && Math.abs(dy) < 40) step(dx < 0 ? 1 : -1); tx = null; }, { passive: true });

/* ---- Arranque: silueta de carga y luego la coreografía ---- */
setPer(S.pt); setPauta(S.pauta); setSpace(S.space); ctx(); BUILD[S.space][0](); built = S.space; $$('.tile', main).forEach(t => t.classList.add('sk'));
setTimeout(() => { $$('.tile', main).forEach(t => t.classList.remove('sk')); built = null; update(); }, RM ? 0 : 420);

$('#bRefresh').addEventListener('click', () => smxRefresh()); $('#bOut').addEventListener('click', () => smxSignOut()); $('#who').textContent = DB.email || '';
