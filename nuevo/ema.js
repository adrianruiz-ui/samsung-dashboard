/* ===== Pídele a EMA =====
   Reconoce cuando la frase es un pedido y no una pregunta («ármame el Weekly», «bájame un Excel de…», «llévame a…», «filtra por…») y lo resuelve con lo que el tablero ya sabe hacer:
   el motor de preguntas lee el alcance, pedido.js arma el Excel y report.js/weekly.js el Weekly. Aquí no se calcula ninguna cifra.
   Son reglas propias, sin IA: nada sale del navegador. Mientras se escribe solo se dice qué se entendió; el pedido corre con Enter o con el botón.
   EMAX.act(texto, api) → null si es una pregunta, o { say, sub, btn, run, chips, list }. api viene de ask.js. Si run devuelve otra tarjeta, se muestra en su lugar.
   EMAX.words(texto) → el texto con las palabras que le enseñaron («cuando diga el Fold, me refiero a Galaxy Z Fold7») ya cambiadas. Viven en este navegador. */
window.EMAX = (() => {
  const fold = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[¿?¡!,;:"“”«»().]/g, ' ').replace(/\s+/g, ' ').trim();
  const PRE = /^(?:(?:oye|hey|hola|ema|por favor|porfa|porfis|me puedes|puedes|podrias|me ayudas a|quiero que|necesito que)\s+)+/;
  const SEC = [['hoy', /^(?:hoy|inicio|portada)$/], ['res', /^resultados?$/], ['rep', /^(?:reportes?(?: semanal)?|weekly)$/], ['cre', /^(?:creatividad|biblia(?: de los creativos)?)$/], ['map', /^(?:mapa(?: de campanas)?|arbol(?: de campanas)?)$/], ['his', /^historias?$/], ['ctl', /^control$/]];
  const CAN = ['Ármame el Weekly', 'Bájame un Excel de los Reels de diciembre', 'Llévame a los carruseles con mejor ER básico', 'Filtra por TikTok orgánico', 'Quita los filtros'];
  const wkSet = w => { S.end = w; S.pt = 'w'; setPer('w'); };
  const sect = t => { const z = t.replace(/^(?:a |al |en |la |el |las |los |seccion |espacio |de )+/, '').trim(), s = SEC.find(x => x[1].test(z)); return s ? s[0] : null; };

  /* ---- Cómo hablan: palabras que le enseñan ---- */
  const WK = 'smx-ema-palabras', WMAX = 60, ART = '(?:(?:el|la|los|las|lo|un|una) )?';
  const wGet = () => { try { const a = JSON.parse(localStorage.getItem(WK) || '[]'); return Array.isArray(a) ? a.filter(z => z && z.d && z.y).slice(0, WMAX) : []; } catch (e) { return []; } };
  const wPut = a => { try { localStorage.setItem(WK, JSON.stringify(a.slice(0, WMAX))); return true; } catch (e) { return false; } };
  const bare = d => fold(d).replace(new RegExp('^' + ART), '').trim(), ACC = { a: 'aáà', e: 'eéè', i: 'iíì', o: 'oóò', u: 'uúùü', n: 'nñ' };
  const loose = d => bare(d).split('').map(c => ACC[c] ? `[${ACC[c]}]` : c === ' ' ? '\\s+' : c.replace(/[^a-z0-9]/g, '\\$&')).join(''), tight = z => fold(z).replace(/[^a-z0-9]/g, '');
  /* Una sola pasada, de la más larga a la más corta: lo que ya se cambió no se vuelve a cambiar */
  const wordsOf = raw => { const L = wGet().filter(z => !tight(raw).includes(tight(z.y))).sort((a, b) => bare(b.d).length - bare(a.d).length); if (!L.length) return { t: raw, used: [] };
    const used = [], re = new RegExp(`(?<![\\p{L}\\p{N}])(?:(?:el|la|los|las)\\s+)?(?:${L.map(z => `(${loose(z.d)})`).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
    const t = raw.replace(re, (m, ...g) => { const z = L[g.findIndex((v, i) => i < L.length && v !== undefined)]; if (!z) return m; used.includes(z) || used.push(z); return z.y; }); return { t, used }; };
  const words = raw => wordsOf(raw).t, SAY1 = '(?:diga|digamos|digo|decimos|escriba|escribamos|ponga|pongo|leas)', MEAN = '(?:me refiero al?|nos referimos al?|quiero decir|hablo del?|hablamos del?|es|son|significa|entiende|busca)';
  const TEACH = [new RegExp(`^(?:cuando|si) (?:yo |te )?${SAY1} (.+?)[ ,]+(?:es que )?${MEAN} (.+)$`, 'i'), new RegExp(`^(?:aprende|apr[eé]ndete|recuerda|acu[eé]rdate|anota)(?: de)? que (.+?) (?:es|son|significa|quiere decir) (.+)$`, 'i')], TEACH2 = /^al? (.+?) (?:le|les) (?:decimos|digo|dicen|llamamos) (.+)$/i;
  const clean = z => z.replace(/[«»"“”'‘’]/g, '').replace(/^[\s,:]+|[\s,.;:]+$/g, '').trim();
  function teach(raw, api) {
    const one = z => { const t = z.trim().replace(/^(?:oye |hey |hola )?(?:ema)?[\s,]*/i, '').replace(/[«»"“”]/g, '').replace(/\s+/g, ' '); let m = TEACH.map(r => t.match(r)).find(Boolean), k = 0; if (!m && (m = t.match(TEACH2))) k = 1; return m && { d: clean(m[k ? 2 : 1]), y: clean(m[k ? 1 : 2]).replace(/^(?:el|la|los|las|al?) (?=\S)/i, '') }; };
    const f = fold(raw).replace(PRE, '');
    if (/^(?:que (?:has aprendido|aprendiste|palabras (?:sabes|conoces)|te (?:he|hemos) ensenado|te ensene)|(?:mis|tus|nuestras) palabras|palabras)$/.test(f)) return wCard();
    let m = /^(?:olvida|olvidate de|borra|quita) (?:la palabra |lo de |que )?(.+)$/.exec(f); if (m) { const z = wGet().find(w => bare(w.d) === bare(m[1])); if (z) return { say: `Olvido «${z.d}».`, sub: `Ya no lo voy a leer como ${z.y}.`, btn: 'Olvidar', run: () => { wPut(wGet().filter(w => bare(w.d) !== bare(z.d))); return wCard('Listo, ya se me olvidó.'); } }; }
    if (/^(?:cuando|si) (?:yo |te )?(?:diga|digamos|digo|decimos|escriba|ponga)\b/.test(f) && !raw.split(/\s*;\s*/).some(one)) return { say: '¿A qué te refieres con eso?', sub: 'Termina la frase: «cuando diga el Fold, me refiero a Galaxy Z Fold7».' };
    const got = raw.split(/\s*;\s*/).filter(z => z.trim()).map(one); if (!got.length || !got.some(Boolean)) return null;
    const ok = got.filter(z => z && bare(z.d).length > 1 && z.y.length > 1), NO = ['de', 'en', 'el', 'la', 'los', 'las', 'por', 'con', 'sin', 'y', 'que', 'vs', 'contra', 'mes', 'semana', 'ano']; if (!ok.length) return null;
    if (ok.some(z => NO.includes(bare(z.d)))) return { say: 'Esa palabra la uso para entender todo lo demás.', sub: 'Escoge otra y me la aprendo.' };
    const save = () => { const a = wGet().filter(w => !ok.some(z => bare(z.d) === bare(w.d))); if (!wPut([...ok.map(z => ({ d: z.d, y: z.y })), ...a])) return { say: 'No lo pude guardar en este navegador.' }; return { say: ok.length > 1 ? `Listo, ya me aprendí ${ok.length}.` : `Listo. «${ok[0].d}» es ${ok[0].y}.`, sub: 'Se queda en este navegador. Si quieres que lo sepan los demás, cópialas y que me las peguen aquí.', chips: [`¿Cómo nos fue con ${ok[0].d}?`, '¿Qué has aprendido?'] }; };
    if (ok.length > 1) return { say: `Va, son ${ok.length} palabras.`, sub: ok.map(z => `«${z.d}» es ${z.y}`).join(' · '), btn: 'Apréndetelas', run: save };
    const z = ok[0], R = api.read(words(z.y), 1); if (!R.has && !R.metric) { const w = fold(z.y).split(' ').filter(c => c.length > 2), near = [...DB.pr, ...DB.c, ...DB.sc].filter((n, i, a) => n && n !== 'NA' && a.indexOf(n) === i && w.some(c => fold(n).includes(c))).slice(0, 5); return { say: `«${z.y}» no lo encuentro en la base.`, sub: near.length ? '¿Es alguno de estos?' : 'Dímelo como está escrito en la base y me lo aprendo.', chips: near.map(n => `Cuando diga ${z.d}, me refiero a ${n}`) }; }
    return { say: `Va. Cuando digas «${z.d}», busco ${z.y}.`, sub: R.has ? R.n ? `Con eso encontré ${fmt(R.n)} ${R.n === 1 ? 'publicación' : 'publicaciones'} en la base.` : 'Lo conozco, pero todavía no tiene publicaciones.' : 'Es una métrica que ya conozco.', btn: 'Apréndetelo', run: save }; }
  const wCard = say => { const a = wGet(); return a.length ? { say: say || `Me has enseñado ${a.length === 1 ? 'una palabra' : a.length + ' palabras'}.`, sub: 'Viven en este navegador. Para que alguien más las tenga, cópialas y que las pegue aquí.', list: a.map(z => ({ t: `«${z.d}»`, s: z.y, rm: () => { wPut(wGet().filter(w => bare(w.d) !== bare(z.d))); return wCard(); } })), btn: 'Copiar para el equipo', run: () => { navigator.clipboard.writeText(wGet().map(z => `Cuando diga ${z.d}, me refiero a ${z.y}`).join('; ')).then(() => xpToast('Copiadas. Que las peguen en Pregúntale a EMA'), () => xpToast('No se pudo copiar', true)); return wCard(); } } : { say: say || 'Todavía no me enseñas ninguna.', sub: 'Dime cómo le dicen a algo y me lo aprendo.', chips: ['Cuando diga el Fold, me refiero a Galaxy Z Fold7'] }; };

  /* La frase para el Excel: la que se escribió, sin la orden. Si es «eso», se arma con lo que se entendió de la pregunta anterior */
  const xlText = (raw, api) => { const t = raw.trim().replace(/^[¿¡\s]*(?:(?:oye|hey|hola|ema|por favor|porfa)[\s,]+)*/i, '').replace(/^(?:me\s+)?(?:b[aá]ja(?:me|lo)?|desc[aá]rga(?:me|lo)?|exp[oó]rta(?:me|lo)?|[aá]rma(?:me)?|haz(?:me)?|p[aá]sa(?:me)?|dame|quiero|necesito|genera(?:me)?|saca(?:me)?|cr[eé]a(?:me)?)\s*/i, '').replace(/^(?:un|una|el|la)?\s*(?:excel|xlsx|archivo|libro)\s*(?:(?:del?|con|para)\s+)?/i, '').replace(/\s*(?:en|a|como)\s+(?:un\s+)?(?:excel|xlsx)\s*$/i, '').trim();
    if (!/^(?:eso|esto|esa tabla|la respuesta|lo anterior|lo mismo)?$/i.test(t)) return t;
    const b = api.base(); if (!b || !t) return ''; const c = (b.chips || []).filter(z => z.id !== 'period:none'), of = k => c.filter(z => k.test(z.kind)).map(z => z.label);
    return ['lista de', ...(of(/formato/i).length ? of(/formato/i) : ['publicaciones']), ...of(/plataforma|red/i).map(z => 'de ' + z), ...of(/campaña|producto/i).map(z => `de «${z}»`), ...(of(/periodo/i).length ? ['en ' + of(/periodo/i).map(z => z.toLowerCase()).join(' y ')] : []), ...(of(/métrica/i).filter(z => z !== 'Publicaciones').length ? ['con ' + of(/métrica/i).filter(z => z !== 'Publicaciones').join(', ')] : [])].join(' '); };

  function act(raw, api) {
    const T = teach(raw, api); if (T) return T; raw = words(raw);
    const f = fold(raw).replace(PRE, ''); if (!f) return null; let m;
    const verb = /^(?:me )?(armame|arma|hazme|haz|preparame|prepara|generame|genera|creame|crea|sacame|saca|bajame|baja|bajalo|descargame|descarga|descargalo|exportame|exporta|exportalo|pasame|dame|quiero|necesito|abre|abreme|llevame|ve|vamos|ir|ensename|muestrame|filtra|filtrame|filtralo|pon|ponme|deja|dejame|cambia|cambiame|quita|quitame|limpia|borra|actualiza|copia|copiame|cierra|activa|prende|inicia|empieza)\b/.exec(f), v = verb && verb[1], rest = verb ? f.slice(verb[0].length).trim() : f;
    /* ¿Por qué? */
    if ((m = /^(?:y |pero |ok |a ver )?(?:eso |esto )?(?:por que|porque|a que se debe|de donde (?:viene|sale|salio)|que (?:lo|la) (?:movio|subio|bajo))(?: |$)(.*)$/.exec(f))) { const z = m[1].replace(/^(?:nos |les |le )?(?:subio|bajo|crecio|cayo|aumento|disminuyo|fue|paso|esta|estan|anda|andan|bajaron|subieron|cambio|cambiaron)\b ?/, '').replace(/^(?:tan |muy |mas )?(?:alt[oa]s?|baj[oa]s?|asi|bien|mal|eso|esto)?\b ?/, '').replace(/^(?:el|la|los|las) /, '').trim();
      return { say: 'Lo estoy desglosando.', wait: api.why(z.length > 2 ? z : '', /\b(?:subio|subieron|crecio|aumento)\b/.test(f) ? 1 : /\b(?:bajo|bajaron|cayo|disminuyo)\b/.test(f) ? -1 : 0) }; }
    /* Su voz: cómo suena en este equipo y cuál se escoge */
    if (/\btu voz\b|\bcambia(?:r|le)? (?:de|la) voz\b|\bcomo (?:suenas|hablas|te oyes|te escuchas)\b|\b(?:oirte|escucharte|que hables|hablame)\b|^(?:habla|di algo|presentate)$/.test(f)) return { say: 'Déjame aclararme la garganta.', wait: api.voz() };
    /* ¿Ya había pasado? ¿Cuándo fue la última vez…? Lo de la última publicación de algo lo contesta el motor */
    if (!/\b(?:seguidores|public\w+|subimos|posteamos|postearon|usamos|hablamos|lanzamos)\b/.test(f) && (/\bya (?:nos |les )?(?:habia\w*|ha|han|hemos) (?:pasado|bajado|subido|caido|ocurrido|estado|tenido|visto)\b/.test(f) || /\b(?:nos )?ha(?:bia)? pasado (?:antes|esto|algo)\b/.test(f) || /\bte acuerdas\b/.test(f) || /\b(?:otra|alguna) (?:semana|vez) (?:asi|igual|parecida)\b/.test(f) || /\bque paso (?:la ultima vez|las otras veces|despues)\b/.test(f) || /\b(?:ultima vez que|desde cuando no) (?:\w+ ){0,3}(?:bajamos|subimos|baj[oa]|subio|caimos|asi)\b/.test(f) || /\b(?:ultima (?:vez|semana)|desde cuando|hace cuanto)\b.*\bmetas?\b/.test(f))) return { say: 'Déjame hacer memoria.', wait: api.mem(f) };
    /* Weekly */
    if (/\b(?:weekly|reporte semanal|reporte de la semana)\b/.test(f) && (v || /^(?:el )?(?:weekly|reporte semanal)/.test(f)) && !/\bexcel\b/.test(f)) { m = /\b(?:semana|s|w) ?(\d{1,2})\b/.exec(f); const w = m ? +m[1] : S.pt === 'w' ? S.end : LAST;
      if (w < 1 || w > LAST) return { say: `La semana ${w} no la tengo todavía.`, sub: `La última con datos es la ${LAST}.`, chips: [`Ármame el Weekly de la semana ${LAST}`] };
      return { say: `Va. Te abro el Weekly de la semana ${w}.`, sub: 'Las cifras y gráficas ya van puestas. Tú revisas, escribes y lo creas.', btn: 'Abrir el Weekly', run: () => { api.close(); wkSet(w); S.space === 'rep' ? update() : go('rep'); } }; }
    /* Excel */
    if (v && (/\b(?:excel|xlsx)\b/.test(f) || /^(?:baja|descarga|exporta)/.test(v)) && !/\b(?:power ?point|pptx?|video|imagen)\b/.test(f)) { const t = xlText(raw, api);
      return { say: t ? 'Va, te armo ese Excel.' : 'Va, abro el armador de Excel.', sub: t ? `Pido: «${t}». Lo revisas antes de bajarlo.` : 'Ahí me dices qué quieres que lleve.', btn: 'Armar el Excel', run: () => { api.close(); xlsGo(null, t || undefined); } }; }
    /* Cosas del tablero */
    if (/^(?:quita|quitame|limpia|borra)$/.test(v || '') && /^(?:me )?(?:todos )?(?:los |mis )?filtros?$/.test(rest)) return Object.values(S.flt).some(z => z.length) || S.pauta !== 'all' ? { say: 'Te dejo el tablero sin filtros.', sub: 'El periodo se queda igual.', btn: 'Quitar los filtros', run: () => { api.close(); S.flt = {}; S.pauta = 'all'; setPauta('all'); update(); } } : { say: 'No hay filtros puestos.', sub: 'Ya estás viendo todo.' };
    if ((m = /\b(?:modo|tema) (claro|oscuro)\b/.exec(f)) && (v || f === m[0])) { const dk = m[1] === 'oscuro', now = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; return dk === now ? { say: `Ya está en modo ${m[1]}.` } : { say: `Cambio a modo ${m[1]}.`, btn: 'Cambiar', run: () => { api.close(); theme(); } }; }
    if (v && /\bmodo presentacion\b/.test(f)) return { say: 'Va, en modo presentación.', btn: 'Presentar', run: () => { api.close(); present(); } };
    if (v && /\bpantalla de oficina\b/.test(f)) return { say: 'Pongo la pantalla de oficina.', sub: 'El tablero va rotando solo.', btn: 'Empezar', run: () => { api.close(); tvStart(); } };
    if (v && /\bvistas? guardadas?\b/.test(f)) return { say: 'Abro tus vistas guardadas.', btn: 'Abrir', run: () => { api.close(); openViews(null); } };
    if (/^copia/.test(v || '') && /\b(?:liga|link|enlace)\b/.test(f)) return { say: 'Copio la liga de lo que estás viendo.', btn: 'Copiar la liga', run: () => { api.close(); copyLink({}); } };
    if (v === 'actualiza' && /^(?:los )?(?:datos|tablero|base|la base|el tablero)?$/.test(rest)) return { say: 'Vuelvo a leer la base.', btn: 'Actualizar', run: () => { api.close(); smxRefresh(); } };
    /* Ir a una sección */
    if (/^(?:abre|abreme|llevame|ve|vamos|ir|ensename|muestrame)$/.test(v || '')) { const s = sect(rest); if (s) return S.space === s ? { say: `Ya estás en ${SNAME[s]}.` } : { say: `Vamos a ${SNAME[s]}.`, btn: 'Ir', run: () => { api.close(); go(s); } }; }
    /* Llevar a unos contenidos o filtrar donde se está */
    const nav = /^(?:llevame|ve|vamos|ir)$/.test(v || ''), flt = /^(?:filtra|filtrame|filtralo|pon|ponme|deja|dejame|cambia|cambiame)$/.test(v || '');
    if (nav || flt) { const t = rest.replace(/^(?:me )?(?:a |al |por |para |con |en |solo |nada mas |la |el |los |las )+/, ''), R = t && api.read(t.replace(/\b(?:que )?(?:mejor(?:es)? )?(?:jalaron|jalo|funcionaron|pegaron)(?: mejor| mas)?\b/, ' con mejor er basico'));
      if (R && nav && R.spec.intent === 'rank' && R.list.length) { const l = R.list.slice(0, 40); return { say: `Encontré ${fmt(R.list.length)}. Te llevo a verlos.`, sub: R.scope, btn: 'Ver los contenidos', run: () => { const a = api.toP(l); if (!a.length) return xpToast('Esas publicaciones son de otro año. Cámbialo en el centro de control para verlas'); api.close(); qpSet(document.body, { n: rest.replace(/^(?:a |al )/, '').replace(/^./, c => c.toUpperCase()), ey: R.scope, l: a, m: { ber: 'er', vtr: 'vtr', reach: 'reach' }[R.mk] || 'basic' }); } }; }
      /* Con lo que está puesto en el centro de control no hay nada, pero en el resto de la base sí */
      if (R && R.has && !R.n) { const W = api.read(t, 1); if (!W.n) return { say: 'Eso no lo tengo en la base.', sub: 'Prueba con otra red, campaña o periodo.' };
        return { say: `Con lo que tienes puesto no hay, pero en toda la base encontré ${fmt(W.n)}.`, sub: W.what, btn: 'Verlos', run: () => { const a = api.toP(W.list.length ? W.list.slice(0, 40) : W.posts); if (!a.length) return xpToast('Esas publicaciones son de otro año. Cámbialo en el centro de control para verlas'); api.close(); qpSet(document.body, { n: W.what || 'Contenidos', ey: 'Toda la base', l: a, m: W.list.length ? { ber: 'er', vtr: 'vtr', reach: 'reach' }[W.mk] || 'basic' : 'basic' }); } }; }
      /* El tablero no filtra por influencer, Stay & Play ni lo que dice el copy: se enseñan los contenidos */
      if (R && R.has && !R.can) return { say: 'Por eso no filtra el tablero, pero te los puedo enseñar.', sub: `${R.what} · ${fmt(R.n)} ${R.n === 1 ? 'publicación' : 'publicaciones'}`, btn: 'Ver los contenidos', run: () => { const a = api.toP(R.posts); if (!a.length) return xpToast('Esas publicaciones son de otro año. Cámbialo en el centro de control para verlas'); api.close(); qpSet(document.body, { n: R.what, ey: R.scope, l: a, m: 'basic' }); } };
      if (R && R.has) return { say: nav ? 'Te llevo a Resultados con eso puesto.' : 'Lo filtro aquí mismo.', sub: `${R.what} · ${fmt(R.n)} ${R.n === 1 ? 'publicación' : 'publicaciones'}${R.miss ? `. ${R.miss}` : ''}`, btn: nav ? 'Llévame' : 'Filtrar', run: () => api.dash(R.spec, flt) };
      return { say: 'Eso todavía no lo sé hacer.', sub: 'Pero sí te puedo ayudar con esto:', chips: CAN }; }
    /* Un pedido que no se reconoce: se dice qué sí se puede. «Dame» y «quiero» suelen ser preguntas y siguen su camino */
    if (/^(?:armame|arma|hazme|haz|preparame|prepara|generame|genera|creame|crea|abre|abreme|activa|prende|cierra|inicia|empieza|copia|copiame|borra|limpia)$/.test(v || '')) return { say: 'Eso todavía no lo sé hacer.', sub: 'Pero sí te puedo ayudar con esto:', chips: CAN };
    return null;
  }
  return { act, CAN, fold, words, wordsOf, learned: () => wGet().length };
})();
