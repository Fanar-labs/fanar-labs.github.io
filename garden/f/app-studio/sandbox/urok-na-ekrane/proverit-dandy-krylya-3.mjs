// Dandy's wings in the real games: plays every game on the local copy of the site in Chrome for Testing (its own profile, never the
// author's Chrome) with real mouse clicks, saves frames of the board, and measures whether the wing adds jumps of its own to the hand.
// 2: grades, the steps, the preview of the moves on the cover, warnings from the wing script, the line on the board of every frame.
// 3: --xmas (Christmas look on), --what=page (the page itself), --base=https://funclass.games (the live site).
//   node proverit-dandy-krylya-2.mjs <folder for frames> [game …] [--size=1366x768] [--sec=45] [--n=8] [--grade=k2|35|612] [--what=game|steps|cover] [--min=1] [--q=&krylo=off]
import {spawn} from 'node:child_process';
import {writeFileSync, mkdirSync} from 'node:fs';
import {homedir, tmpdir} from 'node:os';
import {join} from 'node:path';
const A = process.argv.slice(2).filter(a => !a.startsWith('--')), opt = (k, d) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=').slice(1).join('=') || d;
const DIR = A[0]; mkdirSync(DIR, {recursive: true});
const GAMES = A.length > 1 ? A.slice(1) : ['musical-statues', 'cross-the-middle', 'shake-it-out', 'copy-the-clap', 'squeeze-and-let-go', 'reindeer-games'];
const [W, H] = opt('size', '1366x768').split('x').map(Number), SECONDS = +opt('sec', 45), N = +opt('n', 8);
const CFT = join(homedir(), '.cache/chrome-for-testing/158.0.8127.36/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function play(id) {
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
      if (m.method === 'Runtime.consoleAPICalled' && ['warning', 'error'].includes(m.params.type)) errors.push('console: ' + m.params.args.map(a => a.value || a.description).join(' '));
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); });
    await send('Runtime.enable'); await send('Page.enable');
    if(process.argv.includes('--xmas'))await send('Page.addScriptToEvaluateOnNewDocument',{source:"try{localStorage.setItem('bb-christmas-look-statues-brief','on')}catch(e){}"});
    await send('Emulation.setDeviceMetricsOverride', {width: W, height: H, deviceScaleFactor: 1, mobile: false});
    await send('Page.navigate', {url: `${opt('base','http://127.0.0.1:8876')}/brain-breaks/?b=${id}&grade=${opt('grade','k2')}&min=${opt('min','1')}${opt('q','')}`});
    await sleep(2500);
    const click = async (text, within = 'document') => {
      const box = await js(`(()=>{const b=[...${within}.querySelectorAll('button')].find(b=>b.offsetParent&&!b.disabled&&b.textContent.trim().includes(${JSON.stringify(text)}));if(!b)return null;const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
      if (!box) throw new Error('no button: ' + text);
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', {type, x: box.x, y: box.y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1});
    };
    if(opt('what','game')==='page'){writeFileSync(join(DIR,`${id}-page.png`),Buffer.from((await send('Page.captureScreenshot',{format:'png'})).data,'base64'));return {id,errors:[...new Set(errors)]};}
    await click('Play'); await sleep(1500);
    const what = opt('what', 'game'), lines = [];
    if (what === 'cover') { const r = await js(`(()=>{const b=[...document.querySelectorAll('#proj #bbMoveDemo,#bbMoveDemo')].find(b=>b.offsetParent);if(!b)return null;const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
      const f0 = join(DIR, `${id}-cover-00.png`); writeFileSync(f0, Buffer.from((await send('Page.captureScreenshot', {format: 'png'})).data, 'base64'));
      if (r) for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', {type, x: r.x, y: r.y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1}); }
    else await click(what === 'steps' ? 'Show the steps' : 'Start the break', `document.getElementById('proj')`);
    for (let k = 0; k < N; k++) {
      await sleep(SECONDS * 1000 / N);
      const {data} = await send('Page.captureScreenshot', {format: 'png'});
      writeFileSync(join(DIR, `${id}-${what}-${String(k + 1).padStart(2, '0')}.png`), Buffer.from(data, 'base64'));
      lines.push(await js(`(document.getElementById('pSay')?.textContent||'').trim().slice(0,30)`));
    }
    return {id, lines: lines.join(' | '), errors: [...new Set(errors)]};
  } finally { try { ws?.close(); } catch (e) {} chrome.kill(); }
}

for (const id of GAMES) { try { console.log(JSON.stringify(await play(id))); } catch (e) { console.log(id, 'FAILED', e.message); } }
