/* ===== Historias: quién decide qué se cuenta =====
   La selección del centro de control (filtros, pauta y periodo) es la protagonista. Con cada selección el tablero:
   1. le pone nombre (hsSel) y decide por qué dimensión conviene partirla (hsCut): si ya se eligió una red no tiene caso comparar redes, entonces compara formatos, campañas…
   2. mide qué tan fuerte es cada ángulo (hxPlan): peso en la cuenta, ER básico, VTR, pauta, el momento, quién la sostuvo, sus piezas y su alcance.
   3. ordena los capítulos por esa fuerza, titula con el primero y omite los que no tienen datos.
   Todo se muestra en un solo escenario. No se calcula ningún indicador nuevo: son sumas, partes de un total y los promedios de Data. */
const hsCl = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); n = n || (innerWidth < 640 ? 12 : 22); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
const hsNA = s => !s || /^(n\/?a|-|—|sin)$/i.test(String(s).trim());
/* Margen izquierdo de la pista 3D para que el nombre del carril quepa */
const hsGut = (names, net) => { if (net) return 2.5; const ph = innerWidth < 640, L = 32 + Math.max(...names.map(n => hsCl(n).length)) * (ph ? 5.6 : 7), k = Math.min(.42, L / (.9 * (ph ? innerWidth - 44 : 700))); return Math.min(6, Math.max(2.5, 13.3 * k / (1 - k))); };
const hsSum = (l, k) => l.reduce((a, o) => a + (o[k] || 0), 0);
const hsAnd = a => a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + (/^h?i(?!e)/i.test(a[a.length - 1]) ? ' e ' : ' y ') + a[a.length - 1];

/* ---- El nombre de la selección ---- */
const HX_SG = { c: ['campañas', 'Sin campaña'], sc: ['subcampañas', 'Sin subcampaña'], pr: ['productos', 'Sin producto'], p: ['redes', ''], f: ['formatos', ''], t: ['tipos de contenido', 'sin tipo'], e: ['etapas', 'sin etapa'], m: ['meses', ''], inf: ['grupos de influencer', ''], li: ['intenciones', 'sin intención'], ls: ['signals', 'sin signal'], lx: ['selecciones', ''] };
function hsSel() { const F = S.flt, nm = k => F[k].map(v => { const s = String(FL[k][1][v]).replace(/\s+/g, ' ').trim(); return hsNA(s) ? HX_SG[k][1] || s : s; }), txt = (k, m = 2) => F[k].length <= m ? hsAnd(nm(k)) : F[k].length + ' ' + HX_SG[k][0];
  const has = k => F[k] && F[k].length, core = ['sc', 'c', 'pr'].find(has), rest = ['sc', 'c', 'pr'].filter(k => has(k) && k !== core); let n, pl = false;
  if (core) { n = txt(core); pl = F[core].length > 1; if (rest.length) n += ` (${rest.map(k => txt(k)).join(', ')})`; if (has('f')) n += ' en ' + txt('f'); if (has('p')) n += (has('f') ? ' de ' : ' en ') + txt('p'); if (has('t')) n += ', contenido ' + txt('t').toLowerCase(); }
  else if (has('f')) n = 'el contenido ' + (has('t') ? txt('t').toLowerCase() + ' ' : '') + 'en ' + txt('f') + (has('p') ? ' de ' + txt('p') : '');
  else if (has('t')) n = 'el contenido ' + txt('t').toLowerCase() + (has('p') ? ' de ' + txt('p') : '');
  else if (has('p')) { n = txt('p'); pl = F.p.length > 1; }
  /* Lo que se pidió con una frase no siempre cabe en una oración («Futbol · menos de 15 s»): se dice «esta selección» y el nombre completo va en la franja de arriba */
  if (has('lx')) { n = 'esta selección' + (n ? ` (${n.replace(/^el contenido /, 'contenido ')})` : ''); pl = false; }
  const more = []; if (has('inf')) more.push(F.inf.length > 1 ? '' : F.inf[0] ? 'con influencer' : 'sin influencer'); if (has('e')) more.push('etapa ' + txt('e').replace(/^\d+\.\s*/, '')); if (has('li')) more.push('intención ' + txt('li')); if (has('ls')) more.push('signal ' + txt('ls')); if (has('m')) more.push('de ' + txt('m').toLowerCase());
  const q = more.filter(Boolean).join(', '), pa = S.pauta === 'org' ? 'sin pauta' : S.pauta === 'paid' ? 'con pauta' : ''; let fl = !!(n || q);
  if (!n && q) n = 'el contenido ' + q; else if (q) n += ', ' + q;
  if (!n) n = S.pauta === 'org' ? 'el contenido orgánico' : S.pauta === 'paid' ? 'el contenido con pauta' : 'la cuenta'; else if (pa) n += ' ' + pa;
  const all = !fl && S.pauta === 'all'; return { n, de: /^el /.test(n) ? 'del ' + n.slice(3) : 'de ' + n, a: /^el /.test(n) ? 'al ' + n.slice(3) : 'a ' + n, pl, all, pa: !fl && !!pa, short: hsUp(hsCl(n.replace(/^el contenido /, 'contenido '), 28)) }; }

/* ---- Por dónde conviene partirla: la primera dimensión que de verdad se divide en dos o más ---- */
const HX_CUT = { p: ['red', 'redes', 'la red', 1], f: ['formato', 'formatos', 'el formato', 0], c: ['campaña', 'campañas', 'la campaña', 1], sc: ['subcampaña', 'subcampañas', 'la subcampaña', 1], t: ['tipo de contenido', 'tipos de contenido', 'el tipo de contenido', 0], pr: ['producto', 'productos', 'el producto', 0] };
function hsCut(list, only) { for (const k of only || ['p', 'f', S.flt.c ? 'sc' : 'c', 't', 'pr']) { const g = new Map(); list.forEach(o => { const v = o[k]; if (v == null || (k !== 'p' && k !== 'f' && hsNA(FL[k][1][v]))) return; g.set(v, (g.get(v) || 0) + (o.basic || 0)); });
    const L = [...g].filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]); if (L.length < 2) continue;
    const top = L.slice(0, k === 'p' ? 9 : 6).map(x => x[0]), set = new Set(top), rest = list.some(o => !set.has(o[k])), ids = rest ? [...top, -1] : top, [one, many, el, f] = HX_CUT[k];
    const name = v => v === -1 ? 'Otros' : String(FL[k][1][v]).replace(/\s+/g, ' ').trim(), fk = v => v === -1 ? '' : ` data-fk="${k}:${v}"`, sm = v => g.get(v) || (v === -1 ? list.reduce((s, o) => s + (set.has(o[k]) ? 0 : o.basic || 0), 0) : 0);
    return { k, one, many, el, f: !!f, ids, name, fk, sum: sm, id: o => set.has(o[k]) ? o[k] : -1, ic: v => k === 'p' && v !== -1 ? pIc(v) : `<i class="hxd" style="background:${v === top[0] ? 'var(--accent)' : 'var(--mark)'}"></i>`,
      hd: v => k === 'p' && v !== -1 ? `<span class="hxk"${fk(v)}>${pIc(v)}</span>` : `<em class="hxk"${fk(v)}>${esc(hsCl(name(v), innerWidth < 640 ? 9 : 16))}</em>`, col: v => k === 'p' && v !== -1 ? PCOL[v] : v === top[0] ? 'var(--accent)' : 'var(--mark)' }; }
  return null; }

/* ---- Las piezas, una contra otra: la misma pista, y en cada paso manda otro indicador ---- */
const hxPz = o => `${FM[o.f]} ${+o.d.slice(0, 2)} ${MES[+o.d.slice(3)].slice(0, 3)}`;
const hxPn = o => innerWidth < 640 ? hxPz(o).slice(FM[o.f].length + 1) : hsCl(hxPz(o), 16);
function hisP(cur, r, X9) { const sel = X9.sel, per = hsPer(r), tot = hsSum(cur, 'basic'), L = cur.filter(o => o.basic > 0).sort((a, b) => b.basic - a.basic).slice(0, innerWidth < 640 ? 5 : 7), src = hsSrc(cur.length, `Las ${L.length} piezas con más interacciones básicas de la selección`);
  const LC = { Alcance: 'alcance' }, M = [['Interacciones básicas', o => o.basic, hsSh, 'interacciones básicas'], ['ER básico', o => isFeed(o) ? o.er : null, q => pct(q), 'de ER básico', META.er], ['Alcance', o => o.reach || null, hsSh, 'de alcance'], ['VTR', o => isVid(o) ? o.vtr : null, q => pct(q), 'de VTR', META.vtr]].filter((m, i) => !i || L.filter(o => m[1](o) != null).length > 1);
  const RH = 52, first = L[0], build = F => { const sig = 'pza|' + L.map(o => o.i).join(','); if (F.dataset.sig === sig) return; F.dataset.sig = sig; F.className = 'hsF hrc'; F.style.height = L.length * RH + 'px'; F.style.setProperty('--tk', (RM ? 0 : 700) + 'ms');
    F.innerHTML = L.map(o => `<div class="hrw" data-pi="${o.i}" style="--c:${PCOL[o.p]}">${pIc(o.p)}<span class="hrn">${esc(hxPz(o))}</span><div class="hrt"><i class="hrb"></i><b class="hrv"><span></span></b></div></div>`).join(''); };
  const steps = M.map(([t, v, f, un, goal], k) => { const have = L.filter(o => v(o) != null), rk = have.slice().sort((a, b) => v(b) - v(a)), order = [...rk, ...L.filter(o => v(o) == null)], mx = Math.max(v(rk[0]), goal || 0) || 1, ld = rk[0], w = `${PL[ld.p]}, ${FM[ld.f]} del ${ld.d}`, okN = goal ? have.filter(o => v(o) >= goal).length : 0, len = L.map(o => v(o) == null ? 0 : v(o) / mx), tl = LC[t] || t;
    const say = !k ? `La pieza que más juntó ${sel.all ? 'en la cuenta' : sel.de.replace(/^de /, 'en ').replace(/^del /, 'en el ')}: ${w}, con ${hsShare(v(ld) / tot * 100)}% de todas las interacciones básicas.` : (ld === first ? `La misma pieza encabeza en ${tl}: ${f(v(ld))}.` : `En ${tl} encabeza otra: ${w}, con ${f(v(ld))}.`) + (goal ? ` ${okN} de ${have.length} ${okN === 1 ? 'pasa' : 'pasan'} la meta de ${goal}%.` : '');
    const b = goal ? [v(ld).toFixed(2), ''] : hsBig(v(ld)); return { t, num: b[0], unit: goal ? `% ${un}, la más alta · meta ${goal}%` : `${k ? (b[1] ? b[1] + ' ' : '') + un : hsIb(b[1])}, la más alta`, say, act: ['Ver la pieza', el => openPost(ld, el)],
      g3: () => ({ len: len.map(q => q * 16), rank: L.map(o => order.indexOf(o)), vals: L.map(o => v(o) == null ? 'no aplica' : f(v(o))), lead: 16, end: true, ms: 900 }), draw: (F, G) => { G.innerHTML = ''; build(F); [...F.children].forEach((row, i) => { const o = L[i], z = row.lastChild; row.style.transform = `translateY(${order.indexOf(o) * RH}px)`; z.firstChild.style.transform = `scaleX(${Math.max(.004, len[i]).toFixed(4)})`; z.lastChild.style.transform = `translateX(${(len[i] * 100).toFixed(2)}%)`; z.lastChild.firstChild.textContent = v(o) == null ? 'no aplica' : f(v(o)); }); } }; });
  const g3 = { kind: 'race', sig: 'p|' + L.map(o => o.i).join(','), n: L.length, m: hsGut(L.map(o => hxPn(o)), false), lanes: L.map(o => ({ col: PCOL[o.p], html: `<span class="hsr3 pz" data-pi="${o.i}">${pIc(o.p)}<b>${esc(hxPn(o))}</b></span>` })), label: `Las ${L.length} piezas con más interacciones básicas` };
  return { ey: hsEy('Las piezas', r), g3, steps, src, key: 'Cada barra es una publicación · El ER básico solo aplica al feed de Instagram y el VTR a videos de 0 a 30 s · Toca un nombre para ver la pieza' }; }

/* ---- El director: qué tan fuerte es cada ángulo con esta selección ---- */
const HX = { ch: null, list: [], sel: null, stack: [], sig: '', pick: false };
const hxP = x => x > 0 && x < .01 ? 'menos de 1%' : x > .99 && x < 1 ? 'más de 99%' : Math.round(x * 100) + '%';
const hxGoal = (q, m) => `${Math.abs(q - m).toFixed(2)} puntos ${q >= m ? 'arriba' : 'debajo'} de la meta de ${m}%`;
function hxPlan(cur, prv, r, pr) { const sel = hsSel(), n = cur.length, N = sel.n, UN = hsUp(N), pl = sel.pl, B = hsSum(cur, 'basic'), R = hsSum(cur, 'reach'), cut = hsCut(cur), L = [], per = hsPer(r), big = (id, sc, seg, q, line, b) => L.push({ id, sc, seg, q, line, b });
  /* Contra quién se compara: toda la cuenta en ese mismo periodo. Si hay filtros se respeta la pauta elegida; si lo único elegido es la pauta, se compara contra todo */
  const uni = sel.all ? cur : P.filter(o => inR(o, r) && (sel.pa || passA(o)));
  /* En el año, una campaña de ocho semanas se cuenta en sus semanas, no en las 52 */
  let rb = r; if (S.pt === 'y' && !sel.all && n) { const w = cur.map(o => o.w), a = Math.max(r[0], Math.min(...w) - 1), z = Math.min(r[1], Math.max(...w) + 1); if (z - a + 1 <= (r[1] - r[0] + 1) * .8 && z - a >= 3) rb = [a, z]; }
  const X9 = { sel, cut, uni, rb }, er = erOf(cur), vt = vtrOf(cur), out = { sel, cut, X9, n, B, R, L, title: '', lede: '', rb };
  if (!n) { out.title = `No hay publicaciones ${sel.all ? '' : sel.de + ' '}en ${per}.`; out.lede = 'Cambia el periodo o quita un filtro para volver a tener historia.'; big('nada', 1, 'Sin datos', 'Sin publicaciones', out.title, () => hsNone(r, 'Sin datos', 'Sin datos', out.title, hsSrc(0))); return out; }
  const few = n < MINN ? 22 : 0, S1 = hsCl(N, 34), vb = (a, b) => pl ? b : a;
  if (er.n) big('er', 86 + Math.min(18, Math.abs(er.v - META.er) * 5) - (er.n < 3 ? 18 : 0), 'ER básico', `¿Cuánto ${vb('conectó', 'conectaron')} ${sel.all ? 'el feed' : S1}?`, `${UN} ${pl ? 'conectan' : 'conecta'} con ${pct(er.v)} de ER básico, ${hxGoal(er.v, META.er)}.`, () => hisB(cur, r, X9, 'er'));
  if (vt.n) big('vtr', 58 + Math.min(16, Math.abs(vt.v - META.vtr) * .8) - (vt.n < 3 ? 16 : 0), 'VTR', '¿Cuántos videos llegan a la meta?', `Los videos ${sel.de} se ven ${pct(vt.v)} en promedio, ${hxGoal(vt.v, META.vtr)}.`, () => hisB(cur, r, X9, 'vtr'));
  if (!sel.all && uni.length > n) { const uB = hsSum(uni, 'basic'), a = n / uni.length, b = uB ? B / uB : 0, k = a ? b / a : 0; if (uB && B) big('peso', 56 + Math.min(k < 1 ? 20 : 38, Math.abs(Math.log2(Math.max(.05, k))) * 26) - few, 'Su peso', `¿Cuánto ${vb('pesa', 'pesan')} en la cuenta ${S1}?`, `Con ${hxP(a)} de las publicaciones, ${N} ${pl ? 'juntaron' : 'juntó'} ${hxP(b)} de las interacciones básicas de la cuenta.`, () => hisC(cur, r, X9, 'peso')); }
  const pd = cur.filter(o => o.paid); if (S.pauta === 'all' && pd.length && pd.length < n && B) { const a = pd.length / n, b = hsSum(pd, 'basic') / B; big('pauta', 48 + Math.abs(b - a) * 60 - few, 'Pauta', '¿Cuánto viene de la pauta?', `La pauta llevó ${hxP(b)} de las interacciones básicas${sel.all ? '' : ' ' + sel.de} con ${hxP(a)} de las publicaciones.`, () => hisC(cur, r, X9, 'pauta')); }
  if (B && n > 2) { const K = hsBk(rb), v = new Array(K.n).fill(0); cur.forEach(o => v[K.at(o)] += o.basic || 0); const i = v.indexOf(Math.max(...v)), c = v[i] / B; out.pk = { i, c, K }; if (v.filter(x => x > 0).length > 1) big('ter', 42 + Math.min(46, Math.max(0, c - 1 / K.n) * 100) - few / 2, 'El momento', sel.all ? `¿Qué ${K.us} levantaron las interacciones?` : `¿Cuándo ${vb('prendió', 'prendieron')} ${S1}?`, `${hsUp(K.long(i))} concentró ${hxP(c)} de las interacciones básicas${sel.all ? '' : ' ' + sel.de}.`, () => hisD(cur, rb, X9)); }
  if (cut && B) { const t = cut.ids[0], c = cut.sum(t) / B; out.top = { id: t, c }; big('race', 44 + c * 42 - few, 'Por ' + (cut.k === 't' ? 'tipo' : cut.one), `¿Qué ${cut.one} ${sel.all ? 'sumó más' : 'sostuvo ' + hsCl(sel.a, 36)}?`, `${cut.name(t)} aportó ${hxP(c)} de las interacciones básicas${sel.all ? '' : ' ' + sel.de}.`, () => hisE(cur, rb, X9)); }
  const pz = cur.filter(o => o.basic > 0).sort((a, b) => b.basic - a.basic); if (pz.length > 2) { const c = pz[0].basic / B; big('pie', 46 + c * 70, 'Las piezas', '¿Qué piezas mandan?', `Una sola pieza, ${PL[pz[0].p]}, ${FM[pz[0].f]} del ${pz[0].d}, juntó ${hxP(c)} de las interacciones básicas${sel.all ? '' : ' ' + sel.de}.`, () => hisP(cur, r, X9)); }
  if (R) { const q = R / HS_CAP; big('est', q >= 1 ? 50 : 24, 'Alcance', q < 1 ? `¿Qué tanto de un estadio ${vb('llenó', 'llenaron')} ${sel.all ? 'el alcance' : S1}?` : `¿Cuántos estadios ${vb('llenó', 'llenaron')} ${sel.all ? 'el alcance' : S1}?`, `El alcance ${sel.de} equivale a ${q < 1 ? hxP(q) + ' de un Estadio Azteca lleno' : hsX(q) + ' veces el Estadio Azteca lleno'}.`, () => hisA(cur, prv, r, pr, X9)); }
  /* Con una semana elegida, manda lo que más cambió contra una semana típica */
  if (S.pt === 'w') { const ws = smRead(r[0]); if (ws) { out.ws = ws; big('sem', 400, 'Lo que cambió', `¿Qué cambió en la semana ${ws.w}?`, ws.top.line + '.', () => smCh(ws)); } }
  out.pz = pz[0]; L.sort((a, b) => b.sc - a.sc);
  if (!L.length) big('nada', 1, 'Sin datos', 'Sin resultados', `${UN} ${n === 1 ? 'tiene 1 publicación' : 'tiene ' + fmt(n) + ' publicaciones'} en ${per}, todavía sin resultados.`, () => hsNone(r, 'Sin datos', 'Sin datos', 'Las publicaciones de esta selección todavía no tienen resultados en la base.', hsSrc(n)));
  out.title = n === 1 ? `Una sola publicación: ${PL[cur[0].p]}, ${FM[cur[0].f]} del ${cur[0].d}, con ${hsSh(B)} interacciones básicas.` : L[0].line;
  /* La bajada: los dos ángulos que siguen, el cambio contra el periodo anterior y, si son pocas piezas, el aviso */
  const ex = (n === 1 ? L.filter(x => x.id === 'er' || x.id === 'vtr') : L.slice(1, 3)).map(x => sel.all ? x.line : x.line.replace(' ' + sel.de + ' ', ' ').replace(' ' + sel.de + '.', '.'));
  if (prv && prv.length && B) { const a = hsSum(prv, 'basic'), d = a ? B / a - 1 : 0; const ec = enCurso(range()); if (a && ec && d < 0) ex.push(`Al ${ec} lleva ${hxP(B / a)} de las interacciones básicas con las que cerró ${hsPer(pr)}.`); else if (a) ex.push(`Contra ${hsPer(pr)}, las interacciones básicas ${Math.abs(d) < .005 ? 'quedaron igual' : d > 9 ? `son ${(d + 1).toFixed(0)} veces las de entonces` : `${d > 0 ? 'subieron' : 'bajaron'} ${hxP(Math.abs(d))}`}.`); }
  if (n > 1 && n < MINN) ex.push(`Son ${n} publicaciones: léelo como caso, no como tendencia.`); out.lede = ex.join(' '); return out; }

/* ---- El espacio: un solo escenario, los capítulos arriba y las ramas abajo ---- */
const hxSig = () => JSON.stringify([S.flt, S.pauta]), hxFull = () => hxSig() + '|' + S.pt + '|' + (S.pt === 'w' ? S.end : S.pt === 'm' ? S.mons : ''), hxAt = () => Math.max(0, HX.list.findIndex(c => c.id === HX.ch));
const hxChaps = () => HX.list.map((c, i) => ({ textContent: i + 1 + c.q }));
function buildHis() { Object.keys(HS_ST).forEach(k => { clearTimeout(HS_ST[k].tm); delete HS_ST[k]; }); hsIO && hsIO.disconnect(); HX.sig = ''; HX.full = ''; HX.pick = false;
  main.className = 'grid'; main.innerHTML = `<header class="s12 hxH"><div class="hxh"><div class="eyebrow" id="hxE"></div><h2 id="hxT"></h2><p id="hxL"></p></div><div class="hxa"><button class="hxbk" id="hxBk" hidden></button><button class="hxpl" id="hxPl"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg><span>Contar todo</span></button><button class="hxpl vd" id="hxVd"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3.500" width="10" height="17" rx="2.200"/><path d="M12 8v6M9.500 11.800L12 14.300l2.500-2.500"/></svg><span>Exportar video</span></button></div></header>
  ${smBar()}
  <nav class="s12 hxN" id="hxN" aria-label="Capítulos de la historia"></nav>` + hsTile('hs', 1, '').replace(/^<h3[^]*?<\/h3>\s*/, '') + `<section class="s12 hxR" id="hxR" aria-label="Sigue la historia"></section>`;
  const T = $('#hs'), D = $('#hsD'), id = 'hs'; T.insertAdjacentHTML('beforeend', '<button class="hxar l" data-hx="-1" aria-label="Capítulo anterior"><svg viewBox="0 0 24 24"><path d="M14.5 6L8.5 12l6 6"/></svg></button><button class="hxar r" data-hx="1" aria-label="Capítulo siguiente"><svg viewBox="0 0 24 24"><path d="M9.5 6l6 6-6 6"/></svg></button>');
  D.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; hsPlay(id, false); hsGo(id, +b.dataset.i); });
  /* Línea de tiempo: tocar o arrastrar lleva el relato a ese momento */
  const seek = e => { const st = HS_ST[id], k = D.querySelector('.hsK'); if (!k || !st || !st.m.scrub) return; const c = k.getBoundingClientRect(), n = st.m.steps.length, i = Math.max(0, Math.min(n - 1, Math.floor((e.clientX - c.left) / c.width * n))); hsPlay(id, false); i !== st.i && hsGo(id, i); };
  D.addEventListener('pointerdown', e => { if (!e.target.closest('.hsK')) return; D._dn = true; try { D.setPointerCapture(e.pointerId); } catch (x) {} seek(e); }); D.addEventListener('pointermove', e => D._dn && seek(e)); ['pointerup', 'pointercancel'].forEach(t => D.addEventListener(t, () => { D._dn = false; }));
  $('#hsP').addEventListener('click', () => hsPlay(id, !HS_ST[id].on));
  $('#hxN').addEventListener('click', e => { const b = e.target.closest('button'); b && hxGo(+b.dataset.i); });
  $('#hxPl').addEventListener('click', () => { const st = HS_ST[id]; if (st && st.film) return hsPlay(id, false); hxGo(0, true); });
  $('#hxBk').addEventListener('click', hxBack);
  $('#hxVd').addEventListener('click', e => vidGo(e.currentTarget));
  T.addEventListener('click', e => { const a = e.target.closest('[data-hx]'); if (a) return hxGo(hxAt() + +a.dataset.hx); const k = e.target.closest('[data-fk]'); if (k) { const [d, v] = k.dataset.fk.split(':'); return hxOnly(d, +v); } const z = e.target.closest('[data-pi]'); if (z) openPost(P[+z.dataset.pi], z); });
  $('#hxR').addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) HX.br[+b.dataset.b].go(b); });
  /* En el teléfono, deslizar sobre el texto cambia de capítulo; sobre la escena, la gira */
  let t0 = null; const L = T.querySelector('.hsL'); L.addEventListener('touchstart', e => { t0 = e.touches.length === 1 && !e.target.closest('.hsD') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  L.addEventListener('touchend', e => { if (!t0) return; const c = e.changedTouches[0], dx = c.clientX - t0[0], dy = c.clientY - t0[1]; t0 = null; if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.6) hxGo(hxAt() + (dx < 0 ? 1 : -1)); }, { passive: true });
  if (!RM && 'IntersectionObserver' in window) { HS_VIS[id] = false; hsIO = new IntersectionObserver(es => es.forEach(e => { HS_VIS[id] = e.isIntersecting; hsAuto(id); }), { threshold: .4 }); hsIO.observe(T); } }

/* Cambiar de capítulo. film = sigue solo hasta el último */
function hxGo(i, film) { if (i < 0 || i >= HX.list.length) return; const ch = HX.list[i], from = hxAt(); HX.ch = ch.id; HX.pick = true; hxShow(i - from, true, film); spyLater(); }
function hsNextCh() { const i = hxAt(); if (i >= HX.list.length - 1) return false; hxGo(i + 1, true); return true; }
/* Un paso del relato con el teclado: al terminar un capítulo entra al que sigue */
function hxStep(d) { const st = HS_ST.hs; if (!st || !st.m) return; const n = st.m.steps.length, j = st.i + d * (st.m.scrub ? Math.max(1, Math.round(n / 8)) : 1); hsPlay('hs', false); if (j >= 0 && j < n) return hsGo('hs', j); if (st.m.scrub && st.i !== (d < 0 ? 0 : n - 1)) return hsGo('hs', d < 0 ? 0 : n - 1); hxGo(hxAt() + d); }
function hxShow(dir, fresh, film) { const i = hxAt(), ch = HX.list[i], m = ch.m || (ch.m = ch.b()), st = HS_ST.hs; m.sg = ch.id + '|' + HX.full;
  const same = st && st.sg === m.sg; if (st && !same) st.seen = false; $('#hsQ') || $('#hsEy').insertAdjacentHTML('beforebegin', '<div class="hxq" id="hsQ"></div>'); const Q = $('#hsQ'); Q.textContent !== ch.q && (Q.textContent = ch.q); { const e = $('#hsEy'), x = m.ey === ch.seg; e.hidden !== x && (e.hidden = x); }
  $$('#hxN button').forEach((b, k) => { b.setAttribute('aria-current', k === i ? 'step' : 'false'); if (k === i && dir != null && b.parentNode.scrollWidth > b.parentNode.clientWidth + 4) b.parentNode.scrollTo({ left: b.offsetLeft - 40, behavior: RM ? 'auto' : 'smooth' }); });
  $$('#hs .hxar').forEach(a => { const off = !HX.list[i + +a.dataset.hx]; a.disabled !== off && (a.disabled = off); });
  if (!same && !RM && dir != null && $('#hs').animate) { const R = $('#hs .hsR'), x = Math.sign(dir || 0) * 26; R.animate([{ opacity: 0, transform: `translate3d(${x}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  if (same && fresh && m.scrub !== true) HS_ST.hs.i = m.start || 0;
  hsMount('hs', m); if (film) { hsGo('hs', m.scrub ? 0 : m.start || 0); HS_ST.hs.film = true; HS_ST.hs.seen = true; hsPlay('hs', true); HS_ST.hs.film = true; } { const u = document.querySelector('#phud span'); u && (u.textContent = `${i + 1} de ${HX.list.length}`); } hxFilm(); }
const hxFilm = () => { const b = $('#hxPl'), st = HS_ST.hs; if (!b || !st) return; const on = !!(st.on && st.film); if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.lastChild.textContent = on ? 'Pausar' : 'Contar todo'; b.firstElementChild.firstElementChild.setAttribute('d', on ? 'M7.5 5.5h3.4v13H7.5zM13.1 5.5h3.4v13h-3.4z' : 'M8 5.5v13l10.5-6.5z'); } };
/* La barra de cada capítulo avanza con el relato, como las historias del teléfono */
function hsTick(id, i, n) { if (id !== 'hs') return; const at = hxAt(), st = HS_ST.hs; $$('#hxN button').forEach((b, k) => { const f = b.firstElementChild.firstElementChild, v = k < at ? 1 : k > at ? 0 : (i + 1) / n; f.style.transitionDuration = (k === at && st.on && !RM ? st.m.ms || HS_MS : 260) + 'ms'; f.style.transform = `scaleX(${v.toFixed(4)})`; }); hxFilm(); }

/* ---- Las ramas: por dónde puede seguir la historia desde esta selección ---- */
const hxNow = () => ({ flt: JSON.parse(JSON.stringify(S.flt)), pauta: S.pauta, pt: S.pt, end: S.end, mons: S.mons.slice(), n: HX.sel.all ? 'toda la cuenta' : HX.sel.n, ch: HX.ch });
function hxDrill(fn) { HX.stack.push(hxNow()); HX.stack.length > 8 && HX.stack.shift(); fn(); HX.pick = false; HX.at = hxFull(); setPauta(S.pauta); setPer(S.pt); update(); const y = $('.hxH').getBoundingClientRect().top; if (y < 70) scrollTo({ top: Math.max(0, y + scrollY - 130), behavior: RM ? 'auto' : 'smooth' }); }
const hxOnly = (k, v) => hxDrill(() => { S.flt[k] = [v]; });
function hxBack() { const b = HX.stack.pop(); if (!b) return; S.flt = b.flt; S.pauta = b.pauta; S.pt = b.pt; S.end = b.end; S.mons = b.mons; HX.at = HX.stack.length ? hxFull() : ''; HX.ch = b.ch; HX.keep = true; setPauta(S.pauta); setPer(S.pt); update(); }
function hxBranches(pl, cur, r) { const out = [], { cut, B, sel } = pl, sh = q => B ? q / B : 0, add = (ey, t, s, v, go, ic) => out.push({ ey, t, s, v, go, ic });
  if (cut) cut.ids.filter(x => x !== -1).slice(0, 2).forEach((id, i) => add(i ? `También por ${cut.one}` : `${hsUp(cut.el)} con más`, cut.name(id), `${hxP(sh(cut.sum(id)))} de las interacciones básicas`, sh(cut.sum(id)), () => hxOnly(cut.k, id), cut.k === 'p' ? pIc(id) : ''));
  const c2 = !cut || cut.k !== 'c' ? !S.flt.c && hsCut(cur, ['c']) || (S.flt.c && (!cut || cut.k !== 'sc') && hsCut(cur, ['sc'])) : null; if (c2) { const id = c2.ids[0]; add(`${hsUp(c2.el)} con más`, c2.name(id), `${hxP(sh(c2.sum(id)))} de las interacciones básicas`, sh(c2.sum(id)), () => hxOnly(c2.k, id)); }
  if (S.pauta === 'all') { const o = cur.filter(x => !x.paid); if (o.length && o.length < cur.length) add('Sin pauta', 'Solo lo orgánico', `${hxP(sh(hsSum(o, 'basic')))} de las interacciones básicas`, sh(hsSum(o, 'basic')), () => hxDrill(() => { S.pauta = 'org'; })); }
  if (S.pt !== 'w' && cur.length > 2 && B) { const w = {}; cur.forEach(o => w[o.w] = (w[o.w] || 0) + (o.basic || 0)); const k = Object.keys(w).filter(x => +x >= 1).sort((a, b) => w[b] - w[a])[0]; if (k && Object.keys(w).length > 1) add('El momento más alto', 'Semana ' + k, `${wkDates(+k)} · ${hxP(sh(w[k]))} de las interacciones básicas`, sh(w[k]), () => hxDrill(() => { S.pt = 'w'; S.end = +k; })); }
  if (pl.pz) { const o = pl.pz; add('La pieza con más', `${PL[o.p]}, ${FM[o.f]}`, `${o.d} · ${hsSh(o.basic)} interacciones básicas`, sh(o.basic), el => openPost(o, el), 'T' + o.i); }
  if (out.length < 3 && !sel.all) add('Volver al contexto', 'Toda la cuenta', 'Quita los filtros y conserva el periodo', 0, () => hxDrill(() => { S.flt = {}; S.pauta = 'all'; }));
  return out.slice(0, 6); }

function* updHisG() { const r = range(), pr = prevRange(), cur = pool(r), prv = pr ? pool(pr) : null, full = hxFull(), sig = hxSig(), moved = full !== HX.full;
  if (HX.stack.length && HX.at && HX.at.split('|')[0] !== sig) { HX.stack = []; HX.at = ''; } if (HX.keep) { HX.keep = false; HX.pick = true; } else if (sig !== HX.sig) HX.pick = false;
  HX.sel = hsSel(); const pl = hxPlan(cur, prv, r, pr); HX.sel = pl.sel; HX.pl = pl; HX.list = pl.L; HX.full = full; HX.sig = sig; if (!HX.pick || !pl.L.some(c => c.id === HX.ch)) HX.ch = pl.L[0].id;
  $('#hxE').textContent = `La historia ${pl.sel.de} · ${S.pt === 'y' ? 'año ' + YEAR : S.pt === 'w' ? 'semana ' + r[0] + ', ' + wkDates(r[0]) : rangeTxt(r)} · ${fmt(cur.length)} ${cur.length === 1 ? 'publicación' : 'publicaciones'}`;
  head($('#hxT'), pl.title); const Le = $('#hxL'); Le.textContent !== pl.lede && (Le.textContent = pl.lede);
  const bk = $('#hxBk'), la = HX.stack[HX.stack.length - 1]; bk.hidden = !la; if (la) bk.textContent = '← Volver a ' + hsCl(la.n, 30);
  const N = $('#hxN'), ns = pl.L.map(c => c.id + c.seg).join('|'); if (N.dataset.sig !== ns) { N.dataset.sig = ns; N.innerHTML = pl.L.map((c, i) => `<button data-i="${i}" title="${esc(c.q)}"><i><s></s></i><span>${esc(c.seg)}</span></button>`).join(''); N.hidden = pl.L.length < 2; } else $$('button', N).forEach((b, i) => b.title = pl.L[i].q);
  smDraw(r);
  yield 'hs'; hxShow(moved ? 0 : null);
  yield 'hxR'; const br = HX.br = hxBranches(pl, cur, r), R = $('#hxR'), bs = JSON.stringify(br.map(b => [b.ey, b.t, b.s, b.ic])); R.hidden = !br.length;
  if (R.dataset.sig !== bs) { R.dataset.sig = bs; R.innerHTML = `<h3>Sigue la historia</h3><div class="hxg">${br.map((b, i) => `<button class="hxb" data-b="${i}" style="--i:${i}"><span class="eyebrow">${esc(b.ey)}</span>${b.ic && b.ic[0] === 'T' ? rowThumb(P[+b.ic.slice(1)]) : ''}<b>${b.ic && b.ic[0] !== 'T' ? b.ic : ''}<span>${esc(b.t)}</span></b><small>${esc(b.s)}</small><i class="hxm"><s style="transform:scaleX(${Math.max(b.v ? .02 : 0, Math.min(1, b.v)).toFixed(3)})"></s></i></button>`).join('')}</div>`; }
  }
function updHis(sync) { lzRun(updHisG, sync); }
/* Exportar como video: el archivo que lo dibuja se lee hasta que se pide */
const vidGo = from => (window.vidReady || (window.vidReady = smxLoad('video.js'))).then(() => vidOpen(from)).catch(err => { window.vidReady = null; console.error(err); xpToast('No se pudo abrir el video. Intenta de nuevo.', true); });
