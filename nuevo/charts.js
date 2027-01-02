/* ===== Piezas de gráfica ===== */
const KO = new Map(); const kobj = id => { let o = KO.get(id); if (!o) { o = {}; KO.set(id, o); } return o; };
const RW = 14, ST = 11, DG = 64; /* DG: margen a la derecha donde la línea de meta lleva su nombre */

/* Barras contra la meta: una barra por semana (año) o por día o semana (periodo corto), la meta como línea que las cruza.
   El color dice si esa barra cumple la meta; más tenue y con contorno, cuando el promedio sale de muy pocas piezas. */
/* Cuando el año lleva menos de 26 semanas y existe el anterior, la gráfica arranca en sus últimas semanas para no verse vacía */
const DOTW0 = LAST >= 40 || MINW >= 1 ? 1 : Math.max(MINW, LAST - 39);
const BH = RW * ST;
/* Tope de la escala: se ajusta a lo que hay para no dejar media gráfica vacía, sin pasar del tope del indicador */
const barTop = (o, vals) => { const mx = Math.max(0, ...vals.filter(v => v != null)), st = o.meta / 5; return Math.min(o.max * 1.5, 100, Math.max(o.meta * 1.6, Math.ceil(mx * 1.08 / st) * st)); };
const barD = (x, w, h) => { const r = Math.min(3.4, w / 2, h), f = n => +n.toFixed(2); return `M${f(x)},${BH}v${f(r - h)}q0,${f(-r)} ${f(r)},${f(-r)}h${f(w - 2 * r)}q${f(r)},0 ${f(r)},${f(r)}v${f(h - r)}z`; };
const barDG = () => VW <= 640 ? 5 : DG;
const barHead = (o, W, top) => { const dg = barDG(), y = +(BH - o.meta / top * BH).toFixed(1), g = o.gid || 'bc';
  return [`<svg class="bars" viewBox="0 0 ${W + dg} ${BH + 3}" role="img" aria-label="${esc(o.aria)}"><defs><linearGradient id="${g}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="bg0"/><stop offset="1" class="bg1"/></linearGradient><linearGradient id="${g}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="bm0"/><stop offset="1" class="bm1"/></linearGradient><linearGradient id="${g}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="bg0" stop-opacity="0"/><stop offset=".3" class="bg0"/><stop offset="1" class="bg1"/></linearGradient></defs><line class="bbase" x1="0" x2="${W}" y1="${BH + .75}" y2="${BH + .75}"/>`,
    `<line class="bmeta" x1="0" x2="${W + 4}" y1="${y}" y2="${y}"/>` + (dg === DG ? `<text class="dmt" x="${W + DG}" y="${(y + 3.8).toFixed(1)}" text-anchor="end">Meta ${o.meta}%</text>` : '')]; };
const barOne = (o, top, d, x, w, cls, attr, delay, few) => { const g = o.gid || 'bc', ok = d && d.v != null && d.v >= o.meta;
  if (!d || d.v == null) return `<g class="col ${cls}" ${attr}><rect class="bnone" x="${(x + w / 2 - Math.min(w, 5) / 2).toFixed(1)}" y="${BH - 2}" width="${Math.min(w, 5).toFixed(1)}" height="2" rx="1"/></g>`;
  const h = Math.max(3, Math.min(1, d.v / top) * BH), out = d.v > top * 1.001 && ok && !few; /* se sale de la escala: la barra se desvanece arriba en vez de cortarse */
  return `<g class="col ${ok ? 'ok' : 'lo'}${few ? ' thin' : ''} ${cls}" ${attr}><path class="bar" data-h="${h.toFixed(1)}" d="${out ? `M${x.toFixed(2)},${BH}V0h${w.toFixed(2)}V${BH}z` : barD(x, w, h)}" fill="url(#${g}${out ? 'o' : ok ? 'a' : 'b'})" style="transition-delay:${delay}ms"/></g>`; };
const barLeg = (few, txt, o) => (barDG() === DG ? '' : `<span><i class="lk mt"></i>Meta ${o.meta}%</span>`) + `<span><i class="lk ok"></i>Cumple la meta</span><span><i class="lk lo"></i>Debajo de la meta</span>` + (few ? `<span><i class="lk th"></i>${txt}</span>` : '');
const barIn = svg => requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.add('v')));
function dotChart(el, wk, o) {
  const W0 = DOTW0, NW = Math.max(LAST - W0 + 1, W0 < 1 ? 40 : 26), W = NW * ST, vals = [], bw = ST - 3.6, DG = barDG();
  for (let w = W0; w <= LAST; w++) vals.push(wk[w] ? wk[w].v : null);
  const sig = o.sig + '|' + DG + '|' + vals.map(v => v == null ? 'x' : v.toFixed(1)).join();
  if (el.dataset.sig !== sig) {
    el.dataset.sig = sig; const was = barWas(el), top = barTop(o, vals), hd = barHead(o, W, top); let s = hd[0], few = 0;
    if (W0 < 1) s += `<line x1="${(1 - W0) * ST - .5}" x2="${(1 - W0) * ST - .5}" y1="0" y2="${BH}" stroke="var(--dim)" stroke-width="1.5"/>`;
    for (let w = W0; w <= LAST; w++) { const d = wk[w], f = !!(d && d.v != null && d.n < 3); f && few++; s += barOne(o, top, d, (w - W0) * ST + (ST - bw) / 2, bw, w < 1 ? 'py' : '', `data-w="${w}"`, (w - W0) * 9, f); }
    el.innerHTML = s + hd[1] + `</svg><div class="wax" style="padding-right:${(DG / (W + DG) * 100).toFixed(2)}%">` + (W0 < 1 ? `<span>S${W0 + PREVLAST} · ${YEAR - 1}</span><span>S${LAST} · ${YEAR}</span>` : (LAST >= 40 ? [1, 13, 26, 39, LAST] : [1, Math.ceil(NW / 2), NW]).map(w => '<span>S' + w + '</span>').join('')) + '</div><div class="legend">' + barLeg(few, 'Menos de 3 piezas', o) + (W0 < 1 ? `<span><i class="lk py"></i>Últimas semanas de ${YEAR - 1}</span>` : '') + '</div>'; const svg = el.firstChild;
    barGo(el, was); barIn(svg); o.span && brush(svg, { at: e => at(e) - W0, x: i => [i * ST, (i + 1) * ST], y: () => [0, BH], tip: (a, b) => el._sp.tip(a, b), done: (a, b) => el._sp.done(a, b) });
    const at = e => { const r = svg.getBoundingClientRect(); return Math.max(W0, Math.min(LAST, Math.floor((e.clientX - r.left) / r.width * (W + DG) / ST) + W0)); };
    const show = e => { const w = at(e), d = el._wk[w]; const r = svg.getBoundingClientRect(); $$('.col', svg).forEach(c => c.classList.toggle('off', +c.dataset.w !== w));
      tip(`<b>${wkTxt(w)} · ${d && d.v != null ? pct(d.v) : 'sin dato'}</b><small>${d ? d.n : 0} ${o.unit}${d && d.n < 3 && d.n ? ' · muestra chica' : ''}</small>${(w >= 1 && typeof ctxWeek === 'function' ? ctxWeek(w) : []).map(t => `<small class="tcx">${esc(t)}</small>`).join('')}`, r.left + (w - W0 + .5) * ST / (W + DG) * r.width, r.top + 10); };
    svg.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) show(e); });
    svg.addEventListener('pointerdown', show);
    svg.addEventListener('pointerleave', () => { untip(); $$('.col.off', svg).forEach(c => c.classList.remove('off')); });
    svg.addEventListener('click', e => { const w = at(e); o.pick(w); });
  }
  el._wk = wk; el._sp = o.span;
}
/* La misma gráfica cuando el periodo elegido es corto: una barra por día (semana o mes) o por semana (varios meses) */
function dotCols(el, cols, o) {
  const n = cols.length, W = 40 * ST, step = W / n, bw = Math.max(4.6, Math.min(step * .66, 38)), DG = barDG(), sig = o.sig + '|' + DG;
  if (el.dataset.sig !== sig) { el.dataset.sig = sig; const was = barWas(el), top = barTop(o, cols.map(d => d.v)), hd = barHead(o, W, top); let s = hd[0];
    cols.forEach((d, i) => { s += barOne(o, top, d, (i + .5) * step - bw / 2, bw, '', `data-i="${i}"`, i * (n > 12 ? 12 : 34), d.n === 1); });
    el.innerHTML = s + hd[1] + `</svg><div class="wax ev" style="padding-right:${(DG / (W + DG) * 100).toFixed(2)}%">` + cols.map(d => `<span>${esc(d.lab || '')}</span>`).join('') + '</div><div class="legend">' + barLeg(cols.some(d => d.v != null && d.n === 1), 'Una sola pieza', o) + '</div>'; const svg = el.firstChild;
    barGo(el, was); barIn(svg); o.span && brush(svg, { at: e => at(e), x: i => [i * step, (i + 1) * step], y: () => [0, BH], tip: (a, b) => el._sp.tip(a, b), done: (a, b) => el._sp.done(a, b) });
    const at = e => { const r = svg.getBoundingClientRect(); return Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left) / r.width * (W + DG) / step))); };
    const show = e => { const i = at(e), d = el._cols[i], r = svg.getBoundingClientRect(); $$('.col', svg).forEach(c => c.classList.toggle('off', +c.dataset.i !== i));
      tip(`<b>${esc(d.tip)} · ${d.v != null ? pct(d.v) : 'sin dato'}</b><small>${sg1((d.n || 0) + ' ' + o.unit)}${d.n === 1 ? ' · una sola pieza' : ''}</small>`, r.left + (i + .5) * step / (W + DG) * r.width, r.top + 10); };
    svg.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) show(e); }); svg.addEventListener('pointerdown', show);
    svg.addEventListener('pointerleave', () => { untip(); $$('.col.off', svg).forEach(c => c.classList.remove('off')); });
    svg.addEventListener('click', e => { const d = el._cols[at(e)]; d && d.pick && d.pick(); }); }
  el._cols = cols; el._sp = o.span;
}
/* Barritas para una fila cuando el periodo es corto: una por día o por semana; sin dato, una marca en la base */
function sparkB(vals) { const ok = vals.filter(x => x != null); if (!ok.length) return '<span class="unit">sin datos</span>'; const n = vals.length, W = 120, H = 26, mx = Math.max(...ok) || 1, bw = W / n, w = Math.max(1.5, Math.min(bw - 2, 12));
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true" style="display:inline-block">${vals.map((x, i) => { const cx = (i + .5) * bw, hh = x == null ? 0 : Math.max(2, x / mx * (H - 4)); return x == null ? `<rect x="${(cx - w / 2).toFixed(1)}" y="${H - 2}" width="${w.toFixed(1)}" height="1" fill="var(--dim)"/>` : `<rect x="${(cx - w / 2).toFixed(1)}" y="${(H - 1 - hh).toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" rx="${Math.min(2, w / 2)}" fill="var(--ink)"/>`; }).join('')}</svg>`; }
/* Anillo de avance */
function ring(el, frac, id) { if (!el.firstChild) el.innerHTML = `<svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="15" fill="none" stroke="var(--soft)" stroke-width="5"/><circle class="rg" cx="19" cy="19" r="15" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 95" transform="rotate(-90 19 19)"/></svg>`;
  const c = $('.rg', el); spring(kobj(id), frac || 0, v => c.setAttribute('stroke-dasharray', `${Math.max(0, v) * 94.2} 95`), { from: 0, delay: T.chart }); }
/* Barras: una fila por categoría, columnas alineadas, una sola línea de meta que cruza todas, y el estado escrito */
function bars(el, items, o) {
  const big = items.filter(i => i.n >= MINN), few = items.filter(i => i.n < MINN), mp = o.meta ? o.meta / o.max * 100 : 0, thin = !big.length, fw = el._fw || (el._fw = {});
  el.classList.toggle('has', items.some(i => i.sel)); el.classList.toggle('nometa', !o.meta);
  const row = i => { const d = o.meta && i.v != null ? i.v - o.meta : null, weak = i.n < MINN;
    return `<div class="bar${i.sel ? ' sel' : ''}${weak ? ' weak' : ''}" data-key="${esc(i.key)}" tabindex="0" role="button" aria-label="${esc(i.label)}: ${i.v == null ? 'sin dato' : o.fmt(i.v)}, ${i.n} ${o.unit || 'posts'}">
    <div class="bl"><span title="${esc(i.label)}">${i.pi != null ? pIc(i.pi) : i.color ? `<i class="pdot" style="background:${i.color}"></i>` : ''}${esc(i.label)}</span><small>${fmt(i.n)} ${o.unit || 'posts'}</small></div>
    <div class="track"><span class="fill${o.meta && i.v < o.meta ? ' under' : ''}${i.v > o.max ? ' brk' : ''}"></span>${o.meta ? `<span class="meta" style="left:${mp}%"></span>` : ''}</div>
    <b>${i.v == null ? '—' : o.fmt(i.v)}</b>
    ${o.meta ? `<span class="bs ${weak ? '' : d >= 0 ? 'ok' : 'no'}">${weak && !thin ? 'Pocos datos' : Math.abs(d) < .05 ? (d >= 0 ? (weak ? '' : '✓ ') + 'justo en la meta' : 'casi en la meta') : d >= 0 ? `${weak ? '' : '✓ '}${d.toFixed(1)} pts arriba` : `${Math.abs(d).toFixed(1)} pts abajo`}${!weak && i.prev != null ? `<small>${i.v - i.prev >= 0 ? '▲' : '▼'} ${Math.abs(i.v - i.prev).toFixed(1)} vs anterior</small>` : ''}</span>` : ''}</div>`; };
  /* Lista larga: lo que sigue queda guardado detrás de un botón, sin salir de la página */
  const cut = (l, keep, k, txt) => l.length <= keep + 1 ? l.map(row).join('') : l.slice(0, keep).map(row).join('') + `<div class="fwx"${fw[k] ? '' : ' hidden'}>${l.slice(keep).map(row).join('')}</div><button class="lnk fwb" data-k="${k}" data-t="${txt(l.length - keep)}">${fw[k] ? 'Ver menos' : txt(l.length - keep)}</button>`;
  const was = new Map($$('.bar[data-key]', el).map((e, k) => [e.dataset.key, k]));
  el.innerHTML = sg1(!items.length ? (o.none || '<div class="empty"><b>Sin publicaciones</b>No hay datos con estos filtros en el periodo.</div>') :
    (o.meta ? `<div class="bar bhd" aria-hidden="true"><span></span><div class="track0"><em style="left:${mp}%">Meta ${o.fmt(o.meta).replace(/\.0+%/, '%')}</em></div><span></span><span></span></div>` : '') + cut(big, o.cap || 1e9, 'b', n => `Ver las otras ${n}`) + (!few.length ? '' : thin ? cut(few, o.cap || 1e9, 'f', n => `Ver las otras ${n}`) + `<div class="bsn">Con menos de ${MINN} ${o.unit || 'posts'} es una primera pista, no un patrón.</div>`
      : `<div class="bsep">Con menos de ${MINN} ${o.unit || 'posts'}: todavía no se pueden leer</div>` + cut(few, 3, 'f', n => `Ver las otras ${n} con pocos datos`)));
  $$('.fwb', el).forEach(fb => fb.addEventListener('click', e => { e.stopPropagation(); const x = fb.previousElementSibling, k = fb.dataset.k; fw[k] = x.hidden; x.hidden = !x.hidden; fb.textContent = fw[k] ? 'Ver menos' : fb.dataset.t; }));
  const all = big.concat(few); $$('.bar:not(.bhd)', el).forEach((b, k) => { const i = all[k], f = $('.fill', b); f.dataset.w = Math.max(0, Math.min(100, (i.v || 0) / o.max * 100)).toFixed(2); spring(kobj(o.id + i.key), Math.min(100, (i.v || 0) / o.max * 100), v => f.style.width = Math.max(0, v) + '%', { from: 0, delay: T.chart + k * 60, kind: 'elastico', k: 130, c: 19 });
    const go = () => o.pick && o.pick(i, b); b.addEventListener('click', go); b.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    /* Si el orden cambia, cada renglón viaja a su nuevo lugar; los que entran aparecen suavemente */
    if (was.size && !RM) { const f = was.get(b.dataset.key); if (f == null) b.animate({ opacity: [0, 1] }, { duration: 320, easing: 'ease-out' }); else if (f !== k) b.animate({ transform: [`translateY(${(f - k) * b.offsetHeight}px)`, 'none'] }, { duration: 460, easing: 'cubic-bezier(.3,.9,.3,1)' }); } });
}
/* Trazo suave que pasa por cada dato y nunca inventa un pico: entre dos puntos no sube ni baja más que ellos (interpolación monótona). `null` corta la línea.
   Con `y0` regresa el área cerrada hasta esa altura. */
function curve(p, y0) { let d = '', i = 0; const F = v => v.toFixed(1); while (i < p.length) { if (!p[i]) { i++; continue; } let j = i; while (j + 1 < p.length && p[j + 1]) j++; const q = p.slice(i, j + 1), n = q.length, s = [], t = [];
    for (let k = 0; k < n - 1; k++) s.push((q[k + 1][1] - q[k][1]) / ((q[k + 1][0] - q[k][0]) || 1)); for (let k = 0; k < n; k++) t.push(k === 0 ? s[0] || 0 : k === n - 1 ? s[n - 2] : s[k - 1] * s[k] <= 0 ? 0 : 2 * s[k - 1] * s[k] / (s[k - 1] + s[k]));
    if (y0 == null || n > 1) { d += y0 == null ? `M${F(q[0][0])} ${F(q[0][1])}` : `M${F(q[0][0])} ${F(y0)}L${F(q[0][0])} ${F(q[0][1])}`; for (let k = 0; k < n - 1; k++) { const h = (q[k + 1][0] - q[k][0]) / 3; d += `C${F(q[k][0] + h)} ${F(q[k][1] + t[k] * h)} ${F(q[k + 1][0] - h)} ${F(q[k + 1][1] - t[k + 1] * h)} ${F(q[k + 1][0])} ${F(q[k + 1][1])}`; } if (y0 != null) d += `L${F(q[n - 1][0])} ${F(y0)}z`; }
    i = j + 1; } return d; }
let WKU = 0;
/* Mini tendencia */
function spark(vals, r) { const v = vals.map(x => x ?? null), ok = v.filter(x => x != null); if (ok.length < 2) return '<span class="unit">sin datos</span>'; const mx = Math.max(...ok), mn = Math.min(...ok), W = 120, H = 26, X = i => i / (v.length - 1) * W, Y = x => H - 3 - (x - mn) / (mx - mn || 1) * (H - 6);
  const d = curve(v.map((x, i) => x == null ? null : [X(i), Y(x)]));
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true" style="display:inline-block">${r[1] - r[0] + 1 >= v.length ? '' : `<rect x="${X(r[0] - 1)}" width="${Math.max(3, X(r[1] - 1) - X(r[0] - 1))}" height="${H}" fill="var(--accent-soft)" rx="3"/>`}<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`; }
/* Mini tendencia para una fila de lista, con el último punto marcado */
function sparkS(vals, w = 64, hh = 20) { const v = vals.filter(x => x != null); if (v.length < 2) return '<span></span>'; const mx = Math.max(...v), mn = Math.min(...v), X = i => 2 + i / (v.length - 1) * (w - 5), Y = x => hh - 3 - (x - mn) / (mx - mn || 1) * (hh - 6);
  return `<svg class="sps" width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}" aria-hidden="true"><path d="${curve(v.map((x, i) => [X(i), Y(x)]))}"/><circle cx="${X(v.length - 1).toFixed(1)}" cy="${Y(v[v.length - 1]).toFixed(1)}" r="2.2"/></svg>`; }
/* Barritas por semana del año para una fila: cuándo hubo actividad; en acento, el periodo elegido */
function miniBars(arr, r) { const n = arr.length, mx = Math.max(1, ...arr); return `<svg class="mbs" viewBox="0 0 ${n * 3} 18" preserveAspectRatio="none" aria-hidden="true">${arr.map((v, i) => v ? `<rect class="${i + 1 >= r[0] && i + 1 <= r[1] ? 'in' : ''}" x="${i * 3}" y="${(18 - Math.max(2, v / mx * 18)).toFixed(1)}" width="2" height="${Math.max(2, v / mx * 18).toFixed(1)}"/>` : `<rect class="z" x="${i * 3}" y="17" width="2" height="1"/>`).join('')}</svg>`; }

/* ===== Cifra que viaja =====
   La cifra que se tocó vuela de la tarjeta o del renglón a su lugar en la hoja, para que se vea que es la misma. Solo se mueve una copia con transform;
   la de la hoja aparece al aterrizar. Se empareja por texto idéntico, así que nunca viaja una cifra a un dato distinto */
const FIGRX = /^[+−-]?\d[\d.,]*\s?(%|×|pts|M|K|s)?$/;
const figTxt = e => (e.matches('.big') ? [...e.childNodes].map(n => n.nodeType === 1 && n.classList.contains('roll') ? n.getAttribute('aria-label') || '' : n.textContent).join('') : e.textContent).replace(/\s+/g, ' ').trim();
function figList(root) { const out = $$('.big', root); const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT); let n, k = 0;
  while ((n = w.nextNode()) && k++ < 1500) if (!n.children.length && !(n instanceof SVGElement) && !n.closest('.big,svg,button.ib') && FIGRX.test(n.textContent.trim())) out.push(n); return out; }
function figSrc(from) { if (RM || !from || !from.isConnected || from.nodeType !== 1) return null; const vh = innerHeight, vw = innerWidth;
  const l = figList(from).map(e => { const t = figTxt(e), r = e.getBoundingClientRect(); return { t, r, fs: parseFloat(getComputedStyle(e).fontSize) || 14 }; })
    .filter(x => (x.t.length >= 3 || /[%×]/.test(x.t)) && x.r.width > 4 && x.r.bottom > 0 && x.r.top < vh && x.r.right > 0 && x.r.left < vw);
  return l.length ? l.sort((a, b) => b.fs - a.fs).slice(0, 8) : null; }
function figGo(src) { if (!src || !SH) return; const el = SH.el, shw = SH.shw, body = SH.body, tf = [el.style.transform, shw.style.transform];
  const dl = figList(body); if (!dl.length) return; let s = null, d = null;
  for (const x of src) { const m = dl.filter(e => figTxt(e) === x.t); if (m.length) { s = x; d = m.sort((a, b) => parseFloat(getComputedStyle(b).fontSize) - parseFloat(getComputedStyle(a).fontSize))[0]; break; } }
  if (!d) return;
  /* El destino se mide con la hoja en reposo (sin su entrada) y enseguida se regresa a donde iba */
  el.style.transform = 'none'; shw.style.transform = 'none'; body.classList.add('figm'); const r = d.getBoundingClientRect(), b = el.getBoundingClientRect(), cs = getComputedStyle(d), fs = parseFloat(cs.fontSize) || 14;
  body.classList.remove('figm'); el.style.transform = tf[0]; shw.style.transform = tf[1];
  if (r.width < 4 || r.top < b.top || r.bottom > b.bottom || r.left < b.left - 2 || r.right > b.right + 2) return;
  const f = document.createElement('span'); f.className = 'figf'; f.textContent = s.t; f.setAttribute('aria-hidden', 'true');
  Object.assign(f.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight, fontStyle: cs.fontStyle, fontVariantNumeric: cs.fontVariantNumeric, letterSpacing: cs.letterSpacing, color: cs.color, lineHeight: r.height + 'px', textAlign: cs.textAlign });
  const k = Math.max(.4, Math.min(4, s.fs / fs)), dx = s.r.left + s.r.width / 2 - (r.left + r.width / 2), dy = s.r.top + s.r.height / 2 - (r.top + r.height / 2);
  document.body.appendChild(f); d.style.opacity = '0';
  const end = () => { d.style.opacity = ''; d.classList.add('figl'); f.remove(); setTimeout(() => d.classList.remove('figl'), 700); };
  try { const a = f.animate([{ transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${k.toFixed(3)})`, opacity: 1 }, { transform: 'none', opacity: 1 }], { duration: Math.max(420, Math.min(720, 380 + Math.hypot(dx, dy) * .45)), delay: 50, easing: 'cubic-bezier(.3,.9,.25,1)', fill: 'backwards' }); a.onfinish = end; a.oncancel = end; } catch (e) { end(); } }
/* ===== Hoja de detalle: crece desde la tarjeta ===== */
let SH = null;
function openSheet(from, build, crumb, opt = {}) {
  const own = SH && from && from.nodeType && SH.el.contains(from);
  /* Contenidos a un lado (acomodo.js): lo que se toca en el tablero cambia lo que está al lado; lo demás abre su propia ventana */
  if (SH && SH.dk && !own) { if (opt.dk) return dkSwap(build, crumb); closeSheet(); }
  if (!SH && opt.dk === 1 && dkPref === '1' && dkFit()) return dkOpen(from, [{ build, crumb }]);
  const phone = VW <= 640, fg = phone ? null : figSrc(from); stir(650);
  if (SH) { window.cvPark && cvPark(SH.body); SH.body.innerHTML = ''; SH.stack.push({ build, crumb }); drawSheet(); figGo(fg); return; }
  const scrim = h('<div class="scrim"></div>'), el = h('<div class="sheet" role="dialog" aria-modal="true"><div class="shw"><div class="bar0"><div class="crumb"></div><button class="ib" aria-label="Cerrar">✕</button>' + (opt.dk && dkFit() ? dkBtn(false) : '') + '</div><div class="in"></div></div></div>');
  const w = Math.min(opt.w || 880, VW - 32), hh = Math.min(VH * .9, opt.h || 760); Object.assign(el.style, { left: (VW - w) / 2 + 'px', top: (VH - hh) / 2 + 'px', width: w + 'px', height: hh + 'px' });
  document.body.append(scrim, el); requestAnimationFrame(() => scrim.style.opacity = 1);
  /* La hoja nace del elemento que se tocó: el marco crece desde su lugar y el contenido no se deforma (se compensa la escala por dentro y en las esquinas) */
  /* En teléfono la hoja sube desde abajo y no hace falta medir nada; en pantallas grandes nace del elemento tocado y sí se miden origen y destino */
  const a0 = from && !phone && from.isConnected ? from.getBoundingClientRect() : null, a = a0 && a0.width > 8 && a0.height > 8 && a0.bottom > 0 && a0.top < VH ? a0 : null, b = a ? el.getBoundingClientRect() : null, shw = $('.shw', el), R = a ? parseFloat(getComputedStyle(el).borderTopLeftRadius) || 22 : 22;
  SH = { el, scrim, body: $('.in', el), stack: opt.st || [{ build, crumb }], a, b, prevFocus: document.activeElement, k: {}, t1: performance.now() + 850 };
  el.style.transformOrigin = a ? '0 0' : '50% 55%';
  const cl = x => Math.max(0, Math.min(1, x)), ap = t => {
    if (phone) el.style.transform = `translateY(${(1 - t) * 100}%)`;
    else if (!a) { el.style.transform = `translateY(${(1 - t) * 28}px) scale(${.965 + .035 * t})`; el.style.opacity = cl(t * 1.7); }
    else { const sx = Math.max(.02, a.width / b.width + (1 - a.width / b.width) * t), sy = Math.max(.02, a.height / b.height + (1 - a.height / b.height) * t);
      el.style.transform = `translate(${(a.left - b.left) * (1 - t)}px,${(a.top - b.top) * (1 - t)}px) scale(${sx},${sy})`; shw.style.transform = `scale(${1 / sx},${1 / sy})`;
      el.style.borderRadius = `${(R / sx).toFixed(2)}px / ${(R / sy).toFixed(2)}px`; shw.style.opacity = cl((t - .1) / .45); el.style.opacity = cl(.5 + t * 3); } };
  const rest = () => { if (!SH || SH.el !== el) return; if (phone && !el.contains(document.activeElement)) setTimeout(() => { if (!SH || SH.el !== el || el.contains(document.activeElement)) return; el.tabIndex = -1; el.style.outline = 'none'; el.focus({ preventScroll: true }); }, 180); /* el foco obliga a revisar la página: va cuando la hoja ya se quedó quieta */ el.style.transform = ''; shw.style.transform = ''; el.style.borderRadius = ''; shw.style.opacity = ''; el.style.opacity = ''; }; /* la capa del contenido se conserva: soltarla al llegar obligaba a pintar la ficha entera otra vez, justo en el último cuadro del movimiento */
  SH.ap = ap; SH.shw = shw; if (a) shw.style.willChange = 'transform, opacity'; ap(0); if (phone && !RM) { SH.t = 0; sheetGo(SH, 1, rest); } else spring(SH.k, 1, ap, { from: 0, k: 200, c: 24, delay: 34, done: rest }); /* dos cuadros de espera: el contenido se pinta antes de que la hoja empiece a moverse */
  scrim.addEventListener('click', closeSheet); $('.ib', el).addEventListener('click', closeSheet); { const d = $('.dkb', el); d && d.addEventListener('click', () => dkFlip(true)); }
  /* En teléfono el primer cuadro solo carga con la hoja vacía; el contenido entra en el siguiente, y el foco cuando ya llegó arriba */
  if (phone && !RM) { drawSheet(1); return; } drawSheet(); figGo(fg); $('.ib', el).focus({ preventScroll: true });
}
function drawSheet(late) { untip(); const top = SH.stack[SH.stack.length - 1]; window.cvPark && (cvPark(SH.body), cvBack()); SH.body._st = null; if (SH.body.firstChild) { SH.body.innerHTML = ''; SH.body.scrollTop = 0; } SH.el.classList.remove('qpS');
  $('.crumb', SH.el).innerHTML = SH.stack.map((s, i) => i < SH.stack.length - 1 ? `<button data-i="${i}">${esc(s.crumb)}</button><span>›</span>` : `<span>${esc(s.crumb)}</span>`).join('');
  $$('.crumb button', SH.el).forEach(b => b.addEventListener('click', () => { SH.stack.length = +b.dataset.i + 1; drawSheet(); })); const s = SH, fill = () => { if (SH !== s || s.stack[s.stack.length - 1] !== top) return; top.build(s.body); sgDom(s.body); LK.k = top.build.pk || null; TCH ? saveSoon() : setTimeout(save, 700); }; late ? requestAnimationFrame(fill) : fill(); }
/* En teléfono la hoja la mueve el compositor (Web Animations con la curva del resorte ya calculada): aunque el hilo principal esté ocupado armando el contenido, sube y baja sin trabarse */
function sheetGo(s, to, done, v = 0) { const x0 = sheetAt(s), fr = [x0]; let x = x0, k = to ? 200 : 280, c = to ? 26 : 32; for (let i = 0; i < 90; i++) { for (let j = 0; j < 4; j++) { v += (-k * (x - to) - c * v) / 240; x += v / 240; } fr.push(x); if (Math.abs(x - to) < .0015 && Math.abs(v) < .02) break; } fr.push(to);
  s.mv && s.mv.cancel(); s.t = to; const a = s.mv = s.el.animate(fr.map(y => ({ transform: `translate3d(0,${((1 - y) * 100).toFixed(2)}%,0)` })), { duration: fr.length * 16.7, easing: 'linear', fill: 'both' });
  a.onfinish = () => { if (s.mv !== a) return; s.mv = null; s.ap(to); done && done(); a.cancel(); }; }
/* En dónde va la hoja (1 = arriba): si se está moviendo, se lee de la pantalla */
function sheetAt(s) { if (!s.mv) return s.t == null ? 1 : s.t; const m = new DOMMatrixReadOnly(getComputedStyle(s.el).transform); return 1 - m.m42 / (s.el.offsetHeight || 1); }
let shOff = null;
function closeSheet() { if (!SH) return; const s = SH; SH = null; stir(500); TCH && window.cvDrop && cvDrop(s.el); s.dk && dkMain(false); s.body._st = null; untip(); $$('.figf').forEach(x => x.remove()); s.scrim.style.opacity = 0; s.scrim.style.pointerEvents = s.el.style.pointerEvents = 'none'; if (s.a && s.shw) s.shw.style.willChange = 'transform, opacity'; 
  /* Lo pesado (guardar el reproductor, devolver el foco, desmontar la hoja) espera a que la hoja ya no se mueva, así el cierre no pierde cuadros */
  const off = () => { if (!shOff) return; shOff = null; window.cvPark && (cvPark(s.el), SH || cvBack(1)); s.el.remove(); s.scrim.remove(); }, bye = () => { s.el.style.visibility = s.scrim.style.visibility = 'hidden'; if (LK.k && !SH) { LK.k = null; save(); } if (!SH && s.prevFocus && s.prevFocus.isConnected && s.prevFocus.focus) s.prevFocus.focus({ preventScroll: true }); shOff && shOff(); shOff = off; setTimeout(() => shOff === off && off(), 160); }; if (VW <= 640 && !RM) sheetGo(s, 0, bye); else spring(s.k, 0, s.ap, { k: 280, c: 31, done: bye }); }

/* Tabla de publicaciones */
/* Miniatura de un renglón: el contenido real. YouTube, Instagram y las capturas de Stories dan su portada como imagen; la de TikTok, Facebook, X, Threads y LinkedIn sale de la hoja de portadas (portadas.js).
   De las que falten se monta su reproductor oficial en chico (lo hace fx.js, solo en computadora y solo en los renglones a la vista). Mientras llega, o si la red no contesta, queda el formato dibujado.
   Al pasar el cursor, la pieza se muestra en su marco de siempre (rowPv). */
const RTI = { v: '<path d="M9.5 7.5v9l7-4.5z"/>', c: '<rect x="5" y="7" width="10" height="12" rx="2"/><path d="M9 4.5h8a2 2 0 0 1 2 2V16"/>', s: '<circle cx="12" cy="12" r="7.5" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="3"/>', i: '<rect x="4.5" y="5.5" width="15" height="13" rx="2.5"/><path d="M5 16l4-4 3.5 3.5 2.5-2.5 4 4"/>', d: '<circle cx="12" cy="12" r="2.6"/>', t: '<path d="M6 8h12M6 12h12M6 16h7"/>' };
function rowThumb(o) { const em = embedOf(o), f = String(FM[o.f] || '').toLowerCase(), cp = (o.copy || '').trim();
  const ic = /video|reel|short|live|clip/.test(f) ? RTI.v : /carrus|álbum|album|galer/.test(f) ? RTI.c : /stor|histori/.test(f) ? RTI.s : /foto|imagen|post|gif|est[aá]tic/.test(f) ? RTI.i : /texto/.test(f) ? RTI.t : RTI.d, sv = `<svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>`, igc = em.ig && (em.src.match(/\/p\/([\w-]+)\//) || [])[1];
  if (igc) return `<span class="rth im"${em.rk ? ` data-rk="${em.rk}"` : ''} style="--pc:${PCOL[o.p]}">${sv}<img src="https://www.instagram.com/p/${igc}/media/?size=${pstHas(pstUrl(em)) ? 'l' : 'm'}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="thBad(this)"></span>`;
  if (em.thumb) return `<span class="rth im"${em.rk ? ` data-rk="${em.rk}"` : ''} style="--pc:${PCOL[o.p]}"><img src="${esc(em.thumb)}"${em.alt ? ` data-alt="${esc(em.alt)}"` : ''} alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onload="thOk(this)" onerror="thBad(this)">${sv}</span>`;
  if (cp && /^texto$/.test(f)) return `<span class="rth tx" style="--pc:${PCOL[o.p]}">${sv}</span>` /* un post de texto: a este tamaño su copy no se lee, así que va el dibujo de renglones; el texto completo sale al pasar el cursor y en la ficha */;
  if (covHas(em.ck)) return `<span class="rth im" style="--pc:${PCOL[o.p]}"><img data-cov="${em.ck}"${COVU.has(em.ck) ? ` src="${COVU.get(em.ck)}"` : ''} alt="" decoding="async">${sv}</span>`;
  return `<span class="rth" style="--pc:${PCOL[o.p]}"${em.src ? ` data-mini="${esc(em.src.replace('controls=1', 'controls=0'))}" data-mk="${em.cls === 'tk' ? 'tk' : /\/video\.php/.test(em.src) ? 'fv' : 'pc'}"${em.ck ? ` data-ck="${em.ck}"` : ''}` : ''}>${sv}</span>`; }
const ptRow = o => `<tr data-i="${o.i}"><td class="rtd"><div>${rowThumb(o)}<span>${pIc(o.p)}${PL[o.p]} · ${esc(FM[o.f])}${o.paid ? ' · pauta' : ''}</span></div></td><td data-l="Fecha">${o.d} · ${wkTxt(o.w)}</td><td data-l="Inter. básicas">${o.basic == null ? '—' : fmt(o.basic)}</td><td data-l="ER básico">${pct(o.er)}</td><td data-l="Alcance">${fmt(o.reach)}</td><td data-l="VTR">${pct(o.vtr)}</td><td data-l="Contra lo típico" class="${o.ix == null ? 'muted' : ''}">${o.ix == null ? 'sin base' : o.ix >= 10 ? 'más de 10×' : o.ix.toFixed(2) + '×'}</td></tr>`;
function postTable(list, lim = 60) { return `<div class="scroll"><table data-pt="${tbKeep(list)}" class="tbl cards${S.dense ? ' dense' : ''}"><thead><tr><th>Publicación</th><th>Fecha</th><th>Inter. básicas</th><th>ER básico</th><th>Alcance</th><th>VTR</th><th>Contra lo típico</th></tr></thead><tbody>${list.slice(0, lim).map(ptRow).join('')}</tbody></table></div>${list.length > lim ? `<div class="note">Se muestran ${lim} de ${fmt(list.length)}.</div>` : ''}`; }
const wireRow = tr => tr.addEventListener('click', () => openPost(P[+tr.dataset.i], tr));
function wireTable(root) { $$('tr[data-i]', root).forEach(wireRow); $$('table[data-pt]', root).forEach(tbRe); }

/* Ficha de la publicación: a la izquierda la pieza tal como se publicó; a la derecha, su veredicto, sus cifras, cómo viajó y sus decisiones creativas */
const xTxt = x => (x >= 10 ? Math.round(x) : x.toFixed(x >= 2 ? 1 : 2)) + '×';
function openPost(o, from) { const bld = body => { window.cvLend && cvLend(embedOf(o).src);
  const s = SEG[segKey(o)], inCmp = S.cmp.includes(o.i), other = S.cmp.find(i => i !== o.i), cp = cpOf(o), camp = DB.c[o.c] && DB.c[o.c] !== 'NA' ? DB.c[o.c] : 'Sin campaña', prod = DB.pr[o.pr] && DB.pr[o.pr] !== 'NA' ? DB.pr[o.pr] : '';
  const vd = (x, noun, val, typ, nm) => x == null ? '' : `<div class="fvg ${x >= 1 ? 'ok' : 'lo'}"><div class="fvq" data-x="${x}" data-n="${noun}"></div><small><b>${nm} de ${pct(val)}</b>Lo normal de ${PL[o.p]} · ${esc(FM[o.f])}${o.paid ? ' con pauta' : ''} es ${pct(typ)}${x > 4 ? '. La lectura llega al tope de la escala' : x < .25 ? '. La lectura queda en el inicio de la escala' : ''}</small></div>`;
  const kp = [isVid(o) ? [o.vtr >= META.vtr, `${o.vtr >= META.vtr ? 'Cumple' : 'Debajo de'} la meta de VTR de ${META.vtr}%`] : null, isFeed(o) ? [o.er >= META.er, `${o.er >= META.er ? 'Cumple' : 'Debajo de'} la meta de ER de ${META.er}%`] : null].filter(Boolean);
  const stats = [['Alcance', fmt(o.reach)], ['Interacciones básicas', fmt(o.basic)], ['ER básico', pct(o.er)], ['VTR', pct(o.vtr)], ['Duración', o.dur ? o.dur + ' s' : '—'], ['Nuevos seguidores', o.nf == null ? '—' : fmt(o.nf)], ...(o.imp != null ? [['Impresiones', fmt(o.imp)]] : []), ...(o.views != null ? [['Reproducciones', fmt(o.views)]] : []), ...(o.p === IG && o.erv != null ? [[term('ER con views'), pct(o.erv)]] : []), ...(o.p === IG && o.erl != null ? [[term('ER LAO'), pct(o.erl)]] : [])];
  body.innerHTML = `<div class="fic"><aside class="ficL">${cvHTML(o, PL[o.p], FM[o.f] + ' · ' + o.d)}
    <div class="ficA">${/^https:\/\//.test(o.link || '') ? `<a class="btn" href="${esc(o.link)}" target="_blank" rel="noopener noreferrer">Abrir publicación</a>` : ''}<button class="btn ghost" id="addCmp">${inCmp ? 'Quitar de la comparación' : other != null ? 'Comparar con la pieza elegida' : 'Elegir para comparar'}</button><button class="btn ghost" id="ficLk">Copiar liga</button><button class="btn ghost" id="ficFol">${typeof FOL !== 'undefined' && FOL === o ? 'Dejar de seguir' : 'Seguir en las gráficas'}</button></div></aside>
   <div class="ficR"><div><div class="eyebrow">${pIc(o.p)}${PL[o.p]} · ${esc(FM[o.f])} · ${o.paid ? 'con pauta' : 'orgánico'}</div><h2>${esc(camp)}${prod ? ' · ' + esc(prod) : ''}</h2><div class="note">${o.d} · ${wkTxt(o.w)}${DB.t[o.t] ? ' · ' + esc(DB.t[o.t]) : ''}</div></div></div></div>`;
  const R = $('.ficR', body), add = x => { if (x) R.insertAdjacentHTML('beforeend', x); };
  stage(body, [
    () => add(`<div class="ficV">${(vd(o.ix, 'interacción', o.er, s && s.mer, 'ER básico') + vd(o.vx, 'retención', o.vtr, s && s.mvtr, 'VTR')) || `<div class="na"><b>Sin base</b><span>para comparar</span><small>Su red y formato tienen menos de 8 publicaciones ${o.paid ? 'con pauta' : 'orgánicas'}.</small></div>`}</div>`),
    ...[0, 1].map(k => () => { const q = $$('.fvq', body)[k]; q && gaugeN(q, +q.dataset.x, { id: o.i + q.dataset.n, noun: q.dataset.n }); }),
    () => add((window.VISTO ? VISTO.ficha(o) : '') + (window.CONV ? CONV.ficha(o) : '') + (window.MENS ? MENS.ficha(o) : '')),
    () => add(`${kp.length ? `<div class="tags">${kp.map(k => `<span class="tag kp ${k[0] ? 'ok' : ''}">${k[0] ? '✓ ' : ''}${k[1]}</span>`).join('')}</div>` : ''}<div class="kv">${stats.map(x => `<div class="stat"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>`),
    () => add(`${distHTML(o)}`),
    () => add(`<div class="ficS"><div class="eyebrow">Decisiones creativas</div><div class="tags">${LABELS.map(L => { const k = DB.labs.indexOf(L.k), v = o.lab && o.lab[k]; return v ? `<span class="tag">${L.k}: ${esc(v)}</span>` : S.ej && !L.real && L.get(o) != null ? `<span class="tag">${L.k}: ${L.vals[L.get(o)]} (ejemplo)</span>` : `<span class="tag none">${L.k}: sin etiquetar</span>`; }).join('')}${o.inf ? '<span class="tag">Con influencer</span>' : ''}</div></div>${cp ? `<div class="ficS"><div class="eyebrow">Copy · lectura automática del texto</div><blockquote class="fcp">${esc(cp.raw)}</blockquote><div class="tags">${cpChips(cp)}</div></div>` : ''}`)]);
  /* ¿La idea o la pauta?: una publicación con pauta, contra otras que llegaron a una cantidad de gente parecida (pauta.js) */
  if (o.paid) setTimeout(() => restRun(() => { if (!body.isConnected || !R.isConnected) return; smxLoad([!window.EMAU && 'pauta.js'].filter(Boolean)).then(() => EMAU.pieza(o)).then(t => { if (!t || !R.isConnected) return; add(t); const b = R.lastElementChild; b.addEventListener('click', e => { const k = e.target.closest('[data-o]'); if (k) openPost(P[+k.dataset.o], k); }); }).catch(() => {}); }), 700);
  /* Lo que dijo la gente, entendido (conversa.js). Casi siempre ya llegó cuando se abre la ventana; si no, entra en su lugar en cuanto llega */
  R.addEventListener('click', e => { const b = e.target.closest('[data-co=todos]'); if (!b || b.disabled) return; b.disabled = true; CONV.escena(o, 0, closeSheet).catch(() => xpToast('No pude abrir los comentarios. Inténtalo otra vez.', 1)).finally(() => { b.disabled = false; }); });
  if (o.link && !(window.CONV && CONV.M)) convLd().then(() => { if (!R.isConnected || $('.coF', R)) return; const t = CONV.ficha(o), a = $('.viF', R) || $('.ficV', R); t && (a ? a.insertAdjacentHTML('afterend', t) : add(t)); }).catch(() => {});
  /* El porqué, escrito (mensaje.js): copy, comentarios y resultado en un párrafo para el reporte */
  R.addEventListener('click', e => { window.MENS && MENS.fichaClic(e, o); });
  if (o.link && !(window.MENS && MENS.M)) setTimeout(() => restRun(() => { if (!body.isConnected || !R.isConnected) return; msLd().then(() => { if (!R.isConnected || $('.msF', R)) return; const t = MENS.ficha(o), a = $('.coF', R) || $('.viF', R) || $('.ficV', R); t && (a ? a.insertAdjacentHTML('afterend', t) : add(t)); }).catch(() => {}); }), 500);
  /* Qué pasa en el contenido, escrito por quien lo vio (visto.js). Igual: si llega después, entra en su lugar */
  if (o.link && !(window.VISTO && VISTO.M)) viLd().then(() => { if (!R.isConnected || $('.viF', R)) return; const t = VISTO.ficha(o), a = $('.ficV', R); t && (a ? a.insertAdjacentHTML('afterend', t) : add(t)); }).catch(() => {});
  /* Qué dijo la gente: aparece solo si ya se guardaron comentarios de esta publicación (gente.js) */
  if (o.link && window.smxCov) setTimeout(() => restRun(() => { if (!body.isConnected || !R.isConnected) return; geIx().then(M => { const z = M.get(geKey(o.link)); if (!z || z[1] < 3 || !R.isConnected) return; const a = $('.ficA', body); if (!a || $('.ficG', a)) return; const b = h(`<button class="btn ficG">${typeof EMA_I === 'string' ? EMA_I : ''}<span>Qué dijo la gente</span></button>`); a.insertBefore(b, a.children[1] || null);
    b.addEventListener('click', () => { b.disabled = true; smxLoad([!window.EMAJ && 'piezas.js', !window.EMAY && 'campo.js', !window.EMAE && 'gente.js'].filter(Boolean)).then(() => EMAE.busca([], { p: { link: o.link, comments: z[0] } })).then(d => { b.disabled = false; if (d.say) return void ($('span', b).textContent = d.say); closeSheet(); EMAE.abre({ ...d, tit: `${PL[o.p]}, ${o.d}`, al: () => openPost(o) }); }).catch(() => { b.disabled = false; }); }); }).catch(() => {}); }), 420);
  /* EMA se acuerda: lo más parecido que ya se había publicado. Entra al final y cuando la ficha ya se quedó quieta */
  setTimeout(() => restRun(() => { if (!body.isConnected || !R.isConnected) return; smxLoad([!window.EMAC && 'contexto.js', !window.EMAR && 'memoria.js'].filter(Boolean)).then(() => { if (!R.isConnected) return; const t = EMAR.piece(o); if (!t) return; add(t); const b = R.lastElementChild; sgDom(b); b.addEventListener('click', e => { const k = e.target.closest('[data-o]'); if (k) openPost(P[+k.dataset.o], k); }); }).catch(() => {}); }), 900);
  $('#addCmp', body).addEventListener('click', () => { if (inCmp) { S.cmp.splice(S.cmp.indexOf(o.i), 1); cmpTray(); drawSheet(); return; } S.cmp = other != null ? [other, o.i] : [o.i]; cmpTray(); S.cmp.length === 2 ? openCompare() : closeSheet(); });
  $('#ficLk', body).addEventListener('click', e => copyLink({ k: pKey(o) }, e.currentTarget));
  $('#ficFol', body).addEventListener('click', () => { const on = FOL === o; folSet(on ? null : o); on ? drawSheet() : closeSheet(); });
}; bld.pk = pKey(o); openSheet(from, bld, PL[o.p] + ' · ' + o.d, { w: 1040, h: 820, dk: SH && SH.dk ? 1 : 0 }); }
/* De cuáles publicaciones hay comentarios de la gente: la lista se pide una vez, al abrir la primera ficha */
let cvLd = null; const convLd = () => cvLd || (cvLd = (window.CONV ? Promise.resolve() : smxLoad('conversa.js')).then(() => CONV.lee()).then(M => { if (!M) cvLd = null; return M; }, e => { cvLd = null; throw e; }));
let viP = null; const viLd = () => viP || (viP = (window.VISTO ? Promise.resolve() : smxLoad('visto.js')).then(() => window.VISTO ? VISTO.lee() : null).then(M => { if (!M) viP = null; return M; }, e => { viP = null; throw e; }));
let geM = null; const geKey = u => { const m = /\/(?:p|reels?|tv|video|photo|status|post|shorts)\/([^/?#]+)|[?&]v=([^&#]+)|youtu\.be\/([^/?#]+)/.exec(u || ''); return m ? m[1] || m[2] || m[3] : ''; };
const geIx = () => geM || (geM = smxCov('comIx').then(R => new Map((R || []).map(z => [geKey(z[0]), z.slice(1)])), () => { geM = null; return new Map(); }));
/* Bandeja de comparación: con una pieza elegida, queda a la vista hasta elegir la segunda */
function cmpTray() { let t = $('.ctray'); const n = S.cmp.length; if (n !== 1) { if (t) { t.classList.remove('in'); setTimeout(() => t.remove(), 260); } return; }
  const o = P[S.cmp[0]]; if (!t) { t = h('<div class="ctray" role="status"><span></span><button class="klk" data-a="v">Ver</button><button data-a="x" aria-label="Quitar de la comparación">✕</button></div>'); document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('in'));
    t.addEventListener('click', e => { const a = (e.target.closest('button') || {}).dataset; if (!a) return; if (a.a === 'x') { S.cmp = []; cmpTray(); } else openPost(P[S.cmp[0]], t); }); }
  $('span', t).innerHTML = `${pIc(o.p)}<b>${PL[o.p]} · ${esc(FM[o.f])} · ${o.d}</b> lista para comparar. Abre otra pieza para ponerlas lado a lado.`; }
/* Dos piezas lado a lado: cada renglón crece hacia la pieza que gana */
function openCompare() { cmpTray(); openSheet(null, body => { const [a, b] = S.cmp.map(i => P[i]); if (!a || !b) { body.innerHTML = '<div class="empty"><b>Elige dos publicaciones</b>Abre una publicación y usa «Elegir para comparar».</div>'; return; }
  const nm = o => `${PL[o.p]} · ${FM[o.f]} del ${o.d}`, rows = [['Alcance', o => o.reach, fmt], ['Interacciones básicas', o => o.basic, fmt], ['ER básico', o => o.er, pct], ['VTR', o => o.vtr, pct], ['ER básico contra lo normal', o => o.ix, v => xTxt(v)], ['Retención contra lo normal', o => o.vx, v => xTxt(v)], ['Compartidos', o => o.sh, fmt], ['Guardados', o => o.sv, fmt], ['Comentarios', o => o.cmt, fmt]].filter(r => r[1](a) != null && r[1](b) != null);
  const mix = a.paid !== b.paid, say = []; if (a.reach && b.reach && !mix) { const w = a.reach >= b.reach ? [a, b] : [b, a], k = w[0].reach / w[1].reach; say.push(k >= 1.15 ? `${nm(w[0])} llegó a ${xTxt(k)} más personas` : 'Las dos llegaron a un número parecido de personas'); }
  if (a.er != null && b.er != null) { const w = a.er >= b.er ? [a, b] : [b, a]; say.push(Math.abs(a.er - b.er) < .15 ? 'tuvieron casi la misma interacción' : `${say.length ? (w[0] === (a.reach >= b.reach ? a : b) ? 'y también' : 'pero') : ''} ${say.length ? 'tuvo más interacción ' + (w[0] === a ? 'la primera' : 'la segunda') : nm(w[0]) + ' tuvo más interacción'}: ER de ${pct(w[0].er)} contra ${pct(w[1].er)}`.trim()); }
  const dif = [['Red', o => PL[o.p]], ['Formato', o => FM[o.f]], ['Pauta', o => o.paid ? 'Con pauta' : 'Orgánico'], ['Campaña', o => DB.c[o.c] && DB.c[o.c] !== 'NA' ? DB.c[o.c] : null], ['Producto', o => DB.pr[o.pr] && DB.pr[o.pr] !== 'NA' ? DB.pr[o.pr] : null], ['Tipo de contenido', o => DB.t[o.t] || null], ['Duración', o => o.dur ? Math.round(o.dur) + ' s' : null], ['Día', o => o.wd != null ? ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][o.wd] : null],
    ...DB.labs.map((L, k) => [L, o => o.lab && o.lab[k] || null]), ...CPDEC.map(D => [D.n, o => { const c = cpOf(o); return c && c[D.k.slice(2)] != null ? D.say(c[D.k.slice(2)]) : null; }])].map(d => [d[0], d[1](a), d[1](b)]).filter(d => d[1] && d[2] && d[1] !== d[2]);
  body.innerHTML = `<div><div class="eyebrow">Dos piezas, lado a lado</div><h2>${say.length ? esc(say.join(say.length > 1 && !/^(y también|pero)/.test(say[1]) ? '; ' : ' ').replace(/^./, c => c.toUpperCase())) : 'Dos piezas, lado a lado'}</h2></div>
  <div class="cmp2">${[a, b].map((o, k) => `<div class="cmpc"><div class="cmpv">${cvHTML(o, PL[o.p], FM[o.f] + ' · ' + o.d)}</div><div><div class="eyebrow">${pIc(o.p)}${PL[o.p]} · ${esc(FM[o.f])} · ${o.d}${o.paid ? ' · con pauta' : ''}</div><b>${esc(DB.c[o.c] && DB.c[o.c] !== 'NA' ? DB.c[o.c] : 'Sin campaña')}</b><button class="klk" data-open="${o.i}">Ver su ficha</button></div></div>`).join('')}</div>
  <div class="cmpr">${rows.map(r => { const va = r[1](a), vb = r[1](b), mx = Math.max(va, vb) || 1, tie = va === vb; return `<div><b class="${!tie && va > vb ? 'w' : ''}">${r[2](va)}</b><div class="cmt l"><i class="${!tie && va > vb ? 'w' : ''}" style="width:${(va / mx * 100).toFixed(1)}%"></i></div><span>${r[0]}</span><div class="cmt"><i class="${!tie && vb > va ? 'w' : ''}" style="width:${(vb / mx * 100).toFixed(1)}%"></i></div><b class="${!tie && vb > va ? 'w' : ''}">${r[2](vb)}</b></div>`; }).join('')}</div>
  ${dif.length ? `<div class="ficS"><div class="eyebrow">En qué se distinguen · ${dif.length} ${dif.length === 1 ? 'diferencia' : 'diferencias'} entre las dos</div><div class="cmpd">${dif.map(d => `<div><b>${esc(d[1])}</b><span>${esc(d[0])}</span><b>${esc(d[2])}</b></div>`).join('')}</div></div>` : ''}
  <div class="note">${mix ? 'Una lleva pauta y la otra no: el alcance y las interacciones no son comparables entre ellas. ' : ''}Dos piezas no hacen una regla: para saber si una diferencia se repite, búscala en Creatividad.</div>
  <div><button class="btn ghost" id="cmpX">Limpiar la comparación</button></div>`;
  $$('[data-open]', body).forEach(x => x.addEventListener('click', () => openPost(P[+x.dataset.open], null))); $('#cmpX', body).addEventListener('click', () => { S.cmp = []; closeSheet(); });
}, 'Comparar dos piezas', { w: 980, h: 820 }); }

/* Carril de contexto bajo el eje de una gráfica de tiempo: hitos con su nombre donde cabe (dos renglones, primero los de más alcance) y semanas de pauta fuerte */
let CTXM = null;
const txtW = (t, font) => { const m = CTXM || (CTXM = document.createElement('canvas').getContext('2d')); m.font = font; return m.measureText(t).width; };
function ctxLay(cx, X, W, L) { const rows = [[], []], free = (r, a, b) => !rows[r].some(q => a < q[1] + 14 && b > q[0] - 14), put = [], max = Math.max(3, Math.floor((W - L) / 125));
  [...cx.ev].sort((a, b) => b.p - a.p).forEach(e => { const x = X(e.i), w = Math.ceil(txtW(e.t, '500 10.5px Montserrat')); let ok = 0;
    if (put.length >= max) return;
    for (let r = 0; r < 2 && !ok; r++) { const side = x + 10 + w <= W - 2 ? 1 : -1, a = side > 0 ? x - 5 : x - 10 - w, b = side > 0 ? x + 10 + w : x + 5; if (a >= L - 2 && free(r, a, b)) { rows[r].push([a, b]); put.push({ x, r, t: e.t, side }); ok = 1; } } });
  const nr = rows[1].length ? 2 : rows[0].length ? 1 : 0; return { put, nr, h: 12 + nr * 17 + (cx.pa.length ? 15 : 0) }; }
function ctxSvg(cx, lay, X, H, L, bw) { const y0 = H + 15, yp = y0 + lay.nr * 17 - (lay.nr ? 3 : 5), hw = Math.max(2.5, Math.min(bw * .34, 22));
  return (lay.nr ? `<text class="xl" x="${L - 8}" y="${y0 + 3.5}" text-anchor="end">Hitos</text>` : '') + lay.put.map(p => { const y = y0 + p.r * 17; return `<path class="xd${p.t ? '' : ' o'}" d="M${p.x.toFixed(1)} ${y - 4.5}l4.5 4.5-4.5 4.5-4.5-4.5z"/>` + (p.t ? `<text class="xt" x="${(p.x + p.side * 9).toFixed(1)}" y="${y + 3.6}" text-anchor="${p.side > 0 ? 'start' : 'end'}">${esc(p.t)}</text>` : ''); }).join('')
    + (cx.pa.length ? `<text class="xl" x="${L - 8}" y="${yp + 6}" text-anchor="end">Pauta</text>` + cx.pa.map(s => `<rect class="xp" x="${(X(s[0]) - hw).toFixed(1)}" width="${(X(s[1]) - X(s[0]) + hw * 2).toFixed(1)}" y="${yp}" height="5" rx="2.5"/>`).join('') : ''); }

/* ===== Gráfica que se transforma =====
   Al cambiar de periodo la gráfica de tiempo no se corta: si el periodo nuevo está dentro del anterior (año a mes, mes a semana) la gráfica se acerca hasta ese tramo;
   si lo contiene, se aleja; si es el periodo de junto, se desliza hacia ese lado. La gráfica anterior queda un instante encima como fantasma. Solo transform y opacity */
function wkMorph(el, g, A, B) { const nw = el.firstElementChild; if (!nw || !A.dom || !B.dom) return;
  const [a0, a1] = A.dom, [b0, b1] = B.dom, la = a1 - a0, lb = b1 - b0, ov = Math.max(0, Math.min(a1, b1) - Math.max(a0, b0)), zin = lb < la * .8 && ov >= lb * .5, zout = la < lb * .8 && ov >= la * .5, MINS = .1;
  let n0 = 'none', g1 = 'none';
  if (zin) { const x0 = A.L + (b0 - a0) / la * A.PW, x1 = A.L + (b1 - a0) / la * A.PW, c = (x0 + x1) / 2, s = Math.max(MINS, (x1 - x0) / B.PW), k = 1 / s;
    n0 = `translateX(${(c - s * B.PW / 2 - B.L).toFixed(1)}px) scaleX(${s.toFixed(4)})`; g1 = `translateX(${(B.L + B.PW / 2 - A.L - (c - A.L) * k).toFixed(1)}px) scaleX(${k.toFixed(3)})`; }
  else if (zout) { const y0 = B.L + (a0 - b0) / lb * B.PW, y1 = B.L + (a1 - b0) / lb * B.PW, c = (y0 + y1) / 2, s = Math.max(MINS, (y1 - y0) / A.PW), k = 1 / s;
    g1 = `translateX(${(c - s * A.PW / 2 - A.L).toFixed(1)}px) scaleX(${s.toFixed(4)})`; n0 = `translateX(${(A.L + A.PW / 2 - B.L - (c - B.L) * k).toFixed(1)}px) scaleX(${k.toFixed(3)})`; }
  else if (Math.abs(b0 - a0) > .5) { const d = b0 > a0 ? 1 : -1; n0 = `translateX(${d * 56}px)`; g1 = `translateX(${-d * 56}px)`; }
  g.classList.add('wkg'); g.setAttribute('aria-hidden', 'true'); g.style.top = (B.T0 - A.T0) + 'px'; g.style.transformOrigin = A.L + 'px 50%'; nw.style.transformOrigin = B.L + 'px 50%'; el.appendChild(g); el.classList.add('wkmo'); (zin || zout) && el.classList.add('wkz');
  const opt = { duration: 620, easing: 'cubic-bezier(.3,.85,.25,1)', fill: 'both' }, zoom = zin || zout; let done = 0;
  const end = () => { if (done++) return; g.remove(); el.classList.remove('wkmo', 'wkz'); nw.style.transformOrigin = ''; an && an.cancel(); el._g = null; };
  let an = null; try { g.animate([{ transform: 'none', opacity: 1 }, { opacity: 0, offset: zoom ? .55 : .8 }, { transform: g1, opacity: 0 }], opt);
    an = nw.animate([{ transform: n0, opacity: 0 }, { opacity: zoom ? .15 : 0, offset: .25 }, { transform: 'none', opacity: 1 }], opt); an.onfinish = end; an.oncancel = end; el._g = end; } catch (e) { end(); } }
/* Barras por semana con la línea del año anterior encima; al pasar el cursor, línea vertical y cifras de las dos series */
/* Ancho de un contenedor, recordado mientras la ventana no cambie de tamaño: medirlo a media actualización obliga a acomodar la página en ese momento */
const CWM = new Map();
function cwOf(el) { const k = el.id && el.id + '|' + RWV + '|' + S.space; if (k && CWM.has(k)) return CWM.get(k); const w = el.clientWidth; k && w && CWM.set(k, w); return w; }
function weekChart(el, cur, prev, o) {
  /* La escala es la del periodo que se está leyendo. Si el de comparación tuvo un pico muy por encima (más de 2.5 veces), no se le deja aplastar las barras:
     su línea sale por arriba y se escribe cuánto fue */
  const W = Math.max(320, cwOf(el) || 900), nts = W >= 680 ? [...(o.notes || [])].sort((a, b) => a.i - b.i) : [], L = 46, B = 24, Rp = o.meta != null ? 66 : 0, n = cur.length, bw = (W - L - Rp) / n, X = i => L + i * bw + bw / 2;
  nts.forEach((t, k) => { const x = X(t.i), nx = nts[k + 1], pv = nts[k - 1]; t.rt = x > W - 250 || (nx && X(nx.i) - x < 250 && x >= 250 + L) ? 1 : 0; if (pv && !pv.rt && x - X(pv.i) < 250 && x <= W - 250) t.rt = 0; t.row = 0; });
  /* Dos notas que caerían una sobre otra se acomodan en dos renglones: baja la que no cruza la línea punteada de la otra */
  for (let k = 1; k < nts.length; k++) { const a = nts[k - 1], b = nts[k], a0 = a.rt ? X(a.i) - 236 : X(a.i), b0 = b.rt ? X(b.i) - 236 : X(b.i); if (!a.row && a0 < b0 + 240 && b0 < a0 + 240) (a.rt && b.rt ? a : b).row = 1; }
  const NR = nts.some(t => t.row) ? 92 : 0, T0 = nts.length ? 106 + NR : 10, H = 220 + T0, cM = Math.max(0, ...cur.map(x => x || 0)), pM = Math.max(0, ...prev.map(x => x || 0)), far = !o.cap && cM > 0 && pM > cM * 2.5, mx = (o.cap ? Math.max(o.floor || 1, cM) : far ? Math.max(o.floor || 1, cM * 1.3, ...prev.map(x => x > cM * 1.6 ? 0 : x || 0)) : Math.max(o.floor || 1, cM, pM)) * 1.08, wB = Math.min(bw * .68, o.maxBar || 1e9), rb = Math.min(wB > 30 ? 8 : 4, bw * .2), PH = H - T0 - B, YF = f => T0 + PH * (1 - f), Y = v => YF(v / mx);
  const cx = o.ctx && (o.ctx.ev.length || o.ctx.pa.length) ? o.ctx : null, lay = cx ? ctxLay(cx, X, W, L) : null, HT = H + (lay ? lay.h : 0);
  const sh = o.sh || (v => v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + ' M' : v >= 1e3 ? (v < 1e4 ? (v / 1e3).toFixed(1).replace('.0', '') : Math.round(v / 1e3)) + ' mil' : String(Math.round(v))), ticks = [0, .5, 1].map(t => mx / 1.08 * t);
  /* El esqueleto se arma una sola vez por tamaño; después solo se mueven las marcas: al cambiar de indicador, periodo o filtro cada barra viaja de su altura anterior a la nueva */
  const sig = [W, n, T0, Rp, o.lsig || '', o.vals ? 1 : 0, wB.toFixed(1), cx ? cx.sig : '', nts.map(t => t.i + '|' + t.rt + t.row + '|' + t.t + '|' + t.s).join('~')].join('#'), fresh = el.dataset.sig !== sig;
  if (fresh) { el.dataset.sig = sig; const A = el._s, g = !RM && A && A.o.dom && o.dom && A.o.year === o.year && el.firstElementChild && el.firstElementChild.classList.contains('wkc') && el.clientWidth ? el.firstElementChild : null; g && g.remove(); el._g && el._g(); const B0 = { dom: o.dom, L, PW: W - L - Rp, T0 };
    el.innerHTML = `<div class="wkc"><svg viewBox="0 0 ${W} ${HT}" role="img"><defs><linearGradient id="wka${++WKU}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${T0}" y2="${H - B}"><stop class="la" offset="0"/><stop class="lm" offset=".35"/><stop class="lb" offset="1"/></linearGradient><linearGradient id="wkl${WKU}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${T0}" y2="${H - B}"><stop class="lc" offset="0"/><stop class="ld" offset=".34"/></linearGradient></defs>${ticks.map(t => `<line class="gl" x1="${L}" x2="${W - Rp}" y1="${Y(t)}" y2="${Y(t)}"/><text class="gt" x="${L - 8}" y="${Y(t) + 3.5}" text-anchor="end"></text>`).join('')}<path class="pa" fill="url(#wka${WKU})" opacity="0"/>
    ${cur.map((v, i) => `<rect class="wb" data-i="${i}" x="${(X(i) - wB / 2).toFixed(1)}" width="${wB.toFixed(1)}" y="${H - B}" height="0" rx="${rb}"/>`).join('')}
    ${o.meta != null ? `<line class="ml" x1="${L}" x2="${W - Rp + 4}"/><text class="mlt" x="${W}" text-anchor="end"></text>` : ''}<path class="pl" data-g="url(#wkl${WKU})" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>${o.vals ? cur.map((v, i) => `<text class="bv" data-i="${i}" x="${X(i)}" y="${H - B - 6}" text-anchor="middle"></text>`).join('') : ''}<line class="vl" y1="${T0}" y2="${H - B}"/><circle class="pd" r="4"/>
    ${cur.map((v, i) => { const t = o.lab ? o.lab(i) : (i === 0 || (i + 1) % (n > 30 ? 13 : 4) === 0) ? 'S' + (i + 1) : ''; return t ? `<text x="${X(i)}" y="${H - 6}" text-anchor="middle">${esc(t)}</text>` : ''; }).join('')}${nts.map(t => `<line class="nl" data-n="${t.i}" x1="${X(t.i)}" x2="${X(t.i)}" y1="${T0 - 18 - (t.row ? 0 : NR)}"/><circle class="nd" data-n="${t.i}" cx="${X(t.i)}" r="3.4"/>`).join('')}${lay ? ctxSvg(cx, lay, X, H, L, bw) : ''}<text class="plt" text-anchor="middle"></text><g class="plo"></g></svg>${nts.map(t => { const x = X(t.i) / W * 100; return `<div class="wn${t.rt ? ' r' : ''}" style="${t.rt ? `right:${(100 - x).toFixed(2)}%` : `left:${x.toFixed(2)}%`};top:${t.row ? NR : 0}px;height:${T0 - 18 - NR}px"><b>${esc(t.t)}</b><small>${esc(t.s)}</small></div>`; }).join('')}</div><div class="note wkn" hidden></div>${cx ? `<div class="note wkxn">${esc(cx.note)}</div>` : ''}`;
    const svg = $('svg', el), vl = $('.vl', el), pd = $('.pd', el), at = e => { const s = el._s, b = svg.getBoundingClientRect(); return [Math.floor(((e.clientX - b.left) / b.width * s.W - s.L) / s.bw), b]; };
    svg.addEventListener('pointermove', e => { const s = el._s, [j, b] = at(e), i = Math.max(0, Math.min(s.n - 1, j)), q = s.o; s.rs.forEach((x, k) => x.classList.toggle('hov', k === i)); q.hov && q.hov(i + 1); vl.setAttribute('x1', s.X(i)); vl.setAttribute('x2', s.X(i)); vl.style.opacity = 1;
      if (s.prev[i] != null) { pd.setAttribute('cx', s.X(i)); pd.setAttribute('cy', s.PY(i)); pd.style.opacity = 1; } else pd.style.opacity = 0;
      tip(`<b>${q.tipT ? esc(q.tipT(i)) : 'Semana ' + (i + 1)}</b><small>${q.names ? esc(q.names[0]) : q.year}: ${q.last && i >= q.last ? 'todavía no ocurre' : s.cur[i] == null ? 'sin dato' : q.fmt(s.cur[i]) + (q.cnt ? ' · ' + sg1(fmt(q.cnt[i]) + ' ' + q.unit) : '')}</small>${q.names && !q.names[1] ? '' : `<small>${q.names ? esc(q.names[1]) : q.year - 1}: ${s.prev[i] == null ? 'sin dato' : q.fmt(s.prev[i])}</small>`}${(q.ctx && q.ctx.tip[i] || []).map(t => `<small class="tcx">${esc(t)}</small>`).join('')}`, b.left + s.X(i) / s.W * b.width, b.top + s.Y(Math.min(s.mx, Math.max(s.cur[i] || 0, s.prev[i] || 0))) / s.H * b.height); });
    svg.addEventListener('pointerleave', () => { el._s.o.hov && el._s.o.hov(0); untip(); vl.style.opacity = 0; pd.style.opacity = 0; el._s.rs.forEach(x => x.classList.remove('hov')); });
    svg.addEventListener('click', e => { const s = el._s, i = at(e)[0]; i >= 0 && i < s.n && s.o.pick && s.o.pick(i + 1); });
    o.span && brush(svg, { at: e => Math.max(0, Math.min((el._s.o.last || el._s.n) - 1, at(e)[0])), x: i => { const s = el._s; return [s.L + i * s.bw, s.L + (i + 1) * s.bw]; }, y: () => [el._s.T0 - 6, H - B], tip: (a, b) => el._s.o.span.tip(a, b), done: (a, b) => el._s.o.span.done(a, b) });
    g && wkMorph(el, g, { dom: A.o.dom, L: A.L, PW: A.PW, T0: A.T0 }, B0); }
  const svg = $('svg', el), rs = $$('.wb', svg), bvs = $$('.bv', svg), pl = $('.pl', svg), pa = $('.pa', svg), nl = {}, nd = {}, up = o.vals ? 32 : 12; $$('.nl', svg).forEach(x => nl[x.dataset.n] = x); $$('.nd', svg).forEach(x => nd[x.dataset.n] = x);
  el._s = { cur, prev, o, mx, n, W, H: HT, L, bw, X, Y, rs, PW: W - L - Rp, T0, H0: H - B }; svg.setAttribute('aria-label', o.aria); $$('.gt', svg).forEach((t, k) => t.textContent = sh(ticks[k]));
  rs.forEach((rc, i) => { const v = cur[i]; if (bvs[i]) bvs[i].textContent = v == null || (!v && !(o.cnt && o.cnt[i])) ? '' : !o.sh && v < 1e4 ? fmt(v) : sh(v); rc.setAttribute('class', 'wb' + (o.meta != null ? (v != null && v >= o.meta ? ' ok' : ' lo') + (i + 1 >= o.r[0] && i + 1 <= o.r[1] ? '' : ' out') : i + 1 >= o.r[0] && i + 1 <= o.r[1] ? ' in' : ''));
    spring(kobj('wkb' + i), Math.min(1, (v || 0) / mx), f => { const y = YF(Math.max(0, f)); rc.setAttribute('y', y.toFixed(1)); rc.setAttribute('height', Math.max(0, H - B - y).toFixed(1)); /* una barra muy baja no puede llevar la esquina de una alta: se vería como mancha */ if (H - B - y < 2 * rb || rc._lo) { rc._lo = H - B - y < 2 * rb; rc.setAttribute('rx', Math.min(rb, Math.max(0, H - B - y) / 2).toFixed(1)); } if (bvs[i]) bvs[i].setAttribute('y', (y - 7).toFixed(1)); if (nl[i]) { nl[i].setAttribute('y2', Math.max(T0 - up, y - up).toFixed(1)); nd[i].setAttribute('cy', Math.max(T0 - up + 4, y - up + 4).toFixed(1)); } }, { from: 0, delay: T.chart + i * 8 }); });
  if (o.meta != null) { const ml = $('.ml', svg), mt = $('.mlt', svg); mt.textContent = 'Meta ' + o.meta + '%'; spring(kobj('wkm'), Math.min(1, o.meta / mx), f => { const y = YF(f).toFixed(1); ml.setAttribute('y1', y); ml.setAttribute('y2', y); mt.setAttribute('y', (+y + 3.5).toFixed(1)); }); }
  /* La línea del año anterior también se transforma: cada punto viaja a su nueva altura */
  const isOut = v => v != null && v > mx, outs = prev.map((v, i) => isOut(v) ? i : -1).filter(i => i >= 0), pf = prev.map(v => v == null ? null : isOut(v) ? 1.5 : v / mx), xy = a => a.map((f, i) => f == null ? null : [X(i), YF(f)]), draw = a => { const p = xy(a); pl.setAttribute('d', curve(p)); pa.setAttribute('d', curve(p, H - B)); }, from = el._pf && el._pf.length === n ? el._pf : null, kl = kobj('wkl');
  SP.delete(kl); REST.delete(kl); el._s.PY = i => YF(Math.min(1, pf[i])); svg.classList.toggle('far', !!outs.length); pl.style.stroke = outs.length ? pl.dataset.g : '';
  if (!from) { el._pf = pf; draw(pf); spring(kl, 0, v => { pl.setAttribute('stroke-dashoffset', Math.max(0, v)); pa.setAttribute('opacity', Math.max(0, Math.min(1, 1 - v)).toFixed(3)); }, { from: 1, delay: T.chart + 200 }); }
  else { pl.setAttribute('stroke-dashoffset', 0); spring(kl, 1, t => { const a = pf.map((v, i) => v == null ? null : from[i] == null ? v : from[i] + (v - from[i]) * t); el._pf = a; draw(a); }, { from: 0, k: 150, c: 22 }); pa.setAttribute('opacity', 1); draw(from.map((f, i) => pf[i] == null ? null : f == null ? pf[i] : f)); }
  /* Lo que se sale de la escala se escribe junto a su punto, del más alto al más bajo mientras quepan */
  const say = o.names ? o.names[1] : String(o.year - 1), box = [], told = [...outs].sort((p, q) => prev[q] - prev[p]).filter(i => { const w = txtW(`${say}: ${o.fmt(prev[i])}`, '600 11px Montserrat') / 2 + 6, g = nts.find(t => Math.abs(X(t.i) - X(i)) < w + 4), x0 = !g ? X(i) : X(g.i) + (X(g.i) < L + 2 * w + 4 || (X(i) >= X(g.i) && X(g.i) < W - Rp - 2 * w - 4) ? w + 4 : -w - 4), x = Math.max(L + w, Math.min(W - Rp - w, x0)); if (box.length > 2 || box.some(q => Math.abs(q[0] - x) < q[1] + w + 4)) return false; box.push([x, w]); return true; });
  $('.plo', svg).innerHTML = told.map((i, k) => `<text class="plt" x="${box[k][0].toFixed(1)}" y="${(T0 - 3).toFixed(1)}" text-anchor="middle">${esc(say)}: <tspan class="pln">${esc(o.fmt(prev[i]))}</tspan></text>`).join('');
  /* La línea lleva su nombre encima, donde no pisa barras, notas ni la meta: así no hace falta leyenda */
  { const lt = $('.plt', svg), nm = o.names ? o.names[1] : String(o.year - 1); let best = -1;
    if (!told.length && nm && prev.some(v => v != null)) { const w = txtW(nm, '600 11px Montserrat') / 2 + 5, cf = cur.map(v => Math.min(1, (v || 0) / mx)), ym = o.meta != null ? YF(Math.min(1, o.meta / mx)) : -99;
      pf.forEach((f, i) => { if (f == null) return; const x = X(i), y = YF(f) - 9; if (x - w < L || x + w > W - Rp || y - 12 < T0 - 2 || Math.abs(ym - (y - 4)) < 10) return; if (nts.some(t => Math.abs(X(t.i) - x) < w + 6)) return;
        for (let k = 0; k < n; k++) { const dx = Math.abs(X(k) - x); if (dx < w + wB / 2 && YF(cf[k]) - (o.vals ? 22 : 4) < y + 3) return; if (k !== i && pf[k] != null && dx < w + 2 && YF(pf[k]) < y + 4) return; }
        if (best < 0 || f > pf[best]) best = i; }); }
    lt.textContent = best < 0 ? '' : nm; lt.style.opacity = best < 0 ? 0 : 1; if (best >= 0) lt.style.transform = `translate(${X(best).toFixed(1)}px,${(YF(pf[best]) - 9).toFixed(1)}px)`; }
  const nt = $('.wkn', el), out = outs.length > told.length; nt.hidden = !out; if (out) nt.textContent = o.outTxt || 'Otros puntos de la línea también rebasan la escala.' + (TCH ? '' : ' Pasa el cursor para ver su valor.');
}
