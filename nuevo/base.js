/* Lectura de la base. Este archivo corre aparte del tablero, en un trabajador (Worker): leer las dos hojas, juntarlas, compararlas con lo que ya se tenía y guardar la copia local
   pasa en otro hilo, así que sincronizar cada minuto no le quita ni un cuadro a la pantalla. Si el navegador no puede abrir el trabajador, loader.js lo carga como un archivo más y hace lo mismo en la página.
   Solo lee. El permiso (who) se lo pasa la página en cada petición y no se guarda aquí. */
const smxBase = (() => {
  let who = { token: '', email: '' };
  const CV = 10;
  const SHEET_ID = '1mmHfYs5ur_ySoa-BEyzhqZziAU_lbczjwaozR-fejlA';
  const TABS = [['Facebook', '📘 Facebook'], ['Instagram', '📷 Instagram'], ['YouTube', '▶️ YouTube'], ['TikTok', '🎵 TikTok'], ['X', '𝕏 X'], ['LinkedIn', '💼 LinkedIn'], ['Threads', '🧵 Threads']];
  const LABS = ['Intención', 'Signal', 'Acción que pide', 'Beneficio principal', 'Estructura', 'Gancho visual', 'Edición', 'Recurso dominante', 'Voz', 'Música', 'Subtítulos', 'IA'];
  /* Medidas de apoyo: no son KPI, sirven para el reporte semanal, los promedios y la ficha de cada pieza */
  const XTRA = ['Impresiones', 'Views', 'Inter. Totales', 'Reacciones', 'Comentarios', 'Compartidos', 'Guardados', 'Clics', 'T. Prom. Vista', 'ER Views %', 'ER LAO %', 'CTR %', 'Tasa de recomendación %', 'Tasa de conversación %', 'Alcance Seguidores', 'Alcance No Seguidores', 'Repost'];
  const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const num = s => { if (s == null || s === '') return null; const v = parseFloat(String(s).replace(/[%,\s]/g, '')); return isFinite(v) ? v : null; };
  /* Una sola llamada trae las siete pestañas y, de paso, la captura de seguidores y sus metas (antes eran dos lecturas) */
  const RANGES = TABS.map(t => `'${t[1]}'!A2:AZ`).concat(["'✏️ Captura seguidores'!A2:G", "'✏️ Metas'!A2:H", "'✏️ Memoria'!A2:F", "'✏️ Palabras'!A2:B"]), MEMR = ["'✏️ Memoria'!A2:F"];
  /* La hoja 2026: mismas siete pestañas y su tabla de seguidores por semana. Si la cuenta no puede abrirla (o cambió de pestañas) el tablero abre igual con la copia, y lo dice junto al título. */
  const H26 = '1TcmeDE08Df6Qk4lzRe6PhIBq5qOBUCC_vvHZq4UWD98', Y26 = 2026, R26 = TABS.map(t => `'${t[1]}'!A2:AZ`).concat(["'Followers'!A3:DZ12"]);
  const HCOV = '18l5lgfF31BCdNhGfHDHLcmX4jEP_ErO162V5laF0LIw'; /* «Portadas de TikTok»: una por renglón (ID, fecha, formato y la imagen repartida en las columnas D a S) */
  const HCOM = '1uJlhN-PKAFlmu5FeFEDzXElThsDAip-gRq4jhlVSdbo'; /* «Comentarios de la gente»: uno por renglón, sin el nombre de quien lo escribió */
  const grab = (id, ranges) => fetch(`https://sheets.googleapis.com/v4/spreadsheets/${id}/values:batchGet?${ranges.map(r => 'ranges=' + encodeURIComponent(r)).join('&')}&majorDimension=ROWS&fields=valueRanges.values`, { headers: { Authorization: 'Bearer ' + who.token } });
  async function fetch26(n = R26.length) {
    const r = await grab(H26, R26.slice(0, n)); if (r.ok) return r.text();
    if (r.status === 400 && n > TABS.length) return fetch26(TABS.length);
    if (r.status === 400 || r.status === 403 || r.status === 404) return ''; if (r.status === 401) throw Object.assign(new Error('Tu sesión venció. Entra de nuevo.'), { relogin: true });
    throw new Error('Google Sheets no respondió (' + r.status + '). Intenta de nuevo en un momento.');
  }
  /* Las dos hojas en paralelo. Al abrir, la 2026 no puede detener al tablero: si falla o tarda más de 8 segundos se abre con la copia (b = null) y la primera revisión en vivo la trae */
  const readAll = open => { const b = fetch26(); return Promise.all([fetchTxt(), open ? Promise.race([b.catch(() => null), new Promise(r => setTimeout(() => r(null), 8000))]) : b]); };
  async function fetchTxt(n = RANGES.length) {
    const r = await grab(SHEET_ID, RANGES.slice(0, n));
    if (r.status === 401) { throw Object.assign(new Error('Tu sesión venció. Entra de nuevo.'), { relogin: true }); }
    if (r.status === 400 && n > TABS.length) return fetchTxt(n > TABS.length + 2 ? n - 1 : TABS.length); /* si faltaran las pestañas Palabras o Memoria, o las de seguidores, el tablero abre igual */
    if (r.status === 403 || r.status === 404) throw new Error(`Tu cuenta ${who.email} no tiene acceso a la BDD 2027. Pide a Data que te la comparta como lector.`);
    if (!r.ok) throw new Error('Google Sheets no respondió (' + r.status + '). Intenta de nuevo en un momento.');
    return r.text();
  }
  /* ---- Junta la hoja 2026 con la 2027, renglón por renglón y ya con la forma de la 2027.
     Una publicación que está en las dos aparece una vez: se reconoce por su link y, si no trae (las Stories), por fecha, formato y cifras.
     En lo de 2026 manda la hoja 2026 (cifras, pauta y correcciones) y la 2027 conserva lo suyo: nombres homologados, copy y etiquetas creativas.
     Las medidas calculadas salen de las mismas fórmulas de la hoja 2027 (en Instagram las básicas suman Repost; los clics no cuentan como interacción en ninguna red; el CTR es siempre clics entre alcance). ---- */
  const CALC = ['Inter. Básicas', 'Inter. Totales', 'ER Básico %', 'ER Views %', 'ER LAO %', 'CTR %', 'VTR %', 'Tasa de recomendación %', 'Tasa de conversación %'].map(norm);
  const NUMS = ['Semana', 'Año', 'Duración (seg)', 'Alcance', 'Impresiones', 'Views', 'Reacciones', 'Comentarios', 'Compartidos', 'Guardados', 'Repost', 'Clics', 'T. Prom. Vista', 'Nuevos Seguidores', 'Alcance Seguidores', 'Alcance No Seguidores'].map(norm);
  const bare = t => norm(t).replace(/[^a-z0-9]+/g, ''), dmy = t => { const m = String(t || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? [+m[1], +m[2], +m[3]] : null; };
  const linkId = u => { u = String(u || '').trim(); if (!/^https?:\/\//i.test(u)) return ''; try { const x = new URL(u); [...x.searchParams.keys()].forEach(k => /^(utm_|igsh|xmt$|hl$|rcm$|cplk$|srtk$|mibextid$|img_index$)/.test(k) && x.searchParams.delete(k)); return x.hostname.replace(/^(www|m)\./, '') + x.pathname.replace('/reels/', '/reel/').replace(/\/+$/, '') + x.search; } catch (e) { return u; } };
  const two = q => String(q).padStart(2, '0'), wk26 = d => Math.floor(Math.round((Date.UTC(d[2], d[1] - 1, d[0]) - Date.UTC(2025, 11, 28)) / 864e5) / 7) + 1; /* la semana 1 de 2026 empezó el domingo 28 de diciembre */
  function blend(v, u, net) {
    if (!v.length || u.length < 2) return v;
    const H = v[0].map(norm), h = u[0].map(norm), at = n => H.indexOf(norm(n)), of = n => h.indexOf(norm(n)), cols = [];
    H.forEach((n, j) => { const k = n ? h.indexOf(n) : -1; if (k >= 0 && !CALC.includes(n)) cols.push([j, k, n]); });
    const K = o => ['Link', 'Fecha', 'Formato', 'Alcance', 'Reacciones', 'Campaña', 'Subcampaña'].map(o), A = K(at), B = K(of), T = H.map(() => -1); if (A[1] < 0 || B[1] < 0) return v;
    const keys = (r, C) => { const d = dmy(r[C[1]]); if (!d) return null; const f = d.join('.'), fm = bare(r[C[2]]), re = num(r[C[3]]); return { d, f, l: linkId(r[C[0]]), n: re > 0 ? [f, fm, re, num(r[C[4]]) || 0].join('|') : '', c: [f, fm, bare(r[C[5]]), bare(r[C[6]])].join('|') }; };
    const out = v.slice(), used = new Set(), IX = { l: new Map(), n: new Map(), c: new Map() }, info = [];
    for (let i = 1; i < v.length; i++) { const q = keys(v[i], A); info[i] = q; if (q) for (const k in IX) if (q[k]) (IX[k].get(q[k]) || IX[k].set(q[k], []).get(q[k])).push(i); }
    const free = (k, q, ok) => { const l = (q[k] && IX[k].get(q[k]) || []).filter(i => !used.has(i) && (!ok || ok(info[i]))); return l.find(i => info[i].f === q.f) ?? l[0]; };
    const todo = []; for (let i = 1; i < u.length; i++) { const q = keys(u[i], B); if (!q || q.d[2] < Y26) continue; const m = q.l ? free('l', q) : undefined; if (m != null) used.add(m); todo.push([u[i], q, m]); }
    todo.forEach(x => { if (x[2] == null) { x[2] = free('n', x[1]); if (x[2] != null) used.add(x[2]); } });
    todo.forEach(x => { if (x[2] == null) { x[2] = free('c', x[1], a => !a.l || !x[1].l); if (x[2] != null) used.add(x[2]); } });
    todo.forEach(([r, q, m]) => {
      const old = m == null ? null : v[m], row = old ? old.slice() : Array(H.length).fill(''); let ch = !old, re = !old; /* re: cambió una cifra de la que salen las calculadas */
      cols.forEach(([j, k, n]) => { let b = String(r[k] ?? '').trim(); const a = String(row[j] ?? ''); if (!b || a === b) return;
        if (NUMS.includes(n)) { const y = num(b), x = num(a); if (y == null) return; const share = n.startsWith('alcance ') , dec = (b.split('.')[1] || '').replace(/\D/g, '').length; /* el reparto del alcance viene como 85.2 o 85.2% */
          if (share) b = y + '%'; if (x != null && Math.abs(x - y) <= (share ? .06 : n === 't. prom. vista' ? .5 * Math.pow(10, -dec) + 1e-9 : 1e-6)) return; }
        else if (n === 'link' ? linkId(a) === linkId(b) : n === 'fecha' ? (d => d && d.join() === q.d.join())(dmy(a)) : bare(a) === bare(b)) return;
        row[j] = b; ch = true; if (NUMS.includes(n) && !n.startsWith('alcance ')) re = true; });
      { const a = num(row[at('VTR %')]), b = num(r[of('VTR %')]); if (b > 0 && (a == null || Math.abs(a - b) > .06)) ch = re = true; }
      if (!ch) return; if (!re) { out[m] = row; return; }
      const cS = at('Semana'); if (cS >= 0 && !num(row[cS])) row[cS] = String(wk26(q.d)); /* si aún no le ponen semana, la da la fecha */
      const g = n => num(row[at(n)]), set = (n, x, d) => { const j = at(n); if (j >= 0) row[j] = x == null || !isFinite(x) ? '' : d == null ? Math.round(x).toLocaleString('en-US') : (x * 100).toFixed(d) + '%'; };
      const reach = g('Alcance'), rx = g('Reacciones'), cm = g('Comentarios') || 0, sh = g('Compartidos') || 0, sv = g('Guardados') || 0, rp = net === 'Instagram' ? g('Repost') || 0 : 0, clk = g('Clics'), im = g('Impresiones'), tw = g('T. Prom. Vista'), du = g('Duración (seg)'), vt = num(r[of('VTR %')]);
      const bas = reach == null && rx == null ? null : (rx || 0) + cm + sh + sv + rp, tot = bas == null ? null : bas + (g('Views') || 0), per = x => reach > 0 && x != null ? x / reach : null;
      set('Inter. Básicas', bas); set('Inter. Totales', tot); set('ER Básico %', per(bas), 2); set('ER Views %', per(tot), 2); set('ER LAO %', per(bas == null ? null : bas + (g('Nuevos Seguidores') || 0)), 2);
      set('CTR %', reach > 0 && clk > 0 ? clk / reach : null, 2); /* sin clics capturados queda vacío */ set('VTR %', vt > 0 ? Math.min(1, vt / 100) : du > 0 && tw > 0 ? Math.min(1, tw / du) : null, 1); /* tope de 100%, como en la base */ set('Tasa de recomendación %', per(bas == null ? null : sh + sv + rp), 2); set('Tasa de conversación %', per(bas == null ? null : cm), 2);
      if (old) out[m] = row; else out.push(row); });
    return out;
  }
  /* Seguidores de 2026: allá es una tabla con dos columnas por semana y aquí una fila por cuenta y semana */
  function blendFol(v, u) {
    const top = u.findIndex(r => norm(r[0]) === 'plataforma'); if (!v.length || top < 0) return v;
    const H = v[0].map(norm), c = n => H.indexOf(norm(n)), iD = c('Semana que inicia'), iN = c('Cuenta'), iV = c('Seguidores'), iW = c('Semana'), iY = c('Año'); if (iD < 0 || iN < 0 || iV < 0) return v;
    const out = v.slice(), ix = new Map(); v.forEach((r, i) => { const d = i && dmy(r[iD]); d && ix.set(bare(r[iN]) + d.join('.'), i); });
    const wks = u[top].map((t, j) => [+(String(t).match(/week\s*(\d+)/i) || [])[1] || 0, j]).filter(x => x[0]);
    for (let i = top + 1; i < u.length; i++) { const nm = String(u[i][0] || '').replace(/\s*\|\s*/g, ' ').trim(); if (!nm) continue;
      wks.forEach(([w, j]) => { const val = num(u[i][j]); if (!(val > 0)) return; const d = new Date(2025, 11, 28 + (w - 1) * 7), D = [d.getDate(), d.getMonth() + 1, d.getFullYear()], k = ix.get(bare(nm) + D.join('.'));
        if (k != null) { if (num(v[k][iV]) !== val) { const r = v[k].slice(); r[iV] = String(val); out[k] = r; } return; }
        const r = Array(H.length).fill(''); r[iD] = two(D[0]) + '/' + two(D[1]) + '/' + D[2]; r[iN] = nm; r[iV] = String(val); if (iW >= 0) r[iW] = String(w); if (iY >= 0) r[iY] = String(Y26); out.push(r); }); }
    return out;
  }
  const join = (a, b) => { const A = JSON.parse(a).valueRanges || [], B = b ? JSON.parse(b).valueRanges || [] : [], F = TABS.length;
    TABS.forEach((t, p) => { if (A[p] && B[p]) A[p] = { values: blend(A[p].values || [], B[p].values || [], t[0]) }; });
    if (A[F] && B[F]) A[F] = { values: blendFol(A[F].values || [], B[F].values || []) }; return A; };
  /* Seguidores: pestañas de captura y metas. En Metas va también el lanzamiento que sigue (nombre, contra qué campaña se compara y sus fechas): se lee de ahí para que nada de eso esté escrito en este repositorio, que es público */
  function parseFol(vr) {
    const tab = i => (vr[i] && vr[i].values) || [], hd = v => (v[0] || []).map(norm), rows = [], goals = [];
    { const v = tab(0), H = hd(v), c = n => H.indexOf(norm(n)), iD = c('Semana que inicia'), iN = c('Cuenta'), iV = c('Seguidores'), iW = c('Semana'), iY = c('Año');
      for (let i = 1; i < v.length; i++) { const x = v[i], m = String(x[iD] || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/), val = num(x[iV]), name = String(x[iN] || '').trim(); if (!m || val == null || !name) continue;
        const t = new Date(+m[3], +m[2] - 1, +m[1]).getTime(); rows.push({ t, d: x[iD], name, v: val, w: num(x[iW]) || 0, y: num(x[iY]) || +m[3] }); } rows.sort((a, b) => a.t - b.t); }
    { const v = tab(1), H = hd(v), c = n => H.indexOf(norm(n)), iY = c('Año'), iN = c('Cuenta'), iB = c('Base'), iG = c('Meta de seguidores ganados');
      for (let i = 1; i < v.length; i++) { const x = v[i]; if (/^(kpi|lanzamiento)$/.test(norm(x[0]))) break; const y = num(x[iY]), name = String(x[iN] || '').trim(); if (!y || y < 2000 || !name) continue; goals.push({ y, name, base: num(x[iB]), goal: num(x[iG]) }); } }
    const lan = []; { const v = tab(1), k = v.findIndex(r => norm(r[0]) === 'lanzamiento'); if (k >= 0) { const H = v[k].map(norm), c = n => H.indexOf(norm(n)), dia = t => { const d = dmy(t); return d ? Date.UTC(d[2], d[1] - 1, d[0]) / 864e5 : null; };
      for (let i = k + 1; i < v.length; i++) { const x = v[i], n = String(x[0] || '').trim(); if (!n) break; const t = dia(x[c('Fecha')]), ref = String(x[c('Se compara contra')] || '').trim(); if (t != null && ref) lan.push({ n, ref, t, r: dia(x[c('Fecha de esa campaña')]) }); } } }
    return { rows, goals, lan, mem: parseMem(vr[2]), pal: parsePal(vr[3]) };
  }
  /* Cómo le dicen a las cosas en el equipo: «cuando digan X, quieren decir Y». Lo usa EMA (ema.js) */
  function parsePal(q) { const v = q && q.values || [], H = (v[0] || []).map(norm), a = H.indexOf('cuando digan'), b = H.indexOf('quieren decir'), t = z => String(z || '').replace(/[«»"“”]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60); return a < 0 || b < 0 ? [] : v.slice(1).map(r => [t(r[a]), t(r[b])]).filter(r => r[0].length > 1 && r[1].length > 1).slice(0, 300); }
  /* La memoria del equipo: lo que pasó en unas fechas y no se ve en los números. a y b, primer y último día (contados desde 1970); r, su renglón. sig es el siguiente renglón libre. Sin la pestaña, null */
  function parseMem(q) { if (!q) return null; const v = q.values || [], H = (v[0] || []).map(norm), c = n => H.indexOf(norm(n)), dia = t => { const d = dmy(t); return d ? Date.UTC(d[2], d[1] - 1, d[0]) / 864e5 : null; }, l = [], sin = [], iT = c('Qué pasó'); let sig = 3; if (iT < 0 || c('Desde') < 0) return null;
    for (let i = 1; i < v.length; i++) { const x = v[i], g = n => String(x[c(n)] || '').trim(), t = g('Qué pasó').replace(/\s+/g, ' '); if (x.some(z => String(z || '').trim())) sig = i + 3; if (!t) continue; let a = dia(g('Desde')), b = dia(g('Hasta')); if (a == null) a = b; if (b == null) b = a; if (a == null) { sin.push({ r: i + 2, t }); continue; } if (b < a) [a, b] = [b, a];
      const red = norm(g('Red')); l.push({ a, b, p: TABS.map(z => z[0]).filter(n => ` ${red.replace(/[^a-z0-9]+/g, ' ')} `.includes(` ${norm(n)} `)), c: g('Campaña'), t: t.slice(0, 400), q: g('Quién lo anotó').slice(0, 40), r: i + 2 }); }
    return { l, sin, sig, u: SHEET_ID }; }
  function compact(vrs) {
    const rows = [], miss = [];
    vrs.forEach((vr, p) => { const v = vr.values || []; if (!v.length) return; const H = v[0].map(norm), col = n => H.indexOf(norm(n)), need = ['Fecha', 'Semana', 'Formato', 'Tipo Pauta', 'Alcance', 'Inter. Básicas', 'ER Básico %', 'VTR %', 'Duración (seg)'];
      need.forEach(n => col(n) < 0 && miss.push(TABS[p][0] + ': ' + n));
      const c = {}; ['Link', 'Fecha', 'Semana', 'Año', 'Formato', 'Tipo Contenido', 'Tipo Pauta', 'Campaña', 'Subcampaña', 'Etapa', 'Producto', '¿Influencer?', 'Duración (seg)', 'Alcance', 'Nuevos Seguidores', 'Inter. Básicas', 'ER Básico %', 'VTR %', 'Copy'].forEach(n => c[n] = col(n)); const lc = LABS.map(col), xc = XTRA.map(col);
      for (let i = 1; i < v.length; i++) { const r = v[i], g = n => c[n] < 0 ? '' : (r[c[n]] ?? ''), m = String(g('Fecha')).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (!m) continue;
        const dd = +m[1], mo = +m[2], w = Math.round(num(g('Semana')) || 0); let y = Math.round(num(g('Año')) || +m[3]); if (!w) continue;
        if (mo === 12 && w <= 2 && y === +m[3]) y++; if (mo === 1 && w >= 52 && y === +m[3]) y--; /* la semana 1 puede empezar en diciembre */
        const labs = lc.map(k => k < 0 ? '' : String(r[k] ?? '').trim()), cp = String(g('Copy')).trim(), cpm = cp.length > 700 ? [cp.length, (cp.match(/#[\p{L}\p{N}_]+/gu) || []).length, (cp.match(/\p{Extended_Pictographic}/gu) || []).length] : 0;
        rows.push([p, y, w, String(dd).padStart(2, '0') + '/' + String(mo).padStart(2, '0'), new Date(+m[3], mo - 1, dd).getDay(), String(g('Formato')).trim(), /org/i.test(g('Tipo Pauta')) ? 0 : 1, String(g('Tipo Contenido')).trim(), String(g('Campaña')).trim(), String(g('Producto')).trim(),
          num(g('Alcance')), num(g('Inter. Básicas')), num(g('ER Básico %')), num(g('VTR %')), num(g('Duración (seg)')), /^https:\/\//.test(g('Link')) ? String(g('Link')).trim() : '', /^s/i.test(g('¿Influencer?')) ? 1 : 0, num(g('Nuevos Seguidores')), String(g('Etapa')).trim(), labs.some(x => x) ? labs : 0, String(g('Subcampaña')).trim(), mo, cp.slice(0, 700), cpm, xc.map(k => k < 0 ? null : num(r[k]))]); } });
    if (miss.length) throw new Error('La BDD cambió de encabezados y no encuentro: ' + miss.slice(0, 6).join('; ') + '. Avisa a Data antes de usar el tablero.');
    return rows;
  }
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + '.' + s.length; };
  const rawSig = ([a, b]) => hash(a) + '/' + (b == null ? '?' : hash(b)); /* «?»: la hoja 2026 no llegó a tiempo y falta traerla */
  const take = q => { const vr = join(...q), rows = compact(vr.slice(0, TABS.length)), fol = vr.length > TABS.length ? parseFol(vr.slice(TABS.length)) : null; return { v: CV, email: who.email, at: Date.now(), rows, fol, no26: q[1] ? 0 : q[1] == null ? 2 : 1, sig: hash(JSON.stringify([rows, fol && { ...fol, mem: 0, pal: 0 }])), rawSig: rawSig(q) }; }; /* la memoria y las palabras no entran en la firma: una nota nueva no recarga el tablero de nadie */
  /* Copia local (IndexedDB): la misma que abre loader.js */
  const put = v => new Promise(res => { let o; try { o = indexedDB.open('smx-bdd', 1); } catch (e) { return res(); } o.onupgradeneeded = () => o.result.createObjectStore('kv'); o.onerror = () => res();
    o.onsuccess = () => { const db = o.result, fin = () => { db.close(); res(); }; try { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, 'bdd'); tx.oncomplete = tx.onerror = tx.onabort = fin; } catch (e) { fin(); } }; });
  let raw = null, rows = null;
  return {
    /* Primera lectura, cuando no hay copia local */
    async open(w) { who = w; raw = await readAll(true); rows = null; const c = take(raw); await put(c); return { c, whole: raw[1] != null }; },
    /* Revisión de cada minuto: solo avisa si algo cambió; la lectura nueva ya queda guardada */
    async sync(w, rs0, sig0) { who = w; const q = await readAll(), rs = rawSig(q); raw = q; rows = null; if (rs === rs0) return { rs }; const n = take(q); if (n.sig === sig0) { await put(n); return { rs, mem: n.fol && n.fol.mem, pal: n.fol && n.fol.pal }; } await put(n); return { rs, data: 1 }; },
    /* Pregúntale a la base usa las filas completas; se interpretan hasta que alguien las pide */
    async rows(w) { who = w; if (!rows) { if (!raw) raw = await readAll(true); rows = join(...raw).slice(0, TABS.length).map((vr, p) => ({ plat: TABS[p][0], values: (vr && vr.values) || [] })); } return rows; },
    /* Portadas de TikTok (portadas.js): qué piezas tienen, en el orden de sus renglones, y las imágenes de los renglones que se piden */
    /* Dos pestañas: «Portadas» (TikTok, se llena sola) y «Otras redes» (todas las demás). Se piden por separado: si una falta, la otra sigue. «|» separa una de otra */
    async covIx(w) { who = w; const pide = async h => { const r = await grab(HCOV, [`${h}!A2:A`]); if (!r.ok) return null; const v = ((await r.json()).valueRanges || [])[0]; return ((v && v.values) || []).map(x => String(x[0] || '').trim()); }, [a, b] = await Promise.all([pide('Portadas'), pide('Otras redes').catch(() => null)]); return !a && !b ? null : b ? [...(a || []), '|', ...b] : a; },
    async cov(w, rows) { who = w; const r = await grab(HCOV, rows.map(n => +n ? `Portadas!A${n}:S${n}` : `Otras redes!A${n.slice(1)}:S${n.slice(1)}`)); if (!r.ok) return null; return ((await r.json()).valueRanges || []).map(v => { const x = v.values && v.values[0]; if (!x || x.length < 4) return null; try { const s = atob(x.slice(3).join('')), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return [String(x[0]).trim(), new Blob([u], { type: x[2] || 'image/webp' })]; } catch (e) { return null; } }); },
    /* Comentarios de la gente (gente.js): cuántos hay guardados de cada publicación, y los comentarios completos cuando alguien los pide. Sin permiso para abrir la hoja, null */
    async comIx(w) { who = w; const r = await grab(HCOM, ['Publicaciones!G2:J']); if (!r.ok) return null; const v = ((await r.json()).valueRanges || [])[0]; return ((v && v.values) || []).filter(x => num(x[3]) > 0).map(x => [String(x[0]), num(x[1]) || 0, num(x[3])]); },
    async com(w) { who = w; const r = await grab(HCOM, ['Comentarios!A2:M']); if (!r.ok) return null; const v = ((await r.json()).valueRanges || [])[0]; return ((v && v.values) || []).filter(x => x[5] && x[9] !== 'Samsung').map(x => [x[12] || '', String(x[5]), num(x[6]) || 0, x[7] === 'Positivo' ? 1 : x[7] === 'Negativo' ? -1 : 0, x[8] || '']); },
    /* Lo que dijo la gente, entendido (conversa.js): la lectura de cada publicación, en la pestaña «Resumen». Las columnas se buscan por nombre. Si la pestaña no existe todavía, null */
    async res(w) { who = w; const r = await grab(HCOM, ['Resumen!A1:S']); if (!r.ok) return null; const v = (((await r.json()).valueRanges || [])[0] || {}).values || [], h = (v[0] || []).map(t => String(t).trim()), [u, ti, po, oj, te, co, tp, n, hy, bi, ma, qj, qt] = ['Publicación', 'En una frase', 'Por qué', 'Ojo con esto', 'De qué hablaron', 'Lo que escribieron', 'De qué fue la conversación', 'Leídos con texto', 'Comentarios en la BDD', 'Suenan bien', 'Suenan mal', 'Quejas de servicio', 'De qué se quejan'].map(t => h.indexOf(t)); if (u < 0 || ti < 0) return null;
      const s = (x, i) => i < 0 ? '' : String(x[i] ?? '').trim(), k = (x, i) => num(s(x, i)) || 0, li = t => t.split('\n').filter(Boolean);
      return v.slice(1).filter(x => x[u] && x[ti]).map(x => ({ u: s(x, u), tit: s(x, ti), por: s(x, po), ojo: s(x, oj), tipo: s(x, tp), n: k(x, n), hay: k(x, hy), bien: k(x, bi), mal: k(x, ma), qj: k(x, qj), qt: s(x, qt), tem: li(s(x, te)).map(t => { const m = /^(.*): ([\d,]+)$/.exec(t); return m ? [m[1], num(m[2])] : null; }).filter(Boolean), com: li(s(x, co)).map(t => { const m = /^«(.*)»(?: \(([\d,]+) me gusta\))?$/.exec(t); return m ? [m[1], num(m[2]) || 0] : null; }).filter(Boolean) })); },
    /* Qué pasa en cada contenido (visto.js), en la pestaña «Contenidos»: liga, qué pasa, si abre con una pregunta y si se pudo ver. Las columnas se buscan por nombre. Si la pestaña no existe todavía, null */
    async ve(w) { who = w; const r = await grab(HCOM, ['Contenidos!A1:H']); if (!r.ok) return null; const v = (((await r.json()).valueRanges || [])[0] || {}).values || [], h = (v[0] || []).map(t => String(t).trim()), [u, q, a, s] = ['Publicación', 'Qué pasa en el contenido', 'Abre con una pregunta', '¿Se pudo ver?'].map(t => h.indexOf(t)); if (u < 0 || q < 0) return null; const si = t => /^s[ií]/i.test(String(t ?? '').trim()) ? 1 : 0;
      return v.slice(1).filter(x => x[u]).map(x => [String(x[u]).trim(), String(x[q] ?? '').trim(), a < 0 ? 0 : si(x[a]), s < 0 ? 1 : si(x[s])]); },
    /* La memoria del equipo recién leída, para saber en qué renglón sigue y si ya llegó lo que se acaba de pegar */
    async mem(w) { who = w; const r = await grab(SHEET_ID, MEMR); if (r.status === 401) throw Object.assign(new Error('Tu sesión venció. Entra de nuevo.'), { relogin: true }); if (r.status === 400) return null; if (!r.ok) throw new Error('No se pudo leer la memoria (' + r.status + ').'); return parseMem(((await r.json()).valueRanges || [])[0]); },
    async fol(w) { who = w; const lee = L => grab(SHEET_ID, L), [r, b] = await Promise.all([lee(RANGES.slice(TABS.length)).then(x => x.status === 400 ? lee(RANGES.slice(TABS.length, -1)) : x).then(x => x.status === 400 ? lee(RANGES.slice(TABS.length, -2)) : x), grab(H26, R26.slice(TABS.length)).then(x => x.ok ? x.json() : null).catch(() => null)]);
      if (!r.ok) throw new Error('No se pudo leer la captura de seguidores (' + r.status + ').');
      const vr = (await r.json()).valueRanges || [], u = b && b.valueRanges && b.valueRanges[0]; if (vr[0] && u) vr[0] = { values: blendFol(vr[0].values || [], u.values || []) }; return parseFol(vr); }
  };
})();
if (typeof document === 'undefined') self.onmessage = async e => { const { id, op, a } = e.data; try { postMessage({ id, ok: await smxBase[op](...a) }); } catch (x) { postMessage({ id, err: x.message, relogin: x.relogin }); } };
