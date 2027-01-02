/* Portadas reales de TikTok.
   TikTok no le da su portada a otros sitios, y su reproductor a veces no abre. Por eso la portada de cada pieza se guarda en una hoja privada de Ganem («Portadas de TikTok»), que se llena sola,
   y el tablero la lee con la sesión de cada persona, igual que la base. Aquí no hay ligas ni imágenes: sin permiso para abrir esa hoja, todo sigue como antes, con el reproductor.
   Cómo llega: covIx trae la lista de piezas que ya tienen portada (y en qué renglón); covGet trae la imagen, primero de la memoria, luego de lo guardado en el equipo y al final de la hoja, de diez en diez.
   La tarjeta (`.cv.tkc`) enseña la portada al instante y «Ver aquí» monta el reproductor detrás; si TikTok no lo abre, la portada se queda y el botón pasa a ser la liga. */
const COVR = new Map(), COVU = new Map(), COVP = new Map(), COVH = new Set(), COVC = 'smx-tiktok-2'; let covQ = [], covT = 0, covN = 0, covAt = -1e9;
const covOf = u => (String(u || '').match(/tiktok\.com\/.*\/(?:video|photo)\/(\d+)/) || [])[1] || '', covHas = id => !!id && COVR.has(id);
/* Los números son renglones de «Portadas»; los que empiezan con «o», de «Otras redes» (Instagram, Facebook, X, Threads y LinkedIn) */
const covSet = l => { COVR.clear(); const c = l.indexOf('|'); l.forEach((id, i) => id && id !== '|' && COVR.set(id, c >= 0 && i > c ? 'o' + (i - c + 1) : i + 2)); };
try { covSet((localStorage.getItem('smx-cov') || '').split(',')); } catch (e) {}
/* La lista se revisa al abrir y después, cuando mucho, cada diez minutos */
function covIx(force, first) { if (!window.smxCov || !first && (document.hidden || !force && performance.now() - covAt < 6e5)) return Promise.resolve(); covAt = performance.now();
  return (first || smxCov('covIx')).then(l => { if (!l) return; const s = l.join(','); let old = null; try { old = localStorage.getItem('smx-cov'); } catch (e) {} covSet(l); if (s === old) return; try { localStorage.setItem('smx-cov', s); } catch (e) {} covUp(); }).catch(() => {}); }
/* Las portadas se guardan en el navegador por liga. Si en la hoja se corrige la imagen de una que ya existía, sube el número de COVC para que nadie se quede con la anterior */
if (window.caches) setTimeout(() => restRun(() => caches.delete('smx-tiktok-1').catch(() => {})), 9000);
const covDisk = async id => { try { const r = await (await caches.open(COVC)).match('/portada/' + id); return r ? await r.blob() : null; } catch (e) { return null; } };
const covSave = (id, b) => { try { caches.open(COVC).then(c => c.put('/portada/' + id, new Response(b))).catch(() => {}); } catch (e) {} };
/* Lo que se pide en el mismo momento viaja junto; nunca más de tres lecturas a la vez */
const covRun = () => { covT = 0; while (covQ.length && covN < 3) { const a = covQ.splice(0, 10); covN++;
  smxCov('cov', a.map(x => COVR.get(x.id))).then(l => { let odd = false; a.forEach((x, i) => { const r = l && l[i]; if (r && r[0] === x.id) { covSave(x.id, r[1]); x.ok(r[1]); } else { odd = odd || !!(r && r[0]); x.ok(null); } }); if (odd) covIx(1); }, () => a.forEach(x => x.ok(null))).finally(() => { covN--; covQ.length && covRun(); }); } };
const covNet = id => !window.smxCov || !COVR.has(id) ? Promise.resolve(null) : new Promise(ok => { covQ.push({ id, ok }); covT = covT || setTimeout(covRun, 24); });
function covGet(id) { if (COVU.has(id)) return Promise.resolve(COVU.get(id)); if (COVP.has(id)) return COVP.get(id);
  const p = covDisk(id).then(b => b || covNet(id)).then(b => { COVP.delete(id); if (!b) return ''; const u = URL.createObjectURL(b), i = new Image(); i.src = u; return i.decode().then(() => { i.naturalHeight < i.naturalWidth * 1.6 && COVH.add(id); COVU.set(id, u); return u; }, () => ''); }); COVP.set(id, p); return p; }
/* Portadas del periodo listas antes de pedirlas: con la página quieta, primero las del espacio donde se está */
let covK = 0; const covPre = l => { const k = ++covK, q = [...new Set(l.map(o => covOf(o.link)).filter(id => covHas(id) && !COVU.has(id)))].slice(0, TCH ? 10 : 40); const go = () => { if (k !== covK || !q.length) return; Promise.all(q.splice(0, 10).map(covGet)).then(() => setTimeout(restRun, 120, go)); }; restRun(go); };
/* Lo que lleva la tarjeta por dentro. Con la imagen ya en memoria entra desde el primer cuadro.
   Muchas portadas de TikTok se diseñan en 3:4: la pieza se ve completa y lo que falta para llenar el marco vertical es ella misma, desenfocada (clase hz, igual que los videos horizontales de YouTube) */
const covBg = (id, ok) => `<img class="bg${ok ? ' pok' : ''}" src="${COVU.get(id)}" alt="" aria-hidden="true" decoding="async"${ok ? '' : ' onload="cvShow(this)"'}>`, covCls = id => COVH.has(id) ? ' hz' : '';
const covIn = (id, link) => `${COVU.has(id) && COVH.has(id) ? covBg(id, 1) : ''}<img data-cov="${id}"${COVU.has(id) ? ` src="${COVU.get(id)}" class="pok"` : ' onload="cvShow(this)"'} alt="" decoding="async"><button class="cplay" data-href="${esc(link)}" onclick="event.stopPropagation();tkLive(this,1)">▶ Ver aquí</button>`;
/* Sin imagen (se borró de la hoja o no llegó) la tarjeta vuelve a ser la del reproductor */
const covFail = im => { const t = im.closest('.rth'), cv = im.closest('.cv'); if (t) { t.classList.remove('im'); return im.remove(); } if (!cv || !cv.classList.contains('tkc')) return; cv.querySelectorAll('img,.cplay').forEach(x => x.remove()); cv.classList.remove('th', 'dk', 'tkc', 'hz'); cv.classList.add('au', 'tk'); window.cvAsk && cvAsk(cv); };
const covFill = im => { const id = im.dataset.cov; if (im.src) return; covGet(id).then(u => { if (!im.isConnected) return; if (!u) return covFail(im); const cv = im.closest('.cv'); if (cv && COVH.has(id)) { cv.classList.add('hz'); im.insertAdjacentHTML('beforebegin', covBg(id)); } im.src = u; }); };
const covIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { covIO.unobserve(e.target); covFill(e.target); } }), { rootMargin: TCH ? '240px' : '900px' }) : null;
const covScan = n => { if (n.nodeType !== 1) return; (n.matches('img[data-cov]') ? [n] : n.querySelectorAll('img[data-cov]')).forEach(im => im.src || (covIO ? covIO.observe(im) : covFill(im))); };
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(covScan))).observe(document.body, { subtree: true, childList: true });
/* La lista llegó con tarjetas ya pintadas: las que todavía no tienen su video a la vista cambian a su portada */
function covUp() { document.querySelectorAll('.cv.au.tk').forEach(cv => { const id = (cv.dataset.src.match(/\/v1\/(\d+)/) || [])[1]; if (cv.closest('#cvPark')) return void (covHas(id) && cv.remove()); if (!covHas(id) || cv.matches('.rdy,.tkw') || cv.dataset.used) return;
    const c = cv.cloneNode(false), o = P[+(cv.closest('[data-i]') || { dataset: {} }).dataset.i], cover = cv.querySelector('.cph'); c.className = 'cv th dk tkc' + covCls(id); ['tries', 'at', 'lent'].forEach(k => delete c.dataset[k]); cover && c.appendChild(cover); c.insertAdjacentHTML('beforeend', covIn(id, o ? o.link : `https://www.tiktok.com/embed/v2/${id}`)); cv.replaceWith(c); });
  document.querySelectorAll('.rth[data-mk="tk"]').forEach(t => { const id = (t.dataset.mini.match(/\/v1\/(\d+)/) || [])[1]; if (!covHas(id)) return; const n = t.cloneNode(false); n.className = 'rth im'; delete n.dataset.mini; delete n.dataset.mk; n.innerHTML = `<img data-cov="${id}" alt="" decoding="async">`; t.replaceWith(n); }); }
/* El reproductor entra detrás de la portada. Con un clic, además, empieza a reproducirse */
function tkLive(e, tap) { const cv = e.closest('.cv'); if (!cv || !cv.classList.contains('tkc')) return; cv.classList.remove('tkc'); cv.classList.add('au', 'tk', 'tkw'); cv.dataset.fw = 325; cv.dataset.ft = 0; if (tap) { cv.dataset.tap = '1'; cv.dataset.src0 = cv.dataset.src; cv.dataset.src += '&autoplay=1'; } window.cvAsk && cvAsk(cv, 1); }
/* TikTok no lo abrió: se queda la portada y el botón lleva a TikTok */
window.tkOff = cv => { cv.querySelectorAll('iframe').forEach(f => f.remove()); cv.classList.remove('au', 'tk', 'tkw', 'ld', 'on', 'rdy', 'tko'); cv.classList.add('tkc'); if (cv.dataset.src0) cv.dataset.src = cv.dataset.src0; ['tap', 'src0', 'tries', 'fw', 'ft'].forEach(k => delete cv.dataset[k]); const b = cv.querySelector('button.cplay'); if (b) { const a = document.createElement('a'); a.className = 'cplay'; a.href = b.dataset.href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '▶ Ver en TikTok'; b.replaceWith(a); } };
covIx(1, window.SMXCOV); document.addEventListener('visibilitychange', () => covIx());
