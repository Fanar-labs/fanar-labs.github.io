  /* ══ v4.14 (30.11, night, the author over the live 1.38): «Save» keeps a board in «My games» — in this browser, no sign-up
       (as Classroom Bingo v36: Save + My games, open or delete with a second click); the file view hides the settings above the board ══ */
  const GKEY = 'funclass-jeopardy-games';   /* one key for every version: a new version must not lose the teacher's games */
  const games = () => { try { const a = JSON.parse(localStorage.getItem(GKEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const putGames = a => { try { localStorage.setItem(GKEY, JSON.stringify(a.slice(0, 30))); return true; } catch (e) { return false; } };
  const clsNow = () => { const b = document.querySelector('#clsSeg [aria-pressed="true"]'); return b ? b.textContent.trim() : ''; };
  const nameNow = () => { const t = String(S.title || '').trim() || 'Review game'; const c = clsNow(); return (c && !t.includes(c) ? t + ' · ' + c : t).slice(0, 60); };
  const nQ = o => o.cats.slice(0, o.nc).reduce((a, c) => a + c.tiles.slice(0, o.nr).filter(t => String(t.q || '').trim()).length, 0);
  const when = () => { const d = new Date(); return d.toLocaleDateString('en-US', {month: 'short', day: 'numeric'}) + ', ' + d.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'}); };

  /* one small window for both: under «My games» or over «Save» */
  const gp = el('div', 'mygp'); gp.hidden = true; gp.setAttribute('role', 'dialog'); $('wall').append(gp);
  let gpFor = null;
  function gpPlace(btn, up) {
    const w = $('wall').getBoundingClientRect(), b = btn.getBoundingClientRect(), pw = Math.min(360, w.width - 16);
    gp.style.width = pw + 'px';
    gp.style.left = Math.max(8, Math.min(w.width - pw - 8, b.left - w.left + b.width / 2 - pw / 2)) + 'px';
    if (up) { gp.style.top = ''; gp.style.bottom = (w.bottom - b.top + 8) + 'px'; } else { gp.style.bottom = ''; gp.style.top = (b.bottom - w.top + 8) + 'px'; }
  }
  function gpClose() { if (gp.hidden) return; gp.hidden = true; gp.textContent = ''; if (gpFor) gpFor.setAttribute('aria-expanded', 'false'); gpFor = null; }
  addEventListener('pointerdown', e => { if (gp.hidden || gp.contains(e.target) || (gpFor && gpFor.contains(e.target))) return; gpClose(); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !gp.hidden) { e.preventDefault(); e.stopPropagation(); const f = gpFor; gpClose(); if (f) f.focus({preventScroll: true}); } }, true);

  /* «My games ▾» — in the settings above the board, the way Classroom Bingo has it */
  const myb = el('button', 'hbtn mygb'); myb.type = 'button'; myb.id = 'myGames'; myb.setAttribute('aria-haspopup', 'dialog'); myb.setAttribute('aria-expanded', 'false');
  myb.title = 'The games you saved in this browser';
  myb.append(el('span', '', 'My games'), el('span', 'myn')); { const c = el('span', 'car', '▾'); c.setAttribute('aria-hidden', 'true'); myb.append(c); }
  { const sep = el('i', 'hsep'); sep.setAttribute('aria-hidden', 'true'); $('sizeBtn').after(sep, myb); }
  const myCount = () => { const n = games().length; myb.querySelector('.myn').textContent = n ? ' · ' + n : ''; };
  myCount();
  function myList() {
    gp.textContent = ''; gp.setAttribute('aria-label', 'My games'); gp.classList.remove('save');
    const a = games();
    gp.append(el('div', 'gph', 'My games'));
    if (!a.length) gp.append(el('p', 'gpn', 'Nothing saved yet. ☆ Save under the board keeps a game here.'));
    a.forEach(x => {
      const row = el('div', 'gpr'), o = el('button', 'gpo'), d = el('button', 'gpd', '×');
      o.type = d.type = 'button'; o.append(el('b', '', x.name), el('small', '', x.sub));
      o.title = 'Open this game — the board you have now: ↶ brings it back';
      o.addEventListener('click', () => { gpClose(); openGame(x.id); });
      d.title = 'Delete this game'; d.setAttribute('aria-label', 'Delete ' + x.name);
      d.addEventListener('click', e => {
        e.stopPropagation();
        if (!d.classList.contains('sure')) { d.classList.add('sure'); d.textContent = 'Delete?'; return; }
        putGames(games().filter(y => y.id !== x.id)); myCount(); myList();
      });
      row.append(o, d); gp.append(row);
    });
    gpPlace(myb, false); gp.hidden = false; gpFor = myb; myb.setAttribute('aria-expanded', 'true');
    const f = gp.querySelector('.gpo'); if (f) f.focus({preventScroll: true});
  }
  myb.addEventListener('click', e => { e.stopPropagation(); touch(); if (gpFor === myb) { gpClose(); return; } gpClose(); if (POP) popClose(); myList(); });
  function openGame(id) {
    const x = games().find(y => y.id === id); if (!x || !x.o || !Array.isArray(x.o.cats)) return;
    const u = snap();
    Object.assign(S, clone(x.o)); S.used = {}; S.log = []; S.turn = 0; S.finDone = false; S.teams.forEach(t => { t.score = 0; });
    shapeFix(); buildList();
    if (VIEW === 'cover') setView('board');
    afterChange(); drawTbar();
    tip('📂 ' + x.name, u);
  }

  /* «☆ Save» — under the board, beside Download */
  const svb = el('button', 'sbtn svb'); svb.type = 'button'; svb.id = 'saveGame'; svb.setAttribute('aria-haspopup', 'dialog'); svb.setAttribute('aria-expanded', 'false');
  svb.innerHTML = '<span class="st" aria-hidden="true">☆</span><span>Save</span>';
  svb.title = 'Keep this game in My games — in this browser, on this computer';
  $('dlBtn').before(svb);
  function saveWin() {
    gp.textContent = ''; gp.setAttribute('aria-label', 'Save this game'); gp.classList.add('save');
    const inp = el('input', 'gpi'), ok = el('button', 'gpb', 'Save'), row = el('div', 'gps');
    inp.type = 'text'; inp.maxLength = 60; inp.value = nameNow(); inp.setAttribute('aria-label', 'The name of the game');
    ok.type = 'button';
    const go = () => {
      const o = snap(), k = JSON.stringify([o.cats.slice(0, o.nc).map(c => [c.name, c.tiles.slice(0, o.nr).map(t => [t.q, t.a])]), o.fin, o.finOff]);
      const name = inp.value.replace(/\s+/g, ' ').trim() || nameNow();
      const a = [{id: String(Date.now()), name, sub: nQ(o) + ' questions · ' + o.nc + ' × ' + o.nr + ' · saved ' + when(), o, k}].concat(games().filter(y => y.k !== k));
      if (!putGames(a)) { tip('This browser keeps nothing — Download keeps the game as a file'); gpClose(); return; }
      myCount(); gpClose();
      svb.classList.add('done'); svb.querySelector('.st').textContent = '★'; svb.lastChild.textContent = 'Saved';
      clearTimeout(saveWin.t); saveWin.t = setTimeout(() => { svb.classList.remove('done'); svb.querySelector('.st').textContent = '☆'; svb.lastChild.textContent = 'Save'; }, 2600);
      tip('★ “' + name + '” — in My games');
    };
    ok.addEventListener('click', go);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    row.append(inp, ok); gp.append(el('div', 'gph', 'Save to My games'), row);
    gpPlace(svb, true); gp.hidden = false; gpFor = svb; svb.setAttribute('aria-expanded', 'true');
    inp.focus({preventScroll: true}); try { inp.select(); } catch (e) {}
  }
  svb.addEventListener('click', e => { e.stopPropagation(); touch(); if (gpFor === svb) { gpClose(); return; } gpClose(); if (POP) popClose(); saveWin(); });
  const drawFoot413 = drawFoot;
  drawFoot = function () {
    drawFoot413();
    svb.hidden = VIEW === 'cover'; svb.disabled = !filled();
  };
  /* the file view: the settings above the board step aside (CSS by data-view); the small window closes with any change of view */
  const setView413 = setView;
  setView = function (v) { gpClose(); setView413(v); };
  addEventListener('resize', () => gpClose());
