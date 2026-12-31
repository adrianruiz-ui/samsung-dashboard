/* Lo que solo existe en teléfono (ancho de 640 o menos). Se carga después de views.js y usa sus piezas: chaps(), lzFlush(), onScr().
   - Capítulos a la mano: en computadora el menú izquierdo dice en qué pregunta vas y deja saltar a otra; en teléfono no hay menú, y Hoy o Resultados miden más de diez pantallas.
     La tira aparece al subir con el dedo (el gesto de «quiero ir a otro lado»), marca la pregunta que se está leyendo y salta a cualquiera con un toque. Al bajar se va, para no quitarle alto a la lectura.
   - La fuente al pie de cada tarjeta se recorta a un renglón por hoja de estilos; aquí solo se abre al tocarla. */
(() => {
  const el = h('<nav class="mch" id="mch" aria-label="Preguntas de esta página"></nav>'); document.body.appendChild(el);
  let list = [], sig = '', at = -1, shown = false, lastY = scrollY, acc = 0, hold = 0, listT = 0;
  const ok = () => VW <= 640 && S.space !== 'his' && S.space !== 'rep' && !document.body.classList.contains('present');
  /* La lista de preguntas se relee a lo más cada 400 ms: mientras la página se arma por partes van apareciendo */
  const read = () => { const now = performance.now(); if (now - listT < 400 && list.length && list[0].isConnected) return; listT = now; list = ok() ? chaps() : []; };
  const draw = () => { const s = S.space + '|' + list.map(c => c.textContent).join('|'); if (s === sig) return; sig = s; at = -1;
    el.innerHTML = list.map((c, i) => `<button data-c="${i}" aria-label="${esc(c.textContent.replace(/^\d+/, '').trim())}"><b>${i + 1}</b><span>${esc(c.textContent.replace(/^\d+/, '').trim())}</span></button>`).join(''); };
  const mark = k => { if (k === at) return; at = k; [...el.children].forEach((b, i) => { const on = i === k; b.classList.contains('on') !== on && b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
    const b = el.children[k]; b && el.scrollTo({ left: Math.max(0, b.offsetLeft - 44), behavior: shown && !RM ? 'smooth' : 'auto' }); };
  const show = v => { if (v === shown) return; shown = v; el.classList.toggle('in', v); el.inert = !v; };
  /* Al cambiar de espacio se va en ese mismo cuadro: deslizándose se quedaba un momento encima del encabezado */
  window.mchOff = () => { if (!shown) return; el.style.transition = 'none'; show(false); acc = 0; hold = 0; requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = ''; })); };
  el.inert = true;
  /* Leer primero, escribir después: onScr junta las lecturas de todos antes de tocar la página */
  onScr(y => { const dy = y - lastY; lastY = y; if (VW > 640) return shown ? () => show(false) : null;
    acc = dy > 0 === acc > 0 ? acc + dy : dy; read(); const now = performance.now();
    let want = shown; if (y < 220 || list.length < 2 || SH || window.EMAG && EMAG.on) want = false; else if (now < hold) want = true; else if (acc < -28) want = true; else if (acc > 36) want = false;
    if (!want && !shown) return null; let k = 0; const lim = 150; for (let i = 0; i < list.length; i++) if (list[i].getBoundingClientRect().top < lim) k = i; if (innerHeight + y >= document.documentElement.scrollHeight - 8) k = list.length - 1;
    return () => { if (want) { draw(); mark(k); } show(want); }; });
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; lzFlush(); listT = 0; read(); const c = list[+b.dataset.c]; if (!c) return; hold = performance.now() + 1400; acc = 0; mark(+b.dataset.c);
    scrollTo({ top: Math.max(0, c.getBoundingClientRect().top + scrollY - 124), behavior: RM ? 'auto' : 'smooth' }); });
  /* Fuente de la tarjeta: un toque la abre completa, otro la vuelve a recoger */
  main.addEventListener('click', e => { if (VW > 640) return; const s = e.target.closest('.tile>.srcb'); s && !e.target.closest('a,button') && s.classList.toggle('opn'); });
})();
