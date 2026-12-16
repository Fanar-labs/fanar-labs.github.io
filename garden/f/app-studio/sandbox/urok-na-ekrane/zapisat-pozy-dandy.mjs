// Records every pose the games give Dandy, so the wing probe can redraw the very same poses.
// Plays each game in Chrome for Testing (its own profile, never the author's Chrome) the way a teacher does:
// "Open on projector", then "Start the break", with real mouse clicks. Pages are only read, never changed:
// a recorder is attached to window.musicalStatuesBird before the page's own code runs.
//
//   node zapisat-pozy-dandy.mjs            → brain-breaks-release-candidate/dandy-pozy-igr.json
//
// Needs the local server on 127.0.0.1:8790.
import {spawn} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {homedir, tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const GAMES = [
  ['musical-statues', 'brain-breaks-dandy-batch1.html'],
  ['cross-the-middle', 'brain-breaks-dandy-batch1.html'],
  ['shake-it-out', 'brain-breaks-dandy-batch1.html'],
  ['copy-the-clap', 'brain-breaks-dandy-batch1.html'],
  ['squeeze-and-let-go', 'brain-breaks-dandy-batch1.html'],
  ['the-floor-is-lava', 'brain-breaks-dandy-batch1.html'],
  ['reindeer-games', 'reindeer-igra-proba-2.html'],
];
const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
const SECONDS = +((process.argv.find(a => a.startsWith('--sec=')) || '').split('=')[1] || 80);
const CFT = join(homedir(), '.cache/chrome-for-testing/158.0.8127.36/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Runs in the page before its own scripts: wraps the bird's public calls and keeps one call per 300 ms
// (and every call where the board line or the method changes), with the board line it belongs to.
const RECORDER = `(()=>{let b;window.__dandyCalls=[];let last=0,lastKey='';
const keep=(m,a)=>{const say=(document.getElementById('pSay')?.textContent||'').trim(),now=performance.now(),key=m+'|'+say;
  if(now-last<300&&key===lastKey)return;last=now;lastKey=key;
  let args;try{args=JSON.parse(JSON.stringify(a));}catch(e){return;}
  window.__dandyCalls.push({m,args,say,t:Math.round(now),antlers:!!b?.svg?.querySelector('#sk-antlers')});};
const wrap=v=>{for(const m of ['pose','cross','sample','sampleDance']){const f=v[m];if(typeof f!=='function')continue;
  v[m]=function(...a){if(!this.__inner){keep(m,a);}this.__inner=(this.__inner||0)+1;try{return f.apply(this,a);}finally{this.__inner--;}};}};
Object.defineProperty(window,'musicalStatuesBird',{configurable:true,get(){return b;},set(v){b=v;try{wrap(v);}catch(e){}}});})();`;

async function play(id, page) {
  const port = 9300 + Math.floor(Math.random() * 500);
  const profile = join(process.env.TMPDIR || tmpdir(), 'dp-cft-profile-' + port);
  const chrome = spawn(CFT, ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run',
    '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--window-size=1920,1080', 'about:blank'], {stdio: 'ignore'});
  let ws, seq = 0; const waiting = new Map(), errors = [];
  const send = (method, params = {}) => { const i = ++seq; ws.send(JSON.stringify({id: i, method, params})); return new Promise((res, rej) => waiting.set(i, {res, rej, method})); };
  const js = async e => (await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true})).result.value;
  try {
    for (let i = 0; i < 60 && !ws; i++) { try { const t = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x => x.type === 'page'); if (t) ws = new WebSocket(t.webSocketDebuggerUrl); } catch (e) {} if (!ws) await sleep(250); }
    await new Promise(r => ws.addEventListener('open', r, {once: true}));
    ws.addEventListener('message', ev => { const m = JSON.parse(ev.data);
      if (m.id && waiting.has(m.id)) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.rej(new Error(w.method + ': ' + m.error.message)) : w.res(m.result); }
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); });
    await send('Runtime.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', {width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false});
    await send('Page.addScriptToEvaluateOnNewDocument', {source: RECORDER});
    await send('Page.navigate', {url: `http://127.0.0.1:8790/brain-breaks-release-candidate/${page}?b=${id}&grade=k2&min=1`});
    await sleep(2500);
    const click = async (text, within = 'document') => {
      const box = await js(`(()=>{const b=[...${within}.querySelectorAll('button')].find(b=>b.offsetParent&&!b.disabled&&b.textContent.trim().includes(${JSON.stringify(text)}));if(!b)return null;const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
      if (!box) throw new Error('no button: ' + text);
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', {type, x: box.x, y: box.y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1});
    };
    await click('Open on projector'); await sleep(1500);
    await click('Start the break', `document.getElementById('proj')`);
    const t0 = Date.now();
    while (Date.now() - t0 < SECONDS * 1000) {
      await sleep(1000);
      const done = await js(`[...document.querySelectorAll('#proj button')].some(b=>b.offsetParent&&!b.disabled&&/Play again|Again/.test(b.textContent))`);
      if (done) break;
    }
    const calls = await js('window.__dandyCalls');
    return {id, page, calls, errors};
  } finally { try { ws?.close(); } catch (e) {} chrome.kill(); }
}

const out = {};
for (const [id, page] of GAMES.filter(g => !only.length || only.includes(g[0]))) {
  try { const r = await play(id, page); out[id] = r; console.log(id, r.calls.length, 'calls', r.errors.length ? 'errors: ' + r.errors.join(' | ') : ''); }
  catch (e) { console.log(id, 'FAILED', e.message); }
}
const file = join(here, 'brain-breaks-release-candidate', only.length ? `dandy-pozy-igr-${only.join('-')}.json` : 'dandy-pozy-igr.json');
writeFileSync(file, JSON.stringify(out));
console.log(file);
