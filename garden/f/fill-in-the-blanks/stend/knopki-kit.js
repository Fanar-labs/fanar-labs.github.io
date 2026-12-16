/* Аналоговый набор кнопок — предложение 26.09 (слово автора: «хочу кнопки сделать более аналоговыми — главная кнопка PDF, предложи
   её дизайн, и другие кнопки тоже достилизовать»). Семья — клавиши пульта листа (кремовая клавиша с ходом вниз, светодиод, шалфей —
   «включено»). Кладётся поверх стилей панели (в её теневое дерево) — ничего в extension/ не меняет.
   A — главная клавиша терракотовая (акцент палитры «спокойного класса»: стрелка крутилок, бейдж «Custom»);
   B — та же клавиша в синем цвете знака (логотип F). */
(function (root) {
  var SYS = '-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif';
  var KEY = 'background:linear-gradient(180deg,#fffdf7,#f1eadc);border:1px solid #cbbfa7;box-shadow:0 2px 0 #c9bca3,0 1px 0 #fff inset;' +
    'color:#3b3a32;transition:transform .07s,box-shadow .07s,background .15s';
  var ON = 'background:linear-gradient(180deg,#f3f8ee,#d9e8cd);border-color:#8fb27d;color:#2f4a26;transform:translateY(1px);' +
    'box-shadow:0 1px 0 #8fb27d,0 1px 3px rgba(40,60,20,.12) inset';
  var DOWN = 'transform:translateY(2px);box-shadow:0 0 0 #c9bca3';
  var LED = 'content:"";position:absolute;top:5px;left:5px;width:6px;height:6px;border-radius:50%;background:#cfc4ad;box-shadow:0 0 0 1px rgba(0,0,0,.08) inset';
  var LED_ON = 'background:#46c233;box-shadow:0 0 6px 1px rgba(70,194,51,.7)';
  // главная клавиша: крупная, с ходом 3 px и светодиодом «готово к печати» (гаснет, когда прятать ещё нечего)
  function main(c) {
    return [
      '.wrap .split{display:flex;gap:3px;align-items:stretch}',
      '.wrap button.act{position:relative;border:1px solid ' + c.edge + ';color:#fffaf2;background:linear-gradient(180deg,' + c.hi + ',' + c.mid + ' 55%,' + c.lo + ');',
      'box-shadow:0 4px 0 ' + c.base + ',0 6px 10px rgba(60,35,15,.25),inset 0 1px 0 rgba(255,245,235,.55);text-shadow:0 1px 0 rgba(40,20,10,.4);',
      'transition:transform .06s,box-shadow .06s;font-weight:800;letter-spacing:.6px}',
      '.wrap button.act:hover{filter:brightness(1.04)}',
      '.wrap button.act:active{transform:translateY(3px);box-shadow:0 1px 0 ' + c.base + ',0 2px 4px rgba(60,35,15,.22),inset 0 1px 0 rgba(255,245,235,.4)}',
      '.wrap .split .go{border-radius:11px 4px 4px 11px;padding:11px 20px 11px 31px;font-size:15.5px;letter-spacing:1.6px}',
      '.wrap .split .more{border-radius:4px 11px 11px 4px;padding:11px 12px;border-left:1px solid ' + c.edge + '}',
      '.wrap .split .go:before{content:"";position:absolute;left:12px;top:50%;margin-top:-4px;width:8px;height:8px;border-radius:50%;',
      'background:#8cf56d;box-shadow:0 0 7px 2px rgba(140,245,109,.7),inset 0 -1px 1px rgba(0,0,0,.25)}',
      '.wrap.s0 .split .go:before{background:' + c.dim + ';box-shadow:inset 0 1px 1px rgba(0,0,0,.3)}',
      '.wrap .pf{background:linear-gradient(180deg,rgba(255,252,244,.5),rgba(236,229,214,.65));border-top:1px solid #d3c9b4}'
    ].join('');
  }
  root.FIB_KIT = {
    // вторые клавиши — одна семья с пультом листа
    common: [
      '.wrap .inb{position:relative;' + KEY + '}.wrap .inb:hover{border-color:#a99a7d}.wrap .inb:active{' + DOWN + '}',
      '.wrap .inb.on{' + ON + '}.wrap .inb:before{' + LED + '}.wrap .inb.on:before{' + LED_ON + '}',
      // строка упражнения — окошко-табличка (что сейчас) с клавишей «›» (открыть окно листа)
      '.wrap .excur{background:linear-gradient(180deg,#f3efe4,#fbf9f3);border:1px solid #c9bea6;box-shadow:inset 0 1px 3px rgba(60,40,15,.2),0 1px 0 #fff;color:#2f4a26;padding:5px 5px 5px 10px}',
      '.wrap .excur em{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:7px;font-size:17px;line-height:1;color:#5b7152;' + KEY + '}',
      '.wrap .excur:active em{' + DOWN + '}',
      '.wrap .tb{' + KEY + ';border-radius:7px}.wrap .tb:active{' + DOWN + '}.wrap .tb.on{' + ON + '}',
      '.wrap .pgarr{' + KEY + '}.wrap .pgarr:active{' + DOWN + '}',
      '.wrap .x{width:26px;height:26px;padding:0;border-radius:50%;display:grid;place-items:center;font-size:16px;' + KEY + '}.wrap .x:active{' + DOWN + '}',
      '.wrap .eye{' + KEY + '}.wrap .eye:active{' + DOWN + '}'
    ].join(''),
    A: main({ hi: '#de9373', mid: '#c46f4c', lo: '#b05d3c', edge: '#9a4c2f', base: '#8a4127', dim: '#b98a74' }),
    B: main({ hi: '#4f8db0', mid: '#2f6b8f', lo: '#285e7e', edge: '#1f4d68', base: '#1b4660', dim: '#7f9aab' })
  };
})(typeof window !== 'undefined' ? window : this);
