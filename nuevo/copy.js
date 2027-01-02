/* ===== Copy: qué dice el texto de cada publicación y cómo le va =====
   Se lee con reglas locales, dentro del navegador: no usa ningún servicio de IA y el texto no sale de aquí.
   Sirve para todas las redes: cada una entra sola en cuanto la base trae su columna «Copy».
   El resultado de cada publicación se compara contra lo típico de su misma red y formato (igual que el resto de Creatividad),
   así un copy de X no compite contra uno de TikTok. Sin Stories y con la pauta que pida el centro de control. */
const cpFold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const cpClean = s => String(s || '').replace(/[\u200b-\u200d\ufeff]/g, '').replace(/[ \t]+/g, ' ').trim();
const cpOk = c => c.length > 1 && !/^\[?\s*video no disponible/i.test(c) && !/^(n\/?a|-|—|sin copy)$/i.test(c);
const CP_RX = {
  venta: /descuento|oferta|promo\b|promocion|\bmsi\b|meses sin|precio|carrito|tiktok shop|\bcompra(?!rt)|\bcompralo|cupon|envio gratis|pre-?ordena|preventa|canje|estrena ahora|aprovecha|hot ?sale|buen ?fin|samsung week|samsung shop|live store/,
  reg: /pre-?registr|registrate|\bparticipa|ganar? (?:un|uno|el|la)\b|concurso|trivia|premio|sorteo|\bregistro\b/,
  anun: /presentamos|acompananos|se viene|nueva forma|esta por (?:llegar|desplegarse)|por desplegarse|\d{1,2} de (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)|revelacion|dile hola|lo nuevo|el nuevo #?galaxy|la nueva|nuevos? galaxy|lanzamiento|invitacion|tu entrada|unpacked|se revela|algo nuevo|aparte el/,
  tut: /\btips?\b|como (?:crear|hacer|usar|mostrar|escanear|ahorrar)|descubre como|paso a paso|\bhilo\b|aprende|te decimos|te contamos|todo lo que (?:tienes|necesitas) (?:que )?saber|checa como|solo (?:toca|usa)|activa (?!el audio)|haz swipe/,
  conv: /coment|cuentanos|\bdinos\b|te leemos|los leemos|dejanos|completen|completa la frase|sube (?:esa|la|tu)\b|\bsuban\b|muestren|\bdigan\b|confiesen|levanten la mano|compartenos|comparte (?:tu|tus|la|el)\b|deja (?:tu|tus|screenshot)|responde|cual (?:es|fue|seria|va|sera)\b|que (?:harias|crees|opinas|te parece)|quien (?:creen|mas)|cuantas?\b.*\?|alguien mas|confirmen|adivinas|teoria|presumela|_{3,}/,
  humor: /\batte\b|atentamente|\bel cm\b|\bpov\b|red flag|green flag|\byo:|\bel:|tambien yo|hay dos tipos|\bmood\b|manifestando|spoiler|main character|kinda|canonico|es cine|\bcrush\b|\bex\b|novela|\bjefa?\b|\blic\b|no pregunten|crisis|llorar|soy un 10|mi momento mas|mi genero|ranking de|cosas que me gustan|no tengo pruebas|friendly reminder|el verdadero|repitan conmigo|romantizando|desarrollo del personaje|me ilusion|ilusionarme/,
  feat: /nightography|zoom|\d+ ?mp\b|\b\d+x\b|photo ?assist|horizontal lock|privacidad|circle ?to ?search|audio eraser|live translate|traductor|quick ?share|smart ?switch|smartthings|ai home|bespoke|bateria|mah\b|snapdragon|best face|object eraser|remasteriza|generative edit|sketch to image|note ?assist|now nudge|now brief|multi ?window|pantalla dividida|flex ?window|hi-?fi|cancelacion|head gestures|presion arterial|apnea|antioxid|running coach|sueno|ritmo cardiaco|ultra ?delgad|plegable|camara|lentes|gran angular|fan ?cam|super steady|s pen|composer|gemini|bixby|galaxy ai|awesome/,
  cread: /creado por|captured by|captures|team ?galaxy|members? stars?|nos acompano|nos llevamos|(?:con|por) @/,
  prod: /galaxy|fold|flip|watch|buds|tab s|\bring\b|samsung|smartthings|bespoke|neo qled|\boled\b/,
  link: /link (?:en|de) (?:la )?bio|https?:\/\/|bit\.ly|samsung\.com|conoce mas|mas informacion/,
  first: /(?:^|[^a-z])(?:yo|mi|me|estoy|tengo|soy|mis|necesito|quiero|pienso|conmigo)(?:[^a-z]|$)/,
  futbol: /mundial|partido|\bgol\b|futbol|mexico vs|corea|chequia|inglaterra|portero|seleccion|lamejorvision|mejor vision del juego/,
  pop: /\bbts\b|j-hope|arirang|netflix|kpop|harry|stranger|vecna|oscar|super ?bowl|taylor|concierto|festival|corona capital/,
  fecha: /navidad|santa\b|reyes|ano nuevo|fin de ano|madres|dia del nino|dia de la|dia mundial|dia del gamer|halloween|muertos|jacaranda|otono|vacaciones|temporada|buen ?fin|hot ?sale|samsung week|san valentin|amor y amistad/,
  meme: /\byo:|\bel:|\bpov\b|hay dos tipos|red flag|green flag|ranking|lunes:|cosas que|objetivo:|^\s*[-•]/,
  dato: /\d+ ?(?:mp|x|mah|%|mm|anos|horas|minutos|dias|pulgadas)\b/,
  imp: /^\W*(?:descubre|conoce|captura|usa|haz|encuentra|obten|recibe|crea|dale|sigue|pon|explora|comenta|comparte|sube|presume|conectate|activa|agrega|disfruta|estrena|graba|sujetalo|confirmen|digan|muestren|completen|intenten|imaginate|acompananos|unete|mira|checa|aprovecha|participa|registrate|pre-?registrate|vive|lleva|elige|prueba|cuentanos|dinos|etiqueta|guarda|desliza|toca|entra|ven|prepara|preparate|deja|dejanos|no te (?:lo |la )?pierdas)(?:[^a-z]|$)/,
};
const CP_STOP = new Set(('para pero entre sobre desde hasta cuando donde tiene tienen como esta este estos estas todo todos toda todas cada mucho muchos mucha muchas nada algo solo sola tambien porque aqui alla ahora antes despues mientras siempre nunca puede pueden puedes hacer hace hacen haces tener tienes ser estar estan estas esto esos esas ese esa aquel aquella nuestro nuestra nuestros nuestras tuyo tuya suyo suya ellos ellas usted ustedes nosotros quien quienes cual cuales cuanto cuanta cuantos cuantas mas menos muy bien mejor asi con sin por los las del una uno unos unas que les nos sus mis tus ese eso fue son era hay han has ser sea sean seas sera seran van vas voy algun alguna algunos algunas otro otra otros otras mismo misma tanto tanta poco poca dias dia vez veces hoy ayer manana nuevo nueva nuevos nuevas https http www com link samsung galaxy').split(' '));
/* Palabra tal como se escribe (con acentos) para mostrarla; la clave va sin acentos */
const CPW = new Map();
const CPV = {
  open: ['Pregunta', 'Formato de meme o lista', 'Dato o cifra', 'Primera persona', 'Invitación directa', 'Afirmación'],
  goal: ['Entretener', 'Vivir el momento', 'Conversar', 'Anunciar', 'Explicar una función', 'Enseñar', 'Registrar o concursar', 'Vender'],
  voz: ['Habla como marca', 'Habla como persona'],
  cta: ['No pide nada', 'Pide comentar o participar', 'Manda a un link o a comprar', 'Pide registrarse'],
  len: ['Hasta 60 caracteres', '61 a 120', '121 a 200', '201 a 400', 'Más de 400'],
  hash: ['Sin hashtags', '1 o 2', '3 a 5', 'Más de 5'],
  emo: ['Sin emojis', '1 o 2', '3 o más'],
  prod: ['No lo nombra', 'Al inicio', 'A la mitad', 'Al final'],
  tema: ['Vida cotidiana', 'Tecnología y funciones', 'Fútbol', 'Cultura pop', 'Fechas y temporadas', 'Creadores y comunidad'],
};
const cpWordsOf = raw => { const out = new Set(), add = (k, show) => { if (!CPW.has(k)) CPW.set(k, show); out.add(k); };
  (raw.match(/#[\p{L}\p{N}_]+/gu) || []).forEach(t => add(cpFold(t), t));
  raw.replace(/#[\p{L}\p{N}_]+/gu, ' ').replace(/https?:\/\/\S+|@\S+/g, ' ').toLowerCase().split(/[^\p{L}\p{N}]+/u).forEach(w => { const k = cpFold(w); if (k.length >= 4 && !CP_STOP.has(k) && !/^\d+$/.test(k)) add(k, w); });
  return [...out]; };
/* Lectura de un copy. meta = [largo, hashtags, emojis] cuando el texto guardado viene recortado */
function cpRead(src, meta) {
  const raw = cpClean(src); if (!cpOk(raw)) return null;
  const t = cpFold(raw), first = ((raw.match(/^[^\n]*?[.!?…]+(?=\s|$)/) || raw.match(/^[^\n]*/))[0] || raw).slice(0, 140), f = cpFold(first);
  const humor = CP_RX.humor.test(t), voz = humor || (CP_RX.first.test(t) && !/\bnuestr|\bnosotros\b/.test(t)) ? 1 : 0;
  let goal;
  if (CP_RX.reg.test(t) && !humor) goal = 6;
  else if (CP_RX.venta.test(t) && !voz) goal = 7;
  else if (humor || (voz && !CP_RX.link.test(t))) goal = 0;
  else if (CP_RX.conv.test(t) && !CP_RX.anun.test(f) && !CP_RX.feat.test(f)) goal = 2;
  else if ((CP_RX.futbol.test(t) || CP_RX.pop.test(t)) && (!CP_RX.link.test(t) || !CP_RX.feat.test(t))) goal = 1;
  else if (CP_RX.anun.test(t) && !CP_RX.tut.test(t)) goal = 3;
  else if (CP_RX.tut.test(t)) goal = 5;
  else if (CP_RX.feat.test(t)) goal = 4;
  else if (CP_RX.conv.test(t)) goal = 2;
  else if (CP_RX.anun.test(t)) goal = 3;
  else goal = t.length < 90 ? 0 : 4;
  const tema = CP_RX.futbol.test(t) ? 2 : CP_RX.pop.test(t) ? 3 : CP_RX.fecha.test(t) ? 4 : CP_RX.cread.test(t) ? 5 : CP_RX.feat.test(t) ? 1 : 0;
  const open = /^\W*¿/.test(first) || /\?\s*$/.test(first) ? 0 : CP_RX.meme.test(f) ? 1 : CP_RX.dato.test(f) ? 2 : CP_RX.first.test(f) ? 3 : CP_RX.imp.test(f) ? 4 : 5;
  const cta = CP_RX.conv.test(t) ? 1 : (CP_RX.link.test(t) || CP_RX.venta.test(t)) ? 2 : CP_RX.reg.test(t) ? 3 : 0;
  const m = t.match(CP_RX.prod), pos = m ? m.index / Math.max(1, t.length) : null, prod = !m ? 0 : pos < .34 ? 1 : pos > .6 ? 3 : 2;
  const n = meta ? meta[0] : raw.length, nh = meta ? meta[1] : (raw.match(/#[\p{L}\p{N}_]+/gu) || []).length, ne = meta ? meta[2] : (raw.replace(/[©®™]/g, '').match(/\p{Extended_Pictographic}/gu) || []).length;
  return { open, goal, voz, cta, prod, tema, len: n <= 60 ? 0 : n <= 120 ? 1 : n <= 200 ? 2 : n <= 400 ? 3 : 4, hash: !nh ? 0 : nh <= 2 ? 1 : nh <= 5 ? 2 : 3, emo: !ne ? 0 : ne <= 2 ? 1 : 2, n, nh, ne, words: cpWordsOf(raw), raw };
}
const cpOf = o => o._cp === undefined ? (o._cp = o.copy ? cpRead(o.copy, o.cm) : null) : o._cp;
const cpLow = s => s[0].toLowerCase() + s.slice(1);
/* Las decisiones de copy entran a Creatividad igual que las demás: qué repetir, qué repensar y cruces */
const CPDEC = [
  { f: 'open', n: 'Apertura del copy', s: 'Abre con', q: '¿Con qué conviene abrir el texto?', say: v => 'Abrir el copy con ' + ['una pregunta', 'formato de meme o lista', 'un dato o cifra', 'primera persona', 'una invitación directa', 'una afirmación'][v] },
  { f: 'goal', n: 'Propósito del copy', s: 'Busca', q: '¿Qué busca el texto que mejor rinde?', say: v => 'Copy para ' + cpLow(CPV.goal[v]) },
  { f: 'voz', n: 'Voz del copy', s: 'Voz', q: '¿Hablar como marca o como persona?', say: v => ['Copy con voz de marca', 'Copy con voz de persona'][v] },
  { f: 'cta', n: 'Llamado a la acción', s: 'Pide', q: '¿Qué conviene pedir en el texto?', say: v => 'Copy que ' + cpLow(CPV.cta[v]) },
  { f: 'len', n: 'Largo del copy', s: 'Largo', q: '¿Qué tan largo debe ser el texto?', ord: 1, say: v => 'Copy de ' + cpLow(CPV.len[v]) + (v ? ' caracteres' : '') },
  { f: 'hash', n: 'Hashtags', s: 'Hashtags', q: '¿Cuántos hashtags convienen?', ord: 1, say: v => v ? 'Copy con ' + cpLow(CPV.hash[v]) + ' hashtags' : 'Copy sin hashtags' },
  { f: 'emo', n: 'Emojis', s: 'Emojis', q: '¿Ayudan los emojis?', ord: 1, say: v => v ? 'Copy con ' + cpLow(CPV.emo[v]) + ' emojis' : 'Copy sin emojis' },
  { f: 'prod', n: 'Producto en el copy', s: 'Producto', q: '¿Dónde conviene nombrar el producto?', say: v => v ? 'Nombrar el producto ' + cpLow(CPV.prod[v]) + ' del copy' : 'Copy que no nombra el producto' },
  { f: 'tema', n: 'Tema del copy', s: 'Habla de', q: '¿De qué habla el texto que mejor rinde?', say: v => 'Copy sobre ' + cpLow(CPV.tema[v]) },
].map(D => ({ ...D, k: 'cp' + D.f, vals: CPV[D.f], cp: 1, pre: '', get: o => { const c = cpOf(o); return c ? c[D.f] : null; } }));
const cpChips = c => CPDEC.map(D => `<span class="tag">${D.s}: ${cpLow(CPV[D.f][c[D.f]])}</span>`).join('');

/* ---- Estudio de copy (capítulo de Creatividad): se escribe un texto y el tablero lo lee contra la historia de cada red ---- */
const cpS = { p: -1, txt: '', txtB: '', two: false, cur: 'a', view: 'cmp', tab: 'top' }; let cpCtx = null, cpT = 0, cpH = null;
/* ---- La nube viva (nube.js y palabras.js): se cargan al llegar a este capítulo, no al entrar ---- */
const nubHTML = () => `
  <section class="tile s12" id="nu" data-tb="pal es"><div class="hd"><div><div class="eyebrow" id="nuEy">Nube de copys</div><h2 id="nuTi"></h2></div><div class="hdr"></div></div><div id="nuBx"></div></section>`;
let nubCtx = null, nubP = null, nubLd = null; const nubLoad = () => nubLd || (nubLd = smxLoad([!window.PAL && 'palabras.js', !window.NUBE && 'nube.js'].filter(Boolean)).catch(e => { nubLd = null; throw e; }));
const nubVis = () => { const t = window.NUBE && $('#nu'); if (!t || !t.offsetParent || t.classList.contains('fdx')) return false; const q = t.getBoundingClientRect(); return q.top < innerHeight && q.bottom > 90; };
function updNube(c) { nubCtx = c; const b = $('#nuBx'); if (!b) return; if (!nubP && window.NUBE && PAL.ya()) return NUBE.pon(b, c); nubLoad().then(() => PAL.poco()).then(() => { if (!b.isConnected || nubCtx !== c) return; NUBE.pon(b, c); if (nubP) { const o = nubP; nubP = null; NUBE.abre(o); } }).catch(() => { $('#nuEy').textContent = 'Nube de copys · no se pudo abrir. Revisa tu conexión y vuelve a entrar.'; }); }
/* Llegar a la nube desde otra parte (EMA, el estudio de copy): con una palabra, un texto, una vista o solo ciertas publicaciones */
function abreNube(o) { nubP = o; S.space === 'cre' || go('cre'); if (o.todo) { creAll = true; updCre(); } lzFlush(); const t = $('#nu'); t && odShow('cpTb'); if (!t) { nubP = null; return xpToast('Con esta selección no hay copys para armar la nube'); } if (nubCtx) updNube(nubCtx); nubVa(); }
/* Lo de arriba puede terminar de armarse ya en camino y empujar la nube: se corrige una vez, salvo que la persona ya haya movido la página */
const nubVa = () => { const t = $('#cpTb'), y = () => Math.max(0, t.getBoundingClientRect().top + scrollY - ($('.ctx') ? VW > 640 ? 76 : $('.ctx').getBoundingClientRect().height + 64 : 20));
  const va = () => scrollTo({ top: y(), behavior: RM ? 'auto' : 'smooth' }), ya = new AbortController(); ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(e => addEventListener(e, () => ya.abort(), { signal: ya.signal, passive: true }));
  va(); setTimeout(() => { if (!ya.signal.aborted && S.space === 'cre' && Math.abs(y() - scrollY) > 12) va(); ya.abort(); }, 850); };

/* Un solo lugar para el copy: qué palabras usar, cómo armarlo, escribirlo y ver los que ya salieron. La nube acompaña en dos pestañas: sola, y debajo del texto que se está escribiendo */
const CPT = [['pal', 'Qué palabras usar'], ['txt', 'Cómo armarlo'], ['es', 'Escribe tu copy'], ['bib', 'Copys publicados']];
function cpTabs() { $$('#cpTs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === OD.tab)); cpNu(); }
function cpTab(v) { if (OD.tab === v) return; lzFlush(); OD.tab = v; cpTabs(); odApply(); xpDecor(); RM || [...main.children].filter(e => e.dataset.tb && e.dataset.tb.split(' ').includes(v) && !e.hidden).forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: i * 50, easing: OE, fill: 'backwards' })); vgSoon(600); }
/* La nube sigue a la pestaña: con «Escribe tu copy» enseña las palabras de ese texto; sin texto, no estorba */
function cpNu() { const t = $('#nu'); if (!t) return; const es = OD.tab === 'es', v = cpTxt(cpS.cur); t.hidden = es && !cpClean(v); window.NUBE && NUBE.copia(es, v); }
function copyHTML() { return `
  <div class="s12 cptb" id="cpTb"><b>Tu próximo copy</b><div class="pills" id="cpTs" role="group" aria-label="Qué quieres hacer con tu copy">${CPT.map(x => `<button data-v="${x[0]}">${x[1]}</button>`).join('')}</div></div>
  <div class="s12 dcg" id="dcT" data-tb="txt"></div>
  <section class="tile s12" id="ks" data-tb="es"><div class="hd"><div><div class="eyebrow" id="ksE"></div><h2 id="ksT"></h2></div><div class="hdr"><div class="pills" id="ksN" role="group" aria-label="Red donde se va a publicar"></div></div></div>
    <div class="ksg"><div class="ksl">
        <div class="pills kvs" id="ksV" role="group" aria-label="Versión del copy" hidden><button data-v="a">Versión A</button><button data-v="b">Versión B</button></div>
        <div class="ked"><div class="kbk" id="ksK" aria-hidden="true"></div><textarea id="ksA" class="kta" maxlength="2200" spellcheck="true" placeholder="Escribe o pega aquí el copy que piensas publicar…" aria-label="Copy a revisar"></textarea></div>
        <div class="ksm"><span id="ksC"></span><span class="ksb"><button class="klk" id="ksX" hidden>Limpiar</button><button class="klk" id="ks2">Comparar con otra versión</button></span></div>
        <div class="ksk"><span class="o">Apertura</span><span class="h">Hashtag</span><span class="p">Producto</span><span class="c">Llamado</span></div>
        <div class="kss" id="ksS"></div>
        <div class="note" style="margin:0">El texto se lee solo en tu navegador: no se guarda ni se envía a ningún lado.</div></div>
      <div class="ksr" id="ksR"></div></div></section>${nubHTML()}
  <section class="tile s12" id="kl" data-tb="bib"><div class="hd"><div><div class="eyebrow" id="klE"></div><h2 id="klT"></h2></div><div class="hdr"><div class="pills" id="klS" role="group" aria-label="Qué ver de la biblioteca"></div></div></div><div id="klB"></div></section>`; }
function wireCopy() {
  const ta = $('#ksA'); ta.value = cpTxt(cpS.cur);
  const pickNet = e => { const b = e.target.closest('[data-p]'); if (!b) return; cpS.p = +b.dataset.p; updCopy(); };
  $('#ksN').addEventListener('click', pickNet);
  ta.addEventListener('input', () => { cpS[cpS.cur === 'b' ? 'txtB' : 'txt'] = ta.value; cpEdit(); clearTimeout(cpT); cpT = setTimeout(() => { cpRead2(); cpNu(); }, 240); });
  $('#ksX').addEventListener('click', () => { cpLoad(''); ta.focus(); }); $('#cpTs').addEventListener('click', e => { const b = e.target.closest('button'); b && cpTab(b.dataset.v); });
  $('#klS').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cpS.tab = b.dataset.t; cpLib(); });
  /* Dos versiones: la B nace como copia de la A para ajustarla; al quitar la comparación se queda el texto que está a la vista */
  $('#ks2').addEventListener('click', () => { if (cpS.two) { if (cpS.cur === 'b') cpS.txt = cpS.txtB; cpS.two = false; cpS.cur = 'a'; } else { cpS.two = true; if (!cpClean(cpS.txtB)) cpS.txtB = cpS.txt; cpS.cur = 'b'; } cpS.view = 'cmp'; cpVer(true); });
  $('#ksV').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cpS.cur = b.dataset.v; if (cpS.view !== 'cmp') cpS.view = cpS.cur; cpVer(true); });
  addEventListener('resize', () => $('#ksA') && cpEdit());
}
const cpLoad = t => { const ta = $('#ksA'); ta.value = cpS[cpS.cur === 'b' ? 'txtB' : 'txt'] = t; cpEdit(); cpRead2(); cpNu(); };
/* Marcas sobre el texto: la apertura, los hashtags, dónde aparece el producto y el llamado */
function cpMarks(v) { const cls = new Array(v.length).fill(''), put = (a, b, c) => { for (let i = Math.max(0, a); i < Math.min(v.length, b); i++) cls[i] = c; };
  const lead = v.match(/^\s*/)[0].length, body = v.slice(lead), fm = body.match(/^[^\n]*?[.!?…]+(?=\s|$)/) || body.match(/^[^\n]*/); if (fm && fm[0]) put(lead, lead + Math.min(140, fm[0].length), 'o');
  const f = cpFold(v); if (f.length === v.length) { const pm = f.match(CP_RX.prod); pm && put(pm.index, pm.index + pm[0].length, 'p'); const cm = [CP_RX.conv, CP_RX.reg, CP_RX.link, CP_RX.venta].map(r => f.match(r)).filter(Boolean).sort((a, b) => a.index - b.index)[0]; cm && put(cm.index, cm.index + cm[0].length, 'c'); }
  for (const m of v.matchAll(/#[\p{L}\p{N}_]+/gu)) put(m.index, m.index + m[0].length, 'h');
  let out = '', i = 0; while (i < v.length) { let j = i; while (j < v.length && cls[j] === cls[i]) j++; out += cls[i] ? `<mark class="${cls[i]}">${esc(v.slice(i, j))}</mark>` : esc(v.slice(i, j)); i = j; } return out + '\u200b'; }
function cpEdit() { const ta = $('#ksA'), v = ta.value, c = cpClean(v); $('#ksK').innerHTML = cpMarks(v); ta.style.height = 'auto'; ta.style.height = Math.max(168, ta.scrollHeight + 2) + 'px';
  const nh = (v.match(/#[\p{L}\p{N}_]+/gu) || []).length, ne = (v.replace(/[©®™]/g, '').match(/\p{Extended_Pictographic}/gu) || []).length;
  $('#ksC').textContent = c ? `${fmt(c.length)} ${c.length === 1 ? 'carácter' : 'caracteres'} · ${nh} ${nh === 1 ? 'hashtag' : 'hashtags'} · ${ne} ${ne === 1 ? 'emoji' : 'emojis'}` : 'Sin texto todavía'; $('#ksX').hidden = !v; }
const cpX = v => (v >= 10 ? 'más de 10' : v < .05 ? '0' : v.toFixed(1)) + '×';
const cpQuote = (o, key, extra) => { const c = cpOf(o), raw = key === 'ix' ? ['er', 'ER básico', 2] : ['vtr', 'VTR', 1], v = o[key];
  return `<article class="kqc" data-i="${o.i}"><div class="kqh"><span>${pIc(o.p)}${PL[o.p]} · ${esc(FM[o.f])} · ${o.d}</span>${v >= .95 && v < 1.05 ? '<b class="nx">En lo normal</b>' : `<b class="${v >= 1 ? 'up' : ''}">${cpX(v)}</b>`}</div><blockquote>${esc(c.raw)}</blockquote>${extra || ''}<small>${raw[1]} ${pct(o[raw[0]], raw[2])} · ${v >= 1.05 ? 'arriba de' : v < .95 ? 'debajo de' : 'en'} lo normal de su red y formato</small><div class="tags">${[0, 4, 3].map(i => { const D = CPDEC[i]; return `<span class="tag">${D.s}: ${cpLow(CPV[D.f][c[D.f]])}</span>`; }).join('')}</div><div class="cl"><button data-use="1">Usar como base</button><button data-ficha="1">Ver datos</button>${o.link ? `<a href="${esc(o.link)}" target="_blank" rel="noopener">Abrir ↗</a>` : ''}</div></article>`; };
const cpWireQ = root => $$('.kqc', root).forEach(c => { const o = P[+c.dataset.i]; $('[data-ficha]', c).addEventListener('click', () => openPost(o, c)); $('[data-use]', c).addEventListener('click', () => { cpLoad(cpOf(o).raw); lzFlush(); odShow('ks'); $('#ks').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); $('#ksA').focus({ preventScroll: true }); }); });
/* Historia: todo lo que trae copy en la selección que hay en la base (el año elegido y el anterior), por red. Se calcula una vez por indicador */
function cpHist(key) { const rg = creRange(), sig = key + '|' + JSON.stringify([rg, rg.ms || 0, S.flt, S.pauta]); if (cpH && cpH.sig === sig) return cpH; const src = creList(), all = src.filter(o => o[key] != null && cpOf(o)), by = {}, tot = PL.map((n, p) => src.filter(o => o.p === p).length), cps = PL.map((n, p) => src.filter(o => o.p === p && cpOf(o)).length);
  PL.forEach((n, p) => { const l = all.filter(o => o.p === p); if (l.length < MINN) return; const decs = CPDEC.map(D => decide(D, l, key, 'h' + p)), words = new Map(); l.forEach(o => cpOf(o).words.forEach(w => { let a = words.get(w); if (!a) words.set(w, a = []); a.push(o); }));
    const sp = decs.map(d => { const f = d.by.filter(r => r.x.n >= 20); return f.length > 1 ? { D: d.D, best: f[0], worst: f[f.length - 1], spread: f[0].x.med - f[f.length - 1].x.med } : null; }).filter(Boolean).sort((a, b) => b.spread - a.spread)[0]; by[p] = { p, l, decs, words, top: sp, s: sp ? sp.spread : 0 }; });
  return cpH = { key, sig, all, by, tot, cps, nets: Object.keys(by).map(Number) }; }

function updCopy(ctx) {
  if (ctx) cpCtx = ctx; if (!cpCtx || !$('#ks')) return; const { key, raw } = cpCtx, H = cpHist(key);
  if (!H.nets.includes(cpS.p)) cpS.p = H.nets[0] ?? -1;
  $('#ksN').innerHTML = H.nets.map(p => `<button data-p="${p}" aria-pressed="${cpS.p === p}">${pIc(p)}${PL[p]}</button>`).join(''); $('#ksN').hidden = H.nets.length < 2;
  const miss = PL.filter((n, p) => H.tot[p] && !H.cps[p]);
  $('#ksE').textContent = `Estudio de copy · contra ${fmt(H.all.length)} copys${paA('os')} con ${raw[1]} de ${cpCtx.where || 'toda la base'}${Object.keys(S.flt).length ? ' · con los filtros elegidos' : ''}${miss.length ? ` · ${miss.join(', ')} ${miss.length === 1 ? 'entra' : 'entran'} en cuanto la base registre su copy` : ''}`;
  $('.ksg').classList.toggle('wide', H.nets.length > 4); { const V = $('#ksV'); V.hidden = !cpS.two; $$('button', V).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === cpS.cur)); $('#ks2').textContent = cpS.two ? 'Quitar la comparación' : 'Comparar con otra versión'; } cpEdit(); cpRead2(); cpLib();
}
/* Lectura del texto escrito: una fila por decisión, una columna por red */
function cpRead2() {
  if (!cpCtx || !$('#ks')) return; const { key, noun } = cpCtx, H = cpHist(key), R = $('#ksR'), p = cpS.p, oth = cpS.cur === 'a' ? 'b' : 'a', ver = !cpS.two ? 'a' : cpS.view !== 'cmp' ? cpS.view : !cpRead(cpTxt(cpS.cur)) && cpRead(cpTxt(oth)) ? oth : cpS.cur, c = cpRead(cpTxt(ver));
  /* Ejemplos para empezar: los tres copys que mejor rindieron en la red elegida */
  { const b = H.by[p], tops = b ? b.l.filter(o => !(key === 'ix' && o.er > 100)).sort(byTop(key)).slice(0, 3) : []; $('#ksS').innerHTML = tops.length ? `<span>Empieza con uno que funcionó en ${PL[p]}</span>` + tops.map(o => `<button data-i="${o.i}"><b>${pct(o[rawK(key)], key === 'ix' ? 2 : 1)}</b>${esc(cpOf(o).raw.slice(0, 64))}${cpOf(o).raw.length > 64 ? '…' : ''}</button>`).join('') : ''; $$('#ksS button').forEach(x => x.addEventListener('click', () => cpLoad(cpOf(P[+x.dataset.i]).raw))); }
  if (p < 0) { head($('#ksT'), 'Aún no hay historia de copys para comparar'); R.innerHTML = `<div class="empty"><b>Hace falta historia</b>El estudio se activa cuando una red junta ${MINN} publicaciones${paA()} con copy en la selección.</div>`; return; }
  if (cpS.two && p >= 0) { const cA = cpRead(cpS.txt), cB = cpRead(cpS.txtB); if (cA && cB && cpS.view === 'cmp') return cpCmp(H, cA, cB); }
  if (!c) { const pw = H.nets.map(q => H.by[q]).sort((a, b) => b.s - a.s), mx = Math.max(.3, ...pw.map(x => x.s)), top = pw[0], low = pw.filter(x => x.top).pop();
    head($('#ksT'), top.top ? (pw.filter(x => x.top).length > 1 ? `El texto pesa más en ${PL[top.p]}: ${Math.round(top.s * 100)} puntos entre su mejor y su peor decisión de copy` : `En ${PL[top.p]} hay ${Math.round(top.s * 100)} puntos entre la mejor y la peor decisión de copy`) : 'Escribe un copy para leerlo contra lo que ya publicamos');
    R.innerHTML = !top.top ? `<div class="empty"><b>Con estos copys todavía no se ve qué opción de texto conviene</b>Cada red necesita 20 publicaciones por opción para compararlas. Escribe tu texto para encontrar los copys que más se le parecen${S.pt !== 'y' && !creAll && !creBase() ? `, o cambia arriba a «Todo ${YEAR}» para leer con más historia` : ''}.</div>` : `<div class="eyebrow">Antes de escribir · cuánto cambia el resultado según el texto, red por red</div><div>${(pw.some(x => x.top) ? pw.filter(x => x.top) : pw).map(x => `<button class="knr${p === x.p ? ' on' : ''}" data-p="${x.p}"><div><b>${pIc(x.p)}${PL[x.p]}</b><small>${fmt(x.l.length)} copys</small></div><div class="rb"><i class="${x.s >= .3 ? '' : 'lo'}" style="width:${(x.s / mx * 100).toFixed(1)}%"></i></div><div class="rvl"><b>${x.top ? Math.round(x.s * 100) + ' puntos' : '—'}</b><small>${x.top ? (x.s >= .5 ? 'el texto cambia el resultado' : x.s >= .3 ? 'el texto ayuda' : 'el texto mueve poco') : 'sin lectura todavía'}</small></div></button>`).join('')}</div>${pw.some(x => x.top) && pw.some(x => !x.top) ? `<div class="note" style="margin:0">Todavía sin lectura: ${pw.filter(x => !x.top).map(x => `${PL[x.p]} (${fmt(x.l.length)} copys)`).join(', ')}.</div>` : ''}
      ${top.top ? `<div class="find"><b>En ${PL[top.p]}, lo que más separa es ${cpLow(top.top.D.n)}</b>Mejor: ${esc(cpLow(String(top.top.best.name)))} (${eff(top.top.best.x.med)}). Más baja: ${esc(cpLow(String(top.top.worst.name)))} (${eff(top.top.worst.x.med)}).${low && low !== top ? ` En ${PL[low.p]} la distancia es de ${Math.round(low.s * 100)} puntos: ahí ${low.s < .3 ? 'manda más la pieza que el texto' : 'el texto también cuenta'}.` : ''}</div>` : ''}
      <div class="note" style="margin:0">Al escribir, aquí aparece la lectura de tu texto: sus nueve decisiones contra la historia de cada red, qué probar y los copys publicados que más se le parecen.</div>`;
    $$('.knr', R).forEach(b => b.addEventListener('click', () => { cpS.p = +b.dataset.p; updCopy(); })); return; }
  const cell = (D, q) => { const r = H.by[q].decs.find(d => d.D === D).rows.find(x => x.v === c[D.f]); return { r, ok: r && r.x.n >= MINN, st: !r || r.x.n < MINN ? 'no' : r.x.clear ? (r.x.med > 1 ? 'up' : 'dn') : 'eq' }; };
  const grid = CPDEC.map(D => ({ D, cs: H.nets.map(q => cell(D, q)) })), fit = H.nets.map((q, i) => ({ p: q, up: grid.filter(g => g.cs[i].st === 'up').length, dn: grid.filter(g => g.cs[i].st === 'dn').length })), best = [...fit].sort((a, b) => (b.up - b.dn) - (a.up - a.dn) || b.up - a.up)[0], me = fit.find(x => x.p === p);
  head($('#ksT'), H.nets.length > 1 && best.up - best.dn > 0 && fit.filter(x => x.up - x.dn === best.up - best.dn).length === 1 ? `Este copy encaja mejor en ${PL[best.p]}: ${best.up} de sus decisiones ${best.up === 1 ? 'suele' : 'suelen'} rendir arriba de lo normal ahí` : me.up || me.dn ? `En ${PL[p]}, este copy junta ${me.up} ${me.up === 1 ? 'decisión que suele' : 'decisiones que suelen'} rendir arriba de lo normal y ${me.dn} que ${me.dn === 1 ? 'suele' : 'suelen'} restar` : `Las decisiones de este copy rinden como lo normal en ${PL[p]}: aquí manda la pieza`);
  /* Sugerencias: solo donde la historia de la red muestra una opción claramente mejor que la elegida */
  const B = H.by[p], rows = CPDEC.map((D, i) => { const d = B.decs[i], mine = cell(D, p), firm = D.f === 'tema' ? null : d.by.filter(r => r.x.lvl === 2 && r.x.med > 1 && r.v !== c[D.f])[0]; return { D, mine, firm }; });
  const tips = rows.filter(r => r.firm && (!r.mine.ok || r.firm.x.med - r.mine.r.x.med >= .15)).sort((a, b) => (b.firm.x.med - (b.mine.ok ? b.mine.r.x.med : 1)) - (a.firm.x.med - (a.mine.ok ? a.mine.r.x.med : 1))).slice(0, 3);
  /* Parecidos y palabras con historia */
  const mineW = new Set(c.words), sim = B.l.map(o => { const w = cpOf(o).words, sh = w.filter(x => mineW.has(x)); return { o, sh, s: sh.length / Math.sqrt(Math.max(1, w.length) * Math.max(1, mineW.size)) }; }).filter(x => x.sh.length >= 2 && x.s >= .15).sort((a, b) => b.s - a.s).slice(0, 3), simMed = sim.length ? median(sim.map(x => x.o[key])) : null;
  const wds = c.words.map(w => ({ w, posts: B.words.get(w) || [] })).filter(x => x.posts.length >= MINN).map(x => ({ ...x, med: median(x.posts.map(o => o[key])) })).sort((a, b) => b.med - a.med).slice(0, 8);
  const other = ver === 'a' ? 'b' : 'a', abTop = !cpS.two ? '' : cpRead(cpTxt(other)) ? `<div class="kact"><button class="btn ghost" data-back="1">← Volver a la comparación</button><span class="note" style="margin:0">Lectura completa de la versión ${ver.toUpperCase()}</span></div>` : `<div class="note" style="margin:0">Esta es la lectura de la versión ${ver.toUpperCase()}. Escribe la versión ${other.toUpperCase()} para compararlas.</div>`;
  R.innerHTML = abTop + `<div class="scroll" style="max-height:none"><div class="kmx" style="grid-template-columns:minmax(150px,1.5fr) repeat(${H.nets.length},minmax(${H.nets.length > 4 ? 118 : 96}px,1fr))">
      <span class="kmh">Tu copy</span>${fit.map(x => `<button class="kmn${x.p === p ? ' on' : ''}" data-p="${x.p}"><b>${pIc(x.p)}${PL[x.p]}</b><small>${x.up} ${x.up === 1 ? 'suma' : 'suman'} · ${x.dn} ${x.dn === 1 ? 'resta' : 'restan'}</small></button>`).join('')}
      ${grid.map((g, gi) => `<div class="kml"><small>${g.D.s}</small><b>${esc(cpLow(CPV[g.D.f][c[g.D.f]]))}</b></div>` + g.cs.map((x, i) => x.ok ? `<button class="kmc ${x.st}${H.nets[i] === p ? ' on' : ''}" data-g="${gi}" data-n="${i}"><b>${eff(x.r.x.med)}</b><small>${fmt(x.r.x.n)} pub.</small></button>` : `<span class="kmc no${H.nets[i] === p ? ' on' : ''}"><small>${x.r ? x.r.x.n + ' pub. · pocas' : 'sin historia'}</small></span>`).join('')).join('')}</div></div>
    <div class="legend"><span><i style="background:var(--accent)"></i>Suele rendir arriba de lo normal</span><span><i style="background:var(--mark);opacity:.55"></i>Suele rendir debajo</span><span><i style="background:var(--soft);box-shadow:inset 0 0 0 1px var(--dim)"></i>Igual que lo normal</span><span>Toca una celda para leer esos copys</span></div>
    ${tips.length ? `<div class="find"><b>Qué probaría en ${PL[p]}, según su historia</b><ul class="kvt">${tips.map(r => `<li>${esc(r.firm.D.say(r.firm.v))} rinde ${eff(r.firm.x.med)} (${fmt(r.firm.x.n)} publicaciones, ${lvlTxt(r.firm.x)}). El tuyo: ${esc(cpLow(CPV[r.D.f][c[r.D.f]]))}${r.mine.ok ? `, ${eff(r.mine.r.x.med)}` : ', sin historia suficiente'}.</li>`).join('')}</ul></div>` : ''}
    ${wds.length ? `<div><div class="eyebrow" style="margin-bottom:8px">Palabras de tu copy con historia en ${PL[p]}</div><div class="kwc">${wds.map((x, i) => `<button class="kwb ${x.med >= 1.15 ? 'up' : x.med <= .87 ? 'dn' : ''}" data-w="${i}"><b>${esc(CPW.get(x.w) || x.w)}</b><span>${eff(x.med)} · ${fmt(x.posts.length)}</span></button>`).join('')}</div></div>` : ''}
    <div class="tbh"><i>≈</i><b>Copys publicados en ${PL[p]} que más se le parecen</b><span>${sim.length ? `su resultado típico: ${eff(simMed)} de ${noun}` : ''}</span></div>
    ${sim.length ? `<div class="kqg">${sim.map(x => cpQuote(x.o, key, `<p class="kqs">Comparte: ${x.sh.slice(0, 5).map(w => esc(CPW.get(w) || w)).join(', ')}</p>`)).join('')}</div>` : `<div class="note" style="margin:0">Ningún copy publicado en ${PL[p]} comparte palabras suficientes con este: es un texto nuevo para la cuenta.</div>`}
    <div class="note" style="margin:0">Es historia, no pronóstico: dice cómo les fue a textos que tomaron las mismas decisiones. La pieza, el tema y el día también cuentan.</div>`;
  { const bk = $('[data-back]', R); bk && bk.addEventListener('click', () => { cpS.view = 'cmp'; cpRead2(); }); }
  $$('.kmn', R).forEach(b => b.addEventListener('click', () => { cpS.p = +b.dataset.p; updCopy(); }));
  $$('button.kmc', R).forEach(b => { const g = grid[+b.dataset.g], x = g.cs[+b.dataset.n], q = H.nets[+b.dataset.n]; b.addEventListener('click', () => openEx(b, `${g.D.say(c[g.D.f])} en ${PL[q]}: ${eff(x.r.x.med)} de ${noun} contra lo normal`, x.r.posts, key, `Son las ${fmt(x.r.x.n)} publicaciones${paA()} de ${PL[q]} cuyo copy toma la misma decisión que el tuyo (${lvlTxt(x.r.x)}).`)); });
  $$('.kwb', R).forEach(b => { const x = wds[+b.dataset.w], wd = CPW.get(x.w) || x.w; b.addEventListener('click', () => openEx(b, `Copys de ${PL[p]} con «${wd}»: ${eff(x.med)} de ${noun} contra lo normal`, x.posts, key, `Una palabra suele venir con un tema o una campaña: léelo como pista de qué conversación funciona, no como palabra mágica.`)); });
  cpWireQ(R);
}
/* ---- Dos versiones: el mismo estudio para una versión A y una B, lado a lado. Nada se guarda ni se envía ---- */
const cpTxt = v => v === 'b' ? cpS.txtB : cpS.txt;
/* Sincroniza el editor con la versión a la vista */
function cpVer(focus) { const ta = $('#ksA'); if (!ta) return; const two = cpS.two, V = $('#ksV'); V.hidden = !two; $$('button', V).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === cpS.cur));
  ta.value = cpTxt(cpS.cur); ta.placeholder = two ? `Escribe o pega aquí la versión ${cpS.cur.toUpperCase()}…` : 'Escribe o pega aquí el copy que piensas publicar…'; ta.setAttribute('aria-label', two ? `Copy a revisar, versión ${cpS.cur.toUpperCase()}` : 'Copy a revisar');
  $('#ks2').textContent = two ? 'Quitar la comparación' : 'Comparar con otra versión'; cpEdit(); cpRead2(); cpNu(); focus && ta.focus({ preventScroll: true }); }
/* Palabras que cambian entre dos textos (subsecuencia común más larga, por palabras) */
function cpDiff(a, b) { const sp = t => t.split(/(\s+)/), A = sp(a), B = sp(b), wa = A.filter((x, i) => !(i & 1)), wb = B.filter((x, i) => !(i & 1)), n = wa.length, m = wb.length; if (n * m > 360000) return null;
  const W = m + 1, dp = new Uint16Array((n + 1) * W); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i * W + j] = wa[i] === wb[j] ? dp[(i + 1) * W + j + 1] + 1 : Math.max(dp[(i + 1) * W + j], dp[i * W + j + 1]);
  const ka = new Uint8Array(n), kb = new Uint8Array(m); let i = 0, j = 0; while (i < n && j < m) { if (wa[i] === wb[j]) { ka[i++] = 1; kb[j++] = 1; } else if (dp[(i + 1) * W + j] >= dp[i * W + j + 1]) i++; else j++; }
  const out = (P2, keep) => P2.map((x, k) => k & 1 ? esc(x) : x && !keep[k >> 1] ? `<mark>${esc(x)}</mark>` : esc(x)).join('').replace(/<\/mark>(\s+)<mark>/g, '$1');
  return [out(A, ka), out(B, kb), n - ka.reduce((t, x) => t + x, 0), m - kb.reduce((t, x) => t + x, 0)]; }
/* Comparación: qué decisiones cambian entre A y B y cómo le ha ido a cada una en la red elegida */
function cpCmp(H, cA, cB) {
  const { key, noun } = cpCtx, R = $('#ksR'), p = cpS.p, B = H.by[p], cs = { a: cA, b: cB };
  const cell = (c, D, q) => { const r = H.by[q].decs.find(d => d.D === D).rows.find(x => x.v === c[D.f]); return { r, ok: !!r && r.x.n >= MINN, st: !r || r.x.n < MINN ? 'no' : r.x.clear ? (r.x.med > 1 ? 'up' : 'dn') : 'eq' }; };
  const fitOf = (c, q) => { const l = CPDEC.map(D => cell(c, D, q).st); return { up: l.filter(s => s === 'up').length, dn: l.filter(s => s === 'dn').length }; };
  const nets = H.nets.map(q => { const a = fitOf(cA, q), b = fitOf(cB, q), d = (b.up - b.dn) - (a.up - a.dn); return { q, a, b, win: d > 0 ? 'b' : d < 0 ? 'a' : '' }; }), me = nets.find(x => x.q === p);
  const rows = CPDEC.map(D => ({ D, a: cell(cA, D, p), b: cell(cB, D, p), same: cA[D.f] === cB[D.f] })), diff = rows.filter(r => !r.same), su = n => `${n} ${n === 1 ? 'decisión suma' : 'decisiones suman'}`, re = n => `${n} ${n === 1 ? 'resta' : 'restan'}`;
  head($('#ksT'), !diff.length ? `Las dos versiones toman las mismas decisiones de copy: para la historia de ${PL[p]} son el mismo texto`
    : !me.win ? `En ${PL[p]} la historia no separa a las dos versiones: ${diff.length === 1 ? 'cambia una decisión' : 'cambian ' + diff.length + ' decisiones'} y el saldo queda igual`
    : `En ${PL[p]}, la versión ${me.win.toUpperCase()} va más con lo que ha rendido: ${su(me[me.win].up)} y ${re(me[me.win].dn)}, contra ${me[me.win === 'a' ? 'b' : 'a'].up} y ${me[me.win === 'a' ? 'b' : 'a'].dn} de la ${me.win === 'a' ? 'B' : 'A'}`);
  const df = cpDiff(cA.raw, cB.raw), card = (v, c, html, n) => `<button class="kabc${cpS.cur === v ? ' on' : ''}" data-v="${v}" aria-label="Editar la versión ${v.toUpperCase()}"><span>Versión ${v.toUpperCase()}<em>${fmt(c.raw.length)} caracteres${df ? ` · ${n === 0 ? 'sin palabras propias' : n === 1 ? '1 palabra propia' : n + ' palabras propias'}` : ''}</em></span><p>${html}</p></button>`;
  const cellH = (x, c, D, v, gi) => x.ok ? `<button class="kmc on ${x.st}" data-g="${gi}" data-v="${v}"><em>${esc(CPV[D.f][c[D.f]])}</em><b>${eff(x.r.x.med)}</b><small>${fmt(x.r.x.n)} pub.</small></button>` : `<span class="kmc on no"><em>${esc(CPV[D.f][c[D.f]])}</em><small>${x.r ? x.r.x.n + ' pub. · pocas' : 'sin historia'}</small></span>`;
  /* Dónde se separan: solo decisiones distintas con historia suficiente de un lado al menos */
  const gaps = diff.map(r => { const ma = r.a.ok ? r.a.r.x.med : null, mb = r.b.ok ? r.b.r.x.med : null, d = ma != null && mb != null ? mb - ma : null, w = r.a.st === 'up' && r.b.st !== 'up' || r.b.st === 'dn' && r.a.st !== 'dn' ? 'a' : r.b.st === 'up' && r.a.st !== 'up' || r.a.st === 'dn' && r.b.st !== 'dn' ? 'b' : ''; return { ...r, ma, mb, d, w }; }).filter(r => r.a.ok || r.b.ok).sort((x, y) => (y.w ? 1 : 0) - (x.w ? 1 : 0) || Math.abs(y.d || 0) - Math.abs(x.d || 0)).slice(0, 4);
  const anyW = gaps.some(r => r.w), side = (x, c, D) => `${esc(cpLow(CPV[D.f][c[D.f]]))} (${x.ok ? eff(x.r.x.med) + ', ' + fmt(x.r.x.n) + ' pub.' : 'sin historia suficiente'})`;
  /* Palabras que solo trae una versión y que ya tienen historia en la red */
  const wA = new Set(cA.words), wB = new Set(cB.words), only = (c, o) => c.words.filter(w => !o.has(w)).map(w => ({ w, posts: B.words.get(w) || [] })).filter(x => x.posts.length >= MINN).map(x => ({ ...x, med: median(x.posts.map(z => z[key])) })).sort((x, y) => Math.abs(y.med - 1) - Math.abs(x.med - 1)).slice(0, 5), oa = only(cA, wB), ob = only(cB, wA);
  const chip = (x, v, i) => `<button class="kwb ${x.med >= 1.15 ? 'up' : x.med <= .87 ? 'dn' : ''}" data-w="${v}${i}"><b>${esc(CPW.get(x.w) || x.w)}</b><span>${eff(x.med)} · ${fmt(x.posts.length)}</span></button>`;
  R.innerHTML = `<div class="eyebrow">Comparación de dos versiones · contra la historia de ${PL[p]}</div>
    <div class="kab">${card('a', cA, df ? df[0] : esc(cA.raw), df ? df[2] : 0)}${card('b', cB, df ? df[1] : esc(cB.raw), df ? df[3] : 0)}</div>
    ${H.nets.length > 1 ? `<div class="kabn">${nets.map(x => `<button class="kmn${x.q === p ? ' on' : ''}" data-p="${x.q}"><b>${pIc(x.q)}${PL[x.q]}</b><small>${x.win ? 'Va más con la ' + x.win.toUpperCase() : 'Sin diferencia'}</small></button>`).join('')}</div>` : ''}
    <div class="scroll" style="max-height:none"><div class="kmx ab"><span class="kmh">Decisión</span><span class="kmh">Versión A</span><span class="kmh">Versión B</span>
      ${rows.map((r, gi) => `<div class="kml"><small>${r.D.s}</small><b>${r.same ? esc(cpLow(CPV[r.D.f][cA[r.D.f]])) : 'Cambia'}</b></div>` + (r.same ? `<span class="kmsame">${r.a.ok ? `Igual en las dos · ${eff(r.a.r.x.med)} en ${fmt(r.a.r.x.n)} pub.` : 'Igual en las dos · sin historia suficiente'}</span>` : cellH(r.a, cA, r.D, 'a', gi) + cellH(r.b, cB, r.D, 'b', gi))).join('')}</div></div>
    <div class="legend"><span><i style="background:var(--accent)"></i>Suele rendir arriba de lo normal</span><span><i style="background:var(--mark);opacity:.55"></i>Suele rendir debajo</span><span><i style="background:var(--soft);box-shadow:inset 0 0 0 1px var(--dim)"></i>Igual que lo normal</span><span>Toca una celda para leer esos copys</span></div>
    ${gaps.length ? `<div class="find"><b>${anyW ? 'Dónde se separan' : 'Lo que cambia entre la A y la B'} en ${PL[p]}</b><ul class="kvt">${gaps.map(r => `<li>${r.D.s}: la A, ${side(r.a, cA, r.D)}; la B, ${side(r.b, cB, r.D)}.${r.w ? ` Aquí la historia va con la ${r.w.toUpperCase()}.` : anyW ? ' Sin diferencia clara.' : ''}</li>`).join('')}</ul>${anyW ? '' : `<p class="kvn">Ninguno de estos cambios ha movido el resultado de forma clara en ${PL[p]}: aquí pesa más la pieza que elegir entre estas dos versiones.</p>`}</div>` : diff.length ? `<div class="note" style="margin:0">Las decisiones que cambian todavía no juntan ${MINN} publicaciones en ${PL[p]}: no hay historia para separarlas.</div>` : `<div class="note" style="margin:0">Cambian palabras, pero no las decisiones que el estudio lee (apertura, propósito, voz, llamado, largo, hashtags, emojis, producto y tema).</div>`}
    ${oa.length || ob.length ? `<div class="kwg"><div><div class="eyebrow" style="margin-bottom:8px">Palabras con historia que solo trae la A</div><div class="kwc">${oa.map((x, i) => chip(x, 'a', i)).join('') || '<span class="note" style="margin:0">Ninguna.</span>'}</div></div><div><div class="eyebrow" style="margin-bottom:8px">Solo la B</div><div class="kwc">${ob.map((x, i) => chip(x, 'b', i)).join('') || '<span class="note" style="margin:0">Ninguna.</span>'}</div></div></div>` : ''}
    <div class="kact"><button class="btn ghost" data-full="a">Lectura completa de la A</button><button class="btn ghost" data-full="b">Lectura completa de la B</button><button class="klk" data-keep="a">Seguir solo con la A</button><button class="klk" data-keep="b">Seguir solo con la B</button></div>
    <div class="note" style="margin:0">Es historia, no pronóstico: dice cómo les fue a textos que tomaron las mismas decisiones. La pieza, el tema y el día también cuentan.</div>`;
  $$('.kabc', R).forEach(b => b.addEventListener('click', () => { cpS.cur = b.dataset.v; cpVer(true); }));
  $$('.kmn', R).forEach(b => b.addEventListener('click', () => { cpS.p = +b.dataset.p; updCopy(); }));
  $$('button.kmc', R).forEach(b => { const r = rows[+b.dataset.g], v = b.dataset.v, x = r[v], c = cs[v]; b.addEventListener('click', () => openEx(b, `${r.D.say(c[r.D.f])} en ${PL[p]}: ${eff(x.r.x.med)} de ${noun} contra lo normal`, x.r.posts, key, `Son las ${fmt(x.r.x.n)} publicaciones${paA()} de ${PL[p]} cuyo copy toma la misma decisión que la versión ${v.toUpperCase()} (${lvlTxt(x.r.x)}).`)); });
  $$('.kwb', R).forEach(b => { const x = (b.dataset.w[0] === 'a' ? oa : ob)[+b.dataset.w.slice(1)], wd = CPW.get(x.w) || x.w; b.addEventListener('click', () => openEx(b, `Copys de ${PL[p]} con «${wd}»: ${eff(x.med)} de ${noun} contra lo normal`, x.posts, key, `Una palabra suele venir con un tema o una campaña: léelo como pista de qué conversación funciona, no como palabra mágica.`)); });
  $$('[data-full]', R).forEach(b => b.addEventListener('click', () => { cpS.view = cpS.cur = b.dataset.full; cpVer(); }));
  $$('[data-keep]', R).forEach(b => b.addEventListener('click', () => { if (b.dataset.keep === 'b') cpS.txt = cpS.txtB; cpS.two = false; cpS.cur = 'a'; cpS.view = 'cmp'; cpVer(true); }));
}
/* Biblioteca: los textos de la red elegida, sus palabras y el mismo copy publicado en varias redes */
function cpLib() {
  if (!cpCtx || !$('#kl')) return; const { key, noun } = cpCtx, H = cpHist(key), p = cpS.p, B = H.by[p], el = $('#klB');
  /* El mismo copy en más de una red */
  const g = new Map(), gs = []; H.all.forEach(o => { const k = cpFold(cpOf(o).raw).replace(/https?:\/\/\S+/g, ' ').replace(/[^a-z0-9ñ]+/g, ' ').trim().slice(0, 90); if (k.length < 24) return; let a = g.get(k); if (!a) g.set(k, a = []); a.push(o); });
  g.forEach(a => { const by = {}; a.sort((x, y) => x.w - y.w).forEach(o => { if (Math.abs(o.w - a[0].w) <= 2 && (by[o.p] == null || o[key] > by[o.p][key])) by[o.p] = o; }); const ps = Object.values(by); if (ps.length >= 2) { ps.sort((x, y) => y[key] - x[key]); gs.push({ ps, win: ps[0], gap: ps[0][key] - ps[ps.length - 1][key] }); } });
  const tabs = [['top', 'Los que mejor rindieron'], ['bot', 'Los que menos'], ['pal', 'Palabras y hashtags']].concat(gs.length ? [['eco', 'El mismo copy en varias redes']] : []); if (!tabs.find(t => t[0] === cpS.tab)) cpS.tab = 'top';
  $('#klS').innerHTML = tabs.map(t => `<button data-t="${t[0]}" aria-pressed="${cpS.tab === t[0]}">${t[1]}</button>`).join('');
  $('#klE').textContent = cpS.tab === 'eco' ? 'Biblioteca de copys · textos casi idénticos publicados en más de una red, con hasta dos semanas de diferencia' : `Biblioteca de copys${B ? ` · ${PL[p]} · ${fmt(B.l.length)} copys${paA('os')} de ${cpCtx.where || 'toda la base'}` : ''}`;
  if (!B) { head($('#klT'), 'Aún no hay textos para leer'); el.innerHTML = `<div class="empty"><b>Sin copys todavía</b>En cuanto una red junte ${MINN} publicaciones${paA()} con copy en la selección, aquí aparecen sus textos.</div>`; return; }
  if (cpS.tab === 'eco') { const wins = {}; gs.forEach(x => wins[x.win.p] = (wins[x.win.p] || 0) + 1); const bw = Object.keys(wins).map(Number).sort((a, b) => wins[b] - wins[a])[0], show = [...gs].sort((a, b) => b.gap - a.gap).slice(0, 8), cols = PL.map((n, q) => q).filter(q => show.some(x => x.ps.some(o => o.p === q)));
    head($('#klT'), `${fmt(gs.length)} ${gs.length === 1 ? 'copy se publicó' : 'copys se publicaron'} igual en más de una red: ${wins[bw] === gs.length && gs.length > 1 ? `siempre rindió mejor en ${PL[bw]}` : `en ${fmt(wins[bw])} ${wins[bw] === 1 ? 'caso' : 'casos'} rindió mejor en ${PL[bw]}`}`);
    el.innerHTML = `<div class="scroll" style="max-height:none"><table class="tbl ket"><thead><tr><th>Copy</th>${cols.map(q => `<th>${pIc(q)}${PL[q]}</th>`).join('')}</tr></thead><tbody>${show.map(x => `<tr><td class="kec">${esc(cpOf(x.win).raw.slice(0, 150))}${cpOf(x.win).raw.length > 150 ? '…' : ''}</td>${cols.map(q => { const o = x.ps.find(z => z.p === q); return o ? `<td><button class="kex${o === x.win ? ' win' : ''}" data-i="${o.i}"><b>${o[key] >= 3 ? cpX(o[key]) : eff(o[key])}</b><small>${o === x.win ? 'donde mejor rindió' : o[key] >= 3 ? 'lo normal' : 'contra lo normal'}</small></button></td>` : '<td class="muted">no se publicó</td>'; }).join('')}</tr>`).join('')}</tbody></table></div><div class="note" style="margin:0">Cada cifra compara la publicación contra lo normal de su propia red y formato, por eso se pueden leer lado a lado.${gs.length > show.length ? ` Se muestran los ${show.length} casos con más diferencia.` : ''}</div>`;
    $$('.kex', el).forEach(b => b.addEventListener('click', () => openPost(P[+b.dataset.i], b))); return; }
  if (cpS.tab === 'pal') { const N = B.l.length, minN = Math.max(MINN, Math.ceil(N * .03)), ws = [...B.words].filter(([, a]) => a.length >= minN && a.length <= N * .6).map(([w, a]) => ({ w, posts: a, n: a.length, med: median(a.map(o => o[key])) })), up = ws.filter(x => x.med >= 1.15).sort((a, b) => b.med - a.med || b.n - a.n).slice(0, 12), dn = ws.filter(x => x.med <= .87).sort((a, b) => a.med - b.med || b.n - a.n).slice(0, 12);
    const chip = (x, i, u) => `<button class="kwb ${u ? 'up' : 'dn'}" data-k="${u ? 'u' : 'd'}${i}"><b>${esc(CPW.get(x.w) || x.w)}</b><span>${eff(x.med)} · ${fmt(x.n)}</span></button>`, none = t => `<div class="note" style="margin:0">${t}</div>`;
    head($('#klT'), up.length ? `En ${PL[p]}, «${CPW.get(up[0].w) || up[0].w}» acompaña a los copys con más ${noun}: ${eff(up[0].med)}` : dn.length ? `En ${PL[p]}, «${CPW.get(dn[0].w) || dn[0].w}» aparece en los copys con menos ${noun}: ${eff(dn[0].med)}` : `En ${PL[p]} ninguna palabra cambia el resultado por sí sola`);
    el.innerHTML = `<div class="kwg"><div><div class="tbh"><i>▲</i><b>Acompañan a lo que más rinde</b></div><div class="kwc">${up.map((x, i) => chip(x, i, 1)).join('') || none('Ninguna palabra se despega hacia arriba todavía.')}</div></div><div><div class="tbh lo"><i>▼</i><b>Acompañan a lo que menos rinde</b></div><div class="kwc">${dn.map((x, i) => chip(x, i, 0)).join('') || none('Ninguna palabra queda claramente debajo.')}</div></div></div><div class="note" style="margin:0">Cada ficha dice cómo les fue a los copys que usan esa palabra y en cuántos aparece. Solo cuentan las que salen en ${minN} copys o más. Una palabra suele venir con un tema o una campaña: es pista de qué conversación funciona, no palabra mágica.</div>`;
    $$('.kwb', el).forEach(b => b.addEventListener('click', () => { const x = (b.dataset.k[0] === 'u' ? up : dn)[+b.dataset.k.slice(1)], wd = CPW.get(x.w) || x.w; openEx(b, `Copys de ${PL[p]} con «${wd}»: ${eff(x.med)} de ${noun} contra lo normal`, x.posts, key, `Hay ${fmt(x.n)} publicaciones de ${PL[p]} cuyo copy usa «${wd}».`); })); return; }
  const s = B.l.filter(o => !(key === 'ix' && o.er > 100)).sort(byTop(key)), k = Math.min(6, Math.floor(s.length / 2)), show = cpS.tab === 'top' ? s.slice(0, k) : s.slice(-k).reverse();
  if (!show.length) { head($('#klT'), 'Faltan copys para comparar'); el.innerHTML = '<div class="empty"><b>Faltan copys para comparar</b>Con dos copys medibles o más, aquí aparecen los que mejor y peor rindieron.</div>'; return; }
  head($('#klT'), cpS.tab === 'top' ? `El copy más fuerte de ${PL[p]} logró ${pct(show[0][rawK(key)], key === 'ix' ? 2 : 1)} de ${key === 'ix' ? 'ER básico' : 'VTR'}` : `El copy más bajo de ${PL[p]} se quedó en ${pct(show[0][rawK(key)], key === 'ix' ? 2 : 1)} de ${key === 'ix' ? 'ER básico' : 'VTR'}`);
  el.innerHTML = `<div class="kqg">${show.map(o => cpQuote(o, key)).join('')}</div><div class="note" style="margin:0">${cpS.tab === 'top' ? 'Busca qué tienen en común. Con «Usar como base» el texto pasa al estudio para trabajarlo.' : 'Mira qué les faltó frente a los que mejor rindieron. El texto no es lo único que pesa: revisa también la pieza.'}</div>`; cpWireQ(el);
}
