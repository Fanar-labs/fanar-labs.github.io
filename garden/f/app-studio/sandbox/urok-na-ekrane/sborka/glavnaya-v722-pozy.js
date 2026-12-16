/* v7.22 — the hero's move for every break of the home page, read from the Brain Breaks page itself (one source, not a copy by hand).
   Runs the page's own data (BB), its mechanics (UNIT, timeline, actionFor) the same way its How to play does (inBuild): the first step after the
   setup that has a figure (a count-in or the sitting between questions skipped). Prints JSON {slug: [move, seconds, base, energy]}.
   node sborka/glavnaya-v722-pozy.js classroom-brain-breaks-v0.56.html */
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(process.argv[2], 'utf8');
const cut = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('no marker: ' + (i < 0 ? a : b)); return html.slice(i, j); };
/* the page's script, in three parts: its helpers and data · its poses and mechanics · its timeline */
const data = cut('  const $ = id => document.getElementById(id);', '  const S = {');
const engine = cut('  const STAND = {', '  let figName = ');
const tline = cut('  function fit(x, room) {', '  const P = {');
const stub = 'const document={getElementById:()=>null,createElement:()=>({})};const matchMedia=()=>({matches:false});const localStorage={getItem:()=>null,setItem:()=>{}};\n' +
  'const S={who:"k2",min:2,when:"any"};const teen=()=>false;const P={b:{m:"light"},base:"stand"};\n';
const code = '(()=>{' + stub + data + engine + tline +
  `const out={};const SEED=[...'funclass'].reduce((a,c)=>a+c.charCodeAt(0),0);
   for(const b of BB){
     const setup=b.setup||[],tl=timeline(b,2);
     /* as inBuild, but a count-in («Ready?» — still) or the sitting between questions (sit) is not the break's move: the first real move instead */
     const ok=(x,i)=>i>setup.length&&x.c!=='ready'&&x.c!=='end'&&!x.box&&actionFor(x)!=='none';
     const main=tl.find((x,i)=>ok(x,i)&&!['still','sit'].includes(actionFor(x)))||tl.find(ok);
     let a=main?actionFor(main):b.k==='breath'?'breatheIn':'still';
     /* the sorting and listening games change the figure on the beat (beats[].a): their first real move */
     if(['still','sit'].includes(a))for(const x of tl){const y=(x.beats||[]).find(z=>z&&z.a&&!['still','sit'].includes(z.a)&&ACT[z.a]);if(y){a=y.a;break}}
     /* the page draws no figure in these (the question and the two sides are the picture): our choice, the move the class makes —
        to a side of the room (This or that) · stand up (Stand up if, Would you rather) · look and point (Opposites) */
     if(['still','sit'].includes(a))a=b.k==='sort'?(b.mode==='lr'?'sideStep':b.mode==='eo'?'jumpUp':'stand'):b.k==='opp'?'point':a;
     if(!ACT[a])a='still';
     out[b.id]=[a,main?+main.s.toFixed(2):4,b.base||'stand',b.e];
   }
   return JSON.stringify(out)})()`;
/* the page shuffles some lists (a random first command): a fixed seed gives the same picture on every build */
let s = 20261202; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
const ctx = vm.createContext({Math: Object.assign(Object.create(Math), {random: rnd}), console, JSON, Object, Array, String, Number, Set, Map});
process.stdout.write(vm.runInContext(code, ctx));
