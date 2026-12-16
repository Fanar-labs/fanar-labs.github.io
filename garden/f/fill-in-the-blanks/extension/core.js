/* Ядро: текст → токены → пропуски → лист и ключ. Без DOM и без сети, чтобы то же самое крутилось на стенде.
   Глаголы и начальная форма — правила, а не словарь целиком: это 🔶 приближение прототипа (STATE), в продукте — разбор точнее.
   Законы продукта: одна функция; номера у пропусков, банк слов по порядку или вперемешку, подсказка «первая буква + число букв» —
   просьбы учителей из teacher-lab/GOLOSA.md. */
(function (root) {
  'use strict';

  var ARTICLES = ['a', 'an', 'the'];

  var PREPS = ['about', 'above', 'across', 'after', 'against', 'along', 'among', 'around', 'at', 'before', 'behind',
    'below', 'beneath', 'beside', 'between', 'beyond', 'by', 'despite', 'down', 'during', 'except', 'for', 'from',
    'in', 'inside', 'into', 'near', 'of', 'off', 'on', 'onto', 'opposite', 'out', 'outside', 'over', 'past', 'round',
    'since', 'through', 'throughout', 'till', 'to', 'toward', 'towards', 'under', 'underneath', 'until', 'up', 'upon',
    'via', 'with', 'within', 'without'];

  // вспомогательные: с ними глагол собирается в один пропуск («has changed»)
  var AUX = ['am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
    'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must', 'to'];

  // неправильные глаголы: форма → начальная форма
  var IRREG = {
    was: 'be', were: 'be', been: 'be', is: 'be', are: 'be', am: 'be',
    had: 'have', has: 'have', did: 'do', does: 'do', done: 'do', went: 'go', gone: 'go', goes: 'go',
    made: 'make', took: 'take', taken: 'take', came: 'come', saw: 'see', seen: 'see', knew: 'know', known: 'know',
    got: 'get', gotten: 'get', gave: 'give', given: 'give', found: 'find', thought: 'think', told: 'tell',
    said: 'say', felt: 'feel', left: 'leave', kept: 'keep', held: 'hold', stood: 'stand', sat: 'sit', ate: 'eat',
    eaten: 'eat', drank: 'drink', drunk: 'drink', slept: 'sleep', woke: 'wake', woken: 'wake', drove: 'drive',
    driven: 'drive', flew: 'fly', flown: 'fly', grew: 'grow', grown: 'grow', wrote: 'write', written: 'write',
    read: 'read', ran: 'run', met: 'meet', paid: 'pay', sold: 'sell', bought: 'buy', brought: 'bring', built: 'build',
    broke: 'break', broken: 'break', began: 'begin', begun: 'begin', chose: 'choose', chosen: 'choose', won: 'win',
    lost: 'lose', sent: 'send', spent: 'spend', spoke: 'speak', spoken: 'speak', taught: 'teach', caught: 'catch',
    understood: 'understand', wore: 'wear', worn: 'wear', became: 'become', put: 'put', let: 'let', cut: 'cut',
    hit: 'hit', heard: 'hear', led: 'lead', meant: 'mean', rose: 'rise', risen: 'rise', shown: 'show', showed: 'show',
    sang: 'sing', sung: 'sing', swam: 'swim', threw: 'throw', thrown: 'throw', woken_up: 'wake up'
  };

  // частые глаголы: начальная форма (для проверки догадки о -ed / -ing / -s)
  var VERBS = ('be have do go make take come see know get give find think tell say feel leave keep hold stand sit eat ' +
    'drink sleep wake drive fly grow write read run meet pay sell buy bring build break begin choose win lose send ' +
    'spend speak teach catch understand wear become put let cut hit hear lead mean rise show sing swim throw ' +
    'work play live move open close walk use want need like love start stop change plant repair visit look cook ' +
    'learn study help call ask answer wash wear wish worry try turn watch wait seem believe remember forget decide ' +
    'explain describe discuss improve increase reduce create produce provide include continue follow allow appear ' +
    'consider carry enjoy prefer arrive travel return join share suggest agree receive report support develop design ' +
    'manage offer prepare present protect realize recognise recognize serve solve spell spread stay succeed suffer ' +
    'test train vote add check clean cross dance draw dream drop enter fill finish fix happen hope jump kick land ' +
    'laugh listen mark match miss mix name note notice order pack pass pick plan point pour practise practice pull ' +
    'push rain reach relax repeat rest ride ring roll save scream search shout sign sing skate smile smoke sound ' +
    'stare stretch talk taste touch translate travel treat trust type walk wander want warm wave wonder').split(/\s+/);
  var VERBSET = {};
  VERBS.forEach(function (v) { VERBSET[v] = 1; });

  function has(list, w) { return list.indexOf(w) >= 0; }
  function low(t) { return t.toLowerCase().replace(/[’']s$/, ''); }

  // начальная форма: словарь неправильных, потом правила окончаний с проверкой по списку глаголов
  function baseForm(word) {
    var w = low(word);
    if (IRREG[w]) return IRREG[w];
    if (VERBSET[w]) return w;
    var tries = [];
    if (/ies$/.test(w)) tries.push(w.slice(0, -3) + 'y');
    if (/(ches|shes|sses|xes|zes|oes)$/.test(w)) tries.push(w.slice(0, -2));
    if (/s$/.test(w) && !/ss$/.test(w)) tries.push(w.slice(0, -1));
    if (/ied$/.test(w)) tries.push(w.slice(0, -3) + 'y');
    if (/ed$/.test(w)) { tries.push(w.slice(0, -2), w.slice(0, -1)); }
    if (/ing$/.test(w)) { tries.push(w.slice(0, -3), w.slice(0, -3) + 'e'); }
    if (/([bdfglmnprt])\1(ed|ing)$/.test(w)) tries.push(w.replace(/([bdfglmnprt])\1(ed|ing)$/, '$1'));
    for (var i = 0; i < tries.length; i++) if (VERBSET[tries[i]]) return tries[i];
    return tries.length ? tries[0] : w;
  }

  /* Слова-оборотни: и глагол, и существительное. Голыми в пропуски не идут — нужен признак глагола рядом
     (поймано автором 22.09 на «profile name and photo»: name у нас в списке глаголов, а там существительное). */
  var AMBIG = ('name place point order plan mark note match sound taste land drop pack pick rest ring roll save search ' +
    'sign smile talk touch treat trust type wave wonder cook walk work play love like use watch answer call dream hope ' +
    'jump kick laugh mix miss pass pull push reach repeat report request result review share sleep smoke start stop ' +
    'study test train travel turn visit voice vote wash wish worry').split(/\s+/);
  var AMBIGSET = {};
  AMBIG.forEach(function (w) { AMBIGSET[w] = 1; });
  var PRON = ['i', 'you', 'he', 'she', 'it', 'we', 'they', 'who', 'that', 'which', 'people', 'students', 'teachers', 'children'];

  // наречия между подлежащим и глаголом: «I still love», «he never walks» — их перешагиваем
  var ADV = ['still', 'always', 'never', 'often', 'sometimes', 'usually', 'really', 'just', 'also', 'now', 'then',
    'already', 'only', 'even', 'ever', 'rarely', 'quickly', 'slowly', 'probably', 'actually', 'finally', 'soon'];

  function verbSignal(TOK, i) {
    var w = low(TOK[i].t);
    if (/(ed|ing)$/.test(w)) return true;                 // moved, playing — форма сама говорит
    if (/[^s]s$/.test(w) && w.length > 3) return true;     // walks, names — третье лицо
    var j = i - 1, step = 0;
    while (j >= 0 && step < 3) {
      if (!TOK[j].w) { j--; continue; }                    // знаки пропускаем
      var pw = low(TOK[j].t);
      if (has(AUX, pw) || has(PRON, pw)) return true;      // I name, will name, to name
      if (has(ADV, pw) || /ly$/.test(pw)) { j--; step++; continue; }   // I still love — шагаем дальше
      return false;
    }
    return false;
  }

  /* Глагол или нет. Форма на -ing/-ed берётся, только если её начальная форма есть в списке глаголов —
     иначе в пропуски лезут «evening» и «interesting» (поймано на стенде 22.09). Чего нет в списке — учитель добавит кликом. */
  function looksVerb(w) {
    w = low(w);
    if (VERBSET[w] || IRREG[w]) return true;
    if (/(ed|ing|s)$/.test(w) && w.length > 3) return !!VERBSET[baseForm(w)];
    return false;
  }

  /* Текст → токены: {t, w (слово ли), p (абзац), s/e (где стоит в строке абзаца), tag (V/P/A/''), base} */
  function tokenize(paras) {
    var TOK = [];
    paras.forEach(function (s, p) {
      var re = /[A-Za-zÀ-ÿ0-9’'-]+|[^\sA-Za-zÀ-ÿ0-9]/g, m;
      while ((m = re.exec(s))) {
        var t = m[0], word = /[A-Za-zÀ-ÿ0-9]/.test(t);
        TOK.push({ t: t, w: word, p: p, s: m.index, e: m.index + t.length, tag: '', base: '' });
      }
    });
    mark(TOK);
    return TOK;
  }

  // разметка: артикль · предлог · глагол (со вспомогательным впереди — один пропуск)
  function mark(TOK) {
    TOK.forEach(function (k, i) {
      if (!k.w) return;
      var w = low(k.t);
      if (has(ARTICLES, w)) { k.tag = 'A'; k.base = w; return; }
      if (has(PREPS, w)) { k.tag = 'P'; k.base = w; return; }
      // «looked like», «sounds like» — здесь like предлог, а не глагол
      if (w === 'like' && i > 0 && /^(look|looks|looked|feel|feels|felt|sound|sounds|sounded|seem|seems|seemed|taste|tastes|tasted)$/.test(low(TOK[i - 1].t))) {
        k.tag = 'P'; k.base = 'like'; return;
      }
      if (looksVerb(w)) {
        if (AMBIGSET[baseForm(w)] && !verbSignal(TOK, i)) return;   // «profile name» — существительное, пропуска не даём
        k.tag = 'V'; k.base = baseForm(w);
        // «has changed», «will open», «is playing» — вспомогательный приклеивается к смысловому
        var j = i - 1;
        while (j >= 0 && TOK[j].w && has(AUX, low(TOK[j].t)) && !TOK[j].head) {
          TOK[j].tag = 'V'; TOK[j].head = i; TOK[j].base = ''; j--;
        }
      }
    });
    // у склеенной группы пропуск один: голова — последнее слово, начало — первый вспомогательный
    TOK.forEach(function (k, i) {
      if (k.head != null) { TOK[k.head].from = Math.min(TOK[k.head].from == null ? i : TOK[k.head].from, i); }
    });
  }

  /* Пропуски по режиму. mode: V | P | A | N (каждое n-е) | C (только по клику). manual — Map индекс→true/false */
  function gapAt(TOK, i, o) {
    var k = TOK[i];
    if (!k.w) return false;
    if (o.manual && o.manual.has(i)) return o.manual.get(i);
    if (k.head != null) return false;                       // вспомогательный входит в свой глагол
    if (o.mode === 'C') return false;
    if (o.mode === 'N') {
      var n = Math.max(3, Math.min(15, o.nth || 7));
      var first = o.from;
      while (first <= o.to && TOK[first].t !== '.') first++;  // первое предложение оставляем целым (классический cloze)
      if (i <= first) return false;
      var c = 0;
      for (var j = first + 1; j <= i; j++) if (TOK[j].w) c++;
      return c % n === 0;
    }
    return k.tag === o.mode;
  }

  function gaps(TOK, o) {
    var out = [];
    for (var i = o.from; i <= o.to; i++) if (gapAt(TOK, i, o)) out.push(i);
    return out;
  }

  // слово пропуска целиком: «has changed» — от первого вспомогательного до головы
  function gapText(TOK, i) {
    var from = TOK[i].from != null ? TOK[i].from : i, s = '';
    for (var j = from; j <= i; j++) s += (j > from && TOK[j].w ? ' ' : '') + TOK[j].t;
    return s;
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function instruction(o, bank) {
    if (o.mode === 'V' && o.brackets) return 'Put the verbs in brackets into the correct form.';
    if (o.mode === 'V') return bank ? 'Fill in the gaps with the verbs from the box. Use the correct form.' : 'Fill in the gaps with the correct verbs.';
    if (o.mode === 'P') return bank ? 'Fill in the gaps with the prepositions from the box.' : 'Fill in the gaps with the correct prepositions.';
    if (o.mode === 'A') return 'Fill in the gaps with a, an or the.';
    if (o.mode === 'N') return bank ? 'Fill in each gap with one word from the box.' : 'Fill in each gap with one word.';
    return bank ? 'Fill in the gaps with the words from the box.' : 'Fill in the gaps.';
  }

  // слово для банка: у глаголов — начальная форма; у остальных заглавную снимаем только в начале предложения
  function bankWord(TOK, i, o) {
    if (o.mode === 'V') return TOK[i].base || low(TOK[i].t);
    var j = i - 1;
    while (j >= 0 && !TOK[j].w && TOK[j].t !== '.') j--;
    var start = j < 0 || TOK[j].t === '.' || TOK[j].p !== TOK[i].p;
    return start ? TOK[i].t.toLowerCase() : TOK[i].t;
  }

  // банк слов: без повторов, по умолчанию вперемешку (просьба учителей — уметь и НЕ перемешивать)
  function bankHtml(TOK, g, o) {
    var words = [];
    g.forEach(function (i) { var w = bankWord(TOK, i, o); if (words.indexOf(w) < 0) words.push(w); });
    if (!o.bankOrder) {
      for (var q = words.length - 1; q > 0; q--) { var r = Math.floor(Math.random() * (q + 1)); var t = words[q]; words[q] = words[r]; words[r] = t; }
    }
    return '<div class="bank">' + words.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div>';
  }

  /* Лист и ключ одной строкой HTML (для окна печати). o: mode, nth, from, to, manual, brackets, bank, bankOrder, hint, key, title */
  function sheetHtml(TOK, o) {
    var g = gaps(TOK, o), set = {};
    g.forEach(function (i) { set[i] = 1; });
    var bank = o.bank && o.mode !== 'A';
    var html = '<section class="sheet"><div class="nm"><span>Name: ______________________</span><span>Date: ____________</span></div>' +
      '<h2>' + esc(o.title || 'Fill in the gaps') + '</h2><p class="ins">' + instruction(o, bank) + '</p>';
    if (bank) html += bankHtml(TOK, g, o);
    html += bodyHtml(TOK, o, g) + '</section>';
    if (o.key) {
      html += '<section class="sheet key"><h2>Answer key</h2><p class="ins">' + esc(o.title || '') + '</p><ol>' +
        g.map(function (i) { return '<li>' + esc(gapText(TOK, i)) + '</li>'; }).join('') + '</ol></section>';
    }
    return html;
  }

  /* Тело листа: абзацы с пронумерованными пропусками. Им же рисуется превью «как увидит ученик» прямо в панели. */
  function bodyHtml(TOK, o, g) {
    g = g || gaps(TOK, o);
    var set = {};
    g.forEach(function (i) { set[i] = 1; });
    var n = 0, p = -1, body = '', skip = {};
    g.forEach(function (i) { var f = TOK[i].from; if (f != null) for (var j = f; j < i; j++) skip[j] = 1; });
    for (var i = o.from; i <= o.to; i++) {
      var k = TOK[i];
      if (skip[i]) continue;
      if (k.p !== p) { if (p !== -1) body += '</p>'; body += '<p>'; p = k.p; }
      else if (k.w) body += ' ';
      if (set[i]) {
        n++;
        var full = gapText(TOK, i);
        var w = Math.max(70, full.length * 11);
        var hint = '';
        if (o.hint) {                                       // просьба учителей: первая буква и число букв
          var plain = full.replace(/[^A-Za-zÀ-ÿ]/g, '');
          hint = ' <span class="bf">(' + esc(plain.charAt(0)) + '…, ' + plain.length + ')</span>';
        } else if (o.brackets && o.mode === 'V' && k.base) {
          hint = ' <span class="bf">(' + esc(k.base) + ')</span>';
        }
        body += '<span class="num">(' + n + ')</span><span class="blank" style="width:' + w + 'px"></span>' + hint;
      } else body += esc(k.t);
    }
    return body + '</p>';
  }

  /* ——— Модель панели с 23.09: абзацы [{text, gaps: [[s, e], …]}] — текст можно править, пропуски стоят кусками строки.
     Какие слова прятать, решает учитель (голоса 22.09: у CLOZEit, Twee и остальных — руками); помощник «подбери за меня» только
     добавляет кандидатов. Главная ось — сложность: банк слов (вперемешку, по порядку, с лишними словами) и подсказка в пропуске
     (начальная форма, первая буква, первая буква и длина, буквы вперемешку) — то, о чём учителя просят сами. */

  /* Помощник говорит словами школьной грамматики (портреты 23.09: Индия, Испания, Россия): глаголы · предлоги · артикли и определители ·
     модальные. «That» в определители не берём — чаще союз («she said that»). */
  var DETS = ['a', 'an', 'the', 'some', 'any', 'no', 'this', 'these', 'those', 'each', 'every', 'much', 'many', 'few', 'little', 'all',
    'both', 'either', 'neither', 'another', 'other', 'several', 'enough'];
  var MODALS = ['can', 'could', 'may', 'might', 'must', 'shall', 'should', 'will', 'would', 'ought', 'cannot',
    "can't", "couldn't", "mustn't", "shouldn't", "won't", "wouldn't", "mightn't", "needn't",
    'can’t', 'couldn’t', 'mustn’t', 'shouldn’t', 'won’t', 'wouldn’t'];
  /* модальный глагол формы не меняет: в «Brackets» и «Base forms» он не пропуск (проба автора 30.09: can (can) — зелёный, must (must) — красный,
     might (may) — «форма» may). can был «свободной формой» только потому, что словарь знает can «консервировать» (canning). */
  function isModal(w) { return MODALS.indexOf(String(w || '').trim().toLowerCase().replace(/’/g, "'")) >= 0 || MODALS.indexOf(String(w || '').trim().toLowerCase()) >= 0; }

  // помощник «подбери за меня»: какие куски абзацев спрятать. kind: V | P | D | M (A — старое имя D, N — каждое n-е)
  function autoRanges(model, kind, nth) {
    var TOK = tokenize(model.map(function (p) { return p.text; }));
    var out = model.map(function () { return []; });
    if (kind === 'A') kind = 'D';
    if (kind === 'D' || kind === 'M') {
      var list = kind === 'D' ? DETS : MODALS;
      for (var i = 0; i < TOK.length; i++) {
        var k = TOK[i], w = k.t.toLowerCase();
        if (!k.w || list.indexOf(w) < 0) continue;
        var nx = TOK[i + 1];
        if (kind === 'D' && (!nx || !nx.w)) continue;                                   // «No,» — не определитель
        if (kind === 'D' && w === 'a' && nx && /^(few|little)$/i.test(nx.t)) {           // «a few» — один пропуск
          out[k.p].push([k.s, nx.e]); i++; continue;
        }
        out[k.p].push([k.s, k.e]);
      }
      return out;
    }
    gaps(TOK, { mode: kind, nth: nth, from: 0, to: TOK.length - 1 }).forEach(function (i) {
      var k = TOK[i], f = k.from != null && TOK[k.from].p === k.p ? TOK[k.from] : k;
      out[k.p].push([f.s, k.e]);
    });
    return out;
  }

  // добавить кандидатов, не трогая того, что учитель уже спрятал
  function addGaps(model, ranges) {
    model.forEach(function (p, i) {
      (ranges[i] || []).forEach(function (r) {
        if (!p.gaps.some(function (g) { return r[0] < g[1] && g[0] < r[1]; })) p.gaps.push(r);
      });
      p.gaps.sort(function (a, b) { return a[0] - b[0]; });
    });
    return model;
  }

  // выделение учителя → пропуск: доводим до границ слов, срезаем пробелы и знаки по краям
  function snapRange(text, s, e) {
    // дефис — граница: из «human-generated» можно спрятать одну половину (автор 23.09); целиком — выделить обе
    var isW = function (c) { return /[A-Za-zÀ-ÿ0-9’']/.test(c || ''); };
    while (s > 0 && isW(text[s - 1]) && isW(text[s])) s--;
    while (e < text.length && isW(text[e - 1]) && isW(text[e])) e++;
    while (s < e && !isW(text[s])) s++;
    while (e > s && !isW(text[e - 1])) e--;
    return e > s ? [s, e] : null;
  }

  // поставить пропуск; то, что с ним пересекается, сливается в один («has» + «changed» → «has changed»)
  function putGap(p, r) {
    var s = r[0], e = r[1];
    p.gaps = p.gaps.filter(function (g) {
      if (g[0] < e && s < g[1]) { s = Math.min(s, g[0]); e = Math.max(e, g[1]); return false; }
      return true;
    });
    p.gaps.push([s, e]);
    p.gaps.sort(function (a, b) { return a[0] - b[0]; });
    return p;
  }

  // соседние слова пропуска и стоит ли он в начале предложения — для начальной формы и банка
  function neighbours(text, s, e) {
    var before = text.slice(0, s), after = text.slice(e), trimmed = before.replace(/\s+$/, '');
    var pm = before.match(/([A-Za-zÀ-ÿ’'-]+)[^A-Za-zÀ-ÿ’'-]*$/), nm = after.match(/^[^A-Za-zÀ-ÿ’'-]*([A-Za-zÀ-ÿ’'-]+)/);
    return { prev: pm ? pm[1] : '', next: nm ? nm[1] : '', start: !trimmed || /[.!?:"“]$/.test(trimmed) };
  }

  /* ——— Составной ответ (автор 26.09: «he has always been doing — скрыть has и been doing»): куски одной формы глагола — один ответ.
     Кнопки нет — правило: соседние пропуски абзаца — один ответ, если первый кончается вспомогательным (be, have, do, модальный, с n't),
     второй начинается формой глагола, а между ними ничего, наречия, not — или, в вопросе, подлежащее («Has Julian ever touched»).
     Между кусками ничего — одна линия (has + changed = has changed); есть слова — линии под одним номером, скобки после последней.
     Форматы и замер — METODIKA.md «Один ответ из нескольких кусков». */
  var MIDW = ['not', 'never', 'ever', 'always', 'also', 'already', 'still', 'just', 'yet', 'even', 'only', 'really', 'often', 'usually',
    'sometimes', 'probably', 'recently', 'finally', 'actually', 'soon', 'now', 'then', 'all', 'both', 'each', 'certainly', 'definitely',
    'hardly', 'rarely', 'seldom', 'once', 'long', 'almost', 'nearly', 'perhaps', 'surely', 'simply', 'mostly', 'currently', 'generally'];
  // перед вспомогательным в вопросе — только вопросительные слова и союзы: «Where did you go?», «How long have you been…?»
  var QLEAD = ['what', 'where', 'when', 'why', 'how', 'who', 'whom', 'which', 'whose', 'long', 'much', 'many', 'often', 'far', 'old',
    'else', 'and', 'so', 'but', 'or'];
  var WRE = /[A-Za-zÀ-ÿ0-9’'-]+/g;
  function wordsOf(s) { return String(s).match(WRE) || []; }
  // вспомогательный: be · have · do · mod (модальный); отрицание n't не мешает (hasn't, can't, won't)
  function auxKind(w) {
    w = String(w).toLowerCase().replace(/’/g, "'");
    if (/n't$/.test(w)) { w = w.slice(0, -3); w = { ca: 'can', wo: 'will', sha: 'shall' }[w] || w; }
    if (/^(am|is|are|was|were|be|been|being)$/.test(w)) return 'be';
    if (/^(have|has|had|having)$/.test(w)) return 'have';
    if (/^(do|does|did)$/.test(w)) return 'do';
    return has(MODALS, w) ? 'mod' : '';
  }
  function isMid(w) { w = String(w).toLowerCase(); return has(MIDW, w) || (/ly$/.test(w) && w.length > 4 && NOT_LY.indexOf(w) < 0); }
  /* Чем форма продолжается. Правило осторожное (ревью 26.09, 14 находок): сомнение — два ответа, как было до составного ответа, потому что
     кнопки «расклеить» нет. После have — только причастие (have + -ing — не форма: «they have interesting ideas»); после be — причастие
     или -ing; причастие-прилагательное (tired, interesting), форма только прошедшего (went, saw) и слово с большой буквы (Rose) — не форма.
     После do/did вплотную — только частые глаголы («do homework», «did well» — do здесь смысловой); через not, наречие или подлежащее
     («did not complete», «Did you enjoy») и после модального — любой глагол словаря. near — куски стоят вплотную. */
  var PAST_ONLY = ('went saw came took gave knew ate drank woke drove flew grew wrote ran broke began chose spoke wore became rose sang ' +
    'swam threw did was were fell forgot hid rode shook stole tore').split(' ');
  var SAME_PART = 'come become overcome run cost hurt set shut spread quit bet burst cast fit split upset broadcast forecast put let cut hit read'.split(' ');
  var PART_ADJ = ('interesting boring amazing exciting surprising tiring relaxing charming annoying confusing frightening disappointing ' +
    'embarrassing shocking worrying interested bored amazed excited surprised tired relaxed annoyed confused frightened scared ' +
    'disappointed embarrassed shocked worried pleased satisfied delighted married').split(' ');
  var IRREG_BASE = {};
  Object.keys(IRREG).forEach(function (k) { IRREG_BASE[IRREG[k]] = 1; });
  // глагол ли слово по словарю: у него есть форма на -ing (swim → swimming, make → making)
  function verbLemma(w) {
    if (VERBSET[w] || IRREG_BASE[w]) return true;
    var D = dict();
    return !!D && [w + 'ing', w.replace(/e$/, '') + 'ing', w + w.slice(-1) + 'ing', w.replace(/ie$/, 'y') + 'ing']
      .some(function (c) { return D.forms[c] === w; });
  }
  function verbAfter(kind, word, near) {
    if (/^[A-Z]/.test(word)) return false;                              // имя внутри предложения: «Her name is Rose»
    var w = String(word).toLowerCase().replace(/’/g, "'");
    if (kind === 'do' || kind === 'mod') {
      if (w === 'be' || w === 'have' || w === 'do') return true;       // Did your brother do the shopping?
      if (auxKind(w) || has(DETS, w) || has(PRON, w) || has(PREPS, w) || has(POSS, w)) return false;
      if (VERBSET[w] || IRREG_BASE[w]) return true;
      return (kind === 'mod' || !near) && verbLemma(w);
    }
    if (w === 'been') return kind === 'have';
    if (w === 'being') return kind === 'be';
    if (w === 'had') return kind === 'have';                             // have had · has never had — «had» здесь причастие
    if (auxKind(w) || has(PART_ADJ, w) || has(PAST_ONLY, w)) return false;
    if (/ing$/.test(w) && kind !== 'be') return false;
    if (IRREG[w] || has(SAME_PART, w)) return true;                     // gone · taken · left · put · come
    if (/(er|est)$/.test(w)) return false;                              // степень: busier, the biggest — причастий на -er нет
    var D = dict(), b = D && D.forms[w];
    if (/(ed|ing)$/.test(w)) {
      if (VERBSET[b || baseForm(w)]) return true;                        // changed · building · meeting
      return !!(b && !D.lem[w] && verbLemma(b));                         // evening, morning — свои слова, не формы
    }
    return !!(b && b !== w && !/s$/.test(w) && !IRREG_NOUN[w] && verbLemma(b));   // fought · sought; не busier и не children
  }
  // подлежащее между вспомогательным и глаголом в вопросе: you · your brother · Julian · Anna and Tom · the man next door; наречия — в конце
  var SUBORD = ['when', 'where', 'while', 'that', 'which', 'who', 'whom', 'whose', 'what', 'how', 'why', 'if', 'because', 'since', 'until',
    'unless', 'although', 'though', 'as', 'than', 'whether', 'after', 'before'];
  var SUBJ_PRON = ['i', 'you', 'he', 'she', 'it', 'we', 'they', 'there', 'this', 'that', 'these', 'those', 'people', 'students', 'teachers', 'children'];
  function subjectPhrase(ws) {
    ws = ws.slice();
    while (ws.length && isMid(ws[ws.length - 1])) ws.pop();
    if (!ws.length || ws.length > 4) return false;
    var l = ws.map(function (w) { return w.toLowerCase().replace(/’/g, "'"); });
    if (l.length === 1 && has(SUBJ_PRON, l[0])) return true;                                          // you
    if (l.some(function (w, i) {
      return has(SUBORD, w) || has(PREPS, w) || auxKind(w) || isMid(w) || IRREG[w] || (VERBSET[w] && !AMBIGSET[w]) ||
        (i > 0 && has(SUBJ_PRON, w)) || (i === 0 && has(PRON, w));                                    // «the man you», «you tired»
    })) return false;
    if (ws.every(function (w) { return /^[A-Z]/.test(w) || w === 'and'; })) return true;              // Julian · Anna and Tom
    return has(DETS, l[0]) || has(POSS, l[0]);                                                          // the new teacher · your brother
  }
  // вопрос с вспомогательным впереди: предложение кончается «?», перед первым куском — ничего или вопросительное слово
  // с существительным («What time did you…», «How many people did you…»)
  var WHQ = ['what', 'where', 'when', 'why', 'how', 'who', 'whom', 'which', 'whose'];
  function questionHead(text, r1, r2) {
    var rest = text.slice(r2[1]), end = rest.search(/[.!?]/);
    if (end < 0 || rest.charAt(end) !== '?') return false;
    var before = text.slice(0, r1[0]), cut = -1;
    for (var i = before.length - 1; i >= 0; i--) if (/[.!?,:;"“”(]/.test(before.charAt(i))) { cut = i; break; }
    var lead = wordsOf(before.slice(cut + 1)).map(function (w) { return w.toLowerCase(); });
    while (lead.length && /^(and|so|but|or)$/.test(lead[0])) lead.shift();
    if (!lead.length) return true;
    return has(WHQ, lead[0]) && lead.length <= 5 && lead.slice(1).every(function (w) { return !auxKind(w) && !(VERBSET[w] && !AMBIGSET[w]) && !IRREG[w]; });
  }
  // два соседних пропуска абзаца (r1 раньше r2) — куски одной формы глагола?
  function joinable(text, r1, r2) {
    var mid = text.slice(r1[1], r2[0]);
    if (/[^A-Za-zÀ-ÿ’'\s-]/.test(mid)) return false;                   // знак препинания или цифра между кусками — разные ответы
    var w1 = wordsOf(text.slice(r1[0], r1[1])), w2 = wordsOf(text.slice(r2[0], r2[1])), mw = wordsOf(mid);
    while (w1.length > 1 && isMid(w1[w1.length - 1])) w1.pop();         // «has always» + «been doing»
    while (w2.length > 1 && isMid(w2[0])) w2.shift();                   // «has» + «always been doing»
    if (!w1.length || !w2.length || mw.length > 5) return false;
    var kind = auxKind(w1[w1.length - 1]);
    if (!kind || !verbAfter(kind, w2[0], !mw.length)) return false;
    if (mw.every(isMid)) return mw.length <= 4;
    return questionHead(text, r1, r2) && subjectPhrase(mw);
  }
  /* Соседние куски одной формы вплотную — один пропуск (has + changed → has changed). Наречие, спрятанное между кусками, тоже вливается
     (has + always + been doing → has always been doing). До полной устойчивости: слияние может открыть следующее. Начальная форма
     от учителя — только у последнего куска: скобки печатаются после него. */
  function tidyGaps(p) {
    var T = p.text, g = p.gaps, done = false;
    function one(a, z) { return z[2] != null ? [a[0], z[1], z[2]] : [a[0], z[1]]; }
    while (!done) {
      done = true;
      for (var i = 1; i < g.length; i++) {
        var a = g[i - 1], b = g[i], c = g[i + 1];
        if (/\S/.test(T.slice(a[1], b[0]))) continue;
        if (joinable(T, a, b)) { g.splice(i - 1, 2, one(a, b)); done = false; break; }
        if (c && !/\S/.test(T.slice(b[1], c[0])) && wordsOf(T.slice(b[0], b[1])).every(isMid) && joinable(T, a, c)) {
          g.splice(i - 1, 3, one(a, c)); done = false; break;
        }
      }
    }
    return p;
  }

  /* Ответы листа. Пропуск в модели — [начало, конец, начальная форма от учителя — если он её правил]; ответ — один или несколько таких
     кусков (составной, см. выше). a — ответ словами через пробел (для начальной формы и проверок), ak — для рамки и ключа («has … been
     doing»), parts — куски, которые печатаются линиями (у куска свои ci), ci — номера пропусков модели по порядку (в панели — плашки). */
  function listGaps(model) {
    var raw = [], ci = 0;
    model.forEach(function (p, i) {
      var cur = null;
      p.gaps.forEach(function (g, gi) {
        var part = { s: g[0], e: g[1], a: p.text.slice(g[0], g[1]), ci: [ci] };
        if (cur && gi && joinable(p.text, p.gaps[gi - 1], g)) {
          var last = cur.parts[cur.parts.length - 1];
          if (!/\S/.test(p.text.slice(last.e, g[0]))) { last.e = g[1]; last.a = p.text.slice(last.s, last.e); last.ci.push(ci); }   // вплотную — одна линия
          else cur.parts.push(part);
        } else { cur = { p: i, parts: [part], ci: [], ov: null }; raw.push(cur); }
        cur.ci.push(ci++);
        cur.ov = g[2] != null ? g[2] : null;                          // скобки печатаются после последнего куска — его форма и в счёт
      });
    });
    return raw.map(function (x) {
      var text = model[x.p].text, f = x.parts[0], l = x.parts[x.parts.length - 1], nb = neighbours(text, f.s, l.e);
      var a = x.parts.map(function (t) { return t.a; }).join(' ');
      return { p: x.p, s: f.s, e: l.e, a: a, ak: x.parts.map(function (t) { return t.a; }).join(' … '), parts: x.parts, ci: x.ci, prev: nb.prev, before: text.slice(Math.max(0, f.s - 60), f.s),
        split: x.parts.length > 1, multi: x.parts.some(function (t) { return /\s/.test(t.a.trim()); }), start: nb.start,
        base: x.ov != null ? x.ov : baseOf(a, nb.prev, nb.next, nb.start), edited: x.ov != null };
    });
  }

  /* Абзацы кусками для рисования листа и ключа: текст {t} или кусок ответа {g — ответ, n — его место по порядку, k — номер куска,
     a — слова куска, first/last — первый и последний куски}. Номер печатается перед первым куском, скобки — после последнего. */
  function segsOf(model, G) {
    G = G || listGaps(model);
    return model.map(function (p, i) {
      var out = [], pos = 0;
      G.forEach(function (g, n) {
        if (g.p !== i) return;
        g.parts.forEach(function (pt, k) {
          out.push({ t: p.text.slice(pos, pt.s) });
          out.push({ g: g, n: n, k: k, a: pt.a, first: k === 0, last: k === g.parts.length - 1 });
          pos = pt.e;
        });
      });
      out.push({ t: p.text.slice(pos) });
      return out;
    });
  }

  // перемешивание с семенем: превью и лист показывают один и тот же порядок, а не прыгают при каждом клике
  function seedOf(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shuffled(arr, key) {
    var seed = seedOf(key), a = arr.slice();
    var r = function () { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function anagram(w) {
    if (w.length < 2) return w;
    var a = shuffled(w.toLowerCase().split(''), w).join('');
    return a === w.toLowerCase() ? a.slice(1) + a.charAt(0) : a;
  }

  /* Начальная форма — для любых слов, не только глаголов (автор 23.09: «работает ли это не для глаголов?»).
     С 26.09 сначала словарь (ниже, lemmaOf); правила — запас для слов, которых в словаре нет. Чего не знают и они — слово как есть:
     формат ЕГЭ 19–24 и Cambridge — «преобразуйте, если необходимо», слово без изменений законно. Ошибку учитель правит кликом по скобке. */
  var IRREG_NOUN = { children: 'child', people: 'person', men: 'man', women: 'woman', teeth: 'tooth', feet: 'foot', mice: 'mouse',
    geese: 'goose', lives: 'life', wives: 'wife', knives: 'knife', halves: 'half', shelves: 'shelf', wolves: 'wolf', thieves: 'thief',
    potatoes: 'potato', tomatoes: 'tomato', heroes: 'hero', echoes: 'echo' };
  var IRREG_ADJ = { better: 'good', best: 'good', worse: 'bad', worst: 'bad', further: 'far', farther: 'far', furthest: 'far',
    farthest: 'far', less: 'little', least: 'little', elder: 'old', eldest: 'old' };
  var E_ADJ = ('large nice late wide safe strange simple close fine cute rude wise pure rare sure true brave gentle polite free huge ' +
    'white loose tame vague able noble humble subtle little').split(/\s+/);
  var NOT_LY = ('only family early friendly lovely ugly likely daily weekly monthly yearly holy silly jolly belly reply supply apply ' +
    'july italy lily bully rally ally hilly chilly curly elderly lonely lively costly deadly orderly timely multiply').split(/\s+/);
  var NOT_PLURAL = ('news bus gas yes this his its is was has does goes always perhaps series species means lens chaos physics ' +
    'maths mathematics politics economics athletics analysis basis crisis thesis bonus virus status campus').split(/\s+/);

  // слова перед сравнительной степенью: «much busier», «even better», «getting colder»
  var MORE_CUE = ['much', 'far', 'even', 'slightly', 'lot', 'bit', 'getting', 'get', 'got', 'become', 'became', 'becoming', 'still', 'no', 'any'];

  function adjStem(stem) {                                   // busi → busy · bigg → big · larg → large · old → old
    if (/i$/.test(stem)) return stem.slice(0, -1) + 'y';
    if (/([bdgmnpt])\1$/.test(stem)) return stem.slice(0, -1);
    if (E_ADJ.indexOf(stem + 'e') >= 0) return stem + 'e';
    return stem;
  }

  /* Словарь начальных форм — extension/formy.js (собран slovari/sobrat.py из 2of12id). На живых текстах правила выше ошибались в каждом
     пятом изменённом слове (adapted, fought, movies → movy; замер 26.09, METODIKA.md), словарь — нет. Разбирается при первом обращении;
     файла нет (старые версии на стендах) — работают правила. Прочтение слова словарь не знает: форма глагола — по умолчанию, второе
     прочтение ловушек (a bit, the ground, by means of) и существительные на -ing после артикля (the building) — по слову-соседу. */
  var DICT = null;
  function dict() {
    if (DICT !== null) return DICT;
    DICT = false;
    if (!root.FIB_FORMS) return DICT;
    var forms = Object.create(null), lem = Object.create(null), adj = Object.create(null), traps = Object.create(null);
    root.FIB_FORMS.split('\n').forEach(function (line) {
      var i = line.indexOf(':'), b = i < 0 ? line : line.slice(0, i);
      if (b.charAt(b.length - 1) === '*') { b = b.slice(0, -1); adj[b] = 1; }        // * — прилагательное или наречие
      lem[b] = 1;
      if (i < 0) return;
      line.slice(i + 1).split(',').forEach(function (c) {             // «1ing» — снять букву и дописать ing; «=wist» — слово целиком
        var m = /^(\d*)(.*)$/.exec(c);
        forms[c.charAt(0) === '=' ? c.slice(1) : b.slice(0, b.length - (+m[1] || 0)) + m[2]] = b;
      });
    });
    String(root.FIB_TRAPS || '').split(',').forEach(function (x) { var kv = x.split(':'); if (kv[1]) traps[kv[0]] = kv[1]; });
    DICT = { forms: forms, lem: lem, adj: adj, traps: traps, posg: null };
    return DICT;
  }
  var POSS = ['my', 'your', 'his', 'her', 'its', 'our', 'their'];
  function nounCue(prev) { return has(DETS, prev) || has(POSS, prev) || has(PREPS, prev) || prev === 'turn'; }
  /* Скобки равны ответу, но ответ не выдают (автор 27.09: «формат не определяется оптимальным способом?» — Present Simple, «Most owls (sleep)»):
     глагол, у которого здесь есть выбор формы, — ученик сам решает, нужно ли -s или другое время; так в заданиях «put the verb into the correct
     form» (Мерфи, British Council). Выдают — после модального, to, do/does/did (форма вынуждена: «can (pick)»), и слово, которое здесь не глагол
     (после артикля, притяжательного, предлога: «the (market)»), и всё, что не меняет форму. g — пропуск из listGaps (a, base, prev). */
  // разведка методики 27.09 (British Council, Murphy EGIU 5.3 «costs / cost», Perfect English Grammar — у 20–60 % пунктов ответ = скобки ✅):
  // управляющее слово ищем влево, пропуская наречия, «let/make/help… them» и подлежащее вопроса («Does he ___», «Can owls ___»)
  var FORCED = MODALS.concat(['to', 'do', 'does', 'did', "don't", 'don’t', "doesn't", 'doesn’t', "didn't", 'didn’t', 'let', "let's", 'let’s',
    'make', 'makes', 'made', 'help', 'helps', 'helped', 'see', 'saw', 'hear', 'heard', 'watch', 'watched', 'feel', 'felt', 'please', "'ll", "'d", 'better', 'rather']);
  var SKIPADV = ['always', 'usually', 'often', 'sometimes', 'never', 'rarely', 'seldom', 'also', 'just', 'still', 'even', 'really', 'not', 'ever',
    'only', 'probably', 'easily', 'quickly', 'actually', 'certainly', 'definitely', 'soon', 'already'];
  var OBJ = ['me', 'you', 'him', 'her', 'it', 'us', 'them'];
  function freeForm(g) {
    if (!g || !g.base || String(g.base).toLowerCase() !== String(g.a).toLowerCase() || /\s/.test(String(g.a).trim())) return false;
    var w = low(g.a);
    if (!looksVerb(w) && !formsOf(w).some(function (f) { return /ing$/.test(f); })) return false;
    var ws = String(g.before || g.prev || '').toLowerCase().replace(/’/g, "'").split(/[^a-z']+/).filter(Boolean), j = ws.length - 1;
    while (j >= 0 && has(SKIPADV, ws[j])) j--;
    var gov = ws[j] || '';
    if (nounCue(gov)) return false;                                     // the (market) — здесь не глагол
    if (has(OBJ, gov) && has(FORCED, ws[j - 1] || '')) return false;    // let them (go)
    if (has(FORCED, gov) || /'(ll|d)$/.test(gov)) return false;         // can (pick) · to (see) · doesn't (like) · she'll (go)
    // вопрос: вспомогательное в начале, потом подлежащее — «Does he (like)», «Can owls (see)»
    var k = j - 1; while (k >= 0 && has(SKIPADV, ws[k])) k--;
    if (gov && has(FORCED, ws[k] || '')) {
      var before = String(g.before || '').replace(/’/g, "'"), at = before.toLowerCase().lastIndexOf(ws[k]);
      if (at >= 0 && (at === 0 || /[.!?"“]\s*$/.test(before.slice(0, at)))) return false;
    }
    return true;
  }
  // наречие → прилагательное, только если такое прилагательное есть: carefully → careful · happily → happy · gently → gentle · basically → basic
  function lyAdj(w, D) {
    if (!/ly$/.test(w) || w.length <= 5 || NOT_LY.indexOf(w) >= 0) return '';
    var c = [w.slice(0, -2), w.slice(0, -3) + 'y', w.slice(0, -1) + 'e', w.slice(0, -4), w.slice(0, -1), w.slice(0, -2) + 'e'];
    for (var i = 0; i < c.length; i++) if (c[i].length >= 3 && D.adj[c[i]]) return c[i];
    return '';
  }
  // начальная форма одного слова по словарю; undefined — словаря нет или слова в нём нет (тогда — правила)
  function lemmaOf(w, prev) {
    var D = dict();
    if (!D) return undefined;
    if (D.traps[w] && nounCue(prev)) return D.traps[w];                 // a bit · the ground · turn left — не глагол
    if (/ing$/.test(w) && D.lem[w] && nounCue(prev)) return w;          // the building · a meeting — существительное
    if (D.forms[w]) return D.forms[w];
    var z = w.replace(/([iy])s(e|ed|es|ing)$/, '$1z$2');                // британское -ise: organised → organized → organise
    if (z !== w && (D.forms[z] || D.lem[z])) return (D.forms[z] || z).replace(/([iy])z(e)$/, '$1s$2');
    var a = lyAdj(w, D);
    if (a) return a;
    return D.lem[w] ? w : undefined;                                   // application — уже начальная форма
  }

  function baseOf(answer, prev, next, start) {
    var ws = answer.trim().split(/\s+/), last = ws[ws.length - 1], w = low(last);
    if (ws.length > 1 && /^(the|a|an)$/i.test(ws[0])) return baseOf(ws.slice(1).join(' '), ws[0], next, false);   // the biggest
    prev = low(prev || ''); next = low(next || '');
    if (ws.length > 1 && /^(more|most|less|least)$/i.test(ws[0])) return ws.slice(1).join(' ').toLowerCase();       // more interesting
    if (ws.length > 1 && (has(AUX, low(ws[0])) || auxKind(ws[0]))) {                                                   // has changed · to cook
      // спрятанные слова середины — в скобки через черту, как у Мерфи: has always been doing → (always / do) · Have you ever been →
      // (you / ever / be) · Did your brother go → (your brother / go) · Don't you like → (you / not / like). Только когда фраза — форма
      // глагола (последнее слово продолжает последний вспомогательный): «is a teacher» так не разбираем
      var j = ws.length - 2;
      while (j >= 0 && !auxKind(ws[j])) j--;
      if (j < 0 || !verbAfter(auxKind(ws[j]), last.replace(/[^A-Za-zÀ-ÿ’'-]/g, ''), j === ws.length - 2)) return lemmaOf(w, low(ws[ws.length - 2])) || baseForm(last);
      var vb = lemmaOf(w, low(ws[j])) || baseForm(last), slots = [], subj = [];
      ws.slice(1, -1).map(function (x) { return x.replace(/[^A-Za-zÀ-ÿ’'-]/g, ''); }).forEach(function (x) {
        if (!x || auxKind(x) || low(x) === 'to') return;
        if (isMid(x)) { if (subj.length) { slots.push({ s: subj.join(' '), subj: 1 }); subj = []; } slots.push({ s: x }); }
        else subj.push(x);
      });
      if (subj.length) slots.push({ s: subj.join(' '), subj: 1 });
      if (/^cannot$|n[’']t$/i.test(ws[0])) slots.splice(slots.length && slots[0].subj ? 1 : 0, 0, { s: 'not' });
      return slots.length ? slots.map(function (x) { return x.s; }).join(' / ') + ' / ' + vb : vb;
    }
    if (last === 'I') return 'I';
    if (/^[A-Z]/.test(last) && !start) return last;                     // имя собственное внутри предложения (Rose, Bill) не трогаем
    var d = lemmaOf(w, prev);
    if (d !== undefined) return d;
    if (IRREG[w]) return IRREG[w];                                                                                     // went → go
    if (IRREG_NOUN[w]) return IRREG_NOUN[w];                                                                           // children → child
    if (IRREG_ADJ[w]) return IRREG_ADJ[w];                                                                             // better → good
    if (/(ed|ing)$/.test(w) && looksVerb(w)) return baseForm(w);                                                      // moved → move
    if (/est$/.test(w) && w.length > 5 && (prev === 'the' || prev === 'most')) return adjStem(w.slice(0, -3));        // the busiest → busy
    if (/er$/.test(w) && w.length > 4 && (next === 'than' || has(MORE_CUE, prev))) return adjStem(w.slice(0, -2));    // much busier → busy
    if (/ly$/.test(w) && w.length > 5 && NOT_LY.indexOf(w) < 0) {                                                     // carefully → careful
      var r = /ily$/.test(w) ? w.slice(0, -3) + 'y' : /[bp]ly$/.test(w) ? w.slice(0, -1) + 'e' : w.slice(0, -2);    // happily · simply
      if (r.length >= 3) return r;
    }
    if (/s$/.test(w) && w.length > 3 && !/(ss|us|is|ous)$/.test(w) && NOT_PLURAL.indexOf(w) < 0) {                   // cafés → café
      if (/ies$/.test(w)) return w.slice(0, -3) + 'y';                                                                 // cities → city
      if (/(ches|shes|sses|xes|zes)$/.test(w)) return w.slice(0, -2);                                                 // boxes → box
      return w.slice(0, -1);                                                                                           // walks → walk
    }
    return w;
  }

  // подсказка после пропуска. kind: none | base | first | firstlen | anagram; base — начальная форма (своя или от учителя)
  function hintOf(a, kind, base) {
    var words = a.trim().split(/\s+/);
    if (kind === 'base') { var b = base != null ? base : baseOf(a); return b ? '(' + b + ')' : ''; }
    if (kind === 'anagram') return '(' + words.map(anagram).join(' ') + ')';
    if (kind === 'first') return words.map(function (w) { return w.charAt(0) + '…'; }).join(' ');
    if (kind === 'firstlen') return words.map(function (w) {
      var n = w.replace(/[^A-Za-zÀ-ÿ]/g, '').length;
      return w.charAt(0) + ' ' + new Array(n).join('_ ').trim();
    }).join('   ');
    return '';
  }

  /* Банк слов: без повторов; заглавную в начале предложения снимаем (слово стоит вне текста), «I» не трогаем.
     Лишние слова учителя (просьба из отзывов theteacherscorner) встают вперемешку и при «по порядку». */
  function bankOf(model, o) {
    var words = [], times = {}, exWord = '';
    listGaps(model).forEach(function (g, i) {
      // «начальные формы в банке» — классика ELT: форму ставит ученик; иначе в банке ровно то, что пишут в пропуск
      var w = o.bankBase ? g.base : g.ak;                        // составной ответ в рамке — кусками: «has … been doing»
      if (!w) return;
      if (!o.bankBase && g.start && !/^I\b/.test(w)) w = w.charAt(0).toLowerCase() + w.slice(1);
      if (o.example && i === 0) { exWord = w; return; }        // пример «0»: его слово — первым и зачёркнуто, не в счёт
      if (words.indexOf(w) < 0) words.push(w);
      times[w] = (times[w] || 0) + 1;
    });
    // слово нужно в нескольких пропусках — пишем, сколько раз: «be (×3)» (автор 23.09)
    var label = function (w) { return times[w] > 1 ? w + ' (×' + times[w] + ')' : w; };
    var extra = String(o.extra || '').split(/[,;\n]+/).map(function (x) { return x.trim(); })
      .filter(function (x) { return x && words.indexOf(x) < 0; });
    var all;
    words = words.map(label);
    if (o.bank === 'order') {
      all = words.slice();
      var r = shuffled(extra.map(function (x, i) { return i; }), extra.join('|') + words.length);
      extra.forEach(function (x, i) { all.splice(Math.floor((r[i] + 0.5) / (extra.length || 1) * (all.length + 1)), 0, x); });
    } else all = shuffled(words.concat(extra), words.concat(extra).join('|'));
    return { words: all, extra: extra.length, exWord: exWord };
  }

  /* Лишние слова для банка — сами, из этого же текста и той же природы, что пропуски (глаголы к глаголам, предлоги к предлогам);
     предлоги добираются из списка, определители и модальные — только невозможные (safeClosed, ниже). Учитель видит их в поле и правит
     (просьба theteacherscorner, формат IELTS). */
  var STOPW = ['the', 'and', 'but', 'with', 'that', 'this', 'have', 'from', 'they', 'there', 'their', 'what', 'when', 'which', 'were',
    'been', 'into', 'than', 'then', 'them', 'some', 'just', 'also', 'very', 'about', 'after', 'before', 'because', 'could', 'would',
    'should', 'where', 'while', 'your', 'over', 'since', 'here'];
  function kindOf(word) {
    var w = low(word);
    if (MODALS.indexOf(w) >= 0) return 'M';
    if (DETS.indexOf(w) >= 0) return 'D';
    if (has(PREPS, w)) return 'P';
    if (looksVerb(w)) return 'V';
    return 'W';
  }
  // лишние глаголы — в той же форме, что ответы: took · gave · has taken · taking; при начальных формах в банке — take · give
  var POOL_VERBS = [['take', 'took', 'taken', 'taking'], ['give', 'gave', 'given', 'giving'], ['find', 'found', 'found', 'finding'],
    ['write', 'wrote', 'written', 'writing'], ['buy', 'bought', 'bought', 'buying'], ['bring', 'brought', 'brought', 'bringing'],
    ['keep', 'kept', 'kept', 'keeping'], ['lose', 'lost', 'lost', 'losing'], ['build', 'built', 'built', 'building']];
  function verbPool(G, o) {
    var perf = 0, ing = 0, past = 0;
    G.forEach(function (g) {
      var ws = g.a.toLowerCase().trim().split(/\s+/), last = ws[ws.length - 1];
      if (/^(has|have|had)$/.test(ws[0]) && ws.length > 1) perf++;
      else if (/ing$/.test(last)) ing++;
      else if (/ed$/.test(last) || (IRREG[last] && !/^(is|are|am|has|does|goes)$/.test(last))) past++;
    });
    var half = G.length / 2;
    return POOL_VERBS.map(function (v) {
      if (o.bankBase) return v[0];
      if (perf > half) return 'has ' + v[2];
      if (ing > half) return v[3];
      if (past > half) return v[1];
      return v[0];
    });
  }

  /* Лишние для определителей и модальных (скептик замера 29.09): слово того же набора почти всегда встаёт в чужой пропуск — this вместо the,
     could вместо can, — и в ключе два верных ответа. Смысла код не видит, видит слово после пропуска; поэтому лишним берём только то, что
     после него невозможно в каждом пропуске: an — перед согласной (кроме hour, honest, heir, herb и сокращений: an MP), a — перед гласной
     (кроме u, eu, one: a university), ought — если ни за одним пропуском не стоит to или not. Такого нет — лишних нет, учитель впишет свои. */
  function safeClosed(model, G, kind) {
    var nx = G.map(function (g) { return neighbours(model[g.p].text, g.s, g.e).next; });
    var every = function (re) { return nx.every(function (w) { return re.test(w); }); };
    if (kind === 'M') return every(/^(?!(to|not)$)/i) ? ['ought'] : [];
    return every(/^(?![Hh](our|on|eir|erb))[B-DF-HJ-NP-TV-Zb-df-hj-np-tv-z][a-z]/) ? ['an'] : every(/^(?!eu|ewe|on[ce])[aeio]/i) ? ['a'] : [];
  }

  function autoExtras(model, o, n) {
    n = n || 3;
    var G = listGaps(model);
    if (!G.length) return [];
    var cnt = {};
    G.forEach(function (g) { var ws = g.a.trim().split(/\s+/), k = kindOf(ws[ws.length - 1]); cnt[k] = (cnt[k] || 0) + 1; });
    var kind = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0];
    var answers = G.map(function (g) { return String(o.bankBase ? g.base : g.a).toLowerCase(); });
    var TOK = tokenize(model.map(function (p) { return p.text; })), cand = [], closed = kind === 'D' || kind === 'M';
    TOK.forEach(function (k) {
      if (!k.w || kindOf(k.t) !== kind || closed) return;                // this, could из того же текста тоже встают в чужой пропуск
      if ((kind === 'V' || kind === 'P') && k.tag !== kind) return;          // «looked like»: like здесь предлог, не глагол
      if (model[k.p].gaps.some(function (g) { return k.s < g[1] && g[0] < k.e; })) return;
      if (kind === 'W' && (k.t.length < 4 || STOPW.indexOf(k.t.toLowerCase()) >= 0 || /^[A-Z]/.test(k.t))) return;
      var f = o.bankBase ? baseOf(k.t) : k.t.toLowerCase();
      if (answers.indexOf(f.toLowerCase()) < 0 && cand.indexOf(f) < 0) cand.push(f);
    });
    var pool = closed ? safeClosed(model, G, kind) : kind === 'P' ? PREPS : kind === 'V' ? verbPool(G, o) : [];
    pool.forEach(function (w) { if (cand.length < n * 3 && answers.indexOf(w) < 0 && cand.indexOf(w) < 0) cand.push(w); });
    return shuffled(cand, answers.join('|')).slice(0, n);
  }

  /* ——— «Выбор» и «Слово от корня» (27.09, слово автора «делать сейчас»). У пропуска свои варианты или свой корень. Откуда (METODIKA 26.09):
     формы того же слова — словарь форм (went → go · gone); закрытые наборы — таблица ниже; близкие по смыслу слова и корни — ИИ (воркер /opts,
     генерация отдаёт варианты сама). Всё, что пришло не из словаря, — картой листа o.aux {ответ в нижнем регистре: {d: [два неверных], r: 'КОРЕНЬ'}}. */
  var CLOSED = [['in', 'on', 'at'], ['to', 'for', 'from', 'with', 'of', 'by', 'about', 'into'], ['a', 'an', 'the'], ['am', 'is', 'are'],
    ['was', 'were', 'been'], ['can', 'could', 'must', 'should', 'may', 'might', 'will', 'would'], ['who', 'which', 'that', 'where', 'whose'],
    ['some', 'any', 'much', 'many'], ['a few', 'a little', 'a lot of'], ['and', 'but', 'so', 'because', 'although'], ['this', 'these', 'those'],
    ['do', 'does', 'did'], ['have', 'has', 'had'], ['since', 'ago', 'for'], ['already', 'yet', 'still', 'just'], ['too', 'enough', 'very'],
    ['than', 'then', 'that'], ['there', 'their', 'they\'re']];
  var REV = null;
  /* «Выбор» (ведро 29.09: faster → fast / fasted — формы глагола «поститься», busier → busied, market → marketed): формы по частям речи
     у слов, что бывают разными частями речи (FIB_POSG: fast — A faster, fastest · N fasts · V fasted, fasting, fasts), остаток слов
     с двумя прочтениями (FIB_AMBIG) и PREFER (better → good). Разбираем лениво — нужны только «Выбору». */
  function posDict() {
    var D = dict(); if (!D) return null;
    if (D.posg) return D;
    var g = Object.create(null), amb = Object.create(null), pref = Object.create(null);
    String(root.FIB_POSG || '').split('\n').forEach(function (line) {
      var i = line.indexOf(':'); if (i < 0) return;
      var b = line.slice(0, i), P = g[b] = {};
      line.slice(i + 1).split(';').forEach(function (part) {
        var fs = part.slice(2);
        P[part.charAt(0)] = fs ? fs.split(',').map(function (c) {
          var m = /^(\d*)(.*)$/.exec(c); return c.charAt(0) === '=' ? c.slice(1) : b.slice(0, b.length - (+m[1] || 0)) + m[2];
        }) : [];
      });
    });
    String(root.FIB_AMBIG || '').split(',').forEach(function (w) { if (w) amb[w] = 1; });
    String(root.FIB_PREFER || '').split(',').forEach(function (x) { var kv = x.split(':'); if (kv[1]) pref[kv[0]] = kv[1]; });
    D.posg = g; D.amb = amb; D.pref = pref;
    return D;
  }
  // прочтения слова — [начальная форма, часть речи]: как само слово и как форма другого (зеркало sobrat.py derived; остаток — FIB_AMBIG)
  function readingsOf(x) {
    var D = posDict(); if (!D) return null;
    var R = [], b = D.forms[x], P;
    if (D.posg[x]) { for (P in D.posg[x]) R.push([x, P]); }
    else if (D.lem[x]) R.push([x, '']);
    if (b && b !== x) {
      if (D.posg[b]) {
        var ps = Object.keys(D.posg[b]).filter(function (p) { return D.posg[b][p].indexOf(x) >= 0; });
        (ps.length ? ps : ['?']).forEach(function (p) { R.push([b, p]); });
      } else R.push([b, '']);
    }
    if (D.pref[x] && b === D.pref[x]) R = R.filter(function (r) { return r[0] === b; });
    return R;
  }
  // формы слова по словарю: go → goes, going, went, gone (обратный путь к baseOf)
  function formsOf(b) {
    var D = dict(); if (!D) return [];
    if (!REV) { REV = Object.create(null); for (var f in D.forms) (REV[D.forms[f]] = REV[D.forms[f]] || []).push(f); }
    return REV[b] || [];
  }
  // два неверных варианта без сети: закрытый набор или другие формы того же слова (начальная — первой, потом прошедшее и причастие, -s, -ing)
  function localChoice(k) {
    for (var i = 0; i < CLOSED.length; i++) {
      if (CLOSED[i].indexOf(k) < 0) continue;
      var d = CLOSED[i].filter(function (w) { return w !== k; });
      if (d.length >= 2) return d.slice(0, 2);
    }
    if (/\s/.test(k)) return null;                                       // несколько слов — только от ИИ
    // варианты — формы ТОЙ ЖЕ части речи, что ответ; два прочтения (market N/V, fast, play, leaves, tired) словарь не угадает — null:
    // спросим ИИ, он видит предложение (panel.js needAux). Одно прочтение у слова, что бывает разными частями речи, — формы только его
    var R = readingsOf(k), D = posDict(), lem, c;
    if (R && (R.length >= 2 || D.amb[k])) return null;
    if (R && R.length === 1 && D.posg[R[0][0]] && D.posg[R[0][0]][R[0][1]]) { lem = R[0][0]; c = [lem].concat(D.posg[lem][R[0][1]]); }
    else { lem = lemmaOf(k); c = [lem || k].concat(formsOf(lem || k)); }
    c = c.filter(function (w, i, a) { return w && w !== k && a.indexOf(w) === i; });
    var rank = function (w) { return w === lem ? 0 : /ing$/.test(w) ? 3 : /s$/.test(w) && !/ss$/.test(w) ? 2 : 1; };
    c.sort(function (x, y) { return rank(x) - rank(y); });
    return c.length >= 2 ? c.slice(0, 2) : null;
  }
  function hashOf(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  // варианты пропуска: ответ и два неверных; место ответа — по самому слову (не всегда первым); заглавная — как у ответа
  function choiceOf(a, o) {
    var t = String(a || '').trim(), k = t.toLowerCase(), x = o && o.aux && o.aux[k];
    var d = x && x.d && x.d.length >= 2 ? x.d.slice(0, 2) : localChoice(k);
    if (!d) return null;
    var cap = /^[A-Z]/.test(t) && !/^[A-Z]{2}/.test(t);
    var out = d.map(function (w) { return cap ? w.charAt(0).toUpperCase() + w.slice(1) : w; });
    out.splice(hashOf(k) % 3, 0, t);
    return out;
  }
  // корень для «Слова от корня»: пришёл от ИИ или от генератора (карта листа)
  function rootOf(a, o) { var x = o && o.aux && o.aux[String(a || '').trim().toLowerCase()]; return x && x.r ? String(x.r).toUpperCase() : ''; }
  // корень, если данное слово — не грамматическая форма ответа: information ← INFORM да, went ← go нет (словарь форм)
  function derivRoot(a, b) {
    var k = String(a || '').trim().toLowerCase(), bb = String(b || '').trim().toLowerCase(), D = dict();
    if (!bb || bb === k || /\s/.test(k)) return '';
    if (D && D.forms[k] === bb) return '';
    return bb.toUpperCase();
  }
  // что печатается после пропуска у «Выбора» и «Слова от корня» (после последнего куска составного ответа)
  function tailOf(sg, o) {
    if (!sg.last) return '';
    var a = sg.g && sg.g.a != null ? sg.g.a : sg.a;
    if (o.choice) { var c = choiceOf(a, o); return c ? ' (' + c.join(' / ') + ')' : ''; }
    if (o.root) { if (o.eol) return ''; var r = rootOf(a, o); return r ? ' (' + r + ')' : ''; }
    return '';
  }
  /* Экзаменный вид словообразования (28.09, слово автора «сейчас»; B2 First · C1 Advanced, часть 3): корень ЗАГЛАВНЫМИ на правом поле той
     строки, где пропуск. Строка кончается сразу после пропуска (со знаком препинания) — так во всех выводах одинаково: PDF и превью
     раскладывают сами, HTML, Copy и Word — таблицей без рамок «текст | корень». */
  function eolRoot(sg, o) {
    if (!o.root || !o.eol || !sg.last) return '';
    return rootOf(sg.g && sg.g.a != null ? sg.g.a : sg.a, o);
  }
  var EOL_GLUE = /^[.,;:!?)\]»”’%]+/;
  // абзац → строки экзаменного вида: items — куски абзаца; rootOfIt(it) — корень пропуска или ''; textOf/withText — текст куска
  function eolRows(items, rootOfIt, textOf, withText) {
    var rows = [], row = { items: [], root: '' }, cut = false;
    items.forEach(function (it) {
      var t = textOf(it);
      if (cut) {
        if (t != null) {
          var m = t.match(EOL_GLUE);
          if (m) { row.items.push(withText(it, m[0])); t = t.slice(m[0].length); }
          rows.push(row); row = { items: [], root: '' }; cut = false;
          t = t.replace(/^\s+/, '');
          if (t) row.items.push(withText(it, t));
          return;
        }
        rows.push(row); row = { items: [], root: '' }; cut = false;
      }
      row.items.push(it);
      var r = rootOfIt(it);
      if (r) { row.root = r; cut = true; }
    });
    if (row.items.length) rows.push(row);
    return rows;
  }
  var EOL_TD = 'padding:0;vertical-align:bottom', EOL_TR = 'width:1%;white-space:nowrap;padding:0 0 0 22px;vertical-align:bottom;font-weight:700;letter-spacing:.5px';

  function instructionFor(o, nExtra) {
    var bank = o.bank && o.bank !== 'off', L = o.listen, s;
    if (bank && o.bankBase) s = (L ? 'Listen and complete' : 'Complete') + ' the text with the correct form of the words from the box.';
    else if (bank) s = (L ? 'Listen and fill' : 'Fill') + ' in the gaps with the words from the box.';
    else if (o.choice) s = (L ? 'Listen and choose' : 'Choose') + ' the right word in brackets for each gap.';
    else if (o.root) s = o.eol ? 'Use the word given in capitals at the end of some of the lines to form a word that fits in the gap in the same line.'
      : 'Use the word in capitals to form a word that fits the gap.';
    else if (o.baseBr || o.hint === 'base') s = (L ? 'Listen and put' : 'Put') + ' the words in brackets into the correct form.';
    else s = (L ? 'Listen and fill' : 'Fill') + ' in the gaps.';
    if ((o.baseBr || o.hint === 'base') && bank) s += ' Use the words in brackets.';
    if (o.hint === 'first') s += ' The first letter of each word is given.';
    if (o.hint === 'firstlen') s += ' The first letter and the number of letters are given.';
    if (o.hint === 'anagram') s += ' The letters in brackets are mixed up.';
    if (bank && nExtra) s += nExtra === 1 ? ' There is one extra word in the box.' : ' There are ' + nExtra + ' extra words in the box.';
    if (o.example) s += ' There is one example.';
    return s;
  }

  // пропуск на листе: номер, линия одной длины (длина слова — подсказка, её включают отдельно), подсказка, начальная форма в скобках;
  // длину линии задаёт стиль листа (младшим — длиннее: пишут крупнее). sg — кусок ответа (segsOf): номер — перед первым куском,
  // скобки — после последнего; буквы и анаграмма — у каждого куска свои
  function partHtml(sg, n, o) {
    var a = sg.a, base = sg.g.base, k = o.lineK || 1, num = sg.first ? '<span class="num">(' + n + ')</span>' : '', out;
    var tail = sg.last && (o.baseBr || o.hint === 'base') && base ? ' <span class="bf">(' + esc(base) + ')</span>' : '';
    var tl = tailOf(sg, o); if (tl) tail += ' <span class="bf ' + (o.choice ? 'ch' : 'rt') + '">' + esc(tl.trim()) + '</span>';
    var multi = o.lineMulti != null ? o.lineMulti : /\s/.test(a.trim());   // одна длина на лист — по самому длинному ответу
    var px = function (w) { return Math.round(w * k); };
    if (o.example && n === 0)                                    // пример: ответ вписан в линию, ребёнок видит, что делать (Cambridge)
      return num + '<span class="blank exf" style="width:' + px(multi ? 150 : 100) + 'px">' + esc(a) + '</span>' + tail;
    if (o.hint === 'first') out = num + a.trim().split(/\s+/).map(function (w) {
      return '<b class="fl">' + esc(w.charAt(0)) + '</b><span class="blank" style="width:' + px(multi ? 64 : 84) + 'px"></span>';
    }).join(' ');
    else if (o.hint === 'firstlen') out = num + '<span class="fl">' + esc(hintOf(a, 'firstlen')) + '</span>';
    else out = num + '<span class="blank" style="width:' + px(multi ? 150 : 100) + 'px"></span>' +
      (o.hint === 'anagram' ? ' <span class="bf">' + esc(hintOf(a, 'anagram')) + '</span>' : '');
    return out + tail;
  }
  function gapHtml(a, n, o, base) { return partHtml({ a: a, g: { base: base }, first: true, last: true }, n, o); }

  // номер пропуска: с примером первый — «0», дальше 1, 2, …
  function gapNo(i, o) { return o.example ? i : i + 1; }
  function bodyFromModel(model, o, G) {
    if (o.root && o.eol) return segsOf(model, G).map(function (ss) {
      var rows = eolRows(ss, function (sg) { return sg.g ? eolRoot(sg, o) : ''; }, function (sg) { return sg.g ? null : sg.t; },
        function (sg, t) { return { t: t }; });
      return '<table style="width:100%;border-collapse:collapse;margin:0 0 .6em">' + rows.map(function (rw) {
        return '<tr><td style="' + EOL_TD + '">' + rw.items.map(function (sg) { return sg.g ? partHtml(sg, gapNo(sg.n, o), o) : esc(sg.t); }).join('') +
          '</td><td style="' + EOL_TR + '">' + esc(rw.root) + '</td></tr>';
      }).join('') + '</table>';
    }).join('');
    return segsOf(model, G).map(function (ss) {
      return '<p>' + ss.map(function (sg) { return sg.g ? partHtml(sg, gapNo(sg.n, o), o) : esc(sg.t); }).join('') + '</p>';
    }).join('');
  }

  /* ——— Лист целиком (автор 24.09): стиль, шапка, банк сверху или снизу, уровни, ключ ——— */
  // ступень лестницы → что видит ученик. bankForms — начальные формы в банке (кнопка на рамке банка)
  function rungOpts(o, level, bankForms, clue, extra) {
    var r = {}; for (var k in o) r[k] = o[k];
    r.level = level;
    r.bank = level === 1 ? 'order' : level <= 3 ? 'mix' : 'off';
    r.baseBr = level === 4;
    r.choice = level === 7; r.root = level === 8;                    // «Выбор» и «Слово от корня» (27.09)
    r.hint = level === 5 ? (clue || 'firstlen') : 'none';
    r.bankBase = !!bankForms && r.bank !== 'off';
    r.extra = level === 3 ? (extra || '') : '';
    return r;
  }
  // три стиля по возрасту и назначению, а не украшение (голоса 24.09: Canva — «слишком много цвета для печати»).
  // BDA Style Guide: без засечек, 12–14 pt, интервал от 1,5. Младшим крупнее и длиннее линия; компактный — меньше бумаги.
  var STYLES = {
    std: { label: 'Standard', font: 'sans', pt: 12.5, lead: 24, css: 16, cssLead: 1.9, lineK: 1, docLine: 360 },
    young: { label: 'Large', font: 'school', pt: 16, lead: 40, css: 20, cssLead: 2.5, lineK: 1.4, docLine: 600, count: true },
    compact: { label: 'Compact', font: 'serif', pt: 11.5, lead: 21, css: 14.5, cssLead: 1.75, lineK: 0.85, docLine: 330 }
  };
  /* Стиль = пресет + свои правки учителя на пульте страницы (o.styleOver = pg.custom: font, pt — размер, lead — интервал в долях размера).
     Остальное — пропорционально пресету: размер для печати HTML, длина линий для письма, интервал Word; так PDF, превью, печать и Word
     идут за одними и теми же ручками. */
  function styleOf(o) {
    var b = STYLES[o.styleKey] || STYLES.std, c = o.styleOver;
    if (!c) return b;
    var r = {}, k;
    for (k in b) r[k] = b[k];
    var pt = +c.pt || b.pt, lk0 = b.lead / b.pt, lk = +c.lead || lk0, f = pt / b.pt, fl = lk / lk0;
    r.font = c.font || b.font; r.pt = pt; r.lead = pt * lk;
    r.css = Math.round(b.css * f * 10) / 10; r.cssLead = Math.round(b.cssLead * fl * 100) / 100;
    r.lineK = b.lineK * f; r.docLine = Math.round(b.docLine * fl); r.custom = true;
    return r;
  }
  // уровни: на листе ученика — значок без слов «лёгкий/трудный»; расшифровка — только на странице ключа, для учителя
  var MARKS = ['○', '□', '△'];
  // открытые уровни (o.markMode 'open'): лист прямо говорит, насколько он острый, — британский «chilli challenge», ученик выбирает сам;
  // самый лёгкий — Mild
  var OPEN = ['Mild', 'Spicy', 'Hot'];
  var LEVEL_LABELS = { '1': 'word box in order', '2': 'word box, mixed', '3': 'word box with extra words', '2f': 'box of base forms',
    '3f': 'box of base forms with extra words', '4': 'base form in brackets', '5': 'first letters', '6': 'no help', '7': 'choose the right word', '8': 'word from the root', '8e': 'word from the root, at the end of the line' };
  // code — '1'…'6', '2f', '3f'; у букв с видом: '5:anagram' (вид букв — свой у листа, а не общий)
  function levelOpts(o, code, model, clue) {
    var lvl = parseInt(code, 10), r = rungOpts(o, lvl, /f$/.test(code), clue || o.clue, '');
    r.eol = /e$/.test(code);                                          // '8e' — корень на поле строки (экзаменный вид)
    // ★★ (банк + лишние слова): свои слова учителя из поля «Extra words», если он их менял (o.extraMine), иначе подбор сам.
    // До 29.09 здесь всегда стоял автоподбор — поле на вкладке ★★ меняло панель, но не лист и не выгрузку (проверено на стенде).
    if (lvl === 3 && model) r.extra = o.extraMine != null ? o.extraMine : autoExtras(model, r, 3).join(', ');
    return r;
  }
  // листы для выхода: один (как настроен в панели) или три уровня одного текста.
  // Значок листа — o.markMode: 'shapes' (по умолчанию) — ○ □ △, перемешаны (o.marks): чтобы ученики не выучили, что ○ — всегда «лёгкий»
  // (автор 24.09) · 'open' — Mild · Spicy · Hot · 'none' — на листе ничего, в ключе листы названы по порядку: Sheet 1, 2, 3
  function sheetSets(model, o) {
    if (!o.levels || !o.levels.length) return [o];
    var mm = o.markMode || 'shapes';
    return o.levels.map(function (c, i) {
      var cc = String(c).split(':'), r = levelOpts(o, cc[0], model, cc[1]); r.code = cc[0]; r.sheetNo = i + 1;
      r.mark = mm === 'none' ? '' : mm === 'open' ? OPEN[o.levels.length === 2 ? i * 2 : i] || '' : (o.marks || MARKS)[i];   // два листа — Mild · Hot
      return r;
    });
  }
  function isShape(m) { return MARKS.indexOf(m) >= 0; }
  // имя листа для учителя: значок, слово уровня или номер листа, если значков нет
  function levelName(so) { return so.mark || 'Sheet ' + (so.sheetNo || 1); }
  // строка расшифровки в ключе: «○ word box in order» · «Mild — word box in order» · «Sheet 1 — word box in order»
  function levelLine(so) { var l = LEVEL_LABELS[so.code] || ''; return isShape(so.mark) ? so.mark + ' ' + l : levelName(so) + ' — ' + l; }
  // шапка: Name · Class · Date — какие включены (Name и Date по умолчанию, Class по желанию — слово автора 24.09)
  function headParts(o) {
    var h = o.head || {}, out = [];
    if (h.name) out.push('Name: ______________________');
    if (h.klass) out.push('Class: __________');
    if (h.date) out.push('Date: ____________');
    return out;
  }
  function levelLegend(sets) { return sets.map(levelLine).join('   ·   '); }

  // строка источника: сайт и путь без протокола и хвостов — честно к автору текста (Breaking News English так и делает)
  function sourceLine(url) {
    if (!url || !/^https?:/i.test(url)) return '';
    var u = String(url).replace(/^https?:\/\/(www\.)?/i, '').replace(/[?#].*$/, '').replace(/\/$/, '');
    return 'From ' + (u.length > 70 ? u.slice(0, 67) + '…' : u);
  }
  /* заголовок страницы без хвоста сайта (проход стенда 29.09, п.7: лист и имя файла звались «… - BBC Sport», «… | Houston Chronicle» —
     учитель стирал хвост руками). Снимаем один последний кусок после « - », « – », « — », « | », « :: », если он похож на имя сайта:
     с заглавной, не вопрос, не длиннее 4 слов; Википедия — всегда (хвост «Simple English Wikipedia, the free encyclopedia» длинный,
     а это наш источник «Find an article»). Сомнение — заголовок как есть: «Covid-19 – what we know», «ages 5 - 7», один кусок. */
  function cleanTitle(t) {
    t = String(t || '').replace(/\s+/g, ' ').trim();
    var m = /^(.*\S)\s(?:[-–—|]|::)\s(.+)$/.exec(t);          // голова жадная — берётся последний разделитель
    // хвост «Unit 3», «Part 2», «Lesson 4a», «B1» — часть заголовка урока, не имя сайта (проверка 1.0.1, 29.09)
    var LESSON = /^(?:(?:Unit|Part|Level|Lesson|Year|Grade|Week|Chapter|Module|Section|Exercise|Task|Stage|Book|Page|Test|Quiz)\s+\w{1,4}|[A-C][12]\+?)$/i;
    var sure = m && /^(?:Google (?:Docs|Slides|Sheets)$|(?:Simple English )?Wikipedia\b)/.test(m[2]);   // заведомый хвост — всегда
    var lesson = m && !sure && (LESSON.test(m[2]) || LESSON.test(m[1]));   // «Unit 3 - Present Simple» — не резать до «Unit 3»
    var site = m && (sure || !lesson && /^[A-Z]/.test(m[2]) && !/\?$/.test(m[2]) && m[2].split(' ').length <= 4);
    var r = site && /[A-Za-z0-9]{2}/.test(m[1]) ? m[1] : t;
    // заглушка Google вместо имени документа — не заголовок: лист назовётся «Fill in the gaps» (совет разведки 29.09, принят Клодом)
    return /^(Copy of )?Untitled (document|presentation|spreadsheet)( \(\d+\))?$/.test(r) ? '' : r;
  }
  // сколько пропусков ученику (пример не в счёт) — «– 5 questions –» под заголовком у младших (Cambridge YLE)
  function questionsLine(model, o) {
    var n = listGaps(model).length - (o.example ? 1 : 0);
    return n > 0 ? '– ' + n + (n === 1 ? ' question' : ' questions') + ' –' : '';
  }
  function keyForm(o) { return o.key === 'list' ? 'list' : o.key ? 'text' : ''; }

  /* Лист и ключ из модели. o: title, hint, bank (off | mix | order), extra, key ('text' | 'list' | ''), example, styleKey, styleOver, head,
     bankPos, levels, marks, markMode, source. Ключ по умолчанию — весь текст с ответами на своих местах: учитель кладёт рядом и сверяет глазами (K5 Learning);
     списком — по выбору (автор 24.09: «тоже востребован — для других сценариев»). */
  function sheetFromModel(model, o) {
    var st = styleOf(o), g = listGaps(model), sets = sheetSets(model, o), title = esc(o.title || 'Fill in the gaps');
    // имя шрифта в одинарных кавычках: стиль стоит в атрибуте style="…", двойные кавычки его обрывали (Compact печатался без своего шрифта)
    var sty = 'font-family:' + (st.font === 'serif' ? "'Times New Roman',Times,serif" : 'Helvetica,Arial,sans-serif') +
      ';font-size:' + st.css + 'px;line-height:' + st.cssLead;
    var anyMulti = g.some(function (x) { return x.multi; }), src = sourceLine(o.source), html = '';
    sets.forEach(function (so) {
      so.lineK = st.lineK; so.lineMulti = anyMulti;
      var b = so.bank && so.bank !== 'off' ? bankOf(model, so) : null;
      var bank = b && (b.words.length || b.exWord) ? '<div class="bank">' + (b.exWord ? '<span class="exw">' + esc(b.exWord) + '</span>' : '') +
        b.words.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div>' : '';
      var head = headParts(so).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
      // значок уровня — справа внизу; открытый уровень — словом (Mild · Spicy · Hot)
      var mk = !so.mark ? '' : isShape(so.mark) ? so.mark : '<b style="font-size:14px;letter-spacing:.5px">' + esc(so.mark) + '</b>';
      var foot = src || so.mark ? '<div class="ft"><span>' + esc(src) + '</span><span class="mk">' + mk + '</span></div>' : '';
      html += '<section class="sheet" style="' + sty + '">' + (head ? '<div class="nm">' + head + '</div>' : '') +
        '<h2>' + title + '</h2>' + (st.count ? '<p class="qn">' + esc(questionsLine(model, so)) + '</p>' : '') +
        '<p class="ins">' + esc(instructionFor(so, b ? b.extra : 0)) + '</p>' +
        (o.bankPos === 'bottom' ? '' : bank) + bodyFromModel(model, so, g) + (o.bankPos === 'bottom' ? bank : '') + foot + '</section>';
    });
    var kf = keyForm(o);
    if (kf) {
      var body;
      if (kf === 'list') body = '<ol class="kl">' + g.map(function (x, i) {
        return o.example && i === 0 ? '' : '<li value="' + gapNo(i, o) + '">' + esc(x.ak) + '</li>'; }).join('') + '</ol>';
      else body = segsOf(model, g).map(function (ss) {           // весь текст с ответами на местах; номер — перед первым куском
        return '<p>' + ss.map(function (sg) {
          return !sg.g ? esc(sg.t) : (sg.first ? '<span class="num">(' + gapNo(sg.n, o) + ')</span>' : '') + '<b class="ans">' + esc(sg.a) + '</b>';
        }).join('') + '</p>';
      }).join('');
      // ключ — только ответы: расшифровку уровней под заголовком автор снял 26.09 («лишнее»); что за лист — видно в окне листа
      html += '<section class="sheet key" style="' + sty + '"><h2>Answer key</h2><p class="ins">' + title + '</p>' + body + '</section>';
    }
    return html;
  }

  /* То же, что увидит ученик, но в окошке панели: заголовок, задание, банк, текст с пропусками. Ключ в превью не нужен. */
  function previewHtml(TOK, o) {
    var g = gaps(TOK, o), bank = o.bank && o.mode !== 'A';
    return '<div class="ttl">' + esc(o.title || 'Fill in the gaps') + '</div>' +
      '<p class="ins">' + instruction(o, bank) + '</p>' +
      (bank ? bankHtml(TOK, g, o) : '') + bodyHtml(TOK, o, g);
  }

  root.FIB = {
    tokenize: tokenize, gaps: gaps, gapAt: gapAt, gapText: gapText, sheetHtml: sheetHtml, bodyHtml: bodyHtml,
    previewHtml: previewHtml, baseForm: baseForm, looksVerb: looksVerb, instruction: instruction, esc: esc,
    autoRanges: autoRanges, addGaps: addGaps, snapRange: snapRange, putGap: putGap, listGaps: listGaps,
    hintOf: hintOf, bankOf: bankOf, instructionFor: instructionFor, gapHtml: gapHtml, partHtml: partHtml, sheetFromModel: sheetFromModel,
    segs: segsOf, joinable: joinable, tidyGaps: tidyGaps, auxKind: auxKind,
    baseOf: baseOf, neighbours: neighbours, autoExtras: autoExtras, kindOf: kindOf,
    isModal: isModal, choiceOf: choiceOf, rootOf: rootOf, tailOf: tailOf, eolRoot: eolRoot, eolRows: eolRows, EOL_TD: EOL_TD, EOL_TR: EOL_TR, freeForm: freeForm, derivRoot: derivRoot, localChoice: localChoice, formsOf: formsOf,
    rungOpts: rungOpts, STYLES: STYLES, styleOf: styleOf, sheetSets: sheetSets, headParts: headParts, levelLegend: levelLegend,
    levelName: levelName, levelLine: levelLine, isShape: isShape,
    gapNo: gapNo, sourceLine: sourceLine, cleanTitle: cleanTitle, questionsLine: questionsLine, keyForm: keyForm,
    LEVEL_LABELS: LEVEL_LABELS, MARKS: MARKS, OPEN_MARKS: OPEN
  };
})(typeof window !== 'undefined' ? window : this);
