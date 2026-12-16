// Настоящая страница Simple English Wikipedia «Formula One» (CC BY-SA): кадр во всю высоту + строки разделов Safety и Cars (для маркера в ролике).
// node snyat_wiki.mjs → f1-stranica.png (1040×H), f1-stroki.json
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const PROF = fs.mkdtempSync(path.join(os.tmpdir(), 'wiki-')), PORT = 9800 + Math.floor(Math.random() * 100);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
  '--user-data-dir=' + PROF, '--remote-debugging-port=' + PORT, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
await new Promise(r => chrome.stderr.on('data', d => { if (/ws:\/\//.test(String(d))) r(); }));
const page = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => { const m = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (m.result?.exceptionDetails) console.error('ОШИБКА:', JSON.stringify(m.result.exceptionDetails).slice(0, 400)); return m.result?.result?.value; };
try {
  await send('Emulation.setDeviceMetricsOverride', { width: 1040, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.enable'); await send('Page.navigate', { url: 'https://simple.wikipedia.org/wiki/Formula_One' });
  for (let k = 0; k < 100 && (await ev('document.readyState')) !== 'complete'; k++) await new Promise(r => setTimeout(r, 200));
  await new Promise(r => setTimeout(r, 1500));
  console.log('адрес:', await ev('location.href'), '| абзацев:', await ev("document.querySelectorAll('#mw-content-text p').length"), '|', await ev("[...document.querySelectorAll('#mw-content-text p')].map(p=>p.textContent.slice(0,20)).join(' / ')"));
  const info = await ev(`(() => {
    const ps = [...document.querySelectorAll('#mw-content-text p')];
    const want = [ps.find(p => p.textContent.startsWith('Drivers are paid')), ps.find(p => p.textContent.startsWith('Carbon fiber'))];
    const lines = want.map(p => { const rg = document.createRange(); rg.selectNodeContents(p);
      return [...rg.getClientRects()].map(r => ({ x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height })); });
    const heads = [...document.querySelectorAll('.mw-heading2, h2')].map(h => ({ t: h.textContent.trim().slice(0, 30), y: h.getBoundingClientRect().top + scrollY }));
    return { H: document.documentElement.scrollHeight, W: document.documentElement.scrollWidth, lines, heads,
             texts: want.map(p => p.textContent.trim()) };
  })()`);
  fs.writeFileSync('f1-stroki.json', JSON.stringify(info, null, 1));
  const H = Math.min(info.H, 4000);
  await send('Emulation.setDeviceMetricsOverride', { width: 1040, height: H, deviceScaleFactor: 1, mobile: false });
  await new Promise(r => setTimeout(r, 800));
  const s = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1040, height: H, scale: 1 } });
  fs.writeFileSync('f1-stranica.png', Buffer.from(s.result.data, 'base64'));
  console.log('ok', info.W, info.H, 'строк', info.lines.map(l => l.length), info.heads.map(h => h.t + '@' + Math.round(h.y)).join(' · '));
} finally { ws.close(); chrome.kill('SIGKILL'); try { fs.rmSync(PROF, { recursive: true, force: true }); } catch (e) {} }
process.exit(0);
