// Reindeer: one pose of the game held still, frame by frame, close up. Shares the rig of proverit-reindeer-sledy.mjs.
// node proverit-reindeer-sledy.mjs <page> <WxH> <prefix> --origin=...
// Plays Reindeer Games in Chrome for Testing (its own profile, never the author's Chrome) the way a teacher does:
// "Open on projector", then "Start the break", with real mouse clicks sent through the browser's input pipeline.
// Saves one frame per board line and reports the lines, numbers, Dandy and console errors.
//
//   node proverit-reindeer-igra.mjs <page.html> <width>x<height> <prefix> [--headed] [--grade=k2] [--min=1]
//
// Frames go to proverka/<prefix>-<scene>.png. Needs the local server on 127.0.0.1:8790.
import {spawn} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import {homedir, tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [page = 'brain-breaks-release-candidate/reindeer-igra-proba-2.html', size = '1920x1080', prefix = 'reindeer-igra-proba-2'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const flag = (k, d) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1] || d;
const headed = process.argv.includes('--headed');
const many = process.argv.includes('--many');
const [W, H] = size.split('x').map(Number);
const CFT = join(homedir(), '.cache/chrome-for-testing/158.0.8127.36/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const port = 9800 + Math.floor(Math.random() * 150);
const profile = join(process.env.TMPDIR || tmpdir(), 'rg-cft-profile-' + port);
const url = `${flag('origin', 'http://127.0.0.1:8790')}/${page}?b=reindeer-games&grade=${flag('grade', 'k2')}&min=${flag('min', '1')}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const args = [`--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
  '--autoplay-policy=no-user-gesture-required', '--mute-audio', `--window-size=${W},${H}`, '--window-position=0,0', 'about:blank'];
if (!headed) args.unshift('--headless=new', '--hide-scrollbars');
const chrome = spawn(CFT, args, {stdio: 'ignore'});
let ws, seq = 0;
const waiting = new Map(), errors = [];
function send(method, params = {}) {
  const id = ++seq;
  ws.send(JSON.stringify({id, method, params}));
  return new Promise((res, rej) => waiting.set(id, {res, rej, method}));
}
async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const t = list.find(x => x.type === 'page');
      if (t) { ws = new WebSocket(t.webSocketDebuggerUrl); break; }
    } catch (e) {}
    await sleep(250);
  }
  await new Promise(r => ws.addEventListener('open', r, {once: true}));
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && waiting.has(m.id)) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.rej(new Error(w.method + ': ' + m.error.message)) : w.res(m.result); }
    if (m.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errors.push(m.params.type + ': ' + m.params.args.map(a => a.value ?? a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
  });
}
const js = async expr => (await send('Runtime.evaluate', {expression: expr, returnByValue: true, awaitPromise: true})).result.value;
// A real click: mouse moved, pressed and released at the centre of the visible button with this text.
async function click(text, within = 'document') {
  const box = await js(`(()=>{const b=[...${within}.querySelectorAll('button,a')].find(b=>b.offsetParent&&!b.disabled&&b.textContent.trim().includes(${JSON.stringify(text)}));if(!b)return null;const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  if (!box) throw new Error('no button: ' + text);
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased'])
    await send('Input.dispatchMouseEvent', {type, x: box.x, y: box.y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1});
}
async function shot(name) {
  const {data} = await send('Page.captureScreenshot', {format: 'png'});
  const file = join(here, 'proverka', `${prefix}-${name}.png`);
  writeFileSync(file, Buffer.from(data, 'base64'));
  return file;
}



// node proverit-reindeer-kadry.mjs <page> <WxH> <prefix> --origin=... --fig=run --from=0 --to=1 --n=24 [--beat=.6] [--clip=x,y,w,h] [--scale=1]
// The game's own loop draws the bird; only the moment inside the beat is held (from…to, in beats), so every frame is the real one.
const fig=flag('fig','run'), from=+flag('from','0'), to=+flag('to','1'), N=+flag('n','24'), beat=+flag('beat','.6');
try{
  await connect();
  await send('Runtime.enable');await send('Log.enable');await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:+flag('scale','1'),mobile:false,screenWidth:W,screenHeight:H});
  await send('Page.navigate',{url:`${flag('origin','http://127.0.0.1:8876')}/${page}?b=reindeer-games&grade=k2&min=1${flag('q','').replace(/~/g,'=')}`});await sleep(2500);
  await click('Play');await sleep(1200);await click('Start the break',`document.getElementById('proj')`);
  for(let i=0;i<400;i++){if(await js(`document.getElementById('proj').dataset.rg==='${fig}'`))break;await sleep(60);}
  await sleep(700);
  await js(`(()=>{const p=window.__pose=window.reindeerPose,e=window.reindeerExtras;window.__t=${from*beat};
    window.reindeerPose=(f,q,t,b)=>p(window.__fig,q,window.__t,${beat});window.reindeerExtras=(s,f)=>e(s,window.__fig);window.__fig='${fig}';})()`);
  await sleep(300);
  if(process.argv.includes('--scan')){
    // every move of the game at 120 moments a beat pair: how long the drawn elbow crease gets, and how far a wrist jumps between two moments
    console.log(JSON.stringify(await js(`(()=>{const B=window.musicalStatuesBird,out={};const p=window.__pose;
      for(const f of ['antlers','march','run','jumpUp','wings','freeze','tiptoe']){let fold=0,jump=0,at=0,prev={};const beats=f==='antlers'?16:4,n=beats*120;
        for(let i=0;i<n;i++){const t=beats*.6*i/n;B.action(p(f,{x:0,y:0,tilt:0},t,.6));for(const s of ['-1','1']){const g=document.getElementById('sk-arm'+s);
          const a=(g.querySelector('.al').getAttribute('d')||'').match(/-?[\\d.]+/g)?.map(Number);if(a)fold=Math.max(fold,Math.hypot(a[2]-a[0],a[3]-a[1]));
          const w=g.querySelector('.at').getAttribute('d').match(/-?[\\d.]+/g).map(Number).slice(-2);const q=prev[s];prev[s]=w;if(q){const j=Math.hypot(w[0]-q[0],w[1]-q[1]);if(j>jump){jump=j;at=+(i/120).toFixed(2);}}}}
        out[f]={crease:Math.round(fold),jump:Math.round(jump),at};}return out;})()`),null,1));
  }
  const c=flag('clip',''), box=c?c.split(',').map(Number):await js(`(()=>{const r=document.querySelector('#ptkBird').getBoundingClientRect();return [Math.max(0,r.x-40),Math.max(0,r.y-10),r.width+80,r.height+20]})()`);
  const out=[];
  // --poses=fig:beats,fig:beats… — one frame of each
  if(flag('poses','')){for(const [i,x] of flag('poses','').split(',').entries()){const [f,b]=x.split(':');await js(`window.__fig='${f}';window.__t=${+b*beat}`);await sleep(+b>100?10:900);
    const {data}=await send('Page.captureScreenshot',{format:'png',clip:{x:box[0],y:box[1],width:box[2],height:box[3],scale:1}});writeFileSync(join(here,'proverka',`${prefix}-${String(i).padStart(2,'0')}-${f}.png`),Buffer.from(data,'base64'));}}
  for(let i=0;i<N;i++){
    const u=from+(to-from)*i/N;await js(`window.__t=${u*beat}`);await sleep(260);
    const {data}=await send('Page.captureScreenshot',{format:'png',clip:{x:box[0],y:box[1],width:box[2],height:box[3],scale:1}});
    writeFileSync(join(here,'proverka',`${prefix}-${String(i).padStart(2,'0')}.png`),Buffer.from(data,'base64'));
    out.push(await js(`['-1','1'].map(s=>{const g=document.getElementById('sk-arm'+s);return [g.parentNode.id.slice(-5),g.querySelector('.at').getAttribute('d'),'fold '+g.querySelector('.al').getAttribute('d')].join(' ')}).join(' | ')`));
  }
  console.log(JSON.stringify({box,out,errors},null,1));
}finally{try{await send('Browser.close');}catch(e){}chrome.kill();process.exit(0);}
