/* ===== Lo que EMA no supo contestar =====
   Cada pregunta que no entendió llega a una hoja privada de Ganem («Lo que EMA no supo»), para que el equipo de Data la revise y se la enseñe. Lo que se arregla con una palabra se agrega en la pestaña Palabras de la hoja 2027 y la aprende para todos (ema.js).

   QUÉ SE GUARDA Y QUÉ NO
   - Se guarda la pregunta, qué alcanzó a entender y qué palabras no ubicó. Nunca quién preguntó; si la frase trae un correo o un teléfono, se tapan.
   - Cuando alguien corrige con un clic lo que EMA entendió (el renglón «Entendí» o los botones de «¿Cuál…?»), se guarda esa pregunta, lo que había entendido y el cambio: así se ve qué malentiende más. Tampoco dice quién.
   - No se guarda lo demás que sí contestó, lo que se deja a medias, ni lo largo: una frase larga puede ser la idea de alguien. Eso solo se manda si la persona lo pide.
   - Se manda hasta que la persona pasa a otra cosa, así que «No la guardes» llega a tiempo.

   CÓMO LLEGA
   Con el mismo registro que ya usaba el dashboard anterior: un programa de Google del equipo recibe la frase y la agrega a la hoja. Por eso nadie tiene que dar un permiso nuevo. Si no hay conexión, espera en este navegador y sale después.
   Fuera del sitio publicado no manda nada: las pruebas se quedan en window.SMXPEND.

   EMAS.ve({ q, k, e, w }, fin, sigue): EMA acaba de pintar algo que no supo; fin, ya terminó de escribir; sigue(), si la persona sigue ahí. EMAS.cierra(q): dio Enter sobre lo que ya estaba. EMAS.suelta(): ya pasó a otra cosa. EMAS.nota(): el renglón que lo avisa. EMAS.manda(z): directo, cuando lo pide la persona. */
window.EMAS = (() => {
  const IR = 'https://script.google.com/macros/s/AKfycbxZ8Klb9cBUGWOIxasqPZtSLkM-w9n40eSPZD7A9OOi-U7WDdtJmbqMHoATb0aC9dQMBA/exec', HOJA = 'https://docs.google.com/spreadsheets/d/17EtWkUEV1Oa_DniA37tcGnRN0lPgVZ2HsrYP-eU5dfc/edit#gid=907';
  const KEY = 'smx-ema-pendientes', VIVO = /\.github\.io$/.test(location.hostname), ya = new Set(), x = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const limpia = t => String(t || '').replace(/\S+@\S+\.\S+/g, '(correo)').replace(/\+?\b\d{10,13}\b|\b\d{2,3}[ -]\d{3,4}[ -]\d{4}\b/g, '(teléfono)').replace(/\s+/g, ' ').trim().replace(/^[=+@-]+\s*/, '') /* que la hoja no lo lea como fórmula */, llave = t => limpia(t).toLowerCase().replace(/[¿?¡!.,]/g, '').trim();
  const larga = t => t.length > 180 || t.trim().split(/\s+/).length > 28;

  /* ---- La fila: lo que falta por mandar vive aquí hasta que sale ---- */
  const lee = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }, pon = a => { try { a.length ? localStorage.setItem(KEY, JSON.stringify(a.slice(-60))) : localStorage.removeItem(KEY); } catch (e) {} };
  const sale = z => VIVO ? fetch(IR, { method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(z) }) : Promise.resolve((window.SMXPEND = window.SMXPEND || []).push(z));
  const vacia = () => { if (navigator.onLine === false) return; const a = lee(); if (!a.length) return; pon([]); a.forEach(z => sale(z).catch(() => pon([...lee(), z]))); };
  const manda = z => { pon([...lee(), { k: 'smx-buscador', ev: 'EMA no supo', q: limpia(z.q).slice(0, 480), kind: z.k, chips: limpia(z.e).slice(0, 300), unused: (z.w || []).join(', ').slice(0, 200), build: 'EMA ' + String(window.SMXV || '') }]); vacia(); };

  /* ---- Una corrección: la persona cambió con un clic algo de lo que EMA entendió. Se guarda la pregunta, lo que había entendido y el cambio, una vez por pregunta y cambio; lo largo, no ---- */
  const corrige = z => { const q = limpia(z.q); if (!llave(q) || larga(q)) return; const k = llave(q) + '|' + z.c; if (ya.has(k)) return; ya.add(k); pon([...lee(), { k: 'smx-buscador', ev: 'EMA corregida', q: q.slice(0, 480), kind: limpia(z.c).slice(0, 160), chips: limpia(z.e).slice(0, 300), unused: '', build: 'EMA ' + String(window.SMXV || '') }]); vacia(); };

  /* ---- Lo que está en pantalla. P.si: se va a guardar ---- */
  let P = null;
  function suelta() { if (!P) return; const p = P; P = null; clearTimeout(p.h); if (!p.si || !p.fin && Date.now() - p.t < 5000 || ya.has(llave(p.z.q))) return; ya.add(llave(p.z.q)); manda(p.z); }
  function ve(z, fin, sigue) {
    if (P && (!z || P.z.q !== z.q || P.z.k !== z.k)) suelta(); if (!z || !llave(z.q)) return;
    if (P) { P.fin = P.fin || fin; return; } const p = P = { z, fin, t: Date.now(), ant: ya.has(llave(z.q)), larga: !z.pide && larga(z.q) }; p.si = !p.larga;
    /* Si se queda viéndola sin dar Enter también cuenta; si siguió escribiendo, no */
    p.h = setTimeout(() => { if (P !== p) return; if (p.fin || sigue && sigue()) cierra(z.q); else P = null; }, 12000); }
  /* Dio Enter (o se quedó) sobre algo que ya estaba en pantalla: ahora sí cuenta, y se le avisa */
  function cierra(q) { if (!P || P.fin || P.z.q !== q) return; P.fin = true; const d = document.querySelector('.askb .qeN'); if (d) d.innerHTML = dentro(); if (document.hidden) suelta(); }
  const T = () => P.ant ? ['Esta ya la tenía anotada.'] : P.si ? [P.z.ant ? 'Anoté tu pregunta anterior para que me la enseñen.' : P.larga ? 'Ya la anoté.' : 'Ya la anoté para revisarla con el equipo.', 'No la guardes'] : P.larga && !P.no ? ['Esta no la guardo.', 'Guárdala para que me la enseñen'] : ['No la guardé.', 'Mejor sí'];
  const dentro = () => { const [a, b] = T(); return `${x(a)}${b ? ` <button type="button" class="lnk" data-pn>${x(b)}</button>` : ''}`; };
  const nota = () => P ? `<p class="qeN" role="status">${P.fin ? dentro() : ''}</p>` : '';
  const toca = b => { if (!P) return; P.si = !P.si; P.no = 1; const d = b.closest('.qeN'); d.innerHTML = dentro(); const c = d.querySelector('button'); c && c.focus({ preventScroll: true }); };

  addEventListener('pagehide', suelta); document.addEventListener('visibilitychange', () => { if (document.hidden) suelta(); }); addEventListener('online', vacia); setTimeout(vacia, 4000);
  return { ve, cierra, suelta, nota, toca, manda, corrige, HOJA, hay: () => !!P };
})();
