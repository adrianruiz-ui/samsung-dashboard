/* Pregúntale a EMA (antes «Pregúntale a la base»): adaptador de datos e interfaz.
   El motor (ask-engine.js) es el del dashboard anterior, sin cambios. Aquí se le entregan las publicaciones
   de la BDD 2027 con la forma que espera y se dibuja la respuesta con el sistema visual del tablero nuevo.
   Encima del motor hay una capa propia (más abajo): etiquetas creativas, seguidores y metas, preguntas
   encadenadas («¿y en TikTok?»), lenguaje llano y contenido visible. Todo se calcula en el navegador. */
(function () {
  const A = window.ASK, nrm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '').toLowerCase();
  let POSTS = null, loading = null;
  const fold = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), rx = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  /* Etiquetas creativas de la BDD 2027: cómo se nombran al preguntar. La tercera marca las que chocan con algo que el motor
     ya entiende del copy («gancho», «intención»): esas solo se toman como etiqueta si ya hay publicaciones clasificadas. */
  const LDIM = [['Gancho visual', /\bganchos? visual(?:es)?\b|\bganchos?\b(?! del? copy)|\bprimeros segundos\b/, 1], ['Estructura', /\bestructuras?\b/], ['Voz', /\bvoz\b|\bvoces\b|\blocucion\b/], ['Música', /\bmusica\b/], ['Edición', /\bedicion\b|\bmontaje\b/],
    ['Recurso dominante', /\brecursos?(?: dominantes?)?\b/], ['Beneficio principal', /\bbeneficios?(?: principal(?:es)?)?\b/], ['Acción que pide', /\baccion(?:es)? que piden?\b|\bllamados? a la accion\b|\bcta\b/], ['Signal', /\bsignals?\b|\bcontextos? cultural(?:es)?\b/], ['Intención', /\bintencion(?:es)?\b(?! del? copy)/, 1]];
  const LVAL = {}, LMIN = 8;

  /* Cada fila de la hoja pasa por el normalizador original. Intención ocupa el lugar de Objetivo (decisión del 24-dic). */
  function toPosts(tabs) {
    const out = [], keys = Object.keys(A.COL_MAP);
    for (const t of tabs) { const v = t.values; if (!v.length) continue; const H = v[0].map(nrm), at = keys.map(k => H.indexOf(nrm(k))), iInt = H.indexOf('intencion'), iObj = H.indexOf('objetivo'), iL = LDIM.map(d => H.indexOf(nrm(d[0])));
      for (let i = 1; i < v.length; i++) { const r = v[i], row = {}; keys.forEach((k, j) => { if (at[j] >= 0) row[k] = r[at[j]] ?? ''; });
        if (iObj < 0 && iInt >= 0) row['Objetivo'] = r[iInt] ?? '';
        const p = A.normalizeRow(row, t.plat); if (!p) continue;
        p._row = i + 2; const cy = A.calYear(p), dd = A.parseDate(p.date); let wy = cy;
        if (p.week != null && dd) { if (p.week <= 2 && dd.getMonth() === 11) wy = dd.getFullYear() + 1; else if (p.week >= 50 && dd.getMonth() === 0) wy = dd.getFullYear() - 1; }
        p._wy = wy; p.wk = (p.week != null && wy) ? wy * 100 + (+p.week) : null;
        iL.forEach((c, j) => { const val = c < 0 ? '' : String(r[c] ?? '').trim(); if (val && !/^(n\/?a|-|—)$/i.test(val)) { (p._lab || (p._lab = {}))[LDIM[j][0]] = val; const mp = LVAL[LDIM[j][0]] || (LVAL[LDIM[j][0]] = new Map()); mp.set(fold(val), val); } }); out.push(p); } }
    return out;
  }
  const load = () => loading || (loading = window.smxRaw().then(tabs => { POSTS = toPosts(tabs); return POSTS; }).catch(e => { loading = null; throw e; }));

  /* Las preguntas de ejemplo se arman con lo que la base tiene hoy: el último mes completo, la campaña más movida, el producto más publicado.
     Así ninguna sugerencia lleva a un «eso no lo tengo». */
  const MESM = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  let EXS = null;
  const dayOf = p => A.askD(p).n, lastDay = () => POSTS.reduce((a, p) => Math.max(a, dayOf(p) || 0), 0), mi = p => { const d = A.askD(p); return d.y && d.m ? d.y * 12 + d.m - 1 : null; }, miT = i => `${MESM[i % 12]} ${Math.floor(i / 12)}`;
  const tally = (l, f) => { const g = new Map(); l.forEach(p => { const v = f(p); v == null || v === '' || g.set(v, (g.get(v) || 0) + 1); }); return [...g].sort((a, b) => b[1] - a[1]); };
  const real = v => { v = String(v ?? '').trim(); return /^(n\/?a|-|—|always on|tendencia|newsletter)?$/i.test(v) ? '' : v; };
  function examples() {
    if (EXS && EXS.of === POSTS) return EXS.l; const end = lastDay(), near = d => POSTS.filter(p => end - (dayOf(p) || 0) < d), q90 = near(90), mo = tally(POSTS, mi).filter(z => z[1] > 7).map(z => z[0]).sort((a, b) => b - a), dl = new Date(end * 864e5 + 432e5), full = dl.getDate() >= 28 ? mo[0] : mo[1] ?? mo[0];
    const tk = tally(POSTS.filter(p => p.platform === 'TikTok'), mi).filter(z => z[1] > 4 && z[0] <= full).map(z => z[0]).sort((a, b) => b - a)[0], camp = (tally(q90, p => /\d[A-Z]\d/.test(p.campaign) ? '' : real(p.campaign))[0] || [])[0], pr = tally(near(240).filter(p => /\d/.test(p.product || '')), p => real(p.product))[0], prM = pr && tally(POSTS.filter(p => p.product === pr[0]), mi)[0], cp = tally(POSTS.filter(p => p.copy && /mundial/i.test(p.copy)), p => p.platform)[0];
    const G = [['Para empezar una idea', ['¿Qué fechas vienen?', 'Dame ideas para TikTok', '¿Qué temas funcionan?', '¿Cuánto es normal en Instagram?']], ['Para creativos', ['¿Cuánto dura en promedio un Stay & Play en TikTok?', '¿Qué duración funciona mejor en TikTok?', '¿Qué formato funciona mejor en Instagram?', 'Los 5 TikToks con más compartidos de este año']],
      ['Resultados', ['¿Cuál es el ER básico de Instagram de hace 2 semanas?', 'Interacciones básicas de TikTok vs Instagram este mes', prM && `¿Cómo le fue al ${pr[0]} en ${miT(prM[0])}?`, camp && `¿Cómo le ha ido a ${camp}?`, '¿Cumplimos los KPIs la semana pasada?']],
      ['Copys', [cp && `ER básico de los posts que digan Mundial en ${cp[0]}`, '¿Qué intención de copy funciona mejor en X?', 'Copys con pregunta en Threads contra el resto', 'Mejores copys firmados por el CM']],
      ['Explorar la base', [tk != null && `Todos los TikToks de ${miT(tk)}`, '¿Cuál fue el último post de YouTube?', '¿Qué día de la semana publicamos mejor?', '¿A qué hora publicamos mejor en Instagram?']],
      ['Creatividad y comunidad', ['¿Qué contenido le gusta más a la gente en Instagram?', hasLab('Gancho visual') && '¿Qué gancho visual funciona mejor en TikTok?', full != null && `¿Cuántos seguidores ganamos en ${miT(full)}?`, '¿Cómo vamos con la meta de seguidores?']]];
    EXS = { of: POSTS, l: G.map(([t, q]) => ({ t, q: q.filter(Boolean) })), help: ['¿Qué fechas vienen?', 'ER básico de Instagram este mes', `Los 10 posts con más interacciones básicas de ${full == null ? 'este año' : miT(full)}`, 'VTR de TikTok este mes', '¿Qué formato funciona mejor en Instagram?'] }; return EXS.l; }
  const CAPS = [['Métricas de posts', 'Interacciones básicas y totales, ER básico y total, VTR, alcance, reproducciones, CTR, comentarios, compartidos, guardados, duración y tiempo de vista. Totales, promedios por post o medianas.'],
    ['Filtros en tus palabras', 'Plataforma, formato, campaña, subcampaña, producto, influencer, Stay & Play o Tendencia, orgánico o pauta, etapa, duración («menos de 30 s»), con o sin subtítulos o IA.'],
    ['Fechas', '«Octubre 2026», «hace 2 semanas», «semana 41», «del 1 al 15 de octubre», «Q3», «primer semestre», «los lunes», «últimos 30 días», «este año».'],
    ['Cultura y temporadas', 'Fechas de México («¿cómo nos fue en el Buen Fin?», «¿qué viene en febrero?»), temas como futbol, K-pop, humor o mascotas, y familias de producto («los Fold»).'],
    ['Para entender', 'Qué es normal en cada red («¿5% de ER es bueno?»), en qué fijarse primero, qué significa cada métrica e ideas a partir de lo que ya salió bien.'],
    ['Rankings y comparaciones', 'Mejores y peores posts; mejor formato, duración, día, horario, campaña, producto o influencer; X contra Y; contra el resto; contra el mes pasado.'],
    ['Copys (TikTok, X y Threads)', 'Lo que dice el texto («posts que digan Mundial», «#GalaxyAI»), su intención, si abre con pregunta, lleva hashtags o link o lo firma el CM.'],
    ['Etiquetas creativas', ''],
    ['Seguidores y metas', 'Total por cuenta, cuántos se ganaron en un mes o semana, qué cuenta creció más y cómo va la meta del año.'],
    ['En tus palabras y por pasos', '«¿Qué le gusta más a la gente?» se entiende como ER básico y «¿qué retiene más?» como VTR. Después de una respuesta puedes seguir con «¿y en TikTok?», «¿y por formato?» o «¿y solo orgánico?».'],
    ['Control', 'KPIs de cuenta (también por semana o mes), anomalías, pendientes de captura, ritmo de publicación, último dato capturado y definiciones («¿qué es el VTR?»).']];
  const x = esc, F = A.fmt, M = A.ASK_METRICS;

  function delta(d) { if (!d) return ''; const flat = Math.abs(d.d) < 0.05; return `<span class="adl ${flat || d.neutral ? '' : d.up ? 'up' : 'dn'}">${flat ? '·' : d.up ? '↑' : '↓'} ${x(d.txt)}</span>`; }
  function postTable(posts, mk, ranked, limit, extra) {
    const m = mk ? M[mk] : null, showVtr = posts.some(p => p.vtr > 0), em = m && !['reach', 'ber', 'vtr', 'posts', 'binter'].includes(mk), yNow = new Date().getFullYear();
    return `<div class="atw"><table class="atb"><thead><tr>${ranked ? '<th class="r">#</th>' : ''}<th>Fecha</th><th>Red</th><th>Formato</th><th>Campaña</th>${extra ? `<th>${x(extra.label)}</th>` : ''}${em ? `<th class="r">${x(m.label)}</th>` : ''}<th class="r">Inter. básicas</th><th class="r">ER básico</th><th class="r">Alcance</th>${showVtr ? '<th class="r">VTR</th>' : ''}</tr></thead><tbody>` +
      posts.slice(0, limit).map((p, i) => { const y = A.askD(p).y; return `<tr data-post="${i}" tabindex="0">${ranked ? `<td class="r dim">${i + 1}</td>` : ''}<td class="nw">${x(A.dateShort(p.date))}${y && y !== yNow ? ` '${String(y).slice(2)}` : ''}</td><td>${x(p.platform)}</td><td>${x(p.format || '—')}${p.duration > 0 && mk !== 'dur' ? `<span class="dim"> · ${x(A.askSec(p.duration))}</span>` : ''}</td><td class="cut">${x(p.campaign || p.product || '—')}${p.subcampaign && !/^(n\/?a|na)$/i.test(p.subcampaign) ? `<span class="dim"> / ${x(p.subcampaign)}</span>` : ''}</td>${extra ? `<td class="cut">${x(extra.get(p))}</td>` : ''}${em ? `<td class="r b">${x(m.fmt(A.askPV(m, p)))}</td>` : ''}<td class="r${mk === 'binter' ? ' b' : ''}">${p.basic_interactions != null ? F(p.basic_interactions) : '—'}</td><td class="r${mk === 'ber' ? ' b' : ''}">${M.ber.pv(p) != null ? A.erFmt(p.basic_er) : '—'}</td><td class="r${mk === 'reach' ? ' b' : ''}">${F(p.reach)}</td>${showVtr ? `<td class="r${mk === 'vtr' ? ' b' : ''}">${p.vtr > 0 ? A.erFmt(p.vtr) : '—'}</td>` : ''}</tr>`; }).join('') + '</tbody></table></div>';
  }
  function groupTable(res) {
    const mk = res.metricK || res.spec.metrics[0], m = M[mk], max = Math.max(1e-9, ...res.rows.filter(r => r.v != null && !r.low).map(r => Math.abs(r.v))), best = res.kind === 'group' ? res.best && res.best.label : res.kind === 'labf' ? res.rows[0].label : res.headline && res.headline.value;
    return `<div class="atw"><table class="atb"><thead><tr><th>${x(res.groupLabel || 'Comparación')}</th><th class="r">Posts</th><th>${x(A.askModeLabel(mk, res.spec.mode))}</th>${mk !== 'ber' ? '<th class="r">ER básico</th>' : ''}${mk !== 'vtr' ? '<th class="r">VTR</th>' : ''}${mk !== 'reach' ? '<th class="r">Alcance prom.</th>' : ''}</tr></thead><tbody>` +
      res.rows.map((r, gi) => { const b = r.label === best && !r.low; return `<tr class="${r.low ? 'low' : ''}"${r.posts && r.posts.length ? ` data-gr="${gi}" tabindex="0" title="Ver sus contenidos"` : ''}><td class="${b ? 'b' : ''}">${x(r.label)}</td><td class="r dim">${F(r.n)}</td><td><div class="agb"><i><u class="${b ? 'on' : ''}" style="width:${r.v == null || r.low ? 0 : Math.max(2, Math.abs(r.v) / max * 100).toFixed(1)}%"></u></i><span class="${b ? 'b' : ''}">${r.v == null ? '—' : x(m.fmt(r.v))}</span></div></td>${mk !== 'ber' ? `<td class="r">${r.s.nBer ? A.erFmt(r.s.ber) : '—'}</td>` : ''}${mk !== 'vtr' ? `<td class="r">${r.s.nVtr ? A.erFmt(r.s.vtr) : '—'}</td>` : ''}${mk !== 'reach' ? `<td class="r">${F(r.n ? r.s.reach / r.n : null)}</td>` : ''}</tr>`; }).join('') +
      `</tbody></table></div>${res.minN > 1 && res.rows.some(r => r.low) ? `<div class="note">Más tenues: grupos con menos de ${res.minN} posts con dato; no compiten por el primer lugar.</div>` : ''}`;
  }
  const plainTable = t => `<div class="atw"><table class="atb"><thead><tr>${t.cols.map((c, i) => `<th class="${(t.align || [])[i] === 'r' ? 'r' : ''}">${x(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((v, i) => `<td class="${(t.align || [])[i] === 'r' ? 'r' : ''}">${x(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  /* De las etiquetas creativas solo presume las que ya están llenas en la hoja */
  const tagTxt = () => { const on = LDIM.map(z => z[0]).filter(hasLab).map(t => t.toLowerCase()), off = LDIM.map(z => z[0]).filter(t => !hasLab(t)).map(t => t.toLowerCase()); return [on.length ? `Ya puedo leer ${on.join(', ')}: «¿qué ${on[0]} funciona mejor en Reels?».` : '', off.length ? `En cuanto estén clasificadas en la base también voy a leer ${off.join(', ')}.` : ''].filter(Boolean).join(' '); };
  /* Lleva el alcance de la pregunta a los filtros del tablero; lo que el tablero no filtra se dice */
  function applyDash(spec, stay, by) {
    const { filters: f, skipped } = A.askToDashFilters(spec, POSTS), flt = {}, miss = [...skipped];
    const put = (k, vals, names) => { if (!vals || !vals.length) return; const ix = vals.map(v => names.indexOf(v)).filter(i => i >= 0); if (ix.length) flt[k] = ix; else miss.push(FL[k][0]); };
    put('p', f.platforms, PL); put('f', f.formats, FM); put('c', f.campaigns, DB.c); put('sc', f.subcampaigns, DB.sc); put('pr', f.products, DB.pr); put('t', f.contentTypes, DB.t); put('e', f.stages, DB.e);
    if (f.months && f.months.length) flt.m = [...f.months];
    /* Lo que la respuesta tomó del centro de control se queda como está */
    const kp = !WIDE && !spec.wide1 && !spec.periods.length, d0 = spec.dims || {}; if (!WIDE && !(spec.wide1 > 1)) for (const k in S.flt) if (k !== 'm' && !flt[k]) flt[k] = S.flt[k];
    const st = { flt, pauta: f.strategies && f.strategies.length === 1 ? (/org/i.test(f.strategies[0]) ? 'org' : 'paid') : WIDE || spec.wide1 > 1 || d0.strategies ? 'all' : S.pauta, pt: kp ? S.pt : 'y', end: kp ? S.end : 0 };
    if (by && f.months && f.months.length === 1 && (typeof f.year !== 'number' || f.year === YEAR)) { delete flt.m; st.pt = 'm'; st.mon = f.months[0]; }
    if (f.weeks && f.weeks.length === 1) { st.pt = 'w'; st.end = f.weeks[0] % 100; } else if (f.weeks && f.weeks.length > 1) miss.push('Varias semanas');
    const yr = typeof f.year === 'number' ? f.year : YEAR;
    if (yr !== YEAR) { if (!DB.years.includes(yr)) return 'La base no tiene publicaciones de ' + yr + '.'; try { sessionStorage.setItem('smx-ask-apply', JSON.stringify({ st, names: { p: f.platforms, f: f.formats, c: f.campaigns, sc: f.subcampaigns, pr: f.products, t: f.contentTypes, e: f.stages } })); } catch (e) {} goYear(yr); return ''; }
    S.flt = flt; S.pauta = st.pauta; setPauta(st.pauta); S.pt = st.pt; if (st.end) S.end = Math.min(LAST, st.end); if (st.mon) S.mon = Math.min(MLAST, st.mon); fixPt(); setPer(S.pt); close(); if (!stay) go('res'); update(); if (!stay) scrollTo({ top: 0 });
    return '';
  }
  const skippedTxt = spec => { const s = A.askToDashFilters(spec, POSTS).skipped.concat(spec.tema ? ['Tema'] : []); return s.length ? `El tablero no filtra por: ${s.join(', ').toLowerCase()}.` : ''; };

  let ACT = null, ENT = '', who = false, el = null, q = '', removed = [], limit = 12, res = null, spec = null, timer = 0, pend = null;

  /* ===== Capa propia sobre el motor ===== */
  let WIDE = false, SC = null; /* WIDE: la persona pidió toda la base para esta sesión del buscador */
  let BASE = null, settle = 0, noFollow = '', FOL = null, folLoading = null, folErr = '';
  const hasLab = d => LVAL[d] && LVAL[d].size > 0;
  const METRIC_RE = /\b(er|engagement|vtr|alcance|reach|impresion\w*|vistas?|views|reproduccion\w*|interaccion\w*|comentarios?|compartid\w*|guardad\w*|clics?|ctr|duracion|duran?|seguidores|retencion|publicaciones|posts? por)\b/;
  /* Lee la pregunta antes que el motor: si continúa la anterior, si nombra una etiqueta creativa y si usa palabras de todos los días */
  function understand(text) {
    const wd = EMAX.wordsOf(text), raw0 = text, LG = EMAC.leer(wd.t); text = LG.t;
    let t = ' ' + fold(text).replace(/[¿?¡!,;:"“”()]/g, ' ').replace(/\s+/g, ' ').trim() + ' ', follow = false, lab = null, syn = '';
    const fm = t.match(/^ (y si|y|ahora|pero|solo|tambien|ademas) (?=\S)/);
    if (fm && BASE && noFollow !== raw0) { follow = true; if (fm[1] !== 'solo') t = ' ' + t.slice(fm[0].length); }
    /* Sin conector también se sigue la plática: «en Instagram», «contra noviembre», «por formato», «los 5 mejores» */
    if (!follow && BASE && noFollow !== raw0 && t.split(' ').length <= 9 && (/^ (en|contra|vs|con|sin|por|de es[oa]s) (?!que )/.test(t) || /^ (el|la|los|las)( \d+)? (mejor|peor)(es)?( (post|posts|publicacion|publicaciones|videos?|reels?))? $/.test(t))) { follow = true; t = t.replace(/^ de es[oa]s /, ' '); }
    let dm = null; for (const [d, re, soft] of LDIM) { const m = t.match(re); if (!m) continue; if (soft && !hasLab(d) && !/visual|segundos/.test(m[0])) continue; dm = [d, re]; lab = { dim: d, vals: [] }; break; }
    let unused = null; const loose = fv => { if (!unused) { try { unused = (A.askParse(t, POSTS).unused || []).map(fold); } catch (e) { unused = []; } } return fv.split(' ').filter(w => w.length > 2).every(w => unused.includes(w)); };
    for (const d of (lab ? [lab.dim] : LDIM.map(z => z[0]))) for (const [fv, orig] of (LVAL[d] || [])) { if (fv.length < 3) continue; const re = new RegExp('(?<![a-z0-9])' + rx(fv) + '(?![a-z0-9])'); if (!re.test(t)) continue;
      if (!lab) { if (!loose(fv)) continue; lab = { dim: d, vals: [] }; } if (lab.dim === d) { lab.vals.push(orig); t = t.replace(re, ' '); } }
    if (dm) t = t.replace(dm[1], ' ');
    if (!METRIC_RE.test(t)) { const er = /\b(?:les? )?(gust\w+|conect\w+|pego|pegaron|pega|enganch\w+|respond\w+|reaccion\w+|interactu\w+)\b/, vt = /\b(retien\w+|retuv\w+|aguant\w+|se quedan?)\b/; let m;
      if ((m = t.match(er))) { t = t.replace(er, ' ') + 'er basico '; syn = `Entendí «${LG.dijo || m[1]}» como ER básico: de la gente que vio el contenido, cuánta interactuó.`; }
      else if ((m = t.match(vt))) { t = t.replace(vt, ' ') + 'vtr '; syn = `Entendí «${m[1]}» como VTR: qué tanto del video se ve.`; } }
    if (wd.used.length) syn = `${wd.used.map(z => `Leí «${z.d}» como ${z.y}`).join('. ')}, como me enseñaste.${syn ? ' ' + syn : ''}`;
    return { ev: LG.ev, raw: LG.raw, text: follow || lab || syn ? t.replace(/\s+/g, ' ').trim() : text, follow, lab, syn, vs: follow && / (?:contra|vs|versus) /.test(' ' + fold(raw0) + ' '), explicitMetric: METRIC_RE.test(t) };
  }
  /* Regla de la cuenta: primero interacciones básicas y ER básico. «Interacciones» sin apellido son las básicas («interacciones totales» sigue
     dando las totales) y un ranking que no nombra métrica ordena por interacciones básicas, no por alcance. */
  function prio(s, raw) { const f = fold(raw);
    if (s.metrics.includes('inter') && !/\btotal(?:es)?\b/.test(f)) s.metrics = [...new Set(s.metrics.map(k => k === 'inter' ? 'binter' : k))];
    if (['rank', 'compare', 'group'].includes(s.intent) && s.metrics.join() === 'reach' && !/alcanc|alcanz|reach|personas|gente/.test(f)) { s.metrics = ['binter']; s.dfl = 1; }
    return s; }
  /* Lo mismo en la respuesta: el resumen ordena sus publicaciones por interacciones básicas y su renglón abre con ellas y con el ER básico */
  function prioR(r) { const s = r && r.stats; if (!s || !['list', 'summary'].includes(r.kind)) return r;
    if (r.kind === 'summary' && r.list && !(r.spec && r.spec.sortDate)) r.list.sort((p, q) => (q.basic_interactions || 0) - (p.basic_interactions || 0));
    if (r.headline && !r.headline.post && / de alcance · ER básico /.test(r.headline.sub || '')) r.headline.sub = `${F(s.binter)} interacciones básicas · ER básico ${s.nBer ? A.erFmt(s.ber) : 'sin dato'}${s.nVtr ? ` · VTR ${A.erFmt(s.vtr)}` : ''} · ${F(s.reach)} de alcance`;
    return r; }
  /* Una sola lectura para todos: calendario propio, motor y regla de la cuenta. Si «la semana pasada» o «este mes» todavía no está capturado,
     se contesta con el último periodo que sí tiene publicaciones y se dice. */
  function parse(text, ev) { const w = EMAC.when(text), lit = /\b(?:diga|digan|dice|dicen|mencion\w+|palabra|hashtag)\b|#/i.test(fold(text)), th = lit ? { l: [] } : EMAC.temas(w.t, POSTS, t => A.askParse(t, POSTS).unused || []); let s = prio(A.askParse(th.l.length ? th.t : w.t, POSTS), w.t); if (['fol', 'define', 'caps', 'fresh', 'quality'].includes(s.intent)) return s;
    if (th.l.length) { s.tema = th.vs ? th.l.slice(0, 5) : th.l.length > 1 ? [{ id: th.l.map(z => z.id).join('+'), n: th.l.map(z => z.n).join(' y '), test: p => th.l.every(z => z.test(p)) }] : th.l; if (th.vs) s.temaVs = 1; if (s.intent === 'list' && !/\b(?:dame|ensename|muestrame|ver|lista|todos|todas|cuales|posts?|publicaciones|contenidos)\b/.test(fold(text))) s.intent = 'summary';
      /* Una fecha de la que no hay nada con ese nombre: lo que se publicó en esos días, dicho así */
      const z = s.tema[0]; if (s.tema.length === 1 && z.d && !s.periods.length && !POSTS.some(z.test)) { const r = EMAC.prev(z, new Date(lastDay() * 864e5 + 432e5)), a = r && EMAC.days(new Date(1970, 0, 1), r[0]) - 3, b = r && EMAC.days(new Date(1970, 0, 1), r[1]), dd = d => `${d.getDate()} de ${MESM[d.getMonth()]}`; if (r) { const f = new Date(r[0].getFullYear(), r[0].getMonth(), r[0].getDate() - 3); s.tema = [{ ...z, id: z.id + ':dias', test: p => { const n = dayOf(p); return n >= a && n <= b; } }]; s.notices = [...(s.notices || []), { txt: `No encontré nada que lo mencione. Esto es lo que publicamos del ${dd(f)} al ${dd(r[1])}.`, soft: 1 }]; } } }
    /* «El concierto de BTS» es la campaña con ese nombre, no dos campañas distintas */
    { const W = new Set(fold(text).replace(/[^a-z0-9]+/g, ' ').trim().split(' ')), d = s.dims, bd = ['campaigns', 'subcampaigns'].filter(k => d[k]); if (bd.reduce((a, k) => a + d[k].length, 0) > 1 && !/ (?:o|vs|contra) /.test(fold(text))) { let best = null; [['campaigns', 'campaign'], ['subcampaigns', 'subcampaign']].forEach(([k, f]) => new Set(POSTS.map(p => p[f])).forEach(n => { const t = fold(n).split(/[^a-z0-9]+/).filter(w => w.length > 1 && !/^(?:de|del|la|el|los|las|con|en|y)$/.test(w)); if (t.length > 1 && t.every(w => W.has(w)) && (!best || t.length > best.t)) best = { k, n, t: t.length }; })); if (best) { s.dims = { ...d }; bd.forEach(k => delete s.dims[k]); s.dims[best.k] = [best.n]; if (!Object.keys(s.dims).some(k => k !== 'dows' && k !== 'flags' && s.dims[k].length > 1)) { s.breakdownDim = null; if (s.intent === 'compare' && s.periods.length < 2) { s.intent = 'summary'; s.metrics = []; } } } } }
    /* Un «X o Y» entre formatos o redes se compara por ER básico: en interacciones ganaría el que más publica */
    if (s.intent === 'compare' && s.dfl && s.breakdownDim) s.metrics = ['ber'];
    if (ev && !s.group && !['rank', 'kpi', 'notice', 'group'].includes(s.intent)) { const d = s.dims, seg = SEGS.some(k => d[k]) || s.dur || s.tema, one = k => d[k] && d[k].length === 1 && d[k][0] !== '__videos' ? d[k][0] : null, mk = s.metrics.includes('vtr') ? 'vtr' : 'ber';
      if (seg) s.vs1 = 1; else { const k = one('formats') ? 'formats' : one('platforms') ? 'platforms' : ''; if (k) { s.foco = one(k); s.group = k === 'formats' ? 'format' : 'platform'; s.dims = { ...d }; delete s.dims[k]; s.intent = 'group'; s.metrics = [mk]; s.breakdownDim = null; } } }
    /* «Esta semana contra la pasada» cuando ninguna de las dos está capturada: las dos últimas que sí */
    if (w.rel && s.periods.length === 2 && s.periods.every(z => z.kind === 'week') && !POSTS.some(s.periods[0].test)) { const b = lastPer('week'), a = b && w53(b).prev(); if (a) { s.notices = [...(s.notices || []), { txt: `La ${lc(s.periods[0].label)} todavía no está en la base. Comparo las dos últimas que tengo.`, soft: 1 }]; s.periods = [b, a]; } }
    if (w.rel && s.periods.length === 1 && !POSTS.some(s.periods[0].test)) { const z = s.periods[0], b = lastPer(z.kind); if (b) { s.periods = [b]; const n = lc(z.label); s.notices = [...(s.notices || []), { txt: `${/^semana/.test(n) ? `La ${n}` : z.label} todavía no está en la base. Esta es la ${/^semana/i.test(b.label) ? lc(b.label) : `de ${lc(b.label)}`}, lo último que tengo.`, soft: 1 }]; } }
    /* «El último post de YouTube» es uno, no una lista */
    if (s.intent === 'list' && s.sortDate === 'desc' && !s.periods.length && (s.topN === 1 || /\bmas reciente\b/.test(fold(text)))) { s.last1 = 1; s.unused = (s.unused || []).filter(w => fold(w) !== 'reciente'); }
    s.periods = s.periods.map(w53); return s; }
  const per1 = t => { try { return A.askParse(t, POSTS).periods[0] || null; } catch (e) { return null; } };
  const lastPer = kind => { if (/^months?$/.test(kind)) { const i = tally(POSTS, mi).map(z => z[0]).sort((a, b) => b - a)[0]; return i == null ? null : per1(miT(i)); } const k = Math.max(...POSTS.map(p => p.wk || 0)); return k > 0 ? w53(per1(`semana ${k % 100} de ${Math.floor(k / 100)}`)) : null; };
  /* Antes de la semana 1 de 2027 va la 53 de 2026 */
  const w53 = z => { if (!z || z.kind !== 'week' || !z.dash) return z; const k = z.dash.weeks[0]; return k === 202701 ? { ...z, prev: () => per1('semana 53 de 2026') } : z; };
  /* El periodo del centro de control, como lo entiende el motor */
  const perNow = () => { const q0 = S.pt === 'y' ? `${YEAR}` : S.pt === 'm' ? S.mons.map(m => MESN[m - 1]).join(' y ') + ' ' + YEAR : `semana ${S.end} de ${YEAR}`; try { return A.askParse(q0, POSTS).periods; } catch (e) { return []; } };
  const perLen = z => /^(?:semana|s\d)/i.test(z.label) ? 'w' : /^\d{4}$/.test(z.label) ? 'y' : /^[a-záéíóú]+ (?:de )?\d{4}$/i.test(z.label) ? 'm' : z.label;
  /* Une la pregunta nueva con la anterior: lo que la nueva menciona reemplaza; lo demás se conserva */
  function merge(prev, nw, raw, vs) {
    const s = { ...prev, q: raw, dims: { ...prev.dims }, unused: nw.unused, notices: nw.notices || [] };
    Object.keys(nw.dims).forEach(k => s.dims[k] = nw.dims[k]);
    if (nw.periods.length) s.periods = nw.periods; if (nw.dur) s.dur = nw.dur; if (nw.mode) s.mode = nw.mode; if (nw.topN) s.topN = nw.topN;
    const dflt = (nw.intent === 'group' && nw.metrics.join() === 'posts') || (nw.intent === 'rank' && !!nw.dfl); s.dfl = 0;
    if (nw.metrics.length && !(dflt && prev.metrics.length)) s.metrics = nw.metrics;
    if (nw.group) s.group = nw.group; else if (nw.intent === 'rank') s.group = null;
    /* «los 5 mejores» después de contar publicaciones, o «por formato» sin decir de qué: interacciones básicas */
    if (['rank', 'group'].includes(nw.intent) && s.metrics.join() === 'posts' && dflt || nw.intent === 'group' && dflt && !prev.metrics.length) { s.metrics = ['binter']; }
    /* «contra noviembre», «contra Instagram»: se suma a lo que ya estaba para ponerlos lado a lado */
    if (vs) { Object.keys(nw.dims).forEach(k => { if (prev.dims[k]) s.dims[k] = [...new Set([...prev.dims[k], ...nw.dims[k]])]; });
      if (nw.periods.length) { const a = now1(prev); s.periods = [...a.filter(z => !nw.periods.some(y => y.label === z.label)), ...nw.periods]; }
      s.group = null; s.intent = 'compare'; if (!s.metrics.length || s.metrics.join() === 'posts') s.metrics = ['binter'];
      /* Periodos de distinto largo no se comparan en total sino por publicación */
      if (s.periods.length > 1 && !nw.mode && new Set(s.periods.map(perLen)).size > 1) s.mode = 'avg'; }
    if (prev.intent === 'fol' || nw.intent === 'fol') { s.intent = 'fol'; const f = fold(raw); s.folGoal = /\bmetas?\b/.test(f) || (!!prev.folGoal && !nw.group && !/gan|crec/.test(f)); s.folGrowth = !!prev.folGrowth || !!nw.folGrowth || /\b(gan\w+|crec\w+|sum\w+)\b/.test(f); s.metrics = []; }
    else if (vs) s.intent = 'compare';
    else if (['group', 'rank', 'compare', 'kpi'].includes(nw.intent)) { s.intent = nw.intent; if (nw.intent === 'rank') s.order = nw.order; }
    else if (['list', 'summary', null].includes(prev.intent) && nw.intent) s.intent = nw.intent === 'list' && prev.intent === 'summary' ? 'summary' : nw.intent;
    if (s.intent === 'value' && !s.metrics.length) s.intent = 'summary'; if (s.intent === 'rank' && !s.metrics.length) s.metrics = ['binter']; if (s.intent === 'group' && !s.metrics.length) s.metrics = ['posts'];
    if (nw.tema) { s.tema = vs && prev.tema ? [...prev.tema, ...nw.tema] : nw.tema; s.temaVs = nw.temaVs || (vs && s.tema.length > 1 ? 1 : 0); s.vs1 = nw.vs1; } if (nw.group || nw.intent === 'rank' || nw.vs1) { s.vs1 = nw.vs1; if (s.temaVs && !nw.tema) { s.tema = [{ id: s.tema.map(z => z.id).join('|'), n: s.tema.map(z => z.n).join(' y '), test: p => prev.tema.some(z => z.test(p)) }]; s.temaVs = 0; } } if (nw.group && nw.group !== prev.group || nw.intent === 'rank') { if (s.foco && prev.group && !nw.foco) s.dims[prev.group === 'format' ? 'formats' : 'platforms'] = s.dims[prev.group === 'format' ? 'formats' : 'platforms'] || [prev.foco]; s.foco = nw.foco || null; }
    const bd = Object.keys(s.dims).find(d => d !== 'dows' && d !== 'flags' && s.dims[d].length > 1); s.breakdownDim = bd || null;
    return s;
  }
  /* Etiquetas creativas: agrupa o filtra las publicaciones que el motor ya acotó (red, periodo, formato…) */
  function runLab(lab, sp, r, u) {
    const pool = r.posts && r.posts.length ? r.posts : (r.kind === 'help' ? POSTS : []), d = lab.dim, dl = d.toLowerCase();
    const chips = [...(r.chips || []).filter(c => c.kind !== 'Métrica' && c.id !== 'group'), { kind: 'Etiqueta', label: d + (lab.vals.length ? ': ' + lab.vals.join(' / ') : ''), id: 'lab', fixed: true }];
    const base = { ...r, chips, lab, list: [], rows: null, refs: null, kpi: null, table: null, stats: null, values: null, notes: [] };
    if (!pool.length) return { ...base, kind: 'empty', posts: [] };
    const tagged = pool.filter(p => p._lab && p._lab[d]);
    if (!tagged.length) return { ...base, kind: 'labempty', posts: [], headline: null, labTotal: pool.length };
    let mk = sp.metrics[0]; if (!mk || mk === 'posts' || (mk === 'reach' && !u.explicitMetric)) mk = 'ber'; const m = M[mk];
    const st = ps => { const a = k => { const v = ps.map(p => A.askPV(M[k], p)).filter(z => z != null); return [v.length ? v.reduce((q, z) => q + z, 0) / v.length : null, v.length]; }, [ber, nBer] = a('ber'), [vtr, nVtr] = a('vtr'), [v, nv] = a(mk); return { v, nv, s: { ber, nBer, vtr, nVtr, reach: ps.reduce((q, p) => q + (p.reach || 0), 0) } }; };
    const groups = new Map(); tagged.forEach(p => { const k = p._lab[d]; (groups.get(k) || groups.set(k, []).get(k)).push(p); });
    const row = (label, ps) => { const z = st(ps); return { label, n: ps.length, v: z.v, low: z.nv < LMIN, s: z.s, ps, posts: ps }; };
    chips.splice(chips.length - 1, 0, { kind: 'Métrica', label: m.label, id: 'metric:' + mk, fixed: true });
    const spec2 = { ...sp, metrics: [mk] }, cover = `Clasificadas con ${dl}: ${F(tagged.length)} de ${F(pool.length)} publicaciones de este filtro.`;
    if (lab.vals.length === 1) { const val = lab.vals[0], sel = groups.get(val) || [], rest = tagged.filter(p => p._lab[d] !== val), a = row(val, sel), b = row('Resto clasificado', rest), list = [...sel].filter(p => A.askPV(m, p) != null).sort((p, q) => A.askPV(m, q) - A.askPV(m, p));
      if (!sel.length) return { ...base, kind: 'labempty', posts: [], headline: null, labTotal: pool.length, labVal: val };
      const cmp = a.v != null && b.v != null && !a.low && !b.low ? (a.v >= b.v ? `Queda arriba del resto clasificado (${m.fmt(b.v)}).` : `Queda debajo del resto clasificado (${m.fmt(b.v)}).`) : a.low ? `Son menos de ${LMIN} publicaciones con dato: todavía no alcanza para concluir.` : '';
      return { ...base, kind: 'labf', spec: spec2, metricK: mk, groupLabel: d, minN: LMIN, rows: rest.length ? [a, b] : [a], posts: sel, list, topN: 10, eligible: list.length, headline: { label: `${m.label} · ${dl}: ${val}`, value: a.v == null ? '—' : m.fmt(a.v), sub: `${F(sel.length)} ${sel.length === 1 ? 'publicación' : 'publicaciones'}. ${cmp}` }, notes: [cover] }; }
    let rows = [...groups].map(([k, ps]) => row(k, ps)); if (lab.vals.length > 1) rows = rows.filter(x => lab.vals.includes(x.label));
    rows.sort((x, y) => (x.low - y.low) || ((y.v ?? -1e18) - (x.v ?? -1e18))); const best = rows.find(x => !x.low && x.v != null), all = st(tagged);
    return { ...base, kind: 'group', spec: spec2, metricK: mk, groupLabel: d, minN: LMIN, rows, best: best || null, posts: tagged,
      headline: best ? { label: `${m.label} por ${dl}`, value: best.label, sub: `${m.fmt(best.v)} en ${F(best.n)} publicaciones; el promedio de todas las clasificadas es ${all.v == null ? '—' : m.fmt(all.v)}.` } : { label: `${m.label} por ${dl}`, value: 'Aún sin datos suficientes', sub: `Ningún valor de ${dl} llega a ${LMIN} publicaciones con dato.` }, notes: [cover] };
  }
  /* Seguidores y metas, desde las pestañas «Captura seguidores» y «Metas» de la BDD */
  const acctPlat = n => PL.find(pl => fold(n).startsWith(fold(pl))) || n, sgn = v => v == null ? '—' : `${v >= 0 ? '+' : '−'}${F(Math.abs(Math.round(v)))}`, pc = (a, b) => !b || a == null ? '—' : `${a < 0 ? '−' : ''}${Math.abs(a / b * 100).toLocaleString('es-MX', { maximumFractionDigits: Math.abs(a / b) < .001 ? 2 : 1 })}%`;
  const MESN = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  function runFol(sp, r) {
    const out = o => ({ ...r, list: [], posts: [], rows: null, refs: null, kpi: null, notes: [], notices: [], ...o }), note = txt => out({ kind: 'notice', headline: null, notices: [{ txt }] });
    if (!FOL) { if (folErr) return note(folErr); if (!folLoading) folLoading = window.smxFollowers().then(f => { FOL = f; }).catch(e => { folErr = e.message || 'No se pudo leer la captura de seguidores.'; }).then(() => { if (el) run(); }); return out({ kind: 'loading' }); }
    if (!FOL.rows.length) return note('La pestaña «Captura seguidores» todavía no tiene filas.');
    const plats = sp.dims.platforms || null, all = FOL.rows.filter(x => !plats || plats.includes(acctPlat(x.name)));
    if (!all.length) return note(`La captura de seguidores no tiene una cuenta de ${plats.join(' / ')}.`);
    const fake = x => ({ date: new Date(x.t + 3 * 864e5), wk: x.y * 100 + x.w, week: x.w, year: x.y, _wy: x.y }), yLast = Math.max(...all.map(x => x.y));
    let sel, per; if (sp.periods.length) { sel = all.filter(x => sp.periods.some(pp => pp.test(fake(x)))); per = sp.periods.map(pp => pp.label).join(' / ');
      if (!sel.length && sp.folGoal) { const gy = [...new Set(FOL.goals.map(g => g.y))].find(y => sp.periods.some(pp => pp.test({ date: new Date(y, 6, 1), wk: y * 100 + 26, week: 26, year: y, _wy: y }))); if (gy) return note(`Las metas de seguidores de ${gy} todavía no están escritas en la pestaña «Metas», y la captura de ese año aún no empieza.`); }
      if (!sel.length) return note(`La captura de seguidores va del ${all[0].d} al ${all[all.length - 1].d}; el periodo que pediste queda fuera.`); } else { sel = all.filter(x => x.y === yLast); per = String(yLast); }
    r = { ...r, chips: (r.chips || []).map(c => c.id === 'period:none' ? { ...c, label: per } : c), scopeText: `${plats ? plats.join(' / ') + ' · ' : ''}${per}` };
    const names = [...new Set(sel.map(x => x.name))], ser = n => all.filter(x => x.name === n), src = 'Fuente: pestaña «Captura seguidores» de la BDD, un total por cuenta y semana.';
    /* ganados entre la fila anterior al tramo y la última del tramo */
    const gain = (n, rowsIn) => { const sr = ser(n), mine = rowsIn.filter(x => x.name === n); if (!mine.length) return null; const i0 = sr.indexOf(mine[0]), start = i0 > 0 ? sr[i0 - 1].v : mine[0].v, end = mine[mine.length - 1].v; return { g: end - start, start, end }; };
    if (sp.folGoal) { const ys = [...new Set(sel.map(x => x.y))], Y = ys[ys.length - 1], gs = FOL.goals.filter(g => g.y === Y && g.goal > 0 && (!plats || plats.includes(acctPlat(g.name))));
      if (!gs.length) return note(FOL.goals.some(g => g.y === Y) ? `Las metas de seguidores de ${Y} todavía no están escritas en la pestaña «Metas».` : `No hay meta de seguidores de ${Y} para esa cuenta en la pestaña «Metas».`);
      const calc = gs.map(g => { const v = ser(g.name).filter(x => x.y === Y).map(x => x.v), n = v.length, cur = n ? v[n - 1] : g.base, base = g.base ?? v[0], gained = cur - base, gap = g.goal - gained, lb = Math.min(4, Math.max(n - 1, 0)), pace = lb > 0 ? (v[n - 1] - v[n - 1 - lb]) / lb : 0, left = Math.max(0, NWY - n), proj = gained + pace * left;
        return { ...g, gained, gap, pct: gained / g.goal * 100, pace, left, required: gap > 0 && left > 0 ? gap / left : 0, projPct: proj / g.goal * 100, status: gap <= 0 ? 'Cumplida' : proj >= g.goal ? 'En ruta' : 'En riesgo' }; });
      const one = calc.length === 1 ? calc[0] : null, okN = calc.filter(g => g.status !== 'En riesgo').length, p1 = v => v.toLocaleString('es-MX', { maximumFractionDigits: 1 }) + '%';
      return out({ kind: 'table', goals: calc, headline: one ? { label: `Meta de seguidores ${Y} · ${one.name}`, value: p1(one.pct), sub: `Lleva ${sgn(one.gained)} de ${F(one.goal)}. ${one.status === 'Cumplida' ? 'Meta cumplida.' : one.left === 0 ? 'El año ya cerró sin alcanzarla.' : `Al ritmo de las últimas 4 semanas (${sgn(one.pace)} por semana) cerraría en ${Math.round(one.projPct)}%${one.status === 'En riesgo' ? `; necesita ${F(Math.ceil(one.required))} por semana` : ''}.`}` } : { label: `Metas de seguidores ${Y}`, value: `${okN} de ${calc.length}`, sub: 'cuentas cumplidas o en ruta, proyectando con el ritmo de las últimas 4 semanas.' },
        table: { cols: ['Cuenta', 'Avance', 'Ganados / meta', 'Ritmo actual', 'Necesario', 'Proyección al cierre', 'Estado'], align: ['l', 'r', 'r', 'r', 'r', 'r', 'l'], rows: calc.map(g => [g.name, p1(g.pct), `${sgn(g.gained)} de ${F(g.goal)}`, `${sgn(g.pace)}/sem`, g.gap > 0 && g.left > 0 ? `${F(Math.ceil(g.required))}/sem` : '—', `${Math.round(g.projPct)}%`, g.status]) }, notes: ['Fuente: pestañas «Metas» y «Captura seguidores» de la BDD.'] }); }
    if (sp.group === 'week' || sp.group === 'month') { const bk = new Map(); sel.forEach(x => { const e = new Date(x.t + 6 * 864e5), key = sp.group === 'week' ? x.y * 100 + x.w : e.getFullYear() * 100 + e.getMonth(); (bk.get(key) || bk.set(key, { rows: [], lab: sp.group === 'week' ? `S${x.w} · ${x.d.slice(0, 5)}` : `${MESN[e.getMonth()]} ${e.getFullYear()}` }).get(key)).rows.push(x); });
      const raw = [...bk.values()].map(b => { let g = 0, tot = 0; names.forEach(n => { const z = gain(n, b.rows); if (z) { g += z.g; tot += z.end; } }); return { lab: b.lab, g, tot }; }), rows = raw.map(z => [z.lab, sgn(z.g), F(z.tot)]);
      return out({ kind: 'table', headline: { label: `Seguidores ganados por ${sp.group === 'week' ? 'semana' : 'mes'} · ${per}`, value: names.length === 1 ? names[0] : `${names.length} cuentas`, sub: 'Suma de las cuentas elegidas. El total es el cierre de cada periodo.' }, table: { cols: [sp.group === 'week' ? 'Semana' : 'Mes', 'Ganados', 'Total al cierre'], align: ['l', 'r', 'r'], rows }, notes: [src], chart: raw.length > 1 ? { type: 'cols', ttl: `Seguidores ganados por ${sp.group === 'week' ? 'semana' : 'mes'}`, fmt: v => sgn(v), rows: raw.map(z => ({ label: z.lab, v: z.g })) } : null }); }
    if (sp.periods.length || sp.folGrowth || sp.group === 'platform') { const rows = names.map(n => ({ n, ...gain(n, sel) })).sort((a, b) => b.g - a.g), tot = rows.reduce((q, x) => q + x.g, 0), last = sel[sel.length - 1];
      return out({ kind: 'table', headline: { label: `Seguidores ganados · ${per}`, value: sgn(rows.length === 1 ? rows[0].g : tot), sub: rows.length === 1 ? `${rows[0].n} cerró en ${F(rows[0].end)}.` : `Suma de ${rows.length} cuentas. La que más creció: ${rows[0].n} (${sgn(rows[0].g)})${rows[rows.length - 1].g < 0 ? `; la que más perdió: ${rows[rows.length - 1].n} (${sgn(rows[rows.length - 1].g)})` : ''}.` },
        table: { cols: ['Cuenta', 'Ganados', 'Crecimiento', `Total al ${last.d.slice(0, 5)}`], align: ['l', 'r', 'r', 'r'], rows: rows.map(x => [x.n, sgn(x.g), pc(x.g, x.start), F(x.end)]) }, notes: [src], chart: rows.length > 1 ? { type: 'bars', ttl: 'Seguidores ganados por cuenta', fmt: v => sgn(v), rows: rows.map(x => ({ label: x.n, v: x.g, low: x.g < 0, plat: PL.indexOf(acctPlat(x.n)) })) } : null }); }
    const last = sel[sel.length - 1], rows = names.map(n => { const mine = sel.filter(x => x.name === n), sr = ser(n), cur = mine[mine.length - 1], i = sr.indexOf(cur), prev = i > 0 ? sr[i - 1].v : null, first = sr.find(x => x.y === cur.y); return [n, F(cur.v), prev == null ? '—' : sgn(cur.v - prev), sgn(cur.v - first.v), cur.v]; }).sort((a, b) => b[4] - a[4]), total = rows.reduce((q, x) => q + x[4], 0);
    return out({ kind: 'table', headline: { label: `Seguidores · semana ${last.w} de ${last.y}`, value: F(rows.length === 1 ? rows[0][4] : total), sub: rows.length === 1 ? `${rows[0][0]}: ${rows[0][2]} contra la semana anterior y ${rows[0][3]} en el año.` : `Suma de ${rows.length} cuentas al corte del ${last.d}.` }, table: { cols: ['Cuenta', 'Seguidores', 'Contra la semana anterior', `Ganados en ${last.y}`], align: ['l', 'r', 'r', 'r'], rows: rows.map(x => x.slice(0, 4)) }, notes: [src], chart: rows.length > 1 ? { type: 'bars', lvl: 1, ttl: 'Seguidores por cuenta', fmt: v => F(v), rows: rows.map(x => ({ label: x[0], v: x[4], sub: `${x[2]} contra la semana anterior`, plat: PL.indexOf(acctPlat(x[0])) })) } : null });
  }
  /* ===== Gráfica de la respuesta =====
     Columnas cuando la respuesta va en el tiempo (semana, mes, día de la semana) y barras cuando es un ranking de publicaciones.
     Las comparaciones entre categorías ya llevan su barra dentro de la tabla; en Hoy, donde no hay tabla, también van en barras.
     Sin línea de meta: el motor mide el VTR de todos los videos y la meta de 25% es solo de los de 0 a 30 s. */
  const TIMEG = ['week', 'month', 'dow', 'day', 'quarter', 'year', 'hour'];
  function chartOf(r, forPin) {
    const k = r.kind, sp = r.spec; if (!sp) return null;
    if (k === 'table') return r.chart && (forPin || r.chart.type === 'cols') ? r.chart : null;
    if ((k === 'group' || k === 'compare' || k === 'labf') && r.rows) { const mk = r.metricK || sp.metrics[0], m = M[mk]; if (!m) return null; const time = k === 'group' && !r.lab && TIMEG.includes(sp.group);
      if (!time && !forPin) return null; const rows = r.rows.filter(z => time || z.v != null); if (rows.filter(z => z.v != null).length < 2) return null;
      return { type: time ? 'cols' : 'bars', ttl: `${A.askModeLabel(mk, sp.mode)} por ${(r.groupLabel || 'grupo').toLowerCase()}`, fmt: v => m.fmt(v), minN: r.minN, rows: rows.map(z => ({ gi: z.posts && z.posts.length ? r.rows.indexOf(z) : null, label: String(z.label), v: z.v, n: z.n, low: !!z.low, plat: sp.group === 'platform' || k === 'compare' ? PL.indexOf(String(z.label)) : -1 })) }; }
    if (k === 'rank' && r.list && r.list.length > 1) { const m = M[r.metricK] || M.ber, top = r.list.slice(0, Math.min(r.topN || 10, 10)).map((p, i) => ({ label: `${p.platform} · ${p.format || 'sin formato'} · ${A.dateShort(p.date)}`, v: A.askPV(m, p), post: i, plat: PL.indexOf(p.platform) })).filter(z => z.v != null);
      return top.length > 1 ? { type: 'bars', rank: 1, ttl: `${m.label}${r.rateFloor ? ' · con alcance suficiente' : ''} · los ${top.length} ${r.spec.order === 'asc' ? 'más bajos' : 'primeros'}`, fmt: v => m.fmt(v), rows: top } : null; }
    return null;
  }
  const shortLab = s => { const a = String(s).split(' · ')[0]; let m; return (m = a.match(/^(\p{L}{3})\p{L}*\s+(?:20)?(\d{2})$/u)) ? `${m[1]} ${m[2]}` : /^\p{L}{5,}$/u.test(a) ? a.slice(0, 3) : a; };
  function chartHTML(c) {
    if (c.type === 'cols') { const R = c.rows, n = R.length, vals = R.map(z => z.v).filter(v => v != null), mx = Math.max(0, ...vals), mn = Math.min(0, ...vals), span = (mx - mn) || 1, zero = -mn / span * 100, step = Math.ceil(n / 8);
      let iMax = -1; R.forEach((z, i) => { if (z.v != null && !z.low && (iMax < 0 || z.v > R[iMax].v)) iMax = i; });
      const cols = R.map((z, i) => { if (z.v == null) return `<div title="${x(z.label)}: sin dato"></div>`; const hh = Math.abs(z.v) / span * 100, neg = z.v < 0, edge = i < n * .12 ? ' l' : i > n * .88 ? ' r' : '';
        return `<div${z.gi != null ? ` data-gr="${z.gi}"` : ''} title="${x(z.label)}: ${x(c.fmt(z.v))}${z.n != null ? ` · ${F(z.n)} publicaciones` : ''}"><i class="${z.low ? 'lo' : i === iMax ? 'hi' : ''}${neg ? ' ng' : ''}" style="${neg ? `top:${(100 - zero).toFixed(2)}%` : `bottom:${zero.toFixed(2)}%`};height:max(2px,${hh.toFixed(2)}%)"></i>${i === iMax ? `<em class="${edge.trim()}" style="bottom:calc(${(zero + hh).toFixed(2)}% + 5px)">${x(c.fmt(z.v))}</em>` : ''}</div>`; }).join('');
      const xs = R.map((z, i) => `<span>${i % step === 0 || (i === n - 1 && (n - 1) % step > step / 2) ? `<b>${x(shortLab(z.label))}</b>` : ''}</span>`).join('');
      return `<figure class="agc"><figcaption class="aey">${x(c.ttl)}</figcaption><div class="agk" style="--z:${zero.toFixed(2)}%" role="img" aria-label="${x(c.ttl)}: ${n} periodos${iMax >= 0 ? `, el más alto es ${x(R[iMax].label)} con ${x(c.fmt(R[iMax].v))}` : ''}">${cols}</div><div class="agx${n > 8 ? ' many' : ''}" aria-hidden="true">${xs}</div>${R.some(z => z.low) && c.minN > 1 ? `<div class="note">En tono claro: periodos con menos de ${c.minN} publicaciones con dato.</div>` : ''}</figure>`; }
    const R = c.rows, mx = Math.max(1e-9, ...R.map(z => Math.abs(z.v || 0))), best = R.findIndex(z => !z.low && z.v != null);
    return `<figure class="agc"><figcaption class="aey">${x(c.ttl)}</figcaption><div class="agrs">${R.map((z, i) => `<div class="agr${i === best ? ' hi' : ''}${z.low ? ' lo' : ''}"${z.post != null ? ` data-post="${z.post}" tabindex="0" role="button" aria-label="Abrir la publicación ${i + 1}"` : z.gi != null ? ` data-gr="${z.gi}" tabindex="0" role="button"` : ''}><span class="agl">${c.rank ? `<em>${i + 1}</em>` : ''}${z.plat >= 0 ? pIc(z.plat) : ''}<span>${x(z.label)}</span></span><i><u style="width:${Math.max(1.5, Math.abs(z.v || 0) / mx * 100).toFixed(1)}%"></u></i><b>${z.v == null ? '—' : x(c.fmt(z.v))}</b></div>`).join('')}</div>${R.some(z => z.low) && c.minN > 1 ? `<div class="note">En tono claro: grupos con menos de ${c.minN} publicaciones con dato.</div>` : ''}</figure>`;
  }

  /* ===== Preguntas fijadas en Hoy =====
     Se guarda la pregunta tal como se escribió (con las anteriores, si venía encadenada), nunca la respuesta: en Hoy se vuelve a calcular con la base del momento.
     Lo que la pregunta no fija (periodo, pauta, red, formato, campaña…) lo pone el centro de control, como en cualquier otra tarjeta del tablero. Solo vive en este navegador. */
  const PINK = 'smx-fijadas', PINMAX = 6;
  const pins = () => { try { const a = JSON.parse(localStorage.getItem(PINK) || '[]'); return Array.isArray(a) ? a.filter(z => z && Array.isArray(z.chain) && z.chain.length).slice(0, PINMAX) : []; } catch (e) { return []; } };
  const pinKey = p => p.chain.map(s => fold(s).replace(/[^a-z0-9]+/g, ' ').trim()).join(' > ') + '|' + (p.rm || []).join(',');
  const pinPut = a => { try { localStorage.setItem(PINK, JSON.stringify(a.slice(0, PINMAX))); } catch (e) {} window.pinsChanged && window.pinsChanged(); };
  const pinNow = () => res && res.chain ? { chain: res.chain, rm: [...removed] } : null;
  const pinned = p => p && pins().some(z => pinKey(z) === pinKey(p));
  /* Lo que el centro de control aporta a una pregunta que no lo fija */
  function scopeOf(sp) {
    const d = sp.dims || {}, txt = [], add = [], W = sp.wide1 || 0; let ps = poolOf(sp);
    if (sp.intent === 'fol') return { posts: POSTS, txt: sp.periods.length ? sp.periods.map(z => z.label).join(' / ') : '', add: [] };
    const mm = p => { const dd = A.parseDate(p.date), m0 = dd ? dd.getMonth() + 1 : null; return p.week <= 2 && m0 === 12 ? 1 : m0; };
    if (sp.periods.length) txt.push(sp.periods.map(z => z.label).join(' / '));
    else { /* Si la pregunta pide verlo por semana, mes o trimestre, un solo tramo no alcanza: se lee el año */
      const yy = W > 0 || S.pt === 'y' || !!sp.rateUnit || ['week', 'month', 'quarter', 'year'].includes(sp.group); if (W < 3) ps = ps.filter(p => p._wy === YEAR && (yy || (S.pt === 'w' ? +p.week === S.end : S.mons.includes(mm(p))))); txt.push(W > 2 ? 'Toda la base' : yy ? `Todo ${YEAR}` : S.pt === 'm' ? `${capT(range())} de ${YEAR}` : `Semana ${S.end} de ${YEAR}`); add.push(txt[0]);
      if (S.flt.m && !W) ps = ps.filter(p => S.flt.m.includes(mm(p))); }
    if (W < 2 && !d.strategies && S.pauta !== 'all') { ps = ps.filter(p => /org/i.test(p.strategy || '') === (S.pauta === 'org')); txt.push(S.pauta === 'org' ? 'solo orgánico' : 'solo pauta'); add.push(txt[txt.length - 1]); }
    const MAP = { p: ['platforms', 'platform', PL], f: ['formats', 'format', FM], c: ['campaigns', 'campaign', DB.c], sc: ['subcampaigns', 'subcampaign', DB.sc], pr: ['products', 'product', DB.pr], t: ['contentTypes', 'content_type', DB.t], e: ['stages', 'stage', DB.e] };
    let nf = 0, miss = 0; if (W < 2) for (const k in S.flt) { if (k === 'm') { if (!sp.periods.length && !W) nf++; continue; } const mp = MAP[k]; if (!mp) { miss++; continue; } if (d[mp[0]]) continue; const names = S.flt[k].map(i => mp[2][i]); ps = ps.filter(p => names.includes(String(p[mp[1]] ?? '').trim() || 'NA')); add.push(names.length === 1 ? names[0] : `${FL[k][0].toLowerCase()} en ${names.length} opciones`); nf++; }
    if (nf) txt.push(nf === 1 ? 'con un filtro del centro de control' : `con ${nf} filtros del centro de control`);
    return { posts: ps, txt: txt.join(' · '), miss, add };
  }
  /* Hasta dónde leer cuando la pregunta no lo dice. Se parte del centro de control, y se abre solo si hace falta:
     1 todo el año, 2 el año sin los filtros del centro de control, 3 toda la base. Se abre de entrada cuando nombra una campaña, un producto o un copy,
     o cuando pregunta qué funciona en general; y después, si con lo angosto no hay publicaciones o no alcanzan para comparar. */
  const NAMED = ['campaigns', 'subcampaigns', 'products', 'influencers', 'copytxt'], GENERAL = /\b(funcion\w*|conviene\w*|sirve\w*|mejor(?:es)?|peor(?:es)?|rinde\w*|retien\w*|gust\w*|jala\w*|pega\w*|conect\w*|deb[eo]\w*|ideal|suele\w*|normal\w*|siempre|en promedio|en general|por lo general)\b/;
  const PRES = /\b(?:gustan?|prenden?|jalan?|pegan?|laten?|funcionan?|sirven?|conectan?|retienen?|ejemplos?|referencias?|refes?|replic\w*|repetir|repito|hayan?)\b/;
  const general = (sp, t) => sp.last1 || sp.intent === 'rank' && PRES.test(fold(t)) || sp.tema || sp.vs1 || sp.foco || ['hour', 'dow', 'durb', 'copylen', 'copyint', 'copyhook', 'copyhash', 'copyvoz', 'daytype'].includes(sp.group) || NAMED.some(k => sp.dims[k] && sp.dims[k].length) || (!!sp.vsRest || sp.intent === 'group' && !TIMEG.slice(0, 1).concat('month', 'quarter', 'year', 'day').includes(sp.group)) && GENERAL.test(fold(t)) || /\ben promedio\b|\bnormal\w*\b|\bpor lo general\b/.test(fold(t));
  const enough = (r, sp) => !['empty', 'labempty'].includes(r.kind) && !(!sp.periods.length && ['group', 'compare'].includes(r.kind) && !TIMEG.slice(0, 3).includes(sp.group) && (r.rows || []).filter(z => z.v != null && !z.low).length < Math.min(2, (r.rows || []).length || 2));
  function widen(sp, t, go) { const first = Math.max(sp.wide1 || 0, !sp.periods.length && S.pt !== 'y' && general(sp, t) ? 1 : 0), lv = [...new Set(sp.periods.length ? [first, 2] : [first, 1, 2, 3])].filter(n => n >= first); let o0 = null, some = null;
    for (const n of lv) { const o = go(n ? { ...sp, wide1: n } : sp); if (!o0) o0 = o; if (enough(o.r, sp)) return o; if (!some && !['empty', 'labempty'].includes(o.r.kind)) some = o; }
    return some || o0; }
  /* Vuelve a hacer la pregunta (y las que la preceden) sin tocar lo que haya abierto en la ventana */
  function replay(pin, scoped, upTo) {
    const keep = [BASE, noFollow]; let b = null, out = null; noFollow = '';
    try { const n = upTo == null ? pin.chain.length : upTo;
      for (let i = 0; i < n; i++) { const text = pin.chain[i], lastS = i === pin.chain.length - 1; BASE = b; const u = understand(text), fw = u.follow ? b : null; let s0 = parse(u.text, u.ev); s0.q = text; const own = s0;
        const lab = u.lab || (fw && fw.lab && !own.group && !(own.intent === 'rank' && !fw.lab.vals.length) ? fw.lab : null); if (fw) s0 = merge(fw.spec, s0, text, u.vs);
        let sp = lastS ? (pin.rm || []).reduce(rmChip, s0) : s0; const sc = scoped && lastS ? scopeOf(sp) : null;
        const g1 = go1(sp, u, lab, sc); let r = g1.r; sp = g1.sp;
        const chain = fw ? [...(fw.chain || [fw.q]), text] : [text]; r.chain = chain; b = { q: fw ? fw.q : text, spec: sp, lab: r.lab || null, chain }; out = { r, sp, sc, base: b }; }
    } finally { BASE = keep[0]; noFollow = keep[1]; }
    return out;
  }
  async function pinRender(pin) {
    await load(); let o = replay(pin, true); if (o && o.r.kind === 'loading' && folLoading) { await folLoading; o = replay(pin, true); }
    const qtxt = pin.chain[pin.chain.length - 1]; if (!o) return { ey: 'Pregunta fijada', title: qtxt, html: '<div class="note">Esta pregunta ya no se puede leer.</div>', list: [] };
    const r = o.r, k = r.kind, own = (r.chips || []).filter(c => !/^period/.test(String(c.id || '')) && !['Métrica', 'Periodo', 'Agrupar', 'Orden'].includes(c.kind) && c.id !== 'group').map(c => c.label);
    const ey = ['Pregunta fijada', ...own, o.sc ? o.sc.txt : ''].filter(Boolean).join(' · '), none = t => ({ ey, title: qtxt, html: `<div class="empty"><b>${t}</b>Con el periodo y los filtros del centro de control no hay datos para esta pregunta.</div>`, list: [] });
    if (['help', 'caps', 'define'].includes(k)) return { ey, title: qtxt, html: '<div class="note">Esta pregunta no da una cifra para seguir. Quítala o fija otra desde Pregúntale.</div>', list: [] };
    if (k === 'notice') return { ey, title: qtxt, html: `<div class="note">${(r.notices || []).map(z => x(z.txt)).join(' ')}</div>`, list: [] };
    if (k === 'empty' || k === 'labempty' || k === 'loading' || !r.headline) return none(k === 'labempty' ? 'Sin publicaciones clasificadas' : 'Sin publicaciones');
    let ch = chartOf(r, true); const refs = (r.refs || []).slice(0, 3).map(z => `<span><small>${x(z.label)}</small>${x(z.txt)}</span>`).join('');
    /* Una cifra sola (o un solo grupo) se acompaña de su recorrido: la misma pregunta, semana por semana o mes por mes, dentro del mismo alcance */
    if (!ch && o.sp.intent !== 'fol' && !r.lab && o.sp.metrics && o.sp.metrics[0] && ['value', 'group', 'summary'].includes(k)) { try { const g = !o.sp.periods.length && S.pt === 'y' ? 'month' : 'week', t = A.askRun({ ...o.sp, intent: 'group', group: g, breakdownDim: null }, o.sc ? o.sc.posts : POSTS, { ctx: { fetchedAt: Date.now() } }); if (t.kind === 'group') ch = chartOf(t, true); } catch (e) {} }
    const top = (k === 'group' || k === 'compare') && !r.lab && r.best !== null && r.rows && r.rows.length > 1;
    return { ey, title: `${r.headline.label}: ${top ? 'lo más alto es ' : ''}${r.headline.value}`, list: r.list || [],
      html: `${r.headline.sub ? `<p class="pns">${x(r.headline.sub)}</p>` : ''}${refs ? `<div class="pnr">${refs}</div>` : ''}${ch ? chartHTML(ch) : ''}${o.sc && o.sc.miss ? '<div class="note">Uno de los filtros del centro de control no existe en Pregúntale y no se aplicó aquí.</div>' : ''}` };
  }
  window.askPins = { list: pins, render: pinRender, pick: p => pick(p), remove: i => { const a = pins(); a.splice(i, 1); pinPut(a); } };
  /* Tarjetas con el contenido visible para los primeros lugares de un ranking */
  function cards(list, mk, ttl) { const m = M[mk] || M.ber, top = list.slice(0, 12).filter(p => /^https:\/\//.test(p.link || '')).slice(0, 5); if (!top.length) return '';
    return `<div class="alh"><span class="aey">${x(ttl)}</span></div><div class="ccs acc">${top.map(p => { const i = list.indexOf(p), em = embedOf(p), v = A.askPV(m, p);
      return `<article class="cc">${cvHTML(p, p.platform, (p.format || '') + ' · ' + A.dateShort(p.date))}<div class="cmv"><span class="crk">${i + 1}</span><b>${v == null ? '—' : x(m.fmt(v))}</b><span>${x(m.label)}</span></div><small>${x(p.platform)} · ${x(p.format || '')}${p.campaign ? ' · ' + x(p.campaign) : ''}</small><div class="cl"><a href="${x(p.link)}" target="_blank" rel="noopener" aria-label="Abrir en ${x(p.platform)}">Abrir ↗</a><button data-post="${i}">Ver datos</button></div></article>`; }).join('')}</div>`; }
  /* Cuando no hay nada, lo más cercano que sí hay: el mismo mes de otro año, el mes con datos más próximo, el año, o la misma pregunta sin uno de sus criterios */
  function nearOf(r) { const sp = r.spec, o = [], ls = s => (A.askRun({ ...s, intent: 'list', metrics: [], group: null, breakdownDim: null, vsRest: false }, poolOf(s), { ctx: { fetchedAt: Date.now() } }).posts || []); if (!sp) return o;
    const z = sp.periods.length === 1 ? sp.periods[0] : null; if (z) { const l = ls({ ...sp, periods: [] }); if (l.length) { const ds = z.dash || {}, t0 = ds.months ? ds.year * 12 + ds.months[0] - 1 : ds.weeks ? Math.floor(ds.weeks[0] / 100) * 12 + Math.min(11, Math.floor(ds.weeks[0] % 100 / 4.4)) : ds.year ? ds.year * 12 + 11 : null, g = tally(l, mi), put = (i, n) => { if (i != null && !o.some(y => y.i === i)) o.push({ i, t: miT(i).replace(/^./, c => c.toUpperCase()), n, q: `¿y en ${miT(i)}?` }); };
        const get = i => (g.find(y => y[0] === i) || [])[1]; if (t0 != null) [12, 24, -12].forEach(k => get(t0 + k) && put(t0 + k, get(t0 + k))); [...g].sort((a, b) => t0 == null ? b[0] - a[0] : Math.abs(a[0] - t0) - Math.abs(b[0] - t0)).slice(0, 1).forEach(y => put(y[0], y[1]));
        const y = tally(l, p => A.askD(p).y).sort((a, b) => b[0] - a[0])[0]; if (y) o.push({ t: `Todo ${y[0]}`, n: y[1], q: `¿y en ${y[0]}?` }); } }
    if (o.length < 2) (r.chips || []).filter(c => c.id && !c.fixed && !/^(period|metric|group)/.test(c.id)).map(c => ({ t: `Sin «${c.label}»`, n: ls(rmChip(sp, c.id)).length, rm: c.id })).filter(c => c.n).sort((a, b) => a.n - b.n).slice(0, 3).forEach(c => o.push(c));
    return o.slice(0, 3); }
  const nearHTML = l => l && l.length ? `<div class="emnr">${l.map(z => `<button ${z.rm ? `data-rm="${x(z.rm)}"` : `data-nr="${x(z.q)}"`}><b>${x(z.t)}</b><span>${pubs(z.n)}</span></button>`).join('')}</div>` : '';
  /* Preguntas para seguir: cada una continúa la respuesta que está en pantalla */
  function suggest(r) { const sp = r.spec, k = r.kind, o = []; if (r.sig) return r.sig; if (!sp || ['help', 'caps', 'define', 'empty', 'loading', 'notice', 'labempty'].includes(k)) return o;
    if (sp.intent === 'fol') { if (!sp.folGoal) o.push('¿y la meta?'); if (sp.group !== 'month' && !sp.folGoal) o.push('¿y por mes?'); if (!sp.folGrowth && !sp.periods.length && !sp.folGoal) o.push('¿y cuántos ganamos?'); if (!sp.dims.platforms) o.push('¿y en Instagram?'); return o; }
    if (WMT[(sp.metrics || [])[0] || 'binter'] && ['value', 'summary', 'list', 'compare', 'group', 'rank'].includes(k) && !r.lab && !(['group', 'compare'].includes(k) && (r.rows || []).filter(z => z.posts && z.posts.length && !z.low).length < 2) && (r.posts || []).length > 1) o.push('¿Por qué?');
    const pl = sp.dims.platforms; if (!pl && sp.group !== 'platform') o.push('¿y por red?'); else if (pl && pl.length === 1) o.push(`¿y en ${pl[0] === 'TikTok' ? 'Instagram' : 'TikTok'}?`);
    if (['value', 'summary'].includes(k) && (sp.metrics[0] ? ['ber', 'vtr'].includes(sp.metrics[0]) : r.stats && r.stats.nBer)) o.push('¿Eso es bueno?');
    if (sp.group !== 'format' && !sp.dims.formats) o.push('¿y por formato?');
    o.push(k !== 'rank' ? '¿y los 5 mejores posts?' : sp.order === 'asc' ? '¿y los 5 mejores?' : '¿y los 5 peores?');
    if (!sp.dims.strategies) o.push('¿y solo orgánico?'); if (!sp.periods.length && !sp.wide1 && !WIDE && S.pt !== 'y') o.push(`¿y en ${DB.n ? YEAR : YEAR - 1}?`);
    const ld = !r.lab && LDIM.map(z => z[0]).find(d => d !== 'Intención' && hasLab(d)); if (ld) o.push(`¿y por ${ld.toLowerCase()}?`);
    return o.slice(0, 5); }
  const commit = () => { clearTimeout(settle); if (res && spec && q.trim().length >= 3 && !['help', 'caps', 'define', 'empty', 'loading', 'notice', 'ctx'].includes(res.kind)) BASE = { q: res.follow || q.trim(), spec, lab: res.lab || null, chain: res.chain || [q.trim()], raw: q.trim(), from: res._from || null, chips: res.chips, hv: res.kind === 'value' && res.headline ? (() => { const mk = res.metricK || spec.metrics[0], z = (res.values || [])[0], v = z ? z.v : null, n = (res.posts || []).length; return v == null || !M[mk] || mk === 'posts' ? null : { mk, v: M[mk].kind === 'rate' || spec.mode ? v : n ? v / n : null }; })() : ['summary', 'list'].includes(res.kind) && res.stats && res.stats.nBer ? { v: res.stats.ber, mk: 'ber' } : null }; };
  /* ===== La voz de EMA =====
     Una frase en primera persona antes de cada respuesta: primero el dato, luego de dónde salió. No cambia ninguna cifra: lee lo que el motor ya calculó.
     Reglas: nunca inventa, avisa cuando hay pocas publicaciones y no califica el contenido. */
  const lc = t => { t = String(t || ''); return /^[A-ZÁÉÍÓÚ]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }, pubs = n => `${F(n)} ${n === 1 ? 'publicación' : 'publicaciones'}`;
  const sayHTML = (t, s2) => `<div class="emsay">${EMA_I}<div><b>${x(t)}</b>${s2 ? `<span>${x(s2)}</span>` : ''}</div></div>`;
  const sideBy = (r, m) => { const v = (r.rows || []).filter(z => z.v != null && z.n).sort((a, b) => b.v - a.v); return v.length < 2 || !m ? 'Aquí van lado a lado.' : v[0].v === v[1].v ? `Van iguales en ${lc(m.label)}, con ${m.fmt(v[0].v)}.` : v.length > 2 ? `Arriba queda ${v[0].label}, con ${m.fmt(v[0].v)}.` : `${v[0].label} va arriba: ${m.fmt(v[0].v)} contra ${m.fmt(v[1].v)} de ${v[1].label}.`; };
  function voice(r) { const k = r.kind, sp = r.spec || {}, n = (r.posts || []).length, hl = r.headline || {}, mk = r.metricK || (sp.metrics || [])[0], m = M[mk], fol = sp.intent === 'fol';
    const few = n > 0 && n < LMIN && ['value', 'rank', 'group', 'compare', 'labf', 'summary'].includes(k) ? `${n === 1 ? 'Es' : 'Son'} solo ${pubs(n)}: tómalo como primera señal.` : '';
    if (k === 'help') return ['Me falta un poco para ubicarte.', 'Dime una red, un periodo, una campaña o una métrica y lo busco.'];
    if (k === 'caps') return ['Esto es lo que sé hacer.'];
    if (k === 'define') return ['Te lo explico corto.'];
    if (k === 'loading') return ['Estoy leyendo los seguidores. Dame un segundo.'];
    if (k === 'notice') return ['Eso no lo pude sacar.'];
    if (k === 'empty') { const z = (sp.periods || []).length === 1 ? sp.periods[0] : null, D = POSTS.map(dayOf).filter(n => n != null), a = Math.min(...D), b = Math.max(...D), t = n => new Date(n * 864e5 + 432e5).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }), any = z && POSTS.some(z.test); return [z && !any ? `No tengo publicaciones de ${/^semana/i.test(z.label) ? 'la ' : ''}${lc(z.label)}.` : 'No encontré publicaciones con todo eso junto.', `${z && !any ? `Mi base va del ${t(a)} al ${t(b)}.` : ''}${r.near && r.near.length ? ' Esto es lo más cercano que sí tengo:' : ''}`.trim()]; }
    if (k === 'labempty') return ['Eso todavía no está clasificado.', 'En cuanto se etiquete en la base, esta misma pregunta sale sola.'];
    if (fol) return [sp.folGoal ? 'Así va la meta de seguidores.' : 'Esto es lo que tengo de seguidores.'];
    if (k === 'kpi') return ['Así van las dos metas con lo que pediste.', few];
    if (k === 'rank' && m) return [`Revisé ${pubs(r.eligible || n)}. ${sp.order === 'asc' ? 'La más baja' : 'La primera'} en ${lc(m.label)} va con ${hl.value}.`, few];
    if (k === 'labf' || k === 'group' || k === 'compare') { const b = r.best, g = lc(r.groupLabel || 'grupo'); return [b && b.label != null && b.v != null && m ? `Lo separé por ${g}. Arriba queda ${b.label}, con ${m.fmt(b.v)}.` : k === 'compare' ? sideBy(r, m) : `Lo separé por ${g}.`, few || (n ? `Revisé ${pubs(n)}.` : '')]; }
    if (k === 'value' && m) return [mk === 'posts' ? `Encontré ${pubs(n)}.` : `Me sale ${hl.value} de ${lc(A.askModeLabel(mk, sp.mode))}.`, few || (mk === 'posts' ? '' : `Revisé ${pubs(n)}.`)];
    if (k === 'anoms') return [`Encontré ${pubs(n)} que se salen de lo típico.`];
    if (k === 'quality') return [`Encontré ${pubs(n)} con algo por corregir en la hoja.`];
    if (k === 'summary') return [`Encontré ${pubs(n)}. Te dejo el resumen.`, few];
    if (k === 'list' && sp.last1 && n === 1) return [`El más reciente es del ${A.dateShort(r.posts[0].date)}.`]; if (k === 'list') return [`Encontré ${pubs(n)}. Van las más recientes primero.`];
    return n ? [`Encontré ${pubs(n)}.`] : ['Aquí está.']; }
  const nombre = () => { try { return localStorage.getItem('smx-nombre') || ''; } catch (e) { return ''; } };
  /* Quién es EMA: se abre al tocar su nombre en la ventana */
  const whoHTML = () => `<div class="emwho"><div><h4>Soy EMA</h4><p>Emerson, Michelle y Adrian, los de Data. Pregúntame lo que quieras de la base.</p></div><div class="emtrio"><div><b>E</b><span>Emerson</span></div><div><b>M</b><span>Michelle</span></div><div><b>A</b><span>Adrian</span></div></div></div>`;
  let LASTC = null; /* la última plática de esta visita, para retomarla */
  function close() { if (el) { commit(); if (BASE && BASE.chain) LASTC = BASE.chain; el.remove(); el = null; document.body.style.overflow = ''; } }
  function ask(text, keep) { if (keep) commit(); else if (!/^\s*¿?\s*(y|ahora|pero|solo|sólo|también|tambien|además|ademas)\s/i.test(text)) BASE = null; q = text; removed = []; limit = 12; $('input', el).value = text; run(); if (!keep && !(res && DEAD.includes(res.kind))) A.askRecentAdd(text); $('input', el).focus(); }
  /* ===== Temas y preguntas de sí o no =====
     Un tema (K-pop, Día de Muertos, los Buds) no es una columna de la base: es un grupo de publicaciones que se reconoce por su nombre o su texto (contexto.js).
     Aquí se filtra o se compara contra lo demás; las métricas son las mismas del motor, publicación por publicación. */
  const SEGS = ['flags', 'special', 'copyf', 'copyint', 'copytxt', 'campaigns', 'subcampaigns', 'products', 'contentTypes', 'stages', 'objectives', 'influencers', 'strategies'];
  const poolOf = sp => sp.tema && sp.tema.length === 1 && !sp.temaVs ? POSTS.filter(sp.tema[0].test) : POSTS;
  const rmChip = (s, id) => { if (!/^tema:/.test(id)) return A.askRemoveChip(s, id); const l = (s.tema || []).filter(z => 'tema:' + z.id !== id), o = { ...s, tema: l.length ? l : null }; if (l.length < 2) { o.temaVs = 0; if (!l.length) o.vs1 = 0; } return o; };
  const listOf = (sp, src) => A.askRun({ ...sp, intent: 'list', metrics: [], group: null, breakdownDim: null, vsRest: false, rateUnit: null, unused: [] }, src, { ctx: { fetchedAt: Date.now() } }).posts || [];
  const meanOf = (k, ps) => { const v = ps.map(p => A.askPV(M[k], p)).filter(z => z != null); return [v.length ? v.reduce((a, z) => a + z, 0) / v.length : null, v.length]; }, medOf = a => { if (!a.length) return null; const s = [...a].sort((p, q) => p - q), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const rowOf = (label, ps, mk) => { const [v, nv] = meanOf(mk, ps), [ber, nBer] = meanOf('ber', ps), [vtr, nVtr] = meanOf('vtr', ps), sum = k => ps.reduce((a, p) => a + (A.askPV(M[k], p) || 0), 0); return { label, n: ps.length, v, low: nv < LMIN, posts: ps, ps, s: { ber, nBer, vtr, nVtr, reach: sum('reach'), binter: sum('binter') } }; };
  const isPaid = p => !/org/i.test(p.strategy || ''), lista = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} y ${a[a.length - 1]}`;
  function runVs(sp, r, sc) { const T = sp.tema || [], bare = { ...sp, tema: null, temaVs: 0, vs1: 0 }, from = s => sc ? scopeOf(s).posts : POSTS, m0 = sp.metrics[0], mk = m0 && M[m0] && m0 !== 'posts' && !sp.dfl ? m0 : 'ber', all = listOf(bare, from(bare)), notes = []; let rows, mine;
    if (sp.temaVs) { rows = T.map(z => rowOf(z.n, all.filter(z.test), mk)); mine = all.filter(p => T.some(z => z.test(p))); const no = rows.filter(z => !z.n); if (no.length) notes.push(`No encontré contenidos de ${lista(no.map(z => z.label))}.`); rows = rows.filter(z => z.n); }
    else { const d = { ...sp.dims }; SEGS.forEach(k => delete d[k]); const w = { ...bare, dims: d, dur: null }, pool = listOf(w, from(w)); mine = T.length ? all.filter(T[0].test) : all; const S1 = new Set(mine), nets = new Set(mine.map(p => p.platform)), rest = pool.filter(p => !S1.has(p) && nets.has(p.platform)), lab = T.length ? T[0].n : A.askRun(sp, [], { ctx: {} }).chips.filter(c => SEGS.includes(String(c.id).split(':')[0]) || c.id === 'dur').map(c => c.label).join(' + ');
      rows = [rowOf(lab, mine, mk), rowOf('Lo demás', rest, mk)]; if (mine.length && nets.size < new Set(pool.map(p => p.platform)).size) notes.push(`Comparo solo en ${lista([...nets])}, que es donde hubo.`);
      const pa = mine.filter(isPaid).length, pb = rest.filter(isPaid).length; if (mine.length && rest.length && !sp.dims.strategies && Math.abs(pa / mine.length - pb / rest.length) > .15) notes.push(`Ojo con la pauta: la llevan ${F(pa)} de ${F(mine.length)} de estas y ${F(pb)} de ${F(rest.length)} de lo demás. La pauta suele bajar el ER porque suma mucho alcance.`); }
    const b = [...rows].filter(z => z.v != null).sort((a, z) => z.v - a.v)[0], spec2 = { ...sp, intent: 'compare', metrics: [mk], mode: 'avg', dfl: 0 }, base = { ...r, spec: spec2, metricK: mk, rows, posts: mine, list: [], stats: null, refs: null, values: null, groupLabel: 'Tema', minN: LMIN };
    if (!mine.length || !b) return { ...base, kind: 'empty', headline: null }; const few = rows.filter(z => z.low); return { ...base, kind: 'compare', best: b, headline: { label: M[mk].label, value: b.label, sub: '' }, notes: [...notes, ...(r.notes || [])], notices: [...(r.notices || []), ...(few.length ? [{ txt: `${lista(few.map(z => `De ${z.label} ${z.n === 1 ? 'hay solo 1 publicación' : `hay solo ${F(z.n)} publicaciones`}`))}: tómalo como primera señal.`, soft: 1 }] : [])] }; }
  /* Pasa una lectura por el motor y le suma lo propio: seguidores, etiquetas, temas, comparaciones de sí o no y definiciones en palabras sencillas */
  function go1(sp, u, lab, sc) { let r = prioR(A.askRun(sp.tema ? { ...sp, unused: [] } : sp, sc ? sc.posts : poolOf(sp), { ctx: { fetchedAt: Date.now() } })); if (sp.tema) r = { ...r, spec: sp };
    /* Dos periodos y de uno no hay nada: se cuenta el que sí hay y se dice */
    if (r.kind === 'compare' && sp.periods.length === 2 && !sp.vs1 && !sp.temaVs && (r.rows || []).filter(z => z.n).length === 1) { const i = sp.periods.findIndex(z => (r.posts || []).some(z.test)), no = sp.periods[1 - i], one = { ...sp, periods: [sp.periods[i]], intent: 'summary', metrics: [], compare: false }; r = prioR(A.askRun(one, sc ? sc.posts : poolOf(sp), { ctx: { fetchedAt: Date.now() } })); r.notices = [{ txt: `No tengo ${/^semana/i.test(no.label) ? 'la ' : ''}${lc(no.label).replace(' (en curso)', '')} en la base, así que no hay contra qué comparar.`, soft: 1 }]; sp = one; }
    if (r.kind === 'compare' && (sp.dims.strategies || []).length === 2) r.notes = [...(r.notes || []), 'La pauta lleva el contenido a mucha más gente, también a la que no nos sigue. El alcance crece más rápido que las interacciones y por eso baja el ER; no quiere decir que el contenido sea peor.'];
    if (sp.intent === 'fol') r = runFol(sp, r); else if (lab) { r = runLab(lab, sp, r, u); if (r.spec) sp = r.spec; } else if (r.kind !== 'help' && (sp.temaVs || sp.vs1)) { r = runVs(sp, r, sc); sp = r.spec; }
    if (sp.last1 && r.kind !== 'empty' && r.posts.length > 1) { const l = r.posts.reduce((a, p) => (dayOf(p) || 0) > (dayOf(a) || 0) ? p : a); r = prioR(A.askRun({ ...sp, intent: sp.metrics.length ? 'value' : 'list' }, [l], { ctx: { fetchedAt: Date.now() } })); }
    if (r.kind === 'define') { const D = r.defs || [[r.headline.value, r.headline.sub, (r.notes || [])[0] || '']]; r = { ...r, defs: D.map(d => EMAC.DEF[d[0]] ? [d[0], ...EMAC.DEF[d[0]]] : d) }; const k = { 'ER básico': 'ber', VTR: 'vtr', Alcance: 'reach', Interacciones: 'binter' }[D[0][0]]; if (k && D.length === 1) r.nets = { mk: k, rows: netsOf(k, POSTS.filter(p => p._wy === YEAR)) }; }
    if (sp.tema) { r = { ...r, chips: [...sp.tema.map(z => ({ kind: 'Tema', label: z.n, id: 'tema:' + z.id })), ...(r.chips || [])], scopeText: [sp.tema.map(z => z.n).join(' y '), r.scopeText].filter(Boolean).join(' · ') }; }
    return { sp, sc, r }; }
  /* Lo normal en cada red: la publicación de en medio, con la mitad arriba y la mitad abajo */
  const netsOf = (mk, l, f = medOf) => PL.map(pl => { const v = l.filter(p => p.platform === pl).map(p => A.askPV(M[mk], p)).filter(z => z != null && (mk !== 'vtr' || z > 0)); return { label: pl, n: v.length, v: f(v), low: v.length < LMIN }; }).filter(z => z.n).sort((a, b) => a.low - b.low || b.v - a.v);
  /* ===== Preguntas que no son un filtro: fechas que vienen, qué es normal, ideas, en qué fijarse, de qué temas hablamos ===== */
  /* Contra qué se compara «¿eso es bueno?»: con un periodo, lo mismo en todo el año; sin periodo, todo lo demás de esa red */
  const baseOf = s => { const d = s.dims || {}, k = Object.keys(d).filter(z => d[z] && d[z].length), only = k.length === 1 && k[0] === 'platforms' && !s.tema; return { ...s, tema: null, temaVs: 0, vs1: 0, foco: null, wide1: Math.max(1, s.wide1 || 0), dims: s.periods.length && !s.tema && k.every(z => ['platforms', 'formats', 'strategies', 'special', 'flags'].includes(z)) ? d : !only && d.platforms ? { platforms: d.platforms } : {} }; };
  function ctxRun(cx, text) { const r = { kind: 'ctx', cx, chips: [], posts: [], list: [], notes: [], notices: [], scopeText: '', spec: { q: text, dims: {}, periods: [], metrics: [], unused: [], notices: [] }, headline: { label: '', value: '', sub: '' }, chain: [text.trim()], sig: [] }, year = l => l.filter(p => p._wy === YEAR);
    if (cx.k === 'glosa') return { ...r, kind: 'define', defs: [cx.d], headline: { label: 'Definición', value: cx.d[0], sub: cx.d[1] }, sig: ['¿qué es el ER básico?', '¿en qué me fijo?', 'dame ideas'] };
    if (cx.k === 'cal') { const now = new Date(), all = EMAC.agenda(now); r.ev = (cx.z ? all.filter(e => e.z === cx.z) : cx.mes != null ? all.filter(e => e.a.getMonth() === cx.mes || e.b.getMonth() === cx.mes) : all.slice(0, 9)).map(e => ({ ...e, l: POSTS.filter(e.z.test) })); r.notes = r.ev.some(e => e.z.conf) ? ['Las que dicen «por confirmar» las anuncia alguien cada año; aquí va la fecha aproximada.'] : []; r.sig = cx.z ? [r.ev[0] && r.ev[0].l.length ? `¿cómo nos fue en ${cx.z.n}?` : '', '¿qué fechas vienen?'].filter(Boolean) : [cx.mes != null ? '¿qué fechas vienen?' : `¿qué viene en ${MESM[(now.getMonth() + 2) % 12]}?`, '¿qué temas funcionan?', 'dame ideas']; return r; }
    if (cx.k === 'guia') { const sc = scopeOf({ dims: {}, periods: [], metrics: [], intent: 'summary' }), l = sc.posts.length ? sc.posts : year(POSTS), Y = year(POSTS); r.scopeText = sc.posts.length ? sc.txt : `Todo ${YEAR}`; r.posts = l;
      r.it = ['binter', 'ber', 'vtr', 'reach'].map(k => { const v = k === 'binter' || k === 'reach' ? l.reduce((a, p) => a + (A.askPV(M[k], p) || 0), 0) : meanOf(k, l)[0]; return { k, v, med: medOf(Y.map(p => A.askPV(M[k], p)).filter(z => z != null && (k !== 'vtr' || z > 0))) }; }); r.sig = ['¿cuánto es normal en Instagram?', '¿cuál es la diferencia entre alcance e impresiones?', '¿qué es orgánico?', 'dame ideas']; return r; }
    const u = understand(text), s0 = cx.base ? baseOf(BASE.spec) : parse(u.text), full = { ...s0, intent: 'list', group: null, breakdownDim: null, topN: null, dur: null, wide1: s0.wide1 || 1, dims: Object.fromEntries(['platforms', 'formats', 'strategies', 'special', 'flags'].filter(k => s0.dims[k]).map(k => [k, s0.dims[k]])), periods: cx.k === 'bench' || cx.mes != null ? [] : s0.periods, unused: [] };
    let l = listOf(full, scopeOf(full).posts); if (l.length < LMIN) { full.wide1 = 3; l = listOf(full, scopeOf(full).posts); } const w = A.askRun(full, l, { ctx: {} }), per = full.periods.length ? full.periods.map(z => z.label).join(' / ') : full.wide1 > 2 ? 'Toda la base' : `Todo ${YEAR}`;
    r.spec = { ...r.spec, dims: full.dims, periods: full.periods, tema: full.tema }; r.posts = l; r.chips = [...(full.tema || []).map(z => ({ kind: 'Tema', label: z.n, id: 'tema:x', fixed: 1 })), ...(w.chips || []).filter(c => c.id !== 'period:none' && c.kind !== 'Métrica').map(c => ({ ...c, fixed: 1 })), ...(full.periods.length ? [] : [{ kind: 'Periodo', label: per, id: 'period:none', fixed: 1 }])]; r.scopeText = per;
    const pl = (full.dims.platforms || [])[0], fm = (full.dims.formats || []).filter(f => f !== '__videos')[0]; r.donde = [fm ? ` en ${fm}` : '', pl ? (fm ? ' de ' : ' en ') + pl : '', full.tema ? ` en ${full.tema[0].n}` : ''].join('');
    if (cx.k === 'bench') { const mk = cx.base ? BASE.hv.mk : s0.metrics.find(k => M[k] && k !== 'posts') || 'ber', v = cx.base ? BASE.hv.v : cx.v, m = M[mk], pv = p => { const z = A.askPV(m, p); return mk === 'vtr' && !(z > 0) ? null : z; }, vals = l.map(pv).filter(z => z != null), md = medOf(vals); if (md == null) return { ...r, kind: 'empty', headline: null, spec: full };
      const split = f => { const z = l.filter(f).map(pv).filter(q => q != null); return z.length >= LMIN ? medOf(z) : null; }; r.metricK = mk; r.b = { mk, v, md, avg: cx.base ? meanOf(mk, l)[0] : null, n: vals.length, over: v == null ? null : vals.filter(z => z > v).length, org: split(p => !isPaid(p)), paid: split(isPaid), nets: netsOf(mk, pl ? year(POSTS) : l, cx.base ? a => a.length ? a.reduce((s, z) => s + z, 0) / a.length : null : medOf), pl, near: [...l].filter(p => pv(p) != null && /^https:/.test(p.link || '')).sort((a, b) => Math.abs(pv(a) - md) - Math.abs(pv(b) - md)).slice(0, 5) };
      r.sig = [pl ? `¿cuánto es normal en ${pl === 'TikTok' ? 'Instagram' : 'TikTok'}?` : '¿cuánto es normal en TikTok?', mk === 'vtr' ? '¿qué duración retiene más?' : '¿qué formato funciona mejor?', `¿qué es el ${mk === 'vtr' ? 'VTR' : 'ER básico'}?`]; return r; }
    if (cx.k === 'temas') { const mk = s0.metrics.find(k => ['binter', 'ber', 'reach', 'vtr'].includes(k)) || 'ber', rows = EMAC.T.filter(z => !z.d || POSTS.some(z.test)).map(z => rowOf(z.n, l.filter(z.test), mk)).filter(z => z.n).sort((a, b) => a.low - b.low || (b.v ?? -1) - (a.v ?? -1)), ok = rows.filter(z => !z.low && z.v != null); if (!ok.length) return { ...r, kind: 'empty', headline: null, spec: full };
      return { ...r, kind: 'group', metricK: mk, spec: { ...full, wide1: 0, mode: M[mk].kind === 'rate' ? s0.mode : 'avg', intent: 'group', group: null, metrics: [mk], q: text }, rows: [...ok, ...rows.filter(z => z.low).slice(0, 4)], best: ok[0], groupLabel: 'Tema', minN: LMIN, posts: l, headline: { label: `${M[mk].label} por tema`, value: ok[0].label, sub: '' }, sig: [`¿cómo nos fue en ${ok[0].label}?`, '¿qué fechas vienen?', 'dame ideas'], notes: ['Un contenido puede entrar en más de un tema. Los reconozco por el nombre de la campaña y por el texto, que la base solo trae en TikTok, X y Threads.'] }; }
    /* Ideas: lo que mejor ha salido, ingrediente por ingrediente, con cuántas publicaciones lo respaldan */
    const mk = 'ber', C = [['format', 'Formato'], ['durb', 'Duración'], ['dow', 'Día'], ['hour', 'Horario'], ['copyint', 'Intención del copy'], ['copylen', 'Largo del copy']].filter(([g]) => !(g === 'format' && fm)).map(([g, t]) => { const z = A.askRun({ ...full, intent: 'group', group: g, metrics: [mk] }, l, { ctx: {} }), ok = (z.rows || []).filter(y => !y.low && y.v != null && y.n >= (l.length > 200 ? 15 : LMIN)); if (ok.length < 2) return null; const b = ok.reduce((a, y) => y.v > a.v ? y : a), rest = ok.filter(y => y !== b), v2 = rest.reduce((a, y) => a + y.v * y.n, 0) / rest.reduce((a, y) => a + y.n, 0); return { g, t, lab: b.label, v: b.v, v2, n: b.n, ps: b.posts }; }).filter(Boolean);
    const md0 = medOf(l.map(p => p.reach || 0).filter(Boolean)) || 0; r.metricK = mk; r.cells = C.slice(0, 4); r.top = [...l].filter(p => A.askPV(M.ber, p) != null && /^https:/.test(p.link || '') && p.basic_er <= 100 && (p.reach || 0) >= md0).sort((a, b) => A.askPV(M.ber, b) - A.askPV(M.ber, a)).slice(0, 5); const ag = EMAC.agenda(new Date()); r.ev = (cx.mes != null ? ag.filter(e => e.a.getMonth() === cx.mes) : ag).slice(0, 3).map(e => ({ ...e, l: POSTS.filter(e.z.test) })); r.mes = cx.mes;
    if (!r.cells.length && !r.top.length) return { ...r, kind: 'empty', headline: null, spec: full }; r.sig = ['¿qué fechas vienen?', '¿qué temas funcionan?', pl ? `las 10 mejores publicaciones de ${pl} en ER básico` : 'las 10 mejores publicaciones en ER básico']; return r; }
  /* Contesta una lectura ya hecha: elige hasta dónde leer y pasa por el motor, los seguidores o las etiquetas */
  function solve(sp0, u, lab, tight) { const go = sp => go1(sp, u, lab, WIDE ? null : scopeOf(sp));
    if (tight && sp0.wide1) { sp0 = { ...sp0 }; delete sp0.wide1; } return WIDE || tight || ['fol', 'define', 'caps'].includes(sp0.intent) ? go(sp0) : widen(sp0, `${u.raw || ''} ${u.text}`, go); }
  /* ¿Esta pregunta tiene qué contestar? Se revisa en ratos libres y solo decide si una sugerencia se muestra */
  const OKQ = new Map(), good = t => OKQ.get(t) !== 0, DEAD = ['empty', 'labempty', 'help', 'notice'];
  const probe = t => { if (EMAX.act(t, API)) return 1; const u = understand(t); if (u.follow) return 1; if (EMAC.tipo(t)) return 1; const s0 = parse(u.text, u.ev); return s0.intent === 'fol' ? 1 : DEAD.includes(solve(s0, u, u.lab, false).r.kind) ? 0 : 1; };
  let PRB = 0; function probeAll() { if (PRB || !window.requestIdleCallback) return; PRB = 1; const L = [...new Set([...A.askRecentGet(), ...examples().flatMap(g => g.q)])].filter(t => !OKQ.has(t)); const step = () => { const t = L.shift(); if (t == null) return void (PRB = 0); const b0 = BASE; BASE = null; try { OKQ.set(t, probe(t)); } catch (e) { OKQ.set(t, 0); } BASE = b0;
      if (el && !OKQ.get(t) && q.trim().length < 3) el.querySelectorAll('[data-q]').forEach(b => { if (b.dataset.q === t) b.remove(); }); requestIdleCallback(step, { timeout: 4000 }); }; requestIdleCallback(step, { timeout: 4000 }); }
  function run() {
    const body = $('.askb', el); $('.askx', el).hidden = !q; body.classList.remove('sc'); untip(); if (q.trim() !== TABQ) { TAB = false; TABQ = q.trim(); }
    el.classList.toggle('busy', !POSTS); if (!POSTS) { body.innerHTML = sayHTML('Estoy leyendo la base. Dame un segundo.'); return; }
    if (pend) { const p = pend; pend = null; try { if (p.chain.length > 1) { const o = replay(p, false, p.chain.length - 1); BASE = o ? o.base : null; } removed = [...(p.rm || [])]; } catch (e) { BASE = null; } }
    ACT = null; if (q.trim().length < 3) { res = null; return home(body); }
    const GL = EMAC.glosa(q), CX = EMAC.tipo(q) || GL && { k: 'glosa', d: GL } || BASE && BASE.hv && /^ ?(?:y )?(?:eso |esto )?(?:es|esta|son) (?:much[oa]s?|poc[oa]s?|buen[oa]s?|mal[oa]s?|bien|mal|normal(?:es)?|alt[oa]s?|baj[oa]s?) ?$/.test(fold(q).replace(/[¿?¡!.,]/g, '').trim()) && { k: 'bench', base: 1 };
    try { if (CX) { clearTimeout(settle); SC = null; res = ctxRun(CX, q); spec = res.spec; return answer(body); }
      const LG = EMAC.leer(q); if ((ACT = EMAX.act(LG.changed && /^\W*(?:como )?(?:vamos|estamos|andamos|que hicimos|que hubo|que paso|por que .*pauta)\b/.test(fold(q)) ? LG.t : q, API))) { res = null; clearTimeout(settle); actCard(body); if (ACT.wait) { const my = ACT; my.wait.then(c => { if (ACT === my && el) { ACT = c; actCard($('.askb', el)); } }).catch(e => { console.error(e); if (ACT === my && el) { ACT = { say: 'Con esa me atoré.', sub: 'Prueba con otras palabras.' }; actCard($('.askb', el)); } }); } return; }
      /* Seguir escribiendo la misma pregunta no cuenta como otra vuelta de la plática */
      if (BASE && BASE.raw && (q.trim().startsWith(BASE.raw) || BASE.raw.startsWith(q.trim()))) BASE = BASE.from;
      const u = understand(q), fw = u.follow ? BASE : null; let s0 = parse(u.text, u.ev); s0.q = q; const own = s0;
      const lab = u.lab || (fw && fw.lab && !own.group && !(own.intent === 'rank' && !fw.lab.vals.length) ? fw.lab : null); if (fw) s0 = merge(fw.spec, s0, q, u.vs);
      const o = solve(removed.reduce(rmChip, s0), u, lab, removed.includes('wide1')); spec = o.sp; SC = o.sc; res = o.r;
      res.follow = fw ? fw.q : ''; res._from = fw; res.syn = u.syn; res.chain = fw ? [...(fw.chain || [fw.q]), q.trim()] : [q.trim()]; clearTimeout(settle); settle = setTimeout(commit, 1200); } catch (e) { res = null; body.innerHTML = (who ? whoHTML() : '') + sayHTML('Con esa me atoré.', 'Prueba con otras palabras o con uno de los ejemplos.'); console.error(e); return; }
    /* El renglón de periodo dice lo que de verdad se leyó */
    if (SC && res && !spec.periods.length && SC.add.length) { const per = SC.add[0]; res.chips = (res.chips || []).map(c => c.id === 'period:none' ? { ...c, label: per } : c); if (res.scopeText) res.scopeText = res.scopeText.replace('Todo el histórico', per); }
    /* Más interacciones que gente alcanzada casi siempre es un dato mal capturado: se dice, no se esconde */
    if (res.metricK === 'ber' && ['rank', 'group', 'compare'].includes(res.kind) && spec.order !== 'asc') { const z = (res.kind === 'compare' ? [...new Set((res.rows || []).flatMap(r => r.posts || []))] : res.posts || []).filter(p => p.basic_er > 100).length; if (z) res.notes = [...(res.notes || []), `Ojo: ${z === 1 ? '1 publicación tiene' : `${z} publicaciones tienen`} más interacciones que alcance. Conviene revisar cómo ${z === 1 ? 'se capturó' : 'se capturaron'}.`]; }
    answer(body); if (ENT === q.trim()) commit(); /* ya la había pedido con Enter y apenas llegó lo que faltaba */
  }
  /* Lo que ema.js necesita de aquí: leer un alcance con el motor y llevarlo al tablero */
  const API = { close: () => close(), base: () => BASE, toP: l => toP(l), dash: (sp, stay) => { const m = applyDash(sp, stay, 1); m && xpToast(m, true); },
    /* ¿Por qué?: la respuesta que está en pantalla (o la pregunta que viene con el «por qué») contra su periodo anterior, su pareja o el resto */
    why: async (t, dir) => { await smxLoad('porque.js'); return whyCard(t, dir); },
    read: (t, all) => { const sp = parse(t), has = Object.values(sp.dims).some(v => v && v.length) || sp.periods.length > 0 || !!sp.tema; sp.q = t; const sc = all ? null : scopeOf(sp), r = go1(sp, null, null, sc).r;
      const fz = A.askToDashFilters(sp, POSTS).filters, can = ['platforms', 'formats', 'campaigns', 'subcampaigns', 'products', 'contentTypes', 'stages', 'months', 'weeks', 'strategies'].some(k => fz[k] && fz[k].length) && !sp.tema || typeof fz.year === 'number' && sp.periods.length > 0;
      return { can, spec: sp, has, metric: sp.metrics.length > 0 && !(sp.unused || []).length, posts: r.posts || [], n: (r.posts || []).length, list: r.kind === 'rank' ? r.list || [] : [], mk: r.metricK, scope: r.scopeText || '', what: (r.chips || []).filter(c => c.kind !== 'Métrica' && c.id !== 'group' && c.id !== 'period:none').map(c => c.label).join(' · '), miss: skippedTxt(sp) }; } };
  const WD = [['p', 'Red', p => p.platform], ['f', 'Formato', p => p.format], ['c', 'Campaña', p => p.campaign || p.product], ['t', 'Tipo', p => p.content_type], ['pa', 'Pauta', p => /org/i.test(p.strategy || '') ? 'Orgánico' : 'Con pauta']].map(([k, name, f]) => ({ k, name, key: p => { const v = String(f(p) ?? '').trim(); return !v || /^(n\/?a)$/i.test(v) ? '—' : v; }, lab: v => v === '—' ? (k === 'c' ? 'Sin campaña' : 'Sin dato') : v, na: v => v === '—' }));
  const WMT = { binter: 'basic', inter: 'basic', reach: 'reach', posts: 'n', ber: 'er', vtr: 'vtr' }, WU = { ber: ['post', 'posts'], vtr: ['video', 'videos'] };
  function whyCard(t, dir) {
    let sp = null, r0 = null; if (t) { const u = understand(t); sp = parse(u.text, u.ev); sp.q = t; if (!sp.periods.length && S.pt !== 'y' && general(sp, `${u.raw} ${u.text}`)) sp.wide1 = 1; } else if (BASE) sp = BASE.spec; if (!sp || sp.intent === 'fol') return { say: sp ? 'Los seguidores no se pueden repartir entre publicaciones.' : '¿Por qué qué? Primero pregúntame algo.', sub: sp ? 'Se ganan por la cuenta completa, no por una pieza.' : 'Por ejemplo, «ER básico de Instagram en noviembre», y luego «¿por qué?».' };
    let mk = (sp.metrics || [])[0]; if (!mk || !WMT[mk]) { if (mk) return { say: `${M[mk] ? M[mk].label : 'Eso'} todavía no lo sé desglosar.`, sub: 'Sí puedo con interacciones básicas, ER básico, VTR, alcance y publicaciones.' }; mk = 'binter'; } if (mk === 'posts' && ['group', 'rank'].includes(sp.intent)) mk = 'binter';
    const m = M[mk], val = m.kind === 'sum' ? null : { k: 'avg', t: m.label, d: mk === 'vtr' ? 1 : 2, u: WU[mk], get: p => A.askPV(m, p) }, base = val || { ...EMAW.MX[WMT[mk]], get: mk === 'posts' ? () => 1 : mk === 'reach' ? p => p.reach || 0 : p => p.basic_interactions || 0 };
    const of = (s, ps) => { const sc = scopeOf(s), src = ps || (WIDE ? poolOf(s) : sc.posts), x1 = A.askRun({ ...s, intent: 'list', metrics: [], group: null, breakdownDim: null }, src, { ctx: { fetchedAt: Date.now() } }).posts || []; return s.periods.length ? x1.filter(p => s.periods.some(z => z.test(p))) : x1; };
    let l = [], cl = null, ck = 1, ct = '', now = '', nt = false;
    if (sp.intent === 'compare' && sp.periods.length < 2 || sp.intent === 'group' || sp.intent === 'rank') { r0 = prioR(A.askRun({ ...sp, metrics: [mk] }, WIDE ? poolOf(sp) : scopeOf(sp).posts, { ctx: { fetchedAt: Date.now() } }));
      if (sp.intent === 'rank') { l = (r0.list || []).slice(0, r0.topN || 10); const S1 = new Set(l), rest = (r0.posts || []).filter(p => !S1.has(p)); if (l.length > 1 && rest.length >= l.length) return whyTop(l, rest, m, sp); if (!l.length) return { say: 'No encontré con qué desglosarlo.' }; cl = null; now = `Los ${l.length} primeros`; }
      else { const rows = (r0.rows || []).filter(z => z.posts && z.posts.length && !z.low), so = [...rows].sort((a, b) => (b.v ?? -1) - (a.v ?? -1)), a = so[0], os = rows.filter(z => z !== a); if (!a) return { say: 'No encontré con qué desglosarlo.' }; l = a.posts; now = String(a.label); cl = os.flatMap(z => z.posts); ck = m.kind === 'sum' ? Math.max(1, os.length) : 1; ct = os.length === 1 ? String(os[0].label) : 'los demás'; nt = true; } }
    else { const ps = now1(sp), s1 = { ...sp, periods: ps }; l = of(s1);
      if (ps.length === 2) { l = of({ ...sp, periods: [ps[0]] }); cl = of({ ...sp, periods: [ps[1]] }); now = ps[0].label; ct = ps[1].label; }
      else if (ps.length === 1) { now = ps[0].label; const pv = ps[0].kind !== 'year' && ps[0].prev && ps[0].prev(); if (pv) { cl = of({ ...sp, periods: [pv] }); ct = pv.label; } } else now = 'Lo que pediste'; }
    const W = EMAW.read({ l, cl, ck, ct, now, nt, m: WMT[mk], val: base, dims: WD }); if (!W) return { say: 'No encontré con qué desglosarlo.', sub: 'Ninguna publicación de ese filtro trae ese dato.' };
    const card = whyShow(W, null, mk); if (dir && W.cmp && Math.sign(W.d) === -dir) card.say = `En realidad ${dir > 0 ? 'bajó' : 'subió'}. ` + card.say; return card; }
  /* La tarjeta: lo que dice EMA, el panel, y qué abre cada parte */
  const whyIc = p => { const i = PL.indexOf(p.platform); return i >= 0 ? pIc(i) : '<i></i>'; };
  function whyShow(W, dk, mk) { const w = EMAW.words(W), mt = { ber: 'er', vtr: 'vtr', reach: 'reach' }[mk] || 'basic';
    return { say: w.say, sub: w.sub, html: EMAW.html(W, dk, { bare: 1, piece: z => ({ ic: whyIc(z.o), t: `${z.o.format || 'Sin formato'} · ${A.dateShort(z.o.date)}`, s: z.o.campaign || z.o.product || 'Sin campaña' }) }), chips: ['¿Y por formato?', '¿Y los 5 mejores posts?'],
      on: d => { if (d.wd) { ACT = whyShow(W, d.wd, mk); actCard($('.askb', el)); } else if (d.wp) pick(W.pieces[+d.wp].o); else { const D = W.dims.find(z => z.k === (dk || W.best.k)), r = D.rows.find(z => String(z.v) === d.wk), a = toP(r.n1 ? r.a : r.b); if (!a.length) return xpToast('Esas publicaciones son de otro año. Cámbialo en el centro de control para verlas'); const back = BASE && BASE.chain; close(); qpSet(document.body, { n: r.lab, ey: r.n1 ? W.now : W.ct, l: a, m: mt, acts: back ? [['Volver a la plática', () => askOpen('', { chain: back })]] : [] }); } } }; }
  /* Un ranking no tiene «antes»: se dice en qué se parecen los primeros lugares y qué tan común es eso en el resto */
  const common = (l, rest) => { const C = []; WD.forEach(D => { const g = new Map(); l.forEach(p => { const v = D.key(p); D.na(v) || g.set(v, (g.get(v) || 0) + 1); }); g.forEach((n, v) => { const a = n / l.length, b = rest.filter(p => D.key(p) === v).length / rest.length; if (n > 1 && a - b > .15) C.push({ D, v, n, a, b }); }); }); return C.sort((x, y) => (y.a - y.b) - (x.a - x.b)); };
  function whyTop(l, rest, m, sp) { const top = common(l, rest).slice(0, 4), T = top[0];
    return { say: T ? `${T.n} de las ${l.length} ${sp.order === 'asc' ? 'más bajas' : 'primeras'} ${EMAV.son(T.D, T.v)}.` : 'No veo nada que tengan en común.', sub: T ? `Entre las otras ${F(rest.length)} publicaciones, eso solo pasa en ${F(Math.round(T.b * rest.length))}.` : `Comparé red, formato, campaña, tipo y pauta contra las otras ${F(rest.length)}.`,
      html: top.length ? `<div class="why"><div class="whrs">${top.map(c => `<div class="whr wt"><span><em>${x(c.D.lab(c.v))}</em></span><i class="whb"><u style="transform:scaleX(${c.a.toFixed(3)})"></u><s style="left:${(c.b * 100).toFixed(1)}%"></s></i><b>${c.n} de ${l.length}</b><small>entre las otras, ${F(Math.round(c.b * rest.length))} de ${F(rest.length)}</small></div>`).join('')}</div><p class="note">Que se parezcan no quiere decir que por eso funcionaron.</p></div>` : '', chips: ['¿Y los 5 peores?', '¿Y por formato?'] }; }
  const actCard = body => { const a = ACT, L = a.list ? `<div class="emls">${a.list.map((z, i) => `<div><b>${x(z.t)}</b><span>${x(z.s)}</span><button data-al="${i}" aria-label="Olvidar ${x(z.t)}" title="Olvidar">×</button></div>`).join('')}</div>` : ''; body.innerHTML = (who ? whoHTML() : '') + sayHTML(a.say, a.sub) + (a.html || '') + L + (a.run ? `<div class="aact emgo"><button class="pri" data-do="act">${x(a.btn)}</button>${a.list ? '' : '<span class="note">o presiona Enter</span>'}</div>` : '') + (a.chips ? `<div class="achips">${a.chips.map(t => `<button data-${/^¿y /i.test(t) ? 'f' : ''}q="${x(t)}">${x(t)}</button>`).join('')}</div>` : ''); body.scrollTop = 0; };
  const actGo = () => { const a = ACT; if (a && a.run) { if (!a.list && !/;/.test(q)) A.askRecentAdd(q.trim()); actNext(a.run()); } };
  /* Si lo que se hizo deja algo que decir, la tarjeta cambia ahí mismo */
  const actNext = r => { if (r && r.say && el) { ACT = r; const i = $('input', el); q = i.value = ''; actCard($('.askb', el)); $('.askx', el).hidden = true; i.focus(); } };
  function home(body) {
    const rec = A.askRecentGet().filter(good); probeAll();
    const nm = nombre(); body.innerHTML = (who ? whoHTML() : '') + sayHTML(`Hola${nm ? ', ' + nm : ''}. Soy EMA.`, 'Pregúntame lo que quieras de la base.') + (rec.length ? `<div class="aey">Recientes</div><div class="achips">${rec.map(r => `<button data-q="${x(r)}">${x(r)}</button>`).join('')}</div>` : '') +
      (LASTC ? `<div><div class="aey">Seguimos donde nos quedamos</div><div class="achips"><button data-re="1">${x(LASTC.join(' › '))}</button></div></div>` : '') + `<div><div class="aey">Pídeme que lo haga</div><div class="achips">${EMAX.CAN.map(t => `<button data-q="${x(t)}">${x(t)}</button>`).join('')}</div></div><div><div class="aey">Enséñame cómo le dicen</div><div class="achips"><button data-tw="el Fold">Cuando diga «el Fold», me refiero a…</button>${EMAX.learned() ? '<button data-q="¿Qué has aprendido?">¿Qué has aprendido?</button>' : ''}</div></div><div class="aex">${examples().map(g => `<div><div class="aey">${x(g.t)}</div>${g.q.filter(good).map(t => `<button data-q="${x(t)}">${x(t)}</button>`).join('')}</div>`).join('')}</div>
       <p class="note">Entiendo redes, formatos, campañas, productos, Stay & Play y Tendencia, influencers, orgánico o pauta, fechas («octubre 2026», «hace 2 semanas», «semana 41», «Q3», «los lunes») y métricas (interacciones básicas, ER básico, VTR, alcance, duración). También te contesto sobre seguidores y metas, y sobre las etiquetas creativas conforme se clasifiquen. Después de cada respuesta puedes seguir con «¿y en TikTok?» o «¿y por formato?». Parto del periodo, la pauta y los filtros que tengas en el centro de control; lo que digas en la pregunta manda, y con un clic puedes usar toda la base. Escribe «¿qué sabes hacer?» para ver todo.</p>`;
  }
  /* ===== Lo que la escena (escena.js) necesita del motor =====
     Todo se vuelve a preguntar al mismo motor con el mismo alcance: ninguna métrica se calcula por otro lado. */
  const SCN = ['ctx', 'rank', 'value', 'summary', 'list', 'compare', 'group', 'labf', 'kpi', 'define'], NOPER = [{ label: '', test: () => true }];
  const free = sp => WIDE ? poolOf(sp) : scopeOf({ ...sp, periods: NOPER }).posts, now1 = sp => sp.periods.length ? sp.periods : WIDE || sp.wide1 > 2 ? [] : sp.wide1 ? [per1(String(YEAR))].filter(Boolean) : perNow();
  const wkish = ps => ps.length > 0 && ps.every(z => ['week', 'weeks', 'days'].includes(z.kind));
  /* La misma cifra, periodo por periodo, con los tramos que entran en la respuesta marcados */
  function series(r, mk) { const sp = r.spec, by = wkish(now1(sp)) ? 'week' : 'month', mine = new Set(r.posts); let R = [], a = 1e9, b = -1e9; r.posts.forEach(p => { const n = A.askD(p).n; if (n != null) { a = Math.min(a, n); b = Math.max(b, n); } }); if (b < a) return { by, rows: [], hi: [] };
    /* El motor entrega a lo más 60 grupos, de lo más viejo a lo más nuevo: solo se le da el tramo que se va a dibujar */
    const span = free(sp).filter(p => { const n = A.askD(p).n; return n != null && n >= Math.min(a, b - (by === 'week' ? 98 : 400)) && n <= b + 7; });
    try { R = A.askRun({ ...sp, intent: 'group', group: by, periods: [], metrics: [mk], topN: null, breakdownDim: null, vsRest: false, order: 'desc' }, span, { ctx: { fetchedAt: Date.now() } }).rows || []; } catch (e) { return { by, rows: [], hi: [] }; }
    R = [...R].sort((a, b) => a.key - b.key); const on = R.map(z => z.posts.filter(p => mine.has(p)).length > z.posts.length * .4), last = on.lastIndexOf(true), first = on.indexOf(true); if (last < 0) return { by, rows: [], hi: [] };
    const from = Math.max(0, Math.min(first, last - 11)), rows = R.slice(from, last + 1); return { by, rows, hi: rows.map((_, i) => on[from + i] ? i : -1).filter(i => i >= 0) }; }
  function prevStats(r) { const sp = r.spec, ps = now1(sp); if (ps.length === 1 && ps[0].kind === 'days' && !/ – /.test(ps[0].label)) return null; if (ps.length !== 1 || ps[0].kind === 'year' || !ps[0].prev) return null; const pv = ps[0].prev(); if (!pv) return null; const q0 = A.askRun({ ...sp, intent: 'list', metrics: [], group: null, periods: [pv] }, free(sp), { ctx: { fetchedAt: Date.now() } }); return q0.stats && (q0.posts || []).length ? { label: pv.label, s: q0.stats } : null; }
  let KEEPS = [], SIG = '', TAB = false, TABQ = '';
  const MPOR = [['binter', 'Interacciones básicas', '¿y por interacciones básicas?'], ['ber', 'ER básico', '¿y por ER básico?'], ['reach', 'Alcance', '¿y por alcance?'], ['vtr', 'VTR', '¿y por VTR?']];
  /* Lo que entendió, en un renglón: cada criterio se puede quitar, y dice qué puso el centro de control */
  function under(r) { if (r.kind === 'define' || r.kind === 'ctx' && !(r.chips || []).length) return ''; const fol = r.spec.intent === 'fol';
    return `<div class="esU1">${(r.notices || []).filter(n => n.soft).map(n => `<p class="esAv">${x(n.txt)}</p>`).join('')}${r.follow ? `<div class="emch">${r.chain.slice(0, -1).map((c, i) => `<button data-ch="${i}" title="Volver a esta pregunta">${x(c)}</button><i>›</i>`).join('')}<b>${x(r.chain[r.chain.length - 1])}</b><button class="lnk" data-do="alone">Preguntar aparte</button></div>` : ''}
      <div class="esC1">${(r.chips || []).map(c => `<span title="${x(c.kind)}">${x(c.label)}${c.fixed ? '' : `<button data-rm="${x(c.id)}" aria-label="Quitar ${x(c.label)}">×</button>`}</span>`).join('')}${!fol && !WIDE && r.spec.wide1 ? `${r.spec.wide1 > 1 ? '<em>Sin los filtros del centro de control</em>' : ''}${S.pt !== 'y' || r.spec.wide1 > 1 ? `<button class="lnk" data-do="tight">${r.spec.periods.length ? 'Con los filtros' : `Solo ${x(S.pt === 'w' ? `la semana ${S.end}` : S.pt === 'm' ? lc(range()) : `${YEAR}`)}`}</button>` : ''}` : !fol && (WIDE || (SC && SC.add.length)) ? `<em>${WIDE ? 'Con toda la base' : `Del centro de control: ${x(SC.add.join(' · '))}`}${!WIDE && SC.miss ? ' (un filtro no aplica aquí)' : ''}</em><button class="lnk" data-do="wide">${WIDE ? 'Volver al centro de control' : 'Usar toda la base'}</button>` : ''}</div></div>`; }
  function scene(r) { KEEPS = []; const mk = r.metricK || (r.spec.metrics || [])[0], S1 = EMAV.scene(r, { M, A, WD, say: voice(r), series, prevStats, year: k => meanOf(k, POSTS.filter(p => p._wy === YEAR))[0], common, post: p => toP([p])[0], keep: (ps, label) => KEEPS.push({ posts: ps, label }) - 1 }, TIMEG); if (!S1) return null; S1.mk = mk;
    const has = MPOR.filter(z => z[0] === mk || r.posts.some(p => A.askPV(M[z[0]], p) > 0)), can = !r.lab && ['rank', 'group', 'compare', 'value'].includes(r.kind) && has.length > 1 && has.some(z => z[0] === mk); S1.by = can ? `<div class="esMb" role="group" aria-label="Medir por"><span>Medir por</span>${has.map(z => `<button data-mp="${z[0]}" aria-pressed="${z[0] === mk}">${z[1]}</button>`).join('')}</div>` : ''; return S1; }
  /* Cambiar la medida sigue la plática; si lo último ya era un cambio de medida, lo reemplaza en vez de alargarla */
  function medir(k) { if (res.cx) { q = $('input', el).value = `${q.trim().replace(/[?\s]+$/, '').replace(/ en (?:interacciones básicas|ER básico|alcance|VTR)$/i, '')} en ${MPOR.find(z => z[0] === k)[1].replace(/^[IA](?=[a-z])/, c => c.toLowerCase())}?`; BASE = null; return run(); } const isM = t => MPOR.some(z => z[2] === t), c = [...res.chain]; while (c.length > 1 && isM(c[c.length - 1])) c.pop(); const b = c.length === 1 ? A.askParse(c[0], POSTS) : null, own = b && prio(b, c[0]).metrics; if (!(own && own[0] === k)) c.push(MPOR.find(z => z[0] === k)[2]); pend = { chain: c, rm: [...removed] }; q = $('input', el).value = c[c.length - 1]; if (c.length === 1) BASE = null; run(); }
  function answer(body, stay) {
    const r = res, k = r.kind, out = [], fol = r.spec && r.spec.intent === 'fol', top0 = body.scrollTop, SN = (SCN.includes(k) || fol && k === 'table') && r.headline ? scene(r) : null;
    if (SN) return stage(body, r, SN, stay ? top0 : 0);
    if (who) out.push(whoHTML()); if (k === 'empty') r.near = nearOf(r); { const v = voice(r); out.push(sayHTML(v[0], v[1])); } if (k === 'empty') out.push(nearHTML(r.near));
    if ((r.chips || []).length) out.push(`<div class="achips und"><span class="aey">Entendí</span>${r.chips.map(c => `<span><small>${x(c.kind)}:</small> ${x(c.label)}${c.fixed ? '' : `<button data-rm="${x(c.id)}" aria-label="Quitar ${x(c.label)}">×</button>`}</span>`).join('')}</div>`);
    /* Con qué se leyó: lo que la pregunta no fija lo pone el centro de control */
    if (!['help', 'caps', 'define', 'loading', 'empty'].includes(k) && r.spec.intent !== 'fol' && (WIDE || (SC && SC.add.length))) out.push(`<div class="afol"><span>${WIDE ? 'Con toda la base, sin tomar en cuenta el centro de control' : `Del centro de control tomé: <b>${x(SC.add.join(' · '))}</b>${SC.miss ? '. Hay un filtro que aquí no aplica' : ''}`}</span><button class="lnk" data-do="wide">${WIDE ? 'Volver al centro de control' : 'Usar toda la base'}</button></div>`);
    if (r.follow) out.push(`<div class="afol"><span class="emch">${r.chain.slice(0, -1).map((c, i) => `<button data-ch="${i}" title="Volver a esta pregunta">${x(c)}</button><i>›</i>`).join('')}<b>${x(r.chain[r.chain.length - 1])}</b></span><button class="lnk" data-do="alone">Preguntar aparte</button></div>`);
    if (r.syn) out.push(`<div class="note">${x(r.syn)}</div>`);
    if (k === 'caps') out.length = who ? 2 : 1;
    const nu = (r.spec.unused || []).filter(w => !/^(?:postear|publico|hago|hacer|vaya|hubo|hicimos|paso|viene|vienen|sigue|celebra|hayan?|ejemplos?|referencias?|estamos|dijimos|aprendimos|recomiend\w+|palabras|llevar|usar|pongo|subirse|deberia\w*|mucho|onda|banda|raza|excel|xlsx|contra|versus|resumen|resume|conviene|resumeme|dame|quiero|ver|dime|ensename|muestrame|enséñame|muéstrame|hola|oye|ema|porfa|favor|gracias)$/i.test(w)); if (k !== 'caps' && nu.length) out.push(`<div class="note">No usé: ${nu.map(w => `«${x(w)}»`).join(', ')}. Si era importante, prueba con otra palabra${nu.length === 1 && nu[0].length > 2 && !/^\d+$/.test(nu[0]) ? ` o <button class="lnk" data-tw="${x(nu[0])}">enséñame qué es</button>` : ''}.</div>`);
    (r.notices || []).forEach(n => out.push(`<div class="awarn">${x(n.txt)}</div>`));
    if (k === 'help') out.push(`<div class="abox"><div class="note">No supe qué buscar en «${x(r.spec.q.trim())}». Por ejemplo:</div><div class="achips">${(examples(), EXS.help).map(t => `<button data-q="${x(t)}">${x(t)}</button>`).join('')}</div></div>`);
    if (k === 'caps') out.push(`<div class="acaps">${CAPS.map(([t, d]) => [t, d || tagTxt()]).map(([t, d]) => `<div><div class="aey">${t}</div><div>${d}</div></div>`).join('')}</div>`);
    if (k === 'define' && r.defs) out.push(`<div class="acaps">${r.defs.map(([n, w, hh]) => `<div><b>${x(n)}</b><div>${x(w)}</div><div class="note">${x(hh)}</div></div>`).join('')}</div>`);
    
    if (k === 'labempty') out.push(`<div class="abox"><div class="note">Hay ${F(r.labTotal)} publicaciones en este filtro, pero ninguna trae ${x(r.lab.dim.toLowerCase())}${r.labVal ? ` «${x(r.labVal)}»` : ''}.</div></div>`);
    
    if (k !== 'empty' && k !== 'loading' && k !== 'labempty' && r.headline) out.push(`<div class="ahead"><div class="ahl"><div class="aey">${x(r.headline.label)}</div><div class="abig">${x(r.headline.value)}</div>${r.headline.sub ? `<div class="asub">${x(r.headline.sub)}</div>` : ''}<div class="note">${x(r.scopeText || '')}</div>${r.headline.post ? '<button class="lnk" data-hp="1">Ver el post completo</button>' : ''}</div>${r.refs && r.refs.length ? `<div class="arefs">${r.refs.map(f => `<div><div class="aey">${x(f.label)}</div><b>${x(f.txt)}</b>${f.delta ? `<div><span class="note">${x(f.note || '')}:</span> ${delta(f.delta)}</div>` : ''}<div class="note">${x(f.sub || '')}</div></div>`).join('')}</div>` : ''}</div>`);
    if (r.kpi) { const kp = r.kpi, card = (t, v, ok, meta, n) => `<div><div class="aey">${t}</div><b class="akv">${A.erFmt(v)}</b> <span class="ast ${ok ? 'ok' : ''}">${ok ? 'Cumple' : 'No cumple'} · meta ${meta}%</span><div class="note">${n}</div></div>`;
      out.push(`<div class="arefs two">${kp.nV > 0 ? card('KPI · VTR videos 0–30 s', kp.vtr, kp.vtr >= A.KPI_VTR_MIN, A.KPI_VTR_MIN, `${F(kp.nV)} ${kp.nV === 1 ? 'video' : 'videos'} · promedio simple por video`) : ''}${kp.nI > 0 ? card('KPI · ER básico Instagram', kp.ber, kp.ber >= A.KPI_IG_ER_MIN, A.KPI_IG_ER_MIN, `${F(kp.nI)} ${kp.nI === 1 ? 'post' : 'posts'} de feed · sin Stories`) : ''}${k === 'kpi' && !kp.nV && !kp.nI ? '<div class="note">No hay videos de 0 a 30 s ni posts de Instagram en este filtro.</div>' : ''}</div>`); }
    if (k === 'value' && r.values && r.values.length > 1) out.push(`<div class="astats">${r.values.slice(1).map(v => `<div><div class="aey">${x(M[v.m].label)}</div><b>${v.v == null ? '—' : x(M[v.m].fmt(v.v))}</b></div>`).join('')}</div>`);
    if ((k === 'list' || k === 'summary') && r.stats) { const s = r.stats; out.push(`<div class="astats">${[['Interacciones básicas', F(s.binter)], ['ER básico', s.nBer ? A.erFmt(s.ber) : '—'], ['Alcance', F(s.reach)], ['Reproducciones', F(s.views)], ['VTR', s.nVtr ? A.erFmt(s.vtr) : '—'], ['Duración prom.', s.nDur ? A.askSec(s.dur) : '—']].map(([l, v]) => `<div><div class="aey">${l}</div><b>${x(v)}</b></div>`).join('')}</div><div class="note">${r.byPlat.map(([pl, n]) => `${x(pl)} ${F(n)}`).join(' · ')}${r.byFmt.length ? ' — ' + r.byFmt.slice(0, 6).map(([f, n]) => `${x(f)} ${F(n)}`).join(' · ') : ''}</div>`); }
    { const ch = chartOf(r); if (ch) out.push(chartHTML(ch)); }
    if (k === 'group' || k === 'compare' || k === 'labf') out.push(groupTable(r));
    if (k === 'table' && r.table) out.push(plainTable(r.table));
    (r.notes || []).forEach(n => out.push(`<div class="note">${x(n)}</div>`));
    const list = r.list || [], rk = k === 'rank' || k === 'labf';
    if (rk && list.length) { out.push(cards(list, r.metricK, k === 'labf' ? 'Los que mejor funcionaron, con su contenido' : r.spec.order === 'asc' ? 'Los más bajos, con su contenido' : 'Los primeros lugares, con su contenido'));
      if (r.metricK === 'vtr' && list.slice(0, 5).some(p => p.vtr > 100)) out.push('<div class="note">Un VTR arriba de 100% suele ser un video que la gente repite o un dato por revisar en la hoja; tómalo con cuidado.</div>'); }
    out.push(listTable(r)); out.push(tail(r)); if (/\b(?:excel|xlsx)\b/i.test(q)) out.unshift(xlBox());
    body.innerHTML = out.join(''); body.scrollTop = stay ? top0 : 0;
  }
  const xlBox = () => `<div class="abox axl"><div><b>¿Lo quieres en Excel?</b><div class="note">Armo el libro con lo que escribiste y lo revisas antes de bajarlo.</div></div><button class="btn" data-xl="1">Armar el Excel</button></div>`;
  function listTable(r) { const k = r.kind, list = r.list || [], rk = k === 'rank' || k === 'labf';
    if (list.length && !['group', 'compare', 'kpi'].includes(k)) { const lim = rk && limit === 12 ? (r.topN || 10) : limit, mk = rk || k === 'value' ? r.metricK : null;
      const ttl = k === 'anoms' ? 'Posts que se salen de lo típico · más extremos primero' : k === 'quality' ? 'Posts con algo que corregir en la hoja · más recientes primero' : rk ? `Ranking · ${M[r.metricK].label}${r.rateFloor ? ` · posts con alcance ≥ ${F(r.rateFloor)}` : ''}` : k === 'value' ? `Posts detrás del número · ordenados por ${M[r.metricK].label.toLowerCase()}` : k === 'summary' ? 'Posts con más interacciones básicas' : 'Publicaciones · más recientes primero';
      return `<div class="alh"><span class="aey">${x(ttl)}</span><span class="note">${F(Math.min(lim, list.length))} de ${F(rk ? r.eligible : list.length)}</span></div>${postTable(list, mk, rk, lim, r.extraCol)}${list.length > lim ? `<button class="lnk" data-more="${lim + 50}">Ver ${F(Math.min(50, list.length - lim))} más</button>` : ''}`; } return ''; }
  function tail(r) { const k = r.kind, out = [], sg = suggest(r); if (sg.length) out.push(`<div class="anext"><span class="aey">Sigue preguntando</span><div class="achips">${sg.map(t => `<button data-${r.sig ? 'q' : 'fq'}="${x(t)}">${x(t)}</button>`).join('')}</div></div>`);
    const pinB = () => `<button data-do="pin"${pinned(pinNow()) ? ' class="done"' : ''}>${pinned(pinNow()) ? 'Fijada en Hoy ✓' : 'Fijar en Hoy'}</button>`;
    if (['table', 'define'].includes(k)) out.push(`<div class="aact"><button data-do="copy">Copiar respuesta</button>${k === 'table' ? pinB() : ''}<span class="note" id="askMsg"></span></div>`);
    else if (!['empty', 'notice', 'help', 'caps', 'loading', 'labempty', 'ctx'].includes(k)) out.push(`<div class="aact"><button class="pri" data-do="dash">Ver en el tablero</button><button data-do="copy">Copiar respuesta</button>${pinB()}<button data-do="csv">Descargar CSV (${F(r.posts.length)})</button><span class="note" id="askMsg">${x(r.lab ? 'El tablero no filtra por etiqueta: se abre con el resto de los criterios.' : skippedTxt(spec))}</span></div>`);
    return out.join(''); }
  /* La respuesta en su escena: arriba, a oscuras, lo que se preguntó; abajo lo que lo explica; la tabla completa espera a que la pidan */
  function stage(body, r, SN, top) { const k = r.kind, nu = (r.spec.unused || []).filter(w => !/^(?:postear|publico|hago|hacer|vaya|hubo|hicimos|paso|viene|vienen|sigue|celebra|hayan?|ejemplos?|referencias?|estamos|dijimos|aprendimos|recomiend\w+|palabras|llevar|usar|pongo|subirse|deberia\w*|mucho|onda|banda|raza|excel|xlsx|contra|versus|resumen|resume|conviene|resumeme|dame|quiero|ver|dime|ensename|muestrame|enséñame|muéstrame|hola|oye|ema|porfa|favor|gracias)$/i.test(w)), warn = (r.notices || []).filter(n => !n.soft).map(n => n.txt), notes = k === 'define' ? [] : [...(r.notes || [])];
    if (nu.length) warn.unshift(''); if (r.metricK === 'vtr' && k === 'rank' && r.list.slice(0, 5).some(p => p.vtr > 100)) warn.push('Un VTR arriba de 100% suele ser un video que la gente repite o un dato por revisar en la hoja.'); if (r.rateFloor) notes.push(`Solo compiten publicaciones con alcance de ${F(r.rateFloor)} o más.`);
    const tb = ['group', 'compare', 'labf'].includes(k) ? groupTable(r) : r.table ? plainTable(r.table) : '', lt = listTable(r), sig = JSON.stringify([k, WIDE, r.chips.map(c => c.label), r.headline && r.headline.value]), same = sig === SIG; SIG = sig;
    body.classList.add('sc'); body.innerHTML = `<div class="est${same ? ' still' : ''}" style="--gc:${SN.gc}">${under(r)}${who ? whoHTML() : ''}${/\b(?:excel|xlsx)\b/i.test(q) ? xlBox() : ''}${SN.hero}${SN.by}</div><div class="esb${same ? ' still' : ''}">
      ${r.syn ? `<div class="note">${x(r.syn)}</div>` : ''}${warn.map(t => t ? `<div class="awarn">${x(t)}</div>` : `<div class="note">No usé: ${nu.map(w => `«${x(w)}»`).join(', ')}. Si era importante, prueba con otra palabra${nu.length === 1 && nu[0].length > 2 && !/^\d+$/.test(nu[0]) ? ` o <button class="lnk" data-tw="${x(nu[0])}">enséñame qué es</button>` : ''}.</div>`).join('')}
      ${temaHTML(r)}${SN.body}${tb || lt ? `<div class="esTg"><button class="lnk" data-do="tab" aria-expanded="${TAB}">${TAB ? 'Guardar la tabla' : 'Ver la tabla completa'}</button>${TAB ? tb + lt : ''}</div>` : ''}${notes.map(n => `<div class="note">${x(n)}</div>`).join('')}${tail(r)}</div>`;
    body.scrollTop = top; if (SN.after) SN.after(body); EMAV.wire($('.est', body), r, pick, SN.full); SCENE = SN; }
  /* Contexto del tema: qué se vive esos días. Va aparte de las cifras porque no explica el resultado */
  const temaHTML = r => { const z = r.spec.tema && r.spec.tema.length === 1 && r.kind !== 'ctx' ? r.spec.tema[0] : null; if (!z) return ''; const d = z.d && EMAC.prev(z, new Date(lastDay() * 864e5 + 432e5)), dd = t => `${t.getDate()} de ${MESM[t.getMonth()]}`; if (!z.c && !z.names) return '';
    return `<div class="esTm">${d ? `<b>${d[1] - d[0] > 9e7 ? `${d[0].getMonth() === d[1].getMonth() ? d[0].getDate() : dd(d[0])} al ${dd(d[1])}` : dd(d[0])}</b>` : ''}<p>${x(z.c || `Junté ${lista(z.names.slice(0, 5))}${z.names.length > 5 ? ` y ${z.names.length - 5} más` : ''}.`)}${/^n:|:dias$/.test(z.id) ? '' : '<span>Lo busco en el nombre de la campaña y en el texto, que la base solo trae en TikTok, X y Threads.</span>'}</p>${d && !/:dias$/.test(z.id) ? `<button class="lnk" data-q="publicaciones del ${x(dd(d[0]))} de ${d[0].getFullYear()} al ${x(dd(d[1]))} de ${d[1].getFullYear()}">Ver todo lo de esos días</button>` : ''}</div>`; };
  let SCENE = null;
  /* Las publicaciones de un grupo de la respuesta, en la ventana de contenidos. El tablero solo trae el año que se está viendo: si el grupo suma otros años, se dice */
  const key4 = (pl, d, b, a) => [pl, d, +b || 0, +a || 0].join('|'); let IXP = null;
  function toP(list) { if (!IXP || IXP.n !== P.length || IXP.y !== YEAR) { IXP = { n: P.length, y: YEAR, l: new Map(), k: new Map() }; P.forEach(o => { if (o.link) IXP.l.has(PL[o.p] + o.link) || IXP.l.set(PL[o.p] + o.link, o); const k = key4(PL[o.p], o.d, o.basic, o.reach); IXP.k.has(k) || IXP.k.set(k, []); IXP.k.get(k).push(o); }); }
    const out = new Set(); list.forEach(p => { const D = A.askD(p); if (D.y && Math.abs(D.y - YEAR) > 1) return; const c = IXP.k.get(key4(p.platform, D.d ? String(D.d.getDate()).padStart(2, '0') + '/' + String(D.m).padStart(2, '0') : '', p.basic_interactions, p.reach)), o = (c && c.find(z => !out.has(z))) || (p.link && IXP.l.get(p.platform + p.link)); if (o) out.add(o); }); return [...out]; }
  function openRow(r, i, ask, w0) { const w = w0 || r.rows[i], l = toP(w.posts), miss = w.posts.length - l.length, mk = r.metricK || r.spec.metrics[0]; if (!l.length) return xpToast('Esas publicaciones son de otro año. Cámbialo en el centro de control para verlas');
    const mt = M[mk], back = ask || (el && q); el && close(); qpSet(document.body, { n: String(w.label), ey: `EMA · ${w0 ? 'Lo que preguntaste' : r.groupLabel || 'Comparación'}`, main: w.v == null || w0 ? `${F(l.length)} publicaciones` : `${A.askModeLabel(mk, r.spec.mode)}: ${mt.fmt(w.v)}`, say: miss > 0 ? `De ${F(w.posts.length)} publicaciones, aquí van ${F(l.length)}: las demás son de otro año.` : undefined, l, m: { ber: 'er', vtr: 'vtr', reach: 'reach' }[mk] || 'basic', acts: back ? [['Volver a la pregunta', () => openAsk(back)]] : [] }); }
  function pick(p) { if (!p) return; const o = p.link && P.find(o => o.link === p.link && PL[o.p] === p.platform); if (o) { close(); openPost(o); } else if (/^https:\/\//.test(p.link || '')) window.open(p.link, '_blank', 'noopener'); }

  window.askOpen = function (first, pin) {
    if (el) return; who = false; pend = pin && pin.chain && pin.chain.length ? pin : null; q = pend ? pend.chain[pend.chain.length - 1] : (first || ''); removed = []; limit = 12; res = null; BASE = null; noFollow = '';
    el = h(`<div class="ask" role="dialog" aria-modal="true" aria-label="Pregúntale a EMA"><div class="askp"><div class="askh"><button class="emb" aria-label="¿Quién es EMA?" aria-expanded="false" title="¿Quién es EMA?">${EMA_W}</button><input placeholder="Pregúntame lo que sea: «¿cuánto dura en promedio un Stay & Play en TikTok?»" aria-label="Escribe tu pregunta"><button class="askx" aria-label="Borrar pregunta" hidden>×</button><button class="askesc" aria-label="Cerrar">Esc</button></div><div class="askb"></div></div></div>`);
    document.body.appendChild(el); document.body.style.overflow = 'hidden'; const inp = $('input', el); inp.value = q; inp.focus(); if (q) requestAnimationFrame(() => { inp.scrollLeft = 0; });
    inp.addEventListener('input', () => { q = inp.value; removed = []; limit = 12; clearTimeout(timer); timer = setTimeout(run, 160); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(timer); ENT = q.trim(); run(); if (ACT) return void (e.stopPropagation(), ACT.list || actGo()); commit(); if (res) inp.select(); if (q.trim().length >= 3 && !(res && (res.follow || DEAD.includes(res.kind)))) A.askRecentAdd(q.trim()); } if (e.key === 'Escape') close(); e.stopPropagation(); });
    /* Al tocar algo la pantalla se vuelve a dibujar y el foco se perdía: Esc y el teclado dejaban de responder */
    const box = el; box.tabIndex = -1; box.style.outline = 'none'; box.addEventListener('click', () => requestAnimationFrame(() => { if (el === box && !box.contains(document.activeElement)) box.focus({ preventScroll: true }); }));
    el.addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (e.key === 'Enter' && e.target.dataset && (e.target.dataset.post || e.target.dataset.gr)) e.target.click(); e.stopPropagation(); });
    el.addEventListener('click', e => { const t = e.target; if (t === el || t.closest('.askesc')) return close();
      if (t.closest('.emb')) { who = !who; t.closest('.emb').setAttribute('aria-expanded', who); run(); $('.askb', el).scrollTop = 0; return; }
      if (t.closest('.askx')) { q = ''; inp.value = ''; run(); return inp.focus(); }
      const b = t.closest('[data-q],[data-fq],[data-rm],[data-more],[data-do],[data-hp],[data-post],[data-play],[data-gr],[data-xl],[data-ch],[data-al],[data-re],[data-tw],[data-wd],[data-wk],[data-wp],[data-px],[data-ps],[data-mp],[data-nr]'); if (!b) return; const d = b.dataset;
      if (d.px) return pick(SCENE.px[+d.px]); if (d.ps) return openRow(res, 0, q, KEEPS[+d.ps]); if (d.mp) return b.getAttribute('aria-pressed') === 'true' ? 0 : medir(d.mp); if (d.do === 'tab') { TAB = !TAB; return answer($('.askb', el), 1); }
      if (d.gr) return openRow(res, +d.gr, q);
      if (d.fq) return ask(d.fq, true); if (d.do === 'alone') { noFollow = q; return run(); } if (d.do === 'tight') { removed.push('wide1'); return run(); } if (d.nr) { BASE = { q: res.follow || q.trim(), spec: { ...spec, wide1: 0 }, lab: res.lab || null, chain: res.chain || [q.trim()], raw: q.trim(), from: res._from || null }; return ask(d.nr, true); } if (d.do === 'wide') { WIDE = !WIDE; limit = 12; return run(); }
      if (d.do === 'act') return actGo(); if (ACT && ACT.on && (d.wd || d.wk || d.wp)) return ACT.on(d); if (d.al) return actNext(ACT.list[+d.al].rm()); if (d.re) { pend = { chain: LASTC }; q = inp.value = LASTC[LASTC.length - 1]; removed = []; run(); return inp.focus(); } if (d.tw) { q = inp.value = `Cuando diga ${d.tw}, me refiero a `; run(); return inp.focus(); } if (d.ch) { const c = res.chain.slice(0, +d.ch + 1); pend = { chain: c }; q = inp.value = c[c.length - 1]; removed = []; run(); return inp.focus(); }
      if (d.xl) { const t = q; close(); return xlsGo(null, t); }
      if (d.play) { const p = res.list[+d.play], em = embedOf(p); if (!em.src) return window.open(p.link, '_blank', 'noopener'); b.closest('.cv').innerHTML = `<iframe src="${em.src}" title="Contenido de ${x(p.platform)}" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; clipboard-write" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; return; }
      if (d.q) return ask(d.q); if (d.rm) { removed.push(d.rm); return run(); } if (d.more) { limit = +d.more; return answer($('.askb', el), 1); }
      if (d.hp) return pick(res.headline.post); if (d.post) return pick(res.list[+d.post]);
      if (q.trim().length >= 3 && !(res && (res.follow || DEAD.includes(res.kind)))) A.askRecentAdd(q.trim());
      if (d.do === 'pin') { const p = pinNow(); if (!p) return; const a = pins(), i = a.findIndex(z => pinKey(z) === pinKey(p)), msg = $('#askMsg', el), say = t => { if (msg) msg.textContent = t; };
        if (i >= 0) { a.splice(i, 1); pinPut(a); b.textContent = 'Fijar en Hoy'; b.classList.remove('done'); say('Quitada de Hoy.'); }
        else if (a.length >= PINMAX) say(`Ya hay ${PINMAX} preguntas fijadas. Quita una en Hoy para fijar otra.`);
        else { a.push({ ...p, t: Date.now() }); pinPut(a); b.textContent = 'Fijada en Hoy ✓'; b.classList.add('done'); say('Fijada en Hoy. Ahí sigue el periodo y los filtros del centro de control, salvo lo que tu pregunta ya fija.'); }
        return; }
      if (d.do === 'dash') { const m = applyDash(spec); if (m && el) $('#askMsg', el).textContent = m; }
      if (d.do === 'copy') navigator.clipboard.writeText(A.askCopyText(res).replace('— Samsung MX Performance Brief', '— Samsung MX · Performance')).then(() => { b.textContent = '✓ Copiado'; b.classList.add('done'); setTimeout(() => { b.textContent = 'Copiar respuesta'; b.classList.remove('done'); }, 1600); }).catch(() => {});
      if (d.do === 'csv') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([A.askCsv(res.posts)], { type: 'text/csv;charset=utf-8' })); a.download = `consulta_samsung_${new Date().toISOString().slice(0, 10)}.csv`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400); } });
    run(); if (!POSTS) load().then(() => el && run()).catch(e => { if (el) $('.askb', el).innerHTML = `<div class="abox"><b>No pude leer la base</b><div class="note">${x(e.message || '')}</div></div>`; });
  };
})();
