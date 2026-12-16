/* Иконка открывает боковую панель Chrome — свою у каждой вкладки (автор 24.09: «давай форма сайдбара»), и кладёт на страницу маркер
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
chrome.runtime.onInstalled.addListener(function (d) {
  if (FROM_STORE && d && d.reason === 'install') chrome.tabs.create({ url: PAGES + 'welcome/' });
  if (d && d.reason === 'install') fibTrack('install');               // счёт установок — событием из расширения, не со страницы welcome
  // обучение «за руку» и показ жеста на странице — заново после установки. У версии из стора — ТОЛЬКО после установки (1.0.0, 29.09):
  // обновление не должно заново учить того, кто уже работает. У распакованной сборки (без update_url) — и после каждой перезагрузки,
  // чтобы автор видел первый запуск глазами новичка.
  if (d && (d.reason === 'install' || (!FROM_STORE && d.reason === 'update'))) chrome.storage.local.remove(['fibCoach2', 'fibGhostDone']);
  // панель не общая на все вкладки: её включает нажатие на иконку для своей вкладки
  chrome.sidePanel.setOptions({ enabled: false }).catch(function () { /* пусто */ });
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(function () { /* пусто */ });
});

chrome.action.onClicked.addListener(function (tab) {
  if (!tab || !tab.id) return;
  var id = tab.id;
  // открыть — сразу, пока жест учителя ещё действует; настройки и маркер — следом
  chrome.sidePanel.setOptions({ tabId: id, path: 'sidepanel.html?tab=' + id, enabled: true });
  chrome.sidePanel.open({ tabId: id }).catch(function () { /* пусто */ });
  chrome.scripting.executeScript({ target: { tabId: id }, files: ['content.js'] })
    .then(function () { chrome.runtime.sendMessage({ type: 'reconnect', tabId: id }).catch(function () { /* панель ещё грузится */ }); })
    .catch(function () { /* страница закрыта для расширений: панель работает без маркера */ });
});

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
      (msg.uid ? '&uid=' + encodeURIComponent(msg.uid) : ''))
    : msg.type === 'gen' || msg.type === 'opts' ? fetch(OCR_URL + '/' + msg.type, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(msg.req) })
    : fetch(OCR_URL + '/ocr', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ image: msg.image, type: msg.mime, uid: msg.uid }) });
  req.then(function (r) { return r.json().then(function (j) { reply(r.ok ? j : { error: j.error || 'HTTP ' + r.status }); }); })
    .catch(function () { reply({ error: 'offline' }); });
  return true;   // ответ придёт позже
});
