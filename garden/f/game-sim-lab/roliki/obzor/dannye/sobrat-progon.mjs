// progon/progon.json (запись настоящего прогона, zapisat-progon.mjs) + каталог (kombinator/dannye.js) → progon.js для сцены.
//   node dannye/sobrat-progon.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const RUN = process.argv[2] || 'progon-g';   // папка прогона: progon-g (взят в ролик: версия 1 → ход → версия 2) · progon-e, progon-d, progon-f — прежние
const Z = JSON.parse(fs.readFileSync(path.join(HERE, RUN, 'progon.json'), 'utf8')), M = Z.mashina;
// пример одной фразой — в данных каталога такого поля нет; страница держит образцы для трёх кирпичей (PRIMER в b2.html, 🔶)
const B2 = fs.readFileSync(path.join(HERE, '..', '..', '..', 'dizajner', 'b2.html'), 'utf8');
const PRIMER = Function('return ' + /const PRIMER = (\{[\s\S]*?\});/.exec(B2)[1])();
globalThis.window = {}; await import(path.join(HERE, '..', '..', '..', 'kombinator', 'dannye.js')); const D = window.DANNYE, P = D.p;
const I = n => P.findIndex(p => p.en === n), igry = n => (P[I(n)].ig || []).map(i => D.igry[i].t);
const bricks = M.kirpichi.map(b => b.n), why = n => String((M.pochemu || {})[n] || '');
// Фразы идеи, которые цитируют причины кирпичей. Страница (FRAZY_IGRY) сейчас теряет цитаты с апострофом («the guard's lamp…» — апостроф
// у неё считается кавычкой; передано главной сессии 23.10), поэтому здесь — то же правило, но кавычки только «» " “ ”.
const low = M.ideya.toLowerCase(), fm = new Map();
for (const [n, w] of Object.entries(M.pochemu || {})) { if (n.startsWith('_') || typeof w !== 'string' || !bricks.includes(n)) continue;
  for (const x of w.matchAll(/[«"“]([^«»"“”]{6,160})[»"”]/g)) { const f = x[1].replace(/^[\s.,;:!?…]+|[\s.,;:!?…]+$/g, ''); if (f.split(/\s+/).length < 3) continue;
    const i = low.indexOf(f.toLowerCase()); if (i < 0) continue; const t = M.ideya.slice(i, i + f.length); if (!fm.has(t)) fm.set(t, new Set()); fm.get(t).add(n); } }
const frazy = [...fm.entries()].sort((a, b) => b[0].length - a[0].length).map(([t, br]) => ({ t, br: [...br] }));
const frazyStranica = (M.frazy || []).map(f => ({ t: f.t, br: f.br }));
const mesto = t => low.indexOf(t.toLowerCase()) + t.length / 2;
const svyazKarty = [];   // три карточки — по кирпичу на фразу (первый, кого ещё нет), в порядке фраз в идее
[...frazy].sort((a, b) => mesto(a.t) - mesto(b.t)).forEach(f => { const n = f.br.find(x => !svyazKarty.includes(x)); if (n && svyazKarty.length < 3) svyazKarty.push(n); });
const karty = svyazKarty.map(n => ({ n, sloy: P[I(n)].sloy, chast: P[I(n)].el, ik: P[I(n)].ik, primer: PRIMER[n] || '', why: why(n).replace(/^[^:]*:\s*/, ''), gl: P[I(n)].gl_en, igry: igry(n).slice(0, 3),
  fraza: (frazy.find(f => f.br.includes(n)) || {}).t || '' }));
// кадры игры и формы ответа — вырезки из снимков прогона (1920×1080 при DSF 2), sips. Игра — всё её окно на экране Run (поле игры внутри
// у каждой версии своего размера); форма — рамка померена по кадру прогона E
import { execSync } from 'node:child_process';
const KD = path.join(HERE, 'kadry'); fs.mkdirSync(KD, { recursive: true });
const vyrez = (src, [x, y, w, h], out, z) => { if (!fs.existsSync(path.join(HERE, RUN, src))) return '';
  execSync(`sips -c ${h} ${w} --cropOffset ${y} ${x} "${path.join(HERE, RUN, src)}" --out "${path.join(KD, out)}" >/dev/null && sips -Z ${z} "${path.join(KD, out)}" >/dev/null`); return 'dannye/kadry/' + out; };
const IGRA = [532, 198, 2519, 1595], FORMA = [990, 517, 1211, 735], POLE = [30, 287, 1157, 110];   // POLE — поле «the moment» внутри вырезки формы
const kadry_igry = [1, 2, 3].map(i => vyrez(`r1-igra-${i}.png`, IGRA, `igra-${i}.png`, 1400)).filter(Boolean);
const kadr_formy = vyrez('r3-otvet-da.png', FORMA, 'forma.png', FORMA[2]);
// ход на машине: подсвеченные части, перемена, строки предложения (слово строки — отдельно, как выше)
const NM = Z.naMashine, PL2 = NM ? (NM.pravo || '').split('\n').map(s => s.trim()) : [];
const SVYAZ = { goal: 'to', obst: 'while', end: 'until', rul: 'where', bnd: 'in', dra: 'as' };   // слова строк на машине (пустая строка — «слово …»)
const na_mashine = NM ? { svet: NM.svet || [], peremena: NM.peremena || null, stroki: NM.stroki.filter(s => s.id !== 'feel' && (s.t || (NM.svet || []).includes(s.id))).map(s => {
  if (!s.t) return { ...s, svyaz: SVYAZ[s.id] || '', t: '…' };   // подсвеченная пустая часть — как на машине: «in …»
  const w = s.t.split(' ')[0], rest = s.t.slice(w.length + 1), i = PL2.indexOf(rest);
  return s.id !== 'act' && i > 0 && PL2[i - 1] === w ? { ...s, svyaz: w, t: rest } : { ...s, svyaz: '' }; }) } : null;
// версия 2 (если прогон её прошёл): ходы ассистента, взятый ход, кадры раунда версии 2, её цель
const kadry_v2 = [1, 2, 3].map(i => vyrez(`r5-igra-${i}.png`, IGRA, `v2-igra-${i}.png`, 1400)).filter(Boolean);
const V2 = Z.v2 || {}, pod2 = (V2.podEkranom || '').split('\n').map(s => s.trim()).filter(Boolean), cel_v2 = pod2[pod2.indexOf('GOAL') + 1] || '';
const otb = (M.otbrosheno || []).map(x => ({ name: x.name, why: x.why }));
const PL = (M.panel || '').split('\n').map(s => s.trim());
const stroki = M.stroki.filter(s => s.id !== 'feel' && s.t).map(s => { const w = s.t.split(' ')[0], rest = s.t.slice(w.length + 1), i = PL.indexOf(rest);
  return s.id !== 'act' && i > 0 && PL[i - 1] === w ? { ...s, svyaz: w, t: rest } : { ...s, svyaz: '' }; });   // svyaz — слово строки на странице (to · while · until · where · in), t — без него
const RYAD = ['act', 'goal', 'obst', 'end', 'pla', 'rul', 'res', 'bnd', 'dra', 'int'], otN = Object.fromEntries(M.kirpichi.map(b => [b.n, b.ot]));
const prizraki = (M.prizraki || []).map(n => { const ot = (M.svyazi || []).filter(w => w[1] === n && w[2] === 1).map(w => otN[w[0]]).filter(Boolean).sort((a, b) => RYAD.indexOf(a) - RYAD.indexOf(b))[0] || '';
  return { n, sloy: P[I(n)].sloy, ot, ik: P[I(n)].ik }; });   // «may arise»: слой — по каталогу, ряд — верхний из рядов кирпичей-причин (так стоят на доске прогона, кадр m1)
const feel = (M.stroki.find(s => s.id === 'feel') || {}).t || '';
const panel = M.panel || '', vopros = (panel.split('ASK YOURSELF WHILE YOU PLAY')[1] || '').split('⚡')[0].replace(/[✦≡]/g, '').trim().split('\n').map(s => s.trim()).filter(Boolean);
const R = Z.run || {}, otchet = ((R.sudba || '').split('\n')[1] || '').trim();
const pod = (R.podEkranom || '').split('\n').map(s => s.trim()).filter(Boolean), cel = pod[pod.indexOf('GOAL') + 1] || '';
const formaDa = (Z.formaDa || '').split('\n').map(s => s.trim()).filter(Boolean);
const forma = (Z.forma || '').split('\n').map(s => s.trim()).filter(Boolean);
const out = { ideya: M.ideya, frazy, frazyStranica, karty, ostalis: bricks, otbrosheno: otb, kirpichi: M.kirpichi.map(b => ({ n: b.n, sloy: b.sloy, ot: b.ot, ik: P[I(b.n)].ik })),
  prizraki, svyazi: (M.svyazi || []), stroki, feel, formula: M.formula, vopros, otchet, cel, forma, formaDa, kadry_igry, kadr_formy, forma_ramka: FORMA, forma_pole: POLE, igra_ramka: IGRA,
  hody: Z.hody || [], hod_vzyat: Z.hodVzyat || 0, kadry_v2, cel_v2, peremena_v2: (V2.zamysel || {}).peremena || null, na_mashine };
fs.writeFileSync(path.join(HERE, 'progon.js'), '// собрано dannye/sobrat-progon.mjs из progon/progon.json и kombinator/dannye.js — не править руками\nwindow.PROGON = ' +
  JSON.stringify(out, null, 1) + ';\n');
console.log('karty', karty.map(k => k.n), '| ostalis', bricks.length, '| otbrosheno', otb.length, '| stroki', stroki.length, '| vopros', vopros.length);
