import * as T from '/play/muzykanty/lib/three-0.186.1/three.module.js';
const $ = i => document.getElementById(i), Q = new URLSearchParams(location.search), GOST = document.documentElement.dataset.gost !== undefined || Q.has('gost'), EN = GOST && !(Q.get('lang') || navigator.language || '').startsWith('ru'), K = document.documentElement.dataset.kadry || 'kadry/';
const W = (r, e) => EN ? e : r, PAL = matchMedia('(pointer: coarse)').matches, pam = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };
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
const naPirse = (x, z) => x < PIR.x0 + 2.6 && x > PIR.x1 && Math.abs(z - PIR.z) < PIR.w;
const vys = (x, z) => naPirse(x, z) ? Math.max(PIR.y, zemlya(x, z)) : zemlya(x, z);
const TROPY = [[[6, 40], [2, 22], [-6, 12], [-22, 9], [-44, 8]], [[-6, 12], [6, 2], [20, -10], [32, -22]], [[6, 2], [9, -24], [14, -46], [22, -90], [15, -140], [25, -200], [26, -250]]];
function trop(x, z, n) { let m = 99; for (const t of n === undefined ? TROPY : [TROPY[n]]) for (let i = 1; i < t.length; i++) { const [ax, az] = t[i - 1], [bx, bz] = t[i], k = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1); m = Math.min(m, Math.hypot(x - ax - k * (bx - ax) + Math.sin(z * .3) * .5, z - az - k * (bz - az) + Math.sin(x * .3) * .5)) } return m }

const HM = (x, z) => { const fx = (x + 150) / 1.5, fz = (z + 360) / 1.5, ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, v = fz - iz, h = (a, b) => zemlya(-150 + (ix + a) * 1.5, -360 + (iz + b) * 1.5), a = h(0, 0), b = h(0, 1), c = h(1, 1), d = h(1, 0); return u + v < 1 ? a + (d - a) * u + (b - a) * v : c + (b - c) * (1 - u) + (d - c) * (1 - v) };
const DOR = new T.CatmullRomCurve3(TROPY[2].map(([x, z]) => new T.Vector3(x, 0, z))), UCH = (() => { for (let u = .3; u < 1; u += .003) { const p = DOR.getPointAt(u); if (Math.hypot(p.x - GORA[0], p.z - GORA[1]) < 88) return u } return 1 })();
const KAMNI = n => Array.from({ length: n }, (_, i) => { const u = .12 + (UCH - .12 - .11) * (n > 1 ? i / (n - 1) : 0), p = DOR.getPointAt(u), v = DOR.getTangentAt(u), b = i % 2 ? -1 : 1, x = p.x - v.z * b * 2.35, z = p.z + v.x * b * 2.35; return { x, z, a: Math.atan2(-v.x + v.z * b * .42, -v.z - v.x * b * .42) } });
let MDt = 1, LDt = 1; const golo = (x, z) => Math.max(gl(26, 9, Math.hypot(x - PRI[0], z - PRI[1])) * MDt, gl(30, 15, Math.hypot(x - LAB[0], z - LAB[1])) * LDt);


const chas = Q.has('chas') ? +Q.get('chas') : new Date().getHours() + new Date().getMinutes() / 60;
const den = gl(7.2, 9.5, chas) * (1 - gl(15.5, 17.6, chas)), zar = Math.max(gl(6, 7.6, chas) * (1 - gl(8, 9.6, chas)), gl(15.3, 16.8, chas) * (1 - gl(17.6, 19.4, chas)));
const C = h => new T.Color(h), mix = (a, b, k) => C(a).lerp(C(b), k);
const NEBO = mix('#101a33', '#7ea3c0', den).lerp(C('#39467a'), zar * .75), GOR = mix('#33456e', '#dbe4e6', den).lerp(C('#dca58c'), zar * .72);

const rend = (() => { try { return new T.WebGLRenderer({ canvas: $('mir'), antialias: true, powerPreference: 'high-performance' }) } catch (e) { const p = document.createElement('p'); p.className = 'bez3d'; p.textContent = W('Этот браузер не показывает объёмные страницы. Попробуй другой.', 'This browser cannot show 3D pages. Please try another one.'); $('temno').append(p); throw e } })(); let tochek = Math.min(devicePixelRatio, 1.5); rend.setPixelRatio(tochek); rend.toneMapping = T.ACESFilmicToneMapping; rend.toneMappingExposure = 1.12;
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


const cepi = d => d ? d.c.map(c => c.map(i => ({ en: d.p[i][1], t: EN ? d.p[i][4] || d.p[i][1] : d.p[i][0], gl: d.p[i][EN ? 3 : 2] }))) : [];
async function dannye() {
  if (GOST) {
    const d = await json('dannye.json?906dd6ce'); if (!d?.lab) throw Error('данные не пришли'); const t = o => o && (o[EN ? 'en' : 'ru'] ?? o.en ?? o), ob = x => ({ ...x, t: t(x.t), pod: t(x.pod), srok: t(x.srok), txt: t(x.txt), kn: t(x.kn), igra: t(x.igra) }), chuzhoj = y => y && y !== 'oba' && y !== (EN ? 'en' : 'ru');
    const nadpisi = x => chuzhoj(x.yazyk) ? x.yazyk === 'ru' ? ' The text inside is in Russian.' : ' Внутри надписи на английском.' : '', davno_ = n => n > 24 ? W('Мир не меняли ' + skl(n, 'день', 'дня', 'дней') + ', поэтому на нём лежит снег.', 'It has not been changed for ' + n + ' days, so there is snow on it.') : W('Последний раз его меняли ', 'Last changed ') + davno(n) + '.';
    const lodki = d.lodki.map(x => ({ ...ob(x), d: dney(x.data) ?? 90, gorit: true, srok: (x.net ? W('Ещё не вышло, страница уже открыта.', 'Not out yet, the page is open.') : x.data ? W('Вышло ', 'Out ') + davno(dney(x.data)) + '.' : '') + (chuzhoj(x.yazyk) ? W(' На английском.', ' In Russian.') : '') }));
    const miry = d.miry.map(x => { const n = dney(x.data); return { ...ob(x), mir: 1, d: n, kn: W('Войти в этот мир', 'Enter this world'), otvet: 1, vopros: t(x.vopros), istoriya: x.istoriya?.map(t), srok: (x.sam ? W('Здесь заданы только начало и правила, остальное выходит само. ', 'Only the start and the rules were set here. The rest happens by itself. ') : W('Это игра: цель и препятствия придуманы заранее. ', 'This is a game: its goal and obstacles were planned in advance. ')) + davno_(n) + nadpisi(x) } });
    return { lodki, parusa: [], yashchiki: d.yashchiki.map(ob), miry, lab: { opyty: d.lab.opyty, glavnyj: d.lab.glavnyj, cepochki: cepi(d.lab.cepochki), doska: d.lab.doska, yashchik: { ...ob(d.lab.yashchik), ssylki: d.lab.yashchik.ssylki.map(x => ({ ...x, t: t(x.t), igra: t(x.igra) })) } }, mashina: { ...ob(d.mashina), srok: nadpisi(d.mashina).trim() }, zabyto: d.zabyto && ob(d.zabyto), dzen: (d.dzen || []).map(ob), svyazi: (d.svyazi || []).map(x => ({ ...x, t: t(x.t) })), sinaj: ob(d.sinaj), MD: 0, LD: Math.min(dney(d.lab.rabotali), ...miry.map(x => x.d)) };
  }
}

async function sobrat() {
  const { lodki, parusa, yashchiki, miry, lab = {}, mashina, zabyto, dzen, svyazi = [], svoi = {}, sinaj, MD, LD } = await dannye();
  const teplo = n => clamp(1 - n / 24, 0, 1), KP = KAMNI(dzen.length); MDt = teplo(MD); LDt = teplo(LD);

  
  const gz = new T.PlaneGeometry(300, 420, 200, 280); gz.rotateX(-Math.PI / 2); gz.translate(0, 0, -150);
  const p = gz.attributes.position, cv = new Float32Array(p.count * 3), k = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = zemlya(x, z); p.setY(i, y);
    const a = gl(26, 9, Math.hypot(x - PRI[0], z - PRI[1])) * teplo(MD), b = gl(30, 15, Math.hypot(x - LAB[0], z - LAB[1])) * teplo(LD), n = shum(x * 3, z * 3) * .22;
    const tr = gl(1.7, .5, trop(x, z, 0)) * (.45 + .55 * teplo(MD)) + gl(1.6, .5, trop(x, z, 1)) * (.35 + .55 * teplo(LD)) + gl(1.3, .4, trop(x, z, 2)) * .22, g = Math.hypot(x - GORA[0], z - GORA[1]);
    k.set('#eef3f8').lerp(C('#dfe7f0'), .5 + n); k.lerp(C('#7d8a60').lerp(C('#5f7352'), .5 + n * 2), clamp(Math.max(a, b) * 1.15 + n * .7 * Math.max(a, b), 0, 1)); k.lerp(C('#b9ab98'), clamp(tr, 0, .9) * .35);
    if (g < 90) { const u = Math.abs(zemlya(x + 1, z) - y) + Math.abs(zemlya(x, z + 1) - y); k.lerp(C('#77747a'), gl(.75, 1.5, u) * .85) }
    if (y < .55) k.lerp(C('#8f8a80'), gl(.55, 0, y)); cv.set([k.r, k.g, k.b], i * 3);
  }
  gz.setAttribute('color', new T.BufferAttribute(cv, 3)); gz.computeVertexNormals(); sc.add(new T.Mesh(gz, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })));

  
  const Hm = HM;
  const tt = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const e = Math.min(x, 63 - x) / 32, a = Math.pow(clamp((e - .1 - .07 * Math.sin(y / 128 * 6.2832 * 3 + (x > 31 ? 2 : 0))) * 1.5, 0, 1), .8) * (.66 + Math.random() * .24); g.fillStyle = `rgba(${132 + Math.random() * 18},${120 + Math.random() * 16},${108 + Math.random() * 14},${a})`; g.fillRect(x, y, 1, 1) } const t = new T.CanvasTexture(c); t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t })();
  TROPY.forEach((t, n) => { const k = new T.CatmullRomCurve3(t.map(([x, z]) => new T.Vector3(x, 0, z))), L = k.getLength(), m = Math.ceil(L / .7), ps = [], uv = [], ix = [], cl = [], sh = [1.1, 1.05, .62][n]; for (let i = 0; i <= m; i++) { const q = k.getPointAt(i / m), v = k.getTangentAt(i / m); for (const s of [-1, 1]) { const x = q.x - v.z * s * sh, z = q.z + v.x * s * sh; ps.push(x, Hm(x, z) + .045, z); uv.push((s + 1) / 2, i * .7 / 3); cl.push(1, 1, 1, Math.min(gl(0, 3.4, i * .7), gl(0, 3.4, L - i * .7))) } if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 4)); g.setIndex(ix); g.computeVertexNormals(); const o = new T.Mesh(g, new T.MeshLambertMaterial({ map: tt, vertexColors: true, transparent: true, opacity: [.5 + .5 * teplo(MD), .5 + .5 * teplo(LD), .42][n], depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: T.DoubleSide })); o.renderOrder = 1; sc.add(o) });

  
  const vu = { t: { value: 0 }, a: { value: NEBO.clone().lerp(C('#1e3a4a'), .55) }, b: { value: GOR }, f: { value: sc.fog.color } };
  const voda = new T.Mesh(new T.PlaneGeometry(1400, 1400, 1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: vu, vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'uniform float t;uniform vec3 a,b,f;varying vec3 w;void main(){vec3 v=normalize(cameraPosition-w);float d=distance(cameraPosition,w);float n=sin(w.x*.9+t*.7+sin(w.z*.6))*sin(w.z*1.1-t*.5+sin(w.x*.4)*2.);float q=pow(1.-max(v.y,0.),3.);vec3 c=mix(a,b,clamp(q*.85+n*.06*exp(-d*.02),0.,1.));float s=smoothstep(.72,1.,sin(w.x*1.7+sin(w.z*.9+t*.4)*1.6)*sin(w.z*2.3-t*.6+sin(w.x*.7)))*exp(-d*.03)*.1;c+=s*b;c=mix(c,f,1.-exp(-pow(d*.0068,2.)));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' })); sc.add(voda); zhiv.push(t => vu.t.value = t);

  
  const yar = (l, sn) => { const pz = [], cl = [], P = (r, y, h, c) => { for (let i = 0; i < 7; i++) { const a = i / 7 * 6.2832, b = (i + 1) / 7 * 6.2832, k = .93 + .14 * ((i * 37) % 5) / 4; pz.push(Math.cos(a) * r * k, y, Math.sin(a) * r * k, 0, y + h, 0, Math.cos(b) * r * (.93 + .14 * (((i + 1) % 7 * 37) % 5) / 4), y, Math.sin(b) * r * (.93 + .14 * (((i + 1) % 7 * 37) % 5) / 4)); for (let q = 0; q < 3; q++) cl.push(c.r, c.g, c.b) } }; const ze = C('#47655a'), te = C('#3a564e'), be = C('#eef3f8'), st = C('#6a5140'); P(.16, 0, 1.2, st); for (const [r, y, h] of [[1.05, .55, 1.25], [.84, 1.2, 1.2], [.6, 1.9, 1.2]]) { P(r, y, h, te); P(r * .8, y + h * .2, h * .84, r > 1 ? ze : be); P(r * .5, y + h * .47, h * .6, be) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pz, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); g.computeVertexNormals(); return g };
  const N = 580, stv = new T.InstancedMesh(yar(), new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), N), m4 = new T.Matrix4(), q0 = new T.Quaternion(), e0 = new T.Euler(); let n = 0;
  const posad = (x, y, z, s) => { e0.set((ran() - .5) * .07, ran() * 6, (ran() - .5) * .07); q0.setFromEuler(e0); m4.compose(new T.Vector3(x, y - .1, z), q0, new T.Vector3(s, s * (1.05 + ran() * .35), s)); stv.setMatrixAt(n++, m4); (LES[Math.floor(x / 6) + ',' + Math.floor(z / 6)] ||= []).push([x, z, .75 * s]) };
  for (let g = 0; g < 400 && n < 105; g++) { const u = .17 + ran() * .27, p = DOR.getPointAt(u), v = DOR.getTangentAt(u), s = 1.3 + ran() * 1.2, b = (ran() < .5 ? -1 : 1) * (2.7 + s * 1.05 + ran() * 6.5), x = p.x - v.z * b, z = p.z + v.x * b, y = zemlya(x, z); if (y < .9 || trop(x, z) < 2.3 + s || Math.hypot(x - LAB[0], z - LAB[1]) < 27 || KP.some(k => Math.hypot(k.x - x, k.z - z) < 3.4)) continue; posad(x, y, z, s) }
  for (let g = 0; g < 9000 && n < N; g++) {
    const x = -75 + ran() * 180, z = 50 - ran() * 300, y = zemlya(x, z), gd = Math.hypot(x - GORA[0], z - GORA[1]);
    if (y < .9 || trop(x, z) < 4.6 || Math.hypot(x - LAB[0], z - LAB[1]) < 27 || Math.hypot(x - PRI[0], z - PRI[1]) < 16 || gd < 74 || Math.hypot(x + 9, z - 14) < 10.5 || Math.hypot(x - 10.4, z + 10.5) < 5.5 || KP.some(k => Math.hypot(k.x - x, k.z - z) < 4) || Math.hypot(x + 35, z - 20) < 9 || (z < 13 && z > -60 && Math.abs(x + 9 - (12.5 - z) * .125) < 6.5) || (x > -9 && x < 10 && Math.abs(z - 12.5 + (x + 9) * 1.33) < 5) || (x < -9 && Math.abs(z - 12.5 - (x + 9) * .094) < 6) || (x > -9 && x < 30 && Math.abs(z - 12.5 + (x + 9) * .82) < 6) || ran() > (z > -45 ? .3 : gl(-160, -98, z) * .8)) continue;
    posad(x, y, z, (.9 + ran() * 1.5) * (1 - gl(-92, -155, z) * .62));
  } stv.count = n; sc.add(stv);
  for (let i = 0; i < 70; i++) { const u = ran(), x = 14 + Math.sin(u * 8) * 9 + (ran() - .5) * 34, z = -110 - u * 130, y = zemlya(x, z); if (y < .7 || trop(x, z) < 2.4) continue; const s = .5 + ran() * 1.7, o = ob(new T.DodecahedronGeometry(s, 0), kamen, x, y + s * .25, z); o.rotation.set(ran() * 3, ran() * 3, 0); sc.add(o) }

  mosty(lodki, parusa, yashchiki); laba(miry, mashina, lab); gora(sinaj); nahodka(zabyto); kamni(dzen, KP); sdelatKartu(lodki, miry, svyazi, svoi, { ...lab, LD });

  
  const sn = 1100, sp = new Float32Array(sn * 3); for (let i = 0; i < sn * 3; i++) sp[i] = (ran() - .5) * (i % 3 === 1 ? 26 : 60); const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
  const sm = new T.Points(sg, new T.PointsMaterial({ color: '#ffffff', map: oreol, size: .13, transparent: true, opacity: .85, depthWrite: false })); sm.frustumCulled = false; sc.add(sm);
  zhiv.push((t, dt) => { const ve = gl(-95, -175, kam.position.z) * 4.6; for (let i = 0; i < sn; i++) { sp[i * 3 + 1] -= dt * (.55 + (i % 7) * .07); sp[i * 3] += (Math.sin(t * .6 + i) * .22 + ve * (.7 + (i % 5) * .12)) * dt; if (sp[i * 3 + 1] < -9) sp[i * 3 + 1] += 26; for (const j of [0, 2]) { const c = j ? kam.position.z : kam.position.x; if (sp[i * 3 + j] + sm.position.getComponent(j) - c > 30) sp[i * 3 + j] -= 60; if (sp[i * 3 + j] + sm.position.getComponent(j) - c < -30) sp[i * 3 + j] += 60 } } sm.position.y = kam.position.y; sg.attributes.position.needsUpdate = true });
}

const { tekstMira, vstavit, voyti, vpisat, nazad, oknoGotovo } = (() => {

let okno = null, mir = null, vhodov = 0, uhodim = 0, zhdyom = 0, chasy = 0, bylo = '', ekran = 0, pervaya = null;
const sluch = () => 1 + Math.floor(Math.random() * 99999), polnyj = u => new URL(u, location.href), nash = u => { try { return polnyj(u).origin === location.origin } catch { return false } };


const tekstMira = u => fetch(u).then(r => r.ok && /html/.test(r.headers.get('content-type') || '') ? r.text() : '').then(h => h.replace(/<script[^>]*gc\.zgo\.at[^>]*>\s*<\/script>/gi, '')).catch(() => '');
const vstavit = (h, u, golova, hvost = '') => h.replace(/<head(\s[^>]*)?>/i, m => m + `<base href="${polnyj(u).href}">` + golova).replace(/<\/body>(?![\s\S]*<\/body>)/i, m => hvost + m);

const chyotche = k => `<script>(()=>{const P=HTMLCanvasElement.prototype,G=P.getContext,d=n=>Object.getOwnPropertyDescriptor(P,n),w=d('width'),h=d('height');P.getContext=function(t,...a){const c=G.call(this,t,...a);if(t==='2d'&&c&&this.isConnected&&!this.k_){this.k_=1;let W=w.get.call(this),H=h.get.call(this);const stav=()=>{w.set.call(this,W*${k});h.set.call(this,H*${k});c.scale(${k},${k})};this.style.width=this.style.width||W+'px';this.style.height=this.style.height||H+'px';Object.defineProperty(this,'width',{get:()=>W,set:v=>{W=v;stav()}});Object.defineProperty(this,'height',{get:()=>H,set:v=>{H=v;stav()}});stav()}return c}})()<\/script>`;
function gotovit(v, u, h) {
  const odin = /window\.MIR\s*=/.test(h) && /window\.parent\s*[!=]==?\s*window/.test(h); if (!h || !(odin || v.shir)) return null;
  const k = v.sam_po_oknu || !v.shir ? 1 : clamp(Math.ceil(raskladka().s * devicePixelRatio - .2), 1, 3);
  return vstavit(h, u, (odin ? '<script>window.parent=window<\/script>' : '') + (k > 1 ? chyotche(k) : ''), `<style>${v.css || ''}${PAL && v.css_t || ''}</style>` + (odin ? `<script>{const M=window.MIR;if(M){${Object.entries(v.nach || {}).map(([a, b]) => `M.ustanovit(${JSON.stringify(a)},${b});`).join('')}${v.tps ? `M.tps=${v.tps};` : ''}M.sbros(${sluch()})}}<\/script>` : ''));
}


function voyti(v) {
  if (mir) return; if (zhdyom) { setTimeout(() => voyti(v), 60); return } zakryt(); const n = ++vhodov; let u = /^(https?:|\/)/.test(v.igra) ? v.igra : '/' + v.igra; if (v.yaz) u += (u.includes('?') ? '&' : '?') + 'lang=' + (EN ? 'en' : 'ru');
  mir = v; pervaya = null; bylo = ''; history.pushState({ mir: n }, ''); knopki(v);
  const kak = v.mir && nash(u) ? tekstMira(u) : Promise.resolve(''); luchik('nol'); requestAnimationFrame(() => requestAnimationFrame(() => luchik('est')));
  setTimeout(() => {
    if (n !== vhodov || mir !== v || uhodim) return; const B = $('vnutri'); $('imya').firstChild.textContent = v.t; $('ryadom').replaceChildren(...(PAL && v.palcem ? [el('p', 'palec', W(v.palcem.ru, v.palcem.en))] : [])); B.className = 'est zhdyot'; vhod(true); if (ya.vzor && !ya.vzor.o) { ya.b = ya.vzor.b; ya.vzor = null } tish(0); vpisat();   
    if (v.svecha) { BYL[v.id] = SEG; pam.set('mir2-byl', JSON.stringify(BYL)); v.svecha.visible = true }
    kak.then(h => { if (n !== vhodov || mir !== v || uhodim) return; const t = gotovit(v, u, h); okno = el('iframe'); okno.id = 'okno'; okno.allow = 'autoplay; fullscreen'; okno.title = v.t; okno.addEventListener('load', () => { smotrim(); pokazatOkno() }); if (t) okno.srcdoc = t; else okno.src = u; B.prepend(okno); vpisat(); chasy = setInterval(smotrim, 120) });
    setTimeout(() => $('luch').className = 'est ushlo', 350);
  }, 750);
}
const pokazatOkno = () => { okno?.classList.add('est'); $('vnutri').classList.remove('zhdyot') };


function raskladka() {
  const v = mir, B = $('vnutri'), W0 = B.clientWidth || innerWidth, H0 = B.clientHeight || innerHeight, lezha = W0 > H0 && H0 < 520, y0 = lezha ? 0 : 52, H = H0 - y0, kn = PAL && !!(v.knopki?.length || v.strelki), sw = PAL && v.shir_t || v.shir, vh = Math.max(v.vys || 0, 500), niz = kn ? 84 : 0;
  if (!sw || v.sam_po_oknu && W0 >= v.shir) return { vid: (kn ? 'polosa' : '') + (PAL && v.palcem && !v.shir ? ' svoj' : ''), s: 1, x: 0, y: 52, w: W0, h: H0 - 52 - niz, H0 };
  if (lezha) { const b = v.strelki ? 142 : kn ? 78 : 54, s = Math.min((W0 - 2 * b) / sw, H / vh); return { vid: 'lezha', s, x: (W0 - sw * s) / 2, y: Math.max(0, (H - vh * s) / 2), w: sw, h: vh, H0 } }
  if (H - vh * W0 / sw > 170) { const s = W0 / sw; return { vid: 'niz', s, x: 0, y: y0, w: sw, h: vh + 4, H0 } }
  const po = d => Math.min((W0 - d) / sw, (H - niz) / (vh + 8), 1.9), s0 = po(0), s1 = v.kart ? po(300) : 0, bok = s1 > s0 * .86, s = bok ? s1 : s0, h = Math.min((H - niz) / s, vh + 8);
  return { vid: (bok ? 'bok ' : v.kart ? 'poverh ' : '') + (kn ? 'polosa' : ''), s, x: Math.max(0, (W0 - sw * s - (bok ? 300 : 0)) / 2), y: y0 + Math.max(0, (H - niz - h * s) / 2), w: sw, h, H0 };
}
function vpisat() {
  if (!mir) return; const r = raskladka(), B = $('vnutri'), R = $('ryadom'), K = $('klavishi'), lezha = r.vid === 'lezha'; B.dataset.vid = r.vid; $('nazad').textContent = lezha ? '←' : W('← вернуться в Мир', '← back to the walk');
  if (okno) okno.style.cssText = `width:${r.w}px;height:${r.h.toFixed(1)}px;transform:translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px) scale(${r.s.toFixed(4)})`;
  const pod = r.y + r.h * r.s, sboku = r.x + r.w * r.s; R.style.cssText = r.vid === 'niz' ? `top:${pod.toFixed(0)}px;left:0;right:0;bottom:${K.offsetHeight + 8}px` : /bok/.test(r.vid) ? `top:${r.y.toFixed(0)}px;left:${(sboku + 18).toFixed(0)}px;width:272px;height:${(r.h * r.s - 14).toFixed(0)}px` : /svoj/.test(r.vid) ? 'width:0;height:0;overflow:visible' : /poverh|lezha/.test(r.vid) ? `top:${(r.y + 34 * r.s).toFixed(0)}px;right:${Math.max(8, innerWidth - sboku + 8).toFixed(0)}px;width:${Math.min(270, r.w * r.s * .46).toFixed(0)}px` : 'display:none';
}


const ZNAK = { ArrowLeft: '←', ArrowUp: '↑', ArrowDown: '↓', ArrowRight: '→' };
function nazhat(kod, tip) {
  const d = okno?.contentDocument, w = okno?.contentWindow; if (!d?.body) return; if (kod === '!') { if (tip === 'keydown') w.MIR?.sbros(sluch()); return } if (kod[0] === '#') { if (tip === 'keydown') d.querySelector(kod)?.click(); return }
  d.body.dispatchEvent(new w.KeyboardEvent(tip, { key: kod === 'Space' ? ' ' : kod.startsWith('Key') ? kod[3].toLowerCase() : kod, code: kod, bubbles: true, cancelable: true }));
}
function klavisha(t, kod, per) {
  const b = el('button', ZNAK[kod] ? 'str ' + kod : '', t); let vniz = 0, byl = 0; b.dataset.kod = kod; if (ZNAK[kod]) b.ariaLabel = W({ ArrowLeft: 'Влево', ArrowUp: 'Вверх', ArrowDown: 'Вниз', ArrowRight: 'Вправо' }[kod], kod.slice(5)); if (per) b.ariaPressed = 'false';
  const na = () => { if (vniz) return; vniz = 1; byl = performance.now(); b.classList.add('na'); nazhat(kod, 'keydown'); if (per && kod[0] !== '#') b.ariaPressed = b.ariaPressed === 'true' ? 'false' : 'true' }, ot = () => { if (!vniz) return; vniz = 0; byl = performance.now(); b.classList.remove('na'); nazhat(kod, 'keyup') };
  b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId) } catch { } na() }); for (const s of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(s, ot); b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('click', () => { if (performance.now() - byl > 900) { na(); setTimeout(ot, 60) } }); return b;
}
function knopki(v) {
  const K = $('klavishi'); K.replaceChildren(); if (!PAL) return; if (v.strelki) { const s = el('div', 'strelki'); for (const k of ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']) s.append(klavisha(ZNAK[k], k)); K.append(s) }
  if (v.knopki?.length) { const d = el('div', 'dela'); for (const [k, en, ru, per] of v.knopki) d.append(klavisha(W(ru, en), k, per)); K.append(d) }
}


function ryadom(w) {
  const v = mir, R = $('ryadom'), M = (v.kart || PAL && v.kart_t && $('vnutri').dataset.vid === 'niz') && w?.MIR, q = M && M.vybrano !== null && M.vybrano !== undefined ? M.pokazat(M.vybrano) : null, S = M ? (M.sobytiya || []).slice(-5).reverse().map(x => x.tekst) : [], k = JSON.stringify([q, S]); if (k === bylo) return; bylo = k; const bez = v.kart?.bez && new RegExp(v.kart.bez);
  for (const c of [...R.children]) if (c.className !== 'palec') c.remove(); if (q) { const d = el('div', 'kto'); d.append(el('b', '', q.imya), ...q.stroki.filter(s => !bez?.test(s)).map(s => el('p', '', s))); R.append(d) } if (S.length) { const d = el('div', 'sob'); d.append(...S.map(s => el('p', '', s))); R.append(d) }
  if (M && !PAL) for (const [kod, en, ru] of v.knopki || []) if (kod === '!') { const b = el('button', '', W(ru, en)); b.onclick = () => { nazhat('!', 'keydown'); w.focus() }; R.append(b) }
}


const SAJT = /^\/(ru\/?)?(index\.html)?$|^\/(ru\/)?garden\/?(index\.html)?$|^\/play\/muzykanty\//;
function smotrim() {
  if (!okno || !mir) return; let d = null, w = null; try { w = okno.contentWindow; d = okno.contentDocument; if (!d?.body || d.readyState === 'loading' || w.location.href === 'about:blank') return } catch { return }
  if (!d.vzyali) { d.vzyali = 1; vzyat(w, d) } ryadom(w); for (const b of $('klavishi').querySelectorAll('[data-kod^="#"]')) b.ariaPressed = String(!!d.querySelector(b.dataset.kod)?.classList.contains('on'));
}
function vzyat(w, d) {
  const v = mir, moj = !pervaya; pervaya ||= d; pokazatOkno(); if (!moj) $('imya').firstChild.textContent = d.title.split(' · ')[0] || v.t;
  
  w.addEventListener('keydown', e => { if (e.key === 'Escape') ekran = d.querySelector((v.esc ? v.esc + ',' : '') + 'dialog[open],#lb.on') || !v.mir && d.activeElement?.matches('input,textarea,select,[contenteditable]') ? 1 : 0 }, true);
  w.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented && !ekran) nazad() });
  d.addEventListener('load', e => { if (e.target.tagName === 'IFRAME') try { e.target.contentWindow.addEventListener('keydown', k => { if (k.key === 'Escape' && !k.defaultPrevented && v.esc !== '*') nazad() }) } catch { } }, true);
  
  d.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a) return; const q = new URL(a.href, d.baseURI); if (!/^https?:$/.test(q.protocol)) return; if (q.origin !== location.origin || SAJT.test(q.pathname)) { a.target = '_blank'; a.rel = 'noopener' } else if (q.pathname.startsWith('/garden/preview')) { e.preventDefault(); nazad() } }, true);
  if (v.mir) for (const t of ['keydown', 'keyup']) w.addEventListener(t, e => { if (!e.isTrusted || e.metaKey || e.ctrlKey || e.altKey || !/^Key[A-Z]$/.test(e.code) || e.key.length !== 1 || /[a-z]/i.test(e.key) || e.target.matches?.('input,textarea')) return; e.stopImmediatePropagation(); e.preventDefault(); e.target.dispatchEvent(new w.KeyboardEvent(t, { key: e.code[3].toLowerCase(), code: e.code, bubbles: true, cancelable: true, repeat: e.repeat, shiftKey: e.shiftKey })) }, true);
  if (moj && v.syuda) setTimeout(() => { d.querySelector(v.syuda)?.scrollIntoView({ block: 'start' }); if (v.knopka) d.querySelector(v.knopka)?.scrollIntoView({ block: 'nearest' }) }, 80);
  if (moj && v.shir) setTimeout(() => { try { const b = [...d.body.children].filter(e => !/SCRIPT|STYLE/.test(e.tagName) && e.offsetHeight).map(e => e.getBoundingClientRect().bottom); v.vys = clamp(Math.max(...b), 500, 760); vpisat() } catch { } }, 300);
  if (PAL && v.kasanie) { const s = d.createElement('style'); s.textContent = 'canvas{touch-action:none}'; d.head.append(s) } if (PAL && v.mysh && moj) palecMysh(w, d); w.focus();
}
function palecMysh(w, d) {
  let p = null; const ev = (t, q, b) => (d.elementFromPoint(q.clientX, q.clientY) || d.body).dispatchEvent(new w.MouseEvent(t, { bubbles: true, cancelable: true, view: w, clientX: q.clientX, clientY: q.clientY, button: 0, buttons: b })), o = { passive: false };
  d.addEventListener('touchstart', e => { if (e.touches.length > 1) { if (p) ev('mouseup', p, 0); p = null; return } p = e.changedTouches[0]; e.preventDefault(); ev('mousemove', p, 0); ev('mousedown', p, 1) }, o); d.addEventListener('touchmove', e => { if (!p) return; e.preventDefault(); ev('mousemove', e.changedTouches[0], 1) }, o);
  d.addEventListener('touchend', e => { if (!p) return; e.preventDefault(); const q = e.changedTouches[0]; ev('mouseup', q, 0); if (Math.hypot(q.clientX - p.clientX, q.clientY - p.clientY) < 12) ev('click', q, 0); p = null }, o);
}


function nazad(iz) {
  if (!mir || uhodim) return; uhodim = 1; $('luch').className = 'est'; setTimeout(() => {
    const v = mir, n = vhodov; clearInterval(chasy); okno?.remove(); okno = mir = null; uhodim = 0; $('vnutri').className = ''; $('klavishi').replaceChildren(); vhod(false); tish(1); masshtab();
    if (iz !== 1) domoj(n);
    if (v.posle) v.posle(); else if (v.doska_) smotret(v.doska_); else pokazat(v); luchik('est'); requestAnimationFrame(() => requestAnimationFrame(() => $('luch').className = 'nol')); $('mir').focus();
  }, 420);
}

async function domoj(n) { zhdyom = 1; for (let i = 0; i < 50 && history.state?.mir === n; i++) await new Promise(r => { const g = () => { clearTimeout(t); removeEventListener('popstate', g); r() }, t = setTimeout(g, 400); addEventListener('popstate', g); history.back() }); zhdyom = 0 }

function masshtab() { if ((window.visualViewport?.scale || 1) < 1.01) return; const m = document.querySelector('meta[name=viewport]'), b = m.dataset.b ||= m.content; m.content = 'width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1'; setTimeout(() => m.content = b, 1000) }

function oknoGotovo() {
  $('nazad').onclick = () => nazad(); addEventListener('resize', vpisat); addEventListener('popstate', () => { if (zhdyom) return; if (mir) nazad(1); else if (history.state?.mir) history.back() }); if (history.state?.mir || history.state?.karta) history.back();
  $('vnutri').addEventListener('pointerup', e => { if (!e.target.closest('button')) okno?.contentWindow?.focus() });
  masshtab(); window.visualViewport?.addEventListener('resize', () => { $('mir').style.touchAction = visualViewport.scale > 1.01 ? 'pinch-zoom' : '' });
}
return { tekstMira, vstavit, voyti, vpisat, nazad, oknoGotovo } })();
const { mosty } = (() => {


function lodka(gorit, r = 1) {
  const g = new T.Group(), k = new T.CylinderGeometry(.62, .34, 2.6, 6, 1, false); k.rotateZ(Math.PI / 2); k.scale(1, .62, 1); g.add(ob(k, derevo, 0, .12, 0), ob(new T.BoxGeometry(2.1, .07, .78), dosk, 0, .4, 0));
  const no = ob(new T.ConeGeometry(.5, .9, 6), derevo, 1.66, .2, 0); no.rotation.z = -Math.PI / 2 + .25; no.scale.z = .75; g.add(no, ob(new T.CylinderGeometry(.035, .045, 1.5, 5), derevo, -.5, 1.1, 0), ob(new T.BoxGeometry(.24, .32, .24), gorit ? ognen : pogas, -.5, 1.86, 0));
  if (gorit) { const s = svet(-.5, 1.86, 0, 2.3, '#ffae57', .5); g.add(s); g.userData.s = s } g.scale.setScalar(r); return g;
}
function mosty(lodki, parusa, yashchiki) {
  const g = new T.Group(); sc.add(g);
  for (let x = PIR.x0 + 3; x > PIR.x1; x -= .62) { const o = ob(new T.BoxGeometry(.54, .12, PIR.w * 2), dosk, x, PIR.y - .08 + (ran() - .5) * .03, PIR.z); o.rotation.y = (ran() - .5) * .03; g.add(o) }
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
return { mosty } })();
const { doski } = (() => {

const MEL = '#f4f0e3', ZHEL = '#ffd68c', SIN = '#a9c6d6', KRAS = '#f2a68e', SHR = 'Georgia, "PT Serif", serif';
let OPY = {}, slanec = null, zadnik = null; const DOSKI = [];
const chislo = x => { const s = (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, ''); return W(s.replace('.', ','), s) }, sred = a => a.reduce((p, q) => p + q, 0) / (a.length || 1);


const zerno = (() => { const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'), d = x.createImageData(220, 220); for (let i = 3; i < d.data.length; i += 4) { const r = Math.random(); d.data[i] = r < .34 ? 50 + 190 * Math.random() : 0 } x.putImageData(d, 0, 0); return c })();
const drozh = i => Math.sin(i * 12.9898 + 4.1) * 43758.5453 % 1;
function chert(x, p, w = 4, c = MEL, o = .92) { x.strokeStyle = c; x.lineCap = x.lineJoin = 'round'; for (const [k, q] of [[1, o], [.55, o * .6]]) { x.globalAlpha = q; x.lineWidth = w * k; x.beginPath(); p.forEach(([a, b], i) => { const e = w * (1 - k) * 1.2; a += drozh(a + b * 1.7) * e; b += drozh(b + a * .9) * e; i ? x.lineTo(a, b) : x.moveTo(a, b) }); x.stroke() } x.globalAlpha = 1 }
const krug = (x, a, b, r, w = 4, c = MEL, o = .92) => chert(x, Array.from({ length: 15 }, (_, i) => [a + Math.cos(i / 13.4 * 6.2832 - 1) * r, b + Math.sin(i / 13.4 * 6.2832 - 1) * r]), w, c, o);
const tochka = (x, a, b, r, c = MEL, o = .92) => { x.globalAlpha = o; x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.globalAlpha = 1 };
function stroki(x, s, w) { const L = []; let l = ''; for (const q of s.replace(/(^|\s)([а-яёa-z]{1,2})\s/gi, '$1$2\u00a0').split(' ')) { if (l && x.measureText(l + ' ' + q).width > w) { L.push(l); l = q } else l = l ? l + ' ' + q : q } L.push(l); return L }
function tekst(x, s, X, Y, r, { c = MEL, o = .95, w = 900, a = 'left', it = '', lh = 1.22 } = {}) { x.font = `${it} ${r}px ${SHR}`; x.textAlign = a; x.fillStyle = c; x.globalAlpha = o; for (const l of stroki(x, s, w)) { x.fillText(l, X, Y); Y += r * lh } x.globalAlpha = 1; return Y }
const volk = (x, a, b, s, c = MEL, o = .9) => { const P = [0, .52, .1, .36, .3, .33, .55, .32, .68, .2, .71, .06, .78, .17, .86, .07, .88, .22, 1, .32, .98, .41, .86, .45, .79, .6, .79, .96, .7, .96, .68, .66, .34, .66, .31, .96, .22, .96, .19, .6, .07, .78]; x.globalAlpha = o; x.fillStyle = c; x.beginPath(); for (let i = 0; i < P.length; i += 2) x[i ? 'lineTo' : 'moveTo'](a + P[i] * s, b + P[i + 1] * s * .86); x.closePath(); x.fill(); x.globalAlpha = 1 };
const slit = (m, L) => { const P = [], v = new T.Vector3(); for (const o of L) { o.updateMatrix(); const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry).attributes.position; for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i).applyMatrix4(o.matrix); P.push(v.x, v.y, v.z) } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return new T.Mesh(g, m) };


function doska(w, h, cw, x, z, a, risuj) {
  const g = new T.Group(), n = new T.Group(), c = document.createElement('canvas'); c.width = cw; c.height = Math.round(cw * h / w); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const ma = new T.MeshBasicMaterial({ map: t, transparent: true, opacity: .5, depthWrite: false, toneMapped: false }), pl = ob(new T.PlaneGeometry(w, h), ma, 0, 0, .045), by = (X, Y, Z, A, B, C, r = 0) => { const o = ob(new T.BoxGeometry(A, B, C), derevo, X, Y, Z); o.rotation.x = r; return o }; pl.renderOrder = 1;
  n.position.y = .6 + h / 2; n.rotation.x = -.06; n.add(ob(new T.BoxGeometry(w, h, .05), slanec, 0, 0, .01), ob(new T.BoxGeometry(w, h, .03), zadnik, 0, 0, -.03), pl, slit(derevo, [by(0, h / 2 + .03, 0, w + .14, .08, .12), by(0, -h / 2 - .03, 0, w + .14, .08, .12), by(-w / 2 - .03, 0, 0, .08, h, .12), by(w / 2 + .03, 0, 0, .08, h, .12), by(0, -h / 2 - .02, .13, w * .5, .03, .16)]), ob(new T.BoxGeometry(.13, .03, .035), M(MEL), -.12, -h / 2 + .01, .14), ob(new T.BoxGeometry(.09, .03, .035), M(ZHEL), .1, -h / 2 + .01, .15));
  g.add(n, slit(derevo, [by(-w / 2 + .2, h * .42, -.09, .1, h * .86 + .5, .09, -.06), by(w / 2 - .2, h * .42, -.09, .1, h * .86 + .5, .09, -.06), by(-w / 2 + .2, .5, -.42, .08, 1.5, .08, .5), by(w / 2 - .2, .5, -.42, .08, 1.5, .08, .5)]));
  g.position.set(x, HM(x, z) - .04, z); g.rotation.y = a; sc.add(g);
  const D = { g, n, w, h, c, x: c.getContext('2d'), t, nado: 1, risuj, kogda: 0 }, pz = D.x.createPattern(zerno, 'repeat'); let sv = 0;
  D.poza = () => { n.updateWorldMatrix(true, false); const p = new T.Vector3(); n.getWorldPosition(p); return vidNa(p, a, w + .2, h + .2) };
  D.mesto = [1, -1].map(s => ({ x: x + Math.sin(a) * 1.5 + Math.cos(a) * s * (w / 2 + .12), z: z + Math.cos(a) * 1.5 - Math.sin(a) * s * (w / 2 + .12) }));
  D.vidno = () => { const X = kam.position.x - x, Z = kam.position.z - z, r = kam.rotation.y; return X * Math.sin(a) + Z * Math.cos(a) > 0 && X * Math.sin(r) + Z * Math.cos(r) > .35 * Math.hypot(X, Z) };
  zhiv.push((t_, dt) => {
    const l = Math.hypot(ya.x - x, ya.z - z), k = Math.hypot(kam.position.x - x, kam.position.z - z); if (k > 42) { g.visible = l < 60; if (!D.nado) return } g.visible = true;
    const na = D.v && smotret.na === D.v; sv += ((na ? 1 : gl(ya.doh + 2.6, ya.doh - .6, l)) - sv) * Math.min(1, dt * 2.2); ma.opacity = .42 + .58 * sv;
    if (D.zhivet?.(t_, dt, l)) D.nado = 1; if (!D.nado || t_ - D.kogda < .07) return; D.nado = 0; D.kogda = t_; const q = D.x; q.clearRect(0, 0, c.width, c.height); D.risuj(q, t_); q.globalCompositeOperation = 'destination-out'; q.globalAlpha = .5; q.fillStyle = pz; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; t.needsUpdate = true;
  });
  return D;
}


const ramka = async u => {
  u = /^\//.test(u) ? u : '/' + u; const h = await tekstMira(u), f = el('iframe'); f.style.cssText = 'position:fixed;left:-9999px;top:0;width:700px;height:500px;visibility:hidden'; f.tabIndex = -1; f.ariaHidden = 'true'; if (h) f.srcdoc = vstavit(h, u, ''); else f.src = u; document.body.append(f);
  for (let i = 0; i < 300; i++) { await new Promise(r => setTimeout(r, 50)); try { if (f.contentWindow?.MIR) return f } catch { } } f.remove(); throw Error('мир не открылся');
};
const MERA = {
  petli: (m, q) => { q.v = m('loops') },
  volki: (m, q) => { q.v = m('wolves'); q.h = m('hero'); q.r = m('versions') },
  zhizni: (m, q, p, M) => { if (q.v === undefined && M.izmery().find(x => x.id === 'day').nazv !== 'day of its life') q.v = p },
  banki: (m, q, p) => { if (m('copies') > 0) q.v ??= p; q.z = m('copiers') > 0 ? 1 : 0 },
};
function* hod(D, M) {
  const { o, S } = D; for (const k of ['a', 'b']) { if (!o[k]) continue; S.kol = k; S[k] = []; for (const [r, z] of Object.entries({ ...o.obshchee, ...o[k] })) M.ustanovit(r, z); const ku = Math.ceil(M.dlina / 24);
    for (let i = 0; i < S.n; i++) { const q = { p: 0 }; S[k].push(q); M.sbros(S.raund * S.n + i + 1); for (let t = 0; t < M.dlina; t += ku) { for (let j = 0; j < ku && t + j < M.dlina; j++) { M.shag(); if (j % 30 === 29) yield 0 } q.p = Math.min(1, (t + ku) / M.dlina); MERA[o.vid](id => M.izmery().find(x => x.id === id)?.znach, q, q.p, M); D.nado = 1; yield 1; if (o.vid === 'zhizni' && q.v !== undefined) break } q.p = 1; mel() } yield 1 }
}

async function opyt(D) {
  const { S } = D; if (S.idyot) return; const bylo = { faza: S.faza, a: S.a, b: S.b, kol: S.kol }; Object.assign(S, { idyot: 1, faza: 1, beda: 0, a: [], b: [], kol: 'a' }); D.nado = 1; listokDoski(D); let f, dolg = 0;
  try { f = await ramka(D.mir.igra); const g = hod(D, f.contentWindow.MIR); zanyat.k++; D.krut = sy => { const t = performance.now(), srok = clamp(sy * 350, 8, 40); let r = {}; dolg = Math.min(dolg + sy * 60, 12); while (dolg >= 1 && !r.done && performance.now() - t < srok) { r = g.next(); if (r.value) dolg-- } if (r.done) { D.krut = null; zanyat.k--; f.remove(); gotovo(D) } } } catch (e) { f?.remove(); Object.assign(S, bylo, { idyot: 0, beda: 1 }); D.nado = 1; listokDoski(D) }
}
function gotovo(D) { const { S, o } = D; S.idyot = 0; S.faza = 2; S.raund++; S.A = [...S.A, ...S.a]; S.B = [...S.B, ...S.b]; if (S.ugadano === undefined) { const v = VYVOD[o.vid].verno(S); S.ugadano = v === -1 ? null : v === S.stavka } zapomni(D); listokDoski(D); for (const d of DOSKI) d.nado = 1 }
const klyuch = (o, mir) => mir.igra + JSON.stringify([o.n, o.obshchee, o.a, o.b]);
const zapomni = D => { const { S, o } = D; OPY[o.id] = { w: klyuch(o, D.mir), s: S.stavka, u: S.ugadano, a: S.a, b: S.b, A: S.A.map(korotko), B: S.B.map(korotko), r: S.raund }; pam.set('mir2-opyty', JSON.stringify(OPY)) }, korotko = ({ p, ...q }) => q;


const bank = n => n % 10 === 1 && n % 100 !== 11 ? 'банке' : 'банках', volka = s => /,/.test(s) || /[1-4]$/.test(s) && !/1[1-4]$/.test(s) ? 'волка' : 'волков', dve = (S, k) => [S.A, S.B].map(a => chislo(sred(a.map(q => q[k])))), zhivy = A => A.filter(q => q.v === undefined).length, kopii = A => [A.filter(q => q.v !== undefined).length, A.filter(q => q.z && q.v !== undefined).length];
const VYVOD = {
  tolpa: {
    otvet: () => W('Один передумал, и вместо двадцати вышел один.', 'One guest changed their mind: one danced, not twenty.'),
    itog: S => S.tolk === 1 ? W('Одного подтолкнули, и вышли все двадцать.', 'One nudge, and all twenty are dancing.') : S.tolk ? W('Не помогло: вышел один, остальным нужно хотя бы двое.', 'That did not help. One guest is dancing, and all the others need at least two.') : W('Вышел один. Передумал всего один гость, а цепочка порвалась вся. Подтолкни его и посмотри, что будет.', 'Just one. Only one guest changed their mind, and the whole chain broke. Nudge them and see.') },
  petli: {
    verno: S => sred(S.b.map(q => q.v)) > 1.4 * sred(S.a.map(q => q.v)) ? 1 : 0,
    otvet: S => { const [a, b] = dve(S, 'v'); return W(`Победа прибавляет сил: петель ${a}, без этого ${b}.`, `A win makes a hen stronger: ${a} loops, ${b} without that.`) },
    itog: S => { const [a, b] = dve(S, 'v'); return W(`Петель во дворе в среднем ${a}, а без правила ${b}. Главную никто не назначал: кто победил, тому легче победить снова.`, `A yard has ${a} loops on average, and ${b} without the rule. Nobody picked a leader. A hen that has won finds it easier to win again.`) } },
  volki: {
    verno: S => S.b.filter(q => Math.round(q.v) <= 1).length >= S.b.length / 2 ? 0 : 1,
    otvet: S => { const [a, b] = dve(S, 'v'); return W(`Его приукрашивают: волков ${a}, в честном городе ${b}.`, `People embellish: ${a} wolves, ${b} in an honest town.`) },
    itog: S => { const [a, b] = dve(S, 'v'), v = Math.round(sred(S.B.map(q => q.r))); return W(`Город помнит в среднем ${a} ${volka(a)}, а честный город ${b}. Стая растёт оттого, что приукрашивают. Но и там, где никто не врёт, ходит около ${v} разных версий: люди запоминают неточно.`, `A town remembers ${a} wolves on average, an honest town ${b}. The pack grows because people embellish. Yet even where nobody lies, about ${v} different versions go around, because people misremember.`) } },
  zhizni: {
    verno: S => zhivy(S.b) >= 10 ? 0 : 1,
    otvet: S => W(`Без неё до конца: ${zhivy(S.B)} из ${S.B.length}, с ней ${zhivy(S.A)}.`, `Without it ${zhivy(S.B)} of ${S.B.length} lived, with it ${zhivy(S.A)}.`),
    itog: S => W(`С памятью до конца дожило ${zhivy(S.A)} из ${S.A.length}, без неё ${zhivy(S.B)}. С памятью зверёк идёт туда, где ещё не был. Без памяти бродит наугад.`, `With memory ${zhivy(S.A)} of ${S.A.length} lived to the end, without it ${zhivy(S.B)}. With memory the animal goes to places it has not seen yet. Without memory it wanders at random.`) },
  banki: {
    verno: S => { const [k] = kopii(S.a); return k <= 2 ? 0 : k > S.n / 2 ? 1 : -1 },
    otvet: S => { const [k, z] = kopii(S.A); return W(`Появилось в ${k} ${bank(k)} из ${S.A.length}, дожило в ${z}.`, `It began in ${k} of ${S.A.length} jars and lasted in ${z}.`) },
    itog: S => { const [k, z] = kopii(S.A); return W(`Что-то скопировало себя в ${k} ${bank(k)} из ${S.A.length}. До конца такие цепочки дожили в ${z}.`, `Something copied itself in ${k} of ${S.A.length} jars. Such chains lasted to the end in ${z}.`) + (z < k ? W(' Остальные порвались раньше.', ' The others broke apart sooner.') : '') } },
};


const nit = (x, X, y, L, L0, k, c, i = 0, r = 9, w = 3.4) => { const P = [[X, y]]; for (let j = 0; j < k; j++) { const a = X + L0 * (j + .5 + drozh(i * 7 + j) * .18) / k; if (a + r > X + L) break; for (let u = 0; u <= 12; u++) { const f = u / 12 * 6.2832; P.push([a + r * Math.sin(f) + (u / 12 - .5) * 5, y - r * (1 - Math.cos(f))]) } } P.push([X + L, y + drozh(i) * 2]); chert(x, P, w, c) };
const KOL = [[44, 440], [520, 440]];
const RIS = {
  petli(x, D) { const { S } = D; KOL.forEach(([X, L], c) => (S['ab'[c]] || []).forEach((q, i) => { if (q.p > .04) nit(x, X, 358 + i * 27, L * q.p, L, Math.round(q.v || 0), c ? SIN : MEL, i) })) },
  zhizni(x, D) { const { S } = D; KOL.forEach(([X, L], c) => { const A = S['ab'[c]] || []; if (A.length) for (let d = 1; d < 4; d++) chert(x, [[X + L * d / 4, 342], [X + L * d / 4, 668]], 1.6, MEL, .25); A.forEach((q, i) => { const y = 352 + i * 27.5, k = q.v ?? q.p; chert(x, [[X, y], [X + L * k * .5, y + drozh(i) * 2], [X + L * k, y]], 4, c ? SIN : MEL); const e = X + L * k; if (q.v !== undefined) { chert(x, [[e - 7, y - 7], [e + 7, y + 7]], 4, KRAS); chert(x, [[e - 7, y + 7], [e + 7, y - 7]], 4, KRAS) } else tochka(x, e, y, 6, ZHEL) }) }) },
  volki(x, D) { const { S } = D; KOL.forEach(([X], c) => (S['ab'[c]] || []).forEach((q, i) => { const a = X + (i % 4) * 110, b = 346 + Math.floor(i / 4) * 108, k = clamp(Math.round(q.v || 1), 1, 6), s = k < 2 ? 64 : k < 3 ? 50 : 42, kol = k < 3 ? k : Math.ceil(k / 2); for (let j = 0; j < k; j++) volk(x, a + 4 + (k < 3 ? j * 46 : (j % kol) * 41), b + (k < 2 ? 18 : k < 3 ? 24 : Math.floor(j / kol) * 44 + 6), s, c ? SIN : MEL) })) },
  banki(x, D, t) { const { S } = D, k = S.n / 2, W0 = 912 / k; Array.from({ length: S.n }, (_, i) => { const q = S.a?.[i], a = 44 + (i % k) * W0 + W0 * .12, b = 318 + Math.floor(i / k) * 178, w = W0 * .76, h = 142, zh = q && q.p >= 1 && q.z && q.v !== undefined, c = zh ? ZHEL : MEL; if (zh) { x.globalAlpha = .28; x.fillStyle = ZHEL; x.fillRect(a + 4, b + 16, w - 8, h - 20); x.globalAlpha = 1 } chert(x, [[a + 6, b], [a + w - 6, b]], 5, c); chert(x, [[a + 8, b + 8], [a, b + 26], [a, b + h - 8], [a + 10, b + h], [a + w - 10, b + h], [a + w, b + h - 8], [a + w, b + 26], [a + w - 8, b + 8]], 3.6, c); if (!q) return; for (let j = 0; j < 9; j++) { const f = q.p < 1 ? t * .9 : 0; tochka(x, a + w * (.5 + .38 * Math.sin(j * 2.4 + i + f * (1 + j % 3 * .3))), b + h * (.56 + .34 * Math.cos(j * 1.7 + i * 2 + f)), 3.4, MEL, .5) } if (q.v !== undefined) { const X = a + w / 2, Y = b + h * .56, r = q.z || q.p < 1 ? 24 : 15, o = q.z || q.p < 1 ? .95 : .5; for (let j = 0; j < 6; j++) { const u = j * 1.047 + .3; chert(x, [[X + Math.cos(u) * r * .45, Y + Math.sin(u) * r * .45], [X + Math.cos(u) * r, Y + Math.sin(u) * r]], 4, ZHEL, o) } tochka(x, X, Y, 5, ZHEL, o) } }) },
  tolpa(x, D, t) { const { S } = D; S.por.forEach((p, i) => { const X = 78 + (i % 10) * 94, Y = 330 + Math.floor(i / 10) * 192, d = S.vy.has(i), b = d ? Math.abs(Math.sin(t * 5 + i)) * 12 : 0, c = d ? ZHEL : MEL, o = d ? .95 : .62, y = Y - b, s = Math.sin(t * 5 + i) * 8; krug(x, X, y - 52, 15, 4, c, o); chert(x, [[X, y - 36], [X, y + 8]], 5, c, o); chert(x, [[X, y + 8], [X - 13, Y + 40]], 4, c, o); chert(x, [[X, y + 8], [X + 13, Y + 40]], 4, c, o); chert(x, d ? [[X - 24, y - 56 + s], [X, y - 22], [X + 24, y - 56 - s]] : [[X - 18, y + 6], [X, y - 24], [X + 18, y + 6]], 4, c, o); const iz = p !== i; if (iz) krug(x, X, Y + 70, 25, 3, KRAS); tekst(x, String(p), X, Y + 83, 38, { a: 'center', c: iz ? KRAS : d ? ZHEL : MEL, o: iz || d ? .95 : .75 }) }) },
};
function narisovat(x, t) {
  const D = this, { o, S } = D; tekst(x, W(o.t.ru, o.t.en), 44, 76, 58); chert(x, [[46, 94], [300, 91], [520, 95]], 3, MEL, .5); let y = 148, R = 38; const mn = o.pravila.length > 1; if (mn) for (; R > 33; R--) { x.font = `${R}px ${SHR}`; if (o.pravila.every(p => x.measureText(W(p.ru, p.en)).width < 876)) break }
  o.pravila.forEach((p, i) => { const y0 = y; if (mn) tekst(x, String(i + 1), 50, y, R, { c: ZHEL }); y = tekst(x, W(p.ru, p.en), mn ? 88 : 44, y, R, { w: mn ? 876 : 912, o: .88 }) + 5; if (i === o.pravila.length - 1 && o.b && (S.kol === 'b' || S.faza === 2)) chert(x, [[80, y0 - 10], [400, y0 - 15], [Math.min(960, 100 + x.measureText(stroki(x, W(p.ru, p.en), 876)[0]).width), y0 - 9]], 6, KRAS) });
  if (o.kolonki && S.faza) o.kolonki.forEach((k, c) => (c ? S.b?.length : 1) && tekst(x, W(k.ru, k.en), KOL[c][0], 326, 30, { c: c ? SIN : MEL, o: .8, it: 'italic' }));
  RIS[o.vid](x, D, t); if (!S.faza && ZNAK[o.vid]) ZNAK[o.vid](x, 500, 480, t);
}

const ZNAK = {
  petli(x, a, b) { const V = [[-230, -62], [-150, 74], [-310, 74]].map(([p, q]) => [a + p, b + q]); V.forEach(([X, Y], i) => { krug(x, X, Y, 35); tekst(x, String(i + 1), X, Y + 14, 40, { a: 'center' }); const [X2, Y2] = V[(i + 1) % 3], d = Math.hypot(X2 - X, Y2 - Y), u = (X2 - X) / d, v = (Y2 - Y) / d, e = [X2 - u * 45, Y2 - v * 45]; chert(x, [[X + u * 45, Y + v * 45], e], 4, KRAS); chert(x, [[e[0] - u * 15 - v * 9, e[1] - v * 15 + u * 9], e, [e[0] - u * 15 + v * 9, e[1] - v * 15 - u * 9]], 4, KRAS) }); tekst(x, '=', a - 40, b + 34, 70, { a: 'center', c: ZHEL }); nit(x, a + 50, b + 44, 250, 250, 1, MEL, 3, 36, 5) },
  volki(x, a, b) { volk(x, a - 60, b - 50, 130) },
  zhizni(x, a, b, t) { chert(x, Array.from({ length: 25 }, (_, i) => [a - 260 + i * 20, b + 40 + Math.sin(i * .7) * 34]), 3, MEL, .5); krug(x, a + 238, b + 4, 30); tochka(x, a + 248, b - 2, 5); for (const [c, d] of [[-250, 20], [10, 110]]) { krug(x, a + c, b + d, 34, 4, MEL, .8); for (let i = 0; i < 3; i++) tochka(x, a + c - 14 + i * 14, b + d + drozh(i + c) * 12, 6, KRAS) } },
};


function listokDoski(D) {
  if (smotret.na !== D.v) return; const l = $('listok'), { o, S } = D, t = x => W(x.ru, x.en).replaceAll('{n}', S.n), kn = (s, f) => { const b = el('button', '', s); b.onclick = f; k.append(b); return b }; l.replaceChildren(); l.className = 'est doska'; const z = el('button', 'zakr', '×'); z.ariaLabel = W('Отойти от доски', 'Step back'); z.onclick = zakryt; const k = el('div', 'knop'); l.append(z, el('p', 'dlya-sluha', W('Правила: ', 'The rules: ') + o.pravila.map(t).join(' ')));
  const beda = () => S.beda && l.append(el('p', 'srok', W('Мир не открылся. Попробуй ещё раз.', 'The world did not open. Please try again.')));
  if (!S.faza) { l.append(el('p', 'vopros', t(o.vopros))); beda(); o.stavki.forEach((s, i) => kn(t(s), () => { S.stavka = i; S.ugadano = undefined; o.vid === 'tolpa' ? zasmushchalsya(D) : opyt(D) })) }
  else if (S.faza === 1 && S.tolk) l.append(el('p', 'vopros', W('Подтолкнули. Смотри, кто выйдет.', 'Nudged. Watch who joins.')));
  else if (S.faza === 1) { l.append(el('p', 'vopros', W('Твоя ставка: ', 'Your bet: ') + t(o.stavki[S.stavka]).toLowerCase() + '.')); l.append(el('p', 'srok', W('Опыт идёт прямо сейчас. ', 'The experiment is running right now. ') + (o.znak ? t(o.znak) : ''))) }
  else {
    if (S.raund < 2 && !S.tolk && S.ugadano !== undefined) l.append(el('p', 'srok', S.ugadano === null ? W('Вышло посередине.', 'Somewhere in between.') : S.ugadano ? W('Так и вышло.', 'You called it.') : W('Вышло иначе.', 'It went the other way.'))); l.append(el('p', '', VYVOD[o.vid].itog(S) + (S.raund > 1 && o.vid !== 'tolpa' ? W(' Это все серии вместе, на доске последняя.', ' These are all the runs together, the board shows the last ones.') : ''))); if (o.imya && S.raund < 2) l.append(el('p', 'srok', W('Это называется «', 'This is known as “') + t(o.imya) + W('».', '”.'))); if (o.znak) l.append(el('p', 'srok', t(o.znak)));
    beda(); if (o.vid === 'tolpa') { if (S.tolk !== 1) kn(W('Подтолкнуть второго', 'Nudge the second guest'), () => tolknut(D, 1)); else kn(W('Ещё раз', 'Again'), () => zasmushchalsya(D)) } else kn(W(`Ещё ${S.n} раз`, `${S.n} more runs`).replace(/(12) раз/, 'двенадцать раз').replace(/(8) раз/, 'восемь раз'), () => opyt(D));
    kn(W('Войти в этот мир', 'Enter this world'), () => voyti({ ...D.mir, doska_: D.v })); if (D.glav) kn(W('Другие опыты', 'Other experiments'), () => podoyti(D.glav.v));
  }
  l.append(k); requestAnimationFrame(() => { if (smotret.na === D.v) D.v.vid = D.poza() });
}


function vecher(D, por) { Object.assign(D.S, { por, vy: new Set(), zhd: .5, stoit: 0 }) }
function zasmushchalsya(D) { const p = Array.from({ length: 20 }, (_, i) => i); p[1] = 2; D.S.faza = 1; D.S.tolk = 0; vecher(D, p); listokDoski(D) }
function tolknut(D, i) { const S = D.S; if (S.faza !== 2 || S.vy.has(i) || S.por[i] < 1) return; const p = [...S.por]; p[i]--; S.tolk = (S.tolk || 0) + 1; S.faza = 1; vecher(D, p); mel(); D.nado = 1; listokDoski(D) }
function tolpaZhivet(D, t, dt, l) {
  const S = D.S, na = smotret.na === D.v; if (!na && l > 13 && S.faza !== 1) return false; const plyashut = S.vy.size > 0 && (na || l < 8 && D.vidno()); S.zhd -= dt; if (S.zhd > 0) return plyashut;
  const n = S.vy.size, no = S.por.map((p, i) => i).filter(i => !S.vy.has(i) && S.por[i] <= n); S.zhd = S.por[1] === 1 ? .26 : .34; if (no.length) { no.forEach(i => S.vy.add(i)); mel(); S.stoit = 0; return true } if (++S.stoit <= (S.faza ? 4 : 9)) return plyashut; if (!S.faza) { vecher(D, S.por); return true } if (S.faza !== 1) return plyashut;
  S.faza = 2; if (S.tolk) S.tolk = S.vy.size === 20 ? 1 : 2; else if (S.ugadano === undefined) S.ugadano = S.stavka === 1; S.raund = 1; zapomni(D); listokDoski(D); for (const d of DOSKI) d.nado = 1; return true;
}


function glavnayaRisunok(O, G) { return (x, t) => {
  tekst(x, W(G.t.ru, G.t.en), 600, 104, 78, { a: 'center', w: 1140 }); chert(x, [[300, 130], [620, 125], [900, 131]], 4, ZHEL, .7);
  O.forEach((D, i) => { const y = 212 + i * 116, gotov = D.S.faza === 2, zn = D.o.vid; tekst(x, W(D.o.t.ru, D.o.t.en), 170, y, 47, { w: 1000, o: gotov ? .95 : .85 }); if (gotov) tekst(x, VYVOD[zn].otvet(D.S), 170, y + 46, 37, { w: 1010, c: ZHEL, it: 'italic', o: .9 }); else chert(x, [[172, y + 32], [420, y + 34]], 2.5, MEL, .22);
    if (zn === 'volki') volk(x, 62, y - 32, 74, gotov ? ZHEL : MEL); else if (zn === 'petli') chert(x, Array.from({ length: 50 }, (_, j) => [64 + j * 1.45 + 11 * Math.sin(j / 49 * 18.85), y - 10 + 11 * Math.cos(j / 49 * 18.85)]), 3.4, gotov ? ZHEL : MEL); else if (zn === 'zhizni') { krug(x, 112, y - 16, 20, 3.6, gotov ? ZHEL : MEL); tochka(x, 119, y - 20, 4, gotov ? ZHEL : MEL); chert(x, [[62, y + 12], [76, y], [88, y + 8]], 3, MEL, .7) } else if (zn === 'banki') { chert(x, [[78, y - 44], [124, y - 44]], 4, gotov ? ZHEL : MEL); chert(x, [[80, y - 38], [74, y - 26], [74, y + 10], [128, y + 10], [128, y - 26], [122, y - 38]], 3.6, gotov ? ZHEL : MEL); tochka(x, 101, y - 10, 6, gotov ? ZHEL : MEL) } else for (const j of [0, 1, 2]) { krug(x, 76 + j * 26, y - 32, 7, 3, gotov || !j ? ZHEL : MEL); chert(x, [[76 + j * 26, y - 24], [76 + j * 26, y + 6]], 3.6, gotov || !j ? ZHEL : MEL) } });
} }

function doski(O, G, R, mesta) {
  if (!O?.length) return []; try { OPY = JSON.parse(pam.get('mir2-opyty')) || {} } catch { } slanec = M('#141b20'); zadnik = M('#5d4531'); const L = O.map(o => {
    const mir = R.find(r => r.id === o.mir), q = mesta.opyty[o.mir]; if (!mir || !q) return null; const z = OPY[o.id]?.w === klyuch(o, mir) ? OPY[o.id] : null, D = doska(2.5, 1.7, 1000, q.x, q.z, q.a, narisovat); D.o = o; D.mir = mir; const S = D.S = { faza: z ? 2 : 0, n: o.vid === 'banki' && PAL ? 8 : o.n || 12, raund: z?.r || 0, a: z?.a || [], b: z?.b || [], A: z?.A || [], B: z?.B || [], stavka: z?.s, ugadano: z?.u, kol: 'b' }; if (!z) S.kol = 'a'; if (z && o.vid === 'banki') S.n = S.a.length || S.n;
    if (o.vid === 'tolpa') { vecher(D, Array.from({ length: 20 }, (_, i) => z && i === 1 ? 2 : i)); if (z) { S.vy.add(0); S.stoit = 9 } D.palec = (u, v) => { const i = Math.round((u * 1000 - 78) / 94), y = v * 680; if (i >= 0 && i < 10 && y > 250 && y < 665) tolknut(D, (y > 440 ? 10 : 0) + i) } }
    D.zhivet = (t, dt, l) => o.vid === 'tolpa' ? tolpaZhivet(D, t, dt, l) : o.vid === 'banki' && !!S.idyot;
    D.v = vesh(D.g, { id: 'opyt-' + o.id, r: 1.25, t: W(o.t.ru, o.t.en), doska: 1, mesto: D.mesto, poza: D.poza, listok: () => listokDoski(D), palec: D.palec }).userData.v; DOSKI.push(D); return D;
  }).filter(Boolean);
  zhiv.push((t, dt, sy) => { for (const D of L) D.krut?.(sy) });
  const q = mesta.glavnaya, D = doska(3.2, 2.1, 1200, q.x, q.z, q.a, glavnayaRisunok(L, G)); DOSKI.push(D);
  D.v = vesh(D.g, { id: 'vopros', r: 1.5, t: W(G.t.ru, G.t.en), doska: 1, mesto: D.mesto, poza: D.poza, palec: (u, v) => { const d = L[Math.floor((v * 788 - 166) / 116)]; if (d) podoyti(d.v) }, listok: () => {
    const l = $('listok'); l.replaceChildren(); l.className = 'est doska'; const z = el('button', 'zakr', '×'); z.ariaLabel = W('Отойти от доски', 'Step back'); z.onclick = zakryt; const k = el('div', 'knop'); L.forEach(d => { const b = el('button', d.S.faza === 2 ? 'byl' : '', W(d.o.t.ru, d.o.t.en)); b.onclick = () => podoyti(d.v); k.append(b) }); l.append(z, el('p', '', W(G.pod.ru, G.pod.en)), k); requestAnimationFrame(() => { if (smotret.na === D.v) D.v.vid = D.poza() }) } }).userData.v; L.forEach(d => d.glav = D); return L;
}
return { doski } })();
const { laba } = (() => {


const KEY = {}, Mk = c => KEY[c] ||= M(c), SHAR = new T.SphereGeometry(1, 10, 8), KUB = new T.BoxGeometry(1, 1, 1), KON = new T.ConeGeometry(1, 1, 7), TRU = new T.CylinderGeometry(1, 1, 1, 9), GOR_ = c => KEY['g' + c] ||= new T.MeshBasicMaterial({ color: c });
function mirok(id) {
  const g = new T.Group(), zh = [], sh = (x, y, z, r, c, m) => { const o = ob(SHAR, m || Mk(c), x, y, z); o.scale.setScalar(r); g.add(o); return o }, ku = (x, y, z, a, b, c, cv, m) => { const o = ob(KUB, m || Mk(cv), x, y + b / 2, z); o.scale.set(a, b, c); g.add(o); return o }, ko = (x, y, z, r, h, c) => { const o = ob(KON, Mk(c), x, y + h / 2, z); o.scale.set(r, h, r); g.add(o); return o }, tr = (x, y, z, r, h, c, m) => { const o = ob(TRU, m || Mk(c), x, y + h / 2, z); o.scale.set(r, h, r); g.add(o); return o }, og = (x, y, z, r, c = '#ffc46b', o = .8) => { const q = svet(x, y, z, r, c, o); g.add(q); return q };
  const pol = c => tr(0, -.03, 0, .8, .06, c), der = (x, z, k = 1, c = '#5d8a55') => { tr(x, 0, z, .025 * k, .16 * k, '#6b4f38'); ko(x, .12 * k, z, .13 * k, .34 * k, c) }, dom = (x, z, k = 1, c = '#b98d62', kr = '#7a4534', ok) => { ku(x, 0, z, .24 * k, .18 * k, .2 * k, c); const q = ko(x, .18 * k, z, .2 * k, .16 * k, kr); q.rotation.y = .78; if (ok) ku(x, .06 * k, z + .1 * k, .07 * k, .07 * k, .02, 0, GOR_('#ffd27d')) }, chel = (x, z, c, k = 1) => { const a = ko(x, 0, z, .055 * k, .17 * k, c), b = sh(x, .19 * k, z, .035 * k, '#f0cfae'); return [a, b] };
  const kr = (n, r, f) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832; f(Math.cos(a) * r, Math.sin(a) * r, i) } };
  const R = {
    'mertvye-dushi'() { pol('#8d8460'); dom(-.3, -.1, 1.3, '#8a7358', '#5b5046', 1); dom(.25, -.3, .9, '#96805f', '#5b5046'); dom(.1, .3, .8, '#8a7358', '#5b5046', 1); dom(-.1, -.45, .7, '#96805f', '#5b5046'); der(.5, .1, .9, '#6c7f4f'); const [a, b] = chel(.3, .25, '#3a4a6b', 1.1); zh.push(t => { a.position.x = b.position.x = .3 + Math.sin(t * .3) * .16 }) },
    'who-dances-first'() { pol('#5a4668'); const P = []; kr(9, .48, (x, y, i) => P.push(chel(x, y, ['#e0705a', '#e6b450', '#6fb0a8', '#a98bd0'][i % 4], 1.25))); const l = ['#ff9f6b', '#9fd3ff', '#ffd76b'].map((c, i) => og(Math.cos(i * 2.1) * .25, .75, Math.sin(i * 2.1) * .25, .5, c, .55)); zh.push(t => { P.forEach((p, i) => { const k = Math.max(0, Math.sin(t * 2.6 + i)) * (i < 2 + (t * .12 % 1) * 8 ? .06 : 0); p[0].position.y = .106 + k; p[1].position.y = .237 + k }); l.forEach((q, i) => q.material.opacity = .35 + .25 * Math.sin(t * 1.7 + i * 2)) }) },
    'one-being'() { pol('#7f9c55'); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .2 + (i % 4) * .15; sh(Math.cos(a) * r, .03, Math.sin(a) * r, .05 + (i % 3) * .02, i % 3 ? '#96b865' : '#e5d36a') } const b = sh(0, .09, 0, .1, '#e08a55'), h = sh(.09, .15, 0, .06, '#e9a273'); zh.push(t => { const a = t * .35, x = Math.cos(a) * .36, y = Math.sin(a * 1.3) * .36, k = Math.abs(Math.sin(t * 3)) * .05; b.position.set(x, .09 + k, y); h.position.set(x - Math.sin(a) * .1, .16 + k, y + Math.cos(a * 1.3) * .1) }) },
    'one-tree'() { const p = new T.Group(); g.add(p); const q = ob(SHAR, Mk('#86a866'), 0, 0, 0); q.scale.setScalar(.34); p.add(q); const s1 = ob(SHAR, sneg, 0, -.05, 0); s1.scale.setScalar(.325); p.add(s1); const st = ob(TRU, Mk('#6b4f38'), 0, .43, 0); st.scale.set(.03, .22, .03); const kn = ob(SHAR, Mk('#e0924a'), 0, .6, 0); kn.scale.setScalar(.16); p.add(st, kn); for (const a of [.7, 1.2]) { const o = ob(SHAR, Mk(a > 1 ? '#f3e2c4' : '#c96a4c'), Math.sin(a) * .38, Math.cos(a) * .38, .05); o.scale.setScalar(.05); p.add(o) } p.scale.setScalar(.8); p.position.y = .34; zh.push(t => { p.rotation.z = Math.sin(t * .25) * .35; p.rotation.y = t * .2 }) },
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
  };
  if (!R[id]) return null; R[id](); g.userData.zh = zh; return g;
}


function laba(R, I, X = {}) {
  const st = new T.SphereGeometry(1, 20, 12, 0, 6.2832, 0, Math.PI / 2), ste = new T.MeshPhongMaterial({ color: '#cfe3ec', transparent: true, opacity: .17, shininess: 120, specular: '#ffffff', depthWrite: false, side: T.DoubleSide }), zag = new T.TextureLoader(), krugl = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 20, 64, 64, 63); r.addColorStop(0, '#fff'); r.addColorStop(.6, '#dcdcdc'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c) })();
  const P = [...R].sort((a, b) => zer(a.id) - zer(b.id));
  P.forEach((r, i) => {
    const u = i * 2.39996 + .6, q = 4.9 + 3.05 * Math.sqrt(i + .5), x = LAB[0] + Math.cos(u) * q, z = LAB[1] + Math.sin(u) * q, y = zemlya(x, z), s = 1.08 + zer(r.id + 'r') * .34, d = r.d, zh = clamp(1 - d / 110, .22, 1), g = new T.Group(), ve = new T.Group(), c = new T.Color().setHSL(.07 + zer(r.id + 'c') * .1, .75, .62);
    g.add(ob(new T.CylinderGeometry(s * .96, s * 1.16, 1.3, 9), kamen, 0, .18, 0), ve); for (let n = 1; n < (r.versij || 1); n++) { const k = ob(new T.CylinderGeometry(s * (.95 + zer(r.id + n) * .07), s * (1.02 + zer(n + r.id) * .07), .15, 9), kamen, 0, .76 + n * .16, 0); k.rotation.y = n * 1.9; g.add(k) } ve.position.y = ((r.versij || 1) - 1) * .16;
    ve.add(ob(new T.CylinderGeometry(s * 1.02, s * 1.02, .07, 24), M('#6a5f4c'), 0, .84, 0)); const ku = ob(st, ste, 0, .87, 0); ku.scale.set(s, s * 1.12, s); ku.renderOrder = 2; ve.add(ku);
    
    const pov = new T.Group(), mk = mirok(r.id); if (mk) { mk.scale.setScalar(s * 1.1); mk.position.y = .93; mk.rotation.y = Math.atan2(LAB[0] - x, LAB[1] - z) + (zer(r.id + 'p') - .5) * .8 + Math.PI; ve.add(mk) } else {
    const km = new T.MeshBasicMaterial({ alphaMap: krugl, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, toneMapped: false }), kd = ob(new T.CircleGeometry(s * .78, 32), km, 0, .87 + s * .6, 0); kd.renderOrder = 1; pov.add(kd); ve.add(pov);
    zag.load(K + r.id + '.jpg', t => { t.colorSpace = T.SRGBColorSpace; t.repeat.set(.6, 1); t.offset.set(.2, 0); const c = document.createElement('canvas'); c.width = c.height = 8; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(t.image, 0, 0, 8, 8); const d = q.getImageData(0, 0, 8, 8).data; let l = 0; for (let i = 0; i < 256; i += 4) l += d[i] + d[i + 1] + d[i + 2]; l /= 64 * 765; km.map = t; if (l < .3) { km.blending = T.AdditiveBlending; km.color.setScalar(2.1 - l * 2) } else km.color.setScalar(.92); km.opacity = l < .3 ? 1 : .94; km.needsUpdate = true }, undefined, () => { });
    }
    const se = svet(0, .87 + s * .4, 0, s * (2.3 + zh * 2.4), '#' + c.getHexString(), .2 + zh * .5); ve.add(se);
    const sh = clamp((d - 20) / 90, 0, 1); if (sh > .05) { const k = ob(new T.SphereGeometry(1, 16, 8, 0, 6.2832, 0, .24 + sh * .42), sneg, 0, .88, 0); k.scale.set(s * 1.025, s * 1.15, s * 1.025); ve.add(k); const v = ob(new T.TorusGeometry(s * 1.05, .05 + sh * .07, 6, 20), sneg, 0, .82, 0); v.rotation.x = Math.PI / 2; ve.add(v) }
    g.position.set(x, y, z); r.o_ = { x, z, s }; sc.add(g); const f = zer(r.id) * 9, ug = Math.atan2(LAB[1] - z, LAB[0] - x) + .5, sv = new T.Group(); sv.add(ob(new T.BoxGeometry(.15, .2, .15), ognen, 0, .1, 0), ob(new T.ConeGeometry(.13, .09, 4), pogas, 0, .25, 0), svet(0, .12, 0, 1.3, '#ffb65c', .6)); sv.position.set(Math.cos(ug) * s * 1.5, zemlya(x + Math.cos(ug) * s * 1.5, z + Math.sin(ug) * s * 1.5) - y, Math.sin(ug) * s * 1.5); sv.visible = BYL[r.id] === SEG; g.add(sv); r.svecha = sv; let w = 0, tau = f, zv = 0;
    zhiv.push((t, dt) => { const hw = gl(ya.doh, ya.doh - 2.6, Math.hypot(ya.x - x, ya.z - z)); w += (hw - w) * Math.min(1, dt * 1.5); tau += dt * Math.max(.05, w, r.sam ? .85 : 0); if (hw > .55 && !zv && ya.s > .8) { zv = 1; if (au && zvOn) nota(LAD[Math.floor(zer(r.id) * 6)] / 2, .035, 2.4) } if (hw < .05) zv = 0; const dx = kam.position.x - x, dz = kam.position.z - z; pov.rotation.y = Math.atan2(dx, dz); const l = Math.hypot(dx, dz); if (mk) { mk.visible = l < 46; if (l < 24) for (const q of mk.userData.zh) q(tau) } se.material.opacity = (.2 + zh * .5) * (.9 + .1 * Math.sin(t * 1.1 + f)) * gl(1.6, 7, l) + (.07 + zh * .1) * (1 - gl(1.6, 7, l)) + w * .16 });
    vesh(g, { r: 1.9, ...r });
  });
  sc.add(svet(LAB[0], 4.5, LAB[1], 46, '#ffb45f', .34 * (1 - den * .8)));
  const L = new T.PointLight('#ffb866', 50, 34, 1.5); L.position.set(LAB[0], 7, LAB[1]); sc.add(L);
  
  const vp = (f, r) => [LAB[0] + .832 * f + .555 * r, LAB[1] - .555 * f + .832 * r], [tx, tz] = vp(.7, -3.3), [jx, jz] = vp(1.9, 3.1), [qx, qz] = vp(3.5, 0);
  const m = new T.Group(), my = zemlya(tx, tz); m.add(ob(new T.BoxGeometry(2.5, .12, 1.15), dosk, 0, .95, 0)); for (const [a, b] of [[-1.1, -.45], [1.1, -.45], [-1.1, .45], [1.1, .45]]) m.add(ob(new T.BoxGeometry(.11, .95, .11), derevo, a, .47, b));
  m.add(ob(new T.BoxGeometry(1.15, .78, .74), M('#56707a'), -.25, 1.4, -.05), ob(new T.BoxGeometry(.8, .42, .04), ognen, -.25, 1.46, .34), ob(new T.BoxGeometry(.72, .03, .5), M('#f4ead0'), -.25, 1.83, -.05)); const ry = new T.Group(); ry.add(ob(new T.CylinderGeometry(.03, .03, .62, 6), M('#c9c4b8'), 0, .3, 0), ob(new T.SphereGeometry(.085, 10, 8), M('#d9482b'), 0, .62, 0)); ry.position.set(.5, 1.38, .1); ry.rotation.z = -.5; m.add(ry, svet(-.25, 1.46, .5, 2.2)); const bu = ob(new T.BoxGeometry(.34, .015, .44), M('#f4ead0'), .9, 1.02, .1); bu.rotation.y = .3; m.add(bu); m.position.set(tx, my, tz); m.rotation.y = Math.atan2(vp(-2.2, -.6)[0] - tx, vp(-2.2, -.6)[1] - tz); sc.add(m); let ryv = 0; zhiv.push((t, dt) => { ryv = Math.max(0, ryv - dt * 1.5); const k = Math.sin(Math.min(1, ryv) * Math.PI); ry.rotation.z = -.5 + Math.sin(t * .7) * .04 - k * 1.15; m.position.y = my + k * Math.sin(t * 60) * .012 });
  if (I && GOST && PAL && innerWidth < 700) I = { ...I, igra: I.igra + '&ekran=run', srok: W('Примеру нужна клавиатура. Та же игра с кнопками для пальца — «Маленький мир» рядом. ', 'The example needs a keyboard. The same game with buttons for a finger is Small World nearby. ') + I.srok };
  if (I) {
    const v = vesh(m, { id: 'mashina', r: 1.7, ...I }).userData.v, C_ = X.cepochki || []; let n = Math.floor(Math.random() * C_.length);
    if (C_.length) {
      const V0 = { pod: v.pod, igra: v.igra, srok: v.srok, recept: null }, ryt = e => W(e ? 'Дёрнуть ещё раз' : 'Дёрнуть рычаг', e ? 'Pull again' : 'Pull the lever'), rych = { t: ryt() };
      const pokazhi = c => { v.pod = v.igra = v.srok = ''; v.recept = [[W('Деталь', 'Part'), c[0]], [W('Что из неё выйдет', 'What comes of it'), c[1]], [W('Что почувствует игрок', 'What the player feels'), c[2]]]; rych.t = ryt(1); v.delo = X.doska ? [rych, { t: W('Положить на доску машины', 'Put it on the machine’s board'), f: () => naDosku(c) }] : [rych]; pokazat(v) };
      rych.f = () => { ryv = 1; mel(); n = (n + 1 + Math.floor(Math.random() * (C_.length - 1))) % C_.length; const c = C_[n]; setTimeout(() => { mel(); if (pokazat.v === v) pokazhi(c) }, 520) };
      v.delo = [rych]; v.zakryto = () => { Object.assign(v, V0); rych.t = ryt(); v.delo = [rych] };
      
      const naDosku = c => {
        const otkr = q => voyti({ ...v, igra: X.doska + q, posle: () => pokazhi(c) }), r = indexedDB.open('game-designer', 1), karty = c.map(x => x.en), ochem = karty.join(' → '); r.onupgradeneeded = () => { r.result.createObjectStore('igry', { keyPath: 'id' }); r.result.createObjectStore('stranicy') }; r.onerror = () => otkr('?primer');
        r.onsuccess = () => {
          const d = r.result, t = d.transaction('igry', 'readwrite'), S = t.objectStore('igry'); let id = 'from-the-lever';
          S.get(id).onsuccess = e => { const g = e.target.result, moya = g && g.nazv === 'From the lever' && !g.versii?.length && !g.otzyvy?.length && !g.notes && g.skelet?.ochem === String(g.skelet?.karty?.join(' → ')) && g.skelet.ochem === pam.get('mir2-rychag'); if (g && !moya) id += '-' + Date.now().toString(36); pam.set('mir2-rychag', ochem); S.put({ id, nazv: 'From the lever', skelet: { karty, ochem, start: { vid: 'pusto' }, shagi: [] }, otzyvy: [], notes: '', versii: [], sozdana: SEG }) };
          t.oncomplete = () => { d.close(); otkr('?igra=' + id) }; t.onerror = () => otkr('?primer');
        };
      };
    }
  }
  if (X.yashchik) { const g = new T.Group(), zh = M('#7b5d42'), y = zemlya(jx, jz); g.add(ob(new T.BoxGeometry(1.15, .95, .6), derevo, 0, .6, 0), ob(new T.BoxGeometry(1.25, .06, .7), dosk, 0, 1.1, 0)); [0, 1, 2].forEach(i => { const d = i === 1 ? .2 : 0, b = .28 + i * .3; g.add(ob(new T.BoxGeometry(1.02, .25, .05), zh, 0, b, .31 + d), ob(new T.SphereGeometry(.035, 7, 5), ognen, 0, b, .36 + d)); if (d) { g.add(ob(new T.BoxGeometry(.98, .2, .2), zh, 0, b - .02, .22 + d / 2)); [-.3, -.05, .22].forEach((x, k) => { const l = ob(new T.BoxGeometry(.24, .2, .012), M('#f4ead0'), x, b + .13, .24 + k * .05); l.rotation.set(-.15, 0, (k - 1) * .08); g.add(l) }) } }); const st_ = ob(new T.BoxGeometry(.42, .05, .3), M('#8d4f3d'), -.25, 1.16, 0), st2 = ob(new T.BoxGeometry(.38, .05, .28), M('#4f6b72'), -.22, 1.21, .01); st2.rotation.y = .25; g.add(st_, st2); g.position.set(jx, y, jz); g.rotation.y = Math.atan2(vp(-1.5, .8)[0] - jx, vp(-1.5, .8)[1] - jz); sc.add(g); vesh(g, { id: 'yashchik', r: 1.05, ...X.yashchik }) }
  
  if (X.pustye?.length) { const [px, pz] = vp(4.6, -4.4), y = zemlya(px, pz), a = Math.atan2(LAB[0] - px, LAB[1] - pz), g = new T.Group(), n = Math.ceil(X.pustye.length / 2); for (const r of [0, 1]) g.add(ob(new T.BoxGeometry(n * .52 + .2, .05, .44), dosk, 0, .62 + r * .5, -r * .42), ...[-1, 1].map(b => ob(new T.BoxGeometry(.07, .62 + r * .5, .4), derevo, b * (n * .26), (.62 + r * .5) / 2, -r * .42))); g.position.set(px, y, pz); g.rotation.y = a; sc.add(g); X.pustye.forEach((v, i) => { const r = i >= n ? 1 : 0, lx = ((i % n) - (n - 1) / 2) * .52, lz = -r * .42, k = new T.Group(), q = ob(st, ste, 0, .03, 0); q.scale.set(.19, .26, .19); q.renderOrder = 2; k.add(ob(new T.CylinderGeometry(.2, .22, .05, 12), kamen, 0, .01, 0), q, svet(0, .14, 0, .5, '#bcd3e2', .22)); k.position.set(px + Math.cos(a) * lx + Math.sin(a) * lz, y + .66 + r * .5, pz - Math.sin(a) * lx + Math.cos(a) * lz); sc.add(k); vesh(k, { r: .3, polka: 1, ...v }) }) }
  
  const zan = [...P.map(r => [r.o_.x, r.o_.z, r.o_.s * 1.16]), [tx, tz, 1.5], [jx, jz, .8], ...[-10, -7.5, -5, -2.5].flatMap(f => [[...vp(f - 7, 0), 1.7]])], mesta = { opyty: {}, glavnaya: { x: qx, z: qz, a: Math.atan2(-.832, .555) } }; zan.push([qx, qz, 1.5]); if (X.pustye?.length) zan.push([...vp(4.6, -4.4), 1.5]);
  for (const o of X.opyty || []) { const r = P.find(r => r.id === o.mir); if (!r) continue; const d = r.o_; let b = null; for (let k = 0; k < 48; k++) { const a = k / 48 * 6.2832, nx = Math.sin(a), nz = Math.cos(a); for (const t of [-1, 1]) { const q = d.s * 1.16 + 1.62, x = d.x + nz * t * q, z = d.z - nx * t * q; let c = 2; const pr = (X_, Z_, sv) => { for (const e of zan) if (!(sv && e[0] === d.x && e[1] === d.z)) c = Math.min(c, Math.hypot(e[0] - X_, e[1] - Z_) - e[2]) }; for (const l of [-1.25, 0, 1.25]) pr(x + nz * l, z - nx * l, 1); for (let e = .8; e <= 4.4; e += .6) for (const l of [-.8, 0, .8]) pr(x + nx * e + nz * l, z + nz * e - nx * l, 1); const [ex, ez] = vp(-13, 0), kc = (nx * (ex - x) + nz * (ez - z)) / (Math.hypot(ex - x, ez - z) || 1), oc = Math.min(c, .9) + kc * .3; if (!b || oc > b.oc) b = { oc, c, x, z, a } } } mesta.opyty[o.mir] = b; zan.push([b.x, b.z, 1.35]) }
  const L_ = doski(X.opyty, X.glavnyj, R, mesta); for (const d of L_) { const v = VESHI.map(o => o.userData.v).find(v => v.id === d.o.mir); if (v) v.puti = [d.v] }
}
return { laba } })();


function gora(S) {
  const y = zemlya(GORA[0], GORA[1]), g = new T.Group(); for (const s of [-1, 1]) { const o = ob(new T.BoxGeometry(1.5, 3, .36), M('#8d8a86'), s * .84, 1.4, 0); o.rotation.z = -s * .03; g.add(o); const c = new T.CylinderGeometry(.75, .75, .36, 12, 1, false, 0, Math.PI); c.rotateX(Math.PI / 2); c.rotateZ(Math.PI / 2); g.add(ob(c, M('#8d8a86'), s * .84, 2.9, 0)) }
  const ve = svet(0, 2.2, .6, 9, '#ffe0a0', .5); g.add(ve); g.position.set(GORA[0], y, GORA[1] - 2); sc.add(g); const L = new T.PointLight('#ffdf9c', 30, 26, 1.6); L.position.set(GORA[0], y + 3.4, GORA[1] + 1); sc.add(L);
  
  const CE = []; for (let i = 0; i < 10; i++) { const u = UCH + .03 + (1 - UCH - .03) * i / 9, p = DOR.getPointAt(u), v = DOR.getTangentAt(u), b = i % 2 ? -1 : 1, x = p.x - v.z * b * 1.3, z = p.z + v.x * b * 1.3, h = HM(x, z), o = ob(new T.BoxGeometry(.22, .3, .22), pogas.clone(), x, h + .45, z), q = svet(x, h + .5, z, 3.4, '#ffc06a', 0); q.material.depthTest = false; sc.add(ob(new T.DodecahedronGeometry(.34, 0), kamen, x, h + .1, z), o, q); CE.push([o, q]) } let ot = 0; const te = C('#4d4f55'), go = C('#ffd08a');
  zhiv.push((t, dt) => { const l = Math.hypot(ya.x - GORA[0], ya.z - GORA[1]); ot = clamp(ot + (l < 98 && (ya.s > 1.45 || ot > .25) ? dt / 5.5 : -dt / 3), 0, 1); if (!ot && !CE.g) return; CE.g = ot; CE.forEach(([o, q], i) => { const k = gl(i * .085, i * .085 + .12, ot); q.material.opacity = k * (.7 + .1 * Math.sin(t * 2 + i)); o.material.color.lerpColors(te, go, k); o.material.emissive.set('#ffb65c').multiplyScalar(k) }); const k = gl(.86, 1, ot); ve.scale.setScalar(9 + 16 * k); ve.material.opacity = .5 + .35 * k; L.intensity = 30 + 50 * k });
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + ran() * .05, r = 84, x = GORA[0] + Math.cos(a) * r, z = GORA[1] + Math.sin(a) * r, h = zemlya(x, z); if (h > .5) { const o = ob(new T.DodecahedronGeometry(.34 + ran() * .2, 0), M('#e9e4d6'), x, h + .12, z); o.rotation.set(ran() * 3, ran() * 3, 0); sc.add(o) } }
  if (GOST) { const x = 25.5, z = -180.5, k = ob(new T.DodecahedronGeometry(.95, 0), M('#e9e4d6'), x + 2.4, zemlya(x + 2.4, z) + .5, z); sc.add(k, svet(x + 2.4, zemlya(x + 2.4, z) + 1.5, z, 3, '#ffe0a0', .5)); vesh(k, { r: 1.6, ...S }) }
}


function kamni(S, P) {
  S.forEach((v, i) => {
    const q = P[i], g = new T.Group(), j = n => (zer(v.t + n) - .5) * .16, f = new T.Shape(); [[-.66, -.3], [-.72 + j(1), .55], [-.55 + j(2), 1.2], [-.14 + j(3), 1.5], [.36 + j(4), 1.43], [.64 + j(5), 1.02], [.71, .4], [.64, -.3]].forEach(([x, y], n) => n ? f.lineTo(x, y) : f.moveTo(x, y));
    const k = ob(new T.ExtrudeGeometry(f, { depth: .24, bevelEnabled: true, bevelSize: .05, bevelThickness: .06, bevelSegments: 1 }), kamen, 0, 0, -.2), sh = ob(new T.SphereGeometry(.5, 9, 6), sneg, .1, 1.47, -.08); sh.scale.set(1, .22, .42); g.add(k, sh);
    const c = document.createElement('canvas'); c.width = 640; c.height = 560; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; let r = 116, L; for (; r > 44; r -= 4) { x.font = r + 'px Georgia, serif'; L = []; let l = ''; for (const w of v.t.replace(/(^|\s)([а-яёa-z]{1,2})\s/gi, '$1$2\u00a0').split(' ')) { if (x.measureText(l + ' ' + w).width > 600 && l) { L.push(l); l = w } else l = l ? l + ' ' + w : w } L.push(l); if (L.length * r * 1.22 < 540 && L.every(w => x.measureText(w).width < 620)) break } L.forEach((w, n) => x.fillText(w, 320, 280 + (n - (L.length - 1) / 2) * r * 1.22 + r * .33)); const ma = new T.CanvasTexture(c); ma.anisotropy = 4;
    const bm = new T.MeshBasicMaterial({ map: ma, transparent: true, opacity: .4, color: '#45423f', depthWrite: false }), b = ob(new T.PlaneGeometry(1.14, 1), bm, 0, .72, .115); b.renderOrder = 1; g.add(b);
    g.position.set(q.x, HM(q.x, q.z), q.z); g.rotation.y = q.a; g.rotation.z = j(7) * .4; g.scale.setScalar(1.18); sc.add(g); vesh(g, { ...v, r: 1.15, srok: W('Дзен Сада', 'The Zen of the Garden'), mesto: [2.5, 2.1].map(d => ({ x: q.x + Math.sin(q.a) * d - Math.cos(q.a) * 1.25, z: q.z + Math.cos(q.a) * d + Math.sin(q.a) * 1.25 })) }); let w = 0; const a0 = C('#45423f'), a1 = C('#ffd795');
    zhiv.push((t, dt) => { const h = gl(ya.doh + 1.5, ya.doh - 1.5, Math.hypot(ya.x - q.x, ya.z - q.z)); w += (h - w) * Math.min(1, dt * 1.6); bm.opacity = .4 + .6 * w; bm.color.lerpColors(a0, a1, w) });
  });
}


function nahodka(x) {
  if (!x) return; const px = 10.4, pz = -10.5, y = zemlya(px, pz), g = new T.Group();
  if (x.korablik) { const l = ob(new T.CircleGeometry(1.25, 18).rotateX(-Math.PI / 2), new T.MeshPhongMaterial({ color: '#5f7f93', shininess: 90 }), 0, .16, 0); l.scale.z = .72; l.position.y = .2; l.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(HM(px - 1, pz) - HM(px + 1, pz), 2, HM(px, pz - 1) - HM(px, pz + 1)).normalize()); const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute([-.5, .2, 0, 0, 0, .15, 0, 0, -.15, .5, .2, 0, 0, 0, -.15, 0, 0, .15, -.5, .2, 0, 0, .1, .2, 0, 0, .15, .5, .2, 0, 0, 0, .15, 0, .1, .2, -.5, .2, 0, 0, 0, -.15, 0, .1, -.2, .5, .2, 0, 0, .1, -.2, 0, 0, -.15, -.2, .1, 0, .2, .1, 0, 0, .46, 0], 3)); b.computeVertexNormals(); const ko = new T.Mesh(b, new T.MeshLambertMaterial({ color: '#fbf7ea', side: T.DoubleSide, flatShading: true })); ko.position.y = .18; g.add(l, ko); zhiv.push(t => { ko.rotation.y = t * .16; ko.position.x = Math.sin(t * .3) * .3; ko.position.y = .18 + Math.sin(t * 1.2) * .012 }) }
  else { const h = ob(new T.SphereGeometry(.9, 10, 6, 0, 6.2832, 0, 1.3), sneg, 0, -.25, 0); h.scale.y = .62; const b = ob(new T.BoxGeometry(.6, .42, .05), M('#e7cf97'), .12, .36, .1); b.rotation.set(-.5, .4, .35); g.add(h, b) }
  
  g.add(svet(0, .5, 0, 2.3, '#ffd9a0', .35), ob(new T.SphereGeometry(1.35, 8, 6), new T.MeshBasicMaterial({ visible: false }), 0, .4, 0)); g.position.set(px, y, pz); sc.add(g); vesh(g, { r: 1.3, ...x, id: x.korablik ? 'korablik' : 'nahodka' });
}


const ya = { x: -9, z: 12.5, y: 0, a: -.33, b: -.05, v: 0, shag: 0, nx: 0, nz: -1, kuda: -.33, ph: 0, s: 1, doh: 5, st: 0, na: null }, kl = {}; const UG = { k: 0 }; let obz = null, tro = null, shli = 0, karta = 0, kartC = 0, vnutri = false, ot = 4.8; let kShag = 0; addEventListener('popstate', () => { if (karta && !history.state?.karta) raskryt() }); const vhod = k => { vnutri = k; for (const i of ['mir', 'karta', 'zvuk', 'listok']) $(i).inert = k };
const BYL = (() => { try { return JSON.parse(pam.get('mir2-byl')) || {} } catch { return {} } })();
const GER = (() => {
  const g = new T.Group(), te = new T.Group(), ko = M('#6076a3'), me = M('#efe4cf'), ch = M('#2b2a30'), no = [-1, 1].map(s => { const o = ob(new T.SphereGeometry(.085, 7, 5), ch, s * .11, .07, 0); o.scale.set(1, .8, 1.5); g.add(o); return o });
  const kr = ob(new T.TorusGeometry(.315, .052, 5, 12), me, 0, .21, 0); kr.rotation.x = Math.PI / 2; const hv = ob(new T.ConeGeometry(.17, .46, 7), ko, 0, 1.15, .24); hv.rotation.x = 2.25;
  te.add(ob(new T.LatheGeometry([[.29, .17], [.345, .23], [.3, .5], [.23, .8], [.15, 1], [.08, 1.06]].map(p => new T.Vector2(...p)), 9), ko), kr, ob(new T.SphereGeometry(.21, 9, 7), ko, 0, 1.16, .02), hv, ob(new T.TorusGeometry(.155, .048, 5, 11), me, 0, 1.15, -.13), ob(new T.SphereGeometry(.14, 8, 6), ch, 0, 1.15, -.075));
  const ru = (a, b) => { a = new T.Vector3(...a); b = new T.Vector3(...b); const o = ob(new T.CylinderGeometry(.052, .075, a.distanceTo(b), 6), ko); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); return o };
  te.add(ru([.14, .92, 0], [.43, .84, -.16]), ru([-.15, .92, 0], [-.3, .58, .02]), ob(new T.SphereGeometry(.06, 6, 5), me, .45, .84, -.17), ob(new T.SphereGeometry(.06, 6, 5), me, -.31, .55, .02));
  const fo = new T.Group(); fo.position.set(.46, .82, -.18); const ogo = new T.MeshBasicMaterial({ color: '#ffdb9c' }); fo.add(ob(new T.CylinderGeometry(.009, .009, .16, 4), ch, 0, -.08, 0), ob(new T.ConeGeometry(.11, .08, 4), ch, 0, -.18, 0), ob(new T.BoxGeometry(.13, .17, .13), ogo, 0, -.3, 0), ob(new T.BoxGeometry(.16, .03, .16), ch, 0, -.4, 0));
  const or = svet(0, -.3, 0, 1.7, '#ffb65c', .8); or.material.depthTest = false; const L = new T.PointLight('#ffab55', 4, 14, 1.3); L.position.set(.12, .55, -.25); fo.add(or, L); te.add(fo); g.add(te); g.scale.setScalar(1.14); sc.add(g); const mat = new Set(); g.traverse(o => o.material && mat.add(o.material)); return { g, te, no, fo, or, L, mat, net: false };
})();
const YA = { o: GER.g, r: 0, t: W('Это ты', 'This is you'), pod: W('У тебя в руке свет. Постой — он станет шире, и то, что рядом, проснётся. Побежишь — сожмётся.', 'You carry a light. Stand still and it grows, and whatever is near wakes up. Run and it shrinks.') }; GER.g.userData.v = YA;

const SLED = (() => { const N = 460, ge = new T.CircleGeometry(.1, 8).rotateX(-Math.PI / 2); ge.scale(.85, 1, 1.5); const m = new T.InstancedMesh(ge, new T.MeshLambertMaterial({ color: '#7f88a3', transparent: true, opacity: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), N), mm = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(); m.count = 0; m.frustumCulled = false; m.renderOrder = 1; sc.add(m); let i = 0; return (x, z, a, s) => { const px = x + Math.cos(a) * .12 * s, pz = z - Math.sin(a) * .12 * s, h = HM(px, pz); if (naPirse(px, pz) || h < .55 || golo(px, pz) > .5) return; Y.set(HM(px - .3, pz) - HM(px + .3, pz), .6, HM(px, pz - .3) - HM(px, pz + .3)).normalize(); Z.set(Math.sin(a), 0, Math.cos(a)); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); mm.makeBasis(X, Y, Z); mm.setPosition(px, h + .03, pz); m.setMatrixAt(i % N, mm); i++; m.count = Math.min(i, N); m.instanceMatrix.needsUpdate = true } })();
if (GOST) { const c = new T.CatmullRomCurve3(TROPY[0].map(([x, z]) => new T.Vector3(x, 0, z))), L = c.getLength(); let n = 0; for (let d = L; d > 0; d -= .8) { const p = c.getPointAt(d / L), v = c.getTangentAt(d / L); if (p.x > -9.5) break; SLED(p.x, p.z, Math.atan2(v.x, v.z), n++ % 2 ? 1 : -1) } }
const ME = svet(0, 0, 0, 1.3, '#ffd9a0', 0); sc.add(ME); const metka = (x, z) => { ME.position.set(x, vys(x, z) + .12, z); ME.material.opacity = .9 };
const OTM = svet(0, 0, 0, 1, '#ffe2ac', 0); OTM.material.depthTest = false; sc.add(OTM);
const ugol = a => Math.atan2(Math.sin(a), Math.cos(a));
const mozhno = (x, z) => { if (naPirse(x, z)) return true; const h = zemlya(x, z); if (h < .42) return false; if (GOST && Math.hypot(x - GORA[0], z - GORA[1]) < 85) return false; for (const o of VESHI) { if (Math.hypot(o.position.x - x, o.position.z - z) < o.userData.v.r * .78 && o.position.y > .3) return false } const a = Math.floor(x / 6), b = Math.floor(z / 6); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const d of LES[(a + i) + ',' + (b + j)] || []) if (Math.hypot(d[0] - x, d[1] - z) < d[2]) return false; return true };
addEventListener('keydown', e => { if (vnutri) { if (e.key === 'Escape') nazad(); return } if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('button,a') && /Enter|Space/.test(e.code)) return; kl[e.code] = 1; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.code === 'Escape') karta ? raskryt() : zakryt(); if (e.code === 'KeyM') raskryt(); if (e.code === 'Enter' && blizh && !$('listok').classList.contains('est')) { blizh.doska ? podoyti(blizh) : vzyat(blizh); e.preventDefault() } });
addEventListener('keyup', e => { kl[e.code] = 0; if (/Meta|Control|Alt/.test(e.key)) for (const k in kl) kl[k] = 0 }); addEventListener('blur', () => { for (const k in kl) kl[k] = 0 });
const luch = new T.Raycaster(), mys = new T.Vector2(); let tyan = null, blizh = null;
const podMys = e => { const zem = zemlyaPod(e), do_ = zem.dal + 1.6; mys.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); luch.setFromCamera(mys, kam); luch.far = 60; const r = luch.intersectObjects(GER.net ? VESHI : [...VESHI, GER.g], true).filter(i => i.object.type !== 'Sprite' && i.distance < do_).map(i => { let o = i.object; while (o && !o.userData.v) o = o.parent; return [o?.userData.v, i] }), g = r.find(([v]) => v === YA), v = r.find(([v, i]) => v && v !== YA && (!g || i.distance < g[1].distance + 14)) || g; podMys.uv = v?.[1].uv; return v?.[0] || null };

$('mir').addEventListener('touchend', e => e.cancelable && e.preventDefault(), { passive: false });
const palcy = new Set();
$('mir').addEventListener('pointerdown', e => { zvukVkl(); palcy.add(e.pointerId); if (palcy.size > 1) { tyan = null; derzh = 0; return } tyan = { x: e.clientX, y: e.clientY, a: ya.a, b: ya.b, d: 0 }; $('mir').setPointerCapture(e.pointerId); $('mir').focus() });
$('mir').addEventListener('pointermove', e => { if (tyan) { tyan.cx = e.clientX; tyan.cy = e.clientY; if (derzh) return; const dx = e.clientX - tyan.x, dy = e.clientY - tyan.y; tyan.d = Math.max(tyan.d, Math.hypot(dx, dy)); if (tyan.d > 6 && !karta && !smotret.na) { ya.vzor = null; ya.b0 = undefined; ya.a = tyan.a + dx * .0042; ya.b = clamp(tyan.b + dy * .0034, -1.1, .9); $('mir').className = 'tyanu' } } else if (!palcy.size) $('mir').className = podMys(e) ? 'vesh' : '' });
$('mir').addEventListener('pointercancel', e => { palcy.delete(e.pointerId); tyan = null; $('mir').className = '' });
$('mir').addEventListener('contextmenu', e => e.preventDefault());
$('mir').addEventListener('pointerup', e => { palcy.delete(e.pointerId); if (au && zvOn && au.state === 'suspended') au.resume(); const t = tyan, dz = derzh; tyan = null; derzh = 0; $('mir').className = ''; if (!t || t.d > 6 || dz) return; if (karta) { luch.setFromCamera(mys.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), kam); const o = luch.ray, k = -(o.origin.y - 1.5) / o.direction.y, x = o.origin.x + o.direction.x * k, z = o.origin.z + o.direction.z * k; for (let r = 0; r < 14; r += .7) for (let a = 0; a < 6.28; a += .5) if (mozhno(x + Math.cos(a) * r, z + Math.sin(a) * r)) { perenesti(x + Math.cos(a) * r, z + Math.sin(a) * r, ya.a); return } return } const v = podMys(e); if (v === YA && pokazat.v === YA) { zakryt(); idti(ya.x - Math.sin(ya.a) * 6, ya.z - Math.cos(ya.a) * 6); return } if (v) { if (v.doska && smotret.na === v) { if (podMys.uv) v.palec?.(podMys.uv.x, 1 - podMys.uv.y); return } if (!v.doska && (v === YA || Math.hypot(v.o.position.x - ya.x, v.o.position.z - ya.z) < v.r + 3.4)) { cel0 = null; vzyat(v) } else podoyti(v) } else { if ($('listok').classList.contains('est')) { zakryt(); return } const q = zemlyaPod(e); if (q) idti(q.x, q.z) } });
const vzyat = v => { if (v !== YA) ya.na = v.o.position; v.doska ? smotret(v) : pokazat(v) };

const naVidu = v => { const H = innerHeight, S = innerWidth, lezha = H < 700 && S > H; ya.b0 ??= ya.b; ya.vzor = { o: v.o.position, dy: v.mir ? 1.35 : .8, x: lezha ? .24 : S < H ? .7 : .61, y: lezha ? .5 : Math.max(.2, (H - $('listok').offsetHeight - 50) / 2 / H + .03), t: 0 } };
function vzor(dt, idyot) {
  const q = ya.vzor, k = Math.min(1, dt * 2.6); q.t += dt; if (karta || q.t > 4 || tyan && tyan.d > 6 || q.o && idyot) { ya.vzor = null; return } if (!q.o) { ya.b += (q.b - ya.b) * k; return }
  const r = ugol(Math.atan2(ya.x - q.o.x, ya.z - q.o.z) - ya.a); if (Math.abs(r) > .8) { ya.a += r * k; return } const v = kam.fov * Math.PI / 180, h = 2 * Math.atan(Math.tan(v / 2) * kam.aspect); vp.set(q.o.x, q.o.y + q.dy, q.o.z).project(kam);
  ya.a -= ((vp.x + 1) / 2 - q.x) * h * k; ya.b = clamp(ya.b - ((1 - vp.y) / 2 - q.y) * v * k, -.85, .9);
}

const smotret = v => { smotret.na = v; v.listok(); poshli(3); v.vid = v.poza(); zvon(v) }; smotret.na = null; let vidC = 0, vidP = null;
function vidNa(p, a, w, h) { const H = innerHeight, S = innerWidth, l = $('listok'), bok = H < 700 && S > H, x1 = bok ? S - l.offsetWidth - 20 : S, y0 = bok ? 8 : 58, y1 = bok ? H - 8 : H - l.offsetHeight - 44, tv = Math.tan(kam.fov * Math.PI / 360), px = Math.min((x1 - 12) * .97 / w, (y1 - y0) * .98 / h, 430), D = H / (2 * tv * px), cx = x1 / S - 1, cy = 1 - (y0 + y1) / H, bx = -cx * D * tv * S / H, X = p.x + Math.sin(a) * D + Math.cos(a) * bx, Z = p.z + Math.cos(a) * D - Math.sin(a) * bx, Y = p.y - cy * D * tv, y = Math.max(Y, HM(X, Z) + .45); return { x: X, y, z: Z, a, b: -Math.atan((y - Y) / D) } }
const ryadom = (v, a0) => { const o = v.o.position; if (o.x < PIR.x0 && o.y < .3) return { x: clamp(o.x + 1.6, PIR.x1 + .9, PIR.x0 - 1.2), z: PIR.z + Math.sign(o.z - PIR.z) * .75 }; for (let r = v.r + .45; r < 13; r += .7) for (const k of [.6, -.6, 0, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6, 3.14]) { const x = o.x + Math.cos(a0 + k) * r, z = o.z + Math.sin(a0 + k) * r; if (mozhno(x, z)) return { x, z } } return null };
function podoyti(v) { zakryt(); if (v.mesto) { const d = q => Math.hypot(q.x - ya.x, q.z - ya.z), q = v.mesto.filter(q => mozhno(q.x, q.z)).sort((a, b) => d(a) - d(b))[0]; if (q) return d(q) < .7 ? vzyat(v) : idti(q.x, q.z, v) } const o = v.o.position, p = ryadom(v, Math.atan2(ya.z - o.z, ya.x - o.x)); if (!p) return vzyat(v); idti(p.x, p.z, v) }
function idti(x, z, v) { const n = naPirse(x, z), s = naPirse(ya.x, ya.z); cel0 = { x, z, t: 0, v }; if (n !== s) cel0 = { x: PIR.x0 + 4.4, z: PIR.z, t: 0, dal: cel0 }; metka(x, z) }
function kVeshi(v) { const o = v.o.position, p = ryadom(v, Math.atan2(12 - o.z, -9 - o.x)); zakryt(); if (!p) return; perenesti(p.x, p.z, Math.atan2(p.x - o.x, p.z - o.z) + .34, -.12); ya.na = o }
function perenesti(x, z, a, b = -.05) { obz = null; Object.assign(ya, { x, z, a, b, kuda: a, v: 0, na: null, vzor: null, b0: undefined }); ya.y = vys(x, z) + 1.66; cel0 = null; karta = 0; $('karta').ariaPressed = false; if (TROPA.length) TROPA.push(null); sled(1) }
let cel0 = null, derzh = 0, dolgo = 0; const zemlyaPod = e => { luch.setFromCamera(mys.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), kam); const o = luch.ray.origin, d = luch.ray.direction; for (let r = 1; r < 90; r += .5) { const x = o.x + d.x * r, z = o.z + d.z * r; if (o.y + d.y * r < vys(x, z) + .05) return { x, z, dal: r } } const r = 24; return { x: o.x + d.x * r, z: o.z + d.z * r, dal: 1e9 } };


const el = (t, c, s) => { const n = document.createElement(t); if (c) n.className = c; if (s !== undefined) n.textContent = s; return n };
function pokazat(v) {
  const l = $('listok'), z = el('button', 'zakr', '×'), k = el('div', 'knop'), P = (t, c = '') => t && l.append(el('p', c, t)), B = (t, f) => { const b = el('button', '', t); b.onclick = f; k.append(b); return b }, A = (t, u) => { const a = el('a', '', t); a.href = u; if (!/^mailto/.test(u)) { a.target = '_blank'; a.rel = 'noopener' } k.append(a) };
  smotret.na = null; pokazat.v = v; l.className = v.recept ? 'recept' : ''; l.replaceChildren(); z.ariaLabel = W('Закрыть', 'Close'); z.onclick = zakryt; l.append(z, el('h2', '', v.t)); P(v.pod); if (v.recept) { const d = el('dl'); for (const [a, c] of v.recept) d.append(el('dt', '', a), el('dd', '', c.t), el('dd', 'tiho', c.gl)); l.append(d) } P(v.srok, 'srok'); P(v.txt); P(v.dop, 'srok'); if (v.vopros) P(W('Вопрос к тебе: ', 'A question for you: ') + v.vopros[0].toLowerCase() + v.vopros.slice(1), 'vopros');
  for (const q of v.delo || []) B(q.t, q.f); if (v.igra) B(v.kn, () => voyti(v)); else if (v.url) A(v.kn + ' ↗', v.url); for (const q of v.puti || []) B(q.doska ? W('Опыт: ', 'Experiment: ') + q.t.toLowerCase() : '→ ' + q.t, () => q.doska ? podoyti(q) : kVeshi(q)); for (const q of v.ssylki || []) q.igra ? B(q.t, () => voyti({ ...q, o: v.o, posle: () => pokazat(v) })) : A(q.t + ' ↗', q.url);
  if (v.istoriya?.length > 1) B(W('Как он менялся', 'How it changed'), () => { l.replaceChildren(z, el('h2', '', v.t), el('p', 'srok', W('Версии этого мира, от первой к последней.', 'Versions of this world, from the first to the latest.'))); const o = el('ol'); for (const t of v.istoriya) o.append(el('li', '', t)); k.replaceChildren(); B(W('← назад', '← back'), () => pokazat(v)); l.append(o, k) });
  if (v.otvet && v.vopros) A(W('Ответить письмом', 'Answer by email'), 'mailto:hello@fanarlabs.com?subject=' + encodeURIComponent(v.t) + '&body=' + encodeURIComponent(v.vopros + '\n\n'));
  if (k.children.length) l.append(k); l.classList.add('est'); poshli(3); zvon(v); if (v.o && v !== YA && Math.hypot(v.o.position.x - ya.x, v.o.position.z - ya.z) < 30) naVidu(v);
}
const zakryt = () => { if (ya.b0 !== undefined) { ya.vzor = { b: ya.b0, t: 0 }; ya.b0 = undefined } $('listok').classList.remove('est'); smotret.na = null; pokazat.v?.zakryto?.(); pokazat.v = null };
const luchik = k => { const p = new T.Vector3(0, -.3, 0); GER.fo.localToWorld(p); p.project(kam); const l = $('luch'), v = p.z < 1 && Math.abs(p.x) < 1.2 && Math.abs(p.y) < 1.2; l.style.setProperty('--x', (v ? (p.x + 1) * 50 : 50) + '%'); l.style.setProperty('--y', (v ? (1 - p.y) * 50 : 60) + '%'); l.className = k };

let au = null, gr = null, zvOn = pam.get('mir2-zvuk') !== '0', vet, vod;
function zvukVkl() { if (au || !zvOn) return; au = new AudioContext(); gr = au.createGain(); gr.gain.value = 0; gr.gain.linearRampToValueAtTime(.55, au.currentTime + 3); gr.connect(au.destination); const b = au.createBuffer(1, au.sampleRate * 4, au.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .09; d[i] = l } const sh = (f, q) => { const s = au.createBufferSource(); s.buffer = b; s.loop = true; const fi = au.createBiquadFilter(); fi.type = 'bandpass'; fi.frequency.value = f; fi.Q.value = q; const g = au.createGain(); g.gain.value = 0; s.connect(fi).connect(g).connect(gr); s.start(0, Math.random() * 3); return { fi, g } }; vet = sh(330, .7); vod = sh(620, .5); stek() }
const tish = k => { if (!gr) return; const g = gr.gain, t = au.currentTime, v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); g.linearRampToValueAtTime(k * .55, t + .8) };
function nota(f, g, d = 2.6) { const o = au.createOscillator(), o2 = au.createOscillator(), a = au.createGain(), t = au.currentTime; o.frequency.value = f; o2.frequency.value = f * 2.76; const a2 = au.createGain(); a2.gain.value = .22; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); o2.connect(a2).connect(a); a.connect(gr); o.start(); o2.start(); o.stop(t + d); o2.stop(t + d) }
const LAD = [523.25, 587.33, 698.46, 783.99, 880, 1046.5];
function stek() { if (au && !vnutri && au.state === 'running') { const k = gl(40, 8, Math.hypot(ya.x - LAB[0], ya.z - LAB[1])); if (k > .03) nota(LAD[Math.floor(Math.random() * 6)], .05 * k) } setTimeout(stek, 900 + Math.random() * 2600) }
let shb = null; function hrust() { if (!au || !zvOn || vnutri || au.state !== 'running') return; const der = naPirse(ya.x, ya.z); if (!shb) { shb = au.createBuffer(1, au.sampleRate * .16 | 0, au.sampleRate); const d = shb.getChannelData(0), n = d.length; for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / (n * .08)) * Math.pow(1 - i / n, 2.2) * (Math.sin(i * .021) * Math.sin(i * .0037) > .1 ? 1 : .35) } const s = au.createBufferSource(), f = au.createBiquadFilter(), g = au.createGain(); s.buffer = shb; s.playbackRate.value = (der ? .42 : .9) + Math.random() * .22; f.type = der ? 'lowpass' : 'bandpass'; f.frequency.value = der ? 420 : 1400 + Math.random() * 500; f.Q.value = .7; g.gain.value = der ? .3 : .11; s.connect(f).connect(g).connect(gr); s.start() }
let meb = null; function mel() { if (!au || !zvOn || vnutri || au.state !== 'running') return; if (!meb) { meb = au.createBuffer(1, au.sampleRate * .07 | 0, au.sampleRate); const d = meb.getChannelData(0), n = d.length; for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3) } const s = au.createBufferSource(), f = au.createBiquadFilter(), g = au.createGain(); s.buffer = meb; s.playbackRate.value = .8 + Math.random() * .5; f.type = 'bandpass'; f.frequency.value = 2600 + Math.random() * 900; f.Q.value = .9; g.gain.value = .07; s.connect(f).connect(g).connect(gr); s.start() }
const zvon = v => au && zvOn && nota(LAD[Math.floor(zer(v.t) * 6)] / 2, .09, 1.6);
$('zvuk').style.opacity = zvOn ? 1 : .45; $('zvuk').onclick = () => { if (zvOn && !au) { zvukVkl(); $('mir').focus(); return } zvOn = !zvOn; pam.set('mir2-zvuk', zvOn ? 1 : 0); $('zvuk').style.opacity = zvOn ? 1 : .45; if (zvOn) { zvukVkl(); au?.resume(); tish(1) } else au?.suspend(); $('mir').focus() };
document.addEventListener('visibilitychange', () => au && (document.hidden ? au.suspend() : zvOn && au.resume()));


const TROPA = [], vp = new T.Vector3(), naiti = i => VESHI.map(o => o.userData.v).find(v => v.id === i || v.k === i), pro = (x, y, z) => { vp.set(x, y, z).project(kam); return [(vp.x + 1) / 2 * innerWidth, (1 - vp.y) / 2 * innerHeight] };
function sled(s) { const p = TROPA[TROPA.length - 1]; if (s || !p || Math.hypot(p[0] - ya.x, p[2] - ya.z) > 2.2) { TROPA.push([ya.x, vys(ya.x, ya.z) + .3, ya.z]); if (TROPA.length > 700) TROPA.shift() } }
let KAR = null;
function sdelatKartu(lodki, miry, svyazi, svoi, lab = {}) {
  const sv = (t, a) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); $('niti').append(e); return e }, mn = a => Math.min(...a.map(x => x.d)), dv = n => davno(n).replace(/ /g, '\u00a0');
  const ms = [[W('Мосты', 'Bridges'), GOST ? W(skl(lodki.length, 'работа', 'работы', 'работ') + ' · новая ' + dv(mn(lodki)), lodki.length + ' works · the latest ' + dv(mn(lodki))) : svoi.mosty, [-60, 0, 42], [-39, 9, 1.5, -.06], [-62, 1, 14]],
    [W('Игровая лаборатория', 'Game Lab'), W(skl(miry.length, 'мир', 'мира', 'миров') + (lab.opyty?.length ? ' · ' + skl(lab.opyty.length, 'опыт', 'опыта', 'опытов') : '') + ' · работали ' + dv(lab.LD), miry.length + ' worlds' + (lab.opyty?.length ? ' · ' + lab.opyty.length + ' experiments' : '') + ' · last worked on ' + dv(lab.LD)), [LAB[0] + 56, 0, LAB[1] - 52], [23.5, -12.5, -.82, -.1], [LAB[0] + 14, 1, LAB[1] - 14]],
    [W('Синай', 'Sinai'), GOST ? W('закон Сада · гостям закрыт', 'the law of the Garden · closed to guests') : svoi.sinaj, [GORA[0], 86, GORA[1]], [24.3, -171, -.02, .2], [GORA[0], 55, GORA[1]]]].map(([t, s, p, k, c]) => { const b = el('button', 'mesto'); b.append(el('b', '', t), el('span', '', s)); b.onclick = () => perenesti(...k); $('mesta').append(b); return [b, p, c, sv('path', { class: 'vynos' })] });
  const tr = sv('path', { class: 'tropa' }), ni = svyazi.map(s => { const a = naiti(s.a), b = naiti(s.b); if (!a || !b) return null; const p = sv('path', { class: 'nit', pathLength: 1 }), d = el('button', 'uzel'); d.ariaLabel = a.t + ' — ' + b.t; d.onclick = () => pokazat({ t: a.t + ' ↔ ' + b.t, pod: s.t, puti: [a, b] }); $('mesta').append(d); return [a.o.position, b.o.position, p, d] }).filter(Boolean);
  const tu = el('div', 'tut', W('ты', 'you')); $('mesta').append(tu);
  const S = [W('снег — здесь давно не работали', 'snow: nobody has worked here for a while'), W('тёплый свет — здесь кто-то есть или был недавно', 'warm light: somebody is here, or was lately'), GOST ? W('лодка — работа вышла к людям', 'boat: a work that is out in the world') : svoi.voda]; if (lab.opyty?.length) S.push(W('доска у мира — он чему-то научил', 'a board by a world: it taught us something')); if (ni.length) S.push(W('линия — вещи связаны, нажми на точку', 'line: two things are connected, tap the dot')); S.push(W('нажми на место — окажешься там', 'tap a place to go there')); $('slovar').append(...S.map(x => el('p', /нажми|tap/.test(x) ? 'zhmi' : '', x)));
  if (GOST) for (let x = PIR.x1 + 1; x < -44; x += 2.2) TROPA.push([x, PIR.y + .3, PIR.z]); if (GOST) { const c = new T.CatmullRomCurve3(TROPY[0].map(([x, z]) => new T.Vector3(x, 0, z))); for (let u = 1; u > 0; u -= .03) { const p = c.getPointAt(u); if (p.x > -10) break; TROPA.push([p.x, vys(p.x, p.z) + .3, p.z]) } } sled(1); KAR = { ms, tr, ni, tu };
}
function mestaNaKarte() {
  const e = !!karta && kartC > .8; if (!KAR) return; if (e !== KAR.e) { KAR.e = e; document.body.classList.toggle('sverhu', e) } if (!e) return;
  const niz = innerHeight - $('slovar').offsetHeight - 22;
  const plity = [];
  for (const [b, p, c, l] of KAR.ms) { const [x, y] = pro(...p), [u, v] = pro(...c), w = b.offsetWidth / 2 + 8, h = b.offsetHeight / 2, X = clamp(x, w, innerWidth - w), Y = clamp(y, 58 + h, niz - h); b.style.left = X + 'px'; b.style.top = Y + 'px'; plity.push([X - w + 8, Y - h, X + w - 8, Y + h]); l.setAttribute('d', `M${X.toFixed(1)} ${Y.toFixed(1)}L${u.toFixed(1)} ${v.toFixed(1)}`) }
  const zan = [];
  for (const [a, b, p, d] of KAR.ni) {
    const [x1, y1] = pro(a.x, a.y + 1.5, a.z), [x2, y2] = pro(b.x, b.y + 1.5, b.z), l = Math.hypot(x2 - x1, y2 - y1), cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 - l * .32, tk = u => [(1 - u) ** 2 * x1 + 2 * u * (1 - u) * cx + u * u * x2, (1 - u) ** 2 * y1 + 2 * u * (1 - u) * cy + u * u * y2]; p.setAttribute('d', `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
    let t = null, m = -1; for (const u of [.5, .38, .62, .27, .73, .16, .84]) { const q = tk(u), r = Math.min(99, ...zan.map(z => Math.hypot(z[0] - q[0], z[1] - q[1])), ...plity.map(p => Math.hypot(Math.max(p[0] - q[0], 0, q[0] - p[2]), Math.max(p[1] - q[1], 0, q[1] - p[3])) + 18)); if (r > m + 1) { m = r; t = q } if (m >= 44) break } zan.push(t); d.style.left = t[0] + 'px'; d.style.top = t[1] + 'px';
  }
  let s = '', m = 1; for (const q of TROPA) { if (!q) { m = 1; continue } const [x, y] = pro(...q); s += (m ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1); m = 0 } KAR.tr.setAttribute('d', s);
  const [x, y] = pro(ya.x, vys(ya.x, ya.z) + 1, ya.z); const pod = plity.some(p => x + 40 > p[0] && x + 10 < p[2] && y - 4 > p[1] && y - 28 < p[3]), nizhe = pod && plity.find(p => x + 40 > p[0] && x + 10 < p[2] && y + 30 > p[1] && y < p[3]); KAR.tu.style.left = x + 'px'; KAR.tu.style.top = (nizhe ? nizhe[3] + 30 : pod ? y + 30 : y) + 'px';
}
const raskryt = () => { if (ya.b0 !== undefined) { ya.b = ya.b0; ya.b0 = undefined } else if (ya.vzor && !ya.vzor.o) ya.b = ya.vzor.b; ya.vzor = null; karta = karta ? 0 : 1; ya.a = ugol(ya.a); ya.kuda = ugol(ya.kuda); cel0 = null; zakryt(); poshli(3); $('karta').ariaPressed = !!karta; $('mir').focus() }; $('karta').onclick = raskryt; $('karta').ariaLabel = W('Карта', 'Map');


function razmer() { rend.setSize(innerWidth, innerHeight, false); kam.aspect = innerWidth / innerHeight; kam.fov = innerWidth < innerHeight ? 74 : 62; kam.updateProjectionMatrix() } addEventListener('resize', () => { razmer(); const v = smotret.na; if (v) v.vid = v.poza() }); razmer();
let pr = performance.now(), vsego = 0, kadrov = 0;
const svob = (x, z) => { for (const o of VESHI) if (o.position.y > .3 && Math.hypot(o.position.x - x, o.position.z - z) < o.userData.v.r * .9) return false; const a = Math.floor(x / 6), b = Math.floor(z / 6); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const d of LES[(a + i) + ',' + (b + j)] || []) if (Math.hypot(d[0] - x, d[1] - z) < d[2] * 1.5) return false; return true };
const poshli = dt => { shli += dt; if (shli > 2.5) $('shag').style.opacity = 0 };
function shag(dt, t) {
  if (karta !== kShag) { kShag = karta; if (karta) history.pushState({ karta: 1 }, ''); else if (history.state?.karta) history.back() }
  const f = (kl.ArrowUp || kl.KeyW ? 1 : 0) - (kl.ArrowDown || kl.KeyS ? 1 : 0), bok = (kl.ArrowRight || kl.KeyD ? 1 : 0) - (kl.ArrowLeft || kl.KeyA ? 1 : 0), G = Math.hypot(ya.x - GORA[0], ya.z - GORA[1]); let sam = 0, upor = 0, beg = kl.ShiftLeft || kl.ShiftRight;
  if (obz) { if (tyan || f || bok || cel0 || karta) obz = null; else { obz.t += dt; const k = gl(0, 6.5, obz.t); ya.a = obz.a + (UG.k - obz.a) * k; if (k >= 1) obz = null } }
  if (smotret.na && (f || bok || derzh || (tyan && tyan.d > (PAL ? 110 : 40)))) zakryt(); if (f || bok) cel0 = null; if (tyan && !derzh && tyan.d < 8 && !karta && !smotret.na && performance.now() - (tyan.n ||= performance.now()) > 300) { derzh = 1; dolgo = 0; cel0 = null; zakryt() } if (!tyan) derzh = 0;
  if (derzh) { const q = zemlyaPod({ clientX: tyan.cx ?? tyan.x, clientY: tyan.cy ?? tyan.y }), dx = q.x - ya.x - Math.cos(ya.a) * .55, dz = q.z - ya.z + Math.sin(ya.a) * .55, l = Math.hypot(dx, dz); dolgo += dt; if (l > .5) { ya.nx = dx / l; ya.nz = dz / l; sam = 1; beg = dolgo > 1.6 && l > 5 } }
  else if (cel0) { const dx = cel0.x - ya.x, dz = cel0.z - ya.z, l = Math.hypot(dx, dz); cel0.t += dt; if (l < (cel0.m ?? 1e9) - .12) { cel0.m = l; cel0.st = 0 } else cel0.st = (cel0.st || 0) + dt; if (l < .45 || cel0.t > 40 || cel0.st > 2.4) { const v = cel0.v; cel0 = l < 1.2 && cel0.dal || null; if (v) vzyat(v) } else { ya.nx = dx / l; ya.nz = dz / l; sam = 1; beg = l > 11 || !!cel0.dal || (ya.v > 4.8 && l > 3.5) } }
  const ot_ = !smotret.na && pokazat.v !== YA && pokazat.v?.o; if (ot_) { OTM.position.set(ot_.position.x, ot_.position.y + (pokazat.v.mir ? 1.3 : .7), ot_.position.z); OTM.scale.setScalar(pokazat.v.r * 2.5) } OTM.material.opacity += ((ot_ ? .36 + .1 * Math.sin(t * 2.4) : 0) - OTM.material.opacity) * Math.min(1, dt * 2.6);
  if (ya.vzor) vzor(dt, f || bok || sam);
  if (sam && !karta) { poshli(dt); if (!tyan || derzh) { ya.a += ugol(Math.atan2(-ya.nx, -ya.nz) - ya.a) * Math.min(1, dt * (derzh ? 1.3 : .95)); ya.b += ((G < 125 ? .17 : -.06) - ya.b) * Math.min(1, dt * .4) } }
  if ((f || bok) && !karta) { ya.nx = -Math.sin(ya.a) * f + Math.cos(ya.a) * bok; ya.nz = -Math.cos(ya.a) * f - Math.sin(ya.a) * bok; const n = Math.hypot(ya.nx, ya.nz); ya.nx /= n; ya.nz /= n; ya.a -= bok * dt * 1.25; poshli(dt); if ($('listok').classList.contains('est') && ya.v > 2) zakryt() }
  const cel = (f || bok || sam) && !karta ? (beg ? 7 : 3.4) : 0; ya.v += (cel - ya.v) * Math.min(1, dt * (cel ? 5 : 9));
  if (ya.v > .02 && !karta) { const s = ya.v * dt, sk = vys(ya.x + ya.nx, ya.z + ya.nz) - vys(ya.x, ya.z), q = s * clamp(1.05 - Math.max(0, sk) * .42, .5, 1), vp2 = (a, b) => mozhno(ya.x + a * .45, ya.z + b * .45) && mozhno(ya.x + a * .95, ya.z + b * .95); let nx = ya.nx, nz = ya.nz, d = 0;
    const cherta = GOST && Math.hypot(ya.x + nx * 1.3 - GORA[0], ya.z + nz * 1.3 - GORA[1]) < 86 && (nx * (GORA[0] - ya.x) + nz * (GORA[1] - ya.z)) / G > .3;
    if (sam && !cherta && !vp2(nx, nz)) poisk: for (const k of [.4, .75, 1.1, 1.45, 1.8, 2.15]) for (const b of [ya.ob || 1, -(ya.ob || 1)]) { const c = Math.cos(k * b), g = Math.sin(k * b), a = ya.nx * c - ya.nz * g, e = ya.nx * g + ya.nz * c; if (vp2(a, e)) { nx = a; nz = e; ya.ob = b; break poisk } }
    ya.mx = nx; ya.mz = nz; const x = ya.x + nx * q, z = ya.z + nz * q; if (cherta) { upor = 1; ya.v = 0; const v = cel0?.v; cel0 = null; if (v) vzyat(v) } else if (mozhno(x, z)) { ya.x = x; ya.z = z; d = 1 } else if (mozhno(x, ya.z)) { ya.x = x; d = Math.abs(nx) } else if (mozhno(ya.x, z)) { ya.z = z; d = Math.abs(nz) } if (sam && !cherta && d < .05) { upor = 1; ya.v = 0 } ya.shag += q; const p0 = Math.floor(ya.ph / Math.PI); ya.ph += q * d * Math.PI / (.66 + .09 * ya.v); const p1 = Math.floor(ya.ph / Math.PI); if (p1 > p0) { SLED(ya.x, ya.z, ya.kuda, p1 % 2 ? 1 : -1); hrust(); sled() } }
  
  ya.st = ya.v < .3 || upor ? ya.st + dt : 0; const hs = ya.st ? 1 + 1.15 * gl(.5, 4, ya.st) : ya.v > 4.8 ? .42 : 1; ya.s += (hs - ya.s) * Math.min(1, dt * (hs > ya.s ? 1.3 : 3)); ya.doh = 2.5 + 2.7 * ya.s;
  
  if (G > 112) ya.sam = 0; if (tyan && tyan.d > 6) ya.sam = 1; if (G > 83 && G < 98 && ya.st > .8 && !ya.sam && !(tyan && !derzh) && !karta) { ya.a += ugol(Math.atan2(ya.x - GORA[0], ya.z - GORA[1]) - .03 - ya.a) * Math.min(1, dt * .8); ya.b += (.21 - ya.b) * Math.min(1, dt * .8) }
  if (ya.v > .4 && ya.na && !cel0) ya.na = null;
  const A = clamp(ya.v / 2, 0, 1), ku = ya.v > .3 ? Math.atan2(-(ya.mx ?? ya.nx), -(ya.mz ?? ya.nz)) : ya.na ? Math.atan2(ya.x - ya.na.x, ya.z - ya.na.z) : ya.kuda, mi = .05 * Math.sin(t * 11) + .04 * Math.sin(t * 17.3); ya.kuda += ugol(ku - ya.kuda) * Math.min(1, dt * 8);
  const yg = naPirse(ya.x, ya.z) ? Math.max(PIR.y, HM(ya.x, ya.z)) : HM(ya.x, ya.z); GER.g.position.set(ya.x, GER.g.position.y + (yg - GER.g.position.y) * Math.min(1, Math.abs(yg - GER.g.position.y) > 2 ? 1 : dt * 14), ya.z); GER.g.rotation.y = ya.kuda;
  GER.no.forEach((o, i) => { const p = ya.ph + i * Math.PI; o.position.z = -Math.sin(p) * .17 * A; o.position.y = .07 + Math.max(0, Math.cos(p)) * .1 * A }); GER.te.position.y = Math.abs(Math.sin(ya.ph)) * .045 * A; GER.te.rotation.set(-(.03 + .018 * ya.v) * A, 0, Math.sin(ya.ph) * .045 * A); GER.te.scale.y = 1 + Math.sin(t * 1.7) * .008 * (1 - A); GER.fo.rotation.set(Math.sin(ya.ph * .5 + .4) * .24 * A + Math.sin(t * 1.3) * .03, 0, Math.cos(ya.ph * .5) * .14 * A);
  GER.L.intensity = 2.5 * ya.s * (1 + mi) * (1 - den * .5); GER.L.distance = 9 + 7 * ya.s; GER.or.scale.setScalar((1.1 + .7 * ya.s) * (1 + mi) * (1 + kartC * 11)); GER.or.material.opacity = (.82 - den * .35) * (1 - .32 * Math.max(0, ya.s - 1)); ME.material.opacity = Math.max(0, ME.material.opacity - dt * 1.1);
  
  const y = vys(ya.x, ya.z) + 1.66; ya.y += (y - ya.y) * Math.min(1, dt * 9); kartC += (karta - kartC) * Math.min(1, dt * 2.6);
  const st = innerWidth < innerHeight, fx = -Math.sin(ya.a), fz = -Math.cos(ya.a), cb = Math.cos(ya.b), px = ya.x - fz * .55, pz = ya.z + fx * .55; let D = st ? 5.7 : 4.9; const D0 = D; while (D > 3.1 && !(svob(px - fx * cb * D, pz - fz * cb * D) && svob(px - fx * cb * D * .6, pz - fz * cb * D * .6))) D -= .3; ot += (D - ot) * Math.min(1, dt * (D < ot ? 8 : 1.6));
  const kx = px - fx * cb * ot, kz = pz - fz * cb * ot, ky = Math.max(ya.y + .62 + (D0 - ot) * .45 - Math.sin(ya.b) * ot, Math.max(vys(kx, kz), 0) + .6), k = gl(0, 1, kartC), K = st ? [-3, 250, 168, -.8] : [10, 168, 118, -.7];
  kam.position.set(kx + (K[0] - kx) * k, ky + (K[1] - ky) * k, kz + (K[2] - kz) * k); const bb = ya.b - (D0 - ot) * .11; kam.rotation.set(bb + (K[3] - bb) * k, ya.a * (1 - k), 0, 'YXZ'); sc.fog.density = .0062 * (1 - k * .78);
  vidC += ((smotret.na && !karta ? 1 : 0) - vidC) * Math.min(1, dt * 3.2); if (smotret.na) vidP = smotret.na.vid; const net = !!smotret.na && vidC > .3; if (net !== GER.net) { GER.net = net; for (const m of GER.mat) m.visible = !net } if (vidC > .004 && vidP) { const k = gl(0, 1, vidC), R = kam.rotation; kam.position.lerp(vp.set(vidP.x, vidP.y, vidP.z), k); kam.rotation.set(R.x + (vidP.b - R.x) * k, R.y + ugol(vidP.a - R.y) * k, 0, 'YXZ') } mestaNaKarte();
  blizh = null; let bd = 4.5; for (const o of VESHI) { const d = Math.hypot(o.position.x - ya.x, o.position.z - ya.z); if (d < bd) { bd = d; blizh = o.userData.v } }
  if (vet) { const h = gl(20, 50, ya.y); vet.g.gain.value = .5 + h * 1.5 + Math.sin(t * .23) * .18; vet.fi.frequency.value = 300 + h * 260 + Math.sin(t * .31) * 70; vod.g.gain.value = 1.5 * gl(46, 6, Math.hypot(ya.x + 52, ya.z - 8)) * (.75 + .25 * Math.sin(t * .7)) }
}
let mk2 = 0, mt2 = 0, chyotko = false, slab = 0, legko = 0, podnyali = 0; const zanyat = { k: 0 };
const rezko = () => { rend.setPixelRatio(chyotko && !slab ? Math.max(tochek, Math.min(devicePixelRatio, 2)) : tochek); razmer(); mk2 = mt2 = 0 };

function kadr(n) {
  requestAnimationFrame(kadr); const sy = (n - pr) / 1000, dt = Math.min(.05, sy); pr = n; if (vnutri || document.hidden) return; const ch = !!smotret.na && vidC > .6; if (ch !== chyotko) { chyotko = ch; rezko() }
  if (sy < .5 && !zanyat.k) { mk2++; mt2 += sy; if (mt2 > 1.6) { const k = mk2 / mt2; mk2 = mt2 = 0; if (k < 27 && (tochek > .8 || chyotko && !slab)) { if (!chyotko || slab) tochek -= .25; slab++; legko = 0; if (podnyali) podnyali = 2; rezko() } else if (k > 50 && slab && podnyali < 2 && ++legko > 6) { legko = 0; podnyali = 1; slab--; tochek = Math.min(tochek + .25, devicePixelRatio, 1.5); rezko() } } }
  const t = n / 1000; shag(dt, t); for (const f of zhiv) f(t, dt, sy); rend.render(sc, kam); kadrov++; vsego += dt;
}
const STOYA = innerWidth < innerHeight, GDE = (() => { try { return /reload|back_forward/.test(performance.getEntriesByType('navigation')[0]?.type) && JSON.parse(sessionStorage.getItem('mir2-gde')) } catch { return null } })();
addEventListener('pagehide', () => { try { sessionStorage.setItem('mir2-gde', JSON.stringify([ya.x, ya.z, ya.a])) } catch { } });

UG.k = STOYA ? -.72 : -.33; obz = GDE || Q.has('bez') ? null : { t: -.9, a: STOYA ? -.02 : -1.02 }; ya.a = obz ? obz.a : UG.k; if (GDE) [ya.x, ya.z, ya.a] = GDE; ya.kuda = GDE ? ya.a : UG.k; ya.y = vys(ya.x, ya.z) + 1.66;
oknoGotovo();
try { await sobrat() } catch (e) { const p = el('p', 'bez3d', W('Прогулка не загрузилась. Проверь связь и попробуй ещё раз.', 'The walk did not load. Check your connection and try again.')), b = el('button', '', W('Загрузить ещё раз', 'Load again')); b.onclick = () => location.reload(); p.append(b); $('temno').classList.add('beda'); $('temno').append(p); throw e }
requestAnimationFrame(n => { pr = n; kadr(n) }); setTimeout(() => $('temno').style.opacity = 0, 250); $('mir').focus();
$('shag').textContent = PAL ? W('коснись земли — идти · веди пальцем — оглядеться · карта — справа вверху', 'tap the ground to walk · drag to look around · the map is at the top right') : W('стрелки или щелчок — идти · потяни мышью — оглядеться · M — карта', 'arrows or a click to walk · drag to look around · M for the map'); $('nazad').textContent = $('nazad').ariaLabel = W('← вернуться в Мир', '← back to the walk'); document.documentElement.lang = EN ? 'en' : 'ru'; if (GOST && !EN) document.title = 'Первая прогулка по Саду · Fanar Labs'; $('mir').ariaLabel = W('Мир: стрелками идти, мышью смотреть', 'The walk: arrow keys move, drag to look');
window.MIR2 = { voyti, shag, podMys, naiti, kVeshi, kam, ya, GER, podoyti, perenesti, VESHI, kl, vys, zemlya, mozhno, pokazat, karta: v => karta = v, kps: () => kadrov / vsego, LAB, GORA, PRI, trop };
