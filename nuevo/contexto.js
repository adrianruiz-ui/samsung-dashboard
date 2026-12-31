/* Lo que EMA sabe del mundo, para leer mejor una pregunta. Primera parte: el calendario.
   El motor cuenta las semanas de 2027 a partir del domingo 27 de diciembre; en esta cuenta esa es todavía la 53 de 2026 y la 1 de 2027
   empieza el domingo 3 de enero. Por eso «esta semana» o «hace 2 semanas» se convierten aquí en su número antes de pasar al motor. */
window.EMAC = (function () {
  const D = (y, m, d) => new Date(y, m, d), add = (d, n) => D(d.getFullYear(), d.getMonth(), d.getDate() + n);
  /* Domingo en que empieza la semana 1: hasta 2026, el de la semana que contiene el 1 de enero; desde 2027, el primer domingo de enero */
  const w1 = y => { const j = D(y, 0, 1); return add(j, y < 2027 ? -j.getDay() : (7 - j.getDay()) % 7); };
  const days = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const wkOf = d => { let y = d.getFullYear(); if (days(w1(y + 1), d) >= 0) y++; else if (days(w1(y), d) < 0) y--; return [y, Math.floor(days(w1(y), d) / 7) + 1]; };
  const wtx = n => { const [y, w] = wkOf(add(new Date(), -7 * n)); return `semana ${w} de ${y}`; };
  const span = n => { const a = wkOf(add(new Date(), -7 * n)), b = wkOf(add(new Date(), -7)); return a[0] === b[0] ? `semana ${a[1]} a ${b[1]} de ${b[0]}` : null; };
  const fold = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  /* Devuelve la pregunta con las semanas relativas ya numeradas, y si hablaba de un tiempo relativo a hoy */
  function when(text) {
    let t = fold(text), n0 = t; const R = (re, f) => { t = t.replace(re, f); };
    R(/\b(?:vs|versus|contra|comparad[oa]s? con|frente a) (?:la )?semana (?:pasada|anterior)\b/gi, () => `${wtx(0)} vs ${wtx(1)}`);
    R(/\bhace (\d+|una|dos|tres|cuatro) semanas?\b/gi, (m, k) => wtx({ una: 1, dos: 2, tres: 3, cuatro: 4 }[k.toLowerCase()] || +k));
    R(/\b(?:las )?(?:ultimas|pasadas) (\d+|dos|tres|cuatro) semanas\b/gi, (m, k) => span({ dos: 2, tres: 3, cuatro: 4 }[k.toLowerCase()] || +k) || m);
    R(/\b(?:la )?semana antepasada\b/gi, () => wtx(2));
    R(/\b(?:la )?semana (?:pasada|anterior)\b|\bla (?:pasada|ultima) semana\b/gi, () => wtx(1));
    R(/\b(?:en )?esta semana(?: actual| en curso)?\b(?! \d)|\bsemana actual\b/gi, () => wtx(0));
    R(/\b((?:va|vamos|van|viene|llevamos|cerramos|pinta) (?:en )?)(?:el|la) (mes|semana|ano)\b(?! (?:pasad|anterior|del?\b|que))/gi, (m, a, u) => a + (/^sem/i.test(u) ? wtx(0) : /^mes/i.test(u) ? 'este mes' : 'este ano'));
    const rel = t !== n0 || /\b(?:este mes|mes (?:pasado|anterior|actual)|ultim[oa]s? (?:\d+ )?(?:mes|meses|dias?|semanas?)|hoy|ayer|antier|hace \d+ (?:dias?|meses))\b/i.test(t);
    return { t: t === n0 ? text : t, rel };
  }
  return { when, wkOf, w1, fold };
})();
