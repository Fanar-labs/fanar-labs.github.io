/* Стенд 28.09 — «мультяшная кожа» интерфейса (идея автора: «интерфейс экста попробовать сделать в таком же духе», что и fib-pages).
   Только стенд: живой код extension/ не меняется. Включается параметром ?skin=mult у страницы стенда (или у верхней страницы vkladki.html).
   Кладёт слой стилей во все теневые деревья документа (панель и окно листа живут в них) и держит его там, когда панель перерисовывается.
   Язык — как у страниц: круглый шрифт (Fredoka — подписи, Nunito — текст), чернильная обводка, тень-наклейка, нажатое — вдавлено. */
(function () {
  var q = '';
  try { q = (window.top || window).location.search + location.search; } catch (e) { q = location.search; }
  var lvl = (q.match(/[?&]skin=(mult|lite)/) || [])[1] || (window.FIB_SKIN_FORCE || '');   // сборка для пробы ставит уровень сама
  if (!lvl) return;
  var INK = '#1d1c17';
  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@500;600;700;800&display=swap';
  document.head.appendChild(link);
  /* lite (28.09, автор: «обводка забирает внимание от текстов и надписей и от рабочего листа в превью — понизить интенсивность; смотри глазами
     учителя»): мультяшные только органы управления — клавиши, закладки, строки таблицы; лист, текст, банк, превью — спокойные, как было.
     Обводка тоньше и мягче (1,5 px, чернила на 78 %), тень-наклейка 2 px, круглый шрифт — только на подписях клавиш и заголовках модулей. */
  var LITE = [
    '.inb span,.tab,.x3,.act,.eye,h4,.cap,.gh,.ggrp,.xcard .nm,.fit,.wb,.src,.fl2,.lvt b,.excur b{font-family:Fredoka,Nunito,sans-serif !important}',
    '.inb,.tab,.xcard,.act,.eye,.x3,.excur,.tile,.hk,.vs-key,.lvt,.src,.lvn,.lvreset,.wb,.tb,.gz-go,.rs{border:1.5px solid rgba(29,28,23,.78) !important;box-shadow:2px 2px 0 rgba(29,28,23,.72) !important;border-radius:11px !important}',
    '.inb.on,.tab.on,.xcard.on,.x3.on,.tile.on,.hk.on,.vs-key.on,.lvt.on{box-shadow:.5px .5px 0 rgba(29,28,23,.72) !important;transform:translate(1.5px,1.5px) !important}',
    '.exm .xrow.on{border:1.5px solid rgba(29,28,23,.78) !important;box-shadow:3px 3px 0 #a9dc9b !important;border-radius:13px !important;transform:none !important}',
    '.exm .xrow.on .xcard{border:0 !important;box-shadow:none !important;transform:none !important}'
  ].join('\n');
  var CSS = [
    '*{font-family:Nunito,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}',
    // подписи, закладки, заголовки — круглым шрифтом
    '.inb span,.tab,.x3,.act,.eye,.nm,h4,.cap,.gh,.ggrp,.lbl,.tl,.fit,.dl,.wb,.excur b,.vs-cap,.vs-pos,.src,.fl2,.lnk span,.mt,.pgl{font-family:Fredoka,Nunito,sans-serif !important}',
    // клавиши — чернильная обводка и тень-наклейка
    '.inb,.tab,.xcard,.act,.eye,.x3,.excur,.tile,.hk,.vs-key,.lvt,.src,.lvn,.lvreset,.wb,.ghb,.gz-go{border:2.5px solid ' + INK + ' !important;box-shadow:3px 3px 0 ' + INK + ' !important;border-radius:12px !important}',
    // нажатое, включённое — вдавлено
    '.inb.on,.tab.on,.xcard.on,.x3.on,.tile.on,.hk.on,.vs-key.on,.lvt.on{box-shadow:1px 1px 0 ' + INK + ' !important;transform:translate(2px,2px) !important}',
    // строка таблицы видов: выбранная — шалфей в обводке, внутри кнопка без своей рамки
    '.exm .xrow.on{border:2.5px solid ' + INK + ' !important;box-shadow:4px 4px 0 #76d662 !important;border-radius:14px !important;transform:none !important}',
    '.exm .xrow.on .xcard{border:0 !important;box-shadow:none !important;transform:none !important}',
    // лист в панели, рамки модулей окна — как карточки страниц
    '.sheet,.fold,.mod,.pult,.phone{border:2.5px solid ' + INK + ' !important;border-radius:16px !important;box-shadow:5px 5px 0 ' + INK + ' !important}',
    // главная клавиша PDF — наклейка
    '.act.go,.pdf,.main{border:3px solid ' + INK + ' !important;box-shadow:4px 4px 0 ' + INK + ' !important;border-radius:14px !important}',
    // рамка банка слов — чернилами
    '.bank{border:2.5px solid ' + INK + ' !important;border-radius:10px !important}',
    // пропуск в листе — зелёный маркер с чернильной линией
    '.gap .i{border-bottom:2.5px solid ' + INK + ' !important}',
    // заголовки чуть крупнее и круглее
    '.ttl{font-family:Fredoka,Nunito,sans-serif !important;font-weight:700 !important}'
  ].join('\n');
  function roots(node, out) {
    var all = node.querySelectorAll ? node.querySelectorAll('*') : [];
    for (var i = 0; i < all.length; i++) if (all[i].shadowRoot) { out.push(all[i].shadowRoot); roots(all[i].shadowRoot, out); }
    return out;
  }
  function apply() {
    roots(document, [document]).forEach(function (r) {
      if (r.querySelector && r.querySelector('style[data-skin]')) return;
      var s = document.createElement('style'); s.setAttribute('data-skin', lvl); s.textContent = lvl === 'lite' ? LITE : CSS;
      (r === document ? document.head : r).appendChild(s);
    });
  }
  apply(); setInterval(apply, 400);
})();
