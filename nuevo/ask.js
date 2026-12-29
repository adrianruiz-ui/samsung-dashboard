/* Pregúntale a la base: adaptador de datos e interfaz.
   El motor (ask-engine.js) es el del dashboard anterior, sin cambios. Aquí solo se le entregan las publicaciones
   de la BDD 2027 con la forma que espera y se dibuja la respuesta con el sistema visual del tablero nuevo. */
(function () {
  const A = window.ASK, nrm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '').toLowerCase();
  let POSTS = null, loading = null;

  /* Cada fila de la hoja pasa por el normalizador original. Intención ocupa el lugar de Objetivo (decisión del 24-dic). */
  function toPosts(tabs) {
    const out = [], keys = Object.keys(A.COL_MAP);
    for (const t of tabs) { const v = t.values; if (!v.length) continue; const H = v[0].map(nrm), at = keys.map(k => H.indexOf(nrm(k))), iInt = H.indexOf('intencion'), iObj = H.indexOf('objetivo');
      for (let i = 1; i < v.length; i++) { const r = v[i], row = {}; keys.forEach((k, j) => { if (at[j] >= 0) row[k] = r[at[j]] ?? ''; });
        if (iObj < 0 && iInt >= 0) row['Objetivo'] = r[iInt] ?? '';
        const p = A.normalizeRow(row, t.plat); if (!p) continue;
        p._row = i + 2; const cy = A.calYear(p), dd = A.parseDate(p.date); let wy = cy;
        if (p.week != null && dd) { if (p.week <= 2 && dd.getMonth() === 11) wy = dd.getFullYear() + 1; else if (p.week >= 50 && dd.getMonth() === 0) wy = dd.getFullYear() - 1; }
        p._wy = wy; p.wk = (p.week != null && wy) ? wy * 100 + (+p.week) : null; out.push(p); } }
    return out;
  }
  const load = () => loading || (loading = window.smxRaw().then(tabs => { POSTS = toPosts(tabs); return POSTS; }).catch(e => { loading = null; throw e; }));

  const EXAMPLES = A.ASK_EXAMPLES.map(g => ({ t: g.t, q: g.q.map(x => x.replace('octubre 2025', 'octubre 2026')) }));
  const CAPS = [['Métricas de posts', 'Alcance, reproducciones, interacciones, ER básico y total, VTR, CTR, comentarios, compartidos, guardados, duración y tiempo de vista. Totales, promedios por post o medianas.'],
    ['Filtros en tus palabras', 'Plataforma, formato, campaña, subcampaña, producto, influencer, Stay & Play o Tendencia, orgánico o pauta, etapa, duración («menos de 30 s»), con o sin subtítulos o IA.'],
    ['Fechas', '«Octubre 2026», «hace 2 semanas», «semana 41», «del 1 al 15 de octubre», «Q3», «primer semestre», «los lunes», «últimos 30 días», «este año».'],
    ['Rankings y comparaciones', 'Mejores y peores posts; mejor formato, duración, día, horario, campaña, producto o influencer; X contra Y; contra el resto; contra el mes pasado.'],
    ['Copys (TikTok, X y Threads)', 'Lo que dice el texto («posts que digan Mundial», «#GalaxyAI»), su intención, si abre con pregunta, lleva hashtags o link o lo firma el CM.'],
    ['Control', 'KPIs de cuenta (también por semana o mes), anomalías, pendientes de captura, ritmo de publicación, último dato capturado y definiciones («¿qué es el VTR?»).']];
  const HELP = ['VTR de TikTok este mes', '¿Qué formato funciona mejor en Instagram?', 'Los 10 posts con más alcance de septiembre', '¿Cuánto duran los Stay & Play?'];
  const x = esc, F = A.fmt, M = A.ASK_METRICS;

  function delta(d) { if (!d) return ''; const flat = Math.abs(d.d) < 0.05; return `<span class="adl ${flat || d.neutral ? '' : d.up ? 'up' : 'dn'}">${flat ? '·' : d.up ? '↑' : '↓'} ${x(d.txt)}</span>`; }
  function postTable(posts, mk, ranked, limit, extra) {
    const m = mk ? M[mk] : null, showVtr = posts.some(p => p.vtr > 0), em = m && !['reach', 'ber', 'vtr', 'posts'].includes(mk), yNow = new Date().getFullYear();
    return `<div class="atw"><table class="atb"><thead><tr>${ranked ? '<th class="r">#</th>' : ''}<th>Fecha</th><th>Red</th><th>Formato</th><th>Campaña</th>${extra ? `<th>${x(extra.label)}</th>` : ''}${em ? `<th class="r">${x(m.label)}</th>` : ''}<th class="r">Alcance</th><th class="r">ER básico</th>${showVtr ? '<th class="r">VTR</th>' : ''}</tr></thead><tbody>` +
      posts.slice(0, limit).map((p, i) => { const y = A.askD(p).y; return `<tr data-post="${i}" tabindex="0">${ranked ? `<td class="r dim">${i + 1}</td>` : ''}<td class="nw">${x(A.dateShort(p.date))}${y && y !== yNow ? ` '${String(y).slice(2)}` : ''}</td><td>${x(p.platform)}</td><td>${x(p.format || '—')}${p.duration > 0 && mk !== 'dur' ? `<span class="dim"> · ${x(A.askSec(p.duration))}</span>` : ''}</td><td class="cut">${x(p.campaign || p.product || '—')}${p.subcampaign && !/^(n\/?a|na)$/i.test(p.subcampaign) ? `<span class="dim"> / ${x(p.subcampaign)}</span>` : ''}</td>${extra ? `<td class="cut">${x(extra.get(p))}</td>` : ''}${em ? `<td class="r b">${x(m.fmt(A.askPV(m, p)))}</td>` : ''}<td class="r${mk === 'reach' ? ' b' : ''}">${F(p.reach)}</td><td class="r${mk === 'ber' ? ' b' : ''}">${M.ber.pv(p) != null ? A.erFmt(p.basic_er) : '—'}</td>${showVtr ? `<td class="r${mk === 'vtr' ? ' b' : ''}">${p.vtr > 0 ? A.erFmt(p.vtr) : '—'}</td>` : ''}</tr>`; }).join('') + '</tbody></table></div>';
  }
  function groupTable(res) {
    const mk = res.metricK || res.spec.metrics[0], m = M[mk], max = Math.max(1e-9, ...res.rows.filter(r => r.v != null && !r.low).map(r => Math.abs(r.v))), best = res.kind === 'group' ? res.best && res.best.label : res.headline && res.headline.value;
    return `<div class="atw"><table class="atb"><thead><tr><th>${x(res.groupLabel || 'Comparación')}</th><th class="r">Posts</th><th>${x(A.askModeLabel(mk, res.spec.mode))}</th>${mk !== 'ber' ? '<th class="r">ER básico</th>' : ''}${mk !== 'vtr' ? '<th class="r">VTR</th>' : ''}${mk !== 'reach' ? '<th class="r">Alcance prom.</th>' : ''}</tr></thead><tbody>` +
      res.rows.map(r => { const b = r.label === best && !r.low; return `<tr class="${r.low ? 'low' : ''}"><td class="${b ? 'b' : ''}">${x(r.label)}</td><td class="r dim">${F(r.n)}</td><td><div class="agb"><i><u class="${b ? 'on' : ''}" style="width:${r.v == null || r.low ? 0 : Math.max(2, Math.abs(r.v) / max * 100).toFixed(1)}%"></u></i><span class="${b ? 'b' : ''}">${r.v == null ? '—' : x(m.fmt(r.v))}</span></div></td>${mk !== 'ber' ? `<td class="r">${r.s.nBer ? A.erFmt(r.s.ber) : '—'}</td>` : ''}${mk !== 'vtr' ? `<td class="r">${r.s.nVtr ? A.erFmt(r.s.vtr) : '—'}</td>` : ''}${mk !== 'reach' ? `<td class="r">${F(r.n ? r.s.reach / r.n : null)}</td>` : ''}</tr>`; }).join('') +
      `</tbody></table></div>${res.minN > 1 && res.rows.some(r => r.low) ? `<div class="note">En gris: grupos con menos de ${res.minN} posts con dato; no compiten por el primer lugar.</div>` : ''}`;
  }
  const plainTable = t => `<div class="atw"><table class="atb"><thead><tr>${t.cols.map((c, i) => `<th class="${(t.align || [])[i] === 'r' ? 'r' : ''}">${x(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((v, i) => `<td class="${(t.align || [])[i] === 'r' ? 'r' : ''}">${x(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  /* Lleva el alcance de la pregunta a los filtros del tablero; lo que el tablero no filtra se dice */
  function applyDash(spec) {
    const { filters: f, skipped } = A.askToDashFilters(spec, POSTS), flt = {}, miss = [...skipped];
    const put = (k, vals, names) => { if (!vals || !vals.length) return; const ix = vals.map(v => names.indexOf(v)).filter(i => i >= 0); if (ix.length) flt[k] = ix; else miss.push(FL[k][0]); };
    put('p', f.platforms, PL); put('f', f.formats, FM); put('c', f.campaigns, DB.c); put('sc', f.subcampaigns, DB.sc); put('pr', f.products, DB.pr); put('t', f.contentTypes, DB.t); put('e', f.stages, DB.e);
    if (f.months && f.months.length) flt.m = [...f.months];
    const st = { flt, pauta: f.strategies && f.strategies.length === 1 ? (/org/i.test(f.strategies[0]) ? 'org' : 'paid') : 'all', pt: 'y', end: 0 };
    if (f.weeks && f.weeks.length === 1) { st.pt = 'w'; st.end = f.weeks[0] % 100; } else if (f.weeks && f.weeks.length > 1) miss.push('Varias semanas');
    const yr = typeof f.year === 'number' ? f.year : YEAR;
    if (yr !== YEAR) { if (!DB.years.includes(yr)) return 'La base no tiene publicaciones de ' + yr + '.'; try { sessionStorage.setItem('smx-ask-apply', JSON.stringify({ st, names: { p: f.platforms, f: f.formats, c: f.campaigns, sc: f.subcampaigns, pr: f.products, t: f.contentTypes, e: f.stages } })); localStorage.setItem('smx-year', yr); } catch (e) {} location.reload(); return ''; }
    S.flt = flt; S.pauta = st.pauta; setPauta(st.pauta); S.pt = st.pt; setPer(st.pt); if (st.end) S.end = Math.min(LAST, st.end); close(); go('res'); update(); scrollTo({ top: 0 });
    return '';
  }
  const skippedTxt = spec => { const s = A.askToDashFilters(spec, POSTS).skipped; return s.length ? `El tablero no filtra por: ${s.join(', ').toLowerCase()}.` : ''; };

  let el = null, q = '', removed = [], limit = 12, res = null, spec = null, timer = 0;
  function close() { if (el) { el.remove(); el = null; document.body.style.overflow = ''; } }
  function ask(text) { q = text; removed = []; limit = 12; $('input', el).value = text; A.askRecentAdd(text); run(); $('input', el).focus(); }
  function run() {
    const body = $('.askb', el); $('.askx', el).hidden = !q;
    if (!POSTS) { body.innerHTML = '<div class="note">Leyendo la base completa…</div>'; return; }
    if (q.trim().length < 3) { res = null; return home(body); }
    try { const s0 = A.askParse(q, POSTS); spec = removed.reduce((s, id) => A.askRemoveChip(s, id), s0); res = A.askRun(spec, POSTS, { ctx: { fetchedAt: Date.now() } }); } catch (e) { res = null; body.innerHTML = `<div class="abox"><b>No pude responder esa pregunta</b><div class="note">Prueba con otras palabras o con uno de los ejemplos.</div></div>`; console.error(e); return; }
    answer(body);
  }
  function home(body) {
    const rec = A.askRecentGet();
    body.innerHTML = (rec.length ? `<div class="aey">Recientes</div><div class="achips">${rec.map(r => `<button data-q="${x(r)}">${x(r)}</button>`).join('')}</div>` : '') +
      `<div class="aex">${EXAMPLES.map(g => `<div><div class="aey">${x(g.t)}</div>${g.q.map(t => `<button data-q="${x(t)}">${x(t)}</button>`).join('')}</div>`).join('')}</div>
       <p class="note">Entiende redes, formatos, campañas, productos, Stay & Play y Tendencia, influencers, orgánico o pauta, fechas («octubre 2026», «hace 2 semanas», «semana 41», «Q3», «los lunes») y métricas (alcance, VTR, ER, duración, compartidos). Responde con la base completa, sin importar los filtros del tablero. Escribe «¿qué sabes hacer?» para ver todo.</p>`;
  }
  function answer(body) {
    const r = res, k = r.kind, out = [];
    out.push(`<div class="achips und"><span class="aey">Entendí</span>${r.chips.map(c => `<span><small>${x(c.kind)}:</small> ${x(c.label)}${c.fixed ? '' : `<button data-rm="${x(c.id)}" aria-label="Quitar ${x(c.label)}">×</button>`}</span>`).join('')}</div>`);
    if (r.spec.unused && r.spec.unused.length) out.push(`<div class="note">No usé: ${r.spec.unused.map(w => `«${x(w)}»`).join(', ')}. Si era importante, prueba con otra palabra.</div>`);
    (r.notices || []).forEach(n => out.push(`<div class="awarn">${x(n.txt)}</div>`));
    if (k === 'help') out.push(`<div class="abox"><b>No identifiqué qué buscar en «${x(r.spec.q.trim())}»</b><div class="note">Menciona una red, un periodo, una campaña o una métrica. Por ejemplo:</div><div class="achips">${HELP.map(t => `<button data-q="${x(t)}">${x(t)}</button>`).join('')}</div></div>`);
    if (k === 'caps') out.push(`<div class="acaps">${CAPS.map(([t, d]) => `<div><div class="aey">${t}</div><div>${d}</div></div>`).join('')}</div>`);
    if (k === 'define' && r.defs) out.push(`<div class="acaps">${r.defs.map(([n, w, hh]) => `<div><b>${x(n)}</b><div>${x(w)}</div><div class="note">${x(hh)}</div></div>`).join('')}</div>`);
    if (k === 'loading') out.push(`<div class="abox"><b>Los seguidores todavía no están conectados aquí</b><div class="note">Las preguntas de seguidores y metas se siguen respondiendo en el <a href="../">dashboard anterior</a>. Las de publicaciones ya funcionan en este.</div></div>`);
    if (k === 'empty') out.push(`<div class="abox"><b>No hay publicaciones con esos criterios</b><div class="note">La base cubre del ${x(r.coverage)}. Quita algún criterio de arriba para ampliar la búsqueda.</div></div>`);
    if (k !== 'empty' && k !== 'loading' && r.headline) out.push(`<div class="ahead"><div class="ahl"><div class="aey">${x(r.headline.label)}</div><div class="abig">${x(r.headline.value)}</div>${r.headline.sub ? `<div class="asub">${x(r.headline.sub)}</div>` : ''}<div class="note">${x(r.scopeText || '')}</div>${r.headline.post ? '<button class="lnk" data-hp="1">Ver el post completo</button>' : ''}</div>${r.refs && r.refs.length ? `<div class="arefs">${r.refs.map(f => `<div><div class="aey">${x(f.label)}</div><b>${x(f.txt)}</b>${f.delta ? `<div><span class="note">${x(f.note || '')}:</span> ${delta(f.delta)}</div>` : ''}<div class="note">${x(f.sub || '')}</div></div>`).join('')}</div>` : ''}</div>`);
    if (r.kpi) { const kp = r.kpi, card = (t, v, ok, meta, n) => `<div><div class="aey">${t}</div><b class="akv">${A.erFmt(v)}</b> <span class="ast ${ok ? 'ok' : ''}">${ok ? 'Cumple' : 'No cumple'} · meta ${meta}%</span><div class="note">${n}</div></div>`;
      out.push(`<div class="arefs two">${kp.nV > 0 ? card('KPI · VTR videos 0–30 s', kp.vtr, kp.vtr >= A.KPI_VTR_MIN, A.KPI_VTR_MIN, `${F(kp.nV)} ${kp.nV === 1 ? 'video' : 'videos'} · promedio simple por video`) : ''}${kp.nI > 0 ? card('KPI · ER básico Instagram', kp.ber, kp.ber >= A.KPI_IG_ER_MIN, A.KPI_IG_ER_MIN, `${F(kp.nI)} ${kp.nI === 1 ? 'post' : 'posts'} de feed · sin Stories`) : ''}${k === 'kpi' && !kp.nV && !kp.nI ? '<div class="note">No hay videos de 0 a 30 s ni posts de Instagram en este filtro.</div>' : ''}</div>`); }
    if (k === 'value' && r.values && r.values.length > 1) out.push(`<div class="astats">${r.values.slice(1).map(v => `<div><div class="aey">${x(M[v.m].label)}</div><b>${v.v == null ? '—' : x(M[v.m].fmt(v.v))}</b></div>`).join('')}</div>`);
    if ((k === 'list' || k === 'summary') && r.stats) { const s = r.stats; out.push(`<div class="astats">${[['Alcance', F(s.reach)], ['Interacciones', F(s.inter)], ['Reproducciones', F(s.views)], ['ER básico', s.nBer ? A.erFmt(s.ber) : '—'], ['VTR', s.nVtr ? A.erFmt(s.vtr) : '—'], ['Duración prom.', s.nDur ? A.askSec(s.dur) : '—']].map(([l, v]) => `<div><div class="aey">${l}</div><b>${x(v)}</b></div>`).join('')}</div><div class="note">${r.byPlat.map(([pl, n]) => `${x(pl)} ${F(n)}`).join(' · ')}${r.byFmt.length ? ' — ' + r.byFmt.slice(0, 6).map(([f, n]) => `${x(f)} ${F(n)}`).join(' · ') : ''}</div>`); }
    if (k === 'group' || k === 'compare') out.push(groupTable(r));
    if (k === 'table' && r.table) out.push(plainTable(r.table));
    (r.notes || []).forEach(n => out.push(`<div class="note">${x(n)}</div>`));
    const list = r.list || [];
    if (list.length && !['group', 'compare', 'kpi'].includes(k)) { const lim = k === 'rank' && limit === 12 ? (r.topN || 10) : limit, mk = k === 'rank' || k === 'value' ? r.metricK : null;
      const ttl = k === 'anoms' ? 'Posts que se salen de lo típico · más extremos primero' : k === 'quality' ? 'Posts con algo que corregir en la hoja · más recientes primero' : k === 'rank' ? `Ranking · ${M[r.metricK].label}${r.rateFloor ? ` · posts con alcance ≥ ${F(r.rateFloor)}` : ''}` : k === 'value' ? `Posts detrás del número · ordenados por ${M[r.metricK].label.toLowerCase()}` : k === 'summary' ? 'Posts con más alcance' : 'Publicaciones · más recientes primero';
      out.push(`<div class="alh"><span class="aey">${x(ttl)}</span><span class="note">${F(Math.min(lim, list.length))} de ${F(k === 'rank' ? r.eligible : list.length)}</span></div>${postTable(list, mk, k === 'rank', lim, r.extraCol)}${list.length > lim ? `<button class="lnk" data-more="${lim + 50}">Ver ${F(Math.min(50, list.length - lim))} más</button>` : ''}`); }
    if (['table', 'define'].includes(k)) out.push('<div class="aact"><button data-do="copy">Copiar respuesta</button></div>');
    else if (!['empty', 'notice', 'help', 'caps', 'loading'].includes(k)) out.push(`<div class="aact"><button class="pri" data-do="dash">Ver en el tablero</button><button data-do="copy">Copiar respuesta</button><button data-do="csv">Descargar CSV (${F(r.posts.length)})</button><span class="note" id="askMsg">${x(skippedTxt(spec))}</span></div>`);
    body.innerHTML = out.join(''); body.scrollTop = 0;
  }
  function pick(p) { if (!p) return; const o = p.link && P.find(o => o.link === p.link && PL[o.p] === p.platform); if (o) { close(); openPost(o); } else if (/^https:\/\//.test(p.link || '')) window.open(p.link, '_blank', 'noopener'); }

  window.askOpen = function (first) {
    if (el) return; q = first || ''; removed = []; limit = 12; res = null;
    el = h(`<div class="ask" role="dialog" aria-modal="true" aria-label="Pregúntale a la base"><div class="askp"><div class="askh"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><input placeholder="Pregunta lo que sea: «¿cuánto dura en promedio un Stay & Play en TikTok?»" aria-label="Escribe tu pregunta"><button class="askx" aria-label="Borrar pregunta" hidden>×</button><button class="askesc" aria-label="Cerrar">Esc</button></div><div class="askb"></div></div></div>`);
    document.body.appendChild(el); document.body.style.overflow = 'hidden'; const inp = $('input', el); inp.value = q; inp.focus();
    inp.addEventListener('input', () => { q = inp.value; removed = []; limit = 12; clearTimeout(timer); timer = setTimeout(run, 160); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(timer); run(); if (q.trim().length >= 3) A.askRecentAdd(q.trim()); } if (e.key === 'Escape') close(); e.stopPropagation(); });
    el.addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (e.key === 'Enter' && e.target.dataset && e.target.dataset.post) e.target.click(); e.stopPropagation(); });
    el.addEventListener('click', e => { const t = e.target; if (t === el || t.closest('.askesc')) return close();
      if (t.closest('.askx')) { q = ''; inp.value = ''; run(); return inp.focus(); }
      const b = t.closest('[data-q],[data-rm],[data-more],[data-do],[data-hp],[data-post]'); if (!b) return; const d = b.dataset;
      if (d.q) return ask(d.q); if (d.rm) { removed.push(d.rm); return run(); } if (d.more) { limit = +d.more; return answer($('.askb', el)); }
      if (d.hp) return pick(res.headline.post); if (d.post) return pick(res.list[+d.post]);
      if (q.trim().length >= 3) A.askRecentAdd(q.trim());
      if (d.do === 'dash') { const m = applyDash(spec); if (m && el) $('#askMsg', el).textContent = m; }
      if (d.do === 'copy') navigator.clipboard.writeText(A.askCopyText(res).replace('— Samsung MX Performance Brief', '— Samsung MX · Performance')).then(() => { b.textContent = '✓ Copiado'; b.classList.add('done'); setTimeout(() => { b.textContent = 'Copiar respuesta'; b.classList.remove('done'); }, 1600); }).catch(() => {});
      if (d.do === 'csv') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([A.askCsv(res.posts)], { type: 'text/csv;charset=utf-8' })); a.download = `consulta_samsung_${new Date().toISOString().slice(0, 10)}.csv`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400); } });
    run(); if (!POSTS) load().then(() => el && run()).catch(e => { if (el) $('.askb', el).innerHTML = `<div class="abox"><b>No se pudo leer la base</b><div class="note">${x(e.message || '')}</div></div>`; });
  };
})();
