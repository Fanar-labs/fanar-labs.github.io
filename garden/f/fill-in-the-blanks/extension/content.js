/* Маркер на странице — единственное, что расширение кладёт в саму страницу (с 24.09 панель живёт в боковой панели Chrome,
   слово автора «давай форма сайдбара»). Главный жест продукта — «выделил маркером → получил лист» (автор 22.09): пока боковая панель
   открыта и в ней выбран маркер, закрашенное на странице подсвечивается зелёным и уходит в лист; курсор — крупный маркер.
   Подсветка — CSS Custom Highlight API: страница не меняется. Связь с панелью — постоянное соединение: панель закрыли — соединение
   оборвалось — подсветка и курсор убираются сами. Ничего никуда не отправляет, кроме своей же боковой панели. */
(function (root) {
  'use strict';
  // Скрипт встаёт на страницу один раз. Раньше каждое нажатие на иконку вставляло его заново: слушатель прошлого раза оставался
  // жив, первым забирал выделение и отдавал его в закрытую панель — живая получала пустое (баг автора 24.09, лечился перезагрузкой).
  if (root.__fibMarker) return;
  root.__fibMarker = true;

  var HL = 'fib-mark', marks = [], markerOn = true, port = null, stash = null;   // stash — подсветка, снятая ластиком (для Undo)
  var sheetEmpty = false;                                   // лист маркера в панели пуст — одно слово получает ответ (панель сообщает)
  var panelLeft = false;                                    // боковая панель слева (Chrome 140+, getLayout) — кусок летит влево
  // курсор 32 px: больше Chrome не рисует у края окна и у боковой панели (chromestatus 5825971391299584) — маркер становился обычной стрелкой
  var CURSOR = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 24 24'%3E" +
    "%3Cpath d='M3 21l2.5-6.5 9-9 4 4-9 9z' fill='%2376d662' stroke='%231d1c17' stroke-width='1.2' stroke-linejoin='round'/%3E" +
    "%3Cpath d='M14.5 5.5l2-2 4 4-2 2z' fill='%232f6b8f' stroke='%231d1c17' stroke-width='1.2'/%3E%3C/svg%3E\") 4 28, text";

  /* Основной текст страницы: article → main → body, из него абзацы, списки и цитаты; интерфейс (меню, шапка, подвал, формы) и слипшиеся
     куски выбрасываем — на витринах и в поиске лезли обрывки интерфейса (автор 22.09). Предела «1 000 слов» больше нет (автор 24.09:
     «кнопка не должна врать»): только страховка на огромные страницы — и тогда панель честно говорит, сколько взято. */
  var JUNK = 'nav,header,footer,aside,form,button,menu,[role=navigation],[role=banner],[role=contentinfo],[role=search],[aria-hidden=true]';
  var MAX_CHARS = 40000;                                    // ≈ 6 500 слов — страховка, а не норма
  function livelyText(t) {
    if (!t) return false;
    var words = t.split(/\s+/);
    if (words.length < 8) return false;
    var longest = 0;
    words.forEach(function (w) { if (w.length > longest) longest = w.length; });
    if (longest > 25) return false;                                  // слиплось в одно слово — это не текст
    var letters = (t.match(/[A-Za-zÀ-ÿА-Яа-яЁё]/g) || []).length;
    return letters / t.length > 0.55;                                // не таблица цифр и не мусор
  }
  function pageParas() {
    var scope = document.querySelector('article') || document.querySelector('main') || document.body;
    var junk = [].slice.call(scope.querySelectorAll(JUNK));
    function inJunk(n) { for (var i = 0; i < junk.length; i++) if (junk[i].contains(n)) return true; return false; }
    var out = [], len = 0, cut = false;
    [].slice.call(scope.querySelectorAll('p, li, blockquote')).forEach(function (n) {
      if (inJunk(n) || n.querySelector('p, li, blockquote')) return;   // самый внутренний абзац, не обёртка
      var t = (n.innerText || '').replace(/\s+/g, ' ').trim();
      if (!livelyText(t)) return;
      if (len + t.length > MAX_CHARS) { cut = true; return; }
      out.push(t); len += t.length;
    });
    return { paras: out, cut: cut };
  }

  function markStyle(on) {
    var st = document.getElementById('fib-mark-style');
    // стиль переписываем каждый раз (27.09: автор не увидел показ жеста — после обновления расширения на странице оставался старый <style>
    // без новых правил: подсветка показа и ручка были без вида)
    if (!st) { st = document.createElement('style'); st.id = 'fib-mark-style'; (document.head || document.documentElement).appendChild(st); }
    // пока маркер включён, и само выделение при протяжке зелёное, как на картинке в панели и как готовая подсветка (проверка 27.09: синее
    // выделение браузера менялось на зелёное только после отпускания кнопки)
    st.textContent = '::highlight(fib-mark){background-color:rgba(118,214,98,.45)}::highlight(fib-ghost){background-color:rgba(118,214,98,.5)}' +
        '.fib-gpen{position:fixed;z-index:2147483647;width:38px;height:38px;pointer-events:none;transition:opacity .35s;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}' +
        'html.fib-marker ::selection{background-color:rgba(118,214,98,.45)!important;color:inherit!important}' +
        'html.fib-marker, html.fib-marker *{cursor:' + CURSOR + ' !important}' +
        '.fib-fly{position:fixed;z-index:2147483647;max-width:260px;font:14px/1.4 Helvetica,Arial,sans-serif;background:#c9f2bd;color:#1d1c17;' +
        'padding:4px 8px;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.2);pointer-events:none;white-space:nowrap;overflow:hidden;' +
        'text-overflow:ellipsis;transition:transform .6s cubic-bezier(.3,.7,.3,1),opacity .6s}' +
        '.fib-tip{position:fixed;z-index:2147483647;display:flex;align-items:center;gap:7px;background:#fffdf7;border:1px solid #cbbfa7;color:#1d1c17;' +
        'font:14px/1.3 Helvetica,Arial,sans-serif;padding:6px 10px;border-radius:8px;box-shadow:0 4px 14px rgba(0,0,0,.18);pointer-events:none;white-space:nowrap;' +
        'margin:0;text-align:left;letter-spacing:0;text-transform:none}.fib-tip svg{flex:none;width:16px;height:16px}';
    document.documentElement.classList.toggle('fib-marker', !!on);
  }
  function paintHighlights() {
    if (!(root.CSS && CSS.highlights && root.Highlight)) return;
    if (!marks.length) { CSS.highlights.delete(HL); return; }
    var h = new Highlight();
    marks.forEach(function (m) { h.add(m.r); });
    CSS.highlights.set(HL, h);
  }
  // кусок «летит» со страницы к правому краю — туда, где боковая панель
  function fly(text, from) {
    if (!from || !from.width) return;
    var g = document.createElement('div');
    g.className = 'fib-fly'; g.textContent = text.slice(0, 80);
    g.style.left = from.left + 'px'; g.style.top = from.top + 'px';
    document.documentElement.appendChild(g);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        g.style.transform = 'translate(' + Math.round((panelLeft ? 10 : root.innerWidth - 40) - from.left) + 'px,' + Math.round(80 - from.top) + 'px) scale(.8)';
        g.style.opacity = '0.1';
      });
    });
    setTimeout(function () { g.remove(); }, 700);
  }
  // у каждого закрашенного куска свой номер: по нему панель находит его абзацы в листе (номера не повторяются между загрузками страницы)
  var seq = 0;
  function newId() { seq += 1; return Date.now().toString(36) + '-' + seq; }
  // пересекаются ли два куска страницы: начало одного раньше конца другого и наоборот
  function overlaps(a, b) {
    try { return a.compareBoundaryPoints(Range.END_TO_START, b) < 0 && b.compareBoundaryPoints(Range.END_TO_START, a) < 0; }
    catch (e) { return false; }
  }
  /* Маркер — переключатель (автор 25.09: «если повторно выделяешь уже выделенное — эта часть снимается»): провёл по закрашенному —
     подсветка сходит, и этот кусок уходит из листа. Провёл по новому — кусок встаёт в лист. */
  /* Одно слово в лист не берём (случайный щелчок), но на пустом листе молчать нельзя (автор 27.09, наблюдал человека: «выделил одно слово,
     но одно слово не переносит текст — не понял»): у самого слова — записка, что брать. Уходит со следующим нажатием мыши или через 5 с;
     в полях ввода и когда в листе уже есть текст — молчим. */
  var tipEl = null, tipT = 0;
  function hideTip() { clearTimeout(tipT); if (tipEl) { tipEl.remove(); tipEl = null; } document.removeEventListener('mousedown', hideTip, true); }
  function tip(rect) {
    hideTip();
    if (!rect || !rect.width) return;
    tipEl = document.createElement('div'); tipEl.className = 'fib-tip';
    tipEl.innerHTML = "<svg viewBox='0 0 24 24'><path d='M3 21l2.5-6.5 9-9 4 4-9 9z' fill='#76d662' stroke='#1d1c17' stroke-width='1.2' stroke-linejoin='round'/>" +
      "<path d='M14.5 5.5l2-2 4 4-2 2z' fill='#2f6b8f' stroke='#1d1c17' stroke-width='1.2'/></svg><span>One word isn’t enough — highlight more text</span>";
    document.documentElement.appendChild(tipEl);
    var h = tipEl.offsetHeight, w = tipEl.offsetWidth;
    var top = rect.bottom + 6 + h > root.innerHeight ? rect.top - 6 - h : rect.bottom + 6;
    tipEl.style.top = Math.max(4, top) + 'px'; tipEl.style.left = Math.max(4, Math.min(rect.left, root.innerWidth - w - 8)) + 'px';
    tipT = setTimeout(hideTip, 5000);
    setTimeout(function () { document.addEventListener('mousedown', hideTip, true); }, 0);
  }
  /* Показ жеста на самой странице (автор 27.09: «люди могут вообще не догадываться, что можно что-то выделить на экране — облегчить понимание
     человеку, который рассеянно смотрит»): пока лист маркера пуст и учитель ещё ни разу ничего не выделял — один раз на странице маркер сам
     проводит по первому видимому абзацу бледную подсветку и уходит. Ничего не выделяет по-настоящему и в лист не кладёт; любое нажатие мыши
     или клавиши обрывает показ. После первого настоящего выделения больше не показывается (fibGhostDone). */
  var ghostPlayed = false, ghostDone = false, ghostT = 0, ghostPen = null;
  try { chrome.storage.local.get(['fibGhostDone'], function (r) { ghostDone = !!(r && r.fibGhostDone); }); } catch (e) { /* стенд */ }
  // показ идёт по кругу до первого щелчка по странице (слово автора 27.09: «пусть будет дольше на экране… лучше вообще до первого щелчка любое
  // количество повторов»); клавиши и прокрутка его не обрывают. Затихает и сам — когда маркер выключен или в листе появился текст (тогда на пустом
  // листе вернётся); щелчок — конец показа на этой странице
  function ghostStop() {
    clearTimeout(ghostT); ghostT = 0;
    try { if (root.CSS && CSS.highlights) CSS.highlights.delete('fib-ghost'); } catch (e) { /* пусто */ }
    if (ghostPen) { var gp = ghostPen; ghostPen = null; gp.style.opacity = '0'; setTimeout(function () { gp.remove(); }, 400); }
    document.removeEventListener('mousedown', ghostStop, true); document.removeEventListener('touchstart', ghostStop, true);
  }
  function ghostPause() { if (ghostPen) { ghostStop(); ghostPlayed = false; } }   // не щелчок учителя — на пустом листе показ вернётся
  function ghostPara() {                                    // первый абзац основного текста, начало которого видно на экране
    var scope = document.querySelector('article') || document.querySelector('main') || document.body, junk = [].slice.call(scope.querySelectorAll(JUNK));
    var ps = [].slice.call(scope.querySelectorAll('p'));
    for (var i = 0; i < ps.length; i++) {
      var n = ps[i];
      if (junk.some(function (j) { return j.contains(n); })) continue;
      var t = (n.innerText || '').replace(/\s+/g, ' ').trim(), r = n.getBoundingClientRect();
      if (livelyText(t) && r.top >= 0 && r.top < root.innerHeight - 60 && r.width > 150) return n;
    }
    return null;
  }
  // слова абзаца — места в текстовых узлах (не координаты: страницу могут прокрутить); не дальше ~2 строк, чтобы проход был коротким
  function ghostWords(p) {
    var words = [], w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), tn, m, top0 = null, lh = 0, full = false;
    while ((tn = w.nextNode())) {
      var re = /\S+/g;
      while ((m = re.exec(tn.nodeValue))) {
        var r = document.createRange(); r.setStart(tn, m.index); r.setEnd(tn, m.index + m[0].length);
        var b = r.getBoundingClientRect(); if (!b.width) continue;
        if (top0 === null) { top0 = b.top; lh = b.height; }
        if (b.top > top0 + lh * 2.2) { full = true; break; }
        words.push({ n: tn, s: m.index, e: m.index + m[0].length });
      }
      if (full) break;
    }
    return words.length >= 4 ? words : null;
  }
  function ghost() {
    if (ghostPlayed || ghostDone || !markerOn || !sheetEmpty || !(root.CSS && CSS.highlights && root.Highlight)) return;
    if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ghostPlayed = true;
    ghostPen = document.createElement('div'); ghostPen.className = 'fib-gpen'; ghostPen.style.opacity = '0';
    ghostPen.innerHTML = "<svg viewBox='0 0 24 24' width='38' height='38'><path d='M3 21l2.5-6.5 9-9 4 4-9 9z' fill='#76d662' stroke='#1d1c17' stroke-width='1.2' stroke-linejoin='round'/>" +
      "<path d='M14.5 5.5l2-2 4 4-2 2z' fill='#2f6b8f' stroke='#1d1c17' stroke-width='1.2'/></svg>";
    document.documentElement.appendChild(ghostPen);
    document.addEventListener('mousedown', ghostStop, true); document.addEventListener('touchstart', ghostStop, true);
    var words = null, k = 0, step = 90;
    function wordRange(a, z) { var r = document.createRange(); r.setStart(words[a].n, words[a].s); r.setEnd(words[z].n, words[z].e); return r; }
    function place(i) { var b = wordRange(i, i).getBoundingClientRect(); ghostPen.style.left = Math.round(b.right - 5) + 'px'; ghostPen.style.top = Math.round(b.bottom - 35) + 'px'; }
    // проход: абзац, что виден сейчас; ≈2,4 с по словам, пауза с готовой подсветкой, и заново. Абзаца на экране нет — ждём, пока прокрутят
    function pass() {
      if (!ghostPen) return;
      var p = ghostPara(); words = p && ghostWords(p);
      if (!words) { ghostPen.style.opacity = '0'; ghostT = setTimeout(pass, 1500); return; }
      step = Math.max(50, Math.min(120, Math.round(2400 / words.length)));
      k = 0; place(0); ghostPen.style.opacity = '1';
      ghostT = setTimeout(tick, 350);
    }
    function tick() {
      if (!ghostPen) return;
      if (!document.contains(words[0].n) || !document.contains(words[k].n)) { pass(); return; }   // страница переписала абзац
      var h = new Highlight(); h.add(wordRange(0, k)); CSS.highlights.set('fib-ghost', h);
      place(k);
      k++;
      if (k < words.length) { ghostT = setTimeout(tick, step); return; }
      ghostT = setTimeout(function () {
        try { CSS.highlights.delete('fib-ghost'); } catch (e) { /* пусто */ }
        if (ghostPen) ghostPen.style.opacity = '0';
        ghostT = setTimeout(pass, 700);
      }, 1200);
    }
    ghostT = setTimeout(pass, 100);
  }
  function inField(n) {
    for (; n && n.nodeType === 1; n = n.parentNode) if (/^(INPUT|TEXTAREA|SELECT)$/.test(n.tagName) || n.isContentEditable) return true;
    return false;
  }
  /* Выделение читаем надёжно (автор 27.09: «на домене claude вкладка есть, но выделение не работает»): одни сайты сами снимают выделение в своём
     обработчике отпускания кнопки (меню «цитировать»), другие останавливают событие раньше нас. Поэтому: слушаем на window в фазе захвата — раньше
     всех на странице; выделение снимаем сразу в обработчике; и про запас держим последнее непустое выделение (selectionchange) — если к моменту
     чтения сайт его уже сбросил, берём запомненное, если оно свежее 0,8 с. */
  var lastSel = null;
  function snapSel() {
    var sel = root.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
    var t = sel.toString().trim();
    return t ? { r: sel.getRangeAt(0).cloneRange(), text: t, at: Date.now() } : null;
  }
  function onSelChange() { if (markerOn && port) { var s0 = snapSel(); if (s0) lastSel = s0; } }
  var lastUp = 0;
  function onMouseUp(e) {
    if (!markerOn || !port) return;
    if (e && e.button) return;                                          // правая кнопка — меню, не жест
    if (Date.now() - lastUp < 300) return;                              // pointerup и mouseup одного жеста — один раз
    lastUp = Date.now();
    var target = e && e.target, early = snapSel();
    setTimeout(function () {
      var now = snapSel(), got = now || early || (lastSel && Date.now() - lastSel.at < 800 ? lastSel : null);
      lastSel = null;
      if (!got || !port) return;
      var text = got.text, sel = root.getSelection();
      if (text.split(/\s+/).length < 2) {                            // одно случайное слово в лист не берём
        if (sheetEmpty && !inField(target)) tip(got.r.getBoundingClientRect());
        return;
      }
      hideTip();
      var r = got.r, rect = r.getBoundingClientRect();
      var hit = marks.filter(function (m) { return overlaps(m.r, r); });
      if (sel) sel.removeAllRanges();
      if (hit.length) {
        marks = marks.filter(function (m) { return hit.indexOf(m) < 0; });
        paintHighlights();
        hit.forEach(function (m) { port.postMessage({ type: 'unmarked', id: m.id }); });
        return;
      }
      var id = newId();
      ghostStop();
      if (!ghostDone) { ghostDone = true; try { chrome.storage.local.set({ fibGhostDone: 1 }); } catch (e2) { /* стенд */ } }
      marks.push({ r: r, id: id }); paintHighlights();
      fly(text, rect);
      port.postMessage({ type: 'marked', text: text, id: id });
    }, 0);
  }
  /* Превью листа — поверх страницы, слева от боковой панели (автор 24.09: «меняю в панели — и сразу вижу крупно»). Отдельное окно Chrome
     уходило за главное при первом клике в панель, а держать своё окно поверх всех Chrome расширениям не даёт. Сама страница превью —
     расширения (preview.html), в рамке: стили сайта её не трогают. */
  var pvFrame = null;
  function openPreview(tab) {
    if (pvFrame) return;
    pvFrame = document.createElement('iframe');
    pvFrame.src = chrome.runtime.getURL('preview.html') + '?tab=' + encodeURIComponent(tab) + '&inpage=1';
    pvFrame.setAttribute('style', 'all:initial!important;position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;' +
      'border:0!important;margin:0!important;z-index:2147483647!important;background:#dfe4d8!important;display:block!important');
    pvFrame.setAttribute('title', 'Fill in the Blank — the sheet');
    document.documentElement.appendChild(pvFrame);
    pageScroll(false);
  }
  // полоса прокрутки страницы рисуется поверх окна и портит стык с боковой панелью (автор 26.09) — пока окно открыто, страница не крутится
  function pageScroll(on) {
    var st = document.getElementById('fib-noscroll');
    if (on) { if (st) st.remove(); return; }
    if (st) return;
    st = document.createElement('style'); st.id = 'fib-noscroll';
    st.textContent = 'html,body{overflow:hidden!important}';
    document.documentElement.appendChild(st);
  }
  // quiet — закрыть по просьбе панели: она уже знает, что окно закрыто, эхо «preview-closed» сбило бы её клавишу
  function closePreview(quiet) {
    if (!pvFrame) return;
    pvFrame.remove(); pvFrame = null; pageScroll(true);
    if (!quiet && port) { try { port.postMessage({ type: 'preview-closed' }); } catch (e) { /* пусто */ } }
  }
  // крестик и Esc — внутри рамки; она просит страницу убрать себя
  root.addEventListener('message', function (e) {
    if (!pvFrame || e.source !== pvFrame.contentWindow || !e.data || e.data.fib !== 'close-preview') return;
    closePreview();
  });
  function cleanup() {
    root.removeEventListener('pointerup', onMouseUp, true); root.removeEventListener('mouseup', onMouseUp, true);
    document.removeEventListener('selectionchange', onSelChange);
    hideTip(); ghostStop();
    marks = []; paintHighlights(); markStyle(false);
    if (pvFrame) { pvFrame.remove(); pvFrame = null; }
    pageScroll(true);
  }

  /* Маркер жив, но слеп (разведка 28.09, teacher-lab/issledovaniya/trudnye-sajty-2026-09-28): во встроенном просмотре PDF страница обычная и
     скрипт встаёт, но текст и события — внутри просмотрщика; в Google Docs, Slides, Sheets текст нарисован на холсте. Chrome тут не отказывает,
     и панель сама не узнаёт — говорим ей в hello, закладка Marker сразу учит «скопируйте и вставьте». Опубликованные документы (pub) — обычный HTML. */
  var blind = '';
  function blindKind() {
    if (document.contentType === 'application/pdf') return 'pdf';
    var em = document.querySelector('embed[type="application/pdf"],embed[type="application/x-google-chrome-pdf"]');
    if (em) { var r = em.getBoundingClientRect(); if (r.width >= root.innerWidth * 0.8 && r.height >= root.innerHeight * 0.6) return 'pdf'; }
    if (location.hostname === 'docs.google.com' && /^\/(document|presentation|spreadsheets)\/(u\/\d+\/)?d\//.test(location.pathname) &&
      !/\/(pub|pubhtml|mobilebasic)\b/.test(location.pathname)) return 'docs';
    return '';
  }

  chrome.runtime.onConnect.addListener(function (p) {
    if (p.name !== 'fib' && p.name !== 'fib-q') return;   // fib-q — панель окна вернулась на вкладку (1.0.3): выделение страницы в лист не брать
    if (port) { try { port.disconnect(); } catch (e) { /* пусто */ } }
    blind = blindKind();
    port = p; markerOn = !blind;
    markStyle(markerOn);
    // отпускание кнопки — и pointerup, и mouseup (какой сайт что останавливает — разное), оба на window в фазе захвата
    root.removeEventListener('pointerup', onMouseUp, true); root.removeEventListener('mouseup', onMouseUp, true);
    document.removeEventListener('selectionchange', onSelChange);
    root.addEventListener('pointerup', onMouseUp, true); root.addEventListener('mouseup', onMouseUp, true);
    document.addEventListener('selectionchange', onSelChange);
    p.postMessage({ type: 'hello', title: (document.title || '').slice(0, 200), url: location.href, blind: blind });   // заголовок целиком: хвост сайта снимает и до 80 режет панель (sidepanel.js)
    // выделение, с которым учитель нажал иконку, сразу уходит в лист
    var s = p.name === 'fib' && root.getSelection && root.getSelection();
    if (s && !s.isCollapsed && s.rangeCount && s.toString().trim().split(/\s+/).length >= 2) {
      var id0 = newId();
      marks.push({ r: s.getRangeAt(0).cloneRange(), id: id0 }); paintHighlights();
      p.postMessage({ type: 'marked', text: s.toString().trim(), initial: true, id: id0 });
      s.removeAllRanges();
    }
    p.onMessage.addListener(function (m) {
      if (!m) return;
      if (m.type === 'marker') {
        markerOn = !!m.on && !blind; sheetEmpty = !!m.empty; if (m.side) panelLeft = m.side === 'left'; markStyle(markerOn);
        if (!markerOn) { hideTip(); ghostPause(); }
        else if (!sheetEmpty) ghostPause();
        else if (!ghostPlayed) setTimeout(ghost, 600);
      }
      else if (m.type === 'whole') { var w = pageParas(); p.postMessage({ type: 'whole', paras: w.paras, cut: w.cut }); }
      else if (m.type === 'undo-mark') { marks.pop(); paintHighlights(); }
      else if (m.type === 'clear-marks') { stash = marks; marks = []; paintHighlights(); }
      else if (m.type === 'restore-marks') { if (stash) { marks = stash.concat(marks); stash = null; paintHighlights(); } }
      else if (m.type === 'preview') { if (m.on) openPreview(m.tab); else closePreview(true); }
    });
    p.onDisconnect.addListener(function () { if (port === p) { port = null; cleanup(); } });
  });
})(typeof window !== 'undefined' ? window : this);
