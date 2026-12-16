// Sound on a phone (Igor 11.12: «с мобильного телефона я не слышу звука вообще»): opens a game on the local copy of the site in Chrome for Testing
// (its own profile, never the author's Chrome) as a phone — 390x844, touch, no autoplay switch — taps Play and Start with real touches, and reports
// every AudioContext the page made (state, clock), how many sounds it started in the first seconds, and navigator.audioSession.
// Chrome cannot show the iPhone side switch; this only proves that the tap starts the music and nothing throws.
//   node proverit-zvuk-telefon.mjs <folder for frames> [game] [--base=http://127.0.0.1:8876] [--size=390x844] [--sec=6]
import {spawn} from 'node:child_process';
import {writeFileSync, mkdirSync} from 'node:fs';
import {homedir, tmpdir} from 'node:os';
import {join} from 'node:path';
const A = process.argv.slice(2).filter(a => !a.startsWith('--')), opt = (k, d) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=').slice(1).join('=') || d;
const DIR = A[0], GAME = A[1] || 'reindeer-games'; mkdirSync(DIR, {recursive: true});
const [W, H] = opt('size', '390x844').split('x').map(Number);
const CFT = join(homedir(), '.cache/chrome-for-testing/158.0.8127.36/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const port = 9800 + Math.floor(Math.random() * 100), profile = join(tmpdir(), 'zvuk-cft-' + port);
const chrome = spawn(CFT, ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio', 'about:blank'], {stdio: 'ignore'});
let ws, seq = 0; const waiting = new Map(), errors = [];
const send = (method, params = {}) => { const i = ++seq; ws.send(JSON.stringify({id: i, method, params})); return new Promise((res, rej) => waiting.set(i, {res, rej, method})); };
const js = async e => (await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true})).result.value;
try {
  for (let i = 0; i < 60 && !ws; i++) { try { const t = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x => x.type === 'page'); if (t) ws = new WebSocket(t.webSocketDebuggerUrl); } catch (e) {} if (!ws) await sleep(250); }
  await new Promise(r => ws.addEventListener('open', r, {once: true}));
  ws.addEventListener('message', ev => { const m = JSON.parse(ev.data);
    if (m.id && waiting.has(m.id)) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.rej(new Error(w.method + ': ' + m.error.message)) : w.res(m.result); }
    if (m.method === 'Runtime.consoleAPICalled' && ['warning', 'error'].includes(m.params.type)) errors.push('console: ' + m.params.args.map(a => a.value || a.description).join(' '));
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', {source: `(()=>{const A=window.AudioContext;window.__acs=[];window.__starts=0;
    window.AudioContext=new Proxy(A,{construct(t,a){const c=Reflect.construct(t,a);window.__acs.push(c);return c;}});window.webkitAudioContext=window.AudioContext;
    const s=AudioScheduledSourceNode.prototype.start;AudioScheduledSourceNode.prototype.start=function(...a){window.__starts++;return s.apply(this,a);};})();`});
  await send('Emulation.setDeviceMetricsOverride', {width: W, height: H, deviceScaleFactor: 2, mobile: true});
  await send('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
  await send('Page.navigate', {url: `${opt('base', 'http://127.0.0.1:8876')}/brain-breaks/?b=${GAME}&grade=k2&min=1`});
  await sleep(3000);
  const tap = async (text, within = 'document') => {
    const box = await js(`(()=>{const b=[...${within}.querySelectorAll('button')].find(b=>b.offsetParent&&!b.disabled&&b.textContent.trim().includes(${JSON.stringify(text)}));if(!b)return null;b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    if (!box) throw new Error('no button: ' + text);
    await send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: box.x, y: box.y}]}); await sleep(60);
    await send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
  };
  await tap('Play'); await sleep(1500);
  const before = await js(`({acs:window.__acs.length,starts:window.__starts})`);
  await tap('Start the break', `document.getElementById('proj')`);
  const shots = [];
  for (const s of [1.5, +opt('sec', 6)]) { await sleep(s * 1000 - (shots.length ? 1500 : 0)); const f = join(DIR, `${GAME}-telefon-${String(s).replace('.', '_')}s.png`); writeFileSync(f, Buffer.from((await send('Page.captureScreenshot', {format: 'png'})).data, 'base64')); shots.push(f); }
  const after = await js(`({acs:window.__acs.map(c=>({state:c.state,time:+c.currentTime.toFixed(2)})),starts:window.__starts,audioSession:navigator.audioSession?navigator.audioSession.type:'none (not Safari)',say:(document.getElementById('pSay')?.textContent||'').trim().slice(0,60)})`);
  console.log(JSON.stringify({game: GAME, size: `${W}x${H}`, beforeStart: before, afterStart: after, shots, errors: [...new Set(errors)]}));
} finally { try { ws?.close(); } catch (e) {} chrome.kill(); }
