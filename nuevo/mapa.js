/* ===== Mapa de campañas =====
   El árbol del dashboard anterior, rehecho sin librerías: lienzo 2D con proyección en perspectiva.
   Cada punto es una publicación; su altura es el indicador elegido y el aro marca la meta.
   Obedece al centro de control (periodo, pauta y filtros) y se puede recorrer semana a semana. */
const MAPM = {
  vtr: { name: 'VTR', long: 'VTR · videos de 0 a 30 s', meta: META.vtr, ok: o => isVid(o), get: o => o.vtr, f: v => pct(v, 1), unit: 'videos', simple: 'qué tanto del video se ve' },
  er: { name: 'ER básico', long: 'ER básico · sin Stories', meta: META.er, ok: o => o.er != null && o.f !== STORIES && o.reach > 0, get: o => o.er, f: v => pct(v), unit: 'posts', simple: 'cuánta gente interactúa' },
};
const MAPH = { c: ['Campaña y subcampaña', 'c', 'sc', () => DB.c, () => DB.sc, 'campaña', 'campañas', 'Ninguna'], pr: ['Producto y campaña', 'pr', 'c', () => DB.pr, () => DB.c, 'producto', 'productos', 'Ningún'], p: ['Red y formato', 'p', 'f', () => PL, () => FM, 'red', 'redes', 'Ninguna'],
  pc: ['Red y campaña', 'p', 'c', () => PL, () => DB.c, 'red', 'redes', 'Ninguna'], e: ['Etapa y campaña', 'e', 'c', () => DB.e.map(v => String(v).replace(/^\d+\.\s*/, '')), () => DB.c, 'etapa', 'etapas', 'Ninguna'], t: ['Tipo de contenido y formato', 't', 'f', () => DB.t, () => FM, 'tipo de contenido', 'tipos de contenido', 'Ningún'] };
const MP = { cs: 'top', csig: '', cx: null, mode: 'vtr', hier: 'c', color: 'meta', focus: null, upto: null, play: 0, cam: { yaw: .7, pitch: .3, zoom: 1, tx: 0, tz: 0 }, to: { yaw: .7, pitch: .3, zoom: 1, tx: 0, tz: 0 }, auto: true, grow: 0, sig: '', tree: null, hover: null, raf: 0, col: {}, drag: null };
const mapName = (v) => !v || v === 'NA' ? 'Sin dato' : v;

function buildMap() {
  main.className = 'grid'; main.innerHTML = `
  <h3 class="chap s12"><b>1</b>¿Qué ramas cumplen la meta y cuáles se quedan abajo?</h3>
  <section class="tile s8" id="mp"><div class="hd"><div><div class="eyebrow">Cada punto es una publicación. Entre más alto, mejor le fue. El aro marca la meta.</div><h2 id="mpT"></h2></div><div class="hdr"><div class="pills" id="mpM" role="group" aria-label="Indicador"><button data-m="vtr">Retención (VTR)</button><button data-m="er">Interacción (ER)</button></div></div></div>
    <div class="mtools"><select id="mpH" aria-label="Cómo se arma el árbol">${Object.keys(MAPH).map(k => `<option value="${k}">${MAPH[k][0]}</option>`).join('')}</select>
      <div class="pills" id="mpK" role="group" aria-label="Color"><button data-k="meta">Color: cumple la meta</button><button data-k="p">Color: red</button></div>
      <div class="pills" id="mpV" role="group" aria-label="Vista"><button data-v="p">Perspectiva</button><button data-v="t">Desde arriba</button></div>
      </div>
    <div class="mwrap" id="mpW"><canvas id="mpC" role="img" aria-label="Árbol de publicaciones por rama contra la meta"></canvas><div class="mlab" id="mpL"></div><div class="mzoom"><button class="btn ghost" id="mpAll" hidden>← Ver todo el árbol</button><button class="ib" id="mpZo" aria-label="Alejar">−</button><button class="ib" id="mpZi" aria-label="Acercar">+</button></div><div class="mhint" id="mpHint">Arrastra para girar · toca una rama para abrirla · toca un punto para ver la publicación</div></div>
    <div class="mtime" id="mpTm"><button class="ib" id="mpPlay" aria-label="Reproducir semana a semana">▶</button><input type="range" id="mpR" aria-label="Hasta qué semana"><span class="note" id="mpRt"></span></div>
    <div class="legend" id="mpLg"></div></section>
  <section class="tile s4" id="mk"><div class="hd"><div><div class="eyebrow" id="mkE"></div><h2 id="mkT"></h2></div></div>
    <div class="row"><div class="big" style="font-size:44px"><span id="mkN">0</span></div><span class="pill flat" id="mkP"></span></div><div class="note" id="mkS"></div>
    <div id="mkF"></div><div class="eyebrow" style="margin-top:4px">Por red</div><div class="mnet" id="mkB"></div></section>
  <section class="tile s12" id="mi"><div class="hd"><div><div class="eyebrow" id="miE"></div><h2 id="miT"></h2></div></div><div class="mfx" id="miF"></div><div class="insg" id="miB"></div></section>
  <h3 class="chap s12"><b>2</b>¿Cómo queda cada rama contra la meta?</h3>
  <section class="tile s12" id="mr">${tileHd('<span id="mrE"></span>', 'mr')}<div class="bars" id="mrB"></div><div class="note">Toca una fila para abrir esa rama en el mapa.</div></section>
  <h3 class="chap s12"><b>3</b>¿Qué piezas explican el resultado?</h3>
  <section class="tile s12" id="mc"><div class="hd"><div><div class="eyebrow" id="mcE"></div><h2 id="mcT"></h2></div><div class="hdr"><div class="pills" id="mcS" role="group" aria-label="Qué piezas ver"><button data-s="top">Las más altas</button><button data-s="bot">Las más bajas</button></div></div></div><div class="ccs" id="mcB"></div><div class="note" id="mcN"></div></section>`;
  $('#mcS').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { MP.cs = b.dataset.s; mapCards(); } });
  $('#miB').addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (!b) return; mapFocus(b.dataset.id); const t = $('#mp'); t && scrollTo({ top: t.getBoundingClientRect().top + scrollY - 130, behavior: 'smooth' }); });
  MP.csig = '';
  const cv = $('#mpC'), W = $('#mpW');
  $('#mpM').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { MP.mode = b.dataset.m; updMap(); } });
  $('#mpK').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { MP.color = b.dataset.k; updMap(); } });
  $('#mpV').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { MP.to.pitch = b.dataset.v === 't' ? 1.42 : .3; MP.auto = false; $('#mpHint').classList.remove('gone'); updMap(); } });
  $('#mpH').addEventListener('change', e => { MP.hier = e.target.value; MP.focus = null; updMap(); });
  $('#mpZi').addEventListener('click', () => MP.to.zoom = Math.min(2.4, MP.to.zoom * 1.25)); $('#mpZo').addEventListener('click', () => MP.to.zoom = Math.max(.6, MP.to.zoom / 1.25));
  $('#mpAll').addEventListener('click', () => mapFocus(null));
  $('#mpR').addEventListener('input', e => { mapStop(); MP.upto = +e.target.value; updMap(); });
  $('#mpPlay').addEventListener('click', () => { if (MP.play) return mapStop(); const r = range(); if (MP.upto == null || MP.upto >= r[1]) MP.upto = r[0]; else MP.upto++; $('#mpPlay').textContent = '❚❚'; updMap();
    MP.play = setInterval(() => { if (S.space !== 'map' || MP.upto >= range()[1]) return mapStop(); MP.upto++; updMap(); }, 420); });
  /* Girar, acercar y elegir */
  cv.addEventListener('pointerdown', e => { MP.drag = { x: e.clientX, y: e.clientY, mv: 0 }; MP.auto = false; $('#mpHint').classList.add('gone'); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { const d = MP.drag; if (d) { const dx = e.clientX - d.x, dy = e.clientY - d.y; d.mv += Math.abs(dx) + Math.abs(dy); d.x = e.clientX; d.y = e.clientY; MP.to.yaw += dx * .008; if (e.pointerType !== 'touch') MP.to.pitch = Math.max(-.05, Math.min(1.45, MP.to.pitch + dy * .005)); untip(); return; }
    const b = cv.getBoundingClientRect(), h = mapPick(e.clientX - b.left, e.clientY - b.top); MP.hover = h; cv.style.cursor = h ? 'pointer' : 'grab';
    if (h) { const o = h.o, M = MAPM[MP.mode]; tip(`<b>${PL[o.p]} · ${FM[o.f]}</b><small>${o.d} · ${esc(mapName(DB.c[o.c]))}</small><small>${M.name} ${M.f(h.v)} · ${h.v >= M.meta ? 'cumple la meta' : 'debajo de la meta'}</small>`, b.left + h.sx, b.top + h.sy - 4); } else untip(); });
  cv.addEventListener('pointerup', e => { const d = MP.drag; MP.drag = null; if (d && d.mv < 5) { const b = cv.getBoundingClientRect(), h = mapPick(e.clientX - b.left, e.clientY - b.top); if (h) { untip(); openPost(h.o, cv); } } });
  cv.addEventListener('pointerleave', () => { MP.hover = null; untip(); });
  cv.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); MP.to.zoom = Math.max(.6, Math.min(2.4, MP.to.zoom * (e.deltaY < 0 ? 1.1 : .9))); }, { passive: false });
  $('#mpL').addEventListener('click', e => { const b = e.target.closest('button'); if (b) mapFocus(MP.focus === b.dataset.id && !b.dataset.sub ? null : b.dataset.sub ? MP.focus : b.dataset.id); });
  new ResizeObserver(() => mapSize()).observe(W);
  MP.sig = ''; MP.tree = null; MP.grow = RM ? 1 : 0; MP.auto = !RM;
}
function mapStop() { const was = MP.play; clearInterval(MP.play); MP.play = 0; const b = $('#mpPlay'); if (b) b.textContent = '▶'; was && S.space === 'map' && mapCards(); }
function mapPills() { $$('#mpM button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === MP.mode)); $$('#mpK button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === MP.color)); $$('#mpV button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 't') === (MP.to.pitch > 1))); }
function mapSize() { const cv = $('#mpC'), W = $('#mpW'); if (!cv || !W) return; MP.w = W.clientWidth; MP.h = W.clientHeight; const d = Math.max(1, Math.min(4, devicePixelRatio || 1, Math.sqrt(20e6 / Math.max(1, MP.w * MP.h)))); cv.width = Math.round(MP.w * d); cv.height = Math.round(MP.h * d); MP.d = d; }
function mapFocus(id) { MP.focus = id == null ? null : String(id); MP.auto = false; const n = MP.tree && MP.tree.L1.find(x => String(x.id) === MP.focus);
  if (n) { let y = -Math.PI / 2 - n.a; while (y - MP.cam.yaw > Math.PI) y -= 2 * Math.PI; while (y - MP.cam.yaw < -Math.PI) y += 2 * Math.PI; MP.to.yaw = y; MP.to.zoom = 1.3; MP.to.tx = n.x * .55; MP.to.tz = n.z * .55; } else { MP.to.zoom = 1; MP.to.tx = MP.to.tz = 0; }
  updMap(); }

/* Arma el árbol: ramas (nivel 1), ramitas (nivel 2) y hojas (publicaciones). La posición no cambia al recorrer las semanas. */
function mapTree(list, M) {
  const H = MAPH[MP.hier], k1 = H[1], k2 = H[2], n1 = H[3](), n2 = H[4](), g = {};
  list.forEach(o => { const a = g[o[k1]] || (g[o[k1]] = { id: o[k1], name: mapName(n1[o[k1]]), subs: {}, posts: [] }); a.posts.push(o); const s = a.subs[o[k2]] || (a.subs[o[k2]] = { id: o[k2], name: mapName(n2[o[k2]]), posts: [], parent: a }); s.posts.push(o); });
  const L1 = Object.values(g).sort((a, b) => b.posts.length - a.posts.length), tot = L1.reduce((s, x) => s + Math.sqrt(x.posts.length), 0) || 1, leaves = []; let ang = 0;
  const vals = list.map(M.get).sort((a, b) => a - b), vmax = M === MAPM.vtr ? 100 : Math.max(M.meta * 2, vals[Math.floor(vals.length * .97)] || M.meta * 2);
  L1.forEach((x, i) => { const w = Math.sqrt(x.posts.length) / tot * Math.PI * 2; x.a = ang + w / 2; x.w = w; ang += w; x.r = .46 + (i % 2) * .08; x.x = Math.cos(x.a) * x.r; x.z = Math.sin(x.a) * x.r; x.y = .3; x.subs = Object.values(x.subs).sort((a, b) => b.posts.length - a.posts.length);
    x.subs.forEach((s, j) => { const t = x.subs.length === 1 ? .5 : (j + .5) / x.subs.length; s.a = x.a + (t - .5) * x.w * .86; s.r = .86 + ((j % 3) - 1) * .1; s.x = Math.cos(s.a) * s.r; s.z = Math.sin(s.a) * s.r; s.y = .3;
      s.posts.forEach((o, m) => { const rr = Math.min(.15, .017 * Math.sqrt(m + .4)), th = m * 2.39996; leaves.push({ o, s, v: M.get(o), x: s.x + Math.cos(th) * rr, z: s.z + Math.sin(th) * rr, k: 0 }); }); }); });
  const mxr = Math.max(1, ...list.map(o => o.reach || 0)); leaves.forEach(l => l.rad = 2.1 + 3.6 * Math.sqrt((l.o.reach || 0) / mxr));
  return { L1, leaves, vmax, Y: v => 1.28 * (v <= M.meta ? .46 * Math.max(0, v) / M.meta : .46 + .54 * Math.min(1, (v - M.meta) / (vmax - M.meta))) };
}
/* Promedios de cada rama con las publicaciones visibles hasta la semana elegida */
function mapStats(T, M, upto) { const st = n => { const a = n.posts.filter(o => o.w <= upto).map(M.get); n.n = a.length; n.v = mean(a); n.ty = n.v == null ? .2 : T.Y(n.v); };
  T.L1.forEach(x => { st(x); x.subs.forEach(st); }); T.leaves.forEach(l => l.on = l.o.w <= upto ? 1 : 0); }

function updMap() {
  const r = range(), M = MAPM[MP.mode], H = MAPH[MP.hier], all = pool(r).filter(M.ok), sig = [r, S.pauta, JSON.stringify(S.flt), MP.mode, MP.hier].join('|');
  if (MP.upto == null || MP.upto > r[1] || MP.upto < r[0] || sig !== MP.sig && !MP.play) MP.upto = r[1];
  if (sig !== MP.sig) { MP.sig = sig;
    /* Viaje entre jerarquías, indicadores y periodos: cada publicación que sigue a la vista sale de donde estaba y viaja a su nueva rama; solo las nuevas brotan */
    const was = new Map(); if (MP.tree && !RM) MP.tree.leaves.forEach(l => { if (l.k > .3 && l.cx != null) was.set(l.o.i, l); });
    MP.tree = mapTree(all, M); MP.tree.leaves.forEach(l => { const q = was.get(l.o.i); if (q) { l.fx = q.cx; l.fy = q.cy; l.fz = q.cz; l.k = q.k; l.m = 0; } }); MP.grow = RM ? 1 : was.size ? .3 : 0; if (MP.focus != null && !MP.tree.L1.some(x => String(x.id) === MP.focus)) { MP.focus = null; MP.to.zoom = 1; MP.to.tx = MP.to.tz = 0; }
    $('#mpL').innerHTML = MP.tree.L1.map((x, i) => `<button class="mlb" data-id="${x.id}" data-i="${i}"><i></i><span>${esc(x.name)}</span><b></b></button>`).join('') + '<div id="mpL2"></div>'; }
  const T = MP.tree; mapStats(T, M, MP.upto); mapPills(); $('#mpH').value = MP.hier; mapSize();
  const st = getComputedStyle(document.documentElement), cs = k => st.getPropertyValue(k).trim(); MP.col = { accent: cs('--accent'), ink: cs('--ink'), ink2: cs('--ink2'), ink3: cs('--ink3'), mark: cs('--mark'), dim: cs('--dim'), line: cs('--line'), card: cs('--card'), soft: cs('--soft') };
  const fn = MP.focus != null ? T.L1.find(x => String(x.id) === MP.focus) : null, vis = (fn ? fn.posts : all).filter(o => o.w <= MP.upto), vals = vis.map(M.get), avg = mean(vals), hit = vals.filter(v => v >= M.meta).length;
  $('#mpL2').innerHTML = fn ? fn.subs.slice(0, 10).map((s, j) => `<button class="mlb sub" data-sub="1" data-j="${j}"><i></i><span>${esc(s.name)}</span><b></b></button>`).join('') : '';
  /* Controles de tiempo */
  const tm = $('#mpTm'); tm.hidden = r[0] === r[1]; const R = $('#mpR'); R.min = r[0]; R.max = r[1]; R.value = MP.upto; $('#mpRt').textContent = MP.upto >= r[1] ? `Periodo completo: ${rangeTxt(r)}` : `Hasta ${wkTxt(MP.upto)} · así iba el árbol esa semana`;
  $('#mpAll').hidden = !fn; $('#mpHint').textContent = MP.to.pitch > 1 ? 'Desde arriba se ve cuántas publicaciones tiene cada rama; el color dice si cumplen' : 'Arrastra para girar · toca una rama para abrirla · toca un punto para ver la publicación';
  $('#mpLg').innerHTML = (MP.color === 'meta' ? `<span><i style="background:var(--accent);border-radius:50%"></i>Cumple la meta de ${M.meta}%</span><span><i style="background:var(--mark);border-radius:50%"></i>Debajo de la meta</span>` : PL.map((n, p) => all.some(o => o.p === p) ? `<span><i style="background:${PCOL[p]};border-radius:50%"></i>${n}</span>` : '').join('')) + `<span><i style="border:1.5px dashed var(--ink2);border-radius:50%;background:none"></i>Aro de la meta</span><span>Punto más grande = más alcance</span>`;
  /* Lectura del periodo o de la rama abierta */
  const items = T.L1.filter(x => x.n).map(x => ({ key: String(x.id), id: x.id, label: x.name, v: x.v, n: x.n, sel: MP.focus === String(x.id) })).sort((a, b) => b.v - a.v), ok = items.filter(x => x.n >= MINN), hits = ok.filter(x => x.v >= M.meta);
  const ttl = !items.length ? `Sin ${M.unit} con este dato en el periodo` : !ok.length ? `Todavía hay menos de ${MINN} ${M.unit} por ${H[5]}: no se puede leer` : !hits.length && ok.length === 1 ? `${ok[0].label} no llega a la meta de ${M.meta}%: se queda en ${M.f(ok[0].v)}` : !hits.length ? `${H[7]} de las ${ok.length} ${H[6]} llega a la meta de ${M.meta}%; ${ok[0].label} es la más cercana con ${M.f(ok[0].v)}`.replace(/^Ningún de las (\d+) (\S+) (.*) la más cercana/, 'Ninguno de los $1 $2 $3 el más cercano') : hits.length === ok.length ? `${ok.length === 1 ? ok[0].label + ' cumple' : 'Las ' + ok.length + ' ' + H[6] + ' cumplen'} la meta de ${M.meta}%`.replace(/^Las (\d+) (productos|tipos)/, 'Los $1 $2') : `${hits.length} de ${ok.length} ${H[6]} ${hits.length === 1 ? 'cumple' : 'cumplen'} la meta de ${M.meta}%; ${ok[ok.length - 1].label} queda más lejos con ${M.f(ok[ok.length - 1].v)}`;
  head($('#mpT'), fn ? `${fn.name}: ${avg == null ? 'sin dato' : M.f(avg)} en ${fmt(vals.length)} ${M.unit}, ${avg >= M.meta ? 'arriba' : 'debajo'} de la meta de ${M.meta}%` : ttl);
  $('#mkE').textContent = `${M.long} · ${fn ? fn.name : 'todo el árbol'}`; head($('#mkT'), avg == null ? 'Sin dato' : avg >= M.meta ? `${(avg - M.meta).toFixed(1)} puntos arriba de la meta` : `${(M.meta - avg).toFixed(1)} puntos debajo de la meta`);
  count($('#mkN'), avg || 0, MP.mode === 'vtr' ? 1 : 2, '%'); const pl = $('#mkP'); pl.textContent = avg == null ? 'Sin dato' : avg >= M.meta ? '✓ Cumple' : '! No cumple'; pl.className = 'pill ' + (avg == null ? 'flat' : avg >= M.meta ? 'good' : 'warn');
  $('#mkS').textContent = vals.length ? `${fmt(hit)} de ${fmt(vals.length)} ${M.unit} (${Math.round(hit / vals.length * 100)}%) quedan en la meta o arriba. El indicador dice ${M.simple}.` : '';
  $('#mkF').innerHTML = fn ? `<div class="find"><b>${esc(fn.name)} por dentro</b>${fn.subs.filter(s => s.n).slice(0, 6).map(s => `${esc(s.name)}: ${M.f(s.v)} en ${s.n}`).join(' · ') || 'Sin datos todavía.'}</div><button class="btn ghost" id="mkV" style="margin-top:8px">Ver sus ${fmt(vis.length)} publicaciones</button>` : '';
  fn && $('#mkV').addEventListener('click', e => openSheet(e.currentTarget, b => { b.innerHTML = `<div class="eyebrow">Mapa de campañas · ${rangeTxt(r)}</div><h2>${esc(fn.name)}: ${fmt(vis.length)} publicaciones</h2>` + postTable([...vis].sort((a, b) => M.get(b) - M.get(a))); wireTable(b); }, fn.name));
  const pi = PL.map((n, p) => { const a = vis.filter(o => o.p === p).map(M.get); return { key: n, id: p, label: n, color: PCOL[p], v: mean(a), n: a.length, sel: fHas('p', p) }; }).filter(x => x.n).sort((a, b) => b.v - a.v);
  const pmx = Math.max(M.meta * 1.25, ...pi.map(x => x.v));
  $('#mkB').innerHTML = pi.map(x => { const few = x.n < MINN, okk = x.v >= M.meta; return `<button data-p="${x.id}" aria-pressed="${x.sel}"><span class="mn1"><i style="background:${x.color}"></i>${x.label}<small>${fmt(x.n)} ${M.unit}</small></span><b>${M.f(x.v)}</b><span class="mn2 ${few ? '' : okk ? 'ok' : 'no'}">${few ? 'Pocos datos' : okk ? '✓ Cumple' : 'Debajo'}</span><span class="mtr"><u style="width:${Math.min(100, x.v / pmx * 100).toFixed(1)}%;background:${few ? 'var(--dim)' : okk ? 'var(--accent)' : 'var(--ink3)'}"></u><em style="left:${(M.meta / pmx * 100).toFixed(1)}%"></em></span></button>`; }).join('') || '<div class="note">Sin datos en este corte.</div>';
  $$('#mkB button').forEach(b => b.onclick = () => setFilter('p', +b.dataset.p, b));
  $('#mrE').textContent = `${M.long} por ${H[5]} · ${rangeTxt(r)}`; bars($('#mrB'), items, { id: 'mr' + MP.hier, max: T.vmax, meta: M.meta, unit: M.unit, fmt: M.f, pick: i => { mapFocus(MP.focus === i.key ? null : i.key); const t = $('#mp'); t && scrollTo({ top: t.getBoundingClientRect().top + scrollY - 130, behavior: 'smooth' }); } });
  head($('#mrT'), ok.length > 1 ? `${ok[0].label} va al frente con ${M.f(ok[0].v)}; ${ok[ok.length - 1].label} cierra con ${M.f(ok[ok.length - 1].v)}` : ttl); sum('mr', ok.length ? `${hits.length} de ${ok.length} cumplen` : '', hits.length === ok.length ? 'good' : hits.length ? 'flat' : 'warn');
  /* Lo que cuenta el árbol: lectura general de TODO lo publicado en el periodo (no solo del indicador a la vista).
     Cuántas publicaciones y cuánto alcance, dónde se concentran, y cómo va cada rama contra las dos metas. Ramas con 8 o más para opinar */
  const allVis = all.filter(o => o.w <= MP.upto), aAvg = mean(allVis.map(M.get)), N = allVis.length, mi = $('#mi');
  { const V = MAPM.vtr, E = MAPM.er, gen = pool(r).filter(o => o.w <= MP.upto), k1 = H[1], n1 = H[3](), G = {}, fem = H[7] === 'Ninguna', art = fem ? 'la' : 'el', inTree = new Set(T.L1.map(x => String(x.id)));
    gen.forEach(o => { const g = G[o[k1]] || (G[o[k1]] = { key: String(o[k1]), label: mapName(n1[o[k1]]), n: 0, reach: 0, va: [], ea: [] }); g.n++; g.reach += o.reach || 0; V.ok(o) && g.va.push(o.vtr); E.ok(o) && g.ea.push(o.er); });
    const br = Object.values(G).map(g => ({ ...g, vtr: mean(g.va), er: mean(g.ea), nv: g.va.length, ne: g.ea.length })).sort((a, b) => b.n - a.n), nG = gen.length, rG = br.reduce((t, x) => t + x.reach, 0);
    br.forEach(x => { x.vok = x.nv >= MINN; x.eok = x.ne >= MINN; x.vh = x.vok && x.vtr >= V.meta; x.eh = x.eok && x.er >= E.meta; x.both = x.vh && x.eh; x.sc = (x.vok ? x.vtr / V.meta : 0) + (x.eok ? x.er / E.meta : 0); });
    mi.hidden = br.length < 2;
    if (br.length >= 2) { const named = br.filter(x => x.label !== 'Sin dato'); let k = 0, acc = 0; while (k < br.length && acc < nG / 2) acc += br[k++].n;
      const kr = br.slice(0, k).reduce((t, x) => t + x.reach, 0), two = named.filter(x => x.vok && x.eok), both = two.filter(x => x.both), vB = br.filter(x => x.vok), eB = br.filter(x => x.eok), vH = vB.filter(x => x.vh).length, eH = eB.filter(x => x.eh).length;
      const vAll = mean(gen.filter(V.ok).map(o => o.vtr)), eAll = mean(gen.filter(E.ok).map(o => o.er)), topR = [...br].sort((a, b) => b.reach - a.reach)[0], pl = (n, a, b2) => n === 1 ? a : b2, share = (a, b2) => b2 ? Math.round(a / b2 * 100) : 0;
      $('#miE').textContent = `Lo que cuenta el árbol · todo lo publicado por ${H[5]} · ${MP.upto >= r[1] ? rangeTxt(r) : 'hasta ' + wkTxt(MP.upto)}`;
      const conc = k === 1 ? `${br[0].label} concentra` : `${k} de ${br.length} ${H[6]} concentran`, tail = !two.length ? '' : !both.length ? `; ${fem ? 'ninguna' : 'ninguno'} cumple las dos metas` : both.length === 1 ? `; solo ${both[0].label} cumple las dos metas` : `; ${both.length} de ${fem ? 'las' : 'los'} ${two.length} con datos suficientes cumplen las dos metas`;
      head($('#miT'), `${conc} la mitad de las ${fmt(nG)} publicaciones${tail}`);
      const reach2 = (B, h, u) => !B.length ? `Todavía ninguna rama junta ${MINN} ${u}.` : B.length === 1 ? `Solo ${esc(B[0].label)} junta ${MINN} ${u} o más y ${h ? 'llega' : 'queda debajo'}.` : `${h ? (h === B.length ? (fem ? 'Las ' : 'Los ') + h : h + ' de ' + B.length) : (fem ? 'Ninguna de las ' : 'Ninguno de los ') + B.length} ${H[6]} con ${MINN} ${u} o más ${h === 1 ? 'llega' : h ? 'llegan' : 'llega'}.`;
      const st = (v, K) => `<small class="${v >= K.meta ? 'ok' : ''}">${v >= K.meta ? '✓ Cumple' : 'Debajo de la meta'}</small>`;
      setH($('#miF'), `<div><span>Publicaciones</span><b>${fmt(nG)}</b><p>En ${br.length} ${H[6]}. ${k === 1 ? esc(br[0].label) + ' sola junta' : (fem ? 'Las ' : 'Los ') + k + ' más grandes juntan'} ${share(acc, nG)}%.</p></div>
        <div><span>Alcance</span><b>${rG >= 1e9 ? fmt(rG / 1e6) + ' M' : rpSh(rG)}</b><p>${rG ? `${esc(topR.label)} aporta ${share(topR.reach, rG)}%.${k > 1 ? ` ${fem ? 'Las ' : 'Los '}${k} con más publicaciones suman ${share(kr, rG)}%.` : ''}` : 'Sin alcance registrado.'}</p></div>
        <div><span>Retención · VTR 0 a 30 s</span><b>${vAll == null ? '—' : V.f(vAll) + st(vAll, V)}</b><p>${vAll == null ? 'Sin videos de 0 a 30 s en este corte.' : `Meta de ${V.meta}%. ${reach2(vB, vH, 'videos')}`}</p></div>
        <div><span>Interacción · ER básico</span><b>${eAll == null ? '—' : E.f(eAll) + st(eAll, E)}</b><p>${eAll == null ? 'Sin posts medibles en este corte.' : `Meta de ${E.meta}%, sin Stories. ${reach2(eB, eH, 'posts')}`}</p></div>`);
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
      setH($('#miB'), cards.map(c => { const can = inTree.has(c[1].key); return `<${can ? 'button' : 'div'} class="ins"${can ? ` data-id="${esc(c[1].key)}"` : ''}><span>${c[0]}</span><b>${esc(c[1].label)}</b><p>${c[2]}</p>${row(c[1])}${can ? '<em>Ver esta rama en el árbol ↑</em>' : ''}</${can ? 'button' : 'div'}>`; }).join('')); } }
  if (fn && avg != null && avg < M.meta && N > vals.length && vals.length * (M.meta - avg) / N >= (MP.mode === 'vtr' ? .3 : .05)) $('#mkF').insertAdjacentHTML('afterbegin', `<div class="find"><b>Qué pasaría si llega a la meta</b>El promedio de todo el árbol pasaría de ${M.f(aAvg)} a ${M.f(aAvg + vals.length * (M.meta - avg) / N)}.</div>`);
  MP.cx = { vis, M, H, fn, per: rangeTxt(r) }; if (!MP.play) mapCards();
  if (!MP.raf) MP.raf = requestAnimationFrame(mapFrame);
}
/* Las piezas que explican la rama abierta (o todo el árbol): el contenido se ve aquí mismo. Solo se vuelven a armar cuando cambia la selección */
function mapCards() { const c = MP.cx; if (!c || !$('#mcB')) return; const { vis, M, H, fn } = c, get = M.get, pl = vis.filter(o => (o.link || o.copy) && (MP.mode === 'er' ? o.er <= 100 : !(o.vtr > 100))), top = MP.cs === 'top', list = [...pl].sort((a, b) => top ? get(b) - get(a) : get(a) - get(b)).slice(0, 5), where = fn ? fn.name : 'todo el árbol';
  $$('#mcS button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === MP.cs)); $('#mcE').textContent = `${M.long} · ${where} · ${c.per}`;
  const cnt = {}; list.forEach(o => cnt[o.p] = (cnt[o.p] || 0) + 1); const dom = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0], n2 = H[4](), k2 = H[2];
  head($('#mcT'), !list.length ? 'No hay piezas con link en esta selección' : list.length < 3 ? `${list.length === 1 ? 'La única pieza' : 'Las ' + list.length + ' piezas'} de ${where} con link` : cnt[dom] >= 3 ? `${cnt[dom]} de las ${list.length} piezas más ${top ? 'altas' : 'bajas'} de ${where} son de ${PL[dom]}` : `Las piezas más ${top ? 'altas' : 'bajas'} de ${where} vienen de ${Object.keys(cnt).length} redes distintas`);
  const sig = list.map(o => o.i).join(',') + '|' + MP.mode; if (sig === MP.csig) return; MP.csig = sig;
  const mcNew = setH($('#mcB'), list.map((o, i) => `<article class="cc" data-i="${o.i}">${cvHTML(o, PL[o.p], `${FM[o.f]} · ${o.d}`)}<div class="cmv"><span class="crk">${i + 1}</span><b>${M.f(get(o))}</b><span>${M.name}</span></div><p>${get(o) >= M.meta ? `${(get(o) - M.meta).toFixed(1)} puntos arriba de la meta` : `${(M.meta - get(o)).toFixed(1)} puntos debajo de la meta`}</p><small>${PL[o.p]} · ${FM[o.f]} · ${o.d}${mapName(n2[o[k2]]) !== 'Sin dato' ? ' · ' + esc(mapName(n2[o[k2]])) : ''}</small><div class="cl">${o.link ? `<a href="${esc(o.link)}" target="_blank" rel="noopener" aria-label="Abrir en ${PL[o.p]}">Abrir ↗</a>` : ''}<button data-ficha="1">Ver datos</button></div></article>`).join(''));
  $('#mcN').textContent = list.length ? (fn ? 'Abre otra rama en el mapa para ver sus piezas.' : 'Toca una rama en el mapa o en la lectura rápida para ver solo sus piezas.') : '';
  if (mcNew) $$('#mcB .cc').forEach(el => $('[data-ficha]', el).addEventListener('click', () => openPost(P[+el.dataset.i], el))); }

/* Proyección: gira sobre el eje vertical, inclina la cámara y aplica perspectiva */
function mapP(x, y, z) { const c = MP.cam; x -= c.tx; z -= c.tz; const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), X = x * cy - z * sy, Z = x * sy + z * cy, Yc = y - .6, cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), Y2 = Yc * cp + Z * sp, Z2 = -Yc * sp + Z * cp, k = 3.4 / (3.4 + Z2) * MP.sc * c.zoom; return [MP.w / 2 + X * k, MP.h * .52 - Y2 * k, Z2, k / MP.sc]; }
function mapPick(px, py) { const T = MP.tree; if (!T) return null; let best = null, bd = 100; for (const l of T.leaves) { if (l.k < .5 || l.sx == null || l.fade < .5) continue; const d = (l.sx - px) ** 2 + (l.sy - py) ** 2; if (d < bd) { bd = d; best = l; } } return best; }
function mapFrame() {
  const cv = $('#mpC'); if (S.space !== 'map' || !cv || !MP.tree) { MP.raf = 0; return; } MP.raf = requestAnimationFrame(mapFrame);
  const T = MP.tree, M = MAPM[MP.mode], c = MP.cam, to = MP.to, C = MP.col, g = cv.getContext('2d'), d = MP.d || 1, e = RM ? 1 : .12;
  if (MP.auto && !MP.drag) to.yaw += .0014; c.yaw += (to.yaw - c.yaw) * e; c.pitch += (to.pitch - c.pitch) * e; c.zoom += (to.zoom - c.zoom) * e; c.tx += (to.tx - c.tx) * e; c.tz += (to.tz - c.tz) * e; MP.grow += (1 - MP.grow) * (RM ? 1 : .035);
  const top = Math.max(0, Math.min(1, (c.pitch - .3) / 1.1)); MP.sc = Math.min(MP.w * (MP.w < 520 ? .5 : .37), MP.h * (.54 - .15 * top)); const G = MP.grow, gb = Math.min(1, G * 1.7), foc = MP.focus;
  T.L1.forEach(x => { x.y += (x.ty - x.y) * e; x.fd = (x.fd ?? 1) + ((foc == null || String(x.id) === foc ? 1 : .08) - (x.fd ?? 1)) * e; x.subs.forEach(s => s.y += (s.ty - s.y) * e); });
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, MP.w, MP.h); g.lineCap = 'round'; g.lineJoin = 'round';
  const ring = (y, rad, dash, col, lw) => { g.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, p = mapP(Math.cos(a) * rad, y, Math.sin(a) * rad); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.setLineDash(dash); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); g.setLineDash([]); };
  ring(0, 1.12, [], C.line, 1); ring(0, .62, [], C.line, 1); const ym = T.Y(M.meta); ring(ym, 1.12, [5, 5], C.ink2, 1.2);
  if (top < .6) { const lx = c.tx - 1.12 * Math.cos(c.yaw), lz = c.tz + 1.12 * Math.sin(c.yaw), p = mapP(lx, ym, lz), p0 = mapP(lx, 0, lz), txt = `Meta ${M.meta}%`; g.globalAlpha = 1 - top / .6; g.font = '600 11px Montserrat, sans-serif'; const tw = g.measureText(txt).width; g.fillStyle = C.ink2; g.textAlign = 'right'; g.fillText(txt, Math.max(tw + 6, p[0] - 8), p[1] - 6); g.fillStyle = C.ink3; g.font = '500 10.5px Montserrat, sans-serif'; g.fillText('0%', Math.max(24, p0[0] - 8), p0[1] + 4); g.globalAlpha = 1; }
  /* Tronco */
  { const a = mapP(0, 0, 0), b = mapP(0, .3 * gb, 0); g.beginPath(); g.moveTo(a[0] - 9 * a[3], a[1]); g.lineTo(b[0] - 3.5 * b[3], b[1]); g.lineTo(b[0] + 3.5 * b[3], b[1]); g.lineTo(a[0] + 9 * a[3], a[1]); g.closePath(); g.fillStyle = C.dim; g.fill(); }
  const curve = (x0, y0, z0, x1, y1, z1, lift, t1) => { g.beginPath(); const mx = x0 + (x1 - x0) * .35, mz = z0 + (z1 - z0) * .35, my = Math.max(y0, y1) * lift + Math.min(y0, y1) * (1 - lift); for (let i = 0; i <= 14; i++) { const t = i / 14 * t1, u = 1 - t, p = mapP(u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1, u * u * z0 + 2 * u * t * mz + t * t * z1); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } };
  const tone = n => MP.color === 'meta' ? (n.v != null && n.v >= M.meta ? C.accent : C.mark) : C.mark;
  T.L1.forEach(x => { if (!x.n) return; g.globalAlpha = x.fd * .9; curve(0, .28, 0, x.x, x.y, x.z, .9, gb); g.strokeStyle = tone(x); g.lineWidth = Math.min(6, 1.3 + Math.sqrt(x.n) * .38) * c.zoom; g.stroke();
    if (G > .4) x.subs.forEach(s => { if (!s.n) return; curve(x.x, x.y, x.z, s.x, s.y, s.z, .8, Math.min(1, (G - .4) * 2.5)); g.strokeStyle = tone(s); g.lineWidth = Math.min(3.5, .9 + Math.sqrt(s.n) * .24) * c.zoom; g.stroke(); }); });
  /* Hojas: primero las del fondo */
  const lv = T.leaves; for (const l of lv) { const want = l.on && (G > .62 || l.fx != null) ? 1 : 0; l.k += (want - l.k) * (RM ? 1 : .09 + (l.o.i % 7) * .012); l.fade = l.s.parent.fd; let x = l.x, y = T.Y(l.v), z = l.z; l.tr = 1;
    if (l.fx != null) { l.m += (1 - l.m) * (.05 + (l.o.i % 7) * .007); const m = l.m; if (m > .997) l.fx = null; else { x = l.fx + (x - l.fx) * m; z = l.fz + (z - l.fz) * m; y = l.fy + (y - l.fy) * m + Math.sin(m * Math.PI) * .09; l.tr = m * m * Math.min(1, Math.max(0, (G - .45) * 2.5)); } }
    l.cx = x; l.cy = y; l.cz = z; const p = mapP(x, y, z); l.sx = p[0]; l.sy = p[1]; l.sz = p[2]; l.sk = p[3]; }
  if (c.pitch < 1.2) { g.lineWidth = .6; g.strokeStyle = C.mark; for (const l of lv) { if (l.k < .05) continue; const a = mapP(l.s.x, l.s.y, l.s.z); g.globalAlpha = .16 * l.k * l.fade * l.tr; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(l.sx, l.sy); g.stroke(); } }
  const ord = lv.filter(l => l.k > .02).sort((a, b) => b.sz - a.sz);
  for (const l of ord) { const rr = l.rad * l.k * l.sk * Math.sqrt(c.zoom); g.globalAlpha = Math.min(1, l.fade + .02) * (.55 + .45 * Math.min(1, 1.2 - l.sz * .35)); g.beginPath(); g.arc(l.sx, l.sy, rr, 0, 6.2832); g.fillStyle = MP.color === 'meta' ? (l.v >= M.meta ? C.accent : C.mark) : PCOL[l.o.p]; g.fill(); g.lineWidth = 1; g.strokeStyle = C.card; g.stroke(); }
  if (MP.hover && MP.hover.k > .5) { const l = MP.hover; g.globalAlpha = 1; g.beginPath(); g.arc(l.sx, l.sy, l.rad * l.sk * Math.sqrt(c.zoom) + 4, 0, 6.2832); g.strokeStyle = C.ink; g.lineWidth = 1.6; g.stroke(); }
  g.globalAlpha = 1;
  /* Etiquetas: solo las que caben sin encimarse; la rama abierta manda */
  const placed = [], lab = $$('#mpL > .mlb'), put = (b, n, pri) => { if (!n.n || G < .5 || !pri && n.n < MINN && n.parent == null) { b.style.opacity = 0; b.style.pointerEvents = 'none'; return; } const p = mapP(n.x, n.y, n.z), txt = n.name.length > 26 ? n.name.slice(0, 25) + '…' : n.name, w = txt.length * 6.4 + 78, hh = 26, left = p[0] > MP.w / 2, x = left ? p[0] + 10 : p[0] - w - 10, y = p[1] - hh / 2;
    const hit = x < 4 || x + w > MP.w - 4 || y < 4 || y + hh > MP.h - 4 || placed.some(q => x < q[0] + q[2] && x + w > q[0] && y < q[1] + q[3] && y + hh > q[1]); if (hit && !pri) { b.style.opacity = 0; b.style.pointerEvents = 'none'; return; }
    placed.push([x, y, w, hh]); b.style.opacity = 1; b.style.pointerEvents = 'auto'; b.style.transform = `translate(${Math.max(4, Math.min(MP.w - w - 4, x)).toFixed(1)}px,${Math.max(4, y).toFixed(1)}px)`; const sp = b.children; if (sp[1].textContent !== txt) sp[1].textContent = txt; const vt = M.f(n.v); if (sp[2].textContent !== vt) sp[2].textContent = vt; b.classList.toggle('ok', n.v >= M.meta); b.classList.toggle('on', pri === 2); };
  if (foc != null) { const fx = T.L1.find(x => String(x.id) === foc); lab.forEach((b, i) => { if (T.L1[i] === fx) put(b, fx, 2); else { b.style.opacity = 0; b.style.pointerEvents = 'none'; } }); $$('#mpL2 .mlb').forEach((b, j) => fx && fx.subs[j] && put(b, fx.subs[j], 0)); }
  else lab.forEach((b, i) => put(b, T.L1[i], 0));
}
