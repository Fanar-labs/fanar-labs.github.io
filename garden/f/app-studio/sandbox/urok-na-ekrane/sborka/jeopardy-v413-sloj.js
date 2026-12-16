  /* ══ v4.13 (30.11, night, the author's word «без ✨ пока»): the site has no AI server yet — the page asks it once;
       no answer — every ✨ and every «+ tell ✨» field is hidden, a typed topic only names the board; the server comes up — all is back by itself ══ */
  let NOAI = false;
  const HOW1 = [...document.querySelectorAll('h3')].find(h => h.textContent === 'Fill the board');
  const HOW1_NOAI = 'Pick a topic above the board — Math, English, Science, History, Geography, a holiday, a party — and 🎲 brings other ready questions: for the whole board, for one category, for one square. Your own questions: 📋 — paste them in any form or drop a photo. Click any square to write or change its question; 📌 keeps a line.';
  function aiOff() {
    NOAI = true; document.documentElement.classList.add('noai');
    if (HOW1 && HOW1.nextElementSibling) HOW1.nextElementSibling.textContent = HOW1_NOAI;
    if (POP) { const k = POP; popClose(); popOpen(k.ci, k.r); }
  }
  const boardAI412 = boardAI;
  boardAI = function (topic, title, id, again) {
    if (!NOAI) return boardAI412(topic, title, id, again);
    const t = String(topic || '').replace(/\s+/g, ' ').trim(); if (t) { S.title = t.slice(0, 60); save(); drawTbar(); renderSrc(); }
  };
  const popOpen412 = popOpen;
  popOpen = function (ci, r) { popOpen412(ci, r); if (NOAI && POP) { pop.querySelectorAll('.ask, .spk').forEach(x => x.remove()); placePop(); } };
  (async () => {
    try {
      const c = new AbortController(), tm = setTimeout(() => c.abort(), 6000);
      const r = await fetch('/api/health', {signal: c.signal}); clearTimeout(tm);
      const d = r.ok ? await r.json().catch(() => null) : null;
      if (!d || !d.ok) aiOff();
    } catch (e) { aiOff(); }
  })();
