/* ===== Exportar a Excel =====
   Arma un libro .xlsx dentro del navegador, sin enviar nada fuera: resumen contra las metas de Data, cortes por red, formato, campaña y tiempo,
   y las publicaciones una por renglón con su liga. Respeta el periodo, la pauta y los filtros del centro de control.
   El libro lleva formato propio (encabezados, porcentajes y fechas de verdad, renglón fijo, filtros, anchos), cosa que la exportación anterior no tenía.
   Las cifras salen de las mismas funciones del tablero (vtrOf, erOf, pool): VTR = promedio de los videos de 0 a 30 s; ER básico = promedio del feed de Instagram.
   Se carga solo cuando se pide; para comprimir usa JSZip, que ya viene dentro de vendor/pptxgen.bundle.js. */
(() => {
  const K = { ink: '0C0E14', ink2: '565C6B', ink3: '636978', soft: 'F3F4F7', line: 'E6E7EB', accent: '2441E0', white: 'FFFFFF' };
  /* Texto seguro para XML: sin caracteres de control ni mitades de emoji */
  const clean = s => Array.from(String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')).filter(c => { const k = c.charCodeAt(0); return c.length > 1 || k < 0xD800 || k > 0xDFFF; }).join('');
  const X = s => clean(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const colN = n => { let s = ''; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; };

  /* ---- Estilos: se declaran por nombre y el libro arma sus tablas de tipografías, rellenos, bordes y formatos ---- */
  const FONTS = [['Montserrat', 10, K.ink, 0, 0], ['Montserrat', 10, K.white, 1, 0], ['Poppins', 18, K.ink, 1, 0], ['Montserrat', 10, K.ink2, 0, 0], ['Montserrat', 10, K.ink, 1, 0], ['Montserrat', 10, K.accent, 0, 1], ['Montserrat', 10, K.accent, 1, 0], ['Montserrat', 9, K.ink3, 0, 0], ['Poppins', 12, K.ink, 1, 0]];
  const FILLS = [null, null, K.ink, K.soft], BORDERS = [null, ['bottom', K.line], ['top', K.ink]];
  const FMT = { int: [164, '#,##0'], pct: [165, '0.00%'], date: [166, 'dd/mm/yyyy'], dec: [167, '0.0'], pts: [168, '+0.00;-0.00;0.00'] };
  /* nombre: [tipografía, relleno, borde, formato, alineación horizontal, ajustar texto] */
  const ST = { def: [0, 0, 0, 0, '', 0], ttl: [2, 0, 0, 0, '', 0], sub: [3, 0, 0, 0, '', 0], h2: [8, 0, 0, 0, '', 0], note: [7, 0, 0, 0, '', 1],
    hd: [1, 2, 0, 0, 'left', 1], hdR: [1, 2, 0, 0, 'right', 1],
    tx: [0, 0, 1, 0, 'left', 0], txW: [0, 0, 1, 0, 'left', 1], mu: [3, 0, 1, 0, 'left', 0], b: [4, 0, 1, 0, 'left', 0], lnk: [5, 0, 1, 0, 'left', 0],
    int: [0, 0, 1, 'int', 'right', 0], pct: [0, 0, 1, 'pct', 'right', 0], date: [0, 0, 1, 'date', 'left', 0], dec: [0, 0, 1, 'dec', 'right', 0], pts: [0, 0, 1, 'pts', 'right', 0],
    pctOk: [6, 0, 1, 'pct', 'right', 0], pctLo: [3, 0, 1, 'pct', 'right', 0], ok: [6, 0, 1, 0, 'left', 0], lo: [3, 0, 1, 0, 'left', 0],
    totT: [4, 3, 2, 0, 'left', 0], totI: [4, 3, 2, 'int', 'right', 0], totP: [4, 3, 2, 'pct', 'right', 0] };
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
  const groupSheet = (name, dim, list, groups, scopeTxt) => { const rows = [[[`${dim} · ${scopeTxt}`, 'h2']], [['En azul, lo que cumple la meta de Data (ER básico 5%, VTR 25%); en gris, lo que queda debajo. El ER básico solo aplica al feed de Instagram.', 'sub']], null,
      [[dim, 'hd'], ...GH.map(t => [t, 'hdR'])]]; groups.forEach(g => rows.push(gRow(g[0], agg(g[1])))); rows.push(gRow('Total', agg(list), 1));
    return { name, cols: [Math.min(46, Math.max(22, ...groups.map(g => String(g[0]).length + 3))), 15, 12, 20, 26, 24, 16, 22, 18], rows, freeze: 4, heights: { 0: 26, 3: 34 }, filter: `A4:${colN(GH.length)}${4 + groups.length}`, merges: ['A2:I2'] }; };
  const byDim = (list, k) => { const m = new Map(); list.forEach(o => { const i = k === 'm' ? mo(o) : o[k]; (m.get(i) || m.set(i, []).get(i)).push(o); }); return [...m.entries()].map(([i, l]) => [nm(k, i), l]).sort((a, b) => b[1].reduce((x, o) => x + (o.basic || 0), 0) - a[1].reduce((x, o) => x + (o.basic || 0), 0)); };
  const PCOLS = [['Fecha', 12, o => [serial(o), 'date']], ['Semana', 9, o => [o.w >= 1 ? o.w : o.w + PREVLAST, 'int']], ['Red', 13, o => [PL[o.p], 'tx']], ['Formato', 14, o => [FM[o.f], 'tx']], ['Pauta', 11, o => [o.paid ? 'Con pauta' : 'Orgánico', 'tx']],
    ['Tipo de contenido', 16, o => [raw('t', o.t), 'tx']], ['Campaña', 26, o => [raw('c', o.c), 'tx']], ['Subcampaña', 22, o => [raw('sc', o.sc), 'tx']], ['Etapa', 14, o => [raw('e', o.e), 'tx']], ['Producto', 20, o => [raw('pr', o.pr), 'tx']], ['Influencer', 11, o => [o.inf ? 'Sí' : 'No', 'tx']],
    ['Duración (s)', 11, o => [o.dur, 'int']], ['Interacciones básicas', 14, o => [o.basic, 'int']], ['ER básico', 11, o => [f100(o.er), 'pct']], ['Alcance', 14, o => [o.reach, 'int']], ['VTR', 11, o => [f100(o.vtr), 'pct']], ['Liga', 13, o => o.link ? ['Abrir pieza', 'lnk', o.link] : ['', 'tx']]];
  const XCOLS = [['Impresiones', 'imp', 'int'], ['Views', 'views', 'int'], ['Interacciones totales', 'it', 'int'], ['Reacciones', 'rx', 'int'], ['Comentarios', 'cmt', 'int'], ['Compartidos', 'sh', 'int'], ['Guardados', 'sv', 'int'], ['Clics', 'clk', 'int'], ['Tiempo promedio de vista', 'tw', 'dec'],
    ['ER Views', 'erv', 'pct'], ['ER LAO', 'erl', 'pct'], ['CTR', 'ctr', 'pct'], ['Tasa de recomendación', 'trec', 'pct'], ['Tasa de conversación', 'tcon', 'pct'], ['Alcance de seguidores', 'rf', 'int'], ['Alcance de no seguidores', 'rnf', 'int'], ['Repost', 'rp', 'int'], ['Nuevos seguidores', 'nf', 'int']];
  const postSheet = (list, full, scopeTxt) => { const cols = PCOLS.slice(); if (full) { XCOLS.forEach(x => cols.push([x[0], 14, o => [x[2] === 'pct' ? f100(o[x[1]]) : o[x[1]], x[2]]])); (DB.labs || []).forEach((n, i) => cols.push([n, 18, o => [o.lab ? o.lab[i] : '', 'tx']])); cols.push(['Copy (primeros 700 caracteres)', 60, o => [o.copy || '', 'tx']]); }
    const srt = list.slice().sort((a, b) => (serial(a) || 0) - (serial(b) || 0) || a.p - b.p || a.i - b.i);
    return { name: 'Publicaciones', cols: cols.map(c => c[1]), rows: [cols.map((c, i) => [c[0], i >= 11 && i <= 15 ? 'hdR' : 'hd']), ...srt.map(o => cols.map(c => { const x = c[2](o); return x[0] == null ? ['', x[1] === 'lnk' ? 'tx' : x[1]] : x; }))], freeze: 1, freezeCols: 1, heights: { 0: 34 }, filter: `A1:${colN(cols.length - 1)}${srt.length + 1}` }; };

  function build(o) {
    const r = o.scope === 'year' ? [1, LAST] : range(), pr = o.scope === 'year' ? null : prevRange(), list = pool(r), prev = pr ? pool(pr) : null, A = agg(list), B = prev ? agg(prev) : null, per = o.scope === 'year' ? `Año ${YEAR}` : S.pt === 'y' ? `Año ${YEAR}` : rangeTxt(r) + (r[1] >= 1 ? ' de ' + YEAR : ''), scopeTxt = `${per} · ${pautaTxt()}`, sheets = [];
    if (o.tabs.res) { const prTxt = pr ? rangeTxt(pr) : '', hp = B ? [['Periodo anterior' + (prTxt ? ' · ' + prTxt : ''), 'hdR']] : [];
      const kRow = (name, x, meta, unit, px) => [[name, 'b'], kpiC(x, meta), [meta / 100, 'pct'], x.v == null ? ['', 'mu'] : [+(x.v - meta).toFixed(2), 'pts'], [x.n, 'int'], [x.v == null ? `Sin ${unit} en el periodo` : x.v >= meta ? 'Cumple la meta' : 'Debajo de la meta', x.v != null && x.v >= meta ? 'ok' : 'lo'], ...(B ? [px.v == null ? ['', 'mu'] : [px.v / 100, 'pct']] : [])];
      const mRow = (name, v, pv, st = 'int') => [[name, 'b'], [v == null ? '' : v, st], ...(B ? [[pv == null ? '' : pv, st]] : [])];
      const now = new Date(), stamp = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const rows = [[['Samsung MX · redes sociales', 'ttl']], [[`${per} · ${pautaTxt()} · ${fltTxt()}`, 'sub']], [[`Generado el ${stamp} desde el tablero${DB.cut ? ' · base con corte al ' + DB.cut : ''} · Data & Planning`, 'sub']], null,
        [['Metas de Data', 'h2']], [['Indicador', 'hd'], ['Valor', 'hdR'], ['Meta', 'hdR'], ['Diferencia en puntos', 'hdR'], ['Piezas que cuentan', 'hdR'], ['Estado', 'hd'], ...hp],
        kRow('ER básico · feed de Instagram', A.e, META.er, 'piezas de feed de Instagram', B && B.e), kRow('VTR · videos de 0 a 30 s', A.v, META.vtr, 'videos de 0 a 30 s', B && B.v), null,
        [['El periodo en cifras', 'h2']], [['Medida', 'hd'], ['Valor', 'hdR'], ...hp],
        mRow('Publicaciones', A.n, B && B.n), mRow('Con pauta', A.paid, B && B.paid), mRow('Orgánicas', A.n - A.paid, B && B.n - B.paid), mRow('Interacciones básicas', A.basic, B && B.basic), mRow('Alcance', A.reach, B && B.reach),
        mRow('VTR total · todos los videos (contexto, sin meta)', vAll(list), B && vAll(prev), 'pct'), null,
        [['Cómo leer este libro', 'h2']],
        [['ER básico: promedio simple del ER básico de cada pieza de feed de Instagram. Es la única red con meta de ER; las Stories no cuentan.', 'note']], [['VTR: promedio simple del VTR de cada video de 0 a 30 segundos, en todas las redes con video. Las Stories no cuentan.', 'note']],
        [['Los porcentajes y las fechas son números de verdad: se pueden ordenar, filtrar y usar en fórmulas. En azul, lo que cumple la meta; en gris, lo que queda debajo.', 'note']],
        [[`Este libro respeta lo que estaba puesto en el tablero al exportar: ${per}, ${pautaTxt().toLowerCase()}, ${fltTxt().toLowerCase()}.`, 'note']]];
      const nr = rows.length, mg = ['A1:G1', 'A2:G2', 'A3:G3']; for (let i = nr - 4; i < nr; i++) mg.push(`A${i + 1}:G${i + 1}`);
      sheets.push({ name: 'Resumen', cols: [48, 16, 12, 20, 20, 24, 26], rows, heights: { 0: 32, 5: 34, [nr - 4]: 30, [nr - 3]: 30, [nr - 2]: 30, [nr - 1]: 30 }, merges: mg }); }
    if (o.tabs.red) sheets.push(groupSheet('Por red', 'Red', list, byDim(list, 'p'), scopeTxt));
    if (o.tabs.fmt) sheets.push(groupSheet('Por formato', 'Formato', list, byDim(list, 'f'), scopeTxt));
    if (o.tabs.cam) sheets.push(groupSheet('Por campaña', 'Campaña', list, byDim(list, 'c'), scopeTxt));
    if (o.tabs.tie) { const ws = [...new Set(list.map(x => x.w))].sort((a, b) => a - b), ms = [...new Set(list.map(mo))].sort((a, b) => a - b);
      if (ms.length > 1) sheets.push(groupSheet('Por mes', 'Mes', list, ms.map(m => [MESES[m], list.filter(x => mo(x) === m)]), scopeTxt));
      if (ws.length > 1) sheets.push(groupSheet('Por semana', 'Semana', list, ws.map(w => [wkTxt(w), list.filter(x => x.w === w)]), scopeTxt)); }
    if (o.tabs.pub) sheets.push(postSheet(list, o.cols === 'all', scopeTxt));
    const file = clean(`Samsung MX ${o.scope === 'year' || S.pt === 'y' ? YEAR + ' completo' : per}${S.pauta === 'all' ? '' : ' ' + pautaTxt().toLowerCase()}${Object.keys(S.flt).some(k => S.flt[k].length) ? ' con filtros' : ''}`).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 _-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) + '.xlsx';
    return { sheets, file, n: list.length, per, A };
  }
  window.xlsBuild = build; window.xlsBlob = bookBlob;

  /* ---- Diálogo ---- */
  const TABS = [['res', 'Resumen contra metas'], ['red', 'Por red'], ['fmt', 'Por formato'], ['cam', 'Por campaña'], ['tie', 'Por semana y por mes'], ['pub', 'Publicaciones, una por renglón']];
  let last = null;
  window.xlsOpen = from => { const o = last || (last = { scope: 'view', cols: 'ess', tabs: { res: 1, red: 1, fmt: 1, cam: 1, tie: 1, pub: 1 } }); o.scope = 'view';
    window.xlsZip || (window.xlsZip = window.JSZip ? Promise.resolve() : smxLoad('vendor/pptxgen.bundle.js')); window.xlsZip.catch(() => { window.xlsZip = null; });
    openSheet(from, body => { const r = range(), perV = S.pt === 'y' ? `Año ${YEAR}` : rangeTxt(r) + (r[1] >= 1 ? ' de ' + YEAR : '');
      body.innerHTML = `<div><div class="eyebrow">Se arma en tu navegador · nada sale de aquí</div><h2 id="xlH"></h2></div>
        <div class="xlb"><div class="xlr"><span>Periodo</span><div class="xlo" data-g="scope"><button data-v="view">Lo que estoy viendo · ${esc(perV)}</button>${S.pt === 'y' ? '' : `<button data-v="year">Todo ${YEAR}</button>`}</div></div>
          <div class="xlr"><span>Se respeta</span><p>${esc(pautaTxt())} · ${esc(fltTxt())}</p></div>
          <div class="xlr"><span>Pestañas</span><div class="xlo" data-g="tabs">${TABS.map(t => `<button data-v="${t[0]}">${t[1]}</button>`).join('')}</div></div>
          <div class="xlr" id="xlC"><span>Columnas de las publicaciones</span><div class="xlo" data-g="cols"><button data-v="ess">Esenciales · 17 columnas</button><button data-v="all">Todas · con medidas de apoyo, etiquetas creativas y copy</button></div></div></div>
        <div class="xlf"><p class="note">Los porcentajes y las fechas van como números: se pueden ordenar, filtrar y usar en fórmulas. Cada publicación lleva su liga.</p><button class="btn" id="xlGo">Descargar Excel</button></div>`;
      if (S.pt === 'y') o.scope = 'view';
      /* El diálogo se arma una vez; cada toque solo cambia estados y textos */
      const sync = () => { const n = pool(o.scope === 'year' ? [1, LAST] : r).length, any = TABS.some(t => o.tabs[t[0]]);
        $$('.xlo button', body).forEach(b => { const g = b.parentNode.dataset.g; b.setAttribute('aria-pressed', g === 'tabs' ? !!o.tabs[b.dataset.v] : o[g] === b.dataset.v); });
        $('#xlH', body).textContent = n ? `${fmt(n)} ${n === 1 ? 'publicación' : 'publicaciones'} en un libro con formato, listo para Excel o Google Sheets` : 'No hay publicaciones con este periodo y estos filtros';
        $('#xlC', body).classList.toggle('off', !o.tabs.pub); $('#xlGo', body).disabled = !(n && any); };
      sync();
      body.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b || !body.contains(b)) return; const g = b.parentNode.dataset.g;
        if (g === 'scope' || g === 'cols') { o[g] = b.dataset.v; sync(); } else if (g === 'tabs') { o.tabs[b.dataset.v] = o.tabs[b.dataset.v] ? 0 : 1; sync(); }
        else if (b.id === 'xlGo') { b.disabled = true; b.textContent = 'Armando el libro…';
          try { const bk = build(o), blob = await bookBlob(bk.sheets), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = bk.file; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); xpToast('Listo: Excel descargado'); closeSheet(); }
          catch (err) { console.error(err); window.xlsZip = null; xpToast('No se pudo armar el Excel. Intenta de nuevo.', true); b.textContent = 'Descargar Excel'; sync(); } } });
    }, 'Exportar a Excel', { w: 760, h: 560 }); };
})();
