/* track.js — события GA4 из самого расширения (1.0.1; DECISIONS 29.09: «GA4 только из расширения, на страницах только Umami»).
   Зачем: без счёта изнутри не видно, делает ли поставивший лист, — а реклама и блогер покупают именно установки.
   ЧТО УХОДИТ: имя события и пара коротких меток — формат выгрузки, вход (и у первого текста листа, первого пропуска — 1.0.3: sheet_text,
   gap_first с auto «ИИ поставил сам», preview_open — окно листа), вид упражнения, число уровней, звёзды, где и почему не ответил
   ИИ, нашлась ли статья по теме и на каком сайте (find, 1.0.2: wiki · nil · none — саму тему никогда), версия. Ни текстов, ни фото, ни листов,
   ни адресов страниц.
   ЧЕЙ НОМЕР: свой случайный (fibGa в chrome.storage.local). НЕ номер установки fibUid, что ходит к воркеру ради дневного лимита
   (panel.js): два назначения — два номера, связать их нельзя.
   ПРАВ НЕ ТРЕБУЕТ: /mp/collect отвечает access-control-allow-origin: chrome-extension://<наш ID> (проверено curl-ом 29.09 на ID
   cogjebcd…; так же у таймера 09-02). Заголовок content-type НЕ ставить: с ним браузер сперва шлёт OPTIONS, а на него Google отвечает
   405 — событие не уйдёт (проверено 29.09). Тело без заголовка уходит как text/plain — GA4 его принимает.
   МОЛЧИТ у сборок не из стора (нет update_url — как welcome и адрес удаления в background.js: пробы автора статистику не красят) и пока
   MEASUREMENT_ID или API_SECRET пусты. Молча — в журнал __fibTrack (последние 30): стенд видит, что ушло бы.
   Никогда не бросает и ничего не ждёт: счётчик не имеет права мешать листу. */
(function (root) {
  'use strict';
  var MEASUREMENT_ID = 'G-RZ1NB583K4';   // G-… ресурса «Fill in the Blank» (свой аккаунт GA — STATE, «Ждёт рук автора» п.1); вписать к боевой сборке
  var API_SECRET = '6ORM9-lvQJSnpvGnbaIDoA';       // GA4 → Admin → Data streams → веб-поток → Measurement Protocol API secrets → Create
  var KEY = 'fibGa', VER = '', LIVE = false;
  try { var m = chrome.runtime.getManifest(); VER = m.version; LIVE = 'update_url' in m && !!MEASUREMENT_ID && !!API_SECRET; } catch (e) { /* стенд */ }
  // сессия GA4 — жизнь этой страницы (панель, фон): без session_id и engagement_time_msec GA4 не показывает события в Realtime
  // и не считает людей активными (справка Measurement Protocol)
  var SID = Math.floor(Date.now() / 1000), cidP = null;
  // одно чтение на страницу: два события подряд не должны родить два номера
  function clientId() {
    return cidP || (cidP = new Promise(function (res) {
      try {
        chrome.storage.local.get([KEY], function (r) {
          var id = r && r[KEY];
          if (!id) { id = Math.floor(Math.random() * 2147483647) + '.' + Math.floor(Date.now() / 1000); var o = {}; o[KEY] = id; chrome.storage.local.set(o); }
          res(id);
        });
      } catch (e) { res(''); }
    }));
  }
  function fibTrack(name, params) {
    var p = {}, k;
    for (k in params || {}) p[k] = params[k];
    if (!LIVE) {
      var log = root.__fibTrack = root.__fibTrack || [];
      log.push(name + ' ' + JSON.stringify(p)); if (log.length > 30) log.shift();
      return;
    }
    p.ver = VER; p.session_id = SID; p.engagement_time_msec = 1;
    clientId().then(function (id) {
      if (!id) return;
      return fetch('https://www.google-analytics.com/mp/collect?measurement_id=' + MEASUREMENT_ID + '&api_secret=' + API_SECRET,
        { method: 'POST', body: JSON.stringify({ client_id: id, events: [{ name: name, params: p }] }) });
    }).catch(function () { /* сеть или блокировщик — событие теряем молча */ });
  }
  root.fibTrack = fibTrack;
})(typeof self !== 'undefined' ? self : this);
