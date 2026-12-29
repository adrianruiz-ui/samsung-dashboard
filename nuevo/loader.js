/* Carga en vivo: mismo acceso con Google (@ganem.mx) que el dashboard actual, lectura de solo consulta de la BDD.
   La hoja 2027 ya trae el histórico de 2026, así que una sola fuente sirve para los dos años. */
(() => {
  const SHEET_ID = '1mmHfYs5ur_ySoa-BEyzhqZziAU_lbczjwaozR-fejlA';
  const TABS = [['Facebook', '📘 Facebook'], ['Instagram', '📷 Instagram'], ['YouTube', '▶️ YouTube'], ['TikTok', '🎵 TikTok'], ['X', '𝕏 X'], ['LinkedIn', '💼 LinkedIn'], ['Threads', '🧵 Threads']];
  const LABS = ['Intención', 'Signal', 'Acción que pide', 'Beneficio principal', 'Estructura', 'Gancho visual', 'Edición', 'Recurso dominante', 'Voz', 'Música', 'Subtítulos', 'IA'];
  /* Medidas de apoyo: no son KPI, sirven para el reporte semanal, los promedios y la ficha de cada pieza */
  const XTRA = ['Impresiones', 'Views', 'Inter. Totales', 'Reacciones', 'Comentarios', 'Compartidos', 'Guardados', 'Clics', 'T. Prom. Vista', 'ER Views %', 'ER LAO %', 'CTR %', 'Tasa de recomendación %', 'Tasa de conversación %', 'Alcance Seguidores', 'Alcance No Seguidores', 'Repost'];
  const CLIENT_ID = '548072100911-573b2rkd1m5ajk2cccqd6luf0iuik32v.apps.googleusercontent.com', DOMAIN = 'ganem.mx';
  const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets.readonly', SCOPES = 'openid email profile ' + SHEETS_SCOPE;
  const AUTH_KEY = 'smx-auth', CACHE_KEY = 'smx-nuevo-cache-6', CACHE_MS = 10 * 60e3;
  const gate = document.getElementById('gate'), msg = document.getElementById('gateMsg'), btn = document.getElementById('gateBtn');
  const pr = document.getElementById('gatePr'), say = (t, showBtn) => { gate.hidden = false; gate.classList.remove('out'); msg.textContent = t; btn.hidden = !showBtn; pr.hidden = !!showBtn; };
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
  window.smxSignOut = () => { const tk = auth && auth.token; try { sessionStorage.removeItem(AUTH_KEY); sessionStorage.removeItem(CACHE_KEY); } catch (e) {} try { tk && google.accounts.oauth2.revoke(tk, () => {}); } catch (e) {} location.reload(); };
  window.smxRefresh = () => { try { sessionStorage.removeItem(CACHE_KEY); } catch (e) {} location.reload(); };

  /* Lee las siete pestañas en una sola llamada y deja una fila compacta por publicación */
  let rawMem = null;
  async function fetchRaw() {
    const q = TABS.map(t => 'ranges=' + encodeURIComponent(`'${t[1]}'!A2:AZ`)).join('&');
    const r = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values:batchGet?${q}&majorDimension=ROWS`, { headers: { Authorization: 'Bearer ' + auth.token } });
    if (r.status === 401) { try { sessionStorage.removeItem(AUTH_KEY); } catch (e) {} throw Object.assign(new Error('Tu sesión venció. Entra de nuevo.'), { relogin: true }); }
    if (r.status === 403 || r.status === 404) throw new Error(`Tu cuenta ${auth.email} no tiene acceso a la BDD 2027. Pide a Data que te la comparta como lector.`);
    if (!r.ok) throw new Error('Google Sheets no respondió (' + r.status + '). Intenta de nuevo en un momento.');
    return rawMem = (await r.json()).valueRanges || [];
  }
  /* Seguidores: pestañas de captura y metas. Se leen solo cuando alguien las pide (Pregúntale o la tarjeta de Hoy). */
  let folMem = null;
  window.smxFollowers = () => folMem || (folMem = (async () => {
    const q = ["'✏️ Captura seguidores'!A2:G", "'✏️ Metas'!A2:H"].map(r => 'ranges=' + encodeURIComponent(r)).join('&');
    const r = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values:batchGet?${q}&majorDimension=ROWS`, { headers: { Authorization: 'Bearer ' + auth.token } });
    if (!r.ok) throw new Error('No se pudo leer la captura de seguidores (' + r.status + ').');
    const vr = (await r.json()).valueRanges || [], tab = i => (vr[i] && vr[i].values) || [], hd = v => (v[0] || []).map(norm), rows = [], goals = [];
    { const v = tab(0), H = hd(v), c = n => H.indexOf(norm(n)), iD = c('Semana que inicia'), iN = c('Cuenta'), iV = c('Seguidores'), iW = c('Semana'), iY = c('Año');
      for (let i = 1; i < v.length; i++) { const x = v[i], m = String(x[iD] || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/), val = num(x[iV]), name = String(x[iN] || '').trim(); if (!m || val == null || !name) continue;
        const t = new Date(+m[3], +m[2] - 1, +m[1]).getTime(); rows.push({ t, d: x[iD], name, v: val, w: num(x[iW]) || 0, y: num(x[iY]) || +m[3] }); } rows.sort((a, b) => a.t - b.t); }
    { const v = tab(1), H = hd(v), c = n => H.indexOf(norm(n)), iY = c('Año'), iN = c('Cuenta'), iB = c('Base'), iG = c('Meta de seguidores ganados');
      for (let i = 1; i < v.length; i++) { const x = v[i], y = num(x[iY]), name = String(x[iN] || '').trim(); if (!y || y < 2000 || !name) continue; goals.push({ y, name, base: num(x[iB]), goal: num(x[iG]) }); } }
    return { rows, goals };
  })().catch(e => { folMem = null; throw e; }));
  /* Pregúntale a la base usa las filas completas: se quedan en memoria y, si el tablero abrió desde la copia de 10 minutos, se leen al primer uso */
  window.smxRaw = async () => (rawMem || await fetchRaw()).map((vr, p) => ({ plat: TABS[p][0], values: vr.values || [] }));
  async function fetchAll() {
    const vrs = await fetchRaw(), rows = [], miss = [];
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
    const mk = (r, w) => [r[0], w, r[3], ix('f', r[5]), r[6], ix('t', r[7]), ix('c', r[8]), ix('pr', r[9]), r[10], r[11], r[12], r[13], r[14], r[15], 0, 0, r[16], r[17], ix('e', r[18]), r[19], r[4], ix('sc', r[20]), r[21], r[22] || '', r[23] || 0, r[24] || 0];
    const rows = cur.map(r => mk(r, r[2])).concat(prev.map(r => mk(r, r[2] - prevLast)));
    const lastRows = cur.filter(r => r[2] === last).map(r => r[3]).sort((a, b) => a.slice(3) + a.slice(0, 2) < b.slice(3) + b.slice(0, 2) ? -1 : 1), MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], cd = lastRows[lastRows.length - 1];
    return { plats: TABS.map(t => t[0]), ...dic, rows, year, years, last, prevLast, n: cur.length, labs: LABS, cut: cd ? +cd.slice(0, 2) + ' ' + MES[+cd.slice(3) - 1] : '', email: auth && auth.email };
  }
  const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src + '?v=' + (window.SMXV || Date.now().toString(36)); s.onload = res; s.onerror = () => rej(new Error('No se pudo cargar ' + src)); document.body.appendChild(s); });
  async function start() {
    try {
      let all = null; try { const c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null'); if (c && Date.now() - c.at < CACHE_MS) all = c.rows; } catch (e) {}
      if (!all) { say('Leyendo la base en vivo…'); all = await fetchAll(); try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), rows: all })); } catch (e) {} }
      const ys = [...new Set(all.map(r => r[1]))].sort(); let y = 0; try { y = +localStorage.getItem('smx-year') || 0; } catch (e) {}
      { const hy = +((location.hash.match(/[?&]y=(\d{4})(?:&|$)/) || [])[1] || 0); if (hy && hy !== y && ys.length && hy >= ys[0] && hy <= ys[ys.length - 1] + 1) { y = hy; try { localStorage.setItem('smx-year', hy); } catch (e) {} } }
      if (!y) y = ys[ys.length - 1] || new Date().getFullYear();
      window.DB = build(all, y); msg.textContent = 'Armando el tablero…'; for (const f of ['core.js', 'brand.js', 'charts.js', 'mapa.js', 'copy.js', 'export.js', 'report.js', 'more.js', 'views.js', 'fx.js']) await loadScript(f); gate.classList.add('out'); setTimeout(() => { if (gate.classList.contains('out')) gate.hidden = true; }, 420);
    } catch (e) { say(e.message || 'No se pudo cargar la base.', true); btn.textContent = e.relogin ? 'Continuar con Google' : 'Reintentar'; btn.onclick = e.relogin ? login : () => location.reload(); }
  }
  async function login() { btn.disabled = true; try { await signIn(); btn.hidden = true; await start(); } catch (e) { say(e.message, true); } btn.disabled = false; }
  btn.onclick = login;
  /* Si el navegador abrió una copia guardada de la página y en el servidor ya hay una más nueva, se recarga sola una vez. */
  (async () => { try { const r = await fetch(location.pathname + '?v=' + (window.SMXV || Date.now()), { method: 'HEAD', cache: 'no-store' }), lm = Date.parse(r.headers.get('last-modified') || ''), mine = Date.parse(document.lastModified);
    if (r.ok && lm && mine && lm - mine > 2000 && sessionStorage.getItem('smx-fresh') !== String(lm)) { sessionStorage.setItem('smx-fresh', String(lm)); location.reload(); } } catch (e) {} })();
  if (authLoad()) start(); else say('Entra con tu cuenta @' + DOMAIN + ' para ver el tablero. Es el mismo acceso del dashboard actual y solo lee la base.', true);
})();
