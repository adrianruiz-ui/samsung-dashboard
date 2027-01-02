/* ===== Lo que EMA sabe del mundo =====
   La base dice qué publicamos; esta lista dice de qué habla la gente. Sirve para entender mejor una pregunta, nunca para explicar un resultado:
   una fecha o un tema se muestra como contexto, no como causa. Todo está escrito aquí, a la vista, para que el equipo lo revise y lo cambie.
   1. Calendario: semanas de la cuenta y fechas de México.   2. Temas: cómo se nombran al preguntar y cómo se reconocen en la base.
   3. Lenguaje: cómo habla la gente.   4. Escenas propias: fechas que vienen, qué es normal, ideas y en qué fijarse. */
window.EMAC = (function () {
  const D = (y, m, d) => new Date(y, m, d), add = (d, n) => D(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const fold = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const days = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);

  /* ---- 1. Calendario ----
     El motor cuenta las semanas de 2027 a partir del domingo 27 de diciembre; en esta cuenta esa es todavía la 53 de 2026 y la 1 de 2027
     empieza el domingo 3 de enero. Por eso «esta semana» o «hace 2 semanas» se convierten aquí en su número antes de pasar al motor. */
  const w1 = y => { const j = D(y, 0, 1); return add(j, y < 2027 ? -j.getDay() : (7 - j.getDay()) % 7); };
  const wkOf = d => { let y = d.getFullYear(); if (days(w1(y + 1), d) >= 0) y++; else if (days(w1(y), d) < 0) y--; return [y, Math.floor(days(w1(y), d) / 7) + 1]; };
  const wtx = n => { const [y, w] = wkOf(add(new Date(), -7 * n)); return `semana ${w} de ${y}`; };
  const span = n => { const a = wkOf(add(new Date(), -7 * n)), b = wkOf(add(new Date(), -7)); return a[0] === b[0] ? `semana ${a[1]} a ${b[1]} de ${b[0]}` : null; };
  /* Devuelve la pregunta con las semanas relativas ya numeradas, y si hablaba de un tiempo relativo a hoy */
  const MM = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre';
  function when(text, ult) {
    let t = fold(text), n0 = t; const R = (re, f) => { t = t.replace(re, f); };
    R(/\b(?:vs|versus|contra|comparad[oa]s? con|frente a) (?:la )?semana (?:pasada|anterior)\b/gi, () => `${wtx(0)} vs ${wtx(1)}`);
    R(/\bhace (\d+|una|dos|tres|cuatro) semanas?\b/gi, (m, k) => wtx({ una: 1, dos: 2, tres: 3, cuatro: 4 }[k.toLowerCase()] || +k));
    R(/\b(?:las )?(?:ultimas|pasadas) (\d+|dos|tres|cuatro) semanas\b/gi, (m, k) => span({ dos: 2, tres: 3, cuatro: 4 }[k.toLowerCase()] || +k) || m);
    R(/\b(?:la )?semana antepasada\b/gi, () => wtx(2));
    R(/\b(?:la )?semana (?:pasada|anterior)\b|\bla (?:pasada|ultima) semana\b/gi, () => wtx(1));
    R(/\b(?:en )?esta semana(?: actual| en curso)?\b(?! \d)|\bsemana actual\b/gi, () => wtx(0));
    R(/\b((?:va|vamos|van|viene|llevamos|cerramos|pinta) (?:en )?)(?:el|la) (mes|semana|ano)\b(?! (?:pasad|anterior|del?\b|que))/gi, (m, a, u) => a + (/^sem/i.test(u) ? wtx(0) : /^mes/i.test(u) ? 'este mes' : 'este ano'));
    /* «Desde octubre» llega hasta el último mes que tiene publicaciones, no es solo octubre */
    const rel0 = t !== n0; if (ult != null) R(new RegExp(`\\bdesde (?:el mes de |principios de |inicios de |mediados de |finales de )?(${MM})(?: (?:de |del )?(20\\d\\d))?\\b(?! (?:a|al|hasta|y|-) )`, 'gi'), (m, a, y) => { const u = new Date(ult * 864e5 + 432e5), i = MM.split('|').indexOf(a.toLowerCase()), yy = y ? +y : u.getFullYear() - (i > u.getMonth() ? 1 : 0), f = MM.split('|')[u.getMonth()]; return i === u.getMonth() && yy === u.getFullYear() ? `en ${f} de ${yy}` : yy * 12 + i > u.getFullYear() * 12 + u.getMonth() ? m : `de ${a} de ${yy} a ${f} de ${u.getFullYear()}`; });
    const rel = rel0 || /\b(?:este mes|mes (?:pasado|anterior|actual)|ultim[oa]s? (?:\d+ )?(?:mes|meses|dias?|semanas?)|hoy|ayer|antier|hace \d+ (?:dias?|meses))\b/i.test(t);
    return { t: t === n0 ? text : t, rel };
  }

  /* Reglas de fechas: el enésimo día de la semana de un mes, el último, y el Domingo de Resurrección */
  const nth = (y, m, dow, n) => { const f = D(y, m, 1); return D(y, m, 1 + (dow - f.getDay() + 7) % 7 + (n - 1) * 7); };
  const last = (y, m, dow) => { const l = D(y, m + 1, 0); return add(l, -((l.getDay() - dow + 7) % 7)); };
  const easter = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return D(y, Math.floor(n / 31) - 1, n % 31 + 1); };
  const one = (m, d) => y => [D(y, m, d), D(y, m, d)], two = (m, d, m2, d2) => y => [D(y, m, d), D(y, m2, d2)], at = f => y => { const d = f(y); return [d, d]; };

  /* ---- 2. Temas ----
     n nombre · en cómo se dice con «en» · q cómo lo escribe la gente al preguntar · b cómo se reconoce en la base (nombre de campaña o subcampaña, Signal y texto del post)
     d fecha de cada año · conf: la anuncia alguien cada año, aquí va la aproximada · c contexto en una frase · sin d: es un tema, no una fecha */
  const T = [
    { id: 'anonuevo', n: 'Año Nuevo', q: /\bano nuevo\b|\bnew year\b/, b: /ano nuevo|new year|proposito/, d: one(0, 1), c: 'Propósitos, listas y empezar de cero.' },
    { id: 'reyes', n: 'Día de Reyes', q: /\b(?:dia de )?(?:los )?reyes(?: magos)?\b|\brosca\b/, b: /dia de reyes|reyes magos|rosca de/, d: one(0, 6), c: 'Rosca, regalos y la noche anterior con los niños.' },
    { id: 'candelaria', n: 'Día de la Candelaria', q: /\bcandelaria\b|\btamales\b/, b: /candelaria|tamal/, d: one(1, 2), c: 'Le tocan los tamales a quien sacó el muñeco de la rosca.' },
    { id: 'constitucion', n: 'Puente de la Constitución', q: /\bpuente de (?:febrero|la constitucion)\b/, b: /puente de febrero/, d: at(y => nth(y, 1, 1, 1)), c: 'Fin de semana largo: viajes cortos y planes en casa.' },
    { id: 'superbowl', n: 'Super Bowl', q: /\bsuper ?bowl\b|\bmedio tiempo\b/, b: /super ?bowl|half ?time/, d: at(y => nth(y, 1, 0, 2)), c: 'Se ve por el partido, por los comerciales y por el medio tiempo.' },
    { id: 'valentin', n: 'San Valentín', q: /\bsan valentin\b|\b14 de feb(?:rero)?\b|\bdia (?:del amor|de los enamorados)(?: y la amistad)?\b/, b: /san valentin|14 de febrero|valentine|amor y la amistad/, d: one(1, 14), c: 'En México también es el día de la amistad, no solo de las parejas.' },
    { id: '8m', n: '8M', q: /\b8 ?m\b|\b8 de marzo\b|\bdia de la mujer\b/, b: /\b8m\b|dia (?:internacional )?de la mujer|women'?s day/, d: one(2, 8), c: 'Día de marcha y de conversación seria. No es fecha de festejo ni de venta.' },
    { id: 'juarez', n: 'Puente de Benito Juárez', q: /\bpuente de marzo\b|\bbenito juarez\b/, b: /puente de marzo/, d: at(y => nth(y, 2, 1, 3)), c: 'Fin de semana largo, casi junto con la primavera.' },
    { id: 'semanasanta', n: 'Semana Santa', q: /\bsemana santa\b|\bpascuas?\b/, b: /semana santa|\bpascua\b|easter/, d: y => { const e = easter(y); return [add(e, -7), e]; }, c: 'Vacaciones largas: playa, carretera y ciudades más vacías.' },
    { id: 'tierra', n: 'Día de la Tierra', q: /\bdia de la tierra\b/, b: /dia de la tierra|earth day/, d: one(3, 22), c: 'Conversación de cuidado del planeta.' },
    { id: 'nino', n: 'Día del Niño', q: /\bdia del? (?:los )?nin[oa]s?\b/, b: /dia del? (?:los )?nin|children'?s day/, d: one(3, 30), c: 'Nostalgia, juegos y fotos de cuando éramos chicos.' },
    { id: 'cinco', n: '5 de mayo', q: /\b(?:5|cinco) de mayo\b/, b: /cinco de mayo|batalla de puebla/, d: one(4, 5), c: 'Se festeja mucho más en Estados Unidos que en México.' },
    { id: 'madres', n: 'Día de las Madres', q: /\bdia de (?:las? )?ma(?:dres?|mas?)\b|\b(?:el|lo|los|la|las) de (?:las )?ma(?:dres|mas)\b|\b10 de mayo\b|\bmother'?s day\b/, b: /dia de (?:las? )?ma(?:dre|ma)|mother'?s day|\bmoms?\b|10 de mayo/, d: one(4, 10), c: 'En México siempre es el 10 de mayo, caiga en el día que caiga.' },
    { id: 'maestro', n: 'Día del Maestro', q: /\bdia del? (?:los )?maestr[oa]s?\b/, b: /dia del maestro/, d: one(4, 15), c: 'Agradecimientos y recuerdos de la escuela.' },
    { id: 'hotsale', n: 'Hot Sale', q: /\bhot ?sale\b/, b: /hot ?sale/, d: y => { const a = nth(y, 4, 1, 4); return [a, add(a, 8)]; }, conf: 1, c: 'La campaña de ventas en línea de fin de mayo.' },
    { id: 'musica21', n: 'Día de la Música', q: /\bdia de la musica\b/, b: /dia de la musica/, d: one(5, 21), c: 'Playlists, conciertos y canciones que marcaron a alguien.' },
    { id: 'padre', n: 'Día del Padre', q: /\bdia del? (?:los )?pa(?:dres?|pas?)\b/, b: /dia del? (?:los )?pa(?:dre|pa)|father'?s day/, d: at(y => nth(y, 5, 0, 3)), c: 'Tercer domingo de junio. Humor de papás y agradecimiento.' },
    { id: 'orgullo', n: 'Orgullo', q: /\borgullo\b|\bpride\b|\blgbt\w*/, b: /\borgullo\b|\bpride\b|lgbt/, d: one(5, 28), c: 'Se vive todo junio; la marcha grande suele ser el último sábado.' },
    { id: 'mundial', n: 'Mundial 2026', q: /(?!)/, b: /mundial(?! femenil)|world cup|\bfwc\b/, d: y => y === 2026 ? [D(2026, 5, 11), D(2026, 6, 19)] : null, c: 'Se jugó en México, Estados Unidos y Canadá.' },
    { id: 'femenil27', n: 'Mundial Femenil', q: /\bmundial femenil\b/, b: /mundial femenil/, d: y => y === 2027 ? [D(2027, 5, 24), D(2027, 6, 25)] : null, conf: 1, c: 'Se juega en Brasil.' },
    { id: 'emoji', n: 'Día del Emoji', q: /\bdia del emoji\b/, b: /dia del emoji|emoji day/, d: one(6, 17), c: 'Buen pretexto para jugar en X y Threads.' },
    { id: 'verano', n: 'Vacaciones de verano', q: /\bvacaciones(?: de verano)?\b/, b: /vacacion|verano|summer/, d: y => [D(y, 6, 16), last(y, 7, 0)], conf: 1, c: 'Rutina distinta: viajes, tiempo en casa y más pantalla de día.' },
    { id: 'gato', n: 'Día del Gato', q: /\bdia del gato\b/, b: /dia del gato/, d: one(7, 8), c: 'Fotos y videos de mascotas por todos lados.' },
    { id: 'foto19', n: 'Día de la Fotografía', q: /\bdia de la (?:fotografia|foto)\b/, b: /dia (?:mundial )?de la fotografia/, d: one(7, 19), c: 'Buen pretexto para enseñar lo que hace la cámara.' },
    { id: 'gamer29', n: 'Día del Gamer', q: /\bdia del gamer\b/, b: /dia del gamer/, d: one(7, 29), c: 'Comunidad de videojuegos: retos, setups y nostalgia.' },
    { id: 'clases', n: 'Regreso a clases', q: /\bregreso a (?:las )?clases\b|\bback to school\b|\bvuelta a clases\b/, b: /regreso a clases|back to school|vuelta a clases/, d: at(y => last(y, 7, 1)), conf: 1, c: 'Listas, compras y organizarse otra vez. La fecha sale del calendario de la SEP.' },
    { id: 'patrias', n: 'Fiestas patrias', q: /\bfiestas? patrias?\b|\bmes patrio\b|\b1[56] de sep(?:tiembre)?\b|\bindependencia\b|\bel grito\b/, b: /fiestas? patrias|mes patrio|dia de la independencia|viva mexico|1[56] de septiembre/, d: two(8, 15, 8, 16), c: 'El Grito es la noche del 15 y el 16 se descansa.' },
    { id: '19s', n: '19 de septiembre', q: /\b19 ?s\b|\b19 de sep(?:tiembre)?\b|\bsismos?\b/, b: /\b19s\b|sismo|simulacro/, d: one(8, 19), c: 'Aniversario de los sismos de 1985 y 2017, con simulacro. Se trata con respeto, sin promociones.' },
    { id: 'mental', n: 'Día de la Salud Mental', q: /\bsalud mental\b/, b: /salud mental|mental health/, d: one(9, 10), c: 'Conversación de cuidado propio, descanso y apoyo.' },
    { id: 'f1', n: 'Gran Premio de México', q: /\bf1\b|\bformula 1\b|\bgran premio\b/, b: /\bf1\b|formula 1|gran premio/, d: y => { const a = y === 2026 ? D(2026, 10, 1) : last(y, 9, 0); return [add(a, -2), a]; }, conf: 1, c: 'Fin de semana de Fórmula 1 en la Ciudad de México.' },
    { id: 'halloween', n: 'Halloween', q: /\bhalloween\b|\bnoche de brujas\b/, b: /halloween|noche de brujas|spooky|\bterror\b/, d: one(9, 31), c: 'Disfraces y sustos, un día antes de que empiece Día de Muertos.' },
    { id: 'muertos', n: 'Día de Muertos', q: /\bdia de (?:los )?muertos\b|\bofrendas?\b|\bcatrinas?\b|\bcempasuchil\b/, b: /dia de (?:los )?muertos|ofrenda|catrina|cempasuchil|\baltar\b/, d: two(10, 1, 10, 2), c: 'Memoria y fiesta a la vez: ofrendas, catrinas y cempasúchil. No es el Halloween mexicano.' },
    { id: 'buenfin', n: 'Buen Fin', q: /\bbuen fin\b/, b: /buen fin/, d: y => { const a = nth(y, 10, 1, 3); return [add(a, -3), a]; }, conf: 1, c: 'El fin de semana de ofertas más grande del año en México.' },
    { id: 'revolucion', n: 'Puente de la Revolución', q: /\bpuente de (?:noviembre|la revolucion)\b/, b: /puente de noviembre/, d: y => { const a = nth(y, 10, 1, 3); return [add(a, -2), a]; }, c: 'Fin de semana largo de noviembre; suele juntarse con el Buen Fin.' },
    { id: 'corona', n: 'Corona Capital', q: /\bcorona capital\b/, b: /corona capital/, d: y => { const a = nth(y, 10, 5, 2); return [a, add(a, 2)]; }, conf: 1, c: 'Festival de música en la Ciudad de México: outfits, conciertos y noche.' },
    { id: 'blackfriday', n: 'Black Friday', q: /\bblack friday\b|\bcyber ?monday\b/, b: /black friday|cyber ?monday/, d: y => { const a = add(nth(y, 10, 4, 4), 1); return [a, add(a, 3)]; }, c: 'Viene de Estados Unidos; aquí llega después del Buen Fin.' },
    { id: 'recuento', n: 'Resúmenes del año', q: /\bwrapped\b|\bresumen(?:es)? del ano\b|\brecuentos?\b/, b: /wrapped|recuento|lo mejor de 20\d\d/, d: two(11, 1, 11, 5), conf: 1, c: 'La gente comparte su año en música, fotos y números.' },
    { id: 'guadalupe', n: 'Virgen de Guadalupe', q: /\bguadalupe\b|\bguadalupe[- ]reyes\b|\b12 de dic(?:iembre)?\b/, b: /guadalupe/, d: one(11, 12), c: 'Fecha religiosa con peregrinaciones en todo el país. Ahí empieza también el maratón Guadalupe-Reyes.' },
    { id: 'posadas', n: 'Posadas', q: /\bposadas?\b/, b: /\bposada/, d: two(11, 16, 11, 24), c: 'Piñata, ponche y fiestas de la oficina.' },
    { id: 'navidad', n: 'Navidad', q: /\bnavidad\b|\bnaviden[oa]s?\b|\bnochebuena\b|\bchristmas\b|\bfiestas de fin de ano\b/, b: /navidad|naviden|nochebuena|christmas|\bholidays?\b|cascanueces|\bxmas\b/, d: two(11, 24, 11, 25), c: 'La cena fuerte es la noche del 24.' },
    { id: 'inocentes', n: 'Día de los Inocentes', q: /\binocentes\b/, b: /inocentes/, d: one(11, 28), c: 'Día de bromas: cualquier anuncio se lee con sospecha.' },
    { id: 'findeano', n: 'Fin de año', q: /\bfin de ano\b|\bnochevieja\b|\b31 de dic(?:iembre)?\b/, b: /fin de ano|31 de diciembre/, d: one(11, 31), c: 'Doce uvas, recuentos y fiesta.' },

    { id: 'futbol', n: 'Futbol', q: /\bfut(?:bol)?\b|\bseleccion(?: mexicana)?\b|\bliga mx\b/, b: /futbol|mundial|\bgol(?:es|azo)?\b|porter[oa]s?\b|seleccion mexicana|liga mx|\bfwc\b|\bcancha\b|world cup/ },
    { id: 'kpop', n: 'K-pop', q: /\bk ?-?pop\b|\bk ?-?culture\b|\bcultura (?:coreana|k)\b|\barmy\b|\barmys\b|\bidols?\b|\bfans? de bts\b/, b: /k ?-?pop|\bbts\b|j-?hope|\barmy\b|yunjin|le sserafim|blackpink|stray kids|seventeen|\bidols?\b/ },
    { id: 'conciertos', n: 'Conciertos y festivales', q: /\bconciertos\b|\bfestival(?:es)?\b/, b: /concierto|festival|corona capital|pal norte|\bgira (?:de|mundial)\b|\btour\b/ },
    { id: 'musica', n: 'Música', q: /\bcanciones?\b|\bplaylists?\b|\bcontenidos? de musica\b/, b: /\bmusica\b|cancion|playlist|spotify/ },
    { id: 'gaming', n: 'Videojuegos', q: /\bgam(?:er|ers|ing)\b|\bvideojuegos?\b|\be-?sports\b/, b: /\bgam(?:er|ers|ing|es?)\b|videojuego|e-?sports|\barena\b|play galaxy/ },
    { id: 'cine', n: 'Cine y series', q: /\bcine\b|\bpeliculas?\b|\bseries? de tv\b|\bnetflix\b|\bestrenos?\b/, b: /\bcine\b|pelicula|netflix|disney|diablo viste|\bestreno en cines\b/ },
    { id: 'moda', n: 'Moda y estilo', q: /\bmoda\b|\boutfits?\b|\bfashion\b/, b: /\bmoda\b|outfit|fashion|\bestilismo\b/ },
    { id: 'belleza', n: 'Belleza', q: /\bbelleza\b|\bmaquillaje\b|\bskincare\b/, b: /belleza|maquillaje|skincare|make ?up/ },
    { id: 'bienestar', n: 'Bienestar y deporte', q: /\bbienestar\b|\bejercicio\b|\bfitness\b|\bcorrer\b|\brunning\b|\bmaraton(?:es)?\b|\bgym\b/, b: /samsung health|bienestar|ejercicio|fitness|running|\bcorrer\b|maraton(?! de (?:terror|pelis|peliculas|series))|marathon|entrena|\bgym\b/ },
    { id: 'mascotas', n: 'Mascotas', q: /\bmascotas?\b|\bperr(?:os?|itos?)\b|\bgat(?:os|itos?)\b|\blomitos?\b|\bmichis?\b/, b: /mascota|\bperr(?:o|os|ito|itos|hijo|hijos)\b|\bgat(?:o|os|ito|itos)\b|\bpets?\b|lomito|michi/ },
    { id: 'familia', n: 'Familia', q: /\bfamilias?\b|\bfamiliares\b/, b: /familia|\bmama\b|\bpapa\b|\bhij[oa]s?\b|abuel/ },
    { id: 'humor', n: 'Humor y memes', q: /\bmemes?\b|\bhumor\b|\bchistes?\b|\bchistos[oa]s?\b|\bcomedia\b|\bgracios[oa]s?\b/, b: /\bmemes?\b|humor|chiste|\bja(?:ja)+\b|\brisas?\b|broma/ },
    { id: 'howto', n: 'Tutoriales y paso a paso', q: /\bhow ?-?tos?\b|\btutorial(?:es)?\b|\bpaso a paso\b/, b: /\bhow ?-?to\b|tutorial|paso a paso/ },
    { id: 'foto', n: 'Foto y cámara', q: /\bfotografia\b|\bcamaras?\b|\bnightography\b|\bselfies?\b/, b: /fotograf|\bcamara|nightography|\bzoom\b|selfie/ },
    { id: 'viajes', n: 'Viajes', q: /\bviajes?\b|\bviajar\b|\bturismo\b/, b: /\bviaj|vacacion|\bplaya\b|aeropuerto|travel|\bturis/ },
    { id: 'comida', n: 'Comida', q: /\bcomida\b|\brecetas?\b|\bcocina\b|\btacos?\b/, b: /\bcomida\b|receta|\bcocin|\btacos?\b|antojo|\bchef\b/ },
    { id: 'escuela', n: 'Escuela y estudio', q: /\bestudiantes?\b|\buniversidad\b|\btareas?\b/, b: /estudiant|universidad|escuela|samsung academy/ },
    { id: 'planeta', n: 'Cuidado del planeta', q: /\bsustentab\w*|\bsostenib\w*|\breciclaje\b|\bmedio ambiente\b/, b: /sustentab|sostenib|recicl|medio ambiente|planeta/ },
    { id: 'nostalgia', n: 'Nostalgia', q: /\bnostalgia\b|\bnostalgic[oa]s?\b|\bretro\b|\by2k\b/, b: /nostalgi|throwback|\bretro\b|\by2k\b|cuando eramos/ }
  ];
  const TX = Object.fromEntries(T.map(z => [z.id, z]));
  /* Lo que se lee de cada publicación para reconocer un tema: nombres de campaña y subcampaña, Signal y su copy */
  const TXT = new WeakMap(), txt = p => { let t = TXT.get(p); if (t == null) TXT.set(p, t = fold([p.campaign, p.subcampaign, p._lab && p._lab.Signal, p.copy].filter(Boolean).join(' | ')).toLowerCase().replace(/dia ?mundial ?/g, 'dia ')); return t; };
  const has = z => { if (!z._m) z._m = new WeakMap(); return p => { let v = z._m.get(p); if (v == null) z._m.set(p, v = z.b.test(txt(p))); return v; }; };
  T.forEach(z => { z.test = has(z); });
  /* La fecha de un tema: la próxima desde un día, o la última que ya pasó */
  const next = (z, from) => { for (let y = from.getFullYear(); y < from.getFullYear() + 2; y++) { const r = z.d(y); if (r && days(from, r[1]) >= 0) return r; } return null; };
  const prev = (z, to) => { for (let y = to.getFullYear(); y > to.getFullYear() - 3; y--) { const r = z.d(y); if (r && days(r[0], to) >= 0) return r; } return null; };
  const agenda = (from, n) => T.filter(z => z.d).map(z => { const r = next(z, from); return r && { z, a: r[0], b: r[1], in: days(from, r[0]) }; }).filter(Boolean).sort((p, q) => p.a - q.a || p.b - q.b).slice(0, n || 99);

  /* Qué temas nombra la pregunta. Devuelve la pregunta sin esas palabras, para que el motor no tropiece con ellas */
  const ALIAS = [[/\breloj(?:es)?\b|\bsmart ?watch(?:es)?\b/, 'watch', 'Relojes'], [/\baudifonos?\b|\bearbuds?\b/, 'buds', 'Audífonos'], [/\btablets?\b|\btabletas?\b/, 'tab', 'Tablets'], [/\bplegables?\b|\bfoldables?\b/, 'fold|flip|trifold', 'Plegables'], [/\banillos?\b/, 'ring', 'Anillo']];
  const FAM = {}, rx = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const LOW = new Set('algo algun alguna ahora antes aqui asi ayuda bien buen cada casa cosa cosas cuando dado decir digan dijo donde ella ellos entonces esas esos estas estos gente hace hacen hacer haya hayan hicimos hizo mala malo mejor menos mismo mucha mucho muchas muchos nada nuevo nuevos otra otras otro otros para parte pero poco podemos porque puede puedo quien sale salio sea solo somos tanto tenemos tener todo tuvo unas unos usar vale vaya veces viene vienen idea ideas pasa paso onda contenido contenidos cuenta cuentas marca tipo temas tema fechas fecha palabras palabra llevar lleva'.split(' '));
  /* Un nombre que el motor no reconoció completo («Fold», «Holiday», «los Buds»): todas las publicaciones cuyo producto o campaña lo trae */
  function fam(w, l, label) { const k = w + '·' + l.length; if (FAM[k] !== undefined) return FAM[k]; const re = new RegExp(`(?:^|[^a-z0-9])(?:${w.split('|').map(rx).join('|')})(?:s|\\d+)?(?:$|[^a-z0-9])`), g = new Map(); let n = 0; const at2 = p => ['product', 'campaign', 'subcampaign'].filter(f => p[f] && re.test(fold(p[f]).toLowerCase()));
    l.forEach(p => { const f = at2(p); if (!f.length) return; n++; const v = p[f[0]]; g.set(v, (g.get(v) || 0) + 1); }); const names = [...g].sort((a, b) => b[1] - a[1]).map(z => z[0]);
    return FAM[k] = n ? { id: 'n:' + w, n: names.length === 1 ? names[0] : label || w.charAt(0).toUpperCase() + w.slice(1), names: names.length > 1 ? names : null, test: p => at2(p).length > 0 } : null; }
  function temas(text, l, unusedOf) {
    let t = ' ' + fold(text).toLowerCase().replace(/[¿?¡!,;:"“”()«»]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; const out = [], put = (z, re) => { if (z && !out.some(q => q.id === z.id)) out.push(z); t = t.replace(re, ' '); };
    /* Si el motor ya reconoce una campaña que se llama igual («Buen Fin»), se queda el tema: también trae lo que la menciona sin llamarse así */
    T.forEach(z => { if (z.q.test(t)) put(z, new RegExp(z.q.source, 'g')); });
    ALIAS.forEach(([re, w, lab]) => { if (re.test(t)) put(fam(w, l, lab), new RegExp(re.source, 'g')); });
    /* «S26» o «Fold8» a secas es toda la familia; con el nombre completo («Galaxy S26») es ese producto */
    const fg = t.match(/(galaxy (?:z )?)?\b([as]\d\d|fold\d?|flip\d?|watch\d?|buds\d?)\b(?! ?(?:ultra|fe|plus|pro|active|classic|\d))/); const fm = fg && !fg[1] && [fg[0], fg[2]]; if (fm && !/ (?:o|vs|contra) /.test(t)) { const z = fam(fm[1], l, /^[as]\d/.test(fm[1]) ? fm[1].toUpperCase() : ''); if (z && z.names) put(z, new RegExp(`\\b${rx(fm[1])}\\b`, 'g')); }
    const left = unusedOf(t).map(w => fold(w).toLowerCase()).filter(w => /[a-z]/.test(w) && !LOW.has(w)); left.forEach(w => { const z = fam(w, l); if (z) put(z, new RegExp(`\\b${rx(w)}\\b`, 'g')); });
    /* «S26 o Fold»: el que sí reconoció el motor también se lee como familia, para comparar parejo */
    if (out.length === 1 && /^n:/.test(out[0].id)) { const m = t.match(/(?:^| )([a-z]+\d+|fold\d*|flip\d*|buds\d*|watch\d*) (?:o|vs|contra|y) | (?:o|vs|contra|y) (?:el |la |los )?([a-z]+\d+|fold\d*|flip\d*|buds\d*|watch\d*) $/), w = m && (m[1] || m[2]); if (w) { const z = fam(w, l); if (z) { put(z, new RegExp(`\\b(?:galaxy )?${rx(w)}\\b`, 'g')); out.reverse(); } } }
    return { t: out.length ? t.replace(/\s+/g, ' ').trim() || 'como nos fue' : text, l: out, vs: out.length > 1 && /\b(?:o|vs|versus|contra|y)\b/.test(t) }; }

  /* ---- 3. Lenguaje ----
     Cómo habla la gente. Cada renglón cambia una forma de decirlo por la que el motor entiende. Lo que cambia de sentido se avisa en la respuesta. */
  const GOOD = '(?:jal(?:a|an|o|aron|ando)|prend(?:e|en|io|ieron|iendo)|lat(?:e|en|io)|peg(?:a|an|o|aron|ando)|rif(?:a|an|o|aron)|rompi?(?:e|en|o|eron|endo)(?:la)?|encant(?:a|an|o|aron)|rul(?:a|an|o))';
  const LEX = [
    [/\b(?:que onda con|que rollo con|que hay de|que show con)\b/g, 'que tal'],
    [new RegExp(`\\bcomo (?:nos |le |les )?(?:va |fue )?${GOOD}(?: el| la| los| las)?\\b`, 'g'), 'como le fue a'],
    [/\b(?:ahorita|ultimamente|hoy en dia|en estos dias|actualmente|recientemente|estos dias)\b/g, () => span(4) || 'este mes'],
    [/\bque (?:hicimos|hubo|paso) (?:de )?(?:diferente|distinto)\b(.*)/g, 'por que nos fue asi $1'],
    [/\bpor que\b.*\b(?:er|engagement|interaccion)\b.*\bpauta\b.*|\bpor que\b.*\bpauta\b.*\b(?:er|engagement)\b.*/g, 'er basico organico contra con pauta'],
    [/\b(?:estamos|vamos|andamos) (?:mejor|peor|igual) que (?:el |la )?(mes|semana|ano) (?:pasad[oa]|anterior)\b/g, 'interacciones basicas y er basico vs $1 anterior'],
    /* «Las metas», sin decir seguidores, son las dos de contenido: ER básico y VTR */
    [/^(?!.*\b(?:seguidores|followers|comunidad|suscriptores)\b)(.*)\bcumpl\w+ (?:con )?(?:todas )?(?:las|nuestras|ambas|las dos) metas\b/, '$1cumplimos los kpis'],
    [/^ (?:como )?(?:vamos|estamos|andamos) (?:bien|mal|en (?:las )?metas?|de metas?|con las metas?)(?: o (?:bien|mal))? $/g, ' cumplimos los kpis '],
    [/\b(?:los |las |mis |nuestros )?highlights?(?= (?:de (?:la |esta )?semana|del? (?:el )?(?:mes|ano|trimestre)|semanal(?:es)?|de (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)))/g, 'las 5 mejores publicaciones'],
    [/\b(?:videos? |reels? |tiktoks? )?de (\d+)(?: ?(?:segundos?|segs?|s))? (?:contra|vs|versus|o) (?:los |las )?(?:videos? |reels? |tiktoks? )?(?:de )?(\d+)(?: ?(?:segundos?|segs?|s))?(?= )(?! (?:de|comentarios|publicaciones|mejores|peores))/g, 'que duracion funciona mejor'],
    [/\b(?:que|cual es el|cuanto|cuanta) (?:es el )?(?:porcentaje|proporcion|parte|%)(?: de (?:nuestros |los |las )?(?:contenidos?|posts?|publicaciones))? ?(?:de|en|con|lleva|es|va con|fue)? ?(?:la )?(?:pauta|pautad[oa]s?|organic[oa]s?|paid)\b(?: (?:llevamos|tenemos|hay|traemos|vamos))?/g, 'cuantas publicaciones organicas vs con pauta'],
    [/\b(?:en )?cuanto tiempo (?:pierdo|perdemos|se va|aguanta|se queda) (?:a )?(?:la gente|la audiencia)?/g, 'tiempo promedio de vista '],
    [/\b(?:el |los )?copys? (?:cortos?|largos?) o (?:cortos?|largos?)(?: funcionan?)?(?: mejor)?|\bcuant[oa]s (?:palabras|caracteres)\b.*\bcopys?\b/g, 'que largo del copy funciona mejor'],
    [/\b(?:videos? )?(?:mas )?(?:cortos?|largos?) o (?:mas )?(?:cortos?|largos?)\b(?: funcionan?)?(?: mejor)?/g, 'que duracion funciona mejor'],
    [/\b(?:(?:los|las) )?me gustas?(?= (?:de|del|en|por|tuv\w+|totales|que tuv\w+)\b|\s*$)/g, 'reacciones'],
    [/\b(?:galerias?|albumes|album)\b(?! (?:de )?unpacked)/g, 'carruseles'],
    [/\b(?:usar |usando |con |los |poner )?emojis?\b/g, 'copys con emoji'],
    [/\b(?:usar |la |funciona )?(?:ia|inteligencia artificial)\b(?= (?:funciona|sirve|ayuda|jala|rinde|gusta))/g, 'con ia'],
    [/\b(funcionan?|sirven?|conviene|jala|ayuda) (?:usar |hacer(?:lo)? con |la )*(?:ia|inteligencia artificial)\b/g, '$1 con ia'],
    [/\b(?:que|cual(?:es)?) (?:post|publicacion|contenido|video|reel)?s? ?(?:se )?guard(?:o|aron|a|an) mas(?: la gente)?\b/g, 'publicaciones con mas guardados'],
    [/\bde que (?:habla|comenta|platica|opina)\w* mas(?: la gente)?\b|\b(?:que|cual(?:es)?) (?:post|publicacion|contenido|video|reel)?s? ?(?:se )?coment(?:o|aron|a|an) mas(?: la gente)?\b/g, 'publicaciones con mas comentarios'],
    [/\b(red|formato|campana|dia|horario|producto|plataforma)(?: que)? (?:esta |anda |va |es (?:la |el )?)?(?:mas (?:muert[oa]|floj[oa]|baj[oa]|debil)|peor)\b/g, '$1 con peor er basico'],
    [/\b(?:que|cual(?:es)?|lo que)(?: (contenidos?|posts?|videos?|reels?|publicaciones|tiktoks?|copys?))? (?:mas |nos )?(?:flope(?:o|a|aron)|(?:no (?:nos )?(?:funciono|funcionaron|gusto|gustaron|jalo|jalaron|pego|pegaron|sirvio|prendio|prendieron|conecto|rindio)))\b/g, (m, a) => `las 10 ${/reels?|videos?|tiktoks?|copys?/.test(a || '') ? a.replace(/s?$/, 's') : 'publicaciones'} con peor er basico`],
    [/\bque (?:puedo|podemos|debo|deberia|deberiamos) (?:replicar|repetir|volver a hacer)\b|\bque (?:replico|repito|replicamos|repetimos)\b/g, 'las 10 mejores publicaciones en er basico'],
    [/\b(?:dame|ensename|muestrame|necesito|quiero|busco|pasame|tienes|algunos|ver)?(?: unos| unas| algunos| algunas)? ?(?:buenos |buenas )?(?:ejemplos?|referencias?|refes?|inspiracion) (?:de|para|en) ((?:los |las |un |una )?)(\w+)(?: buen[oa]s| que (?:funcion|peg|jal)\w+| exitos[oa]s)?/g, 'los 10 mejores $2 en er basico'],
    [/\bque (?:hayan?|han|ha) (?:pegado|jalado|funcionado|gustado|prendido|rendido|salido bien|conectado)\b/g, 'con mejor er basico'],
    [/ o sin (?:ellos|ellas|el|ella|eso|influencers?|creadores|ia|subtitulos|musica|audio|hashtags?|pauta)\b/g, ' '],
    [/\b(?:para que sirve|que significan?|que quiere decir|a que se refieren? con)\b/g, 'que es'],
    [/\bcuant[oa]s? (?:publicamos|subimos|posteamos)(?= $)|\b(?:estamos |andamos )?(?:publicando|subiendo|posteando) (?:mucho|poco|de mas|demasiado)\b/g, 'cuantos posts publicamos por semana'],
    [new RegExp(`\\b(que|cual(?:es)?) (?:es lo que |lo que )?(?:mas |esta )?(?:nos |le |les |se )?(?:esta |estan )?${GOOD}(?: mas| mejor)?\\b`, 'g'), '$1 contenido gusta mas'],
    [new RegExp(`\\b(?:mas |mejor )?(?:nos |le |les |se )?(?:esta |estan )?${GOOD}(?: mas| mejor| bien)?\\b`, 'g'), ' gusta mas'],
    [/\b(?:(?:que )?(?:tienen?|traen?|usan?|llevan?|usamos|lleva[n]? algo de|son|es|fueron)(?: (?:hech[oa]s?|algo))?(?: (?:de|con|en|por))?|hech[oa]s? (?:de|en|por)|(?<=(?:videos?|posts?|reels?|imagenes|contenidos?|publicaciones) )de) (?:la )?(?:ia|ai|inteligencia artificial)\b/g, 'hechos con ia'],
    [/\b(?:a la banda|a la raza|al publico|a la audiencia|a la comunidad)\b/g, 'a la gente'],
    [/(?<!vacaciones )(?<!vacaciones de )\b(?:en |este |el |de |del )*(primavera|verano|otono|invierno)\b(?! 20)/g, (m, s) => ` de ${{ primavera: 'marzo a mayo', verano: 'junio a agosto', otono: 'septiembre a noviembre', invierno: 'noviembre a diciembre' }[s]} de ${window.YEAR || YEAR}`]
  ];
  const ASKW = /\b(?:que|cual|cuales|cuanto|cuanta|cuantos|cuantas|donde|cuando|como|quien|quienes|por que|dame|muestrame|ensename|lista|todos|todas)\b/;
  const EVAL = new RegExp(`\\b(?:funcionan?|funciono|funcionaron|sirven?|sirvio|sirvieron|conviene|convienen|ayudan?|rinden?|retienen?|vale la pena|valen la pena|gustan?|conectan?|nos va (?:bien|mejor|mal)|deberiamos|hay que|${GOOD})\\b`);
  function leer(text) {
    const f0 = ' ' + fold(text).toLowerCase().replace(/[¿?¡!,;:"“”()]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; let t = f0; const w = []; const g0 = f0.match(new RegExp(`\\b${GOOD}\\b`));
    for (const [re, to] of LEX) { re.lastIndex = 0; t = t.replace(re, to).replace(/\s+/g, ' '); if (!t.startsWith(' ')) t = ' ' + t; if (!t.endsWith(' ')) t += ' '; }
    if (g0 && t !== f0) w.push(g0[0]);
    /* Pregunta de sí o no («¿conviene hacer carruseles?»): se contesta comparando contra lo demás */
    const ev = EVAL.test(f0.replace(/\bme gustas?\b(?! (?:mas|como|que|el|la|lo|este|esta|ese|esa))/g, " ")) && !ASKW.test(f0) && !ASKW.test(t) && !/\b(?:mejores|peores|top)\b/.test(f0);
    if (ev) t = t.replace(/\b(?:vale la pena|valen la pena|conviene|convienen|sirven?|ayudan?|deberiamos|hay que|hacer|usar|publicar|subir|meter|nos va (?:bien|mejor|mal)|si)\b/g, ' ').replace(/\b(?:nos )?(?:funcionan?|funciono|funcionaron)\b(?: mejor| bien)?|\bgustan?\b(?: mas)?(?: a la gente)?|\bnos\b/g, ' ').replace(/\bretienen?\b(?: mas| mejor)?/g, ' vtr ').replace(/ x (?=$|en |para )/g, ' twitter ').replace(/\s+/g, ' ');
    return { t: t === f0 ? text : t.trim(), changed: t !== f0, dijo: w[0] || '', ev, raw: f0 }; }

  /* Preguntas que no son un filtro de la base: fechas, qué es normal, ideas, en qué fijarse, de qué temas hablamos */
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], MRX = new RegExp(`\\b(${MES.join('|')})\\b`);
  function tipo(text) { const t = ' ' + fold(text).toLowerCase().replace(/[¿?¡!,;:"“”()]/g, ' ').replace(/\s+/g, ' ').trim() + ' ', m = t.match(MRX), mes = m ? MES.indexOf(m[1]) : null;
    if (/\bcuando (?:es|cae|son|fue|empieza|toca)\b/.test(t)) { const z = T.find(q => q.d && q.q.test(t)); if (z) return { k: 'cal', z }; }
    if (/\bque (?:fechas?|festejos?|celebraciones|dias festivos|festividades|puentes?|temporadas?)\b(?!.*\b(?:funcion|mejor|peor)\w*)|\bque (?:se )?(?:celebra|festeja|conmemora)\w*|\bcalendario\b(?!.*\bpublicaciones\b)|\b(?:proximas|siguientes) fechas\b|\bfechas (?:importantes|clave|especiales|que vienen|culturales)\b|\befemerides\b|^ (?:y )?(?:ahora )?que (?:sigue|viene|toca)(?: ahora| despues| en \w+| para \w+)? $|^ (?:y )?que hay en \w+ $/.test(t)) return { k: 'cal', mes };
    if (/\ben que (?:me|nos|debo|debemos|hay que) (?:debo |debemos )?fij\w+|\bexplicame (?:como si|facil|simple|con manzanas|los (?:numeros|datos)|las metricas|esto)|\bno (?:se|entiendo|le entiendo)\b.*\b(?:datos|data|numeros|metricas|nada)\b|\bque (?:numeros|metricas|datos) (?:importan|veo|debo|reviso|me sirven)|\bcomo (?:leo|se leen?|entiendo|interpreto) (?:esto|estos|los datos|los numeros|las metricas|el tablero|el dashboard)/.test(t)) return { k: 'guia' };
    if (/\b(?:que|cuales|de que) temas?\b|\btemas? (?:que (?:mas|mejor)|culturales)|\bcontexto cultural\b|\bde que (?:hablamos|hemos hablado|publicamos mas)\b/.test(t)) return { k: 'temas' };
    if (/\b(?:dame|danos|tienes|necesito|quiero|ideas)\b.*\bideas?\b|^ ideas? |\binspira(?:me|nos)\b|\bque (?:me |nos )?recomiend\w+|\bque (?:deberia|deberiamos|debo|debemos|puedo|podemos|hay que|conviene|nos conviene) (?:postear|publicar|subir|hacer|sacar|grabar|producir)\b|\bque (?:posteo|publico|subo|grabo|hago|hacemos|publicamos ahora)(?: para| en| hoy| manana| ahora| $)|\bque aprendimos (?:de|del|con|en|para|sobre) (?!(?:el |este |todo )*(?:20\d\d|ano)\b)|\bcomo (?:le hago|le hacemos|hago) para (?:que|mejorar|subir)|\bcomo (?:mejoro|mejoramos|subo|subimos)\b/.test(t)) return { k: 'ideas', mes: /\b(?:para|en) \w+ $/.test(t) && /recomiend|hacer|publicar|ideas/.test(t) ? mes : null };
    const num = t.match(/(\d+(?:[.,]\d+)?) ?%/) || t.match(/ (\d[\d,.]*) ?(mil|k)? (?:de |en )?(?:likes?|reacciones|comentarios|compartidos|guardados|interacciones|vistas|views|reproducciones|alcance)/), jud = /\b(?:es|esta|estan|son|seria) (?:muy |un |una |mas |que )*(?:buen[oa]?s?|bien|mal[oa]?s?|mal|normal(?:es)?|much[oa]s?|poc[oa]s?|alt[oa]s?|baj[oa]s?)\b|\bbuen (?:er|engagement|vtr|alcance|numero)\b|\bcuant[oa]s? (?:\w+ )?(?:es|son|seria) (?:normal|much[oa]s?|poc[oa]s?|buen[oa]s?)\b|\blo normal\b|\bcuant[oa]s? \w+ (?:es|son) (?:normal|much|poc|buen)/.test(t);
    if (jud && (num || /\b(?:er|engagement|vtr|alcance|likes?|reacciones|comentarios|compartidos|guardados|interacciones|vistas|views|reproducciones|numero|tiktok|instagram|facebook|youtube|threads|linkedin|reels?|x)\b/.test(t))) return { k: 'bench', v: num ? parseFloat(num[1].replace(/,(?=\d{3})/g, '').replace(',', '.')) * (num[2] ? 1000 : 1) : null, pct: num ? /%/.test(num[0]) : null };
    return null; }

  /* Definiciones en palabras de todos los días. La segunda frase queda como letra chica */
  const DEF = { 'ER básico': ['De la gente que vio el contenido, cuánta hizo algo: reaccionar, comentar, compartir o guardar.', 'Interacciones básicas entre alcance, promediado por post y sin Stories. La meta es 5%, solo en el feed de Instagram.'],
    'ER total': ['Igual que el ER básico, pero también cuenta las reproducciones.', 'Interacciones totales entre alcance. Puede pasar de 100% cuando un video se repite mucho.'],
    'VTR': ['Qué tanto del video ve la gente, en promedio. Si dura 20 segundos y se quedan 5, es 25%.', 'Columna «VTR %» de la base, promedio simple por video. La meta es 25%, solo en videos de 0 a 30 segundos.'],
    'Alcance': ['Cuánta gente vio el contenido, contando a cada persona una vez.', 'Al sumar varios posts, una misma persona puede contarse más de una vez.'],
    'Impresiones': ['Cuántas veces se mostró, aunque sea a la misma persona.', 'Por eso siempre son más que el alcance.'],
    'Interacciones': ['Lo que la gente hizo con el contenido: reaccionar, comentar, compartir o guardar.', 'Las básicas son esas. Las totales suman además las reproducciones.'],
    'Orgánico y pauta': ['Orgánico es lo que la red enseña sola. Con pauta es lo que se pagó para que lo viera más gente.', 'La pauta sube el alcance y suele bajar el ER, por eso se ven por separado.'],
    'Tendencia': ['Contenido que se sube a algo que ya está en boca de todos.', 'Posts marcados como «Tendencia» en Campaña o Subcampaña.'],
    'Tiempo promedio de vista': ['Cuántos segundos se queda la gente viendo el video.', 'Columna «T. Prom. Vista», promediada entre los posts que traen el dato.'],
    'CTR': ['De la gente que lo vio, cuánta acabó dando clic.', 'Clics entre alcance, solo en posts con clics registrados.'] };
  const GLO = [[/\b(?:hooks?|ganchos?)\b/, 'Hook', 'Lo primero que se ve o se oye en un video: decide si la gente se queda o sigue de largo.', 'En la base va en la columna «Gancho visual».'], [/\bcta\b|\bcall to action\b|\bllamados? a la accion\b/, 'CTA', 'Lo que le pides a la gente que haga: comenta, guarda, entra a la liga.', 'En la base va en «Acción que pide».'],
    [/\bcopys?\b/, 'Copy', 'El texto que acompaña al contenido.', ''], [/\binsights?\b/, 'Insight', 'Algo que la gente siente o hace, y que explica por qué un contenido le importa.', ''], [/\bugc\b/, 'UGC', 'Contenido hecho por la gente, no por la marca.', ''],
    [/\bsignals?\b/, 'Signal', 'El momento o el tema de la cultura con el que se conecta un contenido.', 'Es una columna de la base; se llena al clasificar cada publicación.'], [/\balgoritmo\b/, 'Algoritmo', 'La parte de cada red que decide a quién enseñarle qué. No lo vemos por dentro: solo vemos lo que pasó después.', ''],
    [/\bviral(?:es)?\b/, 'Viral', 'No hay un número oficial. Aquí conviene comparar contra lo normal de cada red.', 'Pregúntame «¿cuánto es normal en TikTok?».'], [/\bawareness\b/, 'Awareness', 'Que más gente conozca o se acuerde de algo. Se mira con el alcance.', ''], [/\bretencion\b/, 'Retención', 'Qué tanto se queda la gente en un video. Aquí la medimos con el VTR.', '']];
  const glosa = text => { const t = fold(text).toLowerCase(); if (!/\bque (?:es|son|significan?|quiere decir)\b|\ba que se refiere/.test(t)) return null; const g = GLO.find(z => z[0].test(t)); return g ? [g[1], g[2], g[3]] : null; };

  return { when, wkOf, w1, fold, T, TX, temas, next, prev, agenda, days, leer, tipo, DEF, glosa, MES, txt };
})();
