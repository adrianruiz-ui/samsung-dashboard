/* ===== Historias en 3D =====
   Motor de escenas de la sección Historias: modelos, luz, sombras y cámara con three.js (vendor/three.min.js, licencia MIT).
   Se lee solo al entrar a Historias. Hay un solo contexto WebGL para todas las escenas: cada tarjeta tiene su lienzo 2D y recibe la imagen ya dibujada.
   Solo se dibuja mientras algo se mueve y la tarjeta está a la vista; quieto no gasta nada. Las cifras y los textos los decide story.js: aquí solo se dibuja. */
import * as T from './vendor/three.min.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eout = k => 1 - Math.pow(1 - k, 3);
const eback = k => { const c = 1.35; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const still = () => { try { return typeof RM !== 'undefined' && RM; } catch (e) { return false; } };
const zoomOf = () => { try { return window.smxZoom ? window.smxZoom() || 1 : 1; } catch (e) { return 1; } };

/* ---- Colores del tema: se leen de las variables CSS, ya compuestos sobre el fondo de la tarjeta ---- */
let pc = null, BG = '#fff';
function hexOf(s) { if (typeof s === 'number') return s; s = String(s == null ? '' : s).trim(); const m = /^var\((--[\w-]+)\)$/.exec(s); if (m) s = getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim();
  if (!pc) { const c = document.createElement('canvas'); c.width = c.height = 1; pc = c.getContext('2d', { willReadFrequently: true }); }
  pc.globalAlpha = 1; pc.fillStyle = BG; pc.fillRect(0, 0, 1, 1); pc.fillStyle = '#808080'; pc.fillStyle = s; pc.fillRect(0, 0, 1, 1); const d = pc.getImageData(0, 0, 1, 1).data; return (d[0] << 16) | (d[1] << 8) | d[2]; }
function pal() { BG = '#fff'; const card = hexOf('var(--card)'); BG = '#' + card.toString(16).padStart(6, '0'); const g = n => hexOf('var(' + n + ')'), c = new T.Color(card);
  return { card, ink: g('--ink'), ink2: g('--ink2'), ink3: g('--ink3'), mark: g('--mark'), line: g('--line'), soft: g('--soft'), dim: g('--dim'), accent: g('--accent'), fol: g('--fol'), dark: .2126 * c.r + .7152 * c.g + .0722 * c.b < .2 }; }
const mix = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k);

/* ---- Un solo motor de dibujo ---- */
let R = null, ENV = null, dead = false, raf = 0; const VIEWS = new Set();
function rdr() { if (R || dead) return R; try { const t = document.createElement('canvas'); if (!(t.getContext('webgl2') || t.getContext('webgl'))) { dead = true; return null; } } catch (e) { dead = true; return null; }
  try { R = new T.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); } catch (e) { dead = true; R = null; return null; }
  R.setPixelRatio(1); R.setClearColor(0x000000, 0); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.NoToneMapping; R.setScissorTest(true);
  R.domElement.addEventListener('webglcontextlost', e => e.preventDefault()); R.domElement.addEventListener('webglcontextrestored', () => { ENV = null; VIEWS.forEach(v => { v.scene.environment = env(); v.need(); }); });
  return R; }
/* Entorno de estudio para los reflejos de vidrio y metal: una caja gris con paneles de luz */
function env() { if (ENV) return ENV; const s = new T.Scene(), g = new T.BoxGeometry(1, 1, 1), room = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x9da2ab, side: T.BackSide })); room.scale.set(20, 12, 20); s.add(room);
  const pan = (x, y, z, sx, sy, sz, i) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(i, i, i) })); m.position.set(x, y, z); m.scale.set(sx, sy, sz); s.add(m); };
  pan(0, 5.9, 0, 10, .1, 10, 5); pan(-9.9, 2, 2, .1, 5, 7, 3); pan(9.9, 1.5, -3, .1, 4, 5, 2.2); pan(0, 2.5, 9.9, 9, 4, .1, 1.6); pan(0, 1, -9.9, 6, 2, .1, 1.2);
  const pm = new T.PMREMGenerator(R); ENV = pm.fromScene(s, .035).texture; pm.dispose(); g.dispose(); return ENV; }
function loop() { if (!raf) raf = requestAnimationFrame(tick); }
function tick(now) { raf = 0; let more = false;
  VIEWS.forEach(v => { if (!v.F.isConnected) return v.dispose(); if (!v.vis || !v.w) return; if (!(v.tw.length || v.dirty || now < v.driftT)) return v.calm(); v.dirty = false; if (v.tw.length || now < v.driftT) v.low(); v.frame(now); if (v.tw.length || now < v.driftT) more = true; else v.calm(); });
  if (more) loop(); }

const M4 = new T.Matrix4(), M5 = new T.Matrix4(), Q4 = new T.Quaternion(), E3 = new T.Euler(), P3 = new T.Vector3(), S3 = new T.Vector3(), C3 = new T.Color();
const mat = (x, y, z, sx, sy, sz, rx = 0, ry = 0) => { E3.set(rx, ry, 0); Q4.setFromEuler(E3); return M4.compose(P3.set(x, y, z), Q4, S3.set(sx, sy, sz)); };
const inst = (geo, m, n, sh) => { const im = new T.InstancedMesh(geo, m, n); im.frustumCulled = false; im.castShadow = sh !== 0; im.receiveShadow = sh !== 0; for (let i = 0; i < n; i++) im.setMatrixAt(i, mat(0, -50, 0, 0, 0, 0)); return im; };
const tex = (cv, rep) => { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = R ? Math.min(8, R.capabilities.getMaxAnisotropy()) : 1; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; } return t; };
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
/* Rectángulo de esquinas redondas en el plano XY, centrado */
function rrect(w, h, r) { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }

class View {
  constructor(F, spec, key) { rdr(); const P = this.P = pal(); this.F = F; this.spec = spec; this.key = key; this.tw = []; this.labs = []; this.vis = true; this.w = 0; this.dirty = true; this.driftT = 0; this.gone = false; this.fresh = true;
    F.classList.add('g3'); F.removeAttribute('data-sig'); F.innerHTML = ''; const cv = this.cv = document.createElement('canvas'); cv.className = 'h3c'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', spec.label || ''); this.cx = cv.getContext('2d');
    this.L = document.createElement('div'); this.L.className = 'h3l'; F.append(cv, this.L);
    const sc = this.scene = new T.Scene(); sc.fog = new T.Fog(P.card, 30, 120); sc.environment = env(); sc.environmentIntensity = P.dark ? .4 : .42;
    this.cam = new T.PerspectiveCamera(30, 2, .2, 600); this.cs = { p: V3(0, 6, 12), l: V3(), fn: 30, ff: 120 };
    this.hemi = new T.HemisphereLight(P.dark ? 0x9a98cc : 0xffffff, P.dark ? 0x0d0c26 : 0xd0d0e2, P.dark ? .5 : .95); sc.add(this.hemi);
    const sun = this.sun = new T.DirectionalLight(0xffffff, P.dark ? 1.7 : 2.35); sun.castShadow = true; const ph = innerWidth <= 640; sun.shadow.mapSize.set(ph ? 1024 : 2048, ph ? 1024 : 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.shadow.radius = 5; sc.add(sun, sun.target);
    const gm = new T.ShadowMaterial({ color: 0x000000, opacity: P.dark ? .5 : .2 }); this.ground = new T.Mesh(new T.PlaneGeometry(1600, 1600), gm); this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true; sc.add(this.ground);
    this.ray = new T.Raycaster();
    this.ro = new ResizeObserver(es => { const r = es[0].contentRect; this.fit(r.width, r.height); }); this.ro.observe(F);
    this.io = new IntersectionObserver(es => { if (!F.isConnected) return this.dispose(); this.vis = es[0].isIntersecting; if (this.vis) this.need(); }, { rootMargin: '160px' }); this.io.observe(F);
    const ev = (n, f) => cv.addEventListener(n, f); ev('click', e => { if (this.dragged) { this.dragged = false; return; } const h = this.hit(e); if (h != null && this.onPick) this.onPick(h, e); });
    /* Girar la escena: arrastrar con el puntero o el dedo la mueve unos grados y al soltar vuelve a su lugar en el siguiente paso */
    this.yaw = this.pit = 0; let g = null; cv.style.touchAction = 'pan-y'; ev('pointerdown', e => { if (e.button) return; g = { x: e.clientX, y: e.clientY, a: this.yaw, b: this.pit, on: false }; this.dragged = false; });
    const mv = e => { if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y; if (!g.on) { if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; g.on = true; this.low(); this.dragged = true; this.driftT = 0; this.onHover && this.onHover(null); try { cv.setPointerCapture(e.pointerId); } catch (x) {} cv.style.cursor = 'grabbing'; } const lim = spec.kind === 'race' ? .3 : .95; this.yaw = clamp(g.a - dx * .0052, -lim, lim); if (e.pointerType !== 'touch') this.pit = clamp(g.b + dy * .0034, -.28, spec.kind === 'race' ? .3 : .5); this.need(); };
    const up = () => { if (g && g.on) { cv.style.cursor = ''; setTimeout(() => { this.dragged = false; }, 60); } g = null; }; ev('pointermove', mv); ev('pointerup', up); ev('pointercancel', up);
    ev('pointermove', e => { if (e.pointerType === 'touch' || (g && g.on)) return; const h = this.hit(e); if (h !== this.hov) { this.hov = h; cv.style.cursor = h != null && this.onPick ? 'pointer' : ''; this.onHover && this.onHover(h, e); } }); ev('pointerleave', () => { if (this.hov != null) { this.hov = null; this.onHover && this.onHover(null); } });
    KINDS[spec.kind](this, spec); VIEWS.add(this); }
  /* En teléfono se dibuja a 2 pixeles por punto mientras algo se mueve y, ya quieta, una vez más a toda la nitidez de la pantalla */
  res() { const z = zoomOf(), ph = innerWidth <= 640; let d = Math.min((devicePixelRatio || 1) * z, ph && !this.hi ? 2 : 3); while (this.w * d * this.h * d > 5.4e6) d *= .92; this.pw = Math.round(this.w * d); this.ph = Math.round(this.h * d); this.cv.width = this.pw; this.cv.height = this.ph; }
  low() { clearTimeout(this.ct); if (this.hi) { this.hi = 0; this.res(); } }
  calm() { if (this.hi || innerWidth > 640 || !(devicePixelRatio > 2)) return; clearTimeout(this.ct); this.ct = setTimeout(() => { if (this.gone || !this.vis || this.tw.length || performance.now() < this.driftT || this.dragged) return; this.hi = 1; this.res(); this.need(); }, 420); }
  fit(w, h) { if (!w || !h) return; this.w = w; this.h = h; this.res(); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.refit && this.refit(); this.need(); }
  need() { this.dirty = true; loop(); }
  drift(ms) { this.driftT = still() ? 0 : performance.now() + ms; loop(); }
  /* Movimiento con tiempo: fn(k) con k de 0 a 1. Con movimiento reducido salta al final */
  tween(dur, fn, delay = 0, ease = eio) { if (still() || dur <= 0) { fn(1); return this.need(); } this.tw.push({ t0: performance.now() + delay, dur, fn, ease }); loop(); }
  stop() { this.tw.forEach(t => t.fn(1)); this.tw = []; }
  camTo(to, dur) { const a = { p: this.cs.p.clone(), l: this.cs.l.clone(), fn: this.cs.fn, ff: this.cs.ff }, b = { p: to.p, l: to.l, fn: to.fn == null ? a.fn : to.fn, ff: to.ff == null ? a.ff : to.ff };
    this.tween(dur, k => { this.cs.p.lerpVectors(a.p, b.p, k); this.cs.l.lerpVectors(a.l, b.l, k); this.cs.fn = a.fn + (b.fn - a.fn) * k; this.cs.ff = a.ff + (b.ff - a.ff) * k; }); }
  /* Cámara que encuadra una caja apoyada en el piso (centro cx, cz; medios hx, hz; alto hy) vista con elevación el y giro az. Se ajusta proyectando sus esquinas hasta que caben y quedan centradas */
  frameBox(cx, cz, hx, hz, hy, el, az, pad = 1.08) { const e = T.MathUtils.degToRad(el), a = T.MathUtils.degToRad(az), dir = V3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), cam = this.fc || (this.fc = new T.PerspectiveCamera());
    cam.fov = this.cam.fov; cam.aspect = this.cam.aspect || 2; cam.near = .05; cam.far = 9000; cam.updateProjectionMatrix(); const look = V3(cx, hy / 2, cz), cs = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz => [0, hy].forEach(y => cs.push(V3(cx + sx * hx, y, cz + sz * hz))))); let dist = 10;
    const ext = () => { cam.position.copy(look).addScaledVector(dir, dist); cam.lookAt(look); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9, bad = false; cs.forEach(c => { P3.copy(c).project(cam); if (P3.z > 1 || P3.z < -1) bad = true; x0 = Math.min(x0, P3.x); x1 = Math.max(x1, P3.x); y0 = Math.min(y0, P3.y); y1 = Math.max(y1, P3.y); }); return bad ? [-9, 9, -9, 9] : [x0, x1, y0, y1]; };
    const tv = Math.tan(T.MathUtils.degToRad(cam.fov) / 2);
    for (let it = 0; it < 5; it++) { let lo = .3, hi = 4000; for (let j = 0; j < 30; j++) { dist = (lo + hi) / 2; const [x0, x1, y0, y1] = ext(); Math.max(x1 - x0, y1 - y0) / 2 * pad > 1 ? lo = dist : hi = dist; }
      const [x0, x1, y0, y1] = ext(), up = V3(0, 1, 0).applyQuaternion(cam.quaternion), right = V3(1, 0, 0).applyQuaternion(cam.quaternion); look.addScaledVector(right, (x0 + x1) / 2 * dist * tv * cam.aspect).addScaledVector(up, (y0 + y1) / 2 * dist * tv); }
    ext(); const dp = hx + hz; return { p: cam.position.clone(), l: look.clone(), fn: dist * .97, ff: dist + dp * 7 + 40 }; }
  shadowBox(cx, cz, r) { const s = this.sun, c = s.shadow.camera; s.target.position.set(cx, 0, cz); s.position.set(cx - r * .9 - 8, r * 1.5 + 16, cz + r * .7 + 8); c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = r * 5 + 80; c.updateProjectionMatrix(); s.target.updateMatrixWorld(); }
  label(html, p, cls, delay) { const el = document.createElement('span'); el.className = 'h3g ' + (cls || ''); el.innerHTML = html; if (delay && !still()) el.style.animationDelay = delay + 'ms'; this.L.appendChild(el); this.labs.push({ el, p, hd: cls === 'hd' }); return el; }
  clearLabels() { this.L.innerHTML = ''; this.labs = []; }
  project(p) { P3.copy(p).project(this.cam); return { x: (P3.x + 1) / 2 * this.w, y: (1 - P3.y) / 2 * this.h, back: P3.z > 1 }; }
  hit(e) { if (!this.pick || !this.w) return null; const b = this.cv.getBoundingClientRect(); this.ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height * 2 - 1)), this.cam); return this.pick(this.ray); }
  frame(now) { const r = rdr(); if (!r) return; for (let i = this.tw.length - 1; i >= 0; i--) { const t = this.tw[i], k = clamp((now - t.t0) / t.dur); if (now >= t.t0) t.fn(t.ease(k)); if (k >= 1) this.tw.splice(i, 1); }
    const c = this.cam, s = this.cs; c.position.copy(s.p); if (now < this.driftT && !this.noDrift) { const a = Math.sin(now * .00023) * .045, dx = s.p.x - s.l.x, dz = s.p.z - s.l.z; c.position.x = s.l.x + dx * Math.cos(a) - dz * Math.sin(a); c.position.z = s.l.z + dx * Math.sin(a) + dz * Math.cos(a); }
    if (this.yaw || this.pit) { const o = c.position.clone().sub(s.l), sp = new T.Spherical().setFromVector3(o); sp.theta += this.yaw; sp.phi = clamp(sp.phi - this.pit, .12, 1.5); c.position.copy(s.l).add(o.setFromSpherical(sp)); }
    c.lookAt(s.l); this.scene.fog.near = s.fn; this.scene.fog.far = s.ff; c.updateMatrixWorld(); this.onFrame && this.onFrame(now);
    const d = r.domElement; if (d.width < this.pw || d.height < this.ph) r.setSize(Math.max(d.width, this.pw), Math.max(d.height, this.ph), false);
    r.setViewport(0, 0, this.pw, this.ph); r.setScissor(0, 0, this.pw, this.ph); r.clear(); r.render(this.scene, c); this.cx.clearRect(0, 0, this.pw, this.ph); this.cx.drawImage(d, 0, d.height - this.ph, this.pw, this.ph, 0, 0, this.pw, this.ph);
    for (const l of this.labs) { const q = this.project(typeof l.p === 'function' ? l.p() : l.p); /* Los rótulos de grupo nunca se salen del lienzo */ if (l.hd) { if (l.hw == null) l.hw = (l.el.firstChild ? l.el.firstChild.offsetWidth : 0) / 2 + 2; q.x = l.hw * 2 > this.w ? this.w / 2 : clamp(q.x, l.hw, this.w - l.hw); } l.el.style.transform = `translate3d(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px,0)`; l.el.style.visibility = q.back ? 'hidden' : ''; } }
  dispose() { if (this.gone) return; this.gone = true; clearTimeout(this.ct); VIEWS.delete(this); this.ro.disconnect(); this.io.disconnect(); this.tw = [];
    this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? [].concat(o.material) : []; ms.forEach(m => { ['map', 'emissiveMap', 'roughnessMap', 'alphaMap'].forEach(k => m[k] && m[k].dispose()); m.dispose(); }); o.dispose && o.isInstancedMesh && o.dispose(); }); if (this.F._h3 === this) this.F._h3 = null; }
}

/* Estado de cada figura: números que viajan del paso anterior al nuevo, con un pequeño desfase entre figuras */
function morph(v, us, to, dur, apply, now, sp = .5) { const n = us.length; us.forEach((u, i) => { u.a = { ...u.c }; u.b = { ...u.c, ...to[i] }; });
  const run = k => { for (let i = 0; i < n; i++) { const u = us[i], d = n > 1 ? i / (n - 1) * sp : 0, q = clamp((k - d) / (1 - sp)), e = eio(q), eb = eback(q); for (const key in u.b) u.c[key] = u.a[key] + (u.b[key] - u.a[key]) * (key === 's' && u.b.s > u.a.s ? eb : e); } apply(); };
  if (now) { run(1); v.need(); } else v.tween(dur, run, 0, k => k); }
const rgb = h => { C3.set(h); return { r: C3.r, g: C3.g, b: C3.b }; };

const KINDS = {};

/* ================= Historia 1: estadios ================= */
const EA = 1, EB = .78, EN = 2.6, erad = t => 1 / Math.pow(Math.pow(Math.abs(Math.cos(t)) / EA, EN) + Math.pow(Math.abs(Math.sin(t)) / EB, EN), 1 / EN);
/* Barrido de uno o varios perfiles (k = fracción del radio, y = altura) alrededor de la planta del estadio. Cada tramo del perfil lleva sus propios vértices para que las aristas se vean nítidas */
function sweep(profiles, segs, ur, t0 = -Math.PI / 2) { const pos = [], uv = [], idx = []; let n = 0;
  for (let s = 0; s < segs; s++) { const ta = t0 + s / segs * Math.PI * 2, tb = t0 + (s + 1) / segs * Math.PI * 2, ra = erad(ta), rb = erad(tb);
    profiles.forEach(pf => { let d = 0; for (let j = 0; j < pf.length - 1; j++) { const [k0, y0] = pf[j], [k1, y1] = pf[j + 1], len = Math.hypot(k1 - k0, y1 - y0), tot = pf.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pf[i - 1][0], p[1] - pf[i - 1][1]) : 0, 0);
      pos.push(Math.cos(ta) * ra * k0, y0, Math.sin(ta) * ra * k0, Math.cos(tb) * rb * k0, y0, Math.sin(tb) * rb * k0, Math.cos(tb) * rb * k1, y1, Math.sin(tb) * rb * k1, Math.cos(ta) * ra * k1, y1, Math.sin(ta) * ra * k1);
      const u0 = s / segs * ur, u1 = (s + 1) / segs * ur, v0 = d / tot, v1 = (d + len) / tot; uv.push(u0, v0, u1, v0, u1, v1, u0, v1); idx.push(n, n + 2, n + 1, n, n + 3, n + 2); n += 4; d += len; } }); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.per = idx.length / segs; return g; }
const E_SHELL = [[[.955, 0], [1, .07], [1, .5], [.93, .5]], [[.66, .2], [.69, .2], [.69, .24]], [[.44, 0], [.44, .03]]], E_STANDS = [[[.44, .03], [.66, .2]], [[.69, .24], [.93, .5]]], E_ROOF = [[[.875, .652], [1.035, .59], [1.035, .566], [.875, .628], [.875, .652]]], E_FLOOR = [[[.002, .004], [.44, .004]]];
function estGeo(segs) { const pitch = new T.PlaneGeometry(.62, .4); pitch.rotateX(-Math.PI / 2); pitch.translate(0, .009, 0);
  /* Columnas que sostienen la cubierta: una cada dos tramos */
  const plaza = sweep([[[.002, .0015], [1.13, .0015], [1.15, -.02]]], segs, 1);
  return { plaza, shell: sweep(E_SHELL, segs, segs / 2), stands: sweep(E_STANDS, segs, segs / 2), roof: sweep(E_ROOF, segs, segs / 2), floor: sweep(E_FLOOR, segs, 1), pitch }; }
function estTex(P) { const [a, x] = cnv(512, 330); for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#2c9548' : '#32a552'; x.fillRect(i * 512 / 12, 0, 512 / 12 + 1, 330); }
  x.strokeStyle = 'rgba(255,255,255,.92)'; x.lineWidth = 4; x.strokeRect(10, 10, 492, 310); x.beginPath(); x.moveTo(256, 10); x.lineTo(256, 320); x.stroke(); x.beginPath(); x.arc(256, 165, 46, 0, 7); x.stroke(); x.strokeRect(10, 85, 76, 160); x.strokeRect(426, 85, 76, 160); x.strokeRect(10, 128, 28, 74); x.strokeRect(474, 128, 28, 74);
  /* Gradas: filas a lo ancho y puntos de gente, en claro para que el color de la figura mande */
  const [b, y] = cnv(256, 128); y.fillStyle = '#fff'; y.fillRect(0, 0, 256, 128); for (let r = 0; r < 10; r++) { y.fillStyle = 'rgba(0,0,0,.16)'; y.fillRect(0, r * 12.8, 256, 2.2); } let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) { const t = rnd(); y.fillStyle = t < .5 ? `rgba(0,0,0,${(.1 + rnd() * .3).toFixed(2)})` : `rgba(255,255,255,${(.25 + rnd() * .5).toFixed(2)})`; y.fillRect(rnd() * 256, Math.floor(rnd() * 10) * 12.8 + 3, 3.4, 8.2); } y.fillStyle = 'rgba(0,0,0,.3)'; y.fillRect(126, 0, 4, 128);
  /* Muro: costillas verticales */
  const [c, z] = cnv(64, 128); z.fillStyle = '#fff'; z.fillRect(0, 0, 64, 128); z.fillStyle = 'rgba(23,22,63,.5)'; [[30, 9], [56, 9], [82, 7]].forEach(([y0, hh]) => z.fillRect(13, y0, 46, hh)); z.fillStyle = 'rgba(0,0,0,.16)'; z.fillRect(0, 18, 8, 92); z.fillStyle = 'rgba(0,0,0,.08)'; z.fillRect(0, 106, 64, 3);
  const [d, q] = cnv(64, 32); q.fillStyle = '#fff'; q.fillRect(0, 0, 64, 32); q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(0, 0, 3, 32); q.fillStyle = 'rgba(0,0,0,.07)'; q.fillRect(31, 0, 2, 32);
  const tp = tex(a), ts = tex(b, 1), tw = tex(c, 1), tr = tex(d, 1); return { tp, ts, tw, tr }; }
function estMats(P, tx) { const std = o => new T.MeshStandardMaterial({ side: T.DoubleSide, metalness: 0, ...o });
  return { shell: std({ color: P.dark ? 0x8f8db8 : 0xd8d8e6, roughness: .85, map: tx.tw }), roof: std({ color: P.dark ? 0xcac8e4 : 0xf0f0f7, roughness: .55, envMapIntensity: .4, map: tx.tr }), floor: std({ color: P.dark ? 0x58568a : 0xb8b8cc, roughness: 1 }), plaza: std({ color: P.dark ? 0x23224f : 0xf1f1f9, roughness: 1, envMapIntensity: 0 }),
    pitch: std({ map: tx.tp, roughness: .95, emissive: 0xffffff, emissiveMap: tx.tp, emissiveIntensity: P.dark ? .55 : .12 }), seat: () => std({ color: 0xffffff, roughness: .9, map: tx.ts }) }; }

KINDS.est = (v, spec) => { const P = v.P, N = spec.n, tx = estTex(P), m = estMats(P, tx), G = estGeo(44), GH = estGeo(128), empty = rgb(P.dark ? 0x4a4890 : 0xe3e3f0), sc = v.scene;
  const I = { plaza: inst(G.plaza, m.plaza, N, 0), shell: inst(G.shell, m.shell, N), roof: inst(G.roof, m.roof, N), floor: inst(G.floor, m.floor, N, 0), pitch: inst(G.pitch, m.pitch, N, 0), stands: inst(G.stands, m.seat(), N) }; Object.values(I).forEach(x => sc.add(x)); I.floor.receiveShadow = I.pitch.receiveShadow = I.plaza.receiveShadow = true;
  /* Modelos con detalle para la figura que se ve de cerca y para la que queda a medio llenar */
  const model = g => { const grp = new T.Group(), mf = m.seat(), me = m.seat(); me.color.setRGB(empty.r, empty.g, empty.b); const st = new T.Mesh(g.stands, [mf, me]); [new T.Mesh(g.shell, m.shell), new T.Mesh(g.roof, m.roof), st].forEach(x => { x.castShadow = x.receiveShadow = true; grp.add(x); }); [new T.Mesh(g.floor, m.floor), new T.Mesh(g.pitch, m.pitch), new T.Mesh(g.plaza, m.plaza)].forEach(x => { x.receiveShadow = true; grp.add(x); });
    const tot = g.stands.index.count, per = g.stands.userData.per; grp.visible = false; sc.add(grp); return { grp, set(u) { grp.visible = u.s > .002; grp.position.set(u.x, 0, u.z); grp.scale.setScalar(Math.max(.0001, u.s)); mf.color.setRGB(u.r, u.g, u.b); const k = Math.round(clamp(u.f) * tot / per) * per; st.geometry.clearGroups(); if (k) st.geometry.addGroup(0, k, 0); if (tot - k) st.geometry.addGroup(k, tot - k, 1); } }; };
  const hero = model(GH), part = spec.pi > 0 ? model({ ...estGeo(72) }) : null, us = Array.from({ length: N }, () => ({ c: { x: 0, z: 0, s: 0, f: 1, ...rgb(P.accent) } })); us[0].c.f = 0;
  const apply = () => { for (let i = 0; i < N; i++) { const u = us[i].c, det = i === 0 ? hero : part && i === spec.pi ? part : null; if (det) det.set(u); const s = det ? 0 : u.s; M5.copy(mat(u.x, det ? -50 : 0, u.z, s, s, s)); for (const k in I) I[k].setMatrixAt(i, M5); I.stands.setColorAt(i, C3.setRGB(u.r, u.g, u.b)); }
    for (const k in I) I[k].instanceMatrix.needsUpdate = true; I.stands.instanceColor.needsUpdate = true; };
  let last = null; const camOf = st => { if (st.cam === 'hero') { const u = st.us[0]; return v.frameBox(u.x, u.z, 1.04, .82, .68, 43, 26, .96); } const on = st.us.filter(u => !u.hid); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; on.forEach(u => { x0 = Math.min(x0, u.x); x1 = Math.max(x1, u.x); z0 = Math.min(z0, u.z); z1 = Math.max(z1, u.z); });
    const hd = st.heads ? .9 : 0; return v.frameBox((x0 + x1) / 2, (z0 + z1) / 2 + hd / 2, (x1 - x0) / 2 + 1.05, (z1 - z0) / 2 + .85 + hd / 2, .7, 46, 12, 1.07); };
  v.refit = () => { if (last) { const c = camOf(last); v.cs.p.copy(c.p); v.cs.l.copy(c.l); v.cs.fn = c.fn; v.cs.ff = c.ff; } };
  v.go = (st, now) => { now = now || v.fresh; v.stop(); last = st; const to = st.us.map((u, i) => ({ x: u.x, z: u.z, s: u.hid ? 0 : 1, f: u.f == null ? 1 : u.f, ...(u.off ? empty : rgb(hexOf(u.col || P.accent))) }));
    /* Lo que aparece no cruza el piso: nace en su lugar */
    us.forEach((u, i) => { if (u.c.s < .01) { u.c.x = to[i].x; u.c.z = to[i].z; if (i) u.c.f = to[i].f; Object.assign(u.c, { r: to[i].r, g: to[i].g, b: to[i].b }); } });
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; st.us.forEach(u => { x0 = Math.min(x0, u.x); x1 = Math.max(x1, u.x); z0 = Math.min(z0, u.z); z1 = Math.max(z1, u.z); }); const rr = st.cam === 'hero' ? 4 : Math.hypot(x1 - x0, z1 - z0) / 2 + 3; st.cam === 'hero' ? v.shadowBox(st.us[0].x, st.us[0].z, rr) : v.shadowBox((x0 + x1) / 2, (z0 + z1) / 2, rr);
    const c = camOf(st); if (now) { v.cs.p.copy(c.p); v.cs.l.copy(c.l); v.cs.fn = c.fn; v.cs.ff = c.ff; } else v.camTo(c, 1500);
    if (v.fresh && !still() && st.cam === 'hero') { us[0].c.f = 0; morph(v, us, to.map((t, i) => i ? t : { ...t, f: 0 }), 0, apply, true); v.tween(2300, k => { us[0].c.f = to[0].f * k; apply(); }, 250, eout); } else morph(v, us, to, 1500, apply, now, .45);
    v.clearLabels(); (st.heads || []).forEach(h => v.label(h.html, V3(h.x, 0, h.z), 'hd', 900)); v.fresh = false; v.drift(5200); };
};

/* ================= Historia 2: teléfonos Galaxy ================= */
const PW = .74, PH = 1.58, PT = .07, SW = PW - .05, SH = PH - .05;
function panGeo() { const flat = g => { g.rotateX(-Math.PI / 2); return g; };
  const body = flat(new T.ExtrudeGeometry(rrect(PW, PH, .085), { depth: PT, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 3, curveSegments: 8 })); body.translate(0, .012, 0);
  const top = PT + .0245, glass = flat(new T.ShapeGeometry(rrect(PW - .006, PH - .006, .08), 8)); glass.translate(0, top, 0);
  const scr = flat(new T.ShapeGeometry(rrect(SW, SH, .058), 8)); scr.translate(0, top + .0012, 0);
  const fill = flat(new T.PlaneGeometry(SW - .012, SH - .012)); fill.translate(0, top + .0024, -(SH - .012) / 2);
  const mark = flat(new T.PlaneGeometry(SW - .012, .016)); mark.translate(0, top + .0036, 0); const hole = flat(new T.CircleGeometry(.021, 20)); hole.translate(0, top + .0048, -SH / 2 + .062);
  const sheen = flat(new T.ShapeGeometry(rrect(PW - .006, PH - .006, .08), 8)); sheen.translate(0, top + .006, 0);
  /* Tres cámaras traseras en fila vertical, sin isla: la espalda de un Galaxy */
  const lens = new T.CylinderGeometry(.062, .062, .02, 24); return { body, glass, scr, fill, mark, hole, sheen, lens }; }

KINDS.pan = (v, spec) => { const P = v.P, N = spec.n, G = panGeo(), sc = v.scene, bas = o => new T.MeshBasicMaterial({ fog: true, ...o });
  const I = { body: inst(G.body, new T.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: .3, envMapIntensity: P.dark ? 1.6 : 1.15 }), N), glass: inst(G.glass, new T.MeshStandardMaterial({ color: 0x06070a, roughness: .2, metalness: 0 }), N, 0),
    scr: inst(G.scr, bas({ color: P.dark ? 0x0a0c12 : 0x10131c }), N, 0), fill: inst(G.fill, bas({ color: 0xffffff }), N, 0), mark: inst(G.mark, bas({ color: 0xffffff }), N, 0), hole: inst(G.hole, bas({ color: 0x000000 }), N, 0),
    sheen: inst(G.sheen, new T.MeshStandardMaterial({ color: 0x000000, roughness: .09, metalness: 0, transparent: true, blending: T.AdditiveBlending, depthWrite: false, envMapIntensity: P.dark ? .34 : .2 }), N, 0) };
  Object.values(I).forEach((x, i) => { x.renderOrder = i; sc.add(x); }); const frame = rgb(P.dark ? 0x8f949e : 0x9a9ea8), fol = rgb(P.fol), dimc = rgb(P.dark ? 0x5f5d96 : 0x8482aa);
  const us = Array.from({ length: N }, () => ({ c: { x: 0, z: 0, y: 0, s: 0, rx: 0, lvl: 0, mk: 0, ...rgb(P.accent), fr: frame.r, fg: frame.g, fb: frame.b } }));
  const apply = () => { for (let i = 0; i < N; i++) { const u = us[i].c, s = u.s; M5.copy(mat(u.x, u.y, u.z, s, s, s, u.rx)); I.body.setMatrixAt(i, M5); I.glass.setMatrixAt(i, M5); I.scr.setMatrixAt(i, M5); I.hole.setMatrixAt(i, M5); I.sheen.setMatrixAt(i, M5);
      const bz = SH / 2 - .006; I.fill.setMatrixAt(i, M4.copy(M5).multiply(new T.Matrix4().makeTranslation(0, 0, bz)).multiply(new T.Matrix4().makeScale(1, 1, Math.max(.0005, clamp(u.lvl)))));
      I.mark.setMatrixAt(i, M4.copy(M5).multiply(new T.Matrix4().makeTranslation(0, 0, bz - spec.meta * (SH - .012))).multiply(new T.Matrix4().makeScale(Math.max(.0005, u.mk), 1, 1)));
      I.fill.setColorAt(i, C3.setRGB(u.r, u.g, u.b)); I.body.setColorAt(i, C3.setRGB(u.fr, u.fg, u.fb)); }
    for (const k in I) { I[k].instanceMatrix.needsUpdate = true; I[k].instanceColor && (I[k].instanceColor.needsUpdate = true); } };
  let last = null; const box = st => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; st.us.forEach(u => { x0 = Math.min(x0, u.x); x1 = Math.max(x1, u.x); z0 = Math.min(z0, u.z); z1 = Math.max(z1, u.z); }); return [x0, x1, z0, z1]; };
  const camOf = st => { const [x0, x1, z0, z1] = box(st), hd = st.heads ? 1 : 0; return v.frameBox((x0 + x1) / 2, (z0 + z1) / 2 + hd / 2, (x1 - x0) / 2 + PW * .75, (z1 - z0) / 2 + PH * .56 + hd / 2, st.tall ? 1.4 : .3, 52, -10, 1.08); };
  v.refit = () => { if (last) { const c = camOf(last); v.cs.p.copy(c.p); v.cs.l.copy(c.l); v.cs.fn = c.fn; v.cs.ff = c.ff; } };
  v.pick = ray => { if (!spec.clk) return null; I.body.computeBoundingSphere(); const h = ray.intersectObject(I.body, false)[0]; return h ? h.instanceId : null; };
  v.onPick = spec.onPick; v.onHover = (i, e) => spec.onHover && spec.onHover(i, i == null ? null : (() => { const u = us[i].c, q = v.project(V3(u.x, u.y + .2, u.z - PH / 2 * u.s)), b = v.cv.getBoundingClientRect(); return { x: b.left + q.x / v.w * b.width, y: b.top + q.y / v.h * b.height }; })());
  v.unitXY = i => { const u = us[i].c, q = v.project(V3(u.x, u.y + PT, u.z)), b = v.cv.getBoundingClientRect(); return { x: b.left + q.x / v.w * b.width, y: b.top + q.y / v.h * b.height }; };
  v.go = (st, now) => { now = now || v.fresh; const first = v.fresh; v.stop(); last = st; const to = st.us.map(u => { const c = u.off ? dimc : rgb(hexOf(u.col || P.accent)), f = u.fol ? fol : frame; return { x: u.x, z: u.z, y: u.lift || 0, s: u.hid ? 0 : (u.big || 1), rx: u.tilt || 0, lvl: u.lvl == null ? 0 : clamp(u.lvl), mk: u.mk ? 1 : 0, r: c.r, g: c.g, b: c.b, fr: f.r, fg: f.g, fb: f.b }; });
    us.forEach((u, i) => { if (u.c.s < .01) { u.c.x = to[i].x; u.c.z = to[i].z; } }); const [x0, x1, z0, z1] = box(st); v.shadowBox((x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0) / 2 + 2.5);
    const c = camOf(st); if (now) { v.cs.p.copy(c.p); v.cs.l.copy(c.l); v.cs.fn = c.fn; v.cs.ff = c.ff; } else v.camTo(c, 1400);
    if (first && !still()) { us.forEach((u, i) => { Object.assign(u.c, to[i], { s: 0, y: 1.6, lvl: 0 }); }); apply(); morph(v, us, to, 1900, apply, false, .6); } else morph(v, us, to, 1500, apply, now, .45);
    v.clearLabels(); (st.heads || []).forEach(h => v.label(h.html, V3(h.x, 0, h.z), 'hd', 900)); (st.flags || []).forEach(f => v.label(f.html, () => { const u = us[f.i].c; return P3.set(u.x, u.y + .1, u.z - PH / 2 * u.s).clone(); }, f.cls || 'fl', 1000)); v.fresh = false; v.drift(5200); };
};

/* ================= Historia 3: la ciudad de la pauta ================= */
/* Cada publicación es un edificio en su lote. Todos ocupan lo mismo; lo que cambia de un paso a otro es la altura.
   Muro claro y vidrio del color de su grupo: de color las que llevan pauta, gris las orgánicas */
const CF = .72, CFL = 5 / 16;
/* Fachada como máscara: rojo = muro, verde = tono del vidrio, azul = ventana encendida */
function cityTex() { const [a, x] = cnv(128, 512); x.fillStyle = '#ff0000'; x.fillRect(0, 0, 128, 512); let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let r = 0; r < 16; r++) { for (let c = 0; c < 4; c++) { x.fillStyle = `rgb(0,${Math.round(120 + rnd() * 135)},${rnd() < .42 ? Math.round(140 + rnd() * 115) : 0})`; x.fillRect(c * 32 + 4, r * 32 + 7, 25, 22); } x.fillStyle = '#c80000'; x.fillRect(0, r * 32, 128, 2); }
  const t = tex(a, 1); t.colorSpace = T.NoColorSpace; return t; }
/* Piso: banqueta clara por lote y calle oscura entre lotes */
function lotTex(P) { const [a, x] = cnv(128, 128); x.fillStyle = P.dark ? '#100f2d' : '#a9a8c8'; x.fillRect(0, 0, 128, 128); x.fillStyle = P.dark ? '#262553' : '#e6e6f2'; x.fillRect(8, 8, 112, 112); x.fillStyle = P.dark ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; x.fillRect(9, 9, 110, 3); return a; }
KINDS.city = (v, spec) => { const P = v.P, N = spec.n, sc = v.scene, tx = cityTex(), g = new T.BoxGeometry(1, 1, 1); g.translate(0, .5, 0);
  const wall = new T.Color(P.dark ? 0x2e2c62 : 0xf4f4fb), wl = `vec3(${wall.r.toFixed(4)},${wall.g.toFixed(4)},${wall.b.toFixed(4)})`, lit = (P.dark ? 1.5 : .12).toFixed(2);
  const side = new T.MeshStandardMaterial({ map: tx, roughness: .32, metalness: .1, envMapIntensity: P.dark ? .9 : .8 });
  /* Las ventanas no se estiran: la fachada se repite según la altura que tenga el edificio en ese cuadro */
  side.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n#if defined( USE_INSTANCING ) && defined( USE_MAP )\n vMapUv.y *= length( instanceMatrix[ 1 ].xyz ) * ${CFL.toFixed(4)};\n#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#ifdef USE_MAP\n vec4 smxT = texture2D( map, vMapUv );\n vec3 smxC = vec3( 1.0 );\n #ifdef USE_COLOR\n smxC = vColor.rgb;\n #endif\n diffuseColor.rgb = mix( smxC * ( 0.3 + 0.7 * smxT.g ), mix( ${wl}, smxC, 0.1 ), smxT.r );\n totalEmissiveRadiance += smxC * ( 1.0 - smxT.r ) * smxT.b * ${lit};\n#endif`).replace('#include <color_fragment>', ''); };
  const roof = new T.MeshStandardMaterial({ color: wall.clone().multiplyScalar(P.dark ? .8 : .94), roughness: .9, metalness: 0 }); roof.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#ifdef USE_COLOR\n diffuseColor.rgb = mix( diffuseColor.rgb, vColor.rgb, 0.78 );\n#endif'); };
  const I = inst(g, [side, side, roof, roof, side, side], N), gc = new T.BoxGeometry(.56, .07, .56); gc.translate(0, .035, 0); const crown = inst(gc, new T.MeshStandardMaterial({ color: wall.clone().multiplyScalar(P.dark ? .62 : .8), roughness: .8 }), N); sc.add(I, crown);
  const lot = lotTex(P), pads = [0, 1].map(() => { const t = tex(lot, 1), m = new T.Mesh(new T.BoxGeometry(1, .06, 1), [0, 1, 2, 3, 4, 5].map(i => new T.MeshStandardMaterial(i === 2 ? { map: t, roughness: 1, envMapIntensity: 0 } : { color: P.dark ? 0x100f2d : 0xa9a8c8, roughness: 1, envMapIntensity: 0 }))); m.receiveShadow = true; m.visible = false; m.userData.t = t; sc.add(m); return m; });
  const dimc = rgb(P.dark ? 0x45437f : 0xb0afcc), fol = rgb(P.fol), us = Array.from({ length: N }, () => ({ c: { x: 0, z: 0, h: .02, s: 0, ...rgb(P.accent) } }));
  const apply = () => { for (let i = 0; i < N; i++) { const u = us[i].c, h = Math.max(.02, u.h); I.setMatrixAt(i, mat(u.x, .012, u.z, CF * u.s, h, CF * u.s)); I.setColorAt(i, C3.setRGB(u.r, u.g, u.b)); const k = u.s * clamp((h - .3) / .5); crown.setMatrixAt(i, mat(u.x, .012 + h, u.z, k, k, k)); } I.instanceMatrix.needsUpdate = true; I.instanceColor.needsUpdate = true; crown.instanceMatrix.needsUpdate = true; };
  let last = null; const box = l => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; l.forEach(u => { x0 = Math.min(x0, u.x); x1 = Math.max(x1, u.x); z0 = Math.min(z0, u.z); z1 = Math.max(z1, u.z); }); return [x0, x1, z0, z1]; };
  const camOf = st => { const l = st.us.filter(u => !u.hid && (!st.focus || u.d === st.focus - 1)), [x0, x1, z0, z1] = box(l.length ? l : st.us), hy = Math.max(.5, ...l.map(u => u.h)) + (st.flags && st.flags.length ? 1.7 : 0), hd = st.heads ? 1 : 0;
    return v.frameBox((x0 + x1) / 2, (z0 + z1) / 2 + hd / 2, (x1 - x0) / 2 + .6, (z1 - z0) / 2 + .6 + hd / 2, hy, st.el || 30, st.az == null ? 22 : st.az, 1.05); };
  v.refit = () => { if (last) { const c = camOf(last); v.cs.p.copy(c.p); v.cs.l.copy(c.l); v.cs.fn = c.fn; v.cs.ff = c.ff; } };
  v.pick = ray => { if (!spec.clk) return null; I.computeBoundingSphere(); const h = ray.intersectObject(I, false)[0]; return h ? h.instanceId : null; };
  const xy = (i, top) => { const u = us[i].c, q = v.project(V3(u.x, top ? u.h + .05 : u.h / 2, u.z)), b = v.cv.getBoundingClientRect(); return { x: b.left + q.x / v.w * b.width, y: b.top + q.y / v.h * b.height }; };
  v.onPick = spec.onPick; v.onHover = (i, e) => spec.onHover && spec.onHover(i, i == null ? null : xy(i, 1)); v.unitXY = i => xy(i, 0);
  v.go = (st, now) => { now = now || v.fresh; const first = v.fresh; v.stop(); last = st; const to = st.us.map(u => ({ x: u.x, z: u.z, h: Math.max(.02, u.h), s: u.hid ? 0 : 1, ...(u.fol ? fol : u.off ? dimc : rgb(hexOf(u.col || P.accent))) }));
    us.forEach((u, i) => { if (u.c.s < .01) { u.c.x = to[i].x; u.c.z = to[i].z; } }); const [x0, x1, z0, z1] = box(st.us); v.shadowBox((x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0) / 2 + 4);
    pads.forEach((m, i) => { const p = (st.pads || [])[i]; m.visible = !!p; if (!p) return; m.position.set(p.x, -.018, p.z); m.scale.set(p.w, 1, p.d); m.userData.t.repeat.set(p.w, p.d); });
    const c = camOf(st); if (now) { v.cs.p.copy(c.p); v.cs.l.copy(c.l); v.cs.fn = c.fn; v.cs.ff = c.ff; } else v.camTo(c, 1900);
    if (first && !still()) { us.forEach((u, i) => Object.assign(u.c, to[i], { s: 0, h: .02 })); apply(); morph(v, us, to, 1900, apply, false, .6); } else morph(v, us, to, 1900, apply, now, .5);
    v.clearLabels(); (st.heads || []).forEach(h => v.label(h.html, V3(h.x, 0, h.z), 'hd', 900)); (st.flags || []).forEach(f => v.label(f.html, () => { const u = us[f.i].c; return P3.set(u.x, u.h + .1, u.z).clone(); }, f.cls || 'fl', 1300)); v.fresh = false; v.drift(5200); };
};

/* ================= Historia 4: la cordillera ================= */
/* Un terreno de verdad: la cresta pasa exactamente por el valor de cada día o semana; las laderas y el detalle de roca son forma, no dato */
const TL = 16, TH = 5, TD = 2.5;
const hash2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), w = zf * zf * (3 - 2 * zf); return (hash2(xi, zi) * (1 - u) + hash2(xi + 1, zi) * u) * (1 - w) + (hash2(xi, zi + 1) * (1 - u) + hash2(xi + 1, zi + 1) * u) * w; };
const fbm = (x, z) => (vnoise(x, z) * .55 + vnoise(x * 2.1 + 7, z * 2.1 + 3) * .28 + vnoise(x * 4.3 + 1, z * 4.3 + 9) * .17) * 2 - 1;
/* c: valores de 0 a 1 por tramo. Devuelve la malla y, por vértice, su tramo y su altitud para poder recolorear */
function ridge(c, L, D, Hm, seed) { const n = c.length, NX = Math.round(clamp(n * 7, 110, 340)), NZ = 30, pos = [], idx = [], alt = [], bk = [], xc = i => (i + .5) / n * L - L / 2;
  const crest = x => { const f = (x + L / 2) / L * n - .5; if (f <= 0) { const k = clamp((f + .5) / .5); return c[0] * k * k * (3 - 2 * k); } if (f >= n - 1) { const k = clamp((n - .5 - f) / .5); return c[n - 1] * k * k * (3 - 2 * k); } const i = Math.floor(f), t = f - i, e = t * t * (3 - 2 * t), m = t * .45 + e * .55; return c[i] + (c[i + 1] - c[i]) * m; };
  const z0 = x => D * (.2 * Math.sin(x * .8 + seed) + .09 * Math.sin(x * 2.1 + seed * 2.7));
  for (let ix = 0; ix < NX; ix++) { const x = ix / (NX - 1) * L - L / 2, cr = crest(x), zc = z0(x), b = clamp(Math.floor((x + L / 2) / L * n), 0, n - 1);
    for (let iz = 0; iz < NZ; iz++) { const t = iz / (NZ - 1) * 2 - 1, at = Math.abs(t), prof = Math.pow(1 - at, 1.3), wd = D, z = zc * (1 - at) + t * wd, nz = fbm(x * 1.5 + seed, z * 1.5), spur = Math.abs(Math.sin(x * 3.4 + nz * 2 + seed)) - .5;
      const y = Hm * cr * Math.max(0, prof + (nz * .5 + spur * .34) * prof * (1 - prof) * 1.5); pos.push(x, y, z); alt.push(y / Hm); bk.push(b); } }
  for (let ix = 0; ix < NX - 1; ix++) for (let iz = 0; iz < NZ - 1; iz++) { const a = ix * NZ + iz, b = a + NZ; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.setIndex(idx); g.computeVertexNormals();
  return { g, alt, bk, top: i => V3(xc(i), c[i] * Hm, z0(xc(i))), xc }; }
/* Rampa de color por altitud: pie, ladera y cima */
const ramp = (lo, mid, hi) => { const a = new T.Color(lo), b = new T.Color(mid), c = new T.Color(hi), o = new T.Color(); return t => t < .5 ? o.copy(a).lerp(b, t / .5) : o.copy(b).lerp(c, clamp((t - .5) / .42)); };
KINDS.ter = (v, spec) => { const P = v.P, sc = v.scene, c = spec.c, n = c.length, M = new T.MeshStandardMaterial({ vertexColors: true, roughness: .93, metalness: 0, envMapIntensity: .25, side: T.DoubleSide });
  const R0 = ridge(c, TL, TD, TH, 1.7), m0 = new T.Mesh(R0.g, M); m0.castShadow = m0.receiveShadow = true; sc.add(m0);
  const snow = P.dark ? 0xe6ecfb : 0xe9edf6, flat = P.dark ? 0x2d2b64 : 0x9695bb, rN = ramp(flat, P.dark ? 0x56548e : 0x9493b8, snow), rA = ramp(flat, P.accent, snow);
  const w = new Float32Array(n).fill(1), col = R0.g.attributes.color, paint = () => { const A = col.array; for (let i = 0; i < R0.alt.length; i++) { const t = R0.alt[i], a = rN(t), r = a.r, g = a.g, b = a.b, q = rA(Math.min(1, t * 1.9)), k = w[R0.bk[i]]; A[i * 3] = r + (q.r - r) * k; A[i * 3 + 1] = g + (q.g - g) * k; A[i * 3 + 2] = b + (q.b - b) * k; } col.needsUpdate = true; }; paint();
  /* Un relieve por red, cada uno con su escala, acomodados hacia el fondo */
  const G = spec.nets.length, RG = new T.Group(), RS = 1.3, zb = g => (g - (G - 1) / 2) * RS, RH = 1.5; RG.scale.y = .0001; RG.visible = false; sc.add(RG);
  const rid = spec.nets.map((q, g) => { const r = ridge(q.c, TL, .4, RH, 3.1 + g * 1.9), hx = hexOf(q.col), rp = ramp(mix(hx, P.card, P.dark ? .45 : .22).getHex(), hx, mix(hx, 0xffffff, .5).getHex()), A = r.g.attributes.color.array; r.alt.forEach((t, i) => { const o = rp(Math.min(1, t * 2.2)); A[i * 3] = o.r; A[i * 3 + 1] = o.g; A[i * 3 + 2] = o.b; });
    const m = new T.Mesh(r.g, M); m.position.z = zb(g); m.castShadow = m.receiveShadow = true; RG.add(m); return r; });
  const slab = new T.Mesh(new T.BoxGeometry(1, .08, 1), new T.MeshStandardMaterial({ color: P.dark ? 0x1e1d4a : 0xd0d0e2, roughness: 1, envMapIntensity: 0 })); slab.receiveShadow = true; slab.position.y = -.045; sc.add(slab);
  const S = { k: 1, d: TD * 2 + 1.5 }, setS = () => { m0.scale.y = Math.max(.0001, S.k); m0.visible = S.k > .002; RG.scale.y = Math.max(.0001, 1 - S.k); RG.visible = S.k < .998; slab.scale.set(TL + 1.4, 1, S.d); }; setS();
  v.onPick = (i, e) => v.spec.onPick && v.spec.onPick(i, e); v.onHover = (i, e) => v.spec.onHover && v.spec.onHover(i, e);
  v.pick = ray => { if (S.k < .5) return null; const o = ray.ray.origin, u = ray.ray.direction, q = -o.z / u.z, x = o.x + u.x * q, y = o.y + u.y * q; if (!(q > 0) || y < -.7 || y > TH + .6) return null; const d = Math.abs(R0.xc(1) - R0.xc(0)) || 1, i = Math.round((x - R0.xc(0)) / d); return i >= 0 && i < n ? i : null; };
  let last = null; const ridD = G * RS + 1.2, camOf = st => { if (st.mode === 'rid') return v.frameBox(-1.3, 0, TL / 2 + 2.1, ridD / 2, RH, 31, 0, 1.03);
    if (st.pk >= 0) { const t = R0.top(st.pk); return v.frameBox(t.x, t.z * .5, 4.4, TD, Math.max(1.5, t.y + .9), 17, t.x > 0 ? 24 : -24, 1.02); } return v.frameBox(0, 0, TL / 2 + .5, TD + .5, Math.max(...c) * TH + 1, 16, 0, 1.03); };
  v.refit = () => { if (last) { const q = camOf(last); v.cs.p.copy(q.p); v.cs.l.copy(q.l); v.cs.fn = q.fn; v.cs.ff = q.ff; } }; v.shadowBox(0, 0, TL / 2 + 4);
  v.go = (st, now) => { now = now || v.fresh; const first = v.fresh; v.stop(); last = st; const q = camOf(st), k1 = st.mode === 'rid' ? 0 : 1, k0 = S.k, d0 = S.d, d1 = st.mode === 'rid' ? ridD : TD * 2 + 1.5, w0 = w.slice(), w1 = w.map((_, i) => st.pk >= 0 ? (i === st.pk ? 1 : 0) : 1), ch = w0.some((x, i) => x !== w1[i]);
    if (now) { v.cs.p.copy(q.p); v.cs.l.copy(q.l); v.cs.fn = q.fn; v.cs.ff = q.ff; } else v.camTo(q, 1900);
    const run = k => { S.k = k0 + (k1 - k0) * k; S.d = d0 + (d1 - d0) * k; setS(); if (ch) { for (let i = 0; i < n; i++) w[i] = w0[i] + (w1[i] - w0[i]) * k; paint(); } };
    if (first && !still()) { S.k = 0; RG.visible = false; v.tween(2100, k => { m0.scale.y = Math.max(.0001, k); m0.visible = true; S.k = k; }, 150, eout); } else if (now) { run(1); v.need(); } else v.tween(1300, run);
    v.clearLabels(); (st.flags || []).forEach(f => v.label(f.html, f.base ? V3(R0.xc(f.i), .02, TD + .15) : () => { const t = R0.top(f.i); t.y = t.y * m0.scale.y + .06; return t; }, f.cls || 'fl', f.delay == null ? 900 : f.delay));
    (st.ax || []).forEach(a => v.label(a.html, V3(R0.xc(a.i), 0, (st.mode === 'rid' ? ridD / 2 : TD + .75) - .1), 'ax', 600)); (st.heads || []).forEach((h, g) => v.label(h.html, V3(-TL / 2 - .45, .05, zb(g)), 'rl', 700 + g * 70)); v.fresh = false; v.drift(6200); };
};

/* ================= Historia 5: la carrera ================= */
/* Una pista con un carril por red. Cada barra avanza lo que su red lleva acumulado; la cámara abre conforme avanza la que va al frente */
const RL = 16, RD = 3.7;
function raceTex(P, n, m) { const W = 2048, Hh = Math.max(128, n * 96), [a, x] = cnv(W, Hh), X = q => (q + m) / (RL + m + RD) * W, lane = Hh / (n + 1.2), y0 = lane * .6; x.fillStyle = P.dark ? '#1e1b66' : '#17145e'; x.fillRect(0, 0, W, Hh);
  x.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < 2600; i++) x.fillRect(Math.random() * W, Math.random() * Hh, 2, 2);
  x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i <= n; i++) x.fillRect(X(0) - 3, y0 + i * lane - 1.5, X(RL) - X(0) + 6, 3); x.fillRect(X(0) - 3, y0, 6, n * lane);
  x.fillStyle = 'rgba(255,255,255,.2)'; [.25, .5, .75].forEach(q => x.fillRect(X(RL * q) - 1.5, y0, 3, n * lane));
  const cs = lane / 4; for (let r = 0; r < n * 4; r++) for (let k = 0; k < 2; k++) { x.fillStyle = (r + k) % 2 ? '#fff6ee' : '#17163f'; x.fillRect(X(RL) + k * cs, y0 + r * cs, cs, cs + .5); } return tex(a); }
KINDS.race = (v, spec) => { const P = v.P, N = spec.n, sc = v.scene, q0 = (v.F.clientHeight || 400) / (v.F.clientWidth || 700), RW = clamp(19 * q0 / (N + 1.2), .92, 1.8) /* carriles más anchos donde sobra alto (teléfono): los logos no se enciman */, D = (N + 1.2) * RW, zl = k => (k - (N - 1) / 2) * RW, us = spec.lanes.map((_, k) => ({ c: { len: 0, z: zl(k) } }));
  /* Los nombres van en blanco sobre la pista: el margen izquierdo se mide con el nombre más ancho para que ninguno se salga al fondo de la tarjeta */
  const nm = spec.lanes.map((l, i) => v.label(l.html, () => P3.set(-.52, .05, us[i].c.z).clone(), 'rnm')), need = (Math.max(...nm.map(e => (e.firstElementChild || e).offsetWidth)) + 14) / ((v.F.clientWidth || 700) * .86), m = Math.max(spec.m || 2.5, need < .45 ? (need * (RL + RD) + .52) / (1 - need) : 0);
  const track = new T.Mesh(new T.BoxGeometry(RL + m + RD, .12, D), [0, 1, 2, 3, 4, 5].map(i => new T.MeshStandardMaterial(i === 2 ? { map: raceTex(P, N, m), roughness: .92, envMapIntensity: .15 } : { color: P.dark ? 0x17163f : 0x201f5c, roughness: 1 }))); track.position.set((RL + RD - m) / 2, -.06, 0); track.receiveShadow = true; track.castShadow = true; sc.add(track);
  const gb = new T.BoxGeometry(1, .34, RW * .6); gb.translate(.5, .17, 0); const gh = new T.CapsuleGeometry(.22, .3, 6, 18); gh.rotateZ(Math.PI / 2); gh.scale(1, 1.04, RW * .66 / .44); gh.translate(0, .23, 0);
  const bm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .3, metalness: .05, envMapIntensity: P.dark ? 1 : .8 }), bars = inst(gb, bm, N), heads = inst(gh, new T.MeshStandardMaterial({ color: 0xffffff, roughness: .18, metalness: .1, envMapIntensity: P.dark ? 1.3 : 1 }), N); sc.add(bars, heads);
  const cols = spec.lanes.map(l => rgb(hexOf(l.col)));
  const apply = () => { for (let i = 0; i < N; i++) { const u = us[i].c, l = Math.max(.02, u.len); bars.setMatrixAt(i, mat(0, 0, u.z, l, 1, 1)); heads.setMatrixAt(i, mat(l, 0, u.z, 1, 1, 1)); bars.setColorAt(i, C3.setRGB(cols[i].r, cols[i].g, cols[i].b)); heads.setColorAt(i, C3); } [bars, heads].forEach(x => { x.instanceMatrix.needsUpdate = true; x.instanceColor.needsUpdate = true; }); }; apply();
  const vl = spec.lanes.map((l, i) => v.label('', () => P3.set((l => l > RL - .9 ? Math.max(l + .52, RL + .8) : l + .52)(Math.max(.02, us[i].c.len)), .1, us[i].c.z).clone(), 'rvl'));
  let last = null; const camOf = st => { const x1 = st.end ? RL + RD : Math.min(RL + RD, Math.max(6.5, st.lead + 3.9)), x0 = -m; return v.frameBox((x0 + x1) / 2, 0, (x1 - x0) / 2, D / 2 + .1, .5, 44, -9, 1.02); };
  v.refit = () => { if (last) { const q = camOf(last); v.cs.p.copy(q.p); v.cs.l.copy(q.l); v.cs.fn = q.fn; v.cs.ff = q.ff; } }; v.shadowBox(RL / 2, 0, RL / 2 + 4); v.noDrift = true;
  v.go = (st, now) => { now = now || v.fresh; v.stop(); last = st; const a = us.map(u => ({ ...u.c })), b = st.len.map((l, i) => ({ len: l, z: zl(st.rank[i]) })), q = camOf(st), dur = clamp(st.ms || 800, 240, 1100) * .97;
    vl.forEach((el, i) => { if (el.textContent !== st.vals[i]) el.textContent = st.vals[i]; });
    if (now) { v.cs.p.copy(q.p); v.cs.l.copy(q.l); v.cs.fn = q.fn; v.cs.ff = q.ff; us.forEach((u, i) => Object.assign(u.c, b[i])); apply(); v.fresh = false; return v.need(); }
    const c0 = { p: v.cs.p.clone(), l: v.cs.l.clone(), fn: v.cs.fn, ff: v.cs.ff };
    v.tween(dur, k => { const e = eio(k); us.forEach((u, i) => { u.c.len = a[i].len + (b[i].len - a[i].len) * k; u.c.z = a[i].z + (b[i].z - a[i].z) * e; }); apply(); v.cs.p.lerpVectors(c0.p, q.p, k); v.cs.l.lerpVectors(c0.l, q.l, k); v.cs.fn = c0.fn + (q.fn - c0.fn) * k; v.cs.ff = c0.ff + (q.ff - c0.ff) * k; }, 0, k => k); };
};

function ok() { if (dead) return false; return !!rdr(); }
function mount(F, spec) { let v = F._h3; const p = pal(), key = spec.kind + '|' + spec.sig + '|' + p.card + '|' + p.accent; if (v && !v.gone && v.key === key) { v.spec.onPick = spec.onPick; v.spec.onHover = spec.onHover; v.onPick = spec.onPick || v.onPick; return v; } if (v) v.dispose(); v = new View(F, spec, key); F._h3 = v; return v; }
/* Al cambiar de paso la escena regresa sola a su encuadre */
function settle(F) { const v = F && F._h3; if (!v || (!v.yaw && !v.pit)) return; const a = v.yaw, b = v.pit; v.tween(620, k => { v.yaw = a * (1 - k); v.pit = b * (1 - k); }); }
function drop(F) { if (F && F._h3) { F._h3.dispose(); F.classList.remove('g3'); F.innerHTML = ''; } }
export default { ok, mount, drop, settle, hexOf };
