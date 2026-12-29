/* ===== Piezas de gráfica ===== */
const KO = new Map(); const kobj = id => { let o = KO.get(id); if (!o) { o = {}; KO.set(id, o); } return o; };
const RW = 14, ST = 11;

/* Gráfica de puntos por semana: una columna por semana, la meta dibujada, el periodo elegido en acento. */
/* Cuando el año lleva menos de 26 semanas y existe el anterior, la gráfica arranca en sus últimas semanas para no verse vacía */
const DOTW0 = LAST >= 40 || MINW >= 1 ? 1 : Math.max(MINW, LAST - 39);
function dotChart(el, wk, o) {
  const W0 = DOTW0, NW = Math.max(LAST - W0 + 1, W0 < 1 ? 40 : 26), W = NW * ST, H = RW * ST, sig = o.sig;
  if (el.dataset.sig !== sig) {
    el.dataset.sig = sig; let s = `<svg viewBox="0 0 ${W} ${H + 2}" role="img" aria-label="${esc(o.aria)}"><line x1="0" x2="${W}" y1="${H - o.meta / o.max * H}" y2="${H - o.meta / o.max * H}" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="2 4"/>`;
    if (W0 < 1) s += `<line x1="${(1 - W0) * ST - .5}" x2="${(1 - W0) * ST - .5}" y1="0" y2="${H}" stroke="var(--dim)" stroke-width="1"/>`;
    for (let w = W0; w <= LAST; w++) { const d = wk[w], n = d && d.v != null ? Math.max(1, Math.min(RW, Math.round(d.v / o.max * RW))) : 0; s += `<g class="col${d && d.n < 3 ? ' thin' : ''}${w < 1 ? ' py' : ''}" data-w="${w}">`;
      for (let r = 0; r < n; r++) s += `<circle class="dot" cx="${(w - W0) * ST + 5.5}" cy="${H - r * ST - 5.5}" r="3.7" style="transition-delay:${(w - W0 + 1) * 8 + r * 10}ms"/>`;
      if (!n) s += `<circle cx="${(w - W0) * ST + 5.5}" cy="${H - 5.5}" r="1.2" fill="var(--dim)"/>`; s += '</g>'; }
    el.innerHTML = s + '</svg><div class="wax">' + (W0 < 1 ? `<span>S${W0 + PREVLAST} · ${YEAR - 1}</span><span>S${LAST} · ${YEAR}</span>` : (LAST >= 40 ? [1, 13, 26, 39, LAST] : [1, Math.ceil(NW / 2), NW]).map(w => '<span>S' + w + '</span>').join('')) + '</div><div class="legend"><span><i class="dash"></i>Meta ' + o.meta + '%</span><span><i style="background:var(--accent);border-radius:50%"></i>Periodo elegido</span><span><i style="background:var(--dim);border-radius:50%"></i>Resto del año</span>' + (W0 < 1 ? `<span><i style="background:var(--dim);border-radius:50%;opacity:.45"></i>Últimas semanas de ${YEAR - 1}</span>` : '') + '<span>Cada punto = ' + (o.max / RW) + (o.max / RW === 1 ? ' punto porcentual' : ' puntos porcentuales') + '</span></div>'; const svg = el.firstChild;
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.dot', svg).forEach(d => d.classList.add('v'))));
    const at = e => { const r = svg.getBoundingClientRect(); return Math.max(W0, Math.min(LAST, Math.floor((e.clientX - r.left) / r.width * NW) + W0)); };
    const show = e => { const w = at(e), d = el._wk[w]; const r = svg.getBoundingClientRect(); $$('.col', svg).forEach(c => c.style.opacity = +c.dataset.w === w ? 1 : .45);
      tip(`<b>${wkTxt(w)} · ${d && d.v != null ? pct(d.v) : 'sin dato'}</b><small>${d ? d.n : 0} ${o.unit}${d && d.n < 3 && d.n ? ' · muestra chica' : ''}</small>`, r.left + (w - W0 + .5) / NW * r.width, r.top + 10); };
    svg.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) show(e); });
    svg.addEventListener('pointerdown', show);
    svg.addEventListener('pointerleave', () => { untip(); $$('.col', svg).forEach(c => c.style.opacity = ''); });
    svg.addEventListener('click', e => { const w = at(e); w >= 1 && o.pick(w); });
  }
  el._wk = wk; const r = range(); $$('.col', el).forEach(c => c.classList.toggle('on', +c.dataset.w >= r[0] && +c.dataset.w <= r[1]));
}
/* Anillo de avance */
function ring(el, frac, id) { if (!el.firstChild) el.innerHTML = `<svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="15" fill="none" stroke="var(--soft)" stroke-width="5"/><circle class="rg" cx="19" cy="19" r="15" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 95" transform="rotate(-90 19 19)"/></svg>`;
  const c = $('.rg', el); spring(kobj(id), frac || 0, v => c.setAttribute('stroke-dasharray', `${Math.max(0, v) * 94.2} 95`), { from: 0, delay: T.chart }); }
/* Barras: una fila por categoría, columnas alineadas, una sola línea de meta que cruza todas, y el estado escrito */
function bars(el, items, o) {
  const big = items.filter(i => i.n >= MINN), few = items.filter(i => i.n < MINN), mp = o.meta ? o.meta / o.max * 100 : 0;
  el.classList.toggle('has', items.some(i => i.sel)); el.classList.toggle('nometa', !o.meta);
  const row = i => { const d = o.meta && i.v != null ? i.v - o.meta : null, weak = i.n < MINN;
    return `<div class="bar${i.sel ? ' sel' : ''}${weak ? ' weak' : ''}" data-key="${esc(i.key)}" tabindex="0" role="button" aria-label="${esc(i.label)}: ${i.v == null ? 'sin dato' : o.fmt(i.v)}, ${i.n} ${o.unit || 'posts'}">
    <div class="bl"><span>${i.color ? `<i class="pdot" style="background:${i.color}"></i>` : ''}${esc(i.label)}</span><small>${fmt(i.n)} ${o.unit || 'posts'}</small></div>
    <div class="track"><span class="fill${o.meta && i.v < o.meta ? ' under' : ''}${i.v > o.max ? ' brk' : ''}"></span>${o.meta ? `<span class="meta" style="left:${mp}%"></span>` : ''}</div>
    <b>${i.v == null ? '—' : o.fmt(i.v)}</b>
    ${o.meta ? `<span class="bs ${weak ? '' : d >= 0 ? 'ok' : 'no'}">${weak ? 'Pocos datos' : d >= 0 ? `✓ ${d.toFixed(1)} pts arriba` : `${Math.abs(d).toFixed(1)} pts abajo`}${!weak && i.prev != null ? `<small>${i.v - i.prev >= 0 ? '▲' : '▼'} ${Math.abs(i.v - i.prev).toFixed(1)} vs anterior</small>` : ''}</span>` : ''}</div>`; };
  el.innerHTML = !items.length ? '<div class="empty"><b>Sin publicaciones</b>No hay datos con estos filtros en el periodo.</div>' :
    (o.meta ? `<div class="bar bhd" aria-hidden="true"><span></span><div class="track0"><em style="left:${mp}%">Meta ${o.fmt(o.meta).replace(/\.0+%/, '%')}</em></div><span></span><span></span></div>` : '') + big.map(row).join('') + (few.length ? `<div class="bsep">Con menos de ${MINN} ${o.unit || 'posts'}: todavía no se pueden leer</div>` + few.map(row).join('') : '');
  const all = big.concat(few); $$('.bar:not(.bhd)', el).forEach((b, k) => { const i = all[k], f = $('.fill', b); spring(kobj(o.id + i.key), Math.min(100, (i.v || 0) / o.max * 100), v => f.style.width = Math.max(0, v) + '%', { from: 0, delay: T.chart + k * 60, kind: 'elastico', k: 130, c: 19 });
    const go = () => o.pick && o.pick(i, b); b.addEventListener('click', go); b.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); });
}
/* Mini tendencia */
function spark(vals, r) { const v = vals.map(x => x ?? null), ok = v.filter(x => x != null); if (ok.length < 2) return '<span class="unit">sin datos</span>'; const mx = Math.max(...ok), mn = Math.min(...ok), W = 120, H = 26, X = i => i / (v.length - 1) * W, Y = x => H - 3 - (x - mn) / (mx - mn || 1) * (H - 6);
  let d = '', pen = 0; v.forEach((x, i) => { if (x == null) { pen = 0; return; } d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(x).toFixed(1); pen = 1; });
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true" style="display:inline-block"><rect x="${X(r[0] - 1)}" width="${Math.max(3, X(r[1] - 1) - X(r[0] - 1))}" height="${H}" fill="var(--accent-soft)" rx="3"/><path d="${d}" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-linejoin="round"/></svg>`; }
/* Cada grano es una publicación: se apilan sobre su valor y caen de izquierda a derecha; en acento, las que llegan a la meta */
function grains(el, posts, get, o) {
  const W = Math.max(300, el.clientWidth || 900), small = W < 520, L = 12, B = 46, mx = o.max, X = v => L + Math.min(1, Math.max(0, v) / mx) * (W - 2 * L), dens = posts.length / W, bw = dens < .12 ? (small ? 9 : 12) : dens < .45 ? (small ? 7 : 9) : small ? 6 : 7, bins = {}, at = {}; let top = 1;
  const vals = posts.map(get), pts = posts.map((p, k) => { const b = Math.round(X(vals[k]) / bw), n = bins[b] = (bins[b] || 0) + 1; if (n > top) top = n; return { p, b, n, v: vals[k] }; });
  const ref = Math.max(4, Math.ceil(quant(Object.values(bins), .92) * 1.2)), H = Math.round(Math.max(small ? 150 : 170, Math.min(small ? 210 : 250, Math.min(top, ref) * bw + B + 40))), pitch = Math.min(bw, (H - B - 36) / Math.min(top, ref)), cap = Math.floor((H - B - 30) / pitch), rr = Math.max(1, Math.min(bw * .41, pitch * .43)), f0 = v => o.fmt(v).replace(/\.0+%/, '%'), xm = X(o.meta), q1 = quant(vals, .25), q3 = quant(vals, .75), sig = o.sig + '|' + W + '|' + posts.length, fresh = el.dataset.sig !== sig; el.dataset.sig = sig;
  const ov = []; Object.keys(bins).map(Number).sort((a, b) => a - b).forEach(b => { if (bins[b] <= cap) return; const z = ov[ov.length - 1]; z && b - z.e <= 4 ? (z.k += bins[b] - cap, z.e = b) : ov.push({ b, e: b, k: bins[b] - cap }); });
  pts.forEach(d => { d.x = d.b * bw; d.y = H - B - (d.n - .5) * pitch; at[d.b + '|' + d.n] = d; });
  el.innerHTML = `<svg class="grn${fresh ? '' : ' v'}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria)}"><rect class="gz" x="${xm}" y="4" width="${Math.max(0, W - L - xm)}" height="${H - B - 4}" rx="8"/>
    <line x1="${L}" x2="${W - L}" y1="${H - B}" y2="${H - B}" stroke="var(--line)"/>${[0, .25, .5, .75, 1].map(t => `<text x="${L + t * (W - 2 * L)}" y="${H - B + 14}" text-anchor="${t === 0 ? 'start' : t === 1 ? 'end' : 'middle'}">${f0(mx * t)}${t === 1 ? ' o más' : ''}</text>`).join('')}
    ${pts.filter(d => d.n <= cap).map(d => `<circle class="g${d.v >= o.meta ? ' ok' : ''}" cx="${d.x}" cy="${d.y.toFixed(1)}" r="${rr.toFixed(2)}" style="--d:${Math.round(d.x / W * 650 + d.n * 5)}ms"/>`).join('')}
    ${ov.map(x => `<text class="gt" x="${Math.max(L + 12, x.b * bw)}" y="${H - B - cap * pitch - 5}" text-anchor="middle">+${x.k}</text>`).join('')}<line class="gm" x1="${xm}" x2="${xm}" y1="0" y2="${H - B}"/><text class="gt" x="${xm + 6}" y="13">Meta ${f0(o.meta)} · de aquí a la derecha la cumplen</text>
    ${q1 != null && posts.length >= MINN ? `<path class="gq" d="M${X(q1)} ${H - 22}v5H${X(q3)}v-5"/><text x="${(X(q1) + X(q3)) / 2}" y="${H - 3}" text-anchor="middle">La mitad de ${o.unit} queda entre ${o.fmt(q1)} y ${o.fmt(q3)}</text>` : ''}<circle class="gh" r="${rr + 2.5}"/></svg>`;
  const svg = el.firstChild, gh = $('.gh', svg); if (fresh) requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.add('v')));
  const hit = e => { const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H, bi = Math.round(x / bw), n = Math.max(1, Math.round((H - B - y) / pitch + .5)); return at[bi + '|' + Math.min(n, cap)] || (y < H - B ? at[bi + '|' + Math.min(bins[bi], cap)] : null); };
  const mv = e => { const d = hit(e); if (!d) { untip(); gh.style.opacity = 0; return; } gh.setAttribute('cx', d.x); gh.setAttribute('cy', d.y); gh.style.opacity = 1; const b = svg.getBoundingClientRect();
    tip(`<b>${o.fmt2(d.v)} · ${PL[d.p.p]} · ${esc(FM[d.p.f])}</b><small>${d.p.d}${DB.c[d.p.c] && DB.c[d.p.c] !== 'NA' ? ' · ' + esc(DB.c[d.p.c]) : ''}</small><small>${d.v >= o.meta ? 'Llega a la meta' : 'Debajo de la meta'} · toca para abrirla</small>`, b.left + d.x / W * b.width, b.top + d.y / H * b.height); };
  svg.addEventListener('pointermove', mv); svg.addEventListener('pointerdown', mv); svg.addEventListener('pointerleave', () => { untip(); gh.style.opacity = 0; }); svg.addEventListener('click', e => { const d = hit(e); if (d) { untip(); openPost(d.p, el); } });
}
/* Mini tendencia para una fila de lista, con el último punto marcado */
function sparkS(vals, w = 64, hh = 20) { const v = vals.filter(x => x != null); if (v.length < 2) return '<span></span>'; const mx = Math.max(...v), mn = Math.min(...v), X = i => 2 + i / (v.length - 1) * (w - 5), Y = x => hh - 3 - (x - mn) / (mx - mn || 1) * (hh - 6);
  return `<svg class="sps" width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}" aria-hidden="true"><path d="${v.map((x, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(x).toFixed(1)).join('')}"/><circle cx="${X(v.length - 1).toFixed(1)}" cy="${Y(v[v.length - 1]).toFixed(1)}" r="2.2"/></svg>`; }
/* Barritas por semana del año para una fila: cuándo hubo actividad; en acento, el periodo elegido */
function miniBars(arr, r) { const n = arr.length, mx = Math.max(1, ...arr); return `<svg class="mbs" viewBox="0 0 ${n * 3} 18" preserveAspectRatio="none" aria-hidden="true">${arr.map((v, i) => v ? `<rect class="${i + 1 >= r[0] && i + 1 <= r[1] ? 'in' : ''}" x="${i * 3}" y="${(18 - Math.max(2, v / mx * 18)).toFixed(1)}" width="2" height="${Math.max(2, v / mx * 18).toFixed(1)}"/>` : `<rect class="z" x="${i * 3}" y="17" width="2" height="1"/>`).join('')}</svg>`; }

/* ===== Hoja de detalle: crece desde la tarjeta ===== */
let SH = null;
function openSheet(from, build, crumb) {
  if (SH) { SH.body.innerHTML = ''; SH.stack.push({ build, crumb }); drawSheet(); return; }
  const scrim = h('<div class="scrim"></div>'), el = h('<div class="sheet" role="dialog" aria-modal="true"><div class="bar0"><div class="crumb"></div><button class="ib" aria-label="Cerrar">✕</button></div><div class="in"></div></div>');
  const w = Math.min(880, innerWidth - 32), hh = Math.min(innerHeight * .88, 760); Object.assign(el.style, { left: (innerWidth - w) / 2 + 'px', top: (innerHeight - hh) / 2 + 'px', width: w + 'px', height: hh + 'px' });
  document.body.append(scrim, el); requestAnimationFrame(() => scrim.style.opacity = 1);
  const phone = innerWidth <= 640, a = from && !phone ? from.getBoundingClientRect() : null, b = el.getBoundingClientRect();
  SH = { el, scrim, body: $('.in', el), stack: [{ build, crumb }], a, b, prevFocus: document.activeElement, k: {} };
  const ap = t => { if (phone || !a) el.style.transform = `translateY(${(1 - t) * 100}%)`; else { const sx = a.width / b.width + (1 - a.width / b.width) * t, sy = a.height / b.height + (1 - a.height / b.height) * t; el.style.transformOrigin = '0 0'; el.style.transform = `translate(${(a.left - b.left) * (1 - t)}px,${(a.top - b.top) * (1 - t)}px) scale(${sx},${sy})`; el.style.opacity = Math.min(1, .3 + t * 2); } };
  SH.ap = ap; ap(0); spring(SH.k, 1, ap, { from: 0, k: 190, c: 23 });
  scrim.addEventListener('click', closeSheet); $('.ib', el).addEventListener('click', closeSheet); drawSheet(); $('.ib', el).focus();
}
function drawSheet() { untip(); const top = SH.stack[SH.stack.length - 1]; SH.body.innerHTML = ''; SH.body.scrollTop = 0;
  $('.crumb', SH.el).innerHTML = SH.stack.map((s, i) => i < SH.stack.length - 1 ? `<button data-i="${i}">${esc(s.crumb)}</button><span>›</span>` : `<span>${esc(s.crumb)}</span>`).join('');
  $$('.crumb button', SH.el).forEach(b => b.addEventListener('click', () => { SH.stack.length = +b.dataset.i + 1; drawSheet(); })); top.build(SH.body); }
function closeSheet() { if (!SH) return; const s = SH; SH = null; untip(); s.scrim.style.opacity = 0; spring(s.k, 0, s.ap, { k: 260, c: 30, done: () => { s.el.remove(); s.scrim.remove(); } }); s.prevFocus && s.prevFocus.focus && s.prevFocus.focus(); }

/* Tabla de publicaciones */
function postTable(list, lim = 60) { return `<div class="scroll"><table class="tbl cards${S.dense ? ' dense' : ''}"><thead><tr><th>Publicación</th><th>Fecha</th><th>Alcance</th><th>ER básico</th><th>VTR</th><th>Contra lo típico</th></tr></thead><tbody>${list.slice(0, lim).map(o => `<tr data-i="${o.i}"><td><i class="pdot" style="background:${PCOL[o.p]}"></i>${PL[o.p]} · ${esc(FM[o.f])}${o.paid ? ' · pauta' : ''}</td><td data-l="Fecha">${o.d} · ${wkTxt(o.w)}</td><td data-l="Alcance">${fmt(o.reach)}</td><td data-l="ER básico">${pct(o.er)}</td><td data-l="VTR">${pct(o.vtr)}</td><td data-l="Contra lo típico" class="${o.ix == null ? 'muted' : ''}">${o.ix == null ? 'sin base' : o.ix.toFixed(2) + '×'}</td></tr>`).join('')}</tbody></table></div>${list.length > lim ? `<div class="note">Se muestran ${lim} de ${fmt(list.length)}.</div>` : ''}`; }
function wireTable(root) { $$('tr[data-i]', root).forEach(tr => tr.addEventListener('click', () => openPost(P[+tr.dataset.i], tr))); }

/* Ficha de la publicación */
function openPost(o, from) { openSheet(from, body => {
  const s = SEG[o.p + '|' + o.f], inCmp = S.cmp.includes(o.i);
  body.innerHTML = `<div style="display:flex;gap:14px;align-items:center"><div class="thumb2" style="--pc:${PCOL[o.p]};width:64px;height:64px">${FM[o.f].slice(0, 2).toUpperCase()}</div><div><div class="eyebrow">${PL[o.p]} · ${FM[o.f]} · ${o.paid ? 'Con pauta' : 'Orgánico'}</div><h2>${esc(DB.c[o.c] || 'Sin campaña')}${DB.pr[o.pr] && DB.pr[o.pr] !== 'NA' ? ' · ' + esc(DB.pr[o.pr]) : ''}</h2><div class="note">${o.d} · ${wkTxt(o.w)} · ${esc(DB.t[o.t] || '')}</div></div></div>
  <div class="kv">${[['Alcance', fmt(o.reach)], ['Interacciones básicas', fmt(o.basic)], ['ER básico', pct(o.er)], ['VTR', pct(o.vtr)], ['Duración', o.dur ? o.dur + ' s' : '—'], ['Nuevos seguidores', o.nf == null ? '—' : fmt(o.nf)], ...(o.imp != null ? [['Impresiones', fmt(o.imp)]] : []), ...(o.views != null ? [['Reproducciones', fmt(o.views)]] : []), ...(o.p === IG && o.erv != null ? [[term('ER con views'), pct(o.erv)]] : []), ...(o.p === IG && o.erl != null ? [[term('ER LAO'), pct(o.erl)]] : [])].map(x => `<div class="stat"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>
  <div class="read"><b>${o.ix == null ? 'Sin base para comparar' : `${o.ix.toFixed(2)}× lo típico en ER básico`}</b><small>${o.paid ? 'Lleva pauta: no se compara contra lo orgánico.' : s && s.mer ? `Lo típico de ${PL[o.p]} · ${FM[o.f]} orgánico es ${pct(s.mer)} (mediana de ${s.er.length} posts de ${s.base}).${o.vx != null ? ` En VTR va ${o.vx.toFixed(2)}× sobre una mediana de ${pct(s.mvtr)}.` : ''}` : 'Su red y formato tienen menos de 8 posts orgánicos.'}</small></div>
  ${distHTML(o)}
  <div><div class="eyebrow" style="margin-bottom:8px">Etiquetas creativas</div><div class="tags">${LABELS.map(L => { const k = DB.labs.indexOf(L.k), v = o.lab && o.lab[k]; return v ? `<span class="tag">${L.k}: ${esc(v)}</span>` : S.ej && !L.real && L.get(o) != null ? `<span class="tag">${L.k}: ${L.vals[L.get(o)]} (ejemplo)</span>` : `<span class="tag none">${L.k}: sin etiquetar</span>`; }).join('')}${o.inf ? '<span class="tag">Con influencer</span>' : ''}</div></div>
  ${cpOf(o) ? `<div><div class="eyebrow" style="margin-bottom:8px">Copy · lectura automática del texto</div><blockquote class="fcp">${esc(cpOf(o).raw)}</blockquote><div class="tags">${cpChips(cpOf(o))}</div></div>` : ''}
  <div style="display:flex;gap:8px;flex-wrap:wrap">${/^https:\/\//.test(o.link || '') ? `<a class="btn" style="text-decoration:none;display:inline-flex;align-items:center" href="${esc(o.link)}" target="_blank" rel="noopener noreferrer">Abrir publicación</a>` : ''}<button class="btn ghost" id="addCmp">${inCmp ? 'Quitar de la comparación' : 'Agregar a comparación'}</button>${S.cmp.length >= 2 || (S.cmp.length === 1 && !inCmp) ? '<button class="btn ghost" id="seeCmp">Ver comparación</button>' : ''}</div>`;
  $('#addCmp', body).addEventListener('click', () => { inCmp ? S.cmp.splice(S.cmp.indexOf(o.i), 1) : (S.cmp.push(o.i), S.cmp.length > 2 && S.cmp.shift()); S.cmp.length === 2 && !inCmp ? openCompare() : drawSheet(); });
  const sc = $('#seeCmp', body); sc && sc.addEventListener('click', () => { if (!inCmp) { S.cmp.push(o.i); S.cmp.length > 2 && S.cmp.shift(); } openCompare(); });
}, PL[o.p] + ' · ' + o.d); }
function openCompare() { openSheet(null, body => { const [a, b] = S.cmp.map(i => P[i]); if (!a || !b) { body.innerHTML = '<div class="empty"><b>Elige dos publicaciones</b>Abre una publicación y usa «Agregar a comparación».</div>'; return; }
  const rows = [['Alcance', o => o.reach, fmt], ['Interacciones básicas', o => o.basic, fmt], ['ER básico', o => o.er, pct], ['VTR', o => o.vtr, pct], ['ER contra lo típico', o => o.ix, v => v == null ? 'sin base' : v.toFixed(2) + '×']];
  body.innerHTML = `<h2>Dos publicaciones, lado a lado</h2><div class="two">${[a, b].map(o => `<div><div class="eyebrow">${PL[o.p]} · ${FM[o.f]} · ${o.d}${o.paid ? ' · pauta' : ''}</div><b>${esc(DB.c[o.c] || '')}</b></div>`).join('')}</div>
  ${rows.map(r => { const va = r[1](a), vb = r[1](b), mx = Math.max(va || 0, vb || 0) || 1; return `<div><div class="eyebrow">${r[0]}</div><div class="two" style="gap:14px">${[va, vb].map(v => `<div><b style="font:500 18px var(--display)">${v == null ? '—' : r[2](v)}</b><div class="track" style="margin-top:6px"><span class="fill" style="width:${(v || 0) / mx * 100}%;background:${v === mx ? 'var(--accent)' : 'var(--ink3)'}"></span></div></div>`).join('')}</div></div>`; }).join('')}
  <div class="note">Si una lleva pauta y la otra no, el alcance no es comparable.</div>`; }, 'Comparación'); }

/* Barras por semana con la línea del año anterior encima; al pasar el cursor, línea vertical y cifras de las dos series */
function weekChart(el, cur, prev, o) {
  const W = Math.max(320, el.clientWidth || 900), nts = W >= 680 ? [...(o.notes || [])].sort((a, b) => a.i - b.i) : [], T0 = nts.length ? 106 : 10, H = 220 + T0, L = 46, B = 24, Rp = o.meta != null ? 66 : 0, n = cur.length, mx = (o.cap ? Math.max(o.floor || 1, ...cur.map(x => x || 0)) : Math.max(o.floor || 1, ...cur.map(x => x || 0), ...prev.map(x => x || 0))) * 1.08, bw = (W - L - Rp) / n, X = i => L + i * bw + bw / 2, Y = v => T0 + (H - T0 - B) * (1 - v / mx);
  const sh = o.sh || (v => v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + ' M' : v >= 1e3 ? Math.round(v / 1e3) + ' mil' : String(Math.round(v))), ticks = [0, .5, 1].map(t => mx / 1.08 * t);
  let d = ''; prev.forEach((v, i) => { if (v != null) d += (d && prev[i - 1] != null ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(Math.min(v, mx)).toFixed(1); }); nts.forEach((t, k) => { const x = X(t.i), nx = nts[k + 1], pv = nts[k - 1]; t.rt = x > W - 250 || (nx && X(nx.i) - x < 250 && x >= 250 + L) ? 1 : 0; if (pv && !pv.rt && x - X(pv.i) < 250 && x <= W - 250) t.rt = 0; });
  el.innerHTML = `<div class="wkc"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria)}">${ticks.map(t => `<line class="gl" x1="${L}" x2="${W - Rp}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 8}" y="${Y(t) + 3.5}" text-anchor="end">${sh(t)}</text>`).join('')}
    ${cur.map((v, i) => `<rect class="wb${o.meta != null ? (v != null && v >= o.meta ? ' ok' : ' lo') + (i + 1 >= o.r[0] && i + 1 <= o.r[1] ? '' : ' out') : i + 1 >= o.r[0] && i + 1 <= o.r[1] ? ' in' : ''}" data-i="${i}" x="${(X(i) - bw * .34).toFixed(1)}" width="${(bw * .68).toFixed(1)}" y="${H - B}" height="0" rx="${Math.min(4, bw * .2)}"/>`).join('')}
    ${o.meta != null ? `<line class="ml" x1="${L}" x2="${W - Rp + 4}" y1="${Y(o.meta).toFixed(1)}" y2="${Y(o.meta).toFixed(1)}"/><text class="mlt" x="${W}" y="${(Y(o.meta) + 3.5).toFixed(1)}" text-anchor="end">Meta ${o.meta}%</text>` : ''}<path class="pl" d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><line class="vl" y1="${T0}" y2="${H - B}"/><circle class="pd" r="4"/>
    ${cur.map((v, i) => (i === 0 || (i + 1) % (n > 30 ? 13 : 4) === 0) ? `<text x="${X(i)}" y="${H - 6}" text-anchor="middle">S${i + 1}</text>` : '').join('')}${nts.map(t => `<line class="nl" x1="${X(t.i)}" x2="${X(t.i)}" y1="${T0 - 18}" y2="${Math.max(T0 - 12, Y(cur[t.i]) - 12)}"/><circle class="nd" cx="${X(t.i)}" cy="${Math.max(T0 - 8, Y(cur[t.i]) - 8)}" r="3.4"/>`).join('')}</svg>${nts.map(t => { const x = X(t.i) / W * 100; return `<div class="wn${t.rt ? ' r' : ''}" style="${t.rt ? `right:${(100 - x).toFixed(2)}%` : `left:${x.toFixed(2)}%`};height:${T0 - 18}px"><b>${esc(t.t)}</b><small>${esc(t.s)}</small></div>`; }).join('')}</div>`;
  const svg = $('svg', el), rs = $$('.wb', el), vl = $('.vl', el), pd = $('.pd', el), pl = $('.pl', el);
  rs.forEach((rc, i) => spring(kobj('wk' + o.id + i), cur[i] || 0, v => { const y = Y(Math.max(0, v)); rc.setAttribute('y', y); rc.setAttribute('height', Math.max(0, H - B - y)); }, { from: 0, delay: T.chart + i * 8 }));
  spring(kobj('wkl' + o.id), 0, v => pl.setAttribute('stroke-dashoffset', Math.max(0, v)), { from: 1, delay: T.chart + 200 });
  const mv = e => { const b = svg.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - b.left) / b.width * W - L) / bw))); rs.forEach((x, k) => x.classList.toggle('hov', k === i)); vl.setAttribute('x1', X(i)); vl.setAttribute('x2', X(i)); vl.style.opacity = 1;
    if (prev[i] != null) { pd.setAttribute('cx', X(i)); pd.setAttribute('cy', Y(Math.min(prev[i], mx))); pd.style.opacity = 1; } else pd.style.opacity = 0;
    tip(`<b>Semana ${i + 1}</b><small>${o.year}: ${o.last && i >= o.last ? 'todavía no ocurre' : cur[i] == null ? 'sin dato' : o.fmt(cur[i]) + (o.cnt ? ' · ' + fmt(o.cnt[i]) + ' ' + o.unit : '')}</small><small>${o.year - 1}: ${prev[i] == null ? 'sin dato' : o.fmt(prev[i])}</small>`, b.left + X(i) / W * b.width, b.top + Y(Math.max(cur[i] || 0, prev[i] || 0)) / H * b.height); };
  svg.addEventListener('pointermove', mv); svg.addEventListener('pointerleave', () => { untip(); vl.style.opacity = 0; pd.style.opacity = 0; rs.forEach(x => x.classList.remove('hov')); });
  svg.addEventListener('click', e => { const b = svg.getBoundingClientRect(), i = Math.floor(((e.clientX - b.left) / b.width * W - L) / bw); i >= 0 && i < n && o.pick && o.pick(i + 1); });
  if (o.cap && prev.some(v => v != null && v > mx)) el.insertAdjacentHTML('beforeend', `<div class="note">En algunas semanas de ${o.year - 1} el promedio se sale de la escala; pasa el cursor para ver su valor.</div>`);
}
