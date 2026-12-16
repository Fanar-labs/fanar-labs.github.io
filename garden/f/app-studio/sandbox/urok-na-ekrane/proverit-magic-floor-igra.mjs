// Plays Magic Floor in Chrome for Testing (its own profile, never the author's Chrome) the way a teacher does:
// "Open on projector", then "Start the break", with real mouse clicks sent through the browser's input pipeline.
// Saves one frame per scene and reports the scene order, pause/resume and console errors.
//
//   node proverit-magic-floor-igra.mjs <page.html> <width>x<height> <prefix> [--headed] [--grade=k2] [--min=1]
//
// Frames go to proverka/<prefix>-<scene>.png. Needs the local server on 127.0.0.1:8790.
import {spawn} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import {homedir, tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [page = 'brain-breaks-release-candidate/magic-floor-igra-stil-6.html', size = '1920x1080', prefix = 'magic-floor-igra-proba'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const flag = (k, d) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1] || d;
const headed = process.argv.includes('--headed');
const [W, H] = size.split('x').map(Number);
const CFT = join(homedir(), '.cache/chrome-for-testing/158.0.8127.36/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const port = 9300 + Math.floor(Math.random() * 500);
const profile = join(process.env.TMPDIR || tmpdir(), 'mf-cft-profile-' + port);
const url = `http://127.0.0.1:8790/${page}?b=the-floor-is-lava&grade=${flag('grade', 'k2')}&min=${flag('min', '1')}`;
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
  const box = await js(`(()=>{const b=[...${within}.querySelectorAll('button')].find(b=>b.offsetParent&&!b.disabled&&b.textContent.trim().includes(${JSON.stringify(text)}));if(!b)return null;const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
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
const scene = () => js(`document.getElementById('schoolFloorLive')?.dataset.scene||''`);
const paused = () => js(`document.getElementById('proj').classList.contains('paused')`);

try {
  await connect();
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
  if (!headed) await send('Emulation.setDeviceMetricsOverride', {width: W, height: H, deviceScaleFactor: 1, mobile: false, screenWidth: W, screenHeight: H});
  await send('Page.navigate', {url});
  await sleep(2500);
  await click('Open on projector');
  await sleep(1200);
  const view = await js(`({inner:[innerWidth,innerHeight],fullscreen:!!document.fullscreenElement,proj:(()=>{const r=document.getElementById('proj').getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})()})`);
  await shot('oblozhka');
  await click('Start the break', `document.getElementById('proj')`);
  const order = [], saved = {};
  let last = '', since = Date.now(), pauseChecked = false;
  const wantAt = {foam: 2600, leaves: 2600, bubbles: 3400, water: 2600, lava: 1600, biglava: 1700, drop: 1400, ready: 600, end: 1500};
  for (let i = 0; i < 1200; i++) {
    const s = await scene();
    if (s !== last) { order.push(s); last = s; since = Date.now(); }
    if (s && !saved[s] && Date.now() - since >= (wantAt[s] ?? 1500)) saved[s] = await shot(s);
    if (!pauseChecked && s === 'foam' || !pauseChecked && order.length > 4) {
      // Pause and resume with the projector's own button; the floor must stand still while paused.
      await click('Pause', `document.getElementById('proj')`); await sleep(400);
      const a = await js(`document.getElementById('schoolFloorLive').innerHTML.length+':'+document.getElementById('schoolFloorLive').innerHTML.slice(-4000)`);
      await sleep(1500);
      const b = await js(`document.getElementById('schoolFloorLive').innerHTML.length+':'+document.getElementById('schoolFloorLive').innerHTML.slice(-4000)`);
      const p = await paused();
      await click('Go on', `document.getElementById('proj')`); await sleep(300);
      pauseChecked = {scene: s, pausedClass: p, stillWhilePaused: a === b, resumed: !(await paused())};
    }
    const done = await js(`[...document.querySelectorAll('#proj button')].some(b=>b.offsetParent&&!b.disabled&&b.textContent.includes('Play again'))`);
    if (done) { await sleep(800); saved.konec = await shot('konec'); break; }
    await sleep(250);
  }
  const dark = await js(`!!document.querySelector('#schoolFloorLive [fill="#5f566d"],#schoolFloorLive [fill="#655571"]')`);
  console.log(JSON.stringify({url, size, view, order, pause: pauseChecked, saved: Object.keys(saved), darkRoomAtEnd: dark, errors}, null, 1));
} catch (e) {
  console.log('FAILED', e.message, JSON.stringify(errors));
} finally {
  try { ws?.close(); } catch (e) {}
  chrome.kill();
}
