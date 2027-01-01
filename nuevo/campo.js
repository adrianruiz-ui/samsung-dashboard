/* ===== El campo: toda la base en movimiento =====
   Miles de tarjetas a la vez, una por publicación (o por comentario), en un espacio con profundidad. Lo usan pensando.js, gente.js y aterriza-vista.js.
   piezas.js mueve elementos de la página y alcanza para unas cien; aquí cada tarjeta es un resorte en una lista de números y la tarjeta de video las dibuja todas de un solo golpe.
   Cada una trae el color de su red y el dibujo de su formato; las de TikTok, su portada. Si el equipo no puede con esto, crea() devuelve null y quien lo llama sigue como antes.

   const m = EMAY.crea(caja, { n, antes, dpr })     caja: dónde va el lienzo · antes: delante de qué elemento
   m.medir(ancho, alto)     m.pon(i, [x, y, z, w, h, ry, rz, o, l, m])  la deja ahí     m.ve(i, x, y, z, w, h, ry, rz, o, l, m, retraso)  le dice a dónde ir
     x, y desde el centro, en px · z profundidad · w, h tamaño · ry giro · rz inclinación · o presencia · l luz · m cuánto toma el color de tinta(i, [r, g, b])
   m.cara(i, celda)     m.K[i] qué tan rápido llega     m.R[i] esquina     m.cada(dt, t) antes de cada cuadro: true para seguir     m.corre() · m.para() · m.quita() */
window.EMAY = (() => {
  const F = 1300, CW = 64, CH = 96, LADO = 2048, COLS = LADO / CW, FILAS = Math.floor(LADO / CH), TOPE = COLS * FILAS, D = 10, PASO = 20;
  const VS = `#version 300 es
  precision highp float; layout(location=0) in vec2 q; layout(location=1) in vec3 p; layout(location=2) in vec4 s; layout(location=3) in vec4 k; layout(location=4) in vec4 t; layout(location=5) in vec4 g;
  uniform vec2 V; out vec2 u; out vec2 b; flat out vec2 h; flat out vec4 K; flat out vec4 T; flat out vec4 G; out float gi;
  void main(){ vec2 e = s.xy * .5 + 1.5 + g.z; vec2 a = q * e; float c = cos(s.w), d = sin(s.w); vec2 r = vec2(a.x * c - a.y * d, a.x * d + a.y * c); float y = s.z; vec3 P = vec3(p.x + r.x * cos(y), p.y + r.y, p.z - r.x * sin(y));
    float w = (${F}. - P.z) / ${F}.; b = a; h = s.xy * .5; u = a / s.xy + .5; K = k; T = t; G = g; gi = y; gl_Position = vec4(P.x / V.x, -P.y / V.y, 0., max(w, .02)); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 u; in vec2 b; flat in vec2 h; flat in vec4 K; flat in vec4 T; flat in vec4 G; in float gi; uniform sampler2D A; uniform vec3 N; out vec4 o;
  void main(){ float r = min(G.w, min(h.x, h.y)); vec2 q = abs(b) - h + r; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r, a = max(fwidth(d), .001) * .75 + G.z; float m = 1. - smoothstep(-a, a, d); if (m < .004) discard;
    vec2 v = u; float pr = h.x / h.y, ca = ${CW}. / ${CH}.; if (pr > ca) v.y = .5 + (u.y - .5) * ca / pr; else v.x = .5 + (u.x - .5) * pr / ca; v = clamp(v, .012, .988);
    vec3 c = texture(A, G.xy + v * vec2(${CW}. / ${LADO}., ${CH}. / ${LADO}.)).rgb; c = mix(c, T.rgb, K.z);
    float br = 1. - smoothstep(0., .16, abs(u.x + u.y * .4 - .7 - gi * 1.5)); c += br * .2 * (1. - K.z); c += (1. - smoothstep(0., a * 2.2, abs(d + a * 1.6))) * .16 * (1. - u.y) * (1. - K.z);
    c = mix(N, c, K.y); o = vec4(c, 1.) * (m * K.x); }`;
  let FORM = null;
  /* Así se ve una publicación sin portada: el color de su red y el dibujo de su formato */
  const grupo = f => { const t = String(f || '').toLowerCase(); return /stor|histor/.test(t) ? 4 : /carr|[aá]lbum/.test(t) ? 1 : /vid|reel|short/.test(t) ? 0 : /text|hilo|encuesta|art/.test(t) ? 3 : 2; };
  function plantilla(c, color, g, v) { const X = c.getContext('2d'), hx = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)), mz = (a, f) => `rgb(${hx.map((z, i) => Math.round(z + (a[i] - z) * f)).join()})`, G = X.createLinearGradient(0, 0, CW * .5, CH); X.clearRect(0, 0, CW, CH);
    G.addColorStop(0, mz([255, 255, 255], .06 + v * .1)); G.addColorStop(.42, mz([24, 22, 66], .34 + v * .1)); G.addColorStop(1, mz([14, 12, 40], .84)); X.fillStyle = G; X.fillRect(0, 0, CW, CH); const L = X.createRadialGradient(CW * .2, 0, 0, CW * .2, 0, CH * .7); L.addColorStop(0, 'rgba(255,255,255,.34)'); L.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = L; X.fillRect(0, 0, CW, CH); X.fillStyle = X.strokeStyle = 'rgba(255,255,255,.88)'; X.lineWidth = 3; X.lineJoin = X.lineCap = 'round'; const x = CW / 2, y = CH * .42;
    if (g === 0) { X.beginPath(); X.moveTo(x - 7, y - 11); X.lineTo(x + 11, y); X.lineTo(x - 7, y + 11); X.closePath(); X.fill(); X.stroke(); }
    else if (g === 1) { X.globalAlpha = .55; X.strokeRect(x - 7, y - 15, 20, 24); X.globalAlpha = 1; X.fillRect(x - 15, y - 9, 20, 24); [-8, 0, 8].forEach((d, i) => { X.globalAlpha = i ? .5 : 1; X.beginPath(); X.arc(x + d, CH * .74, 2.2, 0, 7); X.fill(); }); X.globalAlpha = 1; }
    else if (g === 2) { X.beginPath(); X.moveTo(x - 16, y + 12); X.lineTo(x - 5, y - 4); X.lineTo(x + 2, y + 5); X.lineTo(x + 8, y - 1); X.lineTo(x + 16, y + 12); X.closePath(); X.fill(); X.beginPath(); X.arc(x + 8, y - 11, 4, 0, 7); X.fill(); }
    else if (g === 3) [30, 36, 24, 32].forEach((w, i) => { X.globalAlpha = .9 - i * .14; X.fillRect(12, y - 16 + i * 10, w, 4); });
    else { X.beginPath(); X.arc(x, y, 13, 0, 7); X.stroke(); X.beginPath(); X.arc(x, y, 7, 0, 7); X.fill(); }
    X.globalAlpha = .34; X.fillRect(9, CH * .83, 34, 3); X.fillRect(9, CH * .89, 22, 3); X.globalAlpha = 1; return c; }
  const sh = (g, t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; };

  function crea(box, { n = 3000, antes = null, dpr = 2, niebla = [18, 17, 52] } = {}) {
    const cv = document.createElement('canvas'); cv.className = 'emY'; cv.setAttribute('aria-hidden', 'true'); let g = null; try { g = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !/[?&]gl=1/.test(location.search) && !window.EMAYsuave }); } catch (e) { g = null; } if (!g) return null;
    const pr = g.createProgram(); g.attachShader(pr, sh(g, g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g, g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) { console.warn('campo', g.getProgramInfoLog(pr)); return null; }
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; box.insertBefore(cv, antes);
    const uV = g.getUniformLocation(pr, 'V'), uN = g.getUniformLocation(pr, 'N'), qb = g.createBuffer(), ib = g.createBuffer(), va = g.createVertexArray(), tx = g.createTexture(), B = new Float32Array(n * PASO); g.bindVertexArray(va); g.bindBuffer(g.ARRAY_BUFFER, qb); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.bindBuffer(g.ARRAY_BUFFER, ib); g.bufferData(g.ARRAY_BUFFER, B.byteLength, g.DYNAMIC_DRAW); [[1, 3, 0], [2, 4, 3], [3, 4, 7], [4, 4, 11], [5, 4, 15]].forEach(([l, c, o]) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, c, g.FLOAT, false, PASO * 4, o * 4); g.vertexAttribDivisor(l, 1); });
    g.bindTexture(g.TEXTURE_2D, tx); g.texStorage2D(g.TEXTURE_2D, 4, g.RGBA8, LADO, LADO); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.clearColor(0, 0, 0, 0);
    const V = new Float32Array(n * D), U = new Float32Array(n * D), T = new Float32Array(n * D), R = new Float32Array(n).fill(9), K = new Float32Array(n).fill(70), De = new Float32Array(n), Tn = new Float32Array(n * 3), Ce = new Int16Array(n), Cu = new Int32Array(97), Or = new Int32Array(n), Bk = new Uint8Array(n);
    let W = 0, H = 0, raf = 0, t0 = 0, vivo = true, mm = false, sucio = false, libre = 0, lento = 0, res = dpr; const m = { cv, n: 0, max: n, V, U, T, K, R, De, D, cada: null, ok: true };
    const tmp = document.createElement('canvas'); tmp.width = CW; tmp.height = CH; const sube = (c, i) => { g.bindTexture(g.TEXTURE_2D, tx); g.texSubImage2D(g.TEXTURE_2D, 0, i % COLS * CW, Math.floor(i / COLS) * CH, g.RGBA, g.UNSIGNED_BYTE, c); mm = true; };
    /* Las caras: primero las de red y formato, luego lo que alguien agregue */
    m.celda = dib => { if (libre >= TOPE) return -1; const i = libre++; if (dib) { tmp.getContext('2d').clearRect(0, 0, CW, CH); dib(tmp.getContext('2d'), CW, CH, tmp); sube(tmp, i); } return i; };
    PCOL.forEach(c => { for (let k = 0; k < 10; k++) m.celda((X, w, h, t) => plantilla(t, c, k >> 1, k & 1)); });
    m.cara = (i, c) => { if (c >= 0) Ce[i] = c; }; m.deRed = (i, p) => { const r = PL.indexOf(p.platform); Ce[i] = (r < 0 ? PCOL.length - 1 : r) * 10 + grupo(p.format) * 2 + (i & 1); };
    /* La portada entra en su celda en cuanto está descifrada */
    m.foto = (i, im) => { const c = m.celda((X, w, h) => { const iw = im.naturalWidth, ih = im.naturalHeight, k = Math.max(w / iw, h / ih); X.drawImage(im, (w - iw * k) / 2, (h - ih * k) / 2, iw * k, ih * k); }); if (c >= 0) { Ce[i] = c; m.corre(); } return c; };
    m.tinta = (i, c) => { Tn[i * 3] = c[0] / 255; Tn[i * 3 + 1] = c[1] / 255; Tn[i * 3 + 2] = c[2] / 255; };
    m.medir = (w, h) => { const z = document.documentElement.currentCSSZoom || 1; W = w; H = h; const d = Math.min((devicePixelRatio || 1) * z, res), a = Math.round(w * d), b = Math.round(h * d); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; sucio = true; } };
    m.pon = (i, v) => { for (let j = 0; j < D; j++) { V[i * D + j] = T[i * D + j] = v[j]; U[i * D + j] = 0; } De[i] = 0; };
    m.ve = (i, x, y, z, w, h, ry, rz, o, l, t, d) => { const a = i * D; T[a] = x; T[a + 1] = y; T[a + 2] = z; T[a + 3] = w; T[a + 4] = h; T[a + 5] = ry; T[a + 6] = rz; T[a + 7] = o; T[a + 8] = l; T[a + 9] = t; De[i] = d || 0; };
    m.corre = () => { if (!raf && vivo) { t0 = performance.now(); raf = requestAnimationFrame(cuadro); } }; m.para = () => { cancelAnimationFrame(raf); raf = 0; }; m.limpia = () => { m.para(); g.clear(g.COLOR_BUFFER_BIT); };
    m.quita = () => { vivo = false; m.para(); const x = g.getExtension('WEBGL_lose_context'); x && x.loseContext(); cv.remove(); };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); m.ok = false; m.para(); if (!vivo) return; /* Pasa al cambiar de app en el teléfono: al volver, quien lo estaba usando arma otra vez su pantalla */ const f = m.pierde, va = () => { document.removeEventListener('visibilitychange', va); cv.remove(); f && f(); }; m.pierde = null; document.hidden ? document.addEventListener('visibilitychange', va) : setTimeout(va, 60); });
    function cuadro(t) { raf = 0; if (!vivo || !m.ok) return; const real = (t - t0) / 1000, dt = Math.min(.05, real), ps = Math.max(1, Math.ceil(dt / .0125)), h = dt / ps, N = m.n; t0 = t; let mueve = false; if (m.cada && m.cada(dt, t)) mueve = true;
      /* Si el equipo no alcanza, primero baja la nitidez */
      if (real > .03 && real < .2) { if (++lento > 20 && res > 1) { res = Math.max(1, res * .72); lento = 0; m.medir(W, H); } } else if (lento) lento--;
      for (let i = 0; i < N; i++) { if (De[i] > 0) { De[i] -= dt; mueve = true; continue; } const a = i * D, k = K[i], c = 2 * Math.sqrt(k) * .88; if (V[a + 7] < .004 && T[a + 7] === 0 && U[a + 7] < .01) { V[a + 7] = 0; for (let j = 0; j < 7; j++) { V[a + j] = T[a + j]; U[a + j] = 0; } continue; }
        for (let s = 0; s < ps; s++) for (let j = 0; j < D; j++) { const q = a + j, e = T[q] - V[q]; if (j > 6) { U[q] += (e * 46 - U[q] * 13.5) * h; } else U[q] += (e * k - U[q] * c) * h; V[q] += U[q] * h; }
        if (!mueve) for (let j = 0; j < D; j++) if (Math.abs(T[a + j] - V[a + j]) > (j < 5 ? .2 : .004)) { mueve = true; break; } }
      dibuja(); if (mueve && !document.hidden) raf = requestAnimationFrame(cuadro); }
    /* De la más lejana a la más cercana, en 96 cajones de profundidad: así las de adelante tapan a las de atrás */
    function dibuja() { const N = m.n; let c = 0; Cu.fill(0); for (let i = 0; i < N; i++) { const o = V[i * D + 7], z = V[i * D + 2]; if (o < .008 || z > F * .86) { Bk[i] = 255; continue; } const b = Math.max(0, Math.min(95, ((z + 4600) / 5800 * 96) | 0)); Bk[i] = b; Cu[b + 1]++; c++; } for (let b = 0; b < 96; b++) Cu[b + 1] += Cu[b]; for (let i = 0; i < N; i++) if (Bk[i] !== 255) Or[Cu[Bk[i]]++] = i;
      for (let j = 0; j < c; j++) { const i = Or[j], a = i * D, b = j * PASO, z = V[a + 2], e = Ce[i], l = Math.max(0, Math.min(1, V[a + 8])); B[b] = V[a]; B[b + 1] = V[a + 1]; B[b + 2] = z; B[b + 3] = Math.max(.6, V[a + 3]); B[b + 4] = Math.max(.6, V[a + 4]); B[b + 5] = V[a + 5]; B[b + 6] = V[a + 6]; B[b + 7] = Math.max(0, Math.min(1, V[a + 7])); B[b + 8] = l; B[b + 9] = Math.max(0, Math.min(1, V[a + 9])); B[b + 10] = 0; B[b + 11] = Tn[i * 3]; B[b + 12] = Tn[i * 3 + 1]; B[b + 13] = Tn[i * 3 + 2]; B[b + 14] = 0; B[b + 15] = e % COLS * CW / LADO; B[b + 16] = Math.floor(e / COLS) * CH / LADO; B[b + 17] = z > 620 ? Math.min(5, (z - 620) / 90) : 0; B[b + 18] = R[i]; }
      if (mm) { g.bindTexture(g.TEXTURE_2D, tx); g.generateMipmap(g.TEXTURE_2D); mm = false; } g.viewport(0, 0, cv.width, cv.height); g.clear(g.COLOR_BUFFER_BIT); if (!c) return; g.useProgram(pr); g.bindVertexArray(va); g.bindBuffer(g.ARRAY_BUFFER, ib); g.bufferSubData(g.ARRAY_BUFFER, 0, B.subarray(0, c * PASO)); g.uniform2f(uV, W / 2, H / 2); g.uniform3f(uN, niebla[0] / 255, niebla[1] / 255, niebla[2] / 255); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, c); m.visto = c; }
    m.dibuja = dibuja; return m; }
  /* Cómo caben n tarjetas en un rectángulo sin dejar huecos: columnas completas, de izquierda a derecha (o de abajo hacia arriba) */
  function mosaico(n, w, h, prop = .72) { let f = Math.max(1, Math.round(Math.sqrt(n * h * prop / w))); f = Math.min(f, n); const c = Math.ceil(n / f); return { c, f, w: w / c, h: h / f }; }
  /* Uno solo para todas las escenas: nunca hay dos a la vez, y así el equipo prepara la tarjeta de video una vez */
  let UNO = null; function comun(box, antes) { if (!UNO || !UNO.ok) UNO = crea(box, { n: 16000, antes }); else box.insertBefore(UNO.cv, antes || null); if (UNO) UNO.pierde = null; return UNO; }
  return { crea, comun, mosaico, F, grupo };
})();
