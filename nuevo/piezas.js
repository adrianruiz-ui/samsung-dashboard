/* ===== Piezas que se mueven =====
   El motor de las escenas de EMA (aterriza-vista.js, gente.js, pensando.js): un grupo de elementos reales que nunca se borra y se vuelve a dibujar, sino que se acomoda.
   Cada pieza es un resorte en un espacio con profundidad: se le dice a dónde ir y llega sola, desde donde esté. Solo se tocan transform y opacity, y el reloj se detiene cuando ya nada se mueve.

   const m = EMAJ.crea(escenario)     escenario: un elemento de 0 por 0 al centro de la pantalla
   m.medir(ancho, alto, telefono)     n = m.nueva(llave, elemento, [x, y, z, s, ry, o, l, rz])     n = m.suelta(elemento, …) no se va con fuera()
   m.ve(n, { x, y, z, s, ry, rz, o, l, f }, retraso)   x, y desde el centro · z profundidad · s tamaño · ry giro · rz inclinación · o presencia · l luz · f cuánto flota
   n.e: si el elemento se dibuja más chico (en teléfono, a la mitad: cuatro veces menos memoria), cuánto hay que crecerlo
   m.fuera(quedan)                    las que no están en el conjunto se alejan     m.mira(x, y) la cámara sigue al mouse     m.corre() · m.para() */
window.EMAJ = (() => {
  const F = 1300, MENOS = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function crea(st, { max = 110, maxTel = 50 } = {}) { const K = new Map(), EX = new Set(); let raf = 0, t0 = 0, mx = 0, my = 0, cx = 0, cy = 0, vivo = true; const m = { K, MENOS, W: 0, H: 0, ph: false };
    m.medir = (w, h, ph) => { m.W = w; m.H = h; m.ph = ph; };
    const arma = (k, b, v) => ({ k, b, sh: b.querySelector(':scope>i.luz'), v, u: [0, 0, 0, 0, 0, 0, 0, 0], t: null, d: 0, kk: 62 + Math.random() * 26, fa: Math.random() * 6.28, f: 0, vis: 0, zi: null, zx: 0 });
    /* De dónde sale una pieza si no se le dice: de lejos, alrededor del centro */
    const lejos = () => { const a = Math.random() * 6.28, d = .5 + Math.random() * .8; return [Math.cos(a) * m.W * d, Math.sin(a) * m.H * d, -3600 - Math.random() * 1800, .5, 0, 0, 0, 0]; };
    m.nueva = (k, b, v) => { st.appendChild(b); const n = arma(k, b, v || lejos()); K.set(k, n); return n; };
    m.suelta = (b, v) => { st.appendChild(b); const n = arma(null, b, v || [0, 0, -900, .5, 0, 0, 1, 0]); EX.add(n); return n; };
    m.ve = (n, o, d = 0) => { n.t = [o.x || 0, o.y || 0, o.z || 0, o.s == null ? .5 : o.s, o.ry || 0, o.o == null ? 1 : o.o, o.l == null ? 1 : o.l, o.rz || 0]; n.d = MENOS ? 0 : d; n.f = o.f || 0; n.adios = 0; n.b.style.pointerEvents = o.o === 0 || o.q ? 'none' : ''; if (MENOS) { n.v = [...n.t]; n.u.fill(0); } };
    m.fuera = (usa, z = -2600) => { K.forEach((n, k) => { if (usa.has(k)) { n.adios = 0; return; } const v = n.t || n.v, r = Math.hypot(v[0], v[1]) || 1; m.ve(n, { x: v[0] * 1.25 + v[0] / r * 120, y: v[1] * 1.25 + v[1] / r * 90, z, s: n.t ? n.t[3] : .4, o: 0, l: 0 }, Math.random() * .12); n.adios = 1; }); m.corre(); };
    const poda = () => { const tope = m.ph ? maxTel : max; if (K.size > tope + 15) [...K.values()].filter(n => n.adios && n.v[5] < .02).slice(0, K.size - tope).forEach(n => { n.b.remove(); K.delete(n.k); }); };
    m.corre = () => { if (!raf && vivo) { t0 = performance.now(); raf = requestAnimationFrame(cuadro); } }; m.para = () => { vivo = false; cancelAnimationFrame(raf); raf = 0; }; m.mira = (x, y) => { mx = x; my = y; m.corre(); };
    function cuadro(t) { raf = 0; if (!vivo) return; const dt = Math.min(.05, (t - t0) / 1000), ps = Math.max(1, Math.ceil(dt / .0105)), h = dt / ps; t0 = t; let mueve = false; cx += (mx - cx) * Math.min(1, dt * 4); cy += (my - cy) * Math.min(1, dt * 4); if (Math.abs(mx - cx) + Math.abs(my - cy) > .004) mueve = true;
      const paso = n => { if (!n.t) return; if (n.d > 0) { n.d -= dt; mueve = true; return dib(n, t); } for (let s = 0; s < ps; s++) for (let i = 0; i < 8; i++) { const luz = i === 5 || i === 6, k = luz ? 40 : n.kk, a = (n.t[i] - n.v[i]) * k - n.u[i] * (luz ? 12.6 : 2 * Math.sqrt(k) * .86); n.u[i] += a * h; n.v[i] += n.u[i] * h; }
        for (let i = 0; i < 8; i++) { const e = i < 3 ? .25 : .002; if (Math.abs(n.t[i] - n.v[i]) > e || Math.abs(n.u[i]) > e * 3) { mueve = true; break; } } if (n.f && !m.ph && !MENOS) mueve = true; dib(n, t); };
      K.forEach(paso); EX.forEach(paso); if (m.cada && m.cada(dt, t)) mueve = true; if (mueve && !document.hidden) raf = requestAnimationFrame(cuadro); else { /* ya quietas, a su lugar exacto: a medio punto las letras se ven borrosas */ if (!mueve) { const fija = n => { if (!n.t || n.f) return; for (let i = 0; i < 8; i++) { n.v[i] = n.t[i]; n.u[i] = 0; } dib(n, t); }; K.forEach(fija); EX.forEach(fija); } poda(); } }
    function dib(n, t) { const v = n.v, o = v[5]; if (o < .012) { if (n.vis) { n.b.style.visibility = 'hidden'; n.vis = 0; } return; } if (!n.vis) { n.b.style.visibility = 'visible'; n.vis = 1; }
      const z = Math.min(v[2], F * .7), k = F / (F - z), dr = m.ph || MENOS ? 0 : n.f, a = t / 1000, px = (v[0] + Math.sin(a * .42 + n.fa) * dr - cx * (26 + z * .03)) * k, py = (v[1] + Math.cos(a * .36 + n.fa * 1.7) * dr - cy * (16 + z * .02)) * k;
      n.b.style.transform = `translate3d(${px.toFixed(2)}px,${py.toFixed(2)}px,0) perspective(1000px) rotateY(${v[4].toFixed(2)}deg) rotate(${v[7].toFixed(2)}deg) scale(${(v[3] * k * (n.e || 1)).toFixed(4)})`; const op = Math.min(1, o).toFixed(3); if (op !== n.op) n.b.style.opacity = n.op = op;
      if (n.sh) { const l = (Math.round(Math.max(0, 1 - v[6]) * 20) / 20).toFixed(2); /* de a veinte pasos: cada cambio de luz obliga a pintar la pieza otra vez */ if (l !== n.li) n.sh.style.opacity = n.li = l; } const zi = 1000 + Math.round(n.zx + z / 6); if (zi !== n.zi) n.b.style.zIndex = n.zi = zi; }
    return m; }

  /* ---------- Portadas ----------
     Ninguna tarjeta se queda vacía. Cada publicación prueba, en orden: la portada que da su red (Instagram y YouTube), la que está guardada en la hoja privada de portadas
     (portadas.js: TikTok y las redes que no la dan a otros sitios, y el respaldo de las de Instagram que ya se borraron) y, si no hay, su propio texto en grande. */
  const tk = p => ((p.link || '').match(/tiktok\.com\/.*\/(?:video|photo)\/(\d+)/) || [])[1];
  /* Con qué nombre está guardada una publicación, en las portadas y en los copys */
  const REDK = [[/tiktok\.com\/.*\/(?:video|photo)\/(\d+)/, ''], [/instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]+)/, 'ig:'], [/(?:youtube\.com\/(?:shorts\/|live\/|embed\/|watch\?(?:.*&)?v=)|youtu\.be\/)([\w-]{11})/, 'yt:'], [/facebook\.com\/(?:.*\/)?(?:reel|videos)\/(\d+)/, 'fb:'], [/facebook\.com\/.*[?&]fbid=(\d+)/, 'fb:'], [/facebook\.com\/.*\/posts\/(?:[^/]*\/)?(\w+)/, 'fb:'], [/facebook\.com\/share\/\w\/(\w+)/, 'fb:'], [/(?:twitter|x)\.com\/.*\/status\/(\d+)/, 'x:'], [/threads\.(?:com|net)\/.*\/post\/([\w-]+)/, 'th:'], [/linkedin\.com\/.*(?:activity|share|ugcPost)[:-](\d+)/, 'li:']];
  const CLV = new WeakMap(), clave = p => { let k = CLV.get(p); if (k == null) { const u = p.link || ''; k = ''; for (const [r, n] of REDK) { const m = u.match(r); if (m) { k = n + m[1]; break; } } CLV.set(p, k); } return k; };
  const hay = p => { const k = clave(p); return !!k && typeof covHas === 'function' && covHas(k); };
  const viva = p => { const k = clave(p), i = k.slice(3); return k.startsWith('ig:') ? `https://www.instagram.com/p/${i}/media/?size=m` : k.startsWith('yt:') ? `https://i.ytimg.com/vi/${i}/hqdefault.jpg` : ''; };
  const conPortada = p => hay(p) || !!viva(p) && !MAL.has(p), MAL = new WeakSet();
  /* Una imagen ya descifrada, o null. YouTube contesta con un cuadro gris de 120 cuando el video es privado o se borró: eso no es una portada */
  const baja = (src, min, lim) => new Promise(ok => { const im = new Image(); let f = 0; const ya = v => { if (!f) { f = 1; ok(v); } }; im.referrerPolicy = 'no-referrer'; im.decoding = 'async'; im.alt = ''; im.onload = () => { if (im.naturalWidth < min) return ya(null); const q = () => ya(im); im.decode ? im.decode().then(q, q) : q(); }; im.onerror = () => ya(null); im.src = src; lim && setTimeout(() => ya(null), lim); });
  const guardada = p => hay(p) ? covGet(clave(p)).then(s => s ? baja(s, 40) : null) : Promise.resolve(null);
  /* La lista de lo guardado llega junto con la base: quien pregunta antes, la espera */
  let lista = null; const conLista = () => lista || (lista = Promise.race([Promise.resolve(window.SMXCOV).catch(() => 0), new Promise(r => setTimeout(r, 4000))]));
  const trae = async p => { const u = viva(p); if (u && !MAL.has(p)) { const min = /ytimg/.test(u) ? 200 : 80; if (!hay(p)) await conLista(); let im = await baja(u, min, hay(p) ? 2600 : 0); if (!im && !hay(p) && min < 200) { await new Promise(r => setTimeout(r, 900)); im = await baja(u, min); } if (im) return im; MAL.add(p); } else if (!hay(p)) await conLista(); return guardada(p); };
  /* La imagen entra cuando ya está descifrada, encima de la tarjeta de texto, que ya estaba */
  const imagen = (p, pon) => trae(p).catch(() => null).then(im => { if (im) { pon(im); requestAnimationFrame(() => im.classList.add('y')); } return im; });

  const copy = p => p.copy || '';

  /* ---------- La tarjeta de una publicación ----------
     Lo que se ve mientras llega la portada, y lo que queda cuando la publicación es solo texto o su red ya no la tiene: lo que dice, grande. Sin texto, su nombre y su fecha */
  const X1 = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const limpio = p => copy(p).replace(/https?:\/\/\S+|[#@][\p{L}\p{N}_.]+|[\u200b-\u200d\u2060\ufe0f]/gu, '').replace(/[•\-–—_=*]{2,}/g, ' ').replace(/\s+/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim();
  const corta = (t, n) => t.length <= n ? t : t.slice(0, n).replace(/[\s,;:.]+\S*$/, '') + '…';
  const nombra = p => [p.subcampaign, p.campaign, p.platform].find(z => z && !/^n\/?a$/i.test(z)) || '';
  const titulo = (p, n = 74) => corta(limpio(p).length > 3 ? limpio(p) : nombra(p), n);
  const MS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  function cara(p) { const r = PL.indexOf(p.platform), t = limpio(p), h = t.length > 3, s = h ? corta(t, 118) : nombra(p), d = String(p.date || '').match(/^(\d+)\/(\d+)/), f = [p.format, d && `${+d[1]} ${MS[+d[2] - 1] || ''}`].filter(Boolean).join(' · ');
    return `<span class="emC ${s.length < 34 ? 'g' : s.length < 76 ? 'm' : 'c'}" style="--pc:${PCOL[r] || '#5b6b8c'}">${r >= 0 ? pIc(r) : ''}<q>${X1(s)}</q><small>${X1(f)}</small></span>`; }
  return { crea, conPortada, imagen, tk, clave, hay, copy, titulo, cara, MENOS };
})();
