/* ===== Exportar como imagen =====
   Cualquier tarjeta o lámina se vuelve un PNG dentro del navegador, sin librerías y sin enviar nada fuera:
   se copia la tarjeta a un marco con logos, periodo y fuente, se fijan sus estilos tal como se ven y se dibuja en un lienzo.
   Los contenidos incrustados de las redes (reproductores) no se pueden copiar: en su lugar queda un recuadro con el nombre de la red. */
const XP = { fonts: null, busy: false };
const xpData = blob => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = () => r(''); f.readAsDataURL(blob); });
/* Tipografías: se incrustan las mismas de la página (Poppins y Montserrat, alfabeto latino) para que el PNG salga idéntico */
async function xpFonts() { if (XP.fonts != null) return XP.fonts; try {
    const blocks = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } }).filter(r => r instanceof CSSFontFaceRule).map(r => r.cssText);
    XP.fonts = (await Promise.all(blocks.map(async b => { const u = (b.match(/url\(["']?([^"')]+)["']?\)/) || [])[1]; if (!u) return ''; const d = await xpData(await (await fetch(new URL(u, document.baseURI))).blob()); return d ? b.replace(u, d) : ''; }))).join('\n');
  } catch (e) { XP.fonts = ''; } return XP.fonts; }
const xpToast = (txt, bad) => { const old = $('.toast'); old && old.remove(); const t = h(`<div class="toast${bad ? ' bad' : ''}" role="status">${esc(txt)}</div>`); document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('in')); setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 300); }, 2600); };
const XP_SKIP = /^(animation|transition|-webkit-(?!line-clamp|box-orient|text-fill-color|background-clip|mask))|^(cursor|pointer-events|will-change|user-select|caret-color|scroll-|overscroll|touch-action|view-transition|container|content-visibility|contain)/;
const xpCss = cs => { let s = ''; for (let i = 0; i < cs.length; i++) { const p = cs[i]; if (XP_SKIP.test(p)) continue; const v = cs.getPropertyValue(p); if (v) s += p + ':' + v + ';'; } return s; };
/* Prepara la copia antes de ponerla en la página: sin reproductores, sin botones y con las imágenes externas ya incrustadas */
async function xpPrep(src, clone) {
  const cvS = $$('canvas', src), cvC = $$('canvas', clone); cvC.forEach((c, i) => { const img = document.createElement('img'); try { img.src = cvS[i].toDataURL('image/png'); } catch (e) {} img.className = c.className; img.style.cssText = c.style.cssText; if (!img.style.width) { img.style.width = '100%'; } c.replaceWith(img); });
  $$('iframe', clone).forEach(f => { const cv = f.closest('.cv'); /* con cubierta propia (red, copy y formato) se queda la cubierta */ if (cv && $('.cvr', cv)) { cv.classList.remove('on', 'rdy', 'tko', 'ld'); return f.remove(); } const d = document.createElement('div'); d.className = 'xph'; d.textContent = (cv && cv.dataset.net) || 'Contenido de la publicación'; f.replaceWith(d); });
  $$('textarea', clone).forEach((t, i) => { const d = document.createElement('div'); d.className = t.className; d.textContent = $$('textarea', src)[i].value || t.placeholder || ''; t.replaceWith(d); });
  /* Lo que solo sirve con el mouse no viaja a la imagen: ligas, flechas, buscadores y ayudas de «Toca…». De cada selector queda escrito lo elegido */
  $$('.pills,.seg', clone).forEach(p => { const on = $('[aria-pressed="true"],[aria-selected="true"]', p), t = on && on.textContent.trim(); if (!t) return p.remove(); const e = document.createElement('span'); e.className = 'xpSel'; e.textContent = t; p.replaceWith(e); });
  $$('.dd', clone).forEach(b => { if (b.closest('.hmx')) return; const e = document.createElement('span'); e.className = 'xpSel'; e.textContent = b.textContent.trim(); b.replaceWith(e); });
  $$('.lnk,.btn,.ib,.gsb,.lupk,.fanN,.fanA,.wlf,.cplay,.cl,.msr,.brs,.pzf,input', clone).forEach(e => e.remove());
  { const w = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT), re = /\s*(?:Toca|Pasa el cursor|Señala|Arrastra|Haz clic|Respeta los filtros)\b[^.]*(?:\.|$)|; el resto, al pasar el cursor|\s· usa el indicador elegido arriba|, con los filtros y la pauta elegidos arriba/g, l = []; while (w.nextNode()) if (w.currentNode.data.search(re) >= 0) l.push(w.currentNode); l.forEach(n => { n.data = n.data.replace(re, ''); const p = n.parentNode; if (p && p !== clone && !p.textContent.trim() && !p.children.length) p.remove(); }); }
  clone.classList.remove('emOn'); $$('.tile.emOn', clone).forEach(e => e.classList.remove('emOn')); /* la nota de EMA se queda en el tablero: la imagen lleva el título de siempre */
  $$('.emTr,.emFo,.emN[tabindex],.more,.xb,.emxA,.whB,[data-xp],.lamx,select,.rip,.kbk', clone).forEach(e => e.remove()); $$('[hidden]', clone).forEach(e => e.remove()); $$('[contenteditable]', clone).forEach(e => e.removeAttribute('contenteditable')); $$('[data-ph]', clone).forEach(e => e.removeAttribute('data-ph'));
  await Promise.all($$('img', clone).map(async im => { const id = im.dataset.cov, u = im.getAttribute('src') || (id ? await covGet(id) : ''); if (id && !u) return im.remove(); if (!/^(?:https?|blob):/.test(u)) return; try { const c = new AbortController(), tm = setTimeout(() => c.abort(), 2500), b = await (await fetch(u, { signal: c.signal, mode: 'cors' })).blob(); clearTimeout(tm); const d = await xpData(b); if (!d) throw 0; im.removeAttribute('onload'); im.removeAttribute('onerror'); im.src = d; } catch (e) { const d = document.createElement('div'); d.className = 'xph'; d.textContent = 'Imagen de la publicación'; im.replaceWith(d); } }));
}
/* Degradados que comparten las barras de toda la página: la imagen lleva su propia copia, con los colores ya resueltos */
const xpDefs = () => { const d = $('#vgd defs'); if (!d) return ''; const c = d.cloneNode(true), a = $$('stop', d); $$('stop', c).forEach((s, i) => { s.setAttribute('style', 'stop-color:' + getComputedStyle(a[i]).stopColor); s.removeAttribute('class'); }); return new XMLSerializer().serializeToString(c); };
/* Dibuja un nodo (ya copiado dentro de `host`) en un PNG. Devuelve un Blob */
async function xpRender(host, w, hgt, scale) {
  const els = [host, ...$$('*', host)], css = els.map(e => xpCss(getComputedStyle(e))), ps = [];
  els.forEach(e => ['::before', '::after'].forEach(k => { const c = getComputedStyle(e, k), ct = c.content; if (!ct || ct === 'none' || ct === 'normal') return; ps.push([e, k, xpCss(c), /^"/.test(ct) ? ct.slice(1, -1).replace(/\\"/g, '"') : '']); }));
  /* Con la ampliación de pantallas anchas el texto mide una fracción distinta que en la imagen: lo que cabía en un renglón se queda en un renglón */
  if (window.smxZoom && smxZoom() !== 1) els.forEach((e, i) => { if (e instanceof SVGElement || e.children.length || !e.textContent.trim()) return; const c = getComputedStyle(e), lh = parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.5; if (e.offsetHeight && e.offsetHeight < lh * 1.6) css[i] += 'white-space:nowrap;'; });
  /* Los degradados de los tacómetros se citan por id: se conserva ese id y la cita se deja local al dibujo */
  els.forEach((e, i) => { e.setAttribute('style', css[i].replace(/url\("[^"#]*#([\w-]+)"\)/g, 'url(#$1)')); e.removeAttribute('class'); if (e.tagName !== 'linearGradient') e.removeAttribute('id'); });
  ps.forEach(([e, k, st, txt]) => { if (e instanceof SVGElement) return; const s = document.createElement('span'); s.setAttribute('style', st); s.textContent = txt; k === '::before' ? e.insertBefore(s, e.firstChild) : e.appendChild(s); });
  host.style.position = 'static'; host.style.left = '0'; host.style.margin = '0';
  const xml = new XMLSerializer().serializeToString(host), fonts = await xpFonts();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hgt}" viewBox="0 0 ${w} ${hgt}"><style>${fonts}</style>${xpDefs()}<foreignObject x="0" y="0" width="${w}" height="${hgt}">${xml}</foreignObject></svg>`;
  const img = new Image(); img.decoding = 'sync'; await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('No se pudo armar la imagen')); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(hgt * scale); const g = c.getContext('2d'); const bg = host.style.backgroundColor; if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); } g.scale(scale, scale); g.drawImage(img, 0, 0, w, hgt);
  return new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('El navegador no permitió guardar la imagen')), 'image/png'));
}
/* Escala de salida: la pedida (3 por defecto: una tarjeta ancha sale a unos 3,700 px), sin pasar del lienzo más grande que aceptan todos los navegadores */
const xpScale = (w, hgt, want) => Math.max(1, Math.min(want, Math.floor(Math.sqrt(16e6 / (w * hgt)) * 4) / 4));
/* opt: { w ancho en px, h alto fijo (láminas), scale, frame (marco con logos y fuente), name } */
async function xpBlob(node, opt = {}) {
  const w = opt.w || Math.max(560, Math.min(1180, Math.round(node.getBoundingClientRect().width))), clone = node.cloneNode(true); await xpFonts(); await xpPrep(node, clone);
  const host = document.createElement('div'); host.className = 'xhost' + (opt.frame === false ? ' raw' : ''); const W = opt.frame === false ? w : w + 44; host.style.width = W + 'px'; if (opt.h) host.style.height = opt.h + 'px';
  if (opt.frame === false) host.appendChild(clone); else { const r = range(), nf = Object.keys(S.flt).length;
    host.innerHTML = `<div class="xfh"><span class="lgs">${LOGO_G}<span class="lgd"></span>${LOGO_S}</span><span>${esc(opt.where || (S.pt === 'y' ? `Año ${YEAR} completo` : S.pt === 'm' ? `${capT(r)} de ${YEAR}` : `Semana ${r[0]} de ${YEAR} · ${wkDates(r[0])}`))}${S.pauta !== 'all' ? (S.pauta === 'org' ? ' · solo orgánico' : ' · solo pauta') : ''}${nf ? ' · con filtros' : ''}</span></div><div class="xfb"></div><div class="xff"><span>${TEAM} · Performance</span><span>${esc(((node.querySelector && node.querySelector(':scope > .srcb')) || {}).textContent || `Fuente: BDD Samsung MX · corte ${DB.cut || ''}`)}</span></div>`;
    $('.xfb', host).appendChild(clone); }
  document.body.appendChild(host);
  try { const hh = opt.h || Math.ceil(host.getBoundingClientRect().height); return await xpRender(host, W, hh, xpScale(W, hh, opt.scale || 3)); } finally { host.remove(); }
}
const xpName = s => 'samsung-mx-' + cpFold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) + '.png';
async function xpSave(node, opt = {}) { if (XP.busy) return; XP.busy = true; xpToast('Armando la imagen…');
  try { const b = await xpBlob(node, opt), a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = xpName(opt.name || 'tarjeta'); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); xpToast('Imagen descargada'); }
  catch (e) { xpToast(e.message || 'No se pudo armar la imagen', 1); } XP.busy = false; }
async function xpCopy(node, opt = {}) { if (XP.busy) return; XP.busy = true; xpToast('Armando la imagen…');
  try { if (!navigator.clipboard || !window.ClipboardItem) throw new Error('Este navegador no deja copiar imágenes: usa Descargar'); await navigator.clipboard.write([new ClipboardItem({ 'image/png': xpBlob(node, opt) })]); xpToast('Imagen copiada: pégala donde la necesites'); }
  catch (e) { xpToast(/copiar|armar|permiti/.test(e.message || '') ? e.message : 'No se pudo copiar la imagen: usa Descargar', 1); } XP.busy = false; }
/* En teléfono: la hoja de compartir del sistema (WhatsApp, correo, etc.). Solo aparece donde el navegador lo permite */
const xpCanShare = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File([new Blob(['x'], { type: 'image/png' })], 'a.png', { type: 'image/png' })] })); } catch (e) { return false; } };
async function xpShare(node, opt = {}) { if (XP.busy) return; XP.busy = true; xpToast('Armando la imagen…');
  try { const b = await xpBlob(node, opt), f = new File([b], xpName(opt.name || 'tarjeta'), { type: 'image/png' }); XP.busy = false; await navigator.share({ files: [f], title: opt.title || 'Samsung MX' }); }
  catch (e) { if (e.name !== 'AbortError') xpToast('No se pudo compartir: usa Descargar', 1); } XP.busy = false; }
/* Nombre de la tarjeta para el archivo: su titular */
const xpTitle = t => (($('h2', t) || {}).textContent || ($('.eyebrow', t) || {}).textContent || 'tarjeta').trim();
/* Cada tarjeta lleva su botón de imagen; las que ya tienen menú de tres puntos lo traen ahí */
function xpDecor() { exDeco(); $$('#main .tile').forEach(t => { if (t.classList.contains('lam') || t.dataset.noxp || $('.xb', t) || $('.more', t)) return; const hd = $(':scope > .hd', t); if (!hd) return; let hr = $(':scope > .hdr', hd); if (!hr) { hr = document.createElement('div'); hr.className = 'hdr'; hd.appendChild(hr); }
    hr.appendChild(h('<button class="xb" data-xp="1" aria-label="Guardar esta tarjeta como imagen" title="Guardar como imagen"><svg viewBox="0 0 24 24"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/></svg></button>')); }); }
document.addEventListener('click', e => { const b = e.target.closest('[data-xp]'); if (!b) return; e.stopImmediatePropagation(); const old = $('.menu'); old && old.remove(); const tile = b.closest('.tile'), r = b.getBoundingClientRect();
  const m = h('<div class="menu" role="menu"><button data-a="s">Descargar como imagen</button><button data-a="c">Copiar como imagen</button></div>'); document.body.appendChild(m); menuAt(m, r);
  m.addEventListener('click', ev => { const a = ev.target.dataset.a, o = { name: xpTitle(tile) }; m.remove(); a === 's' ? xpSave(tile, o) : a === 'c' && xpCopy(tile, o); }); });
