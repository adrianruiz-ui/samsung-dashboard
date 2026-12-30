/* ===== Exportar a Excel =====
   Arma un libro .xlsx dentro del navegador, sin enviar nada fuera: resumen contra las metas de Data, cortes por red, formato, campaña y tiempo,
   y las publicaciones una por renglón con su liga. Respeta el periodo, la pauta y los filtros del centro de control.
   El libro lleva formato propio (encabezados, porcentajes y fechas de verdad, renglón fijo, filtros, anchos), cosa que la exportación anterior no tenía.
   Las cifras salen de las mismas funciones del tablero (vtrOf, erOf, pool): VTR = promedio de los videos de 0 a 30 s; ER básico = promedio del feed de Instagram.
   Se carga solo cuando se pide; para comprimir usa JSZip, que ya viene dentro de vendor/pptxgen.bundle.js. */
(() => {
  const K = { ink: '17163F', ink2: '55547A', ink3: '66658A', soft: 'F1F1F9', line: 'E4E4F0', accent: '302E87', head: '302E87', white: 'FFFFFF' };
  /* Texto seguro para XML: sin caracteres de control ni mitades de emoji */
  const clean = s => Array.from(String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')).filter(c => { const k = c.charCodeAt(0); return c.length > 1 || k < 0xD800 || k > 0xDFFF; }).join('');
  const X = s => clean(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const colN = n => { let s = ''; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; };

  /* ---- Estilos: se declaran por nombre y el libro arma sus tablas de tipografías, rellenos, bordes y formatos ---- */
  const FONTS = [['Montserrat', 10, K.ink, 0, 0], ['Montserrat', 10, K.white, 1, 0], ['Poppins', 18, K.ink, 1, 0], ['Montserrat', 10, K.ink2, 0, 0], ['Montserrat', 10, K.ink, 1, 0], ['Montserrat', 10, K.accent, 0, 1], ['Montserrat', 10, K.accent, 1, 0], ['Montserrat', 9, K.ink3, 0, 0], ['Poppins', 12, K.ink, 1, 0]];
  const FILLS = [null, null, K.head, K.soft], BORDERS = [null, ['bottom', K.line], ['top', K.ink]];
  const FMT = { int: [164, '#,##0'], pct: [165, '0.00%'], date: [166, 'dd/mm/yyyy'], dec: [167, '0.0'], pts: [168, '+0.00;-0.00;0.00'] };
  /* nombre: [tipografía, relleno, borde, formato, alineación horizontal, ajustar texto] */
  const ST = { def: [0, 0, 0, 0, '', 0], ttl: [2, 0, 0, 0, '', 0], sub: [3, 0, 0, 0, '', 0], h2: [8, 0, 0, 0, '', 0], note: [7, 0, 0, 0, '', 1],
    hd: [1, 2, 0, 0, 'left', 1], hdR: [1, 2, 0, 0, 'right', 1],
    tx: [0, 0, 1, 0, 'left', 0], txW: [0, 0, 1, 0, 'left', 1], mu: [3, 0, 1, 0, 'left', 0], b: [4, 0, 1, 0, 'left', 0], lnk: [5, 0, 1, 0, 'left', 0],
    int: [0, 0, 1, 'int', 'right', 0], pct: [0, 0, 1, 'pct', 'right', 0], date: [0, 0, 1, 'date', 'left', 0], dec: [0, 0, 1, 'dec', 'right', 0], pts: [0, 0, 1, 'pts', 'right', 0],
    pctOk: [6, 0, 1, 'pct', 'right', 0], pctLo: [3, 0, 1, 'pct', 'right', 0], ok: [6, 0, 1, 0, 'left', 0], lo: [3, 0, 1, 0, 'left', 0],
    totT: [4, 3, 2, 0, 'left', 0], totI: [4, 3, 2, 'int', 'right', 0], totP: [4, 3, 2, 'pct', 'right', 0], totD: [4, 3, 2, 'dec', 'right', 0] };
  const SI = {}; Object.keys(ST).forEach((k, i) => SI[k] = i);
  const stylesXml = () => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">`
    + `<numFmts count="${Object.keys(FMT).length}">${Object.values(FMT).map(f => `<numFmt numFmtId="${f[0]}" formatCode="${X(f[1])}"/>`).join('')}</numFmts>`
    + `<fonts count="${FONTS.length}">${FONTS.map(f => `<font>${f[3] ? '<b/>' : ''}${f[4] ? '<u/>' : ''}<sz val="${f[1]}"/><color rgb="FF${f[2]}"/><name val="${f[0]}"/><family val="2"/></font>`).join('')}</fonts>`
    + `<fills count="${FILLS.length}"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${FILLS.slice(2).map(c => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills>`
    + `<borders count="${BORDERS.length}">${BORDERS.map(b => `<border><left/><right/>${b && b[0] === 'top' ? `<top style="thin"><color rgb="FF${b[1]}"/></top>` : '<top/>'}${b && b[0] === 'bottom' ? `<bottom style="thin"><color rgb="FF${b[1]}"/></bottom>` : '<bottom/>'}<diagonal/></border>`).join('')}</borders>`
    + `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>`
    + `<cellXfs count="${Object.keys(ST).length}">${Object.values(ST).map(s => `<xf numFmtId="${s[3] ? FMT[s[3]][0] : 0}" fontId="${s[0]}" fillId="${s[1]}" borderId="${s[2]}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"${s[4] ? ` horizontal="${s[4]}"` : ''}${s[5] ? ' wrapText="1"' : ''}/></xf>`).join('')}</cellXfs>`
    + `<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

  /* ---- Hojas: cada celda es [valor, estilo] o [texto, 'lnk', dirección]; null deja el hueco ---- */
  const sheetXml = sh => { const links = []; let body = '';
    sh.rows.forEach((row, r) => { if (!row) return; let cs = '';
      row.forEach((c, i) => { if (!c) return; const ref = colN(i) + (r + 1), s = SI[c[1]] || 0, v = c[0];
        if (typeof v === 'number' && isFinite(v)) cs += `<c r="${ref}" s="${s}"><v>${v}</v></c>`;
        else if (v == null || v === '') cs += `<c r="${ref}" s="${s}"/>`;
        else { cs += `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${X(String(v).slice(0, 32000))}</t></is></c>`; if (c[2]) links.push([ref, c[2]]); } });
      body += `<row r="${r + 1}"${sh.heights && sh.heights[r] ? ` ht="${sh.heights[r]}" customHeight="1"` : ''}>${cs}</row>`; });
    const fz = sh.freeze ? `<pane ${sh.freezeCols ? `xSplit="${sh.freezeCols}" ` : ''}ySplit="${sh.freeze}" topLeftCell="${colN(sh.freezeCols || 0)}${sh.freeze + 1}" activePane="${sh.freezeCols ? 'bottomRight' : 'bottomLeft'}" state="frozen"/>` : '';
    return { links, xml: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>`
      + `<sheetViews><sheetView workbookViewId="0" showGridLines="0"${sh.first ? ' tabSelected="1"' : ''}>${fz}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="18" customHeight="1"/>`
      + `<cols>${sh.cols.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${body}</sheetData>`
      + (sh.filter ? `<autoFilter ref="${sh.filter}"/>` : '') + (sh.merges && sh.merges.length ? `<mergeCells count="${sh.merges.length}">${sh.merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : '')
      + (links.length ? `<hyperlinks>${links.map((l, i) => `<hyperlink ref="${l[0]}" r:id="rId${i + 1}"/>`).join('')}</hyperlinks>` : '') + `<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>` }; };
  const tabName = (n, used) => { let t = clean(n).replace(/[\[\]:*?\/\\]/g, '-').trim().slice(0, 31) || 'Hoja', k = 2; while (used.has(t.toLowerCase())) t = t.slice(0, 28) + ' ' + k++; used.add(t.toLowerCase()); return t; };
  async function bookBlob(sheets) {
    await (window.xlsZip || (window.xlsZip = window.JSZip ? Promise.resolve() : smxLoad('vendor/pptxgen.bundle.js')));
    const zip0 = new window.JSZip(), zip = { file: (n, d) => zip0.file(n, d, { createFolders: false }) }, used = new Set(), names = sheets.map(s => tabName(s.name, used)), NS = 'http://schemas.openxmlformats.org/', HDR = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    zip.file('[Content_Types].xml', `${HDR}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
    zip.file('_rels/.rels', `${HDR}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="${NS}package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`);
    zip.file('docProps/core.xml', `${HDR}<cp:coreProperties xmlns:cp="${NS}package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>Samsung MX · redes sociales</dc:title><dc:creator>Data &amp; Planning</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 19)}Z</dcterms:created></cp:coreProperties>`);
    zip.file('xl/workbook.xml', `${HDR}<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="28800" windowHeight="16000"/></bookViews><sheets>${names.map((n, i) => `<sheet name="${X(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`);
    zip.file('xl/_rels/workbook.xml.rels', `${HDR}<Relationships xmlns="${NS}package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
    zip.file('xl/styles.xml', stylesXml());
    sheets.forEach((s, i) => { s.first = !i; const o = sheetXml(s); zip.file(`xl/worksheets/sheet${i + 1}.xml`, o.xml);
      if (o.links.length) zip.file(`xl/worksheets/_rels/sheet${i + 1}.xml.rels`, `${HDR}<Relationships xmlns="${NS}package/2006/relationships">${o.links.map((l, k) => `<Relationship Id="rId${k + 1}" Type="${NS}officeDocument/2006/relationships/hyperlink" Target="${X(l[1])}" TargetMode="External"/>`).join('')}</Relationships>`); });
    return zip0.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', compression: 'DEFLATE', compressionOptions: { level: 6 } });
  }

  /* ---- Contenido ---- */
  const nm = (k, i) => { const n = FL[k][1][i]; return !n || n === 'NA' ? 'Sin ' + FL[k][0].toLowerCase() : n; };
  const pautaTxt = () => S.pauta === 'org' ? 'Solo orgánico' : S.pauta === 'paid' ? 'Solo con pauta' : 'Orgánico y pauta';
  const fltTxt = () => { const ks = Object.keys(S.flt).filter(k => FL[k] && S.flt[k].length); return ks.length ? ks.map(k => FL[k][0] + ': ' + S.flt[k].map(i => FL[k][1][i]).join(', ')).join(' · ') : 'Sin filtros'; };
  /* Fecha de la pieza como número de serie de Excel. La base guarda día y mes; el año sale de la semana (la semana 1 puede empezar en diciembre). */
  const yearOf = o => { const w = o.w >= 1 ? o.w : o.w + PREVLAST, y = o.w >= 1 ? YEAR : YEAR - 1; return o.m === 12 && w <= 2 ? y - 1 : o.m === 1 && w >= 52 ? y + 1 : y; };
  const serial = o => { const m = String(o.d || '').match(/^(\d{2})\/(\d{2})/); return m ? Date.UTC(yearOf(o), +m[2] - 1, +m[1]) / 864e5 + 25569 : null; };
  const f100 = v => v == null ? null : v / 100;
  const vAll = l => { const a = l.filter(isVidAll).map(o => o.vtr); return a.length ? mean(a) / 100 : null; };
  const raw = (k, i) => { const n = FL[k][1][i]; return n == null ? '' : n; };
  const agg = l => { const v = vtrOf(l), e = erOf(l); return { n: l.length, paid: l.filter(o => o.paid).length, reach: l.reduce((a, o) => a + o.reach, 0), basic: l.reduce((a, o) => a + o.basic, 0), v, e }; };
  const kpiC = (x, meta) => x.v == null ? ['', 'mu'] : [x.v / 100, x.v >= meta ? 'pctOk' : 'pctLo'];
  const GH = ['Publicaciones', 'Con pauta', 'Interacciones básicas', 'ER básico · feed de Instagram', 'Piezas de feed de Instagram', 'Alcance', 'VTR · videos de 0 a 30 s', 'Videos de 0 a 30 s'];
  const gRow = (label, a, tot) => [[label, tot ? 'totT' : 'b'], [a.n, tot ? 'totI' : 'int'], [a.paid, tot ? 'totI' : 'int'], [a.basic, tot ? 'totI' : 'int'],
    tot ? [a.e.v == null ? '' : a.e.v / 100, 'totP'] : kpiC(a.e, META.er), [a.e.n, tot ? 'totI' : 'int'], [a.reach, tot ? 'totI' : 'int'], tot ? [a.v.v == null ? '' : a.v.v / 100, 'totP'] : kpiC(a.v, META.vtr), [a.v.n, tot ? 'totI' : 'int']];
  /* ---- Tablas del libro: cada pestaña se describe una sola vez y el acomodo (L) decide orden de pestañas, columnas y renglones.
     La vista previa y el archivo salen de la misma función (lay): lo que se ve es lo que se descarga. ---- */
  const capF = s => s.charAt(0).toUpperCase() + s.slice(1);
  const GW = [15, 12, 20, 26, 24, 16, 22, 18], isNum = c => c.num;
  const sumB = l => l.reduce((x, o) => x + (o.basic || 0), 0);
  const groupTab = (id, name, dim, list, groups, scopeTxt, time) => ({ id, name, kind: 'g', time,
    pre: [[[`${dim} · ${scopeTxt}`, 'h2']], [['En marino y negritas, lo que cumple la meta de Data (ER básico 5%, VTR 25%); en gris, lo que queda debajo. El ER básico solo aplica al feed de Instagram.', 'sub']], null],
    cols: [{ id: dim, w: Math.min(46, Math.max(22, ...groups.map(g => String(g[0]).length + 3))), lock: 1, get: r => r.c[0] }, ...GH.map((t, i) => ({ id: t, w: GW[i], num: 1, get: r => r.c[i + 1] }))],
    rows: groups.map(g => ({ k: String(g[0]), c: gRow(g[0], agg(g[1])) })), total: { c: gRow('Total', agg(list), 1) }, def: time ? [dim, 1] : ['Interacciones básicas', -1], quick: time ? [dim, 'Interacciones básicas', GH[3]] : ['Interacciones básicas', GH[3], 'Publicaciones'] });
  const byDim = (list, k) => { const m = new Map(); list.forEach(o => { const i = k === 'm' ? mo(o) : o[k]; (m.get(i) || m.set(i, []).get(i)).push(o); }); return [...m.entries()].map(([i, l]) => [nm(k, i), l]).sort((a, b) => sumB(b[1]) - sumB(a[1])); };
  /* Publicaciones: [columna, ancho, celda, es número] */
  const PCOLS = [['Fecha', 13, o => [serial(o), 'date']], ['Semana', 9, o => [o.w >= 1 ? o.w : o.w + PREVLAST, 'int'], 1], ['Red', 13, o => [PL[o.p], 'tx']], ['Formato', 14, o => [FM[o.f], 'tx']], ['Pauta', 11, o => [o.paid ? 'Con pauta' : 'Orgánico', 'tx']],
    ['Tipo de contenido', 16, o => [raw('t', o.t), 'tx']], ['Campaña', 26, o => [raw('c', o.c), 'tx']], ['Subcampaña', 22, o => [raw('sc', o.sc), 'tx']], ['Etapa', 14, o => [raw('e', o.e), 'tx']], ['Producto', 20, o => [raw('pr', o.pr), 'tx']], ['Influencer', 11, o => [o.inf ? 'Sí' : 'No', 'tx']],
    ['Duración (s)', 11, o => [o.dur, 'int'], 1], ['Interacciones básicas', 14, o => [o.basic, 'int'], 1], ['ER básico', 11, o => [f100(o.er), 'pct'], 1], ['Alcance', 14, o => [o.reach, 'int'], 1], ['VTR', 11, o => [f100(o.vtr), 'pct'], 1], ['Liga', 13, o => o.link ? ['Abrir pieza', 'lnk', o.link] : ['', 'tx']]];
  const XCOLS = [['Impresiones', 'imp', 'int'], ['Views', 'views', 'int'], ['Interacciones totales', 'it', 'int'], ['Reacciones', 'rx', 'int'], ['Comentarios', 'cmt', 'int'], ['Compartidos', 'sh', 'int'], ['Guardados', 'sv', 'int'], ['Clics', 'clk', 'int'], ['Tiempo promedio de vista', 'tw', 'dec'],
    ['ER Views', 'erv', 'pct'], ['ER LAO', 'erl', 'pct'], ['CTR', 'ctr', 'pct'], ['Tasa de recomendación', 'trec', 'pct'], ['Tasa de conversación', 'tcon', 'pct'], ['Alcance de seguidores', 'rf', 'pct'], ['Alcance de no seguidores', 'rnf', 'pct'], ['Repost', 'rp', 'int'], ['Nuevos seguidores', 'nf', 'int']];
  const postTab = (list, full) => { const cs = PCOLS.slice(); if (full) { XCOLS.forEach(x => cs.push([x[0], 14, o => [x[2] === 'pct' ? f100(o[x[1]]) : o[x[1]], x[2]], 1])); (DB.labs || []).forEach((n, i) => cs.push([n, 18, o => [o.lab ? o.lab[i] : '', 'tx']])); cs.push(['Copy (primeros 700 caracteres)', 60, o => [o.copy || '', 'tx']]); }
    return { id: 'pub', name: 'Publicaciones', kind: 'p', pre: [], total: null, def: ['Fecha', 1], quick: ['Fecha', 'Interacciones básicas', 'ER básico', 'Alcance', 'VTR'],
      cols: cs.map(c => ({ id: c[0], w: c[1], num: c[3], get: o => { const x = c[2](o); return x[0] == null ? ['', x[1] === 'lnk' ? 'tx' : x[1]] : x; } })),
      rows: list.slice().sort((a, b) => (serial(a) || 0) - (serial(b) || 0) || a.p - b.p || a.i - b.i) }; };
  const resTab = (list, prev, pr, A, B, per) => {
    const prTxt = pr ? rangeTxt(pr) : '', hp = B ? [['Periodo anterior' + (prTxt ? ' · ' + prTxt : ''), 'hdR']] : [];
    const kRow = (name, x, meta, unit, px) => ({ k: name, c: [[name, 'b'], kpiC(x, meta), [meta / 100, 'pct'], x.v == null ? ['', 'mu'] : [+(x.v - meta).toFixed(2), 'pts'], [x.n, 'int'], [x.v == null ? `Sin ${unit} en el periodo` : x.v >= meta ? 'Cumple la meta' : 'Debajo de la meta', x.v != null && x.v >= meta ? 'ok' : 'lo'], ...(B ? [px.v == null ? ['', 'mu'] : [px.v / 100, 'pct']] : [])] });
    const mRow = (name, v, pv, st = 'int') => ({ k: name, c: [[name, 'b'], [v == null ? '' : v, st], ...(B ? [[pv == null ? '' : pv, st]] : [])] });
    const now = new Date(), p2 = x => String(x).padStart(2, '0'), stamp = `${p2(now.getDate())}/${p2(now.getMonth() + 1)}/${now.getFullYear()} ${p2(now.getHours())}:${p2(now.getMinutes())}`, note = t => ({ k: '', c: [[t, 'note']] });
    return { id: 'res', name: 'Resumen', kind: 'r', widths: [48, 17, 23, 18, 18, 24, 26],
      pre: [[['Samsung MX · redes sociales', 'ttl']], [[`${per} · ${pautaTxt()} · ${fltTxt()}`, 'sub']], [[`Generado el ${stamp} desde el tablero${DB.cut ? ' · base con corte al ' + DB.cut : ''} · Data & Planning`, 'sub']]],
      cols: [{ id: 'Metas de Data', head: [['Indicador', 'hd'], ['Valor', 'hdR'], ['Meta', 'hdR'], ['Diferencia en puntos', 'hdR'], ['Piezas que cuentan', 'hdR'], ['Estado', 'hd'], ...hp],
        rows: [kRow('ER básico · feed de Instagram', A.e, META.er, 'piezas de feed de Instagram', B && B.e), kRow('VTR · videos de 0 a 30 s', A.v, META.vtr, 'videos de 0 a 30 s', B && B.v)] },
      { id: 'El periodo en cifras', head: [['Medida', 'hd'], ['Valor', 'hdR'], ...hp],
        rows: [mRow('Interacciones básicas', A.basic, B && B.basic), mRow('Publicaciones', A.n, B && B.n), mRow('Con pauta', A.paid, B && B.paid), mRow('Orgánicas', A.n - A.paid, B && B.n - B.paid), mRow('Alcance', A.reach, B && B.reach), mRow('VTR total · todos los videos (contexto, sin meta)', vAll(list), B && vAll(prev), 'pct')] },
      { id: 'Cómo leer este libro', fix: 1, rows: [note('ER básico: promedio simple del ER básico de cada pieza de feed de Instagram. Es la única red con meta de ER; las Stories no cuentan.'), note('VTR: promedio simple del VTR de cada video de 0 a 30 segundos, en todas las redes con video. Las Stories no cuentan.'),
        note('Los porcentajes y las fechas son números de verdad: se pueden ordenar, filtrar y usar en fórmulas. En marino y negritas, lo que cumple la meta; en gris, lo que queda debajo.'), note(`Este libro respeta lo que estaba puesto en el tablero al exportar: ${per}, ${pautaTxt().toLowerCase()}, ${fltTxt() === 'Sin filtros' ? 'sin filtros' : fltTxt()}.`)] }] }; };

  function tables(o) {
    const yr = o.scope === 'year', r = yr ? [1, LAST] : range(), pr = yr ? null : prevRange(), list = pool(r), prev = pr ? pool(pr) : null, A = agg(list), B = prev ? agg(prev) : null, per = yr || S.pt === 'y' ? `Año ${YEAR}` : capF(rangeTxt(r)) + (r[1] >= 1 ? ' de ' + YEAR : ''), sc = `${per} · ${pautaTxt()}`;
    const ws = [...new Set(list.map(x => x.w))].sort((a, b) => a - b), ms = [...new Set(list.map(mo))].sort((a, b) => a - b);
    const T = [resTab(list, prev, pr, A, B, per), groupTab('red', 'Por red', 'Red', list, byDim(list, 'p'), sc), groupTab('fmt', 'Por formato', 'Formato', list, byDim(list, 'f'), sc), groupTab('cam', 'Por campaña', 'Campaña', list, byDim(list, 'c'), sc),
      ...(ms.length > 1 ? [groupTab('mes', 'Por mes', 'Mes', list, ms.map(m => [MESES[m], list.filter(x => mo(x) === m)]), sc, 1)] : []), ...(ws.length > 1 ? [groupTab('sem', 'Por semana', 'Semana', list, ws.map(w => [wkTxt(w), list.filter(x => x.w === w)]), sc, 1)] : []), postTab(list, o.cols === 'all')];
    const file = clean(`Samsung MX ${yr || S.pt === 'y' ? YEAR + ' completo' : per}${S.pauta === 'all' ? '' : ' ' + pautaTxt().toLowerCase()}${Object.keys(S.flt).some(k => S.flt[k].length) ? ' con filtros' : ''}`).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 _-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
    return { T, file, n: list.length, per };
  }

  /* ---- El libro de un pedido escrito (pedido.js lo lee). Trae solo lo que se pidió: las publicaciones con esas métricas, un corte por tiempo o por red cuando
     hay más de uno, los desgloses que se nombraron y un resumen que dice qué se pidió. No toma los filtros del tablero: la frase manda ---- */
  const PC = new Map(PCOLS.map(c => [c[0], c]));
  function reqTables(Q) {
    const list = PED.rows(Q), mets = Q.mets.map(k => PED.MI.get(k)), T = [], mi = PED.mix, us = (f, l = list) => [...new Set(l.map(f))].sort((a, b) => a - b), MT = i => cap1(PED.MN[i % 12 + 1]), cap1 = capF;
    const wT = w => w >= 1 ? 'S' + w : `S${w + PREVLAST} de ${YEAR - 1}`, ms = us(mi), ws = us(o => o.w), ys = us(PED.yOf), long = list.some(isVid), allV = !long && list.some(isVidAll), /* sin un solo video de 0 a 30 s en todo el pedido, el VTR es el de todos y así se rotula */ hd = m => m.id === 'VTR' ? !allV ? 'VTR · videos de 0 a 30 s' : 'VTR · todos los videos' : m.id;
    /* La meta solo pinta donde aplica: ER básico en feed de Instagram y VTR en videos de 0 a 30 s */
    const cell = (m, l, tot) => { const x = m.agg(l, allV), st = m.st; if (x.v == null) return ['', tot ? 'totT' : 'mu']; const v = st === 'pct' ? x.v / 100 : x.v, k = m.meta && !tot && (m.meta === 'er' ? l.every(o => o.p === IG) : l.some(isVid)); return [v, tot ? { int: 'totI', pct: 'totP', dec: 'totD' }[st] : k ? x.v >= META[m.meta] ? 'pctOk' : 'pctLo' : st]; };
    const per = capF(Q.pers.map(p => p.t).join(' y ')), what = [...new Set(Q.items.filter(x => ['ent', 'copy', 'p', 'f', 't', 'pa', 'inf'].includes(x.kind)).sort((a, b) => ORDK.indexOf(a.kind) - ORDK.indexOf(b.kind)).map(x => x.t))], sc = [...what, per].join(' · ');
    const gT = (id, name, dim, gs, time) => ({ id: 'g' + id, name, kind: 'g', time, pre: [[[`${dim} · ${sc}`, 'h2']], [[mets.some(m => m.meta) ? 'En marino y negritas, lo que cumple la meta de Data (ER básico 5% en feed de Instagram, VTR 25% en videos de 0 a 30 s).' : 'Total de cada renglón según lo que pediste.', 'sub']], null],
      cols: [{ id: dim, w: Math.min(46, Math.max(22, ...gs.map(g => String(g[0]).length + 3))), lock: 1, get: r => r.c[0] }, ...['Publicaciones', ...mets.map(hd)].map((t, i) => ({ id: t, w: Math.max(15, Math.min(26, t.length + 3)), num: 1, get: r => r.c[i + 1] }))],
      rows: gs.map(g => ({ k: String(g[0]), c: [[g[0], 'b'], [g[1].length, 'int'], ...mets.map(m => cell(m, g[1]))] })), total: { c: [['Total', 'totT'], [list.length, 'totI'], ...mets.map(m => cell(m, list, 1))] }, def: time ? [dim, 1] : [mets.length ? hd(mets[0]) : 'Publicaciones', -1], quick: [...new Set([time ? dim : 'Publicaciones', ...mets.slice(0, 3).map(hd)])] });
    const big = (k, f) => { const m = new Map(); list.forEach(o => { const i = f(o); (m.get(i) || m.set(i, []).get(i)).push(o); }); return [...m].map(([i, l]) => [k ? nm(k, i) : i, l]).sort((a, b) => b[1].length - a[1].length); };
    const G = { m: () => gT('mes', 'Por mes', 'Mes', ms.map(i => [MT(i) + (ys.length > 1 ? ' ' + Math.floor(i / 12) : ''), list.filter(o => mi(o) === i)]), 1), w: () => gT('sem', 'Por semana', 'Semana', ws.map(w => [wT(w), list.filter(o => o.w === w)]), 1),
      pa: () => gT('pa', 'Por pauta', 'Pauta', big(0, o => o.paid ? 'Con pauta' : 'Orgánico')), per: () => gT('per', 'Comparación', 'Periodo', Q.pers.map(p => [p.t, list.filter(p.test)]), 1) };
    const g = k => G[k] ? G[k]() : gT(k, 'Por ' + PED.GRP[k][0], PED.GRP[k][2], big(k, o => k === 'inf' ? o.inf ? 1 : 0 : o[k]));
    const own = Q.grp.map(g), auto = [...(Q.pers.length > 1 ? ['per'] : []), ...(ms.length > 1 ? ['m'] : ws.length > 1 ? ['w'] : []), ...(us(o => o.p).length > 1 ? ['p'] : [])].filter(k => !Q.grp.includes(k)).map(g);
    /* Publicaciones: lo que identifica a cada una, lo que se pidió y su liga */
    const base = ['Fecha', 'Red', 'Formato', 'Pauta', 'Campaña', 'Subcampaña', 'Producto', ...Q.xc.filter(k => PC.has(k))], ord = Q.order && PED.MI.get(Q.order[0]).id, C = (id, w, num, get) => ({ id, w, num, get });
    const pub = { id: 'pub', name: 'Publicaciones', kind: 'p', pre: [], total: null, def: ord ? [ord, Q.order[1]] : ['Fecha', 1], quick: ['Fecha', ...mets.slice(0, 5).map(m => m.id)], cols: [...base.map(k => PC.get(k)).map(c => C(c[0], c[1], c[3], o => { const x = c[2](o); return x[0] == null ? ['', x[1]] : x; })),
        ...mets.map(m => C(m.id, 14, 1, o => { const v = m.get(o); return v == null ? ['', m.st] : [m.st === 'pct' ? v / 100 : v, m.st]; })), C('Liga', 13, 0, o => PC.get('Liga')[2](o)), ...(Q.xc.some(k => /^Copy/.test(k)) ? [C('Copy (primeros 700 caracteres)', 60, 0, o => [o.copy || '', 'tx'])] : [])],
      rows: list.slice().sort((a, b) => (serial(a) || 0) - (serial(b) || 0) || a.p - b.p || a.i - b.i) };
    const now = new Date(), p2 = x => String(x).padStart(2, '0'), note = t => ({ k: '', c: [[t, 'note']] }), tags = Q.ents.map(e => { const by = {}; e.opts.forEach(x => x.on && (by[x.k] || (by[x.k] = [])).push(x.n)); return [e.t, Object.keys(by).map(k => PED.DIM[k][0] + ': ' + by[k].join(', ')).join(' · ')]; });
    const say = (k, v) => ({ k, c: [[k, 'b'], [v, 'sub']] }), kd = (k, n) => { const v = [...new Set(Q.items.filter(x => x.kind === k).map(x => x.t))]; return v.length ? [say(n, v.join(', '))] : []; };
    const res = { id: 'res', name: 'Resumen', kind: 'r', widths: [40, 17, 15, 20, 40, 14, 14], pre: [[['Samsung MX · redes sociales', 'ttl']], [[sc, 'sub']], [[`Generado el ${p2(now.getDate())}/${p2(now.getMonth() + 1)}/${now.getFullYear()} ${p2(now.getHours())}:${p2(now.getMinutes())} desde el tablero${DB.cut ? ' · base con corte al ' + DB.cut : ''} · Data & Planning`, 'sub']]],
      cols: [{ id: 'En cifras', head: [['Medida', 'hd'], ['Valor', 'hdR'], ['Meta', 'hdR'], ['Publicaciones con dato', 'hdR'], ['Cómo se calcula', 'hd']], rows: [{ k: 'Publicaciones', c: [['Publicaciones', 'b'], [list.length, 'int'], ['', 'mu'], ['', 'mu'], ['Las que cumplen todo lo pedido', 'mu']] }, ...mets.map(m => { const c = cell(m, list), mt = /^pct(Ok|Lo)$/.test(c[1]); return { k: hd(m), c: [[hd(m), 'b'], c, mt ? [META[m.meta] / 100, 'pct'] : ['', 'mu'], [m.agg(list, allV).n, 'int'], [m.id === 'VTR' && allV ? 'Promedio de todos los videos' : m.how, 'mu']] }; })] },
        { id: 'Lo que pediste', rows: [say('Tu frase', Q.raw.trim()), ...tags.map(([a, b]) => say(a, b)), ...kd('copy', 'Texto'), ...kd('p', 'Red'), ...kd('f', 'Formato'), say('Periodo', per), ...kd('t', 'Tipo de contenido'), ...kd('pa', 'Pauta'), ...kd('inf', 'Influencers'), ...kd('ord', 'Orden')] },
        { id: 'Cómo leer este libro', fix: 1, rows: [note('Los promedios son simples, publicación por publicación. Las Stories cuentan en las sumas y no en los porcentajes.'), note('Los porcentajes y las fechas son números de verdad: se pueden ordenar, filtrar y usar en fórmulas.'), note('Este libro sigue la frase de arriba, no los filtros que estaban puestos en el tablero.')] }] };
    const file = clean(`Samsung MX ${[...what, per].join(' ')}`).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 _-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80).trim();
    return { T: list.length ? [...own, pub, ...auto, res] : [], file, n: list.length, per, Q };
  }
  const ORDK = ['ent', 'copy', 'p', 'f', 't', 'pa', 'inf'];

  /* ---- Acomodo: se guarda en este navegador. t: orden de pestañas, x: pestañas fuera, n: nombres, s: por pestaña { c: orden de columnas o bloques, x: fuera, o: [columna, sentido] o 'hand', r: renglones a mano } ---- */
  const LK0 = 'smx-xls', empty = () => ({ t: null, x: {}, n: {}, s: {} });
  let L = empty(); try { const x = JSON.parse(localStorage.getItem(LK0)); if (x && x.s && x.x && x.n) L = x; } catch (e) {}
  /* Un pedido lleva su propio acomodo, que dura mientras la ventana está abierta; el guardado es el del libro del tablero */
  let LP = null; const ownL = on => { if (on && !LP) { LP = L; L = empty(); } else if (!on && LP) { L = LP; LP = null; } };
  const keep = () => { if (LP) return; try { localStorage.setItem(LK0, JSON.stringify(L)); } catch (e) {} };
  const cf = id => L.s[id] || (L.s[id] = {}), dirty = () => !!(L.t || Object.keys(L.x).length || Object.keys(L.n).length || Object.values(L.s).some(s => Object.keys(s).length));
  const ordBy = (arr, ids, key) => { if (!ids) return arr.slice(); const p = new Map(ids.map((x, i) => [x, i])); return arr.map((a, i) => [a, p.has(key(a)) ? p.get(key(a)) : 1e4 + i]).sort((a, b) => a[1] - b[1]).map(x => x[0]); };
  const tabsAll = T => ordBy(T, L.t, t => t.id), tabsOn = T => tabsAll(T).filter(t => !L.x[t.id]), nameOf = t => L.n[t.id] || t.name;
  const colsAll = t => { const a = ordBy(t.cols, (L.s[t.id] || {}).c, c => c.id), k = a.findIndex(c => c.lock); if (k > 0) a.unshift(a.splice(k, 1)[0]); return a; };
  const colsOn = t => { const x = (L.s[t.id] || {}).x || {}, a = colsAll(t).filter(c => c.lock || !x[c.id]); return a.length ? a : colsAll(t).slice(0, 1); };
  const sortOf = t => { const s = (L.s[t.id] || {}).o; return s === 'hand' ? 'hand' : s && t.cols.some(c => c.id === s[0]) ? s : t.def; };
  const rowsOf = t => { const s = sortOf(t); if (s === 'hand') return ordBy(t.rows, L.s[t.id].r, r => r.k); const c = t.cols.find(x => x.id === s[0]);
    if (t.time && c.lock || t.kind === 'p' && s[0] === 'Fecha') return s[1] > 0 ? t.rows.slice() : t.rows.slice().reverse();
    return t.rows.map((r, i) => [r, c.get(r)[0], i]).sort((a, b) => { const x = a[1], y = b[1], nx = x === '' || x == null, ny = y === '' || y == null; return nx || ny ? nx - ny || a[2] - b[2] : (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'es', { numeric: true })) * s[1] || a[2] - b[2]; }).map(x => x[0]); };
  /* La hoja ya acomodada. lim corta los renglones de la vista previa; mt dice qué renglones se pueden mover */
  function lay(t, lim = 1e9) {
    const name = nameOf(t);
    if (t.kind === 'r') { const rows = t.pre.slice(), mt = [], heights = { 0: 32 }, merges = ['A1:G1', 'A2:G2', 'A3:G3'], hr = (L.s[t.id] || {}).r || {};
      colsOn(t).forEach(b => { rows.push(null); rows.push([[b.id, 'h2']]); if (b.head) { heights[rows.length] = 34; rows.push(b.head); }
        (b.fix ? b.rows : ordBy(b.rows, hr[b.id], x => x.k)).forEach(x => { if (b.fix) { heights[rows.length] = 30; merges.push(`A${rows.length + 1}:G${rows.length + 1}`); } else mt[rows.length] = { g: b.id, k: x.k }; rows.push(x.c); }); });
      return { name, cols: t.widths, rows, heights, merges, mt, ids: [] }; }
    const cs = colsOn(t), all = rowsOf(t), body = all.slice(0, lim), h0 = t.pre.length, rows = [...t.pre, cs.map(c => [c.id, isNum(c) ? 'hdR' : 'hd']), ...body.map(r => cs.map(c => c.get(r)))], mt = [];
    if (t.kind === 'g') { body.forEach((r, i) => { mt[h0 + 1 + i] = { g: 'b', k: r.k }; }); rows.push(cs.map(c => c.get(t.total))); }
    return { name, cols: cs.map(c => c.w), ids: cs.map(c => c.id), rows, mt, head: h0, freeze: h0 + 1, freezeCols: t.kind === 'p' ? 1 : 0, heights: h0 ? { 0: 26, [h0]: 34 } : { [h0]: 34 }, filter: `A${h0 + 1}:${colN(cs.length - 1)}${h0 + 1 + all.length}`, merges: h0 ? ['A2:I2'] : [], more: all.length - body.length, total: all.length };
  }
  const build = o => { const b = tables(o); return { sheets: tabsOn(b.T).map(t => lay(t)), file: b.file + '.xlsx', n: b.n, per: b.per }; };
  window.xlsBuild = build; window.xlsBlob = bookBlob;

  /* ---- Arrastrar para ordenar: lo que se mueve sigue al cursor y los demás le abren lugar (solo transform). items = [{k, els, p, s}] ---- */
  let dragT = 0;
  function dragSort(e, { axis, items, i, min = 0, box, drop }) {
    if (e.button || !items[i]) return; const X = axis === 'x', at = ev => X ? ev.clientX : ev.clientY, sp = () => box ? (X ? box.scrollLeft : box.scrollTop) : 0, p0 = at(e), s0 = sp(), it = items[i]; let on = false, to = i, last = p0, raf = 0;
    const put = (x, d) => x.els.forEach(el => { el.style.transform = d ? `translate${X ? 'X' : 'Y'}(${d}px)` : ''; });
    const calc = () => { const d = last - p0 + sp() - s0; put(it, d); const a = it.p + d, b = a + it.s; let t = i; for (let j = i - 1; j >= min; j--) if (a < items[j].p + items[j].s / 2) t = j; for (let j = i + 1; j < items.length; j++) if (b > items[j].p + items[j].s / 2) t = j;
      if (t !== to) { to = t; items.forEach((x, j) => { if (j !== i) put(x, j > i && j <= to ? -it.s : j < i && j >= to ? it.s : 0); }); } };
    const edge = () => { raf = 0; if (!on || !box) return; const r = box.getBoundingClientRect(), a = X ? r.left : r.top, b = X ? r.right : r.bottom, v = last < a + 46 ? -(a + 46 - last) / 5 : last > b - 46 ? (last - b + 46) / 5 : 0; if (v) { box[X ? 'scrollLeft' : 'scrollTop'] += v; calc(); } raf = requestAnimationFrame(edge); };
    const mv = ev => { last = at(ev); if (!on) { if (Math.abs(last - p0) < 5) return; on = true; document.body.classList.add('xdr'); items.forEach((x, j) => x.els.forEach(el => el.classList.add(j === i ? 'xon' : 'xmv'))); raf = requestAnimationFrame(edge); } ev.preventDefault(); calc(); };
    const end = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); removeEventListener('keydown', esc1, true); cancelAnimationFrame(raf); if (!on) return; on = false; dragT = Date.now(); document.body.classList.remove('xdr');
      const ok = ev.type === 'pointerup' && to !== i; if (!ok) to = i; let d = 0; if (to > i) for (let j = i + 1; j <= to; j++) d += items[j].s; else for (let j = to; j < i; j++) d -= items[j].s;
      if (!ok) items.forEach((x, j) => j !== i && put(x, 0)); it.els.forEach(el => { el.classList.remove('xon'); el.classList.add('xmv'); }); put(it, d);
      setTimeout(() => { items.forEach(x => x.els.forEach(el => { el.classList.remove('xmv'); el.style.transform = ''; })); if (ok) { const k = items.map(x => x.k); k.splice(to, 0, k.splice(i, 1)[0]); drop(k); } }, RM ? 0 : 170); };
    const esc1 = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); ev.preventDefault(); end({ type: 'cancel' }); } };
    addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', end); addEventListener('pointercancel', end); addEventListener('keydown', esc1, true);
  }

  /* ---- Ventana: el libro a la izquierda, tal como se verá, y el acomodo a la derecha ---- */
  const KX = 5.9, KY = 1.22, GUT = 38, LIM = 60, IC = { eye: '<path d="M2.500 12S6 5.800 12 5.800 21.500 12 21.500 12 18 18.200 12 18.200 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>', off: '<path d="M4 4l16 16M9.500 6.100A9.300 9.300 0 0112 5.800c6 0 9.500 6.200 9.500 6.200a17 17 0 01-2.700 3.400M6 7.800A16.500 16.500 0 002.500 12S6 18.200 12 18.200a9 9 0 003.800-.8"/>', grip: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>' };
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  const val = (v, st) => { if (v === '' || v == null) return ''; if (typeof v !== 'number') return esc(v); const f = ST[st][3]; return f === 'pct' ? (v * 100).toFixed(2) + '%' : f === 'int' ? Math.round(v).toLocaleString('en-US') : f === 'dec' ? v.toFixed(1) : f === 'pts' ? (v > 0 ? '+' : '') + v.toFixed(2) : f === 'date' ? new Date((v - 25569) * 864e5).toISOString().slice(0, 10).split('-').reverse().join('/') : String(v); };
  const opt = { scope: 'view', cols: 'ess' };
  window.xlsOpen = (from, ask) => {
    window.xlsZip || (window.xlsZip = window.JSZip ? Promise.resolve() : smxLoad('vendor/pptxgen.bundle.js')); window.xlsZip.catch(() => { window.xlsZip = null; }); opt.scope = 'view'; ownL(false);
    openSheet(from, body => { const r = range(), perV = S.pt === 'y' ? `Año ${YEAR}` : capF(rangeTxt(r)) + (r[1] >= 1 ? ' de ' + YEAR : ''); let B = tables(opt), cur = '', file = null, R = { txt: '', ov: {} }, sg = '', UI = null;
      SH && SH.el.classList.add('xlS');
      body.innerHTML = `<div class="xlH"><div><h2 id="xlH"></h2><p class="note" id="xlS"></p></div>${S.pt === 'y' ? '' : `<div class="xlo" id="xlP" data-g="scope" role="group" aria-label="Periodo del libro"><button data-v="view">${esc(perV)}</button><button data-v="year">Todo ${YEAR}</button></div>`}<button class="btn" id="xlGo">Descargar Excel</button></div>
        <div class="xq" id="xlA"></div>
        <div class="xlM"><div class="xw"><div class="xwt"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3.500" width="16" height="17" rx="3"/><path d="M4 9h16M10 9v11.500M4 14.800h16"/></svg><label class="xfn"><input id="xlF" spellcheck="false" autocomplete="off" maxlength="80" aria-label="Nombre del archivo"><span>.xlsx</span></label><em id="xlN"></em></div>
          <div class="xg" id="xlG" tabindex="0" role="region" aria-label="Vista previa de la pestaña"><div class="xgi"></div></div><div class="xwb" id="xlB" role="tablist" aria-label="Pestañas del libro"></div></div>
          <aside class="xpn"><section><header><b>Pestañas</b><button class="lnk" id="xlR">Restablecer</button></header><div class="xll" id="xlT"></div></section>
            <section class="xpc"><header><b id="xlCt"></b></header><div class="xlo sm" id="xlE" data-g="cols"><button data-v="ess">Esenciales</button><button data-v="all">Todas</button></div><div class="xls" id="xlO"></div><div class="xll" id="xlC"></div></section>
            <p class="note xhp">Arrastra pestañas, columnas y renglones para moverlos, aquí o en la hoja. Un clic en un encabezado ordena; doble clic en una pestaña cambia su nombre.</p></aside></div>`;
      const G = $('#xlG', body), GI = $('.xgi', G), tb = () => B.T.find(t => t.id === cur); let geo = { x: [], y: [] };

      /* La hoja: una tira por columna, para que mover una columna sea mover una sola pieza */
      const sheet = how => { const t = tb(); if (!t) { GI.className = 'xgi'; GI.style.width = ''; $('#xlN', body).textContent = ''; if (B.Q && !B.n) { const y = UI.why(); GI.innerHTML = `<div class="xnone xzr"><b>No hay publicaciones con todo esto</b><p>${esc(y.t)}</p>${y.out.map(o => `<button data-free="${o.k}">${esc(o.t)}</button>`).join('')}</div>`; } else GI.innerHTML = '<p class="xnone">Deja al menos una pestaña a la vista.</p>'; return; }
        const s = lay(t, LIM), W = s.cols.map(w => Math.round(w * KX)), Y = s.rows.map((_, i) => Math.round((s.heights[i] || 18) * KY)), xs = []; let x = GUT; W.forEach(w => { xs.push(x); x += w; }); let y = 0; const ys = Y.map(h0 => { const a = y; y += h0; return a; }); geo = { x: xs, w: W, y: ys, h: Y, s };
        const old = how === 'flip' || how === 'build' ? new Map($$('.xco', GI).map(e => [e.dataset.c, e.offsetLeft])) : null, so = t.kind === 'r' ? null : sortOf(t), wide = {}; s.merges.forEach(m => { const q = m.match(/^A(\d+):([A-Z]+)/); wide[q[1] - 1] = W.slice(0, q[2].charCodeAt(0) - 64).reduce((a, b) => a + b, 0); });
        const cell = (c, i, ri) => { const st = c ? c[1] : '', hd = ri === s.head, a = hd && so !== 'hand' && so && so[0] === s.ids[i] ? `<svg class="xar${so[1] > 0 ? ' up' : ''}" viewBox="0 0 24 24"><path d="M12 5v14M6.500 13.500L12 19l5.500-5.500"/></svg>` : '', w = !i && wide[ri] ? `width:${wide[ri]}px;` : '';
          return `<div class="xc${st ? ' x-' + st : ''}${hd ? ' xhd' : ''}" style="${w}height:${Y[ri]}px"${s.mt[ri] ? ` data-r="${ri}"` : ''}${hd && st ? ' role="button" tabindex="0"' : ''}>${c ? hd ? `<span>${val(c[0], st)}</span>${a}` : val(c[0], st) : ''}</div>`; };
        GI.style.width = x + 'px'; GI.className = 'xgi xk' + t.kind;
        GI.innerHTML = `<div class="xgu"><div class="xcn"></div>${Y.map((h0, i) => `<div class="xrn${s.mt[i] ? ' mv' : ''}" style="height:${h0}px"${s.mt[i] ? ` data-r="${i}" title="Arrastra para mover este renglón"` : ''}>${i + 1}</div>`).join('')}</div>`
          + W.map((w, i) => `<div class="xco${s.freezeCols > i ? ' fz' : ''}" data-c="${esc(s.ids[i] || i)}" style="width:${w}px"><div class="xle">${colN(i)}</div>${s.rows.map((row, ri) => cell(row && row[i], i, ri)).join('')}</div>`).join('')
          + (s.more > 0 ? `<div class="xmo" style="top:${y + 22}px">y ${fmt(s.more)} ${s.more === 1 ? 'renglón' : 'renglones'} más en el archivo</div>` : '');
        $('#xlN', body).textContent = t.kind === 'r' ? '' : `${fmt(s.total)} ${s.total === 1 ? 'renglón' : 'renglones'} · ${s.ids.length} ${s.ids.length === 1 ? 'columna' : 'columnas'}`;
        if (RM) return; if (how === 'tab') { G.scrollTop = G.scrollLeft = 0; GI.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
        else if (how === 'fade') $$('.xco', GI).forEach(e => [...e.children].forEach((c, k) => k > s.head + 1 && k < 34 && c.animate([{ opacity: .15 }, { opacity: 1 }], { duration: 200, delay: (k - s.head) * 7, fill: 'backwards' })));
        else if (how === 'build') $$('.xco', GI).forEach((e, i) => { const a = old.get(e.dataset.c); if (a == null) [...e.children].forEach((c, k) => k < 32 && c.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: Math.min(i, 12) * 26 + k * 9, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); else if (a !== e.offsetLeft) e.animate([{ transform: `translateX(${a - e.offsetLeft}px)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
        else if (old) $$('.xco', GI).forEach(e => { const a = old.get(e.dataset.c); if (a == null) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 }); else if (a !== e.offsetLeft) e.animate([{ transform: `translateX(${a - e.offsetLeft}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); }); };

      /* Listas de la derecha: mismo renglón para pestañas y para columnas */
      const li = (k, n, off, lock, one, on) => `<div class="xi${off ? ' off' : ''}${on ? ' on' : ''}" data-k="${esc(k)}"><button class="xgp" aria-label="Mover ${esc(n)}: arrastra o usa las flechas arriba y abajo"${lock ? ' disabled' : ''}>${svg('grip')}</button><button class="xnm">${esc(n)}</button>${lock || one ? '' : `<button class="xey" aria-pressed="${!off}" aria-label="${off ? 'Mostrar' : 'Quitar'} ${esc(n)}">${svg(off ? 'off' : 'eye')}</button>`}</div>`;
      const tabs = () => { const on = tabsOn(B.T); if (!on.some(t => t.id === cur)) cur = on.length ? on[0].id : '';
        $('#xlB', body).innerHTML = on.map(t => `<button role="tab" class="xtb" data-k="${t.id}" aria-selected="${t.id === cur}" title="Doble clic para cambiar el nombre">${esc(nameOf(t))}</button>`).join('');
        $('#xlT', body).innerHTML = tabsAll(B.T).map(t => li(t.id, nameOf(t), L.x[t.id], 0, on.length === 1 && !L.x[t.id], t.id === cur)).join(''); };
      const panel = () => { const t = tb(); $('.xpc', body).hidden = !t; if (!t) return; const x = (L.s[t.id] || {}).x || {}, on = colsOn(t).length;
        $('#xlCt', body).textContent = t.kind === 'r' ? 'Bloques del resumen' : `Columnas de ${nameOf(t)}`; $('#xlE', body).hidden = t.kind !== 'p' || !!B.Q; $('#xlC', body).innerHTML = colsAll(t).map(c => li(c.id, c.id, x[c.id] && !c.lock, c.lock, on === 1 && !x[c.id])).join('');
        const so = t.kind === 'r' ? null : sortOf(t), q = so && so !== 'hand' && !t.quick.includes(so[0]) ? [...t.quick, so[0]] : t.quick; $('#xlO', body).innerHTML = so ? '<span>Ordenar por</span>' + q.map(c => { const a = so !== 'hand' && so[0] === c; return `<button data-s="${esc(c)}" aria-pressed="${a}">${esc(c.split(' · ')[0])}${a ? `<svg class="xar${so[1] > 0 ? ' up' : ''}" viewBox="0 0 24 24"><path d="M12 5v14M6.500 13.500L12 19l5.500-5.500"/></svg>` : ''}</button>`; }).join('') + (so === 'hand' ? '<button aria-pressed="true" disabled>A mano</button>' : '') : ''; };
      const sync = () => { $$('.xlo button', body).forEach(b => b.setAttribute('aria-pressed', opt[b.parentNode.dataset.g] === b.dataset.v)); { const q = !!B.Q, p = $('#xlP', body); if (p) p.hidden = q; $('#xlS', body).textContent = q ? 'Tu pedido manda: aquí no se aplican los filtros del tablero' : `${pautaTxt()} · ${fltTxt()}`; } $('#xlH', body).textContent = B.n ? `${fmt(B.n)} ${B.n === 1 ? 'publicación' : 'publicaciones'}, así se verá tu Excel` : B.Q ? 'Tu pedido no encontró publicaciones' : 'No hay publicaciones con este periodo y estos filtros';
        $('#xlR', body).hidden = !dirty(); $('#xlGo', body).disabled = !(B.n && cur); if (file == null) $('#xlF', body).value = B.file; };
      const all = how => { tabs(); panel(); sheet(how); sync(); }, done = how => { keep(); all(how); };
      const pick = k => { if (k === cur) return; cur = k; $$('.xtb', body).forEach(b => b.setAttribute('aria-selected', b.dataset.k === k)); $$('#xlT .xi', body).forEach(b => b.classList.toggle('on', b.dataset.k === k)); panel(); sheet('tab'); };
      const sortBy = c => { const t = tb(), s = sortOf(t), d = t.cols.find(x => x.id === c); if (!d) return; cf(t.id).o = s !== 'hand' && s[0] === c ? [c, -s[1]] : [c, d.num ? -1 : 1]; if (JSON.stringify(cf(t.id).o) === JSON.stringify(t.def)) delete cf(t.id).o; done('fade'); };
      const saveCols = (t, ids) => { const had = cf(t.id).c || [], now = new Set(t.cols.map(c => c.id)); cf(t.id).c = [...ids, ...had.filter(x => !now.has(x))]; };
      const toggle = (id, k) => { const o = id ? cf(id) : L; o.x = o.x || {}; if (o.x[k]) delete o.x[k]; else o.x[k] = 1; if (id && !Object.keys(o.x).length) delete o.x; };
      const moveRow = (t, g, ks) => { const c = cf(t.id); if (t.kind === 'r') (c.r = c.r || {})[g] = ks; else { c.r = ks; c.o = 'hand'; } };
      const rename = b => { const t = B.T.find(x => x.id === b.dataset.k); if (!t || $('input', b)) return; const w = b.offsetWidth, i = h(`<input maxlength="31" aria-label="Nombre de la pestaña" style="width:${Math.max(96, w - 20)}px">`); i.value = nameOf(t); b.replaceChildren(i); i.focus(); i.select(); let end = 0;
        const fin = ok => { if (end++) return; const v = clean(i.value).replace(/[\[\]:*?\/\\]/g, '-').trim(); if (ok) { if (v && v !== t.name) L.n[t.id] = v; else delete L.n[t.id]; } done(); }; i.addEventListener('blur', () => fin(1)); i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') fin(1); else if (e.key === 'Escape') { e.preventDefault(); fin(0); } }); };

      body.addEventListener('pointerdown', e => { const q = s => e.target.closest(s), mouse = e.pointerType !== 'touch', t = tb(); if (e.target.tagName === 'INPUT') return;
        const tabB = q('.xtb'); if (tabB && mouse) { const a = $$('.xtb', body); return dragSort(e, { axis: 'x', box: $('#xlB', body), i: a.indexOf(tabB), items: a.map(b => ({ k: b.dataset.k, els: [b], p: b.offsetLeft, s: b.offsetWidth })), drop: ks => { L.t = tabsAll(B.T).filter(x => L.x[x.id]).reduce((l, x) => { const p = tabsAll(B.T).findIndex(y => y.id === x.id); l.splice(p, 0, x.id); return l; }, ks); done(); } }); }
        const row = q('.xi'); if (row && !q('.xey') && (mouse || q('.xgp'))) { const box = row.parentNode, a = $$('.xi', box), i = a.indexOf(row), lk = $('.xgp', a[0]).disabled ? 1 : 0; if (i < lk) return; const cols = box.id === 'xlC';
          return dragSort(e, { axis: 'y', box, i, min: lk, items: a.map(b => ({ k: b.dataset.k, els: [b], p: b.offsetTop, s: b.offsetHeight })), drop: ks => { cols ? saveCols(t, ks) : (L.t = ks); done(cols ? 'flip' : ''); } }); }
        if (!mouse || !t) return;
        const co = q('.xco'), rn = q('.xrn.mv');
        if (rn) { const m = geo.s.mt, me = m[+rn.dataset.r], ix = m.map((x, i) => x && x.g === me.g ? i : -1).filter(i => i >= 0); e.preventDefault();
          return dragSort(e, { axis: 'y', box: G, i: ix.indexOf(+rn.dataset.r), items: ix.map(i => ({ k: m[i].k, els: $$(`[data-r="${i}"]`, GI), p: geo.y[i], s: geo.h[i] })), drop: ks => { moveRow(t, me.g, ks); done(); } }); }
        if (co && t.kind !== 'r' && q('.xle,.xhd')) { const a = $$('.xco', GI), lk = colsOn(t)[0].lock ? 1 : 0, i = a.indexOf(co); if (i < lk) return; e.preventDefault();
          dragSort(e, { axis: 'x', box: G, i, min: lk, items: a.map((b, j) => ({ k: b.dataset.c, els: [b], p: geo.x[j], s: geo.w[j] })), drop: ks => { const x = (L.s[t.id] || {}).x || {}, full = colsAll(t).map(c => c.id); full.forEach((id, p) => { if (x[id]) ks.splice(Math.min(p, ks.length), 0, id); }); saveCols(t, ks); done(); } }); } });

      body.addEventListener('click', async e => { if (Date.now() - dragT < 250) return; const q = s => e.target.closest(s), b = q('button'), t = tb();
        const hd = q('.xhd'); if (hd && !hd.closest('.xkr')) return sortBy(hd.closest('.xco').dataset.c); if (!b || !body.contains(b)) return;
        if (b.classList.contains('xtb')) return pick(b.dataset.k);
        const row = b.closest('.xi'), g = b.parentNode.dataset.g;
        if (row) { const k = row.dataset.k, cols = row.parentNode.id === 'xlC';
          if (b.classList.contains('xey')) { const lst = row.parentNode, y = lst.scrollTop; toggle(cols ? t.id : null, k); if (!cols && !L.x[k]) cur = k; const bf = cur; done(cols ? 'flip' : 'tab'); lst.scrollTop = y; const n = $$('.xi', $(cols ? '#xlC' : '#xlT', body)).find(x => x.dataset.k === k); n && $('.xey', n) && $('.xey', n).focus({ preventScroll: true }); return bf; }
          if (b.classList.contains('xnm')) { if (!cols) { if (L.x[k]) toggle(null, k), cur = '', keep(), (cur = k), all('tab'); else pick(k); } else if (t.kind !== 'r') { const i = geo.s.ids.indexOf(k); if (i >= 0) { G.scrollTo({ left: Math.max(0, geo.x[i] - G.clientWidth / 2 + geo.w[i] / 2), behavior: RM ? 'auto' : 'smooth' }); const c = $$('.xco', GI)[i]; c.classList.remove('hi'); void c.offsetWidth; c.classList.add('hi'); } } }
          return; }
        if (g) { opt[g] = b.dataset.v; B = tables(opt); all('tab'); } else if (b.dataset.free) UI.free(b.dataset.free); else if (b.dataset.s) sortBy(b.dataset.s);
        else if (b.id === 'xlR') { L = empty(); if (!LP) try { localStorage.removeItem(LK0); } catch (x) {} all('flip'); }
        else if (b.id === 'xlGo') { b.disabled = true; b.textContent = 'Armando el libro…'; const nameF = clean($('#xlF', body).value).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\.xlsx$/i, '').trim() || B.file;
          try { const blob = await bookBlob(tabsOn(B.T).map(x => lay(x))), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nameF + '.xlsx'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); UI.keep(); xpToast('Listo: Excel descargado'); closeSheet(); }
          catch (err) { console.error(err); window.xlsZip = null; xpToast('No se pudo armar el Excel. Intenta de nuevo.', true); b.textContent = 'Descargar Excel'; sync(); } } });
      body.addEventListener('dblclick', e => { const b = e.target.closest('.xtb'); b && rename(b); });
      body.addEventListener('input', e => { if (e.target.id === 'xlF') file = e.target.value; });
      /* Con teclado: flechas sobre el asa de una lista, Enter en un encabezado, F2 en una pestaña */
      body.addEventListener('keydown', e => { const gp = e.target.closest('.xgp'), hd = e.target.closest('.xhd'), xtb = e.target.closest('.xtb');
        if (hd && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return sortBy(hd.closest('.xco').dataset.c); } if (xtb && e.key === 'F2') { e.preventDefault(); return rename(xtb); }
        const d = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0; if (!gp || !d) return; e.preventDefault(); const row = gp.closest('.xi'), box = row.parentNode, id = box.id, ks = $$('.xi', box).map(x => x.dataset.k), i = ks.indexOf(row.dataset.k), lk = $('.xgp', box).disabled ? 1 : 0, j = i + d; if (j < lk || j >= ks.length) return;
        ks.splice(j, 0, ks.splice(i, 1)[0]); id === 'xlC' ? saveCols(tb(), ks) : (L.t = ks); done(id === 'xlC' ? 'flip' : ''); const n = $$('.xi', $('#' + id, body))[j]; n && $('.xgp', n).focus(); });
      /* La frase cambió: se vuelve a leer y el libro se rearma en su lugar. Mientras se escribe, solo se pinta si lo entendido cambió */
      const ask1 = (txt, ov, o = {}) => { R = { txt, ov: ov || {} }; const q = txt.trim() ? PED.parse(txt, { ov: R.ov, live: o.live }) : null, on = !!(q && q.any), s = q ? JSON.stringify([on && q.items.map(x => [x.kind, x.id, x.not, x.t, x.or, x.p && x.p.t, x.opts && x.opts.filter(z => z.on).map(z => z.key)]), q.mets, !o.live && q.miss.map(m => m.t)]) : ''; if (s === sg) { if (q) UI.draw(q, o.live); return; } sg = s;
        const was = new Set(B.T.map(t => t.id)), wasQ = !!B.Q; if (on !== wasQ) { ownL(on); file = null; } B = on ? reqTables(q) : tables(opt); UI.draw(q, o.live);
        if (on !== wasQ || !was.size) cur = B.T.length ? B.T[0].id : ''; else if (on) { const nw = B.T.find(t => q.grp.length && t.kind === 'g' && !was.has(t.id) && t.id === B.T[Math.min(q.grp.length, B.T.length) - 1].id); if (nw) cur = nw.id; }
        all('build'); };
      UI = PED.mount($('#xlA', body), { get: () => R, set: ask1 }); UI.draw(null); all(); if (ask) UI.send(ask, {}); else if (!TCH) setTimeout(() => body.isConnected && UI.focus(), 60); }, 'Exportar a Excel', { w: 1360, h: 860 }); };
})();
