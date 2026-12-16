/* Экспорт листа — меню кнопки «как в ExportGPT» (слово автора 23.09): печать и PDF · Word · скопировать · Google Docs.
   Кто что просит — `PORTRETY.md`: Word — Кармен и Прия, Docs — Мария и Ольга, «скопировать» — все пятеро.
   Moodle (moodleCloze) — спящий с 27.09: из меню v1 убран словом автора (спрос — один голос и портрет «приятно, не обязательно»;
   разведка teacher-lab/issledovaniya/eksport-2026-09-27/). Вернуть — строка в ACTIONS панели; до того перемешать варианты (ответ стоит первым).
   Здесь только сборка содержимого, без DOM и сети: Word-файл собираем сами (zip без сжатия), чтобы не тащить библиотеку. */
(function (root) {
  'use strict';
  var F = root.FIB;

  function x(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // всё, что лежит на листе, одним списком: заголовок, задание, банк, абзацы с пропусками, ключ
  function parts(model, o) {
    var g = F.listGaps(model), b = o.bank && o.bank !== 'off' ? F.bankOf(model, o) : null;
    return { title: o.title || 'Fill in the gaps', ins: F.instructionFor(o, b ? b.extra : 0), bank: b ? b.words : [], exWord: b ? b.exWord : '', gaps: g };
  }

  // пропуск словами: «(3) __________ (move)» — то, что понимают Word, Docs и любая вставка. sg — кусок ответа (F.segs):
  // составной ответ — несколько линий, номер перед первой, начальная форма после последней
  function gapText(sg, n, o) {
    var g = sg.g, a = sg.a, num = sg.first ? '(' + n + ') ' : '', letters = '';
    var br = (sg.last && o.baseBr && g.base ? ' (' + g.base + ')' : '') + F.tailOf(sg, o);   // «Выбор» и «Слово от корня» — тоже после пропуска
    var root = F.eolRoot(sg, o);                                // экзаменный вид: корень — на поле строки (таблица «текст | корень»)
    if (o.example && n === 0) return { num: num, line: '', ex: a, tail: br, root: root };   // пример «0»
    if (o.hint === 'first') letters = a.trim().split(/\s+/).map(function (w) { return w.charAt(0) + '_______'; }).join(' ');
    else if (o.hint === 'firstlen') letters = F.hintOf(a, 'firstlen');
    else letters = new Array(Math.round(((o.lineMulti != null ? o.lineMulti : /\s/.test(a.trim())) ? 16 : 10) * (o.lineK || 1)) + 1).join('_');
    var tail = '';
    if (o.hint === 'anagram') tail += ' ' + F.hintOf(a, 'anagram');
    return { num: num, line: letters, tail: tail + br, root: root };
  }
  // абзац → строки экзаменного вида (F.eolRows): после пропуска с корнем строка кончается (со знаком препинания)
  function rowsOf(segs) {
    return F.eolRows(segs, function (s) { return s.gap ? s.gap.root || '' : ''; }, function (s) { return s.gap ? null : s.t; },
      function (s, t) { return { t: t }; });
  }

  function eachPara(model, o, fn) {
    var P = parts(model, o);
    if (o.lineMulti == null) o.lineMulti = P.gaps.some(function (g) { return g.multi; });   // одна длина линии на лист
    F.segs(model, P.gaps).forEach(function (ss) {
      fn(ss.map(function (sg) {
        if (!sg.g) return { t: sg.t };
        var no = F.gapNo(sg.n, o);
        return { gap: gapText(sg, no, o), a: sg.a, no: no, first: sg.first };
      }));
    });
    return P;
  }

  /* ——— Скопировать: HTML для вставки в Google Docs, Word, Classroom, Edvibe; и простой текст на всякий случай.
     Только листы ученика — все уровни подряд, как в Word; ключ — отдельно (copyKey), второй кнопкой в сообщении (автор 27.09: «ключ отдельно
     от листа»; разведка выгрузки: ключ уходил ученикам в том же буфере, три уровня терялись молча). ——— */
  function copyHtml(model, o) {
    var html = '', text = '', src = F.sourceLine(o.source), st = F.styleOf(o);
    F.sheetSets(model, o).forEach(function (so, si) {
      var body = [], plain = [];
      var segHtml = function (s) {
        if (!s.gap) return x(s.t);
        return '<span style="font-size:80%">' + x(s.gap.num) + '</span>' + (s.gap.ex ? '<u><i>' + x(s.gap.ex) + '</i></u>' : x(s.gap.line)) +
          (s.gap.tail ? '<i>' + x(s.gap.tail) + '</i>' : '');
      };
      var segText = function (s) { return s.gap ? s.gap.num + (s.gap.ex ? s.gap.ex : s.gap.line) + s.gap.tail : s.t; };
      var P = eachPara(model, so, function (segs) {
        if (so.root && so.eol) {                                  // экзаменный вид — таблица без рамок: текст | корень на поле
          var rows = rowsOf(segs);
          body.push('<table style="width:100%;border-collapse:collapse;margin:0 0 10px">' + rows.map(function (rw) {
            return '<tr><td style="' + F.EOL_TD + ';line-height:1.8">' + rw.items.map(segHtml).join('') + '</td><td style="' + F.EOL_TR + '">' + x(rw.root) + '</td></tr>';
          }).join('') + '</table>');
          plain.push(rows.map(function (rw) { return rw.items.map(segText).join('') + (rw.root ? '\t' + rw.root : ''); }).join('\n'));
          return;
        }
        body.push('<p style="line-height:1.8">' + segs.map(segHtml).join('') + '</p>');
        plain.push(segs.map(segText).join(''));
      });
      // следующий уровень — с новой страницы: Word разрыв из стиля понимает, Google Docs при вставке — нет (разведка 27.09: вставка Docs не читает
      // никаких разрывов; там учитель ставит Ctrl+Enter, панель подсказывает); в простом тексте — черта
      var pb = si ? ' style="page-break-before:always"' : '', hs = F.headParts(so), q = st.count ? F.questionsLine(model, so) : '';
      html += (hs.length ? '<p' + pb + '>' + hs.map(x).join('&nbsp;&nbsp;&nbsp;&nbsp;') + '</p><h2>' : '<h2' + pb + '>') + x(P.title) + '</h2>' +
        (q ? '<p><b>' + x(q) + '</b></p>' : '') + '<p><i>' + x(P.ins) + '</i></p>';
      text += (si ? '\n\n— — —\n\n' : '') + (hs.length ? hs.join('    ') + '\n\n' : '') + P.title + '\n' + (q ? q + '\n' : '') + P.ins + '\n\n';
      var bh = '', bt = '';
      if (P.bank.length || P.exWord) {
        bh = '<table style="border-collapse:collapse"><tr><td style="border:1.5px solid #333;padding:6px 12px">' +
          (P.exWord ? '<s>' + x(P.exWord) + '</s>&nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp;' : '') +
          P.bank.map(x).join('&nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp;') + '</td></tr></table><p></p>';
        bt = '[ ' + (P.exWord ? P.exWord + ' (example)  ·  ' : '') + P.bank.join('  ·  ') + ' ]\n\n';
      }
      if (o.bankPos === 'bottom') { html += body.join('') + bh; text += plain.join('\n\n') + '\n\n' + bt; }
      else { html += bh + body.join(''); text += bt + plain.join('\n\n'); }
      // подвал листа: источник и значок уровня (○ □ △ или Mild · Spicy · Hot) — чтобы учитель знал, какой лист чей
      if (src || so.mark) {
        html += '<p style="font-size:80%;color:#555">' + x(src) + (src && so.mark ? '&nbsp;&nbsp;&nbsp;&nbsp;' : '') +
          (!so.mark ? '' : F.isShape(so.mark) ? x(so.mark) : '<b>' + x(so.mark) + '</b>') + '</p>';
        text += '\n\n' + [src, so.mark].filter(Boolean).join('    ');
      }
    });
    return { html: html, text: text };
  }
  // ключ для вставки — отдельно от листа: весь текст с ответами на местах или список; нет ключа — null. С 27.09 спящий: ключ у Copy и Docs —
  // PDF-файлом тем же щелчком (panel.js keyPdf)
  function copyKey(model, o) {
    var kf = F.keyForm(o); if (!kf) return null;
    var keyH = [], keyT = [];
    var P = eachPara(model, o, function (segs) {
      keyH.push('<p>' + segs.map(function (s) {
        return s.gap ? (s.first ? '<span style="font-size:80%">(' + s.no + ')</span>' : '') + '<b><u>' + x(s.a) + '</u></b>' : x(s.t); }).join('') + '</p>');
      keyT.push(segs.map(function (s) { return s.gap ? (s.first ? '(' + s.no + ') ' : '') + '[' + s.a + ']' : s.t; }).join(''));
    });
    var html = '<h2>Answer key</h2><p><i>' + x(P.title) + '</i></p>', text = 'Answer key\n' + P.title + '\n\n';
    if (kf === 'list') {
      var li = P.gaps.map(function (g, i) { return o.example && i === 0 ? null : F.gapNo(i, o) + '. ' + g.ak; }).filter(Boolean);
      html += '<p>' + li.map(x).join('<br>') + '</p>'; text += li.join('\n');
    } else { html += keyH.join(''); text += keyT.join('\n\n'); }
    return { html: html, text: text };
  }

  /* ——— Moodle: вопрос «Embedded answers (Cloze)» (MoodleDocs). Банк → выпадающий список в каждом пропуске,
     без банка — поле для ответа. Спецсимволы } # ~ / " \ экранируются. ——— */
  function moodleEsc(s) { return String(s).replace(/([}#~\/"\\])/g, '\\$1'); }
  function moodleCloze(model, o) {
    var P = parts(model, o), out = [P.ins];
    var mc = P.bank.length && !o.bankBase;           // в банке ровно ответы — можно выпадающий список
    var bankWords = P.bank.map(function (w) { return w.replace(/ \(×\d+\)$/, ''); })
      .filter(function (w) { return w.indexOf(' … ') < 0; });                 // составной ответ в выпадающем списке не выбрать — он полями
    // составной ответ («has … been doing») — поле на каждый кусок: в выпадающем списке рамки такого слова целиком не выбрать
    F.segs(model, P.gaps).forEach(function (ss) {
      out.push(ss.map(function (sg) {
        if (!sg.g) return sg.t;
        var ans = sg.a, cell;
        var ch = o.choice && sg.last && !sg.g.split ? F.choiceOf(sg.g.a, o) : null;
        if (ch) cell = '{1:MULTICHOICE:' + ch.map(function (w) { return (w === ans ? '=' : '~') + moodleEsc(w); }).join('').replace(/^~/, '') + '}';   // свои варианты у пропуска
        else if (mc && !sg.g.split) {
          var others = bankWords.filter(function (w) { return w.toLowerCase() !== ans.toLowerCase(); });
          cell = '{1:MULTICHOICE:=' + moodleEsc(ans) + others.map(function (w) { return '~' + moodleEsc(w); }).join('') + '}';
        } else cell = '{1:SHORTANSWER:=' + moodleEsc(ans) + '}';
        var er = F.eolRoot(sg, o);
        return cell + (sg.last && o.baseBr && sg.g.base ? ' (' + sg.g.base + ')' : '') + (o.root ? F.tailOf(sg, o) + (er ? ' (' + er + ')' : '') : '');
      }).join(''));
    });
    if (o.bankBase && P.bank.length) out.splice(1, 0, '[ ' + P.bank.join('  ·  ') + ' ]');
    return out.join('\n\n');
  }

  /* ——— Word (.docx): WordprocessingML в zip без сжатия. Шрифт и интервал — по стилю листа (Standard: Arial 12,5, полуторный — есть где
     писать от руки); три уровня — три листа подряд, ключ один;
     бумага по языку браузера: в США Letter, иначе A4. Ключ — с новой страницы. ——— */
  function crc32(buf) {
    var crc = -1;
    for (var i = 0; i < buf.length; i++) { crc ^= buf[i]; for (var k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xEDB88320 & -(crc & 1)); }
    return (crc ^ -1) >>> 0;
  }
  function zip(files) {
    var enc = new TextEncoder(), out = [], central = [], offset = 0;
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data);
      var lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(12, 0x21, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true);
      out.push(new Uint8Array(lh.buffer), name, data);
      var ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(14, 0x21, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true);
      ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + data.length;
    });
    var size = central.reduce(function (a, b) { return a + b.length; }, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, size, true); end.setUint32(16, offset, true);
    return out.concat(central, [new Uint8Array(end.buffer)]);
  }

  var W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  function r(t, props) { return '<w:r>' + (props ? '<w:rPr>' + props + '</w:rPr>' : '') + '<w:t xml:space="preserve">' + x(t) + '</w:t></w:r>'; }
  function p(runs, pprops) { return '<w:p>' + (pprops ? '<w:pPr>' + pprops + '</w:pPr>' : '') + runs + '</w:p>'; }

  function docxParts(model, o, letter) {
    var body = [], st = F.styleOf(o), sz = String(Math.round(st.pt * 2)), sets = F.sheetSets(model, o), g0 = F.listGaps(model);
    var src = F.sourceLine(o.source), keyParas = [];
    sets.forEach(function (so, si) {
      so.lineK = st.lineK;
      if (si) body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
      var hs = F.headParts(so);
      if (hs.length) body.push(p(r(hs.join('          '))));
      var P = parts(model, so);
      body.push(p(r(P.title, '<w:b/><w:sz w:val="' + Math.round(st.pt * 2 + 8) + '"/><w:szCs w:val="' + Math.round(st.pt * 2 + 8) + '"/>'), '<w:spacing w:before="240" w:after="80"/>'));
      if (st.count) { var q = F.questionsLine(model, so); if (q) body.push(p(r(q, '<w:b/>'), '<w:spacing w:after="80"/>')); }
      body.push(p(r(P.ins, '<w:i/>'), '<w:spacing w:after="200"/>'));
      var bank = [];
      if (P.bank.length || P.exWord) {
        var bd = ['top', 'left', 'bottom', 'right'].map(function (s) { return '<w:' + s + ' w:val="single" w:sz="10" w:space="0" w:color="333333"/>'; }).join('');
        bank.push('<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>' + bd + '</w:tblBorders>' +
          '<w:tblCellMar><w:top w:w="100" w:type="dxa"/><w:left w:w="160" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tblCellMar></w:tblPr>' +
          '<w:tblGrid><w:gridCol w:w="9000"/></w:tblGrid><w:tr><w:tc><w:tcPr><w:tcW w:w="5000" w:type="pct"/></w:tcPr>' +
          p((P.exWord ? r(P.exWord, '<w:strike/><w:color w:val="666666"/>') + r('     ·     ') : '') + r(P.bank.join('     ·     ')), '<w:spacing w:after="0"/>') +
          '</w:tc></w:tr></w:tbl>');
        bank.push(p(''));
      }
      if (o.bankPos !== 'bottom') body = body.concat(bank);
      var runs = function (s) {
        if (!s.gap) return r(s.t);
        return (s.gap.num ? r(s.gap.num, '<w:sz w:val="18"/><w:szCs w:val="18"/>') : '') + (s.gap.ex ? r(s.gap.ex, '<w:i/><w:u w:val="single"/>') : r(s.gap.line)) +
          (s.gap.tail ? r(s.gap.tail, '<w:i/>') : '');
      };
      eachPara(model, so, function (segs) {
        if (si === 0) keyParas.push(segs);
        if (so.root && so.eol) {                                  // экзаменный вид — таблица без рамок: текст | корень на поле
          var none = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (b) { return '<w:' + b + ' w:val="nil"/>'; }).join('');
          body.push('<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>' + none + '</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr>' +
            '<w:tblGrid><w:gridCol w:w="7900"/><w:gridCol w:w="1700"/></w:tblGrid>' + rowsOf(segs).map(function (rw) {
              return '<w:tr><w:tc><w:tcPr><w:tcW w:w="7900" w:type="dxa"/><w:vAlign w:val="bottom"/></w:tcPr>' +
                p(rw.items.map(runs).join(''), '<w:spacing w:line="' + st.docLine + '" w:lineRule="auto" w:after="0"/>') + '</w:tc>' +
                '<w:tc><w:tcPr><w:tcW w:w="1700" w:type="dxa"/><w:vAlign w:val="bottom"/></w:tcPr>' +
                p(r(rw.root, '<w:b/>'), '<w:ind w:left="200"/><w:spacing w:line="' + st.docLine + '" w:lineRule="auto" w:after="0"/>') + '</w:tc></w:tr>';
            }).join('') + '</w:tbl>');
          body.push(p('', '<w:spacing w:after="120"/>'));
          return;
        }
        body.push(p(segs.map(runs).join(''), '<w:spacing w:line="' + st.docLine + '" w:lineRule="auto" w:after="200"/>'));
      });
      if (o.bankPos === 'bottom') body = body.concat(bank);
      // подвал: источник и значок уровня; открытый уровень (Mild · Spicy · Hot) — словом, жирнее и крупнее
      if (src || so.mark) body.push(p(r((src || '') + (so.mark && src ? '          ' : ''), '<w:sz w:val="16"/><w:szCs w:val="16"/><w:color w:val="555555"/>') +
        (!so.mark ? '' : F.isShape(so.mark) ? r(so.mark, '<w:sz w:val="16"/><w:szCs w:val="16"/><w:color w:val="555555"/>') :
          r(so.mark, '<w:b/><w:sz w:val="20"/><w:szCs w:val="20"/><w:color w:val="333333"/>')), '<w:spacing w:before="360"/>'));
    });
    var kf = F.keyForm(o);
    if (kf) {
      body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
      body.push(p(r('Answer key', '<w:b/><w:sz w:val="28"/><w:szCs w:val="28"/>')));
      body.push(p(r(o.title || 'Fill in the gaps', '<w:i/>')));
      // расшифровки уровней в ключе нет (слово автора 26.09: «лишнее») — только ответы
      if (kf === 'list') g0.forEach(function (g, i) {
        if (o.example && i === 0) return;
        body.push(p(r(F.gapNo(i, o) + '. ' + g.ak), '<w:spacing w:after="40"/>'));
      });
      else keyParas.forEach(function (segs) {                // весь текст с ответами на своих местах
        body.push(p(segs.map(function (s) {
          return s.gap ? (s.first ? r('(' + s.no + ')', '<w:sz w:val="18"/><w:szCs w:val="18"/>') : '') + r(s.a, '<w:b/><w:u w:val="single"/><w:color w:val="1E6B2E"/>') : r(s.t);
        }).join(''), '<w:spacing w:line="360" w:lineRule="auto" w:after="160"/>'));
      });
    }
    var FN = st.font === 'serif' ? 'Times New Roman' : 'Arial';
    var pg = letter ? '<w:pgSz w:w="12240" w:h="15840"/>' : '<w:pgSz w:w="11906" w:h="16838"/>';
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="' + W + '"><w:body>' + body.join('') +
      '<w:sectPr>' + pg + '<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>' +
      '</w:body></w:document>';
    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="' + W + '"><w:docDefaults><w:rPrDefault><w:rPr>' +
      '<w:rFonts w:ascii="' + FN + '" w:hAnsi="' + FN + '" w:cs="' + FN + '"/><w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/><w:lang w:val="en-GB"/></w:rPr></w:rPrDefault>' +
      '<w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>';
    var R = 'http://schemas.openxmlformats.org/package/2006/relationships';
    return [
      { name: '[Content_Types].xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
        '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>' },
      { name: '_rels/.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="' + R + '">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
      { name: 'word/_rels/document.xml.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="' + R + '">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { name: 'word/document.xml', text: doc },
      { name: 'word/styles.xml', text: styles }
    ];
  }

  // части zip → Blob в браузере; в Node проверка берёт части как есть
  function docxBytes(model, o, letter) { return zip(docxParts(model, o, letter)); }

  F.copyHtml = copyHtml;
  F.copyKey = copyKey;
  F.moodleCloze = moodleCloze;
  F.docxBytes = docxBytes;
})(typeof window !== 'undefined' ? window : this);
