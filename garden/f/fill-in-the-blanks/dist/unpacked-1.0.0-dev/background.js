/* Иконка открывает боковую панель Chrome — свою у каждой вкладки (автор 24.09: «давай форма сайдбара»), и кладёт на страницу маркер
   (content.js). Разрешение самое узкое: activeTab — доступ только к этой вкладке и только после нажатия на иконку; ни host_permissions,
   ни <all_urls> (модерации CWS так проще). Страница закрыта для расширений (просмотрщик PDF, служебные страницы Chrome) — панель всё
   равно открывается, маркера нет, по умолчанию фото. Лист для печати открываем своей страницей расширения: всплывающие окна браузер
   блокирует, а страницу — нет. */
/* Служебные страницы (канон 3.2, 5.1; fib-pages на GitHub Pages): приветствие — один раз при установке, страница «почему удалили» — после
   удаления. Только у версии из стора: у распакованной сборки нет update_url — пробы автора их не открывают. */
var PAGES = 'https://panarini.github.io/fib-pages/', FROM_STORE = 'update_url' in chrome.runtime.getManifest();
if (FROM_STORE) chrome.runtime.setUninstallURL(PAGES + 'uninstall/').catch(function () { /* пусто */ });
chrome.runtime.onInstalled.addListener(function (d) {
  if (FROM_STORE && d && d.reason === 'install') chrome.tabs.create({ url: PAGES + 'welcome/' });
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
   панель честно говорит «не включено» (backend/DEPLOY.md). */
var OCR_URL = 'https://fill.fanarlabs.com';   // свой домен (28.09): лимиты браузера и адреса в воркере v2.9 работают только здесь
chrome.runtime.onMessage.addListener(function (msg, sender, reply) {
  if (!msg || (msg.type !== 'ocr' && msg.type !== 'poll' && msg.type !== 'gen' && msg.type !== 'opts')) return;
  var req = msg.type === 'poll' ? fetch(OCR_URL + '/r/' + encodeURIComponent(msg.code))
    : msg.type === 'gen' || msg.type === 'opts' ? fetch(OCR_URL + '/' + msg.type, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(msg.req) })
    : fetch(OCR_URL + '/ocr', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ image: msg.image, type: msg.mime, uid: msg.uid }) });
  req.then(function (r) { return r.json().then(function (j) { reply(r.ok ? j : { error: j.error || 'HTTP ' + r.status }); }); })
    .catch(function () { reply({ error: 'offline' }); });
  return true;   // ответ придёт позже
});
