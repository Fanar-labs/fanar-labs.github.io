// Cross the Middle «Watch → Your turn!», proba 2 (sobrat-cross-call-2.py), played the way a teacher does, in Chrome for
// Testing (its own profile, never the author's Chrome), with real mouse clicks: Play → Start the break → the whole break.
// Saves frames: the countdown, the first «Watch» mid-chain, its «Your turn!», «Longer!», «From memory!», «Last one!», the end.
// Reports the planned rounds, whether the music runs through every round, the tokens on the board, the touches, errors.
//
//   node proverit-cross-call.mjs <base> <width>x<height> <outdir> [--min=2] [--grade=35] [--level=medium] [--burst]
//   --burst: after the first «Copy me» frame, 44 frames in a row through it and the «Your turn!» after it.
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync} from 'node:fs';import {homedir} from 'node:os';import {join} from 'node:path';
const args=process.argv.slice(2),flag=(k,d)=>(args.find(a=>a.startsWith(`--${k}=`))||`=${d}`).split('=')[1];
const [base,size,out]=args.filter(a=>!a.startsWith('--')),[W,H]=size.split('x').map(Number);
const min=flag('min','2'),grade=flag('grade','35'),level=flag('level','medium'),mobile=W<700;mkdirSync(out,{recursive:true});
const CFT=join(homedir(),'.cache/chrome-for-testing/158.0.8127.36/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const port=9620+Math.floor(Math.random()*100),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=spawn(CFT,['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${join(homedir(),'.cache/proverit-cross-call2-'+port)}`,'--mute-audio','--hide-scrollbars','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:'ignore'});
let ws,seq=0;const w=new Map(),errs=[];
for(let i=0;i<60&&!ws;i++){try{const t=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x=>x.type==='page');if(t)ws=new WebSocket(t.webSocketDebuggerUrl);}catch(e){}await sleep(200);}
await new Promise(r=>ws.readyState===1?r():ws.addEventListener('open',r,{once:true}));
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(w.has(m.id)){w.get(m.id)(m);w.delete(m.id);}
  if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errs.push(m.params.args.map(a=>a.value||a.description).join(' '));});
const send=(method,params={})=>new Promise(r=>{const id=++seq;w.set(id,r);ws.send(JSON.stringify({id,method,params}));});
const js=async x=>(await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true})).result.result.value;
await send('Runtime.enable');await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile});
await send('Page.navigate',{url:`${base}/brain-breaks/?b=cross-the-middle&grade=${grade}&min=${min}&cmLevel=${level}`});await sleep(2500);
const click=async(t,within='document')=>{for(let k=0;k<20;k++){const b=await js(`(()=>{const b=[...${within}.querySelectorAll('button')].find(b=>b.offsetParent&&!b.disabled&&b.textContent.trim().includes(${JSON.stringify(t)}));if(!b)return null;b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  if(b){for(const type of ['mouseMoved','mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x:b.x,y:b.y,button:type==='mouseMoved'?'none':'left',clickCount:1});return true;}await sleep(250);}throw new Error('no button: '+t);};
const shot=async name=>{const d=(await send('Page.captureScreenshot',{format:'png'})).result.data;writeFileSync(join(out,`${name}-${W}x${H}.png`),Buffer.from(d,'base64'));};
const state=()=>js(`(()=>{const q=s=>document.querySelector(s),P=window.__bb.P,g=P.tl[P.i];return{say:q('#pSay')?.textContent,hint:q('#pHint')?.textContent,left:q('#pLeft')?.textContent,i:P.i,call:g?.cmCall?.join(' ')||g?.cmAnswer?.join(' ')||null,tokens:document.querySelectorAll('#cmChain svg').length,shown:[...document.querySelectorAll('#cmChain svg')].filter(t=>!t.classList.contains('off')).length,dots:getComputedStyle(document.getElementById('pDots')).display,into:g?+(window.__bb.tlNow()-g.at).toFixed(2):null}})()`);
await click('Play');await sleep(1500);
await click('Start the break',"document.getElementById('proj')");await sleep(400);
// (the bird is drawn anew on Start, so this goes after it) count Dandy's touches inside «Copy me» (the moments the probe pats), to set against the touches planned in the chains
await js(`window.__pats=0;(()=>{const s=document.querySelector('#pFigs #ptkBird');let was=false;new MutationObserver(()=>{const v=s.hasAttribute('data-contact');const P=window.__bb.P,g=P.tl[P.i];if(v&&!was&&g?.cmCall){window.__pats++;(window.__patAt=window.__patAt||[]).push(P.i+':'+((window.__bb.tlNow()-g.at)/g.beat).toFixed(2)+':'+s.dataset.knee);}was=v;}).observe(s,{attributes:true,attributeFilter:['data-contact']});})()`);
const g_beat=await js(`window.__bb.P.tl.find(g=>g.cmCall)?.beat||.83`);
const plan=await js(`window.__bb.P.tl.map(g=>g.t+(g.cmCall?' ['+g.cmCall.join(' ')+']':'')+(g.cmBlind?' (from memory)':'')+' '+g.s.toFixed(1)+'s').join('\\n')`);
// wait for a segment and a moment inside it (seconds after its start), then shoot
const at=async(test,into,name,limit=600)=>{for(let i=0;i<limit;i++){const ok=await js(`(()=>{const P=window.__bb.P,g=P.tl[P.i];if(!g||!(${test}))return false;return window.__bb.tlNow()-g.at>=${into}})()`);
  if(ok){await shot(name);lines.push(name+' '+JSON.stringify(await state()));return true;}await sleep(40);}lines.push(name+' — not reached');return false;};
const lines=[];
await at(`g.cmCount`,1.2,'count');
await at(`g.cmCall&&g.t==='Watch'`,2*g_beat,'watch');
await at(`g.cmAnswer`,1.3*g_beat,'answer');
await at(`g.cmCall&&g.t==='Longer!'`,5.2*g_beat,'longer',2400);
await at(`g.cmAnswer&&g.cmBlind`,2.3*g_beat,'memory',2400);
await at(`g.cmCall&&g.t==='Last one!'`,3.2*g_beat,'last',2400);
for(let i=0;i<1200;i++){const s=await state();if(s.left==='Done'||/Back to your seat/.test(s.say||'')){await sleep(1200);await shot('end');lines.push('end '+JSON.stringify(await state()));break;}await sleep(250);}
const music=await js(`window.__bb.P.tl.filter(g=>g.cmLive).every(g=>g.crossCount&&g.crossCount.windows.every(Boolean))`);
console.log('music runs through every round',music);
const want=await js(`window.__bb.P.tl.filter(g=>g.cmCall).reduce((n,g)=>n+g.cmCall.filter(a=>a!=='stand').length,0)`);
console.log(plan);console.log('pats at (segment:beat:knee)',JSON.stringify(await js('window.__patAt')));console.log('calls',JSON.stringify(await js(`window.__bb.P.tl.map((g,i)=>g.cmCall?i+':'+g.cmCall.join(' '):null).filter(Boolean)`)));console.log('touches planned in Copy me',want,'· touches seen',await js('window.__pats'));console.log(lines.join('\n'));console.log('errors',JSON.stringify(errs));ws.close();c.kill();
