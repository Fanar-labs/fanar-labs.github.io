// Layout of the Cross the Middle board in a round: rects of the board's parts, at a given size.
// Chrome for Testing headless (own profile), real clicks: Play → Start the break; samples the board's bird in the rounds.
//   node raskladka-cross-doska.mjs <base> <W>x<H>
import {spawn} from 'node:child_process';import {homedir} from 'node:os';import {join} from 'node:path';
const base=process.argv[2];
const CFT=join(homedir(),'.cache/chrome-for-testing/158.0.8127.36/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const port=9620+Math.floor(Math.random()*100),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=spawn(CFT,['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${join(homedir(),'.cache/kadr-cross-'+port)}`,'--mute-audio','about:blank'],{stdio:'ignore'});
let ws,seq=0;const w=new Map();
for(let i=0;i<60&&!ws;i++){try{const t=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x=>x.type==='page');if(t)ws=new WebSocket(t.webSocketDebuggerUrl);}catch(e){}await sleep(200);}
await new Promise(r=>ws.readyState===1?r():ws.addEventListener('open',r,{once:true}));
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(w.has(m.id)){w.get(m.id)(m);w.delete(m.id);}});
const send=(method,params={})=>new Promise(r=>{const id=++seq;w.set(id,r);ws.send(JSON.stringify({id,method,params}));});
const js=async x=>(await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true})).result.result.value;
await send('Emulation.setDeviceMetricsOverride',{width:+process.argv[3].split('x')[0],height:+process.argv[3].split('x')[1],deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:`${base}/brain-breaks/?b=cross-the-middle&grade=35&min=1`});await sleep(2500);
const click=async(t,within='document')=>{for(let k=0;k<20;k++){const b=await js(`(()=>{const b=[...${within}.querySelectorAll('button')].find(b=>b.offsetParent&&!b.disabled&&b.textContent.trim().includes(${JSON.stringify(t)}));if(!b)return null;const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  if(b){for(const type of ['mouseMoved','mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x:b.x,y:b.y,button:type==='mouseMoved'?'none':'left',clickCount:1});return;}await sleep(250);}throw new Error('no button '+t);};
await click('Play');await sleep(800);
void ('parts',await js(`(()=>{const s=document.querySelector('#pFigs svg#ptkBird');if(!s)return 'no bird in #pFigs: '+[...document.querySelectorAll('svg#ptkBird')].map(x=>x.parentElement.id).join(',');return [...s.querySelectorAll('[id]')].map(e=>e.id).join(' ')})()`));
if(false){await click('Show the steps',"document.getElementById('proj')");for(let i=0;i<80;i++){if(await js(`document.querySelector('#pSay')?.textContent`)==='Find your middle')break;await sleep(250);}}
else await click('Start the break',"document.getElementById('proj')");await sleep(1500);
void ('parts',await js(`[...document.querySelectorAll('#pFigs svg#ptkBird [id]')].map(e=>e.id).join(' ')`));
await sleep(2500);
console.log(await js(`(()=>{const r=e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(Math.round).join(',')};const out=[];
 const proj=document.getElementById('proj');out.push('proj '+r(proj)+' '+getComputedStyle(proj).position);
 const walk=(e,d)=>{for(const k of e.children){if(k.tagName==='svg'||k.tagName==='SCRIPT'||k.tagName==='STYLE')continue;const b=k.getBoundingClientRect();if(!b.width)continue;out.push(' '.repeat(d)+(k.id?'#'+k.id:k.tagName.toLowerCase()+'.'+[...k.classList].join('.'))+' '+r(k)+' '+getComputedStyle(k).position);if(d<6)walk(k,d+1);}};walk(proj,1);return out.join('\\n')})()`));
ws.close();c.kill();
