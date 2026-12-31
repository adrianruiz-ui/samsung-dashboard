/* ===== Todo el tablero, solo con lo que pidas =====
   «Enséñame el tablero solo con futbol» no es un filtro de la base: es un grupo de publicaciones que EMA junta con una frase (ask.js, `sel`).
   Aquí ese grupo se vuelve un filtro más del centro de control (S.flt.lx): cada publicación lleva o.lx y passF hace lo demás, así que todas las secciones se recalculan sin saber de dónde salió.
   La franja de abajo del centro de control dice qué se está viendo, dónde cae en el año y cómo le va contra lo demás. La frase viaja en la liga; en una recarga del propio tablero el grupo se recuerda por la clave
   de cada publicación y, cuando el motor ya leyó la base, se vuelve a juntar por si llegaron nuevas. No sale nada del navegador. */
const LENS = (() => {
  const SK = 'smx-lente', MIN = 8, ALL = new Map(); let cur = null, seq = 0, wait = '', el = null, sig = '';
  const mark = L => { P.forEach(o => { o.lx = L.ks.has(pKey(o)) ? L.i : -1; }); cur = L; };
  const keep = L => { try { L ? sessionStorage.setItem(SK, JSON.stringify({ t: L.t, n: L.n, y: YEAR, note: L.note || '', nk: L.nk || '', ks: [...L.ks] })) : sessionStorage.removeItem(SK); } catch (e) {} };
  const perK = () => [S.pt, S.end, S.mons].join('|'); /* el aviso de que se abrió el periodo vale mientras nadie lo cambie */
  const put = (d, note, nk) => { const L = { i: seq++, t: d.t, n: d.n, ks: d.ks, note: note || '', nk: nk || '' }; FL.lx[1][L.i] = L.n; ALL.set(L.i, L); mark(L); S.flt.lx = [L.i]; keep(L); return L; };
  const nOf = () => pool(range()).length;
  /* Lo que pone una frase: el grupo, y el periodo si la frase lo dice. Si en el periodo que estaba elegido casi no hay, se abre al mes y luego al año, y la franja lo dice */
  function set(d) { const was = S.flt, had = !!was.lx; S.flt = { ...was }; delete S.flt.lx; (d.drop || []).forEach(k => delete S.flt[k]); if (d.pauta) { S.pauta = d.pauta; setPauta(S.pauta); } put(d);
    if (d.per) { S.pt = d.per.pt; if (d.per.end) S.end = Math.min(LAST, Math.max(1, d.per.end)); if (d.per.mons) S.mons = normMons(d.per.mons); }
    /* Con otros filtros puestos puede no quedar nada: manda la frase */
    if (!pool(yrR()).length && Object.keys(S.flt).length > 1) S.flt = { lx: S.flt.lx }; if (!pool(yrR()).length && S.pauta !== 'all') { S.pauta = 'all'; setPauta('all'); }
    let n0 = nOf(), t0 = rangeTxt(range()); if (!d.per && n0 < MIN && S.pt !== 'y') { const s0 = S.pt; if (S.pt === 'w') { S.mon = Math.min(MLAST, monOfWeek(S.end)); S.pt = 'm'; } if (nOf() < MIN) S.pt = 'y'; if (nOf() === n0) S.pt = s0; else cur.note = `${n0 ? `Solo ${n0 === 1 ? 'había 1' : 'había ' + n0}` : 'No había'} en ${s0 === 'w' ? 'la semana ' + S.end : t0}, por eso abrí ${S.pt === 'y' ? 'todo el año' : MES[S.mon]}.`; cur.nk = perK(); keep(cur); }
    fixPt(); setPer(S.pt); if (d.go) { if (S.space !== d.go) { go(d.go); } else update(); } else update(); scrollTo({ top: 0, behavior: RM || had ? 'auto' : 'smooth' }); sweep(); }
  const off = () => { delete S.flt.lx; update(); };
  /* Antes de pintar: si alguien quitó el filtro, se olvida; si volvió uno anterior (Historias regresa sobre sus pasos), se vuelve a marcar */
  function sync() { const v = S.flt.lx && S.flt.lx[0]; if (v == null) { if (cur) { cur = null; keep(null); } return; } if (cur && cur.i === v) return; const L = ALL.get(v); if (L) { mark(L); keep(L); } else delete S.flt.lx; }
  /* Una frase que llega en la liga: el motor se carga y la contesta. Con quiet, solo se cambia el grupo si la base trajo algo distinto */
  function from(t, quiet) { if (!t) return; if (!quiet) { wait = t; draw(); } askNow().then(() => askLens(t)).then(d => { wait = ''; if (!d || !d.ks.size) { draw(); return quiet || xpToast('Lo que pedía esta liga ya no está en la base', true); } if (quiet) { if (!cur || cur.t !== t || d.ks.size === cur.ks.size && [...d.ks].every(k => cur.ks.has(k))) return; put(d, cur.note, cur.nk); return update(); } S.flt = { ...S.flt }; delete S.flt.lx; put(d); update(); }).catch(() => { wait = ''; draw(); }); }
  function wake(q) { let sv = null; try { sv = JSON.parse(sessionStorage.getItem(SK) || 'null'); } catch (e) {} let t = ''; if (q && q.lx) try { t = decodeURIComponent(q.lx); } catch (e) {}
    if (sv && sv.pend && sv.y === YEAR) { keep(null); return from(sv.t); } if (!t) return keep(null);
    if (sv && sv.t === t && sv.y === YEAR && Array.isArray(sv.ks)) { put({ t, n: sv.n, ks: new Set(sv.ks) }, sv.note, sv.nk); setTimeout(() => restRun(() => cur && cur.t === t && from(t, 1)), 4000); } else from(t); }
  /* La frase pide otro año: se recarga con ese año y ahí se vuelve a leer */
  const later = (t, y) => { try { sessionStorage.setItem(SK, JSON.stringify({ t, y, pend: 1 })); } catch (e) {} goYear(y); };
  const edit = () => cur && openAsk(cur.t.includes(' | ') ? '' : cur.t, cur.t.includes(' | ') ? { chain: cur.t.split(' | ') } : undefined);

  /* ---- La franja ----
     «Lo demás» se compara parejo: cada publicación del grupo contra las de su misma red, formato y pauta que no están en él. Si en el periodo elegido no hay con qué, se compara contra lo de todo el año y se dice; si tampoco, no se compara. */
  function versus(l, R, get) { const p = versus1(l, R[0], get); if (!p || p.r != null || R[0] === R[1]) return p; const y = versus1(l, R[1], get); return y.r != null ? { ...y, y: 1 } : p; }
  function versus1(l, rest, get) { const a = l.filter(o => get(o) != null); if (a.length < 3) return null; const g = new Map(); rest.forEach(o => { const v = get(o); if (v == null) return; const k = segKey(o), z = g.get(k) || [0, 0]; z[0] += v; z[1]++; g.set(k, z); });
    let s = 0, n = 0; a.forEach(o => { const z = g.get(segKey(o)); if (z && z[1] >= 3) { s += z[0] / z[1]; n++; } }); return { v: mean(a.map(get)), n: a.length, r: n >= a.length * .8 ? s / n : null }; }
  const okEr = o => o.er != null && o.er <= 100 && o.f !== STORIES ? o.er : null;
  function draw() { el = el || $('#lxB'); if (!el) return; if (!cur && !wait || EMPTY) { if (!el.hidden) { el.hidden = true; sig = ''; } return; }
    if (wait) { el.hidden = false; sig = ''; el.innerHTML = `<div class="lxA">${EMA_I}<div><small>Estoy juntando lo de</small><h2>${esc(wait.split(' | ').pop())}</h2></div></div>`; el.classList.add('wt'); return; } el.classList.remove('wt');
    const r = range(), k = [cur.i, S.pt, r, r.ms, S.pauta, JSON.stringify(S.flt), P.length, cur.note].join('|'); if (k === sig) return; const fresh = !sig || sig.split('|')[0] !== String(cur.i); sig = k;
    const l = pool(r), yr = pool(yrR()), Y = poolSkip(yrR(), 'lx'), restY = Y.filter(o => o.lx !== cur.i), rest = S.pt === 'y' ? [restY, restY] : [poolSkip(r, 'lx', o => o.lx !== cur.i), restY], E = versus(l, rest, okEr), I = versus(l, rest, o => o.basic), V = versus(l, rest, o => isVidAll(o) && o.vtr <= 100 ? o.vtr : null);
    const all = new Array(LAST + 1).fill(0), mine = all.slice(), at = o => Math.min(LAST, Math.max(1, o.ey ? 1 : o.w)); Y.forEach(o => { all[at(o)]++; if (o.lx === cur.i) mine[at(o)]++; }); const mx = Math.max(1, ...all), on = w => S.pt === 'y' || w >= r[0] && w <= r[1];
    const cell = (t, z, f) => z ? `<div><span>${t}</span><b>${f(z.v)}</b><small>${z.r != null ? `Lo demás${z.y ? ' del año' : ''}: ${f(z.r)}` : 'Sin con qué compararlo'}</small></div>` : '', per = S.pt === 'y' ? `en todo ${YEAR}` : S.pt === 'w' ? `en la semana ${S.end}` : `en ${rangeTxt(r)}`, any = E && E.r != null || I && I.r != null || V && V.r != null;
    el.hidden = false; el.classList.toggle('go', fresh && !RM); el.innerHTML = `<div class="lxA">${EMA_I}<div><small>Todo el tablero, solo con esto</small><h2>${esc(cur.n)}</h2><p>${l.length === 1 ? '1 publicación' : fmt(l.length) + ' publicaciones'} ${per}${S.pt !== 'y' ? `, ${fmt(yr.length)} en el año` : ''}.${cur.note && cur.nk === perK() ? ' ' + esc(cur.note) : ''}</p><div class="lxc"><button type="button" data-l="e">Cambiar</button><button type="button" data-l="x">Quitar</button></div></div></div>
      <div class="lxY"><div class="lxS" role="img" aria-label="Publicaciones por semana del año: en claro, las de esta selección">${all.slice(1).map((n, i) => `<i data-w="${i + 1}"${on(i + 1) ? '' : ' class="fu"'} style="--k:${i}"><u style="transform:scaleY(${(n / mx).toFixed(3)})"></u><s style="transform:scaleY(${(mine[i + 1] / mx).toFixed(3)})"></s></i>`).join('')}</div><div class="lxM">${MES.slice(1, MLAST + 1).map(m => `<span>${m.slice(0, 3)}</span>`).join('')}</div></div>
      ${E || I || V ? `<div class="lxN"${any ? ' title="Lo demás: publicaciones de la misma red, formato y pauta que no están en esta selección"' : ''}>${cell('ER básico', E, v => pct(v))}${cell('Interacciones básicas por publicación', I, fmt)}${cell('VTR', V, v => pct(v))}</div>` : ''}`; }
  /* Un barrido de luz cruza el tablero mientras las gráficas se acomodan a lo nuevo */
  function sweep() { if (RM || document.hidden) return; const d = document.createElement('div'); d.className = 'lxW'; document.body.appendChild(d); const a = d.animate([{ transform: 'translateX(-60vw)', opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .7 }, { transform: 'translateX(100vw)', opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.4,0,.3,1)' }); a.onfinish = a.oncancel = () => d.remove(); }
  { const b = $('#lxB'); b && b.addEventListener('click', e => { const t = e.target.closest('[data-l]'); if (t) return t.dataset.l === 'x' ? off() : edit(); const w = e.target.closest('.lxS i'); if (w) { const v = +w.dataset.w; if (S.pt === 'w' && S.end === v) { S.pt = 'y'; } else { S.pt = 'w'; S.end = v; } setPer(S.pt); update(); } });
    b && b.addEventListener('pointerover', e => { const w = e.target.closest('.lxS i'); if (!w || TCH) return; const v = +w.dataset.w; w.title || (w.title = `Semana ${v}, ${wkDates(v)}`); }); }
  return { set, off, sync, draw, wake, from, later, edit, on: () => !!cur, get t() { return cur ? cur.t : ''; }, get n() { return cur ? cur.n : ''; } };
})();
