// Copy of proverit-cross-zip-drugie.mjs for the river (proba 5): the river must show only on the Cross the Middle board.
// The zipper belongs to Cross the Middle only; the same Dandy plays the other games. In Chrome for Testing (own profile),
// with real clicks: the Cross the Middle card (zipper on the cover?), then each other Dandy game started from its card,
// and a switch from Cross the Middle to Musical Statues in one page. Reports where a zipper is shown, and console errors.
//   node proverit-cross-zip-drugie.mjs <base> <outdir>
import {spawn} from 'node:child_process';import {writeFileSync,mkdirSync} from 'node:fs';import {homedir} from 'node:os';import {join} from 'node:path';
const [base,out]=process.argv.slice(2);mkdirSync(out,{recursive:true});
const CFT=join(homedir(),'.cache/chrome-for-testing/158.0.8127.36/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const port=9420+Math.floor(Math.random()*100),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=spawn(CFT,['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${join(homedir(),'.cache/proverit-cross-zip-d-'+port)}`,'--mute-audio','--hide-scrollbars','about:blank'],{stdio:'ignore'});
let ws,seq=0;const w=new Map();let errs=[];
for(let i=0;i<60&&!ws;i++){try{const t=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x=>x.type==='page');if(t)ws=new WebSocket(t.webSocketDebuggerUrl);}catch(e){}await sleep(200);}
await new Promise(r=>ws.readyState===1?r():ws.addEventListener('open',r,{once:true}));
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(w.has(m.id)){w.get(m.id)(m);w.delete(m.id);}
  if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);});
const send=(method,params={})=>new Promise(r=>{const id=++seq;w.set(id,r);ws.send(JSON.stringify({id,method,params}));});
const js=async x=>(await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true})).result.result.value;
await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});
const click=async(t,within='document')=>{for(let k=0;k<20;k++){const b=await js(`(()=>{const b=[...${within}.querySelectorAll('button')].find(b=>b.offsetParent&&!b.disabled&&b.textContent.trim().includes(${JSON.stringify(t)}));if(!b)return null;const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  if(b){for(const type of ['mouseMoved','mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x:b.x,y:b.y,button:type==='mouseMoved'?'none':'left',clickCount:1});return true;}await sleep(250);}throw new Error('no button: '+t);};
const zips=()=>js(`[...document.querySelectorAll('#cmRiver')].filter(g=>!g.hidden&&g.getBoundingClientRect().width>0).map(()=>'board')`);
const shot=async name=>{const d=(await send('Page.captureScreenshot',{format:'png'})).result.data;writeFileSync(join(out,name+'.png'),Buffer.from(d,'base64'));};
const open=async b=>{errs=[];await send('Page.navigate',{url:`${base}/brain-breaks/?b=${b}&grade=35&min=2`});await sleep(2600);};
// 1. Cross the Middle card: the cover demo
await open('cross-the-middle');
const flashes=await js(`new Promise(r=>{const s=document.querySelector('#bobCoverMount svg#ptkBird');if(!s)return r('no cover bird');let n=0;const mo=new MutationObserver(()=>{if(s.hasAttribute('data-contact'))n++;});mo.observe(s,{attributes:true,attributeFilter:['data-contact']});setTimeout(()=>{mo.disconnect();r(n)},4000)})`);
console.log('cross card: zipper', JSON.stringify(await zips()), '· contacts on the cover in 4 s', flashes, '· errors', JSON.stringify(errs));await shot('cross-card');
// 2. the other Dandy games, each started from its card
for(const b of ['musical-statues','shake-it-out','copy-the-clap','squeeze-and-let-go','reindeer-games']){
  await open(b);const card=await zips();
  await click('Play');await sleep(1200);await click('Start the break',"document.getElementById('proj')");await sleep(5000);
  console.log(b,': card',JSON.stringify(card),'· board',JSON.stringify(await zips()),'· errors',JSON.stringify(errs));await shot(b);
}
// 3. in one page: Cross the Middle on the board, then back and over to Musical Statues
await open('cross-the-middle');await click('Play');await sleep(1200);await click('Start the break',"document.getElementById('proj')");await sleep(4000);
const before=await zips();
await click('Close',"document.getElementById('proj')");await sleep(800);
await js(`(()=>{const u=new URL(location.href);u.searchParams.set('b','musical-statues');history.replaceState(null,'',u);window.__bb.S.cur='musical-statues';})()`);
await sleep(500);
console.log('switch: cross board',JSON.stringify(before),'· after S.cur=musical-statues',JSON.stringify(await zips()),'· errors',JSON.stringify(errs));
ws.close();c.kill();
