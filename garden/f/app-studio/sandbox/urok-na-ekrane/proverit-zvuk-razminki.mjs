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
const url = `${flag('origin', 'http://127.0.0.1:8790')}/${page}?b=${flag('b','squeeze-and-let-go')}&grade=${flag('grade', 'k2')}&min=${flag('min', '1')}`;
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

const board = () => js(`(()=>{const t=id=>(document.getElementById(id)?.textContent||'').trim();const bird=document.getElementById('ptkBird');return {say:t('pSay'),count:t('pCount'),starts:window.__rgStarts||0,dandy:!!bird&&!bird.hidden&&bird.getBoundingClientRect().width>0,antlers:!!bird?.querySelector('#sk-antlers'),band:!!bird?.querySelector('#sk-antlerband')}})()`);
try {
  await connect();
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
  if (!headed) await send('Emulation.setDeviceMetricsOverride', {width: W, height: H, deviceScaleFactor: 1, mobile: false, screenWidth: W, screenHeight: H});
  // --sound: count scheduled sound sources (oscillators, samples) per board line; the audio itself is muted.
  if (process.argv.includes('--sound')) await send('Page.addScriptToEvaluateOnNewDocument', {source: `(()=>{const s=AudioScheduledSourceNode.prototype.start;window.__rgStarts=0;AudioScheduledSourceNode.prototype.start=function(...a){window.__rgStarts++;return s.apply(this,a);};})()`});
  await send('Page.addScriptToEvaluateOnNewDocument', {source: (await import('node:fs')).readFileSync(join(here, 'muzyka-revizia/zamer.js'), 'utf8')});
  await send('Page.navigate', {url});
  await sleep(2500);
  // --guide: open the teacher guide by its link on the page, frame it, report its heading, stop.
  if (process.argv.includes('--guide')) {
    await click('Teacher guide'); await sleep(1500);
    const h = await js(`(()=>{const p=document.getElementById('teacher-guides');p.scrollIntoView({block:'start'});return {open:!p.hidden,h2:p.querySelector('h2')?.textContent||'',items:p.querySelectorAll('li').length,status:document.getElementById('bbGuideStatus').textContent}})()`);
    await sleep(400); await shot('gid');
    console.log(JSON.stringify({guide: h, errors})); throw {quiet: true};
  }
  await click(flag('open', 'Open on projector'));
  await sleep(1200);
  await shot('oblozhka');
  await click('Start the break', `document.getElementById('proj')`);
  // Sound check: level per board line; a pause in the middle of the second «let go»; Sound off at the end.
  const state = () => js(`(()=>{const b=document.getElementById('pSound');const L=(window.__au?.log||[]).slice(-8);return {say:(document.getElementById('pSay')?.textContent||'').trim(),btn:!!b&&b.offsetParent!==null,btxt:b?.textContent,rms:L.length?Math.max(...L.map(x=>x.rms)):null,ctx:window.__au?.ctxs.at(-1)?.ctx.state||'none'}})()`);
  const out = {}; await sleep(1500); out.start = await state(); await shot('igra');
  const t0 = Date.now(); let offs = null, lastSay = '';
  const secs = Number(flag('secs', '75'));
  while (Date.now() - t0 < secs * 1000) {
    const s = await state();
    if (s.say !== lastSay) { lastSay = s.say; }
    if (!out.pause && Date.now() - t0 > 30000 && /let go|open|soft|drop|relax/i.test(s.say) && s.rms > .01) {
      await click('Pause', "document.getElementById('proj')"); await sleep(1800); out.pause = {before: s, after: await state()};
      await click((await js("document.getElementById('pPause').textContent.trim()")), "document.getElementById('proj')"); await sleep(600);
    }
    if (await js(`[...document.querySelectorAll('#proj button')].some(b=>b.offsetParent&&!b.disabled&&/Play again/.test(b.textContent))`)) { out.finished = true; break; }
    await sleep(200);
  }
  out.byLine = await js('window.__report?.()'); out.steps = await js('window.__au?.steps');
  if (await js(`!!document.getElementById('pSound')?.offsetParent`)) { await click('Sound', "document.getElementById('proj')"); await sleep(1500); out.afterOff = await state(); await shot('zvuk-vykl'); }
  console.log(JSON.stringify({url, size, ...out, errors}, null, 1));
} catch (e) {
  if (!e?.quiet) console.log('FAILED', e.message, JSON.stringify(errors));
} finally {
  try { ws?.close(); } catch (e) {}
  chrome.kill();
}
