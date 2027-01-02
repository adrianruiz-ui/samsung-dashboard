/* ===== Lo que dijo la gente en contenidos anteriores parecidos =====
   Una pantalla más de «Aterrizar una idea» (aterriza-vista.js). De lo que ya publicamos, EMA escoge lo que más se parece a la idea y enseña lo que la gente escribió ahí, con sus palabras.
   Siempre dice que son comentarios de contenidos anteriores, no de la idea, y cuántos leyó de cuántos hay. Nunca dice «les encantó» ni pronostica.
   Las quejas de servicio, los ataques a quien sale y las dinámicas no se enseñan como opinión del contenido: si son mayoría, lo dice.
   Es opcional: si no carga, o si la persona no tiene permiso para abrir la hoja de comentarios, la pantalla no aparece.

   DIJO.junta(E, { base, com, J })  → { V: [{ p, por, C: [comentarios], n, hay, de }], n, hay } o null
     com: los comentarios guardados, por publicación (EMAE.por en gente.js)
   DIJO.de(presta) → { hay, pinta, todos } */
window.DIJO = (() => {
  const llave = u => EMAE.llave(u), lla = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), N = n => Math.round(n).toLocaleString('es-MX');
  /* De qué hablan la mayoría, dicho con sujeto */
  const QUE = { Apple: 'hablan de Apple', 'Lo quieren': 'dicen que lo quieren', halago: 'hablan bien', 'El contenido': 'hablan del video', critica: 'critican', 'BTS y K-pop': 'hablan de BTS', 'Quien sale': 'hablan de quien sale', Precio: 'hablan del precio', 'Cámara': 'hablan de la cámara', ia: 'hablan de que usa IA' };
  const SIRVE = c => !/^(?:ataque|queja|otro|emoji|juego|ajeno)$/.test(c.g) && (c.t.match(/\p{L}{3,}/gu) || []).length > 2 && c.t.length > 13 && c.t.length < 150 && !/[•🫦🥵]|https?:/u.test(c.t);

  /* ---------- 1. Qué contenidos se parecen ----------
     Pesa más de qué trata (tema, fecha, palabras poco comunes de la historia) que con qué equipo o en qué formato. Solo entran los que ya tienen comentarios leídos */
  function junta(E, { base, com, J, L }) {
    if (!com || !com.size) return null;
    const P = E.hist && window.ARMA ? new Map(ARMA.busca(E.hist, base, J).filter(z => z.v > 3.3).map(z => [z.p, z])) : new Map(), ya = new Set(), O = [];
    for (const p of base) {
      if (!p.link || /stor/i.test(p.format || '')) continue;
      const k = llave(p.link); if (!k || ya.has(k)) continue;
      const C = com.get(k); if (!C) continue; ya.add(k);
      let v = 0, por = '', f = 0; const di = (n, t) => { v += n; if (!por) por = t; };
      E.tema.forEach((t, i) => t.t(p) && (f = 1) && di(i ? 2 : 3, `También es de ${t.de}.`));
      if (E.mom && E.mom.fecha && E.mom.t(p) && (f = 1)) di(3, `También es para ${L.el(E.mom.n)}.`);
      const w = P.get(p); if (w && w.v > 4.4) f = 1; if (w) di(w.v > 4.4 ? 2.5 : 1.5, `También habla de «${w.w.slice(0, 2).join('» y «')}».`);
      if (E.inf && E.inf.v === 'con' && E.inf.t(p)) v += .8;
      if (E.prod && E.prod.t(p)) di(1.6, `También es con ${L.art(E.prod.n)}${E.prod.n}.`);
      if (v < 1.6) continue;
      if (E.red && E.red.t(p)) v += .4; if (E.f && E.f.t(p)) v += .3;
      const B = C.filter(SIRVE); if (B.length < 2) continue;
      O.push({ p, por, C, B, f, v: v + Math.min(.5, B.length / 60) });
    }
    /* f: se parece en de qué trata, no solo en el equipo */
    const fuerte = O.filter(z => z.f), T = (fuerte.length ? fuerte : O).sort((a, b) => b.v - a.v), cs = new Set(), V = [];
    for (const z of T) { const k = z.p.campaign + '|' + z.p.subcampaign; if (cs.has(k) && T.length > 3) continue; cs.add(k); V.push(z); if (V.length === 3) break; }
    if (!V.length) return null;
    const H = new Set(lla(E.hist).split(/[^a-zñ]+/).filter(w => w.length > 4));
    V.forEach(z => {
      const ini = new Set();
      z.C2 = z.B.map(c => ({ c, v: Math.log2(2 + c.m) - (c.g === 'Quien sale' ? 2.5 : 0) + (c.t.length > 24 && c.t.length < 100 ? 1 : 0) + [...new Set(lla(c.t).split(/[^a-zñ]+/))].filter(w => H.has(w)).length * 2.5 })).sort((a, b) => b.v - a.v).map(q => q.c).filter(c => { const k = lla(c.t).replace(/[^a-z]/g, '').slice(0, 14); return !ini.has(k) && ini.add(k); }).slice(0, 4);
      const g = new Map(); z.C.forEach(c => g.set(c.g, (g.get(c.g) || 0) + 1));
      const top = [...g].filter(([q]) => !/^(?:otro|emoji)$/.test(q)).sort((a, b) => b[1] - a[1])[0]; z.n = z.C.length; z.hay = Math.max(z.n, z.p.comments || 0);
      z.de = !top || top[1] < Math.max(4, z.n * .12) ? '' : top[0] === 'queja' ? `Ojo: ${top[1]} de ${z.n} son quejas de servicio, no del contenido.` : top[0] === 'ajeno' ? `Ojo: ${top[1]} de ${z.n} hablan de otra cosa, no del contenido.` : top[0] === 'ataque' ? `Ojo: ${top[1]} de ${z.n} son contra quien sale.` : top[0] === 'juego' ? `${top[1]} de ${z.n} le siguen el juego a la dinámica.` : QUE[top[0]] ? `${top[1]} de ${z.n} ${QUE[top[0]]}.` : '';
    });
    const igual = V.length > 1 && V.every(z => z.por === V[0].por); return { V, igual, flojo: !fuerte.length, n: V.reduce((a, z) => a + z.n, 0), hay: V.reduce((a, z) => a + z.hay, 0) };
  }

  /* ---------- 2. La pantalla ----------
     Cada contenido con su portada a la vista, y de ahí salen los comentarios. El que más me gusta tiene va más grande */
  const CSS = `
.diC{position:absolute;left:50%;top:calc(50% + 34px);transform:translate(-50%,-50%);display:grid;grid-template-columns:repeat(var(--n),minmax(0,var(--w)));gap:26px;justify-content:center;width:min(1380px,calc(100% - 64px))}
.diP{display:grid;grid-template-columns:42% 1fr;align-items:center;position:relative}.diP>u{aspect-ratio:5/8;text-decoration:none}.diT{display:flex;flex-direction:column;align-items:flex-start;gap:10px;margin-left:-26px;position:relative;z-index:2}
.diT q{quotes:none;display:block;max-width:100%;box-sizing:border-box;padding:11px 15px 12px;border-radius:4px 14px 14px 14px;background:#24225A;box-shadow:0 14px 30px -14px rgba(0,0,0,.9);font:500 14.5px/1.38 var(--body);color:var(--t);overflow-wrap:anywhere;transform-origin:0 0;animation:disale .62s calc(.34s + var(--i)*.13s) cubic-bezier(.2,1.25,.35,1) both}.diT q:nth-child(even){margin-left:16px}.diT q.g{font:600 18px/1.3 var(--display);letter-spacing:-.012em;background:var(--t);color:#17163A}
.diC.bj{top:calc(50% + 14px)}.diC.bj .diP{grid-template-columns:36% 1fr}.ph .diC.bj .diP{grid-template-columns:84px 1fr}
.diT small{display:inline-flex;align-items:center;gap:4px;margin-left:8px;font:600 12.5px var(--body);opacity:.62;white-space:nowrap}.tzR .diT small svg{width:12px;height:12px;fill:currentColor;stroke:none}
@keyframes disale{from{opacity:0;transform:translate(-46px,10px) scale(.72)}}
.tzR .diN{grid-column:1/-1;margin-top:18px;font:400 15px/1.45 var(--body);color:var(--t2);animation:tzop .6s calc(.7s + var(--i)*.12s) both}.diN b{display:block;font:600 17px/1.3 var(--display);color:var(--t);margin-bottom:2px}
.diO{position:absolute;left:0;right:0;bottom:92px;display:flex;justify-content:center;animation:tzop .6s 1s both}.tzR .diO button{height:44px;padding:0 22px;border-radius:999px;background:var(--c);font:600 15px var(--body);transition:background .2s}.tzR .diO button:hover{background:rgba(255,244,234,.16)}
.ph .diC{top:168px;bottom:132px;left:16px;transform:none;width:calc(100% - 32px);grid-template-columns:1fr;gap:10px;align-content:space-evenly}.ph .diP{grid-template-columns:84px 1fr;align-items:start;column-gap:0}.ph .diP>u{grid-row:1/3}.ph .diT{margin-left:-12px;gap:6px;padding-top:6px}.ph .diT q{font-size:13.5px;padding:8px 12px 9px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.ph .diT q:nth-child(even){margin-left:10px}.ph .diT q.g{font-size:15px}.tzR.ph .diN{grid-column:2;margin:8px 0 0 12px;font-size:12.5px}.ph .diN b{font-size:13.5px;margin:0}.ph .diO{bottom:80px}.tzR.ph .diO button{height:40px}
@media(prefers-reduced-motion:reduce){.diT q,.diN,.diO{animation:none!important}}`;
  const nom = p => { const s = [p.subcampaign, p.campaign].find(t => t && !/^(?:n\/?a|-|always on)$/i.test(String(t).trim())); return s || p.format || 'Publicación'; };
  const COR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.3 3.5 9.2A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.5 2.8c0 6.1-8.5 11.3-8.5 11.3Z"/></svg>';
  function de(V) {
    const { L, J, x, $$ } = V; let R = null, k0 = null, c0 = null;
    const hay = com => { const E = V.E(), k = [E.hist, E.red && E.red.n, E.f && E.f.v, E.prod && E.prod.n, E.mom && E.mom.n, E.inf && E.inf.v, ...E.tema.map(t => t.v)].join('|'); if (k !== k0 || com !== c0) { k0 = k; c0 = com; R = junta(E, { base: L.base(), com, J, L }); } return R; };
    function pinta() {
      const ph = V.ph(), caben = ph ? (V.Hh() < 700 ? 2 : 3) : 3, W = R.V.slice(0, caben), n = W.length, bajo = V.Hh() < 720, T = ph ? (n === 1 ? (bajo ? 3 : 4) : n === 2 && !bajo ? 2 : 1) : n === 1 ? 4 : bajo ? 2 : 3, U = new Set(), t = W.reduce((a, z) => a + z.n, 0), h = W.reduce((a, z) => a + z.hay, 0); V.sinMarco();
      V.texto(`<div class="tzB"><h2>Lo que dijo la gente en contenidos anteriores.</h2><p class="tzs">${R.flojo ? 'De tu tema todavía no leo comentarios. Estos contenidos se parecen a tu idea en otra cosa.' : 'Se parecen a tu idea, pero estos comentarios no son de ella.'} Leí ${N(t)}${h > t ? ` de ${N(h)}` : ''}.</p></div><div class="diC${bajo ? ' bj' : ''}" style="--n:${n};--w:${n === 1 ? 620 : n === 2 ? 540 : 430}px">${W.map((z, i) => `<div class="diP" style="--i:${i}"><u></u><div class="diT">${z.C2.slice(0, T).map((c, j) => `<q${j ? '' : ' class="g"'} style="--i:${i * 1.6 + j}">${x(c.t.replace(/^(?:@\S*\s*)+/, ''))}${c.m > 1 ? `<small>${COR}${N(c.m)}</small>` : ''}</q>`).join('')}</div><p class="diN"><b>${x(nom(z.p))}</b>${x([z.por, z.de].filter(Boolean).join(' '))}</p></div>`).join('')}</div>${R.n > 12 ? `<div class="diO"><button type="button" data-do="dijeron">Leer los ${N(R.n)}</button></div>` : ''}`);
      if (ph) $$('.diC', V.tx())[0].style.top = $$('.tzB', V.tx())[0].getBoundingClientRect().bottom + 12 + 'px';
      V.quieto(() => $$('.diP>u', V.tx()).forEach((u, i) => { const p = W[i].p, c = V.nodo(p); U.add(p); c.r = ''; V.insig(c, 1); V.enHueco(c, u, { ry: ph ? 0 : (i - (n - 1) / 2) * -9, rz: ph ? -2 : [-3, 2, -2][i], l: 1 }, .05 + i * .09); }));
      V.fondo(U);
    }
    /* Todos los comentarios de esos contenidos, en la pantalla de la gente */
    const todos = () => ({ L: R.V.flatMap(z => z.C.map(c => c.o)), hay: R.hay, de: R.n, tit: 'Lo que dijo la gente en contenidos anteriores parecidos' });
    return { hay, pinta, todos, _: () => R };
  }
  return { junta, de, CSS };
})();
