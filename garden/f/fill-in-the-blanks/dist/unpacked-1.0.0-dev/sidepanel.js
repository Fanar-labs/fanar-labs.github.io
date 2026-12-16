/* Боковая панель Chrome (автор 24.09: «давай форма сайдбара»). Своя у каждой вкладки: адрес панели несёт номер вкладки (?tab=).
   Та же панель, что была на странице, — только живёт рядом со страницей и не закрывает её. Со страницей говорит через маркер
   (content.js) по постоянному соединению. Лист хранится черновиком по вкладке: закрыл панель и открыл снова — работа на месте. */
(function () {
  'use strict';
  var tabId = +new URLSearchParams(location.search).get('tab') || 0, KEY = 'draft:' + tabId;
  var port = null, api = null, saveT = 0, hadPage = false, pageUrl = '', pageTitle = '', noPageT = 0, injecting = false;
  /* Закладка «Marker» пропадала (автор 27.09, снимок: Wikipedia, только Photo и Generate). Две причины: 1) гонка при открытии — панель стучалась
     раньше, чем маркер встал, а «reconnect» от фона игнорировался, пока мёртвое соединение ещё не закрылось; 2) переход на другую страницу —
     маркер умирает со старой страницей, а activeTab не даёт поставить его снова без нажатия на иконку. Теперь: ещё одна попытка перед «маркера нет»,
     reconnect принимается до первого hello; если маркер на этой вкладке уже был — панель не прячет «Marker», а просит нажать иконку (asleep). */
  var everHadPage = false, tries = 0;
  /* «Найти текст» (26.09): три чистых источника. Разрешение только на них, по запросу в момент первого перехода (optional_host_permissions) —
     с ним маркер встаёт на их страницы сам, без нажатия на иконку; без него — по иконке, как везде (activeTab). */
  var SOURCES = ['https://www.newsinlevels.com/*', 'https://learningenglish.voanews.com/*', 'https://simple.wikipedia.org/*'];
  var SRC_RE = /^https:\/\/(www\.newsinlevels\.com|learningenglish\.voanews\.com|simple\.wikipedia\.org)\//;

  function send(m) { if (port) { try { port.postMessage(m); } catch (e) { port = null; } } }

  api = FIB.mountPanel(document.getElementById('fib-panel-host'), {
    paras: [], title: '', whole: false, side: true, tabId: tabId,
    onClose: function () { window.close(); },
    onWhole: function () { if (port) send({ type: 'whole' }); },
    // «Screenshot the page»: видимая часть вкладки → распознавание (activeTab: после нажатия на иконку, до перехода на другую страницу)
    onShot: function (done) {
      try {
        chrome.tabs.get(tabId, function (t) {
          if (chrome.runtime.lastError || !t) { done(null); return; }
          chrome.tabs.captureVisibleTab(t.windowId, { format: 'jpeg', quality: 90 }, function (data) {
            var err = chrome.runtime.lastError;
            done(data ? { data: data, url: pageUrl || t.url || '', title: pageTitle || t.title || '' } : { asleep: !!(err && /activeTab|permission/i.test(err.message || '') && everHadPage) });
          });
        });
      } catch (e) { done(null); }
    },
    onMarker: function (on, empty) { send({ type: 'marker', on: on, empty: !!empty, side: side }); },
    onUndoMark: function () { send({ type: 'undo-mark' }); },
    onClearMarks: function () { send({ type: 'clear-marks' }); },
    onRestoreMarks: function () { send({ type: 'restore-marks' }); },
    // «найти текст»: сайт источника — в этой же вкладке; разрешение спрашивается в самом нажатии (жест учителя), дальше Chrome помнит
    openUrl: function (u, done) {
      var go = function (ok) { if (tabId) chrome.tabs.update(tabId, { url: u }); if (done) done(!!ok); };
      try { chrome.permissions.request({ origins: SOURCES }, function (ok) { void chrome.runtime.lastError; go(ok); }); } catch (e) { go(false); }
    },
    // превью поверх страницы — если маркер на странице есть; иначе (PDF, служебные страницы) панель откроет отдельное окно
    pagePreview: function (on) { if (!port) return false; send({ type: 'preview', on: on, tab: tabId }); return !!port; },
    onChange: function (st) {
      clearTimeout(saveT);
      saveT = setTimeout(function () {
        var o = {}; o[KEY] = st;
        try { chrome.storage.session.set(o); } catch (e) { /* пусто */ }
      }, 400);
    }
  });

  /* С какой стороны окна панель (Chrome 140+; у арабского, иврита, фарси по умолчанию слева): стрелка подписи маркера и ручка «потяни край»
     смотрят к странице, кусок со страницы летит к панели. Старый Chrome — справа, как было */
  var side = 'right';
  try {
    if (chrome.sidePanel && chrome.sidePanel.getLayout) chrome.sidePanel.getLayout().then(function (l) {
      side = l && l.side === 'left' ? 'left' : 'right'; api.setSide(side);
    }, function () { /* пусто */ });
  } catch (e) { /* стенд */ }

  // школьный шрифт для стиля Large (fonts/Andika-Regular.ttf, SIL OFL): пока файла нет — лист печатается Helvetica, как раньше
  try { FIB.loadSchoolFont(chrome.runtime.getURL('fonts/Andika-Regular.ttf')).then(function (ok) { if (ok) api.refresh(); }); } catch (e) { /* стенд */ }

  // черновик этой вкладки — если панель уже открывали
  try {
    chrome.storage.session.get([KEY], function (r) { if (r && r[KEY]) api.restore(r[KEY]); connect(); });
  } catch (e) { connect(); }

  function connect() {
    if (!tabId) { api.setNoPage(true); return; }
    try { port = chrome.tabs.connect(tabId, { name: 'fib' }); } catch (e) { port = null; }   // на стенде chrome.tabs нет
    if (!port) { api.setNoPage(true); return; }
    var p = port;
    port.onMessage.addListener(function (m) {
      if (!m) return;
      if (m.type === 'hello') { clearTimeout(noPageT); hadPage = true; everHadPage = true; tries = 0; pageUrl = m.url || ''; pageTitle = m.title || ''; api.setNoPage(!!m.blind, false, !!m.blind); }   // PDF и Google Docs: маркер слеп — «скопируйте и вставьте»
      // текст со страницы — её адрес внизу листа и её заголовок (если свой ещё не задан): не страница поиска, а статья, откуда текст
      else if (m.type === 'marked') { api.setSource(pageUrl); api.setTitle(pageTitle); api.addFromPage(m.text, m.id); }
      else if (m.type === 'unmarked') api.removeMark(m.id);                                       // закрашенное сняли на странице — уходит из листа
      else if (m.type === 'whole') { api.setSource(pageUrl); api.setTitle(pageTitle); api.addWhole(m.paras, m.cut); }
      else if (m.type === 'preview-closed') api.previewClosed();
    });
    port.onDisconnect.addListener(function () {
      void chrome.runtime.lastError;
      if (port !== p) return;                                   // закрылось старое соединение — живое не трогаем
      port = null;
      // маркера на странице нет: страница закрыта для расширений или учитель ушёл на другую — маркер вернётся по нажатию на иконку.
      // Не сразу: на странице источника маркер встанет сам через мгновение — панель не мигает «Фото»
      api.previewClosed();
      clearTimeout(noPageT); noPageT = setTimeout(noPageCheck, 1500);
      if (hadPage) hadPage = false;
    });
  }

  // маркера нет уже полторы секунды: если вкладка ещё грузит страницу источника — ждём дальше, иначе панель без маркера (по иконке)
  function noPageCheck() {
    if (port) return;
    try {
      chrome.tabs.get(tabId, function (t) {
        void chrome.runtime.lastError;
        if (port) return;
        if (t && t.status === 'loading' && SRC_RE.test(t.url || t.pendingUrl || '')) { noPageT = setTimeout(noPageCheck, 1500); return; }
        if (tries < 1) { tries++; connect(); return; }             // маркер мог встать позже первого стука — ещё одна попытка
        api.setNoPage(true, everHadPage);                            // был на этой вкладке — «спит» (нужна иконка), не был — страницы нет
      });
    } catch (e) { api.setNoPage(true, everHadPage); }
  }
  // страница источника открылась (адрес виден только там, где есть разрешение) — маркер на неё, как только страница готова, и соединение
  function injectSource() {
    if (port || injecting) return;
    injecting = true;
    chrome.scripting.executeScript({ target: { tabId: tabId }, files: ['content.js'] })
      .then(function () { injecting = false; setTimeout(function () { if (!port) connect(); }, 100); })
      .catch(function () { injecting = false; /* разрешения нет или страница ещё не та — следующее событие попробует снова */ });
  }
  try {
    chrome.tabs.onUpdated.addListener(function (id, info, tab) {
      if (id !== tabId || port || !tab || !tab.url || !SRC_RE.test(tab.url)) return;
      if (info.status === 'loading' && !info.url) return;             // адрес ещё прежний — ждём, когда новая страница примет адрес
      injectSource();
    });
  } catch (e) { /* стенд */ }

  // учитель нажал иконку ещё раз (например, после перехода на другую страницу) — маркер снова на странице, переподключаемся
  try {
    chrome.runtime.onMessage.addListener(function (m) {
      if (m && m.type === 'reconnect' && m.tabId === tabId && !hadPage) { tries = 0; setTimeout(function () { if (!hadPage) connect(); }, 150); }
    });
  } catch (e) { /* открыто не как расширение (стенд) */ }
})();
