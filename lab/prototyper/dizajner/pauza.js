// Game Prototyper — pause for any prototype (v4.21). Inserted as the first script of a version page; the stand calls
// window.__pauza.pauza() and .dalshe(). The game needs no pause of its own: its clocks stop (animation frames, timers,
// performance.now, Date.now — paused time is subtracted, so nothing jumps afterwards) and so does its sound (AudioContext,
// <audio>, <video>). Input during the pause is blocked by the stand with a layer over the game window.
(function () {
  "use strict";
  if (window.__pauza) return;
  const W = window, perf = performance.now.bind(performance), dateN = Date.now, raf = W.requestAnimationFrame.bind(W),
    caf = W.cancelAnimationFrame.bind(W), sTo = W.setTimeout.bind(W), sIv = W.setInterval.bind(W);
  let stoit = false, t0 = 0, nakop = 0;   // paused? · when it paused · total paused time
  const prostoj = () => nakop + (stoit ? perf() - t0 : 0);
  performance.now = () => perf() - prostoj();
  Date.now = () => dateN() - prostoj();

  // animation frames: during the pause a callback waits; afterwards it gets the time without the pause
  let nomer = 0; const nastoyashchie = new Map(), zhdut = new Map();
  W.requestAnimationFrame = cb => {
    const id = ++nomer;
    nastoyashchie.set(id, raf(ts => { nastoyashchie.delete(id); if (stoit) zhdut.set(id, cb); else cb(ts - prostoj()); }));
    return id;
  };
  W.cancelAnimationFrame = id => { zhdut.delete(id); const r = nastoyashchie.get(id); if (r != null) caf(r); nastoyashchie.delete(id); };

  // timers: one that fires during the pause runs on continue; an interval skips its ticks while paused
  const otlozheny = [];
  W.setTimeout = (cb, ms, ...a) => sTo(() => { if (typeof cb !== "function") return; if (stoit) otlozheny.push(() => cb(...a)); else cb(...a); }, ms);
  W.setInterval = (cb, ms, ...a) => sIv(() => { if (!stoit && typeof cb === "function") cb(...a); }, ms);

  // sound: every AudioContext is remembered when created
  const konteksty = [];
  for (const imya of ["AudioContext", "webkitAudioContext"]) {
    const K = W[imya]; if (!K) continue;
    const Obertka = function (...a) { const c = new K(...a); konteksty.push(c); return c; };
    Obertka.prototype = K.prototype; try { Object.setPrototypeOf(Obertka, K); } catch (e) {}
    W[imya] = Obertka;
  }
  const zvuchali = new Set(), igrali = new Set();
  const bezopasno = f => { try { f(); } catch (e) { sTo(() => { throw e; }, 0); } };

  W.__pauza = {
    stoit: () => stoit,
    pauza() {
      if (stoit) return; stoit = true; t0 = perf();
      for (const c of konteksty) if (c.state === "running") { zvuchali.add(c); c.suspend().catch(() => {}); }
      for (const m of document.querySelectorAll("audio, video")) if (!m.paused) { igrali.add(m); m.pause(); }
    },
    dalshe() {
      if (!stoit) return; nakop += perf() - t0; stoit = false;
      for (const c of zvuchali) c.resume().catch(() => {}); zvuchali.clear();
      for (const m of igrali) { const p = m.play(); if (p) p.catch(() => {}); } igrali.clear();
      const kadry = [...zhdut.values()]; zhdut.clear();
      const t = perf() - prostoj(); for (const cb of kadry) bezopasno(() => cb(t));
      for (const f of otlozheny.splice(0)) bezopasno(f);
    },
  };
})();
