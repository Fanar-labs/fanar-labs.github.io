import * as T from 'three';
const $ = i => document.getElementById(i), Q = new URLSearchParams(location.search), GOST = document.documentElement.dataset.gost !== undefined || Q.has('gost'), EN = GOST && !(Q.get('lang') || navigator.language || '').startsWith('ru'), K = document.documentElement.dataset.kadry || 'kadry/';
const W = (r, e) => EN ? e : r;
const json = p => fetch(p, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
const SEG = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const dney = d => d ? Math.round((Date.parse(SEG) - Date.parse(d)) / 864e5) : null;
const skl = (n, a, b, c) => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c);
const davno = n => EN ? (n === null ? '' : n <= 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago') : n === null ? '' : n <= 0 ? 'сегодня' : n === 1 ? 'вчера' : skl(n, 'день', 'дня', 'дней') + ' назад';
const cherez = n => n === 0 ? 'сегодня' : n === 1 ? 'завтра' : 'через ' + skl(n, 'день', 'дня', 'дней');
const zer = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return (h >>> 0) / 4294967296 };
const ran = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 1 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296))(20270101);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), gl = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) };


const LAB = [38, -26], GORA = [26, -268], PRI = [-46, 8], VERH = 52;
const krug = (x, z, a, b, r) => Math.hypot(x - a, z - b) - r;
function per(x, z) {
  const ax = 12, az = -44, bx = 24, bz = -200, t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1);
  return Math.hypot(x - ax - t * (bx - ax) - Math.sin(t * 7) * 9, z - az - t * (bz - az)) - (19 + 5 * Math.sin(t * 9));
}
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4 };
const shum = (x, z) => Math.sin(x * .13 + 1.7) * Math.cos(z * .11) * .5 + Math.sin(x * .31 + z * .23) * .24 + Math.sin(z * .47 - x * .19) * .13;
function zemlya(x, z) {
  let d = smin(krug(x, z, -2, 2, 46), krug(x, z, LAB[0], LAB[1], 36), 18); d = smin(d, per(x, z), 14); d = smin(d, krug(x, z, GORA[0], GORA[1], 92), 24); d += shum(x * 1.9, z * 1.9) * 3.2;
  let h = -3.2 + 5 * gl(3.5, -11, d) + shum(x, z) * .75 * gl(2, -16, d);
  const r = Math.hypot(x - LAB[0], z - LAB[1]); h += -1.5 * Math.exp(-((r / 15) ** 2)) + 2.3 * Math.exp(-(((r - 27) / 6.5) ** 2)) * gl(0, -12, d); if (r < 26) h = Math.max(h, .62 + shum(x, z) * .12);
  const g = Math.hypot(x - GORA[0], z - GORA[1]); if (g < 92) { const gr = 1 + .1 * Math.sin(Math.atan2(z - GORA[1], x - GORA[0]) * 5 + g * .05), m = Math.pow(Math.max(0, 1 - g / 88), 1.3) * 68 * gr; h += Math.min(m, VERH + shum(x, z) * .5) + shum(x * 2.3, z * 2.3) * 2.2 * gl(88, 50, g) * gl(8, 20, g) }
  return h;
}
const PIR = { x0: -44, x1: -70, z: 8, w: 1.5, y: 1.35 };
const naPirse = (x, z) => x < PIR.x0 && x > PIR.x1 && Math.abs(z - PIR.z) < PIR.w;
const vys = (x, z) => naPirse(x, z) ? Math.max(PIR.y, zemlya(x, z)) : zemlya(x, z);
const TROPY = [[[6, 40], [2, 22], [-6, 12], [-22, 9], [-44, 8]], [[-6, 12], [6, 2], [20, -10], [32, -22]], [[6, 2], [9, -24], [14, -46], [22, -90], [15, -140], [25, -200], [26, -250]]];
function trop(x, z, n) { let m = 99; for (const t of n === undefined ? TROPY : [TROPY[n]]) for (let i = 1; i < t.length; i++) { const [ax, az] = t[i - 1], [bx, bz] = t[i], k = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1); m = Math.min(m, Math.hypot(x - ax - k * (bx - ax) + Math.sin(z * .3) * .5, z - az - k * (bz - az) + Math.sin(x * .3) * .5)) } return m }


const chas = Q.has('chas') ? +Q.get('chas') : new Date().getHours() + new Date().getMinutes() / 60;
const den = gl(7.2, 9.5, chas) * (1 - gl(15.5, 17.6, chas)), zar = Math.max(gl(6, 7.6, chas) * (1 - gl(8, 9.6, chas)), gl(15.3, 16.8, chas) * (1 - gl(17.6, 19.4, chas)));
const C = h => new T.Color(h), mix = (a, b, k) => C(a).lerp(C(b), k);
const NEBO = mix('#101a33', '#7ea3c0', den).lerp(C('#39467a'), zar * .75), GOR = mix('#33456e', '#dbe4e6', den).lerp(C('#dca58c'), zar * .72);

const rend = new T.WebGLRenderer({ canvas: $('mir'), antialias: true, powerPreference: 'high-performance' }); rend.setPixelRatio(Math.min(devicePixelRatio, 1.5)); rend.toneMapping = T.ACESFilmicToneMapping; rend.toneMappingExposure = 1.12;
const sc = new T.Scene(), kam = new T.PerspectiveCamera(62, 1, .1, 900); sc.fog = new T.FogExp2(GOR.clone().lerp(NEBO, .25), .0062);
sc.add(new T.HemisphereLight(NEBO.clone().lerp(C('#dfe8ff'), .45), C('#7f8496'), 1.15 + den * 1.2));
const sol = new T.DirectionalLight(mix('#9db4e6', '#fff0d6', den).lerp(C('#ffc39a'), zar), .75 + den * 1.7 + zar * .45); sol.position.set(-140, 42 + den * 70, 60); sc.add(sol);
sc.add(new T.Mesh(new T.SphereGeometry(700, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: NEBO }, b: { value: GOR } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b;varying vec3 p;void main(){gl_FragColor=vec4(mix(b,a,pow(clamp(p.y*1.5+.03,0.,1.),.55)),1.);\n#include <colorspace_fragment>\n}' })));
if (den < .5) { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = ran() * 6.283, y = .06 + ran() * .94, r = Math.sqrt(1 - y * y); p.set([Math.cos(a) * r * 640, y * 640, Math.sin(a) * r * 640], i * 3) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); sc.add(new T.Points(g, new T.PointsMaterial({ color: '#e8ecff', size: 1.7, sizeAttenuation: false, transparent: true, opacity: .85 * (1 - den * 2), fog: false }))) }


const oreol = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c) })();
const svet = (x, y, z, r, cvet = '#ffb65c', o = .8) => { const s = new T.Sprite(new T.SpriteMaterial({ map: oreol, color: cvet, blending: T.AdditiveBlending, transparent: true, opacity: o, depthWrite: false })); s.scale.setScalar(r); s.position.set(x, y, z); return s };
const M = (c, o = {}) => new T.MeshLambertMaterial({ color: c, flatShading: true, ...o });
const derevo = M('#6b4f38'), dosk = M('#8a6a4a'), kamen = M('#7d7c7a'), sneg = M('#f2f5f8'), ognen = new T.MeshBasicMaterial({ color: '#ffc77a' }), pogas = M('#4d4f55');
const ob = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o };
const VESHI = [], zhiv = [], LES = {};
const vesh = (o, d) => { o.userData.v = d; d.o = o; VESHI.push(o); return o };


async function dannye() {
  if (GOST) { const d = await json('dannye.json'), t = o => o && (o[EN ? 'en' : 'ru'] ?? o.en); const ob = x => ({ ...x, t: t(x.t), pod: t(x.pod), srok: t(x.srok), txt: t(x.txt), kn: t(x.kn) }); return { lodki: d.lodki.map(x => ({ ...ob(x), d: dney(x.data) ?? 90, gorit: true, srok: x.data ? W('Вышло ' + davno(dney(x.data)), 'Out ' + davno(dney(x.data))) : '' })), parusa: [], yashchiki: d.yashchiki.map(ob), miry: d.miry.map(x => { const n = dney(x.data); return { ...ob(x), d: n, kn: W('Войти в этот мир', 'Enter this world'), srok: n > 20 ? W('Здесь не работали ' + skl(n, 'день', 'дня', 'дней') + ', поэтому лежит снег.', 'Nobody has worked here for ' + n + ' days, so there is snow on it.') : W('Здесь работали ', 'Last worked on ') + davno(n) } }), mashina: ob(d.mashina), zabyto: d.zabyto && ob(d.zabyto), sinaj: ob(d.sinaj), MD: 0, LD: Math.min(...d.miry.map(x => dney(x.data))) } }
}

async function sobrat() {
  const { lodki, parusa, yashchiki, miry, mashina, zabyto, sinaj, MD, LD } = await dannye();
  const teplo = n => clamp(1 - n / 24, 0, 1);

  
  const gz = new T.PlaneGeometry(300, 420, 200, 280); gz.rotateX(-Math.PI / 2); gz.translate(0, 0, -150);
  const p = gz.attributes.position, cv = new Float32Array(p.count * 3), k = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = zemlya(x, z); p.setY(i, y);
    const a = gl(26, 9, Math.hypot(x - PRI[0], z - PRI[1])) * teplo(MD), b = gl(30, 15, Math.hypot(x - LAB[0], z - LAB[1])) * teplo(LD), n = shum(x * 3, z * 3) * .22;
    const tr = gl(1.7, .5, trop(x, z, 0)) * (.45 + .55 * teplo(MD)) + gl(1.6, .5, trop(x, z, 1)) * (.35 + .55 * teplo(LD)) + gl(1.3, .4, trop(x, z, 2)) * .22, g = Math.hypot(x - GORA[0], z - GORA[1]);
    k.set('#eef3f8').lerp(C('#dfe7f0'), .5 + n); k.lerp(C('#8b8a5c').lerp(C('#6f7549'), .5 + n * 2), clamp(Math.max(a, b) * 1.15 + n * .7 * Math.max(a, b), 0, 1)); k.lerp(C('#b9ab98'), clamp(tr, 0, .9) * .35);
    if (g < 90) { const u = Math.abs(zemlya(x + 1, z) - y) + Math.abs(zemlya(x, z + 1) - y); k.lerp(C('#77747a'), gl(.75, 1.5, u) * .85) }
    if (y < .55) k.lerp(C('#8f8a80'), gl(.55, 0, y)); cv.set([k.r, k.g, k.b], i * 3);
  }
  gz.setAttribute('color', new T.BufferAttribute(cv, 3)); gz.computeVertexNormals(); sc.add(new T.Mesh(gz, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })));

  
  const Hm = (x, z) => { const fx = (x + 150) / 1.5, fz = (z + 360) / 1.5, ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, v = fz - iz, h = (a, b) => zemlya(-150 + (ix + a) * 1.5, -360 + (iz + b) * 1.5), a = h(0, 0), b = h(0, 1), c = h(1, 1), d = h(1, 0); return u + v < 1 ? a + (d - a) * u + (b - a) * v : c + (b - c) * (1 - u) + (d - c) * (1 - v) };
  const tt = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const e = Math.min(x, 63 - x) / 32, a = Math.pow(clamp((e - .1 - .07 * Math.sin(y / 128 * 6.2832 * 3 + (x > 31 ? 2 : 0))) * 1.5, 0, 1), .8) * (.66 + Math.random() * .24); g.fillStyle = `rgba(${132 + Math.random() * 18},${120 + Math.random() * 16},${108 + Math.random() * 14},${a})`; g.fillRect(x, y, 1, 1) } const t = new T.CanvasTexture(c); t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t })();
  TROPY.forEach((t, n) => { const k = new T.CatmullRomCurve3(t.map(([x, z]) => new T.Vector3(x, 0, z))), L = k.getLength(), m = Math.ceil(L / .7), ps = [], uv = [], ix = [], sh = [1.1, 1.05, .62][n]; for (let i = 0; i <= m; i++) { const q = k.getPointAt(i / m), v = k.getTangentAt(i / m); for (const s of [-1, 1]) { const x = q.x - v.z * s * sh, z = q.z + v.x * s * sh; ps.push(x, Hm(x, z) + .045, z); uv.push((s + 1) / 2, i * .7 / 3) } if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const o = new T.Mesh(g, new T.MeshLambertMaterial({ map: tt, transparent: true, opacity: [.5 + .5 * teplo(MD), .5 + .5 * teplo(LD), .42][n], depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: T.DoubleSide })); o.renderOrder = 1; sc.add(o) });

  
  const vu = { t: { value: 0 }, a: { value: NEBO.clone().lerp(C('#1e3a4a'), .55) }, b: { value: GOR }, f: { value: sc.fog.color } };
  const voda = new T.Mesh(new T.PlaneGeometry(1400, 1400, 1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: vu, vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'uniform float t;uniform vec3 a,b,f;varying vec3 w;void main(){vec3 v=normalize(cameraPosition-w);float d=distance(cameraPosition,w);float n=sin(w.x*.9+t*.7+sin(w.z*.6))*sin(w.z*1.1-t*.5+sin(w.x*.4)*2.);float q=pow(1.-max(v.y,0.),3.);vec3 c=mix(a,b,clamp(q*.85+n*.06*exp(-d*.02),0.,1.));float s=smoothstep(.72,1.,sin(w.x*1.7+sin(w.z*.9+t*.4)*1.6)*sin(w.z*2.3-t*.6+sin(w.x*.7)))*exp(-d*.03)*.1;c+=s*b;c=mix(c,f,1.-exp(-pow(d*.0068,2.)));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' })); sc.add(voda); zhiv.push(t => vu.t.value = t);

  
  const yar = (l, sn) => { const pz = [], cl = [], P = (r, y, h, c) => { for (let i = 0; i < 7; i++) { const a = i / 7 * 6.2832, b = (i + 1) / 7 * 6.2832, k = .93 + .14 * ((i * 37) % 5) / 4; pz.push(Math.cos(a) * r * k, y, Math.sin(a) * r * k, 0, y + h, 0, Math.cos(b) * r * (.93 + .14 * (((i + 1) % 7 * 37) % 5) / 4), y, Math.sin(b) * r * (.93 + .14 * (((i + 1) % 7 * 37) % 5) / 4)); for (let q = 0; q < 3; q++) cl.push(c.r, c.g, c.b) } }; const ze = C('#47655a'), te = C('#3a564e'), be = C('#eef3f8'), st = C('#6a5140'); P(.16, 0, 1.2, st); for (const [r, y, h] of [[1.05, .55, 1.25], [.84, 1.2, 1.2], [.6, 1.9, 1.2]]) { P(r, y, h, te); P(r * .8, y + h * .2, h * .84, r > 1 ? ze : be); P(r * .5, y + h * .47, h * .6, be) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pz, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); g.computeVertexNormals(); return g };
  const N = 460, stv = new T.InstancedMesh(yar(), new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), N), m4 = new T.Matrix4(), q0 = new T.Quaternion(), e0 = new T.Euler(); let n = 0;
  for (let g = 0; g < 9000 && n < N; g++) {
    const x = -75 + ran() * 180, z = 50 - ran() * 300, y = zemlya(x, z), gd = Math.hypot(x - GORA[0], z - GORA[1]);
    if (y < .9 || trop(x, z) < 4.6 || Math.hypot(x - LAB[0], z - LAB[1]) < 27 || Math.hypot(x - PRI[0], z - PRI[1]) < 16 || gd < 74 || Math.hypot(x - 2, z - 20) < 9 || Math.hypot(x + 35, z - 20) < 9 || (z > -75 && Math.abs(x - 2 - (24 - z) * .085) < 7.5) || (x < 0 && Math.abs(z - 24 - (x - 2) * .33) < 6) || (x > 4 && x < 30 && Math.abs(z - 21 + (x - 2) * 1.27) < 6) || ran() > (z > -45 ? .3 : gl(-215, -70, z) * .8)) continue;
    const s = .9 + ran() * 1.5; e0.set((ran() - .5) * .07, ran() * 6, (ran() - .5) * .07); q0.setFromEuler(e0); m4.compose(new T.Vector3(x, y - .1, z), q0, new T.Vector3(s, s * (1.05 + ran() * .35), s)); stv.setMatrixAt(n++, m4); (LES[Math.floor(x / 6) + ',' + Math.floor(z / 6)] ||= []).push([x, z, .75 * s]);
  } stv.count = n; sc.add(stv);
  for (let i = 0; i < 70; i++) { const u = ran(), x = 14 + Math.sin(u * 8) * 9 + (ran() - .5) * 34, z = -110 - u * 130, y = zemlya(x, z); if (y < .7 || trop(x, z) < 2.4) continue; const s = .5 + ran() * 1.7, o = ob(new T.DodecahedronGeometry(s, 0), kamen, x, y + s * .25, z); o.rotation.set(ran() * 3, ran() * 3, 0); sc.add(o) }

  mosty(lodki, parusa, yashchiki); laba(miry, mashina); gora(sinaj); nahodka(zabyto);

  
  const sn = 1100, sp = new Float32Array(sn * 3); for (let i = 0; i < sn * 3; i++) sp[i] = (ran() - .5) * (i % 3 === 1 ? 26 : 60); const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
  const sm = new T.Points(sg, new T.PointsMaterial({ color: '#ffffff', map: oreol, size: .13, transparent: true, opacity: .85, depthWrite: false })); sm.frustumCulled = false; sc.add(sm);
  zhiv.push((t, dt) => { for (let i = 0; i < sn; i++) { sp[i * 3 + 1] -= dt * (.55 + (i % 7) * .07); sp[i * 3] += Math.sin(t * .6 + i) * dt * .22; if (sp[i * 3 + 1] < -9) sp[i * 3 + 1] += 26; for (const j of [0, 2]) { const c = j ? kam.position.z : kam.position.x; if (sp[i * 3 + j] + sm.position.getComponent(j) - c > 30) sp[i * 3 + j] -= 60; if (sp[i * 3 + j] + sm.position.getComponent(j) - c < -30) sp[i * 3 + j] += 60 } } sm.position.y = kam.position.y; sg.attributes.position.needsUpdate = true });
}


function lodka(gorit, r = 1) {
  const g = new T.Group(), k = new T.CylinderGeometry(.62, .34, 2.6, 6, 1, false); k.rotateZ(Math.PI / 2); k.scale(1, .62, 1); g.add(ob(k, derevo, 0, .12, 0), ob(new T.BoxGeometry(2.1, .07, .78), dosk, 0, .4, 0));
  const no = ob(new T.ConeGeometry(.5, .9, 6), derevo, 1.66, .2, 0); no.rotation.z = -Math.PI / 2 + .25; no.scale.z = .75; g.add(no, ob(new T.CylinderGeometry(.035, .045, 1.5, 5), derevo, -.5, 1.1, 0), ob(new T.BoxGeometry(.24, .32, .24), gorit ? ognen : pogas, -.5, 1.86, 0));
  if (gorit) { const s = svet(-.5, 1.86, 0, 2.3, '#ffae57', .5); g.add(s); g.userData.s = s } g.scale.setScalar(r); return g;
}
function mosty(lodki, parusa, yashchiki) {
  const g = new T.Group(); sc.add(g);
  for (let x = PIR.x0 + 2; x > PIR.x1; x -= .62) { const o = ob(new T.BoxGeometry(.54, .12, PIR.w * 2), dosk, x, PIR.y - .08 + (ran() - .5) * .03, PIR.z); o.rotation.y = (ran() - .5) * .03; g.add(o) }
  for (let x = PIR.x0; x >= PIR.x1; x -= 5.2) for (const s of [-1, 1]) g.add(ob(new T.CylinderGeometry(.13, .15, 4.2, 6), derevo, x, .2, PIR.z + s * (PIR.w - .05)));
  for (const s of [-1, 1]) { const x = PIR.x1 + .4, z = PIR.z + s * (PIR.w - .05); g.add(ob(new T.CylinderGeometry(.09, .11, 2.4, 6), derevo, x, 2.3, z), ob(new T.BoxGeometry(.26, .34, .26), ognen, x, 3.6, z), svet(x, 3.6, z, 3.6, '#ffb65c', .6)) }
  const L = new T.PointLight('#ffb060', 26, 22, 1.7); L.position.set(PIR.x1 + 2, 4, PIR.z); g.add(L);
  
  lodki.forEach((v, i) => {
    const s = i % 2 ? 1 : -1, r = Math.floor(i / 2), far = GOST ? r * .9 : Math.max(0, v.d - 4), x = PIR.x0 - 7 - r * 3.9 - far * .75, z = PIR.z + s * (3.1 + (r > 5 ? (r - 5) * 2.1 : 0) + far * .55 + zer(v.k || v.t) * 1.2), b = lodka(v.gorit); b.position.set(x, 0, z); b.rotation.y = (GOST ? 0 : Math.PI) + (zer(v.t) - .5) * .8 + (GOST ? Math.PI : 0); sc.add(b); const f = zer(v.t + i) * 6;
    zhiv.push(t => { b.position.y = Math.sin(t * .8 + f) * .07; b.rotation.z = Math.sin(t * .6 + f) * .035 }); vesh(b, { r: 2.2, ...v });
  });
  
  parusa.forEach((v, i) => {
    const d = v.d, b = lodka(true, 1.5), p = new T.Shape(); p.moveTo(0, 0); p.quadraticCurveTo(1.5, 1, .1, 3.3); p.lineTo(0, 0); const pa = ob(new T.ShapeGeometry(p), new T.MeshLambertMaterial({ color: '#f0dcae', side: T.DoubleSide, emissive: '#c98a3c', emissiveIntensity: .35 }), -.5, .6, .05); b.add(pa, ob(new T.CylinderGeometry(.045, .06, 4, 5), derevo, -.5, 2.2, 0));
    b.position.set(PIR.x1 - 5 - Math.min(d, 30) * 2.6, 0, PIR.z + (i % 2 ? 1 : -1) * (3 + i * 3.4)); b.rotation.y = .25 * (i % 2 ? -1 : 1); sc.add(b); zhiv.push(t => { b.position.y = Math.sin(t * .55 + i) * .1; b.rotation.z = Math.sin(t * .45 + i) * .03 });
    vesh(b, { r: 3.6, ...v });
  });
  
  yashchiki.forEach((v, i) => { const x = -35.5 + (i % 2) * .5, z = 15.5 + i * 1.55, y = zemlya(x, z), b = new T.Group(), zn = v.flag; b.add(ob(new T.CylinderGeometry(.06, .07, 1.1, 5), derevo, 0, .55, 0)); const k = new T.CylinderGeometry(.2, .2, .62, 8, 1, false, 0, Math.PI); k.rotateX(Math.PI / 2); k.rotateZ(Math.PI / 2); const c = M(['#8d4f3d', '#4f6b72', '#7a7347', '#6a5470'][Math.floor(zer(v.t) * 4)]); b.add(ob(k, c, 0, 1.28, 0), ob(new T.BoxGeometry(.4, .2, .62), c, 0, 1.2, 0)); const f = ob(new T.BoxGeometry(.03, .34, .05), M('#d9482b'), .23, zn ? 1.5 : 1.25, .1); if (!zn) f.rotation.x = Math.PI / 2; b.add(f, ob(new T.BoxGeometry(.03, .12, .17), M('#d9482b'), .23, zn ? 1.62 : 1.25, zn ? .17 : .26)); b.position.set(x, y, z); b.rotation.y = 1.35 + (zer(v.t + 1) - .5) * .25; sc.add(b); vesh(b, { r: 1, ...v })  });
}


const KEY = {}, Mk = c => KEY[c] ||= M(c), SHAR = new T.SphereGeometry(1, 10, 8), KUB = new T.BoxGeometry(1, 1, 1), KON = new T.ConeGeometry(1, 1, 7), TRU = new T.CylinderGeometry(1, 1, 1, 9), GOR_ = c => KEY['g' + c] ||= new T.MeshBasicMaterial({ color: c });
function mirok(id) {
  const g = new T.Group(), zh = [], sh = (x, y, z, r, c, m) => { const o = ob(SHAR, m || Mk(c), x, y, z); o.scale.setScalar(r); g.add(o); return o }, ku = (x, y, z, a, b, c, cv, m) => { const o = ob(KUB, m || Mk(cv), x, y + b / 2, z); o.scale.set(a, b, c); g.add(o); return o }, ko = (x, y, z, r, h, c) => { const o = ob(KON, Mk(c), x, y + h / 2, z); o.scale.set(r, h, r); g.add(o); return o }, tr = (x, y, z, r, h, c, m) => { const o = ob(TRU, m || Mk(c), x, y + h / 2, z); o.scale.set(r, h, r); g.add(o); return o }, og = (x, y, z, r, c = '#ffc46b', o = .8) => { const q = svet(x, y, z, r, c, o); g.add(q); return q };
  const pol = c => tr(0, -.03, 0, .8, .06, c), der = (x, z, k = 1, c = '#5d8a55') => { tr(x, 0, z, .025 * k, .16 * k, '#6b4f38'); ko(x, .12 * k, z, .13 * k, .34 * k, c) }, dom = (x, z, k = 1, c = '#b98d62', kr = '#7a4534', ok) => { ku(x, 0, z, .24 * k, .18 * k, .2 * k, c); const q = ko(x, .18 * k, z, .2 * k, .16 * k, kr); q.rotation.y = .78; if (ok) ku(x, .06 * k, z + .1 * k, .07 * k, .07 * k, .02, 0, GOR_('#ffd27d')) }, chel = (x, z, c, k = 1) => { const a = ko(x, 0, z, .055 * k, .17 * k, c), b = sh(x, .19 * k, z, .035 * k, '#f0cfae'); return [a, b] };
  const kr = (n, r, f) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832; f(Math.cos(a) * r, Math.sin(a) * r, i) } };
  const R = {
    'mertvye-dushi'() { pol('#8d8460'); dom(-.3, -.1, 1.3, '#8a7358', '#5b5046', 1); dom(.25, -.3, .9, '#96805f', '#5b5046'); dom(.1, .3, .8, '#8a7358', '#5b5046', 1); dom(-.1, -.45, .7, '#96805f', '#5b5046'); der(.5, .1, .9, '#6c7f4f'); const [a, b] = chel(.3, .25, '#3a4a6b', 1.1); zh.push(t => { a.position.x = b.position.x = .3 + Math.sin(t * .3) * .16 }) },
    'who-dances-first'() { pol('#5a4668'); const P = []; kr(9, .48, (x, y, i) => P.push(chel(x, y, ['#e0705a', '#e6b450', '#6fb0a8', '#a98bd0'][i % 4], 1.25))); const l = ['#ff9f6b', '#9fd3ff', '#ffd76b'].map((c, i) => og(Math.cos(i * 2.1) * .25, .75, Math.sin(i * 2.1) * .25, .5, c, .55)); zh.push(t => { P.forEach((p, i) => { const k = Math.max(0, Math.sin(t * 2.6 + i)) * (i < 2 + (t * .12 % 1) * 8 ? .06 : 0); p[0].position.y = .106 + k; p[1].position.y = .237 + k }); l.forEach((q, i) => q.material.opacity = .35 + .25 * Math.sin(t * 1.7 + i * 2)) }) },
    'one-being'() { pol('#7f9c55'); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .2 + (i % 4) * .15; sh(Math.cos(a) * r, .03, Math.sin(a) * r, .05 + (i % 3) * .02, i % 3 ? '#96b865' : '#e5d36a') } const b = sh(0, .09, 0, .1, '#e08a55'), h = sh(.09, .15, 0, .06, '#e9a273'); zh.push(t => { const a = t * .35, x = Math.cos(a) * .36, y = Math.sin(a * 1.3) * .36, k = Math.abs(Math.sin(t * 3)) * .05; b.position.set(x, .09 + k, y); h.position.set(x - Math.sin(a) * .1, .16 + k, y + Math.cos(a * 1.3) * .1) }) },
    'one-tree'() { const p = new T.Group(); g.add(p); const q = ob(SHAR, Mk('#86a866'), 0, 0, 0); q.scale.setScalar(.34); p.add(q); const s1 = ob(SHAR, sneg, 0, -.05, 0); s1.scale.setScalar(.325); p.add(s1); const st = ob(TRU, Mk('#6b4f38'), 0, .43, 0); st.scale.set(.03, .22, .03); const kn = ob(SHAR, Mk('#e0924a'), 0, .6, 0); kn.scale.setScalar(.16); p.add(st, kn); for (const a of [.7, 1.2]) { const o = ob(SHAR, Mk(a > 1 ? '#f3e2c4' : '#c96a4c'), Math.sin(a) * .38, Math.cos(a) * .38, .05); o.scale.setScalar(.05); p.add(o) } p.position.y = .42; zh.push(t => { p.rotation.z = Math.sin(t * .25) * .35; p.rotation.y = t * .2 }) },
    'a-boy-of-about-eight-leaves'() { pol('#3a4058'); ku(-.25, 0, -.15, .5, .14, .3, '#6a5442'); ku(-.25, .14, -.12, .46, .05, .28, '#8a3f3a'); ku(.32, 0, -.25, .2, .3, .2, '#55493c'); const [a, b] = chel(.1, .2, '#a33a34', 1.5); const l = tr(.3, 0, .22, .05, .12, 0, GOR_('#ffd27d')), q = og(.3, .12, .22, 1.1, '#ffb45c', .75); zh.push(t => { const x = .25 + Math.sin(t * .4) * .2; l.position.x = q.position.x = x; q.material.opacity = .65 + .12 * Math.sin(t * 5); a.position.x = b.position.x = x - .2 }) },
    'pack-a-suitcase-for-a-seaside'() { pol('#cdb98a'); ku(0, 0, .05, .7, .16, .46, '#9a5b3c'); const k = ku(0, .14, -.24, .7, .46, .05, '#b06b47'); k.rotation.x = -.35; for (const [x, y, c] of [[-.22, -.02, '#e7e0cf'], [0, .05, '#5f93a8'], [.22, 0, '#d9664f'], [-.1, .16, '#e6c35c'], [.16, .18, '#7fa37a']]) ku(x, .15, y, .19, .07, .13, c); sh(.5, .05, .42, .07, '#f0ead9') },
    'a-wall-of-fog-slowly-rolls'() { pol('#7ea05a'); const O = []; for (let i = 0; i < 7; i++) { const x = .05 + (i % 3) * .17, y = -.28 + Math.floor(i / 2.4) * .2; O.push([sh(x, .08, y, .07, '#f5f1e6'), sh(x + .07, .1, y, .032, '#3c3a38')]) } ku(.56, 0, .1, .18, .18, .2, '#a5573f'); ko(.56, .18, .1, .16, .12, '#6e3a2c'); const f = [0, 1, 2, 3].map(i => og(-.55, .18 + (i % 2) * .12, -.4 + i * .27, .75, '#c6d2dc', .6)); zh.push(t => { f.forEach((q, i) => q.position.x = -.5 + Math.sin(t * .22 + i * .5) * .14); O.forEach(([a, b], i) => { const k = Math.sin(t * .7 + i) * .03; a.position.z += (k - (a.userData.k || 0)); b.position.z += (k - (a.userData.k || 0)); a.userData.k = k }) }) },
    'antiutopiya-o-nedalekom'() { pol('#7b7f86'); [[-.4, -.3, .5], [-.12, -.42, .62], [.2, -.34, .42], [.44, -.08, .55], [-.46, .08, .36], [.3, .3, .3]].forEach(([x, y, h], i) => { ku(x, 0, y, .2, h, .2, i % 2 ? '#9aa3ab' : '#838c95'); if (i === 2) ku(x, h * .5, y + .1, .06, .07, .02, 0, GOR_('#ffd27d')) }); chel(-.05, .2, '#c9604a', 1.4) },
    'lower-a-small-diving-bell-into'() { pol('#27485a'); [[-.35, -.25, .4], [.3, -.35, .55], [-.15, -.45, .3], [.45, .1, .28]].forEach(([x, y, h]) => ku(x, 0, y, .17, h, .17, '#3d6878')); const b = new T.Group(), q = ob(SHAR, Mk('#c2924a'), 0, 0, 0); q.scale.set(.14, .17, .14); const o = ob(SHAR, GOR_('#ffe2a0'), 0, 0, .1); o.scale.setScalar(.06); const c = ob(TRU, Mk('#2b2b2b'), 0, .5, 0); c.scale.set(.008, .8, .008); b.add(q, o, c); g.add(b); const v = tr(0, 0, 0, .78, .84, 0, KEY.voda ||= new T.MeshLambertMaterial({ color: '#4d93ad', transparent: true, opacity: .28, depthWrite: false })); zh.push(t => b.position.y = .42 + Math.sin(t * .35) * .2) },
    'new2'() { pol('#31394f'); const C_ = ['#e0705a', '#e6c35c', '#6fb0a8', '#a98bd0', '#f0ead9'], P = []; for (let i = 0; i < 22; i++) P.push([sh(0, 0, 0, .03 + (i % 3) * .012, C_[i % 5]), i * 1.7, .12 + (i % 7) * .075, .12 + (i % 5) * .13]); zh.push(t => P.forEach(([o, f, r, y], i) => o.position.set(Math.cos(t * (.2 + i * .012) + f) * r, y + Math.sin(t * .5 + f) * .05, Math.sin(t * (.2 + i * .012) + f) * r))) },
    'you-are-the-monster-under-a'() { pol('#3b3550'); for (const [x, y] of [[-.34, -.24], [.34, -.24], [-.34, .2], [.34, .2]]) ku(x, 0, y, .05, .26, .05, '#6a5442'); ku(0, .24, 0, .76, .07, .5, '#7a6049'); ku(.06, .31, .02, .6, .07, .46, '#5f7fb0'); ku(-.3, .31, 0, .14, .07, .3, '#f0ead9'); sh(-.26, .42, 0, .07, '#f0cfae'); const e = [-.07, .07].map(x => sh(x, .12, .1, .035, 0, GOR_('#d8ff8a'))); zh.push(t => e.forEach(o => o.scale.y = .035 * (Math.sin(t * .9) > .96 ? .1 : 1))) },
    'kuryatnik'() { pol('#a3935f'); ku(-.42, 0, -.3, .3, .26, .24, '#9a6a45'); const q = ko(-.42, .26, -.3, .26, .18, '#6e3a2c'); q.rotation.y = .78; const K_ = []; for (let i = 0; i < 7; i++) { const a = i * 1.9, r = .14 + (i % 3) * .15, h = new T.Group(), b = ob(SHAR, Mk(i % 3 ? '#f5efe0' : '#c98a55'), 0, .07, 0); b.scale.set(.06, .055, .075); const c = ob(SHAR, Mk(i % 3 ? '#f5efe0' : '#c98a55'), 0, .13, .06); c.scale.setScalar(.032); const d = ob(SHAR, Mk('#d9482b'), 0, .165, .06); d.scale.setScalar(.016); h.add(b, c, d); h.position.set(Math.cos(a) * r + .1, 0, Math.sin(a) * r + .1); h.rotation.y = a; g.add(h); K_.push(h) } zh.push(t => K_.forEach((h, i) => h.rotation.x = Math.max(0, Math.sin(t * 2 + i * 1.3)) ** 6 * .6)) },
    'new'() { pol('#6f7a5c'); kr(14, .5, (x, y, i) => chel(x, y, ['#8a5a44', '#56707a', '#a58a4a', '#6a5470'][i % 4], 1)); const v = new T.Group(), b = ob(SHAR, Mk('#4a4744'), 0, .1, 0); b.scale.set(.07, .07, .14); const h = ob(SHAR, Mk('#4a4744'), 0, .17, .14); h.scale.setScalar(.055); v.add(b, h); g.add(v); zh.push(t => v.scale.setScalar(1 + .9 * (.5 + .5 * Math.sin(t * .4)))) },
    'exploration'() { pol('#39465a'); const P = [[-.35, .1], [.1, -.35], [.38, .15], [-.05, .38]].map(([x, y]) => { tr(x, 0, y, .018, .3, '#6b4f38'); ku(x, .3, y, .08, .1, .08, 0, GOR_('#ffd27d')); return og(x, .35, y, .6, '#ffc46b', .6) }); [[-.1, .05], [.2, -.05]].forEach(([x, y]) => og(x, .2, y, .9, '#9fb2c6', .35)); zh.push(t => P.forEach((q, i) => q.material.opacity = .35 + .35 * Math.max(0, Math.sin(t * .8 + i * 1.6)))) },
    'random-entire-game-on-one-screen'() { pol('#8fb06a'); [[-.4, -.2], [.35, -.35], [.45, .25]].forEach(([x, y]) => der(x, y, .8)); const P = ['#e0705a', '#6fb0a8', '#e6c35c', '#a98bd0', '#f0ead9'].map((c, i) => sh(0, .06, 0, .06, c)); zh.push(t => P.forEach((o, i) => { o.position.x = Math.cos(t * .3 + i * 1.25) * (.18 + i * .06); o.position.z = Math.sin(t * .37 + i * 1.25) * (.18 + i * .06); o.position.y = .06 + Math.abs(Math.sin(t * 3 + i)) * .05 })) },
    'example-spin-the-bottle'() { pol('#8d5a48'); kr(4, .55, (x, y, i) => chel(x, y, ['#e0705a', '#e6b450', '#6fb0a8', '#a98bd0'][i], 1.6)); const b = new T.Group(), q = ob(TRU, Mk('#4f8a5c'), 0, 0, 0); q.scale.set(.075, .3, .075); const n = ob(TRU, Mk('#4f8a5c'), 0, .21, 0); n.scale.set(.028, .16, .028); b.add(q, n); b.position.y = .09; b.rotation.order = 'YXZ'; b.rotation.x = Math.PI / 2; g.add(b); zh.push(t => { const k = t % 7; b.rotation.y = k < 3 ? 14 * (1 - (1 - k / 3) ** 3) + Math.floor(t / 7) * 1.9 : 14 + Math.floor(t / 7) * 1.9 }) },
    'fitil'() { pol('#2f3346'); tr(0, 0, 0, .17, .07, '#a07a3c'); tr(0, .07, 0, .12, .14, '#c2924a'); tr(0, .21, 0, .07, .04, '#a07a3c'); const f = ko(0, .25, 0, .045, .2, 0); f.material = GOR_('#ffdf95'); const q = og(0, .36, 0, 1.5, '#ffb04f', .8); [-.06, .06].forEach(x => sh(.5 + x, .12, -.35, .02, 0, GOR_('#ff7a5a'))); zh.push(t => { const k = .75 + .25 * Math.sin(t * .6); f.scale.y = .2 * k + .02 * Math.sin(t * 9); q.scale.setScalar(1.5 * k); q.material.opacity = .75 * k }) },
    'progon-delay-the-inevitable'() { pol('#8a8f78'); const v = ku(0, 0, -.34, 1.1, .5, .34, '#4d8fb0'); ku(0, 0, -.12, 1.25, .58, .1, '#a9a49a'); [[-.3, .2], [.1, .36], [.34, .14]].forEach(([x, y]) => { const c = ku(x, y, -.065, .1, .02, .02, '#4d8fb0'); c.rotation.z = x * 3 }); const k = [0, 1, 2, 3].map(i => sh(.1, .2, 0, .022, '#8fc6dd')); dom(-.2, .32, .8, '#c9a878', '#7a4534', 1); dom(.22, .36, .7, '#b98d62', '#6e3a2c', 1); zh.push(t => k.forEach((o, i) => { const u = (t * .7 + i * .25) % 1; o.position.set(.1, .37 - u * u * .36, -.04 + u * .14) })) },
    'svidetel'() { pol('#93a06a'); [[-.35, -.2], [.1, -.4], [.42, -.1], [-.1, .1], [.25, .32]].forEach(([x, y], i) => dom(x, y, .85, '#efe6d2', '#b39a55', i === 3)); der(-.5, .2, .8); chel(-.2, .4, '#3f4a66', 1.1) },
    'foton'() { pol('#2a3040'); for (const [x, y] of [[-.18, -.14], [.18, -.14], [-.18, .18], [.18, .18]]) ku(x, 0, y, .045, .38, .045, '#8a6a4a'); ku(0, .38, .02, .44, .04, .4, '#9a7650'); ku(0, .42, -.16, .44, .4, .04, '#9a7650'); ko(0, 0, .04, .07, .2, '#b2382f'); const q = og(0, .23, .05, .55, '#fff0c8', .9); sh(0, .23, .05, .045, 0, GOR_('#fff3d4')); const d = []; for (let i = 0; i < 16; i++) d.push([ku(0, 0, 0, .006, .09, .006, '#a9c0d6'), i * .37]); zh.push(t => d.forEach(([o, f], i) => o.position.set(Math.cos(i * 2.4) * (.3 + i % 4 * .1), .85 - (t * .9 + f) % .85, Math.sin(i * 2.4) * (.3 + i % 4 * .1)))) },
    'dvoe-v-doline'() { pol('#7f9c55'); [[-.5, 0], [.5, -.1], [0, -.5]].forEach(([x, y]) => sh(x, -.05, y, .22, '#6d8a4a')); const a = chel(0, 0, '#c9604a', 1.3), b = chel(0, 0, '#4f6b92', 1.3); zh.push(t => { for (const [p, f, r] of [[a, 0, .34], [b, 2.6, .28]]) for (const o of p) { o.position.x = Math.cos(t * .21 + f) * r; o.position.z = Math.sin(t * .16 + f * 1.4) * r } }) },
    'zhivite-kak-hotite'() { pol('#dfe5ea'); [[-.3, -.25], [.15, -.38], [.42, .05]].forEach(([x, y], i) => dom(x, y, 1.05, '#8a6a4a', '#eef3f8', i === 1)); kr(7, .2, (x, y, i) => chel(x - .1, y + .28, ['#7a4534', '#56606e', '#8a7a4a'][i % 3], 1)) },
    'bezumnyj-pravitel'() { pol('#7c3f4a'); tr(0, 0, -.1, .3, .1, '#a9a49a'); ku(0, .1, -.16, .28, .5, .06, '#c2a04a'); ku(0, .1, -.04, .28, .14, .2, '#8d3f4d'); const [a, b] = chel(0, 0, '#5a3f8a', 1.5); a.position.y += .22; b.position.y += .22; const k = ko(0, .54, 0, .05, .08, '#f0c94a'); zh.push(t => k.rotation.z = Math.sin(t * 2) * .2) },
  };
  const zam = (c, n, f) => { pol('#7d8464'); ku(0, 0, -.3, .7, .3, .1, '#8f8a82'); for (const x of [-.38, .38]) { tr(x, 0, -.3, .1, .46, '#8f8a82'); ko(x, .46, -.3, .13, .2, c) } for (let i = 0; i < n; i++) chel(-.35 + (i % 4) * .22, .05 + Math.floor(i / 4) * .2, i % 2 ? c : f, 1) };
  for (const [k, a] of Object.entries({ 'from-warcraft': ['#3f6fb0', 7, '#b0483f'], 'from-warcraft-2': ['#b0483f', 6, '#c2a04a'], 'from-world-war-i-dannigana': ['#6f7454', 8, '#8a7a5a'], 'from-caesar-3': ['#c2724a', 5, '#f0ead9'], 'example-dungeons-dragons': ['#5f4a7a', 4, '#c2a04a'] })) R[k] = () => zam(...a);
  const ko_ = (c, l) => { pol(c); ku(0, 0, -.4, 1, .55, .05, c); ku(-.4, 0, .05, .05, .5, .8, c); ku(.15, 0, -.1, .34, .16, .22, '#7a6049'); chel(-.1, .25, '#56707a', 1.5); chel(.38, .2, '#a55a4a', 1.5); og(.15, .42, -.1, .9, l, .55) }; R['from-ladykiller-in-a-bind'] = () => ko_('#6a4a60', '#ff9fb0'); R['from-leisure-suit-larry'] = () => ko_('#4a4a72', '#9fd3ff'); R['deconstruction-beholder'] = () => ko_('#4d5347', '#ffd27d'); R['example-half-life'] = () => ko_('#4a5560', '#a0ffb4'); R['primer-papers-please'] = () => ko_('#57564c', '#ffe0a0');
  if (!R[id]) return null; R[id](); g.userData.zh = zh; return g;
}


function laba(R, I) {
  const st = new T.SphereGeometry(1, 20, 12, 0, 6.2832, 0, Math.PI / 2), ste = new T.MeshPhongMaterial({ color: '#cfe3ec', transparent: true, opacity: .17, shininess: 120, specular: '#ffffff', depthWrite: false, side: T.DoubleSide }), zag = new T.TextureLoader(), krugl = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 20, 64, 64, 63); r.addColorStop(0, '#fff'); r.addColorStop(.6, '#dcdcdc'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c) })();
  const P = [...R].sort((a, b) => zer(a.id) - zer(b.id));
  P.forEach((r, i) => {
    const u = i * 2.39996 + .6, q = 4.9 + 3.05 * Math.sqrt(i + .5), x = LAB[0] + Math.cos(u) * q, z = LAB[1] + Math.sin(u) * q, y = zemlya(x, z), s = 1.08 + zer(r.id + 'r') * .34, d = r.d, zh = clamp(1 - d / 110, .22, 1), g = new T.Group(), c = new T.Color().setHSL(.07 + zer(r.id + 'c') * .1, .75, .62);
    g.add(ob(new T.CylinderGeometry(s * .96, s * 1.16, 1.3, 9), kamen, 0, .18, 0), ob(new T.CylinderGeometry(s * 1.02, s * 1.02, .07, 24), M('#6a5f4c'), 0, .84, 0)); const ku = ob(st, ste, 0, .87, 0); ku.scale.set(s, s * 1.12, s); ku.renderOrder = 2; g.add(ku);
    
    const pov = new T.Group(), mk = mirok(r.id); if (mk) { mk.scale.setScalar(s * 1.1); mk.position.y = .93; mk.rotation.y = Math.atan2(LAB[0] - x, LAB[1] - z) + (zer(r.id + 'p') - .5) * .8 + Math.PI; g.add(mk) } else {
    const km = new T.MeshBasicMaterial({ alphaMap: krugl, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, toneMapped: false }), kd = ob(new T.CircleGeometry(s * .78, 32), km, 0, .87 + s * .6, 0); kd.renderOrder = 1; pov.add(kd); g.add(pov);
    zag.load(K + r.id + '.jpg', t => { t.colorSpace = T.SRGBColorSpace; t.repeat.set(.6, 1); t.offset.set(.2, 0); const c = document.createElement('canvas'); c.width = c.height = 8; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(t.image, 0, 0, 8, 8); const d = q.getImageData(0, 0, 8, 8).data; let l = 0; for (let i = 0; i < 256; i += 4) l += d[i] + d[i + 1] + d[i + 2]; l /= 64 * 765; km.map = t; if (l < .3) { km.blending = T.AdditiveBlending; km.color.setScalar(2.1 - l * 2) } else km.color.setScalar(.92); km.opacity = l < .3 ? 1 : .94; km.needsUpdate = true }, undefined, () => { });
    }
    const se = svet(0, .87 + s * .4, 0, s * (2.3 + zh * 2.4), '#' + c.getHexString(), .2 + zh * .5); g.add(se);
    const sh = clamp((d - 20) / 90, 0, 1); if (sh > .05) { const k = ob(new T.SphereGeometry(1, 16, 8, 0, 6.2832, 0, .24 + sh * .42), sneg, 0, .88, 0); k.scale.set(s * 1.025, s * 1.15, s * 1.025); g.add(k); const v = ob(new T.TorusGeometry(s * 1.05, .05 + sh * .07, 6, 20), sneg, 0, .82, 0); v.rotation.x = Math.PI / 2; g.add(v) }
    g.position.set(x, y, z); sc.add(g); const f = zer(r.id) * 9;
    zhiv.push(t => { const dx = kam.position.x - x, dz = kam.position.z - z; pov.rotation.y = Math.atan2(dx, dz); const l = Math.hypot(dx, dz); if (mk) { mk.visible = l < 46; if (l < 22) for (const q of mk.userData.zh) q(t + f) } se.material.opacity = (.2 + zh * .5) * (.9 + .1 * Math.sin(t * 1.1 + f)) * gl(1.6, 7, l) + (.07 + zh * .1) * (1 - gl(1.6, 7, l)) });
    vesh(g, { r: 1.9, ...r });
  });
  sc.add(svet(LAB[0], 4.5, LAB[1], 46, '#ffb45f', .34 * (1 - den * .8)));
  const L = new T.PointLight('#ffb866', 50, 34, 1.5); L.position.set(LAB[0], 7, LAB[1]); sc.add(L);
  
  const m = new T.Group(), my = zemlya(LAB[0], LAB[1]); m.add(ob(new T.BoxGeometry(2.5, .12, 1.15), dosk, 0, .95, 0)); for (const [a, b] of [[-1.1, -.45], [1.1, -.45], [-1.1, .45], [1.1, .45]]) m.add(ob(new T.BoxGeometry(.11, .95, .11), derevo, a, .47, b));
  m.add(ob(new T.BoxGeometry(1.15, .78, .74), M('#56707a'), -.25, 1.4, -.05), ob(new T.BoxGeometry(.8, .42, .04), ognen, -.25, 1.46, .34), ob(new T.BoxGeometry(.72, .03, .5), M('#f4ead0'), -.25, 1.83, -.05)); const ry = new T.Group(); ry.add(ob(new T.CylinderGeometry(.03, .03, .62, 6), M('#c9c4b8'), 0, .3, 0), ob(new T.SphereGeometry(.085, 10, 8), M('#d9482b'), 0, .62, 0)); ry.position.set(.5, 1.38, .1); ry.rotation.z = -.5; m.add(ry, svet(-.25, 1.46, .5, 2.2)); const bu = ob(new T.BoxGeometry(.34, .015, .44), M('#f4ead0'), .9, 1.02, .1); bu.rotation.y = .3; m.add(bu); m.position.set(LAB[0], my, LAB[1]); m.rotation.y = -.9; sc.add(m); zhiv.push(t => ry.rotation.z = -.5 + Math.sin(t * .7) * .04);
  if (I) vesh(m, { r: 1.9, ...I });
}


function gora(S) {
  const y = zemlya(GORA[0], GORA[1]), g = new T.Group(); for (const s of [-1, 1]) { const o = ob(new T.BoxGeometry(1.5, 3, .36), M('#8d8a86'), s * .84, 1.4, 0); o.rotation.z = -s * .03; g.add(o); const c = new T.CylinderGeometry(.75, .75, .36, 12, 1, false, 0, Math.PI); c.rotateX(Math.PI / 2); c.rotateZ(Math.PI / 2); g.add(ob(c, M('#8d8a86'), s * .84, 2.9, 0)) }
  g.add(svet(0, 2.2, .6, 9, '#ffe0a0', .5)); g.position.set(GORA[0], y, GORA[1] - 2); sc.add(g); const L = new T.PointLight('#ffdf9c', 30, 26, 1.6); L.position.set(GORA[0], y + 3.4, GORA[1] + 1); sc.add(L);
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + ran() * .05, r = 84, x = GORA[0] + Math.cos(a) * r, z = GORA[1] + Math.sin(a) * r, h = zemlya(x, z); if (h > .5) { const o = ob(new T.DodecahedronGeometry(.34 + ran() * .2, 0), M('#e9e4d6'), x, h + .12, z); o.rotation.set(ran() * 3, ran() * 3, 0); sc.add(o) } }
  if (GOST) { const x = 25.5, z = -180.5, k = ob(new T.DodecahedronGeometry(.95, 0), M('#e9e4d6'), x + 2.4, zemlya(x + 2.4, z) + .5, z); sc.add(k, svet(x + 2.4, zemlya(x + 2.4, z) + 1.5, z, 3, '#ffe0a0', .5)); vesh(k, { r: 1.6, ...S }) }
}


function nahodka(x) {
  if (!x) return; const px = 7.5, pz = -9.5, y = zemlya(px, pz), g = new T.Group();
  if (x.korablik) { const l = ob(new T.CircleGeometry(1.25, 18).rotateX(-Math.PI / 2), new T.MeshPhongMaterial({ color: '#5f7f93', shininess: 90 }), 0, .16, 0); l.scale.z = .72; const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute([-.5, .2, 0, 0, 0, .15, 0, 0, -.15, .5, .2, 0, 0, 0, -.15, 0, 0, .15, -.5, .2, 0, 0, .1, .2, 0, 0, .15, .5, .2, 0, 0, 0, .15, 0, .1, .2, -.5, .2, 0, 0, 0, -.15, 0, .1, -.2, .5, .2, 0, 0, .1, -.2, 0, 0, -.15, -.2, .1, 0, .2, .1, 0, 0, .46, 0], 3)); b.computeVertexNormals(); const ko = new T.Mesh(b, new T.MeshLambertMaterial({ color: '#fbf7ea', side: T.DoubleSide, flatShading: true })); ko.position.y = .18; g.add(l, ko); zhiv.push(t => { ko.rotation.y = t * .16; ko.position.x = Math.sin(t * .3) * .3; ko.position.y = .18 + Math.sin(t * 1.2) * .012 }) }
  else { const h = ob(new T.SphereGeometry(.9, 10, 6, 0, 6.2832, 0, 1.3), sneg, 0, -.25, 0); h.scale.y = .62; const b = ob(new T.BoxGeometry(.6, .42, .05), M('#e7cf97'), .12, .36, .1); b.rotation.set(-.5, .4, .35); g.add(h, b) }
  g.add(svet(0, .5, 0, 2.3, '#ffd9a0', .35)); g.position.set(px, y, pz); sc.add(g); vesh(g, { r: 1.3, ...x });
}


const ya = { x: 2, z: 25, y: 0, a: -.1, b: .0, v: 0, shag: 0 }, kl = {}; let tro = null, shli = 0, karta = 0, kartC = 0, vnutri = false;
const mozhno = (x, z) => { if (naPirse(x, z)) return true; const h = zemlya(x, z); if (h < .42) return false; if (GOST && Math.hypot(x - GORA[0], z - GORA[1]) < 85) return false; for (const o of VESHI) { if (Math.hypot(o.position.x - x, o.position.z - z) < o.userData.v.r * .78 && o.position.y > .3) return false } const a = Math.floor(x / 6), b = Math.floor(z / 6); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const d of LES[(a + i) + ',' + (b + j)] || []) if (Math.hypot(d[0] - x, d[1] - z) < d[2]) return false; return true };
addEventListener('keydown', e => { if (vnutri) { if (e.key === 'Escape') nazad(); return } kl[e.code] = 1; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.code === 'Escape') zakryt(); if (e.code === 'KeyM') karta = karta ? 0 : 1; if (e.code === 'Enter' && blizh && !$('listok').classList.contains('est')) { pokazat(blizh); e.preventDefault() } });
addEventListener('keyup', e => kl[e.code] = 0); addEventListener('blur', () => { for (const k in kl) kl[k] = 0 });
const luch = new T.Raycaster(), mys = new T.Vector2(); let tyan = null, blizh = null;
const podMys = e => { mys.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); luch.setFromCamera(mys, kam); luch.far = 60; const r = luch.intersectObjects(VESHI, true).filter(i => i.object.type !== 'Sprite'); let o = r[0]?.object; while (o && !o.userData.v) o = o.parent; return o?.userData.v || null };
$('mir').addEventListener('pointerdown', e => { zvukVkl(); tyan = { x: e.clientX, y: e.clientY, a: ya.a, b: ya.b, d: 0 }; $('mir').setPointerCapture(e.pointerId); $('mir').focus() });
$('mir').addEventListener('pointermove', e => { if (tyan) { const dx = e.clientX - tyan.x, dy = e.clientY - tyan.y; tyan.d = Math.max(tyan.d, Math.hypot(dx, dy)); if (tyan.d > 4 && !karta) { ya.a = tyan.a + dx * .0042; ya.b = clamp(tyan.b + dy * .0034, -1.1, 1); $('mir').className = 'tyanu' } } else $('mir').className = podMys(e) ? 'vesh' : '' });
$('mir').addEventListener('pointercancel', () => { tyan = null; $('mir').className = '' });
$('mir').addEventListener('contextmenu', e => e.preventDefault());
$('mir').addEventListener('pointerup', e => { const t = tyan; tyan = null; $('mir').className = ''; if (!t || t.d > 4) return; if (karta) { luch.setFromCamera(mys.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), kam); const o = luch.ray, k = -(o.origin.y - 1.5) / o.direction.y, x = o.origin.x + o.direction.x * k, z = o.origin.z + o.direction.z * k; for (let r = 0; r < 14; r += .7) for (let a = 0; a < 6.28; a += .5) if (mozhno(x + Math.cos(a) * r, z + Math.sin(a) * r)) { ya.x = x + Math.cos(a) * r; ya.z = z + Math.sin(a) * r; karta = 0; return } return } const v = podMys(e); if (v) { pokazat(v); cel0 = null } else { if ($('listok').classList.contains('est')) { zakryt(); return } const q = zemlyaPod(e); if (q) cel0 = { ...q, t: 0 } } });
let cel0 = null, derzh = 0; const zemlyaPod = e => { luch.setFromCamera(mys.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), kam); const o = luch.ray.origin, d = luch.ray.direction; for (let r = 1; r < 90; r += .5) { const x = o.x + d.x * r, z = o.z + d.z * r; if (o.y + d.y * r < vys(x, z) + .05) return { x, z } } const r = 24; return { x: o.x + d.x * r, z: o.z + d.z * r } };


const el = (t, c, s) => { const n = document.createElement(t); if (c) n.className = c; if (s !== undefined) n.textContent = s; return n };
function pokazat(v) { const l = $('listok'); l.replaceChildren(); const z = el('button', 'zakr', '×'); z.ariaLabel = W('Закрыть', 'Close'); z.onclick = zakryt; l.append(z, el('h2', '', v.t)); if (v.pod) l.append(el('p', '', v.pod)); if (v.srok) l.append(el('p', 'srok', v.srok)); if (v.txt) l.append(el('p', '', v.txt)); if (v.dop) l.append(el('p', 'srok', v.dop)); const k = el('div', 'knop'); if (v.igra) { const b = el('button', '', v.kn); b.onclick = () => voyti(v.igra); k.append(b) } else if (v.url) { const a = el('a', '', v.kn + ' ↗'); a.href = v.url; a.target = '_blank'; a.rel = 'noopener'; k.append(a) } if (k.children.length) l.append(k); l.classList.add('est'); zvon(v) }
const zakryt = () => $('listok').classList.remove('est');
function voyti(u) { zakryt(); $('temno').style.opacity = 1; setTimeout(() => { $('okno').src = /^(https?:|\/)/.test(u) ? u : '/' + u; $('vnutri').classList.add('est'); vnutri = true; tish(0); $('temno').style.opacity = 0 }, 700) }
function nazad() { $('temno').style.opacity = 1; setTimeout(() => { $('okno').src = 'about:blank'; $('vnutri').classList.remove('est'); vnutri = false; tish(1); $('temno').style.opacity = 0; $('mir').focus() }, 500) } $('nazad').onclick = nazad;


let au = null, gr = null, zvOn = localStorage.getItem('mir2-zvuk') !== '0', vet, vod;
function zvukVkl() { if (au || !zvOn) return; au = new AudioContext(); gr = au.createGain(); gr.gain.value = 0; gr.gain.linearRampToValueAtTime(.55, au.currentTime + 3); gr.connect(au.destination); const b = au.createBuffer(1, au.sampleRate * 4, au.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .09; d[i] = l } const sh = (f, q) => { const s = au.createBufferSource(); s.buffer = b; s.loop = true; const fi = au.createBiquadFilter(); fi.type = 'bandpass'; fi.frequency.value = f; fi.Q.value = q; const g = au.createGain(); g.gain.value = 0; s.connect(fi).connect(g).connect(gr); s.start(0, Math.random() * 3); return { fi, g } }; vet = sh(330, .7); vod = sh(620, .5); stek() }
const tish = k => gr && gr.gain.linearRampToValueAtTime(k * .55, au.currentTime + .8);
function nota(f, g, d = 2.6) { const o = au.createOscillator(), o2 = au.createOscillator(), a = au.createGain(), t = au.currentTime; o.frequency.value = f; o2.frequency.value = f * 2.76; const a2 = au.createGain(); a2.gain.value = .22; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); o2.connect(a2).connect(a); a.connect(gr); o.start(); o2.start(); o.stop(t + d); o2.stop(t + d) }
const LAD = [523.25, 587.33, 698.46, 783.99, 880, 1046.5];
function stek() { if (au && !vnutri && au.state === 'running') { const k = gl(40, 8, Math.hypot(ya.x - LAB[0], ya.z - LAB[1])); if (k > .03) nota(LAD[Math.floor(Math.random() * 6)], .05 * k) } setTimeout(stek, 900 + Math.random() * 2600) }
const zvon = v => au && zvOn && nota(LAD[Math.floor(zer(v.t) * 6)] / 2, .09, 1.6);
$('zvuk').style.opacity = zvOn ? 1 : .45; $('zvuk').onclick = () => { zvOn = !zvOn; localStorage.setItem('mir2-zvuk', zvOn ? 1 : 0); $('zvuk').style.opacity = zvOn ? 1 : .45; if (zvOn) { zvukVkl(); au?.resume(); tish(1) } else au?.suspend(); $('mir').focus() };
document.addEventListener('visibilitychange', () => au && (document.hidden ? au.suspend() : zvOn && au.resume()));


function razmer() { rend.setSize(innerWidth, innerHeight, false); kam.aspect = innerWidth / innerHeight; kam.fov = innerWidth < innerHeight ? 74 : 62; kam.updateProjectionMatrix() } addEventListener('resize', razmer); razmer();
let pr = performance.now(), vsego = 0, kadrov = 0;
function shag(dt, t) {
  const f = (kl.ArrowUp || kl.KeyW ? 1 : 0) - (kl.ArrowDown || kl.KeyS ? 1 : 0), pov = (kl.ArrowLeft ? 1 : 0) - (kl.ArrowRight ? 1 : 0), bok = (kl.KeyD ? 1 : 0) - (kl.KeyA ? 1 : 0); ya.a += pov * dt * 1.5;
  if (f || bok) cel0 = null; if (tyan && tyan.d < 8 && !karta && performance.now() - (tyan.n ||= performance.now()) > 320) { tyan.d = 5; derzh = 1 } if (!tyan) derzh = 0;
  let sam = 0; if (derzh) { ya.nx = -Math.sin(ya.a); ya.nz = -Math.cos(ya.a); sam = 1 } else if (cel0) { const dx = cel0.x - ya.x, dz = cel0.z - ya.z, l = Math.hypot(dx, dz); cel0.t += dt; if (l < .7 || cel0.t > 26 || cel0.st > .6) cel0 = null; else { ya.nx = dx / l; ya.nz = dz / l; sam = 1 } }
  if (sam && !karta) { shli += dt; if (shli > 2.5) $('shag').style.opacity = 0 }
  const cel = (f || bok || sam) && !karta ? (kl.ShiftLeft || kl.ShiftRight ? 7.2 : 3.7) : 0; ya.v += (cel - ya.v) * Math.min(1, dt * 6);
  if (f || bok) { ya.nx = -Math.sin(ya.a) * f + Math.cos(ya.a) * bok; ya.nz = -Math.cos(ya.a) * f - Math.sin(ya.a) * bok; const n = Math.hypot(ya.nx, ya.nz); ya.nx /= n; ya.nz /= n; shli += dt; if (shli > 2.5) $('shag').style.opacity = 0; if ($('listok').classList.contains('est') && ya.v > 2) zakryt() }
  if (ya.v > .02 && !karta) { const s = ya.v * dt, sk = vys(ya.x + ya.nx, ya.z + ya.nz) - vys(ya.x, ya.z), q = s * clamp(1.05 - Math.max(0, sk) * .42, .5, 1), x = ya.x + ya.nx * q, z = ya.z + ya.nz * q; if (mozhno(x, z)) { ya.x = x; ya.z = z } else if (mozhno(x, ya.z)) ya.x = x; else if (mozhno(ya.x, z)) ya.z = z; else if (cel0) cel0.st = (cel0.st || 0) + dt; ya.shag += q }
  const y = vys(ya.x, ya.z) + 1.66; ya.y += (y - ya.y) * Math.min(1, dt * 9); kartC += (karta - kartC) * Math.min(1, dt * 2.6);
  const k = gl(0, 1, kartC); kam.position.set(ya.x + (8 - ya.x) * k, ya.y + Math.sin(ya.shag * 1.75) * .035 * Math.min(1, ya.v) + (168 - ya.y) * k, ya.z + (-52 - ya.z) * k); kam.rotation.set(ya.b + (-1.5 - ya.b) * k, ya.a * (1 - k), 0, 'YXZ'); sc.fog.density = .0062 * (1 - k * .72);
  blizh = null; let bd = 4.5; for (const o of VESHI) { const d = Math.hypot(o.position.x - ya.x, o.position.z - ya.z); if (d < bd) { bd = d; blizh = o.userData.v } }
  if (vet) { const h = gl(20, 50, ya.y); vet.g.gain.value = .5 + h * 1.5 + Math.sin(t * .23) * .18; vet.fi.frequency.value = 300 + h * 260 + Math.sin(t * .31) * 70; vod.g.gain.value = 1.5 * gl(46, 6, Math.hypot(ya.x + 52, ya.z - 8)) * (.75 + .25 * Math.sin(t * .7)) }
}
function kadr(n) { requestAnimationFrame(kadr); const dt = Math.min(.05, (n - pr) / 1000); pr = n; if (vnutri || document.hidden) return; const t = n / 1000; shag(dt, t); for (const f of zhiv) f(t, dt); rend.render(sc, kam); kadrov++; vsego += dt }
ya.y = vys(ya.x, ya.z) + 1.66;
await sobrat(); requestAnimationFrame(n => { pr = n; kadr(n) }); setTimeout(() => $('temno').style.opacity = 0, 250); $('mir').focus();
const pal = matchMedia('(pointer: coarse)').matches; $('shag').textContent = pal ? W('коснись земли — идти · веди пальцем — оглядеться', 'tap the ground to walk · drag to look around') : W('стрелки или щелчок — идти · потяни мышью — оглядеться', 'arrows or a click to walk · drag to look around'); $('nazad').textContent = W('← вернуться в Мир', '← back to the walk'); document.documentElement.lang = EN ? 'en' : 'ru'; $('mir').ariaLabel = W('Мир: стрелками идти, мышью смотреть', 'The walk: arrow keys move, drag to look');
window.MIR2 = { kam, ya, VESHI, kl, vys, zemlya, mozhno, pokazat, karta: v => karta = v, kps: () => kadrov / vsego, LAB, GORA, PRI, trop };
