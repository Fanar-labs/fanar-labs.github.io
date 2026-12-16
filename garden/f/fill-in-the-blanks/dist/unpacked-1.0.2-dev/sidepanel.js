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
  /* «Найти текст» (26.09): чистые источники. Разрешение только на них, по запросу в первом нажатии Find (optional_host_permissions) —
     с ним маркер встаёт на их страницы сам, без нажатия на иконку; без него — по иконке, как везде (activeTab). 03.10 (find v2, слово
     автора «больше чем 3 надёжных источника»): полка из восьми сайтов со свободной лицензией; «все сайты» по-прежнему не просим.
     Кто разрешил три сайта раньше, Chrome спросит только про новые. */
  var SOURCES = ['https://www.newsinlevels.com/*', 'https://learningenglish.voanews.com/*', 'https://simple.wikipedia.org/*', 'https://en.wikipedia.org/*',
    'https://en.wikibooks.org/*', 'https://en.wikinews.org/*', 'https://en.wikivoyage.org/*', 'https://globalvoices.org/*'];
  var SRC_RE = /^https:\/\/(www\.newsinlevels\.com|learningenglish\.voanews\.com|(simple|en)\.wikipedia\.org|en\.(wikibooks|wikinews|wikivoyage)\.org|globalvoices\.org)\//;
  /* «Find an article» (1.0.2; issledovaniya/poisk-2026-10-02, критик п.12–13): разрешение на три сайта панель просит в самом нажатии Find —
     синхронно, до ожидания ответа (askSites); статью открывает потом, когда поиск ответил (openUrl). Отказ помним (fibSitesNo в
     chrome.storage.local, читается при старте в переменную): иначе окно Chrome вставало бы на каждый Find. Без разрешения маркер на статье
     сам не встанет — сразу строка «нажмите иконку». fromFind — вкладку увёл Find: страница без маркера даёт ту же строку, а не «скопируйте
     и вставьте», даже если маркера на этой вкладке ещё не было (новая вкладка, служебная страница Chrome). */
  var sitesNo = false, fromFind = false, findOk = false;
  try { chrome.storage.local.get(['fibSitesNo'], function (r) { sitesNo = !!(r && r.fibSitesNo); }); } catch (e) { /* стенд */ }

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
            done(data ? { data: data, url: pageUrl || t.url || '', title: pageTitle || FIB.cleanTitle(t.title || '').slice(0, 80) } : { asleep: !!(err && /activeTab|permission/i.test(err.message || '') && everHadPage) });
          });
        });
      } catch (e) { done(null); }
    },
    onMarker: function (on, empty) { send({ type: 'marker', on: on, empty: !!empty, side: side }); },
    onUndoMark: function () { send({ type: 'undo-mark' }); },
    onClearMarks: function () { send({ type: 'clear-marks' }); },
    onRestoreMarks: function () { send({ type: 'restore-marks' }); },
    // разрешение на сайты полки — только в жесте учителя (нажатие Find, строка таблицы, уровень); кто уже разрешил — окна нет, ответ сразу
    askSites: function (done) {
      try {
        // отказался раньше — не спрашиваем; разрешил потом в настройках Chrome — узнаем без окна
        if (sitesNo) { chrome.permissions.contains({ origins: SOURCES }, function (has) { void chrome.runtime.lastError; done(!!has); }); return; }
        chrome.permissions.request({ origins: SOURCES }, function (ok) {
          var err = chrome.runtime.lastError;                       // «запрос уже идёт», жест потерян — не отказ учителя, не запоминаем
          if (!ok && !err) { sitesNo = true; try { chrome.storage.local.set({ fibSitesNo: 1 }); } catch (e) { /* пусто */ } }
          done(!!ok);
        });
      } catch (e) { done(false); }
    },
    // сайт источника — в этой же вкладке; ok — разрешение есть, маркер встанет сам (injectSource)
    openUrl: function (u, ok) {
      if (!tabId) return;
      fromFind = true; findOk = !!ok; tries = 0;                     // новая страница — маркеру снова одна лишняя попытка
      try { chrome.tabs.update(tabId, { url: u }); } catch (e) { return; }
      if (port) return;                                             // маркер был — его уход поймает onDisconnect
      clearTimeout(noPageT);
      if (!findOk) api.setNoPage(true, true);                       // маркера и не было: без разрешения он не встанет — сразу «нажмите иконку»
      else noPageT = setTimeout(noPageCheck, 1500);                 // встанет сам; не встал — noPageCheck скажет «нажмите иконку»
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
      if (m.type === 'hello') { clearTimeout(noPageT); hadPage = true; everHadPage = true; fromFind = false; tries = 0; pageUrl = m.url || ''; pageTitle = FIB.cleanTitle(m.title).slice(0, 80); api.setNoPage(!!m.blind, false, !!m.blind); }   // PDF и Google Docs: маркер слеп — «скопируйте и вставьте»
      // текст со страницы — её адрес внизу листа и её заголовок (если свой ещё не задан): не страница поиска, а статья, откуда текст;
      // заголовок — без хвоста сайта (core.js cleanTitle, 1.0.1), до 80 знаков режем уже после: хвост длинного заголовка не рвётся посередине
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
      clearTimeout(noPageT);
      if (hadPage) hadPage = false;
      if (fromFind && !findOk) { api.setNoPage(true, true); return; }   // Find открыл статью без разрешения — сразу «нажмите иконку»
      noPageT = setTimeout(noPageCheck, 1500);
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
        api.setNoPage(true, everHadPage || fromFind);                // был на этой вкладке или увёл Find — «спит» (нужна иконка), иначе страницы нет
      });
    } catch (e) { api.setNoPage(true, everHadPage || fromFind); }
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
