/* Carga en vivo: mismo acceso con Google (@ganem.mx) que el dashboard actual, lectura de solo consulta de la BDD.
   Se leen dos hojas a la vez: la 2027, que trae una copia de 2026 al 19 de diciembre, y la 2026, donde Data sigue capturando hasta cerrar el año.
   Se juntan en join() antes de armar nada, así que el resto del tablero ve una sola base. */
(() => {
  const SHEET_ID = '1mmHfYs5ur_ySoa-BEyzhqZziAU_lbczjwaozR-fejlA';
  const TABS = [['Facebook', '📘 Facebook'], ['Instagram', '📷 Instagram'], ['YouTube', '▶️ YouTube'], ['TikTok', '🎵 TikTok'], ['X', '𝕏 X'], ['LinkedIn', '💼 LinkedIn'], ['Threads', '🧵 Threads']];
  const LABS = ['Intención', 'Signal', 'Acción que pide', 'Beneficio principal', 'Estructura', 'Gancho visual', 'Edición', 'Recurso dominante', 'Voz', 'Música', 'Subtítulos', 'IA'];
  /* Medidas de apoyo: no son KPI, sirven para el reporte semanal, los promedios y la ficha de cada pieza */
  const XTRA = ['Impresiones', 'Views', 'Inter. Totales', 'Reacciones', 'Comentarios', 'Compartidos', 'Guardados', 'Clics', 'T. Prom. Vista', 'ER Views %', 'ER LAO %', 'CTR %', 'Tasa de recomendación %', 'Tasa de conversación %', 'Alcance Seguidores', 'Alcance No Seguidores', 'Repost'];
  const CLIENT_ID = '548072100911-573b2rkd1m5ajk2cccqd6luf0iuik32v.apps.googleusercontent.com', DOMAIN = 'ganem.mx';
  const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets.readonly', SCOPES = 'openid email profile ' + SHEETS_SCOPE;
  const AUTH_KEY = 'smx-auth', CV = 8, LIVE_MS = +window.SMX_LIVE_MS || 60e3, IDLE_MS = +window.SMX_IDLE_MS || 6000, SOFT_GAP = window.SMX_SOFT_GAP != null ? +window.SMX_SOFT_GAP : 180e3; let cDel = () => Promise.resolve();
  const gate = document.getElementById('gate'), msg = document.getElementById('gateMsg'), btn = document.getElementById('gateBtn');
  const pr = document.getElementById('gatePr'), say = (t, showBtn) => { document.documentElement.classList.remove('soft'); gate.hidden = false; gate.classList.remove('out'); gate.classList.add('now'); msg.textContent = t; btn.hidden = !showBtn; pr.hidden = !!showBtn; };
  const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const num = s => { if (s == null || s === '') return null; const v = parseFloat(String(s).replace(/[%,\s]/g, '')); return isFinite(v) ? v : null; };

  let auth = null;
  const authLoad = () => { try { const v = JSON.parse(sessionStorage.getItem(AUTH_KEY) || 'null'); if (v && v.token && v.exp > Date.now() + 60e3 && String(v.email || '').toLowerCase().endsWith('@' + DOMAIN)) { auth = v; return true; } } catch (e) {} return false; };
  const loadGis = () => new Promise((res, rej) => { if (window.google && google.accounts && google.accounts.oauth2) return res(); const sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.onload = () => res(); sc.onerror = () => rej(new Error('No se pudo cargar el inicio de sesión de Google. Revisa tu conexión.')); document.head.appendChild(sc); });
  let needConsent = false;
  async function signIn() {
    await loadGis(); let hint; try { hint = localStorage.getItem('smx-auth-hint') || undefined; } catch (e) {}
    return new Promise((resolve, reject) => {
      const client = google.accounts.oauth2.initTokenClient({ client_id: CLIENT_ID, scope: SCOPES, hd: DOMAIN, login_hint: hint, include_granted_scopes: true,
        callback: async resp => {
          if (!resp || resp.error) return reject(new Error(resp && resp.error === 'access_denied' ? 'No se concedió el acceso.' : 'No se pudo iniciar sesión.'));
          if (!google.accounts.oauth2.hasGrantedAllScopes(resp, SHEETS_SCOPE)) { needConsent = true; try { google.accounts.oauth2.revoke(resp.access_token, () => {}); } catch (e) {} return reject(new Error('Falta el permiso para leer la base. Vuelve a dar clic y, en la ventana de Google, marca la casilla «Ver todas tus hojas de cálculo de Google Sheets».')); }
          try { const u = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + resp.access_token } }).then(r => r.json()), email = String(u.email || '').toLowerCase();
            if (!email.endsWith('@' + DOMAIN) || u.email_verified === false) { try { google.accounts.oauth2.revoke(resp.access_token, () => {}); } catch (e) {} return reject(new Error(`${u.email || 'Esa cuenta'} no es una cuenta de Ganem. Entra con tu correo @${DOMAIN}.`)); }
            auth = { token: resp.access_token, exp: Date.now() + (+resp.expires_in || 3600) * 1000, email, name: u.name || email, picture: u.picture || null };
            try { sessionStorage.setItem(AUTH_KEY, JSON.stringify(auth)); localStorage.setItem('smx-auth-hint', email); } catch (e) {} resolve();
          } catch (e) { reject(new Error('No se pudo verificar tu cuenta de Google.')); } },
        error_callback: e => reject(new Error(e && e.type === 'popup_closed' ? 'Se cerró la ventana de Google antes de terminar.' : e && e.type === 'popup_failed_to_open' ? 'El navegador bloqueó la ventana de Google. Permite ventanas emergentes para este sitio e intenta de nuevo.' : 'No se pudo iniciar sesión.')) });
      client.requestAccessToken({ prompt: needConsent ? 'consent' : '' }); });
  }
  window.smxSignOut = () => { const tk = auth && auth.token; try { sessionStorage.removeItem(AUTH_KEY); sessionStorage.removeItem('smx-soft'); } catch (e) {} try { tk && google.accounts.oauth2.revoke(tk, () => {}); } catch (e) {} let gone = false; const go = () => { if (!gone) { gone = true; location.reload(); } }; cDel().then(go, go); setTimeout(go, 1500); }; /* al cerrar sesión se borra la copia local de la base */
  window.smxRefresh = () => { try { sessionStorage.setItem('smx-force', '1'); } catch (e) {} location.reload(); };

  /* Una sola llamada trae las siete pestañas y, de paso, la captura de seguidores y sus metas (antes eran dos lecturas) */
  const RANGES = TABS.map(t => `'${t[1]}'!A2:AZ`).concat(["'✏️ Captura seguidores'!A2:G", "'✏️ Metas'!A2:H"]);
  /* La hoja 2026: mismas siete pestañas y su tabla de seguidores por semana. Si la cuenta no puede abrirla (o cambió de pestañas) el tablero abre igual con la copia, y lo dice junto al título. */
  const H26 = '1TcmeDE08Df6Qk4lzRe6PhIBq5qOBUCC_vvHZq4UWD98', Y26 = 2026, R26 = TABS.map(t => `'${t[1]}'!A2:AZ`).concat(["'Followers'!A3:DZ12"]), NWK = { 2026: 53 }; /* 2026 cierra en la semana 53 */
  const grab = (id, ranges) => fetch(`https://sheets.googleapis.com/v4/spreadsheets/${id}/values:batchGet?${ranges.map(r => 'ranges=' + encodeURIComponent(r)).join('&')}&majorDimension=ROWS&fields=valueRanges.values`, { headers: { Authorization: 'Bearer ' + auth.token } });
  async function fetch26(n = R26.length) {
    const r = await grab(H26, R26.slice(0, n)); if (r.ok) return r.text();
    if (r.status === 400 && n > TABS.length) return fetch26(TABS.length);
    if (r.status === 400 || r.status === 403 || r.status === 404) return '';
    throw new Error('Google Sheets no respondió (' + r.status + '). Intenta de nuevo en un momento.');
  }
  /* Las dos hojas en paralelo. Al abrir, la 2026 no puede detener al tablero: si falla o tarda más de 8 segundos se abre con la copia (b = null) y la primera revisión en vivo la trae */
  const readAll = open => { const b = fetch26(); return Promise.all([fetchTxt(), open ? Promise.race([b.catch(() => null), new Promise(r => setTimeout(() => r(null), 8000))]) : b]); };
  let raw = null, rawMem = null, folSeed = null, folMem = null;
  async function fetchTxt(n = RANGES.length) {
    const r = await grab(SHEET_ID, RANGES.slice(0, n));
    if (r.status === 401) { try { sessionStorage.removeItem(AUTH_KEY); } catch (e) {} throw Object.assign(new Error('Tu sesión venció. Entra de nuevo.'), { relogin: true }); }
    if (r.status === 400 && n > TABS.length) return fetchTxt(TABS.length); /* si faltara la pestaña de seguidores, el tablero abre igual */
    if (r.status === 403 || r.status === 404) throw new Error(`Tu cuenta ${auth.email} no tiene acceso a la BDD 2027. Pide a Data que te la comparta como lector.`);
    if (!r.ok) throw new Error('Google Sheets no respondió (' + r.status + '). Intenta de nuevo en un momento.');
    return r.text();
  }
  /* ---- Junta la hoja 2026 con la 2027, renglón por renglón y ya con la forma de la 2027.
     Una publicación que está en las dos aparece una vez: se reconoce por su link y, si no trae (las Stories), por fecha, formato y cifras.
     En lo de 2026 manda la hoja 2026 (cifras, pauta y correcciones) y la 2027 conserva lo suyo: nombres homologados, copy y etiquetas creativas.
     Las medidas calculadas salen de las mismas fórmulas de la hoja 2027 (en Instagram las básicas suman Repost; en las demás redes, Clics). ---- */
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
      const bas = reach == null && rx == null ? null : (rx || 0) + cm + sh + sv + (net === 'Instagram' ? rp : clk || 0), tot = bas == null ? null : bas + (g('Views') || 0), per = x => reach > 0 && x != null ? x / reach : null;
      set('Inter. Básicas', bas); set('Inter. Totales', tot); set('ER Básico %', per(bas), 2); set('ER Views %', per(tot), 2); set('ER LAO %', per(bas == null ? null : bas + (g('Nuevos Seguidores') || 0)), 2);
      set('CTR %', im > 0 && clk != null ? clk / im : null, 2); set('VTR %', vt > 0 ? vt / 100 : du > 0 && tw > 0 ? tw / du : null, 1); set('Tasa de recomendación %', per(bas == null ? null : sh + sv + rp), 2); set('Tasa de conversación %', per(bas == null ? null : cm), 2);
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
  /* Seguidores: pestañas de captura y metas */
  function parseFol(vr) {
    const tab = i => (vr[i] && vr[i].values) || [], hd = v => (v[0] || []).map(norm), rows = [], goals = [];
    { const v = tab(0), H = hd(v), c = n => H.indexOf(norm(n)), iD = c('Semana que inicia'), iN = c('Cuenta'), iV = c('Seguidores'), iW = c('Semana'), iY = c('Año');
      for (let i = 1; i < v.length; i++) { const x = v[i], m = String(x[iD] || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/), val = num(x[iV]), name = String(x[iN] || '').trim(); if (!m || val == null || !name) continue;
        const t = new Date(+m[3], +m[2] - 1, +m[1]).getTime(); rows.push({ t, d: x[iD], name, v: val, w: num(x[iW]) || 0, y: num(x[iY]) || +m[3] }); } rows.sort((a, b) => a.t - b.t); }
    { const v = tab(1), H = hd(v), c = n => H.indexOf(norm(n)), iY = c('Año'), iN = c('Cuenta'), iB = c('Base'), iG = c('Meta de seguidores ganados');
      for (let i = 1; i < v.length; i++) { const x = v[i], y = num(x[iY]), name = String(x[iN] || '').trim(); if (!y || y < 2000 || !name) continue; goals.push({ y, name, base: num(x[iB]), goal: num(x[iG]) }); } }
    return { rows, goals };
  }
  window.smxFollowers = () => folMem || (folMem = (async () => { if (folSeed) return folSeed;
    const [r, b] = await Promise.all([grab(SHEET_ID, RANGES.slice(TABS.length)), grab(H26, R26.slice(TABS.length)).then(x => x.ok ? x.json() : null).catch(() => null)]);
    if (!r.ok) throw new Error('No se pudo leer la captura de seguidores (' + r.status + ').');
    const vr = (await r.json()).valueRanges || [], u = b && b.valueRanges && b.valueRanges[0]; if (vr[0] && u) vr[0] = { values: blendFol(vr[0].values || [], u.values || []) };
    return parseFol(vr);
  })().catch(e => { folMem = null; throw e; }));
  /* Pregúntale a la base usa las filas completas: el texto de la última lectura se guarda en memoria y se interpreta hasta que alguien lo pide */
  window.smxRaw = async () => { if (!rawMem) { if (!raw) raw = await readAll(true); rawMem = join(...raw).slice(0, TABS.length); } return rawMem.map((vr, p) => ({ plat: TABS[p][0], values: (vr && vr.values) || [] })); };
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
  /* Arma la base del año elegido; las semanas del año anterior entran con número cero o negativo para poder comparar S1 contra la última semana previa */
  function build(all, year) {
    const dic = { f: [], t: [], c: [], pr: [], e: [], sc: [] }, ix = (k, v) => { v = v || 'NA'; let i = dic[k].indexOf(v); if (i < 0) i = dic[k].push(v) - 1; return i; };
    const years = [...new Set(all.map(r => r[1]))].sort(), cur = all.filter(r => r[1] === year), prev = all.filter(r => r[1] === year - 1), last = Math.max(0, ...cur.map(r => r[2])), prevLast = Math.max(0, ...prev.map(r => r[2]));
    /* En qué domingo empieza la semana 1: lo dicen los renglones capturados (fecha contra número de semana), para que el calendario del tablero coincida con la hoja. Sin renglones, sigue al cierre del año anterior */
    const ry = r => r[1] + (r[21] === 12 && r[2] <= 2 ? -1 : r[21] === 1 && r[2] >= 52 ? 1 : 0), sun = (r, w) => { const d = new Date(ry(r), r[21] - 1, +r[3].slice(0, 2)); d.setDate(d.getDate() - d.getDay() - (w - 1) * 7); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };
    const vote = {}; if (cur.length) cur.forEach(r => { const k = sun(r, r[2]); vote[k] = (vote[k] || 0) + 1; }); else prev.filter(r => r[2] === prevLast && prevLast >= 52).forEach(r => { const k = sun(r, 0); vote[k] = (vote[k] || 0) + 1; });
    const w1 = Object.keys(vote).sort((a, b) => vote[b] - vote[a])[0];
    const mk = (r, w) => [r[0], w, r[3], ix('f', r[5]), r[6], ix('t', r[7]), ix('c', r[8]), ix('pr', r[9]), r[10], r[11], r[12], r[13], r[14], r[15], 0, 0, r[16], r[17], ix('e', r[18]), r[19], r[4], ix('sc', r[20]), r[21], r[22] || '', r[23] || 0, r[24] || 0];
    const rows = cur.map(r => mk(r, r[2])).concat(prev.map(r => mk(r, r[2] - prevLast)));
    const dk = d => (last >= 52 && d.slice(3) === '01' ? '13' : last <= 2 && d.slice(3) === '12' ? '00' : d.slice(3)) + d.slice(0, 2), lastRows = cur.filter(r => r[2] === last).map(r => r[3]).sort((a, b) => dk(a) < dk(b) ? -1 : 1), MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], cd = lastRows[lastRows.length - 1];
    return { plats: TABS.map(t => t[0]), ...dic, rows, year, years, last, prevLast, w1: w1 ? w1.split('-').map(Number) : null, nw: Math.max(NWK[year] || 52, last), n: cur.length, labs: LABS, cut: cd ? +cd.slice(0, 2) + ' ' + MES[+cd.slice(3) - 1] : '', email: auth && auth.email };
  }
  /* ---- Archivos del tablero: se confirman contra el servidor todos a la vez (mientras llegan los datos) y corren en orden.
     Si no cambiaron, el servidor contesta «sin cambios» y se usa la copia del navegador: nunca corre lógica vieja y casi nunca se vuelve a descargar. ---- */
  const V = window.SMXV || Date.now().toString(36), FILES = ['core.js', 'brand.js', 'charts.js', 'mapa.js', 'copy.js', 'export.js', 'report.js', 'more.js', 'story.js', 'relato.js', 'punto.js', 'views.js', 'fx.js'], warmed = {};
  const warm = src => warmed[src] || (warmed[src] = fetch(src + '?v=' + V, { cache: 'no-cache' }).then(r => r.ok ? r.text() : null).catch(() => null));
  window.smxLoad = list => { list = [].concat(list); return Promise.all(list.map(warm)).then(() => new Promise((res, rej) => { let left = list.length;
    list.forEach(src => { const s = document.createElement('script'); s.src = src + '?v=' + V; s.async = false; s.onload = () => { --left || res(); }; s.onerror = () => rej(new Error('No se pudo cargar ' + src)); document.body.appendChild(s); }); })); };
  FILES.forEach(warm);
  /* Si el navegador abrió una copia guardada de la página y en el servidor ya hay una más nueva, se recarga sola una vez (antes de armar nada). */
  const pageAge = async () => { const c = new AbortController(), tm = setTimeout(() => c.abort(), 2500); try { const r = await fetch(location.pathname + '?v=' + Date.now().toString(36), { method: 'HEAD', cache: 'no-store', signal: c.signal }), lm = Date.parse(r.headers.get('last-modified') || ''), mine = Date.parse(document.lastModified); return r.ok && lm && mine && lm - mine > 2000 ? lm : 0; } catch (e) { return 0; } finally { clearTimeout(tm); } };
  const pageFresh = pageAge().then(lm => { try { if (lm && sessionStorage.getItem('smx-fresh') !== String(lm)) { sessionStorage.setItem('smx-fresh', String(lm)); location.reload(); return new Promise(() => {}); } } catch (e) {} });

  /* ---- Copia local de la base (IndexedDB, solo en este navegador y solo para la cuenta que entró): el tablero abre al instante con ella y enseguida se compara contra la hoja ---- */
  const idb = (mode, fn) => new Promise((res, rej) => { let o; try { o = indexedDB.open('smx-bdd', 1); } catch (e) { return rej(e); } o.onupgradeneeded = () => o.result.createObjectStore('kv'); o.onerror = () => rej(o.error);
    o.onsuccess = () => { const db = o.result; try { const tx = db.transaction('kv', mode), rq = fn(tx.objectStore('kv')); tx.oncomplete = () => { db.close(); res(rq && rq.result); }; tx.onerror = tx.onabort = () => { db.close(); rej(tx.error); }; } catch (e) { db.close(); rej(e); } }; });
  const cGet = () => idb('readonly', s => s.get('bdd')).catch(() => null), cPut = v => idb('readwrite', s => s.put(v, 'bdd')).catch(() => {});
  cDel = () => idb('readwrite', s => s.delete('bdd')).catch(() => {});
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + '.' + s.length; };
  const rawSig = ([a, b]) => hash(a) + '/' + (b == null ? '?' : hash(b)); /* «?»: la hoja 2026 no llegó a tiempo y falta traerla */
  const take = q => { const vr = join(...q), rows = compact(vr.slice(0, TABS.length)), fol = vr.length > TABS.length ? parseFol(vr.slice(TABS.length)) : null; return { v: CV, email: auth.email, at: Date.now(), rows, fol, no26: q[1] ? 0 : q[1] == null ? 2 : 1, sig: hash(JSON.stringify([rows, fol])), rawSig: rawSig(q) }; };
  const idle = () => new Promise(r => window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 2500 }) : setTimeout(r, 60));

  let cur = null;
  async function start() {
    try {
      let force = false; try { force = !!sessionStorage.getItem('smx-force'); sessionStorage.removeItem('smx-force'); sessionStorage.removeItem('smx-nuevo-cache-6'); } catch (e) {}
      let c = force ? null : await cGet(); if (c && (c.v !== CV || c.email !== auth.email || !Array.isArray(c.rows) || !c.rows.length)) c = null;
      let fresh = false; if (!c) { say('Leyendo la base en vivo…'); raw = await readAll(true); c = take(raw); fresh = raw[1] != null; cPut(c); }
      cur = c; folSeed = c.fol || null; const all = c.rows;
      const ys = [...new Set(all.map(r => r[1]))].sort(); let y = 0; try { y = +localStorage.getItem('smx-year') || 0; } catch (e) {}
      { const hy = +((location.hash.match(/[?&]y=(\d{4})(?:&|$)/) || [])[1] || 0); if (hy && hy !== y && ys.length && hy >= ys[0] && hy <= ys[ys.length - 1] + 1) { y = hy; try { localStorage.setItem('smx-year', hy); } catch (e) {} } }
      if (!y) y = ys[ys.length - 1] || new Date().getFullYear();
      window.DB = build(all, y); window.DB.no26 = c.no26; msg.textContent = 'Armando el tablero…'; await pageFresh; await window.smxLoad(FILES); gate.classList.add('out'); setTimeout(() => { if (gate.classList.contains('out')) gate.hidden = true; }, 420); live(fresh);
    } catch (e) { say(e.message || 'No se pudo cargar la base.', true); btn.textContent = e.relogin ? 'Continuar con Google' : 'Reintentar'; btn.onclick = e.relogin ? login : () => location.reload(); }
  }

  /* ---- En vivo: Google Sheets no avisa cuando alguien edita, así que el tablero pregunta cada minuto mientras está a la vista (y al volver a la pestaña).
     Si la base cambió, guarda la lectura nueva y se actualiza solo en cuanto no estorba: con la pestaña oculta o tras unos segundos sin uso y sin nada abierto.
     Mientras tanto avisa junto al título, y un clic ahí actualiza de inmediato. Lo mismo cuando se publica una versión nueva del tablero. ---- */
  let syncAt = 0, syncing = false, pend = '', act = Date.now(), softT = 0, liveSt = 'ok', liveEl = null;
  const busy = () => !!document.querySelector('.ask,.sheet,.pal,.perp,.menu,.scrim') || (document.body.classList.contains('present') && !document.body.classList.contains('tv')) || /^(IFRAME|INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '') || [...document.querySelectorAll('textarea,input[type="text"],input[type="search"],input:not([type])')].some(x => x.value);
  const soft = () => { try { sessionStorage.setItem('smx-soft', JSON.stringify({ y: scrollY, code: pend === 'code' })); sessionStorage.setItem('smx-softAt', String(Date.now())); } catch (e) {} location.reload(); };
  const trySoft = () => { clearTimeout(softT); if (!pend) return; let last = 0; try { last = +sessionStorage.getItem('smx-softAt') || 0; } catch (e) {} if (Date.now() - last > SOFT_GAP && (document.hidden || (Date.now() - act > IDLE_MS && !busy()))) return soft(); softT = setTimeout(trySoft, 2000); };
  /* Versión nueva del tablero: aviso siempre a la vista, aunque la página esté más abajo o haya una ventana abierta. Un clic y sigue donde estaba, con los mismos filtros */
  const newVer = () => { if (document.getElementById('nv')) return; const d = document.createElement('div'); d.id = 'nv'; d.setAttribute('role', 'status'); d.innerHTML = '<i></i><span>Hay una versión nueva del tablero</span><button type="button">Actualizar</button>'; d.querySelector('button').addEventListener('click', soft); document.body.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on'))); };
  const pill = st => { if (st) liveSt = st; const host = document.getElementById('state'); if (!host) return;
    if (!liveEl || !liveEl.isConnected) { liveEl = document.createElement('button'); liveEl.id = 'live'; liveEl.type = 'button'; host.after(liveEl); liveEl.addEventListener('click', async () => { if (liveSt === 'new') return soft(); if (liveSt === 'exp') { try { await signIn(); } catch (e) { return; } } sync(); }); }
    const hm = new Date(syncAt || Date.now()).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false });
    const T = { ok: ['Sincronizado ' + hm, 'Revisar la BDD ahora'], new: [pend === 'code' ? 'Hay una versión nueva del tablero · actualizar' : 'Hay datos nuevos en la BDD · actualizar', 'Se actualiza solo en cuanto dejes de usar el tablero unos segundos'], exp: ['Sesión vencida · entra para seguir en vivo', 'La sesión de Google dura una hora'], err: ['Sin conexión con la BDD · reintentar', ''] }[liveSt];
    if (liveSt === 'syn') { liveEl.classList.add('syn'); return; } liveEl.className = 'live ' + liveSt; liveEl.textContent = ''; liveEl.appendChild(document.createElement('i')); liveEl.append(T[0]); liveEl.title = T[1]; };
  async function sync() {
    if (pend) return trySoft(); if (syncing || !cur) return; if (!auth || auth.exp < Date.now() + 20e3) return pill('exp');
    syncing = true; pill('syn');
    try { const q = await readAll(); await idle(); const rs = rawSig(q); raw = q; rawMem = null;
      if (rs !== cur.rawSig) { await idle(); const n = take(q); if (n.sig !== cur.sig) { await cPut(n); pend = 'data'; } else cur.rawSig = rs; }
      syncAt = Date.now(); if (!pend && await pageAge()) pend = 'code';
      pend === 'code' && newVer(); pill(pend ? 'new' : 'ok'); pend && trySoft();
    } catch (e) { pill(e.relogin ? 'exp' : 'err'); }
    syncing = false;
  }
  function live(fresh) {
    let sf = null; try { sf = JSON.parse(sessionStorage.getItem('smx-soft') || 'null'); sessionStorage.removeItem('smx-soft'); } catch (e) {} document.documentElement.classList.remove('soft');
    if (sf) { const go = () => { window.lzFlush && lzFlush(); scrollTo(0, sf.y || 0); }; requestAnimationFrame(go); setTimeout(go, 350); setTimeout(() => { try { xpToast(sf.code ? 'Tablero actualizado a su versión más reciente' : 'Datos actualizados desde la BDD'); } catch (e) {} }, 600); }
    ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(t => addEventListener(t, () => { act = Date.now(); }, { passive: true, capture: true }));
    const back = () => { if (document.hidden) return trySoft(); if (Date.now() - syncAt > 20e3) sync(); };
    document.addEventListener('visibilitychange', back); addEventListener('focus', back); setInterval(() => { if (!document.hidden) sync(); }, LIVE_MS);
    syncAt = cur.at; pill('ok'); if (!fresh) setTimeout(sync, 900); /* si abrió con la copia local, se compara contra la hoja enseguida */
  }
  async function login() { btn.disabled = true; try { await signIn(); btn.hidden = true; await start(); } catch (e) { say(e.message, true); } btn.disabled = false; }
  btn.onclick = login;
  if (authLoad()) start(); else say('Entra con tu cuenta @' + DOMAIN + ' para ver el tablero. Es el mismo acceso del dashboard actual y solo lee la base.', true);
})();
