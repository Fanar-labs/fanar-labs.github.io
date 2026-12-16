/* ── v7.26 (02.12): the word games on the shared sheet; in a game, the settings above are only the ones that change it
   (author on v7.25: «Hot Seat у нас очень давно… не обновлялся по мастер-дизайну, он прям старый. Обнови его»; «шарады… в старом дизайне…
   тоже надо… обновить»; «в режиме настроек… выбираю ячейку справа… они накладываются друг на друга»; «когда я уже выбрал какую-то игру…
   зачем мне что-то выбирать теперь сверху… если они ничего не меняют»; «Play the break меня, не создала… скорее настроить»;
   «нет нигде сетов с темами?… сразу захотелось иметь здесь это разнообразие по темам»).
   (1) Hot seat, Charades, Pictionary leave the old word editor that lay over the board (v6.2: bMake) for the sheet beside the board, as
       Would you rather and Four corners: ready sets by topic, ✨ any topic, 🎲 per line, 📌, ☆ Save · My sets. One list for the three
       (as before: «Hot seat, Charades and Pictionary all use them»); your old words (funclass-mywords) come over as yours.
       The old editor and the feed beside it were both open — that was the two widgets over each other; the editor is gone.
   (2) The ✨ of words asks the proxy for «pairs» (a bingo word on a topic, 1–3 words) and keeps the word: the proxy has no kind for game
       words in /api/lines, and the server changes only by the author's word.
   (3) While a game is being made, the settings above show only what changes it: What for never (it chooses games); Holiday where the
       game has a holiday set; Subject for the word games (Science, History). A change of Grade, Holiday or Subject puts its ready set in
       the list while the list is a ready one (yours stays yours).
   (4) The breaks: «▶ Play the break» opened the Brain Breaks page — now «Set up the break →» (builder). ── */
var W26S;   /* the sheet of words, made when the sheet code asks (wordSheets runs before this part) */
function wordSheets() {
  const R1 = a => a.map(w => ({w}));
  const B = () => st.grade === 'k2' ? 'k2' : st.grade === '612' ? 'teens' : '35';
  /* topic sets, written for this page 02.12: things a class can explain, act or draw */
  const TOP = {
    kids: [['Animals', ['lion', 'monkey', 'giraffe', 'turtle', 'octopus', 'parrot', 'kangaroo', 'shark', 'owl', 'bear', 'zebra', 'crab', 'horse', 'bee', 'whale', 'snail']],
      ['Food', ['spaghetti', 'sandwich', 'pancakes', 'watermelon', 'popcorn', 'cereal', 'tacos', 'carrot', 'soup', 'cupcake', 'hot dog', 'lemon', 'cheese', 'eggs', 'grapes', 'milkshake']],
      ['Jobs', ['doctor', 'firefighter', 'teacher', 'chef', 'pilot', 'farmer', 'police officer', 'dentist', 'artist', 'builder', 'mail carrier', 'vet', 'scientist', 'bus driver', 'singer', 'coach']],
      ['Sports & play', ['soccer', 'basketball', 'swimming', 'jump rope', 'tag', 'hide and seek', 'skating', 'tennis', 'baseball', 'bowling', 'karate', 'hopscotch', 'gymnastics', 'kite flying', 'fishing', 'skiing']],
      ['Actions', ['brush your teeth', 'tie your shoes', 'ride a bike', 'climb a tree', 'bake a cake', 'walk a dog', 'blow bubbles', 'fly a kite', 'take a photo', 'wash the dishes', 'paint a picture', 'build a sandcastle', 'catch a fish', 'play the drums', 'go to sleep', 'eat spaghetti']]],
    teens: [['Jobs', ['surgeon', 'architect', 'pilot', 'journalist', 'lawyer', 'chef', 'astronaut', 'game designer', 'nurse', 'detective', 'farmer', 'electrician', 'firefighter', 'photographer', 'mechanic', 'judge']],
      ['Sports', ['volleyball', 'skateboarding', 'surfing', 'rock climbing', 'fencing', 'archery', 'snowboarding', 'boxing', 'golf', 'rowing', 'track and field', 'ping pong', 'hockey', 'wrestling', 'diving', 'cycling']],
      ['Places', ['airport', 'hospital', 'library', 'movie theater', 'gym', 'museum', 'campsite', 'beach', 'subway', 'bakery', 'zoo', 'stadium', 'hotel', 'farm', 'courtroom', 'space station']],
      ['Actions', ['parallel parking', 'taking a selfie', 'cooking dinner', 'changing a tire', 'walking a tightrope', 'giving a speech', 'packing a suitcase', 'texting', 'doing yoga', 'playing guitar', 'running late', 'ordering food', 'building furniture', 'studying for a test', 'catching a bus', 'mowing the lawn']],
      ['Feelings', ['nervous', 'proud', 'bored', 'surprised', 'jealous', 'embarrassed', 'excited', 'confused', 'grateful', 'tired', 'curious', 'calm', 'frustrated', 'brave', 'shy', 'hopeful']]]};
  const ready = g => () => {
    const b = B(), out = [{name: 'Everyday', rows: R1(WORDS[b])}].concat(TOP[b === 'teens' ? 'teens' : 'kids'].map(([n, w]) => ({name: n, rows: R1(w)})));
    const sci = {name: 'Science', rows: R1(SCIW[b])}, his = {name: 'History', rows: R1(HISW[b])};
    if (st.sub === 'science') out.unshift(sci); else out.push(sci);
    if (g !== 'pictionary') { if (st.sub === 'history') out.unshift(his); else out.push(his); }
    if (st.hol && HW[st.hol]) out.unshift({name: HNAME[st.hol], rows: R1(HW[st.hol][b])});
    return out;
  };
  const one = g => ({kind: 'pairs', cols: [{k: 'w', ph: 'Type a word or phrase…', max: 40}], title: 'Words', noun: ['word', 'words'],
    key: 'funclass-lines-words', sets: 'words', words: 1, hol: 1, examples: 'farm animals, verbs, the water cycle', on: () => true,
    topics: () => st.grade === '612' ? ['jobs', 'science', 'sports', 'feelings'] : ['animals', 'food', 'jobs', 'sports'], ready: ready(g)});
  W26S = {'hot-seat': one('hot-seat'), charades: one('charades'), pictionary: one('pictionary')};
  /* your words of the old editor come over once, as yours */
  try {
    if (ls.get('funclass-lines-words') === null) { const w = (ls.get('funclass-mywords') || '').split('\n').map(x => x.trim()).filter(Boolean);
      if (w.length) ls.set('funclass-lines-words', JSON.stringify({rows: w.slice(0, 30).map(x => ({w: x.slice(0, 40), y: 1})), from: 'Your words'})); }
  } catch (e) {}
  return W26S;
}
/* what the class sees while the teacher makes the list: one word, the way the game shows it */
function wordFace(g, r, i, n) {
  const e = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const of = n > 1 ? '<small class="of">' + (i + 1) + ' of ' + n + '</small>' : '';
  const say = g.id === 'hot-seat' ? 'Explain it — don’t say it!' : g.id === 'pictionary' ? 'Draw it — no letters, no words!' : 'Act it out — no sounds!';
  const note = g.id === 'hot-seat' ? 'The one in the hot seat has their back to the board' : 'In the game the word stays hidden — only the ' + (g.id === 'pictionary' ? 'drawer' : 'actor') + ' looks';
  return '<div class="colw"><div class="say">' + say + of + '</div><div class="wordc"><b>' + e(r.w || '…') + '</b><span>' + note + '</span></div></div>';
}
const FC26 = {s: null, get: null};
{
  const TOOL = $('board').closest('.tool');
  const making = () => TOOL.classList.contains('sheeting');
  const WS = id => W26S && W26S[id];
  /* the sheet's head tells this part which sheet is open */
  const head25 = FC25head;
  FC25head = function (s, get, close) { FC26.s = s; FC26.get = get; return head25(s, get, close); };
  /* the words of the list are the deck of the three games */
  function wordsNow(s) {
    let d = null; try { d = JSON.parse(ls.get(s.key) || 'null'); } catch (e) {}
    const mine = d && Array.isArray(d.rows) && (d.rows.some(r => r.y || r.p || r.ai) || /^★/.test(d.from || '')) ? d.rows : null;
    return (mine || (s.ready()[0] || {rows: []}).rows).map(r => String(r.w || '').trim()).filter(Boolean);
  }
  const deck26 = deck;
  deck = function () { const s = WS(cur && cur.id); if (s) { const w = wordsNow(s); if (w.length) return w; } return deck26.apply(this, arguments); };
  /* in play: «✎ My words» of the old editor steps aside — the words are made in the sheet */
  const pb26 = playBoard;
  playBoard = function (g) { pb26.apply(this, arguments); if (WS(g.id)) { $('tAct3').hidden = g.play === 'hotseat' ? true : $('tAct3').hidden; if (g.play === 'secret') $('tAct4').hidden = true; } };
  $('bMine').onclick = () => $('goBtn').click();

  /* (3) the settings above, while a game is made */
  let seen = '';
  const draw26 = draw;
  draw = function () {
    draw26.apply(this, arguments);
    const s = making() && FC26.s, sh = s && FC26.get && FC26.get();
    const hide = {goal: !!s, hol: !!s && !s.hol && !(cur && cur.id === 'would-you-rather'), sub: !!s && !s.words};
    $('hSet').querySelectorAll('.hp').forEach(b => { b.hidden = !!hide[b.dataset.k]; });
    const dv = $('hSet').querySelector('.hdiv'); if (dv) dv.hidden = hide.hol && hide.sub;
    $('bMine').hidden = true;
    const now = [st.grade, st.hol, st.sub].join('|');
    if (sh && seen && now !== seen) {
      const rows = sh.rows(), from = sh.from();
      if (!rows.some(r => r.y || r.p || r.ai) && !/^[★✨]/.test(from)) {
        /* a new day or subject: its own set first; a new grade alone: the same set for that grade */
        const onlyGrade = now.split('|').slice(1).join('|') === seen.split('|').slice(1).join('|');
        const sets = s.ready(), r0 = (onlyGrade && sets.find(x => x.name === from)) || sets[0];
        if (r0) sh.set(r0.rows.map(r => Object.assign({}, r)), r0.name);
      }
    }
    seen = sh ? now : '';
  };
}
