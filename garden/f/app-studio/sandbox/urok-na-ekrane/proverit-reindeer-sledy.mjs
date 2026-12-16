// Reindeer: leaving mid-game + the Christmas look at given sizes. Shares the rig of proverit-reindeer-igra.mjs.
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
const port = 9300 + Math.floor(Math.random() * 500);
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


const key=async k=>{for(const type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key:k,code:k,windowsVirtualKeyCode:k==='Escape'?27:0});};
const goto=async b=>{await send('Page.navigate',{url:`${flag('origin','http://127.0.0.1:8875')}/${page}?b=${b}&grade=k2&min=1`});await sleep(2500);};
const look=async on=>{const p=await js(`document.getElementById('bbChristmasLook').getAttribute('aria-pressed')`);if((p==='true')!==on){await click('Christmas look');await sleep(700);}};
const extras=()=>js(`({rg:document.querySelectorAll('#ptkBird .rg-extra').length,harness:!!document.querySelector('#rg-harness'),antlers:!!document.querySelector('#sk-antlers'),shh:!!document.querySelector('#rg-shh'),crestHidden:document.querySelector('#sk-crest')?.style.display})`);
try{
  await connect();
  await send('Runtime.enable');await send('Log.enable');await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false,screenWidth:W,screenHeight:H});
  const out={};
  if(process.argv.includes('--look')){
    for(const b of (flag('bs','reindeer-games,musical-statues,the-floor-is-lava,copy-the-clap')).split(',')){
      await goto(b);await look(true);await shot('look-'+b+'-str');
      await click('Open on projector').catch(()=>click('Play'));await sleep(1500);await shot('look-'+b+'-proj');
    }
  }
  if(process.argv.includes('--play')){
    // the first seconds of each game with the Christmas look on
    for(const b of flag('bs','musical-statues,copy-the-clap').split(',')){
      await goto(b);await look(true);await click('Play');await sleep(1200);await click('Start the break',`document.getElementById('proj')`);
      for(let i=1;i<=+flag('frames','3');i++){await sleep(+flag('step','5000'));await shot('play-'+b+'-'+i);}
    }
  }
  if(process.argv.includes('--ryvok')){
    // two tugs of «Pull the sleigh» close up: one frame every ~120 ms, and where the sleigh and the rope are
    await goto('reindeer-games');await click('Play');await sleep(1200);await click('Start the break',`document.getElementById('proj')`);
    for(let i=0;i<400;i++){if(await js(`document.getElementById('proj').dataset.rg==='run'`))break;await sleep(60);}
    out.tug=[];for(let i=1;i<=+flag('frames','12');i++){await shot('ryvok-'+i);out.tug.push(await js(`Math.round(document.querySelector('.rg-world .load img').getBoundingClientRect().x)`));await sleep(+flag('step','300'));}
  }
  if(process.argv.includes('--steps')){
    await goto('reindeer-games');await click('Play');await sleep(1200);await click('Show the steps',`document.getElementById('proj')`);await sleep(1300);await shot('steps-0');await sleep(1200);await shot('steps-1');
    out.stepButtons=await js(`[...document.querySelectorAll('#proj button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim())`);
    await key('Escape');await sleep(700);await click('Play');await sleep(1000);await click('Start the break',`document.getElementById('proj')`);
    for(let i=0;i<200;i++){const s=await js(`document.getElementById('pSay').textContent`);if(/Deep/.test(s))break;await sleep(150);}
    await sleep(1500);await shot('sneg');await click('Pause',`document.getElementById('proj')`);await sleep(400);
    const tr=()=>js(`document.querySelector('.rg-world .place img.on').style.getPropertyValue('--p')+'|'+document.querySelector('.rg-world .place').style.transform`);
    const a=await tr();await sleep(1200);const b=await tr();out.pause=[a,b];await shot('pauza');
    await click('Resume',`document.getElementById('proj')`).catch(()=>click('Continue',`document.getElementById('proj')`)).catch(()=>{});
    for(let k=0;k<3;k++){await click('Skip',`document.getElementById('proj')`);await sleep(1300);out['skip'+k]=[await js(`document.getElementById('pSay').textContent`),await tr()];}
    await shot('skip');await click('Start over',`document.getElementById('proj')`);await sleep(6500);out.over=[await js(`document.getElementById('pSay').textContent`),await tr()];await shot('over');
  }
  if(process.argv.includes('--sled')){
    await goto('reindeer-games');await look(false);
    await click('Play');await sleep(1000);await click('Start the break',`document.getElementById('proj')`);
    for(let i=0;i<200;i++){const s=await js(`document.getElementById('pSay').textContent`);if(/sleigh/i.test(s))break;await sleep(200);}
    await sleep(1200);out.inGame=await extras();await shot('sled-0');
    await key('Escape');await sleep(900);out.afterEsc=await extras();await shot('sled-1-esc');
    // choose other games the way the teacher does: the next-break arrow under the stage
    for(let k=1;k<=6;k++){
      const r=await js(`(()=>{const b=document.getElementById('bbBrowseNext');if(!b)return null;const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
      for(const type of ['mouseMoved','mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x:r.x,y:r.y,button:type==='mouseMoved'?'none':'left',clickCount:1});
      await sleep(900);out['next'+k]={b:await js(`document.getElementById('pIntro').dataset.break`),...(await extras())};await shot('sled-2-'+k);
    }
  }
  console.log(JSON.stringify({out,errors},null,1));
}catch(e){console.log('FAILED',e.message,JSON.stringify(errors));}
finally{try{ws?.close();}catch(e){}chrome.kill();}
