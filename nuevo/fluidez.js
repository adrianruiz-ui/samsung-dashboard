/* Prueba fija de fluidez.
   Recorre siempre la misma secuencia de interacciones del tablero y mide, cuadro por cuadro, cuánto tarda cada una.
   Sirve para comparar antes y después de un cambio, en la computadora y con los datos reales de quien la corre.
   No envía nada a ningún lado: el resultado se queda en pantalla y se puede copiar.
   Se carga solo cuando se pide (Ctrl K, «Prueba de fluidez», o la liga al pie de la página). */
(() => {
  const CSS = `.flz{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:95;width:min(560px,calc(100*var(--vw) - 24px));max-height:min(calc(72*var(--vh)),640px);display:flex;flex-direction:column;background:var(--over,var(--card));color:var(--ink);border-radius:20px;box-shadow:0 0 0 1px var(--line),var(--oshadow,var(--shadow));font:400 13px var(--body);overflow:hidden}
.flz header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:16px 18px 10px}
.flz header small{display:block;font-size:11.5px;color:var(--ink2);margin-bottom:3px}
.flz header b{font:600 16px/1.25 var(--display)}
.flz .flzb{height:3px;background:var(--soft);margin:0 18px;border-radius:2px;overflow:hidden}
.flz .flzb i{display:block;height:100%;width:100%;background:var(--accent);transform-origin:0 50%;transform:scaleX(0);transition:transform .3s var(--ease)}
.flz .flzl{overflow:auto;padding:8px 18px 4px}
.flz table{width:100%;border-collapse:collapse}
.flz th{font:500 11.5px var(--body);color:var(--ink2);text-align:right;padding:6px 0 6px 10px}
.flz th:first-child,.flz td:first-child{text-align:left;padding-left:0}
.flz td{padding:7px 0 7px 10px;border-top:1px solid var(--line);text-align:right;white-space:nowrap}
.flz td:first-child{white-space:normal}
.flz td em{font-style:normal;font-weight:600;color:var(--good)}
.flz td em.lo{color:var(--warn)}
.flz td em.mid{color:var(--ink2);font-weight:500}
.flz footer{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:10px 18px 14px}
.flz footer span{font-size:11.5px;color:var(--ink2);line-height:1.4}
.flz footer div{display:flex;gap:8px;flex:none}
.flz button{font:500 12.5px var(--body);min-height:34px;padding:0 14px;border-radius:999px;background:var(--soft);color:var(--ink)}
.flz button.go{background:var(--ink);color:var(--card)}
.flz header>div{min-width:0}
.flz header button{flex:none}
@media (max-width:640px){.flz{bottom:76px;font-size:12.5px}
.flz header{padding:14px 14px 10px}.flz header b{font-size:15px}.flz .flzb{margin:0 14px}.flz .flzl{padding:6px 14px 2px}
.flz table{table-layout:fixed}.flz :is(th,td):nth-child(2){display:none}.flz :is(th,td):nth-child(3){width:58px}.flz :is(th,td):nth-child(4){width:34%}.flz td{white-space:normal;line-height:1.35}.flz td:nth-child(3){white-space:nowrap}
.flz footer{flex-direction:column;align-items:stretch;gap:10px;padding:10px 14px 14px}.flz footer button{flex:1;min-height:40px}
.flz.run :is(.flzl,footer){display:none}.flz.run header button{visibility:hidden}.flz.run .flzb{margin-bottom:14px}}`;
  const wait = ms => new Promise(r => setTimeout(r, ms)), raf = () => new Promise(r => requestAnimationFrame(r));
  let busy = false;

  /* Mide los cuadros mientras corre una interacción: cuántos hubo, el más lento y cuántos se pasaron del presupuesto */
  async function measure(act, ms, budget) {
    const fr = []; let on = true, last = 0;
    const tick = t => { if (last) fr.push(t - last); last = t; if (on) requestAnimationFrame(tick); };
    requestAnimationFrame(tick); await raf(); await raf();
    fr.length = 0; stir(ms); act(); await wait(ms); on = false; await raf();
    const worst = fr.length ? Math.max(...fr) : 0;
    const slow = fr.filter(d => d > budget).length; let at = 0; for (const d of fr) { at += d; if (d === worst) break; } return { n: fr.length, worst, at: Math.round(at), slow, bad: slow >= 3 || worst > budget * 4 };
  }
  /* El presupuesto depende de la pantalla: un cuadro y medio de su ritmo normal (25 ms a 60 Hz) */
  async function pace() { const fr = []; let last = 0; for (let i = 0; i < 24; i++) { const t = await raf(); if (last) fr.push(t - last); last = t; } fr.sort((a, b) => a - b); return fr[Math.floor(fr.length / 2)] || 16.7; }

  /* El cambio de semana se mide siempre, también si el tablero está en mes o en año: se pasa a semana solo para esos dos pasos, fuera de la medición, y se regresa al periodo que estaba */
  let was = null;
  const toWeek = async () => { if (S.pt === 'w') return; was = { pt: S.pt, end: S.end, mon: S.mon, mons: S.mons }; S.pt = 'w'; setPer('w'); update(); await wait(1500); };
  const fromWeek = async () => { if (!was) return; Object.assign(S, was); was = null; setPer(S.pt); update(); await wait(1500); };

  /* En un equipo lento el tema puede seguir cambiando al acabar el paso: sin esperarlo, el regreso no hacía nada y el tablero se quedaba en el otro tema */
  const calm = async () => { for (let i = 0; i < 30 && theme.busy; i++) await wait(100); };

  function steps() {
    const mini = () => { const b = document.getElementById('sMini'); b && b.click(); }, sample = () => { const r = range(); return pool(r).find(o => o.link) || pool(r)[0] || P[0]; };
    const wide = innerWidth > 900, canStep = LAST > 1, back = S.end > 1 ? -1 : 1;
    return [
      wide && ['Plegar el menú lateral', mini, 700],
      wide && ['Desplegar el menú lateral', mini, 700],
      canStep && ['Cambiar de semana', () => step(back), 1000, toWeek],
      canStep && ['Volver a la semana', () => step(-back), 1000, null, fromWeek],
      ['Abrir los filtros', () => openFilters(document.getElementById('bFlt')), 900],
      ['Cerrar los filtros', () => closeSheet(), 700],
      ['Abrir la ficha de una publicación', () => { const o = sample(); o && openPost(o, document.querySelector('#main .tile')); }, 1000],
      ['Cerrar la ficha', () => closeSheet(), 700],
      ['Bajar por la página', () => scrollTo({ top: Math.min(1400, document.documentElement.scrollHeight - innerHeight), behavior: 'smooth' }), 1100],
      ['Volver arriba', () => scrollTo({ top: 0, behavior: 'smooth' }), 1100],
      ['Ir a Resultados', () => go('res'), 1300],
      ['Ir a Creatividad', () => go('cre'), 1300],
      ['Ir al Mapa de campañas', () => go('map'), 1500],
      ['Ir a Control', () => go('ctl'), 1100],
      ['Regresar a Hoy', () => go('hoy'), 1300],
      ['Cambiar de tema', () => theme(), 900, null, calm],
      ['Regresar el tema', () => theme(), 900, null, calm]
    ].filter(Boolean);
  }

  async function run(el) {
    /* La primera entrada a cada espacio cuesta casi el doble que las siguientes: sin saber cuánto lleva abierto el tablero, dos resultados no se pueden comparar */
    const opened = Math.round(performance.now() / 1000);
    if (busy) return; busy = true;
    const start = { space: S.space, y: scrollY }, list = steps(), body = el.querySelector('tbody'), bar = el.querySelector('.flzb i'), ttl = el.querySelector('header b'), sm = el.querySelector('header small'), foot = el.querySelector('footer span'), btn = el.querySelector('.go');
    body.innerHTML = ''; btn.disabled = true; btn.textContent = 'Midiendo…'; foot.textContent = sm.textContent = 'No toques nada mientras corre: dura cerca de medio minuto.'; el.classList.add('run');
    if (S.space !== 'hoy') { go('hoy'); await wait(1300); } scrollTo({ top: 0 }); await wait(300);
    const hz = await pace(), budget = hz * 1.5, out = [];
    for (let i = 0; i < list.length; i++) {
      const [name, act, ms, pre, post] = list[i]; ttl.textContent = `Paso ${i + 1} de ${list.length}: ${name.toLowerCase()}`;
      if (pre) await pre(); let m; try { m = await measure(() => { /* igual que un toque de verdad: avisa que hay movimiento, para que el trabajo de fondo espere */ typeof stir === 'function' && stir(TCH ? 1400 : 500); act(); }, ms, budget); } catch (e) { m = { n: 0, worst: 0, slow: 0, err: 1 }; }
      out.push({ name, ...m }); bar.style.transform = `scaleX(${(i + 1) / list.length})`;
      const tr = document.createElement('tr'); tr.innerHTML = `<td>${name}</td><td>${m.n}</td><td>${Math.round(m.worst)} ms</td><td><em class="${m.bad || m.err ? 'lo' : m.slow ? 'mid' : ''}">${m.err ? 'no se pudo medir' : m.bad ? 'tropiezo: ' + m.slow + (m.slow === 1 ? ' cuadro lento' : ' cuadros lentos') : m.slow ? m.slow + (m.slow === 1 ? ' cuadro perdido' : ' cuadros perdidos') : 'fluido'}</em></td>`; body.appendChild(tr); tr.scrollIntoView({ block: 'nearest' });
      if (post) await post();
      await wait(250);
    }
    if (S.space !== start.space) { go(start.space); await wait(600); } scrollTo({ top: start.y }); el.classList.remove('run'); sm.textContent = 'Prueba fija de fluidez';
    const bad = out.filter(x => x.bad || x.err), lost = out.filter(x => !x.bad && x.slow).length, worst = out.reduce((a, x) => x.worst > a.worst ? x : a, out[0]);
    ttl.textContent = !bad.length ? (lost ? `Sin tropiezos en los ${out.length} pasos; ${lost === 1 ? 'en 1 se perdió' : 'en ' + lost + ' se perdieron'} uno o dos cuadros` : `Fluido en los ${out.length} pasos: ningún cuadro se pasó de ${Math.round(budget)} ms`) : `${bad.length} de ${out.length} pasos con tropiezos: ${bad.map(x => x.name.toLowerCase()).slice(0, 3).join(', ')}${bad.length > 3 ? ' y más' : ''}`;
    foot.textContent = `Pantalla a ${Math.round(1000 / hz)} cuadros por segundo. El cuadro más lento fue de ${Math.round(worst.worst)} ms, al ${worst.name.toLowerCase()}. ${typeof VG === 'undefined' ? '' : VG.n ? `El revisor tuvo que reparar ${VG.n} ${VG.n === 1 ? 'gráfica' : 'gráficas'}: copia el resultado y pásamelo.` : 'Ninguna gráfica necesitó reparación.'}`;
    const txt = [`Prueba de fluidez · ${new Date().toLocaleString('es-MX')} · ${innerWidth}×${innerHeight} · ${Math.round(1000 / hz)} Hz · ${P.length} publicaciones · ${{ w: 'semana', m: 'mes', y: 'año' }[S.pt] || ''} · tablero abierto hace ${opened < 90 ? opened + ' s' : Math.round(opened / 60) + ' min'} · gráficas reparadas: ${typeof VG === 'undefined' ? 'sin dato' : VG.n + (VG.log.length ? ' ' + JSON.stringify(VG.log) : '')}`, ...out.map(x => `${x.name}: ${x.n} cuadros, peor ${Math.round(x.worst)} ms${x.slow ? ' (a los ' + x.at + ')' : ''}, ${x.err ? 'no se pudo medir' : x.bad ? 'TROPIEZO, ' + x.slow + ' lentos' : x.slow ? x.slow + ' perdidos' : 'fluido'}`)].join('\n');
    el._txt = txt; el.querySelector('.cp').hidden = false; btn.disabled = false; btn.textContent = 'Repetir'; busy = false;
  }

  window.openFluidez = () => {
    if (document.querySelector('.flz')) return;
    if (!document.getElementById('flzCss')) { const st = document.createElement('style'); st.id = 'flzCss'; st.textContent = CSS; document.head.appendChild(st); }
    const el = document.createElement('section'); el.className = 'flz'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Prueba de fluidez');
    el.innerHTML = `<header><div><small>Prueba fija de fluidez</small><b>Mide ${steps().length} interacciones, siempre las mismas</b></div><button class="x" aria-label="Cerrar la prueba">Cerrar</button></header><div class="flzb"><i></i></div>
      <div class="flzl"><table><thead><tr><th>Paso</th><th>Cuadros</th><th>Peor cuadro</th><th>Resultado</th></tr></thead><tbody></tbody></table></div>
      <footer><span>Abre y cierra menús, filtros, una ficha, cambia de semana, de espacio y de tema, y cuenta los cuadros de cada movimiento. Tropiezo = tres cuadros lentos o más en un mismo movimiento. Nada sale de tu navegador.</span><div><button class="cp" hidden>Copiar resultado</button><button class="go">Empezar</button></div></footer>`;
    document.body.appendChild(el);
    el.querySelector('.x').addEventListener('click', () => { if (!busy) el.remove(); });
    el.querySelector('.go').addEventListener('click', () => run(el));
    el.querySelector('.cp').addEventListener('click', async e => { try { await navigator.clipboard.writeText(el._txt || ''); e.target.textContent = 'Copiado'; } catch (x) { e.target.textContent = 'No se pudo copiar'; } setTimeout(() => e.target.textContent = 'Copiar resultado', 1600); });
  };
})();
