// Cross the Middle with the river (penguins hop a stone per touch), played the way a teacher does, in Chrome for Testing (its own profile,
// never the author's Chrome), with real mouse clicks: Play → Show the steps → (Start) → the whole break.
// Saves frames: the river before the beat, a hop in the rounds, the first penguin across, the end with the total.
// Reports the board lines, hops against the touches seen, penguins across against touches ÷ 9, and console errors.
//
//   node proverit-cross-river.mjs <base> <width>x<height> <outdir> [--min=1] [--grade=35] [--direct]
//   --direct: skip Show the steps, press Start the break straight from the card.
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync} from 'node:fs';import {homedir} from 'node:os';import {join} from 'node:path';
const args=process.argv.slice(2),flag=(k,d)=>(args.find(a=>a.startsWith(`--${k}=`))||`=${d}`).split('=')[1];
const [base,size,out]=args.filter(a=>!a.startsWith('--')),[W,H]=size.split('x').map(Number),direct=args.includes('--direct');
const min=flag('min','1'),grade=flag('grade','35');mkdirSync(out,{recursive:true});
const CFT=join(homedir(),'.cache/chrome-for-testing/158.0.8127.36/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const port=9520+Math.floor(Math.random()*100),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=spawn(CFT,['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${join(homedir(),'.cache/proverit-cross-zip-'+port)}`,'--mute-audio','--hide-scrollbars','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:'ignore'});
let ws,seq=0;const w=new Map(),errs=[];
for(let i=0;i<60&&!ws;i++){try{const t=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x=>x.type==='page');if(t)ws=new WebSocket(t.webSocketDebuggerUrl);}catch(e){}await sleep(200);}
await new Promise(r=>ws.readyState===1?r():ws.addEventListener('open',r,{once:true}));
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(w.has(m.id)){w.get(m.id)(m);w.delete(m.id);}
  if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errs.push(m.params.args.map(a=>a.value||a.description).join(' '));});
const send=(method,params={})=>new Promise(r=>{const id=++seq;w.set(id,r);ws.send(JSON.stringify({id,method,params}));});
const js=async x=>(await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true})).result.result.value;
await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:`${base}/brain-breaks/?b=cross-the-middle&grade=${grade}&min=${min}`});await sleep(2500);
const click=async(t,within='document')=>{for(let k=0;k<20;k++){const b=await js(`(()=>{const b=[...${within}.querySelectorAll('button')].find(b=>b.offsetParent&&!b.disabled&&b.textContent.trim().includes(${JSON.stringify(t)}));if(!b)return null;const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  if(b){for(const type of ['mouseMoved','mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x:b.x,y:b.y,button:type==='mouseMoved'?'none':'left',clickCount:1});return true;}await sleep(250);}throw new Error('no button: '+t);};
const shot=async name=>{const d=(await send('Page.captureScreenshot',{format:'png'})).result.data;writeFileSync(join(out,`${name}-${W}x${H}.png`),Buffer.from(d,'base64'));};
const state=()=>js(`(()=>{const q=s=>document.querySelector(s),z=q('#cmRiver');return{say:q('#pSay')?.textContent,hint:q('#pHint')?.textContent,tally:q('#cmTally')&&!q('#cmTally').hidden?q('#cmTally').textContent:null,river:!!z&&!z.hidden,left:q('#pLeft')?.textContent}})()`);
// count the touches the board makes in the rounds, independently of the layer
const watchTouches=()=>js(`window.__touches=window.__touches||0;(()=>{const s=document.querySelector('#pFigs #ptkBird');if(s.__tw)return;s.__tw=1;let was=false;new MutationObserver(()=>{const v=s.hasAttribute('data-contact');if(v&&!was&&s.dataset.motion!=='stand'){const P=window.__bb.P,g=P.tl[P.i];if(g?.cmRound)window.__touches++;}was=v;}).observe(s,{attributes:true,attributeFilter:['data-contact']});})()`);
await click('Play');await sleep(300);await watchTouches();await sleep(1200);
const lines=[];const seen=new Set();
const log=async tag=>{const s=await state();const k=s.say+'|'+s.hint;if(!seen.has(k)||tag){seen.add(k);lines.push((tag?tag+' ':'')+JSON.stringify(s));}return s;};
if(!direct){await click('Show the steps',"document.getElementById('proj')");
  for(let i=0;i<120;i++){const s=await log();if(/other knee/.test(s.say||'')){await sleep(600);await shot('teach');break;}await sleep(250);}
  for(let i=0;i<120;i++){const s=await log();const b=await js(`[...document.querySelectorAll('#proj button')].filter(b=>b.offsetParent&&!b.disabled).map(b=>b.textContent.trim())`);
    const where=await js(`(()=>{const P=window.__bb.P,g=P.tl[P.i];return g?.cmRound?'round':g?.cmCount&&!P.cmWaiting?'count':''})()`);
    if(where)break;
    const go=b.find(t=>/Start the (beat|break)/.test(t));
    if(go){await click(go,"document.getElementById('proj')");await sleep(500);}
    await sleep(250);}
}else await click('Start the break',"document.getElementById('proj')");
// the first touch in a round: wait for the rising edge, then shoot the flash
await watchTouches();
const planned=await js(`window.__bb.P.tl.filter(g=>g.cmRound).reduce((n,g)=>n+g.beats.filter(x=>/^cross/.test(x.a)).length,0)`);
await js(`new Promise(r=>{const s=document.querySelector('#pFigs #ptkBird');const mo=new MutationObserver(()=>{const P=window.__bb.P,g=P.tl[P.i];if(s.hasAttribute('data-contact')&&g?.cmRound&&window.__touches>=3){mo.disconnect();r();}});mo.observe(s,{attributes:true,attributeFilter:['data-contact']});setTimeout(r,20000);})`);
await sleep(150);await shot('hop');await log('hop');
await js(`new Promise(r=>{const t=setInterval(()=>{if(window.crossRiver.crossed()>=1){clearInterval(t);r();}},50);setTimeout(()=>{clearInterval(t);r()},30000);})`);await sleep(400);await shot('across');await log('across');
for(let i=0;i<400;i++){const s=await log();if(s.left==='Done'||/Back to your seat/.test(s.say||'')){await sleep(1500);await log('end');await shot('end');break;}await sleep(250);}
const touches=await js('window.__touches');
console.log(lines.join('\n'));const hops=await js('window.crossRiver.hops()'),crossed=await js('window.crossRiver.crossed()');
console.log('planned touches',planned,'· touches in rounds',touches,'· hops',hops,'· penguins across',crossed,'(expected',Math.floor(planned/9)+') · tally',(await state()).tally);
console.log('errors',JSON.stringify(errs));ws.close();c.kill();
