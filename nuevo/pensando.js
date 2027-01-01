/* ===== EMA pensando =====
   Mientras alguien escribe en «Pregúntale», alrededor del núcleo giran portadas de verdad: las de las publicaciones que el motor lleva seleccionadas en ese momento. Cada palabra que EMA entiende saca a unas y trae a otras.
   Cuando la respuesta ya está pintada, caen en ella: cada una en la barra de su grupo o en el lugar de la que ganó. Las que no son parte de lo que se contesta se van.
   La respuesta nunca espera: si las portadas no han bajado, no salen y queda el núcleo solo. No bajan nada con el ahorro de datos puesto ni con «reducir movimiento».

   EMAO.abre(caja) · ve(publicaciones, cx, cy, R, r) al escribir · cae(cuerpo, r, O) al contestar · quita() · cierra()   Lo llama nucleo.js */
window.EMAO = (() => {
  const J = window.EMAJ, MENOS = J.MENOS, AHORRO = () => !!(navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || '')));
  let box = null, st = null, mo = null, SG = [], cx = 0, cy = 0, R = 0, W = 0, H = 0, ph = false, tm = 0, giro = 0, vivo = false, fin = 0;
  const LS = new Map();
  /* Las portadas ya bajadas se guardan: volver a salir no cuesta nada */
  const baja = p => { let q = LS.get(p); if (!q) { q = { p, im: null }; LS.set(p, q); J.imagen(p, im => { q.im = im; im.classList.add('y'); if (vivo && SG.includes(p)) entra(); }); } return q; };
  function abre(b) { cierra(); if (MENOS || !b) return; box = b; st = document.createElement('div'); st.className = 'emoL'; if (!document.getElementById('emoCss')) { const s = document.createElement('style'); s.id = 'emoCss'; s.textContent = CSS; document.head.appendChild(s); } box.insertBefore(st, box.querySelector('canvas')); mo = J.crea(st, { max: 60, maxTel: 30 }); mo.cada = gira; }
  const medir = () => { W = box.offsetWidth; H = box.offsetHeight; ph = W < 700; mo.medir(W, H, ph); };
  /* Una muestra pareja de lo seleccionado: primero las de más interacciones básicas y luego salteadas por toda la lista */
  const tiene = p => J.conPortada(p) && (!J.tk(p) || typeof covHas !== 'function' || covHas(J.tk(p)));
  function muestra(P, n) { const v = p => +p.basic_interactions || 0, o = P.filter(tiene).sort((a, b) => v(b) - v(a)), q = o.slice(0, Math.ceil(n / 3)), r = o.slice(q.length), s = Math.max(1, r.length / Math.max(1, n - q.length)); for (let i = 0; q.length < n && Math.floor(i * s) < r.length; i++) q.push(r[Math.floor(i * s)]); return q; }

  /* ---------- Mientras escribe ---------- */
  const tope = () => ph ? 16 : 34;
  let pide = null; const alto = () => { clearTimeout(tm); tm = 0; pide = null; };
  /* Con cada tecla puede cambiar lo seleccionado: se acomoda a lo más unas ocho veces por segundo, siempre con lo último que se entendió */
  function ve(P, x, y, r, res) { if (!mo || AHORRO()) return; medir(); cx = x - W / 2; cy = y - H / 2; R = r; clearTimeout(fin); if (!P || !P.length) return quita(); pide = { P, res }; if (!tm) tm = setTimeout(() => { tm = 0; if (!mo || !pide) return; vivo = true; SG = [...new Set([...finales(pide.res), ...muestra(pide.P, tope())])].slice(0, tope()); SG.forEach(baja); entra(); }, vivo ? 120 : 10); }
  /* Cada una en su órbita: dos ruedas inclinadas, una cerca y otra lejos, con el núcleo en medio */
  const lugar = (i, n, g) => { const lejos = i % 2, a = i / n * 6.283 + g * (lejos ? .8 : 1.15), rx = R * (lejos ? 1.95 : 1.62), ry = R * (lejos ? .84 : 1.02), z = Math.sin(a) * (lejos ? 420 : 300) - 120, inc = lejos ? -.2 : .14; const u = Math.cos(a) * rx, v = Math.sin(a) * ry; return { x: cx + u * Math.cos(inc) - v * Math.sin(inc), y: cy + u * Math.sin(inc) + v * Math.cos(inc), z, s: (ph ? .36 : .6) * (lejos ? .9 : 1), ry: Math.cos(a) * -24, l: .26 + .66 * Math.max(0, Math.min(1, (z + 420) / 640)), q: 1 }; };
  const pieza = (p, v) => { const b = document.createElement('i'); b.className = 'emoP'; b.appendChild(LS.get(p).im); b.insertAdjacentHTML('beforeend', '<i class="luz"></i>'); return mo.nueva(p, b, v); };
  function entra() { const V = SG.filter(p => LS.get(p).im), K = mo.K, n = Math.max(V.length, 8); mo.fuera(new Set(V)); V.forEach((p, i) => { let q = K.get(p); if (!q) { const a = i / n * 6.283; q = pieza(p, [cx + Math.cos(a) * R * 3.4, cy + Math.sin(a) * R * 2.2, -2000, .5, 0, 0, 0, 0]); q.kk = 52; } q.adios = 0; q.i = i; q.n = n; }); mo.corre(); }
  /* La rueda gira sola y despacio mientras se está escribiendo */
  function gira(dt) { if (!vivo) return; giro += dt * .34; mo.K.forEach(q => { if (q.adios || q.i == null) return; mo.ve(q, lugar(q.i, q.n, giro)); }); return true; }

  /* ---------- Ya contestó ---------- */
  /* Qué publicaciones terminan en la respuesta. Se bajan primero, porque son las que caen en ella */
  function finales(r) { const n = ph ? 14 : 28; if (!r) return []; if (r.list && r.list.length) return r.list.slice(0, n).filter(tiene); const RW = (r.rows || []).filter(w => w && w.posts && w.posts.length); if (!RW.length) return muestra(r.posts || [], ph ? 10 : 18); const k = Math.max(1, Math.min(ph ? 5 : 11, Math.round(n / RW.length))); return RW.slice(0, n).flatMap(w => muestra(w.posts, k)); }
  /* Cada publicación sabe a cuál va: el motor dice qué trae cada grupo y el dibujo, dónde quedó. q(lista, lugar): dónde se para cada una */
  function destinos(body, r, rel) { const M = new Map(), E = body.querySelector('.est') || body, RW = r.rows || [], dentro = b => b.w > 1 && b.y > -H / 2 - 20 && b.y < H / 2 - 10, $$ = s => [...E.querySelectorAll(s)];
    if (r.list && r.list.length) { const c = E.querySelector('.cv'), I = $$('.esYb i'); if (c) { const b = rel(c); M.set(r.list[0], { x: b.x + b.w / 2, y: b.y + b.h / 2, s: b.w / 100, gana: 1 }); } r.list.forEach((p, j) => { if (M.has(p) || !I[j]) return; const b = rel(I[j]), w = Math.max(b.w, ph ? 9 : 20); if (dentro(b)) M.set(p, { x: b.x + b.w / 2, y: b.y - w * .8 - 5, s: w / 100 }); }); return M; }
    const fila = (l, b, v) => { const alto = v ? 0 : Math.min(ph ? 30 : 46, Math.max(ph ? 22 : 30, b.h * 1.9)), sz = v ? Math.min(46, b.w * .92) / 100 : alto / 160, cabe = Math.max(1, Math.floor(v ? b.h / (sz * 160 * .5) : b.w / (sz * 100 + 3))), m = l.slice(0, Math.max(1, Math.min(cabe, l.length))); m.forEach((p, i) => { const u = (i + .5) / m.length; M.set(p, v ? { x: b.x + b.w / 2, y: b.y + b.h - sz * 80 - Math.max(0, b.h - sz * 160) * (m.length > 1 ? i / (m.length - 1) : 0), s: sz, u } : { x: b.x + b.w * u, y: b.y + b.h / 2, s: sz, u }); }); };
    const G = $$('[data-gr]'), P = $$('.esTb button'), C = r.kind === 'compare' ? $$('.esXr u,.esXb u,.esX i u') : []; RW.forEach((w, j) => { if (!w || !w.posts) return; const g = G.find(e => +e.dataset.gr === j), t = P.find(e => e.dataset.t === String(w.label)), l = SG.filter(p => w.posts.includes(p)); if (!l.length) return; const e = g ? g.querySelector('i u') || g.querySelector('i') : C[j]; if (e) { const b = rel(e); dentro(b) && fila(l, b, !!e.closest('.esCb')); } else if (t) { const b = rel(t); l.slice(0, 5).forEach((p, i) => M.set(p, { x: b.x + b.w / 2, y: b.y + b.h / 2 - 34 - i * 7, s: .26, u: .5 })); } });
    if (!M.size) { const t = P.find(e => e.classList.contains('hi')) , c = E.querySelector('.esN b'), b = t ? rel(t) : c ? rel(c) : null; if (b) SG.slice(0, ph ? 8 : 16).forEach((p, i, a) => { const u = (i + .5) / a.length; M.set(p, t ? { x: b.x + b.w / 2 + Math.cos(u * 6.28) * 30, y: b.y + b.h / 2 - 20 + Math.sin(u * 6.28) * 22, s: .2, u } : { x: b.x + b.w * u, y: b.y + b.h / 2, s: .2, u }); }); }
    return M; }
  function cae(body, r, O) { if (!mo) return; alto(); clearTimeout(fin); if (!r || !(r.posts || []).length || AHORRO()) return quita(); medir(); const era = vivo; vivo = false; const rel = e => { const b = e.getBoundingClientRect(); return { x: (b.left - O.l) * O.k - W / 2, y: (b.top - O.t) * O.k - H / 2, w: b.width * O.k, h: b.height * O.k }; };
    SG = [...new Set([...finales(r), ...SG])]; const M = destinos(body, r, rel), F = [...M.keys()]; F.forEach(baja); const listas = F.filter(p => LS.get(p).im); if (listas.length < 2) return quita();
    /* Las que no quedan pasan de largo, hacia quien mira */
    mo.K.forEach((q, p) => { if (M.has(p) && LS.get(p).im) return; const v = q.v, a = Math.atan2(v[1] - cy, v[0] - cx); q.kk = 30; mo.ve(q, { x: v[0] + Math.cos(a) * W * .5, y: v[1] + Math.sin(a) * H * .6, z: 700, s: .7, o: 0, l: 1, q: 1 }, Math.random() * .05); q.adios = 1; });
    listas.forEach((p, i) => { const t = M.get(p); let q = mo.K.get(p); if (!q || q.v[5] < .05) { const a = i / listas.length * 6.283 * 2; if (q) { q.b.remove(); mo.K.delete(p); } q = pieza(p, [cx + Math.cos(a) * R * .5, cy + Math.sin(a) * R * .4, -1500 - i % 5 * 200, .55, Math.cos(a) * -40, 0, .2, 0]); q.u = [Math.cos(a) * 1500, Math.sin(a) * 950, 4200, 0, 0, 6, 4, 0]; } q.adios = 0; q.i = null; q.kk = t.gana ? 64 : 82 + i % 4 * 8; q.zx = t.gana ? 500 : 0; mo.ve(q, { x: t.x, y: t.y, z: 0, s: t.s, l: 1, q: 1 }, (t.u || i / listas.length) * .16); }); mo.corre();
    /* Se quedan un momento a la vista y se vuelven parte de la gráfica */
    fin = setTimeout(() => { if (!mo) return; listas.forEach(p => { const q = mo.K.get(p), t = M.get(p); if (!q) return; q.kk = 120; mo.ve(q, { x: t.x, y: t.y, z: 0, s: t.gana ? t.s : t.s * .55, o: 0, l: 1, q: 1 }, t.gana ? 0 : (t.u || 0) * .22); q.adios = 1; }); mo.corre(); }, ph ? 900 : 1050); }
  function quita() { vivo = false; alto(); if (mo) mo.fuera(new Set()); }
  function cierra() { vivo = false; alto(); clearTimeout(fin); if (mo) mo.para(); if (st) st.remove(); mo = st = box = null; SG = []; }
  const CSS = `.emoL{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none}.emoP{position:absolute;left:-50px;top:-80px;width:100px;height:160px;border-radius:13px;overflow:hidden;background:#1d1b4b;will-change:transform;visibility:hidden;box-shadow:0 22px 44px -16px rgba(5,4,24,.8)}.emoP img{width:100%;height:100%;object-fit:cover;display:block}.emoP .luz{position:absolute;inset:0;background:#1a1848;opacity:0}`;
  return { abre, ve, cae, quita, cierra, _: () => ({ mo, SG, vivo, LS }) };
})();
