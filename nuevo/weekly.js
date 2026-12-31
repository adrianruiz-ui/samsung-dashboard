/* Armador del Weekly: el reporte semanal para el cliente (en inglés), armado con la data de la semana.
   Cada lámina se describe una sola vez como una lista de piezas (rectángulos, textos, líneas, imágenes y gráficas) medidas en pulgadas
   sobre un lienzo de 13.333 x 7.5. De esa lista salen las dos cosas: la vista previa en pantalla y la presentación de Google Slides.
   Así lo que se ve aquí es lo que se crea. El reporte base lleva solo tres láminas: portada, semana y seguidores.
   Nada sale del navegador salvo lo que la persona crea en su propio Drive al oprimir el botón. */
(() => {
  const HX = { ink: '17163F', sub: '55547A', navy: '302E87', peach: 'F2918C', sky: 'A1D9F5', sky2: '66B2DD', skyT: '2F7FB0', cream: 'FFE8D6', lilac: '9C9BBD', lilT: '6E6D96', down: 'C0392B', up: '0E8F52', soft: 'F1F1F9', line: 'E4E4F0', track: 'E3E3F1', pale: 'E0F2FC', dim: 'D3D4E6', white: 'FFFFFF', cov: 'D3D2F0', rest: '5553AE', screen: '2A2968', pace: 'B9B9CC' };
  const Z = { title: 22, band: 11.5, body: 11, small: 9 };
  const M = .45, W = 12.433, G = .2, R = M + W, TOP = 1.65, H1 = 2.85, Y2 = TOP + H1 + G, BOT = 6.8, H2 = BOT - Y2, BH = .32, PW = 13.333, PH = 7.5;
  const KPI = { vtr: META.vtr, er: META.er };
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const ORDER = ['Facebook', 'Instagram', 'TikTok', 'YouTube', 'LinkedIn', 'X', 'Threads'], SHORT = { Instagram: 'IG', YouTube: 'YT', Facebook: 'FB' };
  const SLIDES_SCOPE = 'https://www.googleapis.com/auth/drive.file';

  /* ---------- Semanas: las del año anterior llegan con número cero o negativo ---------- */
  const abs = k => k >= 1 ? { y: YEAR, w: k } : { y: YEAR - 1, w: k + PREVLAST };
  const wl = k => 'W' + abs(k).w, wkey = k => { const a = abs(k); return a.y + '-' + a.w; };
  const day = (k, i) => { const d = new Date(W1D); d.setDate(d.getDate() + (k - 1) * 7 + i); return d; };
  const ord = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const dEn = (d, yr) => `${MON[d.getMonth()]} ${ord(d.getDate())}${yr ? ', ' + d.getFullYear() : ''}`;
  const period = k => { const a = day(k, 0), b = day(k, 6); return a.getFullYear() !== b.getFullYear() ? `${dEn(a, 1)} – ${dEn(b, 1)}` : a.getMonth() !== b.getMonth() ? `${dEn(a)} – ${dEn(b, 1)}` : `${dEn(a)} – ${ord(b.getDate())}, ${b.getFullYear()}`; };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const sentDef = k => iso(day(k, 9)); /* el martes siguiente al cierre de la semana */

  /* ---------- Cifras en inglés ---------- */
  const en = v => Math.round(v).toLocaleString('en-US'), sg = v => v === 0 ? '0' : (v > 0 ? '+' : '−') + en(Math.abs(v));
  const u = (v, d) => v == null ? '–' : v >= 99.95e6 && d == null ? Math.round(v / 1e6) + ' M' : v >= 999500 ? (v / 1e6).toFixed(d == null ? 1 : d) + ' M' : v >= 1e4 ? Math.round(v / 1e3) + ' K' : v >= 1e3 ? (v / 1e3).toFixed(1) + ' K' : en(v);
  const pc = v => v == null ? '–' : v.toFixed(1) + '%';
  const dl = (dir, t) => dir === 'flat' ? { t, c: HX.sub, b: 1 } : { t: (dir === 'up' ? '▲ ' : '▼ ') + t, b: 1, c: dir === 'up' ? HX.up : HX.down };
  const wow = (a, b, dec) => { if (a == null || !b) return null; const p = (a - b) / b * 100, q = Math.abs(p), t = dec != null ? q.toFixed(dec) : q >= 10 ? en(q) : q.toFixed(1).replace(/\.0$/, ''); return dl(+t === 0 ? 'flat' : p > 0 ? 'up' : 'down', t + '%'); };
  const pp = d => d == null ? null : dl(Math.abs(d) < .05 ? 'flat' : d > 0 ? 'up' : 'down', Math.abs(d).toFixed(1) + ' pp');

  /* ---------- Los datos de la semana ---------- */
  const isNews = n => /newsletter/i.test(n);
  const sum = (l, f) => l.reduce((a, o) => a + (f(o) || 0), 0);
  const agg = l => ({ n: l.length, reach: sum(l, o => o.reach), it: sum(l, o => o.it ?? o.basic) });
  /* VTR del Weekly: todos los videos; promedio de cada red y luego promedio simple de las redes con video */
  const vtrW = l => mean(PL.map((_, p) => mean(l.filter(o => o.p === p && isVidAll(o)).map(o => o.vtr))).filter(v => v != null));
  const erW = l => erOf(l).v;
  const fmtOf = o => `${SHORT[PL[o.p]] || PL[o.p]} ${FM[o.f] || ''}`.trim();
  function build(w, F, cut) {
    const L = k => P.filter(o => o.w === k), live = k => { const l = L(k); return { ...agg(l), vtr: vtrW(l), er: erW(l) }; };
    const ks = []; for (let k = w - 6; k <= w; k++) k >= MINW && ks.push(k);
    /* Las semanas anteriores se toman del corte guardado cuando existe: el cambio se mide contra lo que se envió, no contra la base de hoy */
    const ser = ks.map(k => { const c = k < w && cut && cut[wkey(k)]; return { k, src: c ? 'cut' : 'live', ...(c || live(k)) }; }), cur = ser[ser.length - 1], prv = ser.length > 1 && ser[ser.length - 2].k === w - 1 ? ser[ser.length - 2] : null, list = L(w);
    /* Seguidores: de la captura semanal */
    let fol = null; const a = abs(w);
    if (F) { const now = F.rows.filter(x => x.y === a.y && x.w === a.w); if (now.length) {
      const rows = now.map(c => { const sr = F.rows.filter(x => x.name === c.name), i = sr.indexOf(c), pv = i > 0 ? sr[i - 1] : null, g = F.goals.find(q => q.y === a.y && q.name === c.name && q.goal > 0), y0 = sr.find(x => x.y === a.y), base = g && g.base != null ? g.base : y0.v;
        return { n: c.name, v: c.v, pv: pv ? pv.v : null, since: c.v - base, goal: g ? g.goal : null, news: isNews(c.name), pace: g ? sr.filter(x => x.y === a.y && x.w <= a.w).map(x => ({ w: x.w, p: (x.v - base) / g.goal })) : null }; })
        .sort((x, y) => (x.news - y.news) || (ix(x.n) - ix(y.n)) || x.n.localeCompare(y.n));
      const main = rows.filter(r => !r.news), full = main.every(r => r.pv != null);
      fol = { rows, tot: sum(main, r => r.v), ptot: full ? sum(main, r => r.pv) : null, since: sum(main, r => r.since), nw: a.y === YEAR ? NWY : PREVLAST }; } }
    function ix(n) { const i = ORDER.findIndex(o => n === o || n.startsWith(o + ' ')); return i < 0 ? 99 : i; }
    /* Campañas de la semana, de mayor a menor alcance */
    const cg = {}; list.forEach(o => { const k = DB.c[o.c]; if (!k || k === 'NA') return; (cg[k] ||= []).push(o); });
    const cams = Object.keys(cg).map(k => { const l = cg[k]; return { k, ...agg(l), vtr: vtrW(l), posts: [...l].sort((x, y) => ((y.it ?? y.basic ?? 0) - (x.it ?? x.basic ?? 0)) || (y.reach - x.reach)) }; }).sort((x, y) => y.reach - x.reach || y.n - x.n);
    return { w, ks, ser, cur, prv, list, fol, cams, cutUsed: ser.some(s => s.src === 'cut') };
  }
  /* Revisión de la data antes de armar: lo que falta se dice aquí, no en la lámina */
  function checks(D, F, Ferr) {
    const out = [], add = (ok, t, d) => out.push({ ok, t, d: d || '' }), l = D.list, w = D.w, nm = l => l.map(o => PL[o.p]).filter((v, i, a) => a.indexOf(v) === i).join(', ');
    add(l.length ? 1 : 0, l.length ? `${fmt(l.length)} publicaciones capturadas` : 'La semana no tiene publicaciones capturadas', l.length ? PL.map((n, p) => [n, l.filter(o => o.p === p).length]).filter(x => x[1]).map(x => `${x[0]} ${x[1]}`).join(' · ') : '');
    if (!l.length) return out;
    const gone = D.prv ? PL.filter((_, p) => P.some(o => o.w === w - 1 && o.p === p) && !l.some(o => o.p === p)) : [];
    gone.length && add(2, `Sin publicaciones esta semana en ${gone.join(', ')}`, 'La semana pasada sí hubo. Si no se publicó, está bien; si falta capturar, el reporte saldría incompleto.');
    const noM = l.filter(o => !o.reach); add(noM.length ? 2 : 1, noM.length ? `${noM.length} ${noM.length === 1 ? 'publicación' : 'publicaciones'} sin alcance capturado` : 'Todas las publicaciones tienen alcance', noM.length ? nm(noM) : '');
    const noI = l.filter(o => o.reach && o.it == null && !o.basic); noI.length && add(2, `${noI.length} sin interacciones capturadas`, nm(noI));
    const vids = l.filter(isVidAll); add(vids.length ? 1 : 2, vids.length ? `VTR con ${vids.length} videos` : 'Ningún video con VTR: el tacómetro de VTR saldría vacío');
    const feed = l.filter(isFeed); add(feed.length ? 1 : 2, feed.length ? `ER de Instagram con ${feed.length} publicaciones de feed` : 'Ninguna publicación de feed de Instagram con ER: ese tacómetro saldría vacío');
    const noL = l.filter(o => o.f !== STORIES && !o.link); noL.length && add(2, `${noL.length} sin link`, 'Sin link no se puede poner el testigo de la pieza. ' + nm(noL));
    const noC = l.filter(o => !DB.c[o.c] || DB.c[o.c] === 'NA'); noC.length && add(2, `${noC.length} sin campaña`, 'No entran en los cuadros por campaña.');
    if (Ferr) add(0, 'No se pudo leer la captura de seguidores', Ferr); else if (!F) add(2, 'Leyendo la captura de seguidores…');
    else if (!D.fol) add(0, `Falta la captura de seguidores de la ${wl(w).replace('W', 'semana ')}`, 'Se llena en la pestaña «Captura seguidores» de la base.');
    else { const a = abs(w), prev = [...new Set(F.rows.filter(x => x.y === a.y && x.w === a.w - 1 || a.w === 1 && x.y === a.y - 1).map(x => x.name))], miss = prev.filter(n => !D.fol.rows.some(r => r.n === n)), noPv = D.fol.rows.filter(r => r.pv == null).map(r => r.n);
      add(miss.length ? 2 : 1, miss.length ? `Seguidores: falta capturar ${miss.join(', ')}` : `Seguidores capturados en ${D.fol.rows.length} cuentas`, noPv.length ? 'Sin semana anterior: ' + noPv.join(', ') : '');
      const g = D.fol.rows.filter(r => r.goal); add(g.length ? 1 : 2, g.length ? `Metas de seguidores de ${a.y}: ${g.map(r => r.n).join(', ')}` : `No hay metas de seguidores de ${a.y}`, g.length ? '' : 'Las columnas de meta y la gráfica de avance salen vacías hasta que se capturen en la pestaña «Metas».'); }
    const ec = w >= 1 ? enCurso([w, w]) : ''; ec && add(2, `La semana sigue en curso (corte al ${ec})`, 'El Weekly se arma con la semana cerrada.');
    add(D.cutUsed ? 1 : 2, D.cutUsed ? 'El cambio contra la semana anterior usa el corte guardado' : 'Sin corte guardado de la semana anterior', D.cutUsed ? '' : 'El cambio se calcula contra la base de hoy. Al crear la presentación se guarda el corte de esta semana para la siguiente.');
    return out;
  }

  /* ---------- Las láminas, descritas en piezas ---------- */
  const runs = t => Array.isArray(t) ? t : typeof t === 'object' && t ? [t] : String(t).split('**').map((q, j) => ({ t: q, b: j % 2 === 1 })).filter(r => r.t);
  function page(bg) { const els = [], S = { bg, els,
    R: (x, y, w, h, fill, o) => (els.push({ k: 'r', x, y, w, h, fill, ...o }), S), T: (t, x, y, w, h, o) => (els.push({ k: 't', t: runs(t), x, y, w, h, ...o }), S),
    L: (x1, y1, x2, y2, c, lw, o) => (els.push({ k: 'l', x1, y1, x2, y2, c, lw, ...o }), S), I: (src, x, y, w, h, o) => (els.push({ k: 'i', src, x, y, w, h, ...o }), S), C: o => (els.push({ k: 'c', ...o }), S) }; return S; }
  const rule = (S, x, y, w, c) => S.L(x, y, x + w, y, c || HX.line, .75);
  function card(S, t, x, y, w, h, item) { S.R(x, y, w, h, HX.white, { line: HX.dim, lw: .5 }).R(x, y, w, BH, item ? HX.pale : HX.navy).T(t, x + .153, y, w - .25, BH, { sz: Z.band, b: 1, c: item ? HX.navy : HX.white, f: 'h', clip: 1 }); }
  function frame(S, x0, y0, bg, title, per, say, source, n, ph) {
    S.T(title, M, .36, 8.6, .46, { sz: Z.title, b: 1, f: 'h' }).T(per, 9.1, .4, R - 9.1, .4, { al: 'r' });
    const txt = say.filter(s => s.trim()); S.T(txt.length ? txt.join('\n') : ph, M, .95, W, .56, { va: 't', wrap: 1, c: txt.length ? HX.ink : HX.lilac, sp: 4, role: 'say' });
    S.T(source, M, 7.0, 9.2, .24, { sz: Z.small, c: HX.sub });
    const lx0 = R - .55; S.I('logo-ganem.png', lx0 - .11 * 6.41 - .2 - .21 * 3.3, 7.0, .21 * 3.3, .21, { alt: 'Ganem Group' }).L(lx0 - .11 * 6.41 - .1, 7.02, lx0 - .11 * 6.41 - .1, 7.2, HX.dim, .75).I('logo-samsung.png', lx0 - .11 * 6.41, 7.05, .11 * 6.41, .11, { alt: 'Samsung' });
    S.T(String(n), R - .4, 7.0, .4, .24, { sz: Z.small, c: HX.sub, al: 'r' }); }
  /* Tacómetro de rayitas: de 0 a dos veces el KPI, así el KPI queda siempre arriba al centro */
  function dial(S, cx, cy, p, col) { const N = 40, r1 = .47, r2 = .64; for (let i = 0; i <= N; i++) { const a = (-120 + 240 * i / N) * Math.PI / 180, s = Math.sin(a), c = -Math.cos(a); S.L(cx + r1 * s, cy + r1 * c, cx + r2 * s, cy + r2 * c, p != null && i / N <= p + 1e-9 ? col : HX.track, 2.6); } S.L(cx, cy - .66, cx, cy - .42, HX.ink, 2); }

  function cover(D, ST) { const S = page(HX.navy), w = D.w, a = abs(w), N = a.y === YEAR ? NWY : PREVLAST, cx = 9.55, cy = 3.75, r1 = 2.27, r2 = 2.58, lw = 2 * Math.PI * (r1 + r2) / 2 / N * 72 * .8;
    S.I('logo-ganem-blanco.png', .7, .62, .36 * 3.3, .36, { alt: 'Ganem Group' }).L(.7 + .36 * 3.3 + .16, .64, .7 + .36 * 3.3 + .16, .94, '6B69BE', .75).I('logo-samsung-blanco.png', .7 + .36 * 3.3 + .32, .71, .17 * 6.41, .17, { alt: 'Samsung' });
    S.T('SNS Weekly\nReport', .7, 2.72, 5.6, 1.62, { sz: 44, b: 1, c: HX.white, f: 'h', lh: 1.1 }).T(period(w), .7, 4.5, 6, .32, { sz: 15, c: HX.cov }).T(`Samsung Mexico, sent ${dEn(new Date(ST.sent + 'T12:00:00'), 1)}`, .7, 6.56, 6, .25, { c: HX.cov });
    for (let k = 1; k <= N; k++) { const g = (k - .5) / N * 2 * Math.PI, s = Math.sin(g), c = -Math.cos(g); S.L(cx + r1 * s, cy + r1 * c, cx + r2 * s, cy + r2 * c, k < a.w ? HX.sky : k === a.w ? HX.peach : HX.rest, lw); }
    S.T('Week', cx - 1.25, 2.55, 2.5, .34, { sz: 15, c: HX.cov, al: 'c' }).T(String(a.w), cx - 1.75, 2.85, 3.5, 1.7, { sz: 110, b: 1, c: HX.white, al: 'c', f: 'h' }).T('of ' + N, cx - 1.25, 4.6, 2.5, .34, { sz: 15, c: HX.cov, al: 'c' });
    return S; }

  function week(D, ST, picks) { const S = page(HX.white), w = D.w, y = TOP, h = H1, a = 3.18, b = 4.05, c = W - a - b - 2 * G, C = D.cur, Pv = D.prv, lw_ = wl(w), lp = wl(w - 1);
    frame(S, 0, 0, 0, `[SNS Summary] Week ${abs(w).w}`, `Week ${abs(w).w}, ${period(w)}`, ST.say2, `${D.cutUsed ? 'WoW: Tuesday cut vs previous Tuesday cut.' : 'WoW: vs previous week.'} Interactions include views. Reach & Interactions lines: log scale.`, 2, 'Key points of the week (written by the team).');
    /* Performance Across SNS */
    card(S, 'Performance Across SNS', M, y, a, h);
    [[lw_, .86, .82, 'r'], ['WoW', 1.79, .6, 'l'], [lp, 2.42, .6, 'r']].forEach(q => S.T(q[0], M + q[1], y + .44, q[2], .2, { sz: Z.small, c: HX.sub, al: q[3] }));
    const F = D.fol, rows = [['Posts', en(C.n), Pv && wow(C.n, Pv.n), Pv ? en(Pv.n) : '–'], ['Reach', u(C.reach), Pv && wow(C.reach, Pv.reach), Pv ? u(Pv.reach) : '–'], ['Interactions', u(C.it), Pv && wow(C.it, Pv.it), Pv ? u(Pv.it) : '–'], ['Followers', F ? u(F.tot, 2) : '–', F && F.ptot ? wow(F.tot, F.ptot, 2) : null, F && F.ptot ? u(F.ptot, 2) : '–']];
    rows.forEach((r, i) => { const yy = y + .68 + i * .52; i && rule(S, M + .16, yy, a - .32); S.T(r[0], M + .16, yy, 1.2, .52).T(r[1], M + .86, yy, .82, .52, { b: 1, al: 'r' }); r[2] && S.T(r[2], M + 1.79, yy, .75, .52); S.T(r[3], M + 2.42, yy, .6, .52, { c: HX.sub, al: 'r' }); });
    /* Reach & Interactions: una sola gráfica de líneas, con la cifra de cada semana arriba y abajo */
    const bx = M + a + G; card(S, 'Reach & Interactions', bx, y, b, h);
    const n = D.ser.length, X = bx + .13, cw = b - .26, step = cw / 7, off = (7 - n) * step, VI = D.ser.map(s => s.it), VR = D.ser.map(s => s.reach);
    S.R(X + 6 * step, y + BH + .06, step, .9 - BH - .1, HX.pale).R(X + 6 * step, y + 1.86, step, h - 1.92, HX.pale);
    const head = (col, tc, l, yy) => S.R(bx + .16, yy + .055, .11, .11, col).T(l, bx + .33, yy, 1.4, .22, { b: 1, c: tc }), nums = (V, col, yy) => V.forEach((v, q) => S.T(u(v), X + off + q * step, yy, step, .22, { al: 'c', c: col, b: q === n - 1 }));
    head(HX.sky2, HX.skyT, 'Interactions', y + .42); nums(VI, HX.skyT, y + .65);
    S.C({ id: 'ri', x: X + off, y: y + .9, w: n * step, h: .98, labels: D.ser.map(s => wl(s.k)), series: [{ name: 'Reach', c: HX.navy, v: VR }, { name: 'Interactions', c: HX.sky2, v: VI }] });
    D.ser.forEach((s, q) => S.T(wl(s.k), X + off + q * step, y + 1.9, step, .18, { sz: Z.small, al: 'c', b: q === n - 1, c: q === n - 1 ? HX.ink : HX.sub, pv: 1 })); /* en Slides las semanas las pone la propia gráfica */
    head(HX.navy, HX.navy, 'Reach', y + 2.16); nums(VR, HX.navy, y + 2.39);
    /* KPI Status: una columna por KPI, con el mismo orden en las dos */
    const vx = bx + b + G; card(S, 'KPI Status: VTR & ER', vx, y, c, h); S.L(R - .72, TOP + BH / 2, R - .5, TOP + BH / 2, HX.white, 1.25, { dash: 1 }).T('KPI', R - .44, TOP + BH / 2 - .11, .3, .22, { sz: Z.small, c: HX.white });
    const kpi = (i, nm, key, k) => { const cw2 = (c - .6) / 2, x0 = vx + .16 + i * (cw2 + .28), cx = x0 - .04 + .65, cy = y + .8 + .65, v = C[key], pv = Pv ? Pv[key] : null, ok = v != null && v >= k, hex = ok ? HX.navy : HX.peach;
      i && S.L(x0 - .14, y + BH + .14, x0 - .14, y + h - .14, HX.line, .75); S.T(nm, x0, y + .45, 1.2, .22, { b: 1 });
      v != null && S.R(x0 + cw2 - .9, y + .45, .9, .22, hex).T(ok ? 'On target' : 'Below target', x0 + cw2 - .9, y + .45, .9, .22, { sz: Z.small, b: 1, al: 'c', c: ok ? HX.white : HX.ink });
      dial(S, cx, cy, v == null ? null : Math.min(v / (2 * k), 1), hex); S.T(pc(v), cx - .5, cy - .2, 1, .32, { b: 1, al: 'c' }).T(`KPI ${k}%`, cx - .5, cy + .1, 1, .2, { c: HX.sub, al: 'c' });
      const tx = x0 + cw2 - .76; [['vs KPI', v == null ? null : v - k], ['vs ' + lp, v == null || pv == null ? null : v - pv]].forEach((r, j) => { const q = y + .86 + j * .5; S.T(r[0], tx, q, .76, .18, { c: HX.sub, sz: Z.small }).T(pp(r[1]) || '–', tx, q + .18, .8, .22); });
      const qx = x0, qy = y + 2.02, qh = .5, sv = D.ser.map(s => s[key]), mx = Math.max(k, ...sv.filter(q => q != null)) * 1.04, sl = cw2 / 7, bw = sl / 1.45;
      sv.forEach((q, j) => { if (q == null) return; const bh = Math.max(.01, qh * q / mx); S.R(qx + (7 - n + j) * sl + (sl - bw) / 2, qy + qh - bh, bw, bh, j === n - 1 ? hex : HX.dim); });
      S.L(qx, qy + qh * (1 - k / mx), qx + cw2, qy + qh * (1 - k / mx), HX.ink, 1, { dash: 1 });
      const cc = j => qx + sl * (j + .5); n > 1 && S.T(wl(D.ser[0].k), cc(7 - n) - .25, qy + qh + .04, .5, .18, { sz: Z.small, c: HX.sub, al: 'c' }); S.T(lw_, cc(6) - .25, qy + qh + .04, .5, .18, { sz: Z.small, c: HX.sub, al: 'c' }); };
    kpi(0, 'Average VTR', 'vtr', KPI.vtr); kpi(1, 'Instagram ER', 'er', KPI.er);
    /* Hasta tres campañas con su pieza testigo */
    const bw = (W - 2 * G) / 3; picks.forEach((cm, i) => camp(S, M + i * (bw + G), Y2, bw, H2, cm, ST));
    !picks.length && S.T('No campaign selected for this week.', M, Y2 + .3, W, .3, { c: HX.lilac, al: 'c' });
    return S; }
  /* Marco de un Galaxy: pantalla de esquinas redondeadas con la cámara al centro, arriba */
  function phone(S, x, y, w, h, o, ST) { const b = .035, th = thumb(o); S.R(x - b, y - b, w + 2 * b, h + 2 * b, HX.ink, { rr: 1, line: HX.lilac, lw: .75 }).R(x, y, w, h, HX.screen, { rr: 1 });
    { S.T(o && o.link ? [{ t: 'Open post', b: 1, link: o.link, c: HX.sky }, { t: '\npaste the\nscreenshot here', c: HX.cov }] : [{ t: 'Paste the\nscreenshot here', c: HX.cov }], x, y + .2, w, h - .3, { sz: 8, al: 'c', wrap: 1 }); } th && S.I(th, x, y, w, h, { ext: 1, cover: 1, rr: 1, alt: 'Top asset' });
    S.R(x + w / 2 - .028, y + .05, .056, .056, HX.ink, { el: 1 }); }
  /* Solo YouTube da una portada pública que Google Slides puede traer por su cuenta; lo demás lleva el espacio para pegar la captura */
  const thumb = o => { const m = o && o.link && o.link.match(/(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/|live\/)|youtu\.be\/)([\w-]{6,})/); return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : ''; };
  function camp(S, x, y, w, h, cm, ST) { card(S, cm.k, x, y, w, h, 1); const ih = h - BH, by = y + BH, pw = 2.06, px = x + w - pw, lw = w - pw - .32, st = 1.56 / 4, y0 = by + (ih - 1.56) / 2, o = cm.posts[Math.min(cm.posts.length - 1, (ST.top && ST.top[cm.k]) || 0)];
    [['Posts', en(cm.n)], ['Reach', u(cm.reach)], ['Interactions', u(cm.it)], ['VTR', pc(cm.vtr)]].forEach((r, i) => { const yy = y0 + i * st; S.T(r[0], x + .16, yy, 1.0, st, { c: HX.sub }).T(r[1], x + .16 + lw - .8, yy, .8, st, { b: 1, al: 'r' }); });
    S.R(px, by, pw - .01, ih - .01, HX.soft); const fh = ih - .32, fw = fh * .62; phone(S, px + .14, by + .16, fw, fh, o, ST); const X = px + .14 + fw + .14, W1 = px + pw - .08 - X;
    const st2 = (l, v, Y) => { rule(S, X, Y, W1, HX.navy); S.T(l, X, Y + .05, W1, .17, { sz: Z.small, c: HX.sub }).T(v, X, Y + .22, W1, .21, { b: 1, c: HX.navy }); };
    S.T('Top asset', X, by + .11, W1, .2, { b: 1 }).T(o.link ? { t: fmtOf(o), link: o.link, c: HX.sub } : fmtOf(o), X, by + .31, W1, .18, { sz: Z.small, c: HX.sub, clip: 1 }); const full = v => v >= 1e7 ? u(v) : en(v); st2('Reach', full(o.reach), by + .66); st2('Interactions', full(o.it ?? o.basic ?? 0), by + 1.18); }

  function followers(D, ST) { const S = page(HX.white), w = D.w, F = D.fol, lw_ = wl(w), lp = wl(w - 1), a = 7.55, b = W - a - G, h = BOT - TOP;
    frame(S, 0, 0, 0, '[SNS Summary] Followers', `Week ${abs(w).w}, ${period(w)}`, ST.say3, '% of target: net new followers since W1 vs the annual target. Expected pace: target / ' + (F ? F.nw : NWY) + ' per week. The total excludes the newsletter.', 3, 'Key points on followers (written by the team).');
    card(S, 'Followers by Platform', M, TOP, a, h); const bx = M + a + G, h1 = 1.04; card(S, 'Total Followers', bx, TOP, b, h1); const y2 = TOP + h1 + G, h2 = BOT - y2; card(S, 'Growth vs Annual Target', bx, y2, b, h2);
    if (!F) { S.T('The followers capture for this week is missing.', M + .16, TOP + BH + .2, a - .32, .3, { c: HX.lilac }); return S; }
    const cw = [1.85, .95, 1.0, .85, .8, .95, .83], cx = cw.map((_, i) => M + .16 + cw.slice(0, i).reduce((p, q) => p + q, 0)), y0 = TOP + BH + .09, main = F.rows.filter(r => !r.news), news = F.rows.filter(r => r.news), lines = [...main, { n: 'Total', v: F.tot, pv: F.ptot, since: F.since, tot: 1 }, ...news], rh = Math.min(.43, (h - BH - .09 - .32 - .06) / lines.length), col = v => v < 0 ? HX.down : v > 0 ? HX.up : HX.sub;
    ['Platform', lp, lw_, 'WoW', 'WoW %', 'Since W1', '% of target'].forEach((t, i) => S.T(t, cx[i], y0, cw[i], .32, { sz: Z.small, c: HX.sub, al: i ? 'r' : 'l' })); rule(S, cx[0], y0 + .32, a - .32);
    lines.forEach((r, i) => { const yy = y0 + .32 + i * rh, d = r.pv == null ? null : r.v - r.pv, p = d == null || !r.pv ? null : d / r.pv * 100, B = r.tot ? 1 : 0, c = (t, j, o) => S.T(t, cx[j], yy, cw[j], rh, { al: j ? 'r' : 'l', ...o });
      c(r.n, 0, { b: 1, clip: 1 }); c(r.pv == null ? '–' : en(r.pv), 1, { c: HX.sub, b: B }); c(en(r.v), 2, { b: 1 }); c(d == null ? '–' : sg(d), 3, { b: 1, c: d == null ? HX.sub : col(d) }); c(p == null ? '–' : (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p).toFixed(2) + '%', 4, { c: d == null ? HX.sub : col(d), b: B });
      c(r.news || r.since == null ? '–' : sg(r.since), 5, { c: HX.sub, b: B }); c(r.goal ? Math.round(r.since / r.goal * 100) + '%' : '–', 6, { b: r.goal ? 1 : 0, c: r.goal ? (r.since >= r.goal ? HX.navy : HX.down) : HX.sub });
      if (i < lines.length - 1) { const last = lines[i + 1].tot; S.L(cx[0], yy + rh, cx[0] + a - .32, yy + rh, last ? HX.navy : HX.line, last ? 1 : .75); } });
    /* Total */
    const dT = F.ptot == null ? null : F.tot - F.ptot; [['Total', [{ t: en(F.tot), b: 1 }]], ['vs ' + lp, dT == null ? [{ t: '–', c: HX.sub }] : [dl(dT > 0 ? 'up' : dT < 0 ? 'down' : 'flat', en(Math.abs(dT))), { t: '  ' + Math.abs(dT / F.ptot * 100).toFixed(2) + '%', c: col(dT) }]], ['Since W1', [{ t: sg(F.since), b: 1, c: col(F.since) }]]].forEach((q, i) => { const x = bx + .16 + [0, 1.32, 2.98][i]; i && S.L(x - .16, TOP + BH + .14, x - .16, TOP + h1 - .14, HX.line, .75); S.T(q[0], x, TOP + BH + .12, 1.4, .2, { sz: Z.small, c: HX.sub }).T(q[1], x, TOP + BH + .34, 1.6, .24); });
    /* Avance contra la meta anual */
    const g = F.rows.filter(r => r.goal && r.pace && r.pace.length), X = bx + .12, Y = y2 + BH + .15, cw3 = 3.08, ch = h2 - BH - .48;
    if (!g.length) { S.T(`Annual targets for ${abs(w).y} are not set yet.`, bx + .16, y2 + BH + .2, b - .32, .3, { c: HX.lilac }); return S; }
    const cols = [HX.navy, HX.sky2, HX.lilac, HX.peach, HX.sub], tcs = [HX.navy, HX.skyT, HX.lilT, 'B5544E', HX.sub], top = Math.max(1, ...g.map(r => r.pace[r.pace.length - 1].p), ...g.flatMap(r => r.pace.map(q => q.p))), ymax = Math.max(1.2, Math.ceil(top / .4 + .01) * .4), ymin = Math.min(0, Math.floor(Math.min(0, ...g.flatMap(r => r.pace.map(q => q.p))) / .4) * .4);
    S.C({ id: 'pace', x: X, y: Y, w: cw3, h: ch + .22, nw: F.nw, ymin, ymax, series: g.map((r, i) => ({ name: r.n, c: cols[i % cols.length], pts: r.pace })) });
    const ly = v => Y + ch * (.03 + .94 * (1 - (v - ymin) / (ymax - ymin))) - .1, lab = [...g.map((r, i) => ({ t: `${r.n} ${Math.round(r.since / r.goal * 100)}%`, v: r.pace[r.pace.length - 1].p, c: tcs[i % tcs.length], b: 1 })), { t: 'Expected pace', v: abs(w).w / F.nw, c: HX.sub, b: 0 }].map(l => ({ ...l, y: ly(l.v) })).sort((p, q) => p.y - q.y);
    for (let i = 1; i < lab.length; i++) lab[i].y = Math.max(lab[i].y, lab[i - 1].y + .22); for (let i = lab.length - 1, lim = Y + ch; i >= 0; i--) { lab[i].y = Math.min(lab[i].y, lim - .2); lim = lab[i].y; }
    lab.forEach(l => S.T(l.t, X + cw3 + .08, l.y, 1.32, .2, { b: l.b, c: l.c, clip: 1 })); return S; }


  /* ---------- Láminas extra a pedido: una frase dice de qué; nunca entran solas ---------- */
  const nrm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const DIM = { c: ['Campaign', () => DB.c, 'campaña'], sc: ['Subcampaign', () => DB.sc, 'subcampaña'], pr: ['Product', () => DB.pr, 'producto'], e: ['Stage', () => DB.e, 'etapa'], p: ['Platform', () => PL, 'red'], f: ['Format', () => FM, 'formato'] };
  function ask(q) { let t = ' ' + nrm(q) + ' '; const flt = {}, hits = [], cand = [];
    Object.keys(DIM).forEach(k => DIM[k][1]().forEach((n, i) => { const m = nrm(n); m.length >= 3 && m !== 'na' && cand.push({ k, i, n, m }); }));
    cand.sort((a, b) => b.m.length - a.m.length).forEach(c => { if (!t.includes(' ' + c.m + ' ')) return; t = t.replace(' ' + c.m + ' ', ' · '); (flt[c.k] ||= []).push(c.i); hits.push(c); });
    if (!hits.length) return null; const sp = (t.match(/ por (producto|subcampana|formato|etapa|plataforma|red|campana)/) || [])[1], split = sp ? { producto: 'pr', subcampana: 'sc', formato: 'f', etapa: 'e', plataforma: 'p', red: 'p', campana: 'c' }[sp] : flt.p ? 'f' : 'p';
    return { flt, hits, split, week: / (semana|semanal|week) /.test(t) && !/acumulad|cumulative/.test(t), paid: / organic/.test(t) ? 0 : / (pauta|pagad|paid)/.test(t) ? 1 : null }; }
  const askTxt = a => a.hits.map(h => `${DIM[h.k][2]} ${h.n}`).join(' + ') + (a.paid === 0 ? ' · orgánico' : a.paid === 1 ? ' · pauta' : '') + (a.week ? ' · solo la semana' : ' · acumulado') + ` · por ${DIM[a.split][2]}`;
  function extra(w, a, say, num) { const S = page(HX.white), hit = o => o.w <= w && Object.keys(a.flt).every(k => a.flt[k].includes(o[k])) && (a.paid == null || !!o.paid === !!a.paid), sel = P.filter(hit), w0 = sel.length ? Math.min(...sel.map(o => o.w)) : w;
    const cur = a.week ? sel.filter(o => o.w === w) : sel, prv = a.week ? sel.filter(o => o.w === w - 1) : sel.filter(o => o.w < w), A = { ...agg(cur), vtr: vtrW(cur) }, B = { ...agg(prv), vtr: vtrW(prv) }, lw_ = wl(w), lp = wl(w - 1), main = ['c', 'sc', 'pr', 'e', 'p', 'f'].find(k => a.flt[k]);
    frame(S, 0, 0, 0, `[${DIM[main][0]}] ${a.hits.filter(h => h.k === main).map(h => h.n).join(' + ')}${a.hits.some(h => h.k !== main) ? ' · ' + a.hits.filter(h => h.k !== main).map(h => h.n).join(', ') : ''}`, a.week ? `Week ${abs(w).w}, ${period(w)}` : `Cumulative, ${wl(w0)} – ${lw_}, ${abs(w).y}`, say, `Benchmark: ${YEAR} organic VTR by platform, W1 – ${lw_}. Interactions include views.${a.paid === 0 ? ' Organic only.' : a.paid === 1 ? ' Paid only.' : ''}`, num, 'Key points (written by the team).');
    if (!sel.length) { S.T('No posts match this request up to this week.', M, TOP + .3, W, .3, { c: HX.lilac, al: 'c' }); return S; }
    const cwd = (W - 2 * G) / 3, y = TOP, h = H1, st = .52, ab = (x, y_, f) => x === y_ ? { t: '0', c: HX.sub } : dl(x > y_ ? 'up' : 'down', f(Math.abs(x - y_)));
    /* Desempeño */
    card(S, a.week ? 'Performance' : 'Cumulative Performance', M, y, cwd, h); [[lw_, 1.55, .8, 'r'], ['vs ' + lp, 2.52, .9, 'l'], [lp, cwd - .96, .8, 'r']].forEach(q => S.T(q[0], M + q[1], y + .44, q[2], .2, { sz: Z.small, c: HX.sub, al: q[3] }));
    [['Posts', en(A.n), a.week ? wow(A.n, B.n) : ab(A.n, B.n, en), en(B.n)], ['Reach', u(A.reach), a.week ? wow(A.reach, B.reach) : ab(A.reach, B.reach, u), u(B.reach)], ['Interactions', u(A.it), a.week ? wow(A.it, B.it) : ab(A.it, B.it, u), u(B.it)], ['VTR', pc(A.vtr), A.vtr == null || B.vtr == null ? null : pp(A.vtr - B.vtr), pc(B.vtr)]].forEach((r, i) => { const yy = y + .68 + i * st; i && rule(S, M + .16, yy, cwd - .32); S.T(r[0], M + .16, yy, 1.3, st).T(r[1], M + 1.55, yy, .8, st, { b: 1, al: 'r' }); r[2] && B.n && S.T(r[2], M + 2.52, yy, 1.0, st); S.T(B.n ? r[3] : '–', M + cwd - .96, yy, .8, st, { c: HX.sub, al: 'r' }); });
    /* Alcance acumulado: lo previo contra lo que sumó cada semana */
    const bx = M + cwd + G, ks = []; for (let k = Math.max(w0, w - 5); k <= w; k++) ks.push(k); card(S, a.week ? 'Reach by Week' : 'Cumulative Reach', bx, y, cwd, h);
    const bars = ks.map(k => ({ k, add: sum(sel.filter(o => o.w === k), o => o.reach), pre: a.week ? 0 : sum(sel.filter(o => o.w < k), o => o.reach) })), mx = Math.max(1, ...bars.map(b => b.add + b.pre)), by0 = y + h - .5, mh = 1.3, sl = (cwd - .5) / Math.max(4, bars.length), bw = sl * .7;
    if (!a.week) { S.R(bx + cwd - 3.05, y + .5, .11, .11, HX.dim).T('Previous weeks', bx + cwd - 2.88, y + .44, 1.1, .22, { sz: Z.small, c: HX.sub }).R(bx + cwd - 1.62, y + .5, .11, .11, HX.navy).T('Added in the week', bx + cwd - 1.45, y + .44, 1.3, .22, { sz: Z.small, c: HX.sub }); }
    bars.forEach((b, i) => { const x = bx + .25 + i * sl + (sl - bw) / 2, hp = mh * b.pre / mx, ha = mh * b.add / mx; hp > 0 && S.R(x, by0 - hp, bw, hp, HX.dim); ha > 0 && S.R(x, by0 - hp - ha, bw, ha, HX.navy); !a.week && b.pre > 0 && ha > .24 && S.T('+' + u(b.add), x - .4, by0 - hp - ha, bw + .8, ha, { al: 'c', c: HX.white, b: 1 });
      S.T(u(b.add + b.pre), x - .3, by0 - hp - ha - .26, bw + .6, .24, { al: 'c', b: 1 }).T(wl(b.k), x - .2, by0 + .06, bw + .4, .2, { sz: Z.small, al: 'c', c: HX.sub }); }); S.L(bx + .2, by0, bx + cwd - .2, by0, HX.lilac, .75);
    /* VTR por red contra el promedio orgánico del año */
    const vx = bx + cwd + G; card(S, 'VTR vs Benchmark', vx, y, cwd, h); S.L(vx + cwd - 1.12, y + .47, vx + cwd - 1.12, y + .63, HX.ink, 2).T('Benchmark', vx + cwd - 1.02, y + .44, .9, .22, { sz: Z.small, c: HX.sub });
    const nets = PL.map((n, p) => { const l = cur.filter(o => o.p === p && isVidAll(o)), v = mean(l.map(o => o.vtr)), bn = mean(P.filter(o => o.p === p && o.w >= 1 && o.w <= w && !o.paid && isVidAll(o)).map(o => o.vtr)); return { n, v, bn, k: l.length }; }).filter(x => x.v != null).sort((p, q) => q.k - p.k).slice(0, 3), sc = Math.max(1, ...nets.flatMap(x => [x.v, x.bn || 0])) * 1.08, rw = cwd - .32;
    nets.forEach((x, i) => { const yy = y + .72 + i * .7; i && rule(S, vx + .16, yy - .06, rw); S.T(x.n, vx + .16, yy, 1.4, .24).T(pc(x.v), vx + 1.5, yy, .8, .24, { b: 1, al: 'r' }); x.bn != null && S.T([pp(x.v - x.bn), { t: '  vs ' + pc(x.bn), c: HX.sub }], vx + 2.5, yy, cwd - 2.6, .24);
      S.R(vx + .16, yy + .32, Math.max(.02, 2.0 * x.v / sc), .2, HX.navy); x.bn != null && S.L(vx + .16 + 2.0 * x.bn / sc, yy + .27, vx + .16 + 2.0 * x.bn / sc, yy + .57, HX.ink, 2); });
    !nets.length && S.T('No videos in this selection.', vx + .16, y + .8, rw, .3, { c: HX.lilac });
    /* Hasta tres cortes con su pieza testigo */
    const g = {}; cur.forEach(o => { const n = DIM[a.split][1]()[o[a.split]]; if (!n || n === 'NA') return; (g[n] ||= []).push(o); });
    Object.keys(g).map(k => { const l = g[k]; return { k, ...agg(l), vtr: vtrW(l), posts: [...l].sort((p, q) => ((q.it ?? q.basic ?? 0) - (p.it ?? p.basic ?? 0)) || (q.reach - p.reach)) }; }).sort((p, q) => q.reach - p.reach).slice(0, 3).forEach((cm, i) => camp(S, M + i * (cwd + G), Y2, cwd, H2, cm, { top: {} }));
    return S; }
  const picksOf = (D, ST) => (ST.camps ? ST.camps.map(k => D.cams.find(c => c.k === k)).filter(Boolean) : D.cams.slice(0, 3)).slice(0, 3);
  const scene = (D, ST) => [['Cover', cover(D, ST)], ['Week', week(D, ST, picksOf(D, ST))], ['Followers', followers(D, ST)], ...(ST.extra || []).map((x, i) => { const a = ask(x.q); return a ? ['Extra: ' + x.q, extra(D.w, a, x.say || ['', ''], 4 + i)] : null; }).filter(Boolean)].map(x => ({ name: x[0], ...x[1] }));

  /* ---------- Vista previa: las mismas piezas, en HTML ---------- */
  const IMG = f => new URL('img/' + f, document.baseURI).href;
  const e_ = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const box = e => `left:${(e.x * 96).toFixed(2)}px;top:${(e.y * 96).toFixed(2)}px;width:${(e.w * 96).toFixed(2)}px;height:${(e.h * 96).toFixed(2)}px;`;
  const rr = e => e.el ? 'border-radius:50%;' : e.rr ? `border-radius:${(Math.min(e.w, e.h) * 96 * .12).toFixed(1)}px;` : '';
  const logScale = vals => { const v = vals.filter(q => q > 0); if (!v.length) return [0, 1]; let lo = Math.log10(Math.min(...v)), hi = Math.log10(Math.max(...v)); const pad = Math.max(.25, (hi - lo) * .18); return [lo - pad, hi + pad]; };
  function chart(e) { const w = e.w * 96, h = e.h * 96; let s = '';
    if (e.id === 'ri') { const [lo, hi] = logScale(e.series.flatMap(q => q.v)), n = e.labels.length, X = i => (i + .5) * w / n, Y = v => h * (.06 + .88 * (1 - (Math.log10(v) - lo) / (hi - lo)));
      e.series.forEach(q => { const p = q.v.map((v, i) => v > 0 ? [X(i), Y(v)] : null).filter(Boolean); s += `<polyline fill="none" stroke="#${q.c}" stroke-width="3.3" stroke-linejoin="round" points="${p.map(a => a.map(z => z.toFixed(1)).join(',')).join(' ')}"/>` + p.map(a => `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="4.7" fill="#${q.c}"/>`).join(''); }); }
    else { const ax = .15 * w, pw = .84 * w, ph = h - .22 * 96, X = k => ax + pw * (k - .5) / e.nw, Y = v => ph * (.03 + .94 * (1 - (v - e.ymin) / (e.ymax - e.ymin)));
      for (let v = e.ymin; v <= e.ymax + 1e-9; v += .4) s += `<line x1="${ax}" x2="${ax + pw}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#${HX.line}"/><text x="${ax - 8}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-size="12" fill="#${HX.sub}">${Math.round(v * 100)}%</text>`;
      s += `<line x1="${X(1).toFixed(1)}" y1="${Y(1 / e.nw).toFixed(1)}" x2="${X(e.nw).toFixed(1)}" y2="${Y(1).toFixed(1)}" stroke="#${HX.pace}" stroke-width="2" stroke-dasharray="7 6"/>`;
      e.series.forEach(q => { s += `<polyline fill="none" stroke="#${q.c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${q.pts.map(p => X(p.w).toFixed(1) + ',' + Y(p.p).toFixed(1)).join(' ')}"/>`; if (q.pts.length === 1) s += `<circle cx="${X(q.pts[0].w).toFixed(1)}" cy="${Y(q.pts[0].p).toFixed(1)}" r="4" fill="#${q.c}"/>`; });
      [1, Math.round(e.nw / 4), Math.round(e.nw / 2), Math.round(e.nw * 3 / 4), e.nw].forEach(k => s += `<text x="${X(k).toFixed(1)}" y="${(ph + 16).toFixed(1)}" text-anchor="middle" font-size="12" fill="#${HX.sub}">W${k}</text>`); }
    return `<svg style="${box(e)}" viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" font-family="Montserrat">${s}</svg>`; }
  function html(sl) { let out = '', ln = []; const flush = () => { if (ln.length) { out += `<svg class="wkl" viewBox="0 0 ${PW} ${PH}">${ln.join('')}</svg>`; ln = []; } };
    for (const e of sl.els) {
      if (e.k === 'l') { const sw = e.lw / 72; ln.push(`<line x1="${e.x1.toFixed(4)}" y1="${e.y1.toFixed(4)}" x2="${e.x2.toFixed(4)}" y2="${e.y2.toFixed(4)}" stroke="#${e.c}" stroke-width="${sw.toFixed(4)}"${e.dash ? ` stroke-dasharray="${(sw * 4).toFixed(3)} ${(sw * 3).toFixed(3)}"` : ''}/>`); continue; } flush();
      if (e.k === 'r') out += `<i style="${box(e)}background:#${e.fill};${e.line ? `box-shadow:inset 0 0 0 ${Math.max(.6, e.lw * 1.333).toFixed(2)}px #${e.line};` : ''}${rr(e)}"></i>`;
      else if (e.k === 't') out += `<div class="wkt${e.f ? ' hd' : ''}${e.wrap || e.t.some(r => r.t.includes('\n')) ? ' wr' : ''}${e.clip ? ' cl' : ''}" ${e.role ? `data-role="${e.role}" ` : ''}style="${box(e)}font-size:${((e.sz || Z.body) * 96 / 72).toFixed(2)}px;color:#${e.c || HX.ink};${e.b ? 'font-weight:600;' : ''}justify-content:${e.al === 'r' ? 'flex-end' : e.al === 'c' ? 'center' : 'flex-start'};text-align:${e.al === 'r' ? 'right' : e.al === 'c' ? 'center' : 'left'};align-items:${e.va === 't' ? 'flex-start' : 'center'};${e.lh ? `line-height:${e.lh};` : ''}"><span>${e.t.map(r => { const st = (r.b ? 'font-weight:600;' : '') + (r.c ? `color:#${r.c};` : ''), tx = e_(r.t); return r.link ? `<a href="${e_(r.link)}" target="_blank" rel="noopener" style="${st}">${tx}</a>` : st ? `<b style="font-weight:inherit;${st}">${tx}</b>` : tx; }).join('')}</span></div>`;
      else if (e.k === 'i') out += `<img alt="${e_(e.alt || '')}" src="${e.ext ? e_(e.src) : IMG(e.src)}" style="${box(e)}object-fit:${e.cover ? 'cover' : 'contain'};${rr(e)}" ${e.ext ? 'referrerpolicy="no-referrer" onerror="this.remove()"' : ''}>`;
      else if (e.k === 'c') out += chart(e); }
    flush(); return `<div class="wkC" style="background:#${sl.bg}">${out}</div>`; }

  /* ---------- Google Slides: las mismas piezas, como solicitudes de su API ---------- */
  const EMU = v => Math.round(v * 914400), rgb = hx => ({ red: parseInt(hx.slice(0, 2), 16) / 255, green: parseInt(hx.slice(2, 4), 16) / 255, blue: parseInt(hx.slice(4, 6), 16) / 255 }), solid = hx => ({ solidFill: { color: { rgbColor: rgb(hx) } } });
  const place = (pg, x, y, w, h, sx, sy) => ({ pageObjectId: pg, size: { width: { magnitude: EMU(w), unit: 'EMU' }, height: { magnitude: EMU(h), unit: 'EMU' } }, transform: { scaleX: sx || 1, scaleY: sy || 1, translateX: EMU(x), translateY: EMU(y), unit: 'EMU' } });
  /* Las cajas de texto de Slides traen un margen interno fijo (0.1 a los lados, 0.05 arriba y abajo): la caja se agranda eso mismo para que el texto caiga donde debe */
  const IX = .1, IY = .05;
  function requests(sl, pg, charts, imgOk) { const rq = []; let n = 0; const id = () => `${pg}_${++n}`;
    rq.push({ updatePageProperties: { objectId: pg, pageProperties: { pageBackgroundFill: solid(sl.bg) }, fields: 'pageBackgroundFill.solidFill.color' } });
    for (const e of sl.els) { const o = id(); if (e.pv) continue;
      if (e.k === 'r') { rq.push({ createShape: { objectId: o, shapeType: e.el ? 'ELLIPSE' : e.rr ? 'ROUND_RECTANGLE' : 'RECTANGLE', elementProperties: place(pg, e.x, e.y, e.w, e.h) } }, { updateShapeProperties: { objectId: o, shapeProperties: { shapeBackgroundFill: solid(e.fill), outline: e.line ? { outlineFill: solid(e.line), weight: { magnitude: e.lw, unit: 'PT' } } : { propertyState: 'NOT_RENDERED' } }, fields: e.line ? 'shapeBackgroundFill.solidFill.color,outline.outlineFill.solidFill.color,outline.weight' : 'shapeBackgroundFill.solidFill.color,outline.propertyState' } }); }
      else if (e.k === 'l') { const dx = e.x2 - e.x1, dy = e.y2 - e.y1; rq.push({ createLine: { objectId: o, lineCategory: 'STRAIGHT', elementProperties: place(pg, e.x1, e.y1, Math.abs(dx), Math.abs(dy), dx < 0 ? -1 : 1, dy < 0 ? -1 : 1) } }, { updateLineProperties: { objectId: o, lineProperties: { lineFill: solid(e.c), weight: { magnitude: +e.lw.toFixed(2), unit: 'PT' }, dashStyle: e.dash ? 'DASH' : 'SOLID' }, fields: 'lineFill.solidFill.color,weight,dashStyle' } }); }
      else if (e.k === 't') { const txt = e.t.map(r => r.t).join(''); if (!txt) continue;
        rq.push({ createShape: { objectId: o, shapeType: 'TEXT_BOX', elementProperties: place(pg, e.x - IX, e.y - IY, e.w + 2 * IX, e.h + 2 * IY) } }, { insertText: { objectId: o, text: txt } },
          { updateTextStyle: { objectId: o, textRange: { type: 'ALL' }, style: { fontFamily: e.f ? 'Poppins' : 'Montserrat', fontSize: { magnitude: e.sz || Z.body, unit: 'PT' }, bold: !!e.b, foregroundColor: { opaqueColor: { rgbColor: rgb(e.c || HX.ink) } } }, fields: 'fontFamily,fontSize,bold,foregroundColor' } });
        let at = 0; e.t.forEach(r => { const a = at, b = at += r.t.length; if (b === a || !(r.b && !e.b || r.c || r.link)) return; const st = {}, f = []; if (r.b && !e.b) { st.bold = true; f.push('bold'); } if (r.link) { st.link = { url: r.link }; f.push('link'); } if (r.c) { st.foregroundColor = { opaqueColor: { rgbColor: rgb(r.c) } }; f.push('foregroundColor'); }
          rq.push({ updateTextStyle: { objectId: o, textRange: { type: 'FIXED_RANGE', startIndex: a, endIndex: b }, style: st, fields: f.join(',') } }); });
        rq.push({ updateParagraphStyle: { objectId: o, textRange: { type: 'ALL' }, style: { alignment: e.al === 'r' ? 'END' : e.al === 'c' ? 'CENTER' : 'START', lineSpacing: (e.lh || 1) * 100, spaceBelow: { magnitude: e.sp || 0, unit: 'PT' } }, fields: 'alignment,lineSpacing,spaceBelow' } }, { updateShapeProperties: { objectId: o, shapeProperties: { contentAlignment: e.va === 't' ? 'TOP' : 'MIDDLE' }, fields: 'contentAlignment' } }); }
      else if (e.k === 'i') { if (!e.ext && !imgOk) continue; rq.push({ createImage: { objectId: o, url: e.ext ? e.src : IMG(e.src), elementProperties: place(pg, e.x, e.y, e.w, e.h) } }); }
      else if (e.k === 'c' && charts && charts[e.id]) { /* La gráfica ligada trae su propio margen: se coloca de modo que sus puntos caigan en las columnas de cifras, y se tapa la escala de la izquierda (va en logaritmo, no dice nada) */
        const ri = e.id === 'ri', wc = ri ? e.w / .941 : e.w, x = ri ? e.x - .042 * wc : e.x, y = ri ? e.y - .04 : e.y, hh = ri ? e.h + .26 : e.h;
        rq.push({ createSheetsChart: { objectId: o, spreadsheetId: charts.id, chartId: charts[e.id], linkingMode: 'LINKED', elementProperties: place(pg, x, y, wc, hh) } });
        if (ri) { const c = id(); rq.push({ createShape: { objectId: c, shapeType: 'RECTANGLE', elementProperties: place(pg, x - .01, y, .042 * wc + .03, hh - .2) } }, { updateShapeProperties: { objectId: c, shapeProperties: { shapeBackgroundFill: solid(HX.white), outline: { propertyState: 'NOT_RENDERED' } }, fields: 'shapeBackgroundFill.solidFill.color,outline.propertyState' } }); } } }
    return rq; }

  /* La hoja de respaldo: el corte de la semana (lo que se envió) y los datos de las dos gráficas ligadas */
  function backing(D, title) { const cell = v => v == null || v === '' ? {} : typeof v === 'number' ? { userEnteredValue: { numberValue: v } } : String(v)[0] === '=' ? { userEnteredValue: { formulaValue: v } } : { userEnteredValue: { stringValue: String(v) } }, grid = rows => [{ startRow: 0, startColumn: 0, rowData: rows.map(r => ({ values: r.map(cell) })) }];
    const n = D.ser.length, rnd = v => v == null ? '' : +v.toFixed(4), cut = [['Week', 'Posts', 'Reach', 'Interactions', 'VTR %', 'Instagram ER %', 'Followers'], ...D.ser.map((s, i) => [wkey(s.k), s.n, s.reach, s.it, rnd(s.vtr), rnd(s.er), i === n - 1 && D.fol ? D.fol.tot : ''])];
    const ch = [['Week', 'Interactions', 'Reach', 'Interactions (log)', 'Reach (log)'], ...D.ser.map((s, i) => [wl(s.k), s.it, s.reach, `=IF(B${i + 2}>0,LOG10(B${i + 2}),"")`, `=IF(C${i + 2}>0,LOG10(C${i + 2}),"")`])];
    const g = D.fol ? D.fol.rows.filter(r => r.goal && r.pace && r.pace.length) : [], nw = D.fol ? D.fol.nw : 0, pace = g.length ? [['Week', ...g.map(r => r.n), 'Expected pace'], ...Array.from({ length: nw }, (_, i) => ['W' + (i + 1), ...g.map(r => { const p = r.pace.find(q => q.w === i + 1); return p ? +p.p.toFixed(4) : ''; }), +((i + 1) / nw).toFixed(4)])] : [['Week']];
    const fl = D.fol ? [['Account', wl(D.w - 1), wl(D.w), 'Since W1', 'Annual target'], ...D.fol.rows.map(r => [r.n, r.pv == null ? '' : r.pv, r.v, r.since, r.goal || ''])] : [['Account']];
    const [lo, hi] = logScale(D.ser.flatMap(s => [s.it, s.reach])), src = (sh, r0, r1, c) => ({ sourceRange: { sources: [{ sheetId: sh, startRowIndex: r0, endRowIndex: r1, startColumnIndex: c, endColumnIndex: c + 1 }] } }), col = hx => ({ rgbColor: rgb(hx) });
    const ri = { spec: { fontName: 'Montserrat', backgroundColorStyle: col(HX.white), hiddenDimensionStrategy: 'SHOW_ALL', basicChart: { chartType: 'LINE', legendPosition: 'NO_LEGEND', headerCount: 1, axis: [{ position: 'BOTTOM_AXIS' }, { position: 'LEFT_AXIS', viewWindowOptions: { viewWindowMode: 'EXPLICIT', viewWindowMin: +lo.toFixed(3), viewWindowMax: +hi.toFixed(3) } }], domains: [{ domain: src(2, 0, n + 1, 0) }],
      series: [[4, HX.navy], [3, HX.sky2]].map(q => ({ series: src(2, 0, n + 1, q[0]), targetAxis: 'LEFT_AXIS', colorStyle: col(q[1]), lineStyle: { width: 3 }, pointStyle: { size: 7, shape: 'CIRCLE' } })) } }, position: { overlayPosition: { anchorCell: { sheetId: 2, rowIndex: 10, columnIndex: 0 }, widthPixels: 760, heightPixels: 200 } } };
    const cols = [HX.navy, HX.sky2, HX.lilac, HX.peach, HX.sub], pc_ = g.length ? { spec: { fontName: 'Montserrat', backgroundColorStyle: col(HX.white), basicChart: { chartType: 'LINE', legendPosition: 'NO_LEGEND', headerCount: 1, axis: [{ position: 'BOTTOM_AXIS' }, { position: 'LEFT_AXIS', viewWindowOptions: { viewWindowMode: 'EXPLICIT', viewWindowMin: 0 } }], domains: [{ domain: src(3, 0, nw + 1, 0) }],
      series: [...g.map((r, i) => ({ series: src(3, 0, nw + 1, i + 1), targetAxis: 'LEFT_AXIS', colorStyle: col(cols[i % cols.length]), lineStyle: { width: 3 } })), { series: src(3, 0, nw + 1, g.length + 1), targetAxis: 'LEFT_AXIS', colorStyle: col(HX.pace), lineStyle: { width: 2, type: 'MEDIUM_DASHED' } }] } }, position: { overlayPosition: { anchorCell: { sheetId: 3, rowIndex: 1, columnIndex: g.length + 3 }, widthPixels: 520, heightPixels: 420 } } } : null;
    const sh = (id, t, rows, o) => ({ properties: { sheetId: id, title: t, gridProperties: { rowCount: Math.max(60, rows.length + 30), columnCount: 14, frozenRowCount: 1 }, ...o }, data: grid(rows) });
    return { body: { properties: { title, locale: 'en_US' }, sheets: [sh(1, 'Corte', cut), sh(2, 'Reach & Interactions', ch), sh(3, 'Followers pace', pace), sh(4, 'Followers', fl)] }, charts: [{ addChart: { chart: { chartId: 101, ...ri } } }, ...(pc_ ? [{ repeatCell: { range: { sheetId: 3, startRowIndex: 1, startColumnIndex: 1, endColumnIndex: g.length + 2 }, cell: { userEnteredFormat: { numberFormat: { type: 'PERCENT', pattern: '0%' } } }, fields: 'userEnteredFormat.numberFormat' } }, { addChart: { chart: { chartId: 102, ...pc_ } } }] : [])], ids: { ri: 101, pace: pc_ ? 102 : 0 } }; }

  /* Llamadas a Google con el permiso que la persona da al oprimir el botón: solo alcanza los archivos que crea este tablero */
  async function api(tk, url, body) { const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({}));
    if (!r.ok) { const m = (j.error && j.error.message) || 'Google contestó ' + r.status, off = r.status === 403 && /has not been used|is disabled|SERVICE_DISABLED/i.test(JSON.stringify(j)); throw Object.assign(new Error(m), { off, svc: /slides/.test(url) ? 'Google Slides' : 'Google Sheets', status: r.status }); } return j; }
  async function create(D, ST, say) { const a = abs(D.w), name = `SNS Weekly Report ${a.y} W${String(a.w).padStart(2, '0')}`;
    say('Pidiendo permiso a Google…'); const tk = await window.smxGrant(SLIDES_SCOPE);
    say('Creando la hoja de respaldo…'); const bk = backing(D, name + ' · data'), sh = await api(tk, 'https://sheets.googleapis.com/v4/spreadsheets', bk.body); await api(tk, `https://sheets.googleapis.com/v4/spreadsheets/${sh.spreadsheetId}:batchUpdate`, { requests: bk.charts });
    say('Creando la presentación…'); const pr = await api(tk, 'https://slides.googleapis.com/v1/presentations', { title: name, pageSize: { width: { magnitude: EMU(PW), unit: 'EMU' }, height: { magnitude: EMU(PH), unit: 'EMU' } } }), pid = pr.presentationId, first = (pr.slides || []).map(s => s.objectId), sc = scene(D, ST), imgOk = /^https:/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname);
    const up = rq => api(tk, `https://slides.googleapis.com/v1/presentations/${pid}:batchUpdate`, { requests: rq });
    await up([...sc.map((s, i) => ({ createSlide: { objectId: 'wk_s' + (i + 1), insertionIndex: i, slideLayoutReference: { predefinedLayout: 'BLANK' } } })), ...first.map(o => ({ deleteObject: { objectId: o } }))]);
    for (let i = 0; i < sc.length; i++) { say(`Armando la lámina ${i + 1} de ${sc.length}…`); const rq = requests(sc[i], 'wk_s' + (i + 1), { id: sh.spreadsheetId, ...bk.ids }, imgOk);
      try { await up(rq); } catch (e) { /* una imagen que Google no pudo traer no debe tirar la lámina: se arma sin imágenes */ if (e.off || !rq.some(q => q.createImage)) throw e; await up(rq.filter(q => !q.createImage)); } }
    cutSave(D, sh.spreadsheetId); return { slides: `https://docs.google.com/presentation/d/${pid}/edit`, sheet: `https://docs.google.com/spreadsheets/d/${sh.spreadsheetId}/edit`, name }; }

  /* ---------- El corte del martes: se recuerda en este navegador dónde quedó, y se puede pegar la liga de la hoja de la semana anterior ---------- */
  const CUTS = 'smx-weekly-cortes', lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const cutSave = (D, id) => { const m = lsGet(CUTS, {}); m[wkey(D.w)] = id; lsSet(CUTS, m); };
  const sheetId = s => (String(s || '').match(/\/d\/([\w-]{20,})/) || String(s || '').match(/^([\w-]{30,})$/) || [])[1] || '';
  async function cutRead(id) { let tk = ''; try { tk = JSON.parse(sessionStorage.getItem('smx-auth')).token; } catch (e) {} if (!tk || !id) return null;
    const r = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${id}/values/${encodeURIComponent('Corte!A1:G40')}?valueRenderOption=UNFORMATTED_VALUE`, { headers: { Authorization: 'Bearer ' + tk } }); if (!r.ok) throw new Error(r.status === 404 || r.status === 403 ? 'No se pudo abrir esa hoja con tu cuenta.' : 'No se pudo leer el corte (' + r.status + ').');
    const v = (await r.json()).values || [], out = {}, num = x => typeof x === 'number' ? x : null; v.slice(1).forEach(x => { if (/^\d{4}-\d{1,2}$/.test(x[0] || '')) out[x[0]] = { n: num(x[1]) || 0, reach: num(x[2]) || 0, it: num(x[3]) || 0, vtr: num(x[4]), er: num(x[5]) }; }); return Object.keys(out).length ? out : null; }

  /* ---------- La pantalla ---------- */
  const CSS = `.wkB{display:grid;grid-template-columns:340px minmax(0,1fr);gap:26px;align-items:start;font-family:var(--body)}.wkS{display:flex;flex-direction:column;gap:20px;position:sticky;top:84px;max-height:calc(100vh - 100px);overflow:auto;padding:2px 6px 2px 2px}.wkP{display:flex;flex-direction:column;gap:20px;min-width:0}
.wkS h3{font:600 13px var(--display);margin:0 0 8px;display:flex;justify-content:space-between;align-items:baseline;gap:8px}.wkS h3 small{font:500 11.5px var(--body);color:var(--ink3)}.wkS p{font-size:12px;line-height:1.5;color:var(--ink3);margin:0 0 8px}
.wkK{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px}.wkK li{display:grid;grid-template-columns:18px 1fr;gap:8px;font-size:12.5px;line-height:1.4}.wkK li i{width:16px;height:16px;border-radius:50%;margin-top:1px;display:grid;place-items:center;font:600 10px var(--body);font-style:normal}.wkK .k1 i{background:var(--accent-soft);color:var(--accent)}.wkK .k2 i{background:var(--warn-soft);color:var(--warn)}.wkK .k0 i{background:var(--warn);color:var(--card)}.wkK small{display:block;color:var(--ink3);font-size:11.5px}
.wkQ{display:flex;flex-direction:column;gap:6px}.wkQ label{display:grid;grid-template-columns:18px 1fr auto;gap:8px;align-items:center;font-size:12.5px;padding:7px 9px;border-radius:10px;box-shadow:inset 0 0 0 1px var(--line);cursor:pointer}.wkQ label.on{background:var(--accent-soft);box-shadow:inset 0 0 0 1px var(--accent)}.wkQ label span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.wkQ label em{font-style:normal;color:var(--ink3);font-size:11.5px}.wkQ input{accent-color:var(--accent);margin:0}
.wkA{display:grid;grid-template-columns:1fr auto;gap:6px;align-items:center;margin:-2px 0 4px 26px;font-size:11.5px;color:var(--ink3)}.wkA select{font:500 11.5px var(--body);color:var(--ink);background:var(--card);border:0;box-shadow:inset 0 0 0 1px var(--line);border-radius:8px;padding:5px 6px;max-width:100%;min-width:0}.wkA a{color:var(--accent);white-space:nowrap}
.wkS textarea,.wkS input[type=date],.wkS input[type=url]{width:100%;font:500 12.5px/1.45 var(--body);color:var(--ink);background:var(--card);border:0;box-shadow:inset 0 0 0 1px var(--line);border-radius:10px;padding:9px 10px;resize:vertical}.wkS textarea:focus,.wkS input:focus,.wkA select:focus{outline:2px solid var(--accent);outline-offset:1px}.wkS textarea+textarea{margin-top:6px}
.wkF{width:100%;aspect-ratio:16/9;position:relative;border-radius:10px;overflow:hidden;box-shadow:0 0 0 1px var(--line),var(--shadow);flex:none;background:#fff}.wkF>b{position:absolute;left:0;top:0;z-index:2;font:600 10.5px var(--body);color:#fff;background:rgba(23,22,63,.72);padding:3px 8px;border-radius:0 0 8px 0}
.wkC{position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:0 0;transform:scale(var(--z,1));font-family:"Montserrat",sans-serif;line-height:1.22}.wkC>*{position:absolute}.wkC .wkl{left:0;top:0;width:1280px;height:720px;pointer-events:none}.wkC img{display:block}
.wkt{display:flex;white-space:nowrap}.wkt.hd{font-family:"Poppins",sans-serif}.wkt.wr{white-space:pre-wrap}.wkt.cl{overflow:hidden}.wkt.cl span{overflow:hidden;text-overflow:ellipsis}.wkt a{color:inherit;text-decoration:underline}
.wkE{display:grid;grid-template-columns:1fr auto;gap:8px}.wkS input[type=text]{width:100%;font:500 12.5px var(--body);color:var(--ink);background:var(--card);border:0;box-shadow:inset 0 0 0 1px var(--line);border-radius:10px;padding:9px 10px}.wkX{margin-top:10px;padding:10px;border-radius:10px;box-shadow:inset 0 0 0 1px var(--line)}.wkX>div{display:flex;justify-content:space-between;gap:8px;font-size:12.5px}.wkX small{display:block;font-size:11.5px;color:var(--ink3);margin:2px 0 8px}.wkO{display:flex;flex-wrap:wrap;gap:6px}
.wkR{font-size:12.5px;line-height:1.5;padding:10px 12px;border-radius:10px;background:var(--accent-soft);display:none}.wkR.on{display:block}.wkR.bad{background:var(--warn-soft);color:var(--warn)}.wkR a{color:var(--accent);font-weight:600;display:inline-block;margin:4px 12px 0 0}
@media(max-width:1100px){.wkB{grid-template-columns:1fr}.wkS{position:static;max-height:none;overflow:visible}}`;
  let el = null, ro = null, F = null, Ferr = '', cut = null, wNow = null, busy = false;
  const stKey = k => 'smx-weekly-' + wkey(k), STS = {}, stOf = k => STS[stKey(k)] || (STS[stKey(k)] = { say2: ['', ''], say3: ['', ''], camps: null, top: {}, extra: [], sent: sentDef(k), ...lsGet(stKey(k), {}) }); /* un solo objeto por semana: lo comparten la vista previa y los controles */
  /* Se monta dentro de la sección Reporte semanal y sigue a la semana elegida ahí */
  window.wkMount = (host, w0) => { if (!document.getElementById('wkCss')) { const s = document.createElement('style'); s.id = 'wkCss'; s.textContent = CSS; document.head.appendChild(s); }
    const w = Math.max(MINW, Math.min(LAST, w0 || LAST)), fresh = el !== host || !host.querySelector('.wkB') || w !== wNow; el = host; wNow = w;
    if (fresh) { host.innerHTML = '<div class="wkB"><aside class="wkS" id="wkS"></aside><div class="wkP" id="wkP"></div></div>'; ro && ro.disconnect(); ro = new ResizeObserver(fit); ro.observe(host.querySelector('#wkP')); window.smxGis && window.smxGis().catch(() => {}); }
    if (!F && !Ferr && window.smxFollowers) window.smxFollowers().then(f => { F = f; el && el.isConnected && draw(); }).catch(e => { Ferr = e.message || 'Error de lectura'; el && el.isConnected && draw(); });
    fresh ? load() : draw(); };
  /* Al cambiar de semana se busca el corte guardado de la anterior */
  function load() { cut = null; draw(1); const k = wNow, id = lsGet(CUTS, {})[wkey(k - 1)] || lsGet(stKey(k), {}).prev; id && cutRead(id).then(c => { if (el && el.isConnected && wNow === k && c) { cut = c; draw(); } }).catch(() => {}); }
  const fit = () => el && el.querySelectorAll('.wkF').forEach(f => f.style.setProperty('--z', (f.clientWidth / 1280).toFixed(4)));
  function draw(full) { const w = wNow, ST = stOf(w), D = build(w, F, cut), a = abs(w), save = () => lsSet(stKey(w), ST), $w = s => el.querySelector(s);
    const paint = () => { const sc = scene(D, ST); $w('#wkP').innerHTML = sc.map((s, i) => `<div class="wkF"><b>${i + 1} · ${s.name}</b>${html(s)}</div>`).join(''); fit(); };
    const picks = picksOf(D, ST).map(c => c.k), ck = checks(D, F, Ferr), bad = ck.filter(c => c.ok !== 1).length, keep = document.activeElement && document.activeElement.id;
    if (full || !keep || !/^wk(T|D|L)/.test(keep)) { const typed = full ? '' : ($w('#wkLq') || {}).value || ''; $w('#wkS').innerHTML = `<div class="wkR" id="wkR" role="status"></div>
      <section><h3>Revisión de la data <small>${bad ? bad + (bad === 1 ? ' punto por revisar' : ' puntos por revisar') : 'todo listo'}</small></h3><ul class="wkK">${ck.map(c => `<li class="k${c.ok}"><i>${c.ok === 1 ? '✓' : '!'}</i><div>${e_(c.t)}${c.d ? `<small>${e_(c.d)}</small>` : ''}</div></li>`).join('')}</ul></section>
      <section><h3>Campañas a destacar <small>hasta 3</small></h3><p>Salen sugeridas las de mayor alcance de la semana. Cambia la selección o la pieza testigo.</p><div class="wkQ">${D.cams.length ? D.cams.map(c => { const on = picks.includes(c.k), ti = Math.min(c.posts.length - 1, ST.top[c.k] || 0), o = c.posts[ti]; return `<label class="${on ? 'on' : ''}"><input type="checkbox" data-c="${e_(c.k)}"${on ? ' checked' : ''}><span>${e_(c.k)}</span><em>${u(c.reach)} · ${c.n} pub.</em></label>${on ? `<div class="wkA"><select data-t="${e_(c.k)}" aria-label="Pieza testigo de ${e_(c.k)}">${c.posts.slice(0, 12).map((p, i) => `<option value="${i}"${i === ti ? ' selected' : ''}>${e_(fmtOf(p))} · ${u(p.it ?? p.basic ?? 0)} int. · ${u(p.reach)} alc.</option>`).join('')}</select>${o.link ? `<a href="${e_(o.link)}" target="_blank" rel="noopener">Abrir</a>` : '<span>sin link</span>'}</div>` : ''}`; }).join('') : '<p>La semana no tiene publicaciones con campaña.</p>'}</div></section>
      <section><h3>Puntos clave <small>los escribe el equipo</small></h3><p>En inglés, una idea por renglón. Lo que vaya entre **dos asteriscos** sale en negritas.</p><textarea id="wkT0" rows="2" placeholder="Week: first key point" spellcheck="true" lang="en"></textarea><textarea id="wkT1" rows="2" placeholder="Week: second key point" lang="en"></textarea><textarea id="wkT2" rows="2" placeholder="Followers: first key point" lang="en" style="margin-top:12px"></textarea><textarea id="wkT3" rows="2" placeholder="Followers: second key point" lang="en"></textarea></section>
      <section><h3>Láminas extra <small>solo si las piden</small></h3><p>Escribe de qué la quieres: una campaña, producto, subcampaña, etapa o red, tal como están en la base. Sale acumulada y por red; cámbialo con «solo la semana», «orgánico» o «por producto».</p><div class="wkE"><input type="url" id="wkLq" placeholder="Ej. Always On por producto" aria-label="Pedir una lámina extra"><button class="btn ghost" id="wkEa">Agregar</button></div>
      ${ST.extra.map((x, i) => { const a = ask(x.q); return `<div class="wkX"><div><b>${e_(x.q)}</b><button class="lnk" data-x="${i}">Quitar</button></div><small>${a ? e_(askTxt(a)) : 'Ya no coincide con nada de la base.'}</small><textarea id="wkTx${i}_0" rows="2" placeholder="First key point" lang="en"></textarea><textarea id="wkTx${i}_1" rows="2" placeholder="Second key point" lang="en"></textarea></div>`; }).join('')}
      ${(() => { const old = (lsGet(stKey(w - 1), {}).extra || []).filter(x => !ST.extra.some(y => nrm(y.q) === nrm(x.q)) && ask(x.q)); return old.length ? `<p style="margin-top:10px">La semana pasada llevó:</p><div class="wkO">${old.map(x => `<button class="klk" data-o="${e_(x.q)}">+ ${e_(x.q)}</button>`).join('')}</div>` : ''; })()}</section>
      <section><h3>Fecha de envío</h3><input type="date" id="wkD" aria-label="Fecha de envío"></section>
      <section><h3>Corte de la semana anterior <small>${D.cutUsed ? 'en uso' : 'sin corte'}</small></h3><p>El cambio semanal se mide contra lo que se envió el martes pasado. Si la presentación anterior se creó en otro equipo, pega aquí la liga de su hoja de respaldo.</p><input type="url" id="wkL" placeholder="Liga de la hoja de respaldo anterior" aria-label="Liga de la hoja de respaldo de la semana anterior"></section>`;
      [0, 1, 2, 3].forEach(i => { const t = $w('#wkT' + i), arr = i < 2 ? ST.say2 : ST.say3; t.value = arr[i % 2] || ''; t.oninput = () => { arr[i % 2] = t.value.replace(/\n+/g, ' '); save(); paint(); }; });
      const addX = q => { q = String(q || '').trim(); if (!q) return; if (!ask(q)) return note('No reconocí ninguna campaña, producto, subcampaña, etapa o red de la base en «' + q + '». Escríbelo como aparece en la base.', 1); if (ST.extra.length >= 8) return note('Caben hasta 8 láminas extra.', 1); ST.extra.push({ q, say: ['', ''] }); save(); draw(1); };
      const q = $w('#wkLq'); q.type = 'text'; q.value = typed; q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addX(q.value); } }; $w('#wkEa').onclick = () => addX(q.value);
      $w('#wkS').querySelectorAll('[data-x]').forEach(b => b.onclick = () => { ST.extra.splice(+b.dataset.x, 1); save(); draw(1); }); $w('#wkS').querySelectorAll('[data-o]').forEach(b => b.onclick = () => addX(b.dataset.o));
      ST.extra.forEach((x, i) => [0, 1].forEach(j => { const t = $w(`#wkTx${i}_${j}`); x.say ||= ['', '']; t.value = x.say[j] || ''; t.oninput = () => { x.say[j] = t.value.replace(/\n+/g, ' '); save(); paint(); }; }));
      const d = $w('#wkD'); d.value = ST.sent; d.onchange = () => { if (d.value) { ST.sent = d.value; save(); paint(); } };
      const l = $w('#wkL'); l.value = ST.prev ? `https://docs.google.com/spreadsheets/d/${ST.prev}/edit` : ''; l.onchange = () => { const id = sheetId(l.value); if (!id) { if (!l.value.trim()) { delete ST.prev; save(); cut = null; draw(1); } else note('Esa liga no parece de una hoja de Google.', 1); return; } cutRead(id).then(c => { if (!c) return note('Esa hoja no trae un corte del Weekly.', 1); ST.prev = id; save(); cut = c; draw(1); }).catch(e => note(e.message, 1)); };
      $w('#wkS').querySelectorAll('[data-c]').forEach(c => c.onchange = () => { let p = picksOf(D, ST).map(x => x.k); if (c.checked) { if (p.length >= 3) { c.checked = false; return note('Caben hasta tres campañas. Quita una para poner otra.', 1); } p.push(c.dataset.c); } else p = p.filter(k => k !== c.dataset.c); ST.camps = D.cams.map(x => x.k).filter(k => p.includes(k)); save(); draw(1); });
      $w('#wkS').querySelectorAll('[data-t]').forEach(s => s.onchange = () => { ST.top[s.dataset.t] = +s.value; save(); draw(1); }); }
    paint(); }
  function note(t, bad, links) { const r = el && el.querySelector('#wkR'); if (!r) return; r.className = 'wkR on' + (bad ? ' bad' : ''); r.textContent = t; (links || []).forEach(l => { const a = document.createElement('a'); a.href = l[1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = l[0]; r.append(document.createElement('br'), a); }); r.scrollIntoView({ block: 'nearest' }); }
  window.wkMake = async b => { if (busy || !el) return; const t = b.textContent, w = wNow, D = build(w, F, cut), ST = stOf(w); if (!D.list.length) return note('La semana no tiene publicaciones: no hay con qué armar el reporte.', 1);
    if (!window.smxGrant) return note('Esta versión del tablero todavía no puede pedir el permiso de Google. Recarga la página.', 1); busy = true; b.disabled = true;
    try { const r = await create(D, ST, s => { b.textContent = s; }); note(`Listo: «${r.name}» quedó en tu Drive. Las cifras y los textos se editan ahí; las dos gráficas se actualizan desde la hoja de respaldo.`, 0, [['Abrir la presentación', r.slides], ['Abrir la hoja de respaldo', r.sheet]]); window.open(r.slides, '_blank', 'noopener'); }
    catch (e) { console.error(e); note(e.off ? `Falta activar ${e.svc} en el proyecto de Google del tablero. Es un paso de una sola vez que hace quien administra ese proyecto; avísale a Adrian.` : e.status === 403 ? 'Google no dio permiso para crear el archivo. Vuelve a intentar y acepta el permiso «Ver y administrar los archivos que crees con esta app».' : 'No se pudo crear la presentación: ' + e.message, 1); }
    busy = false; b.disabled = false; b.textContent = t; };
  /* Para pruebas: las piezas y las solicitudes, sin crear nada */
  window.wkDebug = (w, o) => { const D = build(w, F || (o && o.F) || null, (o && o.cut) || null), ST = stOf(w), sc = scene(D, ST), bk = backing(D, 'debug'); return { D, sc, bk, rq: sc.map((s, i) => requests(s, 'wk_s' + (i + 1), { id: (o && o.sheet) || 'SHEET', ...bk.ids }, o && o.img)) }; };
})();
