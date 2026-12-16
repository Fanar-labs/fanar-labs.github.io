/* ── v7.29 (02.12): Four corners · A–D answers gets its sheet of questions (author on v7.28: «Почему на sit-down и на a-d answers нет такой
   опции?… кажется, что… лист вопросов как минимум точно можно настроить здесь… Или ты просто руки не дошли?» — «Да, сделай»).
   A line is a question, the right answer and three wrong ones. On the board the four answers stand in the corners A–D, each question in its
   own order (by its number — the same on the board, in the sheet's picture and in PowerPoint): every four questions the right one visits A–D.
   «👁 Show the answer» lights its corner. Ready sets by grade and subject; your own lines; Save · My sets; PowerPoint (the question, then
   the same slide with the answer). No ✨: the proxy has no kind for a question with four answers — the server changes only by the author's word.
   Sit down stays without a sheet: there is no material in it, the die picks a corner. ── */
function adOrder(r, i) {   /* the four answers of question i in their corners: [{t, ok}] */
  /* the right corner goes by the number of the question: every four questions it visits A, B, C and D once, never twice in a row
     (a hash of the text gave «CCBCAAAA» — no D, four A in a row, and the answer jumped corners while the teacher typed) */
  const P = [2, 0, 3, 1, 0, 2, 1, 3, 1, 3, 0, 2, 3, 1, 2, 0];
  let h = 7; String(r.q || '').split('').forEach(c => { h = (h * 31 + c.charCodeAt(0)) >>> 0; });
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13;
  const a = [{t: r.a, ok: 1}, {t: r.b}, {t: r.c}, {t: r.d}].map(x => ({t: String(x.t || '').trim(), ok: !!x.ok}));
  const w = a.slice(1), k = h % 3, out = w.slice(k).concat(w.slice(0, k));   /* the wrong ones in an order of their own */
  out.splice(P[(i || 0) % 16], 0, a[0]);
  return out;
}
function adFace(g, r, i, n) {
  const e = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const of = n > 1 ? '<small class="of">' + (i + 1) + ' of ' + n + '</small>' : '';
  return '<div class="colw ad"><div class="say">' + e(r.q || '…') + of + '</div><div class="corners ad">' +
    adOrder(r, i).map((x, j) => '<i' + (x.ok ? ' data-right' : '') + '><b>' + 'ABCD'[j] + '</b><span>' + e(x.t || '…') + '</span></i>').join('') + '</div></div>';
}
function adSheet(STMT) {
  const Q = a => a.map(([q, r, w1, w2, w3]) => ({q, a: r, b: w1, c: w2, d: w3}));
  /* ready sets, written for this page 02.12: one right answer that does not wait for the teacher's judgement */
  const SETS = {
    k2: [['Animals', [['Which animal says “moo”?', 'a cow', 'a dog', 'a cat', 'a duck'], ['Which animal can fly?', 'a bird', 'a fish', 'a dog', 'a pig'],
        ['Which animal lives in water?', 'a fish', 'a cat', 'a horse', 'a sheep'], ['What do bees make?', 'honey', 'milk', 'eggs', 'bread'],
        ['Which animal has a long trunk?', 'an elephant', 'a lion', 'a zebra', 'a monkey'], ['A baby dog is a…', 'puppy', 'kitten', 'calf', 'chick'],
        ['Which animal hops?', 'a kangaroo', 'a snake', 'a cow', 'a fish'], ['How many legs does a spider have?', '8', '4', '6', '10']]],
      ['Colors & shapes', [['What color is the sky on a sunny day?', 'blue', 'green', 'red', 'brown'], ['How many sides does a triangle have?', '3', '4', '5', '6'],
        ['What color is a banana?', 'yellow', 'blue', 'purple', 'black'], ['Which shape is round?', 'a circle', 'a square', 'a triangle', 'a star'],
        ['Red and yellow make…', 'orange', 'green', 'purple', 'blue'], ['How many sides does a square have?', '4', '3', '5', '6'],
        ['What color is grass?', 'green', 'red', 'blue', 'white'], ['Blue and yellow make…', 'green', 'orange', 'pink', 'brown']]],
      ['Our world', [['How many days are in a week?', '7', '5', '10', '12'], ['What do we see with?', 'our eyes', 'our ears', 'our nose', 'our hands'],
        ['Which season is the coldest?', 'winter', 'summer', 'spring', 'fall'], ['Where does a fish live?', 'in water', 'in a tree', 'in the sky', 'in the sand'],
        ['What day comes after Monday?', 'Tuesday', 'Sunday', 'Friday', 'Thursday'], ['What do plants need to grow?', 'water and sun', 'candy', 'toys', 'music'],
        ['What do we hear with?', 'our ears', 'our eyes', 'our feet', 'our knees'], ['How many months are in a year?', '12', '7', '10', '24']]],
      ['Math', [['2 + 3 = ?', '5', '4', '6', '23'], ['10 − 4 = ?', '6', '5', '7', '14'], ['Which number is the biggest?', '9', '6', '3', '8'],
        ['5 + 5 = ?', '10', '9', '11', '55'], ['What number comes after 19?', '20', '18', '21', '91'], ['3 + 4 = ?', '7', '6', '8', '34'],
        ['Which number is even?', '8', '3', '5', '7'], ['12 − 2 = ?', '10', '9', '11', '14']]]],
    35: [['Science', [['What do plants take in from the air?', 'carbon dioxide', 'oxygen', 'nitrogen', 'helium'], ['What is the closest star to Earth?', 'the Sun', 'the Moon', 'Mars', 'the North Star'],
        ['Water freezes at…', '0 °C (32 °F)', '10 °C (50 °F)', '50 °C (122 °F)', '100 °C (212 °F)'], ['Which planet is called the Red Planet?', 'Mars', 'Venus', 'Jupiter', 'Saturn'],
        ['Which part of a plant makes its food?', 'the leaves', 'the roots', 'the seeds', 'the flower'], ['Which of these is a mammal?', 'a whale', 'a shark', 'a frog', 'an eagle'],
        ['What force pulls things down to Earth?', 'gravity', 'magnetism', 'friction', 'wind'], ['How many planets are in our solar system?', '8', '7', '9', '10']]],
      ['Geography', [['Which is the largest ocean?', 'the Pacific', 'the Atlantic', 'the Indian', 'the Arctic'], ['Which continent is Egypt in?', 'Africa', 'Asia', 'Europe', 'South America'],
        ['What is the capital of the United States?', 'Washington, D.C.', 'New York City', 'Los Angeles', 'Chicago'], ['How many continents are there?', '7', '5', '6', '8'],
        ['Where do kangaroos live in the wild?', 'Australia', 'Canada', 'Brazil', 'India'], ['Which is the largest continent?', 'Asia', 'Africa', 'Europe', 'Australia'],
        ['Which frozen continent is at the South Pole?', 'Antarctica', 'Greenland', 'Iceland', 'Alaska'], ['Which US state is made only of islands?', 'Hawaii', 'Florida', 'Texas', 'Maine']]],
      ['History', [['Who was the first President of the United States?', 'George Washington', 'Abraham Lincoln', 'Benjamin Franklin', 'Thomas Jefferson'],
        ['Who built the pyramids of Giza?', 'the ancient Egyptians', 'the Romans', 'the Vikings', 'the Aztecs'], ['In which year did the US declare independence?', '1776', '1492', '1812', '1865'],
        ['Who sailed to the Americas in 1492?', 'Christopher Columbus', 'Marco Polo', 'Ferdinand Magellan', 'James Cook'], ['What did the Wright brothers fly in 1903?', 'an airplane', 'a hot-air balloon', 'a rocket', 'a helicopter'],
        ['Whose face is on the US penny?', 'Abraham Lincoln', 'George Washington', 'Thomas Jefferson', 'John F. Kennedy'], ['What was built to protect ancient China?', 'the Great Wall', 'Hadrian’s Wall', 'the Berlin Wall', 'the Eiffel Tower'],
        ['Who was the first person to walk on the Moon?', 'Neil Armstrong', 'Buzz Aldrin', 'Yuri Gagarin', 'Sally Ride']]],
      ['Math', [['7 × 8 = ?', '56', '54', '48', '64'], ['Half of 50 is…', '25', '20', '30', '15'], ['How many minutes are in an hour?', '60', '100', '30', '24'],
        ['100 − 37 = ?', '63', '73', '67', '53'], ['Which fraction is bigger than ½?', '¾', '⅓', '¼', '⅖'], ['How many sides does a hexagon have?', '6', '5', '7', '8'],
        ['9 × 6 = ?', '54', '56', '45', '63'], ['1,000 ÷ 10 = ?', '100', '10', '1,000', '10,000']]]],
    teens: [['Science', [['What is the chemical symbol for gold?', 'Au', 'Ag', 'Go', 'Gd'], ['Which gas makes up most of the air?', 'nitrogen', 'oxygen', 'carbon dioxide', 'hydrogen'],
        ['Which part of the cell makes most of its energy?', 'the mitochondria', 'the nucleus', 'the ribosomes', 'the cell wall'], ['What is H₂O?', 'water', 'salt', 'hydrogen peroxide', 'oxygen'],
        ['About how fast does light travel?', '300,000 km per second', '300 km per second', '3,000 km per second', '30 million km per second'],
        ['Which organ pumps blood?', 'the heart', 'the lungs', 'the liver', 'the kidneys'], ['What is the pH of pure water?', '7', '0', '1', '14'], ['Which is the largest planet?', 'Jupiter', 'Saturn', 'Neptune', 'Earth']]],
      ['History', [['Who was the first President of the United States?', 'George Washington', 'Abraham Lincoln', 'Thomas Jefferson', 'John Adams'],
        ['In which year did World War II end?', '1945', '1918', '1939', '1950'], ['Who was the main author of the Declaration of Independence?', 'Thomas Jefferson', 'George Washington', 'Benjamin Franklin', 'John Adams'],
        ['In which year did people first land on the Moon?', '1969', '1959', '1975', '1981'], ['Which empire built the Colosseum?', 'the Roman Empire', 'the Greek city-states', 'the Ottoman Empire', 'the Persian Empire'],
        ['In which year did the Berlin Wall fall?', '1989', '1961', '1975', '1991'], ['Who built the pyramids of Giza?', 'the ancient Egyptians', 'the Romans', 'the Greeks', 'the Maya'],
        ['Who was the first person to walk on the Moon?', 'Neil Armstrong', 'Buzz Aldrin', 'Yuri Gagarin', 'John Glenn']]],
      ['Geography', [['What is the capital of Canada?', 'Ottawa', 'Toronto', 'Vancouver', 'Montreal'], ['Which is the smallest country in the world?', 'Vatican City', 'Monaco', 'Malta', 'Luxembourg'],
        ['In which mountains is Mount Everest?', 'the Himalayas', 'the Andes', 'the Alps', 'the Rockies'], ['Which is the largest hot desert?', 'the Sahara', 'the Gobi', 'the Kalahari', 'the Mojave'],
        ['What is the capital of Japan?', 'Tokyo', 'Kyoto', 'Osaka', 'Seoul'], ['Which river flows through Paris?', 'the Seine', 'the Thames', 'the Rhine', 'the Danube'],
        ['Which ocean lies between Africa and Australia?', 'the Indian Ocean', 'the Atlantic Ocean', 'the Pacific Ocean', 'the Arctic Ocean'], ['What is the capital of Brazil?', 'Brasília', 'Rio de Janeiro', 'São Paulo', 'Buenos Aires']]],
      ['Math', [['3x + 5 = 20. What is x?', '5', '15', '4', '25'], ['What is 15% of 200?', '30', '15', '20', '35'], ['√144 = ?', '12', '14', '11', '72'],
        ['The area of a circle with radius 3 is…', '9π', '6π', '3π', '12π'], ['Which number is prime?', '29', '21', '27', '33'], ['(−4) × (−5) = ?', '20', '−20', '−9', '9'],
        ['2⁵ = ?', '32', '10', '25', '16'], ['The angles of a triangle add up to…', '180°', '90°', '270°', '360°']]]]};
  const band = () => st.grade === 'k2' ? 'k2' : st.grade === '612' ? 'teens' : '35';
  const ready = () => {
    const out = SETS[band()].map(([name, q]) => ({name, rows: Q(q)}));
    const want = {science: 'Science', history: 'History', math: 'Math'}[st.sub], k = out.findIndex(x => x.name === want);
    if (k > 0) out.unshift(out.splice(k, 1)[0]);
    return out;
  };
  const AD = {kind: 'quiz', noai: 1, ad: 1, subj: 1, cols: [{k: 'q', ph: 'Type a question…', max: 120}, {k: 'a', ph: 'the right answer', max: 50},
    {k: 'b', ph: 'a wrong answer', max: 50}, {k: 'c', ph: 'a wrong answer', max: 50}, {k: 'd', ph: 'a wrong answer', max: 50}], join: '·',
    title: 'Questions', noun: ['question', 'questions'], key: 'funclass-lines-four-corners-ad', sets: 'four-corners-ad',
    on: () => cMode(cur) === 'ad', topics: () => [], examples: '', ready};
  const OP = STMT['four-corners'];
  Object.defineProperty(STMT, 'four-corners', {get: () => cMode(cur) === 'ad' ? AD : OP, enumerable: true, configurable: true});
}
{
  /* in play: the corners hold the answers; «👁 Show the answer» lights the right one */
  const pb29 = playBoard;
  playBoard = function (g) {
    pb29.apply(this, arguments);
    if (g.id !== 'four-corners' || cMode(g) !== 'ad' || !$('bPlay').querySelector('.corners.ad')) return;
    $('tAct').textContent = 'Next question →';
    btn('tAct2', '👁 Show the answer', () => { const c = $('bPlay').querySelector('.corners.ad [data-right]'); if (c) c.classList.add('hit'); });
  };
  /* the sheet tells which marks stand between the parts of a line: ✓ the right answer, ✗ the wrong ones */
  const draw29 = draw;
  draw = function () { draw29.apply(this, arguments); $('bSheet').classList.toggle('ad', !!cur && cur.id === 'four-corners' && cMode(cur) === 'ad'); };
}
