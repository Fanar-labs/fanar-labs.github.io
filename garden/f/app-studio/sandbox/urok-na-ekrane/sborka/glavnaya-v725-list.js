/* ── v7.25 (02.12): once a game is chosen, everything after is in that game (author on v7.22, Would you rather: «поменял количество
   времени… и оказался опять на выборе… Нажал Done, и я попал опять в выбор игры… если я выбрал уже… игру… все, что я выбираю дальше,
   это уже в рамках этой игры. И плюс возможность сохранения»; on the 🎲: «нажал на кубик… и ничего не появилось… сделай запас»).
   (1) A new Time, Grade, What for or Subject put the first game of the list on the board — and the sheet of lines went with the game.
       Now the game you chose stays while it fits; the game you are making stays always (its clock takes the new minutes).
       «Chose» = the board shows a game the list did not put there itself (a card, ‹ ›, the wheel, the feed, Make the game).
   (2) «✓ Done» closed the sheet and showed the feed — the choice of games. Now the head of the sheet: «☆ Save» · «My sets» ·
       «‹ Other games» — the way back says where it goes. After Play and Close, the sheet of the game is back.
   (3) Save — the master design, rule 16 (Jeopardy 4.14, Classroom Bingo v36): Save asks a name; My sets — the saved sets of this game, a
       row each, open with a click, delete with a second click; in this browser, no sign-up. The name stays in the sheet's title line.
   (4) The 🎲 of a line takes a ready line not in the list — Would you rather had one set of 8, all 8 in the list: the die had nothing.
       Now three more sets per age (wyrMore), so the die has 24 lines in reserve. ── */
function wyrMore(b) {
  return b === 'teens' ? [
    ['School', [['have a 4-day school week', 'have a 2-hour lunch every day'], ['take every test with notes', 'take every test with a partner'],
      ['pick every class you take', 'pick every teacher you have'], ['do all homework in class', 'never have a test again'],
      ['be the best in math', 'be the best in writing'], ['give a speech to the whole school', 'sing a song in front of your class'],
      ['have school online', 'have school outdoors'], ['present first', 'present last']]],
    ['Tech', [['lose your phone for a week', 'lose the internet at home for a week'], ['only text', 'only call'],
      ['have a robot that does your homework', 'have a robot that does your chores'], ['live without music', 'live without movies'],
      ['go viral once', 'have 100 loyal followers'], ['make video games', 'test video games'],
      ['have a phone with no camera', 'have a phone with no apps'], ['know how to code', 'know how to fix any machine']]],
    ['Life', [['live in a big city', 'live in the country'], ['travel to the past', 'travel to the future'],
      ['read minds', 'see the future'], ['speak every language', 'play every instrument'],
      ['live on the Moon', 'live under the ocean'], ['have a personal chef', 'have a personal driver'],
      ['be famous', 'be best friends with someone famous'], ['have summer all year', 'have winter all year']]]] : [
    ['Animals', [['be a cheetah', 'be an eagle'], ['have a pet penguin', 'have a pet monkey'], ['be as big as an elephant', 'be as small as an ant'],
      ['live in the jungle', 'live under the sea'], ['ride a horse', 'ride a camel'], ['have a tail', 'have wings'],
      ['be a lion for a day', 'be a dolphin for a day'], ['meet a real dinosaur', 'meet a real dragon']]],
    ['School', [['have recess all day', 'have art class all day'], ['read a book', 'listen to a story'],
      ['be the teacher for a day', 'be the principal for a day'], ['go on a field trip to the zoo', 'go on a field trip to a museum'],
      ['have a class hamster', 'have a class fish'], ['do math with a robot', 'read with a dog'],
      ['sit on a ball chair', 'sit on a beanbag'], ['write with a pencil', 'write on a tablet']]],
    ['Silly', [['have spaghetti hair', 'have marshmallow fingers'], ['walk backwards all day', 'hop on one foot all day'],
      ['sneeze glitter', 'burp bubbles'], ['have a nose that glows', 'have ears that sing'], ['wear a cape every day', 'wear a crown every day'],
      ['talk like a robot', 'talk like a pirate'], ['live in a candy house', 'live in a toy store'], ['have a cat that barks', 'have a dog that meows']]]];
}

/* the head of the sheet: ☆ Save · My sets · ‹ Other games; the builder calls it in place of «✓ Done» (sobrat_v7_src.py) */
const FC25 = {back: '', mark: () => {}};
function FC25head(s, get, close) {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const KEY = 'funclass-sets-' + cur.id;   /* one key per game, for every version */
  const sets = () => { try { const a = JSON.parse(ls.get(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const putSets = a => { ls.set(KEY, JSON.stringify(a.slice(0, 30))); return true; };   /* a private window keeps them until the page closes */
  const kOf = rows => JSON.stringify(rows.map(r => s.cols.map(c => String(r[c.k] || '').trim().toLowerCase())));
  const clean = rows => rows.map(r => { const o = {}; s.cols.forEach(c => o[c.k] = r[c.k] || ''); return o; });
  const when = () => { const d = new Date(); return d.toLocaleDateString('en-US', {month: 'short', day: 'numeric'}); };
  const nameNow = () => { const sh = get(), f = sh ? sh.from().replace(/^[★✨]\s*/, '') : ''; return (f || s.title.replace(/…$/, '')).slice(0, 50); };

  const wrap = el('span', 's25');
  const sv = el('button', 'sdone s25sv'); sv.type = 'button'; sv.innerHTML = '<span class="st" aria-hidden="true">☆</span> <span>Save</span>';
  sv.title = 'Keep these ' + s.noun[1] + ' in My sets — in this browser, on this computer';
  const my = el('button', 'sdone s25my'); my.type = 'button'; my.setAttribute('aria-expanded', 'false');
  my.title = 'The sets of ' + s.noun[1] + ' you saved for this game';
  const back = el('button', 'sdone s25bk', '‹ Other games'); back.type = 'button';
  back.title = 'Close this list and choose another game — your ' + s.noun[1] + ' stay here, and in My sets if you saved them';
  back.onclick = () => close();
  wrap.append(sv, my, back);
  const pan = el('div', 's25p'); pan.hidden = true; pan.setAttribute('role', 'region');
  let panFor = null;
  const myCount = () => { const n = sets().length; my.textContent = 'My sets' + (n ? ' · ' + n : '') + ' ▾'; };
  function shut() { pan.hidden = true; pan.textContent = ''; my.setAttribute('aria-expanded', 'false'); panFor = null; }
  function place() { const fcs = wrap.closest('.fcs'); if (fcs && pan.parentNode !== fcs) fcs.querySelector('.fcs-h').after(pan); }
  function savedNow(rows) {   /* the Save button says whether the list on the screen is a saved one */
    const k = kOf(rows), hit = sets().find(x => x.k === k);
    sv.classList.toggle('done', !!hit); sv.querySelector('.st').textContent = hit ? '★' : '☆'; sv.lastChild.textContent = hit ? 'Saved' : 'Save';
    sv.title = hit ? '“' + hit.name + '” is in My sets. Click to save it under another name' : 'Keep these ' + s.noun[1] + ' in My sets — in this browser, on this computer';
    sv.disabled = !rows.length;
  }
  FC25.mark = rows => savedNow(rows);
  function saveWin() {
    place(); pan.textContent = ''; pan.setAttribute('aria-label', 'Save these ' + s.noun[1]); panFor = sv; pan.hidden = false;
    const row = el('div', 's25r'), inp = el('input', 's25i'), ok = el('button', 's25ok', 'Save'), x = el('button', 's25x', '×');
    inp.type = 'text'; inp.maxLength = 50; inp.value = nameNow(); inp.setAttribute('aria-label', 'The name of the set'); ok.type = x.type = 'button';
    x.title = 'Close'; x.onclick = shut;
    const go = () => {
      const sh = get(); if (!sh) return; const rows = clean(sh.rows()); if (!rows.length) return;
      const name = inp.value.replace(/\s+/g, ' ').trim() || nameNow(), k = kOf(rows);
      const a = [{id: String(Date.now()), name, sub: rows.length + ' ' + (rows.length === 1 ? s.noun[0] : s.noun[1]) + ' · ' + when(), rows, k}]
        .concat(sets().filter(y => y.k !== k && y.name !== name));
      if (!putSets(a)) { shut(); return; }
      shut(); myCount(); sh.set(sh.rows(), '★ ' + name); savedNow(rows);
    };
    ok.onclick = go; inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } if (e.key === 'Escape') { e.preventDefault(); shut(); sv.focus(); } });
    row.append(inp, ok, x); pan.append(el('div', 's25h', 'Save to My sets'), row);
    inp.focus({preventScroll: true}); try { inp.select(); } catch (e) {}
  }
  function myWin() {
    place(); pan.textContent = ''; pan.setAttribute('aria-label', 'My sets'); panFor = my; pan.hidden = false; my.setAttribute('aria-expanded', 'true');
    const a = sets(), hd = el('div', 's25h', 'My sets · ' + cur.n), x = el('button', 's25x', '×'); x.type = 'button'; x.title = 'Close'; x.onclick = shut;
    hd.append(x); pan.append(hd);
    if (!a.length) pan.append(el('p', 's25n', 'Nothing saved yet. ☆ Save keeps the ' + s.noun[1] + ' of this list here.'));
    a.forEach(it => {
      const row = el('div', 's25r'), o = el('button', 's25o'), d = el('button', 's25d', '×'); o.type = d.type = 'button';
      o.append(el('b', '', it.name), el('small', '', it.sub)); o.title = 'Put this set in the list';
      o.onclick = () => { const sh = get(); if (!sh) return; shut(); sh.set(it.rows.map(r => Object.assign({}, r)), '★ ' + it.name); };
      d.title = 'Delete this set'; d.setAttribute('aria-label', 'Delete ' + it.name);
      d.onclick = () => { if (!d.classList.contains('sure')) { d.classList.add('sure'); d.textContent = 'Delete?'; return; }
        putSets(sets().filter(y => y.id !== it.id)); myCount(); myWin(); const sh = get(); if (sh) savedNow(sh.rows()); };
      row.append(o, d); pan.append(row);
    });
  }
  sv.onclick = () => { if (panFor === sv) return shut(); saveWin(); };
  my.onclick = () => { if (panFor === my) return shut(); myWin(); };
  myCount();
  return wrap;
}

{
  const TOOL = $('board').closest('.tool');
  const making = () => TOOL.classList.contains('sheeting');
  /* (1) the chosen game stays: the list puts a game on the board only when the teacher has not chosen one */
  /* the older layers draw the first game of the list on the way — that draw alone closed the sheet; so they draw nothing here, the end draws once */
  let auto = cur, hold = false;
  const draw25 = draw;
  draw = function () { if (!hold) return draw25.apply(this, arguments); };
  const refilter25 = refilter;
  refilter = function () {
    const keep = cur, chosen = !!keep && (keep !== auto || making());
    hold = true;
    try { refilter25.apply(this, arguments); } finally { hold = false; }
    if (chosen && cur !== keep && (list.includes(keep) || making())) cur = keep;
    draw();
    auto = cur === keep && chosen ? auto : cur;
  };
  /* (2) after Play and Close: the sheet of the game is back, where the teacher left it */
  const closeLive25 = closeLive;
  closeLive = function () {
    closeLive25.apply(this, arguments);
    const id = FC25.back; FC25.back = '';
    if (id && cur && cur.id === id && !making()) $('goBtn').click();
  };
  $('tClose').onclick = closeLive;
}
