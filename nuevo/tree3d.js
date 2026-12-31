/* ============================================================
   El árbol del Mapa en 3D: cada hoja es una publicación, la altura es su indicador y el aro de luz, el KPI.
   mapa.js arma los datos (ramas, hojas, colores) y los pasa con set(); aquí solo se dibuja.
   Se lee al abrir la vista «Árbol». Sin WebGL, el Mapa se queda con el árbol dibujado en lienzo.
   ============================================================ */
import * as T from './vendor/three.min.js';
const TOUCH = matchMedia('(pointer:coarse)').matches, STILL = matchMedia('(prefers-reduced-motion:reduce)').matches;
const SC = 4.4, Y0 = 2.5, YS = 4.85, yw = y => Y0 + y * YS, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hs = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
let R = null, dead = false, cv = null, lab = null, wrap = null, CB = {}, D = null, raf = 0, W = 0, H = 0, dirty = 1, last = 0, RO = null, theme = '';
let scene, cam, SKY, hemi, sun, rim, warm, ground, wood = null, twigs = null, LM = null, ring, disc, halo, woodSig = '', built = false;
const C = { yaw: .55, pitch: .1, d: 25, ty: 4.6, tx: 0, tz: 0, to: { yaw: .55, pitch: .1, d: 25, ty: 4.6, tx: 0, tz: 0 }, zoom: 1 };

function ok() { if (dead) return false; if (R) return true; try { const t = document.createElement('canvas'); return !!(t.getContext('webgl2') || t.getContext('webgl')); } catch (e) { return false; } }

/* ---------- Texturas hechas aquí mismo: corteza y pasto ---------- */
const rnd = (s => () => { s = Math.sin(s * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); })(4.2);
function barkTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#9a8478'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 520; i++) { const x = rnd() * 256, y = rnd() * 512, l = 30 + rnd() * 120, d = rnd(); g.strokeStyle = d > .5 ? `rgba(28,20,24,${.25 + rnd() * .4})` : `rgba(176,150,132,${.1 + rnd() * .25})`; g.lineWidth = 1 + rnd() * 3.2; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + (rnd() - .5) * 14, y + l * .3, x + (rnd() - .5) * 14, y + l * .7, x + (rnd() - .5) * 10, y + l); g.stroke(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,150,120,${rnd() * .12})`; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 512, 6 + rnd() * 16, 10 + rnd() * 30, 0, 0, 6.3); g.fill(); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function groundTex() { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#8f98b8'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const x = rnd() * 512, y = rnd() * 512, l = 3 + rnd() * 7, v = 120 + rnd() * 110 | 0; g.strokeStyle = `rgba(${v - 20},${v + 6},${v + 20},${.25 + rnd() * .4})`; g.lineWidth = .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 4, y - l); g.stroke(); }
  for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(40,40,80,${rnd() * .2})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 8 + rnd() * 30, 6 + rnd() * 20, rnd() * 3, 0, 6.3); g.fill(); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(9, 9); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

/* ---------- Escena fija: cielo, luz, suelo, aro del KPI ---------- */
const TH = { night: { a: [.035, .035, .13], b: [.004, .004, .022], h: [.07, .09, .24], moon: [.75, .85, 1], stars: 1, fog: 0x070718, fd: .03, hs: 0x9fb2ff, hg: 0x2a2140, hi: 1.5, sc: 0xdfe9ff, si: 2.6, ri: 1.5, wi: 46, gc: 0x3b4780, ex: 1.12, tw: 0xa8938a, kc: 0xa1d9f5 },
  dawn: { a: [.99, .9, .83], b: [.62, .74, .93], h: [1, .95, .9], moon: [1, .93, .8], stars: 0, fog: 0xf3e6e0, fd: .022, hs: 0xdfe8ff, hg: 0xcdb9a8, hi: 2.1, sc: 0xfff1dc, si: 2.9, ri: .9, wi: 30, gc: 0xe9e4f2, ex: 1.02, tw: 0x7a6257, kc: 0x302e87 } };
function build() { scene = new T.Scene(); cam = new T.PerspectiveCamera(32, 1, .1, 200); scene.fog = new T.FogExp2(0x070718, .03);
  SKY = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { uT: { value: 0 }, uA: { value: new T.Vector3() }, uB: { value: new T.Vector3() }, uH: { value: new T.Vector3() }, uM: { value: new T.Vector3() }, uS: { value: 1 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 vD; uniform float uT, uS; uniform vec3 uA, uB, uH, uM; float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
    void main(){ vec3 d = normalize(vD); float y = d.y; vec3 c = mix(uA, uB, smoothstep(-.05,.7,y)); c = mix(c, uH, .6*exp(-abs(y)*6.));
      vec3 m = normalize(vec3(-.55,.42,-.72)); float md = max(dot(d,m),0.); c += uM*(pow(md,900.)*3. + pow(md,28.)*.1 + pow(md,5.)*.025) * mix(.35, 1., uS);
      vec2 g = d.xz/(abs(y)+.3)*70.; vec2 id = floor(g); float st = step(.994,h(id))*smoothstep(.4,.05,length(fract(g)-.5))*(.6+.4*sin(uT*1.3+h(id+2.)*30.)); c += vec3(st)*smoothstep(.03,.3,y)*uS;
      gl_FragColor = vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
    }` });
  scene.add(new T.Mesh(new T.SphereGeometry(90, 32, 16), SKY));
  hemi = new T.HemisphereLight(0x9fb2ff, 0x2a2140, 1.5); scene.add(hemi); rim = new T.DirectionalLight(0x9db8ff, 1.5); rim.position.set(6, 5, 9); scene.add(rim);
  sun = new T.DirectionalLight(0xdfe9ff, 2.6); sun.position.set(-7, 13, -6); sun.castShadow = !TOUCH; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 5; scene.add(sun);
  warm = new T.PointLight(0xffc49a, 46, 20, 1.5); warm.position.set(2.2, 1.6, 4.2); scene.add(warm);
  { const g = new T.CircleGeometry(60, 96), p = g.attributes.position; g.rotateX(-Math.PI / 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, .32 * Math.exp(-r * r / 9) + .05 * Math.sin(x * 1.3) * Math.cos(z * 1.1) * Math.min(1, r / 3)); } g.computeVertexNormals();
    const gt = groundTex(); ground = new T.Mesh(g, new T.MeshStandardMaterial({ map: gt, bumpMap: gt, bumpScale: .6, roughness: 1 })); ground.receiveShadow = true; scene.add(ground); }
  ring = new T.Mesh(new T.TorusGeometry(5.9, .018, 8, 160), new T.MeshBasicMaterial({ color: 0xa1d9f5, fog: false })); ring.rotation.x = Math.PI / 2; scene.add(ring);
  disc = new T.Mesh(new T.CircleGeometry(5.9, 96), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: SKY.uniforms.uT, uC: { value: new T.Color(0xa1d9f5) } }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec2 vP; uniform float uT; uniform vec3 uC; float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ float r = length(vP)/5.9; float m = n(vP*.7 + uT*.05)*.6 + n(vP*1.9 - uT*.08)*.4; float a = (.05 + .11*m) * smoothstep(1.,.9,r) * (.45 + .55*smoothstep(.1,.9,r)) + .22*smoothstep(.93,1.,r)*smoothstep(1.,.985,r); gl_FragColor = vec4(uC, a); }` })); disc.rotation.x = -Math.PI / 2; disc.renderOrder = 2; scene.add(disc);
  /* la pieza que marcó el buscador: un halo que la rodea */
  halo = new T.Mesh(new T.TorusGeometry(.32, .022, 8, 48), new T.MeshBasicMaterial({ color: 0xffffff, fog: false, depthTest: false, transparent: true })); halo.renderOrder = 5; halo.visible = false; scene.add(halo);
  built = true; }
function setTheme(n) { theme = n; const t = TH[n], u = SKY.uniforms; u.uA.value.set(...t.a); u.uB.value.set(...t.b); u.uH.value.set(...t.h); u.uM.value.set(...t.moon); u.uS.value = t.stars; scene.fog.color.setHex(t.fog); scene.fog.density = t.fd;
  hemi.color.setHex(t.hs); hemi.groundColor.setHex(t.hg); hemi.intensity = t.hi; sun.color.setHex(t.sc); sun.intensity = t.si; rim.intensity = t.ri; warm.intensity = t.wi; ground.material.color.setHex(t.gc); R.toneMappingExposure = t.ex; ring.material.color.setHex(t.kc); disc.material.uniforms.uC.value.setHex(t.kc); halo.material.color.setHex(n === 'night' ? 0xffffff : 0x17163f); DIMC.setHex(n === 'night' ? 0x14133a : 0xcfc9dc); if (twigs) twigs.material.color.setHex(t.tw); }

/* ---------- Madera: tubos que se adelgazan sobre curvas ---------- */
let WD = null, BARK = null;
function limb(P0, P1, P2, r0, r1, seg = 12, rad = 8) { const base = WD.pos.length / 3, c = new T.QuadraticBezierCurve3(P0, P1, P2), up = new T.Vector3(0, 1, 0), X = new T.Vector3(1, 0, 0), tn = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), p = new T.Vector3(), len = c.getLength();
  for (let i = 0; i <= seg; i++) { const t = i / seg; c.getPoint(t, p); c.getTangent(t, tn); a.crossVectors(tn, Math.abs(tn.y) > .95 ? X : up).normalize(); b.crossVectors(tn, a).normalize(); const r = r0 + (r1 - r0) * Math.pow(t, .85);
    for (let j = 0; j <= rad; j++) { const th = j / rad * 6.2832, cx = Math.cos(th), sx = Math.sin(th), k = 1 + .09 * Math.sin(th * 3 + t * 7 + r0 * 40); WD.pos.push(p.x + (a.x * cx + b.x * sx) * r * k, p.y + (a.y * cx + b.y * sx) * r * k, p.z + (a.z * cx + b.z * sx) * r * k); WD.nor.push(a.x * cx + b.x * sx, a.y * cx + b.y * sx, a.z * cx + b.z * sx); WD.uv.push(j / rad * Math.max(1, Math.round(r0 * 9)), t * len * .55); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const q = base + i * (rad + 1) + j; WD.idx.push(q, q + rad + 1, q + 1, q + 1, q + rad + 1, q + rad + 2); } }
function buildWood(d) { const sig = d.uid + '|' + d.nodes.map(n => n.y.toFixed(2) + n.subs.map(s => s.y.toFixed(2)).join()).join(';'); if (sig === woodSig) return; woodSig = sig;
  if (wood) { scene.remove(wood); wood.geometry.dispose(); } WD = { pos: [], nor: [], uv: [], idx: [] }; BARK = BARK || barkTex();
  const top = Math.max(3, ...d.nodes.map(n => n.P.y - .5)), bx = y => .12 * Math.sin(y * 1.3), bz = y => .1 * Math.sin(y * .9 + 1), Wd = y => .5 * (1 + 1.1 * Math.exp(-y * 1.5)) * (1 - .78 * Math.min(1, y / (top + .6))) + .05, seg = 7;
  for (let i = 0; i < seg; i++) { const a = top * i / seg, b = top * (i + 1) / seg, m = (a + b) / 2; limb(new T.Vector3(bx(a), a, bz(a)), new T.Vector3(bx(m), m, bz(m)), new T.Vector3(bx(b), b, bz(b)), Wd(a), Wd(b), 4, 14); }
  for (let i = 0; i < 8; i++) { const a = i * .785 + .3, r = 1.5 + hs(i) * 1.1; limb(new T.Vector3(Math.cos(a) * .3, .75, Math.sin(a) * .3), new T.Vector3(Math.cos(a) * .75, .22, Math.sin(a) * .75), new T.Vector3(Math.cos(a + .25) * r, .02, Math.sin(a + .25) * r), .3, .03, 10, 8); }
  d.nodes.forEach((c, i) => { const y0 = Math.max(2, Math.min(top * .96, c.P.y - 1.3 - hs(i + 9) * .7)), w0 = Math.min(.3, .07 + .012 * Math.sqrt(c.m)), A = new T.Vector3(bx(y0), y0, bz(y0));
    limb(A, new T.Vector3(c.P.x * .42, y0 + (c.P.y - y0) * .2 + .3, c.P.z * .42), c.P, w0, w0 * .5, 14, 9);
    c.subs.forEach((s, j) => { const sg = j % 2 ? 1 : -1, mid = new T.Vector3(c.P.x + (s.P.x - c.P.x) * .5 - sg * (s.P.z - c.P.z) * .2, Math.max(c.P.y, s.P.y) + .35, c.P.z + (s.P.z - c.P.z) * .5 + sg * (s.P.x - c.P.x) * .2); limb(c.P, mid, s.P, Math.min(w0 * .5, .03 + .008 * Math.sqrt(s.m)), .022, 10, 6); }); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(WD.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(WD.nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(WD.uv, 2)); g.setIndex(WD.idx);
  if (!wood) { wood = new T.Mesh(g, new T.MeshStandardMaterial({ map: BARK, bumpMap: BARK, bumpScale: 2.2, roughness: .9 })); wood.castShadow = wood.receiveShadow = true; } else wood.geometry = g; scene.add(wood); WD = null; }

/* ---------- Hojas: una malla instanciada, con nervadura, pliegue y brillo propio ---------- */
let leafGeo = null, leafMat = null, LV = [], cap = 0; const dummy = new T.Object3D(), col = new T.Color();
function leafInit() { const g = new T.PlaneGeometry(1, 1, 6, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) * 2, wd = .29 * Math.pow(Math.sin(Math.PI * Math.pow(u, .72)), .9); p.setXYZ(i, u, v * wd, Math.abs(v) * wd * .55 - .22 * u * u + .05 * Math.sin(u * 6)); } g.computeVertexNormals(); leafGeo = g;
  leafMat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .42 }); leafMat.userData.glow = { value: 1 };
  leafMat.onBeforeCompile = sh => { sh.uniforms.uT = SKY.uniforms.uT; sh.uniforms.uGlow = leafMat.userData.glow; sh.vertexShader = 'uniform float uT; varying vec2 vLU; varying vec3 vIC;\n' + sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = vec3(position); vLU = vec2(position.x, uv.y - .5);
      #ifdef USE_INSTANCING
      vec3 ip = instanceMatrix[3].xyz; float ph = ip.x * 1.7 + ip.z * 1.3; transformed.z += position.x * position.x * .22 * sin(uT * 1.6 + ph); transformed.y += position.x * .06 * sin(uT * 2.3 + ph * 1.7);
      #endif
      #ifdef USE_INSTANCING_COLOR
      vIC = instanceColor;
      #else
      vIC = vec3(1.);
      #endif`);
    sh.fragmentShader = 'uniform float uGlow; varying vec2 vLU; varying vec3 vIC;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float rib = smoothstep(.035, .0, abs(vLU.y)) * .5 + smoothstep(.02, 0., abs(fract(vLU.x * 7. - abs(vLU.y) * 5.) - .5) - .46) * .18;
      diffuseColor.rgb *= 1. - rib * .35; diffuseColor.rgb *= .78 + .3 * vLU.x;
      float lum = dot(vIC, vec3(.3, .5, .2)); totalEmissiveRadiance += vIC * (lum > .55 ? .34 : .05) * (1. - rib * .5) * uGlow;`); }; }
function buildLeaves(d) { LV = d.leaves; if (!leafGeo) leafInit();
  if (!LM || cap < LV.length) { if (LM) { scene.remove(LM); LM.dispose(); } cap = Math.max(64, Math.ceil(LV.length * 1.25)); LM = new T.InstancedMesh(leafGeo, leafMat, cap); LM.castShadow = !TOUCH; LM.receiveShadow = !TOUCH; LM.frustumCulled = false; scene.add(LM); }
  LM.count = LV.length; let hl = null;
  LV.forEach((l, i) => { const s = l.on ? l.s * (l.dim ? .55 : 1) : 0, id = l.id; dummy.position.set(l.x, l.y, l.z); dummy.rotation.set(0, 0, 0); dummy.rotateY(-Math.atan2(l.z, l.x) + (hs(id + 5) - .5) * 1.6); dummy.rotateZ(-.25 - hs(id + 2) * .7); dummy.rotateX((hs(id + 3) - .5) * 1.4); dummy.scale.setScalar(s || 1e-4); dummy.updateMatrix(); LM.setMatrixAt(i, dummy.matrix);
    col.set(l.c); col.offsetHSL((hs(id) - .5) * .025, 0, (hs(id + 1) - .5) * .07); if (l.dim) col.lerp(DIMC, .82); LM.setColorAt(i, col); if (l.mk && l.on) hl = l; });
  LM.instanceMatrix.needsUpdate = true; LM.instanceColor.needsUpdate = true; LM.computeBoundingSphere(); halo.visible = !!hl; if (hl) { halo.position.set(hl.x, hl.y, hl.z); halo.userData.s = Math.max(1, hl.s / .3); }
  /* ramitas: de la punta de su rama a cada hoja */
  const pos = []; LV.forEach(l => { if (!l.on || l.dim) return; const a = l.P, mx = a.x + (l.x - a.x) * .7, mz = a.z + (l.z - a.z) * .7, my = a.y + (l.y - a.y) * .25 + .12; let px = a.x, py = a.y, pz = a.z; for (let k = 1; k <= 5; k++) { const t = k / 5, u = 1 - t, x = u * u * a.x + 2 * u * t * mx + t * t * l.x, y = u * u * a.y + 2 * u * t * my + t * t * l.y, z = u * u * a.z + 2 * u * t * mz + t * t * l.z; pos.push(px, py, pz, x, y, z); px = x; py = y; pz = z; } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (twigs) { twigs.geometry.dispose(); twigs.geometry = g; } else { twigs = new T.LineSegments(g, new T.LineBasicMaterial({ color: TH[theme || 'night'].tw, transparent: true, opacity: .2 })); twigs.frustumCulled = false; scene.add(twigs); } }
const DIMC = new T.Color(0x14133a);

/* ---------- Montaje ---------- */
const ray = new T.Raycaster(), nd = new T.Vector2();
function pick(e) { if (!LM) return null; const r = cv.getBoundingClientRect(); nd.set((e.clientX - r.left) / W * 2 - 1, -((e.clientY - r.top) / H) * 2 + 1); ray.setFromCamera(nd, cam); const h = ray.intersectObject(LM, false).find(x => { const l = LV[x.instanceId]; return l && l.on && !l.dim; }); return h ? LV[h.instanceId] : null; }
function mount(el, cb) { CB = cb || {}; if (dead) return false;
  if (!R) { try { cv = document.createElement('canvas'); cv.className = 'icec t3c'; cv.setAttribute('role', 'img'); R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { dead = true; R = null; return false; }
    R.setPixelRatio(Math.min(TOUCH ? 1.5 : 2, devicePixelRatio || 1)); R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.enabled = !TOUCH; R.shadowMap.type = T.PCFSoftShadowMap; build();
    cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { dirty = 1; });
    lab = document.createElement('div'); lab.className = 'icel t3l';
    let drag = null, mv = 0; cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, C.to.yaw, C.to.pitch]; mv = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', e => { if (drag) { const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; mv = Math.max(mv, Math.abs(dx) + Math.abs(dy)); C.to.yaw = drag[2] - dx * .006; if (!TOUCH) C.to.pitch = Math.max(-.05, Math.min(1.15, drag[3] + dy * .004)); C.auto = false; dirty = 1; CB.untip && CB.untip(); } else if (!TOUCH) { const l = pick(e); cv.style.cursor = l ? 'pointer' : ''; if (l) CB.tip && CB.tip(l, e.clientX, e.clientY); else CB.untip && CB.untip(); } });
    cv.addEventListener('pointerup', e => { const d = drag; drag = null; if (d && mv < 7) { const l = pick(e); if (l) CB.post && CB.post(l.o, cv); } }); cv.addEventListener('pointercancel', () => { drag = null; }); cv.addEventListener('pointerleave', () => CB.untip && CB.untip());
    cv.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey && Math.abs(e.deltaY) < 40) return; e.preventDefault(); zoom(e.deltaY > 0 ? 1 / 1.1 : 1.1); }, { passive: false });
    lab.addEventListener('click', e => { const b = e.target.closest('.t3b'); if (b && b.dataset.id != null) CB.branch && CB.branch(b.dataset.id); });
    RO = new ResizeObserver(() => size()); }
  if (wrap !== el || !cv.isConnected) { wrap = el; el.appendChild(cv); el.appendChild(lab); RO.disconnect(); RO.observe(el); size(); drawn = 0; watch(); }
  kick(); return true; }
function unmount() { clearTimeout(wd); if (raf) cancelAnimationFrame(raf); raf = 0; if (cv && cv.isConnected) { cv.remove(); lab.remove(); } wrap = null; }
function size() { if (!wrap || !R) return; W = wrap.clientWidth; H = wrap.clientHeight; if (!W || !H) return; R.setSize(W, H, false); cam.aspect = W / H; cam.fov = W / H < .8 ? 50 : W / H < 1.25 ? 40 : 32; cam.updateProjectionMatrix(); aim(); dirty = 1; }
function zoom(k) { C.zoom = Math.max(.6, Math.min(3, C.zoom * k)); aim(); }
function aim() { const f = D && D.focus; if (f) { let x = 0, y = 0, z = 0; f.subs.forEach(s => { x += s.P.x; y += s.P.y; z += s.P.z; }); const n = f.subs.length || 1; C.to.tx = x / n * .75; C.to.tz = z / n * .75; C.to.ty = Math.max(4, y / n); C.to.d = 13 / C.zoom; if (C.fid !== f.id) { let yw2 = Math.PI / 2 - f.a; while (yw2 - C.yaw > Math.PI) yw2 -= 6.2832; while (yw2 - C.yaw < -Math.PI) yw2 += 6.2832; C.to.yaw = yw2; C.fid = f.id; } } else { C.fid = null; C.to.tx = C.to.tz = 0; C.to.d = (W / H < .8 ? 24 : 25) / C.zoom; C.to.ty = W <= 1000 ? 4.2 : 4.6; } dirty = 1; }

/* ---------- Datos ---------- */
function set(d) { if (!R) return; const th = d.dark ? 'night' : 'dawn'; if (th !== theme) setTheme(th); D = d;
  d.nodes.forEach(n => { n.P = new T.Vector3(n.x * SC, yw(n.y) + .15, n.z * SC); n.a = Math.atan2(n.z, n.x); n.subs.forEach(s => { s.P = new T.Vector3(s.x * SC, yw(s.y) + .1, s.z * SC); }); });
  d.leaves.forEach(l => { l.x *= SC; l.z *= SC; l.y = yw(l.y) + (hs(l.id) - .5) * .12; l.P = l.sub.P; });
  d.focus = d.focusId == null ? null : d.nodes.find(n => n.id === d.focusId) || null; leafMat && (leafMat.userData.glow.value = d.dark ? 1 : .25);
  buildWood(d); buildLeaves(d); leafMat.userData.glow.value = d.dark ? 1 : .25; ring.position.y = disc.position.y = yw(d.kpiY);
  const row = (n, sub) => `<button class="t3b${n.ok ? ' ok' : ''}${n.none ? ' nk' : ''}${sub ? ' sub' : ''}${d.focus === n ? ' on' : ''}" ${sub ? 'tabindex="-1"' : `data-id="${esc(n.id)}"`}><span>${esc(n.name.length > 24 ? n.name.slice(0, 23).trim() + '…' : n.name)}</span><small>${n.txt}</small>${n.xn ? `<i title="Contenidos de otras redes">+${n.xn}</i>` : ''}</button>`;
  lab.innerHTML = (d.focus ? row(d.focus) + d.focus.subs.slice(0, 9).map(s => row(s, 1)).join('') : d.nodes.slice(0, 16).map(n => row(n)).join('')) + `<div class="ick">${esc(d.kpiTxt)}</div>`;
  LBS = [...lab.querySelectorAll('.t3b')].map((b, i) => ({ b, n: d.focus ? (i ? d.focus.subs[i - 1] : d.focus) : d.nodes[i] })); cv.setAttribute('aria-label', d.aria || ''); aim(); dirty = 1; }
let LBS = [];

/* ---------- Cuadro ---------- */
const v3 = new T.Vector3(), proj = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H, v3.z]; };
let bad = 0, drawn = 0, wd = 0;
function fail(e) { try { console.error('[tree3d]', e); } catch (x) {} dead = true; const f = CB.fail; unmount(); f && f(); }
function watch() { clearTimeout(wd); let n = 0; const go = () => { wd = setTimeout(() => { if (!wrap || drawn) return; if (!D || document.visibilityState !== 'visible' || (CB.off && CB.off())) return go(); if (++n > 2) return fail('sin dibujar'); size(); dirty = 1; go(); }, 2500); }; go(); }
/* Latido: en la pestaña real el navegador llegó a soltar el cuadro pendiente (pestaña dormida) y el ciclo quedaba muerto con la escena en blanco. Si no hay cuadro en 600 ms estando a la vista, se vuelve a pedir */
let tick = 0;
function kick() { if (!wrap) return; if (!raf || performance.now() - tick > 600) { if (raf) cancelAnimationFrame(raf); tick = performance.now(); raf = requestAnimationFrame(frame); } }
setInterval(() => { if (wrap && document.visibilityState === 'visible') kick(); }, 1200); addEventListener('pageshow', kick); document.addEventListener('visibilitychange', () => setTimeout(kick, 300));
function frame(now) { tick = now && performance.now(); raf = requestAnimationFrame(frame); try { draw(now); bad = 0; } catch (e) { if (++bad > 2) fail(e); } }
function draw(now) { if (!wrap || !D || !W || (CB.off && CB.off())) return; if (TOUCH && now - last < 32) return; last = now; const t = now / 1000, live = !STILL && !TOUCH;
  let mvd = 0; const e = STILL ? 1 : .09; for (const k of ['yaw', 'pitch', 'd', 'ty', 'tx', 'tz']) { const dv = C.to[k] - C[k]; if (Math.abs(dv) > 1e-4) { C[k] += dv * e; mvd = 1; } }
  if (!live && !mvd && !dirty) return; dirty = 0; if (live && !D.focus && C.auto !== false) C.to.yaw += .0005; SKY.uniforms.uT.value = live ? t : 3;
  const cp = Math.cos(C.pitch); cam.position.set(C.tx + Math.sin(C.yaw) * cp * C.d, C.ty + Math.sin(C.pitch) * C.d, C.tz + Math.cos(C.yaw) * cp * C.d); cam.lookAt(C.tx, C.ty, C.tz);
  if (halo.visible) { halo.quaternion.copy(cam.quaternion); const s = (halo.userData.s || 1) * (1 + (live ? .12 * Math.sin(t * 4) : 0)); halo.scale.setScalar(s); }
  R.render(scene, cam); drawn = 1;
  /* Rótulos a los lados de la copa, a la altura de su rama: no tapan las hojas. En pantallas angostas van en una tira abajo */
  const narrow = W <= 1000; lab.classList.toggle('row', narrow);
  if (narrow) LBS.forEach(q => { if (q.b.style.transform) { q.b.style.transform = ''; } q.b.style.opacity = 1; });
  else { const c0 = proj(C.tx, 4.6, C.tz), e0 = proj(C.tx + Math.cos(C.yaw) * 6.4, 4.6, C.tz - Math.sin(C.yaw) * 6.4), half = Math.abs(e0[0] - c0[0]), max = Math.max(2, Math.floor((H - 64 - 30) / 31)), it = LBS.map(q => { const p = proj(q.n.P.x * 1.4, q.n.P.y, q.n.P.z * 1.4); return { q, p, w: q.b.offsetWidth || 120 }; }); [...it].sort((a, b) => a.p[0] - b.p[0]).forEach((o, i, a) => { o.left = i < a.length / 2; }); it.forEach((o, i) => { o.rank = i; });
    for (const side of [true, false]) { let py = 64; const g = it.filter(o => o.left === side).sort((a, b) => a.rank - b.rank); g.slice(max).forEach(o => { o.q.b.style.opacity = 0; o.q.b.style.pointerEvents = 'none'; }); g.slice(0, max).sort((a, b) => a.p[1] - b.p[1]).forEach(o => { const x = side ? o.w / 2 + 12 : W - o.w / 2 - 12, y = Math.max(py, Math.min(H - 40, o.p[1])); py = y + 31; o.q.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; const on = y < H - 24; o.q.b.style.opacity = on ? 1 : 0; o.q.b.style.pointerEvents = on ? '' : 'none'; }); } }
  const kp = lab.querySelector('.ick'); if (kp) { const p = proj(C.tx + Math.sin(C.yaw) * 5.9, ring.position.y, C.tz + Math.cos(C.yaw) * 5.9); kp.style.transform = `translate(${p[0].toFixed(1)}px,${(p[1] + 14).toFixed(1)}px) translate(-50%,0)`; kp.style.opacity = D.focus ? 0 : 1; } }

export default { ok, mount, unmount, set, zoom, poke: () => { dirty = 1; }, top: on => { C.to.pitch = on ? 1.1 : .1; dirty = 1; } };
