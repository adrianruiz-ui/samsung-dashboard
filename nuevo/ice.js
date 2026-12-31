/* ===== Icebergs del Mapa de campañas =====
   Cada campaña (o la rama que se elija) es un iceberg y la superficie del agua es el KPI.
   El volumen que asoma son los contenidos que superan el KPI y el volumen hundido, los que no: cada contenido ocupa lo mismo en todos.
   Escena con three.js (vendor/three.min.js, licencia MIT). Se lee solo al abrir el Mapa en «Icebergs»; sin WebGL el Mapa abre en el árbol.
   Aquí solo se dibuja: las cifras, los filtros y lo que pasa al tocar los decide mapa.js. */
import * as T from './vendor/three.min.js';

const TOUCH = matchMedia('(pointer:coarse)').matches || innerWidth <= 640, STILL = matchMedia('(prefers-reduced-motion:reduce)').matches;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, .1, 400);
const ZF = 4.2; /* el corte del mar: de aquí hacia la cámara se ve el agua por dentro */

/* ---------- Temas: noche (oscuro) y amanecer (claro), con la paleta del tablero ---------- */
const TH = {
  night: { top: '#06061C', mid: '#17163F', hor: '#3A4FA8', glow: '#A1D9F5', sunC: '#DCEBFF', sun: [-.42, .22, -.88], stars: 1, uTop: '#24418F', uDeep: '#050518', wDeep: '#0B1140', iceL: '#F4FAFF', iceS: '#5E86D6', sss: '#3FC4E8', amb: .34, haze: '#2B3A86', spec: 1.25, ink: '#FFF6EE' },
  dawn: { top: '#7FB8E6', mid: '#D4E6F6', hor: '#FFD9BF', glow: '#FFB99A', sunC: '#FFF1DC', sun: [.5, .13, -.86], stars: 0, uTop: '#5FB3E0', uDeep: '#17163F', wDeep: '#2B5FA8', iceL: '#FFFFFF', iceS: '#86B4E4', sss: '#7FE0F2', amb: .55, haze: '#FBE3D2', spec: .9, ink: '#17163F' }
};
const U = { uTime: { value: 0 }, uSun: { value: new T.Vector3() }, uTop: { value: new T.Color() }, uMid: { value: new T.Color() }, uHor: { value: new T.Color() }, uGlow: { value: new T.Color() }, uSunC: { value: new T.Color() }, uStars: { value: 1 }, uNight: { value: 1 },
  uUTop: { value: new T.Color() }, uUDeep: { value: new T.Color() }, uWDeep: { value: new T.Color() }, uIceL: { value: new T.Color() }, uIceS: { value: new T.Color() }, uSSS: { value: new T.Color() }, uAmb: { value: .3 }, uHaze: { value: new T.Color() }, uSpec: { value: 1 }, uZF: { value: ZF }, uCam: { value: new T.Vector3() } };
let theme = '';
function setTheme(n) { theme = n; const t = TH[n]; U.uSun.value.set(...t.sun).normalize(); for (const [k, u] of [['top', 'uTop'], ['mid', 'uMid'], ['hor', 'uHor'], ['glow', 'uGlow'], ['sunC', 'uSunC'], ['uTop', 'uUTop'], ['uDeep', 'uUDeep'], ['wDeep', 'uWDeep'], ['iceL', 'uIceL'], ['iceS', 'uIceS'], ['sss', 'uSSS'], ['haze', 'uHaze']]) U[u].value.set(t[k]);
  U.uStars.value = t.stars; U.uNight.value = t.stars; U.uAmb.value = t.amb; U.uSpec.value = t.spec; }

/* ---------- GLSL compartido ---------- */
const GL_COMMON = `
uniform float uTime, uStars, uAmb, uSpec, uZF, uNight; uniform vec3 uSun, uTop, uMid, uHor, uGlow, uSunC, uUTop, uUDeep, uWDeep, uIceL, uIceS, uSSS, uHaze, uCam;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*vn(p); p = p*2.03 + 7.1; a *= .5; } return s; }
/* Oleaje: cuatro trenes de olas. Devuelve altura y deja la pendiente en d */
float wave(vec2 p, float t, out vec2 d){ float h = 0.; d = vec2(0.);
  vec2 k; float a, w, ph;
  k = vec2(.42,.31); a=.085; w=.9;  ph = dot(k,p)+t*w; h += a*sin(ph); d += a*k*cos(ph);
  k = vec2(-.23,.61); a=.06; w=1.15; ph = dot(k,p)+t*w; h += a*sin(ph); d += a*k*cos(ph);
  k = vec2(.95,-.5); a=.03; w=1.7;  ph = dot(k,p)+t*w; h += a*sin(ph); d += a*k*cos(ph);
  k = vec2(1.7,1.3); a=.014; w=2.3; ph = dot(k,p)+t*w; h += a*sin(ph); d += a*k*cos(ph);
  return h; }
vec3 skyCol(vec3 d){ float y = max(d.y, 0.); vec3 c = mix(uHor, uMid, smoothstep(0., .22, y)); c = mix(c, uTop, smoothstep(.12, .75, y));
  float s = max(dot(d, uSun), 0.); c += uGlow * (pow(s, 6.)*.28 + pow(s, 40.)*.5); c += uSunC * (smoothstep(.9988, .9993, s) * 1.6 + pow(s, 900.) * 1.2); return c; }
vec3 underCol(vec3 d){ float y = clamp(-d.y, 0., 1.); vec3 c = mix(uUTop, uUDeep, pow(smoothstep(0., .55, y), .7));
  float ray = pow(.5 + .5*sin(d.x*22. + sin(d.x*9.+uTime*.12)*2.2 + uTime*.1), 6.); c += uGlow * ray * .11 * (1. - smoothstep(.0, .42, y)); return c; }
`;

/* ---------- Cielo y fondo del mar ---------- */
const sky = new T.Mesh(new T.SphereGeometry(300, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: U, vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; }`,
  fragmentShader: GL_COMMON + `varying vec3 vD; void main(){ vec3 d = normalize(vD); vec3 c;
    if (d.y >= 0.) { c = skyCol(d); vec2 g = d.xz / (d.y + .25) * 90.; vec2 id = floor(g); float st = step(.9965, hash(id)) * smoothstep(.45, .1, length(fract(g) - .5)) * (.55 + .45*sin(uTime*1.5 + hash(id+3.)*40.)); c += vec3(st) * uStars * smoothstep(.02, .25, d.y);
      /* bruma en el horizonte */ c = mix(c, uHaze, .55 * exp(-d.y * 9.)); }
    else c = underCol(d);
    gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
}` }));
sky.frustumCulled = false; scene.add(sky);

/* ---------- Agua ---------- */
const wgeo = new T.PlaneGeometry(160, 120, TOUCH ? 128 : 224, TOUCH ? 96 : 168); wgeo.rotateX(-Math.PI / 2); wgeo.translate(0, 0, ZF - 60);
const water = new T.Mesh(wgeo, new T.ShaderMaterial({ uniforms: U, transparent: true, side: T.DoubleSide,
  vertexShader: GL_COMMON + `varying vec3 vW; void main(){ vec3 p = position; vec2 d; p.y += wave(p.xz, uTime, d); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
  fragmentShader: GL_COMMON + `varying vec3 vW; void main(){ vec2 d; wave(vW.xz, uTime, d);
    vec2 q = vW.xz; float t = uTime; vec2 dn = vec2(fbm(q*1.7 + vec2(t*.22, t*.13)) - fbm(q*1.7 + vec2(-.4 - t*.18, .7 + t*.2)), fbm(q*2.3 + vec2(3.1 - t*.2, t*.17)) - fbm(q*2.3 + vec2(1.3 + t*.15, 5.2 - t*.21)));
    float dist = length(uCam - vW); vec3 N = normalize(vec3(-d.x - dn.x * .55 / (1. + dist*.02), 1., -d.y - dn.y * .55 / (1. + dist*.02)));
    vec3 V = normalize(uCam - vW); float fr = pow(1. - max(dot(N, V), 0.), 4.); fr = .06 + .94*fr;
    vec3 Rf = reflect(-V, N); Rf.y = abs(Rf.y); vec3 refl = skyCol(Rf);
    vec3 col = mix(uWDeep, refl, fr);
    float sp = pow(max(dot(reflect(-uSun, N), -V), 0.), 240.); col += uSunC * sp * 2.2 * uSpec; float sp2 = pow(max(dot(reflect(-uSun, N), -V), 0.), 28.); col += uGlow * sp2 * .22 * uSpec;
    col = mix(col, mix(uHor, uHaze, .5), 1. - exp(-dist * .0105));
    /* el filo del corte: una línea de luz donde el agua toca el cristal */
    float edge = smoothstep(.11, .0, uZF - vW.z); col = mix(col, uSunC, edge * .9);
    float a = mix(.62, .97, fr); a = max(a, edge);
    gl_FragColor = vec4(col, a);
#include <colorspace_fragment>
}` }));
water.renderOrder = 5; scene.add(water);

/* ---------- Hielo ---------- */
const NEU = new T.Color('#8E8CC9');
const iceMat = (fade = 0, tint = 0) => new T.ShaderMaterial({ uniforms: { ...U, uFade: { value: fade }, uSel: { value: 0 }, uTint: { value: tint }, uNeu: { value: NEU } }, vertexShader: `varying vec3 vW; varying vec3 vL; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vL = position; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: GL_COMMON + `uniform float uFade, uSel, uTint; uniform vec3 uNeu; varying vec3 vW; varying vec3 vL; void main(){
    vec3 N = normalize(cross(dFdx(vW), dFdy(vW))); vec3 V = normalize(uCam - vW); if (dot(N, V) < 0.) N = -N;
    float dif = max(dot(N, uSun), 0.), hemi = N.y*.5 + .5, dist = length(uCam - vW), ndv = clamp(dot(N, V), 0., 1.);
    float grain = fbm(vL.xz*2.6 + vL.y*1.7), strata = .5 + .5*sin(vL.y*17. + grain*6.), flute = fbm(vec2(atan(vL.z, vL.x)*9., vL.y*1.2));
    /* grietas: vetas finas de hielo azul profundo */
    float cn = fbm(vL.xz*1.9 + vL.y*2.3 + 3.7), crack = smoothstep(.011, .002, abs(cn - .5)) * smoothstep(.75, .35, N.y) * step(.5, fbm(vL.xz*.9 + 9.));
    float snow = smoothstep(.45, .8, N.y);                                         /* nieve en lo que mira al cielo */
    vec3 blue = mix(uIceS, uSSS, .3 + .3*strata), white = uIceL;
    vec3 alb = mix(mix(blue, white, .5 + .28*strata - .2*flute), white, snow);
    alb = mix(alb, mix(uIceS, uSSS, .6) * .7, crack * .8);
    vec3 skyA = mix(uHor, mix(uMid, uIceL, .35), hemi) * uAmb * 1.5 + uIceL * uNight * (.05 + .13 * hemi);
    vec3 col = alb * (skyA + uSunC * dif * (1.05 - .25*snow*0.));
    /* translucidez: la luz entra por detrás y sale turquesa; más en caras en sombra y en aristas finas */
    float back = pow(max(dot(-N, uSun), 0.), 1.2), thin = pow(1. - ndv, 2.);
    col += uSSS * (back * .42 + thin * .16 + crack * .1) * (1. - snow*.7);
    float rim = pow(1. - ndv, 3.); col += skyCol(reflect(-V, N)) * rim * .32 * (1. - snow*.6);
    col += uSunC * pow(max(dot(reflect(-uSun, N), -V), 0.), 90.) * .9 * (1. - snow);   /* destello del hielo pulido */
    vec2 d; float wh = wave(vW.xz, uTime, d); float dep = wh - vW.y;
    float fn = fbm(vW.xz*7. + vec2(uTime*.5, -uTime*.35));
    if (dep > 0.) { /* bajo el agua: el mar se come la luz con la profundidad */
      float ca = fbm(vW.xz*1.6 + vec2(uTime*.35, -uTime*.22)); ca = pow(smoothstep(.38, .78, ca + .25*sin(vW.x*3. + vW.z*2.3 + uTime)), 2.);
      vec3 uc = mix(uSSS, uIceL, .35 + .2*strata) * (.3 + .45*hemi) + uIceL * (dif*.25 + ca * max(N.y, 0.) * .7 * exp(-dep*.5));
      uc = mix(uc, uIceS * .5, crack * .7); uc += uSSS * rim * .3;
      uc *= exp(-dep * vec3(.22, .1, .05));
      uc = mix(uc, underCol(-V), clamp(1. - exp(-(dist - 6.) * .022 - dep*.03), 0., 1.));
      col = mix(col, uc, smoothstep(0., .06, dep));
      col = mix(col, uIceL, smoothstep(.1, .0, dep) * (.45 + .55*fn));          /* espuma en la línea de flotación */
    } else { float wet = smoothstep(.32, .0, -dep); col = mix(col, col * vec3(.62, .8, .9) + uSSS * .08, wet * .7 * (1. - snow));  /* franja mojada */
      col = mix(col, uIceL, smoothstep(.07, .0, -dep) * (.5 + .5*fn));
      col = mix(col, mix(uHor, uHaze, .6), clamp(1. - exp(-dist * .0105) + uFade, 0., 1.)); }
    col = mix(col, uNeu * (.55 + .6 * dot(col, vec3(.33))), uTint);
    col += uGlow * uSel * (.06 + .1*rim);
    gl_FragColor = vec4(col, 1.);
#include <colorspace_fragment>
}` });

/* Ruido 3D para tallar el hielo */
const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const n3 = (x, y, z) => { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - xi), v = f(y - yi), w = f(z - zi), L = (a, b, t) => a + (b - a) * t;
  return L(L(L(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), L(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v), L(L(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), L(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v), w); };
const f3 = (x, y, z) => n3(x, y, z) * .55 + n3(x * 2.1 + 5, y * 2.1, z * 2.1) * .3 + n3(x * 4.3, y * 4.3 + 9, z * 4.3) * .15;
/* Un iceberg. Cima de paredes cortadas y mesetas; quilla ancha y honda. El volumen de arriba y el de abajo
   se ajustan EXACTO a los contenidos que superan o no el KPI (misma medida de volumen por contenido en todos). */
function bergGeo(vUp, vDn, seed, detail = 10) {
  const g = new T.IcosahedronGeometry(1, detail).toNonIndexed(), p = g.attributes.position, v = new T.Vector3(), N = p.count, sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const pk = [[.05, -.05, 1, .55], [.5 * Math.cos(seed), .5 * Math.sin(seed), .7, .42], [-.5 * Math.cos(seed * 1.7), .45 * Math.sin(seed * 2.3), .5, .5]];
  const Rw = th => 1 + .2 * Math.sin(2 * th + seed) + .11 * Math.sin(3 * th + seed * 2.1) + .07 * Math.sin(5 * th - seed);
  /* qU y qD encogen hacia el centro la cima o la quilla cuando una de las dos es mucho más chica que la otra: una punta pequeña sobre una gran masa hundida, o al revés */
  const shape = (qU, qD) => { const P0 = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { v.fromBufferAttribute(p, i); const hr = Math.min(1, Math.hypot(v.x, v.z)), th = Math.atan2(v.z, v.x), rw = Rw(th), t = Math.abs(v.y); let x, y, z;
      if (v.y >= 0) { const r = Math.pow(hr, .8), px = Math.cos(th) * r, pz = Math.sin(th) * r, wall = Math.pow(Math.max(0, 1 - Math.pow(r, 7)), .55);
        const n = f3(px * 1.5 + seed, seed * .7, pz * 1.5 - seed), n2 = f3(px * 4 - seed, 3, pz * 4 + seed * 2); let pkh = 0; for (const q of pk) { const dd = Math.hypot(px - q[0], pz - q[1]); pkh = Math.max(pkh, q[2] * Math.pow(Math.max(0, 1 - dd / q[3]), .8)); }
        let h = .34 + .3 * n + pkh * .85 + .1 * (n2 - .5); h = h * .45 + Math.round(h * 5) / 5 * .55; y = h * wall; const sl = (1 - .16 * Math.min(1, y / .9)) * (qU + (1 - qU) * sm(.93, 1, r));
        x = px * rw * sl * (1 + .1 * (n2 - .5)); z = pz * rw * sl * (1 + .1 * (n2 - .5)); }
      else { const n = f3(v.x * 1.7 + seed, v.y * 1.7, v.z * 1.7 - seed), n2 = f3(v.x * 3.6 - seed, v.y * 3.6 + seed, v.z * 3.6), prof = Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.6))) * (1 + .42 * Math.sin(Math.PI * Math.min(1, t * 1.25)) * (.5 + n));
        const rr2 = mixN(rw, 1, Math.min(1, t * 1.6)) * prof * (.92 + .22 * (n2 - .5)) * (qD + (1 - qD) * (1 - sm(0, .12, t))); x = Math.cos(th) * rr2; z = Math.sin(th) * rr2; y = -1.75 * Math.pow(t, .85) * (.8 + .4 * n); }
      P0[i * 3] = x; P0[i * 3 + 1] = y; P0[i * 3 + 2] = z; }
    /* volumen exacto de cada mitad: tetraedros contra el centro de la línea de flotación */
    let vu = 0, vd = 0; for (let i = 0; i < P0.length; i += 9) { const ax = P0[i], ay = P0[i + 1], az = P0[i + 2], bx = P0[i + 3], by = P0[i + 4], bz = P0[i + 5], cx = P0[i + 6], cy = P0[i + 7], cz = P0[i + 8];
      const vol = (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6; if (ay + by + cy >= 0) vu += vol; else vd += vol; }
    return { P0, vu: Math.abs(vu), vd: Math.abs(vd) }; };
  let S = shape(1, 1), a = Math.pow(vUp * vDn / (S.vu * S.vd), 1 / 6), su = vUp / (S.vu * a * a * a), sd = vDn / (S.vd * a * a * a);
  if (sd > 1.35) { a = Math.cbrt(vDn / (S.vd * 1.35)); const q = Math.max(.1, Math.min(1, Math.sqrt(vUp / (S.vu * a * a * a * 1.1)))); S = shape(q, 1); a = Math.cbrt(vDn / (S.vd * 1.35)); }
  else if (su > 1.9) { a = Math.cbrt(vUp / (S.vu * 1.9)); const q = Math.max(.1, Math.min(1, Math.sqrt(vDn / (S.vd * a * a * a * 1.1)))); S = shape(1, q); a = Math.cbrt(vUp / (S.vu * 1.9)); }
  su = vUp / (S.vu * a * a * a); sd = vDn / (S.vd * a * a * a); const P0 = S.P0;
  for (let i = 0; i < N; i++) { const y = P0[i * 3 + 1]; p.setXYZ(i, P0[i * 3] * a, y * a * (y >= 0 ? su : sd), P0[i * 3 + 2] * a); }
  g.computeBoundingBox(); g.computeBoundingSphere(); g.userData = { top: g.boundingBox.max.y, bot: g.boundingBox.min.y, a, su, sd }; return g;
}
const mixN = (a, b, t) => a + (b - a) * t;

/* ---------- Montaje ---------- */
let R = null, dead = false, cv = null, lab = null, wrap = null, CB = {}, D = null, raf = 0, W = 0, H = 0, port = false, dirty = 1, lastT = 0, RO = null;
const front = new Map(), fars = [], gcache = new Map();
const VIEW = { top: { y: 1.5, ty: 1.7 }, deep: { y: -1.3, ty: -.8 } }, C = { yaw: 0, tyaw: 0, y: 1.5, ty: 1.7, d: 18.5, to: { y: 1.5, ty: 1.7, d: 18.5 }, deep: false };
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
function ok() { if (dead) return false; if (R) return true; try { const t = document.createElement('canvas'); return !!(t.getContext('webgl2') || t.getContext('webgl')); } catch (e) { return false; } }
function geoOf(vUp, vDn, seed, detail) { const k = [vUp.toFixed(3), vDn.toFixed(3), seed.toFixed(2), detail].join('|'); let g = gcache.get(k); if (!g) { g = bergGeo(vUp, vDn, seed, detail); gcache.set(k, g); if (gcache.size > 90) { const o = gcache.keys().next().value; gcache.get(o).dispose(); gcache.delete(o); } } return g; }
const seedOf = id => { let h = 7; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) % 9973; return 1 + h % 600 / 100; };
function mount(el, cb) { CB = cb || {}; if (dead) return false;
  if (!R) { try { cv = document.createElement('canvas'); cv.className = 'icec'; cv.setAttribute('role', 'img'); R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { dead = true; R = null; return false; }
    R.setPixelRatio(Math.min(TOUCH ? 1.5 : 2, devicePixelRatio || 1)); R.outputColorSpace = T.SRGBColorSpace; cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { dirty = 1; });
    lab = document.createElement('div'); lab.className = 'icel';
    let drag = null; const ray = new T.Raycaster();
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, mv: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; drag.x = e.clientX; drag.mv += Math.abs(dx); C.tyaw = Math.max(-.5, Math.min(.5, C.tyaw - dx * .004)); dirty = 1; });
    cv.addEventListener('pointerup', e => { const d = drag; drag = null; if (!d || d.mv > 6) return; const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam); const h = ray.intersectObjects([...front.values()].map(b => b.m))[0]; if (h) { const b = [...front.values()].find(q => q.m === h.object); b && CB.berg && CB.berg(b.c.id); } });
    cv.addEventListener('pointercancel', () => { drag = null; });
    lab.addEventListener('click', e => { const p = e.target.closest('.icp'); if (p) { const b = front.get(p.dataset.id), w = b && b.c.win[+p.dataset.k]; return void (w && CB.post && CB.post(w.o, p)); } const l = e.target.closest('.icn'); if (l) return void (CB.berg && CB.berg(l.dataset.id)); const dp = e.target.closest('.icd'); if (dp) { C.deep = !C.deep; aim(); } });
    RO = new ResizeObserver(() => size()); }
  if (wrap !== el || !cv.isConnected) { wrap = el; el.appendChild(cv); el.appendChild(lab); RO.disconnect(); RO.observe(el); size(); drawn = 0; watch(); }
  kick(); return true; }
function unmount() { clearTimeout(wd); if (raf) cancelAnimationFrame(raf); raf = 0; if (cv && cv.isConnected) { cv.remove(); lab.remove(); } wrap = null; }
let D0 = null, setPort = false;
function size() { if (!wrap || !R) return; W = wrap.clientWidth; H = wrap.clientHeight; if (!W || !H) return; R.setSize(W, H, false); cam.aspect = W / H; port = W / H < .9; if (D0 && port !== setPort) set(D0); cam.fov = port ? 44 : W / H < 1.3 ? 34 : 27; cam.updateProjectionMatrix(); aim(); dirty = 1; }
/* La cámara se aleja lo justo para que quepan todos los icebergs del frente */
function aim() { const v = VIEW[C.deep ? 'deep' : 'top']; let half = 3, top = 1.5; front.forEach(b => { half = Math.max(half, Math.abs(b.tx) + b.a * 1.2); top = Math.max(top, b.top); });
  const hf = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect), need = (half + .8) / Math.tan(hf) + 2.2; C.to = { y: v.y + (C.deep ? 0 : Math.max(0, top - 2.6) * .25), ty: v.ty + (C.deep ? 0 : Math.max(0, top - 2.2) * .45 + (port ? .9 : 0)), d: Math.max(13, Math.min(46, need)) }; dirty = 1;
  if (lab) { const dp = lab.querySelector('.icd'); if (dp) { dp.textContent = C.deep ? 'Volver a la superficie' : 'Ver bajo el agua'; dp.setAttribute('aria-pressed', C.deep); } } }

/* ---------- Datos: qué icebergs hay y de qué tamaño ---------- */
/* Placas de hielo a ras del agua: los contenidos de otras redes, que no se miden contra el KPI. El área total de las placas crece con su cantidad */
function floeGeo(x, K, a, seed, xh = 0) { const N = Math.min(x, 26), r0 = Math.sqrt(x * K * .42 / N / Math.PI), pos = [], nh = Math.round(N * xh / x); let s = seed * 7.13; const rnd = () => { s = Math.sin(s * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < N; i++) { const an = .3 + rnd() * 2.55 + (i % 5 === 4 ? Math.PI : 0), d = a * 1.1 + r0 + Math.sqrt(i / N) * (a * .55 + r0 * 2.8) + rnd() * .25, cx = Math.cos(an) * d * 1.12, cz = Math.sin(an) * d * .8, r = r0 * (.7 + rnd() * .6), m = 9 + (i % 4), hi = i < nh, th = hi ? .11 + rnd() * .09 : .022 + rnd() * .014, rot = rnd() * 6.28, el = .72 + rnd() * .5, R = [], T2 = [], B2 = [], tilt = (rnd() - .5) * .05;
    for (let j = 0; j < m; j++) { const t = rot + j / m * 6.2832, q = r * (.72 + rnd() * .42), X = Math.cos(t) * q * el, Z = Math.sin(t) * q / el; R.push([cx + X, cz + Z]); T2.push([cx + X * .84, cz + Z * .84, th * (.85 + rnd() * .3) + X * tilt]); B2.push([cx + X * .7, cz + Z * .7]); }
    const dn = -(hi ? .34 : .09);
    for (let j = 0; j < m; j++) { const k = (j + 1) % m, A = R[j], B = R[k], At = T2[j], Bt = T2[k], Ab = B2[j], Bb = B2[k];
      pos.push(cx, th * 1.08, cz, Bt[0], Bt[2], Bt[1], At[0], At[2], At[1],  At[0], At[2], At[1], Bt[0], Bt[2], Bt[1], B[0], 0, B[1],  At[0], At[2], At[1], B[0], 0, B[1], A[0], 0, A[1],
        A[0], 0, A[1], B[0], 0, B[1], Bb[0], dn, Bb[1],  A[0], 0, A[1], Bb[0], dn, Bb[1], Ab[0], dn, Ab[1],  cx, dn * 1.15, cz, Ab[0], dn, Ab[1], Bb[0], dn, Bb[1]); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeBoundingSphere(); return g; }
function set(d0) { if (!R) return; D0 = d0; /* en vertical caben cuatro al frente; los demás pasan a la bruma */ const nf = port ? 4 : 8, d = D0.camps.length > nf ? { ...d0, camps: d0.camps.slice(0, nf), far: d0.camps.slice(nf).filter(c => c.n).concat(d0.far || []), more: (d0.more || 0) + d0.camps.length - nf } : d0; D = d; setPort = port; const th = d.dark ? 'night' : 'dawn'; if (th !== theme) setTheme(th);
  const all = d.camps.concat(d.far || []), K = 18.6 / Math.max(24, ...all.map(c => c.n)), ids = new Set(d.camps.map(c => c.id));
  front.forEach((b, id) => { if (!ids.has(id)) { scene.remove(b.m); b.m.material.dispose(); if (b.fl) { scene.remove(b.fl); b.fl.geometry.dispose(); b.fl.material.dispose(); } front.delete(id); } });
  let Rr = 0, Ll = 0; d.camps.forEach((c, i) => { let b = front.get(c.id); const g = geoOf(Math.max(.035, c.hit * K), Math.max(.035, (c.n - c.hit) * K), seedOf(c.id), 10), a = g.userData.a;
    if (!b) { b = { m: new T.Mesh(g, iceMat()), k: STILL ? 1 : 0, bob: seedOf(c.id) * 3 }; scene.add(b.m); front.set(c.id, b); } else if (b.m.geometry !== g) b.m.geometry = g;
    if (b.fl && b.fx !== (c.x || 0) + '|' + c.xh) { scene.remove(b.fl); b.fl.geometry.dispose(); b.fl.material.dispose(); b.fl = null; }
    if (c.x && !b.fl) { b.fl = new T.Mesh(floeGeo(c.x, K, a, seedOf(c.id), c.xh), iceMat(0, .5)); b.fl.material.side = T.DoubleSide; scene.add(b.fl); } b.fx = (c.x || 0) + '|' + c.xh;
    b.c = c; b.a = a; b.top = g.userData.top; b.bot = g.userData.bot; b.i = i;
    let x = 0; if (i) { if (i % 2) { x = Rr + a * .82 + .2; Rr = x + a * .82; } else { x = Ll - a * .82 - .2; Ll = x - a * .82; } } else { Rr = a * .95; Ll = -a * .95; }
    b.tx = x; b.tz = ((i + 1) >> 1) % 2 ? -5.2 : -1.2; if (b.x == null) { b.x = b.tx; b.z = b.tz; } b.m.rotation.y = seedOf(c.id); });
  { const mid = (Rr + Ll) / 2; front.forEach(b => { b.tx -= mid; if (b.fresh == null) { b.x = b.tx; b.fresh = 0; } }); }
  fars.splice(0).forEach(m => { scene.remove(m); m.material.dispose(); });
  (d.far || []).slice(0, 12).forEach((f, i) => { const g = geoOf(Math.max(.035, f.hit * K), Math.max(.035, (f.n - f.hit) * K), 9 + i * 1.3, 5), m = new T.Mesh(g, iceMat(.38 + Math.min(.36, i * .035))); m.position.set((i % 2 ? 1 : -1) * (7 + (i * 7.3) % 19), 0, -26 - i * 3.6); scene.add(m); fars.push(m); });
  /* Rótulos y pantallas: nombre y «12 de 40» en la línea de flotación; arriba, los contenidos que más rebasaron el KPI en pantallas Galaxy */
  lab.innerHTML = d.camps.map((c, i) => `<button class="icn${c.hit ? ' ok' : ''}" data-id="${esc(c.id)}"${d.sub ? ' data-sub="1" tabindex="-1"' : ''}><span>${esc(c.name.length > 26 ? c.name.slice(0, 25).trim() + '…' : c.name)}</span><small>${c.n ? `<b>${c.hit}</b> de ${c.n}` : ''}${c.x ? `<i title="${c.x} contenidos de otras redes${c.xh ? `; ${c.xh} superan lo típico de su red` : ''}">+${c.x}</i>` : ''}</small></button>` +
    c.win.slice(0, i < 3 ? (d.camps.length <= 3 ? 3 : i ? 1 : 2) : 0).map((w, k) => `<button class="icp" data-id="${esc(c.id)}" data-k="${k}" aria-label="Ver la publicación: ${esc(w.f)} del ${esc(w.d)}, ${esc(w.v)}"><i></i>${w.img ? `<img src="${esc(w.img)}" alt="" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}<span><em>${esc(w.f)}</em><b>${esc(w.v)}</b><small>${esc(w.d)}</small></span></button>`).join('')).join('') +
    `<div class="ick">${esc(d.kpiTxt)}</div>${d.more ? `<div class="icf">+${d.more} ${esc(d.more === 1 ? d.unit[0] : d.unit[1])} al fondo</div>` : ''}<button class="icd" aria-pressed="${C.deep}">${C.deep ? 'Volver a la superficie' : 'Ver bajo el agua'}</button>`;
  front.forEach(b => { b.ln = lab.querySelector(`.icn[data-id="${CSS.escape(b.c.id)}"]`); b.ph = [...lab.querySelectorAll(`.icp[data-id="${CSS.escape(b.c.id)}"]`)]; });
  cv.setAttribute('aria-label', d.aria || 'Icebergs'); aim(); if (!C.init) { Object.assign(C, C.to); C.init = 1; } dirty = 1; if (!raf && wrap) raf = requestAnimationFrame(frame); }

/* ---------- Cuadro ---------- */
const v3 = new T.Vector3(), P = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x * .5 + .5) * W, (-v3.y * .5 + .5) * H, v3.z]; };
const waveJS = (x, z, t) => .085 * Math.sin(.42 * x + .31 * z + t * .9) + .06 * Math.sin(-.23 * x + .61 * z + t * 1.15) + .03 * Math.sin(.95 * x - .5 * z + t * 1.7);
const t0 = performance.now();
/* Red de seguridad: si la escena falla al dibujar (o nunca llega a dibujar estando a la vista), se avisa a mapa.js para que caiga al árbol en lienzo; nunca queda un recuadro vacío */
let bad = 0, drawn = 0, wd = 0;
function fail(e) { try { console.error('[ice]', e); } catch (x) {} dead = true; const f = CB.fail; unmount(); f && f(); }
function watch() { clearTimeout(wd); let n = 0; const go = () => { wd = setTimeout(() => { if (!wrap || drawn) return; if (document.visibilityState !== 'visible' || (CB.off && CB.off())) return go(); if (++n > 2) return fail('sin dibujar'); size(); dirty = 1; if (!raf) raf = requestAnimationFrame(frame); go(); }, 2500); }; go(); }
/* Latido: en la pestaña real el navegador llegó a soltar el cuadro pendiente (pestaña dormida) y el ciclo quedaba muerto con la escena en blanco. Si no hay cuadro en 600 ms estando a la vista, se vuelve a pedir */
let tick = 0;
function kick() { if (!wrap) return; if (!raf || performance.now() - tick > 600) { if (raf) cancelAnimationFrame(raf); tick = performance.now(); raf = requestAnimationFrame(frame); } }
setInterval(() => { if (wrap && document.visibilityState === 'visible') kick(); }, 1200); addEventListener('pageshow', kick); document.addEventListener('visibilitychange', () => setTimeout(kick, 300));
function frame(now) { tick = now && performance.now(); raf = 0; if (!wrap || !cv.isConnected) return; raf = requestAnimationFrame(frame); try { draw(now); bad = 0; } catch (e) { if (++bad > 2) fail(e); } }
function draw(now) { if (!W || !H || (CB.off && CB.off())) return;
  if (STILL && !dirty) return; if (TOUCH && now - lastT < 30) return; lastT = now; dirty = 0;
  const t = STILL ? 12 : (now - t0) / 1000 + 12, e = STILL ? 1 : .07; U.uTime.value = t;
  C.yaw += ((C.tyaw + (STILL ? 0 : Math.sin(t * .11) * .04)) - C.yaw) * e; for (const k of ['y', 'ty', 'd']) C[k] += (C.to[k] - C[k]) * e;
  const cz = ZF - 4.2; cam.position.set(Math.sin(C.yaw) * C.d, C.y + (STILL ? 0 : Math.sin(t * .5) * .03), cz + Math.cos(C.yaw) * C.d); cam.lookAt(0, C.ty, ZF - 6.4); U.uCam.value.copy(cam.position);
  front.forEach(b => { b.k += (1 - b.k) * (STILL ? 1 : .045); b.x += (b.tx - b.x) * e; b.z += (b.tz - b.z) * e; const w = waveJS(b.x, b.z, t); b.m.position.set(b.x, w * .35 - (1 - b.k) * (b.top + .4), b.z); if (!STILL) { b.m.rotation.z = Math.sin(t * .4 + b.bob) * .008; b.m.rotation.x = Math.cos(t * .33 + b.bob) * .008; }
    if (b.fl) { b.fl.position.set(b.x, w * .5, b.z); b.fl.scale.setScalar(.2 + .8 * b.k); } });
  R.render(scene, cam); drawn = 1;
  /* rótulos: bajo la línea de flotación; si dos se enciman, el segundo baja un renglón */
  /* En la superficie el rótulo va sobre la cima (lo hundido queda limpio, que es lo que se lee) y las pantallas flotan encima; bajo el agua, el rótulo baja a la quilla */
  const used = [[W - 88, 6, 176, 44]]; [...front.values()].sort((a, b) => a.i - b.i).forEach(b => { const l = b.ln; if (!l) return; const up = !C.deep, p = up ? P(b.x, b.top * b.k + .1, b.z) : P(b.x, b.bot - .35, b.z), w = l.offsetWidth || 90, hh = l.offsetHeight || 36, x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, p[0])); const y0 = up ? p[1] - hh : p[1]; let y = y0, lv = 0, np = up ? b.ph.length : 0; const ps = Math.max(.5, Math.min(1.1, 17 / C.d)) * (port ? .8 : 1), fit = () => { bw = Math.max(w, np * 64 * ps); bh = hh + (np ? 150 * ps : 0); y = y0; lv = 0; while (lv < 30 && hit()) { y += up ? -10 : 10; lv++; } }, hit = () => used.some(u => Math.abs(u[0] - x) < (u[2] + bw) / 2 + 6 && (up ? y - (bh - hh) < u[1] + u[3] + 4 && y + hh > u[1] - 4 : Math.abs(u[1] - y) < hh + 4));
      let bw, bh; fit(); /* la franja de arriba es de los botones: ahí no entra ningún rótulo */ if (up && np && y - (bh - hh) < 56) { np = 0; fit(); } if (up && y < 56) { y = 56; lv = 0; while (lv < 30 && hit()) { y += 10; lv++; } } used.push([x, up ? y - (bh - hh) : y, bw, bh]);
      l.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,0)`; l.style.opacity = b.k > .6 && y < H - 30 && y > 6 ? 1 : 0;
      b.ph.forEach((ph, k) => { const n = b.ph.length, off = (k - (n - 1) / 2) * 64 * ps, py = y - 8 - (k === 0 && n > 1 ? 14 : 0) + (STILL ? 0 : Math.sin(t * .9 + b.bob + k) * 3); ph.style.transform = `translate(${(x + off).toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-100%) scale(${ps.toFixed(3)})`; const on = b.k > .85 && up && np > 0; ph.style.opacity = on ? 1 : 0; ph.style.pointerEvents = on ? '' : 'none'; }); });
  const kp = lab.querySelector('.ick'); if (kp) { const p = P(cam.position.x - cam.aspect * C.d * .2, 0, ZF); kp.style.transform = `translate(12px,${Math.max(48, Math.min(H - 60, p[1])).toFixed(1)}px) translate(0,-50%)`; }
  const fl = lab.querySelector('.icf'); if (fl) { fl.style.transform = `translate(${W - 14}px,${H - 12}px) translate(-100%,-100%)`; fl.style.opacity = C.deep ? 0 : .9; } }

export default { ok, mount, unmount, set, poke: () => { dirty = 1; } };
