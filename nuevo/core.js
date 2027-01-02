/* ===== Datos ===== */
const DB = window.DB, PL = DB.plats, FM = DB.f;
const PCOL = ['#1877F2', '#E1306C', '#FF0033', '#12B5B0', '#6B7280', '#0A66C2', '#8D94A1'];
const STORIES = FM.indexOf('Stories'), IG = PL.indexOf('Instagram');
const P = DB.rows.map((r, i) => ({ i, p: r[0], w: r[1], d: r[2], f: r[3], paid: r[4], t: r[5], c: r[6], pr: r[7], reach: r[8] || 0, basic: r[9] || 0,
  er: r[10], vtr: r[11], dur: r[12], link: r[13], lab: r[19] || null, sub: r[19] && r[19][10] === 'Sí' ? 1 : 0, ia: r[19] && r[19][11] === 'Sí' ? 1 : 0, inf: r[16], nf: r[17], e: r[18], wd: r[20], sc: r[21], m: r[22], copy: r[23] || '', cm: r[24] || 0, ...(x => ({ imp: x[0], views: x[1], it: x[2], rx: x[3], cmt: x[4], sh: x[5], sv: x[6], clk: x[7], tw: x[8], erv: x[9], erl: x[10], ctr: x[11], trec: x[12], tcon: x[13], rf: x[14], rnf: x[15], rp: x[16] }))(r[25] || []) }));
const META = { vtr: 25, er: 5 }, YEAR = DB.year, LAST = Math.max(1, DB.last), PREVLAST = DB.prevLast || 0, MINW = 1 - PREVLAST, EDGE = !DB.last && DB.rows.some(r => r[22] === 1 && r[1] < 1 && r[1] + (DB.prevLast || 0) >= 52), EMPTY = !DB.last && !EDGE, MINN = 8; /* EDGE: del año solo hay lo del 1 y 2 de enero, que vive en la última semana del año anterior. Ya se pueden ver enero y el año; la semana 1 todavía no empieza */
/* La orilla del año: el 1 y 2 de enero pueden caer en la semana 53 del año que termina. La semana se queda entera (siete días juntos), pero el mes y el año van por la fecha:
   o.ey marca lo que ya es de este año aunque su semana sea del anterior, y o.ny lo que ya es del año siguiente aunque su semana sea de este. */
P.forEach(o => { if (o.m === 1 && (o.w >= 1 ? o.w : o.w + PREVLAST) >= 52) o.w >= 1 ? (o.ny = 1) : (o.ey = 1); });
const inY = o => o.ey ? true : o.w >= 1 && !o.ny, yOff = o => o.ey ? 0 : o.ny ? 1 : o.w < 1 ? -1 : 0;
const isVid = o => o.f !== STORIES && o.vtr != null && o.dur > 0 && o.dur <= 30;
const isVidAll = o => o.f !== STORIES && o.vtr != null;
const isFeed = o => o.p === IG && o.f !== STORIES && o.er != null;

/* ===== Utilidades ===== */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt = n => Math.round(n).toLocaleString('es-MX');
/* ER con views: promedio por publicación, como en la base. Si unas cuantas lo jalan (más del doble de la de en medio) también se da la de en medio */
const ervOf = l => { const v = l.filter(o => isFeed(o) && o.erv != null).map(o => o.erv), t = x => x == null ? '—' : Math.round(x).toLocaleString('es-MX') + '%', m = mean(v), d = v.length ? median(v) : null; return { v: m, t: t(m), d: m != null && v.length > 2 && m > d * 2 ? t(d) : '' }; };
const pct = (n, d = 2) => n == null ? '—' : n.toFixed(d) + '%';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const quant = (a, q) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * q, f = Math.floor(i); return s[f] + (s[Math.min(f + 1, s.length - 1)] - s[f]) * (i - f); };
const median = a => quant(a, .5);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

/* Lo típico de cada segmento: red y formato, sin Stories. Lo orgánico se compara contra lo orgánico y lo que lleva pauta contra lo que lleva pauta
   (segKey): la pauta cambia el alcance y con él las tasas, así que mezclarlas castigaría a una de las dos. */
const segKey = o => o.p + '|' + o.f + (o.paid ? '|$' : '');
const SEG = {};
{ const mk = list => { const g = {}; list.filter(o => o.f !== STORIES).forEach(o => { const k = segKey(o); (g[k] ||= { er: [], vtr: [] }); if (o.er != null) g[k].er.push(o.er); if (o.vtr != null) g[k].vtr.push(o.vtr); }); return g; };
  const cur = mk(P.filter(o => o.w >= 1)), prev = mk(P.filter(o => o.w < 1));
  new Set([...Object.keys(cur), ...Object.keys(prev)]).forEach(k => { const c = cur[k] || { er: [], vtr: [] }, p = prev[k] || { er: [], vtr: [] }, er = c.er.length >= MINN ? c.er : p.er, vtr = c.vtr.length >= MINN ? c.vtr : p.vtr;
    SEG[k] = { er, vtr, mer: er.length >= MINN ? median(er) : null, mvtr: vtr.length >= MINN ? median(vtr) : null, base: c.er.length >= MINN ? YEAR : YEAR - 1 }; }); }
P.forEach(o => { const s = SEG[segKey(o)]; o.ix = (s && s.mer && o.er != null) ? o.er / s.mer : null; o.vx = (s && s.mvtr && o.vtr != null) ? o.vtr / s.mvtr : null; });

/* Etiquetas creativas. Las que ya tienen datos en la BDD se leen de ahí; las demás solo aparecen en modo ejemplo. */
const LABELS = [
  { k: 'Subtítulos', vals: ['Sí', 'No'], q: '¿Los subtítulos ayudan al resultado?' },
  { k: 'IA', vals: ['Sí', 'No'], q: '¿Cómo rinde el contenido hecho con IA?' },
  { k: 'Intención', vals: ['Informar', 'Entretener', 'Inspirar', 'Vender'], q: '¿Qué intención del contenido rinde más?' },
  { k: 'Signal', vals: ['Deporte', 'Música', 'Humor de oficina', 'Temporada'], q: '¿Qué contexto cultural mueve el ER y cuándo?' },
  { k: 'Acción que pide', vals: ['Comentar', 'Compartir', 'Ir al link', 'Ninguna'], q: '¿Qué llamado a la acción rinde más?' },
  { k: 'Beneficio principal', vals: ['Cámara', 'Galaxy AI', 'Batería', 'Diseño'], q: '¿Qué beneficio del producto conecta mejor?' },
  { k: 'Estructura', vals: ['Situación y giro', 'Lista', 'Tutorial', 'Antes y después'], q: '¿Qué forma de contar retiene más?' },
  { k: 'Gancho visual', vals: ['Rostro', 'Producto en mano', 'Texto grande', 'Acción'], q: '¿Qué primeros segundos sostienen el VTR?' },
  { k: 'Edición', vals: ['Cortes rápidos', 'Plano secuencia', 'Animación', 'Mixta'], q: '¿Qué ritmo de edición funciona por red?' },
  { k: 'Recurso dominante', vals: ['Persona', 'Producto', 'Texto', 'Gráficos'], q: '¿Persona, producto o texto en pantalla?' },
  { k: 'Voz', vals: ['Creador', 'Voz en off', 'Sin voz', 'Marca'], q: '¿Quién habla y cómo cambia el resultado?' },
  { k: 'Música', vals: ['Tendencia', 'Original', 'Ambiental', 'Sin música'], q: '¿Qué tipo de audio acompaña a lo que rinde?' },
];
/* Modo ejemplo: asigna valores simulados a las semanas 40 a 51 para poder ver las vistas llenas. Nunca se mezcla con lo real sin aviso. */
const rnd = n => { let x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
LABELS.forEach((L, li) => { const k = DB.labs.indexOf(L.k), cnt = {}; P.forEach(o => { if (o.w >= 1 && o.lab && o.lab[k]) cnt[o.lab[k]] = (cnt[o.lab[k]] || 0) + 1; });
  const vals = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 6);
  if (vals.length) { L.real = 1; L.vals = vals; L.get = o => { const i = o.lab ? vals.indexOf(o.lab[k]) : -1; return i < 0 ? null : i; }; return; }
  L.get = o => { if (o.w < Math.max(1, LAST - 11) || o.paid || o.f === STORIES) return null; const b = (o.ix || 1) > 1.15 ? .35 : 0, r = rnd(o.i * 13 + li * 7); return Math.min(3, Math.floor((r * (1 - b) + (li % 2 ? b : 0)) * 4)); }; });

/* Meses: la semana 1 empieza el domingo que dice la base (DB.w1: fecha contra número de semana); sin capturas, el domingo de la semana que contiene el 1 de enero, o el siguiente si esa semana ya es la 53 del año anterior (2027 empieza el 3 de enero).
   Un post de fines de diciembre que cae en las semanas 1 o 2 cuenta para enero. Uno del 1 o 2 de enero que cae en la semana 53 se queda en esa semana, pero cuenta para enero y para el año nuevo. */
const MES = [, 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const W1D = (() => { if (DB.w1) return new Date(DB.w1[0], DB.w1[1], DB.w1[2]); const d = new Date(YEAR, 0, 1); d.setDate(d.getDate() - d.getDay() + (d.getDay() > 4 ? 7 : 0)); return d; })(), W1 = W1D.getTime(), NWY = DB.nw || 52, wkOf = t => Math.floor(Math.round((t - W1) / 864e5) / 7) + 1;
const mo = o => o.m === 12 && (o.w >= 1 ? o.w : o.w + PREVLAST) <= 2 ? 1 : o.m;
/* Los días que forman un mes en las gráficas día por día: los del calendario y, si la base trae publicaciones de la orilla del año que cuentan para ese mes (28 al 31 de diciembre en enero), también esos */
const moDays = (M, y = YEAR) => { const l = Array.from({ length: new Date(y, M, 0).getDate() }, (_, i) => new Date(y, M - 1, i + 1)); if ((M !== 1 && M !== 12) || y !== YEAR) return l;
  const x = new Set(); P.forEach(o => { if (o.w >= 1 && o.m !== M && mo(o) === M) x.add(+o.d.slice(0, 2)); }); const e = [...x].sort((a, b) => a - b); if (!e.length) return l;
  return M === 1 ? Array.from({ length: 32 - e[0] }, (_, i) => new Date(y - 1, 11, e[0] + i)).concat(l) : l.concat(Array.from({ length: e[e.length - 1] }, (_, i) => new Date(y + 1, 0, i + 1))); };
const dKey = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
const monRange = M => { const r = [Math.max(1, wkOf(new Date(YEAR, M - 1, 1).getTime())), Math.min(LAST, wkOf(new Date(YEAR, M, 0).getTime()))]; r.m = M; r.ms = [M]; return r; };
/* Varios meses: el rango cubre del primero al último y r.ms dice cuáles cuentan (pueden ir salteados) */
const monsRange = ms => { if (ms.length === 1) return monRange(ms[0]); const r = [monRange(ms[0])[0], monRange(ms[ms.length - 1])[1]]; r.ms = ms; return r; };
const monTxt = ms => { const n = ms.length; return n === 1 ? MES[ms[0]] : ms[n - 1] - ms[0] === n - 1 ? MES[ms[0]] + ' a ' + MES[ms[n - 1]] : n <= 3 ? ms.slice(0, -1).map(m => MES[m]).join(', ') + ' y ' + MES[ms[n - 1]] : n + ' meses'; };
const monOfWeek = w => { const d = new Date(W1 + (w - 1) * 6048e5 + 3 * 864e5); return d.getFullYear() < YEAR ? 1 : d.getFullYear() > YEAR ? 12 : d.getMonth() + 1; };
const MLAST = P.reduce((a, o) => inY(o) && mo(o) > a ? mo(o) : a, 1);
/* ===== Estado ===== */
/* Al abrir, el tablero arranca siempre en la última semana con datos. La vista anterior solo se respeta si la recarga fue del propio tablero (datos nuevos, cambio de año) o si se abrió una liga copiada (lleva «l=1»). KEEP lo decide loader.js antes de elegir el año. */
const KEEP = !!window.SMXKEEP;
const S = { space: 'hoy', pt: EDGE ? 'm' : EMPTY || LAST < 4 ? 'w' : 'm', end: LAST, mon: MLAST, pauta: 'all', flt: {}, vara: 'er', dense: false, ej: false, pin: {}, cmp: [] };
try { Object.assign(S, JSON.parse(localStorage.getItem('smx-proto') || '{}')); S.flt = {}; S.pin = {}; S.cmp = []; S.ej = false; } catch (e) {}
if (!KEEP) { Object.assign(S, { pt: 'w', end: LAST, mon: MLAST, pauta: 'all' }); delete S.mons; }
if (!(S.end >= 1 && S.end <= LAST) || S.yr !== YEAR) S.end = LAST; const normMons = a => { const s = [...new Set((Array.isArray(a) ? a : [a]).map(Number).filter(m => m >= 1 && m <= MLAST))].sort((x, y) => x - y); return s.length ? s : [MLAST]; };
if (EDGE && S.pt === 'w') S.pt = 'm'; S.mons = S.yr !== YEAR ? [MLAST] : normMons(S.mons || S.mon); delete S.mon; S.yr = YEAR;
/* S.mon sigue existiendo para elegir un solo mes; S.mons es la lista completa */
Object.defineProperty(S, 'mon', { get: () => S.mons[S.mons.length - 1], set: v => { S.mons = normMons(v); } });
const fixPt = () => { if (S.pt === '4') { S.pt = 'm'; S.mon = Math.min(MLAST, monOfWeek(S.end)); } else if (!['w', 'm', 'y'].includes(S.pt)) S.pt = 'y'; }; fixPt();
const save = () => { try { localStorage.setItem('smx-proto', JSON.stringify({ space: S.space, pt: S.pt, end: S.end, mons: S.mons, yr: YEAR, pauta: S.pauta, dense: S.dense, vara: S.vara })); } catch (e) {}
  if (LK.lock) return; const hs = linkBase() + '?' + linkQ(); if (location.hash.slice(1) !== hs) history.replaceState(null, '', '#' + hs); };
/* En teléfono, guardar la vista y escribir la dirección esperan a que nada se mueva: Safari tarda en hacerlo y caía a media animación */
let svT = 0, svP = false; const saveSoon = () => { if (!TCH) return save(); svP = true; clearTimeout(svT); svT = setTimeout(restRun, 500, () => { svP && (svP = false, save()); }); };
addEventListener('pagehide', () => { svP && (svP = false, save()); });
/* ===== Ligas: la dirección lleva la vista completa (espacio, periodo, pauta, año, filtros y, si hay, la pieza abierta) =====
   Los filtros viajan por nombre, no por posición, para que la liga siga sirviendo cuando la base crece. */
const LK = { k: null, q0: null, lock: false };
const h36 = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); };
const pKey = o => o._k || (o._k = h36(o.p + '|' + o.w + '|' + o.d + '|' + (o.link || o.f + '|' + o.reach + '|' + o.basic)));
const linkBase = () => [S.space, S.pt, 's' + S.end + 'm' + S.mons.join('.'), S.pauta].join('-');
const linkQ = (x = {}) => { const q = ['y=' + YEAR], fk = typeof FL === 'undefined' ? [] : Object.keys(S.flt).filter(k => k !== 'lx' && FL[k] && S.flt[k] && S.flt[k].length);
  if (fk.length) q.push('f=' + fk.map(k => k + ':' + S.flt[k].map(i => encodeURIComponent(FL[k][1][i])).join(',')).join(';')); if (typeof LENS !== 'undefined' && S.flt.lx && LENS.on()) q.push('lx=' + encodeURIComponent(LENS.t)); const k = x.k || LK.k; if (k) q.push('k=' + k); if (x.t) q.push('t=' + x.t); return q.join('&'); };
const linkURL = x => location.origin + location.pathname + '#' + linkBase() + '?' + linkQ(x) + '&l=1';
const linkParse = hs => { const m = String(hs || '').replace(/^#/, '').match(/^(hoy|res|rep|cre|map|ctl|his)-(w|m|y)-s(\d+)(?:m([\d.]+))?-(all|org|paid)(?:\?(.*))?$/); if (!m) return null; const q = {}; (m[6] || '').split('&').forEach(p => { const i = p.indexOf('='); if (i > 0) q[p.slice(0, i)] = p.slice(i + 1); });
  return { space: m[1], pt: m[2], end: +m[3], mons: m[4] ? m[4].split('.') : null, pauta: m[5], q }; };
const linkState = L => { Object.assign(S, { space: L.space, pt: L.pt, end: Math.min(LAST, Math.max(1, L.end)), pauta: L.pauta }); if (L.mons) S.mons = normMons(L.mons); };
/* Cambiar de año recarga la página: la liga se queda sin año para que no regrese al anterior */
const goYear = (y, wait) => { LK.lock = true; try { localStorage.setItem('smx-year', y); sessionStorage.setItem('smx-keep', '1'); } catch (e) {} history.replaceState(null, '', '#' + linkBase()); setTimeout(() => location.reload(), wait || 0); };
/* Una pregunta para EMA en la dirección: «#ema=ER%20básico%20de%20Instagram» abre su ventana con la pregunta hecha (así la llama el menú de la hoja).
   Va después del # para que nunca viaje a un servidor. Solo pregunta: si la frase pide hacer algo, EMA espera el clic de siempre. */
const emaQ = hs => { const m = String(hs || '').match(/^#ema(?:=(.*))?$/); if (!m) return null; try { return decodeURIComponent((m[1] || '').replace(/\+/g, ' ')).trim().slice(0, 300); } catch (e) { return ''; } };
let EMAQ = emaQ(location.hash);
(() => { const L = linkParse(location.hash); if (!L) return; if (KEEP) { linkState(L); LK.q0 = L.q; } else S.space = L.space; })();
/* El periodo es una semana, uno o varios meses, o el año completo. Un rango de meses lleva además cuáles son (r.ms) para contar solo sus publicaciones. */
const yrR = () => { const r = [1, LAST]; r.y = 1; return r; }; /* el año completo, por fecha: no es lo mismo que las semanas 1 a la última */
const range = () => S.pt === 'y' ? yrR() : S.pt === 'm' ? monsRange(S.mons) : [S.end, S.end];
const prevRange = () => { if (S.pt === 'y') return null; if (S.pt === 'm') { const ms = S.mons, n = ms.length; if (ms[n - 1] - ms[0] !== n - 1) return null; if (ms[0] - n >= 1) return monsRange(ms.map(m => m - n)); if (n > 1 || MINW > 0) return null; const r = [MINW, 0]; r.m = 12; r.ms = [12]; return r; } return S.end - 1 < MINW ? null : [S.end - 1, S.end - 1]; };
/* Filtros: cada dimensión guarda una lista de valores elegidos; vacío = todos */
const passF = o => { for (const k in S.flt) if (!S.flt[k].includes(o[k])) return false; return true; };
const fHas = (k, v) => !!S.flt[k] && S.flt[k].includes(v), fOnly = k => S.flt[k] && S.flt[k].length === 1 ? S.flt[k][0] : null;
const passA = o => S.pauta === 'all' || (S.pauta === 'org') === !o.paid;
/* Las piezas se ordenan por su ER básico o VTR real; «N× lo normal» es contexto y se corta en 10 (con bases muy chicas la razón se dispara). A igualdad, primero la de más interacciones básicas
   o, entre las más bajas, la de más alcance */
const rawK = key => key === 'ix' ? 'er' : 'vtr', xN = v => v == null ? '' : (v >= 10 ? 'más de 10' : v.toFixed(1)) + '×';
const byTop = key => { const k = rawK(key); return (a, b) => b[k] - a[k] || (b.basic || 0) - (a.basic || 0); }, byLow = key => { const k = rawK(key); return (a, b) => a[k] - b[k] || (b.reach || 0) - (a.reach || 0); };
/* La pauta elegida, en palabras: «publicaciones» + paA() → «publicaciones orgánicas», «publicaciones con pauta» o «publicaciones» */
const paA = (g = 'as') => S.pauta === 'org' ? ' orgánic' + g : S.pauta === 'paid' ? ' con pauta' : '', paEy = () => S.pauta === 'org' ? 'solo orgánico' : S.pauta === 'paid' ? 'solo pauta' : 'con y sin pauta';
/* ¿La publicación entra en el periodo? Una semana o un tramo de semanas va por número de semana; un mes o el año, por fecha */
const inR = (o, r) => r.y ? inY(o) : !r.ms ? o.w >= r[0] && o.w <= r[1] : r[1] >= 1 ? (o.ey ? r.ms.includes(1) : !o.ny && o.w >= r[0] && o.w <= r[1] && r.ms.includes(mo(o))) : !o.ey && o.w >= r[0] && o.w <= r[1] && r.ms.includes(mo(o));
const poolRaw = r => P.filter(o => inR(o, r) && passF(o) && passA(o));
/* La selección se guarda por combinación de periodo, pauta y filtros: cada tarjeta la pide y recorrer toda la base cada vez era lo más caro de un cambio. Se entrega una copia, porque hay quien la ordena. */
const POOLC = new Map();
const pool = (r, extra) => { let k = r[0] + '|' + r[1] + '|' + (r.ms || '') + (r.y ? 'y' : '') + '|' + S.pauta; for (const f in S.flt) k += '|' + f + ':' + S.flt[f].join('\u0001'); let a = POOLC.get(k); if (!a) { POOLC.size > 60 && POOLC.clear(); POOLC.set(k, a = poolRaw(r)); } return extra ? a.filter(extra) : a.slice(); };
const wkTxt = w => w >= 1 ? 'S' + w : `S${w + PREVLAST} de ${YEAR - 1}`;
const rangeTxt = r => r.ms ? monTxt(r.ms) + (r[1] < 1 ? ' de ' + (YEAR - 1) : '') : r[0] === r[1] ? wkTxt(r[0]) : r[1] < 1 ? `S${r[0] + PREVLAST} a S${r[1] + PREVLAST} de ${YEAR - 1}` : `${wkTxt(r[0])} a S${r[1]}`;
/* Un periodo que todavía no termina no se lee como caída: devuelve hasta qué día van sus publicaciones, o vacío si ya cerró. Vale para la última semana y el último mes con datos */
const CUTD = (() => { const m = /^(\d+) (\w{3})/.exec(DB.cut || ''), k = m ? ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'].indexOf(m[2]) : -1; return k < 0 ? null : new Date(YEAR + (k === 0 && LAST > 50 ? 1 : k === 11 && LAST < 3 ? -1 : 0), k, +m[1]); })();
const enCurso = r => { if (!CUTD || r[1] !== LAST) return ''; const m = r.ms ? r.ms[r.ms.length - 1] : 0, end = m ? new Date(YEAR, m, 0) : new Date(W1D.getFullYear(), W1D.getMonth(), W1D.getDate() + LAST * 7 - 1), hoy = new Date(); hoy.setHours(0, 0, 0, 0); return end >= hoy && CUTD < end ? DB.cut : ''; };
const capT = r => { const t = rangeTxt(r); return t[0].toUpperCase() + t.slice(1); };

/* ===== Muelles: posición y velocidad por valor; una interrupción conserva la inercia ===== */
/* Medidas de la ventana guardadas (leerlas a media actualización obliga al navegador a acomodar la página en ese momento) y lecturas agrupadas:
   lo que necesita medir algo recién pintado lo pide con rd(); al empezar el siguiente cuadro se hacen primero todas las lecturas y luego todas las escrituras,
   así la página se acomoda una sola vez por cuadro. FONTS es la promesa de tipografías lista, pedida una sola vez. */
/* Barra lateral plegada o abierta. Son dos clases aparte, y no una sola en body: el estado de adentro vive en la propia barra, así plegarla restila sus cien elementos
   y no los mil y tantos de la página (con una clase en body, reglas como `.sit>span` obligan a revisar todos los `span`) */
const sideMn = on => { const c = document.body.classList; if (on == null) return c.contains('sdP'); c.toggle('sdP', on); $('#side').classList.toggle('sdm', on); return on; };
let VW = innerWidth, VH = innerHeight, RWV = 0; addEventListener('resize', () => { VW = innerWidth; VH = innerHeight; RWV++; });
const FONTS = document.fonts ? document.fonts.ready : Promise.resolve(); FONTS.then(() => RWV++);
const RDQ = []; let rdT = 0;
function rd(read) { RDQ.push(read); if (!rdT) rdT = requestAnimationFrame(() => { rdT = 0; const w = RDQ.splice(0).map(f => { try { return f(); } catch (e) { setTimeout(() => { throw e; }); } }); w.forEach(f => { if (typeof f === 'function') try { f(); } catch (e) { setTimeout(() => { throw e; }); } }); }); }
/* Lo que ya se pidió leer se atiende antes de que alguien escriba en este cuadro: la página sigue acomodada y leer no cuesta */
function rdNow() { if (!rdT) return; cancelAnimationFrame(rdT); rdT = 0; const w = RDQ.splice(0).map(f => { try { return f(); } catch (e) { setTimeout(() => { throw e; }); } }); w.forEach(f => { if (typeof f === 'function') try { f(); } catch (e) { setTimeout(() => { throw e; }); } }); }
/* Un solo oyente para bajar por la página: primero todos leen y luego todos escriben. Con uno por pieza, el segundo leía lo que el primero acababa de cambiar y el navegador
   volvía a acomodar la página entera a medio desplazamiento */
const SCR = [], onScr = f => SCR.push(f); addEventListener('scroll', () => { const y = scrollY; SCR.map(f => f(y)).forEach(f => typeof f === 'function' && f()); }, { passive: true });
const SP = new Map(), REST = new WeakMap(); let raf = 0, last = 0, LZOFF = false;
/* Reposo. Safari no tiene requestIdleCallback y ahí el trabajo de fondo (dejar listas las lecturas de Creatividad, revisar gráficas, comparar la base) corría cada 60 ms aunque
   la página se estuviera moviendo: de ahí salían los tropiezos en iPhone. restRun(fn) espera a que nadie haya tocado ni movido nada en un rato y entonces corre un solo pedacito.
   stir(ms) avisa que algo va a estar en movimiento ese tiempo. */
const TCH = VW <= 640 || matchMedia('(pointer: coarse)').matches; let MOVT = 0;
const stir = ms => { MOVT = Math.max(MOVT, performance.now() + ms); }, resting = () => performance.now() > MOVT && !SP.size && !document.hidden && !window.ESCENA; /* ESCENA: hay una escena de EMA a pantalla completa */
['scroll', 'touchstart', 'touchmove', 'pointerdown', 'wheel', 'keydown'].forEach(t => addEventListener(t, () => stir(TCH ? 1400 : 500), { passive: true, capture: true }));
function restRun(fn, max = 20000) { const t0 = performance.now(), go = () => { if (!resting() && performance.now() - t0 < max) return void setTimeout(go, 160); window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 1500 }) : fn(null); }; setTimeout(go, 30); }
/* Una ventana en teléfono se llena por partes, una por cuadro, mientras va subiendo: ningún cuadro carga con todo. En computadora entra completa, como siempre. */
function stage(el, fns) { if (!TCH || RM) return fns.forEach(f => f()); const id = el._st = {}; let i = 0;
  const n = () => { if (el._st !== id || !el.isConnected) return; const t = performance.now(); do fns[i++](); while (i < fns.length && performance.now() - t < 2.5); i < fns.length && requestAnimationFrame(n); }; requestAnimationFrame(n); }
const KIND = { suave: { k: 120, c: 22 }, agil: { k: 260, c: 23 }, elastico: { k: 110, c: 15 } };
function spring(key, to, apply, o = {}) {
  const kd = KIND[o.kind || 'suave']; let st = SP.get(key); const seen = !!st || REST.has(key);
  if (!st) { st = { x: REST.get(key) ?? o.from ?? to, v: 0 }; SP.set(key, st); } REST.set(key, to);
  Object.assign(st, { to, apply, k: o.k || kd.k, c: o.c || kd.c, t0: performance.now() + (o.delay || 0), done: o.done });
  if (RM || LZOFF) { st.x = to; apply(to, 0); SP.delete(key); o.done && o.done(); return; }
  /* Continuidad: una marca que ya estaba a la vista sigue desde donde está aunque su tarjeta se haya rearmado; nunca pasa por cero mientras espera su turno */
  if (seen) apply(st.x, st.v);
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
}
function tick(now) {
  const dt = Math.min(.032, (now - last) / 1000); last = now; let live = 0;
  SP.forEach((s, key) => { if (now < s.t0) { live++; return; }
    for (let i = 0; i < 2; i++) { const a = -s.k * (s.x - s.to) - s.c * s.v; s.v += a * dt / 2; s.x += s.v * dt / 2; }
    const sc = Math.max(1, Math.abs(s.to));
    if (Math.abs(s.x - s.to) < .002 * sc && Math.abs(s.v) < .05 * sc) { s.x = s.to; s.apply(s.x, 0); SP.delete(key); s.done && s.done(); } else { s.apply(s.x, s.v); live++; } });
  raf = live ? requestAnimationFrame(tick) : 0;
}
/* Tiempos de la coreografía: control, cifras, gráfica, titular. */
const T = { num: 80, chart: 160, head: 240 };

/* Cifra que cuenta (enteros grandes) */
function count(el, to, dec = 0, suf = '') { const f = v => (dec ? Math.max(0, v).toFixed(dec) : fmt(Math.max(0, v))) + suf, fin = f(to); spring(el, to, v => numTx(el, f(v), fin), { from: 0, delay: T.num }); }
/* Cifra que cuenta sin moverse: mientras cuenta, cada signo va en una casilla con el ancho del signo final que le toca, contadas desde la derecha (unidades con unidades).
   Así la cifra mide lo mismo de principio a fin y no empuja a sus vecinos ni baila si está centrada; al terminar queda como texto normal.
   Toda cifra que cambie cuadro a cuadro se escribe con numTx(el, textoDeEsteCuadro, textoFinal), nunca con textContent */
function numTx(el, str, fin) {
  if (str === fin || RM) { el._ns = null; if (el.textContent !== fin || el.firstElementChild) el.textContent = fin; return; }
  let sl = el._ns; if (!sl || el._nf !== fin || sl[0].parentNode !== el) { el._nf = fin; el.textContent = fin; const ws = [...fin].map(c => rollW(el, c)); el.innerHTML = ws.map(w => `<i class="ns" style="width:${w.toFixed(4)}em"></i>`).join(''); sl = el._ns = [...el.children]; sl.forEach(i => i._c = ''); }
  const ch = [...str], n = sl.length, d = ch.length - n;
  for (let i = 0; i < n; i++) { const c = i === 0 && d > 0 ? ch.slice(0, d + 1).join('') : ch[i + d] || ''; if (sl[i]._c !== c) { sl[i]._c = c; sl[i].textContent = c; } }
}
/* Dígitos que ruedan (cifras cortas). Cada columna toma el ancho real de su cifra: así el 1 no deja hueco. */
const rollCv = document.createElement('canvas').getContext('2d');
const rollM = new Map();
/* La letra de una cifra depende de dónde está, no de cuál es: se guarda por lugar, para no preguntar estilos a medio armado cada vez que se vuelve a un espacio */
const rollF = new Map(), rollK = el => { let k = RWV + '|' + el.className, e = el.parentElement; for (let i = 0; e && i < 5 && e !== document.body; i++, e = e.parentElement) k += '|' + e.className + (e.id ? '#' + e.id : ''); return k; };
const rollG = el => { if (el._rv === RWV) return true; const f = el.isConnected && rollF.get(rollK(el)); if (!f) return false; el._rf = f; el._rv = RWV; return true; };
function rollW(el, c) { if (el._rv !== RWV) { const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize) || 16; el._rv = RWV; el._rf = [`${cs.fontWeight} ${fs}px ${cs.fontFamily}`, fs, (parseFloat(cs.letterSpacing) || 0) / fs]; if (el.isConnected) { rollF.size > 300 && rollF.clear(); rollF.set(rollK(el), el._rf); } }
  const f = el._rf, k = RWV + f[0] + c; let w = rollM.get(k); if (w == null) { rollCv.font = f[0]; w = rollCv.measureText(c).width / f[1]; rollM.set(k, w); } return w + f[2]; }
function roll(el, txt) {
  const chars = [...txt], dig = '<b>' + [0,1,2,3,4,5,6,7,8,9].map(d => `<span>${d}</span>`).join('') + '</b>'; el._txt = txt;
  if (el.dataset.len != chars.length) { el.dataset.len = chars.length; el.innerHTML = chars.map(c => /\d/.test(c) ? `<i>${dig}</i>` : `<i><b><span>${esc(c)}</span></b></i>`).join(''); }
  el.setAttribute('aria-label', txt);
  const known = rollG(el); known || rd(() => { const ws = [...(el._txt || '')].map(c => rollW(el, c)); return () => ws.forEach((w, i) => el.children[i] && (el.children[i].style.width = w.toFixed(4) + 'em')); });
  chars.forEach((c, i) => { const col = el.children[i]; if (known) col.style.width = rollW(el, c).toFixed(4) + 'em'; const b = col.firstChild; if (!/\d/.test(c)) { if (b.children.length !== 1) col.innerHTML = '<b><span></span></b>'; col.firstChild.firstChild.textContent = c; col.firstChild.style.transform = ''; return; }
    if (b.children.length !== 10) col.innerHTML = dig; const strip = col.firstChild;
    spring(strip, +c, v => { strip.style.transform = `translateY(${-v}em)`; }, { from: 0, kind: 'agil', k: 170, c: 20, delay: T.num + (chars.length - i) * 25 }); });
  if (!el._fonts && document.fonts) { el._fonts = 1; FONTS.then(() => el._txt && [...el._txt].forEach((c, i) => el.children[i] && (el.children[i].style.width = rollW(el, c).toFixed(4) + 'em'))); }
}
/* Un solo juego de iconos. Los signos que el tablero usa como icono (✓ ▲ ▼ ↗ ← → ↑ ↓ ✕ ⋯ ▶ ❚❚ ★ ≈) no existen en Poppins ni en Montserrat,
   así que cada sistema los pintaba con otra letra. Al pintarse se cambian por el mismo trazo de los demás iconos. Los textos de la gente no se tocan */
const GI = { '✓': ['', '<path d="M5 12.6l4.4 4.4L19 7.4"/>'], '▲': ['f t', '<path d="M12 6.5l6.8 11H5.2z"/>'], '▼': ['f t', '<path d="M12 17.5L5.2 6.5h13.6z"/>'], '↗': ['', '<path d="M7.5 16.5l9-9M9.5 7.5h7v7"/>'],
  '←': ['', '<path d="M19 12H5.5M11 6.5L5.5 12l5.5 5.5"/>'], '→': ['', '<path d="M5 12h13.5M13 6.5l5.5 5.5-5.5 5.5"/>'], '↑': ['', '<path d="M12 19V5.5M6.5 11L12 5.5l5.5 5.5"/>'], '↓': ['', '<path d="M12 5v13.5M6.5 13l5.5 5.5 5.5-5.5"/>'],
  '✕': ['', '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'], '⋯': ['f', '<circle cx="5.5" cy="12" r="1.1"/><circle cx="12" cy="12" r="1.1"/><circle cx="18.5" cy="12" r="1.1"/>'], '▶': ['f', '<path d="M8.5 6.2v11.6L18 12z"/>'],
  '❚❚': ['f', '<path d="M7.5 6.5h2.4v11H7.5zM14.1 6.5h2.4v11h-2.4z"/>'], '★': ['f', '<path d="M12 4.6l2.3 4.7 5.2.7-3.8 3.6.9 5.1L12 16.3l-4.6 2.4.9-5.1-3.8-3.6 5.2-.7z"/>'], '≈': ['', '<path d="M5 9.6c2.3-2.4 4.7 2.4 7 0s4.7-2.4 7 0M5 15.2c2.3-2.4 4.7 2.4 7 0s4.7-2.4 7 0"/>'] },
  GIR = /❚❚|[✓▲▼↗←→↑↓✕⋯▶★≈]/, GIX = 'blockquote,textarea,input,.fcp,.kec,.cv,#ksK,.kqc blockquote,[contenteditable]' + ',.kabc p,.mst b,.pal b,.gi,svg,pre,code,script,style', GIT = {};
function giNode(n) { const t = n.data, p = n.parentElement; if (!p || !GIR.test(t) || p.closest(GIX) && !p.closest('.cplay')) return; const f = document.createDocumentFragment(), re = /❚❚|[✓▲▼↗←→↑↓✕⋯▶★≈]/g; let last = 0, m;
  while ((m = re.exec(t))) { if (m.index > last) f.appendChild(document.createTextNode(t.slice(last, m.index))); const k = m[0]; if (!GIT[k]) { const tp = document.createElement('template'); tp.innerHTML = `<svg class="gi ${GI[k][0]}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${GI[k][1]}</svg>`; GIT[k] = tp.content.firstChild; } f.appendChild(GIT[k].cloneNode(true)); last = re.lastIndex; }
  if (last < t.length) f.appendChild(document.createTextNode(t.slice(last))); n.replaceWith(f); }
function giDom(root) { if (!root) return; if (root.nodeType === 3) return giNode(root); if (root.nodeType !== 1) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; let n; while ((n = w.nextNode())) if (GIR.test(n.data)) l.push(n); l.forEach(giNode); }
/* Concordancia: «1 posts» se lee «1 post». Un solo lugar para todo el tablero, porque las frases se arman en muchos sitios. */
const SG1 = { posts: 'post', videos: 'video', publicaciones: 'publicación', piezas: 'pieza', copys: 'copy', semanas: 'semana', redes: 'red', cuentas: 'cuenta', puntos: 'punto', veces: 'vez', formatos: 'formato', contenidos: 'contenido' },
  SGR = new RegExp('(?<![\\d.,])\\b1 (' + Object.keys(SG1).join('|') + ')\\b( orgánic[oa]s| nuev[oa]s)?', 'g');
const SGX = 'blockquote,textarea,input,.fcp,.kec,.cv,#ksK,.kqc blockquote,[contenteditable]';
const sg1 = t => t.indexOf('1 ') < 0 ? t : t.replace(SGR, (m, u, adj) => '1 ' + SG1[u] + (adj ? adj.slice(0, -1) : ''));
/* Un texto recién pintado: concordancia («1 video», no «1 videos») y los puntos que separan datos se quedan al final de su renglón, así ninguno empieza con «·»; la cifra que sigue va junto a su unidad («58 videos» no se parte) */
function txFix(n) { const t = n.data; if (t.length < 4) return; let f = t.indexOf('1 ') >= 0 ? sg1(t) : t; if (f.indexOf(' · ') >= 0) f = f.replace(/ · ([\d,.]+) (?=[a-záéíóúñ])/gi, '\u00a0· $1\u00a0').replace(/ · /g, '\u00a0· '); if (f !== t && !(n.parentElement && n.parentElement.closest(SGX))) n.data = f; }
function sgDom(root) { if (!root) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) txFix(n);
  $$('[aria-label*="1 "]', root).forEach(e => { const t = e.getAttribute('aria-label'), f = sg1(t); if (f !== t) e.setAttribute('aria-label', f); }); }
/* Titular: solo cambian las palabras que cambian */
function head(el, txt) { txt = sg1(txt);
  if (el.dataset.t === txt) return; const old = (el.dataset.t || '').split(' '), nw = txt.split(' '), first = !el.dataset.t; el.dataset.t = txt;
  /* El texto nuevo se pone de una vez y solo su animación espera su turno: antes el titular cambiaba 240 ms después que el resto, y si pasaba de dos renglones a uno la tarjeta entera daba un brinco tardío */
  const wait = first || RM ? 0 : 90;
  el.innerHTML = nw.map((w, i) => `<span class="wd${!first && old[i] !== w ? ' chg' : ''}" style="animation-delay:${wait + i * 18}ms">${esc(w)}${i < nw.length - 1 ? ' ' : ''}</span>`).join('');
}
/* Avisa cuando un control cambia de ancho por la razón que sea (la barra lateral se abre, entra la ficha a un lado, llega la tipografía) y no solo cuando cambia la ventana: así ninguna pastilla se queda en el lugar viejo */
const wRO = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => { const t = e.target, w = Math.round(e.contentRect.width); if (t._rw !== w) { t._rw = w; w && t._rf && t._rf(); } })) : null;
const onWide = (el, f) => { if (el._rf) return; el._rf = f; wRO && wRO.observe(el); };
/* Control segmentado con pastilla que se estira */
function seg(el, on) {
  const th = $('.thumb', el), kx = {}, kw = {};
  const mv = () => rd(() => { const b = $('[aria-pressed="true"]', el); if (!b) return; const bw = b.offsetWidth, bx = b.offsetLeft; return () => { spring(kw, bw, w => th.style.width = w + 'px', { kind: 'agil' });
    spring(kx, bx, (x, v) => { const st = Math.min(.22, Math.abs(v) / 2600); th.style.transform = `translateX(${x}px) scaleX(${1 + st}) scaleY(${1 - st * .35})`; }, { kind: 'agil' }); }; });
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', el).forEach(x => x.setAttribute('aria-pressed', x === b)); mv(); on(b); });
  addEventListener('resize', mv); onWide(el, mv); FONTS.then(mv); mv();
  return v => { $$('button', el).forEach(x => x.setAttribute('aria-pressed', Object.values(x.dataset)[0] === v)); mv(); };
}
/* Tooltip único con peso */
const tipEl = $('#tip'), tk = {}; let tipOn = false;
function tip(html, x, y) { tipEl.innerHTML = sg1(html); const w = tipEl.offsetWidth, hh = tipEl.offsetHeight; const tx = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)), ty = Math.max(8, y - hh - 14);
  const put = () => { tipEl.style.transform = `translate(${tk.x}px,${tk.y}px)`; };
  /* Al aparecer se coloca en su sitio de una vez; solo al moverse entre marcas viaja con peso */
  if (!tipOn) { [tipEl, tk].forEach(k => { REST.delete(k); SP.delete(k); }); tk.x = tx; tk.y = ty; tipOn = true; put(); }
  spring(tipEl, tx, v => { tk.x = v; put(); }, { from: tx, k: 420, c: 34 }); spring(tk, ty, v => { tk.y = v; put(); }, { from: ty, k: 420, c: 34 }); tipEl.style.opacity = 1; }
function untip() { tipEl.style.opacity = 0; tipOn = false; }
/* Toque: círculo gris */
addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || RM) return; const r = b.getBoundingClientRect(), i = document.createElement('i'); i.className = 'rip'; i.style.left = e.clientX - r.left + 'px'; i.style.top = e.clientY - r.top + 'px'; b.appendChild(i); setTimeout(() => i.remove(), 600); });
/* Solo toca el DOM si el contenido cambió: lo que ya está a la vista (reproductores incluidos) no se rearma ni vuelve a cargar */
function setH(el, html) { if (el._h === html && el.firstChild) return false; window.cvPark && cvPark(el); el._h = html; const v = window.vjA && vjA(el); el.innerHTML = html; v && v(); return true; }
/* Filas que se reacomodan */
function flip(container, sel, mutate) { const first = new Map($$(sel, container).map(e => [e.dataset.key, e.getBoundingClientRect().top])); mutate();
  $$(sel, container).forEach(e => { const f = first.get(e.dataset.key); if (f == null) return; const d = f - e.getBoundingClientRect().top; if (!d) return; spring(e, 0, v => { e.style.transform = v ? `translateY(${v}px)` : ''; }, { from: d, kind: 'agil' }); SP.get(e).x = d; }); }
/* Ficha que viaja hasta la barra de contexto */
function fly(txt, fromEl, toEl) { if (RM || !fromEl || !toEl) return; const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(), f = h(`<div class="fly">${esc(txt)}</div>`); document.body.appendChild(f);
  const k = {}; spring(k, 1, t => { f.style.transform = `translate(${a.left + (b.left - a.left) * t}px,${a.top + (b.top - a.top) * t}px) scale(${1 - .15 * Math.sin(Math.PI * Math.min(1, Math.max(0, t)))})`; f.style.opacity = t > .85 ? (1 - t) / .15 : 1; }, { from: 0, k: 140, c: 20, done: () => f.remove() }); }
/* Glosario */
const GLOS = {
  'ER básico': 'En simple: qué tanto de la gente que vio la publicación reaccionó, comentó, compartió o guardó. Cálculo: interacciones básicas ÷ alcance. Las básicas son reacciones, comentarios, compartidos y guardados; en Instagram suman repost. Los clics no cuentan como interacción en ninguna red. Ejemplo: 2,061 ÷ 40,638 = 5.07%.',
  'VTR': 'En simple: qué tanto del video se ve en promedio. Un VTR de 40% quiere decir que la gente vio, en promedio, 40% de su duración. Es la columna «VTR %» de la base, promediada por video: cada video pesa lo mismo sin importar sus reproducciones. La meta de 25% aplica a videos de 0 a 30 segundos.',
  'lo típico': 'En simple: lo que normalmente logra una publicación de la misma red y formato. 2× lo típico es el doble de lo normal. Cálculo: la mediana del mismo indicador entre los posts de la misma red y formato en el año: los orgánicos contra los orgánicos y los que llevan pauta contra los que llevan pauta. Solo se calcula con 8 posts o más; si el año aún no los junta, se usa la base del año anterior.',
  'ER con views': 'En simple: la interacción más las reproducciones. Cálculo de la base: interacciones totales (las básicas más las views) ÷ alcance. Por eso suele pasar de 100%: una persona puede ver la pieza más de una vez. No tiene meta; sirve para leer consumo. Es el promedio por publicación del feed de Instagram, sin Stories. Una pieza con poco alcance y muchas reproducciones puede subirlo mucho; cuando eso pasa también se muestra la de en medio. El total del avance semanal de la base sale distinto porque junta todas las redes y las Stories.',
  'ER LAO': 'En simple: la interacción más el crecimiento. Cálculo de la base: (interacciones básicas + seguidores ganados) ÷ alcance. Solo existe en Instagram y no tiene meta; sirve para ver si una pieza, además de gustar, sumó comunidad.',
  'orgánico': 'Publicaciones sin pauta. La pauta concentra casi todo el alcance, por eso cada pieza se compara contra las de su mismo tipo: orgánico contra orgánico y pauta contra pauta.',
};
const term = t => `<span class="term" data-term="${t}" tabindex="0">${t}</span>`;
document.addEventListener('click', e => { const t = e.target.closest('.term'); if (t) { const r = t.getBoundingClientRect(); tip(`<b>${t.dataset.term}</b><small>${GLOS[t.dataset.term]}</small>`, r.left + r.width / 2, r.top); e.stopPropagation(); setTimeout(() => addEventListener('click', untip, { once: true }), 0); } });
