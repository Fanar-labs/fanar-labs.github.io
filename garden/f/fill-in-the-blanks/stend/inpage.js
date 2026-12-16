/* СТЕНД: панель прямо на странице (в расширении с 24.09 — боковая панель Chrome, sidepanel.js + content.js).
   Что делает расширение по нажатию на иконку: берёт выделенный на странице текст (а если ничего не выделено — основной текст страницы)
   и открывает панель. Повторное нажатие — закрывает. Ничего никуда не отправляет: весь разбор идёт в браузере. */
(function (root) {
  'use strict';
  var F = root.FIB, ID = 'fib-panel-host';

  // текст → абзацы: пустая строка или перенос делят, короткие хвосты приклеиваются к предыдущему
  function toParas(text) {
    return String(text || '').split(/\n{1,}/).map(function (s) { return s.replace(/\s+/g, ' ').trim(); })
      .filter(function (s) { return s.length > 1; });
  }

  function selectionParas() {
    var s = root.getSelection && root.getSelection();
    if (!s || s.isCollapsed) return null;
    var t = s.toString().trim();
    if (t.split(/\s+/).length < 8) return null;      // слишком мало слов — считаем, что выделения нет
    return toParas(t);
  }

  /* Основной текст страницы: article → main → body, из него абзацы, списки и цитаты.
     Выбрасываем интерфейс (меню, шапка, подвал, боковина, формы) и слипшиеся куски без пробелов — на витринах и в поиске
     в панель лезли обрывки интерфейса (поймано автором 22.09 на Marketplace и в Яндексе).
     Берём до 20 абзацев и 6 000 знаков — это около 1 000 слов, на урок хватает. */
  var JUNK = 'nav,header,footer,aside,form,button,menu,[role=navigation],[role=banner],[role=contentinfo],[role=search],[aria-hidden=true]';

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
    function inJunk(n) {
      for (var i = 0; i < junk.length; i++) if (junk[i].contains(n)) return true;
      return false;
    }
    var out = [], len = 0;
    [].slice.call(scope.querySelectorAll('p, li, blockquote')).forEach(function (n) {
      if (out.length >= 20 || len > 6000 || inJunk(n)) return;
      if (n.querySelector('p, li, blockquote')) return;               // берём самый внутренний абзац, не обёртку
      var t = (n.innerText || '').replace(/\s+/g, ' ').trim();
      if (!livelyText(t)) return;
      out.push(t); len += t.length;
    });
    return out;
  }

  /* Маркер — главный жест продукта («выделил маркером → получил лист»; автор 23.09: «перенос визуальный… учительские жесты»).
     Пока панель открыта, всё, что учитель закрасил на странице, подсвечивается зелёным (автор 24.09: «жёлтый — это внимание»)
     и влетает в лист; курсор — крупный маркер: жест виден без чтения. Подсветка — через
     CSS Custom Highlight API: страница не меняется, пропадает вместе с панелью. Одно случайное слово не берём. */
  var HL = 'fib-mark', api = null, markerOn = true, marks = [];
  var CURSOR = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='34' height='34' viewBox='0 0 24 24'%3E" +
    "%3Cpath d='M3 21l2.5-6.5 9-9 4 4-9 9z' fill='%2376d662' stroke='%231d1c17' stroke-width='1.2' stroke-linejoin='round'/%3E" +
    "%3Cpath d='M14.5 5.5l2-2 4 4-2 2z' fill='%232f6b8f' stroke='%231d1c17' stroke-width='1.2'/%3E%3C/svg%3E\") 4 30, text";

  function markStyle(on) {
    var st = document.getElementById('fib-mark-style');
    if (!st) {
      st = document.createElement('style'); st.id = 'fib-mark-style';
      st.textContent = '::highlight(fib-mark){background-color:rgba(118,214,98,.45)}' +
        'html.fib-marker, html.fib-marker *{cursor:' + CURSOR + ' !important}' +
        'html.fib-marker #' + ID + '{cursor:auto !important}' +
        '.fib-fly{position:fixed;z-index:2147483647;max-width:260px;font:14px/1.4 Helvetica,Arial,sans-serif;background:#c9f2bd;color:#1d1c17;' +
        'padding:4px 8px;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.2);pointer-events:none;white-space:nowrap;overflow:hidden;' +
        'text-overflow:ellipsis;transition:transform .6s cubic-bezier(.3,.7,.3,1),opacity .6s}';
      (document.head || document.documentElement).appendChild(st);
    }
    document.documentElement.classList.toggle('fib-marker', !!on);
  }
  function paintHighlights() {
    if (!(root.CSS && CSS.highlights && root.Highlight)) return;
    if (!marks.length) { CSS.highlights.delete(HL); return; }
    var h = new Highlight();
    marks.forEach(function (r) { h.add(r); });
    CSS.highlights.set(HL, h);
  }
  // кусок «летит» со страницы в лист — видно, куда он делся
  function fly(text, from) {
    var host = document.getElementById(ID), to = host && host.shadowRoot && host.shadowRoot.querySelector('.sheet');
    if (!to || !from || !from.width) return;
    var z = to.getBoundingClientRect(), g = document.createElement('div');
    g.className = 'fib-fly'; g.textContent = text.slice(0, 80);
    g.style.left = from.left + 'px'; g.style.top = from.top + 'px';
    document.documentElement.appendChild(g);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        g.style.transform = 'translate(' + Math.round(z.left + 16 - from.left) + 'px,' + Math.round(z.top + 40 - from.top) + 'px) scale(.85)';
        g.style.opacity = '0.15';
      });
    });
    setTimeout(function () { g.remove(); }, 700);
  }
  function onMouseUp(e) {
    var host = document.getElementById(ID);
    if (!markerOn || !host) return;
    if (e.composedPath && e.composedPath().indexOf(host) >= 0) return;          // внутри своей панели — не маркер
    setTimeout(function () {
      var sel = root.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return;
      var text = sel.toString().trim();
      if (text.split(/\s+/).length < 2) return;
      var r = sel.getRangeAt(0).cloneRange(), rect = r.getBoundingClientRect();
      marks.push(r); paintHighlights();
      fly(text, rect);
      sel.removeAllRanges();
      if (api && api.addFromPage) setTimeout(function () { api.addFromPage(text); }, 450);
    }, 0);
  }

  function close() {
    var el = document.getElementById(ID);
    if (el) el.remove();
    document.removeEventListener('mouseup', onMouseUp, true);
    marks = []; paintHighlights(); markStyle(false);
    api = null;
  }

  function open(paras, whole) {
    close();
    var host = document.createElement('div');
    host.id = ID;
    document.documentElement.appendChild(host);
    api = F.mountPanel(host, {
      paras: paras, title: (document.title || '').slice(0, 80), whole: whole, source: location.href,
      onClose: close,
      onWhole: function () { open(pageParas(), true); },
      onMarker: function (on) { markerOn = on; markStyle(on); },
      onUndoMark: function () { marks.pop(); paintHighlights(); }
    });
    markerOn = true; markStyle(true);
    document.addEventListener('mouseup', onMouseUp, true);
    if (root.FIB_STEND) F.stendApi = api;          // стенд: проверка выходов без скачивания (stend/priyomnik.py)
  }

  /* Нажали иконку: есть выделение — берём его (и подсвечиваем); нет — панель открывается пустой, с маркером наготове.
     Весь текст страницы — по ссылке «take the whole page»: на страницах-витринах он бывал мусором (автор 22.09). */
  function toggle() {
    if (document.getElementById(ID)) { close(); return; }
    var s = root.getSelection && root.getSelection(), r = s && !s.isCollapsed && s.rangeCount ? s.getRangeAt(0).cloneRange() : null;
    var sel = selectionParas();
    open(sel || [], false);
    if (sel && r) { marks.push(r); paintHighlights(); s.removeAllRanges(); }
  }

  F.toggle = toggle;
  F.openPanel = open;
  if (!root.FIB_STEND) toggle();      // на стенде панель открывает кнопка, в расширении — сразу
})(typeof window !== 'undefined' ? window : this);
