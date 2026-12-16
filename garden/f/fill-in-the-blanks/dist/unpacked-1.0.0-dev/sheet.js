/* Страница листа: забирает готовый лист, который панель положила в память расширения, и показывает его для печати.
   Так надёжнее всплывающего окна — его блокируют браузеры, а учителя жалуются именно на «не запускается» (GOLOSA). */
(function () {
  var box = document.getElementById('sheets');
  document.getElementById('print').onclick = function () { window.print(); };
  document.getElementById('close').onclick = function () { window.close(); };
  var key = new URLSearchParams(location.search).get('k') || 'last';
  chrome.storage.session.get([key], function (res) {
    var d = res[key];
    // лист живёт в памяти сессии браузера: после перезапуска его нет (1.0.0: текст для учителя — по-английски, как весь интерфейс)
    if (!d) { box.innerHTML = '<p style="padding:24px">This sheet is no longer open. Make it again in the Fill in the Blank panel.</p>'; return; }
    document.title = d.title || 'Fill in the gaps';
    box.innerHTML = d.html;
    chrome.storage.session.remove([key]);
  });
})();
