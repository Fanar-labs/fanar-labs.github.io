/* Иконка открывает боковую панель Chrome — с 1.0.3 одну на окно (автор 09.10, DECISIONS: «как в ноиз-генераторе — при переходе на другую
   вкладку просто остаётся сайдбар»; до того — своя у каждой вкладки, 24.09), и кладёт на страницу маркер
   (content.js). Разрешение самое узкое: activeTab — доступ только к этой вкладке и только после нажатия на иконку; ни host_permissions,
   ни <all_urls> (модерации CWS так проще). Страница закрыта для расширений (просмотрщик PDF, служебные страницы Chrome) — панель всё
   равно открывается, маркера нет, по умолчанию фото. Лист для печати открываем своей страницей расширения: всплывающие окна браузер
   блокирует, а страницу — нет. */
/* Служебные страницы (канон 3.2, 5.1; fib-pages на GitHub Pages): приветствие — один раз при установке, страница «почему удалили» — после
   удаления. Только у версии из стора: у распакованной сборки нет update_url — пробы автора их не открывают. */
importScripts('track.js');   // события GA4 (1.0.1, DECISIONS 29.09): fibTrack молчит у сборок не из стора и пока номер GA4 пуст
var PAGES = 'https://panarini.github.io/fib-pages/', FROM_STORE = 'update_url' in chrome.runtime.getManifest();
/* ?sheets= в адресе удаления (1.0.1, DECISIONS 29.09): после удаления код уже не работает — фон заранее кладёт в адрес грубый счёт листов,
   Umami (Query parameters) делит «удалили, не сделав листа» и «сделали и ушли». Счёт — тот же, что у «Rate us» (fibRate.n: +1 на каждое
   скачивание в панели). Ставим при каждом старте фона и при каждой смене счёта: старт фона с голым uninstall/ затёр бы счёт. */
// «6+» — кодируем: голый «+» в адресе читается как пробел
function sheetsBucket(n) { return !n ? '0' : n === 1 ? '1' : n <= 5 ? '2-5' : '6+'; }
function setUninstall(n) { chrome.runtime.setUninstallURL(PAGES + 'uninstall/?sheets=' + encodeURIComponent(sheetsBucket(n))).catch(function () { /* пусто */ }); }
if (FROM_STORE) {
  chrome.storage.local.get(['fibRate'], function (r) { setUninstall(r && r.fibRate && r.fibRate.n); });
  chrome.storage.onChanged.addListener(function (ch, area) { if (area === 'local' && ch.fibRate) setUninstall(ch.fibRate.newValue && ch.fibRate.newValue.n); });
}
/* Welcome в два режима (1.0.4; урок буткемпа 3.2 от 14.11 — app-studio/knowledge-base/module-3/3.2-welcome-page-2026-11-14.md, образец
   TubeBlock — site-builders-2/03-vstrecha-03.md §4.3). Chrome сам ставит значок нового расширения на панель — у всех с 157, опытом с 153
   (переключатель ExtensionsPinnedByDefault; сверено по коду Chrome 15.11 — DECISIONS 14.11),
   у части людей он по-прежнему под пазлом: страница показывает «закрепи» или «как пользоваться». При установке фон ждёт 1 с (Chrome
   закрепляет не мгновенно), спрашивает chrome.action.getUserSettings() и открывает welcome с ?pinned=1|0 (первый кадр сразу верный) и
   ?id= (у дев-сборки свой ID — в сайт не зашиваем). Потом страница сама переспрашивает «закреплено сейчас?» (onMessageExternal ниже) —
   канал открывает externally_connectable в манифесте: прав не просит, предупреждений при установке нет. */
var WELCOME_DELAY_MS = 1000;
// true / false — Chrome знает, где значок; null — API нет или ошибка (страница тогда начнёт с «закрепи» и переспросит сама)
function pinnedState() {
  try {
    if (!chrome.action || typeof chrome.action.getUserSettings !== 'function') return Promise.resolve(null);
    return chrome.action.getUserSettings().then(function (s) { return !!(s && s.isOnToolbar); }, function () { return null; });
  } catch (e) { return Promise.resolve(null); }
}
function openWelcome() {
  setTimeout(function () {
    pinnedState().then(function (pinned) {
      var u = new URL(PAGES + 'welcome/');
      if (pinned !== null) u.searchParams.set('pinned', pinned ? '1' : '0');
      u.searchParams.set('id', chrome.runtime.id);
      return chrome.tabs.create({ url: u.toString() });
    }).catch(function () { /* пусто */ });
  }, WELCOME_DELAY_MS);
}
// страница welcome спрашивает «значок на панели?» — раз в 1,5 с, пока видна; return true держит канал до ответа
chrome.runtime.onMessageExternal.addListener(function (msg, sender, reply) {
  if (!msg || msg.type !== 'getPinState') return false;
  pinnedState().then(function (pinned) { reply({ isOnToolbar: pinned }); });
  return true;
});

chrome.runtime.onInstalled.addListener(function (d) {
  if (FROM_STORE && d && d.reason === 'install') openWelcome();
  if (d && d.reason === 'install') fibTrack('install');               // счёт установок — событием из расширения, не со страницы welcome
  // обучение «за руку» и показ жеста на странице — заново после установки. У версии из стора — ТОЛЬКО после установки (1.0.0, 29.09):
  // обновление не должно заново учить того, кто уже работает. У распакованной сборки (без update_url) — и после каждой перезагрузки,
  // чтобы автор видел первый запуск глазами новичка.
  if (d && (d.reason === 'install' || (!FROM_STORE && d.reason === 'update'))) chrome.storage.local.remove(['fibCoach2', 'fibGhostDone']);
  panelSetup();
});
/* Панель окна: путь по умолчанию (manifest side_panel), включена на всех вкладках. Иконку обрабатываем сами (openPanelOnActionClick: false):
   встроенное открытие не даёт доступа к вкладке (activeTab), а без него маркер на страницу не поставить. Каждый старт фона — заново: 1.0.2
   выключал панель для всех вкладок (enabled: false), обновление это снимает. */
function panelSetup() {
  chrome.sidePanel.setOptions({ path: 'sidepanel.html', enabled: true }).catch(function () { /* пусто */ });
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(function () { /* пусто */ });
}
panelSetup();

chrome.action.onClicked.addListener(function (tab) {
  if (!tab || !tab.id) return;
  var id = tab.id;
  // открыть — сразу, пока жест учителя ещё действует (панель окна; уже открыта — ничего не меняется); маркер — следом
  chrome.sidePanel.open({ windowId: tab.windowId }).catch(function () { /* пусто */ });
  chrome.scripting.executeScript({ target: { tabId: id }, files: ['content.js'] })
    .then(function () {
      chrome.storage.session.remove('nm:' + id);
      chrome.runtime.sendMessage({ type: 'reconnect', tabId: id }).catch(function () { /* панель ещё грузится */ });
    })
    // страница закрыта для расширений (служебные Chrome, Web Store): панель работает без маркера и учит «скопируйте и вставьте». Отказ — и в хранилище
    // (nm:<вкладка>): панель, которая ещё грузится, сообщение не услышит, а вернувшись на вкладку, должна помнить (ревью 1.0.3)
    .catch(function () {
      var o = {}; o['nm:' + id] = 1; chrome.storage.session.set(o);
      chrome.runtime.sendMessage({ type: 'nomarker', tabId: id }).catch(function () { /* панель ещё грузится */ });
    });
});

// вкладка ушла на другую страницу — прежний отказ маркеру к ней больше не относится
chrome.tabs.onUpdated.addListener(function (id, info) { if (info && info.status === 'loading') chrome.storage.session.remove('nm:' + id); });
chrome.tabs.onRemoved.addListener(function (id) { chrome.storage.session.remove('nm:' + id); });

chrome.runtime.onMessage.addListener(function (msg, sender, reply) {
  if (!msg || msg.type !== 'sheet') return;
  var key = 'sheet-' + Date.now();
  var store = {};
  store[key] = { html: msg.html, title: msg.title };
  chrome.storage.session.set(store, function () {
    chrome.tabs.create({ url: chrome.runtime.getURL('sheet.html') + '?k=' + encodeURIComponent(key) });
    reply({ ok: true });
  });
  return true;   // ответ придёт позже
});

/* Чтение фото и генерация текста: панель присылает запрос сюда, фон отправляет его воркеру (backend/worker.js). Воркер недоступен —
   панель честно говорит «не включено» (backend/DEPLOY.md). find (1.0.2) — статья по теме, GET /find воркера v2.10: без ИИ, ответ тот же
   {items, partial, more} или {error}; не ответил — панель сама спрашивает Simple Wikipedia. */
var OCR_URL = 'https://fill.fanarlabs.com';   // свой домен (28.09): лимиты браузера и адреса в воркере v2.9 работают только здесь
chrome.runtime.onMessage.addListener(function (msg, sender, reply) {
  if (!msg || (msg.type !== 'ocr' && msg.type !== 'poll' && msg.type !== 'gen' && msg.type !== 'opts' && msg.type !== 'find')) return;
  var req = msg.type === 'poll' ? fetch(OCR_URL + '/r/' + encodeURIComponent(msg.code))
    : msg.type === 'find' ? fetch(OCR_URL + '/find?q=' + encodeURIComponent(String(msg.q || '').slice(0, 60)) + '&src=' + (/^(wiki|nil)$/.test(msg.src) ? msg.src : 'all') +
      (/^[a-z]{2}$/.test(msg.hl || '') ? '&hl=' + msg.hl : '') +   // язык браузера — тема на своём языке при общей письменности (1.0.3, ревью воркера 06.10)
      (msg.uid ? '&uid=' + encodeURIComponent(msg.uid) : ''))
    : msg.type === 'gen' || msg.type === 'opts' ? fetch(OCR_URL + '/' + msg.type, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(msg.req) })
    : fetch(OCR_URL + '/ocr', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ image: msg.image, type: msg.mime, uid: msg.uid }) });
  req.then(function (r) { return r.json().then(function (j) { reply(r.ok ? j : { error: j.error || 'HTTP ' + r.status }); }); })
    .catch(function () { reply({ error: 'offline' }); });
  return true;   // ответ придёт позже
});
