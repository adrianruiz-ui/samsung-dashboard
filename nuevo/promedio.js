/* Un promedio que cargan unas cuantas. Con pocas publicaciones muy arriba de las demás, el promedio deja de describir lo normal:
   aquí se ve si pasa, cuáles son y qué quedaría sin ellas. Vale para cualquier medida que se promedie (ER básico, ER con views, VTR, o un total por publicación). El CTR no: se saca de todos los clics entre todo el alcance.
   PROMEDIO.mira(publicaciones, valor) → null o { n, pr, me, ps, sin }: promedio, la de en medio, las que lo jalan y el promedio sin ellas.
   PROMEDIO.revisa(r, H) → null o { t, p, ps }: la tarjeta de una respuesta de EMA. En grupos y comparaciones dice si sin ellas cambia quién va arriba. */
window.PROMEDIO = (() => {
  const F = n => fmt(n), MIN = 8, suma = a => a.reduce((s, v) => s + v, 0);
  /* Muy arriba = pasa el cuarto más alto por tres veces lo que separa a la mitad de en medio. «Unas cuantas» = hasta 1 de cada 20 y nunca más de 25, y que sin ellas el promedio baje al menos una quinta parte */
  function mira(l, val) { const L = l.map(p => [val(p), p]).filter(z => z[0] != null && isFinite(z[0])).sort((a, b) => b[0] - a[0]), n = L.length; if (n < MIN) return null;
    const v = L.map(z => z[0]), q = f => v[Math.round((n - 1) * f)], q1 = q(.75), q3 = q(.25), me = n % 2 ? v[n >> 1] : (v[n / 2 - 1] + v[n / 2]) / 2, pr = suma(v) / n, k = Math.min(v.filter(z => z > q3 + 3 * (q3 - q1)).length, Math.floor(n * .05) + 1, 25);
    if (!k || pr <= 0) return null; const sin = suma(v.slice(k)) / (n - k); return sin > pr * .8 || pr < me * 1.25 ? null : { n, pr, me, k, sin, ps: L.slice(0, k).map(z => z[1]) }; }
  const unas = k => k === 1 ? 'una sola publicación' : `${F(k)} publicaciones`;
  function revisa(r, H) { const sp = r.spec || {}, mk = r.metricK || (sp.metrics || [])[0], m = H.M[mk]; if (!m || r.X || r.ND || r.CD || r.lab || sp.order === 'asc' || sp.mode === 'median' || ['posts', 'ctr'].includes(mk) || mk === 'dur' && r.kind === 'value' || m.kind === 'sum' && sp.mode !== 'avg') return null;
    const val = p => p.format === 'Stories' && m.kind !== 'sum' ? null : H.A.askPV(m, p), f = m.fmt, por = l => { if (mk === 'er') return ' con muchísimas más reproducciones que alcance'; const c = l.filter(H.paga).length; return mk === 'ber' || mk === 'vtr' || c < l.length * .8 ? '' : c === l.length ? ' con pauta' : ', casi todas con pauta'; }, de = t => `de ${t}`.replace(/^de el /, 'del ');
    if (r.kind === 'value') { const z = mira(r.posts || [], val); if (!z) return null; return { t: 'Ojo con este promedio', p: `Lo ${z.k === 1 ? 'jala' : 'jalan'} ${unas(z.k)}${por(z.ps)}. Sin ${z.k === 1 ? 'ella' : 'ellas'} sería ${f(z.sin)} en lugar de ${f(z.pr)}, y la de en medio de las ${F(z.n)} trae ${f(z.me)}.`, ps: z.ps }; }
    if (!['group', 'compare'].includes(r.kind) || H.firme) return null;
    const R = (r.rows || []).filter(z => z.v != null && !z.low && (z.posts || []).length).sort((a, b) => b.v - a.v); if (R.length < 2) return null; const a = R[0], z = mira(a.posts, val); if (!z) return null;
    /* Las demás también se miran sin las suyas: no se le quita ventaja solo a una */
    const o = R.slice(1).filter(y => y.posts.length >= 3).map(y => { const w = mira(y.posts, val); return { y, v: w ? w.sin : y.v }; }).sort((p, q) => q.v - p.v)[0], cae = o && o.v > z.sin, n = H.nom(a), ot = o && H.nom(o.y);
    return { t: cae ? 'El primer lugar depende de muy pocas' : 'Ojo con este promedio', p: `${unas(z.k).replace(/^u/, 'U')}${por(z.ps).replace(/^,.*/, '$&,')} ${z.k === 1 ? 'sube' : 'suben'} mucho el promedio ${de(n)}. Sin ${z.k === 1 ? 'ella' : 'ellas'} pasaría de ${f(z.pr)} a ${f(z.sin)}${cae ? `, y arriba quedaría ${ot}, con ${f(o.v)}` : o ? ', y aun así seguiría arriba' : ''}.`, ps: z.ps }; }
  return { mira, revisa }; })();
