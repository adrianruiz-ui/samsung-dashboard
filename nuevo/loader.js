/* Carga en vivo: mismo acceso con Google (@ganem.mx) que el dashboard actual, lectura de solo consulta de la BDD.
   Se leen dos hojas a la vez: la 2027, que trae una copia de 2026 al 19 de diciembre, y la 2026, donde Data sigue capturando hasta cerrar el año.
   Se juntan en join() antes de armar nada, así que el resto del tablero ve una sola base. */
(() => {
  const TABS = [['Facebook', '📘 Facebook'], ['Instagram', '📷 Instagram'], ['YouTube', '▶️ YouTube'], ['TikTok', '🎵 TikTok'], ['X', '𝕏 X'], ['LinkedIn', '💼 LinkedIn'], ['Threads', '🧵 Threads']];
  const LABS = ['Intención', 'Signal', 'Acción que pide', 'Beneficio principal', 'Estructura', 'Gancho visual', 'Edición', 'Recurso dominante', 'Voz', 'Música', 'Subtítulos', 'IA'];
  const CLIENT_ID = '548072100911-573b2rkd1m5ajk2cccqd6luf0iuik32v.apps.googleusercontent.com', DOMAIN = 'ganem.mx';
  const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets.readonly', SCOPES = 'openid email profile ' + SHEETS_SCOPE;
  const AUTH_KEY = 'smx-auth', CV = 10, LIVE_MS = +window.SMX_LIVE_MS || 60e3, IDLE_MS = +window.SMX_IDLE_MS || 6000, SOFT_GAP = window.SMX_SOFT_GAP != null ? +window.SMX_SOFT_GAP : 180e3; let cDel = () => Promise.resolve();
  const gate = document.getElementById('gate'), msg = document.getElementById('gateMsg'), btn = document.getElementById('gateBtn');
  const pr = document.getElementById('gatePr'), say = (t, showBtn) => { document.documentElement.classList.remove('soft'); gate.hidden = false; gate.classList.remove('out'); gate.classList.add('now'); msg.textContent = t; btn.hidden = !showBtn; pr.hidden = !!showBtn; gate.classList.toggle('ask', !!showBtn); showBtn && gate.classList.remove('ld'); hi(!!showBtn); };
  /* Google suele traer el nombre sin acento: se escribe como es. También corrige el que ya estaba guardado en este navegador */
  const acento = n => ({ Adrian: 'Adrián' })[n] || n; try { const n = localStorage.getItem('smx-nombre'); if (n && acento(n) !== n) localStorage.setItem('smx-nombre', acento(n)); } catch (e) {}
  /* Entrada: saludo por hora y, si ya entró antes en este navegador, por su nombre */
  const hi = on => { const a = document.getElementById('gateHi'), d = document.getElementById('gateDay'), f = document.getElementById('gateFt'); if (!a) return; d.hidden = f.hidden = !on; a.hidden = !on && !gate.classList.contains('ld'); if (!on) return; const now = new Date(), h = now.getHours(); let nm = ''; try { nm = localStorage.getItem('smx-nombre') || ''; } catch (e) {}
    a.textContent = (h < 5 || h >= 19 ? 'Buenas noches' : h < 12 ? 'Buenos días' : 'Buenas tardes') + (nm ? ', ' : ''); if (nm) { const e = document.createElement('em'); e.textContent = nm; a.appendChild(e); } d.textContent = now.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', ' ·'); };
  /* Ya entró: la carátula sigue viva, saluda por su nombre y carga ahí mismo */
  const enter = () => { const a = document.getElementById('gateHi'); gate.classList.add('ld'); gate.classList.remove('ask'); hi(false); btn.hidden = true; pr.hidden = false; msg.textContent = 'Abriendo tu tablero…'; if (!a) return; let nm = ''; try { nm = localStorage.getItem('smx-nombre') || ''; } catch (e) {} a.hidden = false; a.textContent = nm ? 'Hola, ' : 'Bienvenido'; if (nm) { const e = document.createElement('em'); e.textContent = nm; a.appendChild(e); } };
  const btnT = (t, re) => { (btn.querySelector('span') || btn).textContent = t; btn.classList.toggle('re', !!re); };

  /* EMA lee la base: su logo espera dentro del tacómetro y, en cuanto llega, el círculo se llena con lo que publicó cada red (mismos colores que PCOL). Es una capa que solo gira y aparece, así que sigue pareja mientras el tablero se arma, y no suma espera */
  const NETC = ['#1877F2', '#E1306C', '#FF0033', '#12B5B0', '#8D94A1', '#0A66C2', '#B4B9C4'];
  const gateNet = all => { msg.textContent = `Leí ${all.length.toLocaleString('es-MX')} publicaciones. Armo tu tablero…`; const g = matchMedia('(max-width:700px),(max-height:680px)').matches ? pr : gate.querySelector('.gbg'); /* en teléfono el círculo grande no cabe: rodea al tacómetro */ if (!g || !all.length || gate.hidden) return; const n = NETC.map(() => 0); all.forEach(r => { n[r[0]]++; }); let a = -90; const gap = 1.6, tot = n.filter(Boolean).length * gap, pt = d => { const q = d * Math.PI / 180; return (200 + 170 * Math.cos(q)).toFixed(2) + ' ' + (200 + 170 * Math.sin(q)).toFixed(2); };
    const s = n.map((v, i) => { if (!v) return ''; const w = v / all.length * (360 - tot), p = `<path d="M${pt(a)}A170 170 0 ${w > 180 ? 1 : 0} 1 ${pt(a + w)}" stroke="${NETC[i]}"/>`; a += w + gap; return p; }).join(''); g.insertAdjacentHTML('beforeend', `<svg class="gnr" viewBox="0 0 400 400">${s}</svg>`); const e = g.lastElementChild; e.getBoundingClientRect(); e.classList.add('on'); };

  /* Fin del arranque: si la carátula ya se alcanzó a ver, viaja hasta el tacómetro de ER de Hoy y ahí se funde con él; en otro espacio solo crece un poco y se va */
  const gateGo = async () => { const end = () => { if (gate.classList.contains('out')) { gate.hidden = true; gate.classList.remove('fly'); } }, seen = !document.documentElement.classList.contains('soft') && !pr.hidden && pr.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches && +getComputedStyle(pr.parentNode).opacity > .3;
    /* El tablero se llena por partes: se espera a que el tacómetro ya esté quieto en su lugar (nunca más de medio segundo), así se descubre un tablero ya armado y no sus huecos */
    if (seen && document.getElementById('kE')) { let k = 0, was = ''; for (const t0 = performance.now(); k < 4 && performance.now() - t0 < 500;) { await new Promise(requestAnimationFrame); const t = document.querySelector('#kE .gg svg'), b = t && t.getBoundingClientRect(), q = b && b.width > 40 ? [b.left, b.top, b.width].map(Math.round).join() : ''; k = q && q === was ? k + 1 : 0; was = q; } }
    gate.classList.add('out'); if (!seen) return void setTimeout(end, 420);
    const t = document.querySelector('#kE .gg svg'), a = pr.getBoundingClientRect(), b = t && t.getBoundingClientRect(), on = b && b.width > 40 && b.top > -20 && b.bottom < innerHeight + 60; gate.classList.add('fly');
    const to = on ? `translate(${(b.left + b.width / 2 - a.left - a.width / 2).toFixed(1)}px,${(b.top + b.height / 2 - a.top - a.height / 2).toFixed(1)}px) scale(${(b.width / a.width).toFixed(4)})` : 'scale(1.16)', ms = on ? 720 : 420;
    pr.animate({ transform: ['none', to] }, { duration: ms, easing: 'cubic-bezier(.6,0,.12,1)', fill: 'forwards' }); pr.animate({ opacity: [1, 1, 0] }, { duration: ms, delay: on ? 90 : 0, easing: 'linear', fill: 'forwards' }); on && t.closest('.gg').animate({ opacity: [0, 0, 1], offset: [0, .62, 1] }, { duration: ms + 60, easing: 'linear' }); setTimeout(end, ms + 140); };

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
            try { sessionStorage.setItem(AUTH_KEY, JSON.stringify(auth)); localStorage.setItem('smx-auth-hint', email); const fn = String(u.given_name || u.name || '').trim().split(/\s+/)[0]; fn && !/@/.test(fn) && localStorage.setItem('smx-nombre', acento(fn[0].toUpperCase() + fn.slice(1))); } catch (e) {} resolve();
          } catch (e) { reject(new Error('No se pudo verificar tu cuenta de Google.')); } },
        error_callback: e => reject(new Error(e && e.type === 'popup_closed' ? 'Se cerró la ventana de Google antes de terminar.' : e && e.type === 'popup_failed_to_open' ? 'El navegador bloqueó la ventana de Google. Permite ventanas emergentes para este sitio e intenta de nuevo.' : 'No se pudo iniciar sesión.')) });
      client.requestAccessToken({ prompt: needConsent ? 'consent' : '' }); });
  }
  /* Permiso adicional, pedido solo cuando hace falta (crear el Weekly en el Drive de la persona): se suma al de lectura y no se guarda en ningún lado */
  window.smxGis = loadGis;
  window.smxGrant = async scope => { await loadGis(); return new Promise((resolve, reject) => { google.accounts.oauth2.initTokenClient({ client_id: CLIENT_ID, scope, hd: DOMAIN, login_hint: auth && auth.email, include_granted_scopes: true,
    callback: r => !r || r.error ? reject(new Error('No se concedió el permiso.')) : !google.accounts.oauth2.hasGrantedAllScopes(r, scope) ? reject(Object.assign(new Error('Falta marcar el permiso en la ventana de Google.'), { status: 403 })) : resolve(r.access_token),
    error_callback: e => reject(new Error(e && e.type === 'popup_closed' ? 'Se cerró la ventana de Google antes de terminar.' : e && e.type === 'popup_failed_to_open' ? 'El navegador bloqueó la ventana de Google. Permite ventanas emergentes para este sitio e intenta de nuevo.' : 'No se pudo pedir el permiso.')) }).requestAccessToken({ prompt: '' }); }); };
  window.smxSignOut = () => { const tk = auth && auth.token; try { sessionStorage.removeItem(AUTH_KEY); sessionStorage.removeItem('smx-soft'); } catch (e) {} try { tk && google.accounts.oauth2.revoke(tk, () => {}); } catch (e) {} let gone = false; const go = () => { if (!gone) { gone = true; location.reload(); } }; cDel().then(go, go); setTimeout(go, 1500); }; /* al cerrar sesión se borra la copia local de la base */
  window.smxRefresh = () => { try { sessionStorage.setItem('smx-keep', '1'); sessionStorage.setItem('smx-force', '1'); } catch (e) {} location.reload(); };

  /* La lectura de las hojas vive en base.js, que corre en un trabajador aparte. call('sync') le pide algo y contesta cuando termina, sin ocupar este hilo */
  const NWK = { 2026: 53 }; /* 2026 cierra en la semana 53 */
  let folSeed = null, folMem = null, W = null, inPage = null, seq = 0; const wait = new Map();
  const local = () => inPage || (inPage = window.smxLoad('base.js').then(() => (0, eval)('smxBase')));
  const lost = () => { if (W) { try { W.terminate(); } catch (e) {} W = null; } wait.forEach(j => j.again()); wait.clear(); };
  const worker = () => { if (W || inPage) return W; try { W = new Worker('base.js?v=' + V); W.onmessage = e => { const j = wait.get(e.data.id); if (!j) return; wait.delete(e.data.id); e.data.err != null ? j.no(Object.assign(new Error(e.data.err), { relogin: e.data.relogin })) : j.ok(e.data.ok); }; W.onerror = lost; } catch (e) { W = null; } return W; };
  const call = (op, ...a) => { a.unshift({ token: auth.token, email: auth.email }); const here = () => local().then(b => b[op](...a));
    return warm('base.js').then(() => { const w = worker(); return w ? new Promise((ok, no) => { const id = ++seq; wait.set(id, { ok, no, again: () => here().then(ok, no) }); w.postMessage({ id, op, a }); }) : here(); })
      .catch(e => { if (e.relogin) try { sessionStorage.removeItem(AUTH_KEY); } catch (x) {} throw e; }); };
  window.smxFollowers = () => folMem || (folMem = (folSeed ? Promise.resolve(folSeed) : call('fol')).catch(e => { folMem = null; throw e; }));
  window.smxPal = () => (folSeed && folSeed.pal) || []; /* cómo le dicen a las cosas en el equipo (pestaña Palabras) */
  window.smxLan = () => (folSeed && folSeed.lan) || []; /* el lanzamiento anotado en la pestaña Metas */
  /* La memoria del equipo (pestaña Memoria). smxMem() es lo último que se leyó; smxMem(1) la vuelve a leer en ese momento */
  window.smxMem = now => { if (!now) return folSeed && folSeed.mem || null; return call('mem').then(m => { memSet(m); return m; }); }; const memSet = m => { const j = JSON.stringify(m); if (!folSeed || JSON.stringify(folSeed.mem || null) === j) return; folSeed.mem = m; try { typeof memoNew === 'function' && memoNew(); } catch (e) {} };
  window.smxRaw = () => call('rows'); window.smxCov = (op, a) => call(op, ...(a ? [a] : []));
  /* Arma la base del año elegido; las semanas del año anterior entran con número cero o negativo para poder comparar S1 contra la última semana previa */
  function build(all, year) {
    const dic = { f: [], t: [], c: [], pr: [], e: [], sc: [] }, ix = (k, v) => { v = v || 'NA'; let i = dic[k].indexOf(v); if (i < 0) i = dic[k].push(v) - 1; return i; };
    const years = [...new Set(all.map(r => r[1]))].sort(), cur = all.filter(r => r[1] === year), prev = all.filter(r => r[1] === year - 1), last = Math.max(0, ...cur.map(r => r[2])), prevLast = Math.max(0, ...prev.map(r => r[2]));
    /* En qué domingo empieza la semana 1: lo dicen los renglones capturados (fecha contra número de semana), para que el calendario del tablero coincida con la hoja. Sin renglones, sigue al cierre del año anterior */
    const ry = r => r[1] + (r[21] === 12 && r[2] <= 2 ? -1 : r[21] === 1 && r[2] >= 52 ? 1 : 0), sun = (r, w) => { const d = new Date(ry(r), r[21] - 1, +r[3].slice(0, 2)); d.setDate(d.getDate() - d.getDay() - (w - 1) * 7); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };
    const vote = {}; if (cur.length) cur.forEach(r => { const k = sun(r, r[2]); vote[k] = (vote[k] || 0) + 1; }); else prev.filter(r => r[2] === prevLast && prevLast >= 52).forEach(r => { const k = sun(r, prevLast - (NWK[year - 1] || prevLast)); vote[k] = (vote[k] || 0) + 1; });
    const w1 = Object.keys(vote).sort((a, b) => vote[b] - vote[a])[0];
    const mk = (r, w) => [r[0], w, r[3], ix('f', r[5]), r[6], ix('t', r[7]), ix('c', r[8]), ix('pr', r[9]), r[10], r[11], r[12], r[13], r[14], r[15], 0, 0, r[16], r[17], ix('e', r[18]), r[19], r[4], ix('sc', r[20]), r[21], r[22] || '', r[23] || 0, r[24] || 0];
    const rows = cur.map(r => mk(r, r[2])).concat(prev.map(r => mk(r, r[2] - prevLast)));
    const dk = d => (last >= 52 && d.slice(3) === '01' ? '13' : last <= 2 && d.slice(3) === '12' ? '00' : d.slice(3)) + d.slice(0, 2), lastRows = (cur.length ? cur.filter(r => r[2] === last) : prev.filter(r => r[21] === 1 && r[2] >= 52)).map(r => r[3]).sort((a, b) => dk(a) < dk(b) ? -1 : 1), MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], cd = lastRows[lastRows.length - 1];
    return { plats: TABS.map(t => t[0]), ...dic, rows, year, years, last, prevLast, w1: w1 ? w1.split('-').map(Number) : null, nw: Math.max(NWK[year] || 52, last), n: cur.length, labs: LABS, cut: cd ? +cd.slice(0, 2) + ' ' + MES[+cd.slice(3) - 1] : '', email: auth && auth.email };
  }
  /* ---- Archivos del tablero: se confirman contra el servidor todos a la vez (mientras llegan los datos) y corren en orden.
     Si no cambiaron, el servidor contesta «sin cambios» y se usa la copia del navegador: nunca corre lógica vieja y casi nunca se vuelve a descargar. ---- */
  const V = window.SMXV || Date.now().toString(36), FILES = ['core.js', 'portadas.js', 'charts.js', 'mapa.js', 'copy.js', 'export.js', 'report.js', 'more.js', 'story.js', 'relato.js', 'semana.js', 'punto.js', 'mezcla.js', 'tacto.js', 'acomodo.js', 'recorrido.js', 'evidencia.js', 'cruces.js', 'hallazgos.js', 'orden.js', 'aviso.js', 'lente.js', 'views.js', 'movil.js', 'barra.js', 'fx.js'], warmed = window.SMXW || {}; /* index.html ya los pidió */
  const warm = src => warmed[src] || (warmed[src] = fetch(src + '?v=' + V, { cache: 'no-cache' }).then(r => r.ok ? r.text() : null).catch(() => null));
  /* Lo que ya llegó se corre directo de la memoria, sin volver a pedirlo; si un archivo no llegó, se pide como siempre */
  const runJs = (src, txt) => new Promise((res, rej) => { const s = document.createElement('script'); if (txt != null) { s.textContent = txt + '\n//# sourceURL=' + src; document.body.appendChild(s); return res(); }
    s.src = src + '?v=' + V; s.onload = () => res(); s.onerror = () => rej(new Error('No se pudo cargar ' + src)); document.body.appendChild(s); });
  /* Lo que solo es movimiento: si no llega, lo demás abre igual y contesta igual */
  const ADORNO = new Set(['campo.js', 'pensando.js', 'visto.js']);
  /* Cada módulo corre una sola vez, aunque dos partes lo pidan al mismo tiempo: con dos copias, una se queda sin lo que ya cargó la otra. Si falla, se puede volver a pedir */
  const HECHO = new Map(); window.smxLoad = async list => { list = [].concat(list).filter(Boolean); const txt = await Promise.all(list.map(f => HECHO.has(f) ? null : warm(f))); for (let i = 0; i < list.length; i++) { const f = list[i]; HECHO.has(f) || HECHO.set(f, runJs(f, txt[i]).catch(e => { HECHO.delete(f); throw e; })); await HECHO.get(f).catch(e => { if (!ADORNO.has(f)) throw e; }); } };
  FILES.forEach(warm);
  /* La marca va primero: los logos se ven desde la pantalla de entrada */
  const brand = window.smxLoad('brand.js').then(() => pr.insertAdjacentHTML('beforeend', EMA_W)).catch(() => {});
  /* Si el navegador abrió una copia guardada de la página y en el servidor ya hay una más nueva, se recarga sola una vez (antes de armar nada). */
  const pageAge = async () => { const c = new AbortController(), tm = setTimeout(() => c.abort(), 2500); try { const r = await fetch(location.pathname + '?v=' + Date.now().toString(36), { method: 'HEAD', cache: 'no-store', signal: c.signal }), lm = Date.parse(r.headers.get('last-modified') || ''), mine = Date.parse(document.lastModified); return r.ok && lm && mine && lm - mine > 2000 ? lm : 0; } catch (e) { return 0; } finally { clearTimeout(tm); } };
  const pageFresh = pageAge().then(lm => { try { if (lm && sessionStorage.getItem('smx-fresh') !== String(lm)) { sessionStorage.setItem('smx-fresh', String(lm)); location.reload(); return new Promise(() => {}); } } catch (e) {} });

  /* ---- Copia local de la base (IndexedDB, solo en este navegador y solo para la cuenta que entró): el tablero abre al instante con ella y enseguida se compara contra la hoja ---- */
  const idb = (mode, fn) => new Promise((res, rej) => { let o; try { o = indexedDB.open('smx-bdd', 1); } catch (e) { return rej(e); } o.onupgradeneeded = () => o.result.createObjectStore('kv'); o.onerror = () => rej(o.error);
    o.onsuccess = () => { const db = o.result; try { const tx = db.transaction('kv', mode), rq = fn(tx.objectStore('kv')); tx.oncomplete = () => { db.close(); res(rq && rq.result); }; tx.onerror = tx.onabort = () => { db.close(); rej(tx.error); }; } catch (e) { db.close(); rej(e); } }; });
  const cGet = () => idb('readonly', s => s.get('bdd')).catch(() => null);
  cDel = () => idb('readwrite', s => s.delete('bdd')).catch(() => {});

  let cur = null;
  async function start() {
    try { window.SMXCOV = smxCov('covIx').catch(() => null); /* la lista de portadas viaja junto con la base */
      let force = false; try { force = !!sessionStorage.getItem('smx-force'); sessionStorage.removeItem('smx-force'); sessionStorage.removeItem('smx-nuevo-cache-6'); } catch (e) {}
      let c = force ? null : await cGet(); if (c && (c.v !== CV || c.email !== auth.email || !Array.isArray(c.rows) || !c.rows.length)) c = null;
      let fresh = false; if (!c) { say('Estoy leyendo la base…'); const o = await call('open'); c = o.c; fresh = o.whole; }
      cur = c; folSeed = c.fol || null; const all = c.rows;
      const ys = [...new Set(all.map(r => r[1]))].sort(); let y = 0;
      /* ¿Se respeta la vista de la dirección? Solo tras una recarga del propio tablero o con una liga copiada; si no, se abre en el último año y la última semana con datos */
      let kp = /[?&]l=1(?:&|$)/.test(location.hash); try { kp = kp || !!(sessionStorage.getItem('smx-keep') || sessionStorage.getItem('smx-soft') || sessionStorage.getItem('smx-ask-apply')); sessionStorage.removeItem('smx-keep'); } catch (e) {} window.SMXKEEP = kp;
      if (kp) try { y = +localStorage.getItem('smx-year') || 0; } catch (e) {}
      if (kp) { const hy = +((location.hash.match(/[?&]y=(\d{4})(?:&|$)/) || [])[1] || 0); if (hy && hy !== y && ys.length && hy >= ys[0] && hy <= ys[ys.length - 1] + 1) { y = hy; try { localStorage.setItem('smx-year', hy); } catch (e) {} } }
      if (!y) y = ys[ys.length - 1] || new Date().getFullYear();
      window.DB = build(all, y); window.DB.no26 = c.no26; gateNet(all); await pageFresh; await brand; await window.smxLoad(FILES); gateGo(); live(fresh);
    } catch (e) { say(e.message || 'No se pudo cargar la base.', true); btnT(e.relogin ? 'Continuar con Google' : 'Reintentar', !e.relogin); btn.onclick = e.relogin ? login : () => location.reload(); }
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
    try { const q = await call('sync', cur.rawSig, cur.sig); if (q.data) pend = 'data'; else { cur.rawSig = q.rs; q.mem !== undefined && memSet(q.mem); if (q.pal && folSeed) folSeed.pal = q.pal; }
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
  async function login() { btn.disabled = true; try { await signIn(); enter(); await start(); } catch (e) { say(e.message, true); } btn.disabled = false; }
  btn.onclick = login;
  if (authLoad()) start(); else { let back = false; try { back = !!localStorage.getItem('smx-nombre'); } catch (e) {} say(back ? 'Qué gusto verte de nuevo. El tablero de Samsung MX está listo: entra con tu cuenta @' + DOMAIN + ' para ver cómo va la semana.' : 'Todo lo que publica Samsung MX, leído en un solo lugar. Entra con tu cuenta @' + DOMAIN + ' para empezar.', true); }
})();
