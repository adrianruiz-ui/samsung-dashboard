/* Barras de desplazamiento propias, solo donde hay mouse. La del sistema se oculta (clase sbj, puesta desde la cabecera de la página) y una pastilla flota encima del contenido:
   no ocupa ancho, no deja franjas y se ve igual en cualquier navegador. La de la página queda siempre, tenue; la de una zona interna (ventana, menú, lista) aparece al entrar con el mouse o al desplazarla.
   Solo se mueven transform y opacidad, y se puede tomar y arrastrar. El desplazamiento sigue siendo el del navegador: rueda, teclado y gestos no cambian. */
(() => {
  const de = document.documentElement; if (!de.classList.contains('sbj')) return;
  const root = document.scrollingElement || de, NO = '.side,.pills,.xwb,.xqr,.wstr,.hxN,#qpS,textarea,input', HOST = '.sheet,.perp,.ddm,.askp,.msm,.pal>div';
  const mk = c => { const e = h(`<i class="sbx ${c}" aria-hidden="true"><b></b></i>`); document.body.appendChild(e); return { e, el: null, ax: 'y', run: 0, max: 0, x: 0, y: 0, hid: 0, raf: 0, key: '' }; };
  const pg = mk('pg'), zn = mk('zn'); pg.el = root;
  const roll = v => v === 'auto' || v === 'scroll';
  /* La zona con desplazamiento más cercana al mouse */
  const find = n => { for (; n && n.nodeType === 1 && n !== document.body && n !== de; n = n.parentElement) { const dy = n.scrollHeight - n.clientHeight > 2, dx = n.scrollWidth - n.clientWidth > 2; if (!dy && !dx || !n.clientHeight || !dy && n.clientHeight < 60 /* una tira de botones de un renglón: la pastilla quedaría encima del texto */) continue; const s = getComputedStyle(n); if ((dy && roll(s.overflowY) || dx && roll(s.overflowX)) && !n.matches(NO)) return n; } return null; };
  /* Mide la zona y coloca la pastilla; draw() solo la desplaza */
  const size = t => { const el = t.el, pag = el === root; let L = 0, T = 0, W = VW, H = VH, fx = 0; if (!pag) { const r = el.getBoundingClientRect(), b = el.closest(HOST); L = r.left; T = r.top; W = r.width; H = r.height; const mg = b && b !== el ? b.getBoundingClientRect().right - r.right : 0; if (mg < 48) fx = Math.max(0, Math.min(15, mg - 3)); /* si la ventana deja margen a la derecha, la pastilla va en él y no encima de las cifras */ }
    const ch = pag ? VH : el.clientHeight, cw = pag ? VW : el.clientWidth, dy = el.scrollHeight - ch, dx = el.scrollWidth - cw, ax = dy > 2 ? 'y' : 'x', max = ax === 'y' ? dy : pag ? 0 : dx, side = ax === 'y' ? H : W, PAD = side > 300 ? 10 : 6, len = Math.round(Math.max(40, (side - PAD * 2) * (ax === 'y' ? ch / el.scrollHeight : cw / el.scrollWidth)));
    if (max <= 2 || side < 72) return false; t.ax = ax; t.max = max; t.run = side - PAD * 2 - len; t.x = ax === 'y' ? L + W - 15 + fx : L + PAD; t.y = ax === 'y' ? T + PAD : T + H - 15;
    const key = ax + len; if (key !== t.key) { t.key = key; t.e.classList.toggle('x', ax === 'x'); t.e.style.width = ax === 'x' ? len + 'px' : ''; t.e.style.height = ax === 'x' ? '' : len + 'px'; } return true; };
  const draw = t => { t.raf = 0; const p = t.max ? Math.max(0, Math.min(1, (t.ax === 'y' ? t.el.scrollTop : t.el.scrollLeft) / t.max)) * t.run : 0; t.e.style.transform = `translate3d(${t.x + (t.ax === 'x' ? p : 0)}px,${t.y + (t.ax === 'y' ? p : 0)}px,0)`; };
  const soon = t => { t.raf = t.raf || requestAnimationFrame(() => t.el && draw(t)); };
  const on = (t, ms) => { t.e.classList.add('on'); clearTimeout(t.hid); if (ms) t.hid = setTimeout(() => off(t), ms); };
  let chk = 0, tEnter = 0, over = null;
  const off = t => { if (t.dg) return; clearTimeout(t.hid); t.e.classList.remove('on'); if (t === zn) { clearInterval(chk); chk = 0; zn.el = null; } };
  /* La zona se sigue mientras está a la vista: si la ventana se mueve, crece o se cierra, la pastilla va con ella o se va */
  const show = (el, ms) => { const nw = zn.el !== el; zn.el = el; if (!size(zn)) return off(zn); if (nw) { const c = getComputedStyle(el), v = c.getPropertyValue('--sbh'); v && zn.e.style.setProperty('--sbh', v); } draw(zn); on(zn, ms);
    chk = chk || setInterval(() => { if (zn.dg) return; if (!zn.el || !zn.el.isConnected || !zn.el.clientHeight || !size(zn)) return off(zn); draw(zn); }, 240); };
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || zn.dg || pg.dg || e.target === zn.e || zn.e.contains(e.target)) return; const el = find(e.target); if (el === over && (el ? zn.el === el : !zn.el)) return; over = el; clearTimeout(tEnter); if (!el) return off(zn); if (zn.el && zn.el !== el) off(zn); tEnter = setTimeout(() => over === el && el.isConnected && show(el), 260); }, { passive: true });
  document.addEventListener('scroll', e => { const el = e.target; if (el === document || el === root) { on(pg, 900); return soon(pg); } if (el.nodeType !== 1 || el.matches(NO) || el.clientHeight < 60) return; if (zn.el === el) return soon(zn); if (!el.contains(over) && !(over && over.contains(el))) return; show(el, over === el ? 0 : 900); }, { capture: true, passive: true });
  /* Un clic o Escape puede cerrar la zona: se retira y vuelve sola si el mouse sigue ahí */
  const leave = () => { if (zn.el) { off(zn); over = null; } }; document.addEventListener('pointerdown', e => zn.e.contains(e.target) || leave(), true); document.addEventListener('keydown', e => e.key === 'Escape' && leave(), true); document.documentElement.addEventListener('pointerleave', () => { over = null; off(zn); });
  [pg, zn].forEach(t => { t.e.addEventListener('pointerdown', e => { if (e.button || !t.el) return; e.preventDefault(); e.stopPropagation(); t.e.setPointerCapture(e.pointerId); size(t); t.dg = { p: t.ax === 'y' ? e.clientY : e.clientX, s: t.ax === 'y' ? t.el.scrollTop : t.el.scrollLeft }; t.e.classList.add('dg'); on(t); });
    t.e.addEventListener('pointermove', e => { if (!t.dg || !t.run) return; const v = t.dg.s + ((t.ax === 'y' ? e.clientY : e.clientX) - t.dg.p) / t.run * t.max; if (t.ax === 'y') t.el.scrollTop = v; else t.el.scrollLeft = v; });
    const end = () => { if (!t.dg) return; t.dg = null; t.e.classList.remove('dg'); on(t, 900); }; t.e.addEventListener('pointerup', end); t.e.addEventListener('pointercancel', end); });
  /* La de la página se vuelve a medir cuando cambia el alto del tablero o de la ventana */
  let pT = 0; const page = () => { pT = 0; pg.e.classList.toggle('no', !size(pg)); draw(pg); }, pageSoon = () => { pT = pT || setTimeout(function go() { typeof resting === 'function' && !resting() ? (pT = setTimeout(go, 200)) : page(); }, 120); }; /* medir la página obliga a calcularla entera: espera a que termine lo que se esté moviendo */
  new ResizeObserver(pageSoon).observe(document.body); addEventListener('resize', pageSoon); page();
})();
