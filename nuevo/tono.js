/* ===== Cómo habla EMA =====
   Curiosa, generosa y tranquila. Mexicana pero elegante, y sobre todo experta en datos. Este archivo guarda sus frases; los demás piden la situación y le pasan las cifras.

   REGLAS (las puso Adrián)
   - Empieza por el contenido, con la portada a la vista, y luego la cifra.
   - Una mala noticia nunca es «bajó» y ya: lleva con qué se explica, pero solo si los datos lo respaldan (`mira`) y dicho como «pudo ser».
   - Celebra con mesura: «Órale» y ✨ solo cuando de verdad se sale de lo normal. Un emoji por respuesta, cuando mucho, y no en todas.
   - Con pocas publicaciones lo avisa antes de concluir.
   - Cuando no sabe, lo dice y no inventa. «Ya la anoté» solo si de verdad se guardó (pendientes.js).
   - Nunca grosera ni presumida. Nada de «respuesta» para hablar del ER. Ninguna frase cambia una cifra.
   - Estas frases son para el equipo: nunca van en las láminas del cliente.

   TONO.pon(semilla): de qué pregunta se trata. La misma pregunta siempre sale con las mismas palabras; dos seguidas, no.
   TONO.di(situación, datos): la frase.
   TONO.v(una, otra, …): lo mismo con frases que vienen de otro módulo.
   TONO.mira(antes y después): con qué se explica un cambio de ER básico. TONO.cant: lo mismo para las interacciones. */
window.TONO = (() => {
  let sem = '', last = {}; const fijo = new Map();
  const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  const F = {
    /* ---- Con pocas publicaciones ---- */
    pocas: ['Ojo, apenas {son} {n}: aguántame tantito antes de darlo por hecho.', 'Apenas {son} {n}. Tómalo como una primera pista, todavía no como regla.', 'Con {n} apenas me asomo: falta ver si se repite.'],
    pocasBien: ['Ojo con esto 👀 Apenas {son} {n}. Pinta bien, pero aguántame tantito antes de darlo por hecho.', 'Pinta bien, pero apenas {son} {n}: falta ver si se repite.'],
    reviso: ['Revisé {n}.', 'Me eché {n} para decírtelo.', 'Lo saqué de {n}.'],
    sueltas: ['Todavía son poquitas para compararlas.', 'Me faltan publicaciones para compararlas bien.'],

    /* ---- La primera de una lista ---- */
    topRate: ['Esta es la del <mark>{m} más alto</mark>.', 'Esta se lleva <mark>el {m} más alto</mark>.', 'El <mark>{m} más alto</mark> es de {este}.'],
    topSuma: ['Esta es la que trae <mark>más {m}</mark>.', 'Esta se lleva <mark>más {m}</mark> que ninguna.', '{Este} es {el} que juntó <mark>más {m}</mark>.'],
    topOrale: ['Órale, {este} llegó a <mark>{v} de {m}</mark>. Está cañón: {el} más alt{o} de {las} ✨', 'Mira nada más: <mark>{v} de {m}</mark> en {este}. {El} más alt{o} de {las} ✨'],
    topOraleS: ['Órale, {este} juntó <mark>{v} {mv}</mark>. Está cañón: {el} que más trae de {las} ✨', 'Mira nada más lo que juntó {este}: <mark>{v} {mv}</mark> ✨'],
    raro: ['Ojo 👀 Tiene más interacciones que alcance: revisemos ese dato antes de presumirla.'],
    bajaRate: ['Esta quedó al final, con <mark>el {m} más bajo</mark>.', 'El <mark>{m} más bajo</mark> es de {este}.'],
    bajaSuma: ['Esta quedó al final: es la de <mark>menos {m}</mark>.', '{Este} es {el} que trae <mark>menos {m}</mark>.'],

    /* ---- Una cifra contra las otras semanas o meses ---- */
    alta: ['<mark>{Q}</mark> es {la} más alt{a} de {ult} ✨', 'Órale, <mark>{q}</mark> salió más alt{a} que cualquier otr{a} de {ult} ✨'],
    altaS: ['<mark>{Q}</mark> es {la} más alt{a} de {ult}.'],
    baja: ['<mark>{Q}</mark> es {la} más baj{a} de {ult}.', '<mark>{Q}</mark> se quedó hasta abajo de {ult}.'],
    bajaR: ['<mark>{Q}</mark> es {la} más baj{a} de {ult}, y ya vi por dónde 👀', '<mark>{Q}</mark> se quedó hasta abajo de {ult}, pero no todo es la idea 👀'],
    arriba: ['<mark>{Q}</mark> está entre {las} más alt{a}s.', '<mark>{Q}</mark> va en la parte de arriba.'],
    abajo: ['<mark>{Q}</mark> está entre {las} más baj{a}s.', '<mark>{Q}</mark> va en la parte de abajo.'],
    medio: ['<mark>{Q}</mark> quedó a media tabla.', '<mark>{Q}</mark> quedó por en medio.'],
    llega: ['{Q} sí llega a la meta de {mt}% ✨', '{Q} ya pasó la meta de {mt}% ✨'],
    casi: ['{Q} se queda cerquita de la meta de {mt}%.', 'Ya casi: {q} se queda a nada de la meta de {mt}%.'],
    noLlega: ['{Q} todavía no llega a la meta de {mt}%.', 'A {q} le falta para la meta de {mt}%.'],

    /* ---- Lo que más jaló ---- */
    jalo: ['Esta fue la que más jaló{de}.', 'La que más prendió{de} fue esta.', 'Aquí está la que más jaló{de}.'],
    mas: ['Juntamos <mark>{d}</mark> interacciones básicas {que} {pv} ✨'], masS: ['Juntamos <mark>{d}</mark> interacciones básicas {que} {pv}.'],
    menos: ['Juntamos <mark>{d}</mark> interacciones básicas {que} {pv}.'], menosC: ['Juntamos <mark>{d}</mark> interacciones básicas {que} {pv}, pero también publicamos menos.'],
    masC: ['Juntamos <mark>{d}</mark> interacciones básicas {que} {pv}, aunque también publicamos más.'],
    encontre: ['Encontré <mark>{n}</mark>.', 'Aquí van: <mark>{n}</mark>.'],

    /* ---- Dos frente a frente ---- */
    gana: ['<mark>{a}</mark> va arriba en {m}.', 'En {m} se lo lleva <mark>{a}</mark>.', '<mark>{a}</mark> le saca ventaja a {b} en {m}.'],
    ganaP: ['<mark>{a}</mark> van arriba en {m}.', 'En {m} ganan <mark>{a}</mark>.'],
    parejo: ['Y en lo demás también.', 'De hecho, va arriba en todo.'],
    pocos2: ['Ojo, de un lado hay {n} apenas: tómalo como pista.', 'Eso sí, de un lado hay apenas {n}.'],
    desquita: ['{b} se desquita en {o}.', 'Pero en {o}, {b} va arriba.'],

    desquitaP: ['{b} se desquitan en {o}.', 'Pero en {o}, {b} van arriba.'],

    /* ---- Las metas ---- */
    metas: ['<mark>Las dos metas se cumplen</mark> ✨', 'Vamos bien: <mark>las dos metas se cumplen</mark> ✨'], meta1: ['<mark>La meta se cumple</mark> ✨'],
    metasNo: ['Todavía no llegamos a las dos metas.', 'Las dos metas siguen pendientes.'], metaNo: ['Todavía no llegamos a la meta.', 'La meta sigue pendiente.'],

    /* ---- Lo que no hay y lo que no sabe ---- */
    vacio: ['Busqué y no hay publicaciones con todo eso junto.', 'Todo eso junto no lo tengo en la base.'],
    noSe: ['Todavía no te sé decir {q}, y prefiero no inventarte.', 'Aún no me alcanza para decirte {q}.'],
    noEntendi: ['Esa todavía no la sé contestar bien, y prefiero no inventarte.', 'Esa no la entendí bien, y prefiero no inventarte.'],
    anote: ['Ya la anoté para revisarla con el equipo.'],
    idea: ['Esto es lo que <mark>mejor ha salido</mark>{en}.', 'Mira lo que <mark>mejor ha salido</mark>{en}.'],
    ideaS: ['Úsalo para arrancar: que haya salido bien no asegura que se repita.', 'Es un buen punto de partida, no una receta.']
  };
  /* Siempre la misma frase para la misma pregunta. Entre preguntas distintas, no repite la que acaba de usar */
  function di(k, d = {}) { const L = F[k]; if (!L) return ''; const id = k + '|' + sem; let i = fijo.get(id); if (i == null) { i = hash(id) % L.length; if (L.length > 1 && last[k] === i) i = (i + 1) % L.length; last[k] = i; fijo.set(id, i); if (fijo.size > 400) fijo.delete(fijo.keys().next().value); }
    return L[i].replace(/\{(\w+)\}/g, (_, n) => d[n] ?? ''); }
  /* Un titular con dos o tres maneras de decirlo, para los módulos que arman el suyo. La primera es la que queda si no se ha preguntado nada */
  const v = (...a) => sem ? a[hash(a[0] + sem) % a.length] : a[0];
  const EMO = /\s?(?:👀|✨|💜|🙌|✍️|😅)/gu;
  /* Un solo emoji entre el título y lo que sigue */
  const una = (h, s) => [h, String(h).search(EMO) >= 0 ? String(s || '').replace(EMO, '') : s];

  /* ---- Con qué se explica un cambio de ER básico ----
     A: lo de ahora; B: con qué se compara (publicaciones). o: { er, f: cómo se escribe un porcentaje, hoy: contra lo demás del año y no contra un periodo anterior }.
     Solo habla si hay al menos cuatro de cada lado. Primero ve la pauta, porque multiplica el alcance y baja el porcentaje; luego si cambió la mezcla de redes. Si nada lo respalda, lo dice. */
  const pa = p => !/org/i.test(p.strategy || ''), sum = (l, f) => l.reduce((a, p) => a + (f(p) || 0), 0), prom = (l, f) => l.length ? sum(l, f) / l.length : null;
  function mira(A, B, o) { const er = o.er, f = o.f, ok = p => { const v = er(p); return v != null && v <= 100; }, a = A.filter(ok), b = B.filter(ok); if (a.length < 4 || b.length < 4) return null;
    const ea = prom(a, er), eb = prom(b, er); if (!eb) return null; const d = ea / eb - 1; if (Math.abs(d) < .06) return null;
    const oa = a.filter(p => !pa(p)), ob = b.filter(p => !pa(p)), na = 1 - oa.length / a.length, nb = 1 - ob.length / b.length, al = p => p.reach || 0, ra = sum(a.filter(pa), al) / a.length, rb = sum(b.filter(pa), al) / b.length, hay = oa.length >= 4 && ob.length >= 4, Oa = hay ? prom(oa, er) : null, Ob = hay ? prom(ob, er) : null, q = hay && Ob ? Oa / Ob - 1 : null;
    const mas = na > nb + .08 || ra > rb * 1.35 && na >= nb - .02 && na > .15, mucha = mas && (na > nb * 1.6 && na > .25 || ra > rb * 2.2), cu = mucha ? 'mucha más' : 'más', R = { d, ea, eb, na, nb, Oa, Ob };
    if (d < 0) {
      if (q != null && q > -.12) return { ...R, k: 'pauta', t: mas ? `${o.hoy ? 'Llevó' : 'Hubo'} ${cu} pauta y pudo ser por ahí. ${q > .12 ? `Lo orgánico hasta ${o.hoy ? 'va arriba' : 'subió'}: ${f(Oa)} contra ${f(Ob)}.` : `Lo orgánico ${o.hoy ? 'va' : 'sigue'} parejito.`}` : `Lo que ${o.hoy ? 'va abajo' : 'bajó'} es lo que llevó pauta. Lo orgánico ${q > .12 ? o.hoy ? 'hasta va arriba' : 'hasta subió' : o.hoy ? 'va parejito' : 'sigue parejito'}.` };
      if (q != null && mas) return { ...R, k: 'las dos', t: `${o.hoy ? 'Llevó' : 'Hubo'} ${cu} pauta, pero lo orgánico también ${o.hoy ? 'va abajo' : 'bajó'}: ${f(Oa)} contra ${f(Ob)}. No es solo eso.` };
      if (q == null && mas && oa.length < 4) return { ...R, k: 'quiza', t: `${o.hoy ? 'Llevó' : 'Hubo'} ${cu} pauta y pudo ser por ahí, pero sin pauta hay muy pocas para asegurarlo.` }; }
    else { if (q != null && q < .06 && nb > na + .08) return { ...R, k: 'menos pauta', t: `Ojo: ${o.hoy ? 'llevó' : 'también hubo'} menos pauta, y eso sube el porcentaje. Lo orgánico ${o.hoy ? 'va' : 'sigue'} ${q < -.12 ? 'más abajo' : 'parejito'}.` };
      if (q != null && q > .12) return { ...R, k: 'de verdad', t: `Y no es por la pauta: lo orgánico también ${o.hoy ? 'va arriba' : 'subió'}, ${f(Oa)} contra ${f(Ob)}.` }; return { ...R, k: '', t: '' }; }
    /* ¿Cambió la mezcla? Si con las redes de ahora y el ER de antes ya sale casi toda la baja, es eso */
    const M = new Map(), N = new Map(); b.forEach(p => (M.get(p.platform) || M.set(p.platform, []).get(p.platform)).push(p)); a.forEach(p => (N.get(p.platform) || N.set(p.platform, []).get(p.platform)).push(p));
    let e = 0, n = 0; N.forEach((l, r) => { const z = M.get(r); if (z && z.length > 1) { e += prom(z, er) * l.length; n += l.length; } });
    if (n >= a.length * .8 && N.size > 1 && e / n / eb - 1 <= d * .6) { const g = [...N].map(([r, l]) => ({ r, n: l.length, s: l.length / a.length - (M.get(r) || []).length / b.length, v: M.get(r) ? prom(M.get(r), er) : 1e9 })).filter(z => z.v < eb).sort((x, y) => y.s - x.s)[0]; if (g && g.s > .06) return { ...R, k: 'mezcla', t: `También cambió la mezcla: ${o.hoy ? 'trae' : 'hubo'} más de ${g.r}, que trae menos ER básico.` }; }
    /* Bajó igual con pauta y sin ella: no se sabe por qué, pero sí que no es por ahí */
    if (q != null && q <= -.12) { const A2 = a.filter(pa), B2 = b.filter(pa), p2 = A2.length >= 4 && B2.length >= 4 ? prom(A2, er) / prom(B2, er) - 1 : 0; if (o.hoy || p2 <= -.12) return { ...R, k: 'pareja', t: o.hoy ? `No es por la pauta: sin ella también va abajo, ${f(Oa)} contra ${f(Ob)}.` : 'Bajó con pauta y sin pauta, así que no es por ahí.' }; }
    return { ...R, k: 'nada', t: o.hoy ? '' : 'Todavía no veo una sola razón: pregúntame por qué bajó y lo reviso con calma.' }; }

  /* ---- Con qué se explica un cambio de interacciones: cuánto se publicó, cómo le fue a cada una y si una sola cargaba con todo ---- */
  function cant(A, B, o) { const v = o.v, na = A.length, nb = B.length; if (!na || !nb) return null; const sa = sum(A, v), sb = sum(B, v), pp = nb && sb ? (sa / na) / (sb / nb) - 1 : 0, dn = na / nb - 1, top = l => l.reduce((a, p) => !a || (v(p) || 0) > (v(a) || 0) ? p : a, null), tb = top(B), ta = top(A), qb = sb ? (v(tb) || 0) / sb : 0, qa = sa ? (v(ta) || 0) / sa : 0, T = [];
    if (dn <= -.15 || dn >= .15) T.push(`Fueron ${o.n(na)} contra ${o.n(nb)}, y por publicación ${Math.abs(pp) < .12 ? 'va parejo' : pp > 0 ? `cada una ${dn < 0 ? 'jaló más' : 'también jaló más'}` : `cada una ${dn < 0 ? 'también jaló menos' : 'jaló menos'}`}.`);
    if (sa < sb && nb >= 5 && qb >= .35) T.push(`${o.pv} traía una que cargó con mucho: ${o.de(tb)} juntó ${Math.round(qb * 100)}% de todo.`);
    else if (sa > sb && na >= 5 && qa >= .35) T.push(`Gran parte es de una sola: ${o.de(ta)} juntó ${Math.round(qa * 100)}%.`);
    return { pp, dn, t: T.join(' ') }; }

  return { pon: s => { sem = String(s || ''); }, di, v, una, mira, cant, pa, F };
})();
