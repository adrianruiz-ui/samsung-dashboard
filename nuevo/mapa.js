/* ===== Mapa de campañas =====
   El árbol del dashboard anterior, rehecho sin librerías: lienzo 2D con proyección en perspectiva.
   Cada hoja es una publicación; su altura es el indicador elegido y el aro marca la meta.
   Obedece al centro de control (periodo, pauta y filtros) y se puede recorrer semana a semana. */
const MAPM = {
  vtr: { name: 'VTR', long: 'VTR · videos de 0 a 30 s', meta: META.vtr, ok: o => isVid(o), get: o => o.vtr, f: v => pct(v, 1), unit: 'videos', simple: 'qué tanto del video se ve' },
  er: { name: 'ER básico', long: 'ER básico · feed de Instagram', meta: META.er, ok: o => isFeed(o), get: o => o.er, f: v => pct(v), unit: 'posts de feed', simple: 'cuánta gente interactúa' },
};
const MAPH = { c: ['Campaña y subcampaña', 'c', 'sc', () => DB.c, () => DB.sc, 'campaña', 'campañas', 'Ninguna'], pr: ['Producto y campaña', 'pr', 'c', () => DB.pr, () => DB.c, 'producto', 'productos', 'Ningún'], p: ['Red y formato', 'p', 'f', () => PL, () => FM, 'red', 'redes', 'Ninguna'],
  f: ['Formato y campaña', 'f', 'c', () => FM, () => DB.c, 'formato', 'formatos', 'Ningún'], pc: ['Red y campaña', 'p', 'c', () => PL, () => DB.c, 'red', 'redes', 'Ninguna'], e: ['Etapa y campaña', 'e', 'c', () => DB.e.map(v => String(v).replace(/^\d+\.\s*/, '')), () => DB.c, 'etapa', 'etapas', 'Ninguna'], t: ['Tipo de contenido y formato', 't', 'f', () => DB.t, () => FM, 'tipo de contenido', 'tipos de contenido', 'Ningún'] };
const MP = { view: 'h', only: false, cs: 'top', csig: '', cx: null, mode: 'er', hier: 'c', color: 'meta', focus: null, upto: null, play: 0, cam: { yaw: .7, pitch: .3, zoom: 1, tx: 0, tz: 0 }, to: { yaw: .7, pitch: .3, zoom: 1, tx: 0, tz: 0 }, auto: true, grow: 0, sig: '', tree: null, hover: null, raf: 0, col: {}, drag: null, mark: null, mk: null, l2: [], qr: [], qi: 0, mh: null, tn: 0 };
const mapName = (v) => !v || v === 'NA' ? 'Sin dato' : v;

function buildMap() {
  main.className = 'grid'; main.innerHTML = `
  <h3 class="chap s12"><b>1</b>¿Qué contenidos superan el KPI y de qué campaña salen?</h3>
  <section class="tile s8" id="mp"><div class="hd"><div><div class="eyebrow" id="mpEy"></div><h2 id="mpT"></h2></div><div class="hdr"><div class="pills" id="mpM" role="group" aria-label="Indicador"><button data-m="er">Interacción (ER básico)</button><button data-m="vtr">Retención (VTR)</button></div></div></div>
    <div class="mtools"><div class="pills" id="mpX" role="group" aria-label="Cómo verlo"><button data-x="h">Horizonte</button><button data-x="t">Árbol</button></div><select id="mpH" aria-label="Cómo se arma el árbol">${Object.keys(MAPH).map(k => `<option value="${k}">${MAPH[k][0]}</option>`).join('')}</select>
      <div class="pills" id="mpK" role="group" aria-label="Color"><button data-k="meta">Color: cumple la meta</button><button data-k="p">Color: red</button></div>
      <div class="pills" id="mpV" role="group" aria-label="Vista"><button data-v="p">Perspectiva</button><button data-v="t">Desde arriba</button></div>
      <div class="pills" id="mpO"><button aria-pressed="false">Solo los que superan el KPI</button></div>
      </div>
    <div class="mwrap" id="mpW"><canvas id="mpC" role="img" aria-label="Árbol de publicaciones por rama contra la meta"></canvas><div class="mlab" id="mpL"></div><div class="mlab" id="hzL"></div><button class="mlb mpk" id="mpPk" tabindex="-1" style="pointer-events:none"></button><div class="mmini" id="mpMn"><canvas id="mpMc" role="img" aria-label="Minimapa: el árbol visto desde arriba. Toca una rama para abrirla o arrastra para girar la vista."></canvas></div><div class="msr" id="mpS"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><input id="mpQ" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Buscar una rama o una pieza" aria-label="Buscar una rama o una pieza en el árbol" role="combobox" aria-expanded="false" aria-controls="mpQl" aria-autocomplete="list"><button class="msx" id="mpQx" aria-label="Borrar la búsqueda" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button><div class="msm" id="mpQl" role="listbox" aria-label="Resultados en el árbol"></div></div><div class="mzoom"><button class="btn ghost" id="mpAll" hidden>← Ver todo el árbol</button><button class="ib" id="mpZo" aria-label="Alejar">−</button><button class="ib" id="mpZi" aria-label="Acercar">+</button></div>${brHud}<div class="mhint" id="mpHint">Arrastra para girar · toca una rama para abrirla · toca una hoja para ver la publicación</div></div>
    ${brHTML()}
    <div class="legend" id="mpLg"></div></section>
  <section class="tile s4" id="mk"><div class="hd"><div><div class="eyebrow" id="mkE"></div><h2 id="mkT"></h2></div></div>
    <div class="row"><div class="big" style="font-size:44px"><span id="mkN">0</span></div><span class="pill flat" id="mkP"></span></div><div class="note" id="mkS"></div>
    <div id="mkF"></div><div class="eyebrow" id="mkBe" style="margin-top:4px">Por red</div><div class="mnet" id="mkB"></div></section>
  <section class="tile s12" id="mc"><div class="hd"><div><div class="eyebrow" id="mcE"></div><h2 id="mcT"></h2></div><div class="hdr"><div class="pills" id="mcS" role="group" aria-label="Qué piezas ver"><button data-s="top">Superan el KPI</button><button data-s="bot">Se quedaron abajo</button></div></div></div><div class="fanW"><div class="ccs" id="mcB"></div><aside class="fanR" id="mcR" hidden></aside></div><div class="note" id="mcN"></div></section>
  ${czHTML()}
  <section class="tile s12" id="mi"><div class="hd"><div><div class="eyebrow" id="miE"></div><h2 id="miT"></h2></div></div><div class="mfx" id="miF"></div><div class="insg" id="miB"></div></section>
  <h3 class="chap s12"><b>2</b>¿Cómo queda cada rama contra el KPI?</h3>
  <section class="tile s12" id="mr">${tileHd('<span id="mrE"></span>', 'mr')}<div class="bars" id="mrB"></div><div class="note">Toca una fila para abrir esa rama en el mapa.</div></section>`;
  $('#mcS').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { MP.cs = b.dataset.s; mapCards(); } });
  $('#miB').addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (!b) return; mapFocus(b.dataset.id); lzFlush(); const t = $('#mp'); t && scrollTo({ top: t.getBoundingClientRect().top + scrollY - 130, behavior: 'smooth' }); });
  MP.csig = '';
  const cv = $('#mpC'), W = $('#mpW');
  $('#mpM').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { MP.mode = b.dataset.m; updMap(); } });
  $('#mpK').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { MP.color = b.dataset.k; updMap(); } });
  $('#mpV').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { MP.to.pitch = b.dataset.v === 't' ? 1.42 : .3; MP.auto = false; $('#mpHint').classList.remove('gone'); updMap(); } });
  $('#mpX').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.x !== MP.view) { MP.view = b.dataset.x; MP.grow = RM ? 1 : 0; HZ.g = RM ? 1 : 0; HZ.key = ''; $('#mpHint').classList.remove('gone'); updMap(); } });
  $('#mpO').addEventListener('click', () => { MP.only = !MP.only; HZ.dirty = 1; mapPills(); });
  $('#mpH').addEventListener('change', e => { MP.hier = e.target.value; MP.focus = null; updMap(); });
  $('#mpZi').addEventListener('click', () => MP.to.zoom = Math.min(2.4, MP.to.zoom * 1.25)); $('#mpZo').addEventListener('click', () => MP.to.zoom = Math.max(.6, MP.to.zoom / 1.25));
  $('#mpAll').addEventListener('click', () => mapFocus(null));
  brWire();
  /* Girar, acercar y elegir */
  cv.addEventListener('pointerdown', e => { HZ.dirty = 1; MP.drag = { x: e.clientX, y: e.clientY, mv: 0 }; MP.auto = false; $('#mpHint').classList.add('gone'); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { const d = MP.drag; if (d) { const dx = e.clientX - d.x, dy = e.clientY - d.y; d.mv += Math.abs(dx) + Math.abs(dy); d.x = e.clientX; d.y = e.clientY; if (MP.view === 'h') { HZ.toPan = Math.max(0, Math.min(HZ.maxPan, HZ.toPan - dx)); HZ.dirty = 1; untip(); return; } MP.to.yaw += dx * .008; if (e.pointerType !== 'touch') MP.to.pitch = Math.max(-.05, Math.min(1.45, MP.to.pitch + dy * .005)); untip(); return; }
    const b = cv.getBoundingClientRect(), hz = MP.view === 'h', h = (hz ? hzPick : mapPick)(e.clientX - b.left, e.clientY - b.top); if (MP.hover !== h) HZ.dirty = 1; MP.hover = h; cv.style.cursor = h ? 'pointer' : hz && !HZ.maxPan ? 'default' : 'grab';
    if (h) { const o = h.o, M = MAPM[MP.mode]; tip(`<b>${PL[o.p]} · ${FM[o.f]}</b><small>${o.d} · ${esc(mapName(DB.c[o.c]))}</small><small>${M.name} ${M.f(h.v)} · ${kpiTxt(h.v, M)}</small>`, b.left + h.sx, b.top + h.sy - 4); } else untip(); });
  cv.addEventListener('pointerup', e => { const d = MP.drag; MP.drag = null; if (d && d.mv < 5) { const b = cv.getBoundingClientRect(), h = (MP.view === 'h' ? hzPick : mapPick)(e.clientX - b.left, e.clientY - b.top); if (h) { untip(); openPost(h.o, cv); } } });
  cv.addEventListener('pointerleave', () => { MP.hover = null; HZ.dirty = 1; untip(); });
  $('#hzL').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.dataset.sub) mapFocus(MP.focus === b.dataset.id ? null : b.dataset.id); });
  cv.addEventListener('wheel', e => { if (MP.view === 'h') { if (HZ.maxPan && Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); HZ.toPan = Math.max(0, Math.min(HZ.maxPan, HZ.toPan + e.deltaX)); HZ.dirty = 1; } return; } if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); MP.to.zoom = Math.max(.6, Math.min(2.4, MP.to.zoom * (e.deltaY < 0 ? 1.1 : .9))); }, { passive: false });
  $('#mpL').addEventListener('click', e => { const b = e.target.closest('button'); if (b) mapFocus(MP.focus === b.dataset.id && !b.dataset.sub ? null : b.dataset.sub ? MP.focus : b.dataset.id); });
  new ResizeObserver(() => mapSize()).observe(W); MP.off = false; new IntersectionObserver(e => { MP.off = !e[e.length - 1].isIntersecting; }).observe(W); mapTools(); MP.mark = MP.mk = MP.mh = null;
  MP.sig = ''; MP.tree = null; MP.grow = RM ? 1 : 0; MP.auto = !RM; MP.w = 0; HZ.key = ''; HZ.g = RM ? 1 : 0; HZ.pan = HZ.toPan = 0;
}
const kpiTxt = (v, M) => v >= M.meta ? `+${(v - M.meta).toFixed(1)} puntos sobre el KPI` : `${(M.meta - v).toFixed(1)} puntos debajo del KPI`;
function mapPills() { $$('#mpX button').forEach(b => b.setAttribute('aria-pressed', b.dataset.x === MP.view)); $('#mpO button').setAttribute('aria-pressed', MP.only); $('#mp').classList.toggle('hz', MP.view === 'h'); $$('#mpM button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === MP.mode)); $$('#mpK button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === MP.color)); $$('#mpV button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 't') === (MP.to.pitch > 1))); }
function mapSize() { const cv = $('#mpC'), W = $('#mpW'); if (!cv || !W) return; MP.w = W.clientWidth; MP.h = W.clientHeight; const d = Math.max(1, Math.min(4, devicePixelRatio || 1, Math.sqrt(20e6 / Math.max(1, MP.w * MP.h)))); cv.width = Math.round(MP.w * d); cv.height = Math.round(MP.h * d); MP.d = d; HZ.dirty = 1;
  const mn = $('#mpMn'), mc = $('#mpMc'); if (mn && mc) { MP.ms = mn.clientWidth; MP.md = Math.max(1, Math.min(4, devicePixelRatio || 1)); mc.width = mc.height = Math.round(MP.ms * MP.md); MP.mrect = [mn.offsetLeft, mn.offsetTop, MP.ms, MP.ms]; const sr = $('#mpS'); MP.srect = sr ? [sr.offsetLeft, sr.offsetTop, sr.offsetWidth, sr.offsetHeight] : null; } }
function mapFocus(id, keep) { if (!keep) MP.mark = null; MP.focus = id == null ? null : String(id); MP.auto = false; const n = MP.tree && MP.tree.L1.find(x => String(x.id) === MP.focus);
  if (n) { let y = -Math.PI / 2 - n.a; while (y - MP.cam.yaw > Math.PI) y -= 2 * Math.PI; while (y - MP.cam.yaw < -Math.PI) y += 2 * Math.PI; MP.to.yaw = y; MP.to.zoom = 1.16; MP.to.tx = n.x * .5; MP.to.tz = n.z * .5; } else { MP.to.zoom = 1; MP.to.tx = MP.to.tz = 0; }
  updMap(); }

/* Arma el árbol: ramas (nivel 1), ramitas (nivel 2) y hojas (publicaciones). La posición no cambia al recorrer las semanas. */
function mapTree(list, M) {
  const H = MAPH[MP.hier], k1 = H[1], k2 = H[2], n1 = H[3](), n2 = H[4](), g = {};
  list.forEach(o => { const a = g[o[k1]] || (g[o[k1]] = { id: o[k1], name: mapName(n1[o[k1]]), subs: {}, posts: [] }); a.posts.push(o); const s = a.subs[o[k2]] || (a.subs[o[k2]] = { id: o[k2], name: mapName(n2[o[k2]]), posts: [], parent: a }); s.posts.push(o); });
  const L1 = Object.values(g).sort((a, b) => b.posts.length - a.posts.length), tot = L1.reduce((s, x) => s + Math.sqrt(x.posts.length), 0) || 1, leaves = []; let ang = 0;
  const vals = list.map(M.get).sort((a, b) => a - b), vmax = M === MAPM.vtr ? 100 : Math.max(M.meta * 2, vals[Math.floor(vals.length * .97)] || M.meta * 2);
  L1.forEach((x, i) => { const w = Math.sqrt(x.posts.length) / tot * Math.PI * 2; x.a = ang + w / 2; x.w = w; ang += w; x.r = .46 + (i % 2) * .08; x.x = Math.cos(x.a) * x.r; x.z = Math.sin(x.a) * x.r; x.y = .3; x.subs = Object.values(x.subs).sort((a, b) => b.posts.length - a.posts.length);
    x.subs.forEach((s, j) => { const t = x.subs.length === 1 ? .5 : (j + .5) / x.subs.length; s.a = x.a + (t - .5) * x.w * .86; s.r = .86 + ((j % 3) - 1) * .1; s.lv = []; s.sg = j % 2 ? 1 : -1; s.x = Math.cos(s.a) * s.r; s.z = Math.sin(s.a) * s.r; s.y = .3;
      s.posts.forEach((o, m) => { const rr = Math.min(.24, .024 * Math.sqrt(m + .6)), th = m * 2.39996 + i; s.lv.push(leaves[leaves.push({ o, s, v: M.get(o), x: s.x + Math.cos(th) * rr, z: s.z + Math.sin(th) * rr, k: 0, h1: (o.i * .6180339) % 1, h2: (o.i * .7548777) % 1 }) - 1]); }); }); });
  const mxr = Math.max(1, ...list.map(o => o.reach || 0)); leaves.forEach(l => l.rad = 2.1 + 3.6 * Math.sqrt((l.o.reach || 0) / mxr));
  return { L1, leaves, vmax, Y: v => 1.28 * (v <= M.meta ? .46 * Math.max(0, v) / M.meta : .46 + .54 * (1 - Math.exp(-1.5 * (v - M.meta) / (vmax - M.meta)))) };
}
/* Promedios de cada rama con las publicaciones visibles hasta la semana elegida */
function mapStats(T, M, upto) { const st = n => { const a = n.posts.filter(o => o.w <= upto).map(M.get); n.n = a.length; n.h = a.filter(v => v >= M.meta).length; n.v = mean(a); n.ty = n.v == null ? .2 : T.Y(n.v); };
  T.L1.forEach(x => { st(x); x.subs.forEach(st); }); T.leaves.forEach(l => l.on = l.o.w <= upto ? 1 : 0); }

function updMap(sync) { lzRun(updMapG, sync); }
/* Por tramos (ver «Armado por partes» en views.js): primero el árbol y el lienzo; la lectura, las ramas y las piezas van después, en el orden de la página */
/* El ER básico se mide solo en el feed de Instagram: ahí no hay redes que comparar, así que las vistas por red se guardan y vuelven al pasar a Retención */
function mapMode() { const er = MP.mode === 'er', K = $('#mpK'); if (er) { if (MP.hier === 'p' || MP.hier === 'pc') { MP.hv = [MP.hier, MP.hier = MP.hier === 'p' ? 'f' : 'c']; MP.focus = null; } if (MP.color !== 'meta') { MP.cv = MP.color; MP.color = 'meta'; } }
  else { if (MP.hv) { if (MP.hier === MP.hv[1]) { MP.hier = MP.hv[0]; MP.focus = null; } MP.hv = null; } if (MP.cv) { MP.color = MP.cv; MP.cv = null; } }
  K.hidden = er || MP.view === 'h'; $$('#mpH option').forEach(o => { o.hidden = er && (o.value === 'p' || o.value === 'pc'); }); }
function* updMapG() {
  /* Los colores se leen antes de escribir nada: leerlos a la mitad obligaba a recalcular la página en este cuadro */
  const st = getComputedStyle(document.documentElement), cs = k => st.getPropertyValue(k).trim(); MP.col = { accent: cs('--accent'), ink: cs('--ink'), ink2: cs('--ink2'), ink3: cs('--ink3'), mark: cs('--mark'), dim: cs('--dim'), line: cs('--line'), card: cs('--card'), soft: cs('--soft'), vol: cs('--vol'), bg: cs('--bg') }; HZ.dirty = 1;
  mapMode();
  const r = range(), M = MAPM[MP.mode], H = MAPH[MP.hier], all = pool(r).filter(M.ok), sig = [r, S.pauta, JSON.stringify(S.flt), MP.mode, MP.hier].join('|');
  if (MP.upto == null || MP.upto > r[1] || MP.upto < r[0] || sig !== MP.sig) { mapStop(1); MP.upto = r[1]; }
  if (sig !== MP.sig) { MP.sig = sig;
    /* Viaje entre jerarquías, indicadores y periodos: cada publicación que sigue a la vista sale de donde estaba y viaja a su nueva rama; solo las nuevas brotan */
    const was = new Map(); if (MP.tree && !RM) MP.tree.leaves.forEach(l => { if (l.k > .3 && l.cx != null) was.set(l.o.i, l); });
    MP.tree = mapTree(all, M); MP.tree.uid = ++MP.tn; MP.tree.leaves.forEach(l => { const q = was.get(l.o.i); if (q) { l.fx = q.cx; l.fy = q.cy; l.fz = q.cz; l.k = q.k; l.m = 0; } }); MP.grow = RM ? 1 : was.size ? .3 : 0; if (MP.focus != null && !MP.tree.L1.some(x => String(x.id) === MP.focus)) { MP.focus = null; MP.to.zoom = 1; MP.to.tx = MP.to.tz = 0; }
    $('#mpL').innerHTML = MP.tree.L1.map((x, i) => `<button class="mlb" data-id="${x.id}" data-i="${i}"><i></i><span>${esc(x.name)}</span><b></b></button>`).join('') + '<div id="mpL2"></div>'; }
  const T = MP.tree; mapStats(T, M, MP.upto);
  /* Lo que el buscador dejó marcado (una ramita o una pieza) sigue marcado mientras siga en el árbol y su rama siga abierta */
  MP.mk = null; if (MP.mark) { const b = T.L1.find(x => String(x.id) === MP.mark.b), sub = b && MP.mark.s != null ? b.subs.find(x => String(x.id) === MP.mark.s) : null, leaf = b && MP.mark.o != null ? T.leaves.find(l => l.o.i === MP.mark.o) : null; if (MP.focus !== MP.mark.b || !(sub || leaf)) MP.mark = null; else MP.mk = { sub, leaf }; }
  mapPills(); $('#mpH').value = MP.hier; const geo = () => { mapSize(); const z = $('#mpAll').parentNode; MP.zrect = [z.offsetLeft, z.offsetTop, z.offsetWidth, z.offsetHeight]; };
  { const C = MP.col; MP.dk = (mapRGB(C.card) || '255').split(',')[0] < 90; MP.bark = MP.dk ? mpMix(mpMix(C.ink2, '#8a705c', .4), C.card, .42) : mpMix(C.ink2, '#7d624e', .42); MP.barkL = mpMix(MP.bark, '#ffffff', .5); MP.barkD = mpMix(MP.bark, '#100f2d', .55); }
  const fn = MP.focus != null ? T.L1.find(x => String(x.id) === MP.focus) : null, vis = (fn ? fn.posts : all).filter(o => o.w <= MP.upto), vals = vis.map(M.get), avg = mean(vals), hit = vals.filter(v => v >= M.meta).length;
  MP.l2 = fn ? fn.subs.slice(0, 10) : []; if (fn && MP.mk && MP.mk.sub && !MP.l2.includes(MP.mk.sub)) MP.l2.push(MP.mk.sub);
  { const pk = $('#mpPk'), l = MP.mk && MP.mk.leaf, key = l ? l.o.i + '|' + MP.mode : ''; if (pk.dataset.k !== key) { pk.dataset.k = key; pk.innerHTML = l ? `${pIc(l.o.p)}<span>${esc(FM[l.o.f])} · ${l.o.d}</span><b>${M.f(l.v)}</b><em>Ver pieza</em>` : ''; l && pk.setAttribute('aria-label', `Ver la pieza encontrada: ${PL[l.o.p]}, ${FM[l.o.f]}, ${l.o.d}`); MP.pkw = l ? pk.offsetWidth : 0; } pk.tabIndex = l ? 0 : -1;
    MP.mgone = MP.to.pitch > 1 || !T.leaves.length; $('#mpMn').classList.toggle('gone', MP.mgone); }
  $('#mpL2').innerHTML = fn ? MP.l2.map((s, j) => `<button class="mlb sub" data-sub="1" data-j="${j}"><i></i><span>${esc(s.name)}</span><b></b></button>`).join('') : '';
  /* Controles de tiempo */
  { const R = $('#mpR'); R.min = r[0]; R.max = r[1]; R.value = MP.upto; brDraw(T, r); }
  const hz = MP.view === 'h'; $('#mpEy').textContent = hz ? 'La superficie es el KPI: lo que lo supera sale a la luz' : 'Cada hoja es una publicación; el aro marca el KPI'; $('#mpC').setAttribute('aria-label', hz ? `Horizonte: cada ${H[5]} es una isla y cada columna, una publicación. Las que superan el KPI de ${M.meta}% salen del agua` : 'Árbol de publicaciones por rama contra el KPI'); $('#mpAll').textContent = hz ? `← Ver ${H[7] === 'Ninguna' ? 'todas las' : 'todos los'} ${H[6]}` : '← Ver todo el árbol';
  $('#mpAll').hidden = !fn; $('#mpHint').textContent = hz ? (clearTimeout(HZ.ht), HZ.ht = setTimeout(() => { const h = $('#mpHint'); h && MP.view === 'h' && h.classList.add('gone'); }, 9000), `Toca una columna para ver la publicación${HZ.maxPan ? ' · arrastra hacia los lados para ver más' : ''}`) : MP.to.pitch > 1 ? 'Desde arriba se ve cuántas publicaciones tiene cada rama; el color dice si cumplen' : 'Arrastra para girar · toca una rama para abrirla · toca una hoja para ver la publicación';
  $('#mpLg').innerHTML = hz ? `<span><i style="background:var(--accent)"></i>Supera el KPI de ${M.meta}%</span><span><i style="background:var(--mark);box-shadow:inset 0 0 0 1px var(--edge)"></i>Se quedó abajo</span><span>Más alto = más lo rebasa</span><span>Cada columna es una publicación</span>` : (MP.color === 'meta' ? `<span><i class="lf" style="background:var(--accent)"></i>Supera el KPI de ${M.meta}%</span><span><i class="lf" style="background:var(--mark)"></i>Se quedó abajo</span>` : PL.map((n, p) => all.some(o => o.p === p) ? `<span>${pIc(p)}${n}</span>` : '').join('')) + `<span><i style="border:1.5px dashed var(--ink2);border-radius:50%;background:none"></i>Aro del KPI</span><span>Hoja más grande = más alcance</span>`;
  /* Al entrar al espacio, el lienzo se mide al empezar el siguiente cuadro (junto con el acomodo que el navegador ya iba a hacer); después se mide al momento */
  if (MP.w) geo(); else { MP.zrect = MP.zrect || [0, 0, 0, 0]; rd(() => { $('#mpC') && geo(); }); }
  MP.cx = { vis, M, H, fn, per: rangeTxt(r) }; if (!MP.raf) MP.raf = requestAnimationFrame(mapFrame);
  yield 'mk';
  /* Lectura del periodo o de la rama abierta */
  const items = T.L1.filter(x => x.n).map(x => ({ key: String(x.id), id: x.id, label: x.name, v: x.v, n: x.n, sel: MP.focus === String(x.id) })).sort((a, b) => b.v - a.v), ok = items.filter(x => x.n >= MINN), hits = ok.filter(x => x.v >= M.meta);
  const pdM = items.length ? 0 : pendN(pool(r), MP.mode), noIG = !items.length && !pdM && MP.mode === 'er' && pool(r).length > 0, ttl = pdM ? `${fmt(pdM)} ${pdM === 1 ? 'publicación' : 'publicaciones'} de este corte todavía sin métricas` : noIG ? 'El ER básico se mide solo en el feed de Instagram y esta selección no tiene posts de feed' : !items.length ? `Sin ${M.unit} con este dato en el periodo` : !ok.length ? thinT(items[0], M.f) : !hits.length && ok.length === 1 ? `${ok[0].label} no llega a la meta de ${M.meta}%: se queda en ${M.f(ok[0].v)}` : !hits.length ? `${H[7]} de las ${ok.length} ${H[6]} llega a la meta de ${M.meta}%; ${ok[0].label} es la más cercana con ${M.f(ok[0].v)}`.replace(/^Ningún de las (\d+) (\S+) (.*) la más cercana/, 'Ninguno de los $1 $2 $3 el más cercano') : hits.length === ok.length ? `${ok.length === 1 ? ok[0].label + ' cumple' : 'Las ' + ok.length + ' ' + H[6] + ' cumplen'} la meta de ${M.meta}%`.replace(/^Las (\d+) (productos|tipos|formatos)/, 'Los $1 $2') : `${hits.length} de ${ok.length} ${H[6]} ${hits.length === 1 ? 'cumple' : 'cumplen'} la meta de ${M.meta}%; ${ok[ok.length - 1].label} queda más lejos con ${M.f(ok[ok.length - 1].v)}`;
  /* El titular responde la pregunta del espacio: cuántos contenidos superaron el KPI y de dónde salieron más */
  { const N = vals.length, u1 = M.unit.replace(/^(\w+?)s\b/, '$1'), fem = H[7] === 'Ninguna', gs = (fn ? fn.subs : T.L1).filter(x => x.h).sort((a, b) => b.h - a.h || b.n - a.n), a = gs[0], b = gs[1], pre = fn ? fn.name + ': ' : '', kp = `el KPI de ${M.meta}%`;
    const tail = !a || fn && fn.subs.filter(x => x.n).length < 2 || !fn && T.L1.filter(x => x.n).length < 2 ? '' : !b ? `; ${hit === 1 ? 'salió' : 'todos salieron'} de ${a.name}` : a.h > b.h ? `; de ${a.name} salieron más: ${fmt(a.h)}` : `; ${a.name} y ${b.name} aportaron más, ${fmt(a.h)} cada ${fn ? 'una' : fem ? 'una' : 'uno'}`;
    head($('#mpT'), !N ? ttl : N === 1 ? `${pre}El único ${u1} ${hit ? 'superó ' + kp + ' con ' + M.f(vals[0]) : 'se quedó en ' + M.f(vals[0]) + ', debajo d' + kp}` : !hit ? `${pre}Ningún contenido superó ${kp} entre los ${fmt(N)} ${M.unit}; el más cercano llegó a ${M.f(Math.max(...vals))}` : `${pre}${fmt(hit)} de ${fmt(N)} ${M.unit} ${hit === 1 ? 'superó' : 'superaron'} ${kp}${tail}`); }
  $('#mkE').textContent = `${M.long} · ${fn ? fn.name : 'todo el árbol'}`; head($('#mkT'), avg == null ? 'Sin dato' : avg >= M.meta ? `${(avg - M.meta).toFixed(1)} puntos arriba de la meta` : `${(M.meta - avg).toFixed(1)} puntos debajo de la meta`);
  if (avg == null) { const N = $('#mkN'); N.textContent = '—'; spring(N, 0, () => { N.textContent = '—'; }, { from: 0 }); } else count($('#mkN'), avg, MP.mode === 'vtr' ? 1 : 2, '%'); const pl = $('#mkP'); pl.textContent = avg == null ? 'Sin dato' : avg >= M.meta ? '✓ Cumple' : '! No cumple'; pl.className = 'pill ' + (avg == null ? 'flat' : avg >= M.meta ? 'good' : 'warn');
  $('#mkS').textContent = vals.length ? `${fmt(hit)} de ${fmt(vals.length)} ${M.unit} (${Math.round(hit / vals.length * 100)}%) quedan en la meta o arriba. El indicador dice ${M.simple}.` : noIG ? 'Quita el filtro de red o formato, o mira esta misma selección en Retención (VTR).' : pdM ? 'El indicador aparece en cuanto se capturen.' : '';
  $('#mkF').innerHTML = fn ? `<div class="find"><b>${esc(fn.name)} por dentro</b>${fn.subs.filter(s => s.n).slice(0, 6).map(s => `${esc(s.name)}: ${M.f(s.v)} en ${s.n}`).join(' · ') || 'Sin datos todavía.'}</div><button class="btn ghost" id="mkV" style="margin-top:8px">Ver sus ${fmt(vis.length)} publicaciones</button>` : '';
  if (noIG && pool(r).some(MAPM.vtr.ok)) { $('#mkF').innerHTML = '<button class="btn ghost" style="margin-top:8px">Ver Retención (VTR)</button>'; $('#mkF button').onclick = () => { MP.mode = 'vtr'; updMap(); }; }
  fn && $('#mkV').addEventListener('click', e => openSheet(e.currentTarget, b => { b.innerHTML = `<div class="eyebrow">Mapa de campañas · ${rangeTxt(r)}</div><h2>${esc(fn.name)}: ${fmt(vis.length)} publicaciones</h2>` + postTable([...vis].sort((a, b) => M.get(b) - M.get(a))); wireTable(b); }, fn.name));
  const er = MP.mode === 'er', pi = (er ? FM : PL).map((n, p) => { if (er) { const a = vis.filter(o => o.f === p).map(M.get); return { key: n, id: p, label: n, v: mean(a), n: a.length, sel: fHas('f', p) }; } const a = vis.filter(o => o.p === p).map(M.get); return { key: n, id: p, label: n, color: PCOL[p], pi: p, v: mean(a), n: a.length, sel: fHas('p', p) }; }).filter(x => x.n).sort((a, b) => b.v - a.v);
  const pmx = Math.max(M.meta * 1.25, ...pi.map(x => x.v));
  $('#mkBe').textContent = er ? 'Por formato' : 'Por red'; $('#mkBe').hidden = !pi.length;
  const duo = er ? opOf(vis, l => ({ v: mean(l.map(M.get)), n: l.length })) : null, rowB = (x, at) => { const few = x.n < MINN, okk = x.v >= M.meta; return `<button ${at} aria-pressed="${!!x.sel}"><span class="mn1">${x.pi != null ? pIc(x.id) : ''}${x.label}</span><b>${M.f(x.v)}</b><small class="mn3">${fmt(x.n)} ${M.unit}</small><span class="mn2 ${few ? '' : okk ? 'ok' : 'no'}">${few ? 'Pocos datos' : okk ? '✓ Cumple' : 'Debajo'}</span><span class="mtr"><u style="width:${Math.min(100, x.v / pmx * 100).toFixed(1)}%;" class="${few ? 'w' : okk ? 'y' : ''}"></u><em style="left:${(M.meta / pmx * 100).toFixed(1)}%"></em></span></button>`; };
  $('#mkB').innerHTML = pi.map(x => rowB(x, `data-p="${x.id}"`)).join('') + (duo ? '<div class="eyebrow" style="margin:10px 0 2px">Orgánico y con pauta</div>' + duo.map((x, k) => rowB({ ...x, label: k ? 'Con pauta' : 'Orgánico' }, `data-o="${k}"`)).join('') : '') || '<div class="note">Sin datos en este corte.</div>';
  $$('#mkB [data-o]').forEach(b => b.onclick = () => qpSet(b, { n: +b.dataset.o ? 'Con pauta' : 'Orgánico', l: vis.filter(o => !!o.paid === !!+b.dataset.o), m: 'er', ey: `Feed de Instagram · ${rangeTxt(r)}${fn ? ' · ' + fn.name : ''}` }));
  $$('#mkB [data-p]').forEach(b => b.onclick = () => qpEnt(b, er ? 'f' : 'p', +b.dataset.p, { ids: pi.map(x => x.id), m: MP.mode, use: QPU[MP.mode], src: f => vis.filter(f), prv: null, per: `${rangeTxt(r)}${fn ? ' · ' + fn.name : ''}` }));
  const allVis = all.filter(o => o.w <= MP.upto), aAvg = mean(allVis.map(M.get)), N = allVis.length, mi = $('#mi');
  if (fn && avg != null && avg < M.meta && N > vals.length && vals.length * (M.meta - avg) / N >= (MP.mode === 'vtr' ? .3 : .05)) $('#mkF').insertAdjacentHTML('afterbegin', `<div class="find"><b>Qué pasaría si llega a la meta</b>El promedio de todo el árbol pasaría de ${M.f(aAvg)} a ${M.f(aAvg + vals.length * (M.meta - avg) / N)}.</div>`);
  yield 'mc';
  mapCards();
  yield 'cz';
  czDraw(fn, H, r);
  yield 'mi';
  /* Lo que cuenta el árbol: lectura general de TODO lo publicado en el periodo (no solo del indicador a la vista).
     Cuántas publicaciones y cuánto alcance, dónde se concentran, y cómo va cada rama contra las dos metas. Ramas con 8 o más para opinar */
  { const V = MAPM.vtr, E = MAPM.er, gen = pool(r).filter(o => o.w <= MP.upto), k1 = H[1], n1 = H[3](), G = {}, fem = H[7] === 'Ninguna', art = fem ? 'la' : 'el', inTree = new Set(T.L1.map(x => String(x.id)));
    gen.forEach(o => { const g = G[o[k1]] || (G[o[k1]] = { key: String(o[k1]), label: mapName(n1[o[k1]]), n: 0, reach: 0, basic: 0, va: [], ea: [] }); g.n++; g.reach += o.reach || 0; g.basic += o.basic || 0; V.ok(o) && g.va.push(o.vtr); E.ok(o) && g.ea.push(o.er); });
    const br = Object.values(G).map(g => ({ ...g, vtr: mean(g.va), er: mean(g.ea), nv: g.va.length, ne: g.ea.length })).sort((a, b) => b.n - a.n), nG = gen.length, rG = br.reduce((t, x) => t + x.reach, 0);
    br.forEach(x => { x.vok = x.nv >= MINN; x.eok = x.ne >= MINN; x.vh = x.vok && x.vtr >= V.meta; x.eh = x.eok && x.er >= E.meta; x.both = x.vh && x.eh; x.sc = (x.vok ? x.vtr / V.meta : 0) + (x.eok ? x.er / E.meta : 0); });
    mi.hidden = br.length < 2;
    if (br.length >= 2) { const named = br.filter(x => x.label !== 'Sin dato'); let k = 0, acc = 0; while (k < br.length && acc < nG / 2) acc += br[k++].n;
      const kr = br.slice(0, k).reduce((t, x) => t + x.reach, 0), two = named.filter(x => x.vok && x.eok), both = two.filter(x => x.both), vB = br.filter(x => x.vok), eB = br.filter(x => x.eok), vH = vB.filter(x => x.vh).length, eH = eB.filter(x => x.eh).length;
      const vAll = mean(gen.filter(V.ok).map(o => o.vtr)), eAll = mean(gen.filter(E.ok).map(o => o.er)), topR = [...br].sort((a, b) => b.reach - a.reach)[0], pl = (n, a, b2) => n === 1 ? a : b2, share = (a, b2) => b2 ? Math.round(a / b2 * 100) : 0;
      $('#miE').textContent = `Lo que cuenta el árbol · todo lo publicado por ${H[5]} · ${MP.upto >= r[1] ? rangeTxt(r) : 'hasta ' + wkTxt(MP.upto)}`;
      const conc = k === 1 ? `${br[0].label} concentra` : `${k} de ${br.length} ${H[6]} concentran`, tail = !two.length ? '' : !both.length ? `; ${fem ? 'ninguna' : 'ninguno'} cumple las dos metas` : both.length === 1 ? `; solo ${both[0].label} cumple las dos metas` : `; ${both.length} de ${fem ? 'las' : 'los'} ${two.length} con datos suficientes cumplen las dos metas`;
      head($('#miT'), `${conc} ${k === 1 && br[0].n < nG * .55 || k > 1 ? 'la mitad' : shareTxt(br[0].n / nG)} de las ${fmt(nG)} publicaciones${tail}`);
      const reach2 = (B, h, u) => !B.length ? `Todavía ninguna rama junta ${MINN} ${u}.` : B.length === 1 ? `Solo ${esc(B[0].label)} junta ${MINN} ${u} o más y ${h ? 'llega' : 'queda debajo'}.` : `${h ? (h === B.length ? (fem ? 'Las ' : 'Los ') + h : h + ' de ' + B.length) : (fem ? 'Ninguna de las ' : 'Ninguno de los ') + B.length} ${H[6]} con ${MINN} ${u} o más ${h === 1 ? 'llega' : h ? 'llegan' : 'llega'}.`;
      const st = (v, K) => `<small class="${v >= K.meta ? 'ok' : ''}">${v >= K.meta ? '✓ Cumple' : 'Debajo'}</small>`;
      setH($('#miF'), `<div><span>Publicaciones</span><b>${fmt(nG)}</b><p>En ${br.length} ${H[6]}. ${k === 1 ? esc(br[0].label) + ' sola junta' : (fem ? 'Las ' : 'Los ') + k + ' más grandes juntan'} ${share(acc, nG)}%.</p></div>
        <div><span>Alcance</span><b>${rG >= 1e9 ? fmt(rG / 1e6) + ' M' : rpSh(rG)}</b><p>${rG ? `${esc(topR.label)} aporta ${share(topR.reach, rG)}%.${k > 1 ? ` ${fem ? 'Las ' : 'Los '}${k} con más publicaciones suman ${share(kr, rG)}%.` : ''}` : 'Sin alcance registrado.'}</p></div>
        <div><span>Retención · VTR 0 a 30 s</span><b>${vAll == null ? '—' : V.f(vAll) + st(vAll, V)}</b><p>${vAll == null ? 'Sin videos de 0 a 30 s en este corte.' : `Meta de ${V.meta}%. ${reach2(vB, vH, 'videos')}`}</p></div>
        <div><span>Interacción · ER básico</span><b>${eAll == null ? '—' : E.f(eAll) + st(eAll, E)}</b><p>${eAll == null ? 'Sin posts de feed de Instagram en este corte.' : `Meta de ${E.meta}% en el feed de Instagram. ${reach2(eB, eH, 'posts')}`}</p></div>`);
      /* Tarjetas: la más grande, la que mejor cumple, la que más pesa hacia abajo y la apuesta chica que rinde. Cada una con sus dos indicadores */
      const row = (x) => `<div class="insk"><i>Retención</i><u>${x.nv ? V.f(x.vtr) : '—'}</u><s class="${x.vh ? 'ok' : ''}">${!x.nv ? 'sin videos' : !x.vok ? 'pocos datos' : x.vh ? '✓ cumple' : 'debajo'}</s><i>Interacción</i><u>${x.ne ? E.f(x.er) : '—'}</u><s class="${x.eh ? 'ok' : ''}">${!x.ne ? 'sin posts' : !x.eok ? 'pocos datos' : x.eh ? '✓ cumple' : 'debajo'}</s></div>`;
      const cards = [], used = new Set(), add = (t, x, p) => { if (!x || used.has(x.key)) return; used.add(x.key); cards.push([t, x, p]); };
      const bigB = named[0]; bigB && add(`${fem ? 'La' : 'El'} ${H[5]} más grande`, bigB, `${fmt(bigB.n)} publicaciones: ${share(bigB.n, nG)}% del árbol y ${share(bigB.reach, rG)}% del alcance.`);
      const best = both.length ? [...both].sort((a, b) => b.n - a.n).find(x => !used.has(x.key)) : named.filter(x => (x.vh || x.eh) && !used.has(x.key)).sort((a, b) => b.sc - a.sc)[0];
      best && add(best.both ? 'Cumple las dos metas' : 'Lo que mejor rinde', best, best.both ? `Retiene e interactúa arriba de la meta en ${fmt(best.n)} publicaciones. ${both.length > 1 ? `Es ${art} más grande de ${fem ? 'las' : 'los'} ${both.length} que cumplen las dos.` : `Es ${fem ? 'la única' : 'el único'} que cumple las dos.`}` : `${best.vh ? `Sus videos retienen ${(best.vtr - V.meta).toFixed(1)} puntos arriba de la meta` : `Su interacción queda ${(best.er - E.meta).toFixed(2)} puntos arriba de la meta`} con ${fmt(best.n)} publicaciones.`);
      const nV = gen.filter(V.ok).length, nE = gen.filter(E.ok).length, drag = named.filter(x => !used.has(x.key)).map(x => { const dv = x.vok && !x.vh ? x.nv * (V.meta - x.vtr) / nV : 0, de = x.eok && !x.eh ? x.ne * (E.meta - x.er) / nE : 0; return dv / V.meta >= de / E.meta ? { x, d: dv, w: dv / V.meta, K: V, all: vAll, n: x.nv, v: x.vtr, what: 'retención' } : { x, d: de, w: de / E.meta, K: E, all: eAll, n: x.ne, v: x.er, what: 'interacción' }; }).filter(q => q.w > 0).sort((a, b) => b.w - a.w)[0];
      if (drag) { const bigD = drag.w >= .012; add(bigD ? 'Lo que más pesa hacia abajo' : 'Lo más lejos de la meta', drag.x, bigD ? `En ${drag.what} promedia ${drag.K.f(drag.v)} en ${fmt(drag.n)} ${drag.K.unit}. Si llegara a la meta, el promedio de todo el árbol pasaría de ${drag.K.f(drag.all)} a ${drag.K.f(drag.all + drag.d)}.` : `En ${drag.what} promedia ${drag.K.f(drag.v)} en ${fmt(drag.n)} ${drag.K.unit}. Por su tamaño mueve poco el promedio, pero es la rama que más lejos queda.`); }
      const medN = median(named.map(x => x.n)), small = named.filter(x => !used.has(x.key) && x.n <= medN && x.n < nG * .08 && (x.vh || x.eh) && !(x.vok && !x.vh) && !(x.eok && !x.eh)).sort((a, b) => b.sc - a.sc)[0];
      small && add('Poca apuesta, buen resultado', small, `Con solo ${fmt(small.n)} publicaciones ${small.both ? 'cumple las dos metas' : small.vh ? 'retiene arriba de la meta' : 'interactúa arriba de la meta'}. Vale probarla con más piezas antes de darla por segura.`);
      /* En un periodo corto ninguna rama junta datos para juzgarla: se nombran las que más pesaron */
      if (cards.length < 3) { const tB = [...named].sort((a, b) => b.basic - a.basic), bT = named.reduce((t, x) => t + x.basic, 0); const p = tB.find(x => !used.has(x.key)); p && p.basic && add(p === tB[0] ? 'Más interacciones básicas' : 'También sumó interacciones', p, `${fmt(p.basic)} interacciones básicas con ${p.n === 1 ? '1 publicación' : fmt(p.n) + ' publicaciones'}: ${share(p.basic, bT)}% del árbol.`); }
      if (cards.length < 3) { const tR = [...named].sort((a, b) => b.reach - a.reach), p = tR.find(x => !used.has(x.key)); p && p.reach && add(p === tR[0] ? 'Más alcance' : 'También llegó a mucha gente', p, `${fmt(p.reach)} de alcance con ${p.n === 1 ? '1 publicación' : fmt(p.n) + ' publicaciones'}: ${share(p.reach, rG)}% del árbol.`); }
      setH($('#miB'), cards.map(c => { const can = inTree.has(c[1].key); return `<${can ? 'button' : 'div'} class="ins"${can ? ` data-id="${esc(c[1].key)}"` : ''}><span>${c[0]}</span><b>${esc(c[1].label)}</b><p>${c[2]}</p>${row(c[1])}${can ? '<em>Ver esta rama en el árbol ↑</em>' : ''}</${can ? 'button' : 'div'}>`; }).join('')); } }
  yield 'mr';
  $('#mrE').textContent = `${M.long} por ${H[5]} · ${rangeTxt(r)}`; bars($('#mrB'), items, { id: 'mr' + MP.hier, max: T.vmax, meta: M.meta, unit: M.unit, fmt: M.f, cap: 12, pick: (i, b) => { const id = H[3]().indexOf(i.label), tree = () => { MP.focus === i.key || mapFocus(i.key); lzFlush(); const t = $('#mp'); t && scrollTo({ top: t.getBoundingClientRect().top + scrollY - 130, behavior: 'smooth' }); };
    if (id < 0) return tree(); qpEnt(b, H[1], id, { ids: items.map(x => H[3]().indexOf(x.label)).filter(x => x >= 0), name: x => H[3]()[x], m: MP.mode, use: QPU[MP.mode], acts: x => x === id ? [['Ver su rama en el árbol', tree]] : [] }); } });
  head($('#mrT'), ok.length > 1 ? `${ok[0].label} va al frente con ${M.f(ok[0].v)}; ${ok[ok.length - 1].label} cierra con ${M.f(ok[ok.length - 1].v)}` : ttl); sum('mr', ok.length ? `${hits.length} de ${ok.length} cumplen` : '', hits.length === ok.length ? 'good' : hits.length ? 'flat' : 'warn');
}
/* Las piezas que explican la rama abierta (o todo el árbol): el contenido se ve aquí mismo. Solo se vuelven a armar cuando cambia la selección */
function mapCards() { const c = MP.cx; if (!c || !$('#mcB')) return; const { vis, M, H, fn } = c, get = M.get, pl = vis.filter(o => (o.link || o.copy) && (MP.mode === 'er' ? o.er <= 100 : !(o.vtr > 100))), top = MP.cs === 'top', where = fn ? fn.name : c.per;
  const winA = vis.filter(o => get(o) >= M.meta), win = pl.filter(o => get(o) >= M.meta), low = pl.filter(o => get(o) < M.meta), near = top && !win.length, list = [...(top ? (near ? low : win) : low)].sort((a, b) => top ? get(b) - get(a) : get(a) - get(b)).slice(0, 5);
  $$('#mcS button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === MP.cs)); $('#mcE').textContent = `${M.long} · ${fn ? fn.name + ' · ' : ''}${c.per}`;
  const n2 = H[4](), k2 = H[2], kp = `el KPI de ${M.meta}%`, nW = winA.length, nL = vis.length - nW;
  head($('#mcT'), !list.length ? (top || !vis.length ? 'No hay piezas con link en esta selección' : `Todos los contenidos de ${where} superaron ${kp}`) : near ? `Ningún contenido de ${where} superó ${kp}; ${list.length === 1 ? 'este es el más cercano' : 'estos son los más cercanos'}` : top ? `${nW === 1 ? '1 contenido superó' : fmt(nW) + ' contenidos superaron'} ${kp}${nW > list.length ? `: ${list.length === 1 ? 'este es el que más lo rebasó' : 'estos ' + list.length + ' son los que más lo rebasaron'}` : ''}` : `${nL === 1 ? '1 contenido se quedó' : fmt(nL) + ' contenidos se quedaron'} debajo d${kp}${nL > list.length ? `; estos ${list.length} son los más bajos` : ''}`);
  { const all = top && !near ? winA : top ? [] : vis.filter(o => get(o) < M.meta), N = $('#mcN'), more = all.length > list.length; N.innerHTML = (more ? `<button class="btn ghost" id="mcAll">Ver los ${fmt(all.length)} ${top ? 'que superan el KPI' : 'que se quedaron abajo'}</button> ` : '') + (list.length ? `<span>${fn ? 'Abre otra isla o rama arriba para ver sus piezas.' : `Toca el nombre de ${H[7] === 'Ninguna' ? 'una' : 'un'} ${H[5]} arriba para ver solo sus piezas.`}</span>` : '');
    more && ($('#mcAll').onclick = e => openSheet(e.currentTarget, b => { b.innerHTML = `<div class="eyebrow">${M.long} · ${c.per}</div><h2>${fmt(all.length)} ${top ? 'superan ' : 'quedan debajo d'}${kp}${fn ? ' en ' + esc(fn.name) : ''}</h2>` + postTable([...all].sort((a, b) => top ? get(b) - get(a) : get(a) - get(b))); wireTable(b); }, top ? 'Superan el KPI' : 'Debajo del KPI')); }
  const sig = list.map(o => o.i).join(',') + '|' + MP.mode; if (sig === MP.csig) return; MP.csig = sig;
  const mcNew = setH($('#mcB'), list.map((o, i) => `<article class="cc" data-i="${o.i}">${cvHTML(o, PL[o.p], `${FM[o.f]} · ${o.d}`)}<div class="cmv"><span class="crk">${i + 1}</span><b>${M.f(get(o))}</b><span>${M.name}</span></div><p>${kpiTxt(get(o), M)}</p><small>${pIc(o.p)}${PL[o.p]} · ${FM[o.f]} · ${o.d}${!/^(sin dato|n\/?a)$/i.test(mapName(n2[o[k2]])) ? ' · ' + esc(mapName(n2[o[k2]])) : ''}</small><div class="cl">${o.link ? `<a href="${esc(o.link)}" target="_blank" rel="noopener" aria-label="Abrir en ${PL[o.p]}">Abrir ↗</a>` : ''}<button data-ficha="1">Ver datos</button></div></article>`).join(''));
  if (mcNew) $$('#mcB .cc').forEach(el => el.addEventListener('click', e => { if (ccHit(e) && !$('#mcB').classList.contains('fan')) openPost(P[+el.dataset.i], el); }));
  if (mcNew || !$('#mcB')._f) fan($('#mcB'), $('#mcR'), list, o => { const x = MP.mode === 'er' ? o.ix : o.vx, nm = mapName(n2[o[k2]]); return `<div class="eyebrow">${pIc(o.p)}${PL[o.p]} · ${esc(FM[o.f])} · ${o.paid ? 'con pauta' : 'orgánico'}</div><h3>${/^(sin dato|n\/?a)$/i.test(nm) ? wkTxt(o.w) : esc(nm)}</h3><div class="fanV"><b class="${get(o) >= M.meta ? 'ok' : ''}">${M.f(get(o))}</b><span>${M.name}<small>${kpiTxt(get(o), M)}</small></span></div>${(o.copy || '').trim() ? `<p>${esc(o.copy.trim())}</p>` : ''}<dl>${[['Interacciones básicas', fmt(o.basic)], ['Alcance', fmt(o.reach)], [MP.mode === 'er' ? 'VTR' : 'ER básico', pct(MP.mode === 'er' ? o.vtr : o.er)], ['Contra lo normal', x == null ? null : xTxt(x)], ['Fecha', o.d]].filter(r => r[1] != null && r[1] !== '—').map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl><div class="fanA"><button class="btn" data-o="${o.i}">Ver la ficha completa</button>${o.link ? `<a href="${esc(o.link)}" target="_blank" rel="noopener">Abrir en ${PL[o.p]} ↗</a>` : ''}</div>`; }, { w: w => w - 368 }); }

/* Proyección: gira sobre el eje vertical, inclina la cámara y aplica perspectiva */
function mapP(x, y, z) { const c = MP.cam; x = (x - c.tx) * .84; z = (z - c.tz) * .84; const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), X = x * cy - z * sy, Z = x * sy + z * cy, Yc = y - .6, cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), Y2 = Yc * cp + Z * sp, Z2 = -Yc * sp + Z * cp, k = 3.4 / (3.4 + Z2) * MP.sc * c.zoom; return [MP.w / 2 + X * k, MP.h * (.455 + .055 * Math.max(0, Math.min(1, (c.pitch - .3) / 1.1))) - Y2 * k, Z2, k / MP.sc]; }
function mapPick(px, py) { const T = MP.tree; if (!T) return null; let best = null, bd = 100; for (const l of T.leaves) { if (l.k < .5 || l.sx == null || l.fade < .5) continue; const d = (l.sx - px) ** 2 + (l.sy - py) ** 2; if (d < bd) { bd = d; best = l; } } return best; }
/* ---- Madera y hojas del árbol ----
   La madera se dibuja como volumen: un contorno que adelgaza hacia la punta, con luz de arriba a la izquierda.
   La hoja se pinta una vez por color, luz y tamaño, y de ahí se copia: dibujar miles cuesta menos que miles de círculos y nunca se ve pixelada. */
const MPMX = new Map(), mpMix = (a, b, t) => { const k = a + b + t; let v = MPMX.get(k); if (!v) { MPMX.size > 400 && MPMX.clear(); MPMX.set(k, v = mpMix0(a, b, t)); } return v; };
const mpMix0 = (a, b, t) => { const x = mapRGB(a), y = mapRGB(b); if (!x || !y) return a; const p = x.split(','), q = y.split(','); return '#' + p.map((v, i) => Math.round(+v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const MPLF = new Map(), MPLS = [20, 40, 80, 160];
function mpLeaf(col, lit, px) {
  const n = MPLS.find(s => s >= px) || 160, key = col + lit + '|' + n; let c = MPLF.get(key); if (c) return c;
  if (MPLF.size > 260) MPLF.clear();
  c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.scale(n, n);
  const up = mpMix(col, '#ffffff', [.12, .26, .42][lit]), dn = mpMix(col, '#100f2d', [.34, .18, .06][lit]), half = s => { g.beginPath(); g.moveTo(.02, .5); g.bezierCurveTo(.2, .5 + .34 * s, .62, .5 + .34 * s, .98, .5); g.closePath(); };
  let q = g.createLinearGradient(0, .5, .8, .2); q.addColorStop(0, mpMix(up, col, .6)); q.addColorStop(1, up); half(-1); g.fillStyle = q; g.fill();
  q = g.createLinearGradient(0, .5, .8, .8); q.addColorStop(0, dn); q.addColorStop(1, mpMix(dn, col, .55)); half(1); g.fillStyle = q; g.fill();
  g.beginPath(); g.moveTo(.02, .5); g.quadraticCurveTo(.5, .485, .95, .5); g.strokeStyle = mpMix(col, '#ffffff', .55); g.globalAlpha = .75; g.lineWidth = .022; g.stroke();
  if (n >= 80) { g.globalAlpha = .28; g.lineWidth = .011; for (let i = 1; i < 6; i++) for (const s of [-1, 1]) { const x = .1 + i * .13; g.beginPath(); g.moveTo(x, .5); g.quadraticCurveTo(x + .07, .5 + s * .06, x + .15, .5 + s * .17 * Math.sin(Math.PI * Math.min(.92, x + .1))); g.stroke(); } }
  MPLF.set(key, c); return c;
}
/* Un tramo de madera sobre una curva: P0 a P2 con P1 de control; w0 y w1 son grosores en unidades del árbol */
function mpLimb(g, P0, P1, P2, w0, w1, t1, c0, c1, lt, dk, min) {
  const N = 12, L = [], R = [], X = [], sc = MP.sc; let wm = 0;
  for (let i = 0; i <= N; i++) { const t = i / N * t1, u = 1 - t, p = mapP(u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1], u * u * P0[2] + 2 * u * t * P1[2] + t * t * P2[2]); X.push([p[0], p[1], Math.max(min, (w0 + (w1 - w0) * Math.pow(i / N, .8)) * p[3] * sc) / 2]); }
  for (let i = 0; i <= N; i++) { const a = X[Math.max(0, i - 1)], b = X[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, r = X[i][2]; wm = Math.max(wm, r); X[i][3] = -dy / m; X[i][4] = dx / m; }
  const band = (s0, s1) => { g.beginPath(); for (let i = 0; i <= N; i++) { const p = X[i]; i ? g.lineTo(p[0] + p[3] * p[2] * s0, p[1] + p[4] * p[2] * s0) : g.moveTo(p[0] + p[3] * p[2] * s0, p[1] + p[4] * p[2] * s0); } for (let i = N; i >= 0; i--) { const p = X[i]; g.lineTo(p[0] + p[3] * p[2] * s1, p[1] + p[4] * p[2] * s1); } g.closePath(); };
  const a = X[0], b = X[N], gr = g.createLinearGradient(a[0], a[1], b[0] + .01, b[1] + .01); gr.addColorStop(0, c0); gr.addColorStop(1, c1); band(-1, 1); g.fillStyle = gr; g.fill();
  if (wm > 1.3) { const A = g.globalAlpha, s = a[3] * -.6 + a[4] * -.8 + X[N >> 1][3] * -.6 + X[N >> 1][4] * -.8 > 0 ? 1 : -1; g.globalAlpha = A * .34; g.fillStyle = dk; band(-s, -s * .25); g.fill(); g.globalAlpha = A * .38; g.fillStyle = lt; band(s * .82, s * .32); g.fill(); g.globalAlpha = A; }
}
function mapFrame() {
  const cv = $('#mpC'); if (S.space !== 'map' || !cv || !MP.tree) { MP.raf = 0; return; } MP.raf = requestAnimationFrame(mapFrame); if (MP.off) return; if (!(MP.w && MP.h)) { mapSize(); if (!(MP.w && MP.h)) return; }
  if (MP.view === 'h') { brStep(); return hzFrame(cv); }
  /* En teléfono, con el árbol ya quieto, basta un cuadro sí y uno no: el giro lento se ve igual y el equipo descansa */
  brStep(); if (TCH && !MP.play && !MP.drag && MP.grow > .985 && Math.abs(MP.to.yaw - MP.cam.yaw) < .03 && Math.abs(MP.to.zoom - MP.cam.zoom) < .01 && (MP.odd = !MP.odd)) return;
  const T = MP.tree, M = MAPM[MP.mode], c = MP.cam, to = MP.to, C = MP.col, g = cv.getContext('2d'), d = MP.d || 1, e = RM ? 1 : .12;
  if (MP.auto && !MP.drag) to.yaw += MP.play ? .0036 : .0014; c.yaw += (to.yaw - c.yaw) * e; c.pitch += (to.pitch - c.pitch) * e; c.zoom += (to.zoom - c.zoom) * e; c.tx += (to.tx - c.tx) * e; c.tz += (to.tz - c.tz) * e; MP.grow += (1 - MP.grow) * (RM ? 1 : .035);
  const top = Math.max(0, Math.min(1, (c.pitch - .3) / 1.1)); MP.sc = Math.min(MP.w * (MP.w < 520 ? .5 : .37), MP.h * (.47 - .03 * top)); const G = MP.grow, gb = Math.min(1, G * 1.7), foc = MP.focus;
  T.L1.forEach(x => { x.g = x.g == null || RM ? +!!x.n : x.g + (+!!x.n - x.g) * .075; x.y += (x.ty - x.y) * e; x.fd = (x.fd ?? 1) + ((foc == null || String(x.id) === foc ? 1 : .08) - (x.fd ?? 1)) * e; x.subs.forEach(s => s.y += (s.ty - s.y) * e); });
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, MP.w, MP.h); g.lineCap = 'round'; g.lineJoin = 'round';
  /* El aro se parte en dos: la mitad de atrás se dibuja antes que el árbol y la de enfrente después */
  const ring = (y, rad, dash, col, lw, side) => { const z0 = mapP(0, y, 0)[2]; let pen = 0; g.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, p = mapP(Math.cos(a) * rad, y, Math.sin(a) * rad), ok = side == null || (p[2] >= z0) === (side > 0); if (!ok) { pen = 0; continue; } pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); pen = 1; } g.setLineDash(dash); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); g.setLineDash([]); };
  const ym = T.Y(M.meta), dark = MP.dk, now = performance.now() / 1000, sway = RM ? 0 : 1;
  /* Suelo: un claro de luz con la sombra de la copa. Sin textura, para que no compita con las hojas */
  { const o = mapP(0, 0, 0), rx = 1.12 * .84 * MP.sc * o[3], ry = Math.max(.06, Math.sin(c.pitch)), inkc = mapRGB(dark ? '#a1d9f5' : C.ink) || '20,24,40'; g.save(); g.translate(o[0], o[1]); g.scale(1, ry); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx * 1.25); gr.addColorStop(0, `rgba(${inkc},${dark ? .1 : .075})`); gr.addColorStop(.55, `rgba(${inkc},${dark ? .045 : .035})`); gr.addColorStop(1, `rgba(${inkc},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx * 1.25, 0, 6.2832); g.fill(); g.restore();
    const sh = MP.shd || (MP.shd = (() => { const s = document.createElement('canvas'); s.width = s.height = 96; const q = s.getContext('2d'), r = q.createRadialGradient(48, 48, 0, 48, 48, 48); r.addColorStop(0, 'rgba(18,17,52,1)'); r.addColorStop(.5, 'rgba(18,17,52,.42)'); r.addColorStop(1, 'rgba(18,17,52,0)'); q.fillStyle = r; q.fillRect(0, 0, 96, 96); return s; })());
    const blob = (x, z, w, a) => { const p = mapP(x, 0, z), r = w * MP.sc * p[3]; g.globalAlpha = a; g.drawImage(sh, p[0] - r, p[1] - r * ry, r * 2, r * 2 * ry); }; blob(.03, 0, .34, (dark ? .6 : .26) * gb); T.L1.forEach(x => x.subs.forEach(s => { if (s.n) blob(s.x, s.z, .1 + Math.min(.16, .02 * Math.sqrt(s.n)), Math.min(dark ? .4 : .16, .03 + .012 * Math.sqrt(s.n)) * x.fd * Math.min(1, G * 1.4)); })); g.globalAlpha = 1; }
  ring(0, 1.12, [], C.line, 1); ring(ym, 1.12, [5, 5], C.ink2, 1.2, 1);
  if (top < .6) { const lx = c.tx - 1.12 * Math.cos(c.yaw), lz = c.tz + 1.12 * Math.sin(c.yaw), p = mapP(lx, ym, lz), p0 = mapP(lx, 0, lz), txt = `KPI ${M.meta}%`; g.globalAlpha = 1 - top / .6; g.font = '600 11px Montserrat, sans-serif'; const tw = g.measureText(txt).width; g.fillStyle = C.ink2; g.textAlign = 'right'; g.fillText(txt, Math.max(tw + 6, p[0] - 8), p[1] - 6); MP.trect = [Math.max(tw + 6, p[0] - 8) - tw - 4, p[1] - 20, tw + 8, 20]; g.fillStyle = C.ink3; g.font = '500 10.5px Montserrat, sans-serif'; g.fillText('0%', Math.max(24, p0[0] - 8), p0[1] + 4); g.globalAlpha = 1; }
  /* Madera: el tronco sube hasta donde llegan sus ramas y cada rama nace a la altura que le toca */
  const bark = MP.bark, lt = MP.barkL, dk2 = MP.barkD, live = T.L1.filter(x => x.n), topY = MP.tY = (MP.tY || .5) + (Math.min(1.06, Math.max(.4, ...live.map(x => x.ty - .13))) - (MP.tY || .5)) * e, tw0 = .05 + Math.min(.035, .0009 * Math.sqrt(T.leaves.length) * 1.1), tz = mapP(0, .4, 0)[2];
  const bx = y => .022 * Math.sin(y * 5.2), bz = y => .018 * Math.sin(y * 3.7 + 1), tone = n => MP.color === 'meta' && n.v != null && n.v >= M.meta ? C.accent : C.mark;
  const limbs = side => T.L1.forEach(x => { if (x.g < .02 || (mapP(x.x, x.y, x.z)[2] >= tz) !== (side > 0)) return; const y0 = Math.max(.1, Math.min(topY * .97, x.y - .16 - .1 * (x.y > .5 ? 1 : .4))), w0 = Math.min(.034, .009 + .0032 * Math.sqrt(x.n)), w1 = w0 * .5, tn = mpMix(bark, tone(x), .7); g.globalAlpha = x.fd;
    mpLimb(g, [bx(y0), y0, bz(y0)], [x.x * .5, y0 + (x.y - y0) * .28, x.z * .5], [x.x, x.y, x.z], w0 * (.4 + .6 * x.g), w1 * (.4 + .6 * x.g), gb * x.g, bark, tn, lt, dk2, .9);
    if (G > .4 && x.g > .45) x.subs.forEach(s => { if (!s.n) return; mpLimb(g, [x.x, x.y, x.z], [x.x + (s.x - x.x) * .58 - s.sg * (s.z - x.z) * .22, s.y < x.y ? x.y + .05 : x.y + (s.y - x.y) * .28, x.z + (s.z - x.z) * .58 + s.sg * (s.x - x.x) * .22], [s.x, s.y, s.z], Math.min(w1, .005 + .002 * Math.sqrt(s.n)), .0032, Math.min(1, (G - .4) * 2.5, (x.g - .45) * 1.9), tn, mpMix(bark, tone(s), .85), lt, dk2, .7); }); });
  const trunk = () => { const f = MP.tf = (MP.tf || 0) + ((foc == null ? 0 : .55) - (MP.tf || 0)) * e, tk = f > .01 ? mpMix0(MP.bark, C.card, f) : MP.bark, lt = f > .01 ? mpMix0(MP.barkL, C.card, f) : MP.barkL, dk2 = f > .01 ? mpMix0(MP.barkD, C.card, f) : MP.barkD, bark = tk; g.globalAlpha = 1; for (let i = 0; i < 7; i++) { const a = i * .8976 + .3, r = .1 + .05 * ((i * 7) % 3) / 2; mpLimb(g, [Math.cos(a) * tw0 * .2, .055, Math.sin(a) * tw0 * .2], [Math.cos(a) * r * .45, .008, Math.sin(a) * r * .45], [Math.cos(a) * r, 0, Math.sin(a) * r], tw0 * .62, .005, Math.min(1, gb * 1.4), bark, mpMix(bark, C.card, .25), lt, dk2, .8); }
    const H = topY * gb, seg = 5, W = y => { const t = y / topY; return tw0 * (1 + .75 * Math.exp(-t * 9)) * (1 - .93 * Math.pow(Math.min(1, t), 1.15)); }; for (let i = 0; i < seg; i++) { const a = H * i / seg, b = H * (i + 1.04) / seg, m = (a + b) / 2; mpLimb(g, [bx(a), a, bz(a)], [bx(m), m, bz(m)], [bx(b), b, bz(b)], W(a), W(Math.min(H, b)), 1, bark, bark, lt, dk2, 1); }
    if (top < .7) { const A = g.globalAlpha; g.lineWidth = .8; g.strokeStyle = dk2; for (let j = -2; j <= 2; j++) { g.globalAlpha = A * .22 * (1 - top); g.beginPath(); for (let i = 0; i <= 16; i++) { const y = H * .9 * i / 16, p = mapP(bx(y), y, bz(y)), o = W(y) * MP.sc * p[3] / 2 * (j * .32 + .09 * Math.sin(y * 34 + j * 2.1)); i ? g.lineTo(p[0] + o, p[1]) : g.moveTo(p[0] + o, p[1]); } g.stroke(); } } g.globalAlpha = 1; };
  /* Hojas: primero se calcula dónde va cada una; las que viajan de otra rama llegan volando */
  const lv = T.leaves; for (const l of lv) { const want = l.on && (G > .62 || l.fx != null) ? 1 : 0; l.k += (want - l.k) * (RM ? 1 : .09 + (l.o.i % 7) * .012); l.fade = l.s.parent.fd; let x = l.x, y = T.Y(l.v), z = l.z; l.tr = 1;
    if (l.fx != null) { l.m += (1 - l.m) * (.05 + (l.o.i % 7) * .007); const m = l.m; if (m > .997) l.fx = null; else { x = l.fx + (x - l.fx) * m; z = l.fz + (z - l.fz) * m; y = l.fy + (y - l.fy) * m + Math.sin(m * Math.PI) * .09; l.tr = m * m * Math.min(1, Math.max(0, (G - .45) * 2.5)); } }
    l.cx = x; l.cy = y; l.cz = z; const p = mapP(x, y, z); l.sx = p[0]; l.sy = p[1]; l.sz = p[2]; l.sk = p[3]; }
  T.L1.forEach(x => x.subs.forEach(s => { s.p = mapP(s.x, s.y, s.z); }));
  /* Tallos: un solo trazo por rama y por lado, en vez de uno por hoja */
  const stems = side => { if (c.pitch > 1.2) return; g.lineWidth = .75; g.strokeStyle = bark; T.L1.forEach(b => { if (!b.n) return; g.globalAlpha = (dark ? .34 : .26) * b.fd * Math.min(1, G); g.beginPath(); b.subs.forEach(s => { for (const l of s.lv) { if (l.k < .4 || l.tr < .4 || (l.sz >= tz) !== (side > 0)) continue; const a = s.p; g.moveTo(a[0], a[1]); g.quadraticCurveTo(a[0] + (l.sx - a[0]) * .72, a[1] + (l.sy - a[1]) * .3, l.sx, l.sy); } }); g.stroke(); }); };
  const ord = lv.filter(l => l.k > .02).sort((a, b) => b.sz - a.sz), zq = Math.sqrt(c.zoom), many = Math.max(1, Math.min(1.25, 1.27 - ord.length / 6000)) * (MP.w < 520 ? .74 : 1);
  const leaves = side => { for (const l of ord) { if ((l.sz >= tz) !== (side > 0)) continue; const rr = l.rad * l.k * l.sk * zq * many, a0 = l.s.p, dx = l.sx - a0[0], dy = l.sy - a0[1], far = Math.abs(dx) + Math.abs(dy) > 3;
      const an = (far ? Math.atan2(dy, dx * 1.5) : -1.2) + (l.h1 - .5) * 1.5 + sway * .1 * Math.sin(now * 1.25 + l.h2 * 6.28 + l.x * 2), L = rr * 4.1, W = L * (.66 + .34 * Math.sin(l.h2 * 6.28 + sway * now * .5)), ca = Math.cos(an) * d, sa = Math.sin(an) * d;
      g.globalAlpha = Math.min(1, l.fade + .02) * (.66 + .34 * Math.min(1, 1.2 - l.sz * .35)) * (MP.only && l.v < M.meta ? .12 : 1); g.setTransform(ca * L, sa * L, -sa * W, ca * W, l.sx * d, l.sy * d); g.drawImage(mpLeaf(MP.color === 'meta' ? (l.v >= M.meta ? C.accent : C.mark) : PCOL[l.o.p], l.sz > tz + .25 ? 0 : l.h1 > .55 ? 2 : 1, L * d), -.5, -.5, 1, 1); } g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; };
  limbs(1); stems(1); leaves(1); trunk(); limbs(-1); stems(-1); leaves(-1); g.globalAlpha = 1; ring(ym, 1.12, [5, 5], C.ink2, 1.2, -1);
  /* Brote: un pulso en la punta de la rama que acaba de nacer */
  T.L1.forEach(x => { if (!x.born) return; const t = (performance.now() - x.born) / 1300; if (t > 1 || RM) { x.born = 0; return; } const p = mapP(x.x, x.y, x.z); g.globalAlpha = (1 - t) * .8; g.beginPath(); g.arc(p[0], p[1], 5 + t * 26, 0, 6.2832); g.strokeStyle = C.accent; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; });
  if (MP.hover && MP.hover.k > .5) { const l = MP.hover; g.globalAlpha = 1; g.beginPath(); g.arc(l.sx, l.sy, l.rad * l.sk * Math.sqrt(c.zoom) + 4, 0, 6.2832); g.strokeStyle = C.ink; g.lineWidth = 1.6; g.stroke(); }
  const mk = MP.mk, ml = mk && mk.leaf && mk.leaf.k > .5 ? mk.leaf : null;
  if (ml) { const t = RM ? .4 : (performance.now() % 1700) / 1700, r0 = ml.rad * ml.sk * Math.sqrt(c.zoom); g.globalAlpha = 1; g.strokeStyle = C.ink; g.beginPath(); g.arc(ml.sx, ml.sy, r0 + 4.5, 0, 6.2832); g.lineWidth = 2; g.stroke(); g.globalAlpha = (1 - t) * .5; g.beginPath(); g.arc(ml.sx, ml.sy, r0 + 5 + t * 17, 0, 6.2832); g.lineWidth = 1.5; g.stroke(); }
  if (mk && mk.sub && mk.sub.n) { const p = mapP(mk.sub.x, mk.sub.y, mk.sub.z); g.globalAlpha = 1; g.beginPath(); g.arc(p[0], p[1], 7, 0, 6.2832); g.strokeStyle = C.ink; g.lineWidth = 2; g.stroke(); }
  g.globalAlpha = 1;
  /* Etiquetas: solo las que caben sin encimarse; la rama abierta manda */
  const placed = [], lab = $$('#mpL > .mlb'), put = (b, n, pri) => { if (!n.n || G < .5 || !pri && n.n < MINN && n.parent == null) { b.style.opacity = 0; b.style.pointerEvents = 'none'; return; } const p = mapP(n.x, n.y, n.z), txt = n.name.length > 26 ? n.name.slice(0, 25) + '…' : n.name, w = txt.length * 6.4 + 78 + (n.h != null ? 44 + 6.4 * String(n.h + '' + n.n).length : 0), hh = 26, left = p[0] > MP.w / 2, at = (x, y) => x < 4 || x + w > MP.w - 4 || y < 4 || y + hh > MP.h - 4 || placed.some(q => x < q[0] + q[2] && x + w > q[0] && y < q[1] + q[3] && y + hh > q[1]); let x = left ? p[0] + 10 : p[0] - w - 10, y = p[1] - hh / 2;
    /* Una etiqueta que manda (rama abierta o lo que marcó el buscador) busca otro lado antes de encimarse con el minimapa, el buscador o la ficha */
    let hit = at(x, y); if (hit && pri) for (const q of [[left ? p[0] - w - 10 : p[0] + 10, y], [x, y - 32], [x, y + 32], [left ? p[0] - w - 10 : p[0] + 10, y - 32], [left ? p[0] - w - 10 : p[0] + 10, y + 32]]) if (!at(q[0], q[1])) { x = q[0]; y = q[1]; hit = false; break; }
    if (hit && !pri) { b.style.opacity = 0; b.style.pointerEvents = 'none'; return; }
    placed.push([x, y, w, hh]); b.style.opacity = 1; b.style.pointerEvents = 'auto'; b.style.transform = `translate(${Math.max(4, Math.min(MP.w - w - 4, x)).toFixed(1)}px,${Math.max(4, y).toFixed(1)}px)`; const sp = b.children; if (sp[1]._t !== txt) { sp[1]._t = txt; sp[1].textContent = txt; } const vt = n.h != null ? `${fmt(n.h)} de ${fmt(n.n)} · ${M.f(n.v)}` : M.f(n.v); if (sp[2].textContent !== vt) sp[2].textContent = vt; b.classList.toggle('ok', n.v >= M.meta); b.classList.toggle('on', pri === 2); };
  /* El minimapa y la ficha de la pieza encontrada ocupan su lugar antes que las etiquetas */
  if (!MP.mgone && MP.mrect) placed.push(MP.mrect); MP.srect && placed.push(MP.srect); MP.trect && top < .6 && placed.push(MP.trect); MP.zrect && placed.push(MP.zrect);
  { const pk = $('#mpPk'); if (pk) { if (ml) { const w = MP.pkw || 190; let x = ml.sx + 16 + w > MP.w - 6 ? ml.sx - 16 - w : ml.sx + 16, y = Math.max(4, Math.min(MP.h - 30, ml.sy - 13)); if (x < 4) { x = Math.max(4, Math.min(MP.w - w - 4, ml.sx - w / 2)); y = ml.sy - 46 < 4 ? ml.sy + 20 : ml.sy - 46; } pk.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; placed.push([x, y, w, 26]); } pk.style.opacity = ml ? 1 : 0; pk.style.pointerEvents = ml ? 'auto' : 'none'; } }
  const hv = MP.mh && MP.mh.n ? MP.mh : null, hi = hv ? T.L1.indexOf(hv) : -1;
  if (foc != null) { const fx = T.L1.find(x => String(x.id) === foc); lab.forEach((b, i) => { if (T.L1[i] === fx || i === hi) put(b, T.L1[i], 2); else { b.style.opacity = 0; b.style.pointerEvents = 'none'; } });
    const l2 = MP.l2 || [], lb2 = $$('#mpL2 .mlb'), mj = mk && mk.sub ? l2.indexOf(mk.sub) : -1; if (fx) { mj >= 0 && lb2[mj] && put(lb2[mj], l2[mj], 2); lb2.forEach((b, j) => j !== mj && l2[j] && put(b, l2[j], 0)); } }
  else { hi >= 0 && lab[hi] && put(lab[hi], hv, 2); lab.forEach((b, i) => i !== hi && put(b, T.L1[i], 0)); }
  mapMini();
}

/* ---- Buscador del árbol: ramas, ramitas y piezas (por su texto, el ID de su liga o su fecha).
   Busca solo en lo que el árbol tiene a la vista, así que obedece al centro de control ---- */
const mapRGB = c => { const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c || ''); if (!m) return null; const hx = m[1].length === 3 ? [...m[1]].map(x => x + x).join('') : m[1]; return [0, 2, 4].map(i => parseInt(hx.slice(i, i + 2), 16)).join(','); };
const mapNorm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function mapFind(raw) {
  const T = MP.tree, M = MAPM[MP.mode], q = mapNorm(raw.trim()), out = []; if (!T || !q) return { out, q: '' };
  const st = n => sg1(`${M.name} ${M.f(n.v)} · ${fmt(n.n)} ${M.unit}`), txt = o => mapNorm((o.copy || '') + ' ' + (o.link || '') + ' ' + o.d);
  for (const x of T.L1) if (x.n && out.length < 4 && mapNorm(x.name).includes(q)) out.push({ k: 'b', n: x, t: x.name, m: st(x), b: x.id });
  let ns = 0; for (const x of T.L1) for (const s of x.subs) if (s.n && ns < 4 && mapNorm(s.name).includes(q)) { ns++; out.push({ k: 's', n: s, t: s.name, m: `En ${x.name} · ${st(s)}`, b: x.id, s: s.id }); }
  if (q.length >= 3) { T.ix ||= T.leaves.map(l => ({ l, s: txt(l.o) })).sort((a, b) => b.l.o.w - a.l.o.w || b.l.o.i - a.l.o.i); let np = 0;
    for (const x of T.ix) { const i = x.s.indexOf(q); if (i < 0) continue; const o = x.l.o, cp = o.copy || '', a = Math.max(0, i - 24);
      out.push({ k: 'p', o, b: x.l.s.parent.id, t: i < cp.length ? (a ? '…' : '') + cp.slice(a, a + 70).replace(/\s+/g, ' ') + (a + 70 < cp.length ? '…' : '') : cp ? cp.slice(0, 60).replace(/\s+/g, ' ') + (cp.length > 60 ? '…' : '') : 'Pieza sin texto', m: `${PL[o.p]} · ${FM[o.f]} · ${o.d} · ${M.name} ${M.f(x.l.v)}` }); if (++np >= 5) break; } }
  let note = '';
  if (!out.length) { if (q.length < 3) note = 'Ninguna rama con ese nombre. Para buscar una pieza escribe al menos 3 letras.';
    else { const all = pool(range()), ot = MP.mode === 'vtr' ? 'er' : 'vtr', O = MAPM[ot], n2 = all.filter(o => O.ok(o) && !M.ok(o) && txt(o).includes(q)).length;
      note = n2 ? `Nada en este árbol. ${n2 === 1 ? 'Una pieza coincide' : fmt(n2) + ' piezas coinciden'} en el árbol de ${ot === 'er' ? 'Interacción (ER básico)' : 'Retención (VTR)'}. <button type="button" data-sw="${ot}">Ver ese árbol</button>`
        : all.some(o => txt(o).includes(q)) ? `Nada en este árbol. Hay piezas que coinciden, pero no entran a este indicador (${M.long}).`
        : P.some(o => txt(o).includes(q)) ? 'Nada en este árbol. Hay piezas que coinciden, pero quedan fuera del periodo o de los filtros del centro de control.' : 'Nada en la base con ese texto.'; } }
  return { out, q, note };
}
function mapTools() {
  const inp = $('#mpQ'), L = $('#mpQl'), X = $('#mpQx'), isOpen = () => L.classList.contains('in');
  const shut = () => { L.classList.remove('in'); inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
  const draw = () => { const { out, q, note } = mapFind(inp.value); MP.qr = out; MP.qi = Math.max(0, Math.min(MP.qi, out.length - 1)); X.hidden = !inp.value; if (!q) return shut();
    const M = MAPM[MP.mode], kn = MAPH[MP.hier][0].split(' y ').map(s => s[0].toUpperCase() + s.slice(1));
    L.innerHTML = out.map((x, i) => `<button type="button" role="option" id="mpQo${i}" data-i="${i}" class="${x.k}" aria-selected="${i === MP.qi}"><span class="msi">${x.k === 'p' ? pIc(x.o.p) : `<i class="${x.n.v >= M.meta ? 'ok' : ''}"></i>`}</span><span class="mst"><b>${esc(x.t)}</b><small>${esc(x.m)}</small></span><em>${x.k === 'b' ? kn[0] : x.k === 's' ? kn[1] : 'Pieza'}</em></button>`).join('') + (note ? `<div class="msn">${note}</div>` : '');
    L.classList.add('in'); inp.setAttribute('aria-expanded', 'true'); out.length ? inp.setAttribute('aria-activedescendant', 'mpQo' + MP.qi) : inp.removeAttribute('aria-activedescendant'); };
  const pick = i => { const x = MP.qr[i]; if (!x) return; MP.mark = x.k === 'b' ? null : x.k === 's' ? { b: String(x.b), s: String(x.s) } : { b: String(x.b), o: x.o.i };
    if (x.k === 'p' && x.o.w > MP.upto) { mapStop(1); MP.upto = range()[1]; } if (x.k !== 'p') inp.value = x.t; X.hidden = !inp.value; shut(); inp.blur(); $('#mpHint').classList.add('gone'); mapFocus(x.b, true); };
  const clear = () => { inp.value = ''; X.hidden = true; shut(); if (MP.mark) { MP.mark = null; updMap(); } };
  inp.addEventListener('input', () => { MP.qi = 0; draw(); }); inp.addEventListener('focus', () => { inp.value.trim() && draw(); }); inp.addEventListener('blur', () => setTimeout(shut, 160));
  inp.addEventListener('keydown', e => { const n = MP.qr.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!isOpen()) draw(); else if (n) { MP.qi = (MP.qi + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; $$('button[role=option]', L).forEach((b, i) => { b.setAttribute('aria-selected', i === MP.qi); i === MP.qi && b.scrollIntoView({ block: 'nearest' }); }); inp.setAttribute('aria-activedescendant', 'mpQo' + MP.qi); } }
    else if (e.key === 'Enter') { e.preventDefault(); isOpen() ? pick(MP.qi) : draw(); }
    else if (e.key === 'Escape') { isOpen() ? shut() : inp.value ? clear() : inp.blur(); }
    e.stopPropagation(); });
  L.addEventListener('mousedown', e => e.preventDefault());
  L.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.sw) { MP.mode = b.dataset.sw; updMap(); MP.qi = 0; draw(); inp.focus(); } else pick(+b.dataset.i); });
  X.addEventListener('click', () => { clear(); inp.focus(); });
  $('#mpPk').addEventListener('click', e => { const l = MP.mk && MP.mk.leaf; l && openPost(l.o, e.currentTarget); });
  /* Minimapa: un toque abre la rama (o regresa a todo el árbol), arrastrar gira la cámara hacia ese lado */
  const mc = $('#mpMc'); let md = null;
  const at = e => { const b = mc.getBoundingClientRect(), R = b.width / 2, sc = (R - 9) / 1.2, x = (e.clientX - b.left - R) / sc, z = -(e.clientY - b.top - R) / sc, rr = Math.hypot(x, z); let a = Math.atan2(z, x); if (a < 0) a += 2 * Math.PI; const T = MP.tree;
    return { rr, a, n: T && rr > .18 && rr < 1.3 ? T.L1.find(n => n.n && a >= n.a - n.w / 2 && a < n.a + n.w / 2) || null : null }; };
  mc.addEventListener('pointerdown', e => { md = { x: e.clientX, y: e.clientY, mv: 0 }; mc.setPointerCapture(e.pointerId); });
  mc.addEventListener('pointermove', e => { const hh = at(e);
    if (md) { md.mv += Math.abs(e.clientX - md.x) + Math.abs(e.clientY - md.y); md.x = e.clientX; md.y = e.clientY;
      if (md.mv > 5 && hh.rr > .12) { let y = -Math.PI / 2 - hh.a; while (y - MP.cam.yaw > Math.PI) y -= 2 * Math.PI; while (y - MP.cam.yaw < -Math.PI) y += 2 * Math.PI; MP.to.yaw = y; MP.auto = false; MP.mh = null; $('#mpHint').classList.add('gone'); } return; }
    MP.mh = e.pointerType === 'mouse' ? hh.n : null; mc.style.cursor = hh.n || MP.focus != null ? 'pointer' : 'grab'; });
  mc.addEventListener('pointerup', e => { const d = md; md = null; if (!d || d.mv > 5) return; const hh = at(e); if (hh.n) mapFocus(String(hh.n.id) === MP.focus ? null : hh.n.id); else if (MP.focus != null) mapFocus(null); });
  mc.addEventListener('pointercancel', () => { md = null; }); mc.addEventListener('pointerleave', () => { MP.mh = null; });
}
/* Minimapa: el árbol visto desde arriba y quieto. El abanico marca desde dónde mira la cámara; la rama abierta queda resaltada.
   Las hojas y las ramas se pintan una vez en un lienzo aparte y cada cuadro solo se dibuja la cámara encima */
function mapMini() {
  const cv = $('#mpMc'), T = MP.tree, S = MP.ms; if (!cv || !T || !S || MP.mgone) return;
  const M = MAPM[MP.mode], C = MP.col, c = MP.cam, d = MP.md || 1, g = cv.getContext('2d'), R = S / 2, sc = (R - 9) / 1.2, X = x => R + x * sc, Z = z => R - z * sc, meta = MP.color === 'meta';
  const col = l => meta ? (l.v >= M.meta ? C.accent : C.mark) : PCOL[l.o.p], tone = n => meta && n.v != null && n.v >= M.meta ? C.accent : C.mark, lr = Math.max(1, S / 118), br = n => 2.2 + Math.min(2.6, Math.sqrt(n.n) * .16);
  const key = [T.uid, MP.upto, MP.color, MP.mode, C.accent, C.card, S, d].join('|');
  if (key !== MP.mst) { MP.mst = key; const o = MP.mo || (MP.mo = document.createElement('canvas')); o.width = o.height = Math.round(S * d); const q = o.getContext('2d'); q.setTransform(d, 0, 0, d, 0, 0); q.clearRect(0, 0, S, S); q.lineCap = 'round';
    q.strokeStyle = C.line; q.lineWidth = 1; [1.12, .62].forEach(r => { q.beginPath(); q.arc(R, R, r * sc, 0, 6.2832); q.stroke(); });
    T.L1.forEach(x => { if (!x.n) return; q.globalAlpha = .6; q.strokeStyle = tone(x); q.lineWidth = 1.25; q.beginPath(); q.moveTo(R, R); q.lineTo(X(x.x), Z(x.z)); q.stroke(); q.globalAlpha = .38; q.lineWidth = 1; x.subs.forEach(s => { if (!s.n) return; q.strokeStyle = tone(s); q.beginPath(); q.moveTo(X(x.x), Z(x.z)); q.lineTo(X(s.x), Z(s.z)); q.stroke(); }); });
    q.globalAlpha = .85; for (let pass = 0; pass < 2; pass++) for (const l of T.leaves) { if (!l.on || (meta ? (l.v >= M.meta ? 1 : 0) !== pass : pass)) continue; q.fillStyle = col(l); q.beginPath(); q.arc(X(l.x), Z(l.z), lr, 0, 6.2832); q.fill(); }
    q.globalAlpha = 1; T.L1.forEach(x => { if (!x.n) return; q.beginPath(); q.arc(X(x.x), Z(x.z), br(x), 0, 6.2832); q.fillStyle = tone(x); q.fill(); q.lineWidth = 1.25; q.strokeStyle = C.card; q.stroke(); }); }
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, S, S);
  const wedge = (n, a) => { g.globalAlpha = a; g.fillStyle = C.accent; g.beginPath(); g.moveTo(R, R); g.arc(R, R, 1.17 * sc, -(n.a + n.w / 2), -(n.a - n.w / 2)); g.closePath(); g.fill(); g.globalAlpha = 1; };
  const fx = MP.focus != null ? T.L1.find(x => String(x.id) === MP.focus) : null; fx && wedge(fx, .18); MP.mh && MP.mh !== fx && wedge(MP.mh, .1);
  /* Abanico de la cámara: nace en la orilla, del lado desde el que se mira, y apunta a donde está centrada la vista */
  const ph = Math.atan2(-Math.cos(c.yaw), -Math.sin(c.yaw)), ax = R + Math.cos(ph) * 1.2 * sc, ay = R - Math.sin(ph) * 1.2 * sc, dir = Math.atan2(Z(c.tz) - ay, X(c.tx) - ax);
  { const ink = mapRGB(C.ink), len = 1.75 * sc; if (ink) { const gr = g.createRadialGradient(ax, ay, 0, ax, ay, len); gr.addColorStop(0, `rgba(${ink},.24)`); gr.addColorStop(1, `rgba(${ink},0)`); g.fillStyle = gr; } else { g.fillStyle = C.ink; g.globalAlpha = .1; } g.beginPath(); g.moveTo(ax, ay); g.arc(ax, ay, len, dir - .46, dir + .46); g.closePath(); g.fill(); g.globalAlpha = 1; }
  g.globalAlpha = fx ? .32 : 1; g.drawImage(MP.mo, 0, 0, S, S); g.globalAlpha = 1;
  if (fx && fx.n) { for (const l of T.leaves) { if (!l.on || l.s.parent !== fx) continue; g.fillStyle = col(l); g.beginPath(); g.arc(X(l.x), Z(l.z), lr, 0, 6.2832); g.fill(); } g.beginPath(); g.arc(X(fx.x), Z(fx.z), br(fx), 0, 6.2832); g.fillStyle = tone(fx); g.fill(); g.lineWidth = 1.25; g.strokeStyle = C.card; g.stroke(); }
  const ml = MP.mk && MP.mk.leaf; if (ml && ml.on) { g.beginPath(); g.arc(X(ml.x), Z(ml.z), 4, 0, 6.2832); g.lineWidth = 1.5; g.strokeStyle = C.ink; g.stroke(); }
  g.beginPath(); g.arc(ax, ay, 3.4, 0, 6.2832); g.fillStyle = C.ink; g.fill(); g.lineWidth = 1.5; g.strokeStyle = C.card; g.stroke();
}


/* ===== Horizonte =====
   La misma base del árbol, vista como un corte de mar. La superficie del agua es el KPI: cada rama es una isla y cada publicación, una columna.
   Las que superan el KPI salen a la luz, más alto mientras más lo rebasan; las demás quedan sumergidas. Se ve de frente: la profundidad solo da volumen.
   Lienzo 2D sin librerías. Solo se dibuja cuando algo cambia (crecer, mover, pasar el cursor) y, en computadora, un brillo lento del agua. */
const HZ = { key: '', g: 0, isl: [], ord: [], pan: 0, toPan: 0, maxPan: 0, u: 8, dirty: 1, rip: [], lsig: '', psig: '', fr: 0 };
const hzYv = (v, M, vmax) => v <= M.meta ? .4 * Math.max(0, v) / M.meta : .4 + .6 * (1 - Math.exp(-1.7 * (v - M.meta) / Math.max(1e-6, vmax - M.meta)));
const hzRGBA = (c, a) => `rgba(${mapRGB(c) || '124,139,224'},${a})`;
/* Acomodo: islas de izquierda a derecha, primero la que más contenidos tiene sobre el KPI. Dentro de cada isla las columnas más altas van al centro, como un cerro.
   El lugar de cada columna no cambia al recorrer las semanas. */
function hzLay() {
  const T = MP.tree, M = MAPM[MP.mode], W = MP.w, Hh = MP.h, key = [T.uid, MP.focus, W, Hh].join('|'); if (key === HZ.key) return; const first = HZ.tid !== T.uid; HZ.key = key; HZ.tid = T.uid;
  const fn = MP.focus != null ? T.L1.find(x => String(x.id) === MP.focus) : null, ph = W < 560;
  const gs = (fn ? fn.subs.map(s => ({ n: s, lv: s.lv })) : T.L1.map(x => ({ n: x, lv: x.subs.flatMap(s => s.lv) }))).filter(q => q.lv.length);
  gs.forEach(q => { q.hAll = q.lv.filter(l => l.v >= M.meta).length; }); gs.sort((a, b) => b.hAll - a.hAll || b.lv.length - a.lv.length);
  const padL = ph ? 46 : 64, padR = ph ? 12 : 24, avail = W - padL - padR, gap = gs.length > 22 ? 1.3 : gs.length > 12 ? 1.8 : 2.6, minU = ph ? 4.2 : 5.2, maxU = gs.reduce((t, q) => t + q.lv.length, 0) < 40 ? 22 : 16; let u = 0, rows = [];
  for (const a of [7, 5, 3.6, 2.6, 1.9, 1.4]) { rows = gs.map(q => Math.max(1, Math.min(10, Math.round(Math.sqrt(q.lv.length / a))))); const tot = gs.reduce((t, q, i) => t + Math.ceil(q.lv.length / rows[i]), 0) + gap * Math.max(0, gs.length - 1); u = avail / Math.max(1, tot); if (u >= minU) break; }
  u = Math.max(minU - 1, Math.min(maxU, u)); HZ.u = u; HZ.rows = Math.max(1, ...rows); HZ.padL = padL; HZ.avail = avail; HZ.fn = fn;
  let x = 0; const seen = new Set(); HZ.isl = gs.map((q, i) => { const R = rows[i], n = q.lv.length, C = Math.ceil(n / R), cells = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) cells.push([c, r, ((c - (C - 1) / 2) / Math.max(1, C / 2)) ** 2 + .55 * ((r - (R - 1) / 2) / Math.max(1, R / 2)) ** 2 + (r + c * 1e-3) * 1e-4]);
    cells.sort((a, b) => a[2] - b[2]); [...q.lv].sort((a, b) => b.v - a.v || a.o.i - b.o.i).forEach((l, j) => { const c = cells[j]; l.hx = x + c[0] * u; l.hr = R - 1 - c[1] + (HZ.rows - R) / 2; l.hg = i; seen.add(l); if (l.px == null || first) { l.px = l.hx; l.pr = l.hr; l.hk = 0; } l.hv = 1; });
    const is = { n: q.n, x0: x, w: C * u, rows: R, lv: q.lv, hAll: q.hAll }; x += (C + gap) * u; return is; });
  const tot = Math.max(0, x - gap * u); HZ.tot = tot; HZ.off = tot < avail ? (avail - tot) / 2 : 0; HZ.maxPan = Math.max(0, tot - avail); HZ.toPan = Math.min(HZ.toPan, HZ.maxPan); if (first) HZ.pan = HZ.toPan = 0;
  T.leaves.forEach(l => { if (!seen.has(l)) { l.hv = 0; if (l.px == null) { l.px = 0; l.pr = 0; l.hk = 0; } } });
  HZ.ord = T.leaves.filter(l => l.hx != null).sort((a, b) => b.hr - a.hr || a.hx - b.hx); HZ.delay = l => .55 * (l.hx / Math.max(1, tot));
  /* Rótulos de isla: nombre, cuántos superan el KPI y su promedio */
  $('#hzL').innerHTML = HZ.isl.map((s, i) => `<button class="hzl" data-i="${i}" data-id="${esc(String(s.n.id))}"${fn ? ' data-sub="1" tabindex="-1"' : ''}><span></span><small></small></button>`).join(''); HZ.lsig = HZ.psig = ''; HZ.dirty = 1;
  const hn = $('#mpHint'); if (hn) hn.textContent = `Toca una columna para ver la publicación${fn ? '' : ' · toca un nombre para abrir su isla'}${HZ.maxPan ? ' · arrastra hacia los lados para ver más' : ''}`;
}
function hzPick(px, py) { const o = HZ.ord; for (let i = o.length - 1; i >= 0; i--) { const l = o[i]; if (!(l.hk > .5) || !l.hv || l.sx0 == null) continue; if (px >= l.sx0 - 1 && px <= l.sx0 + l.sw + 1 && py >= l.sy - 3 && py <= l.sb) return l; } return null; }
function hzFrame(cv) {
  const T = MP.tree, M = MAPM[MP.mode], C = MP.col, W = MP.w, Hh = MP.h, d = MP.d || 1, now = performance.now(); hzLay();
  /* ¿Hay algo en movimiento? Si no, el cuadro se salta (en computadora el agua respira cada tercer cuadro) */
  HZ.g += (1 - HZ.g) * (RM ? 1 : .03); const mk = MP.mk, ml = mk && mk.leaf && mk.leaf.hv ? mk.leaf : null; let busy = HZ.dirty || HZ.g < .995 || Math.abs(HZ.toPan - HZ.pan) > .3 || HZ.rip.length || MP.play || !!ml;
  if (!busy && (TCH || RM || (HZ.fr = (HZ.fr + 1) % 3))) return; HZ.dirty = 0;
  const g = cv.getContext('2d'), u = HZ.u, ph = W < 560, R = HZ.rows, dz = Math.min(u * .5, 4.2), dxs = dz * .62, Dp = (R - 1) * dz + dz, top = ph ? 132 : 122, bot = ph ? 84 : 92, base = Hh - bot, sc = Math.max(60, base - top - Dp), wl = .4 * sc, e = RM ? 1 : .16;
  HZ.pan += (HZ.toPan - HZ.pan) * (RM ? 1 : .22); const X0 = HZ.padL + HZ.off - HZ.pan, dk = MP.dk, only = MP.only, wcol = dk ? '#7CC4F2' : C.vol, t = now / 1000, vmax = T.vmax, gapw = u >= 7 ? 1.4 : u >= 4.6 ? .7 : 0, cw = u - gapw;
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, Hh); g.lineJoin = 'round';
  /* Estado de cada columna */
  let moving = false; for (const l of HZ.ord) { const want = l.on && l.hv && HZ.g > HZ.delay(l) ? 1 : 0, k0 = l.hk; l.hk += (want - l.hk) * (RM ? 1 : .1 + (l.o.i % 7) * .012); if (Math.abs(want - l.hk) < .004) l.hk = want; else moving = true;
    if (Math.abs(l.hx - l.px) > .3 || Math.abs(l.hr - l.pr) > .02) { l.px += (l.hx - l.px) * e; l.pr += (l.hr - l.pr) * e; moving = true; } else { l.px = l.hx; l.pr = l.hr; }
    const yv = hzYv(l.v, M, vmax), hh = yv * sc * (1 - Math.pow(1 - l.hk, 3)), yb = base - l.pr * dz; l.sx0 = X0 + l.px + l.pr * dxs; l.sw = cw; l.sb = yb; l.sy = yb - hh; l.sx = l.sx0 + cw / 2; l.wy = yb - wl; l.up = l.sy < l.wy - .5;
    if (!RM && want && l.v >= M.meta && !l.rp && l.up && k0 < 1) { l.rp = 1; HZ.rip.length < 36 && HZ.rip.push({ l, t: now }); } if (!want && l.hk < .05) l.rp = 0; }
  if (moving) HZ.dirty = 1;
  const xl = Math.max(0, X0 - 22), xr = Math.min(W, X0 + HZ.tot + (R - 1) * dxs + 22), fw = base - wl, bw = fw - (R - 1) * dz - dz;
  /* Fondo del mar: piso con una luz suave */
  { const gr = g.createLinearGradient(0, base - Dp, 0, base + 6); gr.addColorStop(0, hzRGBA(dk ? '#0B0A22' : C.accent, dk ? .0 : 0)); gr.addColorStop(1, hzRGBA(dk ? '#06051A' : C.accent, dk ? .5 : .07)); g.fillStyle = gr; g.fillRect(xl, base - Dp, xr - xl, Dp + 6); g.fillStyle = C.line; g.fillRect(xl, base + 5.5, xr - xl, 1); }
  /* 1. Lo sumergido, de atrás hacia adelante */
  const shade = (c, r) => mpMix(c, C.card, Math.min(.34, (r / Math.max(1, R)) * .34)), cA = C.accent, cM = C.mark, cE = mapRGB(C.card) ? mpMix(C.mark, dk ? '#ffffff' : '#7a3b22', dk ? .18 : .3) : C.mark;
  for (const l of HZ.ord) { if (l.hk < .02) continue; const y1 = Math.max(l.sy, l.wy), hit = l.v >= M.meta, a = (hit ? 1 : only ? .12 : 1) * Math.min(1, l.hk * 3) * (l.hv ? 1 : 0); if (a < .02 || l.sb - y1 < .3) continue; g.globalAlpha = a;
    g.fillStyle = hit ? mpMix(shade(cA, l.pr | 0), C.card, dk ? .5 : .46) : shade(cM, l.pr | 0); g.fillRect(l.sx0, y1, cw, l.sb - y1);
    if (!hit && u >= 4.6) { g.fillStyle = cE; g.globalAlpha = a * (dk ? .5 : .55); g.fillRect(l.sx0, l.sy, cw, Math.min(1.6, l.sb - l.sy)); if (u >= 7) { g.globalAlpha = a * .5; g.fillStyle = mpMix(cM, dk ? '#0D0C26' : '#7a3b22', .3); g.beginPath(); g.moveTo(l.sx0 + cw, l.sy); g.lineTo(l.sx0 + cw + dxs, l.sy - dz); g.lineTo(l.sx0 + cw + dxs, l.sb - dz); g.lineTo(l.sx0 + cw, l.sb); g.fill(); } } }
  g.globalAlpha = 1;
  /* 2. El agua: el cuerpo se ve de frente y la superficie, en un filo hacia el fondo */
  { const gr = g.createLinearGradient(0, fw, 0, base + 6); gr.addColorStop(0, hzRGBA(wcol, dk ? .26 : .34)); gr.addColorStop(.5, hzRGBA(wcol, dk ? .13 : .18)); gr.addColorStop(1, hzRGBA(wcol, dk ? .05 : .08)); g.fillStyle = gr; g.fillRect(xl, fw, xr - xl, base + 6 - fw);
    const sg = g.createLinearGradient(0, bw, 0, fw); sg.addColorStop(0, hzRGBA(wcol, dk ? .16 : .3)); sg.addColorStop(1, hzRGBA(wcol, dk ? .5 : .78)); g.fillStyle = sg; g.beginPath(); g.moveTo(xl, fw); g.lineTo(xr, fw); g.lineTo(xr, bw); g.lineTo(xl, bw); g.closePath(); g.fill();
    /* Reflejos que se mueven despacio sobre la superficie */
    if (!RM) { g.lineWidth = 1; g.strokeStyle = hzRGBA('#ffffff', dk ? .22 : .7); for (let j = 0; j < 3; j++) { const yy = bw + (fw - bw) * (.25 + j * .28); g.globalAlpha = .5 + .5 * Math.sin(t * .6 + j * 2); g.beginPath(); for (let k = 0; k < 9; k++) { const cx = xl + ((k * 173 + j * 61 + t * (9 + j * 4)) % Math.max(60, xr - xl)), len = 26 + ((k * 37 + j * 11) % 30); g.moveTo(cx, yy); g.lineTo(Math.min(xr, cx + len), yy); } g.stroke(); } g.globalAlpha = 1; } }
  /* 3. Lo que sale a la luz */
  const litT = mpMix(cA, '#ffffff', dk ? .5 : .3), sideC = mpMix(cA, dk ? '#0D0C26' : '#100f2d', dk ? .45 : .4);
  for (const l of HZ.ord) { if (!l.up || l.hk < .02 || !l.hv) continue; const r = l.pr | 0, x = l.sx0, y = l.sy, hgt = l.wy - y; g.globalAlpha = Math.min(1, l.hk * 3);
    if (u >= 4.6) { g.fillStyle = shade(sideC, r); g.beginPath(); g.moveTo(x + cw, y); g.lineTo(x + cw + dxs, y - dz); g.lineTo(x + cw + dxs, l.wy - dz); g.lineTo(x + cw, l.wy); g.fill(); }
    const gr = g.createLinearGradient(0, y, 0, l.wy); gr.addColorStop(0, shade(mpMix(cA, '#ffffff', dk ? .22 : .12), r)); gr.addColorStop(1, shade(cA, r)); g.fillStyle = gr; g.fillRect(x, y, cw, hgt);
    if (u >= 4.6) { g.fillStyle = shade(litT, r); g.beginPath(); g.moveTo(x, y); g.lineTo(x + dxs, y - dz); g.lineTo(x + cw + dxs, y - dz); g.lineTo(x + cw, y); g.fill(); }
    g.fillStyle = hzRGBA('#ffffff', dk ? .55 : .85); g.fillRect(x - .5, l.wy - .6, cw + 1, 1.2); }
  g.globalAlpha = 1;
  /* Ondas donde una columna rompe la superficie */
  HZ.rip = HZ.rip.filter(q => now - q.t < 900); for (const q of HZ.rip) { const p = (now - q.t) / 900, l = q.l; g.globalAlpha = (1 - p) * .8; g.strokeStyle = hzRGBA('#ffffff', dk ? .8 : 1); g.lineWidth = 1.2; g.beginPath(); g.ellipse(l.sx, l.wy, 4 + p * 20, (4 + p * 20) * .22, 0, 0, 6.2832); g.stroke(); } g.globalAlpha = 1;
  /* 4. La línea del KPI y su rótulo */
  { g.fillStyle = hzRGBA(dk ? '#ffffff' : C.accent, dk ? .7 : .55); g.fillRect(xl, fw - .75, xr - xl, 1.5); const txt = `KPI ${M.meta}%`; g.font = '600 11.5px Poppins, sans-serif'; const tw = g.measureText(txt).width, bx = Math.max(6, HZ.padL - tw - 26), by = fw - 11; g.fillStyle = C.accent; g.beginPath(); g.roundRect(bx, by, tw + 16, 22, 11); g.fill(); g.fillStyle = dk ? '#14133A' : '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(txt, bx + 8, by + 11.5);
    g.fillStyle = C.ink3; g.font = '500 10.5px Montserrat, sans-serif'; g.textAlign = 'right'; g.fillText('0%', HZ.padL - 14, base + 1); g.textBaseline = 'alphabetic'; }
  /* 5. La cifra más alta de cada isla, si salió del agua y hay lugar */
  { g.font = '600 11px Poppins, sans-serif'; g.textAlign = 'center'; let lastR = -1e9; HZ.isl.forEach(s => { let b = null; for (const l of s.lv) if (l.on && l.hk > .9 && l.up && (!b || l.v > b.v)) b = l; s.best = b; if (!b) return; const txt = M.f(b.v), tw = g.measureText(txt).width, x = b.sx + dxs / 2; if (x - tw / 2 < lastR + 6 || x - tw / 2 < 2 || x + tw / 2 > W - 2 || b.sy - dz - 8 < 50) return; lastR = x + tw / 2; g.fillStyle = C.ink; g.fillText(txt, x, b.sy - dz - 7); }); }
  /* Subrayado de cada isla: une la isla con su rótulo */
  HZ.isl.forEach(s => { const a = X0 + s.x0, b = a + s.w; if (b < 0 || a > W) return; g.fillStyle = s.n.h ? C.accent : C.dim; g.globalAlpha = s.n.n ? (s.n.h ? .9 : .7) : .25; g.fillRect(a, base + 10, s.w - gapw, 2); }); g.globalAlpha = 1;
  /* Cursor y pieza encontrada */
  const ring = (l, lw) => { g.strokeStyle = C.ink; g.lineWidth = lw; g.strokeRect(l.sx0 - 1.5, l.sy - 1.5, cw + 3, l.sb - l.sy + 3); };
  if (MP.hover && MP.hover.hk > .5 && MP.hover.hv) ring(MP.hover, 1.6);
  if (ml && ml.hk > .5) { ring(ml, 2); if (!RM) { const p = (now % 1500) / 1500; g.globalAlpha = (1 - p) * .6; g.strokeRect(ml.sx0 - 2 - p * 8, ml.sy - 2 - p * 8, cw + 4 + p * 16, ml.sb - ml.sy + 4 + p * 16); g.globalAlpha = 1; } }
  { const pk = $('#mpPk'); if (pk) { if (ml) { const w = MP.pkw || 190, x = Math.max(4, Math.min(W - w - 4, ml.sx + 14 + w > W - 6 ? ml.sx - 14 - w : ml.sx + 14)), y = Math.max(54, ml.sy - 34); pk.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } pk.style.opacity = ml ? 1 : 0; pk.style.pointerEvents = ml ? 'auto' : 'none'; } }
  /* Orillas: si hay más islas hacia un lado, se desvanecen */
  if (HZ.maxPan) { const fade = (x0, x1) => { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, C.card); gr.addColorStop(1, hzRGBA(C.card, 0)); g.fillStyle = gr; g.fillRect(Math.min(x0, x1), top - 30, Math.abs(x1 - x0), Hh - top + 30); }; if (HZ.pan < HZ.maxPan - 2) fade(W, W - 46); if (HZ.pan > 2) fade(0, 46); }
  /* Rótulos: texto cuando cambian los datos, lugar cuando cambia el paneo */
  const lsig = [MP.upto, MP.mode, HZ.key, MP.focus].join('|'), lb = $('#hzL').children;
  if (lsig !== HZ.lsig) { HZ.lsig = lsig; HZ.psig = ''; HZ.isl.forEach((s, i) => { const b = lb[i], n = s.n, nm = n.name.length > 24 ? n.name.slice(0, 23).trim() + '…' : n.name; b.firstChild.textContent = nm; b.lastChild.innerHTML = n.n ? `<b>${fmt(n.h)} de ${fmt(n.n)}</b> · ${M.f(n.v)}` : 'Aún sin publicar'; b.classList.toggle('ok', !!n.h); b.classList.toggle('off', !n.n); b.title = n.n ? `${n.name}: ${fmt(n.h)} de ${fmt(n.n)} ${M.unit} superan el KPI de ${M.meta}%; promedio ${M.f(n.v)}` : n.name; s.lw = Math.max(txtW(nm, '600 12px Poppins'), txtW(`${fmt(n.h)} de ${fmt(n.n)} · ${M.f(n.v)}`, '500 11px Montserrat')) + 22; }); }
  const psig = Math.round(HZ.pan) + '|' + W + '|' + lsig + '|' + (MP.hover ? MP.hover.hg : -1) + '|' + (mk && mk.sub ? mk.sub.id : '');
  if (psig !== HZ.psig) { HZ.psig = psig; const used = [[], []], hi = MP.hover ? MP.hover.hg : -1, order = HZ.isl.map((s, i) => i).sort((a, b) => (b === hi || !!(mk && mk.sub === HZ.isl[b].n)) - (a === hi || !!(mk && mk.sub === HZ.isl[a].n)) || HZ.isl[b].n.h - HZ.isl[a].n.h || HZ.isl[b].n.n - HZ.isl[a].n.n);
    for (const i of order) { const s = HZ.isl[i], b = lb[i], w = s.lw || 100, cx = X0 + s.x0 + s.w / 2, x = Math.max(4, Math.min(W - w - 4, cx - w / 2)); let lv = -1; if (cx > 8 && cx < W - 8) for (let k = 0; k < 2 && lv < 0; k++) if (!used[k].some(q => x < q[1] + 8 && x + w > q[0] - 8)) lv = k;
      b.classList.toggle('on', !!(mk && mk.sub === s.n)); if (lv < 0) { b.style.opacity = 0; b.style.pointerEvents = 'none'; continue; } used[lv].push([x, x + w]); b.style.opacity = 1; b.style.pointerEvents = 'auto'; b.style.transform = `translate(${x.toFixed(1)}px,${(base + 18 + lv * 36).toFixed(1)}px)`; } }
}
