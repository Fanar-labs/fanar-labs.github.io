/* Окно превью (⤢ в боковой панели). Панель узкая, а лист нужен во весь рост и настройки рядом (автор 24.09) — поэтому своё окно.
   Лист приходит из панели через хранилище сессии (pv:<вкладка>), настройки листа общие (fibPage2): поменял здесь — поменялось и в панели. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), tabId = +q.get('tab') || 0, KEY = 'pv:' + tabId, inpage = q.get('inpage') === '1';
  var data = null, pg = { paper: '', style: 'std', custom: null, name: false, klass: false, date: false, bankPos: 'top', key: 'text', example: true,
    source: false, marks: 'shapes' }, view = null, lastGo = 0, mine = {};

  function getData() {
    if (!data) return null;
    var o = {}, k;
    for (k in data.o) o[k] = data.o[k];
    FIB.applyPage(o, pg, FIB.listGaps(data.model).length);
    return { model: data.model, o: o, letter: FIB.isLetter(pg), view: data.view, ex: data.ex };
  }
  function mount() {
    if (view || !data) return;
    if (data.go) lastGo = data.go.t;
    view = FIB.mountPreview(document.getElementById('fib-preview-host'), {
      pg: pg, getData: getData, start: data.go ? data.go.i : null, tab: data.go && data.go.tab,
      // вид упражнения выбрали здесь (вкладка Exercise) — панель подхватит его из хранилища и пришлёт новый лист
      onExercise: function (ex) { var st = {}; st['ex:' + tabId] = { card: ex.card, v: ex.v, lv: ex.lv, slots: ex.slots, act: ex.act, extra: ex.extra, reset: !!ex.reset, count: ex.count || 0, t: Date.now() };
        try { chrome.storage.session.set(st); } catch (e) { /* стенд */ } },
      // своё эхо из хранилища не применяем (mine): пока тянешь крутилку, эхо прошлого шага откатило бы ручку назад
      onSettings: function () { try { var js = JSON.stringify(pg); mine[js] = (mine[js] || 0) + 1; chrome.storage.local.set({ fibPage2: pg }); } catch (e) { /* стенд */ } },
      // поверх страницы — просим страницу убрать рамку; отдельным окном — закрываем окно
      onClose: function () { if (inpage) window.parent.postMessage({ fib: 'close-preview' }, '*'); else window.close(); }
    });
    document.title = (data.o.title || 'Fill in the gaps') + ' — the sheet';
  }

  // шрифт встал — пульт пересобирается (клавиша School становится доступной), лист перерисовывается
  try { FIB.loadSchoolFont(chrome.runtime.getURL('fonts/Andika-Regular.ttf')).then(function (ok) { if (ok && view) view.redraw(true); }); } catch (e) { /* стенд */ }
  chrome.storage.local.get(['fibPage2'], function (r) {
    if (r && r.fibPage2) for (var k in r.fibPage2) pg[k] = r.fibPage2[k];
    chrome.storage.session.get([KEY], function (s) { data = s && s[KEY]; mount(); });
  });
  chrome.storage.onChanged.addListener(function (ch) {
    if (ch[KEY] && ch[KEY].newValue) {
      data = ch[KEY].newValue;
      if (!view) mount();
      else {
        document.title = (data.o.title || 'Fill in the gaps') + ' — the sheet';
        // клик по миниатюре в панели, когда окно уже открыто, — окно встаёт на эту страницу
        if (data.go && data.go.t !== lastGo) { lastGo = data.go.t; view.go(data.go.i, data.go.tab); view.redraw(true); } else view.redraw(true);
      }
    }
    var js = ch.fibPage2 && ch.fibPage2.newValue ? JSON.stringify(ch.fibPage2.newValue) : '';
    if (js && mine[js]) { if (!--mine[js]) delete mine[js]; }
    else if (js && js !== JSON.stringify(pg)) {
      for (var k in ch.fibPage2.newValue) pg[k] = ch.fibPage2.newValue[k];
      if (view) view.redraw(true);
    }
  });
})();
