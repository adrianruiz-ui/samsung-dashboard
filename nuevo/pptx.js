/* ===== Reporte semanal en PowerPoint editable =====
   Arma la presentación de la semana dentro del navegador, sin enviar nada fuera: una portada y las mismas 6 láminas del reporte.
   Todo queda editable en PowerPoint, Keynote o Google Slides: los titulares y textos son cajas de texto, las tablas son tablas,
   las gráficas de alcance y de seguidores son gráficas con sus datos (clic derecho, "Modificar datos") y los medidores y barras
   contra la meta son formas. Se carga solo cuando se pide (vendor/pptxgen.bundle.js es PptxGenJS 3.12.0, licencia MIT).
   Las medidas se piensan en los mismos píxeles de la lámina (1280 × 720) y se pasan a pulgadas: 96 px = 1 pulgada. */
(() => {
  const K = { ink: '17163F', ink2: '55547A', ink3: '66658A', mark: 'F2918C', dim: 'D9DAEA', soft: 'F1F1F9', line: 'E4E4F0', accent: '302E87', card: 'FFFFFF', night: '302E87', nite2: 'D3D2F0', vol: 'A1D9F5', volb: '66B2DD' };
  const HEAD = 'Poppins', BODY = 'Montserrat', I = px => +(px / 96).toFixed(4), M = 56, W = 1168;
  const strip = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
  /* Texto seguro para el archivo: sin caracteres de control ni mitades de emoji (un corte a media pareja vuelve ilegible el archivo) */
  const clean = s => Array.from(String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')).filter(c => { const k = c.charCodeAt(0); return c.length > 1 || k < 0xD800 || k > 0xDFFF; }).join('');
  const cut = (s, n) => { const a = Array.from(clean(s).replace(/\s+/g, ' ').trim()); return a.length > n ? a.slice(0, n).join('').trimEnd() + '…' : a.join(''); };
  const dlt = html => ({ t: strip(html), c: /dl up/.test(html) ? K.ink : /dl dn/.test(html) ? K.ink2 : K.ink3, b: !/dl na/.test(html) });
  const domT = (sel, alt) => { const e = $(sel); return clean(e ? (e.dataset.t || e.textContent || '').trim() : '') || alt || ''; };
  const sem = pw => /^S\d+$/.test(pw) ? 'la semana ' + pw.slice(1) : pw;
  /* Logos: los mismos trazos del tablero, pasados a imagen nítida (el vector no abre igual en todas las versiones de PowerPoint) */
  const logo = (svg, fill, hpx, extra) => new Promise((res, rej) => {
    const vb = (svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/) || []).slice(1).map(Number), wpx = hpx * vb[0] / vb[1], cw = Math.round(wpx * 5), ch = Math.round(hpx * 5);
    const src = svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${ch}" fill="#${fill}" `).replace('>', '>' + (extra || ''));
    const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; c.getContext('2d').drawImage(im, 0, 0, cw, ch); try { res({ data: c.toDataURL('image/png').replace(/^data:/, ''), w: wpx, h: hpx }); } catch (e) { rej(e); } };
    im.onerror = () => rej(new Error('No se pudieron preparar los logos')); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  });
  /* Paleta del tablero dentro del archivo: al agregar una forma o una gráfica en PowerPoint, los colores que ofrece son estos */
  const THEME = { dk1: K.ink, lt1: 'FFFFFF', dk2: K.ink2, lt2: K.soft, accent1: K.accent, accent2: K.mark, accent3: K.vol, accent4: 'FFE8D6', accent5: '9C9BBD', accent6: 'A23A33', hlink: K.accent, folHlink: K.ink2 };
  async function finish(blob) {
    const zip = await window.JSZip.loadAsync(blob), part = 'ppt/theme/theme1.xml', th = zip.file(part);
    if (th) { const scheme = '<a:clrScheme name="Samsung MX">' + Object.keys(THEME).map(k => `<a:${k}><a:srgbClr val="${THEME[k]}"/></a:${k}>`).join('') + '</a:clrScheme>';
      zip.file(part, (await th.async('string')).replace(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/, () => scheme).replace(/(<a:(?:theme|fontScheme)\b[^>]*?\bname=")[^"]*"/g, (_, a) => a + 'Samsung MX"')); }
    for (const n of Object.keys(zip.files)) { if (!/charts\/chart\d+\.xml$/.test(n)) continue; const x = await zip.file(n).async('string'); if (x.includes('<c:crossesAt val="autoZero"/>')) zip.file(n, x.split('<c:crossesAt val="autoZero"/>').join('<c:crosses val="autoZero"/>')); }
    /* Sin entradas de carpeta en el ZIP: algunos servicios en la nube no abren el archivo si las trae */
    Object.keys(zip.files).forEach(k => { if (zip.files[k].dir) delete zip.files[k]; });
    return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', compression: 'DEFLATE' });
  }

  async function build(w) {
    const D = rpData(w), { A, B, hasPrev, pw } = D, pres = new window.PptxGenJS(), dates = wkDates(w), cutD = clean(DB.cut || '');
    const nm = noMx(D.cur), ec = enCurso([w, w]), dR = nm ? NaN : hasPrev ? rpD(A.reach, B.reach) : null, dI = nm ? NaN : hasPrev ? rpD(A.basic, B.basic) : null, dN = hasPrev ? rpD(A.n, B.n) : null;
    const okV = D.v.v != null && D.v.v >= META.vtr, okE = D.e.v != null && D.e.v >= META.er, nk = (D.v.v != null) + (D.e.v != null), met = okV + okE;
    pres.layout = 'LAYOUT_WIDE'; pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
    pres.title = `Reporte semanal · Semana ${w} de ${YEAR}`; pres.subject = 'Samsung MX · Performance'; pres.author = TEAM; pres.company = 'Ganem Group';
    const [gD, sD, gL, sL] = await Promise.all([logo(LOGO_G, K.ink, 26, '<style>.y{fill:#FFD048}</style>'), logo(LOGO_S, '1428A0', 13), logo(LOGO_G, 'FFFFFF', 34, '<style>.y{fill:#FFD048}</style>'), logo(LOGO_S, 'FFFFFF', 17)]);
    const hdr = `Reporte semanal · Semana ${w} · ${dates} de ${YEAR}${ec ? ` · en curso, corte al ${ec}` : ''}`, foot = `${TEAM} · Performance · Samsung MX${rpScope() ? ' · Filtro: ' + rpScope() : ''}`;
    const notes = `Fuente: BDD Samsung MX, corte ${cutD || 'sin fecha'}. Semana ${w} (${dates} de ${YEAR}) comparada contra ${sem(pw)}. ${rpScope() ? 'Acotado con los filtros del tablero: ' + rpScope() + '.' : 'Incluye todas las publicaciones, con y sin pauta, sin filtros.'} VTR: videos de 0 a 30 segundos, meta ${META.vtr}%. ER básico: publicaciones de feed de Instagram, meta ${META.er}%.`;

    /* --- Dos diseños: portada y lámina. Encabezado, logos, pie y número de lámina viven en el diseño, no en cada lámina --- */
    pres.defineSlideMaster({ title: 'PORTADA', background: { color: K.night }, objects: [
      { image: { x: I(M), y: I(52), w: I(gL.w), h: I(gL.h), data: gL.data } },
      { line: { x: I(M + gL.w + 14), y: I(56), w: 0, h: I(26), line: { color: '7775C4', width: .75 } } },
      { image: { x: I(M + gL.w + 28), y: I(52 + (gL.h - sL.h) / 2), w: I(sL.w), h: I(sL.h), data: sL.data } },
      { text: { text: foot, options: { x: I(M), y: I(640), w: I(560), h: I(24), fontFace: BODY, fontSize: 10, color: K.nite2, margin: 0, valign: 'middle' } } },
      { text: { text: `Fuente: BDD Samsung MX${cutD ? ' · corte ' + cutD : ''}`, options: { x: I(1280 - M - 560), y: I(640), w: I(560), h: I(24), fontFace: BODY, fontSize: 10, color: K.nite2, margin: 0, valign: 'middle', align: 'right' } } }] });
    pres.defineSlideMaster({ title: 'LAMINA', background: { color: K.card }, objects: [
      { text: { text: hdr, options: { x: I(M), y: I(36), w: I(760), h: I(26), fontFace: BODY, fontSize: 9.5, color: K.ink2, margin: 0, valign: 'middle' } } },
      { image: { x: I(1280 - M - sD.w - 22 - gD.w), y: I(36), w: I(gD.w), h: I(gD.h), data: gD.data } },
      { line: { x: I(1280 - M - sD.w - 11), y: I(39), w: 0, h: I(20), line: { color: K.line, width: .75 } } },
      { image: { x: I(1280 - M - sD.w), y: I(36 + (gD.h - sD.h) / 2), w: I(sD.w), h: I(sD.h), data: sD.data } },
      { line: { x: I(M), y: I(668), w: I(W), h: 0, line: { color: K.line, width: .75 } } },
      { text: { text: foot, options: { x: I(M), y: I(676), w: I(600), h: I(22), fontFace: BODY, fontSize: 9, color: K.ink3, margin: 0, valign: 'middle' } } },
      { placeholder: { options: { name: 'title', type: 'title', x: I(M), y: I(74), w: I(1060), h: I(88), fontFace: HEAD, fontSize: 24, bold: true, color: K.ink, align: 'left', valign: 'top', margin: 0 }, text: '' } }],
      slideNumber: { x: I(1280 - M - 80), y: I(676), w: I(80), h: I(22), fontFace: BODY, fontSize: 9, color: K.ink3, align: 'right', margin: 0 } });

    /* --- Piezas de armado --- */
    const tx = (s, t, x, y, wd, h, o = {}) => s.addText(t, { x: I(x), y: I(y), w: I(wd), h: I(h), fontFace: BODY, fontSize: 10, color: K.ink, margin: 0, valign: 'top', isTextBox: true, ...o });
    const sub = (s, t, x, y, wd) => tx(s, t, x, y, wd, 20, { fontSize: 9.5, bold: true, color: K.ink2, valign: 'middle' });
    const note = (s, t, x, y, wd, h = 40) => t && tx(s, t, x, y, wd, h, { fontSize: 10, color: K.ink2, valign: 'bottom' });
    const ln = (s, x1, y1, x2, y2, color, width) => s.addShape(pres.ShapeType.line, { x: I(Math.min(x1, x2)), y: I(Math.min(y1, y2)), w: I(Math.abs(x2 - x1)), h: I(Math.abs(y2 - y1)), flipV: (x2 - x1) * (y2 - y1) < 0, line: { color, width } });
    const brd = (top) => top ? [{ type: 'solid', pt: .75, color: K.line }, { type: 'none' }, { type: 'none' }, { type: 'none' }] : [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: .75, color: K.line }, { type: 'none' }];
    const th = (t, o = {}) => ({ text: t, options: { fontSize: 9, color: K.ink3, valign: 'bottom', margin: [2, 8, 6, 0], border: brd(), ...o } });
    const td = (t, o = {}) => ({ text: t, options: { fontSize: 10.5, color: K.ink, valign: 'middle', margin: [3, 8, 3, 0], border: brd(), ...o } });
    const table = (s, rows, x, y, cols, rowH, headH = 28) => s.addTable(rows, { x: I(x), y: I(y), w: I(cols.reduce((a, b) => a + b, 0)), colW: cols.map(I), rowH: rows.map((r, i) => I(i ? rowH : headH)), fontFace: BODY, autoPage: false });
    const dot = p => ({ text: '● ', options: { color: PCOL[p].slice(1), fontSize: 7 } });
    const AX = { catAxisLabelFontFace: BODY, catAxisLabelFontSize: 9, catAxisLabelColor: K.ink2, dataLabelFontFace: BODY, dataLabelFontSize: 8.5, dataLabelColor: K.ink2, valAxisHidden: true, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, showTitle: false, showValue: true };
    const slide = (i, alt) => { const s = pres.addSlide({ masterName: 'LAMINA' }); s.addText(domT(`#rp${i}T`, alt), { placeholder: 'title' }); s.addNotes(notes); return s; };
    /* Medidor contra la meta: arco de 240°, marca de meta y aguja, hecho con formas para que se pueda mover y recolorear */
    const gauge = (s, x0, y0, sc, v, o) => {
      const cx = 110, cy = 106, r = 88, A0 = 150, SW = 240, cl = t => Math.max(0, Math.min(1, t)), X = u => x0 + u * sc, Y = u => y0 + (u + 14) * sc, pt = (t, rr) => { const a = (A0 + SW * cl(t)) * Math.PI / 180; return [X(cx + rr * Math.cos(a)), Y(cy + rr * Math.sin(a))]; };
      const ok = v != null && v >= o.meta, t = v == null ? 0 : cl(v / o.max), tm = o.meta / o.max, R = r + 3, arc = (a1, color) => s.addShape(pres.ShapeType.blockArc, { x: I(X(cx - R)), y: I(Y(cy - R)), w: I(2 * R * sc), h: I(2 * R * sc), angleRange: [A0, (A0 + a1) % 360], arcThicknessRatio: 6 / R, fill: { color }, line: { type: 'none' } });
      arc(SW, 'E8E8F3'); if (t > .004) arc(SW * t, ok ? K.accent : K.mark);
      const [m0x, m0y] = pt(tm, r - 9), [m1x, m1y] = pt(tm, r + 9), [lx, ly] = pt(tm, r + 21), [e0x, e0y] = pt(0, r + 1), [e1x, e1y] = pt(1, r + 1);
      ln(s, m0x, m0y, m1x, m1y, K.ink, 1.5); tx(s, `Meta ${o.meta}%`, lx - 45, ly - 9, 90, 16, { fontSize: 8.5, bold: true, align: 'center', valign: 'middle' });
      tx(s, '0', e0x - 30, e0y + 6, 60, 16, { fontSize: 8.5, color: K.ink3, align: 'center', valign: 'middle' }); tx(s, `${o.max}%`, e1x - 30, e1y + 6, 60, 16, { fontSize: 8.5, color: K.ink3, align: 'center', valign: 'middle' });
      if (v != null) { const [n0x, n0y] = pt(t, r - 16), [n1x, n1y] = pt(t, r + 6), [cxn, cyn] = pt(t, r + 8), rr = 3.4 * sc; ln(s, n0x, n0y, n1x, n1y, K.ink, 1.75); s.addShape(pres.ShapeType.ellipse, { x: I(cxn - rr), y: I(cyn - rr), w: I(rr * 2), h: I(rr * 2), fill: { color: K.card }, line: { color: K.ink, width: 1.5 } }); }
      tx(s, [{ text: v == null ? '—' : pct(Math.max(0, v), o.dec ?? 2), options: { fontFace: HEAD, fontSize: 26, bold: true, color: K.ink, breakLine: true } }, { text: o.label, options: { fontSize: 8.5, bold: true, color: K.ink, breakLine: true } },
        { text: v == null ? o.na : ok ? `${(v - o.meta).toFixed(1)} puntos arriba de la meta` : `${(o.meta - v).toFixed(2)} puntos debajo de la meta`, options: { fontSize: 8.5, color: ok ? K.accent : K.ink2 } }], X(cx) - 98, Y(cy) - 44, 196, 96, { align: 'center', valign: 'top' });
    };

    /* --- Portada --- */
    { const s = pres.addSlide({ masterName: 'PORTADA' }); s.addNotes(notes);
      tx(s, `Reporte semanal · ${YEAR}`, M, 250, 900, 30, { fontSize: 14, color: K.nite2, valign: 'middle' });
      tx(s, `Semana ${w}`, M, 284, 1000, 104, { fontFace: HEAD, fontSize: 66, bold: true, color: 'FFFFFF', valign: 'middle' });
      tx(s, `${dates} de ${YEAR}${hasPrev ? ' · comparada contra ' + sem(pw) : ''}`, M, 394, 1000, 32, { fontSize: 15, color: K.nite2, valign: 'middle' });
      tx(s, nk ? (met === nk ? (nk === 2 ? 'Los dos KPIs de la cuenta cumplen su meta.' : 'El KPI de la semana cumple su meta.') : met ? `${okV ? 'El VTR cumple su meta' : 'El ER básico cumple su meta'}; ${okV ? 'el ER básico' : 'el VTR'} queda debajo.` : (nk === 2 ? 'Los dos KPIs de la cuenta quedan debajo de su meta.' : 'El KPI de la semana queda debajo de su meta.')) : 'Semana sin publicaciones que entren a los KPIs.', M, 452, 900, 40, { fontFace: HEAD, fontSize: 18, color: 'FFFFFF', valign: 'middle' }); }

    /* --- 1. Resultados de la semana --- */
    { const s = slide(0, `Resultados de la semana ${w}`), cw = (W - 42) / 4, fol = D.fol;
      const fd = fol ? (fol.d == null ? { t: 'sin semana anterior', c: K.ink3 } : { t: `${fol.d >= 0 ? '▲ +' : '▼ −'}${fmt(Math.abs(fol.d))} en la semana`, c: fol.d >= 0 ? K.ink : K.ink2, b: true }) : { t: 'sin captura de esta semana', c: K.ink3 };
      [['Publicaciones', fmt(A.n), dlt(rpDt(dN, pw))], ['Interacciones básicas', rpSh(A.basic), dlt(rpDt(dI, pw))], ['Alcance', rpSh(A.reach), dlt(rpDt(dR, pw))], ['Seguidores', fol ? rpSh(fol.tot) : '—', fd]].forEach((c, i) =>
        s.addText([{ text: c[0], options: { fontSize: 9.5, color: K.ink2, breakLine: true } }, { text: c[1], options: { fontFace: HEAD, fontSize: 23, bold: true, color: K.ink, breakLine: true } }, { text: c[2].t, options: { fontSize: 9.5, bold: !!c[2].b, color: c[2].c } }],
          { shape: pres.ShapeType.roundRect, rectRadius: I(12), x: I(M + i * (cw + 14)), y: I(172), w: I(cw), h: I(96), fill: { color: K.soft }, line: { type: 'none' }, fontFace: BODY, margin: 13, valign: 'middle', align: 'left' }));
      sub(s, 'Por red', M, 290, 300);
      table(s, [[th('Red'), th('Publicaciones'), th('Interacciones básicas'), th('Parte del total'), th('Cambio vs ' + pw), th('Alcance')],
        ...D.nets.map(x => { const d = x.b.basic && !nm ? dlt(rpDt(rpD(x.a.basic, x.b.basic))) : { t: '—', c: K.ink3 }; return [td([dot(x.p), { text: x.n }]), td(fmt(x.a.n)), td(rpSh(x.a.basic), { bold: true }), td(A.basic ? rpShare(x.a.basic, A.basic) : '—', { color: K.ink2 }), td(d.t, { color: d.c, bold: !!d.b, fontSize: 9.5 }), td(rpSh(x.a.reach))]; })], M, 312, [104, 96, 150, 108, 100, 74], 33);
      const tr = D.trend, xr = 728, wr = 1280 - M - xr;
      sub(s, `Interacciones básicas de las últimas ${tr.length} semanas`, xr, 290, wr);
      s.addChart(pres.ChartType.bar, [{ name: 'Interacciones básicas', labels: tr.map(x => x.w >= 1 ? 'S' + x.w : 'S' + (x.w + PREVLAST)), values: tr.map(x => x.basic || 0) }], { x: I(xr - 8), y: I(312), w: I(wr + 16), h: I(286), barDir: 'col', barGapWidthPct: 28, chartColors: tr.length > 1 ? tr.map(x => x.w === w ? K.volb : K.dim) : [K.volb], dataLabelPosition: 'outEnd', dataLabelFormatCode: '[>=1000000]0.0,," M";[>=1000]0," mil";0', valAxisMinVal: 0, ...AX, dataLabelFontSize: 8 });
      note(s, domT('#rp0B .lnt'), xr, 604, wr, 46); }

    /* --- 2. KPIs de cuenta --- */
    { const s = slide(1, `KPIs de cuenta de la semana ${w}`), sc = 1.2, gw = 220 * sc, x2 = M + gw + 28, yF = 172 + 184 * sc + 14;
      gauge(s, x2, 170, sc, D.v.v, { meta: META.vtr, max: 50, dec: 1, label: 'VTR · videos de 0 a 30 s', na: 'Sin videos de 0 a 30 s' }); gauge(s, M, 170, sc, D.e.v, { meta: META.er, max: 10, label: 'ER básico · feed de Instagram', na: 'Sin feed de Instagram' });
      const facts = (x, rows) => s.addTable(rows.map(r => [{ text: r[0], options: { fontSize: 9.5, color: K.ink2, valign: 'middle', margin: [3, 4, 3, 0], border: brd(1) } }, { text: r[1], options: { fontSize: 9.5, bold: true, color: K.ink, align: 'right', valign: 'middle', margin: [3, 0, 3, 4], border: brd(1) } }]), { x: I(x), y: I(yF), w: I(gw), colW: [I(gw * .66), I(gw * .34)], rowH: I(28), fontFace: BODY, autoPage: false });
      facts(x2, [['Videos de 0 a 30 s', fmt(D.v.n)], ['Llegan a la meta', rpHit(D.v, META.vtr)], ['Contra ' + pw, rpPts(D.v.v != null && D.vp.v != null ? D.v.v - D.vp.v : null)], ['VTR de todos los videos', pct(D.vt, 1)]]);
      facts(M, [['Publicaciones de feed', fmt(D.e.n)], ['Llegan a la meta', rpHit(D.e, META.er)], ['Contra ' + pw, rpPts(D.e.v != null && D.ep.v != null ? D.e.v - D.ep.v : null)], ...(opOf(D.cur, erOf) ? [['Orgánico · con pauta', opOf(D.cur, erOf).map(x => pct(x.v)).join(' · ')]] : []), ['ER con views · lo típico', pct(D.e3[0], 0)], ['ER LAO', pct(D.e3[1])]]);
      const xr = 688, wr = 1280 - M - xr, rows = D.nets.filter(x => x.vn).sort((a, b) => b.v - a.v), mxV = Math.max(50, ...D.nets.map(x => x.v || 0)) * 1.04, bx = xr + 118, bw = 232;
      /* Mismo renglón para las dos lecturas: nombre, barra contra la meta, cifra y cuántas piezas lo sostienen */
      const blk = (ttl, list, y0, mx, meta, name, val, dec, tail) => { sub(s, ttl, xr, y0, wr); list.forEach((x, i) => { const y = y0 + 26 + i * 35, v = val(x), ok = v >= meta, wv = Math.max(8, Math.min(1, v / mx) * bw), xm = bx + meta / mx * bw;
        tx(s, name(x), xr, y, 114, 32, { fontSize: 10.5, valign: 'middle' });
        s.addShape(pres.ShapeType.roundRect, { x: I(bx), y: I(y + 12), w: I(bw), h: I(8), rectRadius: I(4), fill: { color: K.soft }, line: { type: 'none' } });
        s.addShape(pres.ShapeType.roundRect, { x: I(bx), y: I(y + 12), w: I(wv), h: I(8), rectRadius: I(4), fill: { color: ok ? K.accent : K.mark }, line: { type: 'none' } });
        ln(s, xm, y + 6, xm, y + 26, K.ink, 1.5);
        tx(s, pct(v, dec), bx + bw + 8, y, 60, 32, { fontFace: HEAD, fontSize: 11, bold: true, align: 'right', valign: 'middle' });
        tx(s, `${ok ? 'cumple' : 'debajo'} · ${tail(x)}`, bx + bw + 78, y, wr - (bx - xr) - bw - 78, 32, { fontSize: 9, color: ok ? K.accent : K.ink2, valign: 'middle' });
        if (i < list.length - 1) ln(s, xr, y + 34, xr + wr, y + 34, K.line, .75); }); };
      const mxE = Math.max(META.er * 2, ...D.erf.map(x => x.v)) * 1.04, yV = 172 + 26 + Math.max(1, D.erf.length) * 35 + 14;
      blk(`ER básico por formato · feed de Instagram · la línea es la meta de ${META.er}%`, D.erf, 172, mxE, META.er, x => x.n, x => x.v, 2, x => `${x.en} ${x.en === 1 ? 'post' : 'posts'}`);
      if (!D.erf.length) tx(s, domT('#rp1B .lvr.e .lnt') || 'Sin feed de Instagram en la semana.', xr, 198, wr, 30, { color: K.ink2 });
      blk(`VTR por red · videos de 0 a 30 s · la línea es la meta de ${META.vtr}%`, rows, yV, mxV, META.vtr, x => [dot(x.p), { text: x.n }], x => x.v, 1, x => `${x.vn} ${x.vn === 1 ? 'video' : 'videos'}`);
      if (!rows.length) tx(s, domT('#rp1B .lvr.v .lnt') || 'Sin videos de 0 a 30 s en la semana.', xr, yV + 26, wr, 30, { color: K.ink2 });
      note(s, domT('#rp1B .lvr.v+.lnt'), xr, 596, wr, 54); }

    /* --- 3. Seguidores --- */
    { const s = slide(2, `Seguidores en la semana ${w}`), f = D.fol;
      if (!f) s.addText([{ text: rpFolErr ? 'Sin lectura' : 'Falta la captura de la semana', options: { fontFace: HEAD, fontSize: 16, bold: true, color: K.ink, breakLine: true } }, { text: rpFolErr ? clean(rpFolErr) : `En cuanto se registre la semana ${w} en la pestaña de captura de seguidores, esta lámina sale completa.`, options: { fontSize: 11, color: K.ink2 } }], { shape: pres.ShapeType.roundRect, rectRadius: I(12), x: I(M), y: I(176), w: I(W), h: I(180), fill: { color: K.soft }, line: { type: 'none' }, fontFace: BODY, margin: 22, valign: 'middle', align: 'left' });
      else { const rows = f.rows.slice(0, 8), any = rows.some(x => x.goal), hasCh = rows.some(x => x.d != null), c0 = any ? [176, 112, 132, 104, 196] : [220, 150, 170, 180], cols = hasCh ? c0 : c0.map(v => Math.round(v * W / c0.reduce((p, q) => p + q, 0)));
        table(s, [[th('Cuenta'), th('Seguidores'), th('Cambio en la semana'), th('En porcentaje'), ...(any ? [th(`Avance de la meta ${YEAR}`)] : [])],
          ...rows.map(x => { const p = x.pd == null ? { t: '—', c: K.ink3 } : Math.abs(x.pd * 100) < .005 ? { t: 'sin cambio', c: K.ink3 } : { t: `${x.pd >= 0 ? '▲' : '▼'} ${Math.abs(x.pd * 100).toFixed(2)}%`, c: x.pd >= 0 ? K.ink : K.ink2, b: true };
            return [td(clean(x.n)), td(fmt(x.v), { bold: true }), td(x.d == null ? '—' : !x.d ? '0' : (x.d > 0 ? '+' : '−') + fmt(Math.abs(x.d))), td(p.t, { color: p.c, bold: !!p.b, fontSize: 9.5 }), ...(any ? [td(x.goal ? `${Math.round(x.goal.p * 100)}% de la meta de +${rpSh(x.goal.goal)}` : 'sin meta', { fontSize: 9.5, color: x.goal ? (x.goal.p >= 1 ? K.accent : K.ink) : K.ink3 })] : [])]; })], M, 172, cols, 44);
        const xr = 820, wr = 1280 - M - xr, ch = rows.filter(x => x.d != null);
        if (ch.length) { sub(s, 'Cambio en la semana por cuenta', xr, 172, wr);
          s.addChart(pres.ChartType.bar, [{ name: 'Cambio en la semana', labels: ch.map(x => clean(x.n)), values: ch.map(x => x.d) }], { x: I(xr - 8), y: I(196), w: I(wr + 16), h: I(Math.min(396, 60 + ch.length * 42)), barDir: 'bar', barGapWidthPct: 55, catAxisOrientation: 'maxMin', catAxisLabelPos: 'low', chartColors: ch.length > 1 ? ch.map(x => x.d >= 0 ? K.volb : K.dim) : [ch[0].d >= 0 ? K.volb : K.dim], dataLabelPosition: 'outEnd', dataLabelFormatCode: '+#,##0;−#,##0;0', ...AX, ...(() => { const v = ch.map(x => x.d), mn = Math.min(0, ...v), mx = Math.max(0, ...v), sp = (mx - mn) || 1; return { valAxisMinVal: mn < 0 ? mn - sp * .2 : 0, valAxisMaxVal: mx > 0 ? mx + sp * .22 : 0 }; })() }); }
        note(s, domT('#rp2B .lnt'), M, 604, W, 46); } }

    /* --- 4. Las piezas de la semana --- */
    { const s = slide(3, `Las piezas de la semana ${w}`), cw = 556, col = (x, title, list, k, empty) => { sub(s, title, x, 172, cw);
        if (!list.length) return tx(s, empty, x, 204, cw, 30, { color: K.ink2 });
        list.forEach((o, i) => { const y = 202 + i * 110, cp = cpOf(o), cam = DB.c[o.c] && DB.c[o.c] !== 'NA' ? ' · ' + clean(DB.c[o.c]) : '', url = /^https?:\/\/\S+$/.test(o.link || '') ? o.link : '';
          s.addText(String(i + 1), { shape: pres.ShapeType.ellipse, x: I(x), y: I(y + 34), w: I(28), h: I(28), fill: { color: K.soft }, line: { type: 'none' }, fontFace: HEAD, fontSize: 9.5, bold: true, color: K.ink, align: 'center', valign: 'middle', margin: 0 });
          tx(s, [dot(o.p), { text: cut(`${PL[o.p]} · ${FM[o.f]} · ${o.d}${cam}`, 62), options: { fontSize: 9, color: K.ink2, breakLine: true } },
            { text: cp ? cut(cp.raw, 104) : cut(`${DB.t[o.t] || 'Publicación'}${DB.pr[o.pr] && DB.pr[o.pr] !== 'NA' ? ' · ' + DB.pr[o.pr] : ''}`, 104), options: { fontSize: 10.5, color: K.ink, breakLine: true } },
            { text: k === 'e' ? `${fmt(o.basic || 0)} interacciones básicas · ${o.ix != null ? xN(o.ix) + ' lo normal · ' : ''}alcance ${rpSh(o.reach)}${o.paid ? ' · con pauta' : ''}` : `Alcance ${rpSh(o.reach)} · dura ${Math.round(o.dur)} s${o.paid ? ' · con pauta' : ''}`, options: { fontSize: 9, color: K.ink3 } },
            ...(url ? [{ text: ' · ', options: { fontSize: 9, color: K.ink3 } }, { text: 'Ver publicación', options: { fontSize: 9, hyperlink: { url, tooltip: 'Abrir la publicación' } } }] : [])], x + 42, y + 6, cw - 42 - 118, 84, { valign: 'middle' });
          tx(s, [{ text: k === 'e' ? pct(o.er) : pct(o.vtr, 1), options: { fontFace: HEAD, fontSize: 19, bold: true, color: K.ink, breakLine: true } }, { text: k === 'e' ? 'ER básico' : 'VTR', options: { fontSize: 8.5, color: K.ink3 } }], x + cw - 112, y + 6, 112, 84, { align: 'right', valign: 'middle' });
          if (i < list.length - 1) ln(s, x, y + 102, x + cw, y + 102, K.line, .75); }); };
      col(M, `Más interacción · ER básico de mayor a menor, ${paEy()}`, D.byE, 'e', `Sin publicaciones${paA()} con base para comparar.`);
      col(1280 - M - cw, 'Mejor retención · VTR en videos de 0 a 30 s', D.byV, 'v', 'Sin videos de 0 a 30 s en la semana.'); }

    /* --- 5. Campañas de la semana --- */
    { const s = slide(4, `Campañas de la semana ${w}`), show = D.cams.slice(0, 7), kp = (v, m, d, none) => v == null ? [{ text: none, options: { color: K.ink3, fontSize: 9.5 } }] : [{ text: pct(v, d), options: { bold: true, color: v >= m ? K.accent : K.ink } }, { text: v >= m ? '  cumple' : '  debajo', options: { fontSize: 9, color: K.ink3 } }];
      if (!show.length) s.addText([{ text: 'Sin campañas', options: { fontFace: HEAD, fontSize: 16, bold: true, color: K.ink, breakLine: true } }, { text: 'Ninguna publicación de la semana trae campaña.', options: { fontSize: 11, color: K.ink2 } }], { shape: pres.ShapeType.roundRect, rectRadius: I(12), x: I(M), y: I(176), w: I(W), h: I(160), fill: { color: K.soft }, line: { type: 'none' }, fontFace: BODY, margin: 22, valign: 'middle', align: 'left' });
      else { table(s, [[th('Campaña'), th('Publicaciones'), th('Interacciones básicas'), th('ER básico · feed IG'), th('Alcance'), th('VTR · 0 a 30 s'), th('Pieza con más interacciones')],
          ...show.map(x => [td(cut(x.k, 37), { bold: true }), td(fmt(x.n)), td(rpSh(x.basic), { bold: true }), td(kp(x.e, META.er, 2, 'sin feed')), td(rpSh(x.reach)), td(kp(x.v, META.vtr, 1, 'sin videos')), td([dot(x.top.p), { text: cut(`${PL[x.top.p]} · ${FM[x.top.f]} · ${x.top.d}`, 31) }], { fontSize: 10 })])], M, 172, [262, 112, 160, 160, 104, 150, 220], 52);
        note(s, D.cams.length > show.length ? `Se muestran las ${show.length} campañas con más interacciones básicas de ${D.cams.length}.` : '', M, 604, W, 46); } }

    /* --- 6. Notas de la semana --- */
    { let nt = {}; try { nt = JSON.parse(localStorage.getItem(rpNoteKey(w)) || '{}') || {}; } catch (e) {}
      const s = pres.addSlide({ masterName: 'LAMINA' }), body = clean(String(nt.b || '')).trim(); s.addNotes(notes);
      s.addText(clean(String(nt.t || '')).trim() || 'Notas de la semana', { placeholder: 'title' });
      s.addText(body ? body.split(/\n/).map((l, i, a) => ({ text: l, options: { breakLine: i < a.length - 1 } })) : 'Escribe aquí el contexto de la semana, los aprendizajes y los pendientes.', { shape: pres.ShapeType.roundRect, rectRadius: I(12), x: I(M), y: I(172), w: I(W), h: I(470), fill: { color: K.soft }, line: { type: 'none' }, fontFace: BODY, fontSize: 14, color: body ? K.ink : K.ink3, margin: 20, valign: 'top', align: 'left', lineSpacingMultiple: 1.3 }); }

    return finish(await pres.write({ outputType: 'blob' }));
  }

  window.rpPptxBlob = build;
  window.rpPptx = async function (w) {
    const blob = await build(w), a = document.createElement('a'), u = URL.createObjectURL(blob);
    a.href = u; a.download = `samsung-mx-s${w}-reporte-semanal.pptx`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  };
})();
