/* Замер звука в живом раунде Brain Breaks (музыкальная ревизия 09.12).
   Вставить в страницу ДО нажатия Start the break (AudioContext создаётся по клику).
   Пишет каждые 40 мс уровень (RMS и пик) того, что уходит в колонки, и смену подписи #pSay.
   Отчёт по фазам: window.__report() → {фаза: {n, sec, rms, fill (доля окон, где что-то звучит), pk}}.
   Ничего в странице не меняет: анализатор подключается параллельно выходу. */
(function () {
  if (window.__au) { window.__au.log = []; window.__au.steps = []; return; }
  const au = (window.__au = { log: [], steps: [], ctxs: [] });
  const origConnect = AudioNode.prototype.connect;
  const anal = new WeakMap();
  function getAn(ctx) {
    let a = anal.get(ctx);
    if (!a) { a = ctx.createAnalyser(); a.fftSize = 2048; anal.set(ctx, a); au.ctxs.push({ ctx, a }); }
    return a;
  }
  AudioNode.prototype.connect = function (dest, ...rest) {
    const r = origConnect.call(this, dest, ...rest);
    try { if (dest && dest === this.context.destination && !(this instanceof AnalyserNode)) origConnect.call(this, getAn(this.context)); } catch (e) {}
    return r;
  };
  const buf = new Float32Array(2048);
  let t0 = performance.now(), last = '';
  setInterval(() => {
    const c = au.ctxs.at(-1), wall = +((performance.now() - t0) / 1000).toFixed(2);
    const say = (document.getElementById('pSay')?.textContent || '').trim();
    const left = document.getElementById('pLeft')?.textContent || '';
    if (say !== last) { last = say; au.steps.push({ t: wall, txt: say + ' [' + left + ']' }); }
    if (!c || c.ctx.state === 'closed') { au.log.push({ t: wall, rms: 0, pk: 0, off: 1 }); return; }
    c.a.getFloatTimeDomainData(buf);
    let s = 0, pk = 0; for (const v of buf) { s += v * v; pk = Math.max(pk, Math.abs(v)); }
    au.log.push({ t: wall, rms: +Math.sqrt(s / buf.length).toFixed(4), pk: +pk.toFixed(3) });
  }, 40);
  window.__report = function () {
    const L = au.log, S = au.steps, out = {};
    for (let i = 0; i < S.length; i++) {
      const a = S[i].t, b = S[i + 1]?.t ?? L.at(-1).t;
      const seg = L.filter(x => x.t > a + 0.05 && x.t < b - 0.05); if (!seg.length) continue;
      const ph = S[i].txt.split(' [')[0] || '(пусто)';
      const o = (out[ph] ??= { n: 0, sec: 0, rms: 0, fill: 0, pk: 0 });
      o.n++; o.sec += b - a;
      o.rms += seg.reduce((s, x) => s + x.rms, 0) / seg.length;
      o.fill += seg.filter(x => x.rms > 0.004).length / seg.length;
      o.pk = Math.max(o.pk, ...seg.map(x => x.pk));
    }
    for (const k in out) { const o = out[k]; o.rms = +(o.rms / o.n).toFixed(4); o.fill = +(o.fill / o.n).toFixed(2); o.sec = +o.sec.toFixed(1); }
    return out;
  };
})();
