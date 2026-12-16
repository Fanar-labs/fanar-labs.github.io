/* Панель. Окно одно: в нём сразу виден лист — заголовок, задание, банк и текст с пронумерованными пропусками, и текст можно править.
   Жесты: двойной клик по слову — спрятать; выделил несколько слов — кнопка «Hide»; клик по пропуску — вернуть слово;
   печатать — править текст; перетащить или вставить текст — добавить.
   Сбоку от листа — лестница помощи (автор 23.09: «параметры кнопками вдоль превью вертикальным рядом»; ось сложности —
   «вот это я чувствую»): a b c по порядку · c a b вперемешку · c a b + с лишними · (go) начальная форма в скобках · h _ _ буквы ·
   ____ без помощи; начальные формы в банке — кнопка на рамке банка (24.09). Экспорт — кнопка со стрелкой, как в ExportGPT.
   Живёт в теневом дереве, чтобы стили страницы не мешали. Прошлые версии — variants/. */
(function (root) {
  'use strict';
  var F = root.FIB;

  /* Фактуры (автор 25.09: «фактуру дерева и льна — чуть более выраженной»). Не полоски, а шум SVG: у дерева волокно вытянуто вдоль щеки
     (редкий шум по длине, частый — поперёк), у льна — мелкое зерно и переплетение нитей. */
  function svgUrl(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  // плитка высокая (1600 px): шов повтора почти никогда не попадает на экран
  var WOOD = svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="28" height="1600"><filter id="g" x="0" y="0" width="100%" height="100%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.5 0.007" numOctaves="3" seed="11"/>' +
    '<feColorMatrix values="0 0 0 0 0.22  0 0 0 0 0.12  0 0 0 0 0.04  0 0 0 -2.8 2"/></filter>' +
    '<rect width="100%" height="100%" fill="#b07d4e"/><rect width="100%" height="100%" filter="url(#g)" opacity=".95"/></svg>');
  var LINEN = svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="n">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4"/>' +
    '<feColorMatrix values="0 0 0 0 0.36  0 0 0 0 0.29  0 0 0 0 0.19  0 0 0 0.46 -0.05"/></filter>' +
    '<rect width="100%" height="100%" fill="#efe7d6"/><rect width="100%" height="100%" filter="url(#n)"/></svg>');
  var WEAVE = 'repeating-linear-gradient(0deg,rgba(90,70,40,.05) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(90,70,40,.045) 0 1px,transparent 1px 3px)';
  var CHEEK = 'background:linear-gradient(90deg,rgba(255,236,205,.18),transparent 30%,transparent 70%,rgba(0,0,0,.22)),' + WOOD + ';' +
    'box-shadow:inset -1px 0 0 rgba(0,0,0,.28),1px 0 3px rgba(0,0,0,.18)';

  var SYS = '-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif';     // шрифт интерфейса — для стилей панели и окна листа
  var CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box}',
    '.wrap{position:fixed;top:0;right:0;width:440px;max-width:100vw;height:100vh;z-index:2147483646;display:flex;flex-direction:column;',
    'background:#fffdf8;color:#1d1c17;font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;',
    'border-left:1px solid #dcd7ca;box-shadow:-2px 0 14px rgba(0,0,0,.12)}',
    '.wrap{padding-left:14px;background:' + WEAVE + ',' + LINEN + '}',
    '.wrap:before{content:"";position:absolute;left:0;top:0;bottom:0;width:14px;z-index:8;' + CHEEK + '}',
    '.ph{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #d6cdb9;background:rgba(250,246,237,.82)}',
    // плашка «потяни край»: ручка-захват слева (там у Chrome край панели), стрелки наружу; живёт, пока панель узкая (дизайн-код: плашка, а не тост)
    '.widen{display:flex;align-items:center;gap:9px;margin:8px 12px 0;padding:7px 8px 7px 6px;border:1px solid #cfdbe4;border-radius:9px;background:#f1f6f9;' +
      'font:12px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#2c4a5c}.widen[hidden]{display:none}',
    '.widen .wdt{flex:1;min-width:0}.widen .wdx{flex:none;border:0;background:none;font-size:15px;line-height:1;color:#6d8594;cursor:pointer;padding:2px 4px}',
    '.widen .wg{flex:none;position:relative;width:26px;height:18px;border-left:2px solid #2f6b8f;animation:fibWiden 1.6s ease-in-out infinite}',
    '.widen .wg i{position:absolute;top:8px;left:3px;width:18px;height:2px;background:#2f6b8f;border-radius:1px}',
    '.widen .wg i+i{top:4px;left:3px;width:8px;height:8px;background:none;border:solid #2f6b8f;border-width:2px 0 0 2px;transform:rotate(-45deg)}',
    '@keyframes fibWiden{0%,100%{transform:translateX(3px)}50%{transform:translateX(-3px)}}',
    '.logo{width:28px;height:28px;border-radius:7px;background:#2f6b8f;color:#fff;display:grid;place-items:center;font:700 15px/1 Georgia,serif}',
    '.ph b{font-size:15px;flex:1}',
    '.x{border:0;background:none;font-size:20px;line-height:1;color:#6b675c;cursor:pointer;padding:2px 6px}',
    '.pb{position:relative;flex:1;min-height:0;overflow:auto;padding:12px 16px 16px;display:flex;flex-direction:column}',
    '.lbl[hidden]{display:none}',
    '.lbl{font-size:12.5px;letter-spacing:.4px;text-transform:uppercase;color:#5a564c;margin:14px 0 6px;display:flex;justify-content:space-between;align-items:baseline;gap:8px}',
    '.lbl:first-child{margin-top:0}',
    '.lbl a{font-size:13px;text-transform:none;letter-spacing:0;color:#2f6b8f;cursor:pointer;text-decoration:underline}',
    // окно-лист
    '.sheet{position:relative;border:1px solid #dcd7ca;border-radius:8px;background:#fff;padding:10px 12px 6px;max-height:clamp(160px,calc(100vh - 560px),560px);overflow:auto;font:15px/1.75 Helvetica,Arial,sans-serif}',
    '.sheet.over{outline:2px dashed #2f6b8f;outline-offset:-4px}',
    '.ttl{width:100%;border:0;border-bottom:1px dashed transparent;font:700 16.5px/1.3 Helvetica,Arial,sans-serif;color:#1d1c17;padding:0 0 2px;margin:0 0 2px;background:none}',
    '.ttl:hover,.ttl:focus{border-bottom-color:#dcd7ca;outline:none}',
    '.ttl[readonly]{cursor:default}.ttl[readonly]:hover{border-bottom-color:transparent}',
    '.ins{font-style:italic;color:#555;margin:0 0 8px;line-height:1.45}',
    '.bank{border:1px solid #333;border-radius:4px;padding:3px 8px;margin:0 0 10px;display:flex;flex-wrap:wrap;gap:0 14px}',
    '.bank[hidden]{display:none}',
    '.box{counter-reset:g;outline:none;min-height:110px;white-space:pre-wrap;word-wrap:break-word}',
    '.box>div{margin:0 0 8px}',
    '.gap{cursor:pointer;white-space:nowrap}',
    '.gap::before{counter-increment:g;content:"(" counter(g) ")";font:12px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#6b675c;margin-right:2px;vertical-align:1px}',
    '.gap.ex::before{content:"(0)";counter-increment:none}.gap.ex .a{background:#fff;border-bottom-style:dashed;font-style:italic}',
    // составной ответ (has … been doing): номер — у первого куска, дальше «…» — так же ответ записан в рамке и ключе
    '.gap.jn1::after{content:"…";color:#6b675c;margin-left:1px}',
    '.gap.jn2::before{content:"…";counter-increment:none;font:inherit;color:#6b675c;vertical-align:0;margin-right:1px}',
    '.gap.jn0::before{content:none;counter-increment:none}',          // плашка вплотную к плашке того же куска — без номера
    '.gap .a{color:#23501a;background:#e3f6dc;border-bottom:1.5px solid #1d1c17;padding:0 5px}',
    '.gap:hover .a{background:#c9f2bd;text-decoration:line-through}',
    '.gap.same .a{color:#b0482a;text-decoration:underline wavy #d9764f;text-underline-offset:3px}',
    '.warn{display:flex;align-items:center;gap:8px;margin-top:8px;padding:6px 6px 6px 11px;border:1px solid #e3bda8;border-radius:9px;background:#f7e6db;color:#7a3a22;',
    'font:12.5px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}.warn[hidden]{display:none}.warn .wt{flex:1;min-width:0}',
    '.warn .wb{flex:none;border:1px solid #9a4c2f;border-radius:7px;padding:5px 9px;cursor:pointer;color:#fffaf2;font:700 12px/1 -apple-system,BlinkMacSystemFont,sans-serif;',
    'background:linear-gradient(180deg,#de9373,#c46f4c 55%,#b05d3c);box-shadow:0 2px 0 #8a4127,inset 0 1px 0 rgba(255,245,235,.5)}.warn .wb:active{transform:translateY(2px);box-shadow:none}',
    '.warn .wx{flex:none;border:0;background:none;color:#a4573a;font-size:17px;line-height:1;cursor:pointer;padding:2px 4px}',
    '.tb svg{width:15px;height:15px}',
    '.gap .h{font-style:italic;color:#555;margin-left:4px}',
    '.gap .h:empty{display:none}',
    '.gap .h.ed{cursor:text;border-bottom:1px dotted #2f6b8f}',
    '.gap .h.ed:hover{background:#e8f1f7}',
    '.bed{font:inherit;font-style:italic;width:110px;padding:0 4px;border:1px solid #2f6b8f;border-radius:4px}',
    '.ph0{position:absolute;left:12px;right:12px;top:82px;color:#4d4a42;font:14.5px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;pointer-events:none}',
    '.ph0[hidden]{display:none}',
    '.how{font-size:13.5px;color:#5a564c;margin-top:6px;line-height:1.45}',
    '.hidebtn{position:absolute;z-index:3;font:600 12px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;padding:6px 10px;border-radius:6px;border:0;background:#1d1c17;color:#fff;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.25)}',
    '.hidebtn[hidden]{display:none}',
    // помощник и помощь ученику
    '.seg{display:flex;flex-wrap:wrap;gap:4px}',
    '.seg label{font-size:14px;padding:4px 10px;border:1px solid #dcd7ca;border-radius:6px;cursor:pointer;background:#fff}',
    '.seg input{display:none}',
    '.seg label.on{background:#2f6b8f;border-color:#2f6b8f;color:#fff}',
    '.extra{width:100%;font:inherit;font-size:14px;padding:4px 8px;border:1px solid #dcd7ca;border-radius:6px;margin-top:4px}',
    '.extra[hidden]{display:none}',
    '.chk{display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer;padding:3px 0}',
    '.pf{padding:12px 16px;border-top:1px solid #dcd7ca;display:flex;align-items:center;gap:10px}',
    '.count{font-size:14px;color:#5a564c;flex:1}.count b{color:#1d1c17}',
    'button.act{font:inherit;border-radius:8px;cursor:pointer;padding:9px 16px;font-weight:600;background:#2f6b8f;color:#fff;border:0}',
    'button.act:disabled{background:#dfe6ea;color:#4d5b64;cursor:default}',
    // лестница помощи вдоль листа
    '.work{display:flex;gap:10px;align-items:stretch}',
    '.work .sheet{flex:1;min-width:0}',
    '.ladder{width:56px;flex:none;display:flex;flex-direction:column;gap:6px}',
    '.lcap{font-size:12px;line-height:1.1;color:#5a564c;text-align:center}',
    '.rung{height:42px;padding:4px 2px;border:1px solid #dcd7ca;border-radius:8px;background:#fff;cursor:pointer;display:grid;place-items:center}',
    '.rung:hover{border-color:#2f6b8f}',
    '.rung i{font:12px/1.1 Helvetica,Arial,sans-serif;font-style:normal;color:#1d1c17;white-space:nowrap}',
    '.rung i.bx{border:1px solid #333;border-radius:3px;padding:2px 3px;font-size:11px}',
    '.rung i.lt{font-size:13px;letter-spacing:.5px}',
    '.rung i.ln{display:block;width:30px;height:10px;border-bottom:1.5px solid #1d1c17}',
    '.rung.on{background:#2f6b8f;border-color:#2f6b8f}.rung.on i{color:#fff}.rung.on i.bx,.rung.on i.ln{border-color:#fff}',
    // ×3 — три листа одного текста (○ □ △): значки на ступенях, стопка за листом (автор 24.09: «уровни — настройка первого уровня, и видно, что их три»)
    '.rung{position:relative}.lm{position:absolute;top:-7px;left:-7px;width:19px;height:19px;border-radius:50%;background:#1d1c17;color:#fff;',
    'display:grid;place-items:center}.lm[hidden]{display:none}',
    '.x3{height:30px;border:1px solid #dcd7ca;border-radius:8px;background:#fff;cursor:pointer;font:700 13.5px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#1d1c17;margin-top:4px}',
    '.x3:hover{border-color:#1d1c17}.x3.on{background:#1d1c17;border-color:#1d1c17;color:#fff}.x3[hidden]{display:none}',
    '.bank.empty{border-style:dashed;color:#6b675c}.bank em{font-size:13.5px}',
    // этапы и жесты (автор 24.09): клик прячет слово, ✎ — правка текста, ⤢ — страница листа в углу самого листа
    // ↶ ✎ ⌫ — столбиком в своём поле у правого края листа (проход стенда 29.09: липкие кнопки строкой закрывали слово у края прокрученного
    // листа); поле уже строки кнопок — текст теряет 34 px, а не 72–106; ↶ по-прежнему всегда под рукой (KOD 28.09)
    '.ctl{position:sticky;top:0;float:right;display:flex;flex-direction:column;gap:4px;z-index:2;margin:0 -38px 0 0}.ctl[hidden],.tb[hidden]{display:none}',
    '.tb.un svg{display:block}',
    '.tb{width:30px;height:28px;border:1px solid #dcd7ca;border-radius:6px;background:#fff;cursor:pointer;font:15px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#1d1c17;display:grid;place-items:center;padding:0}',
    '.tb:hover{border-color:#2f6b8f;color:#2f6b8f}.tb.on{background:#2f6b8f;border-color:#2f6b8f;color:#fff}',
    '.box.hiding{cursor:pointer}.box.editing{outline:2px dashed #2f6b8f;outline-offset:4px;cursor:text}',
    '::highlight(fib-hover){background-color:#c9f2bd}',
    '.how.tip{color:#1d1c17;font-weight:600;font-size:14.5px}',
    '.rung:disabled,.bform:disabled{opacity:.35;cursor:not-allowed}',
    '.lbl[hidden],.ladder[hidden],.how[hidden],.pf[hidden]{display:none}',
    '.bank .exw{text-decoration:line-through;color:#8a8579}',
    '.bank.got{background:#e3f6dc;transition:background .4s}',
    // кнопка на рамке банка: сами слова или их начальные формы — видно на месте, что она меняет
    '.bform{margin-left:auto;align-self:center;font:12px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;padding:2px 8px;border:1px solid #cfc9bb;border-radius:10px;background:#fff;color:#5a564c;cursor:pointer}',
    '.bform:hover{border-color:#2f6b8f;color:#2f6b8f}.bform.on{background:#2f6b8f;border-color:#2f6b8f;color:#fff}',
    '.ghost{position:fixed;z-index:2147483647;font:15px Helvetica,Arial,sans-serif;background:#c9f2bd;color:#1d1c17;padding:0 6px;border-radius:3px;pointer-events:none;transition:transform .55s cubic-bezier(.3,.7,.3,1),opacity .55s}',
    '.det{margin-top:10px}.det[hidden]{display:none}',
    // вид упражнения: одна строка → галерея по щелчку; варианты — фишками под ней; ★ 3 levels — три места
    '.exrow{display:flex;gap:8px;align-items:stretch}.exlbl{margin:0 0 5px 2px}',
    '.excur{flex:1;min-width:0;display:flex;align-items:center;gap:9px;padding:7px 10px;border:1px solid #8fb27d;border-radius:9px;cursor:pointer;text-align:left;font:inherit;',
    'background:linear-gradient(180deg,#f3f8ee,#d9e8cd);color:#2f4a26}',
    '.excur b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:600 13.5px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}.excur em{font-style:normal;font-size:13px;color:#5b7152}',
    '.excur .xp{flex:none}.excur b i{font-style:normal;font-weight:400;color:#4f6a45}.excur em{font-size:19px;line-height:1}',
    '.lvx{flex:none;display:flex;align-items:center;gap:3px}.lvx .st{font:700 9.5px/1 -apple-system,sans-serif;letter-spacing:.3px;color:#5b7152}',
    '.lvx .xp{font-size:9px;gap:2px}.lvx .xp .l{width:12px}.lvx .xp .ll{width:22px}.lvx .xp .bx{padding:0 2px}.excur:has(.lvx){gap:7px}.excur .lvx+em{margin-left:auto}',
    '.xp{display:inline-flex;align-items:center;gap:3px;font:11.5px/1.2 Helvetica,Arial,sans-serif;color:#1d1c17;white-space:nowrap}',
    '.xp i{font-style:normal}.xp .bx{border:1px solid #333;border-radius:2px;padding:1px 3px}.xp .l{display:inline-block;width:22px;height:9px;border-bottom:1.3px solid #222}',
    '.xp .ll{width:40px}.xp .sm{font-size:9.5px;color:#555}',
    '.gal{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:8px}.gal[hidden]{display:none}',
    '.xcard{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:4px;min-height:78px;padding:9px 3px 6px;',
    'border:1px solid #cbbfa7;border-radius:9px;background:linear-gradient(180deg,#fffdf7,#f1eadc);box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;cursor:pointer;text-align:center;font:inherit}',
    '.xcard .xp{max-width:100%;overflow:hidden;justify-content:center;font-size:10.5px}.xcard .nm{font:600 9.5px/1.15 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:.6px;text-transform:uppercase;color:#3b3a32}',
    '.xcard .fit{font:600 9.5px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#5b7152;background:rgba(255,255,255,.6);border-radius:6px;padding:2px 5px}.xcard .fit.part{color:#a4573a}',
    '.xcard .tag{position:absolute;top:4px;right:5px;font:700 8px/1 -apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:.5px;text-transform:uppercase;color:#a4573a}',
    '.xcard .bd{position:absolute;top:-7px;left:-6px;min-width:18px;height:18px;border-radius:9px;background:#1d1c17;color:#fff;font:700 9px/18px -apple-system,sans-serif;padding:0 4px}',
    '.xcard.on{background:linear-gradient(180deg,#f3f8ee,#d9e8cd);border-color:#8fb27d;transform:translateY(1px);box-shadow:0 1px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset}',
    '.xcard:disabled{opacity:.42;cursor:not-allowed}',
    '.vchips{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.vchips:empty{display:none}',
    '.vchip{border:1px solid #cbbfa7;border-radius:12px;padding:3px 9px;background:#fffdf7;cursor:pointer;font:12px/1.2 -apple-system,BlinkMacSystemFont,sans-serif;color:#3b3a32}',
    '.vchip.on{background:#d9e8cd;border-color:#8fb27d;color:#2f4a26}',
    '.bays{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}.bays[hidden]{display:none}',
    '.bay{border:1px dashed #9fb38f;border-radius:8px;padding:5px 5px;background:rgba(255,255,255,.5);cursor:pointer;text-align:center;font:600 10.5px/1.25 -apple-system,sans-serif;color:#3b3a32}',
    '.bay b{display:block;font:700 11px/1 -apple-system,sans-serif;letter-spacing:1px;color:#5b7152;margin-bottom:3px}.bay span{display:block;font-weight:400;color:#6f6a5c}',
    '.bay.act{border-style:solid;border-color:#5fbf4b;background:#eef7e8;box-shadow:0 0 0 2px rgba(95,191,75,.35)}',
    '.pult .x3.lv{font-size:12.5px}',
    '.pcap .stars{color:#5b7152;letter-spacing:1px}',
    // главный пульт под листом: модуль шалфейного цвета, как на пульте страницы
    '.pult{margin-top:10px;background:linear-gradient(180deg,#e9efe2,#dde6d4);border:1px solid #c3cfb7;border-radius:11px;padding:9px 10px 10px;box-shadow:0 1px 0 rgba(255,255,255,.7) inset,0 1px 2px rgba(60,50,30,.08)}',
    '.pult[hidden]{display:none}.pult .det{margin-top:8px}',
    '.prow{display:flex;gap:8px;align-items:stretch}',
    '.tk{flex:1;min-width:0;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:7px 4px;border:1px solid #cbbfa7;border-radius:8px;',
    'background:linear-gradient(180deg,#fffdf7,#f1eadc);box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;cursor:pointer;color:#3b3a32;font:inherit}',
    '.tk:hover{border-color:#a99a7d}.tk.on{background:linear-gradient(180deg,#f3f8ee,#d9e8cd);border-color:#8fb27d;color:#2f4a26;transform:translateY(1px);box-shadow:0 1px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset}',
    '.tk:disabled{opacity:.4;cursor:not-allowed}',
    '.tk:before{content:"";position:absolute;top:5px;left:5px;width:6px;height:6px;border-radius:50%;background:#cfc4ad}.tk.on:before{background:#46c233;box-shadow:0 0 6px 1px rgba(70,194,51,.7)}',
    '.tg{display:flex;align-items:center;justify-content:center;height:26px}.tg i{font:15px/1 Helvetica,Arial,sans-serif;font-style:normal;color:#1d1c17}',
    '.tg i.bx{border:1.5px solid #333;border-radius:3px;padding:3px 7px}',
    '.tg b{font-weight:400;color:#7d8a72}.tc{font:600 11px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#5b7152}',
    '.pult .x3{position:relative;margin:0;height:auto;width:auto;padding:0 10px 0 17px;white-space:nowrap;flex:none;border:1px solid #cbbfa7;border-radius:8px;background:linear-gradient(180deg,#fffdf7,#f1eadc);',
    'box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;color:#3b3a32;font:700 14px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}',
    '.pult .x3:before{content:"";position:absolute;top:5px;left:5px;width:6px;height:6px;border-radius:50%;background:#cfc4ad}',
    '.pult .x3.on{background:linear-gradient(180deg,#f3f8ee,#d9e8cd);border-color:#8fb27d;color:#2f4a26;transform:translateY(1px);box-shadow:0 1px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset}',
    '.pult .x3.on:before{background:#46c233;box-shadow:0 0 6px 1px rgba(70,194,51,.7)}',
    '.fends{display:flex;justify-content:space-between;margin:10px 4px 0;font:700 10px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:.8px;text-transform:uppercase;color:#7d8a72}',
    '.fad{position:relative;height:74px;margin:0 4px;touch-action:none;cursor:pointer;user-select:none}',
    '.ftr{position:absolute;left:16px;right:16px;top:20px;height:8px;border-radius:5px;background:linear-gradient(180deg,#b8ad96,#d8cfbc);box-shadow:inset 0 1px 2px rgba(0,0,0,.35)}',
    '.fdt{position:absolute;top:12px;width:1px;height:24px;background:#9d937d}',
    '.fdl{position:absolute;top:44px;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;height:20px;padding:0 2px;border-radius:5px}',
    '.fdl i{font:11px/1 Helvetica,Arial,sans-serif;font-style:normal;color:#1d1c17;white-space:nowrap}.fdl i.bx{border:1px solid #333;border-radius:3px;padding:2px 3px;font-size:10px}',
    '.fdl i.ln{display:block;width:26px;height:10px;border-bottom:1.5px solid #1d1c17}.fdl.on{background:rgba(255,255,255,.7)}',
    '.fcap{position:absolute;top:8px;width:30px;height:32px;margin-left:-15px;border-radius:5px;border:1px solid #9d8e70;cursor:grab;display:grid;place-items:center;',
    'background:linear-gradient(180deg,#fffdf6,#e9e0cc);box-shadow:0 3px 5px rgba(60,40,15,.3),0 1px 0 #fff inset;transition:left .15s}',
    '.fcap:before{content:"";position:absolute;left:4px;right:4px;top:50%;height:2px;margin-top:-1px;background:#c46f4c}',
    '.fcap .mt{position:relative;z-index:1;background:#fffdf6;border-radius:3px;padding:1px;color:#2f4a26}',
    '.fcap.act{border-color:#5fbf4b;box-shadow:0 0 0 2px rgba(95,191,75,.55),0 3px 5px rgba(60,40,15,.3)}',
    '.dl{font-size:13.5px;color:#5a564c;margin-bottom:4px}',
    '.frm{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:10px}',
    '.seg[hidden]{display:none}',
    '.seg label.dis{opacity:.45;cursor:not-allowed}',
    '.gap .hb{font-style:italic;color:#555;margin-left:4px}',
    '.gap .hb:empty{display:none}',
    '.gap .hb.ed{cursor:text;border-bottom:1px dotted #2f6b8f}',
    '.gap .hb.ed:hover{background:#e8f1f7}',
    '.gap .hb.same{color:#b0482a;text-decoration:underline wavy #d9764f;text-underline-offset:3px;border-bottom:0}',
    // экспорт: кнопка со стрелкой, меню, подсказка, большой лист слева
    '.split{display:flex}',
    '.split .go{border-radius:8px 0 0 8px}',
    '.split .more{border-radius:0 8px 8px 0;border-left:1px solid rgba(255,255,255,.4);padding:9px 12px}',
    '.eye{font:inherit;font-size:14px;border:1px solid #dcd7ca;background:#fff;border-radius:8px;padding:8px 12px;cursor:pointer;color:#1d1c17}',
    '.eye.on{background:#e8f1f7;border-color:#2f6b8f}',
    '.menu{position:absolute;right:16px;bottom:66px;width:310px;background:#fff;border:1px solid #dcd7ca;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.18);padding:6px;z-index:5}',
    '.menu[hidden]{display:none}',
    '.mi{display:block;width:100%;text-align:left;font:inherit;background:none;border:0;border-radius:8px;padding:8px 10px;cursor:pointer;color:#1d1c17}',
    '.mi:hover{background:#eef3f6}.mi b{display:block;font-size:14.5px}.mi span{font-size:13px;color:#5a564c}',
    /* просьба об оценке (1.0.5, слово автора 17.11): карточка поверх листа — лён закрывает работу, сама карточка — кремовая клавиша (KOD:
       материал); подвал с клавишей PDF и «Rate us» — над ней. После звезды (4–5★) лён уходит, остаётся строка-подсказка, щелчки — сквозь */
    '.rcard{position:absolute;inset:0;z-index:5;display:flex;justify-content:center;align-items:center;padding:12px 18px 12px 32px;background:' + WEAVE + ',' + LINEN + '}',
    '.rcard[hidden]{display:none}.rcard.thx{background:none;pointer-events:none;align-items:flex-end;padding:0 18px 78px 32px}',
    '.rcard .rbox{pointer-events:auto;position:relative;width:100%;max-width:300px;box-sizing:border-box;text-align:center;padding:20px 18px 18px;border:1px solid #cbbfa7;border-radius:14px;background:linear-gradient(180deg,#fffdf7,#f1eadc);box-shadow:0 2px 0 #c9bca3,0 10px 24px rgba(60,40,15,.12)}',
    '.rcard .rq{margin:0 0 12px;font:600 17px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#3b3a32}',
    '.rcard .rst{display:flex;justify-content:center;gap:4px}.rcard .rs5{border:0;background:none;padding:2px;cursor:pointer;color:#d8cdb6;line-height:0}',
    '.rcard .rs5 svg{width:32px;height:32px;display:block}.rcard .rs5.lit{color:#f2b631}',
    '.rcard .rx{position:absolute;top:6px;right:8px;border:0;background:none;font-size:18px;line-height:1;color:#8a8579;cursor:pointer;padding:2px 4px}',
    '.rcard .rthx{margin:2px 14px 0 0;font:14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#3b3a32;text-align:left}',
    '.rcard [hidden]{display:none}.pf{position:relative;z-index:6}',
    '.rlink{border:0;background:none;font:600 13px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#7a6a4e;cursor:pointer;padding:8px 4px;white-space:nowrap}',
    '.rlink:hover{color:#a4573a}',
    '.toast{position:absolute;left:16px;right:16px;bottom:66px;background:#1d1c17;color:#fff;border-radius:8px;padding:10px 12px;font-size:14px;line-height:1.4;z-index:6}',
    '.toast[hidden]{display:none}',
    '.toast a{color:#bff0b0;text-decoration:underline;cursor:pointer;margin-left:8px}',
    '.hb2{border:1px solid #dcd7ca;background:#fff;border-radius:8px;width:34px;height:32px;display:grid;place-items:center;cursor:pointer;color:#1d1c17;padding:0}',
    '.hb2:hover{border-color:#2f6b8f}.hb2.on{background:#dff5d6;border-color:#5fbf4b}.hb2[hidden],.lbl a[hidden]{display:none}',
    /* три входа — крупно и на виду (автор 24.09: «кнопки должны быть намного заметнее — и их три: маркер, фото, генерация»);
       на пустой панели — большие, дальше — те же кнопки в том же месте, компактно */
    '.inrow{display:flex;gap:8px;margin-top:12px}',
    '.inb{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:8px;height:40px;border:1.5px solid #dcd7ca;border-radius:10px;background:#fff;cursor:pointer;font:600 14px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#1d1c17;padding:0 8px}',
    '.inb:hover{border-color:#2f6b8f}.inb.on{background:#dff5d6;border-color:#5fbf4b;color:#1e5a14}.inb[hidden]{display:none}',
    '.inb svg{width:20px;height:20px;flex:none}',
    '.wrap.s0 .inb{flex-direction:column;height:88px;gap:8px;font-size:15px}.wrap.s0 .inb svg{width:32px;height:32px}',
    /* этапы сверху вниз (автор 24.09: «на первом этапе выбор входа был крупным — теперь ушёл наверх узкой полосой»): вход → лист → лента листов → PDF */

    '.wrap:not(.s0) .lbl{margin-top:2px}',
    '.lbl{align-items:center}.lbl .lbh{display:flex;align-items:center;gap:8px;min-width:0}.lbl .lbh .tl{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    /* лента листов над главной кнопкой (автор 24.09: «превью важно с самого начала — мини-версия на первом экране; каждое кликабельно
       и открывает окно превью на своей позиции; ×3 — видно все три, ключ уведён за стрелку вправо») */
    '.pages{position:relative;border-top:1px solid #d3d9c9;background:#e6eadf;padding:10px 12px 6px}.pages[hidden]{display:none}',
    '.pgrow{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;justify-content:safe center;padding:5px 6px 2px;scroll-padding-inline:6px}',
    '.pgrow::-webkit-scrollbar{display:none}',
    '.pcard{flex:none;scroll-snap-align:start;display:flex;flex-direction:column;align-items:center;gap:5px;border:0;background:none;padding:0;cursor:zoom-in;font:inherit;color:#5a564c}',
    '.pimg{position:relative;display:block;border-radius:2px;box-shadow:0 1px 4px rgba(0,0,0,.2);transition:transform .15s,box-shadow .15s}',
    '.pimg canvas{display:block;border-radius:2px;background:#fff}',
    '.pcard:hover .pimg{transform:translateY(-3px);box-shadow:0 7px 16px rgba(0,0,0,.24)}',
    '.zi{position:absolute;right:4px;top:4px;width:22px;height:22px;border-radius:6px;background:rgba(29,28,23,.78);color:#fff;display:grid;place-items:center;opacity:.55;transition:opacity .15s}',
    '.pcard:hover .zi,.pcard:focus-visible .zi{opacity:1}',
    '.pcard.cur .pimg,.pcard.hot .pimg{outline:2.5px solid #5fbf4b;outline-offset:2px}',
    '.pcap{display:flex;align-items:center;gap:4px;height:15px;font:600 11.5px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}.pcap i{font-style:normal;font-weight:400}',
    '.pcap em{font-style:normal;font-weight:400;color:#9a9486;margin-left:1px}',
    '.pcard.hot .pcap,.pcard.cur .pcap{color:#1e5a14}',
    '.pgarr{position:absolute;top:50%;margin-top:-26px;width:26px;height:44px;border:0;border-radius:8px;background:rgba(255,255,255,.92);box-shadow:0 1px 5px rgba(0,0,0,.2);',
    'font:400 24px/1 -apple-system,BlinkMacSystemFont,sans-serif;color:#1d1c17;cursor:pointer;z-index:2}.pgarr[hidden]{display:none}.pgarr.l{left:4px}.pgarr.r{right:4px}',
    // первый раз — рука на ленте: «вот твой лист, его можно открыть крупно»
    '.pcard.hint .pimg:after{content:"";position:absolute;inset:-6px;border:2.5px solid #5fbf4b;border-radius:6px;animation:fibring 1.4s ease-out infinite}',
    '.pcard .hand{position:absolute;left:50%;top:44%;width:30px;height:30px;animation:fibtap 1.4s ease-in-out infinite;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}',
    // пустой лист: картинка жеста вместо текста (автор 24.09: «где можно без чтения — делать без чтения»)
    '.wrap.s0 .sheet{max-height:none}',
    // первый раз — за руку (автор 24.09: «при первом использовании прям взять за руку и заставить сделать действие»):
    // кольцо и рука «нажимают» на слово в листе, остальное приглушено; после первого пропуска — один раз вспыхивает PDF
    '.coach{position:absolute;z-index:3;pointer-events:none}.coach[hidden]{display:none}',
    '.coach .ring{position:absolute;border:2.5px solid #5fbf4b;border-radius:8px;animation:fibring 1.4s ease-out infinite}',
    '@keyframes fibring{0%{transform:scale(.92);opacity:1}100%{transform:scale(1.4);opacity:0}}',
    '.coach .hand{position:absolute;width:30px;height:30px;animation:fibtap 1.4s ease-in-out infinite;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}',
    '@keyframes fibtap{0%,100%{transform:translate(5px,6px)}40%,60%{transform:translate(0,0)}50%{transform:translate(0,0) scale(.88)}}',
    '.wrap.coaching .pult,.wrap.coaching .inrow,.wrap.coaching .lbl,.wrap.coaching .ctl{opacity:.28;transition:opacity .3s}',
    '.act.pulse{animation:fibpulse 1.1s ease-in-out 4}',
    '@keyframes fibpulse{0%,100%{box-shadow:0 0 0 0 rgba(95,191,75,.8)}50%{box-shadow:0 0 0 12px rgba(95,191,75,0)}}',
    // на домашнем экране .ph0 — не подсказка поверх текста, а сами входы: клики должны доходить (автор 26.09: «кнопки не работают, whole page не работает»)
    '.wrap.s0 .ph0{position:static;margin:6px 0 10px;pointer-events:auto}.wrap.s0 .ttl,.wrap.s0 .ctl{display:none}.wrap.s0 .box{min-height:0;height:0;overflow:hidden}',
    // «нет текста — найти по теме» (1.0.2, 02.10; issledovaniya/poisk-2026-10-02): поле и кремовая клавиша Find — терракота у главного действия,
    // это маркер; под полем — что открыто во вкладке; «Not this one?» — второй уровень: сайты клавишами со светодиодом и таблица статей
    '.find{width:100%;max-width:330px;margin:12px auto 0;padding-top:10px;border-top:1px dashed #d6cdb9;display:flex;flex-direction:column;gap:6px;text-align:left;box-sizing:border-box}',
    '.find .fl2,.find .fno,.find .fln{align-self:flex-start;padding:2px 0;border:0;background:none;cursor:pointer;font:500 12.5px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#5a564c;text-align:left}',
    '.find .fl2:hover,.find .fno:hover,.find .fln:hover{color:#2f6b8f;text-decoration:underline}.find .fl2 b,.find .fno b{display:inline-block;margin-left:2px;transition:transform .15s}',
    '.find .fl2[aria-expanded=true] b,.find .fno[aria-expanded=true] b{transform:rotate(90deg)}',
    '.find .fbody{display:flex;flex-direction:column;gap:7px}.find .fbody[hidden],.fres[hidden],.fne[hidden]{display:none}',
    '.find{padding-top:8px}',
    '.fq{display:flex;gap:6px}',
    // ширина клавиши — под «Finding…» (поле не дёргается); подсказка поля чуть мельче — целиком влезает в панель 400 px
    '.ftopic{flex:1;min-width:0;box-sizing:border-box;padding:7px 8px;border:1px solid #cbbfa7;border-radius:8px;background:#fffdf7;font:13.5px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#1d1c17}',
    '.ftopic:focus{outline:2px solid #8fb27d;outline-offset:0}.ftopic::placeholder{font-size:12.5px}',
    '.fgo{flex:none;width:72px;padding:0;border:1px solid #cbbfa7;border-radius:8px;background:linear-gradient(180deg,#fffdf7,#f1eadc);box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;',
    'cursor:pointer;font:600 13px/1 ' + SYS + ';color:#3b3a32}.fgo:hover{border-color:#a99a7d}',
    '.fgo:active,.fgo.wait{transform:translateY(2px);box-shadow:0 0 0 #c9bca3}.fgo.wait{color:#8a8579;cursor:default}',
    // строка результата: заголовок и сайт · слов; справа — «Not this one?»; у News in Levels — ползунок уровня (линия легче → труднее)
    '.fres{display:flex;flex-direction:column;gap:5px}',
    '.fhit{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:10px;row-gap:2px;align-items:baseline}',
    '.fhit .ftt{min-width:0;font:600 13.5px/1.3 ' + SYS + ';color:#1d1c17;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.fhit .fno{grid-column:2;grid-row:1;white-space:nowrap}.fhit .fmeta{grid-column:1/-1;font:11.5px/1.3 ' + SYS + ';color:#8a8579}',
    '.fmsg{margin:0;font:12.5px/1.4 ' + SYS + ';color:#3b3a32}.fmsg.fdim{color:#8a8579}.flinks{display:flex;flex-wrap:wrap;gap:2px 16px}',
    '.flv{display:flex;align-items:flex-end;gap:10px;margin-top:1px}.flv .fll{padding-bottom:12px;font:600 11px/1 ' + SYS + ';color:#6f6a5c}',
    '.flsl{--n:3;--i:1;width:132px;-webkit-user-select:none;user-select:none}.flp{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr))}',
    '.flp button{border:0;background:none;padding:0 0 2px;cursor:pointer;font:600 11.5px/1 ' + SYS + ';color:#8a8579}.flp button:hover{color:#3b3a32}.flp button.on{color:#2f4a26}',
    '.flr{position:relative;height:21px;margin:0 calc(50% / var(--n));cursor:pointer;touch-action:none}',
    '.flr:before{content:"";position:absolute;left:-5px;right:-5px;top:5px;height:6px;border-radius:3px;background:linear-gradient(180deg,#cdbfa4,#e4dbc9);box-shadow:0 1px 2px rgba(60,40,15,.4) inset,0 1px 0 #fff}',
    '.fld{position:absolute;top:16px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:#cfc4ad;box-shadow:0 0 0 1px rgba(0,0,0,.08) inset}.fld.on{background:#46c233;box-shadow:0 0 5px 1px rgba(70,194,51,.7)}',
    '.flk{position:absolute;top:0;left:calc(var(--i) * 100% / (var(--n) - 1));width:24px;height:15px;margin-left:-12px;box-sizing:border-box;border:1px solid #b5a88d;border-radius:4px;',
    'background:repeating-linear-gradient(90deg,rgba(60,40,15,.16) 0 1px,transparent 1px 3px) 4px 3px/5px 7px no-repeat,repeating-linear-gradient(90deg,rgba(60,40,15,.16) 0 1px,transparent 1px 3px) 15px 3px/5px 7px no-repeat,linear-gradient(180deg,#fffdf7,#f1eadc);',
    'box-shadow:0 2px 0 #c9bca3,0 3px 6px rgba(60,40,15,.25),0 1px 0 #fff inset;transition:left .22s cubic-bezier(.3,1.45,.55,1)}',
    '.flk:after{content:"";position:absolute;left:50%;top:2px;bottom:2px;width:2px;margin-left:-1px;border-radius:1px;background:#5b7152}',
    '.flw{height:4px;margin:0 calc(50% / var(--n));background:#cdbfa4;clip-path:polygon(0 100%,100% 0,100% 100%)}',
    // второй уровень: сайты (выбор из нескольких — клавиши со светодиодом), статьи — строки таблицы: светодиод · буква сайта · заголовок · слов · уровень
    '.fne{display:flex;flex-direction:column;gap:5px;padding-top:7px;border-top:1px dashed #d6cdb9}',
    '.fsks{display:flex;gap:5px;margin-bottom:2px}',
    '.fsk{position:relative;flex:1 1 auto;min-width:0;padding:6px 7px 6px 18px;border:1px solid #cbbfa7;border-radius:8px;background:linear-gradient(180deg,#fffdf7,#f1eadc);box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;',
    'cursor:pointer;font:600 11.5px/1.1 ' + SYS + ';color:#3b3a32;white-space:nowrap}.fsk:hover{border-color:#a99a7d}',
    '.fsk:before,.frow:before{content:"";position:absolute;left:7px;top:50%;width:6px;height:6px;margin-top:-3px;border-radius:50%;background:#cfc4ad}',
    '.fsk.on,.frow.on{background:linear-gradient(180deg,#f3f8ee,#d9e8cd);border-color:#8fb27d;color:#2f4a26;transform:translateY(1px);box-shadow:0 1px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset}',
    '.fsk.on:before,.frow.on:before{background:#46c233;box-shadow:0 0 6px 1px rgba(70,194,51,.7)}',
    '.fth,.frow{display:grid;grid-template-columns:18px minmax(0,1fr) 36px 26px;align-items:center;column-gap:7px}',
    '.fth{padding:0 9px 0 21px;font:600 8.5px/1 ' + SYS + ';letter-spacing:.6px;text-transform:uppercase;color:#a29b8b}.fth span{text-align:right}',
    '.frow{position:relative;width:100%;box-sizing:border-box;padding:4px 9px 4px 21px;border:1px solid #ddd3bf;border-radius:7px;background:linear-gradient(180deg,#fffdf7,#f6f0e4);',
    'box-shadow:0 1px 0 #d9ceb6;cursor:pointer;text-align:left;font:12.5px/1.25 ' + SYS + ';color:#2b2a24}.frow:hover{border-color:#a99a7d}',
    // значок сайта — две буквы (полка find v2, 03.10): Википедии — белый с засечками, как их знак; новости — тёмный; путеводитель — зелёный
    '.fsl{display:grid;place-items:center;min-width:20px;height:18px;padding:0 2px;box-sizing:border-box;border-radius:4px;font:700 9.5px/1 Georgia,"Times New Roman",serif;letter-spacing:-.02em}',
    '.fsl.wiki,.fsl.enwiki,.fsl.wikijunior{background:#fff;border:1px solid #cbbfa7;color:#1d1c17}',
    '.fsl.nil,.fsl.wikinews,.fsl.gv{background:#4a463c;color:#fff;font-family:' + SYS + '}.fsl.wikivoyage{background:#3f6b4a;color:#fff;font-family:' + SYS + '}',
    '.fti{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fwd,.flvn{text-align:right;font:11.5px/1 ' + SYS + ';color:#6f6a5c;font-variant-numeric:tabular-nums}',
    '.ph0{text-align:center}.ph0 svg.demo{width:100%;max-width:330px;height:auto;display:block;margin:6px auto 4px}',
    '.ph0 svg.demo.mdemo{max-width:300px;margin:8px auto 6px}',
    // страница, куда Chrome расширения не пускает (Chrome Web Store, просмотр PDF, служебные): маркера нет — «скопируйте и вставьте сюда»
    '.mdemo .t-cp{display:none}.wrap.paste .mdemo .t-hl{display:none}.wrap.paste .mdemo .t-cp{display:inline}',
    // треугольник дышит в такт жесту: светлеет и темнеет, не отрываясь от окошка
    '.mdemo .tri{animation:fibtri 2.8s ease-in-out infinite}@keyframes fibtri{0%,100%{fill-opacity:.55}50%{fill-opacity:1}}',
    /* жест как на самом деле (автор 27.09: «обе строчки слева направо — а на деле сначала первая закрашивается полностью, потом вторая до того
       места, куда дотянул»): маркер ведёт по первой строке до конца, переходит на вторую и ведёт до конца абзаца; лист получает пропуск */
    // проверка 27.09 (2 агента): маркер не возвращается к началу строки — так тянет мышь: первая строка закрашена до руки, рука ушла на вторую —
    // первая сразу целиком, вторая — до руки. Прозрачность — fill-opacity: у прямоугольников свой opacity .55
    '.demo .hl{transform-box:fill-box;transform-origin:left center;animation:fibpaintA 2.8s linear infinite}.demo .hl.hb{animation-name:fibpaintB}',
    '.demo .mkr{animation:fibmove 2.8s linear infinite}',
    '@keyframes fibpaintA{0%,10%{transform:scaleX(0);fill-opacity:1}30%{transform:scaleX(.407)}33%,92%{transform:scaleX(1);fill-opacity:1}100%{transform:scaleX(1);fill-opacity:0}}',
    '@keyframes fibpaintB{0%,31%{transform:scaleX(0);fill-opacity:1}33%{transform:scaleX(.5)}60%,92%{transform:scaleX(1);fill-opacity:1}100%{transform:scaleX(1);fill-opacity:0}}',
    '@keyframes fibmove{0%{transform:translate(2px,-22px);opacity:0}6%,10%{transform:translate(2px,-22px);opacity:1}30%{transform:translate(50px,-22px)}' +
      '33%{transform:translate(50px,-1px)}60%,92%{transform:translate(98px,-1px);opacity:1}100%{transform:translate(98px,-1px);opacity:0}}',
    // просьба системы «меньше движения» — готовый кадр: обе строки закрашены, пропуск на листе
    '@media (prefers-reduced-motion:reduce){.demo .hl,.demo .gp,.mdemo .tri,.widen .wg{animation:none}.demo .mkr{animation:none;transform:translate(98px,-1px)}}',
    // фото: рамка камеры наводится на учебник, вспышка, на листе проявляются строки, последним — пропуск (тот же такт 2,8 с, что у маркера)
    '.pdemo .vf{transform-origin:79px 59px;animation:fibvf 2.8s ease-out infinite}',
    '@keyframes fibvf{0%,6%{opacity:0;transform:scale(1.22)}26%,90%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1)}}',
    '.pdemo .fl{opacity:0;animation:fibfl 2.8s linear infinite}',
    '@keyframes fibfl{0%,30%{opacity:0}36%{opacity:.92}50%,100%{opacity:0}}',
    '.pdemo .ln{transform-box:fill-box;transform-origin:left center;animation:fibln 2.8s ease-out infinite}',
    '@keyframes fibln{0%,42%{transform:scaleX(0)}58%,100%{transform:scaleX(1)}}',
    '.pdemo .ln.d1{animation-name:fibln1}.pdemo .ln.d2{animation-name:fibln2}.pdemo .ln.d3{animation-name:fibln3}',
    '@keyframes fibln1{0%,46%{transform:scaleX(0)}62%,100%{transform:scaleX(1)}}',
    '@keyframes fibln2{0%,50%{transform:scaleX(0)}66%,100%{transform:scaleX(1)}}',
    '@keyframes fibln3{0%,54%{transform:scaleX(0)}70%,100%{transform:scaleX(1)}}',
    '.pdemo .gp{animation:fibgap2 2.8s ease-in-out infinite}',
    '@keyframes fibgap2{0%,72%{opacity:0}84%,100%{opacity:1}}',
    '.alt{display:flex;justify-content:center;gap:14px;align-items:center;margin-top:2px;font-size:13px;color:#5a564c}',
    '.kc{display:inline-block;border:1px solid #cfc9bb;border-bottom-width:2px;border-radius:5px;padding:1px 6px;font:600 12px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#1d1c17;background:#fff}',
    // блоки способов: в пустом листе или карточкой над селектором
    '.mblocks[hidden],.modes[hidden]{display:none}',
    '.mrow{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 8px}',
    '.mb{display:flex;flex-direction:column;align-items:center;gap:10px;font:14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#1d1c17}',
    '.modes{margin-top:12px;border:1px solid #dcd7ca;border-radius:10px;background:#fff;padding:14px}',
    // закладка Generate — форма по дизайн-коду (стенд stend/generator.html, «A+» и вид текста — слово автора 26.09, DECISIONS ночь-16)
    '.m-gen{align-items:stretch;text-align:left}',

    '.gz{display:flex;flex-direction:column;gap:13px;text-align:left;width:100%;padding:2px 0 4px}',
    '.gz-l{display:block;font:700 10.5px/1.2 ' + SYS + ';letter-spacing:.6px;text-transform:uppercase;color:#6f6a5c;margin:0 0 5px}',
    '.gz-l i{font-style:normal;font-weight:500;text-transform:none;letter-spacing:0;color:#8a8579}',
    '.gz-ac{position:relative}',
    '.gz-in,.gz-tp{width:100%;box-sizing:border-box;font:15px/1.3 ' + SYS + ';padding:9px 11px;border:1px solid #cbbfa7;border-radius:9px;color:#1d1c17;',
    'background:linear-gradient(180deg,#f3efe4,#fbf9f3);box-shadow:inset 0 1px 3px rgba(60,40,15,.18);outline:none}',
    '.gz-tp{font-size:13.5px;padding:7px 10px}',
    '.gz-in:focus,.gz-tp:focus{border-color:#8fb27d;box-shadow:inset 0 1px 3px rgba(60,40,15,.14),0 0 0 3px rgba(95,191,75,.18)}',
    // подсказки: выпадают под полем, стрелками и Enter — как в поиске
    '.gz-list{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:20;background:#fff;border:1px solid #cbbfa7;border-radius:10px;',
    'box-shadow:0 10px 24px rgba(60,40,15,.2);padding:4px;max-height:300px;overflow:auto}',
    '.gz-list[hidden]{display:none}',
    '.gz-hd{font:700 10px/1 ' + SYS + ';letter-spacing:.5px;text-transform:uppercase;color:#8a8579;padding:7px 8px 4px}',
    '.gz-it{display:block;width:100%;box-sizing:border-box;text-align:left;border:0;background:none;padding:6px 8px 7px;border-radius:7px;cursor:pointer;font:inherit}',
    '.gz-it.on,.gz-it:hover{background:#eef5e8}',
    '.gz-it .t{display:flex;align-items:baseline;gap:6px;font:600 13.5px/1.3 ' + SYS + ';color:#1d1c17}',
    '.gz-it .t .nm{flex:1;min-width:0}',
    '.gz-it mark{background:none;color:#2f6b3a;box-shadow:inset 0 -2px 0 #9fd08f}',
    '.gz-it .lv{flex:none;font:600 10px/1 ' + SYS + ';color:#6f6a5c;border:1px solid #d6cdb9;border-radius:6px;padding:2px 5px}',
    '.gz-it .lv.up{color:#a4573a;border-color:#e3bda8;background:#f7e6db}',        // выше уровня класса — тёплая метка
    '.gz-it .g{font:12px/1.35 ' + SYS + ';color:#6f6a5c;margin-top:2px}',
    '.gz-own{font:12.5px/1.35 ' + SYS + ';color:#6f6a5c;padding:7px 8px}',
    // карточка выбранного фокуса: как это будет на листе — учитель видит, что вписал то, что нужно
    '.gz-card{margin-top:7px;padding:8px 10px 9px;border:1px dashed #b9c6ad;border-radius:9px;background:#f7faf3;font:12.5px/1.45 ' + SYS + ';color:#3b3a32}',
    '.gz-card[hidden]{display:none}',
    '.gz-card .ex{font:14.5px/1.7 Helvetica,Arial,sans-serif;color:#1d1c17}',
    '.gz-card .ln{display:inline-block;min-width:58px;border-bottom:1.5px solid #1d1c17;margin:0 3px;vertical-align:-2px}',
    '.gz-card .num{font-size:11px;color:#6b675c;margin-right:1px;vertical-align:1px}',
    '.gz-card .br{font-style:italic;color:#555;margin-left:2px}',
    '.gz-card .meta{display:flex;flex-wrap:wrap;gap:3px 12px;margin-top:5px;color:#5a564c}',
    '.gz-card .meta b{color:#2f4a26;font-weight:600}',
    '.gz-card .warn{margin-top:5px;color:#a4573a}',
    // клавиши со светодиодом — семья клавиш пульта
    '.gz-keys{display:flex;gap:5px}.gz-keys[hidden]{display:none}',
    '.gk{flex:1;min-width:0;position:relative;display:flex;align-items:center;justify-content:center;gap:4px;padding:8px 3px 7px;',
    'border:1px solid #cbbfa7;border-radius:8px;background:linear-gradient(180deg,#fffdf7,#f1eadc);box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;cursor:pointer;',
    'font:700 12.5px/1.1 ' + SYS + ';color:#3b3a32;text-align:center;transition:transform .08s,box-shadow .08s,background .15s}',
    '.gk:hover{border-color:#a99a7d}.gk:active{transform:translateY(2px);box-shadow:0 0 0 #c9bca3}',
    '.gk.on{background:linear-gradient(180deg,#f3f8ee,#d9e8cd);border-color:#8fb27d;color:#2f4a26;transform:translateY(1px);box-shadow:0 1px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset}',
    '.gk .led{position:absolute;top:4px;left:4px;width:5px;height:5px;border-radius:50%;background:#cfc4ad;box-shadow:0 0 0 1px rgba(0,0,0,.08) inset}',
    '.gk.on .led{background:#46c233;box-shadow:0 0 6px 1px rgba(70,194,51,.7)}',
    '.gk.pic{flex-direction:column;gap:3px;padding:8px 2px 5px;font:600 10.5px/1.1 ' + SYS + '}',
    '.gk.pic svg{width:24px;height:20px;color:#3d3a33}',
    '.gk.fit .led{background:#e2b7a0}',
    '.gk:disabled{opacity:.38;cursor:not-allowed}.gk:disabled:hover{border-color:#cbbfa7}',                                   // уровень ниже обычного для фокуса — лампа тёплая
    // ползунок с фиксаторами: короче → длиннее (та же деталь, что ползунок вариантов в окне листа)
    '.gs{--n:3;--i:1;-webkit-user-select:none;user-select:none}',
    '.gs-marks{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr))}',
    '.gs-pos{display:flex;flex-direction:column;align-items:center;gap:1px;border:0;background:none;cursor:pointer;color:#6f6a5c;font:600 11px/1.2 ' + SYS + ';padding:0 0 2px}',
    '.gs-pos svg{width:40px;height:18px}.gs-pos.on{color:#1f3419}',
    '.gs-rail{position:relative;height:25px;margin:1px calc(50% / var(--n)) 0;cursor:pointer;touch-action:none}',
    '.gs-rail:before{content:"";position:absolute;left:-5px;right:-5px;top:6px;height:6px;border-radius:3px;background:linear-gradient(180deg,#cdbfa4,#e4dbc9);box-shadow:0 1px 2px rgba(60,40,15,.4) inset,0 1px 0 #fff}',
    '.gs-det{position:absolute;top:19px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:#cfc4ad;box-shadow:0 0 0 1px rgba(0,0,0,.08) inset}',
    '.gs-det.on{background:#46c233;box-shadow:0 0 5px 1px rgba(70,194,51,.7)}',
    '.gs-knob{position:absolute;top:1px;left:calc(var(--i) * 100% / (var(--n) - 1));width:26px;height:16px;margin-left:-13px;box-sizing:border-box;border:1px solid #b5a88d;border-radius:4px;cursor:grab;',
    'background:repeating-linear-gradient(90deg,rgba(60,40,15,.16) 0 1px,transparent 1px 3px) 4px 4px/5px 8px no-repeat,repeating-linear-gradient(90deg,rgba(60,40,15,.16) 0 1px,transparent 1px 3px) 16px 4px/5px 8px no-repeat,linear-gradient(180deg,#fffdf7,#f1eadc);',
    'box-shadow:0 2px 0 #c9bca3,0 3px 6px rgba(60,40,15,.25),0 1px 0 #fff inset;transition:left .22s cubic-bezier(.3,1.45,.55,1)}',
    '.gs-knob:after{content:"";position:absolute;left:50%;top:2px;bottom:2px;width:2px;margin-left:-1px;border-radius:1px;background:#5b7152}',
    '.gs.drag .gs-knob{cursor:grabbing;transition:none}',
    '.gs-ramp{height:4px;margin:1px calc(50% / var(--n)) 0;background:#cdbfa4;clip-path:polygon(0 100%,100% 0,100% 100%)}',
    '.gz-ro{margin-top:5px;text-align:center;font:12.5px/1.3 ' + SYS + ';color:#5a564c}.gz-ro b{color:#1d1c17}',
    // макет 2 (27.09): класс строкой наверху — клавиша с фиксацией и тихая рамка; тема прижата к виду текста; длина — узкая строка
    '.gz-for{display:flex;align-items:center;gap:8px}.gz-for .gz-l{margin:0;flex:none}',
    '.gz .gz-clsk{flex:none;padding:6px 12px 6px 16px;font-size:12.5px;gap:6px}',
    '.gz-clsk .car{font-size:9px;color:#8a8579;transition:transform .15s}.gz-clsk.on .car{transform:rotate(180deg)}',
    '.gz-cls{margin-top:-6px;padding:9px 10px 10px;border:1px solid #e6dece;border-radius:11px;background:#faf7f0}.gz-cls[hidden]{display:none}',
    '.gz-cls>div{display:flex;align-items:center;gap:8px}.gz-cls>div+div{margin-top:6px}',
    '.gz-cls .gz-l,.gz-len>.gz-l{flex:none;width:42px;margin:0;font-size:10px;color:#8a8579}',
    '.gz-cls .gz-keys{flex:1;gap:4px}',
    '.gz-cls .gk{padding:5px 2px 4px;font-size:11.5px;border-radius:7px;box-shadow:0 1.5px 0 #c9bca3,0 1px 0 #fff inset}',
    '.gz-cls .gk.on{box-shadow:0 1px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset}.gz-cls .gk .led{top:3px;left:3px;width:4px;height:4px}',
    '.gz-tpb{margin-top:-6px}',
    '.gz-len{display:grid;grid-template-columns:42px minmax(0,1fr);align-items:center;column-gap:8px;padding:0 10px}',
    '.gz-len .gs-pos{font-size:10px;padding:0}.gz-len .gs-rail{height:21px}.gz-len .gs-det{top:17px}',
    '.gz-len .gz-ro{grid-column:2;margin-top:0;font-size:11px;color:#8a8579}',
    '.gz-rc{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.gz-rc[hidden]{display:none}',
    '.gz-rc button{border:1px solid #cbbfa7;border-radius:12px;padding:3px 9px;background:#fffdf7;cursor:pointer;font:12px/1.2 ' + SYS + ';color:#3b3a32}',
    '.gz-rc button:hover{border-color:#8fb27d;background:#f3f8ee}',
    '.gz-sub{font:12px/1.35 ' + SYS + ';color:#8a8579;margin-top:4px}',
    '.gz .act.gz-go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;max-width:none;margin-top:2px}',
    '.gz-st{margin:0;font:13px/1.4 ' + SYS + ';color:#a4573a;min-height:0}.gz-st:empty{display:none}',
    '.mb .act,.mb .eye{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;max-width:300px}.mb .act svg,.mb .eye svg{width:20px;height:20px}',
    '.m-gen .act{max-width:none}.find[hidden]{display:none}',
    '.wake,.wake2{display:flex;align-items:center;gap:9px;margin:4px 0 0;padding:8px 10px;border:1px solid #cfdbe4;border-radius:9px;background:#f1f6f9;text-align:left;font:12.5px/1.35 ' + SYS + ';color:#2c4a5c}',
    '.wake[hidden],.wake2[hidden]{display:none}.wake .logo{flex:none;width:22px;height:22px;border-radius:6px;font-size:12px}.wake .logo2,.wake2 .logo2{flex:none;display:block}',
    '.wake2{margin:0 0 10px}.wrap .wake2{order:-2}',                   // над закладками: закладка и лист — одна папка, между ними ничего
    '.wrap.pleft .widen .wg{scale:-1 1}',
    // панель слева — фигура зеркально (треугольник смотрит вправо, на страницу), надпись и строки внутри окошка остаются прямыми
    '.wrap.pleft svg.mdemo{transform:scaleX(-1)}.wrap.pleft .mdemo text,.wrap.pleft .mdemo .pg{transform:scaleX(-1);transform-box:fill-box;transform-origin:center}',
    // пока лист пуст, плашка «потяни край» молчит: «удобнее читать и править» — до текста не о чем, и её стрелка спорила бы со стрелкой подписи
    '.wrap.s0 .widen{display:none}',
    '.lnk{display:inline-flex;align-items:center;gap:6px;border:0;background:none;color:#2f6b8f;font:600 13.5px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;cursor:pointer;padding:4px 6px;border-radius:6px}',
    '.lnk:hover{background:#eef3f6}.lnk svg{width:16px;height:16px}.lnk[hidden]{display:none}',
    '.drop{color:#8a8579;margin-top:2px}.drop svg{width:120px;height:auto}',
    '.pst{margin:0;font-size:13.5px;color:#5a564c}',
    '.pop{position:absolute;top:58px;right:12px;width:320px;z-index:6;background:#fff;border:1px solid #dcd7ca;border-radius:12px;box-shadow:0 8px 26px rgba(0,0,0,.18);padding:14px;display:flex;flex-direction:column;gap:8px}',
    '.pop[hidden]{display:none}.pop b{font-size:15px}.pop p{margin:0;font-size:14px;line-height:1.45;color:#3d3a33}',
    '.pop .psm{font-size:13px;color:#5a564c}.phone[hidden]{display:none}.phone{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}',
    '.qrc canvas{width:180px;height:180px;image-rendering:pixelated}.pst{font-weight:600}',
    '.busy{position:absolute;inset:0;background:rgba(255,255,255,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font:15px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#1d1c17;z-index:2}',
    '.busy[hidden]{display:none}',
    '.busy i{width:28px;height:28px;border:3px solid #dcd7ca;border-top-color:#2f6b8f;border-radius:50%;animation:fibspin 1s linear infinite}',
    '@keyframes fibspin{to{transform:rotate(360deg)}}',
    '.ph0 a{color:#2f6b8f;text-decoration:underline;cursor:pointer;pointer-events:auto}',
    '.box>div.new{background:#e3f6dc;transition:background 1.2s}',
    '.modal{position:absolute;inset:0;z-index:7;background:rgba(29,28,23,.45);display:grid;place-items:center;padding:20px}',
    '.mbox{background:#fff;border-radius:12px;padding:18px;box-shadow:0 8px 30px rgba(0,0,0,.25);font-size:15px;line-height:1.5}',
    '.mbox p{margin:0 0 14px}.mbtns{display:flex;gap:10px}',
    '.wrap.side{position:fixed;inset:0;width:100%;max-width:none;height:100%;border-left:0;box-shadow:none}',
    '.ov{position:fixed;inset:0;z-index:2147483647;background:rgba(30,28,22,.6);display:flex;flex-direction:column}',
    '.ovbar{display:flex;gap:10px;justify-content:center;padding:10px;background:#1d1c17}',
    '.ovbar button{font:600 14px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;padding:9px 16px;border-radius:8px;border:0;cursor:pointer}',
    '.ovbar .pri{background:#2f6b8f;color:#fff}.ovbar .sec{background:#fff;color:#1d1c17}',
    '.ov iframe{flex:1;width:100%;border:0;background:#eceae4}',
    /* Аналоговые клавиши (слово автора 26.09: «хочу кнопки более аналоговыми»; выбран вариант A — терракота). Одна семья с клавишами пульта листа:
       кремовая клавиша с ходом вниз, светодиод, шалфей — «включено». Главная — крупная терракотовая клавиша (акцент палитры, как стрелка крутилок)
       со светодиодом «готово к печати»: гаснет, пока прятать нечего. Стенд выбора — stend/knopki.html. */
    '.wrap .inb{position:relative;background:linear-gradient(180deg,#fffdf7,#f1eadc);border:1px solid #cbbfa7;box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;color:#3b3a32;transition:transform .07s,box-shadow .07s,background .15s}',
    '.wrap .inb:hover{border-color:#a99a7d}.wrap .inb:active{transform:translateY(2px);box-shadow:0 0 0 #c9bca3}',
    '.wrap .inb.on{background:linear-gradient(180deg,#f3f8ee,#d9e8cd);border-color:#8fb27d;color:#2f4a26;transform:translateY(1px);box-shadow:0 1px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset}',
    '.wrap .inb:before{content:"";position:absolute;top:5px;left:5px;width:6px;height:6px;border-radius:50%;background:#cfc4ad;box-shadow:0 0 0 1px rgba(0,0,0,.08) inset}',
    '.wrap .inb.on:before{background:#46c233;box-shadow:0 0 6px 1px rgba(70,194,51,.7)}',
    /* входы — закладки папки над листом, как в окне листа (автор 26.09: «как вырезы в каталогах, как в превью»): открытая — белая, как лист,
       и заходит в него; закрытые — темнее, ниже и за листом. У каждой закладки свой лист (WS в mountPanel) */
    '.wrap .resume{order:-4}.wrap .lbl{order:-3}',
    '.wrap .inrow{order:-2;display:flex;gap:4px;align-items:flex-end;margin:0 0 -1px;position:relative;z-index:2}',
    '.wrap .inrow .inb{flex:1;z-index:0;height:34px;margin:6px 0 0;padding:0 6px;border:1px solid #cbbfa7;border-bottom:0;border-radius:11px 11px 0 0;',
    'color:#6f6a5c;font-size:13px;background:linear-gradient(180deg,#ece5d6,#e0d7c3);box-shadow:inset 0 -5px 6px -4px rgba(60,40,15,.22);transform:none;',
    'transition:background .15s,height .12s,margin .12s}',
    '.wrap .inrow .inb svg{width:16px;height:16px}',
    '.wrap .inrow .inb:hover{color:#3b3a32;border-color:#cbbfa7}.wrap .inrow .inb:active{transform:none;box-shadow:inset 0 -5px 6px -4px rgba(60,40,15,.22)}',
    '.wrap .inrow .inb:before{display:none}',                          // выбор виден по слиянию с листом — светодиод не нужен
    '.wrap .inrow .inb.on{z-index:3;height:40px;margin-top:0;background:#fff;color:#1e5a14;border-color:#cbbfa7;box-shadow:0 -1px 3px rgba(60,40,15,.08)}',
    '.wrap.s0 .inrow .inb{flex-direction:column;height:70px;gap:6px;font-size:14px}.wrap.s0 .inrow .inb svg{width:28px;height:28px}',
    '.wrap.s0 .inrow .inb.on{height:78px}',
    // круглая клавиша на углу закладки, наполовину над её кромкой: подпись закладки по центру — клавиша её не задевает и в узкой панели (320 px)
    '.mkoff{position:absolute;z-index:4;top:-6px;left:calc((100% - 8px) / 3 - 14px);width:20px;height:20px;padding:0;border-radius:50%;cursor:pointer;' +
      'background:linear-gradient(180deg,#fffdf7,#f1eadc);border:1px solid #cbbfa7;box-shadow:0 2px 0 #c9bca3;display:flex;align-items:center;justify-content:center}',
    '.mkoff:active{transform:translateY(2px);box-shadow:none}.mkoff[hidden]{display:none}',
    '.mkoff i{width:7px;height:7px;border-radius:50%;background:#cfc4ad;box-shadow:0 0 0 1px rgba(0,0,0,.08) inset}',
    '.mkoff.on i{background:#46c233;box-shadow:0 0 6px 1px rgba(70,194,51,.7)}',
    '.wrap.s0 .mkoff{top:-6px}',
    '.wrap .work .sheet{position:relative;z-index:1;border-color:#cbbfa7}',
    '.wrap.tfirst .work .sheet{border-top-left-radius:3px}.wrap.tlast .work .sheet{border-top-right-radius:3px}',
    // лист тянется вниз, пульт упражнения — встык с лентой листов (автор 26.09: «между лентой превью и пультом — пустое пространство;
    // пульт опустить в стык, окно редактирования продлить вниз»); длинный текст крутится внутри листа
    '.wrap:not(.s0) .work{flex:1 1 0;min-height:120px}',
    '.wrap:not(.s0) .work .sheet{max-height:none;padding-right:46px}',   // поле справа — под столбик ↶ ✎ ⌫ (.ctl): текст под кнопки не уходит
    '.wrap:not(.s0) .pb{padding-bottom:10px}',
    // строка упражнения — окошко-табличка (что сейчас) с клавишей «›» (открыть окно листа)
    '.wrap .excur{background:linear-gradient(180deg,#f3efe4,#fbf9f3);border:1px solid #c9bea6;box-shadow:inset 0 1px 3px rgba(60,40,15,.2),0 1px 0 #fff;color:#2f4a26;padding:5px 5px 5px 10px}',
    '.wrap .excur em{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:7px;font-size:17px;line-height:1;color:#5b7152;',
    'background:linear-gradient(180deg,#fffdf7,#f1eadc);border:1px solid #cbbfa7;box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;transition:transform .07s,box-shadow .07s}',
    '.wrap .excur:active em{transform:translateY(2px);box-shadow:0 0 0 #c9bca3}',
    '.wrap .excur.open em{transform:translateY(2px) scaleX(-1);background:linear-gradient(180deg,#f3f8ee,#d9e8cd);border-color:#8fb27d;color:#2f4a26;',
    'box-shadow:0 0 0 #8fb27d,0 1px 3px rgba(40,60,20,.15) inset}',
    '.wrap .tb{background:linear-gradient(180deg,#fffdf7,#f1eadc);border:1px solid #cbbfa7;border-radius:7px;box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;color:#3b3a32}',
    '.wrap .tb:hover{border-color:#a99a7d;color:#3b3a32}.wrap .tb:active{transform:translateY(2px);box-shadow:0 0 0 #c9bca3}',
    '.wrap .tb.on{background:linear-gradient(180deg,#f3f8ee,#d9e8cd);border-color:#8fb27d;color:#2f4a26;box-shadow:0 1px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset}',
    '.wrap .pgarr{background:linear-gradient(180deg,#fffdf7,#f1eadc);border:1px solid #cbbfa7;box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset}',
    '.wrap .pgarr:active{transform:translateY(2px);box-shadow:0 0 0 #c9bca3}',
    '.wrap .x{width:26px;height:26px;padding:0;border-radius:50%;display:grid;place-items:center;font-size:16px;',
    'background:linear-gradient(180deg,#fffdf7,#f1eadc);border:1px solid #cbbfa7;box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset}.wrap .x:active{transform:translateY(2px);box-shadow:0 0 0 #c9bca3}',
    '.wrap .hm{width:26px;height:26px;padding:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;color:#3b3a32;',
    'background:linear-gradient(180deg,#fffdf7,#f1eadc);border:1px solid #cbbfa7;box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset}.wrap .hm:active{transform:translateY(2px);box-shadow:0 0 0 #c9bca3}',
    '.wrap .hm svg{width:14px;height:14px}.wrap.s0 .hm{display:none}',
    '.resume{margin:0 0 10px}.resume[hidden]{display:none}',
    '.rs{width:100%;text-align:left;padding:8px 11px;border:1px solid #8fb27d;border-radius:9px;cursor:pointer;color:#2f4a26;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;',
    'font:600 13px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:linear-gradient(180deg,#f3f8ee,#d9e8cd);box-shadow:0 2px 0 #8fb27d,0 1px 0 #fff inset}',
    '.rs:active{transform:translateY(2px);box-shadow:0 0 0 #8fb27d}',
    '.wrap .eye{background:linear-gradient(180deg,#fffdf7,#f1eadc);border:1px solid #cbbfa7;box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset}.wrap .eye:active{transform:translateY(2px);box-shadow:0 0 0 #c9bca3}',
    // главная клавиша (и другие главные действия: загрузить фото, написать текст)
    '.wrap .split{display:flex;gap:3px;align-items:stretch}',
    '.wrap button.act{position:relative;border:1px solid #9a4c2f;color:#fffaf2;background:linear-gradient(180deg,#de9373,#c46f4c 55%,#b05d3c);',
    'box-shadow:0 4px 0 #8a4127,0 6px 10px rgba(60,35,15,.25),inset 0 1px 0 rgba(255,245,235,.55);text-shadow:0 1px 0 rgba(40,20,10,.4);transition:transform .06s,box-shadow .06s;font-weight:800;letter-spacing:.6px}',
    '.wrap button.act:hover{filter:brightness(1.04)}',
    '.wrap button.act:active{transform:translateY(3px);box-shadow:0 1px 0 #8a4127,0 2px 4px rgba(60,35,15,.22),inset 0 1px 0 rgba(255,245,235,.4)}',
    '.wrap .split .go{border-radius:11px 4px 4px 11px;padding:11px 20px 11px 31px;font-size:15.5px;letter-spacing:1.6px}',
    '.wrap .split .more{border-radius:4px 11px 11px 4px;padding:11px 12px;border-left:1px solid #9a4c2f}',
    '.wrap .split .go:before{content:"";position:absolute;left:12px;top:50%;margin-top:-4px;width:8px;height:8px;border-radius:50%;',
    'background:#8cf56d;box-shadow:0 0 7px 2px rgba(140,245,109,.7),inset 0 -1px 1px rgba(0,0,0,.25);transition:background .2s,box-shadow .2s}',
    '.wrap.s0 .split .go:before,.wrap.nogaps .split .go:before{background:#b98a74;box-shadow:inset 0 1px 1px rgba(0,0,0,.3)}',
    '.wrap .pf{background:linear-gradient(180deg,rgba(255,252,244,.5),rgba(236,229,214,.65));border-top:1px solid #d3c9b4}'
  ].join('');

  // стиль листа — как в макете: A4-подобная страница, ключ отдельной страницей, печать без лишнего
  var SHEET_CSS = [
    'body{margin:0;background:#eceae4;font:16px/1.9 Helvetica,Arial,sans-serif;color:#111}',
    '.bar{position:sticky;top:0;display:flex;gap:10px;justify-content:center;padding:12px;background:#1d1c17}',
    '.bar button{font:600 14px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;padding:9px 16px;border-radius:8px;border:0;cursor:pointer}',
    '.bar .pri{background:#2f6b8f;color:#fff}.bar .sec{background:#fff;color:#1d1c17}',
    '.sheets{display:flex;flex-direction:column;align-items:center;gap:22px;padding:22px 12px 60px}',
    '.sheet{box-sizing:border-box;width:min(794px,100%);min-height:1000px;background:#fff;padding:56px 64px;box-shadow:0 2px 14px rgba(0,0,0,.25)}',
    '.nm{display:flex;justify-content:space-between;font-size:14px;margin-bottom:26px}',
    'h2{font-size:22px;margin:0 0 6px}.ins{font-style:italic;margin:0 0 16px}',
    '.bank{border:1.5px solid #333;border-radius:4px;padding:8px 14px;margin:0 0 20px;display:flex;flex-wrap:wrap;gap:6px 22px;font-size:15px}',
    'p{margin:0 0 14px;text-align:left}',
    '.blank{display:inline-block;border-bottom:1px solid #111;height:1.2em;vertical-align:-2px;margin:0 2px}',
    '.num{font-size:12px;vertical-align:1px;margin-right:2px}.bf{font-style:italic;color:#333}.bf.ch{font-style:normal}.bf.rt{font-style:normal;font-weight:700;letter-spacing:.3px}.fl{font-weight:400;letter-spacing:1px}',
    '.key ol{columns:2;column-gap:40px;padding-left:22px;margin:10px 0 0}.key li{margin-bottom:2px}',
    '.blank.exf{text-align:center;font-family:"Comic Sans MS","Segoe Print","Chalkboard SE",cursive;color:#333;height:auto;line-height:1.25;vertical-align:0}',
    '.bank .exw{text-decoration:line-through;color:#666}.qn{margin:-2px 0 10px;font-weight:700}',
    '.ft{display:flex;justify-content:space-between;align-items:center;margin-top:30px;padding-top:6px;border-top:1px solid #bbb;font-size:12px;line-height:1.4;color:#555}.ft .mk{font-size:17px}',
    '.ans{text-decoration:underline;color:#1e6b2e}.key .kl{columns:2;column-gap:40px;padding-left:22px;margin:10px 0 0}.lg{font-size:14px;color:#333}',
    '@media print{.bar{display:none}body{background:#fff}.sheets{padding:0;gap:0}.sheet{box-shadow:none;page-break-after:always;width:auto;min-height:0;padding:0}}'
  ].join('');

  function sheetDoc(html, title, bar) {
    return '<!doctype html><html><head><meta charset="utf-8"><title>' + F.esc(title || 'Fill in the gaps') +
      '</title><style>' + SHEET_CSS + '</style></head><body>' +
      (bar ? '<div class="bar"><button class="pri" onclick="window.print()">Print / Save as PDF</button></div>' : '') +
      '<div class="sheets">' + html + '</div></body></html>';
  }

  /* Лист открывается тремя путями, от надёжного к запасному: страница расширения (её не блокируют) → новое окно →
     рамка прямо на странице. Учителя жалуются именно на «не запускается» (GOLOSA), поэтому путь не один. */
  function openSheet(html, title, shadow) {
    if (root.chrome && chrome.runtime && chrome.runtime.id) {
      try { chrome.runtime.sendMessage({ type: 'sheet', html: html, title: title }); return 'tab'; } catch (e) { /* дальше по списку */ }
    }
    var w = null;
    try { w = root.open('', '_blank'); } catch (e) { w = null; }
    if (w && w.document) {
      w.document.write(sheetDoc(html, title, true));
      w.document.close();
      return 'window';
    }
    if (shadow) {
      var ov = shadow.querySelector('.ov') || document.createElement('div');
      ov.className = 'ov';
      ov.innerHTML = '<div class="ovbar"><button class="pri">Print / Save as PDF</button><button class="sec">Close</button></div><iframe></iframe>';
      shadow.appendChild(ov);
      var fr = ov.querySelector('iframe');
      fr.srcdoc = sheetDoc(html, title, false);
      ov.querySelector('.pri').onclick = function () { fr.contentWindow.focus(); fr.contentWindow.print(); };
      ov.querySelector('.sec').onclick = function () { ov.remove(); };
      return 'overlay';
    }
    return false;
  }

  /* Текст из PDF приходит с разрывом на каждой строке и со слогоразрывами (портреты 23.09: Кармен, Ольга, Прия).
     Склеиваем строки в абзацы: пустая строка или короткая строка с точкой — конец абзаца. Короткие строки подряд —
     это песня или стих (Лиам): их не трогаем. */
  function cleanPasted(t) {
    t = String(t || '').replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ');
    var lines = t.split('\n').map(function (l) { return l.replace(/\s+$/, ''); });
    var full = lines.filter(function (l) { return l.trim(); });
    if (full.length < 3) return t;
    var lens = full.map(function (l) { return l.length; }).sort(function (a, b) { return a - b; });
    var med = lens[Math.floor(lens.length / 2)];
    if (med < 45) return t;
    var out = [], cur = '';
    lines.forEach(function (l) {
      var s = l.trim();
      if (!s) { if (cur) out.push(cur); cur = ''; return; }
      if (!cur) cur = s;
      else if (/[A-Za-z]-$/.test(cur) && /^[a-z]/.test(s)) cur = cur.slice(0, -1) + s;
      else cur += ' ' + s;
      if (/[.!?:"”’)]$/.test(s) && l.length < med * 0.8) { out.push(cur); cur = ''; }
    });
    if (cur) out.push(cur);
    return out.join('\n');
  }

  function splitParas(t) {
    return cleanPasted(t).split(/\n+/).map(function (s) { return s.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
  }

  // в буфер: сначала современный путь, потом запасной (на части сайтов буфер закрыт политикой страницы)
  function fallbackCopy(html, text) {
    var d = document.createElement('div');
    d.contentEditable = 'true';
    d.style.cssText = 'position:fixed;left:-9999px;top:0;white-space:pre-wrap';
    if (html) d.innerHTML = html; else d.textContent = text;
    document.body.appendChild(d);
    var r = document.createRange(); r.selectNodeContents(d);
    var s = root.getSelection(); s.removeAllRanges(); s.addRange(r);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    s.removeAllRanges(); d.remove();
    return ok;
  }
  function writeClip(html, text) {
    try {
      if (navigator.clipboard && root.ClipboardItem) {
        var item = { 'text/plain': new Blob([text], { type: 'text/plain' }) };
        if (html) item['text/html'] = new Blob([html], { type: 'text/html' });
        return navigator.clipboard.write([new root.ClipboardItem(item)])
          .then(function () { return true; }, function () { return fallbackCopy(html, text); });
      }
    } catch (e) { /* ниже запасной путь */ }
    return Promise.resolve(fallbackCopy(html, text));
  }

  /* Лестница помощи — единственная ручка «сколько помощи получит ученик»: значки повторяют то, что появится на листе (автор 23.09:
     «сделать уже и без текста — условные обозначения, которые сразу видны на листе»). «Раскрой скобки» — своя ступень (go), а не отдельное
     задание: переключатель задания менял сразу значок ступени и слова в банке, и автор его не понял (24.09: «что-то лишнее… меняется
     один пункт в шкале»). Начальные формы в банке включаются кнопкой на самой рамке банка — там, где видно, что она меняет. */
  /* Главный пульт (25.09, одобрено автором: «×3 — на той же шкале три бегунка — класс!»). Сначала тип — что делает ученик: выбирает слово
     (words) или ставит данное слово в форму (forms); клавиши показывают вид пропуска, а не слова (автор: «наглядная иконка будет лучше
     всего»). Под ними бегунок помощи по делениям своего типа. l — ступень ядра (rungOpts), f — рамка из начальных форм. */
  /* Вид упражнения — галереей (26.09, стенд Б v2, автор: «нравится! всё устроено легко и понятно»). Классификация — по тому, что
     упражнение делает, словами учителя, а не по сложности (автор: «я просто учитель, я никогда не задумывался, как они распределяются по
     сложности»). Порядок — по частоте в листах (ISL Collective: «word box/bank» ≈ 930 листов, «brackets» ≈ 450). Вид выбирают редко —
     по цели урока (SCENARII.md), поэтому галерея свёрнута в одну строку. l — ступень ядра, f — рамка из начальных форм, clue — вид букв. */
  var CARDS = [
    { id: 'box', grp: 'w', nm: 'Box', full: 'Words from a box', pic: '<i class="bx">buy · go</i><i class="l"></i>',
      vars: [['order', 'in the order of the gaps', { l: 1 }], ['box', 'mixed', { l: 2 }], ['extra', 'mixed + extra words', { l: 3 }]] },
    { id: 'brackets', grp: 'f', nm: 'Brackets', full: 'Base form in brackets', pic: '<i class="l"></i><i>(go)</i>', vars: [['go', '(go) after the gap', { l: 4 }]] },
    { id: 'letters', grp: 'w', nm: 'First letter', full: 'First letter given', pic: '<i>b _ _ _ _ _</i>',
      vars: [['firstlen', 'first letter + number of letters', { l: 5, clue: 'firstlen' }], ['first', 'first letter only', { l: 5, clue: 'first' }],
        ['anagram', 'all letters, mixed up', { l: 5, clue: 'anagram' }]] },
    { id: 'open', grp: 'w', nm: 'Empty', full: 'Empty gaps', pic: '<i class="l ll"></i>',
      vars: [['hand', 'the words you picked', { l: 6 }]] },   // «every 7th» снят 30.09 (слово автора): стирал выбор учителя
    // «Выбор» и «Слово от корня» (27.09, слово автора «делать сейчас»): варианты — словарь форм и закрытые наборы, остальное и корни — ИИ (core.js)
    { id: 'choice', grp: 'w', nm: 'Choice', full: 'Choose the right word', pic: '<i class="l"></i><i class="sm">(go / went)</i>', vars: [['abc', 'three options in brackets after the gap', { l: 7 }]] },
    { id: 'basebox', grp: 'f', nm: 'Base forms', full: 'Base forms in a box', pic: '<i class="bx">go · buy</i><i>→ went</i>',
      vars: [['fbox', 'no extra words', { l: 2, f: 1 }], ['fextra', '+ extra words', { l: 3, f: 1 }]] },
    // экзаменный вид — первым (слово автора 28.09 «сейчас — это оправдает претензию на fill in the blank test»): B2 First · C1 Advanced, часть 3
    { id: 'formation', grp: 'f', nm: 'Word formation', full: 'Make a word from the root', pic: '<i class="l"></i><i>(HELP)</i>',
      vars: [['eol', 'at the end of the line, as in B2 First', { l: 8, eol: 1 }], ['root', 'in brackets after the gap', { l: 8 }]] }
  ];
  var STARS = ['★', '★★', '★★★'];                                    // как у Twinkl: больше звёзд — больше вызова
  function cardOf(id) { return CARDS.filter(function (c) { return c.id === id; })[0] || CARDS[0]; }
  function varOf(c, v) { return c.vars.filter(function (x) { return x[0] === v; })[0] || c.vars[0]; }
  /* Галерея видов упражнения — одна на продукт и живёт в окне листа, вкладка Exercise (идея автора 26.09: «окно превью — две трети экрана,
     выглядит главным… может, две вкладки: настройки заданий и настройки листа; вызов настройки задания на главном открывает то же превью»).
     Панель показывает, какое упражнение сейчас, и ведёт в окно. Карточка заранее пишет, сколько спрятанных слов ей подходит. */
  var NOFORM = 'These words don’t change form — a base form would give the answer away';
  function fitOf(id, G, aux) {
    if (id === 'brackets' || id === 'basebox') return G.filter(function (g) { return g.base && (g.base.toLowerCase() !== g.a.toLowerCase() || F.freeForm(g)); }).length;
    if (id === 'choice') return G.filter(function (g) { return !g.split && F.choiceOf(g.a, { aux: aux }); }).length;
    if (id === 'formation') return G.filter(function (g) { return F.rootOf(g.a, { aux: aux }); }).length;
    return G.length;
  }
  /* Пиктограммы (слово автора 26.09: «сначала иконка, надпись — вторична»; вариант A дизайн-панели): VS_PIC — варианты вида (линии из рамки
     к пропускам: параллельно — по порядку, крест — вперемешку, лишнее слово — провод с вилкой в никуда; буквы — как печатаются), CARD_PIC — карточки. */
  var VS_PIC = {
    root: '<svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M2 15h11" stroke-width="1.4"/><text x="14" y="15" font-size="7.5" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif" font-weight="700">(HELP)</text></svg>',
    eol: '<svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M2 8h6" stroke-width="2" opacity=".45"/><path d="M10 9h9" stroke-width="1.4"/><path d="M2 18h17" stroke-width="2" opacity=".45"/><path d="M22 3v19" stroke-width=".8" stroke-dasharray="1.5 1.5" opacity=".6"/><text x="24" y="10" font-size="5.6" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif" font-weight="700">HELP</text></svg>',
    order: '<svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="1.5" width="35" height="8" rx="1.5" stroke-width="1.2"/><path d="M5.5 5.5h5M17.5 5.5h5M29.5 5.5h5" stroke-width="2.2" opacity=".5"/><path d="M8 11.5v7M20 11.5v7M32 11.5v7" stroke-width="1"/><path d="M3.5 21.5h9M15.5 21.5h9M27.5 21.5h9" stroke-width="1.5"/></svg>',
    box: '<svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="1.5" width="35" height="8" rx="1.5" stroke-width="1.2"/><path d="M5.5 5.5h5M17.5 5.5h5M29.5 5.5h5" stroke-width="2.2" opacity=".5"/><path d="M8 11.5 32 18.5M20 11.5 8 18.5M32 11.5 20 18.5" stroke-width="1"/><path d="M3.5 21.5h9M15.5 21.5h9M27.5 21.5h9" stroke-width="1.5"/></svg>',
    extra: '<svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="1.5" width="35" height="8" rx="1.5" stroke-width="1.2"/><path d="M4.5 5.5h4M13.5 5.5h4M22.5 5.5h4M31.5 5.5h4" stroke-width="2.2" opacity=".5"/><path d="M6.5 11.5 20 18.5M15.5 11.5 32 18.5M24.5 11.5 8 18.5" stroke-width="1"/><path d="M33.5 11.5v2.6" stroke-width="1"/><circle cx="33.5" cy="15.6" r="1.3" stroke-width="1"/><path d="M3.5 21.5h9M15.5 21.5h9M27.5 21.5h9" stroke-width="1.5"/></svg>',
    go: '<svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M2 17.5h15" stroke-width="1.5"/><text x="19" y="17" font-size="10" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif">(go)</text></svg>',
    anagram: '<svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20.5h36" stroke-width="1.5"/><g transform="rotate(-10 9 9)"><rect x="4.5" y="4.5" width="9" height="9" rx="1.5" stroke-width="1"/><text x="9" y="12" font-size="8" text-anchor="middle" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif">y</text></g><g transform="rotate(8 20 10)"><rect x="15.5" y="5.5" width="9" height="9" rx="1.5" stroke-width="1"/><text x="20" y="13" font-size="8" text-anchor="middle" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif">b</text></g><g transform="rotate(-5 31 9)"><rect x="26.5" y="4" width="9" height="9" rx="1.5" stroke-width="1"/><text x="31" y="11.5" font-size="8" text-anchor="middle" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif">u</text></g></svg>',
    firstlen: '<svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><text x="5" y="17" font-size="12" font-weight="700" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif">b</text><path d="M15 17.5h6M24 17.5h6" stroke-width="1.5"/></svg>',
    first: '<svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><text x="5" y="17" font-size="12" font-weight="700" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif">b</text><path d="M15 17.5h20" stroke-width="1.5"/></svg>',
    hand: '<svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="2" width="12" height="7.5" rx="1.5" fill="currentColor" stroke="none" opacity=".2"/><rect x="21" y="12.5" width="12" height="7.5" rx="1.5" fill="currentColor" stroke="none" opacity=".2"/><path d="M2 6h6M24 6h5M31 6h7M2 16.5h8M12 16.5h7M35 16.5h3" stroke-width="2" opacity=".45"/><path d="M11 8.5h10M22 19h10" stroke-width="1.5"/></svg>',
    fbox: '<svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="1.5" width="35" height="8" rx="1.5" stroke-width="1.2"/><path d="M5.5 5.5h5M17.5 5.5h5M29.5 5.5h5" stroke-width="2.2" opacity=".5"/><path d="M8 11.5 32 18.5M20 11.5 8 18.5M32 11.5 20 18.5" stroke-width="1"/><path d="M30.3 17.1 32 18.5 29.5 19.2M10.6 18.3 8 18.5 9.2 16.3M22.6 18.3 20 18.5 21.2 16.3" stroke-width="1"/><path d="M3.5 21.5h9M15.5 21.5h9M27.5 21.5h9" stroke-width="1.5"/></svg>',
    fextra: '<svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="1.5" width="35" height="8" rx="1.5" stroke-width="1.2"/><path d="M4.5 5.5h4M13.5 5.5h4M22.5 5.5h4M31.5 5.5h4" stroke-width="2.2" opacity=".5"/><path d="M6.5 11.5 20 18.5M15.5 11.5 32 18.5M24.5 11.5 8 18.5" stroke-width="1"/><path d="M18.7 16.3 20 18.5 17.4 18.6M30.5 16.4 32 18.5 29.4 18.8M10.6 18.8 8 18.5 9.5 16.4" stroke-width="1"/><path d="M33.5 11.5v2.6" stroke-width="1"/><circle cx="33.5" cy="15.6" r="1.3" stroke-width="1"/><path d="M3.5 21.5h9M15.5 21.5h9M27.5 21.5h9" stroke-width="1.5"/></svg>'
  };
  var CARD_PIC = {
    box: '<svg viewBox="0 0 64 36" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="52" height="14" rx="2" stroke-width="1.3"/><text x="32" y="12.5" font-size="10" text-anchor="middle" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif">buy · go</text><path d="M3 27h9M49 27h12" stroke-width="2.2" opacity=".45"/><path d="M15 30h31" stroke-width="1.6"/></svg>',
    brackets: '<svg viewBox="0 0 64 36" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h7" stroke-width="2.2" opacity=".45"/><path d="M13 21h24" stroke-width="1.6"/><text x="39" y="21" font-size="11" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif">(go)</text></svg>',
    letters: '<svg viewBox="0 0 64 36" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><text x="12" y="22" font-size="15" font-weight="700" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif">b</text><path d="M24 22.5h7M34 22.5h7M44 22.5h7" stroke-width="1.6"/></svg>',
    open: '<svg viewBox="0 0 64 36" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h10M47 12h14M3 26h20M26 26h12M41 26h20" stroke-width="2.2" opacity=".45"/><path d="M16 15h28" stroke-width="1.6"/></svg>',
    choice: '<svg viewBox="0 0 64 36" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h9" stroke-width="2.2" opacity=".45"/><path d="M15 15h26" stroke-width="1.6"/><text x="32" y="30" font-size="7.6" text-anchor="middle" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif">(go / went / gone)</text></svg>',
    basebox: '<svg viewBox="0 0 64 36" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="52" height="14" rx="2" stroke-width="1.3"/><text x="32" y="12.5" font-size="10" text-anchor="middle" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif">go · buy</text><path d="M3 27h9M49 27h12" stroke-width="2.2" opacity=".45"/><path d="M15 30h31" stroke-width="1.6"/><text x="30.5" y="28" font-size="9.5" font-style="italic" text-anchor="middle" opacity=".7" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif">went</text></svg>',
    // «(HELP)» в скобках — как на листе (28.09, автор: «word formation врёт»: картинка была без скобок, словно корень в конце строки, как в B2 First)
    formation: '<svg viewBox="0 0 64 36" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h17" stroke-width="1.6"/><text x="22" y="21" font-size="9" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif" font-weight="700">(HELP)</text></svg>'
  };
  // варианты, что стоят линией «легче → труднее», — ползунок слева направо (у букв легче всего все буквы вперемешку, METODIKA §2)
  var VS_ORD = { box: ['order', 'box', 'extra'], letters: ['anagram', 'firstlen', 'first'], basebox: ['fbox', 'fextra'] };
  var VS_CAP = { abc: '3 options', eol: 'end of the line', root: 'in brackets', order: 'in order', box: 'mixed', extra: '+ extra', anagram: 'mixed up', firstlen: 'first + length', first: 'first only',
    hand: 'your picks', fbox: 'no extra', fextra: '+ extra', go: '(go)' };
  // выбор варианта: линия — ползунок с фиксаторами и лампочками (клин снизу — легче → труднее); не линия — клавиши со светодиодом
  function vsHtml(c, v) {
    var full = {}; c.vars.forEach(function (x) { full[x[0]] = x[1]; });
    var ord = !!VS_ORD[c.id], ids = VS_ORD[c.id] || c.vars.map(function (x) { return x[0]; }), i = Math.max(0, ids.indexOf(v)), n = ids.length;
    var cell = function (id, k) {
      return '<button class="' + (ord ? 'vs-pos' : 'vs-key') + (k === i ? ' on' : '') + '" data-var="' + id + '" data-vi="' + k + '" role="radio" aria-checked="' + (k === i) +
        '" title="' + full[id] + '">' + (ord ? '' : '<i class="vs-led"></i>') + '<small>' + VS_CAP[id] + '</small>' + VS_PIC[id] + '</button>';
    };
    if (!ord) return '<div class="vs-keys" role="radiogroup">' + ids.map(cell).join('') + '</div>';
    return '<div class="vs-sl" role="radiogroup" style="--n:' + n + ';--i:' + i + '"><div class="vs-marks">' + ids.map(cell).join('') + '</div><div class="vs-rail">' +
      ids.map(function (id, k) { return '<i class="vs-det' + (k === i ? ' on' : '') + '" style="left:' + (100 * k / (n - 1)) + '%"></i>'; }).join('') +
      '<span class="vs-knob" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="' + (n - 1) + '" aria-valuenow="' + i + '" aria-valuetext="' + full[ids[i]] + '"></span></div>' +
      '<div class="vs-ramp"></div></div>';
  }
  // «Выбор» и «Слово от корня» не гаснут при нуле: их варианты и корни ИИ находит, когда учитель выбрал карточку
  var ASK = { choice: 1, formation: 1 };
  function unknownOf(id, G, aux) {
    return G.some(function (g) {
      if (g.split) return false;
      var x = aux && aux[String(g.a || '').trim().toLowerCase()];
      return id === 'choice' ? !F.choiceOf(g.a, { aux: aux }) && !x : !(x && x.r != null);
    });
  }
  /* Виды упражнения — таблицей по группам (слово автора 28.09: «тайлы по два на ряд выглядят дезорганизовано… это подходит под формат
     таблицы», выбран макет C, stend/tablica-vidov.html). Строка — светодиод · картинка · вид · вариант · сколько слов подходит; группы — по
     действию ученика (grp: w — находит слово, f — ставит данное слово в форму; классификация пульта 25.09). Варианты и лишние слова —
     внутри выбранной строки: настройка рядом с тем, что меняет. vmem — запомненный вариант каждого вида (ex.v), inner — лишние слова. */
  var GRP_NAME = { w: 'Find the word', f: 'Change the form' };
  // у словообразования картинка строки — по варианту: корень на поле строки или в скобках (картинка повторяет лист)
  var ROW_PIC = {
    eol: '<svg viewBox="0 0 64 36" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M3 12h10" stroke-width="2.2" opacity=".45"/><path d="M16 13h15" stroke-width="1.6"/><path d="M3 26h28" stroke-width="2.2" opacity=".45"/><path d="M35 4v28" stroke-width="1" stroke-dasharray="2 2" opacity=".55"/><text x="38" y="15" font-size="8" fill="currentColor" stroke="none" font-family="Helvetica,Arial,sans-serif" font-weight="700">HELP</text></svg>'
  };
  // мелкая картинка вида в строке упражнения панели — по варианту
  function pultPic(c, v) {
    if (c.id === 'formation') return varOf(c, v)[0] === 'eol' ? '<i class="l"></i><i style="margin-left:8px;font-weight:700">HELP</i>' : '<i class="l"></i><i>(HELP)</i>';
    return c.pic;
  }
  function galleryHtml(G, cs, aux, vmem, inner, wait) {
    var n = G.length;
    return '<div class="gal"><div class="gh"><span></span><span></span><span>Type</span><span>Version</span><span>Fits</span></div>' +
      ['w', 'f'].map(function (g) {
        return '<div class="ggrp">' + GRP_NAME[g] + '</div>' + CARDS.filter(function (cc) { return cc.grp === g; }).map(function (cc) {
          // неактивных видов нет (слово автора 28.09: «это дублирование сигнала» — неподходящее видно красным в листе и числом); у «Выбора» и
          // «Словообразования» варианты и корни ищет ИИ, когда вид выбран: пока не спрошено — «—», а не «0» (неизвестное ≠ ноль)
          var k = fitOf(cc.id, G, aux), off = !cc.vars.length, on = cs.c === cc.id, unk = ASK[cc.id] && unknownOf(cc.id, G, aux);
          var v = cc.vars.length ? varOf(cc, on ? cs.v : vmem && vmem[cc.id]) : null;
          var ver = v ? (VS_CAP[v[0]] || v[1]) : (cc.tag || '');
          var what = cc.id === 'choice' ? 'options' : 'roots';
          // ИИ думает (запрос в пути): вместо числа — три тихие точки (слово автора 28.09: «пауза не должна проходить молча — маленький признак»)
          var fit = !n ? '' : unk && wait ? '<span class="fit wait" title="AI is looking for the ' + what + '…"><i></i><i></i><i></i></span>'
            : unk ? '<span class="fit none" title="' + (k ? k + ' of ' + n + ' found so far — AI looks for the other ' + what + ' when you choose it'
              : 'The ' + what + ' are found by AI when you choose it') + '">' + (k ? k + '/' + n : '—') + '</span>'
            : '<span class="fit' + (k < n ? (k ? ' part' : ' none') : '') + '" title="' + (k === n ? 'All ' + n + ' words fit' : k + ' of ' + n + ' words fit' +
              (!k && (cc.id === 'brackets' || cc.id === 'basebox') ? ' — ' + NOFORM : '')) + '">' + k + '/' + n + '</span>';
          return '<div class="xrow' + (on ? ' on' : '') + '"><button class="xcard' + (on ? ' on' : '') + '" data-card="' + cc.id + '"' + (off ? ' disabled' : '') +
            ' title="' + (cc.full || cc.nm) + '"><span class="led"></span><span class="xi">' + ((v && ROW_PIC[v[0]]) || CARD_PIC[cc.id] || cc.pic) + '</span>' +
            '<span class="nm">' + cc.nm + '</span><span class="ver">' + ver + '</span>' + fit + '</button>' +
            (on ? (cc.vars.length > 1 ? vsHtml(cc, v[0]) : '') + (inner || '') : '') + '</div>';
        }).join('');
      }).join('') + '</div>';
  }
  var LEVELS = [
    { n: 1, ic: '<i class="bx">a b c</i>', tip: 'Word box, in the order of the gaps — the easiest' },
    { n: 2, ic: '<i class="bx">c a b</i>', tip: 'Word box, mixed' },
    { n: 3, ic: '<i class="bx">c a b +</i>', tip: 'Word box with extra words' },
    { n: 4, ic: '<i class="lt">(go)</i>', tip: 'Base form in brackets after each gap — the student puts it into the correct form' },
    { n: 5, ic: '<i class="lt">h _ _</i>', tip: 'No box: letters next to each gap' },
    { n: 6, ic: '<i class="ln"></i>', tip: 'No help' }
  ];
  var ICON_MARK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>';
  var ICON_GEN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/><path d="M5 17l.6 1.4 1.4.6-1.4.6L5 21l-.6-1.4L3 19l1.4-.6z"/></svg>';
  // картинка жеста на пустом листе: страница, маркер закрашивает строку → лист с пропуском
  /* Картинка жеста маркера — только страница и маркер, крупно по центру (автор 27.09: «оставить одну только анимацию выделения — вторая может быть
     непонятна, и лучше акцент на первый шаг»). Лист с пропуском справа убран: что будет дальше, учит рука на слове, когда текст придёт */
  /* Подсказка маркера — одна фигура (автор 27.09: «инструкция оторвана от окошка с анимацией и по положению, и по смыслу… вместо стрелки — один
     большой треугольник, гипотенуза которого вертикально примыкает к левой стороне окошка: показать чётко, куда смотреть»). Окошко — это страница:
     заголовок «Highlight text on the page» внутри неё, под ним маркер закрашивает строки; зелёный треугольник от её левого края указывает на страницу
     слева. Строки и маркер — прежние (координаты внутри группы), такт 2,8 с */
  // знак расширения — тот же, что в тулбаре (иконка A «лист с пропуском», выбор автора 27.09): строка «нажмите иконку» показывает, какую
  // знак — тот же, что у иконки в панели Chrome с 1.0.3 (F5 на терракоте, выбор автора «А» 08.10; vypusk/grafika/ikonka-2.html?v=a): подсказка показывает, что нажать
  var ICON_MARK_LOGO = '<svg class="logo2" viewBox="16 16 96 96" width="22" height="22" aria-hidden="true"><rect x="16" y="16" width="96" height="96" rx="22" fill="#c4693f"/>' +
    '<rect x="34" y="33" width="14" height="62" rx="4" fill="#fff"/><rect x="34" y="33" width="60" height="13" rx="5" fill="#fff"/>' +
    '<rect x="53" y="56" width="36" height="13" rx="5" fill="#76d662"/></svg>';
  var KEYV = /Mac|iPhone|iPad/.test((typeof navigator !== 'undefined' && (navigator.platform || navigator.userAgent)) || '') ? '⌘V' : 'Ctrl+V';
  var DEMO = '<svg class="demo mdemo" viewBox="0 0 250 150" aria-hidden="true">' +
    '<polygon class="tri" points="6,75 70,11 70,139" fill="#76d662" stroke="#3f9e2f" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<rect x="69" y="6" width="177" height="138" rx="9" fill="#fff" stroke="#cfc9bb" stroke-width="1.2"/>' +
    '<g class="t-hl"><text x="84" y="30" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif" font-size="13" font-weight="700" fill="#1d1c17">Highlight text</text>' +
    '<text x="84" y="46" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif" font-size="13" font-weight="700" fill="#1d1c17">on the page</text></g>' +
    '<g class="t-cp"><text x="84" y="30" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif" font-size="12" font-weight="700" fill="#1d1c17">Copy text on the page,</text>' +
    '<text x="84" y="46" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif" font-size="12" font-weight="700" fill="#1d1c17">paste it here: ' + KEYV + '</text></g>' +
    '<g class="pg"><g transform="translate(66,34) scale(1.1)">' +
    '<rect x="18" y="22" width="118" height="7" rx="3" fill="#e6e1d5"/><rect x="18" y="40" width="118" height="12" rx="3" fill="#76d662" opacity=".55" class="hl ha"/>' +
    '<rect x="18" y="43" width="118" height="7" rx="3" fill="#bdb6a6"/><rect x="18" y="61" width="96" height="12" rx="3" fill="#76d662" opacity=".55" class="hl hb"/>' +
    '<rect x="18" y="64" width="96" height="7" rx="3" fill="#bdb6a6"/><rect x="18" y="86" width="104" height="7" rx="3" fill="#e6e1d5"/>' +
    '<g class="mkr"><path d="M16 74l2.5-6.5 9-9 4 4-9 9z" fill="#76d662" stroke="#1d1c17" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<path d="M27.5 58.5l2-2 4 4-2 2z" fill="#2f6b8f" stroke="#1d1c17" stroke-width="1.3"/></g></g></g></svg>';
  /* Форма Generate (DECISIONS ночь-15, ночь-16, 27.09): что тренируем — с подсказками и карточкой «как это будет на листе» · уровень · возраст ·
     объём · вид текста. Два вопроса словами — наверху: ЧТО отрабатываем (target language: грамматика и функции — из подсказок, лексика —
     своими словами через запятую; автор 27.09: «target language и what to practise — разве это не одно и то же?») и О ЧЁМ текст (тема);
     дальше — клавиши. Отдельное поле «Target vocabulary» слито с «What to practise» 27.09. Разведка и прогон пятью учителями — teacher-lab/issledovaniya/
     generator-2026-09-26/, PORTRETY «Проверки» 26.09. */
  var GEN_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
  var GEN_LEN = { A1: [60, 90, 130], A2: [80, 120, 170], B1: [110, 170, 240], B2: [140, 210, 290], C1: [170, 250, 340] };
  /* длина по возрасту (вопрос автора 27.09: «объём для разных возрастов на одном уровне не должен отличаться?»): один уровень — одна длина
     (Cambridge: школьный и взрослый экзамены уровня — тексты одной длины; Flyers A2 95–169 слов ≈ A2 Key 93–136 ✅); короче только 6–8
     (Starters: текст с пропусками 71 слово ✅) — три четверти. Пропусков у младших не больше, чем у YLE: 6–8 — 6, 9–11 — 10. Форма шлёт
     число слов сама (words_count), и строка длины показывает ровно то, что уйдёт воркеру. teacher-lab/issledovaniya/vozrasty-2026-09-27/ */
  var AGE_K = { y6: 0.75 }, AGE_GAPS = { y6: 6, y9: 10 };
  function genSize(lv, len, age) {
    var w = Math.round(GEN_LEN[lv][len] * (AGE_K[age] || 1));
    return { w: w, n: Math.max(5, Math.min(AGE_GAPS[age] || 24, Math.round(w / 14))) };
  }
  /* ученики — пять групп (слово автора 27.09: «тексты будут разными для разных групп kids, teens; adults — одна позиция; не 3, а 5»):
     возраст задаёт, о чём и как написан текст и как выглядит лист; уровень — язык. BAND3 — старое имя группы для воркера до v2.3 */
  var GEN_AGES = [['y6', '6–8'], ['y9', '9–11'], ['t12', '12–14'], ['t15', '15–18'], ['adults', 'Adults']];
  var BAND3 = { y6: 'kids', y9: 'kids', t12: 'teens', t15: 'teens', adults: 'adults' };
  // вид листа по возрасту: младшим — Large со школьным шрифтом; ручные правки размера и интервала учителя не трогаем
  var AGE_STYLE = { y6: 'young', y9: 'young', t12: 'std', t15: 'std', adults: 'std' };
  /* Вид текста (27.09, разведка teacher-lab/issledovaniya/vidy-tekstov-2026-09-27/; вопрос автора «может быть, типы связаны с уровнем и возрастом?»):
     восемь видов, у каждой группы свои пять — первым тот, что у Cambridge служит текстом с пропусками для этого возраста. Все пять открыты на
     любом уровне (автор 27.09: «не уверен, что прям запрещено… не надо показывать то, чего нет» — ворот уровня нет, уровень задаёт язык текста).
     Вид по умолчанию — по фокусу (FOC.texts). */
  var GEN_KIND = { story: 'Story', dialogue: 'Dialogue', email: 'Email', article: 'Article', describe: 'Description', facts: 'Facts', review: 'Review',
    essay: 'Essay' };
  var AGE_KINDS = { y6: ['facts', 'story', 'describe', 'dialogue', 'email'], y9: ['story', 'facts', 'email', 'dialogue', 'describe'],
    t12: ['email', 'article', 'facts', 'story', 'dialogue'], t15: ['article', 'essay', 'review', 'email', 'story'],
    adults: ['email', 'article', 'review', 'story', 'dialogue'] };
  /* пример темы в поле — под возраст и вид текста (автор 27.09: «что-то содержательное и наводящее»): живая ситуация, а не слово — так
     пишутся тексты у Cambridge (история с героем и маленьким событием, письмо с целью); темы групп — teacher-lab/issledovaniya/vozrasty-2026-09-27/ */
  var TOPIC_EX = {
    y6: { facts: 'what pandas eat', story: 'Ben’s cat hides in the garden', describe: 'a picture of the park',
      dialogue: 'Anna and Tom at the toy shop', email: 'a postcard from the beach', _: 'a day at the zoo' },
    y9: { story: 'a lost puppy on the school trip', facts: 'how bees make honey', email: 'a diary page from a castle visit',
      dialogue: 'planning a picnic with a friend', describe: 'the zoo we visited', _: 'a storm at the summer camp' },
    t12: { email: 'telling a friend about a new school', article: 'our town gets a skatepark', facts: 'a car that runs on chocolate',
      story: 'the day the school lights went out', dialogue: 'choosing a film for Friday night', _: 'a school talent show' },
    t15: { article: 'teens who started their own business', essay: 'should phones be banned at school?', review: 'a series everyone is talking about',
      email: 'asking about a volunteer project', story: 'the first day at a summer job', _: 'is a gap year worth it?' },
    adults: { email: 'asking the landlord to fix the heating', article: 'working from home: pros and cons', review: 'a hotel that surprised you',
      story: 'a delayed flight and a new friend', dialogue: 'booking a table by phone', _: 'moving to a new city' }
  };
  var GEN_ICO = {
    story: '<svg viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 4C9 2 5 2 2 3v14c3-1 7-1 10 1 3-2 7-2 10-1V3c-3-1-7-1-10 1zM12 4v14"/></svg>',
    dialogue: '<svg viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M2 3h11v7H7l-3 3v-3H2z"/><path d="M15 7h7v7h-2v3l-3-3h-5v-2"/></svg>',
    email: '<svg viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="m3 5 9 7 9-7"/></svg>',
    article: '<svg viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="2" y="2" width="20" height="16" rx="2"/><path d="M5 6h8M5 10h14M5 14h14"/><rect x="15" y="5" width="4" height="3" fill="currentColor"/></svg>',
    describe: '<svg viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="m5 15 5-5 4 4 3-3 4 4"/><circle cx="16" cy="7.5" r="1.6"/></svg>',
    facts: '<svg viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="10" r="8"/><path d="M12 9v5"/><circle cx="12" cy="6" r=".7" fill="currentColor"/></svg>',
    review: '<svg viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 1.5l2.1 5.6 6 .3-4.7 3.7 1.6 5.8-5-3.3-5 3.3 1.6-5.8-4.7-3.7 6-.3z"/></svg>',
    essay: '<svg viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v15M8 17h8M4 5h16"/><path d="M4 5l-2.5 5h5zM20 5l-2.5 5h5z"/></svg>'
  };
  /* Раскладка — макет 2 (слово автора 27.09: «второй макет»; «все настройки одного уровня, а центральной получается длина»): класс — строкой
     «For: B1 · 12–14» наверху (клавиша с фиксацией; рамка с уровнями и возрастом по умолчанию раскрыта — слово автора 27.09, свернуть можно);
     что отрабатываем — крупно;
     вид текста, под ним тема; длина — узкой строкой. Порядок — как зависят настройки: класс → подсказки фокуса → виды текста → пример темы.
     Образцы: Workybooks (крупный вопрос, мелкие настройки), TeachQuill и Junia (плоская стопка — чего избегаем) — DECISIONS 27.09 день-5. */
  function genMarkup() {
    return '<div class="gz">' +
      '<div class="gz-for"><span class="gz-l">For</span><button class="gk gz-clsk on" aria-expanded="true"><i class="led"></i><span class="v"></span>' +
      '<span class="car">▼</span></button></div>' +
      '<div class="gz-cls">' +
      '<div><span class="gz-l">Level</span><div class="gz-keys lv">' + GEN_LEVELS.map(function (l, i) {
        return '<button class="gk" data-lv="' + i + '"><i class="led"></i>' + l + '</button>'; }).join('') + '</div></div>' +
      '<div><span class="gz-l">Age</span><div class="gz-keys ag">' + GEN_AGES.map(function (a) {
        return '<button class="gk" data-ag="' + a[0] + '"><i class="led"></i>' + a[1] + '</button>'; }).join('') + '</div></div></div>' +
      '<div><label class="gz-l">What to practise</label><div class="gz-ac">' +
      '<input class="gz-in" placeholder="Present Perfect — or words: storm, rain…" autocomplete="off" spellcheck="false">' +
      '<div class="gz-list" hidden></div></div><div class="gz-card" hidden></div></div>' +
      '<div><span class="gz-l">Kind of text</span><div class="gz-keys tt"></div></div>' +
      '<div class="gz-tpb"><label class="gz-l">Topic <i>— if you want</i></label><input class="gz-tp"></div>' +
      '<div class="gz-len"><span class="gz-l">Length</span><div class="gs" style="--n:3;--i:1"><div class="gs-marks">' + ['Short', 'Medium', 'Long'].map(function (n, k) {
        return '<button class="gs-pos" data-k="' + k + '">' + n + '</button>'; }).join('') + '</div>' +
      '<div class="gs-rail"><i class="gs-det" style="left:0"></i><i class="gs-det" style="left:50%"></i><i class="gs-det" style="left:100%"></i>' +
      '<div class="gs-knob" tabindex="0" role="slider" aria-label="Length"></div></div></div><div class="gz-ro"></div></div>' +
      '<button class="act gz-go">' + ICON_GEN + '<span>Write the text</span></button><p class="gz-st"></p></div>';
  }
  /* картинка жеста для «Photo» — в пару к маркеру (автор 26.09: «не сразу понятно, что загружать… нужна анимация, как на маркере»):
     раскрытый учебник → рамка камеры наводится, вспышка → на листе проявляются строки и пропуск */
  var PDEMO = '<svg class="demo pdemo" viewBox="0 0 330 118" aria-hidden="true">' +
    '<path d="M79 13C60 9 27 9 8 13v93c19-4 52-4 71 0z" fill="#fff" stroke="#cfc9bb"/><path d="M79 13c19-4 52-4 71 0v93c-19-4-52-4-71 0z" fill="#fff" stroke="#cfc9bb"/>' +
    '<rect x="17" y="24" width="52" height="6" rx="3" fill="#bdb6a6"/><rect x="17" y="36" width="54" height="6" rx="3" fill="#bdb6a6"/>' +
    '<rect x="17" y="48" width="48" height="6" rx="3" fill="#bdb6a6"/><rect x="17" y="60" width="54" height="6" rx="3" fill="#bdb6a6"/>' +
    '<rect x="17" y="72" width="50" height="6" rx="3" fill="#bdb6a6"/><rect x="17" y="84" width="40" height="6" rx="3" fill="#bdb6a6"/>' +
    '<rect x="89" y="22" width="52" height="28" rx="3" fill="#e6e1d5"/><path d="m93 46 11-11 8 8 6-6 19 13" fill="none" stroke="#cfc4ad" stroke-width="2" stroke-linejoin="round"/>' +
    '<rect x="89" y="60" width="52" height="6" rx="3" fill="#bdb6a6"/><rect x="89" y="72" width="50" height="6" rx="3" fill="#bdb6a6"/>' +
    '<rect x="89" y="84" width="38" height="6" rx="3" fill="#bdb6a6"/>' +
    '<g class="vf" fill="none" stroke="#2f6b8f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M3 21V6h15M140 6h15v15M155 97v15h-15M18 112H3V97"/></g>' +
    '<rect class="fl" x="1" y="3" width="156" height="112" rx="8" fill="#fff"/>' +
    '<path d="M166 59h28m-8-7 8 7-8 7" fill="none" stroke="#5a564c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<rect x="206" y="6" width="120" height="106" rx="8" fill="#fff" stroke="#cfc9bb"/>' +
    '<rect class="ln" x="218" y="18" width="60" height="8" rx="3" fill="#1d1c17" opacity=".75"/>' +
    '<rect class="ln d1" x="218" y="36" width="96" height="7" rx="3" fill="#bdb6a6"/>' +
    '<g class="ln d2"><rect x="218" y="54" width="34" height="7" rx="3" fill="#bdb6a6"/><rect x="294" y="54" width="20" height="7" rx="3" fill="#bdb6a6"/></g>' +
    '<g class="gp"><line x1="256" y1="61" x2="290" y2="61" stroke="#1d1c17" stroke-width="1.6"/><rect x="258" y="50" width="30" height="8" rx="3" fill="#76d662" opacity=".55"/></g>' +
    '<rect class="ln d3" x="218" y="72" width="96" height="7" rx="3" fill="#bdb6a6"/><rect class="ln d3" x="218" y="90" width="70" height="7" rx="3" fill="#e6e1d5"/></svg>';
  var ICON_SHOT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M8 10h8M8 14h5"/></svg>';
  var ICON_UNDO = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
  var ICON_PAGE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6M9 9h2"/></svg>';
  var ICON_ERASE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>';
  // карандаш над строкой — что пишет ученик на этом листе; ключ — лист с ответами; страница — вид листа (ICON_PAGE)
  var ICON_PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7.4 18.6a2 2 0 0 1-.9.5l-2.9.8.8-2.9a2 2 0 0 1 .5-.8z"/></svg>';
  var ICON_KEY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2 2"/></svg>';
  var ICON_HOME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg>';
  var ICON_UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m-5 5 5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>';
  var ICON_PHONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>';
  // «перетащи картинку сюда» — пунктирная рамка, картинка и стрелка вниз, без слов
  var ICON_DROP = '<svg viewBox="0 0 120 56" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<rect x="2" y="14" width="116" height="40" rx="8" stroke-dasharray="5 4"/><rect x="44" y="24" width="32" height="22" rx="3"/>' +
    '<path d="m48 42 7-7 5 5 4-4 8 6"/><circle cx="68" cy="30" r="2"/><path d="M60 2v14m-5-5 5 5 5-5"/></svg>';
  var ICON_HAND = '<svg class="hand" viewBox="0 0 24 24" fill="#fff" stroke="#1d1c17" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M18 11V10a2 2 0 0 0-4 0M14 10V9a2 2 0 0 0-4 0v1M10 9.5V4a2 2 0 0 0-4 0v10"/>' +
    '<path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-6-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>';
  var ICON_CAM = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>';
  // адрес воркера чтения фото (backend/worker.js, развёртывание — backend/DEPLOY.md)
  var OCR_URL = 'https://fill.fanarlabs.com';   // свой домен (28.09), см. background.js
  // ИИ не ответил: нет сети, воркер не отвечает, сбой у Anthropic (29.09). «…is not switched on yet» писали, пока воркера не было, — в 1.0.0 это неправда
  var AI_DOWN = 'AI is temporarily unavailable — try again in a few minutes.';
  // события GA4 (track.js, 1.0.1; DECISIONS 29.09): на стендах track.js может не быть — тогда молчим
  function track(name, p) { if (root.fibTrack) root.fibTrack(name, p || {}); }
  // вход листа — по подписи origin (одно имя с глаголом жеста, 27.09). Имя метки не «source»: 🔶 GA4 может счесть его источником трафика
  function entryOf(o) {
    return o === 'Highlighted text' ? 'marker' : o === 'Whole page' ? 'page' : o === 'Your text' ? 'paste' : o === 'From a photo' ? 'photo'
      : o === 'Screenshot of the page' ? 'screenshot' : o === 'From your phone' ? 'phone' : /^Generated/.test(o || '') ? 'generate' : 'other';
  }
  // почему ИИ не ответил — грубо, по тексту ошибки воркера (backend/worker.js, MSG_*); сам текст в GA4 не уходит
  function whyOf(e) {
    e = String(e || '');
    return e === 'offline' ? 'network' : /limit|paused|too many/i.test(e) ? 'limit'
      : /returned an error|could not reach|not set up|not found|unavailable/i.test(e) ? 'unavailable' : 'other';
  }

  // экспорт — кто что просит: PORTRETY.md
  var ACTIONS = [
    { k: 'pdf', name: 'PDF', sub: 'Downloads a PDF file — ready to print or send' },
    { k: 'print', name: 'Print', sub: 'Opens the sheet with the print dialog' },
    { k: 'word', name: 'Word (.docx)', sub: 'Downloads a file you can edit in Word' },
    { k: 'copy', name: 'Copy', sub: 'Paste it into Google Docs, Word, Classroom…' },
    { k: 'docs', name: 'Google Docs', sub: 'Copies the sheet — you paste it into a new Google Doc' }
    // Moodle (Cloze) — спящий с 27.09 (слово автора: «нужен ли этот экспорт вообще?» → убрать из v1); код в exportAction и export.js
  ];

  function saveFile(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  /* Выгрузка — одна для панели и окна превью (автор 24.09: «чтобы это меню заканчивалось так же, как базовый экран»):
     та же кнопка «PDF ▾», то же меню, тот же запомненный выбор. ui: {toast, modal, shadow}; oo — опции выхода; letter — бумага Letter. */
  function exportAction(k, model, oo, letter, ui) {
    if (!F.listGaps(model).length) return;
    // имя файла — о чём лист (голос разведки 27.09: «в названии файла — о чём он»): заголовок, без него — первые слова текста
    var first = ((model[0] && model[0].text) || '').replace(/[^\w' -]+/g, ' ').trim().split(/\s+/).slice(0, 6).join(' ');
    var name = (oo.title || first || 'Fill in the gaps').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 80);
    var nLv = oo.levels && oo.levels.length > 1 ? oo.levels.length : 0, lvName = name + (nLv ? ' — ' + nLv + ' levels' : '');
    /* Ключ — всегда своим файлом тем же щелчком (автор 27.09): часть ученика уходит туда, куда выбрал учитель (PDF, буфер для Docs и Copy),
       ключ — PDF в Загрузки. Так всё, что видно в ленте, доставлено, а в документ ученика ключ через нас не попадёт (голос #18: ключ ушёл
       ученикам копией Doc в Classroom). Раньше у Copy и Docs ключ был второй кнопкой в тосте — автор не нашёл его: «answer key не попадает
       в буфер». Word и Print — мастер учителя, ключ там на своей странице, как было */
    var noKey = function (o) { var r = {}; for (var x in o) r[x] = o[x]; r.key = ''; return r; };
    var hasKey = !!F.keyForm(oo);
    var keyPdf = function () {
      if (!hasKey) return;
      var ko = noKey(oo); ko.key = oo.key; ko.keyOnly = true;
      saveFile(new Blob([F.pdfBytes(model, ko, letter)], { type: 'application/pdf' }), name + ' — answer key.pdf');
    };
    if (k === 'pdf') {
      // PDF сразу файлом, без окна печати (автор 23.09)
      // одним щелчком — два файла: листы без ответов (их можно слать ученикам) и ключ отдельно (автор 27.09: «проще скачать всё сразу… если
      // будет думать, что всё скачалось, а там один лист — подведёт»). Со страницы расширения Chrome пускает оба без вопроса
      // (исходники Chromium: chrome-extension — в списке разрешённых для нескольких загрузок; разведка 27.09, живьём — проба автора)
      // Ключ — первым, лист — следом (автор 28.09: «самый верхний файл — файл с заданием»): и лента загрузок Chrome, и Загрузки по дате
      // ставят новейшее сверху. Пауза — чтобы лист был новее ключа и в Finder, где время — по началу загрузки
      var sheetPdf = new Blob([F.pdfBytes(model, noKey(oo), letter)], { type: 'application/pdf' });
      keyPdf();
      setTimeout(function () { saveFile(sheetPdf, lvName + '.pdf'); }, hasKey ? 400 : 0);
      ui.toast(hasKey ? 'Two PDFs are in your Downloads: the sheets and the answer key.' : 'The PDF is in your Downloads.');
    } else if (k === 'print') {
      // поля страницы при печати — чтобы принтер не резал край (голоса TpT 24.09: «обрезается начало каждой строки»)
      var ph = '<style>@page{size:' + (letter ? 'letter' : 'A4') + ';margin:16mm}</style>' + F.sheetFromModel(model, oo);
      if (!openSheet(ph, oo.title, ui.shadow)) ui.toast('Could not open the sheet — tell us what browser you use.');
    } else if (k === 'word') {
      saveFile(new Blob(F.docxBytes(model, oo, letter), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), lvName + '.docx');
      ui.toast('The Word file is in your Downloads.');
    } else if (k === 'copy') {
      var c = F.copyHtml(model, oo);
      writeClip(c.html, c.text).then(function (ok) {
        if (!ok) { ui.toast('This page does not allow copying — try Word or Print.'); return; }
        keyPdf();
        ui.toast('Copied. Paste it into Google Docs, Word or Classroom: Ctrl+V (⌘V on a Mac).' + (hasKey ? ' The answer key is in your Downloads.' : ''));
      });
    } else if (k === 'docs') {
      /* Честно, без сюрприза «пустой документ» (поймано автором 23.09): лист уже в буфере — сначала говорим, что делать в Docs,
         и только по кнопке открываем новый документ. Прямая запись в Drive — надстройкой Docs в v1.5 (решено 24.09). */
      var d = F.copyHtml(model, oo);
      writeClip(d.html, d.text).then(function (ok) {
        if (!ok) { ui.toast('This page does not allow copying — try Word or PDF.'); return; }
        keyPdf();
        /* Разрыв страницы Google Docs при вставке не принимает никакой (разведка 27.09: разбор вставки в коде самого Docs + проба автора) —
           несколько листов встают подряд, каждый со своим заголовком; новую страницу учитель ставит сам, Ctrl+Enter. Word-файл, открытый в Docs,
           разрывы сохраняет */
        ui.modal('<b>The sheet is copied.</b> A new Google Doc will open — click in it and press <b>Ctrl+V</b> (<b>⌘V</b> on a Mac).' +
          (nLv ? '<br>To start each sheet on a new page, click before its title and press <b>Ctrl+Enter</b> (<b>⌘+Enter</b> on a Mac).' : '') +
          (hasKey ? '<br>The answer key is in your Downloads as a PDF.' : ''),
          'Open Google Docs', function () { root.open('https://docs.new', '_blank'); });
      });
    } else if (k === 'moodle') {                                   // спящий: пункта в меню нет (27.09)
      writeClip(null, F.moodleCloze(model, oo)).then(function (ok) {
        ui.toast(ok ? 'Copied for Moodle: add a question “Embedded answers (Cloze)” and paste it into “Question text”.' : 'This page does not allow copying.');
      });
    }
  }
  function exportMarkup() {
    return '<div class="menu" hidden>' + ACTIONS.map(function (a) {
      return '<button class="mi" data-a="' + a.k + '"><b>' + a.name + '</b><span>' + a.sub + '</span></button>';
    }).join('') + '</div><div class="toast" hidden></div>' +
      '<div class="rcard" hidden><div class="rbox"><button class="rx" title="Not now — we’ll ask again after your next sheet">×</button>' +
      '<p class="rq">Enjoying it so far?</p><div class="rst"></div>' +
      '<p class="rthx" hidden>Thank you! Now pick the stars once more on the store page and post your review.</p></div></div>' +
      '<div class="pf"><div class="count"></div><button class="rlink" title="Rate Fill in the Blank Generator">★ Rate us</button><div class="split"><button class="act go"></button><button class="act more" title="More ways to save">▾</button></div></div>';
  }
  // кнопка «PDF ▾»: главное действие и меню стрелки; выбранное запоминается (как в ExportGPT) — одно на панель и окно превью
  function wireExport(scope, run) {
    var q = function (x) { return scope.querySelector(x); }, current = 'pdf';
    function setAction(k) {
      var a = ACTIONS.filter(function (x) { return x.k === k; })[0] || ACTIONS[0];
      current = a.k; q('.go').textContent = a.name;
    }
    function go(k) {
      setAction(k);
      try { chrome.storage.local.set({ fibExport: k }); } catch (e) { /* стенд без chrome.storage */ }
      run(k);
    }
    q('.go').onclick = function () { go(current); };
    q('.more').onclick = function (e) { e.stopPropagation(); q('.menu').hidden = !q('.menu').hidden; };
    [].forEach.call(scope.querySelectorAll('.mi'), function (b) { b.onclick = function () { q('.menu').hidden = true; go(b.dataset.a); }; });
    scope.addEventListener('click', function (e) {
      if (!q('.menu').hidden && e.target.closest && !e.target.closest('.menu') && !e.target.closest('.more')) q('.menu').hidden = true;
    });
    setAction('pdf');
    try {
      chrome.storage.local.get(['fibExport'], function (r) { if (r && r.fibExport) setAction(r.fibExport); });
      chrome.storage.onChanged.addListener(function (ch) { if (ch.fibExport) setAction(ch.fibExport.newValue); });
    } catch (e) { /* стенд */ }
  }
  function toastIn(scope) {
    var t = scope.querySelector('.toast'), tm = 0;
    return function (msg) { t.textContent = msg; t.hidden = false; clearTimeout(tm); tm = setTimeout(function () { t.hidden = true; }, 7000); };
  }
  function modalIn(scope) {
    return function (html, btn, onOk) {
      var m = document.createElement('div');
      m.className = 'modal';
      m.innerHTML = '<div class="mbox"><p>' + html + '</p><div class="mbtns"><button class="act mok">' + btn + '</button>' +
        '<button class="eye mno">Close</button></div></div>';
      scope.appendChild(m);
      m.querySelector('.mok').onclick = function () { m.remove(); onOk(); };
      m.querySelector('.mno').onclick = function () { m.remove(); };
    };
  }

  /* Настройки страницы листа → опции выхода. Одни и те же для панели и окна превью. pg — запомненные настройки (fibPage2).
     pg.style — пресет печати, pg.custom — свои правки поверх него {font, pt, lead — интервал в долях размера} или null;
     pg.marks — значки листов при ×3: 'shapes' ○ □ △ · 'open' Mild · Spicy · Hot · 'none' ничего. */
  function isLetter(pg) { return pg.paper ? pg.paper === 'letter' : /^(en|es)-(US|CA)$/i.test(navigator.language || ''); }
  function applyPage(o, pg, nGaps) {
    o.key = pg.key === 'none' ? '' : pg.key === true ? 'text' : pg.key; o.styleKey = pg.style; o.bankPos = pg.bankPos;
    o.styleOver = pg.custom || null; o.markMode = pg.marks || 'shapes';
    o.head = { name: pg.name, klass: pg.klass, date: pg.date };
    // строка источника — по желанию, по умолчанию выключена (автор 24.09: «источник внизу — нет настройки убрать; по дефолту убирай»)
    o.source = pg.source ? o.src || '' : '';
    // пример нужен, когда пропусков хотя бы два: иначе ученику нечего вписывать
    o.example = !!pg.example && nGaps >= 2;
    return o;
  }

  /* ——— Миниатюры страниц: лента в панели и навигатор окна превью (автор 24.09: «превью важно с самого начала — мини-версию на первый
     экран… каждое кликабельно и открывает окно превью на своей позиции»). Рисуются тем же расчётом, что PDF.
     Подпись: уровень — значком сложности (учителю: полоски как у сигнала, 1–3), лист — Sheet, ключ — Key. На бумаге у ученика — ○ □ △. */
  function meterSvg(i, px) {
    var b = [[1, 8, 4], [6, 5, 7], [11, 2, 10]];
    return '<svg class="mt" width="' + px + '" height="' + px + '" viewBox="0 0 15 13" aria-label="' + ['Easier', 'Middle', 'Harder'][i] + '">' +
      b.map(function (r, k) { return '<rect x="' + r[0] + '" y="' + (r[1] + 1) + '" width="3.4" height="' + r[2] + '" rx=".8" fill="currentColor"' + (k > i ? ' opacity=".28"' : '') + '/>'; }).join('') + '</svg>';
  }
  var LV_WORD = ['Easy', 'Medium', 'Hard'];
  function pageCaps(d, noMarks) {
    var cnt = {}, seen = {};
    d.pages.forEach(function (p) { var k = p.label || 'sheet'; cnt[k] = (cnt[k] || 0) + 1; });
    return d.pages.map(function (p) {
      var k = p.label || 'sheet', lv = p.lvl == null ? -1 : p.lvl; seen[k] = (seen[k] || 0) + 1;
      var no = cnt[k] > 1 ? '<i>' + seen[k] + '</i>' : '';
      // уровень: полоски и слово — учителю; значок, который увидит ученик на этом листе, — рядом, бледно
      if (lv >= 0) return '<span class="stars">' + STARS[lv] + '</span>' + no + (noMarks ? '' : '<em>' + F.esc(k) + '</em>');
      return '<span>' + (k === 'key' ? 'Key' : 'Sheet') + '</span>' + no;
    });
  }
  // el — ряд карточек; h — высота страницы в px; cur — выделенная страница; hot(i) — подсветка «это сейчас в окне»; pick(i) — клик
  // noMarks — без значка, который увидит ученик (○ □ △): в ленте панели только звёзды; в окне листа значок есть — он печатается на листе
  function renderThumbs(el, d, h, cur, hot, pick, noMarks) {
    var caps = pageCaps(d, noMarks), dpr = root.devicePixelRatio || 1, w = Math.round(h * d.W / d.H), x = el.scrollLeft;
    el.innerHTML = d.pages.map(function (p, i) {
      return '<button class="pcard' + (i === cur ? ' cur' : '') + (hot && hot(i) ? ' hot' : '') + '" data-i="' + i + '" title="Open this page">' +
        '<span class="pimg"><canvas width="' + Math.round(w * dpr) + '" height="' + Math.round(h * dpr) + '" style="width:' + w + 'px;height:' + h + 'px"></canvas>' +
        '<b class="zi">' + ICON_ZOOM + '</b></span><span class="pcap">' + caps[i] + '</span></button>';
    }).join('');
    [].forEach.call(el.querySelectorAll('.pcard'), function (b) {
      var i = +b.dataset.i;
      F.drawPdfPage(b.querySelector('canvas').getContext('2d'), d, i, h / d.H * dpr);
      b.onclick = function () { pick(i); };
    });
    el.scrollLeft = x;
  }

  /* ——— Окно превью (автор 24.09: «лист целиком, во весь рост… каруселью… настройки компактнее, без скролла»; второй круг: «карусель над
     листом, чтобы читалась и нажималась» · «кнопку скачивания убери — дублирует основную» · «поменял формат ключа — открывай этот лист» ·
     «настройки — как панель звукового плагина: крутилки, кнопки, классная эргономика»). Рисует настоящие страницы PDF.
     cfg: {getData() → {model, o, letter, view}, pg, start, onSettings(pg), onClose} */
  var ICON_ZOOM = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
  var DEV_ICONS = {
    ktext: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="1.5" fill="#fff" stroke="currentColor" stroke-width="1.5"/><path d="M8 8h3M8 12h8M8 16h5" stroke="currentColor" stroke-width="1.2"/><path d="M12 8h4M14 16h2" stroke="#2f8f22" stroke-width="2.4"/></svg>',
    klist: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="1.5" fill="#fff" stroke="currentColor" stroke-width="1.5"/><circle cx="8.6" cy="8" r="1" fill="currentColor"/><circle cx="8.6" cy="12" r="1" fill="currentColor"/><circle cx="8.6" cy="16" r="1" fill="currentColor"/><path d="M11 8h5M11 12h5M11 16h4" stroke="#2f8f22" stroke-width="2"/></svg>',
    knone: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="1.5" fill="#fff" stroke="currentColor" stroke-width="1.5"/><path d="M4 21 20 3" stroke="currentColor" stroke-width="1.5"/></svg>'
  };
  // мини-страницы на плитках стиля: строки разного размера и плотности — чем стили отличаются, видно без слов (макет 25.09, ?s=c)
  var MINI = {
    std: '<rect x="6" y="6" width="16" height="2.4" fill="#333"/><rect x="6" y="11" width="28" height="4" fill="none" stroke="#555" stroke-width=".6"/>' +
      '<g fill="#999"><rect x="6" y="19" width="28" height="1.4"/><rect x="6" y="23" width="26" height="1.4"/><rect x="6" y="27" width="28" height="1.4"/>' +
      '<rect x="6" y="31" width="22" height="1.4"/><rect x="6" y="35" width="27" height="1.4"/><rect x="6" y="39" width="20" height="1.4"/></g>',
    young: '<rect x="6" y="6" width="20" height="3.2" fill="#333"/><rect x="6" y="12" width="28" height="6" fill="none" stroke="#555" stroke-width=".7"/>' +
      '<g fill="#999"><rect x="6" y="23" width="28" height="2.2"/><rect x="6" y="31" width="25" height="2.2"/><rect x="6" y="39" width="28" height="2.2"/>' +
      '<rect x="6" y="47" width="18" height="2.2"/></g>',
    compact: '<rect x="6" y="5" width="14" height="2" fill="#333"/><rect x="6" y="9" width="28" height="3.2" fill="none" stroke="#555" stroke-width=".5"/>' +
      '<g fill="#999"><rect x="6" y="15" width="28" height="1"/><rect x="6" y="18" width="27" height="1"/><rect x="6" y="21" width="28" height="1"/>' +
      '<rect x="6" y="24" width="26" height="1"/><rect x="6" y="27" width="28" height="1"/><rect x="6" y="30" width="25" height="1"/><rect x="6" y="33" width="28" height="1"/>' +
      '<rect x="6" y="36" width="22" height="1"/><rect x="6" y="39" width="27" height="1"/></g>'
  };
  function miniPage(s) {
    return '<svg class="mp" width="34" height="48" viewBox="0 0 40 56"><rect x=".4" y=".4" width="39.2" height="55.2" fill="#fff" stroke="#8a8579" stroke-width=".8"/>' +
      MINI[s] + '</svg>';
  }
  var LOCK = '<svg class="lk" viewBox="0 0 8 10"><rect x=".5" y="4.3" width="7" height="5.2" rx="1" fill="currentColor"/><path d="M2 4.5V3a2 2 0 0 1 4 0v1.5" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>';
  // SYS объявлен в начале файла: им пользуются и стили панели (форма Generate), и стили окна листа
  var PV_CSS = [
    '.pv{position:fixed;inset:0;display:grid;grid-template-columns:minmax(0,1fr) clamp(300px,38vw,404px);grid-template-rows:auto minmax(0,1fr);background:#dfe4d8;',
    'font:14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;color:#1d1c17;z-index:2147483647}',
    '.pvbar{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;padding:7px 10px 7px 16px;background:#f7f2e7;border-bottom:1px solid #d6cfbf}',
    '.pvbar b{font-size:14.5px}',
    '.pvmain{position:relative;min-width:0;min-height:0;display:flex;flex-direction:column;align-items:center;padding:10px 56px 14px}',
    // навигатор страниц — над листом, миниатюрами (автор: «карусель над листом, чтобы читалась и нажималась»)
    '.pvnav{display:flex;gap:10px;max-width:100%;overflow-x:auto;padding:4px 4px 8px;scrollbar-width:thin;flex:none}.pvnav[hidden]{display:none}',
    '.pvstage{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}',
    '.pvstage canvas{box-shadow:0 2px 14px rgba(0,0,0,.2);background:#fff;display:block;flex:none}',
    '.parr{position:absolute;top:50%;width:40px;height:64px;margin-top:-20px;border:0;border-radius:10px;background:rgba(255,255,255,.75);',
    'box-shadow:0 1px 4px rgba(0,0,0,.15);font:400 34px/1 -apple-system,BlinkMacSystemFont,sans-serif;color:#1d1c17;cursor:pointer}',
    '.parr:hover{background:#fff}.parr:disabled{opacity:0;pointer-events:none}.parr.l{left:8px}.parr.r{right:8px}',
    /* пульт настроек (автор: «как панель звукового плагина — крутилки, кнопки, эргономика, и сразу стильно»; «учителя — какие они,
       что им понравится?»). Палитра «спокойного класса» — так учителя сами оформляют классы в 2025–26: тёплый крем, мягкий шалфей,
       терракотовый акцент, натуральные фактуры (лён, дерево). Деревянная щека — как у старых синтезаторов и школьной парты.
       Три внимания (автор 26.09: «размер печати — пресет, а не уровень»; макет 25.09, ?s=c): главное — плитки стиля печати; вторым планом —
       параметры стиля и модули листа; мелко внизу — редкое: значки уровней и бумага. */
    '.dev{position:relative;border-left:0;padding:10px 11px 10px 25px;overflow:auto;display:flex;flex-direction:column;gap:7px;-webkit-user-select:none;user-select:none;',
    'background:' + WEAVE + ',' + LINEN + '}',
    '.dev:before{content:"";position:absolute;left:0;top:0;bottom:0;width:14px;' + CHEEK + '}',
    // полоса прокрутки портила стык окна и боковой панели (автор 26.09) — колонка крутится колесом и тачпадом, полосы не видно
    '.dev{scrollbar-width:none}.dev::-webkit-scrollbar{display:none}',
    // вкладки Exercise · Page — как клавиши пульта, крупнее: это первое, что читает глаз справа от листа
    // закладки папки (автор 26.09): открытая — того же цвета, что папка, и заходит в неё; закрытые — темнее, ниже и за папкой
    '.tabs{display:flex;gap:4px;align-items:flex-end;flex:none;margin-bottom:-8px}',
    '.tabs .tab{position:relative;z-index:0;height:36px;margin-top:5px;border:1px solid #cbbfa7;border-bottom:0;border-radius:11px 11px 0 0;color:#7a7466;',
    'background:linear-gradient(180deg,#ece5d6,#e0d7c3);box-shadow:inset 0 -5px 6px -4px rgba(60,40,15,.22);transform:none;transition:background .15s,height .12s,margin .12s}',
    '.tabs .tab:hover{color:#3b3a32}',
    '.tabs .tab.on{z-index:3;height:42px;margin-top:0;background:#fbf8f0;color:#2f4a26;border-color:#cbbfa7;transform:none;box-shadow:0 -1px 3px rgba(60,40,15,.08)}',
    '.fold{position:relative;z-index:1;display:flex;flex-direction:column;gap:7px;padding:9px 8px 9px;border:1px solid #cbbfa7;border-radius:12px;',
    'background:linear-gradient(180deg,#fbf8f0,#f2ede1);box-shadow:0 2px 0 #c9bca3,0 5px 12px rgba(60,40,15,.1)}',
    '.fold.at0{border-top-left-radius:3px}.fold.at1{border-top-right-radius:3px}',
    '.tab{flex:1;padding:9px 6px 8px;border:1px solid #cbbfa7;border-radius:10px;background:linear-gradient(180deg,#fffdf7,#f1eadc);box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;',
    'cursor:pointer;font:700 13px/1 ' + SYS + ';color:#3b3a32;letter-spacing:.2px;display:grid;place-items:center}.tab svg{width:21px;height:21px}',
    '.tab.on{background:linear-gradient(180deg,#f3f8ee,#d9e8cd);border-color:#8fb27d;color:#2f4a26;transform:translateY(1px);box-shadow:0 1px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset}',
    '.tx,.tp{display:flex;flex-direction:column;gap:7px}.tx[hidden],.tp[hidden]{display:none}',
    '.exm .gal{display:flex;flex-direction:column;gap:6px;margin-top:0}',
    // таблица видов (28.09, макет C): светодиод · картинка · вид · вариант · сколько слов; выбранная строка — шалфей, в ней варианты
    '.exm .gh,.exm .xcard{display:grid;grid-template-columns:7px 64px minmax(0,1fr) minmax(0,1fr) 30px;align-items:center;gap:0 8px}',
    // узкое окно листа (проход стенда 29.09: «BRACKETS» наезжал на «(go)», «WORD FORMATION» — на «end of the line»): имя вида целым словом
    // не влезает в полстолбца — вариант уходит строкой под имя, столбца «Version» нет; имя не режем — оно и есть подпись (KOD 28.09)
    '.exm .gal{container-type:inline-size}',
    '@container (max-width:310px){.exm .gh,.exm .xcard{grid-template-columns:7px 64px minmax(0,1fr) 30px}.exm .gh span:nth-child(4){display:none}',
    '.exm .xcard .led,.exm .xcard .xi{grid-row:1/3}.exm .xcard .nm{grid-column:3;grid-row:1;align-self:end}',
    '.exm .xcard .ver{grid-column:3;grid-row:2;align-self:start}.exm .xcard .fit{grid-column:4;grid-row:1/3}}',
    '.exm .gh{padding:0 9px 0 9px;font:700 8px/1.2 ' + SYS + ';letter-spacing:.8px;text-transform:uppercase;color:#8a8579}.exm .gh span:last-child{text-align:right}',
    '.exm .ggrp{display:flex;gap:6px;align-items:center;margin:4px 2px 0;font:700 8.5px/1.2 ' + SYS + ';letter-spacing:.8px;text-transform:uppercase;color:#8a8579}',
    '.exm .ggrp:after{content:"";flex:1;border-top:1px dashed #c9bfab}',
    '.exm .xcard{min-height:0;width:100%;padding:5px 9px 5px 8px;text-align:left;justify-content:initial}',
    '.exm .xcard .led{width:7px;height:7px;border-radius:50%;background:#cfc4ad}',
    '.exm .xcard .xi{display:block;color:#1d1c17}.exm .xcard .xi svg{display:block;width:64px;height:36px}',
    '.exm .xcard .nm{font:700 10.5px/1.15 ' + SYS + ';letter-spacing:.5px;text-transform:uppercase;color:#3b3a32}',
    '.exm .xcard .ver{font:500 10.5px/1.25 ' + SYS + ';color:#6f6a5c}',
    '.exm .xcard .fit{justify-self:end;font:700 12px/1 ' + SYS + ';color:#5b7152;background:none;padding:0;border-radius:0}',
    '.exm .xcard .fit.part{color:#a4573a}.exm .xcard .fit.none{color:#8a8579}.exm .xcard .tag{position:static;font-size:7.5px}',
    '.exm .xcard .fit.wait{display:inline-flex;gap:2px;align-items:center;height:12px}',
    '.exm .xcard .fit.wait i{width:3.5px;height:3.5px;border-radius:50%;background:#8a8579;opacity:.25;animation:fibwait 1.1s infinite}',
    '.exm .xcard .fit.wait i:nth-child(2){animation-delay:.18s}.exm .xcard .fit.wait i:nth-child(3){animation-delay:.36s}',
    '.exm .xrow.on .fit.wait i{background:#2f4a26}',
    '@keyframes fibwait{0%,70%,100%{opacity:.25}35%{opacity:1}}',
    '.exm .xcard:disabled .xi{color:#8a8579}',
    '.exm .xrow.on{border:1px solid #8fb27d;border-radius:10px;background:linear-gradient(180deg,#f3f8ee,#d9e8cd);box-shadow:0 1px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset;',
    'transform:translateY(1px);padding-bottom:8px}',
    '.exm .xrow.on .xcard{border:0;background:none;box-shadow:none;transform:none}',
    '.exm .xrow.on .led{background:#46c233;box-shadow:0 0 6px 1px rgba(70,194,51,.7)}',
    '.exm .xrow.on .nm{color:#2f4a26}.exm .xrow.on .xi{color:#1f3419}',
    '.exm .xrow.on .vs-sl,.exm .xrow.on .vs-keys,.exm .xrow.on .xtra{margin:6px 10px 0}',
    '.lvt .xi{display:block;color:#3b3a32}.lvt .xi svg{display:block;width:40px;height:24px}.lvt.on .xi{color:#1f3419}',
    // ползунок с фиксаторами (варианты-линия): подписи и картинки над пазом, лампочка под выбранным, клин снизу — легче → труднее
    '.vs-sl{--n:3;--i:1;margin-top:9px;padding-top:7px;border-top:1px dashed #b9c6ad;-webkit-user-select:none;user-select:none}',
    '.vs-marks{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr))}',
    '.vs-pos{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:0;padding:1px 0 2px;border:0;background:none;cursor:pointer;color:#6f6a5c;font:inherit}',
    '.vs-pos small,.vs-key small{display:block;max-width:100%;font:600 8.5px/1.1 ' + SYS + ';color:#8a8579;white-space:nowrap}',
    '.vs-pos svg,.vs-key svg{display:block;width:48px;height:29px;transition:color .15s}',
    '.vs-pos:hover{color:#3b3a32}.vs-pos.on{color:#1f3419}.vs-pos.on small{color:#2f4a26}',
    '.vs-rail{position:relative;height:25px;margin:1px calc(50% / var(--n)) 0;cursor:pointer;touch-action:none}',
    '.vs-rail:before{content:"";position:absolute;left:-5px;right:-5px;top:6px;height:6px;border-radius:3px;background:linear-gradient(180deg,#cdbfa4,#e4dbc9);box-shadow:0 1px 2px rgba(60,40,15,.4) inset,0 1px 0 #fff}',
    '.vs-det{position:absolute;top:19px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:#cfc4ad;box-shadow:0 0 0 1px rgba(0,0,0,.08) inset}',
    '.vs-key.on .vs-led,.vs-det.on{background:#46c233;box-shadow:0 0 5px 1px rgba(70,194,51,.7)}',
    '.vs-knob{position:absolute;top:1px;left:calc(var(--i) * 100% / (var(--n) - 1));width:26px;height:16px;margin-left:-13px;box-sizing:border-box;border:1px solid #b5a88d;border-radius:4px;cursor:grab;',
    'background:repeating-linear-gradient(90deg,rgba(60,40,15,.16) 0 1px,transparent 1px 3px) 4px 4px/5px 8px no-repeat,repeating-linear-gradient(90deg,rgba(60,40,15,.16) 0 1px,transparent 1px 3px) 16px 4px/5px 8px no-repeat,linear-gradient(180deg,#fffdf7,#f1eadc);',
    'box-shadow:0 2px 0 #c9bca3,0 3px 6px rgba(60,40,15,.25),0 1px 0 #fff inset;transition:left .22s cubic-bezier(.3,1.45,.55,1)}',
    '.vs-knob:after{content:"";position:absolute;left:50%;top:2px;bottom:2px;width:2px;margin-left:-1px;border-radius:1px;background:#5b7152}',
    '.vs-knob:active,.vs-sl.drag .vs-knob{cursor:grabbing;transition:none}.vs-knob:focus-visible{outline:2px solid #5fbf4b;outline-offset:3px}',
    '.vs-ramp{height:4px;margin:1px calc(50% / var(--n)) 0;background:#cdbfa4;clip-path:polygon(0 100%,100% 0,100% 100%)}',
    // клавиши со светодиодом (варианты — не линия: свои слова или каждое 7-е)
    '.vs-keys{display:flex;gap:6px;margin-top:9px;padding-top:8px;border-top:1px dashed #b9c6ad}',
    '.vs-key{flex:1;min-width:0;position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 3px 5px;border:1px solid #cbbfa7;border-radius:8px;',
    'background:linear-gradient(180deg,#fffdf7,#f1eadc);box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;cursor:pointer;color:#3d3a33;font:inherit;transition:transform .08s,box-shadow .08s,background .15s}',
    '.vs-key:hover{border-color:#a99a7d}.vs-key:active{transform:translateY(2px);box-shadow:0 0 0 #c9bca3}',
    '.vs-key.on{background:linear-gradient(180deg,#f3f8ee,#d9e8cd);border-color:#8fb27d;color:#1f3419;transform:translateY(1px);box-shadow:0 1px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset}',
    '.vs-key.on small{color:#2f4a26}',
    '.vs-led{position:absolute;top:5px;left:5px;width:5px;height:5px;border-radius:50%;background:#cfc4ad;box-shadow:0 0 0 1px rgba(0,0,0,.08) inset}',
    '.pcard.kslot .pimg.gk{display:grid;place-items:center;width:44px;height:62px;border:1.5px dashed #9fb38f;border-radius:3px;box-shadow:none;background:rgba(255,255,255,.4);color:#7d8a72}',
    '.pcard.kslot .pimg.gk svg{width:18px;height:18px}.pcard.kslot .pimg.gk b{font:700 15px/1 ' + SYS + ';margin-top:-2px}',
    '.km .keys{margin-top:2px}.km .hk{padding:14px 3px 9px}',
    '.xtra{margin-top:9px}.xtra .dl{font:700 9.5px/1.25 ' + SYS + ';letter-spacing:.6px;text-transform:uppercase;color:#7d8a72;margin-bottom:4px}',
    '.xin{width:100%;box-sizing:border-box;padding:6px 8px;border:1px solid #cbbfa7;border-radius:7px;background:#fffdf7;font:12.5px/1.3 ' + SYS + ';color:#1d1c17}',
    '.xin:focus{outline:2px solid #8fb27d;outline-offset:0}',
    '.lvtabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) 24px;gap:4px;align-items:end;margin-bottom:-1px}.lvtabs.n2{grid-template-columns:repeat(2,minmax(0,1fr)) 24px}',
    '.lvn{padding:0;border:1px solid #cbbfa7;border-radius:7px;background:linear-gradient(180deg,#fffdf7,#f1eadc);box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;cursor:pointer;',
    'font:700 16px/1 ' + SYS + ';color:#5b7152}.lvn:active{transform:translateY(2px);box-shadow:0 0 0 #c9bca3}',
    '.lvreset{border:1px solid #e3bda8;border-radius:6px;background:#f7e6db;color:#a4573a;padding:3px 7px 2px;margin:-4px 0;cursor:pointer;',
    'font:700 10.5px/1 ' + SYS + ';letter-spacing:.3px;text-transform:none;box-shadow:0 1.5px 0 #e3bda8}.lvreset:active{transform:translateY(1px);box-shadow:none}',
    '.lvt{position:relative;z-index:0;display:flex;flex-direction:column;align-items:center;gap:5px;padding:6px 2px 6px;margin-top:4px;border:1px solid #bfcdb2;border-bottom:0;',
    'border-radius:9px 9px 0 0;background:linear-gradient(180deg,#e5ebdc,#dae3cf);box-shadow:inset 0 -5px 6px -4px rgba(40,60,20,.2);cursor:pointer;min-width:0}',
    '.lvt b{font:700 11px/1 ' + SYS + ';letter-spacing:1px;color:#5b7152}.lvt .xp{font-size:9.5px;max-width:100%;flex-wrap:wrap;justify-content:center;white-space:normal;row-gap:2px}',
    '.lvt.on{z-index:3;margin-top:0;padding-bottom:10px;border-color:#9fb38f;background:#f6f9f2;box-shadow:none}',
    '.lvn{margin-bottom:5px;height:26px}',
    '.lvfold{position:relative;z-index:1;border:1px solid #9fb38f;border-radius:8px;background:#f6f9f2;padding:8px 7px 7px}.lvfold.at0{border-top-left-radius:2px}',
    '.mod{background:linear-gradient(180deg,#e9efe2,#dde6d4);border:1px solid #c3cfb7;border-radius:11px;padding:7px 8px 8px;box-shadow:0 1px 0 rgba(255,255,255,.7) inset,0 1px 2px rgba(60,50,30,.08)}',
    '.mod h4{margin:0 0 6px;display:flex;justify-content:space-between;align-items:center;min-height:11px;font:700 10.5px/1 ' + SYS + ';letter-spacing:1.4px;text-transform:uppercase;color:#5b7152}',
    '.mod h4 i{font-style:normal;font-weight:600;font-size:10px;letter-spacing:.6px;color:#8a947f}',
    '.mod h4 i.cu{color:#a4573a;background:#f7e6db;border:1px solid #e3bda8;border-radius:4px;padding:2px 5px 1px;letter-spacing:.8px;margin:-3px 0}',
    '.keys{display:flex;gap:6px}',
    '.hk{flex:1;min-width:0;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:10px 3px 6px;',
    'border:1px solid #cbbfa7;border-radius:8px;background:linear-gradient(180deg,#fffdf7,#f1eadc);box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;cursor:pointer;',
    'font:600 11.5px/1.1 ' + SYS + ';color:#3b3a32;text-align:center;transition:transform .08s,box-shadow .08s,background .15s}',
    '.hk:hover{border-color:#a99a7d}.hk:active{transform:translateY(2px);box-shadow:0 0 0 #c9bca3}',
    '.hk.on{background:linear-gradient(180deg,#f3f8ee,#d9e8cd);border-color:#8fb27d;color:#2f4a26;transform:translateY(1px);box-shadow:0 1px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset}',
    '.hk .led,.tile .led{position:absolute;top:4px;left:4px;width:6px;height:6px;border-radius:50%;background:#cfc4ad;box-shadow:0 0 0 1px rgba(0,0,0,.08) inset}',
    '.hk.on .led,.tile.on .led{background:#46c233;box-shadow:0 0 6px 1px rgba(70,194,51,.7)}',
    '.hk svg{width:21px;height:21px;color:#3d3a33}.hk:disabled{opacity:.4;cursor:not-allowed}.hk:disabled:hover{border-color:#cbbfa7}',
    // малые клавиши: шрифт, значки уровней, бумага — светодиод слева, подпись в строку
    '.hk.sm{flex:none;flex-direction:row;gap:3px;padding:4px 7px 4px 14px;font-size:10.5px;white-space:nowrap;box-shadow:0 1.5px 0 #c9bca3,0 1px 0 #fff inset}',
    '.hk.sm.on{box-shadow:0 .5px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset}',
    '.hk.sm .led{width:5px;height:5px;left:5px;top:50%;margin-top:-2.5px}',
    '.hk .lk{width:7px;height:9px;opacity:.75}',
    // плитки стиля печати — главное на пульте: крупно, с мини-страницей
    '.tiles{display:flex;gap:7px}',
    '.tile{flex:1;min-width:0;position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 2px 6px;border:1px solid #cbbfa7;border-radius:9px;',
    'background:linear-gradient(180deg,#fffdf7,#f1eadc);box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;cursor:pointer;color:#3b3a32;font:700 12px/1.15 ' + SYS + ';',
    'transition:transform .08s,box-shadow .08s,background .15s}',
    '.tile:hover{border-color:#a99a7d}.tile:active{transform:translateY(2px);box-shadow:0 0 0 #c9bca3}',
    '.tile.on{background:linear-gradient(180deg,#f3f8ee,#d9e8cd);border-color:#8fb27d;color:#2f4a26;transform:translateY(1px);box-shadow:0 1px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset}',
    '.tile .led{top:6px;left:6px}',
    '.tile .mp{display:block;margin-bottom:3px;filter:drop-shadow(0 1px 1px rgba(60,40,15,.18))}',
    '.tile small{font:400 9.5px/1.1 ' + SYS + ';color:#6f6a5c;white-space:nowrap}.tile.on small{color:#4f6a45}',
    // параметры стиля — вторым планом, под чертой: шрифт клавишами, размер и интервал — малыми крутилками
    '.prm{display:grid;grid-template-columns:1fr 1fr;gap:7px 8px;margin-top:8px;padding-top:7px;border-top:1px dashed #b9c6ad}',
    '.prm .fnt{grid-column:1/-1;display:flex;align-items:center;gap:4px}.fnt .pl{width:36px;flex:none}',
    '.pl,.third b{font:700 9.5px/1 ' + SYS + ';letter-spacing:1px;text-transform:uppercase;color:#7d8a72}',
    '.pk{display:flex;flex-direction:column;align-items:center;gap:3px}',
    // дуга значения вокруг крутилки: где ручка в своём диапазоне (как у крутилок звуковых плагинов)
    '.kw{position:relative;width:48px;height:48px;display:grid;place-items:center}',
    '.kw:before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from -135deg,#c46f4c 0 var(--a),#cbbfa7 var(--a) 270deg,transparent 270deg);',
    '-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2.5px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2.5px));opacity:.85}',
    '.kb{position:relative;width:36px;height:36px;border-radius:50%;border:1px solid #b5a88d;cursor:grab;touch-action:none;',
    'background:repeating-conic-gradient(from 0deg,rgba(0,0,0,.035) 0 4deg,transparent 4deg 8deg),radial-gradient(circle at 36% 30%,#fffdf6 0,#efe7d6 55%,#d3c6ab 100%);',
    'box-shadow:0 3px 6px rgba(60,40,15,.25),0 1px 0 #fff inset;transition:transform .12s ease-out}',
    '.kb:after{content:"";position:absolute;left:50%;top:3px;width:3px;height:11px;margin-left:-1.5px;border-radius:2px;background:#c46f4c;box-shadow:0 0 3px rgba(196,111,76,.5)}',
    '.kb:focus-visible{outline:2px solid #5fbf4b;outline-offset:5px}.kb:active{cursor:grabbing}',
    '.kv{font:600 10.5px/1 ' + SYS + ';color:#3b3a32}',
    // третье внимание: мелко, без модуля
    '.third{display:flex;flex-direction:column;gap:6px;padding:1px 2px 0}',
    '.trow{display:flex;flex-wrap:wrap;align-items:center;gap:4px}.trow b{color:#8a8579;margin-right:4px;white-space:nowrap}.trow.wide b{flex-basis:100%;margin:0 0 1px}',
    '.third .hk.sm{font-size:10px;padding:4px 6px 4px 13px}',
    // узко (боковая панель без окна): пульт под листом в две колонки
    '@media (max-width:620px){.pv{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto}.pvmain{padding:8px 44px}',
    '.dev{padding-left:12px;border-top:1px solid #cfc9bb;max-height:44vh}.dev:before{display:none}',
    '.dev .tp:not([hidden]){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:7px}.dev .tp .mod.ps,.dev .tp .third{grid-column:1/-1}.parr{width:32px}}'
  ].join('');
  // стили печати — пресеты (core.STYLES); видимое имя young — Large (автор 26.09)
  var STY = ['std', 'young', 'compact'], STY_NAME = { std: 'Standard', young: 'Large', compact: 'Compact' },
    STY_SUB = { std: 'everyday', young: 'young · new', compact: 'fewer pages' },
    STY_TIP = { std: 'Standard — clear print without serifs, room to write', young: 'Large — big print and long lines: young learners and beginners',
      compact: 'Compact — smaller serif print, fewer pages' };
  // малые крутилки параметров стиля: размер в пунктах и интервал в долях размера; px — сколько тянуть на один шаг
  var KNOBS = {
    pt: { min: 10, max: 18, step: 0.5, px: 12, name: 'Size', aria: 'Size of print', fmt: function (v) { return (Math.round(v * 10) / 10) + ' pt'; } },
    lead: { min: 1.4, max: 2.6, step: 0.1, px: 14, name: 'Spacing', aria: 'Line spacing', fmt: function (v) { return v.toFixed(1); } }
  };
  function mountPreview(host, cfg) {
    var ps = host.shadowRoot || host.attachShadow({ mode: 'open' }), pg = cfg.pg, idx = cfg.start || 0, drawT = 0, first = cfg.start == null, want = '';
    ps.innerHTML = '<style>' + CSS + PV_CSS + '</style><div class="pv"><div class="pvbar"><b>The sheet as it will print</b>' +
      '<button class="x" title="Close (Esc)">×</button></div>' +
      '<div class="pvmain"><div class="pvnav" hidden></div><div class="pvstage"><canvas></canvas></div>' +
      '<button class="parr l" title="Previous page (←)">‹</button><button class="parr r" title="Next page (→)">›</button></div>' +
      '<aside class="dev"><div class="tabs"><button class="tab" data-tab="ex" title="Exercise — what students do on this sheet" aria-label="Exercise">' + ICON_PEN + '</button>' +
      '<button class="tab" data-tab="page" title="Page — how the sheets look" aria-label="Page">' + ICON_PAGE + '</button></div>' +
      '<div class="fold at0"><div class="tx"></div><div class="tp" hidden></div></div></aside></div>';
    var $$ = function (q) { return ps.querySelector(q); };
    // клавиша: горит ли — решает sync() по pg (isOn), поэтому здесь только разметка
    function key(name, val, label, cls, title, icon, off) {
      return '<button class="hk' + (cls ? ' ' + cls : '') + '" data-k="' + name + '" data-v="' + val + '"' + (off ? ' disabled' : '') +
        (title ? ' title="' + title + '"' : '') + '><i class="led"></i>' + (icon ? DEV_ICONS[icon] : '') + '<span>' + label + '</span>' + (off === 'lock' ? LOCK : '') + '</button>';
    }
    function knob(q) {
      var K = KNOBS[q];
      return '<div class="pk"><span class="pl">' + K.name + '</span><div class="kw"><div class="kb" data-q="' + q + '" tabindex="0" role="slider" aria-label="' + K.aria +
        '" title="Drag up or right — more · click — one step"></div></div><span class="kv"></span></div>';
    }
    function styKey() { return STY.indexOf(pg.style) >= 0 ? pg.style : 'std'; }
    function curStyle() { return F.styleOf({ styleKey: styKey(), styleOver: pg.custom }); }
    function hasSchool() { return !!(F.hasSchoolFont && F.hasSchoolFont()); }
    // шрифт, которым лист печатается на самом деле: школьного нет — без засечек (так делает pdfout)
    function curFont() { var f = curStyle().font; return f === 'school' && !hasSchool() ? 'sans' : f; }
    function kval(q) { var st = curStyle(); return q === 'pt' ? st.pt : st.lead / st.pt; }
    function kang(K, v) { return -135 + 270 * Math.max(0, Math.min(1, (v - K.min) / (K.max - K.min))); }
    function boxOn(dt) {
      if (!dt || !dt.model || ghostKey) return false;
      var sets = F.sheetSets(dt.model, dt.o), p = shown;
      if (!p) { var q = F.pdfLayout(dt.model, dt.o, dt.letter).pages[idx]; p = q && { label: q.label === 'key' ? 'key' : 'sheet', lvl: q.lvl }; }
      if (!p || p.label === 'key') return false;
      var so = (p.lvl >= 0 && sets[p.lvl]) || sets[0];
      return !!(so && so.bank && so.bank !== 'off');
    }
    function isOn(k, v, src) {
      if (k === 'style') return !pg.custom && styKey() === v;
      if (k === 'font') return curFont() === v;
      if (k === 'key') return (pg.key === true ? 'text' : pg.key) === v;
      if (k === 'bank') return (pg.bankPos === 'bottom' ? 'bottom' : 'top') === v;
      if (k === 'paper') return (isLetter(pg) ? 'letter' : 'a4') === v;
      if (k === 'marks') return (pg.marks || 'shapes') === v;
      if (k === 'source') return !!pg.source && !!src;
      return !!pg[k];                                            // example, name, klass, date
    }
    // вкладка: окно открывается на Exercise (главное — что делает ученик); Page — вид листа. Панель может попросить нужную вкладку
    var tab = cfg.tab === 'page' ? 'page' : 'ex', exMine = null, ghostKey = false, wasKey = false;
    function onKeyPage() {
      if (ghostKey) return true;
      var dt = cfg.getData(); if (!dt || !dt.model) return false;
      var p = F.pdfLayout(dt.model, dt.o, dt.letter).pages[idx];
      return !!(p && p.label === 'key');
    }
    function showTab() {
      $$('.tx').hidden = tab !== 'ex'; $$('.tp').hidden = tab !== 'page';
      $$('.fold').className = 'fold at' + (tab === 'ex' ? 0 : 1);      // угол папки под открытой закладкой — прямой
      [].forEach.call(ps.querySelectorAll('.tab'), function (b) { b.classList.toggle('on', b.dataset.tab === tab); });
    }
    function exOf(dt) { return exMine || (dt && dt.ex); }
    // Exercise: при трёх уровнях — сверху три листа (★ · ★★ · ★★★) с картинкой их пропуска; ниже галерея для выбранного
    function exercise() {
      if (vsDrag) { vsDirty = true; return; }                     // тащат ручку — перерисуем после отпускания
      var a0 = ps.activeElement, fk = !a0 || !a0.classList ? '' : a0.classList.contains('vs-knob') ? '.vs-knob'
        : a0.dataset && a0.dataset.var ? '[data-var="' + a0.dataset.var + '"]' : a0.dataset && a0.dataset.card ? '[data-card="' + a0.dataset.card + '"]'
        : a0.dataset && a0.dataset.lv != null ? '[data-lv="' + a0.dataset.lv + '"]' : '';
      exerciseNow();
      if (fk) { var nf = $$('.tx ' + fk); if (nf && nf !== ps.activeElement) nf.focus(); }
    }
    function exerciseNow() {
      var dt = cfg.getData(), ex = exOf(dt), isKey = onKeyPage();
      var t1 = ps.querySelector('.tab[data-tab="ex"]');
      if (t1) { t1.innerHTML = isKey ? ICON_KEY : ICON_PEN; t1.title = isKey ? 'Answer key — how the answers are shown' : 'Exercise — what students do on this sheet'; }
      if (isKey) {
        $$('.tx').innerHTML = '<div class="mod km"><h4>Answer key</h4><div class="keys">' +
          key('key', 'text', 'In text', '', 'The whole text with the answers in place', 'ktext') + key('key', 'list', 'List', '', 'A numbered list of answers', 'klist') +
          key('key', 'none', 'None', '', 'No answer key', 'knone') + '</div></div>';
        sync(); return;
      }
      if (!ex) { $$('.tx').innerHTML = ''; return; }
      var G = dt && dt.model ? F.listGaps(dt.model) : [], cs = ex.lv ? ex.slots[ex.act] : { c: ex.card, v: ex.v[ex.card] };
      if (!cs) return;
      if (vsPend && (vsPend.lv ? ex.lv && vsPend.act === ex.act : !ex.lv && vsPend.card === cs.c)) cs = { c: cs.c, v: vsPend.v };   // выбор ещё едет
      var cc = cardOf(cs.c), hasExtra = cc.vars.length && varOf(cc, cs.v)[2].l === 3;
      var a = ps.activeElement, foc = a && a.classList && a.classList.contains('xin') ? { v: a.value, s: a.selectionStart, e: a.selectionEnd } : null;
      var def = ex.lv && ex.lvDef && JSON.stringify(ex.slots.map(function (x) { return [x.c, x.v]; })) === JSON.stringify(ex.lvDef.map(function (x) { return [x.c, x.v]; }));
      var nLv = ex.lv ? ex.slots.length : 0;
      // заголовок галереи (автор 27.09: «в настройках превью на задании добавь надпись»): «Exercise type» — как «Print style» на закладке Page
      $$('.tx').innerHTML = '<div class="mod exm">' + (ex.lv ? '' : '<h4>Exercise type</h4>') + (ex.lv ? '<h4>' + nLv + ' levels ' + (def ? '<i title="Ready-made levels: ★ the easiest, ★★★ the hardest">easy → hard</i>'
        : '<button class="lvreset" title="Back to the ready-made levels: ★ the easiest, ★★★ the hardest">↺ Easy → hard</button>') + '</h4>' +
        '<div class="lvtabs n' + nLv + '">' + ex.slots.map(function (sl, i) {
        return '<button class="lvt' + (i === ex.act ? ' on' : '') + '" data-lv="' + i + '" title="The ' + STARS[i] + ' sheet"><b>' + STARS[i] + '</b>' +
          '<span class="xi">' + (VS_PIC[cardOf(sl.c).vars.length ? varOf(cardOf(sl.c), sl.v)[0] : ''] || CARD_PIC[sl.c] || cardOf(sl.c).pic) + '</span></button>';
      }).join('') + (nLv === 3 ? '<button class="lvn" data-n="2" title="Two sheets instead of three — the easiest and the hardest">−</button>'
        : '<button class="lvn" data-n="3" title="Three sheets — add the middle one back">+</button>') + '</div>' : '') +
        (ex.lv ? '<div class="lvfold at' + ex.act + '">' : '') + galleryHtml(G, cs, dt && dt.o && dt.o.aux, ex.v,
          hasExtra ? '<div class="xtra"><div class="dl">Extra words — suggested, change them freely</div><input class="xin" spellcheck="false" placeholder="Type words that fit no gap" value="' +
          F.esc(foc ? foc.v : ex.extra || '') + '"></div>' : '', dt && dt.o && dt.o.auxWait) + (ex.lv ? '</div>' : '') + '</div>';
      if (foc) { var xin = $$('.xin'); if (xin) { xin.focus(); xin.setSelectionRange(foc.s, foc.e); } }
    }
    // ползунок вариантов (дизайн-панель, вариант A): ручка скользит в паз с отскоком, выбор уходит после анимации — окно перерисует Exercise
    function vsGo(sl, i) {
      if (!sl || !sl.isConnected) return;
      var p = sl.querySelectorAll('.vs-pos'), d = sl.querySelectorAll('.vs-det');
      if (!p[i] || p[i].classList.contains('on')) { sl.style.setProperty('--i', [].findIndex.call(p, function (x) { return x.classList.contains('on'); })); return; }
      for (var j = 0; j < p.length; j++) { p[j].classList.toggle('on', j === i); d[j].classList.toggle('on', j === i); }
      sl.style.setProperty('--i', i);
      var ex = exOf(cfg.getData()); if (!ex) return;
      vsPend = { v: p[i].dataset.var, lv: !!ex.lv, act: ex.act, card: ex.card };
      clearTimeout(vsT); vsT = setTimeout(vsCommit, 230);
    }
    function vsCommit() {
      clearTimeout(vsT);
      var pd = vsPend; vsPend = null;
      var ex = pd && exOf(cfg.getData());
      if (!ex) return;
      ex = JSON.parse(JSON.stringify(ex));
      if (pd.lv) { if (!ex.lv || !ex.slots[pd.act]) return; ex.slots[pd.act].v = pd.v; } else ex.v[pd.card] = pd.v;
      exMine = ex; exercise();
      if (cfg.onExercise) cfg.onExercise(ex);
    }
    var vsDrag = null, vsEat = false, vsDirty = false, vsPend = null, vsT = 0;
    $$('.dev').addEventListener('pointerdown', function (e) {
      var rail = e.target.closest && e.target.closest('.vs-rail');
      if (!rail || e.button !== 0 || e.isPrimary === false) return;     // правая кнопка — меню, не выбор
      var sl = rail.closest('.vs-sl'), n = sl.querySelectorAll('.vs-pos').length, knob = rail.querySelector('.vs-knob');
      vsDrag = { sl: sl, rail: rail, knob: knob, n: n, i: -1 };
      try { rail.setPointerCapture(e.pointerId); } catch (x) { /* пусто */ }
      sl.classList.add('drag'); vsMove(e); e.preventDefault();
    });
    function vsMove(e) {
      if (!vsDrag) return;
      var r = vsDrag.rail.getBoundingClientRect(), x = Math.max(0, Math.min(r.width, e.clientX - r.left));
      vsDrag.knob.style.left = x + 'px';
      var i = Math.round(x / r.width * (vsDrag.n - 1));
      if (i !== vsDrag.i) { vsDrag.i = i; [].forEach.call(vsDrag.sl.querySelectorAll('.vs-det'), function (d, k) { d.classList.toggle('on', k === i); }); }
    }
    $$('.dev').addEventListener('pointermove', vsMove);
    function vsUp() {
      if (!vsDrag) return;
      var g = vsDrag; vsDrag = null;
      g.knob.style.left = ''; g.sl.classList.remove('drag');
      vsEat = true; setTimeout(function () { vsEat = false; }, 0);          // щелчок после перетаскивания не должен попасть в закладку
      if (g.i >= 0) vsGo(g.sl, g.i);
      if (vsDirty) { vsDirty = false; if (!vsPend) exercise(); }          // перерисовка, отложенная на время перетаскивания
    }
    $$('.dev').addEventListener('pointerup', vsUp); $$('.dev').addEventListener('pointercancel', vsUp);
    $$('.dev').addEventListener('lostpointercapture', vsUp);
    root.addEventListener('pointerup', vsUp);                               // отпустили за пределами колонки
    $$('.dev').addEventListener('click', function (e) { if (vsEat) { e.stopPropagation(); e.preventDefault(); } }, true);
    $$('.dev').addEventListener('keydown', function (e) {
      if (!e.target.classList || !e.target.classList.contains('vs-knob')) return;
      var sl = e.target.closest('.vs-sl'), p = sl.querySelectorAll('.vs-pos'), i = [].findIndex.call(p, function (x) { return x.classList.contains('on'); });
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') i++; else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') i--;
      else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = p.length - 1; else return;
      e.preventDefault(); e.stopPropagation();
      if (i >= 0 && i < p.length) vsGo(sl, i);
    });
    var xinT = 0;
    $$('.dev').addEventListener('input', function (e) {
      if (!e.target.classList.contains('xin')) return;
      var v = e.target.value;
      clearTimeout(xinT);
      xinT = setTimeout(function () {
        var ex = exOf(cfg.getData()); if (!ex) return;
        ex = JSON.parse(JSON.stringify(ex)); ex.extra = v; exMine = ex;
        if (cfg.onExercise) cfg.onExercise(ex);
      }, 350);
    });
    // первая страница листа уровня i — туда встаёт большой лист, когда выбирают уровень
    function pageOfLevel(i) {
      var dt = cfg.getData(); if (!dt || !dt.model) return idx;
      var d = F.pdfLayout(dt.model, dt.o, dt.letter);
      for (var k = 0; k < d.pages.length; k++) if (d.pages[k].lvl === i) return k;
      return idx;
    }
    function exClick(t) {
      if (vsPend) vsCommit();
      if (t.dataset.tab) { tab = t.dataset.tab; showTab(); return; }
      var ex = exOf(cfg.getData());
      if (!ex || t.disabled) return;
      ex = JSON.parse(JSON.stringify(ex));
      if (t.classList.contains('lvn')) { if (cfg.onExercise) cfg.onExercise(Object.assign({}, ex, { count: +t.dataset.n })); return; }
      if (t.classList.contains('lvreset')) {                       // просьба сбросить уходит один раз; в памяти окна её нет
        ex.slots = ex.lvDef; exMine = ex; exercise();
        if (cfg.onExercise) cfg.onExercise(Object.assign({}, ex, { reset: true }));
        return;
      }
      if (t.dataset.lv != null) { ex.act = +t.dataset.lv; idx = pageOfLevel(ex.act); shown = null; drawNow(); }
      else if (t.dataset.card) { var id = t.dataset.card; if (ex.lv) ex.slots[ex.act] = { c: id, v: ex.v[id] || cardOf(id).vars[0][0] }; else ex.card = id; }
      else if (t.dataset.var) { if (ex.lv) ex.slots[ex.act].v = t.dataset.var; else ex.v[ex.card] = t.dataset.var; }
      exMine = ex;                                   // сразу горит выбранное; лист перерисуется, когда панель пришлёт новый
      exercise();
      if (cfg.onExercise) cfg.onExercise(ex);
    }
    /* Подпись пульта: только то, что меняет его состав (какие модули и клавиши есть и доступны). Горящие клавиши, плитки и повороты крутилок
       sync() правит на месте — поэтому крутилка никогда не пересоздаётся посреди жеста, даже когда стиль становится «Custom». */
    var sig = '';
    function devSig() {
      var dt = cfg.getData(), m = dt && dt.model;
      return JSON.stringify([boxOn(dt), m ? F.listGaps(m).length >= 2 : false, !!(dt && dt.o && dt.o.src),
        !!(dt && dt.o && dt.o.levels && dt.o.levels.length), hasSchool()]);
    }
    function settings() {
      sig = devSig();
      var dt = cfg.getData(), src = dt && dt.o && dt.o.src, nGaps = dt && dt.model ? F.listGaps(dt.model).length : 0;
      var lv = !!(dt && dt.o && dt.o.levels && dt.o.levels.length);
      $$('.tp').innerHTML =
        // главное — стиль печати: три пресета плитками; под чертой — его параметры. Тронул параметр — стиль «Custom», плитки гаснут
        '<div class="mod ps"><h4>Print style <i class="stn" title="Your own font, size or spacing — click a style to go back to it"></i></h4><div class="tiles">' +
        STY.map(function (s) {
          return '<button class="tile" data-k="style" data-v="' + s + '" title="' + STY_TIP[s] + '"><i class="led"></i>' + miniPage(s) + '<span>' + STY_NAME[s] + '</span><small>' + STY_SUB[s] + '</small></button>';
        }).join('') + '</div>' +
        '<div class="prm"><div class="fnt"><span class="pl">Font</span>' + key('font', 'sans', 'Sans', 'sm', 'Without serifs — the easiest to read') +
        key('font', 'serif', 'Serif', 'sm', 'With serifs — like a printed book') +
        (hasSchool() ? key('font', 'school', 'School', 'sm', 'A school font — letters the way children learn to write them')
          : key('font', 'school', 'School', 'sm', 'The school font is not installed yet', '', 'lock')) +
        '</div>' + knob('pt') + knob('lead') + '</div></div>' +
        '<div class="mod"><h4>Layout</h4><div class="keys">' +
        (boxOn(dt) ? key('bank', 'top', 'Box on top', '', 'The word box above the text') + key('bank', 'bottom', 'Box below', '', 'The word box under the text') : '') +
        (nGaps >= 2 ? key('example', '', 'Example (0)', '', 'The first gap is filled in as an example')
          : key('example', '', 'Example (0)', '', 'Hide one more word — the first gap then becomes the example', '', true)) + '</div></div>' +
        '<div class="mod"><h4>Header</h4><div class="keys">' + key('name', '', 'Name', '', 'Name: ____ at the top') + key('klass', '', 'Class', '', 'Class: ____ at the top') +
        key('date', '', 'Date', '', 'Date: ____ at the top') +
        key('source', '', 'Source', '', src ? 'Where the text is from — at the bottom of the sheet' : 'Only for text taken from a web page', '', !src) + '</div></div>' +
        // третье внимание — мелко внизу: значки уровней (только при ×3) и бумага
        '<div class="third">' + (lv ? '<div class="trow wide"><b>Level marks</b>' +
          key('marks', 'shapes', '○□△ mixed', 'sm', 'Each sheet gets a shape, shuffled — students can’t tell which sheet is easier') +
          key('marks', 'open', 'Mild · Spicy · Hot', 'sm', 'The sheets say Mild, Spicy or Hot — students choose their own level (the chilli challenge)') +
          key('marks', 'none', 'None', 'sm', 'Nothing on the sheets; the key calls them Sheet 1, 2 and 3') + '</div>' : '') +
        '<div class="trow"><b>Paper</b>' + key('paper', 'a4', 'A4', 'sm', 'A4 — most of the world') + key('paper', 'letter', 'Letter', 'sm', 'US Letter — USA and Canada') + '</div></div>';
      wireKnobs();
      sync();
    }
    // пульт по pg — на месте, без пересоздания: горящие клавиши и плитки, подпись «Custom», поворот крутилок и их значения
    function sync() {
      var dev = $$('.dev'), dt = cfg.getData(), src = dt && dt.o && dt.o.src;
      [].forEach.call(dev.querySelectorAll('[data-k]'), function (b) { b.classList.toggle('on', !b.disabled && isOn(b.dataset.k, b.dataset.v, src)); });
      var stn = dev.querySelector('.stn');
      if (stn) { stn.textContent = pg.custom ? 'Custom' : STY_NAME[styKey()]; stn.classList.toggle('cu', !!pg.custom); }
      [].forEach.call(dev.querySelectorAll('.kb'), function (kn) {
        var K = KNOBS[kn.dataset.q], v = kval(kn.dataset.q), a = kang(K, v);
        kn.style.transform = 'rotate(' + a.toFixed(1) + 'deg)';
        kn.parentNode.style.setProperty('--a', (a + 135).toFixed(1) + 'deg');
        kn.setAttribute('aria-valuetext', K.fmt(v));
        kn.parentNode.parentNode.querySelector('.kv').textContent = K.fmt(v);
      });
    }
    function set(k, v) {
      if (k === 'paper') pg.paper = v;
      else if (k === 'style') { pg.style = v; pg.custom = null; }         // плитка — пресет целиком, свои правки сброшены
      else if (k === 'font' || k === 'pt' || k === 'lead') {
        if (k === 'font' && v === curFont()) return;
        // первая правка: «свой» стиль начинается с пресета, что горел (шрифт — пресета: школьный появится, когда его поставят)
        if (!pg.custom) { var b = F.STYLES[styKey()]; pg.custom = { font: b.font, pt: b.pt, lead: b.lead / b.pt }; }
        pg.custom[k] = v;
      }
      else if (k === 'marks') { pg.marks = v; want = 'sheet'; }
      else if (k === 'key') { pg.key = v; ghostKey = v === 'none'; if (v !== 'none') want = 'key'; }
      else if (k === 'bank') { pg.bankPos = v; want = 'sheet'; }
      else if (k === 'example' || k === 'source' || k === 'name' || k === 'klass' || k === 'date') { pg[k] = !pg[k]; want = 'sheet'; }
      if (cfg.onSettings) cfg.onSettings(pg);
      if (devSig() !== sig) settings(); else sync();
      draw();
    }
    $$('.dev').addEventListener('click', function (e) {
      var pos = e.target.closest && e.target.closest('.vs-pos');
      if (pos) { vsGo(pos.closest('.vs-sl'), +pos.dataset.vi); return; }   // data-vi, не data-k: data-k — клавиши пульта листа (их правит sync)
      var t = e.target.closest && e.target.closest('.tab,.lvt,.xcard,.vchip,.vs-key,.lvreset,.lvn');
      if (t) { exClick(t); return; }
      var b = e.target.closest && e.target.closest('.hk,.tile');
      if (!b || b.disabled) return;
      set(b.dataset.k, b.dataset.v);
    });
    /* Крутилка. Ось выбирает рука — как в фокус-таймере (08-24): первое заметное движение (больше 4 px) задаёт ось до конца жеста,
       чтобы руку не дёргало на диагонали; вверх и вправо — больше. px — одно положение (по умолчанию 40). Щёлк без движения — следующее
       положение, колесо и стрелки — шаг. Так устроены все крутилки продукта. */
    function knobDrag(kn, count, get, put, px) {
      var x0 = 0, y0 = 0, from = 0, axis = null, down = false, moved = false, step = px || 40;
      kn.addEventListener('pointerdown', function (e) {
        try { kn.setPointerCapture(e.pointerId); } catch (er) { /* указатель уже отпущен */ }
        down = true; moved = false; axis = null;
        x0 = e.clientX; y0 = e.clientY; from = get();
      });
      kn.addEventListener('pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - x0, dy = e.clientY - y0;
        if (!axis) { if (Math.max(Math.abs(dx), Math.abs(dy)) < 4) return; axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; }
        moved = true;
        var i = Math.max(0, Math.min(count - 1, Math.round(from + (axis === 'y' ? -dy : dx) / step)));
        if (i !== get()) put(i);
      });
      function up(e) { down = false; if (kn.hasPointerCapture && kn.hasPointerCapture(e.pointerId)) kn.releasePointerCapture(e.pointerId); }
      kn.addEventListener('pointerup', up); kn.addEventListener('pointercancel', up);
      kn.addEventListener('click', function () { if (moved) { moved = false; return; } put((get() + 1) % count); });
      kn.addEventListener('wheel', function (e) { e.preventDefault(); var i = get() + (e.deltaY < 0 ? 1 : -1); if (i >= 0 && i < count) put(i); }, { passive: false });
      kn.addEventListener('keydown', function (e) {
        var i = get();
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') i++; else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') i--; else return;
        e.preventDefault(); e.stopPropagation();
        if (i >= 0 && i < count) put(i);
      });
    }
    // крутилки размера и интервала: положение — ближайший шаг к значению стиля (у пресета интервал может быть между шагами: 24/12,5 = 1,92)
    function wireKnobs() {
      [].forEach.call($$('.dev').querySelectorAll('.kb'), function (kn) {
        var q = kn.dataset.q, K = KNOBS[q], n = Math.round((K.max - K.min) / K.step) + 1;
        knobDrag(kn, n, function () { return Math.max(0, Math.min(n - 1, Math.round((kval(q) - K.min) / K.step))); },
          function (i) { set(q, Math.round((K.min + i * K.step) * 100) / 100); }, K.px);
      });
    }
    // встать на страницу i; если это лист другого уровня — он и становится выбранным во вкладке Exercise
    function isKeyAt(i) {
      var dt = cfg.getData(); if (!dt || !dt.model) return false;
      var p = F.pdfLayout(dt.model, dt.o, dt.letter).pages[i];
      return !!(p && p.label === 'key');
    }
    function follow(i) {
      ghostKey = false; idx = i; shown = null;
      if (isKeyAt(i)) { tab = 'ex'; showTab(); }
      drawNow();
      var dt = cfg.getData(), ex = exOf(dt);
      if (!ex || !ex.lv || !dt || !dt.model) return;
      var p = F.pdfLayout(dt.model, dt.o, dt.letter).pages[idx];
      if (p && p.lvl >= 0 && p.lvl !== ex.act) {
        ex = JSON.parse(JSON.stringify(ex)); ex.act = p.lvl; exMine = ex; exercise(); if (cfg.onExercise) cfg.onExercise(ex);
      }
    }
    // пришли новые данные: крупный лист — тот уровень, что выбран (ключ не трогаем)
    function snapToLevel() {
      var dt = cfg.getData(), ex = exOf(dt);
      if (!ex || !ex.lv || !dt || !dt.model) return;
      var d = F.pdfLayout(dt.model, dt.o, dt.letter), cur = shown || idOf(d, idx);
      if (cur && cur.label !== 'key' && cur.lvl >= 0 && cur.lvl !== ex.act) { idx = pageOfLevel(ex.act); shown = idOf(d, idx); }
    }
    // перерасчёт страниц пришёл из панели (текст, пропуски, уровни): встать на ту же страницу по виду, а не по номеру
    function settle() {
      var dt = cfg.getData(); if (!dt || !dt.model || !dt.model.length) return;
      var d = F.pdfLayout(dt.model, dt.o, dt.letter), sigNow = layoutSig(d);
      if (shown && pagesSig && sigNow !== pagesSig) {
        var back = findId(d, shown);
        if (back >= 0) idx = back;
        else if (shown.label === 'sheet') {                          // такого уровня больше нет («−») — на выбранный уровень
          var ex = exOf(dt), lv = ex && ex.lv ? ex.act : 0;
          idx = 0; for (var j = 0; j < d.pages.length; j++) if (d.pages[j].lvl === lv && kindOf(d.pages[j]) === 'sheet') { idx = j; break; }
        }
      }
      idx = Math.max(0, Math.min(idx, d.pages.length - 1));
      pagesSig = sigNow; shown = idOf(d, idx);
    }
    // какая страница на экране: вид (лист уровня / ключ) и номер внутри вида — чтобы после перерасчёта встать на неё же
    var shown = null, pagesSig = '';
    // вид страницы — «ключ» или «лист уровня N» (значок ○ □ △ не в счёт: при двух листах значки перераздаются)
    function kindOf(p) { return p.label === 'key' ? 'key' : 'sheet'; }
    function idOf(d, i) {
      var p = d.pages[i]; if (!p) return null;
      for (var j = 0, k = 0; j < i; j++) if (kindOf(d.pages[j]) === kindOf(p) && d.pages[j].lvl === p.lvl) k++;
      return { label: kindOf(p), lvl: p.lvl, k: k };
    }
    function findId(d, id) {
      for (var j = 0, k = 0, last = -1; j < d.pages.length; j++) {
        var p = d.pages[j];
        if (kindOf(p) === id.label && p.lvl === id.lvl) { last = j; if (k === id.k) return j; k++; }
      }
      return last;
    }
    function layoutSig(d) { return d.pages.map(function (p) { return kindOf(p) + ':' + p.lvl; }).join(','); }
    function drawNow() {
      var dt = cfg.getData();
      // лист рисуется и без пропусков: пустой холст выглядел поломкой, а лист просто ждал первого щелчка по слову (автор 26.09)
      if (!dt || !dt.model || !dt.model.length) return;
      var d = F.pdfLayout(dt.model, dt.o, dt.letter), n = d.pages.length;
      var sigNow = layoutSig(d);
      if (shown && pagesSig && sigNow !== pagesSig) { var back = findId(d, shown); if (back >= 0) idx = back; else if (shown.label === 'sheet' && kindOf(d.pages[Math.min(idx, n - 1)]) === 'key') idx = 0; }
      // открылось без адреса страницы — на том листе из трёх, что был в панели
      if (first) { first = false; d.pages.forEach(function (p, i) { if (dt.view >= 0 && p.lvl === dt.view && idx === 0 && i) idx = i; }); }
      // поменяли ключ — показываем ключ; поменяли то, что на листе ученика, — показываем лист ученика (автор: «меняется ключ — открывать этот лист»)
      if (want === 'key') { for (var i = 0; i < n; i++) if (d.pages[i].label === 'key') { idx = i; break; } }
      else if (want === 'sheet' && d.pages[idx] && d.pages[idx].label === 'key') idx = 0;
      want = '';
      idx = Math.max(0, Math.min(idx, n - 1));
      shown = idOf(d, idx); pagesSig = sigNow;
      if (devSig() !== sig) settings();                               // перешли на лист с рамкой или без — пульт Page пересобирается
      var nav = $$('.pvnav'), noKey = (pg.key === 'none' || pg.key === false);
      nav.hidden = n < 2 && !noKey;
      if (n > 1 || noKey) renderThumbs(nav, d, 62, ghostKey ? -1 : idx, null, follow);
      if (noKey) {
        nav.insertAdjacentHTML('beforeend', '<button class="pcard kslot' + (ghostKey ? ' cur' : '') + '" title="No answer key — click to add one">' +
          '<span class="pimg gk"><b>+</b>' + ICON_KEY + '</span><span class="pcap"><span>Key</span></span></button>');
        nav.querySelector('.kslot').onclick = function () { ghostKey = true; tab = 'ex'; showTab(); drawNow(); };
      } else ghostKey = false;
      var isKey = ghostKey || (d.pages[idx] && d.pages[idx].label === 'key');
      if (isKey !== wasKey) { wasKey = isKey; exercise(); }
      var cur = nav.querySelector('.pcard.cur');
      if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      $$('.parr.l').disabled = !ghostKey && idx < 1; $$('.parr.r').disabled = ghostKey || (idx >= n - 1 && !noKey);
      var stage = $$('.pvstage'), c = $$('.pvstage canvas'), dpr = root.devicePixelRatio || 1;
      var sc = Math.min((stage.clientHeight - 4) / d.H, (stage.clientWidth - 4) / d.W);   // страница целиком, во весь рост
      if (!(sc > 0)) return;
      c.width = Math.round(d.W * sc * dpr); c.height = Math.round(d.H * sc * dpr);
      c.style.width = Math.round(d.W * sc) + 'px'; c.style.height = Math.round(d.H * sc) + 'px';
      F.drawPdfPage(c.getContext('2d'), d, idx, sc * dpr);
    }
    function draw() { clearTimeout(drawT); drawT = setTimeout(drawNow, 40); }
    function step(dir) {
      var dt = cfg.getData(), n = dt && dt.model ? F.pdfLayout(dt.model, dt.o, dt.letter).pages.length : 0;
      if (ghostKey) { if (dir < 0 && n) follow(n - 1); return; }
      if (dir > 0 && idx >= n - 1 && (pg.key === 'none' || pg.key === false)) { ghostKey = true; tab = 'ex'; showTab(); drawNow(); return; }   // дальше — место ключа
      follow(Math.max(0, Math.min(n - 1, idx + dir)));
    }
    $$('.parr.l').onclick = function () { step(-1); };
    $$('.parr.r').onclick = function () { step(1); };
    function close() { if (cfg.onClose) cfg.onClose(); }
    $$('.x').onclick = close;
    function onKey(e) {
      var tg = e.composedPath ? e.composedPath()[0] : e.target;
      if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable)) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
    }
    root.addEventListener('keydown', onKey);
    root.addEventListener('resize', draw);
    settings(); showTab(); exercise(); drawNow();
    return {
      redraw: function (resettings) { exMine = null; settle(); snapToLevel(); exercise(); wasKey = onKeyPage(); if (resettings) { if (devSig() !== sig) settings(); else sync(); } draw(); },
      go: function (i, t) { idx = i; shown = null; first = false; ghostKey = false; if (t || isKeyAt(i)) { tab = t || 'ex'; showTab(); } drawNow(); },
      tab: function (t) { tab = t === 'page' ? 'page' : 'ex'; showTab(); },
      destroy: function () { root.removeEventListener('keydown', onKey); root.removeEventListener('resize', draw); ps.innerHTML = ''; }
    };
  }

  /* mountPanel(host, {paras, title, whole, onClose, onWhole}) — host: элемент, внутрь которого кладём теневое дерево */
  function mountPanel(host, cfg) {
    var sh = host.shadowRoot || host.attachShadow({ mode: 'open' });
    sh.innerHTML = '<style>' + CSS + '</style>' +
      /* своя шапка (знак, имя, ×) — только вне боковой панели (стенд на странице). В боковой панели Chrome рисует свою: значок, имя, закрепить, ×;
         убрать или сменить её расширение не может, наш × делал то же, что её (window.close). Слово автора 27.09: «дублирование нужно убрать»;
         под шапкой Chrome — сразу работа, как у панелей самого Chrome и Claude (разведка 27.09). Домик — в строке листа */
      '<div class="wrap">' + (cfg.side ? '' : '<div class="ph"><div class="logo">F</div><b>Fill in the blanks</b><button class="x" title="Close">×</button></div>') +
      // узкая боковая панель — плашка «потяни край» (автор 27.09: «на узкой панели читать и редактировать неудобно»; ширину Chrome не даёт ставить)
      '<div class="widen" hidden><span class="wg"><i></i><i></i></span><span class="wdt">Drag the panel edge to make it wider — easier to read and edit</span>' +
      '<button class="wdx" title="Keep it narrow — hide this note">×</button></div>' +
      '<input type="file" class="file" accept="image/*" hidden>' +
      '<div class="pb">' +
      '<div class="resume" hidden><button class="rs"></button></div>' +
      /* панель окна (1.0.3): учитель перешёл на вкладку, где маркера нет, а на листе уже текст — та же строка «нажмите иконку», что на пустом листе,
         только плашкой над закладками (пустой лист показывает её в своей картинке) */
      '<div class="wake2" hidden>' + ICON_MARK_LOGO + '<span>Click the <b>Fill in the Blank</b> icon in the toolbar — the marker comes to this page</span></div>' +
      '<div class="lbl"><span class="lbh"><button class="hm" title="Home — start a new sheet (this one waits under “Back to your sheet”)">' + ICON_HOME + '</button>' +
      '<span class="tl"></span></span><a class="whole">Whole page</a></div>' +
      '<div class="work"><div class="sheet"><div class="ctl"><button class="tb un" title="Undo the last change" hidden>' + ICON_UNDO + '</button>' +
      '<button class="tb ed" title="Edit the text: type, fix a photo mistake">✎</button>' +
      '<button class="tb clr" title="Clear the sheet — start with an empty one">' + ICON_ERASE + '</button></div>' +
      '<input class="ttl" placeholder="Title"><p class="ins"></p><div class="bank" hidden></div>' +
      '<div class="box" contenteditable="true" spellcheck="false" tabindex="0"></div>' +
      '<div class="ph0"></div>' +
      '<div class="coach" hidden><div class="ring"></div>' + ICON_HAND + '</div>' +
      '<div class="busy" hidden><i></i>Reading the page… 10–30 seconds</div></div></div>' +
      '<button class="hidebtn" hidden>Hide</button>' +
      '<div class="how"></div>' +
      // подпись строки упражнения (автор 27.09: «подпиши бокс выбора формата — может, format?»): Exercise type — то же имя, что у галереи в окне
      // листа, которую строка открывает; «Format» спутался бы с форматом файла (PDF, Word) прямо под ней
      '<div class="pult" hidden><span class="gz-l exlbl">Exercise type</span><div class="exrow"><button class="excur" title="Other exercises"></button>' +
      '<button class="x3" title="Differentiated: the same text on three levels — for a mixed-ability class">★ 3 levels</button></div>' +
      '<div class="warn" hidden><span class="wt"></span><button class="wb"></button><button class="wx" title="Keep these words as they are — hide this note">×</button></div>' +
      '<div class="bays" hidden></div><div class="gal" hidden></div><div class="vchips"></div>' +
      '<div class="det d3" hidden><div class="dl">Extra words — suggested, change them freely</div>' +
      '<input class="extra" placeholder="Type words that fit no gap"></div></div>' +
      '<div class="modes"></div>' +
      /* три способа взять текст — селектор: выбран всегда один (автор 24.09: «кнопки — селектором, выключать маркер не нужно»).
         На пустом листе — крупно под картинкой жеста; дальше — узкой полосой наверху: этапы идут сверху вниз (автор 24.09, второй круг) */
      '<div class="inrow"><button class="inb mk on" data-m="mark" title="Highlight text on the page — it goes into the sheet">' + ICON_MARK + '<span>Marker</span></button>' +
      '<button class="inb cam" data-m="photo" title="Text from a photo, a screenshot or your phone">' + ICON_CAM + '<span>Photo</span></button>' +
      '<button class="inb gen" data-m="gen" title="Write a text for your lesson">' + ICON_GEN + '<span>Generate</span></button>' +
      /* маркер на странице — вкл/выкл (1.0.3, автор 09.10: «человек будет ходить по сайтам, его может раздражать этот маркер; по дефолту он стоит,
         и это правильно»). Клавиша со светодиодом (KOD: переключатель без своего содержимого — не закладка) в углу открытой закладки Marker:
         горит — маркер ловит выделение, погас — страница как обычно, подсветки остаются. Видна только на «Marker» и там, где маркер есть */
      '<button class="mkoff" hidden aria-pressed="true"><i></i></button></div>' +
      '<div class="mblocks" hidden>' +
      /* подпись жеста (автор 27.09, наблюдал человека: «не понял, что текст надо выделять маркером, ушёл на другие вкладки… нужен текст, который
         описывает анимированное действие»): жест — вне панели, на странице, картинка одна этого не сказала. Одна строка «что и где» над картинкой,
         стрелка — к странице; уснул маркер — на её месте строка «нажмите иконку». Уходит с первым текстом, дальше учит рука на слове */
      '<div class="mb m-mark"><div class="wake" hidden>' + ICON_MARK_LOGO + '<span>Click the <b>Fill in the Blank</b> icon in the toolbar — the marker comes to this page</span></div>' +
      DEMO +
      '<div class="mrow"><button class="lnk whole2" title="Take the main text of this page">' + ICON_PAGE + '<span>Whole page</span></button>' +
      '<button class="lnk shot2" title="Text you can’t highlight or copy? The panel takes a picture of what you see on the page and reads the text from it">' +
      ICON_SHOT + '<span>Screenshot the page</span></button></div></div>' +
      /* «Найти текст по теме» — свёрнутой строкой (автор 27.09: «тестовый пользователь сразу начал вводить туда, мгновенно уйдя на второстепенную и не
         самую эффективную линию»): открытое поле зовёт печатать и перебивает главный жест. Поле — по щелчку. Сайтов на этом уровне нет (1.0.2,
         слово автора 02.10: «ввёл тему, нажал кнопку и вышел на конкретный текст»; конкретный сайт — выбор второго уровня, под строкой результата) */
      '<div class="find"><button class="fl2" aria-expanded="false">No text here? Find an article <b>›</b></button><div class="fbody" hidden>' +
      '<div class="fq"><input class="ftopic" spellcheck="false" maxlength="60" placeholder="Any topic: Formula 1, sleep, volcanoes…">' +
      '<button class="fgo" title="Finds a text on free-to-use sites: Simple English Wikipedia, News in Levels">Find</button></div>' +
      '<div class="fres" hidden></div><div class="fne" hidden></div></div></div>' +
      '<div class="mb m-photo">' + PDEMO + '<button class="act pup">' + ICON_UP + '<span>Upload a photo</span></button>' +
      '<button class="eye pph">' + ICON_PHONE + '<span>Use your phone</span></button>' +
      '<div class="phone" hidden><div class="qrc"></div><p class="pst"></p></div>' +
      '<div class="drop">' + ICON_DROP + '</div></div>' +
      '<div class="mb m-gen">' + genMarkup() + '</div>' +
      '</div>' +

      '</div>' +
      '<div class="pages" hidden><div class="pgrow"></div><button class="pgarr l" hidden>‹</button><button class="pgarr r" hidden>›</button></div>' +
      exportMarkup() + '</div>';

    var $ = function (s) { return sh.querySelector(s); };
    var box = $('.box'), pb = $('.pb'), hideBtn = $('.hidebtn');
    if (cfg.side) $('.wrap').classList.add('side');
    /* Узкая панель → плашка «потяни край». Ширину боковой панели Chrome расширению ставить не даёт (chrome.sidePanel: только путь и включение),
       тянет её учитель сам. Плашка живёт, пока панель уже 440 px; растянул — уходит сама; «×» — больше не показываем (fibWideNo). */
    if (cfg.side) {
      var wideNo = false;
      var widenSync = function () { $('.widen').hidden = wideNo || root.innerWidth >= 440; };
      try { chrome.storage.local.get(['fibWideNo'], function (r) { wideNo = !!(r && r.fibWideNo); widenSync(); }); } catch (e) { widenSync(); }
      root.addEventListener('resize', widenSync);
      $('.widen .wdx').onclick = function () { wideNo = true; widenSync(); try { chrome.storage.local.set({ fibWideNo: 1 }); } catch (e) { /* стенд */ } };
    }
    if (cfg.noPage) {                                     // маркеру на этой странице нельзя — закладка остаётся: скопировать и вставить
      $('.whole').hidden = true; $('.whole2').hidden = true; $('.shot2').hidden = true;
    }
    // банк включён сразу (автор 23.09): ступень 2 «вперемешку»
    var o = { level: 2, clue: 'firstlen', extra: '', listen: false, key: true, title: cfg.title || '',
      bank: 'mix', bankForms: false, hint: 'none', baseBr: false, bankBase: false };
    var extraAuto = true, editing = false;
    /* Свои лишние слова учителя (поле «Extra words») живут вместе с текстом, для которого написаны (проверки 1.0.1, 29.09): новый текст
       любым путём — маркер, вставка, перетаскивание, фото, Generate, Whole page — получает автоподбор; вернулся тот текст (↶, «Back to your
       sheet», черновик после закрытия панели) — вернулись и слова. «Тот же текст» — на листе есть абзац с тем же началом или концом
       И спрятана хотя бы половина тех же слов: у статей News in Levels восемь общих абзацев-инструкций, а спрятанные слова — свои
       (финальная проверка 29.09). */
    var extraMine = '', extraSig = null;
    function sigOf(m) {
      var s = [], all = [];
      (m || readModel()).forEach(function (p) {
        var t = p.text.replace(/\s+/g, ' ').trim(); all.push(t);
        if (t.length >= 12) s.push('h' + t.slice(0, 30), 't' + t.slice(-30));
      });
      var j = all.join(' ');                                          // все абзацы короткие — подпись по тексту целиком
      if (!s.length && j) s.push('h' + j.slice(0, 30), 't' + j.slice(-30));
      return s;
    }
    function answersOf(m) {
      var a = [];
      (m || readModel()).forEach(function (p) { p.gaps.forEach(function (g) { var w = p.text.slice(g[0], g[1]).trim().toLowerCase(); if (w && a.indexOf(w) < 0) a.push(w); }); });
      return a;
    }
    function sigNow() { var m = readModel(); return { t: sigOf(m), a: answersOf(m) }; }
    function sigFits(sig, m) {
      if (!sig || !sig.t || !sig.a || !sig.a.length) return false;
      m = m || readModel();
      if (!sigOf(m).some(function (x) { return sig.t.indexOf(x) >= 0; })) return false;
      var a = answersOf(m); if (!a.length) return false;
      return a.filter(function (w) { return sig.a.indexOf(w) >= 0; }).length * 2 >= Math.min(a.length, sig.a.length);
    }
    function mineOk(m) { return !extraAuto && sigFits(extraSig, m); }
    // ↶ и «Back to your sheet»: у прежнего текста — свои прежние слова, даже если потом вписали слова к другому
    function mineBack(u) { if (u && u.auto === false && u.sig && !mineOk(u.model) && sigFits(u.sig, u.model)) { extraMine = u.mine; extraSig = u.sig; extraAuto = false; } }
    /* Настройки листа — редкие: ставят раз, и они запоминаются (страница по ⤢). Шапка: Name и Date, Class по желанию (автор 24.09).
       Имя и класс — «нормальный набор» (автор 24.09), всё отключается. Бумага пустая — по языку браузера: Letter в США и Канаде, иначе A4. Уровни ×3 — на выходе, а не вторая ручка сложности. */
    /* 24.09 (образцы): шапки Name/Class/Date нет ни на одном из десяти листов — по умолчанию выключена, включается на странице листа
       (слово автора «по дефолту без шапки, шапка — опция»); ключ — текстом с ответами на местах (K5), списком — по выбору;
       пример «0» — первый пропуск вписан (вся семья Cambridge; «очень важная опция»). */
    var pg = { paper: '', style: 'std', custom: null, name: false, klass: false, date: false, bankPos: 'top', key: 'text', example: true, source: false,
      marks: 'shapes' };
    /* «3 levels» — три листа одного текста для трёх групп класса; у каждого места свой вид упражнения; лист в окне — одно из трёх мест.
       Не запоминается: это решение про этот лист, не привычка. */
    // вид упражнения и его вариант; «3 levels» — три места ★ · ★★ · ★★★, каждое со своим видом; act — какое сейчас в окне панели
    var EX = { card: 'box', v: { box: 'box', brackets: 'go', letters: 'firstlen', open: 'hand', basebox: 'fbox', choice: 'abc', formation: 'eol' } }, EX0 = JSON.stringify(EX);
    /* варианты «Выбора» и корни «Слова от корня», которых нет в словаре, — картой листа {ответ: {d: [два неверных], r: 'КОРЕНЬ'}}: пришли от ИИ
       или от генератора; живут с листом (черновик, закладки входов, отмена) и уходят во все выходы через o.aux */
    var AUX = {}, auxTried = {}, auxPending = false, auxWait = 0, auxT = 0, auxRetry = 0, auxFail = {};
    /* Пропуск, который не подходит виду (28.09, автор: «word formation сделал 6/8, но нет кнопки убрать неподходящие, и они не выделены
       красным»): формы — слово не меняет форму (скобки выдают ответ); словообразование — ИИ не нашёл корня; выбор — нет вариантов. Пока ИИ
       не ответил, пропуск не красный: неизвестное — не «не подходит». Составной ответ (split) не годится ни выбору, ни корню. */
    function badOf(g, o) {
      if (!g) return '';
      if ((o.baseBr || o.bankBase) && g.base && ((F.isModal && F.isModal(g.a)) || (g.base.toLowerCase() === g.a.toLowerCase() && !F.freeForm(g)))) return 'form';
      var k = String(g.a || '').trim().toLowerCase();
      if (o.root) return g.split || (AUX[k] && AUX[k].r != null && !F.rootOf(g.a, { aux: AUX })) ? 'root' : '';
      if (o.choice) return g.split || (!F.choiceOf(g.a, { aux: AUX }) && (AUX[k] || ((auxTried[k] || auxFail[k]) && !auxPending))) ? 'choice' : '';   // ждём ИИ — не красим; ИИ недоступен — красное
      return '';
    }
    var WS = {};                                             // листы закладок «Marker» · «Photo» · «Generate», кроме открытой (setMode)
    var lvOn = false, slots = null, act = 0, lvMarks = F.MARKS.slice();
    function cur() { return lvOn ? slots[act] : { c: EX.card, v: EX.v[EX.card] }; }
    function shuffleMarks() {
      var m = F.MARKS.slice();
      for (var i = m.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = m[i]; m[i] = m[j]; m[j] = t; }
      lvMarks = m;
    }
    try { chrome.storage.local.get(['fibPage2'], function (r) { if (r && r.fibPage2) { for (var k in r.fibPage2) pg[k] = r.fibPage2[k]; refresh(); } }); } catch (e) { /* стенд */ }
    // своё эхо из хранилища не применяем: пока тянешь крутилку, эхо прошлого шага пришло бы позже и откатило бы ручку
    var pgMine = {};
    function savePg() { try { var js = JSON.stringify(pg); pgMine[js] = (pgMine[js] || 0) + 1; chrome.storage.local.set({ fibPage2: pg }); } catch (e) { /* стенд без chrome.storage */ } }
    var source = cfg.source || '';                           // адрес страницы, откуда взят текст — строка «From …» внизу листа
    function letterPaper() { return isLetter(pg); }
    var origin = !(cfg.paras && cfg.paras.length) ? 'Your text' : cfg.whole ? 'Whole page' : 'Highlighted text';   // одно имя с глаголом жеста (27.09)
    $('.ttl').value = o.title;

    // настройки окна → опции ядра: ступень лестницы решает всё; начальные формы в банке — кнопка на рамке банка (o.bankForms);
    // стиль, шапка, банк сверху/снизу и ключ — со страницы листа
    function opts() {
      var cs = cur(), st = varOf(cardOf(cs.c), cs.v)[2];
      o.level = st.l; o.bankForms = !!st.f; o.clue = st.clue || o.clue || 'firstlen'; o.eol = !!st.eol;
      o.title = $('.ttl').value;
      var r = F.rungOpts(o, o.level, o.bankForms, o.clue, $('.extra').value);
      ['bank', 'baseBr', 'hint', 'bankBase', 'extra', 'choice', 'root'].forEach(function (k) { o[k] = r[k]; });
      o.aux = AUX;
      o.listen = false; o.levels = null; o.src = source;
      return applyPage(o, pg, F.listGaps(readModel()).length);
    }
    // место «3 levels» → код уровня ядра ('1'…'6', рамка начальных форм — '2f', '3f')
    function lvCode(sl) { var st = varOf(cardOf(sl.c), sl.v)[2]; return String(st.l) + (st.f ? 'f' : '') + (st.eol ? 'e' : '') + (st.clue ? ':' + st.clue : ''); }
    // три места по умолчанию — от группы вида, что сейчас на листе: слова — рамка вперемешку · с лишними · первые буквы; формы — скобки ·
    // рамка форм · + лишние. «По порядку» не по умолчанию (автор 26.09: «слишком тупо»); пустой пропуск на трудном листе двусмыслен —
    // первые буквы снимают синонимы (SCENARII, шаг 7: Кармен меняла его сама; Laufer & Nation). Два листа — крайние
    function lvDefault(n) { var d = lvDefault3(); return n === 2 ? [d[0], d[2]] : d; }
    function lvDefault3() {
      return cardOf(EX.card).grp === 'f' ? [{ c: 'brackets', v: 'go' }, { c: 'basebox', v: 'fbox' }, { c: 'basebox', v: 'fextra' }]
        : [{ c: 'box', v: 'box' }, { c: 'box', v: 'extra' }, { c: 'letters', v: 'firstlen' }];
    }
    function lvToggle() {
      lvOn = !lvOn;
      if (lvOn) { slots = lvDefault(3); act = 1; shuffleMarks(); }
      refresh();
    }
    // auxWait — ИИ ищет варианты и корни: окно листа покажет ожидание
    function outOpts() { opts(); var r = {}; for (var k in o) r[k] = o[k]; r.auxWait = auxPending; r.levels = lvOn ? slots.map(lvCode) : null; r.marks = lvOn ? lvMarks : null;
      r.extraMine = mineOk() ? extraMine : null;                   // свои лишние слова учителя — и листу ★★ в «3 levels» (core.js levelOpts)
      return r; }

    function chipOf(n) {
      while (n && n !== box) { if (n.nodeType === 1 && n.classList.contains('gap')) return n; n = n.parentNode; }
      return null;
    }

    // окно → модель: абзацы-блоки, <br> тоже делит; пропуск — кусок строки с его словом и начальной формой учителя (data-b)
    function readModel() {
      var paras = [], cur = null, mk = '';
      function flush() { if (cur && cur.text.trim()) paras.push(cur); cur = null; }
      function para() { var p = { text: '', gaps: [] }; if (mk) p.mk = mk; return p; }
      function walk(node) {
        for (var c = node.firstChild; c; c = c.nextSibling) {
          if (c.nodeType === 3) { cur = cur || para(); cur.text += c.nodeValue.replace(/ /g, ' '); }
          else if (c.nodeType === 1) {
            if (c.classList.contains('gap')) {
              cur = cur || para();
              var s = cur.text.length; cur.text += c.dataset.a;
              cur.gaps.push(c.dataset.b != null ? [s, cur.text.length, c.dataset.b] : [s, cur.text.length]);
            } else if (c.tagName === 'BR') flush();
            else if (/^(DIV|P|LI|H\d|BLOCKQUOTE|UL|OL)$/.test(c.tagName)) {
              var keep = mk; if (c.dataset && c.dataset.mk) mk = c.dataset.mk;
              flush(); walk(c); flush(); mk = keep;
            }
            else walk(c);
          }
        }
      }
      walk(box); flush();
      return paras;
    }

    // модель → окно
    function render(model) {
      box.innerHTML = '';
      model.forEach(function (p) {
        var d = document.createElement('div'), pos = 0;
        if (p.mk) d.dataset.mk = p.mk;
        p.gaps.forEach(function (g) {
          if (g[0] > pos) d.appendChild(document.createTextNode(p.text.slice(pos, g[0])));
          d.appendChild(chip(p.text.slice(g[0], g[1]), g[2]));
          pos = g[1];
        });
        if (pos < p.text.length) d.appendChild(document.createTextNode(p.text.slice(pos)));
        box.appendChild(d);
      });
      refresh();
    }

    // пропуск: слово (бледно, учителю видно, что спрятано) · буквы-подсказка · начальная форма в скобках
    function chip(a, base) {
      var s = document.createElement('span');
      s.className = 'gap'; s.contentEditable = 'false'; s.dataset.a = a;
      if (base != null) s.dataset.b = base;
      var i = document.createElement('span'); i.className = 'a'; i.textContent = a; i.title = 'Click to bring the word back';
      var h = document.createElement('span'); h.className = 'h';
      var hb = document.createElement('span'); hb.className = 'hb';
      s.appendChild(i); s.appendChild(h); s.appendChild(hb);
      return s;
    }

    // всё, что зависит от настроек и текста, но не трогает курсор
    function refresh() {
      opts();
      var model = readModel(), chips = box.querySelectorAll('.gap'), G = F.listGaps(model), nSame = 0, badKind = '', cm = [];
      needAux(model, G);
      // плашка → её ответ и кусок: у составного ответа (has … been doing) плашек несколько; номер — у первой, «…» — там, где между
      // кусками видны слова, скобки — у последней
      G.forEach(function (g, n) {
        g.parts.forEach(function (pt, k) {
          pt.ci.forEach(function (ci, j) {
            cm[ci] = { g: g, n: n, last: k === g.parts.length - 1 && j === pt.ci.length - 1,
              cls: j ? 'jn0' : k ? 'jn2' : '', after: j === pt.ci.length - 1 && k < g.parts.length - 1 };
          });
        });
      });
      if (o.level === 3) { $('.extra').value = mineOk(model) ? extraMine : F.autoExtras(model, o, 3).join(', '); o.extra = $('.extra').value; }
      [].forEach.call(chips, function (c, i) {
        var m = cm[i] || {}, g = m.g;
        c.classList.toggle('ex', !!o.example && m.n === 0);
        c.classList.toggle('jn0', m.cls === 'jn0');
        c.classList.toggle('jn1', !!m.after);
        c.classList.toggle('jn2', m.cls === 'jn2');
        c.querySelector('.h').textContent = g ? F.hintOf(c.dataset.a, o.hint) : '';
        var hb = c.querySelector('.hb'), bad = badOf(g, o), same = bad === 'form', miss = bad === 'root' || bad === 'choice';
        hb.textContent = o.baseBr && g && g.base && m.last ? '(' + g.base + ')' : '';
        hb.classList.toggle('ed', o.baseBr && !!m.last);
        hb.classList.toggle('same', !!same && o.baseBr);
        c.classList.toggle('same', (!!same && !o.baseBr) || miss);
        c.title = same && !o.baseBr ? 'This word doesn’t change form here — in the box it is the answer itself. Click the gap to bring the word back.'
          : bad === 'root' ? 'No root to form this word from — it can’t be a word formation gap. Click the gap to bring the word back.'
          : bad === 'choice' ? 'No options to choose from for this word. Click the gap to bring the word back.' : '';
        hb.title = same ? 'This word doesn’t change form here — the brackets give the answer. Click to type another word, or click the gap to bring the word back.'
          : o.baseBr ? 'Click to change the base form' : '';
        if (bad && m.last && !(o.example && m.n === 0)) { nSame++; badKind = bad; }  // считаем ответы, а не плашки; образец (0) напечатан с ответом
      });
      /* Скобки, которые выдают ответ (поймано автором 25.09: «(application)» у «application»). Тип «(go)» — для слов, которые меняют форму;
         слово, которое здесь не меняется, в скобках даёт ответ. Такие пропуски подсвечены, и один раз — предложение вернуть их в текст. */
      // слово автора 26.09: «пусть появляется и не исчезает — только чтобы не висела, когда не надо»: уходит, когда таких слов не осталось
      if (nSame < lastSame) lastSame = nSame;                  // lastSame — сколько таких слов учитель решил оставить («×»)
      var warn = $('.warn');
      warn.hidden = !(nSame > lastSame);
      if (!warn.hidden) {
        var one = nSame === 1;
        if (badKind === 'root') $('.wt').textContent = one ? 'One word has no root to form it from.' : nSame + ' words have no root to form them from.';
        else if (badKind === 'choice') $('.wt').textContent = one ? 'One word has no options to choose from.' : nSame + ' words have no options to choose from.';
        else $('.wt').textContent = (one ? 'One word doesn’t change form — ' : nSame + ' words don’t change form — ') + (o.baseBr ? (one ? 'its brackets give the answer.' : 'their brackets give the answer.')
          : (one ? 'in the box it’s the answer itself.' : 'in the box they’re the answers themselves.'));
        $('.wb').textContent = nSame === 1 ? 'Bring it back' : 'Bring them back';
      }
      keptNow = nSame;
      $('.wrap').classList.toggle('nogaps', !G.length);           // светодиод главной клавиши гаснет: печатать ещё нечего
      var rs = $('.resume');
      rs.hidden = !(lastCleared && !model.length);
      $('.wake2').hidden = !(cfg.asleep && mode === 'mark' && model.length);
      if (!rs.hidden) $('.rs').textContent = '↩ Back to your sheet' + (lastCleared.title ? ' — ' + lastCleared.title : '');
      var b = o.bank !== 'off' ? F.bankOf(model, o) : null;
      $('.ins').textContent = F.instructionFor(o, b ? b.extra : 0);
      // рамка банка видна сразу — спрятанное слово «влетает» в неё, а не появляется ниоткуда (автор 23.09)
      var bank = $('.bank'), words = b ? b.words : [];
      bank.hidden = o.bank === 'off' || !model.length;              // пока текста нет, говорит пустое окно, рамка не нужна
      bank.classList.toggle('empty', !words.length);
      bank.innerHTML = (words.length || (b && b.exWord) ? (b && b.exWord ? '<span class="exw">' + F.esc(b.exWord) + '</span>' : '') +
        words.map(function (w) { return '<span>' + F.esc(w) + '</span>'; }).join('')
        : '<em>' + (o.bankForms ? 'Base forms of the hidden words will appear here' : 'Hidden words will appear here') + '</em>');
      // начальная форма нужна, только если хоть одно спрятанное слово меняет форму: у предлога «(in)» выдаёт ответ
      var canForm = !G.length || G.some(function (g) { return g.base && (g.base.toLowerCase() !== g.a.toLowerCase() || F.freeForm(g)); });
      var NOFORM = 'These words don’t change form — a base form would give the answer away';
      drawPult();
      $('.d3').hidden = true;                                   // лишние слова правят в окне листа (вкладка Exercise)
      [].forEach.call(sh.querySelectorAll('.seg label'), function (l) { l.classList.toggle('on', l.querySelector('input').checked); });
      var words = 0;
      model.forEach(function (p) { words += (p.text.match(/[A-Za-zÀ-ÿ0-9’'-]+/g) || []).length; });
      $('.tl').textContent = origin + ' · ' + words + ' words';
      $('.ph0').hidden = model.length > 0;
      var n = G.length;                                               // ответов: has … been doing — один пропуск
      $('.count').innerHTML = '<b>' + n + '</b> ' + (n === 1 ? 'gap' : 'gaps') + (lvOn ? ' · ' + slots.length + ' sheets' : '');
      $('.go').disabled = !n; $('.more').disabled = !n;
      /* Этапы (автор 24.09): видно только то, что уже имеет смысл. 0 — пусто: только входы; 1 — есть текст: подсказка и лестница;
         2 — есть пропуски: выгрузка и страница листа. Будущее не висит выключенными кнопками. */
      var stage = !model.length ? 0 : n ? 2 : 1;
      if (typeof trackStage === 'function') trackStage(stage);
      $('.wrap').classList.toggle('s0', stage === 0);
      if (mode === 'mark' && (stage === 0) !== markEmpty && !cfg.noPage) tellMarker();
      if (typeof placeMode === 'function') placeMode(stage);
      $('.lbl').hidden = stage === 0; $('.pult').hidden = stage === 0; $('.ctl').hidden = stage === 0;
      $('.pages').hidden = stage < 2; $('.pf').hidden = stage < 2; $('.how').hidden = stage === 0 || (stage === 2 && !editing); $('.ins').hidden = stage === 0;
      if (!model.length) box.contentEditable = 'true';                // пустое окно принимает вставку и набор
      else box.contentEditable = editing ? 'true' : 'false';
      // заголовок правится там же, где текст, — в режиме ✎ (проба автора 30.09: правка вне ✎ отменялась вместе с прошлым шагом)
      $('.ttl').readOnly = !editing && model.length > 0;
      box.classList.toggle('editing', editing && model.length > 0); box.classList.toggle('hiding', !editing && model.length > 0);
      $('.ed').classList.toggle('on', editing);
      $('.how').textContent = editing ? 'Editing the text. Press ✎ again to hide words.'
        : 'Click a word to hide it. Select a few words to hide a phrase.';
      $('.how').classList.toggle('tip', stage === 1 && !editing);
      coachStep(stage);
      if (cfg.onChange) {
        var park = function (u) { return u ? { model: u.model, title: u.title, origin: u.origin, source: u.source || '' } : null; }, others = {};
        Object.keys(WS).forEach(function (k) {
          if (k !== mode && WS[k]) others[k] = { model: WS[k].model, title: WS[k].title, origin: WS[k].origin, source: WS[k].source, parked: park(WS[k].parked), ex: WS[k].ex };
        });
        cfg.onChange({ model: model, title: $('.ttl').value, origin: origin, source: source, parked: park(lastCleared),
          tab: mode, forced: forced, ex: exNow(), ws: others });
      }
      pvPush();
    }

    function getSel() { return sh.getSelection ? sh.getSelection() : document.getSelection(); }

    // ——— первый раз — за руку: шаг 0 — ещё не прятал ни одного слова; 1 — прятал, PDF ещё не показали; 2 — всё показано
    var coach = 3, STOPW2 = /^(that|this|with|have|from|they|there|their|were|been|will|would|about|into|then|than|when|what|which|some)$/i;
    // шаги: 0 — рука на слове · 1 — рука на ленте листов · 2 — вспышка PDF · 3 — всё показано. Новый ключ fibCoach2: лента появилась —
    // тур проходят заново и те, кто видел старый
    try { coach = +(localStorage.getItem('fibCoach2') || 0); } catch (e) { coach = 0; }
    // в расширении правда — в хранилище расширения (фон сбрасывает его при перезагрузке во время разработки); localStorage — только стенду
    try { chrome.storage.local.get(['fibCoach2'], function (r) { coach = r && r.fibCoach2 != null ? +r.fibCoach2 : 0; refresh(); }); } catch (e) { /* стенд */ }
    function saveCoach(v) {
      coach = v;
      try { localStorage.setItem('fibCoach2', String(v)); } catch (e) { /* пусто */ }
      try { chrome.storage.local.set({ fibCoach2: v }); } catch (e) { /* стенд */ }
    }
    var hintGaps = -1;
    function startStripHint() {
      var card = $('.pgrow .pcard'), n = box.querySelectorAll('.gap').length;
      if (hintGaps < 0) hintGaps = n;
      if (n >= hintGaps + 3) { endStripHint(); return; }        // понял и работает дальше — не висим над ним
      if (!card || card.classList.contains('hint')) return;
      card.classList.add('hint');
      card.querySelector('.pimg').insertAdjacentHTML('beforeend', ICON_HAND);
    }
    function endStripHint() {
      if (coach !== 1) return;
      [].forEach.call(sh.querySelectorAll('.pcard.hint'), function (c) { c.classList.remove('hint'); var h = c.querySelector('.hand'); if (h) h.remove(); });
      saveCoach(3);
      var go = $('.go'); go.classList.remove('pulse'); void go.offsetWidth; go.classList.add('pulse');
    }
    function coachWord() {
      var w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), n, m, re = /\b[a-z][A-Za-z]{4,}\b/g;   // слово со строчной, от 5 букв: не «Many» в начале фразы
      while ((n = w.nextNode())) {
        if (chipOf(n)) continue;
        re.lastIndex = 0;
        while ((m = re.exec(n.nodeValue))) {
          if (STOPW2.test(m[0])) continue;
          var r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
          return r;
        }
      }
      return null;
    }
    function coachStep(stage) {
      var c = $('.coach'), sheet = $('.sheet');
      if (stage === 2 && coach < 1) saveCoach(1);        // первый пропуск есть — рука переходит на ленту (drawStrip), потом вспышка PDF
      var on = stage === 1 && coach < 1 && !editing;
      $('.wrap').classList.toggle('coaching', on);
      if (!on) { c.hidden = true; return; }
      placeCoach();
      clearTimeout(coachT); coachT = setTimeout(placeCoach, 300);   // вёрстка могла ещё сдвинуться (шрифты, полоса входов наверху)
    }
    var coachT = 0;
    function placeCoach() {
      var c = $('.coach'), sheet = $('.sheet');
      if (!$('.wrap').classList.contains('coaching')) return;
      var r = coachWord();
      if (!r) { c.hidden = true; return; }
      var a = r.getBoundingClientRect(), z = sheet.getBoundingClientRect();
      if (!a.width) { c.hidden = true; return; }
      var x = a.left - z.left + sheet.scrollLeft, y = a.top - z.top + sheet.scrollTop;
      c.style.left = (x - 5) + 'px'; c.style.top = (y - 3) + 'px';
      var ring = c.querySelector('.ring'), hand = c.querySelector('.hand');
      ring.style.width = (a.width + 10) + 'px'; ring.style.height = (a.height + 6) + 'px';
      hand.style.left = (a.width / 2 + 5 - 9) + 'px'; hand.style.top = (a.height / 2 + 3 - 2) + 'px';
      c.hidden = false;
    }

    /* Выделение → пропуск. Края выделения метим невидимыми знаками, читаем модель, находим метки — так не нужно
       считать смещения по узлам руками. Выделение через два абзаца не прячем: пропуск живёт внутри абзаца. */
    function hideSelection() {
      var sel = getSel();
      if (!sel || !sel.rangeCount || sel.isCollapsed) return false;
      var r = sel.getRangeAt(0);
      if (!box.contains(r.startContainer) || !box.contains(r.endContainer)) return false;
      snapshot(false);                                                // спрятать слово или фразу — отменяемо
      var a = r.cloneRange(), z = r.cloneRange();
      var ca = chipOf(r.startContainer), cz = chipOf(r.endContainer);
      if (ca) a.setStartBefore(ca);
      if (cz) z.setEndAfter(cz);
      var m1 = document.createTextNode(''), m2 = document.createTextNode('');
      z.collapse(false); z.insertNode(m2);
      a.collapse(true); a.insertNode(m1);
      var model = readModel(), hit = -1;
      model.forEach(function (p, i) { if (p.text.indexOf('') >= 0 && p.text.indexOf('') >= 0) hit = i; });
      if (hit < 0) {
        m1.remove(); m2.remove(); box.normalize();
        hideBtn.hidden = true;
        toast('A gap lives inside one paragraph — select words within one paragraph.');
        return false;
      }
      var p = model[hit], s = p.text.indexOf(''), e = p.text.indexOf('');
      var fix = function (x) { return x - (x > s ? 1 : 0) - (x > e ? 1 : 0); };
      p.gaps = p.gaps.map(function (g) { return g.length > 2 ? [fix(g[0]), fix(g[1]), g[2]] : [fix(g[0]), fix(g[1])]; });
      p.text = p.text.replace('', '').replace('', '');
      var snap = F.snapRange(p.text, s, e - 1);
      if (snap) { F.putGap(p, snap); F.tidyGaps(p); }              // has + changed вплотную — один пропуск (составной ответ, 26.09)
      render(model);
      if (snap) {
        var ci = 0, k = -1;
        model.forEach(function (q, qi) { q.gaps.forEach(function (g) { if (qi === hit && g[0] <= snap[0] && g[1] >= snap[1]) k = ci; ci++; }); });
        if (k >= 0) fly(box.querySelectorAll('.gap')[k]);
      }
      if (sel.removeAllRanges) sel.removeAllRanges();
      hideBtn.hidden = true;
      return true;
    }

    // спрятанное слово летит в рамку банка — видно, куда оно делось
    function fly(el) {
      var bank = $('.bank');
      if (!el || bank.hidden) return;
      var a = el.getBoundingClientRect(), z = bank.getBoundingClientRect();
      if (!a.width || !z.width) return;
      var g = document.createElement('span');
      g.className = 'ghost'; g.textContent = el.dataset.a;
      g.style.left = a.left + 'px'; g.style.top = a.top + 'px';
      sh.appendChild(g);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          g.style.transform = 'translate(' + Math.round(z.left + 14 - a.left) + 'px,' + Math.round(z.top + 6 - a.top) + 'px) scale(.92)';
          g.style.opacity = '0.25';
        });
      });
      setTimeout(function () { g.remove(); bank.classList.add('got'); setTimeout(function () { bank.classList.remove('got'); }, 450); }, 600);
    }

    // кнопка «Hide» у выделения из нескольких слов
    function placeHideBtn() {
      var sel = getSel();
      // в правке (✎) и в пустом окне слова не прячут — плашке там не место (проход стенда 29.09: висела над текстом после Backspace)
      if (editing || box.isContentEditable || !sel || !sel.rangeCount || sel.isCollapsed || !box.contains(sel.anchorNode)) { hideBtn.hidden = true; return; }
      var rr = sel.getRangeAt(0).getBoundingClientRect(), pr = pb.getBoundingClientRect();
      if (!rr.width) { hideBtn.hidden = true; return; }
      hideBtn.style.left = Math.max(8, Math.min(pr.width - 70, rr.left - pr.left + rr.width / 2 - 26)) + 'px';
      hideBtn.style.top = (rr.top - pr.top + pb.scrollTop - 34) + 'px';
      hideBtn.hidden = false;
    }

    // начальную форму угадывают правила; ошибку или словообразование (HAPPY → unhappiness) учитель правит сам
    function editBase(c) {
      var hb = c.querySelector('.hb'), inp = document.createElement('input'), was = hb.textContent.replace(/^\(|\)$/g, '');
      inp.className = 'bed'; inp.value = was;
      hb.replaceWith(inp); inp.focus(); inp.select();
      var fin = false, done = function (save) {
        if (fin) return; fin = true;                                   // blur после replaceWith не повторяет (финальная проверка 29.09)
        if (save && inp.value.trim() !== was) { snapshot(false); c.dataset.b = inp.value.trim(); }   // без правки — форма остаётся угаданной
        var nh = document.createElement('span'); nh.className = 'hb';
        inp.replaceWith(nh); refresh();
      };
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); done(true); }
        if (e.key === 'Escape') done(false);
        e.stopPropagation();
      });
      inp.addEventListener('blur', function () { if (inp.isConnected) done(true); });
      inp.addEventListener('click', function (e) { e.stopPropagation(); });
    }

    /* Клик по слову прячет его (автор 24.09: «как он догадается, что нажать дважды? так мы потеряем юзеров»; во всех живых
       инструментах — один клик). Слово под курсором подсвечивается — видно, что будет спрятано. Правка текста — режим ✎. */
    function wordAt(node, off) {
      if (!node || node.nodeType !== 3 || !box.contains(node) || chipOf(node)) return null;
      var t = node.nodeValue, re = /[\p{L}\p{N}’']/u, a = off, z = off;
      while (a > 0 && re.test(t.charAt(a - 1))) a--;
      while (z < t.length && re.test(t.charAt(z))) z++;
      while (a < z && /[’']/.test(t.charAt(a))) a++;
      while (z > a && /[’']/.test(t.charAt(z - 1))) z--;
      if (a >= z) return null;
      var r = document.createRange(); r.setStart(node, a); r.setEnd(node, z);
      return r;
    }
    function wordRangeAt(x, y) {
      var node = null, off = 0;
      try {
        var cp = document.caretPositionFromPoint && document.caretPositionFromPoint(x, y, { shadowRoots: [sh] });
        if (cp) { node = cp.offsetNode; off = cp.offset; }
      } catch (e) { node = null; }
      var r = wordAt(node, off);
      if (!r) return null;
      var b = r.getBoundingClientRect();                              // точка — на самом слове, а не у края строки
      return x >= b.left - 2 && x <= b.right + 2 && y >= b.top - 2 && y <= b.bottom + 2 ? r : null;
    }
    // root.CSS, не CSS: внутри модуля CSS — наш массив стилей (строка 29), он заслонял браузерный CSS — подсветка не включалась ни разу (найдено 29.09)
    var HOVER = root.CSS && root.CSS.highlights && root.Highlight;
    function clearHover() { if (HOVER) root.CSS.highlights.delete('fib-hover'); }
    box.addEventListener('mousemove', function (e) {
      if (!HOVER || editing || box.isContentEditable || chipOf(e.target) || e.buttons) { clearHover(); return; }
      var r = wordRangeAt(e.clientX, e.clientY);
      if (r) root.CSS.highlights.set('fib-hover', new root.Highlight(r)); else clearHover();
    });
    box.addEventListener('mouseleave', clearHover);
    function setEditing(on) {
      editing = !!on; clearHover(); hideBtn.hidden = true; refresh();   // плашка от выделения до ✎ не остаётся висеть в правке
      if (editing) box.focus();
    }
    $('.ed').onclick = function () { setEditing(!editing); };
    box.addEventListener('mouseup', function () { setTimeout(placeHideBtn, 0); });
    box.addEventListener('keyup', function (e) { if (e.shiftKey) placeHideBtn(); });
    hideBtn.addEventListener('mousedown', function (e) { e.preventDefault(); });   // не терять выделение по нажатию
    hideBtn.addEventListener('click', function () { hideSelection(); });
    box.addEventListener('click', function (e) {
      var c = chipOf(e.target);
      if (c) {                                                         // клик по пропуску — вернуть слово (в любом режиме)
        if (e.target.classList.contains('hb') && o.baseBr) { editBase(c); return; }
        snapshot(false);                                              // вернуть слово — отменяемо
        var all = [].slice.call(box.querySelectorAll('.gap')), ci = all.indexOf(c), back = [c];
        F.listGaps(readModel()).forEach(function (g) { if (g.ci.indexOf(ci) >= 0) back = g.ci.map(function (k) { return all[k]; }); });
        back.forEach(function (x) { if (x) x.replaceWith(document.createTextNode(x.dataset.a)); });   // составной ответ уходит целиком
        box.normalize();
        refresh();
        return;
      }
      if (editing || box.isContentEditable || e.detail > 1) return;
      var sel = getSel();
      if (sel && sel.rangeCount && !sel.isCollapsed) return;           // протянул по словам — это фраза: кнопка «Hide»
      var r = wordRangeAt(e.clientX, e.clientY) || (sel && sel.rangeCount ? wordAt(sel.anchorNode, sel.anchorOffset) : null);
      if (!r) return;
      sel.removeAllRanges(); sel.addRange(r);
      clearHover();
      hideSelection();
    });
    // набор в пустом окне — это правка: окно остаётся редактируемым, пока учитель сам не выключит ✎
    var pasting = false;
    box.addEventListener('input', function (e) { if (e.target !== box) return; if (!pasting && !editing && box.isContentEditable) editing = true; refresh(); });
    // набор текста — один шаг отмены на «очередь» набора (пауза 1,5 с — новый шаг)
    var typing = false, typeT = 0;
    box.addEventListener('beforeinput', function (e) {
      if (pasting || e.target !== box || !box.isContentEditable) return;   // набор только в самом листе в режиме ✎ (проверка 1.0.1)
      if (!typing) snapshot(false);
      typing = true; clearTimeout(typeT); typeT = setTimeout(function () { typing = false; }, 1500);
    });
    $('.un').onclick = function () { undoLast(); };
    box.addEventListener('dragstart', function (e) { e.preventDefault(); });   // внутри окна текст не таскаем — только правим
    box.addEventListener('paste', function (e) {
      var cd = e.clipboardData || root.clipboardData;
      var item = cd && cd.items && [].filter.call(cd.items, function (it) { return it.kind === 'file' && /^image\//.test(it.type); })[0];
      if (item) { e.preventDefault(); readImage(item.getAsFile()); return; }                 // скриншот из буфера
      var t = cd.getData('text/plain');
      if (!t) return;
      e.preventDefault();
      t = cleanPasted(t);
      snapshot(false);                                                 // вставка — отменяемо
      var ok = false;
      pasting = true;                                  // вставка — это приход текста, а не набор: режим правки не включаем
      try { ok = document.execCommand('insertText', false, t); } catch (x) { ok = false; }
      pasting = false;
      if (!ok) { var m = readModel(); splitParas(t).forEach(function (s) { m.push({ text: s, gaps: [] }); }); render(m); }
      else refresh();
    });
    // Ctrl+V / ⌘V в любом месте панели, пока лист Marker пуст, — текст в лист (27.09: где маркеру нельзя, копируют и вставляют; учитель щёлкнул
    // по панели, а не в окно листа). Поля ввода (заголовок, тема Generate) и само окно листа — как обычно
    document.addEventListener('paste', function (e) {
      if (mode !== 'mark' || readModel().length) return;
      var t0 = e.composedPath ? e.composedPath()[0] : e.target;
      if (t0 && (t0 === box || (t0.nodeType === 1 && box.contains(t0)) || /^(INPUT|TEXTAREA|SELECT)$/.test(t0.tagName || '') || t0.isContentEditable)) return;
      var cd = e.clipboardData; if (!cd) return;
      var item = cd.items && [].filter.call(cd.items, function (it) { return it.kind === 'file' && /^image\//.test(it.type); })[0];
      if (item) { e.preventDefault(); readImage(item.getAsFile()); return; }
      var t = cd.getData('text/plain'); if (!t || !t.trim()) return;
      e.preventDefault();
      snapshot(false);
      render(splitParas(cleanPasted(t)).map(function (s0) { return { text: s0, gaps: [] }; }));
    });
    // перетащить выделенный на странице текст в панель — он встаёт в конец
    pb.addEventListener('dragover', function (e) { e.preventDefault(); $('.sheet').classList.add('over'); });
    pb.addEventListener('dragleave', function (e) { if (!pb.contains(e.relatedTarget)) $('.sheet').classList.remove('over'); });
    pb.addEventListener('drop', function (e) {
      $('.sheet').classList.remove('over');
      var files = e.dataTransfer && e.dataTransfer.files, img = files && [].filter.call(files, function (f) { return /^image\//.test(f.type); })[0];
      if (img) { e.preventDefault(); readImage(img); return; }
      var t = e.dataTransfer && e.dataTransfer.getData('text/plain');
      if (!t) return;
      e.preventDefault();
      var m = readModel();
      splitParas(t).forEach(function (s) { m.push({ text: s, gaps: [] }); });
      if (origin === 'Whole page') origin = 'Your text';
      editing = false;
      render(m);
    });

    /* ——— пульт: вид упражнения — табличка с дверью (стенд 26.09). Строка показывает, что уйдёт в печать (при трёх уровнях — три картинки
       пропуска со звёздами), щелчок открывает окно листа на вкладке Exercise: галерея там, рядом с крупным листом. «★ 3 levels» — здесь. */
    function drawPult() {
      var cs = cur(), c = cardOf(cs.c);
      $('.excur').innerHTML = lvOn ? slots.map(function (sl, i) {
        return '<span class="lvx"><span class="st">' + STARS[i] + '</span><span class="xp">' + pultPic(cardOf(sl.c), sl.v) + '</span></span>';
      }).join('') + '<em>›</em>'
        : '<span class="xp">' + pultPic(c, cs.v) + '</span><b>' + c.nm + (c.vars.length > 1 ? '<i> · ' + varOf(c, cs.v)[1] + '</i>' : '') + '</b><em>›</em>';
      $('.excur').title = 'Choose the exercise — next to the big sheet';
      $('.x3').classList.toggle('on', lvOn);
      $('.x3').textContent = '★ ' + (lvOn ? slots.length : 3) + ' levels';
      $('.bays').hidden = true; $('.gal').hidden = true; $('.vchips').innerHTML = '';
    }
    // классический клоуз — тихий вариант «Empty gaps»: прячем каждое 7-е слово, первое предложение не трогаем (METODIKA.md; Undo вернёт)
    // строка упражнения — дверь в окно листа (вкладка Exercise); «★ 3 levels» — включает три листа здесь же, с умолчаниями от вида
    $('.pult').addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('button');
      if (!t || t.disabled) return;
      if (t.classList.contains('excur')) {                              // открывает И закрывает (автор 26.09)
        if (pvWin > 0) openPreview(pageOfAct(), 'ex');                  // своё окно Chrome уходит за главное — щелчок его поднимает
        else if (pvOpen()) closePreview(); else openPreview(pageOfAct(), 'ex');
      }
      else if (t.classList.contains('x3')) lvToggle();
    });
    $('.extra').oninput = function () { extraAuto = false; extraMine = $('.extra').value; extraSig = sigNow(); refresh(); };
    $('.ttl').oninput = refresh;
    // правка заголовка — свой шаг отмены, как набор текста: одна «очередь» набора (пауза 1,5 с — новый шаг)
    var ttlTyping = false, ttlT = 0;
    $('.ttl').addEventListener('beforeinput', function () {
      if ($('.ttl').readOnly) return;                                 // вне ✎ Chrome всё равно шлёт beforeinput — шага отмены нет
      if (!ttlTyping) snapshot(false);
      ttlTyping = true; clearTimeout(ttlT); ttlT = setTimeout(function () { ttlTyping = false; }, 1500);
    });
    $('.whole').onclick = function () { if (cfg.onWhole) cfg.onWhole(); };
    if ($('.x')) $('.x').onclick = function () { if (cfg.onClose) cfg.onClose(); };

    // ——— экспорт: главное действие по кнопке, остальные — в меню стрелки; выбранное запоминается (как в ExportGPT)
    var toastT = 0, undo = [], lastSame = 0, keptNow = 0;
    $('.wb').onclick = function () { returnSame(); };
    $('.wx').onclick = function () { lastSame = keptNow; refresh(); };
    // вернуть в текст слова, у которых скобки выдают ответ
    function returnSame() {
      var m = readModel(), G = F.listGaps(m), drop = {}, k = 0;
      snapshot(false);
      var o1 = opts();
      G.forEach(function (g) { if (badOf(g, o1)) g.ci.forEach(function (ci) { drop[ci] = 1; }); });
      m.forEach(function (p) { p.gaps = p.gaps.filter(function () { return !drop[k++]; }); });
      lastSame = 0;
      render(m);
    }
    // тост; с отменой — последний добавленный кусок можно вернуть назад одним нажатием; act — своя кнопка {label, fn}
    function toast(msg, withUndo, act) {
      var t = $('.toast');
      t.textContent = msg; t.hidden = false;
      if (act) {
        var b = document.createElement('a'); b.textContent = act.label;
        b.onclick = function () { t.hidden = true; act.fn(); };
        t.appendChild(b);
      }
      if (withUndo && undo.length) {
        var a = document.createElement('a'); a.textContent = 'Undo';
        a.onclick = function () { undoLast(); };
        t.appendChild(a);
      }
      // с кнопкой («Download the answer key») тост живёт дольше; пока панель скрыта (учитель ушёл во вкладку Docs), отсчёт не идёт
      var arm = function () { clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, act ? 20000 : 7000); };
      clearTimeout(toastT);
      if (document.hidden) document.addEventListener('visibilitychange', function f() { if (!document.hidden) { document.removeEventListener('visibilitychange', f); arm(); } });
      else arm();
    }
    function snapshot(mark) {
      undo.push({ model: readModel(), title: $('.ttl').value, origin: origin, source: source, mark: !!mark, mine: extraMine, sig: extraSig, auto: extraAuto });
      if (undo.length > 20) undo.shift();
      unSync(true);
    }
    function unSync(v) { $('.un').hidden = !v; }   // ↶ видна, пока есть что отменять; её место — в столбике у правого края листа
    /* Отменить последнее (автор 28.09: «нужна кнопка отменить последнее действие — удалил слово и уже не помню какое»): клавиша ↶ в инструментах
       листа, видна, пока есть что отменять. Снимок — перед каждым действием с листом: спрятать слово или фразу, вернуть слово, правка формы
       в скобках, набор текста (подряд набранное — одним шагом), вставка, ластик, новый текст с маркера, фото, генерации. */
    function undoLast() {
      var u = undo.pop(); if (!u) return;
      $('.ttl').value = u.title; origin = u.origin; if (u.source != null) source = u.source;
      if (u.ex) exSet(u.ex);
      mineBack(u);
      if (!readModel().length) SF[mode] = { quiet: 1 };            // ↶ от пустого листа к прежнему — не новый текст
      render(u.model);
      if (!u.model.length) closePreview();                           // ↶ до пустого листа — окно листа не держит прежний текст
      if (mode === 'mark' && u.mark && cfg.onUndoMark) cfg.onUndoMark();
      if (mode === 'mark' && u.cleared && cfg.onRestoreMarks) cfg.onRestoreMarks();
      if (u === lastCleared) lastCleared = null;
      $('.toast').hidden = true;
      unSync(undo.length > 0);
    }
    // ластик (автор 26.09: «не хватает кнопки убрать весь текст с листа, чтобы осталось пустое окно»)
    // пустой лист = домашний экран: ластик у листа и домик в шапке (автор 26.09: «вернуться к домашнему окну — не только ластиком»)
    var lastCleared = null;
    function clearSheet(msg) {
      if (!readModel().length) return;
      snapshot(false); undo[undo.length - 1].cleared = true; lastCleared = undo[undo.length - 1];
      editing = false; lastSame = 0; $('.ttl').value = ''; source = ''; origin = 'Your text';
      render([]);
      if (mode === 'mark' && cfg.onClearMarks) cfg.onClearMarks();
      closePreview();
      toast(msg, true);
    }
    function resumeSheet() {
      var u = lastCleared; if (!u) return;
      lastCleared = null;
      var k = undo.indexOf(u); if (k >= 0) undo.splice(k, 1);
      $('.ttl').value = u.title; origin = u.origin; source = u.source || ''; editing = false; mineBack(u); SF[mode] = { quiet: 1 }; render(u.model);
      if (mode === 'mark' && cfg.onRestoreMarks) cfg.onRestoreMarks();
      $('.toast').hidden = true;
      unSync(undo.length > 0);
    }
    $('.clr').onclick = function () { clearSheet('The sheet is empty.'); };
    $('.hm').onclick = function () { clearSheet('Home. Your sheet waits under “Back to your sheet”.'); };
    $('.rs').onclick = resumeSheet;
    var modal = modalIn($('.wrap'));
    function run(k) {
      exportAction(k, readModel(), outOpts(), letterPaper(), { toast: toast, modal: modal, shadow: sh });
      if (!F.listGaps(readModel()).length) return;
      rateAfterExport();
      // событие GA4 (1.0.1): чем выгрузил, откуда текст, какой вид, сколько уровней — без текста листа. Счёт листов для адреса удаления
      // (?sheets=) — это RATE.n, его читает фон (background.js)
      track('sheet_download', { format: k, entry: entryOf(origin), kind: lvOn ? slots.map(function (x) { return x.c; }).join('+') : EX.card,
        levels: lvOn ? slots.length : 1 });
    }
    /* Просьба об оценке (канон 4.6; 28.09; 1.0.5 — слово автора 17.11, по образцу таймера 1.2.3). После ВТОРОГО скачивания (любой выход листа
       с пропусками: PDF, Word, Print, Copy, Google Docs), а дальше по ритму (1.0.6, ниже), пока нет ответа, — карточка поверх листа: простой вопрос,
       пять звёзд, «×». После первого не просим: не разобравшись, человек может поставить плохую оценку (слово автора). Лист под карточкой живёт —
       текст с маркера в него приходит, — но закрыт, пока человек не решит: звезда · «×» · Esc · щелчок в любом месте панели. Такой щелчок — только
       «не сейчас», его действие не выполняется: иначе PDF под щелчком тут же скачал бы лист и снова позвал карточку. Окно-подсказка Google Docs
       (modal) — поверх карточки и щелчки в нём проходят. 4–5★ → отзывы в CWS и строка, как дойти до отзыва: страницу стора расширение тронуть
       не может, а панель одна на окно и стоит рядом с вкладкой стора; 1–3★ → «What went wrong?» (fib-pages/feedback/?stars=N — та же форма,
       что у страницы удаления). Ответил — сами больше не просим; «Rate us» слева от клавиши PDF — всегда, по желанию. Не замок: правило стора
       запрещает отзывы за выгоду (Spam and Abuse; DECISIONS таймера 16.11). Состояние — chrome.storage.local, fibRate {n, rated, ask, asks, since, at}; n — ещё
       и счёт листов для адреса страницы удаления (?sheets=, background.js). События GA4: rate_shown {src: export · open · link} — на каждое
       появление вопроса; rate {stars} — ответ (1.0.1). */
    var FEEDBACK_URL = 'https://panarini.github.io/fib-pages/feedback/';
    // Ритм (слово автора 11.12, как у шумомера): после вопроса — не раньше следующего дня и через скачивание; после трёх вопросов без ответа —
    // раз в неделю. Навсегда вопрос не уходит: его закрывает только звезда. asks — сколько раз спросили, since — скачиваний с тех пор, at — когда.
    // Запись до 1.0.6 без asks, а листов уже два: значит, вопрос видели.
    function rateFresh(r) { return Object.assign({ n: 0, rated: false, ask: false, asks: r && r.n >= 2 ? 1 : 0, since: 0, at: 0 }, r || {}); }
    var RATE = rateFresh(), rateState = '', rateByHand = false, thxT = 0, HOUR = 3600e3;
    // на несколько часов короче суток и недели: завтра урок может быть раньше
    function rateDue() { return !RATE.asks || (RATE.since >= 2 && Date.now() - RATE.at >= (RATE.asks < 3 ? 18 * HOUR : 7 * 24 * HOUR - 6 * HOUR)); }
    function rateSave() { try { chrome.storage.local.set({ fibRate: RATE }); } catch (e) { /* стенд */ } }
    // '' — карточки нет · 'ask' — вопрос и звёзды · 'thx' — спасибо и подсказка (лён ушёл, щелчки сквозь, сама уходит через минуту)
    function rateShow(state, src) {
      var c = $('.rcard'); rateState = state; clearTimeout(thxT);
      if (state !== 'ask') rateByHand = false;
      c.hidden = !state; c.classList.toggle('thx', state === 'thx');
      $('.rq').hidden = $('.rst').hidden = state === 'thx'; $('.rthx').hidden = state !== 'thx';
      if (state === 'ask' && src) track('rate_shown', { src: src });
      if (state === 'thx') { $('.toast').hidden = true; thxT = setTimeout(function () { rateShow(''); }, 60000); }   // тост скачивания — под ней
      rateFit();
    }
    // вопрос закрывает работу только до «Exercise type» (проба автора 17.11: «чтобы exercise type оставался как прежде»): низ карточки — над
    // верхним краем пульта; пульта нет (пустой лист) — до подвала. Пульт сдвигается, когда лист растёт или колонку крутят, — следим
    function rateFit() {
      var c = $('.rcard');
      if (rateState !== 'ask') { c.style.bottom = ''; return; }
      var p = $('.pult'), r = p && !p.hidden && p.getBoundingClientRect(), w = $('.wrap').getBoundingClientRect();
      c.style.bottom = r && r.height ? Math.max(0, Math.round(w.bottom - r.top + 6)) + 'px' : '';
    }
    // вопрос виден, пока он «должен» (fibRate.ask) или пока человек сам открыл его через «Rate us»; спасибо досиживает свою минуту
    function rateSync(src) { if (rateState !== 'thx' && !rateByHand) rateShow(RATE.ask && !RATE.rated ? 'ask' : '', src); }
    function rateAfterExport() {
      RATE.n++; RATE.since++;
      if (!RATE.rated && !RATE.ask && RATE.n >= 2 && rateDue()) { RATE.ask = true; RATE.asks++; RATE.since = 0; RATE.at = Date.now(); }
      rateSave(); rateSync('export');
    }
    function rateLater() { RATE.ask = false; RATE.at = Date.now(); rateSave(); rateShow(''); }   // «не сейчас» — до следующего раза по ритму
    function rateAnswer(n) {
      RATE.rated = true; RATE.ask = false; rateSave();
      track('rate', { stars: n });                                  // событие GA4 (1.0.1) — до открытия страницы
      var id = root.chrome && chrome.runtime && chrome.runtime.id, store = n >= 4 && !!id;
      rateShow(store ? 'thx' : '');
      root.open(store ? 'https://chromewebstore.google.com/detail/' + id + '/reviews' : FEEDBACK_URL + '?stars=' + n, '_blank');
    }
    (function () {
      var host = $('.rst');
      for (var i = 1; i <= 5; i++) (function (n) {
        var b = document.createElement('button'); b.className = 'rs5'; b.title = n + (n === 1 ? ' star' : ' stars');
        b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4l-5.8 3 1.1-6.4L2.6 9.4l6.5-.9z" fill="currentColor"/></svg>';
        b.addEventListener('mouseenter', function () { [].forEach.call(host.children, function (x, j) { x.classList.toggle('lit', j < n); }); });
        b.addEventListener('mouseleave', function () { [].forEach.call(host.children, function (x) { x.classList.remove('lit'); }); });
        b.addEventListener('click', function () { rateAnswer(n); });
        host.appendChild(b);
      })(i);
      $('.rx').onclick = function () { if (rateState === 'thx') rateShow(''); else rateLater(); };
      $('.rlink').onclick = function () { if (rateState === 'ask') return; rateShow('ask', 'link'); rateByHand = true; };
      // вопрос ждёт решения: щелчок в любом месте панели, кроме самой карточки, «Rate us» и окна-подсказки, — «не сейчас», и только оно
      // (захват: до обработчика той клавиши, по которой щёлкнули). Спасибо уходит от любого щелчка мимо, а щелчок работает как обычно
      sh.addEventListener('click', function (e) {
        if (!rateState) return;
        var t = e.target, inBox = t.closest && t.closest('.rbox');
        if (rateState === 'thx') { if (!inBox) rateShow(''); return; }
        if (inBox || (t.closest && t.closest('.rlink, .modal'))) return;
        e.preventDefault(); e.stopPropagation(); rateLater();
      }, true);
      document.addEventListener('keydown', function (e) { if (rateState === 'ask' && e.key === 'Escape') rateLater(); });
      root.addEventListener('resize', rateFit); $('.pb').addEventListener('scroll', rateFit);
      try { var ro = new ResizeObserver(rateFit); ro.observe($('.pb')); ro.observe($('.work')); ro.observe($('.pult')); } catch (e) { /* старый движок */ }
      // панель открылась, а вопрос ещё ждёт ответа (после скачивания её закрыли, не решив) — он снова здесь
      try { chrome.storage.local.get(['fibRate'], function (r) { if (r && r.fibRate) RATE = rateFresh(r.fibRate); rateSync('open'); }); } catch (e) { rateSync('open'); }
      // панели в других окнах пишут тот же fibRate: держим его свежим, иначе старый RATE затрёт счёт листов (?sheets=) и ответ
      // (проверка 1.0.1, 29.09); событие показа — только там, где вопрос возник
      try { chrome.storage.onChanged.addListener(function (ch, area) { if (area === 'local' && ch.fibRate && ch.fibRate.newValue) { RATE = rateFresh(ch.fibRate.newValue); rateSync(); } }); } catch (e) { /* стенд */ }
    })();
    wireExport($('.wrap'), run);

    // ——— текст с фото (автор 23.09: «инпут по изображению уже сейчас… фото страницы учебника — наша фирменная фишка»)
    function shrinkImage(blob) {
      return createImageBitmap(blob).then(function (img) {
        var k = Math.min(1, 2400 / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        return c.toDataURL('image/jpeg', 0.85);
      });
    }
    // запрос идёт через фон расширения — так он не зависит от правил сайта, на котором открыта панель
    /* Варианты «Выбора» и корни «Слова от корня», которых нет в словаре (27.09): один запрос к воркеру на лист (/opts, ≈ полцента) — когда
       учитель выбрал один из этих видов (или он стоит среди трёх уровней). Спрошенное второй раз не спрашиваем. */
    function sentenceOf(t, s, e) {
      var st = 0, re = /[.!?]["”’)]*\s+/g, m;
      while ((m = re.exec(t)) && m.index + m[0].length <= s) st = m.index + m[0].length;
      var rest = t.slice(e), en = rest.search(/[.!?]["”’)]*(\s|$)/);
      return (t.slice(st, s) + '___' + (en < 0 ? rest : rest.slice(0, en + 1))).trim().slice(0, 380);
    }
    function needAux(model, G) {
      var ids = lvOn && slots ? slots.map(function (x) { return x.c; }) : [EX.card];
      var wc = ids.indexOf('choice') >= 0, wr = ids.indexOf('formation') >= 0, items = [];
      if ((!wc && !wr) || auxPending || Date.now() < auxWait || !G.length) return;
      G.forEach(function (g) {
        var k = g.a.trim().toLowerCase(), x = AUX[k];
        if (auxTried[k] || g.split) return;
        if ((wc && !F.choiceOf(g.a, { aux: AUX })) || (wr && !(x && x.r != null))) items.push({ a: g.a.trim(), s: sentenceOf(model[g.p].text, g.s, g.e) });
      });
      if (!items.length) return;
      items = items.slice(0, 40); items.forEach(function (it) { auxTried[it.a.toLowerCase()] = 1; });
      auxPending = true;
      callOcr({ type: 'opts', req: { items: items } }).then(function (r) {
        auxPending = false;
        if (!r || r.error || !r.items) {
          // сбой — не «слово не подходит»: метки попытки снять, спросить снова не раньше чем через минуту (проверка 1.0.1, 29.09 —
          // иначе слова оставались красными навсегда, хотя тост советует попробовать через несколько минут)
          // суточный лимит — ждём до полуночи UTC (иначе тост и запрос раз в минуту); иное — через минуту, один автоповтор
          var e = r && r.error || '', nd = new Date(); nd.setUTCHours(24, 0, 0, 0);
          items.forEach(function (it) { var k = it.a.toLowerCase(); delete auxTried[k]; auxFail[k] = 1; });
          auxWait = /today|tomorrow|midnight|next month/i.test(e) ? nd.getTime() : Date.now() + 60000;
          auxRetry++;
          // тост и автоповтор — только на первом сбое серии; дальше — по действию учителя, не чаще раза в минуту (финальная проверка 29.09)
          if (auxRetry === 1) toast(r && (r.error === 'offline' || r.error === 'not found') ? AI_DOWN : 'Could not find options: ' + (e || 'unknown error'));
          refresh();                                                   // точки ожидания уходят; слова без вариантов — красные до ответа ИИ
          clearTimeout(auxT); if (auxRetry === 1 && auxWait - Date.now() <= 60000) auxT = setTimeout(refresh, 61000);
          return;
        }
        auxRetry = 0;
        r.items.forEach(function (x, i) {
          var it = items[i]; if (!it || !x) return;
          var k = it.a.toLowerCase(), c = AUX[k] || {}; delete auxFail[k];
          if (x.d && x.d.length >= 2) c.d = x.d.slice(0, 2);
          c.r = x.r ? String(x.r).toUpperCase() : '';
          AUX[k] = c;
        });
        refresh();
      });
    }
    /* номер установки — случайный, не личный: по нему воркер держит дневной лимит на одного пользователя (v2.6, слово автора 27.09) */
    var UID = '';
    try {
      chrome.storage.local.get(['fibUid'], function (r) {
        UID = r && r.fibUid || '';
        // событие GA4 (1.0.1): номера ещё нет — панель открыта впервые; у пришедших с 1.0.0 он уже есть. Сам номер в GA4 не уходит
        track('panel_open', { first: UID ? 0 : 1 });
        if (!UID) { UID = root.crypto && crypto.randomUUID ? crypto.randomUUID() : 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); chrome.storage.local.set({ fibUid: UID }); }
      });
    } catch (e) { /* стенд */ }
    // сбой ИИ — событием ai_fail (1.0.1), одним местом для фото, скриншота, Generate и вариантов: что не вышло и почему
    var AI_WHAT = { ocr: 'read', gen: 'write', opts: 'opts' };
    function callOcr(payload) {
      // номер браузера — к каждому запросу ИИ (дневной лимит «на браузер», воркер v2.9). При переделке в callOcr + askAi (1.0.1) строка
      // выпала — поймала проверка 29.09: без неё лимит браузера становился общим лимитом на сетевой адрес всей школы
      if (UID) { if (payload.req) payload.req.uid = UID; else payload.uid = UID; }
      return askAi(payload).then(function (r) {
        if (r && r.error && AI_WHAT[payload.type]) track('ai_fail', { what: AI_WHAT[payload.type], why: whyOf(r.error) });
        return r;
      });
    }
    function askAi(payload) {
      if (root.chrome && chrome.runtime && chrome.runtime.id) {
        return new Promise(function (res) {
          try { chrome.runtime.sendMessage(payload, function (r) { res(r || { error: 'offline' }); }); } catch (e) { res({ error: 'offline' }); }
        });
      }
      var req = payload.type === 'poll' ? fetch(OCR_URL + '/r/' + payload.code)
        : payload.type === 'find' ? fetch(OCR_URL + '/find?q=' + encodeURIComponent(payload.q) + '&src=' + payload.src + (payload.hl ? '&hl=' + payload.hl : '') + (payload.uid ? '&uid=' + encodeURIComponent(payload.uid) : ''))
        : payload.type === 'gen' || payload.type === 'opts' ? fetch(OCR_URL + '/' + payload.type, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload.req) })
        : fetch(OCR_URL + '/ocr', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ image: payload.image, type: payload.mime, uid: payload.uid }) });
      return req.then(function (r) { return r.json().then(function (j) { return r.ok ? j : { error: j.error || 'HTTP ' + r.status }; }); })
        .catch(function () { return { error: 'offline' }; });
    }
    var reading = false;
    // «читаю фото / пишу текст» висит только на той закладке, куда придёт результат (ревью 26.09: закрывал лист другой закладки)
    var busyOn = {};                                              // закладка → текст «читаю / пишу»; фото и генерация не гасят друг друга
    function busy(tab, text, off) {
      if (tab && text) busyOn[tab] = text; else if (tab && off) delete busyOn[tab];
      var t = busyOn[mode]; if (t) $('.busy').lastChild.textContent = t;
      $('.busy').hidden = !t;
    }
    function readImage(blob) {
      if (reading) return;
      if (mode !== 'photo') setMode('photo');                 // картинка — это вход «Photo»: читаем там, где встанет текст
      reading = true; busy('photo', 'Reading the page… 10–30 seconds');
      shrinkImage(blob).then(function (data) { return callOcr({ type: 'ocr', image: data, mime: 'image/jpeg' }); })
        .then(function (r) { reading = false; busy('photo', '', true); gotPage(r, 'photo'); },
          function () { reading = false; busy('photo', '', true); toast('Could not open this image.'); });
    }
    function gotPage(r, how) {
      if (!r || r.error) {
        toast(r && r.error === 'offline' ? AI_DOWN : 'Could not read the page: ' + (r && r.error || 'unknown error'));
        return;
      }
      if (!r.paragraphs || !r.paragraphs.length) { toast(r.notes || 'No text was found on the photo.'); return; }
      // текст с фото — свой лист на закладке «Photo», с нуля (автор 26.09: дописывать фото к чужому тексту — выдуманный случай)
      var sheet = { model: r.paragraphs.map(function (s) { return { text: s, gaps: [] }; }), title: r.title || '',
        origin: how === 'phone' ? 'From your phone' : 'From a photo' };
      if (landOn('photo', sheet, 'The text from your photo is ready.'))
        toast((r.notes ? r.notes + ' ' : '') + 'Check the text: a photo can bring small mistakes.', true);
    }
    var pollT = 0, pollEnd = 0, code = '', idle = '';
    function startPhone() {
      code = (Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 8)).slice(0, 12);
      var cv = F.qrCanvas(OCR_URL + '/m/' + code + (UID ? '?u=' + encodeURIComponent(UID) : ''), 4), q = $('.qrc');   // номер браузера — фото с телефона в его лимит (воркер v2.9); адрес с номером — QR версии 5, до 106 байт
      q.innerHTML = ''; if (cv) q.appendChild(cv);
      idle = 'Scan with your phone camera'; $('.phone').hidden = false; $('.pst').textContent = idle;
      pollEnd = Date.now() + 10 * 60 * 1000; poll();
    }
    function poll() {
      clearTimeout(pollT);
      if (!code) return;
      // 10 минут вышли — код в воркере истёк: убрать и сам QR, иначе его отсканируют и снимок пропадёт (проверка 1.0.1, 29.09)
      if (Date.now() > pollEnd) { code = ''; $('.qrc').innerHTML = ''; $('.pst').textContent = 'This code has expired. Click “Use your phone” for a new one.'; return; }
      callOcr({ type: 'poll', code: code }).then(function (r) {
        if (r && r.paragraphs && r.paragraphs.length) { code = ''; $('.phone').hidden = true; gotPage(r, 'phone'); return; }
        // снимок без текста — приём не закрываем: учитель переснимет тем же телефоном, а тот снимок уже оплачен (проверка 1.0.1)
        if (r && r.paragraphs) { idle = 'No text was found — take another photo.'; $('.pst').textContent = idle; pollT = setTimeout(poll, 2500); return; }
        // нет связи — опрос не бросаем (1.0.1; раньше вставал насовсем): сеть вернётся, а фото с телефона ждёт в воркере 10 минут
        $('.pst').textContent = r && r.error === 'offline' ? AI_DOWN : idle;
        pollT = setTimeout(poll, 2500);
      });
    }
    $('.pup').onclick = function () { $('.file').click(); };
    $('.pph').onclick = startPhone;
    $('.file').onchange = function () { var f = this.files && this.files[0]; this.value = ''; if (f) readImage(f); };

    // ——— генерация (автор 24.09: «если идей нет, а знаю, какой материал хочу дать на уроке» — третий способ взять текст).
    // Форма — DECISIONS ночь-16: подсказки фокуса (fokusy.js), карточка «как на листе», лист открывается видом из карточки.
    var gp = $('.m-gen'), FOC = F.focus || null, EXCARD = { box: 'box', brackets: 'brackets', letters: 'letters', open: 'open', formation: 'formation', choice: 'choice' };
    var gs = { item: null, level: 2, age: 't12', len: 1, kind: 'story' }, gShown = [], gCur = -1;
    var gq = function (x) { return gp.querySelector(x); }, gIn = gq('.gz-in'), gList = gq('.gz-list'), gCard = gq('.gz-card');
    // уровень, ученики, объём и вид текста — привычки учителя: помнятся (Ольга 26.09: «B2 стоит — пусть запомнится»)
    try { chrome.storage.local.get(['fibGen'], function (r) {
      var v = r && r.fibGen; if (v) { ['level', 'age', 'len', 'kind'].forEach(function (k) { if (v[k] != null) gs[k] = v[k]; }); }
      gs.age = { kids: 'y9', teens: 't12' }[gs.age] || (BAND3[gs.age] ? gs.age : 't12');   // сохранённое до пяти групп
      gSync();
    }); } catch (e) { /* стенд */ }
    function gSave() { try { chrome.storage.local.set({ fibGen: { level: gs.level, age: gs.age, len: gs.len, kind: gs.kind } }); } catch (e) { /* стенд */ } }
    function gMark(label, q) {
      var i = q ? label.toLowerCase().indexOf(q.toLowerCase().trim()) : -1;
      if (i < 0) return F.esc(label);
      var j = i + q.trim().length;
      return F.esc(label.slice(0, i)) + '<mark>' + F.esc(label.slice(i, j)) + '</mark>' + F.esc(label.slice(j));
    }
    function gAbove(x) { var r = FOC && FOC.range(x); return !!r && BAND3[gs.age] !== 'kids' && gs.level < r[0]; }
    function gRender(q) {
      if (!FOC) { gList.hidden = true; return; }
      var html = '';
      gShown = q.trim() ? FOC.find(q, gs.level, BAND3[gs.age], 7) : FOC.popular(gs.level, BAND3[gs.age]);
      var an = GEN_AGES.filter(function (a) { return a[0] === gs.age; })[0];
      if (!q.trim()) html = '<div class="gz-hd">Often practised · ' + GEN_LEVELS[gs.level] + ' · ' + (an ? an[1] : '') + '</div>';
      html += gShown.map(function (x, i) {
        return '<button class="gz-it' + (i === gCur ? ' on' : '') + '" data-i="' + i + '"><span class="t"><span class="nm">' + gMark(x.label, q) + '</span>' +
          '<span class="lv' + (gAbove(x) ? ' up' : '') + '">' + F.esc(x.levels) + '</span></span><span class="g">gaps: ' + F.esc(x.gaps) + '</span></button>';
      }).join('');
      if (!q.trim() && html) html += '<div class="gz-own">Or type your own words with commas — each one becomes a gap.</div>';
      if (q.trim() && !gShown.length) html = gWords().length ? '' : '<div class="gz-own">Your own words — the AI will decide what to hide. Check the gaps after it writes.</div>';
      gList.innerHTML = html; gList.hidden = !html;
      // список — не ниже края листа: форма макета 2 короче списка, и прокрутка листа его обрезала (27.09)
      var sc = gp.closest('.sheet');
      if (sc && html) gList.style.maxHeight = Math.max(150, Math.min(300, sc.getBoundingClientRect().bottom - gIn.getBoundingClientRect().bottom - 12)) + 'px';
    }
    // пример «как на листе»: [спрятанное] → номер и линия; у форм — начальная форма в скобках
    function gExample(x) {
      var n = 0;
      return F.esc(x.example || '').replace(/\[([^\]]+)\]/g, function (all, a) {
        n++;
        var cl = x.clues && x.clues[n - 1], br = x.exercise === 'brackets' ? '<span class="br">(' + F.esc(cl || F.baseOf(a.replace(/&[a-z#0-9]+;/g, "'"))) + ')</span>' : '';
        return '<span class="num">(' + n + ')</span><span class="ln" style="min-width:' + Math.max(46, a.length * 7) + 'px"></span>' + br;
      });
    }
    // вид листа из фокуса; у 6–8 — всегда рамка слов: дети переписывают слово, а не меняют форму (Starters: ответы — существительные из рамки)
    function gEx(x) { return gs.age === 'y6' ? 'box' : /^(Word formation|Negative prefixes)/.test(x.label) ? 'formation' : x.exercise; }   // корень — свой вид (27.09)
    function gShowCard() {
      var x = gs.item;
      var wl = gWords();
      if (wl.length) {                                              // свои слова через запятую — они и есть пропуски
        gCard.hidden = false;
        gCard.innerHTML = '<div class="ex">' + wl.map(F.esc).join(' · ') + '</div><div class="meta"><span>Gaps: <b>your ' + wl.length +
          (wl.length > 1 ? ' words' : ' word') + '</b></span><span>On the sheet: <b>' + cardOf('box').nm + '</b></span></div>';
        return;
      }
      if (!x) {
        var t = gIn.value.trim();
        gCard.hidden = !t;
        gCard.innerHTML = t ? 'Your own focus: <b>' + F.esc(t) + '</b>. The AI decides what to hide — you can bring words back or hide others after.' : '';
        return;
      }
      var r = FOC.range(x), warn = r && gAbove(x) ? 'Usually taught from ' + GEN_LEVELS[r[0]] + ' — at ' + GEN_LEVELS[gs.level] + ' the text may feel hard.' : '';
      gCard.hidden = false;
      gCard.innerHTML = '<div class="ex">' + gExample(x) + '</div><div class="meta"><span>Gaps: <b>' + F.esc(x.gaps) + '</b></span>' +
        '<span>On the sheet: <b>' + F.esc(cardOf(gEx(x)).nm) + '</b></span><span>' + F.esc(x.levels) + '</span></div>' +
        (warn ? '<div class="warn">' + F.esc(warn) + '</div>' : '');
    }
    // выбран фокус — вид текста встаёт по нему (прошедшие времена — история, функции — диалог…); учитель меняет его щелчком
    // свои слова через запятую (подсказка не выбрана) — лексика урока: каждое слово станет пропуском
    function gWords() {
      var t = gIn.value;
      return !gs.item && /,/.test(t) ? t.split(/[,;\n]+/).map(function (w) { return w.trim(); }).filter(Boolean).slice(0, 20) : [];
    }
    function gChoose(x) { gs.item = x; gIn.value = x.label; gList.hidden = true; gCur = -1; gs.kind = gKindFor(); gSync(); gSave(); }
    // вид по фокусу: первый из FOC.texts, что есть у группы; иначе — первый вид группы
    function gKindFor() {
      var ks = AGE_KINDS[gs.age] || AGE_KINDS.t12, pref = FOC && gs.item ? FOC.texts(gs.item) : [];
      return pref.filter(function (k) { return ks.indexOf(k) >= 0; })[0] || ks[0];
    }
    // список открывается от руки учителя — щелчок в поле, набор, стрелка вниз; не от автофокуса при открытии закладки: иначе он ложится
    // на клавиши уровня и возраста, и первый щелчок по ним выбирает подсказку (поймано настоящей мышью 27.09)
    gIn.addEventListener('mousedown', function () { setTimeout(function () { gRender(gIn.value); }, 0); });
    gIn.addEventListener('input', function () { if (gs.item && gIn.value !== gs.item.label) gs.item = null; gCur = -1; gRender(gIn.value); gSync(); });
    gIn.addEventListener('keydown', function (e) {
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && gList.hidden) { e.preventDefault(); gRender(gIn.value); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (!gShown.length) return;
        gCur = (gCur + (e.key === 'ArrowDown' ? 1 : -1) + gShown.length) % gShown.length; gRender(gIn.value);
        var on = gList.querySelector('.gz-it.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') { e.preventDefault(); if (gCur >= 0 && gShown[gCur]) gChoose(gShown[gCur]); else { gList.hidden = true; if (gIn.value.trim()) generate(); } }
      else if (e.key === 'Escape') { gList.hidden = true; gCur = -1; }
      e.stopPropagation();
    });
    gList.addEventListener('mousedown', function (e) { e.preventDefault(); });           // поле не теряет фокус — выбор не пропадает
    gList.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.gz-it'); if (b) gChoose(gShown[+b.dataset.i]); });
    gIn.addEventListener('blur', function () { setTimeout(function () { gList.hidden = true; }, 120); });
    function gKeys(sel, attr, val) { [].forEach.call(gp.querySelectorAll(sel + ' .gk'), function (b) { b.classList.toggle('on', b.dataset[attr] === String(val)); }); }
    function gSync() {
      // уровни открыты у любого возраста (автор 27.09: «не надо показывать то, чего нет»; сильный 12-летний на C1, взрослый новичок на A1)
      // виды текста группы — свои пять; выбранный вне набора группы — по фокусу
      var ks = AGE_KINDS[gs.age] || AGE_KINDS.t12, tt = gq('.tt');
      if (tt.dataset.age !== gs.age) {
        tt.dataset.age = gs.age;
        tt.innerHTML = ks.map(function (k) { return '<button class="gk pic" data-tt="' + k + '"><i class="led"></i>' + GEN_ICO[k] + GEN_KIND[k] + '</button>'; }).join('');
      }
      if (ks.indexOf(gs.kind) < 0) gs.kind = gKindFor();
      gKeys('.lv', 'lv', gs.level); gKeys('.ag', 'ag', gs.age); gKeys('.tt', 'tt', gs.kind);
      var an = GEN_AGES.filter(function (a) { return a[0] === gs.age; })[0];
      gq('.gz-clsk .v').textContent = GEN_LEVELS[gs.level] + ' · ' + (an ? an[1] : '');
      var te = TOPIC_EX[gs.age] || TOPIC_EX.t12; gq('.gz-tp').placeholder = 'e.g. ' + (te[gs.kind] || te._);
      var sl = gq('.gs'); sl.style.setProperty('--i', gs.len);
      [].forEach.call(gp.querySelectorAll('.gs-pos'), function (b) { b.classList.toggle('on', +b.dataset.k === gs.len); });
      [].forEach.call(gp.querySelectorAll('.gs-det'), function (d, i) { d.classList.toggle('on', i === gs.len); });
      var sz = genSize(GEN_LEVELS[gs.level], gs.len, gs.age), w = sz.w, n = gWords().length || sz.n;   // свои слова — столько пропусков
      gq('.gz-ro').innerHTML = (gWords().length ? '' : 'about ') + '<b>' + n + ' gaps</b> · ≈ ' + w + ' words · ' +
        (gs.kind === 'dialogue' ? 'a dialogue' : ['one paragraph', 'two paragraphs', 'three paragraphs'][gs.len]);
      gShowCard();
    }
    // «For: B1 · 12–14» — клавиша с фиксацией: раскрывает уровни и возраст и стоит нажатой, пока рамка открыта (дизайн-код 26.09)
    function gClsOpen(on) { gq('.gz-cls').hidden = !on; var k = gq('.gz-clsk'); k.classList.toggle('on', on); k.setAttribute('aria-expanded', on ? 'true' : 'false'); }
    gq('.gz-clsk').addEventListener('click', function (e) { e.stopPropagation(); gClsOpen(gq('.gz-cls').hidden); });
    gp.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.gk'); if (!b) return;
      if (b.dataset.lv != null) gs.level = +b.dataset.lv;
      if (b.dataset.ag) gs.age = b.dataset.ag;
      if (b.dataset.tt) gs.kind = b.dataset.tt;                      // подпись объёма у диалога — «a dialogue»
      gSync(); gSave();
    });
    [].forEach.call(gp.querySelectorAll('.gs-pos'), function (b) { b.onclick = function () { gs.len = +b.dataset.k; gSync(); gSave(); }; });
    var gRail = gq('.gs-rail');
    function gAt(x) { var r = gRail.getBoundingClientRect(); return Math.max(0, Math.min(2, Math.round((x - r.left) / r.width * 2))); }
    gRail.addEventListener('pointerdown', function (e) {
      gs.len = gAt(e.clientX); gSync(); gq('.gs').classList.add('drag');
      var mv = function (ev) { var k = gAt(ev.clientX); if (k !== gs.len) { gs.len = k; gSync(); } };
      var up = function () { gq('.gs').classList.remove('drag'); root.removeEventListener('pointermove', mv); root.removeEventListener('pointerup', up); gSave(); };
      root.addEventListener('pointermove', mv); root.addEventListener('pointerup', up);
    });
    gq('.gs-knob').addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { gs.len = Math.min(2, gs.len + 1); gSync(); gSave(); e.preventDefault(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { gs.len = Math.max(0, gs.len - 1); gSync(); gSave(); e.preventDefault(); }
      e.stopPropagation();
    });
    gq('.gz-tp').addEventListener('keydown', function (e) { if (e.key === 'Enter') generate(); e.stopPropagation(); });
    gSync();
    // запрос к воркеру (/gen v2, backend/worker.js): поля с запасом — несколько фокусов, точное число пропусков, «ещё версия» — без новой вставки
    var genPending = false;                                        // пока пишется текст — второй Enter не шлёт платный запрос
    function generate() {
      if (genPending) return;
      var focus = gIn.value.trim(), words = gWords();
      // одна лексика без фокуса — лист на эти слова (автор 27.09: «наш список слов — центр задания»; у Twee тема не нужна, когда дана
      // лексика ✅): пропусков — по числу слов, рамкой. Воркер тот же: фокус — сам список (живой прогон 27.09: на «лексику ниже» модель
      // прятала глаголы, со списком в фокусе — ровно слова)
      var only = words.length > 0;
      if (!focus) { gq('.gz-st').textContent = 'Say what the text should practise — a grammar point or your own words.'; gIn.focus(); return; }
      gq('.gz-st').textContent = '';
      var x = only ? null : gs.item;
      var req = { v: 2, focus: only ? 'Vocabulary: ' + words.join(', ') : focus,
        focusGaps: only ? 'only these words, each one once: ' + words.join(', ') : x ? x.gaps : '', example: x ? x.example : '',
        level: GEN_LEVELS[gs.level], age: BAND3[gs.age], ageBand: gs.age, length: ['short', 'medium', 'long'][gs.len], paras: gs.len + 1, kind: gs.kind,
        words_count: genSize(GEN_LEVELS[gs.level], gs.len, gs.age).w,
        topic: gq('.gz-tp').value.trim(), words: words, hideWords: true };
      if (only) req.gaps = Math.max(3, words.length);
      var card = x ? EXCARD[gEx(x)] : only || gs.age === 'y6' ? 'box' : null;
      genPending = true; busy('gen', 'Writing a text… 5–10 seconds');   // замер 27.09 (120 текстов Haiku): медиана 3,8–5,2 с, 90 % — до 7,3 с, самый долгий 8,7 с
      var band = gs.age, said = only ? 'your words' : focus;
      callOcr({ type: 'gen', req: req }).then(function (r) {
        genPending = false; busy('gen', '', true);
        gotGenerated(r, said, card, words, only);
        // вид листа — по возрасту учеников (пресет стиля печати; свои правки размера и интервала учителя сохраняются)
        if (r && !r.error && AGE_STYLE[band] && !pg.custom && pg.style !== AGE_STYLE[band]) { pg.style = AGE_STYLE[band]; savePg(); refresh(); }
      });
    }
    gq('.gz-go').onclick = generate;
    // конец первого предложения первого абзаца («Mr.», «Dr.» — не конец); абзац без точки — весь первый, если он не единственный
    function firstEnd(t, n) {
      var re = /[.!?]["”’)\]]*(?=\s|$)/g, mm;
      while ((mm = re.exec(t))) { if (!/\b(Mr|Mrs|Ms|Dr|St)$/.test(t.slice(0, mm.index))) return mm.index + mm[0].length; }
      return n > 1 ? t.length : 0;
    }
    /* Что тренирует фокус, генератор отдаёт точными словами из текста — прячем их сразу; учитель правит кликами. bases — начальная форма
       или корень к каждому спрятанному (генератор сам писал текст): берём её там, где словарь панели оставил бы в скобках сам ответ. */
    /* Проверка места ответа у закрытых фокусов: low — абзац строчными, [s, e) — ответ. Нет правила — null (открытые фокусы верим модели).
       There is / are — глагол после there (или перед ним в вопросе: «Is there…»); Present и Past Continuous — в ответе есть -ing или за ним
       сразу идёт -ing («is | raining»). Пары фокусов (Past Simple vs Past Continuous) не проверяем: там годится и простое время. */
    var NOT_ING = /^(morning|evening|something|anything|nothing|everything|thing|king|ring|spring|string|during|building|ceiling|ping|sing|bring|wing|swing|sting)$/;
    function hasIng(t) { return t.split(/[^a-z']+/).some(function (w) { return /^[a-z]{2,}ing$/.test(w) && !NOT_ING.test(w); }); }
    function realFor(focus) {
      var f = String(focus || '').toLowerCase();
      if (/\bvs\b|\bor\b|mixed|;/.test(f)) return null;
      if (/there (is|are)|there's|there are/.test(f)) return function (low, s, e) {
        return /^there\b/.test(low.slice(s, e)) || /\bthere\s+$/.test(low.slice(0, s)) || /^\s+there\b/.test(low.slice(e));
      };
      // Present Simple: глагол после модального или to — не форма настоящего времени («can pick», «to see»; генерация 27.09, «совы»)
      if (/present simple/.test(f)) return function (low, s) {
        return !/\b(can|could|may|might|must|shall|should|will|would|to|cannot|can[’']t|won[’']t)\s+$/.test(low.slice(0, s));
      };
      if (/(present|past) (continuous|progressive)/.test(f)) return function (low, s, e) {
        return hasIng(low.slice(s, e)) || /^\s+(not\s+)?[a-z]{2,}ing\b/.test(low.slice(e)) && hasIng(low.slice(e).trim().split(/\s+/).slice(0, 2).join(' '));
      };
      return null;
    }
    function gotGenerated(r, focus, card, words, only) {
      if (!r || r.error) {
        toast(r && (r.error === 'offline' || r.error === 'not found') ? AI_DOWN : 'Could not write the text: ' + (r && r.error || 'unknown error'));
        return;
      }
      if (!r.paragraphs || !r.paragraphs.length) { toast('No text came back — try another focus or topic.'); return; }
      var m = r.paragraphs.map(function (s) { return { text: s, gaps: [] }; });                       // свой лист на закладке «Generate», с нуля
      // первое предложение — без пропусков: оно задаёт сцену (Cambridge; модель нарушает промпт — 27.09, 6–8 и 9–11). Поиск идёт после него
      var first = firstEnd(m[0].text, m.length), pi = 0, pos = first;
      var unit = (words || []).map(function (w) { return w.toLowerCase(); });
      var free = function (p, s, e) { return !p.gaps.some(function (g) { return s < g[1] && g[0] < e; }); };
      // ответ модели — целыми словами: «is» не садится внутрь «this», «wind» — внутрь «windows»
      var isW = function (c) { return /[A-Za-zÀ-ÿ0-9’']/.test(c || ''); };
      // только настоящие примеры закрытого фокуса (замер 27.09 — у всех моделей: при there is / are прятали «Penguins are birds», при Present
      // Continuous — «is so beautiful»): место ответа проверяем по соседям в тексте. Слова учителя — без проверки: их он просил сам
      var real = realFor(focus);
      var findAt = function (p, t, from, mine) {
        var low = p.text.toLowerCase(), q = String(t).toLowerCase(), i = from;
        while ((i = low.indexOf(q, i)) >= 0) {
          if (!isW(low[i - 1]) && !isW(low[i + q.length]) && free(p, i, i + q.length) && (mine || !real || real(low, i, i + q.length))) return i;
          i++;
        }
        return -1;
      };
      // подлежащее перед вспомогательным — не часть ответа: «I have visited» → «have visited» (модель прячет его вопреки промпту, 27.09);
      // вопросы с вспомогательным впереди («Have you ever been») не трогаем
      var SUBJ = /^(i|you|he|she|it|we|they)\s+(?=(am|is|are|was|were|have|has|had|will|would|can|could|do|does|did|should|must|might|may|shall)\b)/i;
      // лист на одни слова: пропуски — ровно слова учителя (с окончаниями: storm → storms), по порядку текста; чего в тексте нет — скажем
      var missing = [];
      if (only) {
        var hits = [];
        words.forEach(function (w) {
          var re = new RegExp('(^|[^A-Za-zÀ-ÿ0-9’\'])(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:s|es|ed|d|ing)?)(?![A-Za-zÀ-ÿ0-9’\'])', 'gi'), best = null;
          m.forEach(function (p, k) {
            var mm; re.lastIndex = 0;
            while ((mm = re.exec(p.text))) {
              var at = mm.index + mm[1].length, h = { k: k, i: at, t: mm[2], b: w };
              if (!best) best = h;
              if (k > 0 || at >= first) { if (best.k === 0 && best.i < first) best = h; return; }
            }
          });
          if (best) hits.push(best); else missing.push(w);
        });
        hits.sort(function (a, b) { return a.k - b.k || a.i - b.i; });
        r.targets = hits.map(function (h) { return h.t; }); r.bases = hits.map(function (h) { return h.b; });
      }
      var bases = r.bases || [], aux = {};
      // оборванный ответ — хвост-определитель без своего слова («had a» у 15–18, 27.09): срезаем хвост, ответ — «had»
      var DET = /\s+(a|an|the|my|your|his|her|its|our|their|this|that|these|those|some|any)$/i;
      var tg = (r.targets || []).map(function (t) { t = String(t).replace(SUBJ, '').trim(); return /\s/.test(t) ? t.replace(DET, '') : t; });
      // одинаковых ответов — не больше двух (27.09: «are» ×3 у 6–8, «was» ×3 у 9–11); у закрытых наборов (a / an / the, was / were) повтор —
      // и есть упражнение: там, где разных ответов три и меньше, предела нет
      var kinds = {}; tg.forEach(function (t) { if (t) kinds[t.toLowerCase()] = 1; });
      var cap = Object.keys(kinds).length > 3 ? 2 : Infinity, seen = {};
      // цель с вспомогательным не нашлась дословно — в тексте сокращение («I've heard») или вопрос («Have you ever been»; замер 27.09: Present
      // Perfect в диалоге — 0 пропусков из 11): прячем смысловую часть — «heard», «been»; вспомогательное остаётся на листе
      var AUXT = /^(have|has|had|will|would|am|is|are|was|were|do|does|did)\s+(?:(?:not|never|ever|just|already|always|still)\s+)*(\S.*)$/i;
      tg.forEach(function (t, ti) {
        if (!t || place(t, ti)) return;
        var mm = AUXT.exec(t);
        if (mm) place(mm[2], ti, true);          // варианты модели — к полному ответу («has been / had been»), к «been» не подходят
      });
      function place(t, ti, part) {
        var lt = t.toLowerCase();
        if ((seen[lt] || 0) >= cap) return false;
        // третий проход — только словам юнита: учитель их просил, и одно в первом предложении лучше, чем ни одного
        for (var pass = 0; pass < (only || unit.indexOf(lt) >= 0 ? 3 : 2); pass++) for (var k = pass ? 0 : pi; k < m.length; k++) {
          var i = findAt(m[k], t, !pass && k === pi ? pos : k === 0 && pass < 2 ? first : 0, only || unit.indexOf(lt) >= 0);
          if (i < 0) continue;
          seen[lt] = (seen[lt] || 0) + 1;
          var sn = F.snapRange(m[k].text, i, i + t.length);
          if (sn) {
            var b = bases[ti], a = m[k].text.slice(sn[0], sn[1]), op = !part && r.options && r.options[ti], rt = F.derivRoot(a, b);
            if ((op && op.length >= 2) || rt) aux[a.toLowerCase()] = { d: op && op.length >= 2 ? op.slice(0, 2) : undefined, r: rt };   // варианты и корень от генератора
            F.putGap(m[k], sn);
            if (b && F.baseOf(a).toLowerCase() === a.toLowerCase() && String(b).toLowerCase() !== a.toLowerCase())
              m[k].gaps.forEach(function (g) { if (g[0] === sn[0] && g[1] === sn[1]) g[2] = String(b); });
          }
          if (!pass) { pi = k; pos = i + t.length; }
          return true;
        }
        return false;
      }
      m.forEach(function (p) { F.tidyGaps(p); });
      var wasP = auxPending; auxPending = true;                                            // пока лист встаёт, старая карта не шлёт запрос за новыми словами
      var here = landOn('gen', { model: m, title: r.title || '', origin: 'Generated: ' + focus.slice(0, 40) }, 'Your generated text is ready.');
      auxPending = wasP;
      if (here) { AUX = aux; auxTried = {}; auxFail = {}; auxRetry = 0; refresh(); }
      else if (WS.gen) {                                            // копия: вид прошлого листа живёт и в его записи отмены
        WS.gen.ex = JSON.parse(JSON.stringify(WS.gen.ex || { EX: JSON.parse(EX0), lvOn: false, slots: null, act: 0, marks: F.MARKS.slice(), extra: '', extraAuto: true }));
        WS.gen.ex.aux = aux;
      }
      // вид листа — тот, что обещала карточка фокуса (все пятеро учителей 26.09: «обещано In brackets — пришла рамка»)
      if (card) {
        if (here) { EX.card = card; lvOn = false; slots = null; act = 0; refresh(); }
        else if (WS.gen) {
          var ex = WS.gen.ex || { EX: JSON.parse(EX0), lvOn: false, slots: null, act: 0, marks: F.MARKS.slice(), extra: '', extraAuto: true };
          ex.EX.card = card; ex.lvOn = false; ex.slots = null; ex.act = 0; WS.gen.ex = ex;
        }
      }
      if (here) toast(missing.length ? 'Not in the text: ' + missing.join(', ') + '. Click a word to hide it, or write the text again.'
        : 'Written by AI — read it before you print. Click a gap to bring a word back.', true);
    }

    /* ——— входы — закладки, у каждой свой лист (автор 26.09: «на загрузке и генерации начинаем работу с нуля… удерживать работу в трёх
       вкладках»). Пустой лист закладки показывает её вход (маркер — картинка жеста, фото — загрузка и телефон, генерация — форма); лист
       с текстом — сам лист. Пришёл текст с фото или из генерации — он встаёт на свою закладку вместо прежнего листа (Undo вернёт), а не
       дописывается к чужому. Остальные листы ждут в WS: текст с пропусками, заголовок, источник, отмена, «Back to your sheet», вид
       упражнения и уровни. Маркер на странице работает, только пока открыта закладка «Marker». */
    var mode = 'mark';                                  // и там, где маркеру нельзя: закладка учит копировать и вставлять
    function exNow() {
      return { EX: JSON.parse(JSON.stringify(EX)), lvOn: lvOn, slots: slots ? JSON.parse(JSON.stringify(slots)) : null, act: act,
        marks: lvMarks.slice(), extra: $('.extra').value, extraAuto: extraAuto, mine: extraMine, sig: extraSig, aux: JSON.parse(JSON.stringify(AUX)) };
    }
    function exSet(x) {
      x = x || { EX: JSON.parse(EX0), lvOn: false, slots: null, act: 0, marks: F.MARKS.slice(), extra: '', extraAuto: true };
      EX = x.EX; lvOn = !!x.lvOn; slots = x.slots; act = x.act || 0; lvMarks = x.marks || F.MARKS.slice();
      $('.extra').value = x.extra || ''; extraAuto = x.extraAuto !== false;
      extraMine = x.mine != null ? x.mine : (extraAuto ? '' : x.extra || ''); extraSig = x.sig && x.sig.t ? x.sig : null;
      AUX = x.aux || {}; auxTried = {}; auxFail = {}; auxRetry = 0;
    }
    function wsNow(full) {
      var w = { model: readModel(), title: $('.ttl').value, origin: origin, source: source, parked: lastCleared, ex: exNow(), kept: lastSame };
      if (full) w.undo = undo;
      return w;
    }
    function wsModel(m) { return m === mode ? readModel() : (WS[m] && WS[m].model) || []; }
    /* Воронка 1.0.3 (vypusk/1.0.3/README.md, слово автора 05.10): где учитель останавливается. sheet_text — текст впервые пришёл в лист,
       gap_first — на листе первый пропуск; по разу на каждый новый лист каждой закладки. SF[закладка] — что уже отправлено для её листа;
       quiet — лист вернулся (черновик, «Back to your sheet», ↶ к прежнему): узнать этап молча, без событий. Новый лист — пустой этап или landOn. */
    var SF = {}, viaFind = false;
    function trackStage(stage) {
      if (!SF) return;                                               // refresh до этой строки (сборка панели) — счёта ещё нет
      var f = SF[mode] || (SF[mode] = {});
      if (!stage) { SF[mode] = {}; return; }
      if (f.quiet) { SF[mode] = { text: 1, gap: stage === 2 ? 1 : 0, entry: entryOf(origin) }; return; }
      var fresh = !f.text;                                             // текст пришёл в этом же такте — пропуски с ним поставил ИИ, не учитель
      if (fresh) {
        f.text = 1; f.entry = entryOf(origin);
        // статью открыл Find, текст взят маркером с неё (ревью 1.0.3: панель окна — маркер мог взять текст и на другой вкладке; адрес листа — статьи полки)
        if (f.entry === 'marker' && viaFind && FIND_OK.test(source || '')) f.entry = 'find';
        viaFind = false;
        track('sheet_text', { entry: f.entry });
      }
      if (stage === 2 && !f.gap) { f.gap = 1; track('gap_first', { entry: f.entry, auto: fresh && f.entry === 'generate' ? 1 : 0 }); }
    }
    // маркеру на странице: включён ли он (открыта закладка Marker) и пуст ли его лист — на пустом листе одно слово получает ответ у слова
    var markEmpty = null;
    var markOff = false;                                               // учитель выключил маркер клавишей (на время жизни панели; открыл заново — включён)
    function tellMarker() {
      markEmpty = !wsModel('mark').length;
      if (cfg.onMarker) cfg.onMarker(mode === 'mark' && !markOff, markEmpty);
      drawMk();
    }
    function drawMk() {
      var k = $('.mkoff'); if (!k) return;
      k.hidden = mode !== 'mark' || !!cfg.noPage;
      k.classList.toggle('on', !markOff); k.setAttribute('aria-pressed', String(!markOff));
      k.title = markOff ? 'Marker is off — click to turn it on' : 'Marker is on — click to turn it off';
    }
    function placeMode(stage) {
      var blk = { mark: $('.m-mark'), photo: $('.m-photo'), gen: $('.m-gen') }, home = $('.mblocks');
      Object.keys(blk).forEach(function (k) { if ((k !== mode || stage) && blk[k].parentNode !== home) home.appendChild(blk[k]); });
      if (!stage && blk[mode].parentNode !== $('.ph0')) $('.ph0').appendChild(blk[mode]);
      var fd = $('.find'), fto = stage === 0 ? $('.ph0') : home;           // строка «найти текст» — под входом на пустом листе
      if (fd.parentNode !== fto || fd.previousSibling !== blk[mode]) fto.appendChild(fd);
      fd.hidden = mode !== 'mark';                                        // «найти текст» — только у маркера: путь к странице (автор 27.09: убрать из «Photo»)
      $('.modes').hidden = true;
      // закладка «Marker» без маркера на странице (PDF, служебные) — видна, только пока на ней лист или она открыта
      // закладка «Marker» есть всегда (автор 27.09: «на chrome web store вообще пропала вкладка маркера… сработало бы просто копирование»):
      // где маркеру нельзя, она учит «скопируйте на странице и вставьте сюда»
      $('.mk').hidden = false;
      $('.whole').hidden = !!cfg.noPage || mode !== 'mark';
      drawMk();
      var vis = [].filter.call(sh.querySelectorAll('.inb'), function (b) { return !b.hidden; });
      vis.forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
      $('.wrap').classList.toggle('tfirst', !!vis[0] && vis[0].dataset.m === mode);
      $('.wrap').classList.toggle('tlast', !!vis.length && vis[vis.length - 1].dataset.m === mode);
    }
    function blankWs() { return { model: [], title: '', origin: 'Your text', source: '', parked: null, ex: null, undo: [] }; }
    function setMode(m) {
      if (m !== mode) {
        WS[mode] = wsNow(true);
        var w = WS[m] || blankWs();
        mode = m;
        $('.ttl').value = w.title || ''; origin = w.origin || 'Your text'; source = w.source || '';
        undo = w.undo || []; lastCleared = w.parked || null; exSet(w.ex); unSync(undo.length > 0);
        editing = false; lastSame = w.kept || 0; $('.toast').hidden = true;
        render(w.model || []);
        if (!(w.model || []).length) closePreview();
        // сюда пришёл новый текст, пока закладка была закрыта, — прежний лист вернёт Undo
        if (w.fresh) { w.fresh = false; toast('A new text is here. Undo brings back the sheet that was on this tab.', true); }
      }
      busy();
      tellMarker();
      refresh();
      if (mode === 'gen' && !readModel().length) setTimeout(function () { var gi = $('.gz-in'); if (gi) gi.focus(); }, 0);
    }
    /* новый лист закладки m (текст с фото или из генерации) — вместо прежнего, прежний уходит в отмену. На открытой закладке — сразу;
       иначе ждёт на своей (фото читается 10–30 секунд — учитель мог уйти), в тосте — «Open». sheet: {model, title, origin} */
    function landOn(m, sheet, msg) {
      SF[m] = {};                                                  // новый лист — события воронки заново
      if (m === mode) {
        snapshot(false); undo[undo.length - 1].ex = exNow();         // отмена вернёт прежний лист вместе с его видом упражнения
        $('.ttl').value = sheet.title || ''; origin = sheet.origin; source = ''; editing = false;
        render(sheet.model);
        return true;
      }
      var w = WS[m] || blankWs(), u = (w.undo || []).concat([{ model: w.model, title: w.title, origin: w.origin, source: w.source, ex: w.ex }]);
      WS[m] = { model: sheet.model, title: sheet.title || '', origin: sheet.origin, source: '', parked: w.parked, ex: w.ex, undo: u.slice(-20),
        fresh: !!(w.model && w.model.length) };
      refresh();                                                   // черновик вкладки — уже с этим листом
      toast(msg, false, { label: 'Open', fn: function () { setMode(m); } });
      return false;
    }
    [].forEach.call(sh.querySelectorAll('.inb'), function (b) { b.onclick = function () { forced = false; setMode(b.dataset.m); }; });
    $('.mkoff').onclick = function () { markOff = !markOff; tellMarker(); };

    // ——— маркер на странице: закрашенный кусок встаёт в лист (автор 23.09: «перенос визуальный… учительские жесты»)
    function addFromPage(text, mk) {
      var paras = splitParas(text);
      if (!paras.length) return;
      if (mode !== 'mark') setMode('mark');                   // закрашенное на странице — в лист закладки «Marker»
      snapshot(true);
      var m = readModel(), n0 = m.length;
      paras.forEach(function (s) { var p = { text: s, gaps: [] }; if (mk) p.mk = String(mk); m.push(p); });
      if (origin === 'Whole page' || origin === 'Your text') origin = 'Highlighted text';
      editing = false;
      render(m);
      var divs = box.children;
      for (var i = n0; i < divs.length; i++) divs[i].classList.add('new');
      if (divs[n0]) divs[n0].scrollIntoView({ block: 'nearest' });
      setTimeout(function () { [].forEach.call(box.querySelectorAll('.new'), function (d) { d.classList.remove('new'); }); }, 1400);
      toast('Added from the page.', true);
    }
    // закрашенное сняли на странице — его абзацы уходят из листа (вернуть — Undo)
    function removeMark(mk) {
      if (mode !== 'mark') {                                   // лист маркера ждёт на своей закладке — снимаем там, без шума
        if (WS.mark && WS.mark.model) WS.mark.model = WS.mark.model.filter(function (p) { return p.mk !== String(mk); });
        refresh(); return;
      }
      var m = readModel(), left = m.filter(function (p) { return p.mk !== String(mk); });
      if (left.length === m.length) return;
      snapshot(false);
      editing = false;
      render(left);
      toast('Removed from the sheet.', true);
    }
    $('.whole2').onclick = function () { if (cfg.onWhole) cfg.onWhole(); };
    /* «Screenshot the page» (автор 28.09: «на случай, если открыли страницу, а там нераспознаваемый и не-копируемый формат — работает через
       распознавание»): панель снимает видимую часть вкладки (activeTab после нажатия на иконку) и читает текст тем же распознаванием, что у фото.
       Текст — в лист Marker: он с этой страницы, адрес внизу листа. Снимок недоступен, где Chrome не пускает расширение (Web Store, служебные)
       и где маркер уснул (переход — нужна иконка). На стенде без Chrome кнопки нет. */
    function shotSync() { $('.shot2').hidden = !cfg.onShot || cfg.asleep || (cfg.noPage && !cfg.blind); }
    shotSync();
    $('.shot2').onclick = function () {
      if (reading || !cfg.onShot) return;
      reading = true; busy('mark', 'Reading the page… 10–30 seconds');
      var fail = function (msg) { reading = false; busy('mark', '', true); toast(msg); };
      cfg.onShot(function (shot) {
        if (!shot || !shot.data) { fail(shot && shot.asleep ? 'Click the Fill in the Blank icon in the toolbar, then try again.' : 'Chrome does not let extensions take a picture of this page.'); return; }
        fetch(shot.data).then(function (r) { return r.blob(); }).then(shrinkImage)
          .then(function (data) { return callOcr({ type: 'ocr', image: data, mime: 'image/jpeg' }); })
          .then(function (r) {
            reading = false; busy('mark', '', true);
            if (!r || r.error) { toast(r && r.error === 'offline' ? AI_DOWN : 'Could not read the page: ' + (r && r.error || 'unknown error')); return; }
            if (!r.paragraphs || !r.paragraphs.length) { toast(r.notes || 'No text was found on the screen.'); return; }
            var sheet = { model: r.paragraphs.map(function (t) { return { text: t, gaps: [] }; }), title: r.title || shot.title || '', origin: 'Screenshot of the page' };
            if (landOn('mark', sheet, 'The text from the screenshot is ready.')) {
              source = shot.url || ''; refresh();
              toast((r.notes ? r.notes + ' ' : '') + 'Check the text: a screenshot can bring small mistakes.', true);
            } else if (WS.mark) WS.mark.source = shot.url || '';
          }, function () { fail('Could not read the screenshot.'); });
      });
    };
    /* ——— «Find an article» (1.0.2; дизайн и проверка критика — issledovaniya/poisk-2026-10-02/README.md). Слово автора 02.10: «ввёл тему, нажал
       кнопку и вышел на конкретный текст»; конкретный сайт — выбор второго уровня. Find спрашивает воркер (/find: Simple English Wikipedia и
       News in Levels, без ИИ и без денег) и открывает лучшую статью в этой же вкладке; строка под полем — что открыто. Воркер не ответил —
       панель сама спрашивает Simple Wikipedia (CORS у неё открыт). Ждём не дольше 6 с, потом «нет связи». Разрешение на три сайта — в самом
       нажатии, до любого ожидания: после await Chrome окно не покажет; отказ помнит sidepanel.js (askSites) — окно не встаёт на каждый Find.
       Выбор сайта не запоминается: следующий Find снова ищет везде. VOA сами не спрашиваем — robots.txt запрещает его поиск (критик, п.1):
       только строка «More on VOA ›», страницу поиска открывает учитель. Тост «Pick an article…» ушёл: статья открывается сама.
       find v2 (03.10, слово автора: «нужно несколько — лучше больше — надёжных источников… и по ним чтобы был поиск; выбор по уровню — другая
       история»): полка из семи сайтов со свободной лицензией — Simple Wikipedia · News in Levels · Wikijunior · Wikinews · Global Voices ·
       Wikivoyage · Wikipedia. «Not this one?» — весь список полки (src=list) и группы по роду текста (Encyclopedia · News · Travel) вместо
       названий сайтов. Воркер подсказывает написание («vulcano» → Did you mean “volcano”?) и переводит тему со своего языка учителя («Гриффины»
       → Family Guy; язык — по письменности, при нескольких — язык браузера hl). Имя и род сайта приходят в каждой статье: полку можно растить
       на воркере, не выпуская новую версию. */
    var FIND_WAIT = 6000, FIND_MIN = 120, FIND_MAX = 8;
    var FIND_SITE = { wiki: 'Simple Wikipedia', nil: 'News in Levels', wikijunior: 'Wikijunior', wikinews: 'Wikinews', gv: 'Global Voices',
      wikivoyage: 'Wikivoyage', enwiki: 'Wikipedia' };
    var FIND_BADGE = { wiki: 'SW', nil: 'NL', wikijunior: 'WJ', wikinews: 'WN', gv: 'GV', wikivoyage: 'WV', enwiki: 'W' };
    var FIND_KIND = { wiki: 'encyclopedia', wikijunior: 'encyclopedia', enwiki: 'encyclopedia', nil: 'news', wikinews: 'news', gv: 'news', wikivoyage: 'travel' };
    var KIND_NAME = [['encyclopedia', 'Encyclopedia'], ['news', 'News'], ['travel', 'Travel']];
    var KIND_MORE = { encyclopedia: 'wiki', news: 'nil', travel: 'wikivoyage' };    // «More on …» у группы — главный сайт рода
    // переходим только на сайты полки (и поиск VOA)
    var FIND_OK = /^https:\/\/(simple\.wikipedia\.org|en\.wikipedia\.org|en\.(wikibooks|wikinews|wikivoyage)\.org|globalvoices\.org|www\.newsinlevels\.com|learningenglish\.voanews\.com)\//;
    function siteName(it) { return FIND_SITE[it.site] || it.name || it.site; }
    function kindOf(it) { return it.kind || FIND_KIND[it.site] || ''; }
    var FIND_STOP = /^(the|a|an|and|or|of|in|on|at|to|for|with|about|from|by|into|is|are|was|were|be|how|what|why|who|my|your|our|their|this|that)$/;
    // st: '' · wait · found · none · off; lists — статьи по src (all · list): массив, 'wait' или 'off'; cur — статья, открытая во вкладке;
    // kind — группа «Not this one?» (all · encyclopedia · news · travel); fixed / suggest — написание от воркера
    var FD = { q: '', topic: '', st: '', n: 0, lists: {}, partial: false, more: null, cur: null, open: false, kind: 'all', ok: false, shown: [], fixed: '', suggest: '' };
    var nilLv = 2;                                       // уровень News in Levels: помнит последнее положение ползунка, в первый раз — 2
    try { chrome.storage.local.get(['fibNilLv'], function (r) { if (r && r.fibNilLv) nilLv = +r.fibNilLv || 2; }); } catch (e) { /* стенд */ }
    // собственный поиск сайтов — как more у воркера; у VOA — по смыслу (без ordering ищет по дате)
    function findMore(q) {
      var e = encodeURIComponent(q);
      return { wiki: 'https://simple.wikipedia.org/w/index.php?fulltext=1&search=' + e, nil: 'https://www.newsinlevels.com/?s=' + e,
        voa: 'https://learningenglish.voanews.com/s?k=' + e + '&ordering=mostrelevant', enwiki: 'https://en.wikipedia.org/w/index.php?fulltext=1&search=' + e,
        wikinews: 'https://en.wikinews.org/w/index.php?fulltext=1&search=' + e, wikivoyage: 'https://en.wikivoyage.org/w/index.php?fulltext=1&search=' + e,
        wikijunior: 'https://en.wikibooks.org/w/index.php?fulltext=1&ns110=1&search=' + e, gv: 'https://globalvoices.org/?s=' + e };
    }
    // «в названии все значимые слова темы» — как у воркера: без служебных слов, грубая основа (volcanoes → volcano, countries → country)
    function findToks(s) { return String(s).toLowerCase().replace(/['’]s\b/g, '').match(/[a-z0-9]+/g) || []; }
    function findStem(w) {
      if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
      if ((w.length > 6 && /oes$/.test(w)) || (w.length > 4 && /(ch|sh|x|z|ss)es$/.test(w))) return w.slice(0, -2);
      if (w.length > 3 && /s$/.test(w) && !/(ss|us|is)$/.test(w)) return w.slice(0, -1);
      return w;
    }
    function findKey(q) { var all = q.toLowerCase().split(' '), w = all.filter(function (x) { return !FIND_STOP.test(x); }); return w.length ? w : all; }
    function findHas(title, q) {
      var have = {}, want = findToks(findKey(q).join(' ')).map(findStem);
      findToks(title).forEach(function (t) { have[findStem(t)] = 1; });
      return want.length > 0 && want.every(function (s) { return have[s]; });
    }
    function findWords(t) { return (String(t || '').replace(/^=+.*=+\s*$/gm, ' ').match(/[A-Za-z0-9À-ɏ]+(?:['’][A-Za-z]+)*/g) || []).length; }
    // «Try “…”» у «не нашлось» — тема без последнего значимого слова и без служебных по краям: climate anxiety → climate, a healthy lifestyle →
    // healthy; значимое одно — оно само, а не «Try “my”» (my family → family; «the X» воркер уже искал как X — не предлагаем); одно слово — тоже
    function findShorter(q) {
      var w = q.split(' '), stop = function (x) { return FIND_STOP.test(x.toLowerCase()); };
      var key = w.filter(function (x) { return !stop(x); });
      if (key.length < 2) return key.length === 1 && w.some(function (x) { return stop(x) && !/^(the|a|an)$/i.test(x); }) ? key[0] : '';
      while (stop(w[w.length - 1])) w.pop();
      w.pop();
      while (stop(w[w.length - 1])) w.pop();
      while (stop(w[0])) w.shift();
      return w.join(' ');
    }
    /* Запасной путь — Simple Wikipedia из самой панели (MediaWiki API, origin=*), правила воркера попроще: точное название с переадресацией
       (Formula 1 → Formula One), не развилка, ≥120 слов чистого текста; для src=all нашлось — ответ сразу (partial, как у воркера). Иначе
       поиск: в названии все значимые слова темы, короче — выше, текст читаем у трёх первых. Тема и адрес учителя уходят Википедии напрямую
       (политика 1.0.2 это говорит). */
    var WIKI_API = 'https://simple.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&';
    function wikiGet(p) { return fetch(WIKI_API + p).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
    function wikiFork(p) { return !!(p.pageprops && 'disambiguation' in p.pageprops); }
    function wikiFind(q, src) {
      var base = q.split(' ').filter(function (w) { return !/^(the|a|an)$/i.test(w); }).join(' ') || q, first = null;
      return wikiGet('action=query&redirects=1&prop=pageprops|extracts|info&inprop=url&explaintext=1&titles=' + encodeURIComponent(base.charAt(0).toUpperCase() + base.slice(1)))
        .then(function (d) {
          if (!d) return { error: 'offline' };
          var p = d.query && d.query.pages && d.query.pages[0];
          if (p && !p.missing && !p.invalid && !wikiFork(p) && findWords(p.extract) >= FIND_MIN) first = { site: 'wiki', title: p.title, url: p.fullurl, words: findWords(p.extract) };
          if (first && src === 'all') return { items: [first], partial: true, more: findMore(q) };
          return wikiGet('action=query&generator=search&gsrnamespace=0&gsrlimit=10&prop=pageprops|info&inprop=url&ppprop=disambiguation&gsrsearch=' + encodeURIComponent(findKey(q).join(' ')))
            .then(function (s) {
              var pages = ((s && s.query && s.query.pages) || []).filter(function (x) { return !wikiFork(x) && !(first && x.title === first.title) && findHas(x.title, q); })
                .sort(function (x, y) { return x.title.length - y.title.length || x.index - y.index; }).slice(0, 3);
              return Promise.all(pages.map(function (x) { return wikiGet('action=query&prop=extracts&explaintext=1&titles=' + encodeURIComponent(x.title)); })).then(function (ts) {
                var items = first ? [first] : [];
                pages.forEach(function (x, i) {
                  var pg = ts[i] && ts[i].query && ts[i].query.pages && ts[i].query.pages[0], w = findWords(pg && pg.extract);
                  if (w >= FIND_MIN) items.push({ site: 'wiki', title: x.title, url: x.fullurl, words: w });
                });
                return { items: items, partial: false, more: findMore(q) };
              });
            });
        });
    }
    // воркер (через фон, как ИИ); не ответил — Википедия напрямую. Весь путь — не дольше 6 с. Ответ: {items, partial, more} или {error}
    function findAsk(q, src) {
      var pay = { type: 'find', q: q, src: src }, hl = String((root.navigator && root.navigator.language) || '').slice(0, 2).toLowerCase();
      if (UID) pay.uid = UID;
      if (/^[a-z]{2}$/.test(hl)) pay.hl = hl;                 // тема на своём языке: при общей письменности (кириллица) — язык браузера
      var p = askAi(pay).then(function (r) {
        if (r && !r.error && r.items) return r;
        return src === 'nil' ? { error: (r && r.error) || 'offline' } : wikiFind(q, src);
      });
      return new Promise(function (res) {
        var t = setTimeout(function () { res({ error: 'timeout' }); }, FIND_WAIT);
        p.then(function (r) {
          clearTimeout(t);
          if (r && r.items) r.items = r.items.filter(function (x) { return x && FIND_OK.test(x.url || ''); }).slice(0, FIND_MAX);
          res(r || { error: 'offline' });
        }, function () { clearTimeout(t); res({ error: 'offline' }); });
      });
    }
    function sitesAsk() { return new Promise(function (res) { if (cfg.askSites) cfg.askSites(function (ok) { res(!!ok); }); else res(false); }); }
    // открыть в этой вкладке; ok — разрешение на три сайта есть: маркер встанет сам, нет — sidepanel.js покажет «нажмите иконку»
    function findTo(u, ok) {
      if (!FIND_OK.test(u || '')) return;
      viaFind = true;
      if (cfg.openUrl) cfg.openUrl(u, ok); else root.open(u, '_blank', 'noopener');
    }
    // переход по щелчку (строка таблицы, уровень, «More on …»): разрешение — в том же жесте
    function findNav(u) {
      if (!cfg.openUrl) { findTo(u, false); return; }
      sitesAsk().then(function (ok) { FD.ok = ok; findTo(u, ok); });
    }
    function findLvs(it) { return Object.keys(it.levels || {}).filter(function (k) { return /^[123]$/.test(k); }).sort(); }
    function lvOf(it) { return it.levels && it.levels[nilLv] ? nilLv : it.level || 2; }
    function findUrl(it) { return it.site === 'nil' && it.levels ? it.levels[lvOf(it)] || it.url : it.url; }
    function findGo(t) {
      if (FD.st === 'wait') return;                       // ждём ответа (или окна Chrome) — второй Find не шлём
      var q = String(t == null ? $('.ftopic').value : t).replace(/\s+/g, ' ').trim().slice(0, 60);
      $('.ftopic').value = q;
      if (!q) { $('.ftopic').focus(); return; }
      var ask = sitesAsk(), my = ++FD.n;                  // окно Chrome — сейчас, в самом нажатии
      FD.q = q; FD.topic = q; FD.st = 'wait'; FD.lists = {}; FD.partial = false; FD.more = findMore(q); FD.cur = null; FD.open = false; FD.kind = 'all';
      FD.fixed = ''; FD.suggest = '';
      findDraw();
      Promise.all([ask, findAsk(q, 'all')]).then(function (a) {
        if (my !== FD.n) return;
        var r = a[1];
        FD.ok = a[0];
        if (r.error) { FD.st = 'off'; findDraw(); return; }   // событие не шлём: без связи оно и не уйдёт
        FD.lists.all = r.items || []; FD.partial = !!r.partial; if (r.more) FD.more = r.more;
        // тема, которую воркер вынул из фразы учителя (v1.1: «text about Griffins» → «Griffins») — для «Try “…”», Generate и порядка списка
        if (r.q) FD.topic = r.q;
        FD.fixed = r.fixed || ''; FD.suggest = r.suggest || '';
        // событие GA4 (1.0.2): нашлось ли и на каком сайте — без темы; через две недели видно, как часто «не нашлось»
        track('find', { found: FD.lists.all.length ? FD.lists.all[0].site : 'none' });
        if (!FD.lists.all.length) { FD.st = 'none'; findDraw(); return; }
        FD.st = 'found'; FD.cur = FD.lists.all[0]; findDraw();
        findTo(findUrl(FD.cur), FD.ok);
      });
    }
    function findList(src) {
      var my = FD.n;
      FD.lists[src] = 'wait';
      findAsk(FD.q, src).then(function (r) {
        if (my !== FD.n) return;
        FD.lists[src] = r.error ? 'off' : r.items || [];
        findDraw();
      });
    }
    // список «Not this one?» дочитываем, когда его открыли: при partial воркер дал только точную статью Simple Wikipedia — весь список полки
    // одним запросом (src=list; порядок — у воркера: точное название > все слова темы в заголовке > слова в тексте, при равенстве — сайт для учащихся)
    function findNeed() {
      if (FD.open && FD.partial && FD.lists.list == null) findList('list');
    }
    function findAll() {
      var a = FD.lists.all || [], l = FD.lists.list;
      if (!FD.partial) return a;
      if (l == null || l === 'wait') return 'wait';
      if (l === 'off') return 'off';
      var seen = {}, out = [];
      a.slice(0, 1).concat(l).forEach(function (x) { if (!seen[x.url] && out.length < FIND_MAX) { seen[x.url] = 1; out.push(x); } });
      return out;
    }
    function findRow(it, i) {
      var on = FD.cur && it.site === FD.cur.site && it.url === FD.cur.url;
      return '<button class="frow' + (on ? ' on' : '') + '" data-i="' + i + '" title="' + F.esc(siteName(it) + ' — ' + it.title) + '"><i class="fsl ' + F.esc(it.site) + '">' +
        F.esc(FIND_BADGE[it.site] || siteName(it).charAt(0)) + '</i><span class="fti">' + F.esc(it.title) + '</span><span class="fwd">' + (it.words || '—') + '</span><span class="flvn">' +
        (it.site === 'nil' ? lvOf(it) : '') + '</span></button>';
    }
    // уровни News in Levels — линия легче → труднее: ползунок с фиксаторами (дизайн-код), один уровень — никакого переключателя
    function findLvHtml(it) {
      var ks = findLvs(it), n = ks.length, i = ks.indexOf(String(lvOf(it)));
      if (n < 2) return '';
      return '<div class="flv"><span class="fll">Level</span><div class="flsl" style="--n:' + n + ';--i:' + i + '"><div class="flp">' +
        ks.map(function (k, j) { return '<button data-lv="' + k + '"' + (j === i ? ' class="on"' : '') + '>' + k + '</button>'; }).join('') + '</div><div class="flr">' +
        ks.map(function (k, j) { return '<i class="fld' + (j === i ? ' on' : '') + '" style="left:' + (100 * j / (n - 1)) + '%"></i>'; }).join('') +
        '<span class="flk"></span></div><div class="flw"></div></div></div>';
    }
    function findDraw() {
      var res = $('.fres'), ne = $('.fne'), go = $('.fgo'), q = F.esc(FD.q), it = FD.cur;
      var gen = function (t) { return '<button class="fln" data-f="gen">✎ Generate a text on ' + t + ' ›</button>'; };
      go.textContent = FD.st === 'wait' ? 'Finding…' : 'Find';
      go.classList.toggle('wait', FD.st === 'wait');
      res.hidden = !FD.st || FD.st === 'wait';
      ne.hidden = FD.st !== 'found' || !FD.open;
      if (FD.st === 'off') res.innerHTML = '<p class="fmsg">Couldn’t reach the sites. Check your connection.</p><button class="fln" data-f="again">Try again</button>';
      else if (FD.st === 'none') {
        var s = findShorter(FD.topic);
        res.innerHTML = '<p class="fmsg">Nothing on “' + q + '” on these sites.</p><div class="flinks">' +
          (s ? '<button class="fln" data-f="try">Try “' + F.esc(s) + '”</button>' : '') + gen('it') + '</div>';
      } else if (FD.st === 'found' && it) {
        res.innerHTML = '<div class="fhit"><span class="ftt" title="' + F.esc(it.title) + '">' + F.esc(it.title) + '</span>' +
          '<button class="fno" aria-expanded="' + FD.open + '">Not this one? <b>›</b></button><span class="fmeta">' +
          (it.site === 'nil' ? 'News in Levels · free for private teachers' : F.esc(siteName(it)) + (it.words ? ' · ' + it.words + ' words' : '')) + '</span></div>' +
          (it.site === 'nil' ? findLvHtml(it) : '') +
          // написание: по набранному пусто — искали подсказанное; нашлось, но подсказка есть — спрашиваем, как Google
          (FD.fixed ? '<p class="fmsg fdim">Showing results for “' + F.esc(FD.fixed) + '”</p>'
            : FD.suggest ? '<button class="fln" data-f="sug">Did you mean “' + F.esc(FD.suggest) + '”?</button>' : '');
      }
      if (ne.hidden) return;
      var A = findAll(), has = {};
      if (Array.isArray(A)) A.forEach(function (x) { has[kindOf(x)] = 1; });
      var kinds = KIND_NAME.filter(function (k) { return has[k[0]]; });
      if (FD.kind !== 'all' && !has[FD.kind]) FD.kind = 'all';
      var L = Array.isArray(A) && FD.kind !== 'all' ? A.filter(function (x) { return kindOf(x) === FD.kind; }) : A;
      FD.shown = Array.isArray(L) ? L : [];
      var lv = FD.shown.some(function (x) { return x.site === 'nil'; }), mk = KIND_MORE[FD.kind];
      // клавиши групп — только когда групп больше одной: одна группа — то же, что All
      ne.innerHTML = (kinds.length > 1 ? '<div class="fsks">' + [['all', 'All']].concat(kinds).map(function (k) {
        return '<button class="fsk' + (k[0] === FD.kind ? ' on' : '') + '" data-kind="' + k[0] + '">' + k[1] + '</button>';
      }).join('') + '</div>' : '') +
        (L === 'wait' ? '<p class="fmsg fdim">Finding…</p>'
          : L === 'off' ? '<p class="fmsg">Couldn’t reach the sites. Check your connection.</p><button class="fln" data-f="relist">Try again</button>'
          : !L.length ? '<p class="fmsg">Nothing on “' + q + '” on these sites.</p>'
          : '<div class="fth"><span></span><span></span><span>words</span><span>' + (lv ? 'level' : '') + '</span></div>' + L.map(findRow).join('')) +
        (mk ? '<button class="fln" data-f="more" data-s="' + mk + '">More on ' + FIND_SITE[mk] + ' ›</button>' : '') +
        '<button class="fln" data-f="more" data-s="voa">More on VOA ›</button>' + gen('“' + F.esc(FD.topic) + '”');
    }
    function findLv(k) {
      var it = FD.cur;
      if (!it || !it.levels || !it.levels[k] || +k === lvOf(it)) { findDraw(); return; }
      nilLv = +k;
      try { chrome.storage.local.set({ fibNilLv: nilLv }); } catch (e) { /* стенд */ }
      findDraw();
      findNav(it.levels[k]);                              // та же история на другом уровне — без нового поиска
    }
    function findFold(open) {
      $('.find .fbody').hidden = !open; $('.find .fl2').setAttribute('aria-expanded', String(open));
      if (open) $('.ftopic').focus();
    }
    $('.find .fl2').onclick = function () { findFold($('.find .fbody').hidden); };
    $('.find').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target === $('.ftopic')) { e.preventDefault(); findGo(); }
      else if (e.key === 'Escape' && !$('.find .fbody').hidden) { e.preventDefault(); findFold(false); $('.find .fl2').focus(); }
    });
    $('.find').addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button');
      if (!b || b.classList.contains('fl2')) return;
      if (b.classList.contains('fgo')) findGo();
      else if (b.classList.contains('fno')) { FD.open = !FD.open; findNeed(); findDraw(); }
      else if (b.classList.contains('fsk')) { FD.kind = b.dataset.kind; findDraw(); }
      else if (b.classList.contains('frow')) { var it = FD.shown[+b.dataset.i]; if (it) { FD.cur = it; findDraw(); findNav(findUrl(it)); } }
      else if (b.dataset.lv) findLv(b.dataset.lv);
      else if (b.dataset.f === 'again') findGo(FD.q);
      else if (b.dataset.f === 'try') findGo(findShorter(FD.topic));
      else if (b.dataset.f === 'more') findNav(FD.more && FD.more[b.dataset.s]);
      else if (b.dataset.f === 'relist') { if (FD.lists.list === 'off') FD.lists.list = null; findNeed(); findDraw(); }
      else if (b.dataset.f === 'sug') findGo(FD.suggest);
      // Generate с этой темой: поле темы заполнено, курсор — в «что тренируем» (без фокуса Generate не пишет)
      else if (b.dataset.f === 'gen') { var tq = FD.topic; forced = false; setMode('gen'); if (tq) $('.gz-tp').value = tq; }
    });
    // ползунок уровня тянется: ручка идёт за рукой, переход — когда отпустили
    $('.find').addEventListener('pointerdown', function (e) {
      var r = e.target.closest && e.target.closest('.flr'), it = FD.cur;
      if (!r || e.button !== 0 || !it) return;
      var sl = r.parentNode, ks = findLvs(it), j = 0;
      var mv = function (ev) { var b = r.getBoundingClientRect(); j = Math.max(0, Math.min(ks.length - 1, Math.round((ev.clientX - b.left) / b.width * (ks.length - 1)))); sl.style.setProperty('--i', j); };
      var up = function () { root.removeEventListener('pointermove', mv); root.removeEventListener('pointerup', up); findLv(ks[j]); };
      mv(e); root.addEventListener('pointermove', mv); root.addEventListener('pointerup', up);
      e.preventDefault();
    });
    function addWhole(paras, cut) {
      if (!paras || !paras.length) { toast('Couldn’t find the main text on this page — highlight the part you need.'); return; }
      if (mode !== 'mark') setMode('mark');                   // вся страница — лист закладки «Marker»
      snapshot(false);
      if (readModel().length) SF[mode] = {};                   // заменила лист с текстом — для воронки это новый лист (ревью 1.0.3)
      origin = 'Whole page'; editing = false;
      render(paras.map(function (t) { return { text: t, gaps: [] }; }));
      var words = paras.join(' ').split(/\s+/).length;
      toast((cut ? 'The page is very long — took the first ' + words + ' words.' : 'Took the whole page: ' + words + ' words.'), true);
    }
    // страница закрыта для расширений (просмотрщик PDF, служебные страницы) — маркера нет, по умолчанию фото
    var forced = false;                                   // фото выбрано потому, что маркера не было, а не учителем
    function setNoPage(v, asleep, blind) {
      cfg.noPage = !!v; cfg.asleep = !!v && !!asleep; cfg.blind = !!v && !!blind;
      $('.whole2').hidden = cfg.noPage;                       // «Whole page» прячет placeMode
      shotSync();
      $('.wrap').classList.toggle('paste', cfg.noPage && !cfg.asleep);
      $('.wake').hidden = !cfg.asleep;                         // маркер был на этой вкладке и уснул (переход) — нажать иконку
      if (cfg.asleep) { refresh(); return; }                   // «Marker» не прячем и не уводим на «Photo»: главный вход остаётся на месте
      if (!cfg.noPage && forced && mode === 'photo' && !readModel().length) { forced = false; setMode('mark'); }   // лист с фото — не уводим
      else if (!cfg.noPage && forced) { forced = false; refresh(); tellMarker(); }
      else { refresh(); if (!cfg.noPage) tellMarker(); }
    }
    if (cfg.noPage) setNoPage(true);

    // ——— окно превью (⤢). В боковой панели — отдельное окно Chrome: панель узкая, а лист нужен во весь рост и настройки рядом
    // (автор 24.09). На стенде и без окон — поверх страницы. Панель и окно говорят через хранилище: лист — pv:<вкладка>, настройки — fibPage2.
    var pv = null, pvHost = null, pvWin = 0, pvPage = false, pvT = 0, PVKEY = 'pv:' + (cfg.tabId || 0);
    function pvData(go, tab) {
      var oo = outOpts(), la = lvOn ? act : -1;
      var r = { model: readModel(), o: oo, letter: letterPaper(), view: la,
        ex: { card: EX.card, v: EX.v, lv: lvOn, slots: slots, act: act, extra: $('.extra').value, lvDef: lvOn ? lvDefault(slots.length) : null } };
      if (go != null) r.go = { i: go, t: Date.now(), tab: tab || '' };
      return r;
    }
    // страница, на которой встаёт окно из строки упражнения: лист текущего уровня (или первый)
    function pageOfAct() {
      if (!lvOn) return 0;
      var dt = pvData(), d = F.pdfLayout(dt.model, dt.o, dt.letter);
      for (var k = 0; k < d.pages.length; k++) if (d.pages[k].lvl === act) return k;
      return 0;
    }
    // окно поменяло упражнение → панель, лист и лента те же; классический клоуз прячет каждое 7-е слово, как прежде по щелчку варианта
    function applyEx(nx) {
      if (!nx) return;
      if (nx.reset) { if (lvOn) { slots = lvDefault(slots.length); refresh(); } return; }      // «↺ Easy → hard» — готовые уровни
      if (nx.count && lvOn && nx.count !== slots.length) {                       // «−» — без среднего листа; «+» — средний возвращается готовым
        slots = nx.count === 2 ? [slots[0], slots[2]] : [slots[0], lvDefault3()[1], slots[1]];
        act = nx.count === 2 ? Math.min(act, 1) : 1;
        refresh(); return;
      }
      var was = (nx.lv && lvOn && nx.slots && slots[nx.act]) || cur();       // тот же лист до правки (переход между уровнями — не выбор клоуза)
      EX.card = nx.card; if (nx.v) EX.v = nx.v;
      if (nx.extra != null && nx.extra !== $('.extra').value) { $('.extra').value = nx.extra; extraAuto = false; extraMine = nx.extra; extraSig = sigNow(); }
      if (nx.lv && lvOn && nx.slots && nx.act >= 0 && nx.act < nx.slots.length) { slots = nx.slots; act = nx.act; }
      var cs = cur();
      refresh();
    }
    // лента листов: те же страницы, что уйдут в PDF; лист, что сейчас в окне панели (при ×3), подсвечен
    // миниатюры крупные: три листа ровно в ширину ленты (автор 24.09: «дать им больше места, сделать крупнее»), ключ при ×3 — за стрелкой
    var TH = 150;
    function drawStrip() {
      var row = $('.pgrow');
      if ($('.pages').hidden) return;
      var dt = pvData(), d = F.pdfLayout(dt.model, dt.o, dt.letter);
      TH = Math.max(110, Math.min(185, Math.floor((row.clientWidth - 12 - 20) / 3 * d.H / d.W)));
      renderThumbs(row, d, TH, -1, function (i) { return dt.view >= 0 && d.pages[i].lvl === dt.view; }, function (i) {
        endStripHint();
        var l = d.pages[i].lvl;
        if (lvOn && l >= 0 && l !== act) { act = l; refresh(); }
        openPreview(i);
      }, true);
      if (coach === 1) startStripHint();
      stripArrows();
    }
    function stripArrows() {
      var row = $('.pgrow'), over = row.scrollWidth > row.clientWidth + 2;
      $('.pgarr.l').hidden = !over || row.scrollLeft < 4;
      $('.pgarr.r').hidden = !over || row.scrollLeft + row.clientWidth > row.scrollWidth - 4;
    }
    $('.pgrow').addEventListener('scroll', stripArrows);
    root.addEventListener('resize', stripArrows);
    $('.pgarr.l').onclick = function () { $('.pgrow').scrollBy({ left: -(TH * 0.72 + 10) * 3, behavior: 'smooth' }); };
    $('.pgarr.r').onclick = function () { $('.pgrow').scrollBy({ left: (TH * 0.72 + 10) * 3, behavior: 'smooth' }); };
    function pvPush() {
      clearTimeout(pvT);
      pvT = setTimeout(function () {
        drawStrip();
        if (pv) pv.redraw(true);
        if (pvWin || pvPage) { var st = {}; st[PVKEY] = pvData(); try { chrome.storage.session.set(st); } catch (e) { /* пусто */ } }
      }, 120);
    }
    function closeOverlay() { if (pv) { pv.destroy(); pvHost.remove(); pv = null; pvHost = null; } syncOpen(); }
    // окно листа открыто? клавиша «›» строки упражнения стоит нажатой, пока окно открыто (как клавиша с фиксацией)
    function pvOpen() { return !!(pvPage || pv || pvWin !== 0); }
    function syncOpen() { var r = $('.excur'); if (r) r.classList.toggle('open', pvOpen()); }
    function closePreview() {
      if (pvPage && cfg.pagePreview) { cfg.pagePreview(false); pvPage = false; }
      if (pvWin > 0 && root.chrome && chrome.windows) { try { chrome.windows.remove(pvWin); } catch (e) { /* пусто */ } pvWin = 0; }
      closeOverlay();
    }
    // i — какую страницу показать (клик по миниатюре в ленте)
    // Где показать: поверх страницы слева от панели (виден, пока работаешь в панели) · отдельным окном — на страницах, закрытых
    // для расширений · на стенде — поверх панели
    function openPreview(i, tab) {
      if (!pvOpen()) track('preview_open');                          // воронка 1.0.3: открыто окно листа (поднять уже открытое — не новое)
      var canWin = cfg.side && root.chrome && chrome.windows && chrome.windows.create;
      if (canWin) {
        var st = {}; st[PVKEY] = pvData(i == null ? 0 : i, tab);
        try { chrome.storage.session.set(st); } catch (e) { /* пусто */ }
        if (!pvWin && cfg.pagePreview && cfg.pagePreview(true)) { pvPage = true; syncOpen(); return; }
        if (pvWin > 0) { chrome.windows.update(pvWin, { focused: true }, function () { if (chrome.runtime.lastError) { pvWin = 0; openPreview(i); } }); return; }
        // высота — почти весь экран; ширина — под лист во весь рост, стрелки по бокам и пульт настроек
        var H = Math.min((screen.availHeight || 900) - 30, 1150), W = Math.min((screen.availWidth || 1400) - 40, Math.round((H - 170) * 0.78) + 422);
        pvWin = -1; syncOpen();                                          // создаётся — второй щелчок не откроет второе окно
        chrome.windows.create({ url: 'preview.html?tab=' + (cfg.tabId || 0), type: 'popup', width: W, height: H, focused: true }, function (w) {
          if (chrome.runtime.lastError || !w) { pvWin = 0; openOverlay(i, tab); return; }
          if (pvWin === 0) { try { chrome.windows.remove(w.id); } catch (e) { /* пусто */ } return; }   // закрыли, пока создавалось
          pvWin = w.id; syncOpen();
        });
        return;
      }
      openOverlay(i, tab);
    }
    try {
      chrome.windows.onRemoved.addListener(function (id) { if (id === pvWin) { pvWin = 0; syncOpen(); } });
      // вид упражнения выбрали в окне листа (вкладка Exercise)
      chrome.storage.onChanged.addListener(function (ch) { var e = ch['ex:' + (cfg.tabId || 0)]; if (e && e.newValue) applyEx(e.newValue); });
      // настройки поменяли в окне превью — лист в панели и выгрузка из панели те же
      chrome.storage.onChanged.addListener(function (ch) {
        if (!ch.fibPage2 || !ch.fibPage2.newValue) return;
        var nv = ch.fibPage2.newValue, js = JSON.stringify(nv);
        if (pgMine[js]) { if (!--pgMine[js]) delete pgMine[js]; return; }
        if (js === JSON.stringify(pg)) return;
        for (var k in nv) pg[k] = nv[k];
        refresh();
      });
    } catch (e) { /* стенд */ }
    function openOverlay(i, tab) {
      if (pv) { pv.go(i || 0, tab); return; }
      pvHost = document.createElement('div');
      pvHost.id = 'fib-preview-host';
      document.body.appendChild(pvHost);
      pv = mountPreview(pvHost, { pg: pg, start: i, tab: tab, getData: function () { return pvData(); }, onSettings: function () { savePg(); refresh(); },
        onExercise: applyEx, onClose: closeOverlay });
      syncOpen();
    }
    sh.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('.menu').hidden) $('.menu').hidden = true;
    });

    $('.sheet').addEventListener('click', function (e) {
      if (!readModel().length && mode === 'mark' && !(e.target.closest && e.target.closest('a,button,input,label'))) box.focus({ preventScroll: true });
    });
    render((cfg.paras || []).map(function (s) { return { text: s, gaps: [] }; }));
    if (!readModel().length && mode === 'mark') setTimeout(function () { box.focus({ preventScroll: true }); }, 0);
    return { setSide: function (sd) { $('.wrap').classList.toggle('pleft', sd === 'left'); },
      render: render, readModel: readModel, refresh: refresh, hideSelection: hideSelection, shadow: sh, opts: function () { return opts(); }, outOpts: outOpts,
      addFromPage: addFromPage, readImage: readImage, gotPage: gotPage, gotGenerated: gotGenerated, addWhole: addWhole, setNoPage: setNoPage,
      setTitle: function (t) {
        if (!t) return;
        if (mode === 'mark') { if (!$('.ttl').value) { $('.ttl').value = t; refresh(); } return; }
        var w = WS.mark = WS.mark || blankWs(); if (!w.title) w.title = t;
      },
      setSource: function (u) { if (mode === 'mark') { source = u || ''; refresh(); } else (WS.mark = WS.mark || blankWs()).source = u || ''; },
      previewClosed: function () { pvPage = false; syncOpen(); }, removeMark: removeMark, tellMarker: tellMarker,
      restore: function (st) {
        if (!st) return;
        // листы других закладок и открытая закладка (черновики до 26.09 — один лист, он же лист маркера)
        if (st.ws) Object.keys(st.ws).forEach(function (k) { WS[k] = st.ws[k]; WS[k].undo = []; SF[k] = { quiet: 1 }; });
        SF.mark = SF.photo = SF.gen = { quiet: 1 };                    // черновик вкладки — листы уже были, воронка их не считает заново
        if (st.tab && st.tab !== mode && !(cfg.noPage && st.tab === 'mark' && !(st.model && st.model.length))) {
          mode = st.tab; tellMarker();
        }
        if (st.ex) exSet(st.ex);
        if (st.forced && mode === 'photo') forced = true;
        if (st.parked && st.parked.model && st.parked.model.length) lastCleared = st.parked;
        if (!st.model || !st.model.length) { refresh(); return; }
        origin = st.origin || origin; source = st.source || source; $('.ttl').value = st.title || ''; editing = false; render(st.model);
      } };
  }

  F.mountPanel = mountPanel;
  F.mountPreview = mountPreview;
  F.applyPage = applyPage;
  F.isLetter = isLetter;
  F.cleanPasted = cleanPasted;
  F.openSheet = openSheet;
})(typeof window !== 'undefined' ? window : this);
