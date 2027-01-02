/* ===== Historias: la data contada con unidades, objetos y relato por pasos =====
   Cada historia es una sola gráfica que cambia de estado: una frase por paso, la cifra que cuenta, la unidad rotulada y la fuente al pie.
   Todo sale de pool(range()): obedece periodo, pauta y filtros del centro de control. Aquí no se calcula ningún indicador nuevo;
   las equivalencias (estadios) son la misma cifra de alcance dividida entre un aforo que se dice en la tarjeta. */
const HS_CAP = 87523; /* Aforo del Estadio Azteca antes de su remodelación. Es la única constante de la equivalencia: se cambia aquí. */
const HS_MS = 4600, HS_ST = {}, HS_VIS = {}; let hsIO = null;
const hsRR = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
/* Figuras: estadio visto desde arriba (dos anillos de gradas y la cancha con su medio campo) y pantalla vertical de un video. La pantalla es de un Galaxy: esquinas poco redondeadas y cámara de punto centrada, nunca una isla ni una muesca */
const HS_SYM = { est: [40, 30, hsRR(0, 0, 40, 30, 13) + hsRR(4.2, 4.2, 31.6, 21.6, 9.2) + hsRR(5.6, 5.6, 28.8, 18.8, 7.9) + hsRR(11, 8.5, 18, 13, 1.6) + 'M19.4 8.5h1.2v4.1h-1.2zM19.4 17.4h1.2v4.1h-1.2zM17.6 15a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0zM18.7 15a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0z'],
  pan: [18, 32, hsRR(0, 0, 18, 32, 2.6) + 'M8.05 2.9a.95.95 0 1 0 1.9 0a.95.95 0 1 0-1.9 0z'] };
/* El estadio grande: tres niveles de gradas partidos en secciones, como un mapa de asientos. Se enciende sección por sección */
const HS_HW = 560, HS_HH = 420; let hsHeroC = '';
function hsHero() { if (hsHeroC) return hsHeroC; const a = HS_HW / 2, b = HS_HH / 2, n = 2.7, rad = t => 1 / (Math.abs(Math.cos(t) / a) ** n + Math.abs(Math.sin(t) / b) ** n) ** (1 / n), pt = (t, k) => (a + k * rad(t) * Math.cos(t)).toFixed(1) + ' ' + (b + k * rad(t) * Math.sin(t)).toFixed(1);
  let w = ''; [[.45, .6, 30], [.635, .8, 40], [.835, 1, 50]].forEach(([k1, k2, N]) => { for (let i = 0; i < N; i++) { const t1 = -Math.PI / 2 + (i + .09) / N * 2 * Math.PI, t2 = -Math.PI / 2 + (i + .91) / N * 2 * Math.PI, q = [0, 1, 2, 3].map(j => t1 + (t2 - t1) * j / 3);
    w += `<path class="w" style="--d:${Math.round((i + .5) / N * 1300)}ms" data-a="${((i + .5) / N).toFixed(4)}" d="M${q.map(t => pt(t, k2)).join('L')}L${q.reverse().map(t => pt(t, k1)).join('L')}z"/>`; } });
  return hsHeroC = `<g class="hero">${w}<g class="pit"><rect x="${a - 96}" y="${b - 62}" width="192" height="124" rx="6"/><path d="M${a} ${b - 62}v124M${a - 96} ${b - 30}h30v60h-30M${a + 96} ${b - 30}h-30v60h30"/><circle cx="${a}" cy="${b}" r="20"/></g></g>`; }
/* Estado del estadio grande: lit = cuánto de sus gradas se enciende (0 a 1); slot = a dónde se encoge cuando la vista se aleja */
function hsHeroSet(F, H, lit, slot) { const g = F.querySelector('.hero'); if (!g) return; const on = !slot, k = slot ? slot.cw * .84 / HS_HW : Math.min(1, (H - 30) / HS_HH);
  g.style.transform = slot ? `translate(${(slot.x + slot.cw * .08).toFixed(1)}px,${(slot.y + slot.cw * .06).toFixed(1)}px) scale(${k.toFixed(4)})` : `translate(${((1000 - HS_HW * k) / 2).toFixed(1)}px,${((H - HS_HH * k) / 2).toFixed(1)}px) scale(${k.toFixed(4)})`;
  g.classList.toggle('out', !on); const ws = g.querySelectorAll('.w'), set = () => ws.forEach(x => x.classList.toggle('on', +x.dataset.a <= lit));
  if (!on || RM) set(); else { ws.forEach(x => x.classList.remove('on')); requestAnimationFrame(() => requestAnimationFrame(set)); } }
const hsTile = (id, n, q) => `<h3 class="chap s12"><b>${n}</b>${q}</h3>
  <section class="tile s12 hst" id="${id}"><div class="hsL"><div class="eyebrow" id="${id}Ey"></div>
    <div class="hsN"><span class="roll" id="${id}N"></span><small id="${id}U"></small></div><h2 id="${id}T"></h2><button class="lnk" id="${id}A" hidden></button>
    <div class="hsC"><button class="hsP" id="${id}P" aria-label="Reproducir el relato" title="Reproducir el relato">▶</button><div class="hsD" id="${id}D" role="group" aria-label="Pasos del relato"></div></div></div>
    <div class="hsR"><div class="hsF" id="${id}F"></div><div class="hsG" id="${id}G"></div></div>
    <div class="hsB"><span id="${id}K"></span><span id="${id}S"></span></div></section>`;
/* ---- Escenas 3D: el motor (h3d.js y three) se lee solo al entrar a Historias. Si el equipo no tiene WebGL, cada historia cae a su dibujo plano ---- */
let H3 = null, H3S = 0;
function h3Load() { if (H3S) return; H3S = 1; import('./h3d.js?v=' + (window.SMXV || '')).then(m => { H3 = m.default; H3S = H3.ok() ? 2 : 3; }).catch(() => { H3S = 3; }).then(() => { if (S.space === 'his') Object.keys(HS_ST).forEach(id => HS_ST[id].m && document.getElementById(id) && hsGo(id, HS_ST[id].i)); }); }
/* Del acomodo plano al piso de la escena: cada celda del plano (cw de ancho, cw / a de alto) pasa a medir CX por CZ */
const h3W = (us, a, H, CX, CZ) => us.map(u => ({ ...u, x: (u.x + u.cw / 2 - 500) / u.cw * CX, z: (u.y + u.cw / a / 2 - H / 2) / (u.cw / a) * CZ }));
const h3Heads = (L, a, H, CX, CZ, html) => { const cw = L.at[0][0].cw; return L.heads.map((h, i) => ({ x: (h.x - 500) / cw * CX, z: (h.y - H / 2) / (cw / a) * CZ + CZ * .18, html: `<span class="hsg3">${html(i)}</span>` })); };
/* Monta el relato de una tarjeta: conserva el paso en el que estaba si los datos cambian */
function hsMount(id, m) { const st = HS_ST[id] || (HS_ST[id] = { i: 0, tm: 0, on: false, seen: false }); st.m = m; if (st.sg !== m.sg) { st.sg = m.sg; st.i = m.scrub ? m.steps.length - 1 : m.start || 0; if (st.on) hsPlay(id, false); } else if (m.scrub ? !st.on : st.sc) st.i = m.scrub ? m.steps.length - 1 : m.start || 0; st.sc = !!m.scrub; st.i = Math.min(st.i, m.steps.length - 1);
  $('#' + id + 'Ey').textContent = m.ey; $('#' + id + 'K').textContent = m.key || ''; $('#' + id + 'S').textContent = m.src || '';
  const D = $('#' + id + 'D'), sig = (m.scrub ? 'scr' : m.steps.map(s => s.t).join('|')); D.classList.toggle('scr', !!m.scrub); if (D.dataset.sig !== sig) { D.dataset.sig = sig; D.innerHTML = m.scrub ? '<div class="hsK"><i></i></div><span class="hsKl"></span>' : m.steps.map((s, i) => `<button data-i="${i}">${esc(s.t)}</button>`).join(''); }
  $('#' + id + 'D').hidden = m.steps.length < 2; if (m.steps.length < 2) hsPlay(id, false);
  hsGo(id, st.i); hsAuto(id); }
/* El relato corre solo la primera vez que la historia queda a la vista y ya tiene datos */
function hsAuto(id) { const st = HS_ST[id]; if (RM || !st || st.seen || !HS_VIS[id] || !st.m || st.m.steps.length < 2) return; st.seen = true; hsPlay(id, true); }
function hsGo(id, i) { const st = HS_ST[id], s = st.m.steps[i]; st.i = i; window.hsTick && hsTick(id, i, st.m.steps.length);
  if (st.m.scrub) { const D = $('#' + id + 'D'); D.firstChild.firstChild.style.transform = `scaleX(${((i + 1) / st.m.steps.length).toFixed(4)})`; D.lastChild.textContent = s.t; }
  else $$('#' + id + 'D button').forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.classList.toggle('run', st.on && k === i); });
  roll($('#' + id + 'N'), s.num); $('#' + id + 'U').textContent = s.unit; head($('#' + id + 'T'), s.say);
  const A = $('#' + id + 'A'); A.hidden = !s.act; if (s.act) { A.textContent = s.act[0]; A.onclick = e => s.act[1](e.currentTarget); }
  const F = $('#' + id + 'F'), G = $('#' + id + 'G');
  if (s.g3 && st.m.g3 && H3S !== 3) { if (!H3S) h3Load(); if (!F.classList.contains('g3')) { F.className = 'hsF g3'; F.style.height = ''; F.removeAttribute('data-sig'); F.innerHTML = ''; } F.dataset.k = st.m.scrub && i < st.m.steps.length - 1 ? 'race' : ''; if (H3S === 2) { const g = s.g3(); H3.mount(F, st.m.g3).go(g, false); st.m.scrub || H3.settle(F); g.g ? g.g(G) : (G.innerHTML = ''); } return; }
  if (F._h3) H3.drop(F); s.draw(F, G); }
function hsPlay(id, on) { const st = HS_ST[id], b = $('#' + id + 'P'); if (!st) return; clearTimeout(st.tm); st.on = on; if (!on) st.film = false;
  if (b) { b.textContent = on ? '❚❚' : '▶'; b.setAttribute('aria-label', on ? 'Pausar el relato' : 'Reproducir el relato'); b.title = on ? 'Pausar el relato' : 'Reproducir el relato'; }
  const next = () => { if (!st.on || !document.getElementById(id)) return; if (st.i >= st.m.steps.length - 1) { if (st.film && window.hsNextCh && hsNextCh()) return; return hsPlay(id, false); } hsGo(id, st.i + 1); st.tm = setTimeout(next, st.m.ms || HS_MS); };
  if (on && st.i >= st.m.steps.length - 1) hsGo(id, 0); else $$('#' + id + 'D button').forEach((x, k) => x.classList.toggle('run', on && k === st.i));
  if (on) st.tm = setTimeout(next, st.m.ms || HS_MS); }

/* ---- Campo de figuras: cada figura conserva su identidad entre pasos y viaja a su nuevo lugar ---- */
function hsUnits(F, sym, us, H, label, extra) { const [w0, h0, d] = HS_SYM[sym], n = us.length, sig = sym + '|' + n + '|' + H; let fresh = false;
  if (F.dataset.sig !== sig) { F.dataset.sig = sig; fresh = true; F.className = 'hsF';
    const unit = `<g class="u hid"><use class="b" href="#${F.id}y"/><g clip-path="url(#${F.id}c)"><rect class="f" width="${w0}" height="${h0}"/></g>${sym === 'pan' ? `<line class="mk" x1="0" x2="${w0}" y1="${h0 * (1 - META.vtr / 100)}" y2="${h0 * (1 - META.vtr / 100)}"/>` : ''}</g>`;
    F.innerHTML = `<svg viewBox="0 0 1000 ${H}" role="img"><defs><path id="${F.id}y" d="${d}" fill-rule="evenodd"/><clipPath id="${F.id}c"><path d="${d}" clip-rule="evenodd"/></clipPath></defs>${extra || ''}${unit.repeat(n)}</svg>`; }
  const svg = F.firstElementChild, gs = svg.querySelectorAll('.u'); svg.setAttribute('aria-label', label || '');
  const put = pre => us.forEach((u, i) => { const g = gs[i], k = u.cw * .84 / w0, x = u.x + u.cw * .08, y = u.y + (u.cw / w0 * h0) * .08;
    g.style.transitionDelay = pre || RM ? '0ms' : Math.min(i * 5, 520) + 'ms'; g.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(pre ? k * .35 : k * (u.big || 1)).toFixed(4)})`;
    if (pre) return; g.style.color = u.col || 'var(--ink)'; u.di != null ? g.setAttribute('data-i', u.di) : g.removeAttribute('data-i'); g.className.baseVal = 'u' + (u.off ? ' off' : '') + (u.hid ? ' hid' : '') + (u.gh ? ' gh' : '') + (u.clk ? ' clk' : '') + (u.mk ? ' mkd' : '') + (FOL && u.di === FOL.i ? ' fol' : '');
    const f = g.children[1].firstChild; f.style.transitionDelay = g.style.transitionDelay; f.style.transform = `scale(${u.frac != null ? Math.max(.04, Math.min(1, u.frac)).toFixed(3) : 1},${u.lvl != null ? Math.max(0, Math.min(1, u.lvl)).toFixed(3) : 1})`; });
  if (fresh && !RM) { put(true); requestAnimationFrame(() => requestAnimationFrame(() => F.dataset.sig === sig && put(false))); } else put(false); }
/* Rejilla que aprovecha el lienzo: prueba todas las columnas y se queda con la figura más grande que cabe */
function hsGrid(n, a, H, maxW) { let best = null; for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), cw = Math.min(1000 / c, H / r * a, maxW), fit = Math.abs(Math.log(c * a / r / (1000 / H))); if (!best || cw > best.cw + .01 || (cw > best.cw - .01 && fit < best.fit)) best = { c, r, cw, fit }; }
  const { c, r, cw } = best, ch = cw / a, x0 = (1000 - c * cw) / 2, y0 = (H - r * ch) / 2; return i => ({ x: x0 + (i % c) * cw, y: y0 + Math.floor(i / c) * ch, cw }); }
/* Grupos como columnas de figuras que suben desde una misma base, con su rótulo debajo */
function hsCols(cnts, a, H, maxW, LH) { const G = cnts.length, gap = .8, top = Math.max(...cnts), colsOf = R => cnts.reduce((t, k) => t + Math.max(1, Math.ceil(k / R)), 0) + (G - 1) * gap;
  /* Se prueba cada alto posible y se queda con la figura más grande que cabe a lo ancho y a lo alto */
  let best = null; for (let R = 1; R <= top; R++) { const cw = Math.min(maxW, 1000 / colsOf(R), (H - LH) / R * a); if (!best || cw > best.cw + .01) best = { R, cw }; }
  const { R, cw } = best, ch = cw / a, base = H - LH - Math.max(0, (H - LH - Math.min(R, top) * ch) / 2); let cx = (1000 - colsOf(R) * cw) / 2; const at = [], heads = [];
  cnts.forEach(k => { const gc = Math.max(1, Math.ceil(k / R)); heads.push({ x: cx + gc * cw / 2, y: base }); const g = []; for (let j = 0; j < k; j++) g.push({ x: cx + Math.floor(j / R) * cw, y: base - (j % R + 1) * ch, cw }); at.push(g); cx += (gc + gap) * cw; });
  return { at, heads }; }
const hsLab = (G, H, heads, html) => { G.innerHTML = heads.map((p, i) => `<span class="hsg" style="left:${(p.x / 10).toFixed(2)}%;top:${(p.y / H * 100).toFixed(2)}%">${html(i)}</span>`).join(''); };
/* Reparto entero que suma exacto (resto mayor) */
function hsSplit(vals, U) { const tot = vals.reduce((s, v) => s + v, 0) || 1, raw = vals.map(v => v / tot * U), out = raw.map(Math.floor); let left = U - out.reduce((s, v) => s + v, 0);
  raw.map((v, i) => [v - Math.floor(v), i]).sort((x, y) => y[0] - x[0]).forEach(x => { if (left > 0) { out[x[1]]++; left--; } }); return out; }

/* ---- Textos comunes ---- */
const hsX = x => x >= 100 ? fmt(x) : x >= 10 ? x.toFixed(1) : x.toFixed(2);
const hsPer = r => S.pt === 'y' ? String(YEAR) : S.pt === 'w' && r[0] >= 1 ? 'la semana ' + r[0] : rangeTxt(r);
const hsShare = p => p > 0 && p < 1 ? 'menos de 1' : p > 99 && p < 100 ? 'más de 99' : String(Math.round(p));
/* El escenario dice qué se mide; la selección y el periodo ya están en el titular y se repiten en la línea de fuente, para que la tarjeta se entienda sola al presentarla o descargarla */
const hsEy = what => what;
const hsCtx = () => { const r = range(), s = HX.sel; return [s && !s.all ? hsUp(s.n) : 'Toda la cuenta', S.pt === 'y' ? 'año ' + YEAR : S.pt === 'w' ? 'semana ' + r[0] : rangeTxt(r)].join(', '); };
const hsSrc = (n, extra) => `Fuente: BDD Samsung MX, corte ${DB.cut} · ${hsCtx()} · ${fmt(n)} ${n === 1 ? 'publicación' : 'publicaciones'}${extra ? ' · ' + extra : ''}`;
const hsUp = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---- Historia 1: el alcance contado en estadios ---- */
function hisA(cur, prv, r, pr, X9) { const sel = X9.sel, cut = X9.cut, gid = o => cut ? cut.id(o) : 0; const H = 520, id1 = 'h1', sumR = l => l.reduce((s, o) => s + o.reach, 0), R = sumR(cur), X = R / HS_CAP, Rp = prv ? sumR(prv) : 0, Xp = Rp / HS_CAP, per = hsPer(r);
  const mult = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].find(m => Math.max(X, Xp) / m <= 96) || 10000, U = Math.max(1, Math.ceil(X / mult - 1e-9)), frac = Math.min(1, X / mult - (U - 1));
  /* Cada figura pertenece a una red y a pauta u orgánico, en proporción a su alcance */
  const bk = {}; cur.forEach(o => { const k = (o.paid ? 1 : 0) + '|' + gid(o); (bk[k] || (bk[k] = { paid: o.paid ? 1 : 0, p: gid(o), v: 0 })).v += o.reach; });
  const netR = {}; (cut ? cut.ids : [0]).forEach(p => { netR[p] = sumR(cur.filter(o => gid(o) === p)); }); const B = Object.values(bk).filter(b => b.v > 0).sort((x, y) => y.paid - x.paid || netR[y.p] - netR[x.p]), cnt = hsSplit(B.map(b => b.v), U), who = [];
  B.forEach((b, i) => { for (let j = 0; j < cnt[i]; j++) who.push(b); });
  const Up = prv && Rp > 0 ? Math.max(1, Math.round(Xp / mult)) : 0, N = Math.max(U, Up), grid = hsGrid(U, 1.32, H, 96), gridN = hsGrid(N, 1.32, H, 96);
  const base = f => who.map((b, i) => ({ ...grid(i), ...f(b, i), frac: i === U - 1 ? frac : null })).concat(Array.from({ length: N - U }, (_, j) => ({ ...gridN(U + j), hid: 1 })));
  const lbl = `${fmt(R)} de alcance, ${hsX(X)} veces el aforo del Estadio Azteca`, steps = [], hero = hsHero(), slot = grid(0), units = (F, us) => { hsUnits(F, 'est', us, H, lbl, hero); hsHeroSet(F, H, 1, slot); };
  /* Escena 3D: los mismos estadios sobre un piso. El acomodo se calcula con celdas más chatas porque el piso se ve en perspectiva */
  const A3 = 1.9, g3d = hsGrid(U, A3, H, 96), g3N = hsGrid(N, A3, H, 96), W3 = us => h3W(us, A3, H, 2.5, 1.95), fr = i => i === U - 1 ? frac : 1;
  const base3 = f => W3(who.map((b, i) => ({ ...g3d(i), ...f(b, i), f: fr(i) })).concat(Array.from({ length: N - U }, (_, j) => ({ ...g3N(U + j), hid: 1 })))), solo = lit => () => ({ cam: 'hero', us: W3(Array.from({ length: N }, (_, i) => ({ ...(i < U ? g3d(i) : g3N(i)), hid: i > 0, f: i ? 1 : lit }))) });
  const key = `1 estadio = ${fmt(HS_CAP)} lugares, el aforo del Estadio Azteca antes de su remodelación${mult > 1 ? ` · Cada figura = ${fmt(mult)} estadios` : ''}`, src = hsSrc(cur.length, 'El alcance se suma por publicación: una misma persona puede contarse más de una vez');
  const hid = () => who.map((b, i) => ({ ...grid(i), hid: 1 })).concat(Array.from({ length: N - U }, (_, j) => ({ ...gridN(U + j), hid: 1 })));
  steps.push({ t: 'Un estadio', num: fmt(HS_CAP), unit: 'lugares tiene el Estadio Azteca', say: `Para dimensionar el alcance ${sel.de}, la medida es esta: un Estadio Azteca lleno, sección por sección.`,
    g3: solo(1), draw: (F, G) => { G.innerHTML = ''; hsUnits(F, 'est', hid(), H, lbl, hero); hsHeroSet(F, H, 1); } });
  if (X < 1) { steps.push({ t: 'El total', num: String(Math.round(X * 100)), unit: '% de un Estadio Azteca', say: !R ? `En ${per} no hay alcance registrado con esta selección.` : `En ${per} el alcance ${sel.de} fue de ${fmt(R)}. Llenaría ${Math.round(X * 100)}% de un Estadio Azteca.`,
    g3: solo(R ? Math.max(X, .0101) : 0), draw: (F, G) => { G.innerHTML = ''; hsUnits(F, 'est', hid(), H, lbl, hero); hsHeroSet(F, H, R ? Math.max(X, .0101) : 0); } }); return { ey: hsEy('Alcance', r), start: 1, steps, key: key.split(' · ')[0], src, g3: { kind: 'est', sig: 'u1', n: 1, pi: -1, label: lbl } }; }
  steps.push({ t: 'El total', num: X >= 1 ? hsX(X) : String(Math.round(X * 100)), unit: X >= 1 ? 'veces se llena el Estadio Azteca' : '% de un Estadio Azteca',
    say: !R ? `En ${per} no hay alcance registrado con esta selección.` : `En ${per} el alcance ${sel.de} fue de ${fmt(R)}. ${X >= 1 ? `Llenaría el Estadio Azteca ${hsX(X)} veces` : `Llenaría ${Math.round(X * 100)}% de un Estadio Azteca`}.`,
    g3: () => ({ cam: 'all', us: base3(() => ({})) }), draw: (F, G) => { G.innerHTML = ''; units(F, base(() => ({}))); } });
  const Ro = sumR(cur.filter(o => !o.paid)), Rpa = R - Ro;
  if (S.pauta === 'all' && Ro > 0 && Rpa > 0) steps.push({ t: 'Pauta y orgánico', num: hsX(Ro / HS_CAP), unit: 'estadios llenó el contenido orgánico',
    say: `La pauta llenó ${hsX(Rpa / HS_CAP)}. El contenido orgánico, ${hsX(Ro / HS_CAP)}: ${hsShare(Ro / R * 100)}% del alcance.${!who.some(b => !b.paid) ? ' En esta escala no llega a una figura: la lupa lo acerca.' : !who.some(b => b.paid) ? ' En esta escala la pauta no llega a una figura.' : ''}`,
    g3: () => ({ cam: 'all', us: base3(b => ({ col: b.paid ? 'var(--mark)' : 'var(--accent)' })), g: G => { G.innerHTML = who.some(b => !b.paid) ? '' : hsLens(id1 + 'F', Ro / HS_CAP, 'orgánico'); } }),
    draw: (F, G) => { G.innerHTML = who.some(b => !b.paid) ? '' : hsLens(F.id, Ro / HS_CAP, 'orgánico'); units(F, base(b => ({ col: b.paid ? 'var(--mark)' : 'var(--accent)' }))); } });
  const nets = (cut ? cut.ids : []).map(p => ({ p, name: cut.name(p), v: netR[p], u: who.filter(b => b.p === p).length })).filter(x => x.v > 0).sort((x, y) => y.v - x.v);
  if (nets.length > 1) { const shown = nets.filter(x => x.u > 0), tiny = nets.filter(x => !x.u), L = hsCols(shown.map(x => x.u), 1.32, H, 74, 64), L3 = hsCols(shown.map(x => x.u), A3, H, 74, 40), t = nets[0];
    steps.push({ t: 'Por ' + cut.one, num: hsX(t.v / HS_CAP), unit: `estadios llenó ${t.name}`,
      say: `${t.name} llenó ${hsX(t.v / HS_CAP)} de los ${hsX(X)}: ${hsShare(t.v / R * 100)}% del alcance.${nets[1] && nets[1].u ? ` Le sigue ${nets[1].name} con ${hsX(nets[1].v / HS_CAP)}.` : ''}${tiny.length ? ` ${tiny.map(x => x.name).join(', ').replace(/, ([^,]*)$/, ' y $1')} no ${tiny.length === 1 ? 'llega' : 'llegan'} a una figura.` : ''}`,
      g3: () => { const seen = {}; return { cam: 'all', us: W3(who.map((b, i) => { const gi = shown.findIndex(x => x.p === b.p), j = seen[gi] = (seen[gi] || 0) + 1; return { ...L3.at[gi][j - 1], col: cut.col(b.p), f: fr(i) }; }).concat(Array.from({ length: N - U }, (_, j) => ({ ...g3N(U + j), hid: 1 })))), heads: h3Heads(L3, A3, H, 2.5, 1.95, i => `${cut.hd(shown[i].p)}<b>${hsX(shown[i].v / HS_CAP)}</b>`) }; },
      draw: (F, G) => { const seen = {}; units(F, who.map((b, i) => { const gi = shown.findIndex(x => x.p === b.p), j = seen[gi] = (seen[gi] || 0) + 1; return { ...L.at[gi][j - 1], col: cut.col(b.p), frac: i === U - 1 ? frac : null }; }).concat(Array.from({ length: N - U }, (_, j) => ({ ...gridN(U + j), hid: 1 }))));
        hsLab(G, H, L.heads, i => `${cut.hd(shown[i].p)}<b>${hsX(shown[i].v / HS_CAP)}</b>`); } }); }
  if (Up) { const d = X - Xp, pt = hsPer(pr), more = d >= 0;
    steps.push({ t: 'Contra ' + (S.pt === 'w' ? 'la semana anterior' : 'el mes anterior'), num: (more ? '+' : '−') + hsX(Math.abs(d)), unit: `estadios ${more ? 'más' : 'menos'} que en ${pt}`,
      say: `En ${pt} fueron ${hsX(Xp)}; en ${per}, ${hsX(X)}. Son ${hsX(Math.abs(d))} estadios ${more ? 'más' : 'menos'}.`,
      g3: () => ({ cam: 'all', us: W3(Array.from({ length: N }, (_, i) => ({ ...g3N(i), col: i < Math.min(U, Up) ? 'var(--ink2)' : 'var(--accent)', off: i >= U, f: i === U - 1 && U > Up ? frac : 1 }))) }),
      draw: (F, G) => { G.innerHTML = ''; units(F, Array.from({ length: N }, (_, i) => ({ ...gridN(i), col: i < Math.min(U, Up) ? 'var(--ink)' : 'var(--accent)', off: i >= U, frac: i === U - 1 && U > Up ? frac : null }))); } }); }
  const top = cur.slice().sort((x, y) => y.reach - x.reach)[0];
  if (cur.length > 1 && top && top.reach > 0) { const k = Math.max(1, Math.round(top.reach / HS_CAP / mult));
    steps.push({ t: 'La pieza más grande', num: hsX(top.reach / HS_CAP), unit: 'estadios llenó una sola publicación',
      say: `La publicación con más alcance llenó ${hsX(top.reach / HS_CAP)} ella sola: ${PL[top.p]}, ${FM[top.f]} del ${top.d}${top.paid ? ', con pauta' : ''}.`, act: ['Ver la pieza', el => openPost(top, el)],
      g3: () => ({ cam: 'all', us: base3((b, i) => (i < k ? { col: 'var(--accent)' } : { off: 1 })) }), draw: (F, G) => { G.innerHTML = ''; units(F, base((b, i) => ({ col: i < k ? 'var(--accent)' : 'var(--dim)' }))); } }); }
  return { ey: hsEy('Alcance', r), start: 1, steps, key, src, g3: { kind: 'est', sig: N + '|' + U, n: N, pi: frac < 1 ? U - 1 : -1, label: lbl } }; }

/* ---- Historia 2: cada pantalla es una pieza, contra su meta. Sirve para el VTR (videos de 0 a 30 s) y para el ER básico (feed de Instagram) ---- */
const HSM = { vtr: { nm: 'VTR', is: isVid, v: o => o.vtr, max: 100, meta: () => META.vtr, avg: l => vtrOf(l).v, one: 'video de 0 a 30 s', many: 'videos de 0 a 30 s', la: 'los videos de 0 a 30 segundos', t0: 'Los videos', t1: 'Cuánto se vieron', fill: 'Cada pantalla se llena hasta su VTR.', each: ['un video', 'videos'], ey: 'VTR · videos de 0 a 30 s', hi: 'el video más alto', un: ['Publicado', 'Publicados'], src: 'La meta de Data es el VTR promedio de los videos de 0 a 30 s; las Stories no cuentan', o: 'o' },
  er: { nm: 'ER básico', is: isFeed, v: o => o.er, max: 10, meta: () => META.er, avg: l => erOf(l).v, one: 'pieza de feed', many: 'piezas de feed', la: 'las piezas de feed de Instagram', t0: 'Las piezas', t1: 'Cuánto conectaron', fill: 'Una pantalla llena equivale a 10% de ER básico.', each: ['una pieza', 'piezas'], ey: 'ER básico · feed de Instagram', hi: 'la pieza más alta', un: ['Publicada', 'Publicadas'], src: 'La meta de Data es el ER básico promedio del feed de Instagram; las Stories no cuentan', o: 'a' } };
function hisB(cur, r, X9, k9) { const Q = HSM[k9], MT = Q.meta(), V = Q.v, LV = q => Math.max(0, Math.min(1, q / Q.max)), sel = X9.sel, H = 520, per = hsPer(r), vids = cur.filter(Q.is).sort((x, y) => V(y) - V(x)), n = vids.length, av = Q.avg(cur), okN = vids.filter(o => V(o) >= MT).length, cut = hsCut(vids);
  const src = hsSrc(n, Q.src);
  if (!n) return { ey: hsEy(Q.ey, r), key: '', src, steps: [{ t: 'Sin piezas', num: '0', unit: Q.many, say: `En ${per} no hay ${Q.many} con esta selección.`, draw: (F, G) => { G.innerHTML = ''; F.dataset.sig = ''; F.innerHTML = ''; } }] };
  const mult = [1, 2, 5, 10, 20, 50].find(m => n / m <= 200) || 50, one = mult === 1, U = Math.max(1, Math.round(n / mult));
  /* Con muchos videos cada pantalla junta varios de la misma red y del mismo lado de la meta, y se llena hasta su promedio */
  const who = one ? vids.map(o => ({ o, di: o.i, p: cut ? cut.id(o) : 0, ok: V(o) >= MT, lvl: LV(V(o)) })) : (() => { const B = [], a = []; [1, 0].forEach(ok => (cut ? cut.ids : [0]).forEach(p => { const l = vids.filter(o => (!cut || cut.id(o) === p) && (V(o) >= MT) === !!ok); l.length && B.push({ p, ok: !!ok, l, v: l.length }); }));
    const cnt = hsSplit(B.map(b => b.v), U); B.forEach((b, i) => { for (let j = 0; j < cnt[i]; j++) { const sl = b.l.slice(Math.floor(j * b.v / cnt[i]), Math.max(Math.floor(j * b.v / cnt[i]) + 1, Math.floor((j + 1) * b.v / cnt[i]))); a.push({ p: b.p, ok: b.ok, lvl: LV(mean(sl.map(V))) }); } }); return a.sort((x, y) => y.lvl - x.lvl); })();
  const grid = hsGrid(U, .66, H, 60), base = f => who.map((b, i) => ({ ...grid(i), clk: one, di: b.di, lvl: b.lvl, ...f(b, i) })), lbl = `${n} ${n === 1 ? Q.one : Q.many}, ${okN} llegan a ${MT}% de ${Q.nm}`, steps = [];
  const wire = F => { if (!one || F._w) return; F._w = 1; const hit = e => { const g = e.target.closest && e.target.closest('.u'); return g && F._who ? F._who[[...g.parentNode.querySelectorAll('.u')].indexOf(g)] : null; };
    F.addEventListener('click', e => { const b = hit(e); if (b && b.o) { untip(); openPost(b.o, F); } });
    F.addEventListener('pointerover', e => { const b = hit(e); if (!b || !b.o) return untip(); const c = e.target.closest('.u').getBoundingClientRect(); tip(`<b>${Q.nm} ${pct(V(b.o))}</b><small>${PL[b.o.p]} · ${FM[b.o.f]} · ${b.o.d}</small>`, c.left + c.width / 2, c.top); });
    F.addEventListener('pointerleave', untip); };
  const draw = (us, lab) => (F, G) => { F._who = one ? who : null; hsUnits(F, 'pan', us, H, lbl); lab ? lab(G) : G.innerHTML = ''; wire(F); };
  /* Escena 3D: cada video es un Galaxy acostado; su pantalla se llena hasta su VTR y los que pasan la meta se levantan */
  const P3W = us => h3W(us, .66, H, 1.02, 1.88), flag = () => { const i = one && FOL ? who.findIndex(b => b.di === FOL.i) : -1; return i < 0 ? [] : [{ i, html: '<span class="hsfl fo"><i>★</i><b>La pieza que sigues</b></span>' }]; };
  const base3 = (f, more) => () => ({ us: P3W(who.map((b, i) => ({ ...grid(i), lvl: b.lvl, fol: one && FOL && b.di === FOL.i, ...f(b, i) }))), flags: flag(), ...(more || {}) });
  const g3 = { kind: 'pan', sig: k9 + U + '|' + (one ? 1 : 0), n: U, meta: MT / Q.max, clk: one, label: lbl, onPick: i => { const b = who[i]; if (b && b.o) { untip(); openPost(b.o, $('#hsF')); } }, onHover: (i, pt) => { const b = i == null ? null : who[i]; if (!b || !b.o || !pt) return untip(); tip(`<b>${Q.nm} ${pct(V(b.o))}</b><small>${PL[b.o.p]} · ${FM[b.o.f]} · ${b.o.d}</small>`, pt.x, pt.y); } };
  const tone = b => ({ col: b.ok ? 'var(--accent)' : 'var(--mark)', mk: 1 });
  steps.push({ t: Q.t0, num: fmt(n), unit: n === 1 ? Q.one : Q.many, say: `En ${per} se ${n === 1 ? 'publicó' : 'publicaron'} ${fmt(n)} ${n === 1 ? Q.one : Q.many}${sel.all ? '' : ' ' + sel.de}. Cada pantalla es ${one ? 'un' + (Q.o === 'a' ? 'a' : 'o') : mult + ' ' + Q.each[1]}.`, g3: base3(() => ({ lvl: 0 })), draw: draw(base(() => ({ lvl: 0 }))) });
  steps.push({ t: Q.t1, num: av.toFixed(2), unit: `% de ${Q.nm} promedio · meta ${MT}%`, say: `${Q.fill} ${n === 1 ? 'Llegó a' : 'En promedio,'} ${pct(av)}: ${Math.abs(av - MT).toFixed(2)} puntos ${av >= MT ? 'arriba' : 'debajo'} de la meta de ${MT}%.`, g3: base3(() => ({})), draw: draw(base(() => ({}))) });
  steps.push({ t: `La meta de ${MT}%`, num: fmt(okN), unit: `de ${fmt(n)} pasan la meta de ${MT}%`, say: `La raya en cada pantalla es la meta. ${fmt(okN)} de ${fmt(n)} ${okN === 1 ? 'la pasa' : 'la pasan'}${n - okN ? ` y ${fmt(n - okN)} ${n - okN === 1 ? 'queda' : 'quedan'} debajo` : ''}.`, g3: base3(b => ({ mk: 1, off: !b.ok, lift: b.ok ? .42 : 0 })), draw: draw(base(tone)) });
  const nets = (cut ? cut.ids : []).map(p => { const l = vids.filter(o => cut.id(o) === p); return { p, name: cut.name(p), n: l.length, ok: l.filter(o => V(o) >= MT).length, u: who.filter(b => b.p === p).length }; }).filter(x => x.u > 0).sort((x, y) => y.n - x.n);
  if (nets.length > 1) { const L = hsCols(nets.map(x => x.u), .66, H, 50, 64), L3 = hsCols(nets.map(x => x.u), .66, H, 50, 40), rk = nets.filter(x => x.p !== -1).sort((x, y) => y.ok / y.n - x.ok / x.n || y.n - x.n), best = rk.find(x => x.n >= 3 && x.ok) || rk[0] || nets[0];
    steps.push({ t: 'Por ' + cut.one, num: fmt(best.ok), unit: `de ${fmt(best.n)} de ${best.name} pasan la meta`, say: !best.ok ? `Vista por ${cut.one}, ninguna selección pasa la meta de ${MT}%.`.replace('ninguna selección', cut.f ? 'ninguna' : 'ninguno') : `${best.name} es ${cut.el} donde pasa la meta la mayor proporción de ${Q.many}: ${fmt(best.ok)} de ${fmt(best.n)}.`,
      g3: () => { const seen = {}; return { us: P3W(who.map(b => { const gi = nets.findIndex(x => x.p === b.p), j = seen[gi] = (seen[gi] || 0) + 1; return { ...L3.at[gi][j - 1], lvl: b.lvl, mk: 1, off: !b.ok, fol: one && FOL && b.di === FOL.i }; })), flags: flag(), heads: h3Heads(L3, .66, H, 1.02, 1.88, i => `${cut.hd(nets[i].p)}<b>${fmt(nets[i].ok)} de ${fmt(nets[i].n)}</b>`) }; },
      draw: (F, G) => { const seen = {}, ord = who.map(b => { const gi = nets.findIndex(x => x.p === b.p), j = seen[gi] = (seen[gi] || 0) + 1; return { ...L.at[gi][j - 1], clk: one, di: b.di, lvl: b.lvl, ...tone(b) }; });
        F._who = one ? who : null; hsUnits(F, 'pan', ord, H, lbl); hsLab(G, H, L.heads, i => `${cut.hd(nets[i].p)}<b>${fmt(nets[i].ok)} de ${fmt(nets[i].n)}</b>`); wire(F); } }); }
  const sane = vids.filter(o => V(o) <= 100), hi = sane[0], lo = sane[sane.length - 1];
  if (one && hi && lo && hi !== lo) steps.push({ t: 'Los extremos', num: V(hi).toFixed(2), unit: `% de ${Q.nm}, ${Q.hi}`, say: `L${Q.o === 'a' ? 'a' : ''} más alt${Q.o} llegó a ${pct(V(hi))}: ${PL[hi.p]}, ${FM[hi.f]} del ${hi.d}${hsCamp(hi)}. L${Q.o === 'a' ? 'a' : ''} más baj${Q.o} quedó en ${pct(V(lo))}: ${PL[lo.p]}, ${FM[lo.f]} del ${lo.d}${hsCamp(lo)}.`.replace(/^L más/, 'El más').replace('. L más', '. El más'), act: ['Ver ' + Q.hi, el => openPost(hi, el)],
    g3: base3(b => { const x = b.o === hi || b.o === lo; return { mk: 1, col: b.o === lo ? 'var(--ink2)' : 'var(--accent)', off: !x, lift: x ? 1.5 : 0, tilt: x ? .72 : 0, big: x ? 1.9 : 1 }; }, { tall: 1 }),
    draw: draw(base(b => ({ mk: 1, col: b.o === hi ? 'var(--accent)' : b.o === lo ? 'var(--ink)' : 'var(--mark)', off: b.o !== hi && b.o !== lo, big: b.o === hi || b.o === lo ? 1.16 : 1 }))) });
  return { ey: hsEy(Q.ey, r), g3, steps, start: 1, key: `Cada pantalla = ${one ? '1 ' + Q.one : mult + ' ' + Q.many}${k9 === 'er' ? ' · Pantalla llena = 10% de ER básico' : ', llena hasta su VTR' + (one ? '' : ' promedio')} · La raya es la meta de ${MT}%${one ? ' · Toca una pantalla para ver la pieza' : ''}`, src }; }

/* ---- Historia 3: pauta y orgánico en áreas proporcionales ---- */
function hisC(cur, r, X9, md) { const sel = X9.sel, W = md === 'peso', inS = W ? new Set(cur) : null; if (W) cur = X9.uni; const isA = o => W ? inS.has(o) : !!o.paid, nA = W ? sel.short : 'Con pauta', nB = W ? 'El resto de la cuenta' : 'Orgánico', per = hsPer(r), n = cur.length, paid = cur.filter(isA), sum = (l, k) => l.reduce((s, o) => s + (o[k] || 0), 0);
  const M = [['publicaciones', paid.length, n, 'de las publicaciones'], ['interacciones', sum(paid, 'basic'), sum(cur, 'basic'), 'de las interacciones básicas'], ['alcance', sum(paid, 'reach'), sum(cur, 'reach'), 'del alcance']].map(m => ({ k: m[0], sh: m[2] ? m[1] / m[2] : 0, lab: m[3] }));
  const numOf = sh => { const p = sh * 100; return p > 0 && p < .1 ? 'menos de 0.1' : p > 99.9 && p < 100 ? 'más de 99.9' : p > 0 && p < 10 || p > 90 && p < 100 ? p.toFixed(1) : String(Math.round(p)); }, pc = numOf;
  const paint = (on, org) => (F, G) => { G.innerHTML = ''; if (F.dataset.sig !== 'sq') { F.dataset.sig = 'sq'; F.className = 'hsF hq3'; F.innerHTML = M.map(m => `<figure class="hq"><div class="hqS"><i></i></div><figcaption><b></b><span></span></figcaption></figure>`).join(''); }
    F.classList.toggle('org', !!org); [...F.children].forEach((f, i) => { const m = M[i], show = i <= on; f.classList.toggle('on', show); f.firstChild.firstChild.style.transform = `scale(${show ? Math.sqrt(m.sh).toFixed(4) : 0})`; f.lastChild.firstChild.textContent = pc(org ? 1 - m.sh : m.sh) + '%'; f.lastChild.lastChild.textContent = W ? `${m.lab} ${org ? 'son del resto' : 'son ' + sel.de}` : `${m.lab} ${org ? 'es orgánico' : 'lleva pauta'}`.replace('alcance lleva', 'alcance viene de').replace('básicas lleva pauta', 'básicas vienen de pauta').replace('básicas es orgánico', 'básicas son orgánicas').replace('publicaciones lleva pauta', 'publicaciones llevan pauta').replace('publicaciones es orgánico', 'publicaciones son orgánicas'); }); };
  const src = hsSrc(n, 'Interacciones básicas tal como vienen en la base');
  /* Escena 3D: una ciudad. Cada publicación es un edificio en su lote, todos del mismo tamaño de planta; de un lado las que llevan pauta y del otro las orgánicas.
     Primero todos miden lo mismo (se compara cuántas son); después cada uno sube hasta sus interacciones básicas o su alcance. Las más altas quedan al fondo para no tapar */
  const mult = [1, 2, 5, 10, 20, 50].find(m => n / m <= 170) || 50, one = mult === 1, HM = 5, mk = l => { const q = l.slice().sort((x, y) => (y.basic || 0) - (x.basic || 0)), out = []; for (let i = 0; i < q.length; i += mult) { const sl = q.slice(i, i + mult); out.push({ o: one ? sl[0] : null, reach: sum(sl, 'reach'), basic: sum(sl, 'basic') }); } return out; };
  const DS = [paid, cur.filter(o => !isA(o))].map((l, d) => ({ d, bs: mk(l) })).filter(x => x.bs.length), GAP = 1.5;
  let RW = 1, bestF = 1e9; for (let q = 1; q <= 14; q++) { const w = DS.reduce((t, x) => t + Math.ceil(x.bs.length / q), 0) + (DS.length - 1) * GAP, f = Math.abs(Math.log(w / q / 2.3)); if (f < bestF) { bestF = f; RW = q; } }
  const TW = DS.reduce((t, x) => t + Math.ceil(x.bs.length / RW), 0) + (DS.length - 1) * GAP, city = []; let xo = -TW / 2;
  DS.forEach(x => { const cols = Math.ceil(x.bs.length / RW), rows = Math.ceil(x.bs.length / cols); x.cx = xo + cols / 2; x.w = cols; x.rows = rows; x.bs.forEach((bq, j) => city.push({ ...bq, d: x.d, x: xo + (j % cols) + .5, z: Math.floor(j / cols) - (RW - 1) / 2 })); xo += cols + GAP; });
  const mxR = Math.max(1, ...city.map(q => q.reach)), mxB = Math.max(1, ...city.map(q => q.basic)), tone = d => d ? 'var(--ink3)' : 'var(--accent)', pads = DS.map(x => ({ x: x.cx, z: 0, w: x.w, d: RW }));
  const hd = f => DS.map(x => ({ x: x.cx, z: RW / 2 + .32, html: `<span class="hsg3"><b>${esc(x.d ? nB : nA)}</b><small>${f(x.d)}</small></span>` })), shOf = (d, k) => pc(d ? 1 - M[k].sh : M[k].sh) + '%';
  const folF = () => { const i = one && FOL ? city.findIndex(q => q.o === FOL) : -1; return i < 0 ? [] : [{ i, html: '<span class="hsfl fo"><i>★</i><b>La pieza que sigues</b></span>' }]; };
  /* La más alta de cada paso lleva su nombre */
  const topF = k => { if (!one) return []; let i = 0; city.forEach((q, j) => { if (q[k] > city[i][k]) i = j; }); const o = city[i].o; return FOL === o ? [] : [{ i, html: `<span class="hsfl on"><i>1</i><b>${PL[o.p]} · ${FM[o.f]} · ${o.d}</b><small>${hsSh(o[k] || 0)}</small></span>` }]; };
  const c3 = (hOf, more) => () => ({ us: city.map(q => ({ x: q.x, z: q.z, d: q.d, h: hOf(q), col: tone(q.d), fol: one && FOL && q.o === FOL })), pads, ...more, flags: folF().concat((more && more.flags) || []) });
  const g3 = { kind: 'city', sig: (W ? 'w' : 'p') + city.length + '|' + DS.map(x => x.d + ':' + x.bs.length).join(','), n: city.length, clk: one, label: `${nA}: ${fmt(paid.length)} publicaciones. ${nB}: ${fmt(n - paid.length)}`,
    onPick: i => { const q = city[i]; if (q && q.o) { untip(); openPost(q.o, $('#hsF')); } }, onHover: (i, pt) => { const q = i == null ? null : city[i]; if (!q || !q.o || !pt) return untip(); tip(`<b>${fmt(q.o.basic || 0)} interacciones básicas</b><small>Alcance ${fmt(q.o.reach)} · ${PL[q.o.p]} · ${FM[q.o.f]} · ${q.o.d}${q.o.paid ? ' · con pauta' : ''}</small>`, pt.x, pt.y); } };
  const key = `Cada edificio = ${one ? '1 publicación' : mult + ' publicaciones'} · Su altura son sus interacciones básicas o su alcance, según el paso · De color ${W ? 'las ' + sel.de : 'las que llevan pauta'}, en lila claro ${W ? 'el resto de la cuenta' : 'las orgánicas'}${one ? ' · Toca un edificio para ver la pieza' : ''}`;
  if (W) { const av = (l, k) => l.length ? hsSum(l, k) / l.length : 0, rest = cur.filter(o => !isA(o)), a = av(paid, 'basic'), b = av(rest, 'basic'), q = b ? a / b : 0, acc = S.pauta !== 'all' && !sel.pa ? (S.pauta === 'org' ? ' orgánicas' : ' con pauta') : '';
    return { ey: hsEy('Peso en la cuenta', r), key, src: hsSrc(n, `Toda la cuenta en ese periodo, para comparar`), g3, start: 1, steps: [
      { t: 'Publicaciones', num: numOf(M[0].sh), unit: `% de las publicaciones${acc} de la cuenta`, say: `En ${per} la cuenta tuvo ${fmt(n)} publicaciones${acc}. ${fmt(paid.length)} ${paid.length === 1 ? 'es' : 'son'} ${sel.de}: ${pc(M[0].sh)}%.`, g3: c3(() => .16, { heads: hd(d => `${fmt(d ? n - paid.length : paid.length)} publicaciones · ${shOf(d, 0)}`), el: 52, az: 18 }), draw: paint(0) },
      { t: 'Interacciones', num: numOf(M[1].sh), unit: '% de las interacciones básicas de la cuenta', say: `Con ${pc(M[0].sh)}% de las publicaciones, ${sel.n} ${sel.pl ? 'juntaron' : 'juntó'} ${pc(M[1].sh)}% de las interacciones básicas de la cuenta.`, g3: c3(q => q.basic / mxB * HM, { heads: hd(d => shOf(d, 1) + ' de las interacciones'), el: 15, az: 34, flags: topF('basic') }), draw: paint(1) },
      { t: 'Alcance', num: numOf(M[2].sh), unit: '% del alcance de la cuenta', say: `Y ${pc(M[2].sh)}% del alcance. Ahora la altura es el alcance de cada publicación.`, g3: c3(q => q.reach / mxR * HM, { heads: hd(d => shOf(d, 2) + ' del alcance'), el: 15, az: 34, flags: topF('reach') }), draw: paint(2) },
      { t: 'Por publicación', num: hsSh(a), unit: 'interacciones básicas por publicación', say: `En promedio, cada publicación ${sel.de} hizo ${fmt(a)} interacciones básicas. En el resto de la cuenta, ${fmt(b)}${q >= 1.15 ? `: son ${q >= 10 ? 'más de 10' : q.toFixed(1)} veces más` : q && q <= .87 ? `: es ${Math.round((1 - q) * 100)}% menos` : ', casi lo mismo'}.`.replace(/son ([\d.]+) veces más/, (z, k) => k + ' veces esa cifra').replace('son más de 10 veces más', 'más de 10 veces esa cifra'), g3: () => { const g = c3(q => q.basic / mxB * HM, { heads: hd(d => hsSh(d ? b : a) + ' por publicación'), el: 26, az: 34, focus: 1 })(); g.us.forEach(u => { if (u.d) u.off = 1; }); return g; }, draw: paint(1) }] }; }
  if (S.pauta !== 'all' || !paid.length || paid.length === n) return { ey: hsEy('Pauta y orgánico', r), key, src, g3, steps: [{ t: 'Sin comparación', num: pc(M[0].sh), unit: '% de las publicaciones con pauta',
    say: S.pauta !== 'all' ? 'Esta historia compara pauta y orgánico. Pon «Todo» en el centro de control para verla completa.' : !paid.length ? `En ${per} ninguna publicación de esta selección llevó pauta.` : `En ${per} todas las publicaciones de esta selección llevaron pauta.`, g3: c3(q => q.basic / mxB * HM, { heads: hd(d => fmt(d ? n - paid.length : paid.length) + ' publicaciones'), el: 27, az: 22 }), draw: paint(2) }] };
  return { ey: hsEy('Pauta y orgánico', r), key, src, g3, start: 1, steps: [
    { t: 'Publicaciones', num: numOf(M[0].sh), unit: '% de las publicaciones llevan pauta', say: `En ${per}, ${fmt(paid.length)} de ${fmt(n)} publicaciones${sel.all ? '' : ' ' + sel.de} llevaron pauta: ${pc(M[0].sh)}%. Cada lote es ${one ? 'una publicación' : mult + ' publicaciones'}.`, g3: c3(() => .16, { heads: hd(d => `${fmt(d ? n - paid.length : paid.length)} publicaciones · ${shOf(d, 0)}`), el: 52, az: 18 }), draw: paint(0) },
    { t: 'Interacciones', num: numOf(M[1].sh), unit: '% de las interacciones básicas vienen de pauta', say: `Esas ${fmt(paid.length)} publicaciones hicieron ${pc(M[1].sh)}% de las interacciones básicas. Cada edificio sube hasta las interacciones básicas de su publicación.`, g3: c3(q => q.basic / mxB * HM, { heads: hd(d => shOf(d, 1) + ' de las interacciones'), el: 15, az: 34, flags: topF('basic') }), draw: paint(1) },
    { t: 'Alcance', num: numOf(M[2].sh), unit: '% del alcance viene de pauta', say: `Y ${pc(M[2].sh)}% del alcance. Ahora la altura es el alcance de cada publicación.`, g3: c3(q => q.reach / mxR * HM, { heads: hd(d => shOf(d, 2) + ' del alcance'), el: 15, az: 34, flags: topF('reach') }), draw: paint(2) },
    { t: 'Lo orgánico', num: numOf(1 - M[0].sh), unit: '% de las publicaciones son orgánicas', say: `El contenido orgánico es ${pc(1 - M[0].sh)}% de las publicaciones, ${pc(1 - M[1].sh)}% de las interacciones básicas y ${pc(1 - M[2].sh)}% del alcance.`, g3: () => { const g = c3(q => q.basic / mxB * HM, { heads: hd(d => shOf(d, 1) + ' de las interacciones').filter((_, k) => DS[k].d), el: 26, az: 34, focus: 2 })(); g.us.forEach(u => { if (!u.d) u.off = 1; }); return g; }, draw: paint(2, 1) }] }; }

/* «86 mil interacciones básicas», «1.2 millones de interacciones básicas» */
const hsIb = u => (u ? u + (/millones$/.test(u) ? ' de ' : ' ') : '') + 'interacciones básicas';
/* Lupa: cuando una parte es demasiado chica para la unidad, se acerca con su propia escala, rotulada */
function hsLens(id, X, what) { const lm = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(m => X / m <= 12) || 1000, k = Math.max(1, Math.ceil(X / lm - 1e-9)), fr = Math.max(.05, X / lm - (k - 1)), [w0, h0, d] = HS_SYM.est, cols = Math.ceil(Math.sqrt(k * 1.3)), rows = Math.ceil(k / cols);
  return `<span class="hslu"><svg viewBox="0 0 ${cols * 46 - 6} ${rows * 36 - 6}" style="max-width:${cols * 46 - 6}px"><defs><clipPath id="${id}lz"><rect width="${(w0 * fr).toFixed(1)}" height="${h0}"/></clipPath></defs>${Array.from({ length: k }, (_, i) => `<g transform="translate(${(i % cols) * 46},${Math.floor(i / cols) * 36})"><path d="${d}" fill-rule="evenodd" class="lb"/><path d="${d}" fill-rule="evenodd" class="lf"${i === k - 1 && fr < 1 ? ` clip-path="url(#${id}lz)"` : ''}/></g>`).join('')}</svg><b>${hsX(X)} ${X === 1 ? 'estadio' : 'estadios'}</b><small>Lupa · ${what} · cada figura = ${lm === 1 ? '1 estadio' : fmt(lm) + ' estadios'}</small></span>`; }

/* ---- Tiempo: el periodo partido en días o en semanas, según lo que se esté viendo ---- */
function hsBk(r) { const z = q => String(q).padStart(2, '0'), M = r.ms && r.ms.length === 1 ? r.ms[0] : 0, inP = o => inR(o, r);
  let B; const days = ds => { const keys = ds.map(d => z(d.getDate()) + '/' + z(d.getMonth() + 1)), mid = (r[0] + r[1]) / 2;
    return { n: ds.length, u: 'día', us: 'días', of: o => { const i = keys.indexOf(o.d); return i >= 0 ? i : o.w <= mid ? 0 : ds.length - 1; }, short: i => ds[i].getDate() + ' ' + MES[ds[i].getMonth() + 1].slice(0, 3), long: i => `el ${ds[i].getDate()} de ${MES[ds[i].getMonth() + 1]}` }; };
  if (S.pt === 'w') B = days([0, 1, 2, 3, 4, 5, 6].map(k => wkDay(r[0], k)));
  else if (S.pt === 'm' && M) { const y = r[1] < 1 ? YEAR - 1 : YEAR; B = days(moDays(M, y)); }
  else B = { n: r[1] - r[0] + 1, u: 'semana', us: 'semanas', of: o => o.w - r[0], short: i => wkTxt(r[0] + i), long: i => r[0] + i >= 1 ? `la semana ${r[0] + i} (${wkDates(r[0] + i)})` : 'la semana ' + wkTxt(r[0] + i).slice(1) };
  /* Lo que queda después del corte de la base no es silencio: todavía no existe */
  let last = 1; P.forEach(o => { if (inP(o)) last = Math.max(last, Math.min(B.n - 1, B.of(o))); }); B.n = Math.max(2, last + 1); B.at = o => Math.max(0, Math.min(B.n - 1, B.of(o))); return B; }
const hsBig = q => q >= 1e9 ? [(q / 1e9).toFixed(2), 'mil millones'] : q >= 1e6 ? [(q / 1e6).toFixed(1), 'millones'] : q >= 1e4 ? [fmt(q / 1e3), 'mil'] : [fmt(q), ''];
const hsSh = q => q >= 1e6 ? (q / 1e6).toFixed(1) + ' M' : q >= 1e4 ? fmt(q / 1e3) + ' mil' : fmt(q);
const hsCamp = o => { if (fOnly('c') != null) return ''; const c = typeof FL !== 'undefined' && FL.c ? FL.c[1][o.c] : ''; return c && !/^(sin|n\/?a|-|—|otro)/i.test(c) ? `, campaña ${c}` : ''; };
const hsNone = (r, what, t, say, src) => ({ ey: hsEy(what, r), key: '', src, steps: [{ t, num: '0', unit: '', say, draw: (F, G) => { G.innerHTML = ''; F.dataset.sig = ''; F.className = 'hsF'; F.style.height = ''; F.innerHTML = ''; } }] });

/* Abre los contenidos de un tramo de la historia; los tramos se recorren con las flechas */
const hsAt = (B, r, cur) => { const cols = Array.from({ length: B.n }, (_, i) => ({ tip: hsUp(B.long(i).replace(/^(el|la) /, '')), ...(B.u === 'semana' ? { w: r[0] + i } : {}) })); return (el, i) => qpTime(el, { unit: B.u, cols, ix: o => B.at(o) }, cur, i, 'basic'); };
/* ---- Historia 4: el relieve del periodo. Una cordillera con sus picos anotados y, al final, un relieve por red ---- */
function hisD(cur, r, X9) { const sel = X9.sel, cut = X9.cut, H = 520, per = hsPer(r), B = hsBk(r), n = B.n, v = new Array(n).fill(0), by = Array.from({ length: n }, () => []);
  cur.forEach(o => { const i = B.at(o); v[i] += o.basic || 0; by[i].push(o); });
  const tot = v.reduce((a, b) => a + b, 0), src = hsSrc(cur.length, `Interacciones básicas sumadas por ${B.u}, tal como vienen en la base`);
  if (!tot) return hsNone(r, 'Interacciones básicas en el tiempo', 'Sin relieve', `En ${per} no hay interacciones básicas registradas con esta selección.`, src);
  const mx = Math.max(...v), X0 = 26, X1 = 974, dx = (X1 - X0) / n, base = 456, top = 104, f1 = q => q.toFixed(1), x = i => X0 + (i + .5) * dx, hOf = (q, m, A) => base - q / m * A, ys = v.map(q => hOf(q, mx, base - top));
  const XR = 168, xr = i => XR + (i + .5) * (X1 - XR) / n, line = (yy, a, b, xf = x) => { let d = ''; for (let i = a; i <= b; i++) d += `L${f1(xf(i))} ${f1(yy[i])}`; return d; }, edge = (yy, i, side) => side < 0 ? (i === 0 ? [X0, base] : [x(i) - dx / 2, (yy[i - 1] + yy[i]) / 2]) : (i === n - 1 ? [X1, base] : [x(i) + dx / 2, (yy[i] + yy[i + 1]) / 2]);
  const sil = (yy, xf = x, x0 = X0) => `M${x0} ${base}${line(yy, 0, n - 1, xf)}L${X1} ${base}z`;
  const slices = v.map((_, i) => { const a = edge(ys, i, -1), b = edge(ys, i, 1); return `<path class="ms" d="M${f1(a[0])} ${base}L${f1(a[0])} ${f1(a[1])}L${f1(x(i))} ${f1(ys[i])}L${f1(b[0])} ${f1(b[1])}L${f1(b[0])} ${base}z"/>`; }).join('');
  /* Ladera en sombra a la derecha de cada cima, para que se lea como relieve */
  let shades = ''; for (let p = 0; p < n; p++) { if (v[p] < mx * .05 || (p > 0 && v[p - 1] >= v[p]) || (p < n - 1 && v[p + 1] > v[p])) continue; let j = p; while (j + 1 < n && v[j + 1] <= v[j]) j++; const xe = j === n - 1 ? X1 : x(j);
    if (j > p || j === n - 1) shades += `<path class="msh" d="M${f1(x(p))} ${f1(ys[p])}${j > p ? line(ys, p + 1, j) : ''}L${f1(xe)} ${base}L${f1(x(p) + (xe - x(p)) * .28)} ${base}z"/>`; }
  /* Picos: los tres mayores que no estén pegados entre sí */
  const minD = Math.max(2, Math.ceil(46 / dx)), pk = []; v.map((q, i) => [q, i]).sort((a, b) => b[0] - a[0]).forEach(([q, i]) => { if (q >= tot * .03 && pk.length < 3 && pk.every(j => Math.abs(j - i) >= minD)) pk.push(i); });
  /* Un relieve por red, cada uno con su propia escala */
  const nets = (cut ? cut.ids : []).map(p => { const name = cut.name(p), c = new Array(n).fill(0); cur.forEach(o => { if (cut.id(o) === p) c[B.at(o)] += o.basic || 0; }); const m = Math.max(...c); return { p, name, c, m, tot: c.reduce((a, b) => a + b, 0), at: c.indexOf(m) }; }).filter(q => q.tot > 0).sort((a, b) => b.tot - a.tot);
  const rowH = Math.min(84, (base - top + 40) / Math.max(1, nets.length)), yb = g => base - (nets.length - 1 - g) * rowH;
  const ridges = nets.map((q, g) => `<g class="rd" style="--y:${f1(yb(g) - base)}px;transition-delay:${g * 60}ms"><path d="${sil(q.c.map(c => hOf(c, q.m, rowH * 1.3)), xr, XR)}" style="fill:${cut.col(q.p)}"/><path class="rb" d="M${XR} ${base}H${X1}"/></g>`).join('');
  const at = hsAt(B, r, cur);
  const build = F => { if (!F._t) { F._t = 1; F.addEventListener('click', e => { if (F._h3 || F.classList.contains('rid') || !F.classList.contains('hmt')) return; const b = F.firstElementChild.getBoundingClientRect(), i = Math.floor(((e.clientX - b.left) / b.width * 1000 - 26) / 948 * F._n); if (i >= 0 && i < F._n) F._at(F, i); }); } F._at = at; F._n = n; const sig = 'mt|' + v.join(',') + '|' + nets.map(q => q.p + ':' + q.tot).join(','); if (F.dataset.sig === sig) return; F.dataset.sig = sig; F.className = 'hsF hmt' + (RM ? '' : ' an');
    F.innerHTML = `<svg viewBox="0 0 1000 ${H}" role="img" aria-label="Interacciones básicas por ${B.u} en ${per}"><g class="mt"><path class="mb" d="${sil(ys)}"/>${shades}${slices}</g><g class="rg">${ridges}</g><path class="mbase" d="M${X0} ${base}H${X1}"/></svg>`; };
  const ax = `<span class="hsax" style="left:${(x(0) / 10).toFixed(2)}%;top:${base / H * 100}%">${B.short(0)}</span><span class="hsax" style="left:${(x(n - 1) / 10).toFixed(2)}%;top:${base / H * 100}%">${B.short(n - 1)}</span>`;
  const flag = (i, k, open) => `<span class="hsfl${open ? ' on' : ''}${x(i) < 170 ? ' l' : x(i) > 830 ? ' r' : ''}" style="left:${(x(i) / 10).toFixed(2)}%;top:${(ys[i] / H * 100).toFixed(2)}%"><i>${k + 1}</i>${open ? `<b>${B.short(i)}</b><small>${hsSh(v[i])}</small>` : ''}</span>`;
  const axR = `<span class="hsax" style="left:${(xr(0) / 10).toFixed(2)}%;top:${base / H * 100}%">${B.short(0)}</span><span class="hsax" style="left:${(xr(n - 1) / 10).toFixed(2)}%;top:${base / H * 100}%">${B.short(n - 1)}</span>`;
  const set = (on, rid) => (F, G) => { build(F); F.classList.toggle('pk', on >= 0); F.classList.toggle('rid', !!rid); F.querySelectorAll('.ms').forEach((e, i) => e.classList.toggle('on', i === on));
    G.innerHTML = rid ? nets.map((q, g) => `<span class="hsrl" style="top:${(yb(g) / H * 100).toFixed(2)}%">${cut.hd(q.p)}<b>${B.short(q.at)}</b><small>${hsSh(q.m)}</small></span>`).join('') + axR : pk.map((i, k) => flag(i, k, on === i)).join('') + ax + (FOL && cur.includes(FOL) ? `<span class="hsfl fo" style="left:${(x(B.at(FOL)) / 10).toFixed(2)}%;top:${base / H * 100}%"><i>★</i><b>La pieza que sigues</b></span>` : ''); };
  const big = hsBig(tot), sh3 = pk.reduce((a, i) => a + v[i], 0) / tot * 100, steps = [];
  /* Escena 3D: el mismo relieve como terreno. La cresta pasa por el valor de cada tramo; la cámara vuela a cada pico */
  const ax3 = [0, n - 1].map(i => ({ i, html: `<span class="hsax3">${B.short(i)}</span>` })), fl3 = on => pk.map((i, k) => ({ i, html: `<span class="hsfl${on === i ? ' on' : ''}"><i>${k + 1}</i>${on === i ? `<b>${B.short(i)}</b><small>${hsSh(v[i])}</small>` : ''}</span>` })).concat(FOL && cur.includes(FOL) ? [{ i: B.at(FOL), base: 1, html: '<span class="hsfl fo"><i>★</i><b>La pieza que sigues</b></span>' }] : []);
  const g3 = { kind: 'ter', sig: n + '|' + v.join(',') + '|' + nets.map(q => q.p + ':' + q.tot).join(','), c: v.map(q => q / mx), onPick: (i, e) => at(null, i), onHover: (i, e) => i == null ? untip() : tip(`<b>${hsUp(B.short(i))}</b><small>${fmt(v[i])} interacciones básicas · ${sg1(fmt(by[i].length) + ' publicaciones')}</small>`, e.clientX, e.clientY - 12), nets: nets.map(q => ({ col: cut.col(q.p), c: q.c.map(z => z / q.m) })), label: `Interacciones básicas por ${B.u} en ${per}` };
  steps.push({ t: 'El relieve', num: big[0], unit: `${hsIb(big[1])} en ${per}`, say: `Las interacciones básicas ${sel.de} en ${per}, ${B.u} por ${B.u}.${pk.length > 1 ? ` ${pk.length === 2 ? 'Dos' : 'Tres'} ${B.us} juntan ${hsShare(sh3)}% del total.` : ''}`, g3: () => ({ mode: 'all', pk: -1, flags: fl3(-1), ax: ax3 }), draw: set(-1) });
  pk.forEach((i, k) => { const t = by[i].slice().sort((a, b) => (b.basic || 0) - (a.basic || 0))[0], b = hsBig(v[i]);
    steps.push({ t: 'Pico ' + (k + 1), num: b[0], unit: `${hsIb(b[1])} ${B.long(i)}`, act: [`Ver qué pasó ${B.u === 'día' ? 'ese día' : 'esa semana'}`, el => at(el, i)],
      say: `${hsUp(B.long(i))}: ${hsShare(v[i] / tot * 100)}% de todo lo que ${sel.all ? 'juntó la cuenta' : (sel.pl ? 'juntaron ' : 'juntó ') + sel.n} en ${per}. ${by[i].length === 1 ? 'Lo hizo una sola publicación' : `De ${fmt(by[i].length)} publicaciones, la mayor hizo ${hsShare((t.basic || 0) / v[i] * 100)}%`}: ${PL[t.p]}, ${FM[t.f]}${t.paid ? ', con pauta' : ''}${hsCamp(t)}.`, g3: () => ({ mode: 'pk', pk: i, flags: fl3(i), ax: ax3 }), draw: set(i) }); });
  if (nets.length > 1) steps.push({ t: 'Por ' + cut.one, num: String(nets.length), unit: `${cut.many}, cada ${cut.f ? 'una' : 'uno'} con su propio relieve`, say: `Cada ${cut.one} con su propia escala, para ver cuándo tuvo su pico: ${nets.slice(0, 3).map(q => `${q.name} ${B.long(q.at)}`).join('; ')}.`, g3: () => ({ mode: 'rid', pk: -1, ax: ax3, heads: nets.map(q => ({ html: `<span class="hsrl3">${cut.hd(q.p)}<b>${B.short(q.at)}</b><small>${hsSh(q.m)}</small></span>` })) }), draw: set(-1, 1) });
  return { ey: hsEy('Interacciones básicas en el tiempo', r), g3, steps, key: `Cada cima es ${B.u === 'día' ? 'un día' : 'una semana'}; la altura son sus interacciones básicas · En ${cut ? '«Por ' + cut.one + '»' : 'la comparación'} cada relieve usa su propia escala: compara el cuándo, no el cuánto`, src }; }

/* ---- Historia 5: la carrera de las redes. El periodo se reproduce y las barras acumulan y se rebasan ---- */
function hisE(cur, r, X9) { const sel = X9.sel, cut = X9.cut, per = hsPer(r), B = hsBk(r), n = B.n, src = hsSrc(cur.length, `Interacciones básicas acumuladas por ${cut.one}, tal como vienen en la base`);
  const L = cut.ids.map(p => ({ p, name: cut.name(p), c: new Array(n).fill(0), inc: null })).filter(q => { cur.forEach(o => { if (cut.id(o) === q.p) q.c[B.at(o)] += o.basic || 0; }); q.inc = q.c.slice(); let a = 0; q.c = q.c.map(z => a += z); q.tot = a; return a > 0; }).sort((a, b) => b.tot - a.tot);
  if (L.length < 2) return hsNone(r, 'Interacciones básicas acumuladas', 'Sin carrera', L.length ? `En ${per} solo ${L[0].name} tiene interacciones básicas con esta selección: no hay carrera que contar.` : `En ${per} no hay interacciones básicas registradas con esta selección.`, src);
  const mx = L[0].tot, RH = 52, at = hsAt(B, r, cur), tk = Math.max(240, Math.min(1100, Math.round(9000 / n))), totAt = i => L.reduce((a, q) => a + q.c[i], 0), lead = i => L.reduce((a, q) => q.c[i] > a.c[i] ? q : a, L[0]);
  const build = F => { const sig = 'race|' + n + '|' + L.map(q => q.p + ':' + q.tot).join(','); if (F.dataset.sig === sig) return; F.dataset.sig = sig; F.className = 'hsF hrc'; F.style.height = L.length * RH + 'px'; F.style.setProperty('--tk', (RM ? 0 : tk) + 'ms');
    F.innerHTML = L.map(q => `<div class="hrw"${cut.fk(q.p)} style="--c:${cut.col(q.p)}">${cut.ic(q.p)}<span class="hrn">${esc(q.name)}</span><div class="hrt"><i class="hrb"></i><b class="hrv"><span></span></b></div></div>`).join(''); };
  let say = ''; const steps = [];
  for (let i = 0; i < n; i++) { const ld = lead(i), jump = L.filter(q => q.inc[i] >= mx * .2).sort((a, b) => b.inc[i] - a.inc[i])[0];
    if (i === n - 1) say = `${sel.all ? 'Cierre de ' + per + ':' : 'Al cierre,'} ${ld.name} termina al frente con ${hsSh(ld.c[i])}, ${hsShare(ld.c[i] / totAt(i) * 100)}% de las interacciones básicas${sel.all ? '' : ' ' + sel.de}.`;
    else if (jump) say = `${hsUp(B.long(i))} ${jump.name} suma ${hsSh(jump.inc[i])} de golpe${ld === jump && i > 0 && lead(i - 1) !== ld ? ' y toma la delantera' : ''}.`;
    else if (i > 0 && lead(i - 1) !== ld && ld.c[i] > 0) say = `${hsUp(B.long(i))} ${ld.name} toma la delantera.`;
    else if (!say) say = `${sel.all ? 'Arranca ' + per : 'Arranca la historia ' + sel.de}. Cada barra acumula las interacciones básicas de ${cut.f ? 'una' : 'un'} ${cut.one}, ${B.u} por ${B.u}.`;
    const b = hsBig(totAt(i)), order = L.map((q, k) => [q.c[i], -k, k]).sort((a, c) => c[0] - a[0] || c[1] - a[1]).map(q => q[2]);
    steps.push({ t: hsUp(B.short(i)), num: b[0], unit: `${hsIb(b[1])} acumuladas al ${B.short(i)}`, act: ['Ver los contenidos de este momento', el => { hsPlay('hs', false); at(el, i); }], say, g3: () => ({ len: L.map(q => q.c[i] / mx * 16), rank: L.map((_, k) => order.indexOf(k)), vals: L.map(q => hsSh(q.c[i])), lead: ld.c[i] / mx * 16, end: i === n - 1, ms: tk }), draw: (F, G) => { G.innerHTML = ''; build(F);
      [...F.children].forEach((row, k) => { const q = L[k], sc = q.c[i] / mx, t = row.lastChild; row.style.transform = `translateY(${order.indexOf(k) * RH}px)`; t.firstChild.style.transform = `scaleX(${Math.max(.004, sc).toFixed(4)})`; t.lastChild.style.transform = `translateX(${(sc * 100).toFixed(2)}%)`; const tx = hsSh(q.c[i]); t.lastChild.firstChild.textContent !== tx && (t.lastChild.firstChild.textContent = tx); }); } }); }
  const g3 = { kind: 'race', sig: 'r|' + cut.k + L.map(q => q.p).join(','), n: L.length, m: hsGut(L.map(q => q.name), cut.k === 'p'), lanes: L.map(q => ({ col: cut.col(q.p), html: `<span${cut.fk(q.p)} class="hsr3${cut.k === 'p' ? '' : ' tx'}">${cut.ic(q.p)}<b>${esc(hsCl(q.name))}</b></span>` })), label: `Interacciones básicas acumuladas por ${cut.one} en ${per}` };
  return { ey: hsEy('Interacciones básicas acumuladas por ' + cut.one, r), g3, steps, scrub: true, ms: tk, key: `Cada barra acumula las interacciones básicas de su ${cut.one}, ${B.u} por ${B.u} · Toca o arrastra la línea de tiempo para ir a un momento`, src }; }

/* ===== Fuente y método al pie de cada tarjeta =====
   Una línea discreta: de dónde sale el dato, con qué corte, cuántas publicaciones tiene la selección y, donde aplica, cómo se calcula.
   Historias lleva su propia barra; el Reporte semanal tiene su formato. Solo se cambia el texto, nunca se vuelve a escribir la tarjeta. */
const SRC_M = { kV: 'VTR = promedio de los videos de 0 a 30 s, sin Stories · meta 25%', kE: 'ER básico = promedio del feed de Instagram, sin Stories · meta 5%',
  fm: 'ER básico promedio de cada formato, solo feed de Instagram', pl: 'VTR promedio de cada red, videos de 0 a 30 s', tb: 'Sin Stories, que no generan link', mzV: 'promedio simple por publicación', mzI: 'interacciones básicas = reacciones, comentarios, compartidos y guardados; en Instagram también reposts. Los clics no cuentan' };
const SRC_OWN = { sg: 'Fuente: captura semanal de seguidores de la BDD · los seguidores nuevos no se atribuyen a publicaciones' }, SRC_NO = { nores: 1, q4: 1, ex: 1, sgE: 1, sgM: 1 };
function srcBar() { if (S.space === 'his' || S.space === 'rep') return; const cre = S.space === 'cre', n = (cre ? creList() : pool(range())).length, base = `Fuente: BDD Samsung MX · corte ${DB.cut || ''} · ${fmt(n)} ${n === 1 ? 'publicación' : 'publicaciones'}${paA(n === 1 ? 'a' : 'as')} en la selección${cre ? ', sin Stories' : ''}`;
  $$('#main .tile').forEach(t => { if (!t.id || SRC_NO[t.id] || t.classList.contains('lam') || t.classList.contains('hst') || t.parentNode !== main) return; let f = t.querySelector(':scope > .srcb'); if (!f) { f = document.createElement('div'); f.className = 'srcb'; t.appendChild(f); }
    const tx = SRC_OWN[t.id] || base + (SRC_M[t.id] ? ' · ' + SRC_M[t.id] : ''); f.textContent !== tx && (f.textContent = tx); if (!f.dataset.inf) { f.dataset.inf = 1; f.tabIndex = 0; f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Cómo se lee y de dónde sale'); f.title = 'Cómo se lee y de dónde sale'; } }); }
/* Las notas de método y la fuente ya no ocupan renglones en la tarjeta: salen al tocar la «i» de su esquina. Aquí, qué notas van ahí */
const INF_N = '#tbN,#ex>.note,#avN,#mzNn,#tcN,#axN,#dgN,#mr>.note,#lbN,.wkxn'; let INF = null;
function infOff() { if (!INF) return; const { p, f } = INF; INF = null; f.removeAttribute('aria-expanded'); removeEventListener('pointerdown', infOut, true); removeEventListener('scroll', infOff); removeEventListener('keydown', infKey, true); if (RM) return p.remove(); p.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(6px) scale(.98)' }], { duration: 140, easing: 'ease-in' }).onfinish = () => p.remove(); }
const infOut = e => { INF && !INF.p.contains(e.target) && !INF.f.contains(e.target) && infOff(); }, infKey = e => { if (e.key === 'Escape' && INF) { e.stopPropagation(); const f = INF.f; infOff(); f.focus({ preventScroll: true }); } };
function infOn(f) { if (INF) { const same = INF.f === f; infOff(); if (same) return; } const t = f.closest('.tile'), L = [...t.querySelectorAll(INF_N)].filter(e => !e.hidden && e.textContent.trim()).map(e => e.textContent.trim()), p = document.createElement('div'); p.id = 'infP'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Cómo se lee');
  p.innerHTML = '<b>Cómo se lee</b>' + L.map(x => `<p>${esc(x)}</p>`).join('') + f.textContent.split(/\s·\s/).slice(3).map(x => `<p>${esc(x[0].toUpperCase() + x.slice(1))}.</p>`).join('') + `<small>${esc(f.textContent.split(/\s·\s/).slice(0, 3).join(' · '))}</small>`; L.length || f.textContent.split(/\s·\s/).length > 3 || (p.firstChild.textContent = 'De dónde sale');
  document.body.append(p); const b = f.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight, up = b.top - h - 10 > 70; p.style.left = Math.max(10, Math.min(innerWidth - w - 10, b.right - w)) + 'px'; p.style.top = (up ? b.top - h - 8 : Math.min(innerHeight - h - 10, b.bottom + 8)) + 'px'; f.setAttribute('aria-expanded', 'true'); INF = { p, f };
  RM || p.animate([{ opacity: 0, transform: `translateY(${up ? 8 : -8}px) scale(.97)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.22,.8,.2,1)' }); addEventListener('pointerdown', infOut, true); addEventListener('scroll', infOff, { passive: true }); addEventListener('keydown', infKey, true); }
main.addEventListener('keydown', e => { const f = (e.key === 'Enter' || e.key === ' ') && e.target.closest('.tile>.srcb'); if (f) { e.preventDefault(); infOn(f); } });

/* ===== Sigue una pieza =====
   Se elige una pieza desde su ficha y queda señalada donde aparezca: tarjetas, tablas, la columna de su día en las tarjetas de meta,
   su pantalla y su día en Historias. Una pastilla abajo dice a quién se sigue y en cuántos lugares de la vista está. Dura la sesión. */
let FOL = null, folRaf = 0, folMO = null;
try { const k = sessionStorage.getItem('smx-fol'); if (k) FOL = P.find(o => pKey(o) === k) || null; } catch (e) {}
function folTargets() { if (!FOL) return []; const i = FOL.i, out = [...document.querySelectorAll(`#main .cc[data-i="${i}"], #main tr[data-i="${i}"], .sheet .cc[data-i="${i}"], .sheet tr[data-i="${i}"], #main .hsF .u[data-i="${i}"], #main .hsfl.fo`)];
  /* Tarjetas de meta de Hoy: la columna del día o de la semana donde cuenta la pieza */
  if (S.space === 'hoy' && S.pt !== 'y' && typeof perCols === 'function') { const r = range(); if (pool(r).includes(FOL)) { const ix = perCols(r).ix(FOL);
    [['kV', isVid(FOL)], ['kE', isFeed(FOL)]].forEach(([id, ok]) => { const g = ok && document.querySelector(`#${id} .chart g.col[data-i="${ix}"]`); g && out.push(g); }); } }
  return out; }
function folMark() { folRaf = 0; const t = folTargets(); document.querySelectorAll('.fol').forEach(e => t.includes(e) || e.classList.remove('fol')); t.forEach(e => e.classList.contains('fol') || e.classList.add('fol'));
  const n = document.getElementById('folN'); if (n && FOL) { const k = t.filter(e => !e.closest('.sheet')).length, tx = k ? `señalada en ${k} ${k === 1 ? 'lugar' : 'lugares'} de esta vista` : 'no aparece en esta vista'; n.textContent !== tx && (n.textContent = tx); } }
const folLater = () => { if (FOL && !folRaf) folRaf = requestAnimationFrame(folMark); };
function folChip() { let c = document.getElementById('folC'); if (!FOL) { c && c.remove(); folMO && folMO.disconnect(); folMO = null; return; }
  if (!c) { c = document.createElement('div'); c.id = 'folC'; c.className = 'folc'; c.innerHTML = '<i></i><span id="folW"></span><small id="folN"></small><button class="lnk" data-a="o">Ver ficha</button><button class="folx" data-a="x" aria-label="Dejar de seguir esta pieza" title="Dejar de seguir">✕</button>';
    c.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (!a) return; a.dataset.a === 'x' ? folSet(null) : openPost(FOL, c); }); document.body.appendChild(c); }
  document.getElementById('folW').innerHTML = `Sigues: ${pIc(FOL.p)}<b>${esc(PL[FOL.p])} · ${esc(FM[FOL.f])} · ${FOL.d}</b>`;
  if (!folMO) { folMO = new MutationObserver(folLater); folMO.observe(document.body, { childList: true, subtree: true }); } }
function folSet(o) { FOL = o || null; try { FOL ? sessionStorage.setItem('smx-fol', pKey(FOL)) : sessionStorage.removeItem('smx-fol'); } catch (e) {} folChip(); if (S.space === 'his') update(); folMark(); }
if (FOL) setTimeout(() => { folChip(); folMark(); }, 0);
