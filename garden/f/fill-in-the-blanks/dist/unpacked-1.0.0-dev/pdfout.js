/* PDF листа сразу файлом, без окна печати (автор 23.09: «при сохранении в PDF не нужно промежуточного окна — как с Word, сразу скачивать»).
   PDF пишем сами: стандартные шрифты Helvetica есть в любой программе чтения PDF, встраивать их не нужно. Шрифт без засечек — по
   умолчанию (слово автора 24.09; BDA: без засечек, 12–14 pt). Ширину слов меряем холстом браузера шрифтом Helvetica или Arial —
   у Arial те же метрики. Стандартным шрифтам доступна только латиница (и знаки
   западноевропейских языков); остальное заменяется на «?», а заголовок не латиницей становится «Fill in the gaps». Листы английские.
   Третье семейство — школьный шрифт для младших (st.font 'school', файл TrueType, разбирает ttf.js): его встраиваем в PDF целиком,
   ширины берём из самого шрифта, кириллица в нём есть. Файла нет — лист идёт шрифтом без засечек. */
(function (root) {
  'use strict';
  var F = root.FIB;

  // WinAnsi: латиница-1 как есть, типографские кавычки и тире — в свои коды
  var WIN = { 0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2013: 0x96, 0x2014: 0x97, 0x2026: 0x85, 0x2022: 0x95, 0x20AC: 0x80 };
  function ansi(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF) { out += '?'; i++; continue; }
      if (c === 0x09 || c === 0x0A) out += ' ';
      else if (c < 0x80 || (c >= 0xA0 && c <= 0xFF)) out += String.fromCharCode(c);
      else if (WIN[c]) out += String.fromCharCode(WIN[c]);
      else out += '?';
    }
    return out;
  }
  function isAnsi(s) { return ansi(s).indexOf('?') < 0 || s.indexOf('?') >= 0; }
  function pdfStr(s) { return '(' + ansi(s).replace(/([\\()])/g, '\\$1') + ')'; }

  var FONT = { R: 'F1', I: 'F2', B: 'F3' };
  // семейство на весь документ — по стилю листа: sans — Helvetica (по умолчанию), serif — Times (стиль «Compact»)
  var FAM = 'sans';
  var BASE = { sans: ['Helvetica', 'Helvetica-Oblique', 'Helvetica-Bold'], serif: ['Times-Roman', 'Times-Italic', 'Times-Bold'] };
  // школьный шрифт — один файл Regular: жирный рисуем обводкой поверх заливки, курсив — наклоном букв (tg 12°)
  var school = null, BOLD = 0.03, SKEW = 0.2126;              // school: { font — разобранный шрифт, raw — байты файла, z — они же сжатые }
  var ctx = null;
  function width(text, font, size) {
    if (FAM === 'school') return swidth(school.font, text, size);   // ширины из самого шрифта: он же встроен в PDF
    if (ctx === null) { try { ctx = document.createElement('canvas').getContext('2d'); } catch (e) { ctx = false; } }
    if (!ctx) return text.length * size * (FAM === 'serif' ? 0.47 : 0.52);    // проверка в Node: приблизительно
    ctx.font = (font === 'I' ? 'italic ' : font === 'B' ? 'bold ' : '') + size + 'px ' +
      (FAM === 'serif' ? '"Times New Roman", Times, serif' : 'Helvetica, Arial, sans-serif');
    return ctx.measureText(text).width * 1.01;                                 // 1 % запаса: метрики шрифтов чуть расходятся
  }
  function n2(x) { return (Math.round(x * 100) / 100).toString(); }

  // строка → коды знаков (пары суррогатов — один знак; табуляция и перевод строки — пробел)
  function cps(s) {
    var out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i), d = s.charCodeAt(i + 1);
      if (c >= 0xD800 && c <= 0xDBFF && d >= 0xDC00 && d <= 0xDFFF) { c = 0x10000 + (c - 0xD800) * 0x400 + d - 0xDC00; i++; }
      out.push(c === 0x09 || c === 0x0A || c === 0x0D ? 0x20 : c);
    }
    return out;
  }
  function chr(c) { return c > 0xFFFF ? String.fromCharCode(0xD800 + ((c - 0x10000) >> 10), 0xDC00 + ((c - 0x10000) & 0x3FF)) : String.fromCharCode(c); }
  function isSp(c) { return /\s/.test(chr(c)); }
  // школьный шрифт: строка → [номер глифа, код знака]; знака нет в шрифте — «?» (пробельный — пробел), как у стандартных шрифтов
  function glyphs(f, s) {
    return cps(s).map(function (c) {
      var g = f.glyphId(c);
      if (!g) { c = isSp(c) ? 0x20 : 0x3F; g = f.glyphId(c); }
      return [g, c];
    });
  }
  function covers(f, s) { return cps(s).every(function (c) { return isSp(c) || f.glyphId(c) > 0; }); }
  function swidth(f, s, size) {
    var w = 0;
    glyphs(f, s).forEach(function (g) { w += f.advance(g[0]); });
    return w * size / f.unitsPerEm;
  }
  // войдёт ли строка в шрифт листа без «?»: школьный — по его таблице знаков, стандартные — латиница WinAnsi
  function fits(s) { return FAM === 'school' ? covers(school.font, s) : isAnsi(s); }
  function h4(n) { return ('000' + n.toString(16).toUpperCase()).slice(-4); }
  function bin(u8) {                                           // байты → строка байтов (так собирается весь файл PDF)
    var s = '';
    for (var i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
    return s;
  }

  function Doc(letter) {
    this.W = letter ? 612 : 595.28; this.H = letter ? 792 : 841.89; this.M = 56;
    this.fam = FAM; this.sf = FAM === 'school' ? school : null; this.uni = {};   // uni: номер глифа → знак (для ToUnicode и превью)
    this.pages = []; this.newPage();
  }
  Doc.prototype.newPage = function () {
    this.page = []; this.page.foot = this.foot || null; this.page.label = this.label || ''; this.page.lvl = this.lvl == null ? -1 : this.lvl; this.pages.push(this.page); this.y = this.M;
  };
  Doc.prototype.need = function (h) { if (this.y + h > this.H - this.M) this.newPage(); };
  Doc.prototype.text = function (x, base, str, font, size, rgb) {
    if (this.sf) { this.page.push(this.stext(x, base, str, font, size, rgb)); return; }
    this.page.push((rgb ? rgb + ' rg ' : '') + 'BT /' + FONT[font] + ' ' + size + ' Tf ' + n2(x) + ' ' + n2(this.H - base) + ' Td ' +
      pdfStr(str) + ' Tj ET' + (rgb ? ' 0 g' : ''));
  };
  // школьный шрифт: жирный — заливка с обводкой (2 Tr) цветом текста, курсив — наклон в матрице текста (Tm); после жирного — снова 0 Tr
  Doc.prototype.stext = function (x, base, str, font, size, rgb) {
    var X = n2(x), Y = n2(this.H - base), b = font === 'B';
    return (rgb ? rgb + ' rg ' + (b ? rgb + ' RG ' : '') : '') + 'BT /' + FONT[font] + ' ' + size + ' Tf ' +
      (b ? '2 Tr ' + n2(size * BOLD) + ' w ' : '') + (font === 'I' ? '1 0 ' + SKEW + ' 1 ' + X + ' ' + Y + ' Tm ' : X + ' ' + Y + ' Td ') +
      this.hex(str) + ' Tj' + (b ? ' 0 Tr' : '') + ' ET' + (rgb ? ' 0 g' + (b ? ' 0 G' : '') : '');
  };
  // строка школьным шрифтом: номера глифов по два байта (Identity-H); запоминаем, какой знак у глифа
  Doc.prototype.hex = function (s) {
    var uni = this.uni, h = '';
    glyphs(this.sf.font, s).forEach(function (g) { if (!(g[0] in uni)) uni[g[0]] = g[1]; h += h4(g[0]); });
    return '<' + h + '>';
  };
  Doc.prototype.str = function (s) { return this.sf ? this.hex(s) : pdfStr(s); };
  Doc.prototype.line = function (x1, y1, x2, y2, w) {
    this.page.push(w + ' w ' + n2(x1) + ' ' + n2(this.H - y1) + ' m ' + n2(x2) + ' ' + n2(this.H - y2) + ' l S');
  };
  Doc.prototype.rect = function (x, top, w, h, lw) {
    this.page.push(lw + ' w ' + n2(x) + ' ' + n2(this.H - top - h) + ' ' + n2(w) + ' ' + n2(h) + ' re S');
  };
  // значок уровня (○ □ △) линиями: в стандартных шрифтах PDF таких знаков нет
  Doc.prototype.mark = function (m, cx, cy, r) {
    var H = this.H, y = H - cy, k = 0.5523 * r, P = this.page;
    if (m === '□') P.push('0.9 w ' + n2(cx - r) + ' ' + n2(y - r) + ' ' + n2(2 * r) + ' ' + n2(2 * r) + ' re S');
    else if (m === '△') P.push('0.9 w ' + n2(cx) + ' ' + n2(y + r) + ' m ' + n2(cx + r) + ' ' + n2(y - r) + ' l ' + n2(cx - r) + ' ' + n2(y - r) + ' l h S');
    else P.push('0.9 w ' + n2(cx + r) + ' ' + n2(y) + ' m ' +
      n2(cx + r) + ' ' + n2(y + k) + ' ' + n2(cx + k) + ' ' + n2(y + r) + ' ' + n2(cx) + ' ' + n2(y + r) + ' c ' +
      n2(cx - k) + ' ' + n2(y + r) + ' ' + n2(cx - r) + ' ' + n2(y + k) + ' ' + n2(cx - r) + ' ' + n2(y) + ' c ' +
      n2(cx - r) + ' ' + n2(y - k) + ' ' + n2(cx - k) + ' ' + n2(y - r) + ' ' + n2(cx) + ' ' + n2(y - r) + ' c ' +
      n2(cx + k) + ' ' + n2(y - r) + ' ' + n2(cx + r) + ' ' + n2(y - k) + ' ' + n2(cx + r) + ' ' + n2(y) + ' c S');
  };
  // абзац из кусков {w, draw(x, base)}: переносим по ширине, строка за строкой
  // eolX — экзаменный вид словообразования (28.09): у пропуска с корнем (it.root) строка кончается после него и знака препинания,
  // корень ЗАГЛАВНЫМИ — на правом поле этой строки, с x = eolX
  Doc.prototype.flow = function (items, size, lead, x0, maxW, eolX) {
    x0 = x0 == null ? this.M : x0; maxW = maxW || this.W - 2 * this.M;
    var line = [], lw = 0, self = this, cut = false;
    function flush() {
      self.need(lead);
      var x = x0, base = self.y + size;
      line.forEach(function (it) { it.draw(x, base); x += it.w; if (it.root && eolX) self.text(eolX, base, it.root, 'B', size); });
      self.y += lead; line = []; lw = 0; cut = false;
    }
    items.forEach(function (it) {
      if (cut && !it.glue) flush();
      // знак препинания не отрывается от пропуска или слова перед ним — строка чуть выходит в поле (27.09: «. Children» на новой строке)
      if (lw + it.w > maxW && line.length && !it.glue) flush();
      if (it.sp && !line.length) return;                      // пробел в начале строки не рисуем
      line.push(it); lw += it.w;
      if (it.root && eolX) cut = true;
    });
    if (line.length) flush();
  };
  Doc.prototype.words = function (text, font, size) {
    var self = this, out = [];
    (text.match(/\S+\s*|\s+/g) || []).forEach(function (w) {
      out.push({ w: width(w, font, size), sp: !/\S/.test(w), glue: /^[.,;:!?)\]»”’%]/.test(w), draw: function (x, base) { self.text(x, base, w, font, size); } });
    });
    return out;
  };
  // команды страницы вместе с подвалом (источник слева, значок уровня справа; открытый уровень — словом, ширина измерена при раскладке)
  Doc.prototype.pageOps = function (i) {
    var ops = this.pages[i].slice(), f = this.pages[i].foot, H = this.H, W = this.W;
    if (f) {
      var fy = H - this.M / 2 + 4;
      if (f.src) ops.push('0.35 g BT /F1 8.5 Tf ' + n2(this.M) + ' ' + n2(H - fy) + ' Td ' + this.str(f.src) + ' Tj ET 0 g');
      if (f.mark) { var keep = this.page; this.page = ops; this.mark(f.mark, W - this.M - 6, fy - 3, 5); this.page = keep; }
      if (f.word) ops.push('0.2 g BT /F3 10 Tf ' + n2(W - this.M - f.ww) + ' ' + n2(H - fy) + ' Td ' + this.str(f.word) + ' Tj ET 0 g');
    }
    return ops;
  };
  Doc.prototype.bytes = function () {
    var objs = [], W = this.W, H = this.H, kids = [], n = 6, sf = this.sf;
    objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    if (!sf) BASE[this.fam].forEach(function (f, i) { objs[3 + i] = '<< /Type /Font /Subtype /Type1 /BaseFont /' + f + ' /Encoding /WinAnsiEncoding >>'; });
    var fres = sf ? '/F1 3 0 R /F2 3 0 R /F3 3 0 R' : '/F1 3 0 R /F2 4 0 R /F3 5 0 R';   // школьный: один шрифт на все три начертания
    var self = this;
    this.pages.forEach(function (ops0, pi) {
      var ops = self.pageOps(pi);
      var content = '0 G\n' + ops.join('\n');
      objs[n] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + n2(W) + ' ' + n2(H) + '] /Resources << /Font << ' + fres + ' >> >> /Contents ' + (n + 1) + ' 0 R >>';
      objs[n + 1] = '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream';
      kids.push(n + ' 0 R'); n += 2;
    });
    if (sf) this.embed(objs, n);                               // после страниц: известны все глифы, и подвала тоже
    objs[2] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + kids.length + ' >>';
    var out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', offs = [], i;
    for (i = 1; i < objs.length; i++) { offs[i] = out.length; out += i + ' 0 obj\n' + objs[i] + '\nendobj\n'; }
    var xref = out.length;
    out += 'xref\n0 ' + objs.length + '\n0000000000 65535 f \n';
    for (i = 1; i < objs.length; i++) out += ('0000000000' + offs[i]).slice(-10) + ' 00000 n \n';
    out += 'trailer\n<< /Size ' + objs.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
    var b = new Uint8Array(out.length);
    for (i = 0; i < out.length; i++) b[i] = out.charCodeAt(i) & 0xFF;
    return b;
  };

  /* Школьный шрифт в PDF: Type0 (Identity-H) → CIDFontType2 (номер глифа = CID) → описание → файл шрифта целиком (FontFile2);
     /W — ширины только использованных глифов; ToUnicode — чтобы текст из PDF копировался и искался буквами, а не номерами. */
  Doc.prototype.embed = function (objs, n) {
    var f = this.sf.font, uni = this.uni, k = 1000 / f.unitsPerEm, nm = f.name || 'FIBSchool', raw = this.sf.raw, z = this.sf.z;
    var gids = Object.keys(uni).map(Number).sort(function (a, b) { return a - b; });
    function u(x) { return Math.round(x * k); }
    objs[3] = '<< /Type /Font /Subtype /Type0 /BaseFont /' + nm + ' /Encoding /Identity-H /DescendantFonts [4 0 R] /ToUnicode ' + (n + 1) + ' 0 R >>';
    objs[4] = '<< /Type /Font /Subtype /CIDFontType2 /BaseFont /' + nm + ' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >>' +
      ' /FontDescriptor 5 0 R /CIDToGIDMap /Identity /DW 1000 /W [' + gids.map(function (g) { return g + ' [' + u(f.advance(g)) + ']'; }).join(' ') + '] >>';
    objs[5] = '<< /Type /FontDescriptor /FontName /' + nm + ' /Flags 4 /FontBBox [' + f.bbox.map(u).join(' ') + '] /ItalicAngle ' + n2(f.italicAngle) +
      ' /Ascent ' + u(f.ascent) + ' /Descent ' + u(f.descent) + ' /CapHeight ' + u(f.capHeight) + ' /StemV 80 /FontFile2 ' + n + ' 0 R >>';
    objs[n] = '<< /Length ' + (z || raw).length + ' /Length1 ' + raw.length + (z ? ' /Filter /FlateDecode' : '') + ' >>\nstream\n' +
      bin(z || raw) + '\nendstream';
    var cm = [];
    for (var i = 0; i < gids.length; i += 100) {               // в одном блоке bfchar — не больше 100 пар
      var part = gids.slice(i, i + 100);
      cm.push(part.length + ' beginbfchar');
      part.forEach(function (g) {
        var c = uni[g], t = c > 0xFFFF ? h4(0xD800 + ((c - 0x10000) >> 10)) + h4(0xDC00 + ((c - 0x10000) & 0x3FF)) : h4(c);
        cm.push('<' + h4(g) + '> <' + t + '>');
      });
      cm.push('endbfchar');
    }
    var cmap = '/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n' +
      '/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n' + cm.join('\n') +
      '\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend';
    objs[n + 1] = '<< /Length ' + cmap.length + ' >>\nstream\n' + cmap + '\nendstream';
  };

  // пропуск: номер, линия (или буквы), подсказка курсивом — неразрывный кусок строки; длина линии — по стилю листа.
  // sg — кусок ответа (F.segs): номер — перед первым куском составного ответа, начальная форма — после последнего
  function gapItem(d, sg, n, o, size, k) {
    var g = sg.g, a = sg.a, parts = [], multi = o.lineMulti != null ? o.lineMulti : /\s/.test(a.trim());
    var tail = sg.last && o.baseBr && g.base ? { t: ' (' + g.base + ')', f: 'I', s: size } : null;
    var tl = F.tailOf(sg, o); if (tl) tail = { t: tl, f: o.root ? 'B' : 'R', s: size };   // «Выбор» — варианты, «Слово от корня» — КОРЕНЬ жирным
    var eol = F.eolRoot(sg, o);                                  // экзаменный вид: корень не после пропуска, а на поле строки
    if (sg.first) parts.push({ t: '(' + n + ') ', f: 'R', s: size * 0.72 });
    if (o.example && n === 0) {                                // пример: ответ вписан в линию — видно, что делать
      var L = (multi ? 104 : 74) * k, aw = width(a, 'I', size);
      parts.push({ line: Math.max(L, aw + 8), ex: a, exw: aw });
      if (tail) parts.push(tail);
      var w0 = 0;
      parts.forEach(function (p) { p.w = p.line ? p.line : width(p.t, p.f, p.s); w0 += p.w; });
      return { w: w0, root: eol, draw: function (x, base) {
        parts.forEach(function (p) {
          if (p.line) { d.line(x + 1, base + 2, x + p.line - 2, base + 2, 0.7); d.text(x + (p.line - p.exw) / 2, base - 1, p.ex, 'I', size, '0.25 0.25 0.25'); }
          else d.text(x, p.s < size ? base - 1 : base, p.t, p.f, p.s);
          x += p.w;
        });
      } };
    }
    if (o.hint === 'first') a.trim().split(/\s+/).forEach(function (w, i) {
      if (i) parts.push({ t: ' ', f: 'R', s: size });
      parts.push({ t: w.charAt(0), f: 'R', s: size }); parts.push({ line: (multi ? 44 : 60) * k });
    });
    else if (o.hint === 'firstlen') parts.push({ t: F.hintOf(a, 'firstlen'), f: 'R', s: size });
    else parts.push({ line: (multi ? 104 : 74) * k });
    if (o.hint === 'anagram') parts.push({ t: ' ' + F.hintOf(a, 'anagram'), f: 'I', s: size });
    if (tail) parts.push(tail);
    var w = 0;
    parts.forEach(function (p) { p.w = p.line ? p.line : width(p.t, p.f, p.s); w += p.w; });
    return { w: w, root: eol, draw: function (x, base) {
      parts.forEach(function (p) {
        if (p.line) d.line(x + 1, base + 2, x + p.line - 2, base + 2, 0.7);
        else d.text(x, p.s < size ? base - 1 : base, p.t, p.f, p.s);
        x += p.w;
      });
    } };
  }

  function keyItem(d, sg, n, size) {
    var num = sg.first ? '(' + n + ') ' : '', nw = num ? width(num, 'R', size * 0.72) : 0, aw = width(sg.a, 'B', size);
    return { w: nw + aw, draw: function (x, base) {
      if (num) d.text(x, base - 1, num, 'R', size * 0.72);
      d.text(x + nw, base, sg.a, 'B', size, '0.12 0.42 0.18');
      d.line(x + nw, base + 2, x + nw + aw, base + 2, 0.6);
    } };
  }

  // шапка: Name · Class · Date по краям и в середине (по умолчанию выключена); значок уровня — в подвале
  function drawHead(d, o) {
    var hs = F.headParts(o), fs = 11, right = d.W - d.M;
    if (!hs.length) return;
    hs.forEach(function (t, i) {
      var w = width(t, 'R', fs), x = i === 0 ? d.M : i === hs.length - 1 ? right - w : (d.M + right - w) / 2;
      d.text(x, d.y + fs, t, 'R', fs);
    });
    d.y += 34;
  }

  // банк: слова рядами в рамке
  function drawBank(d, words, fs, exWord) {
    var pad = 10, inner = d.W - 2 * d.M - 2 * pad, rows = [[]], rw = 0, GAP = 22, rh = fs * 1.45;
    (exWord ? [exWord] : []).concat(words).forEach(function (w, i) {
      var ww = width(w, 'R', fs);
      if (rw + ww > inner && rows[rows.length - 1].length) { rows.push([]); rw = 0; }
      rows[rows.length - 1].push({ t: w, w: ww, ex: exWord && i === 0 }); rw += ww + GAP;
    });
    var h = rows.length * rh + 2 * pad - 4;
    d.need(h + 12);
    d.rect(d.M, d.y, d.W - 2 * d.M, h, 1);
    rows.forEach(function (r, i) {
      var x = d.M + pad;
      r.forEach(function (it) {
        var yb = d.y + pad + fs - 1 + i * rh;
        d.text(x, yb, it.t, 'R', fs, it.ex ? '0.4 0.4 0.4' : null);
        if (it.ex) d.line(x, yb - fs * 0.3, x + it.w, yb - fs * 0.3, 0.8);
        x += it.w + GAP;
      });
    });
    d.y += h + 16;
  }

  /* Лист (или три уровня) и ключ в PDF. model — абзацы с пропусками; o — те же опции, что у листа (стиль, шапка, банк, уровни).
     letter — бумага Letter (США), иначе A4. */
  function pdfBytes(model, o, letter) { return layout(model, o, letter).bytes(); }
  function layout(model, o, letter) {
    var st = F.styleOf(o);
    FAM = st.font === 'school' && !school ? 'sans' : st.font;  // школьный шрифт не загружен — без засечек, молча
    var S = st.pt, LEAD = st.lead, g = F.listGaps(model), sets = F.sheetSets(model, o), src = F.sourceLine(o.source);
    var d = new Doc(letter);
    var title = o.title && fits(o.title) ? o.title : 'Fill in the gaps', bfs = Math.max(11, S - 0.5);
    var anyMulti = g.some(function (x) { return x.multi; }), segs = F.segs(model, g);   // одна длина линии на лист
    // o.keyOnly — только ключ, своим файлом (автор 27.09: «ключ отдельно от листа»): листы ученика уходят без него
    if (o.keyOnly) sets = [];
    sets.forEach(function (so, si) {
      so.lineMulti = anyMulti;
      var shp = F.isShape(so.mark), word = so.mark && !shp ? so.mark : '';   // значок ○ □ △ — линиями, открытый уровень — словом
      d.foot = src || so.mark ? { src: fits(src) ? src : '', mark: shp ? so.mark : '', word: word, ww: word ? width(word, 'B', 10) : 0 } : null;
      // подпись миниатюры: значок или слово с листа; без значков — номер листа, как в ключе (Sheet 1, 2, 3)
      d.label = so.mark || (sets.length > 1 ? F.levelName(so) : 'sheet');
      d.lvl = sets.length > 1 ? si : -1;   // lvl — место листа по сложности (0 — легче), значок может быть любым
      if (si) d.newPage(); else { d.page.foot = d.foot; d.page.label = d.label; d.page.lvl = d.lvl; }
      var b = so.bank && so.bank !== 'off' ? F.bankOf(model, so) : null;
      var hasBank = b && (b.words.length || b.exWord);
      drawHead(d, so);
      d.flow(d.words(title, 'B', S + 5.5), S + 5.5, S + 11.5);
      if (st.count) { var ql = F.questionsLine(model, so); if (ql) d.flow(d.words(ql, 'B', bfs), bfs, bfs * 1.6); }
      d.y += 2;
      d.flow(d.words(F.instructionFor(so, b ? b.extra : 0), 'I', bfs), bfs, bfs * 1.45);
      d.y += 8;
      if (hasBank && o.bankPos !== 'bottom') drawBank(d, b.words, bfs, b.exWord);
      // экзаменный вид: колонка корней справа — по самому длинному корню листа
      var eolX = 0, textW = 0;
      if (so.root && so.eol) {
        var cw = 0;
        g.forEach(function (x) { var rt = F.rootOf(x.a, so); if (rt) cw = Math.max(cw, width(rt, 'B', S)); });
        if (cw) { textW = d.W - 2 * d.M - cw - 22; eolX = d.M + textW + 22; }
      }
      segs.forEach(function (ss) {                             // абзац: текст и куски ответов (составной ответ — несколько линий под одним номером)
        var items = [];
        ss.forEach(function (sg) {
          if (sg.g) items.push(gapItem(d, sg, F.gapNo(sg.n, so), so, S, st.lineK));
          else items = items.concat(d.words(sg.t, 'R', S));
        });
        d.flow(items, S, LEAD, null, textW || null, eolX || null);
        d.y += 6;
      });
      if (hasBank && o.bankPos === 'bottom') { d.y += 8; drawBank(d, b.words, bfs, b.exWord); }
    });
    var kf = F.keyForm(o);
    if (kf) {
      d.foot = null; d.label = 'key'; d.lvl = -1;
      if (sets.length) d.newPage(); else { d.page.foot = null; d.page.label = 'key'; d.page.lvl = -1; }
      d.flow(d.words('Answer key', 'B', 16), 16, 22);
      d.flow(d.words(title, 'I', 12), 12, 18);
      // расшифровки уровней в ключе нет (слово автора 26.09: «лишнее») — только ответы
      d.y += 6;
      if (kf === 'list') g.forEach(function (x, i) {
        if (o.example && i === 0) return;
        d.flow(d.words(F.gapNo(i, o) + '. ' + x.ak, 'R', S), S, Math.round(S * 1.5));
      });
      else {                                                   // весь текст с ответами на своих местах — сверять глазами
        // размер печати — и у ключа (автор 25.09: «настройка должна касаться и листа с ответами»); места для письма ключу не нужно
        var KS = S, KL = Math.round(KS * 1.75);
        segs.forEach(function (ss) {
          var items = [];
          ss.forEach(function (sg) {
            if (sg.g) items.push(keyItem(d, sg, F.gapNo(sg.n, o), KS));
            else items = items.concat(d.words(sg.t, 'R', KS));
          });
          d.flow(items, KS, KL);
          d.y += 5;
        });
      }
    }
    d.fam = FAM;
    return d;
  }

  /* Превью рисует настоящие страницы PDF на холсте: читает те же команды, что уходят в файл (текст, линии, рамки, значки).
     Поэтому в превью те же строки, переносы и страницы, что в PDF; A4 и Letter видны своей пропорцией (автор 24.09: «не вижу изменения
     формата листа»). Школьный шрифт — гарнитурой 'FIB School' (её ставит loadSchoolFont), каждый глиф на своё место по ширинам шрифта,
     жирный и курсив — теми же приёмами, что в PDF (обводка, наклон). */
  var UNWIN = {}; Object.keys(WIN).forEach(function (k) { UNWIN[WIN[k]] = String.fromCharCode(+k); });
  function drawPage(ctx, d, i, scale) {
    var H = d.H, ops = d.pageOps(i).join('\n'), st = [], fam = d.fam === 'serif' ? '"Times New Roman", Times, serif' :
      d.fam === 'school' ? '"FIB School", Helvetica, Arial, sans-serif' : 'Helvetica, Arial, sans-serif';
    var fill = '#000', font = 'R', size = 12, tx = 0, ty = 0, path = false, mode = 0, skew = 0;
    ctx.save(); ctx.scale(scale, scale);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, d.W, H);
    ctx.strokeStyle = '#000'; ctx.lineCap = 'butt';
    function col(v) { return 'rgb(' + v.map(function (x) { return Math.round(x * 255); }).join(',') + ')'; }
    function begin() { if (!path) { ctx.beginPath(); path = true; } }
    function glyphRun(gs) {                                    // школьный шрифт: глиф за глифом по ширинам шрифта — как в PDF
      var f = d.sf.font, k = size / f.unitsPerEm, x = 0;
      ctx.save(); ctx.translate(tx, H - ty); if (skew) ctx.transform(1, 0, -skew, 1, 0, 0);
      ctx.fillStyle = fill; ctx.font = size + 'px ' + fam;
      gs.forEach(function (g) {
        var ch = d.uni[g] != null ? chr(d.uni[g]) : '';
        if (ch && ch !== ' ') { ctx.fillText(ch, x, 0); if (mode === 2) ctx.strokeText(ch, x, 0); }
        x += f.advance(g) * k;
      });
      ctx.restore();
    }
    var j = 0, n = ops.length;
    while (j < n) {
      var c = ops.charAt(j);
      if (/\s/.test(c)) { j++; continue; }
      if (c === '(') {                                         // строка PDF: экранированные скобки и обратная черта
        var out = '', k = j + 1;
        while (k < n && ops.charAt(k) !== ')') {
          if (ops.charAt(k) === '\\') { k++; }
          var code = ops.charCodeAt(k); out += code >= 0x80 && code <= 0x9F && UNWIN[code] ? UNWIN[code] : ops.charAt(k); k++;
        }
        st.push(out); j = k + 1; continue;
      }
      if (c === '<') {                                         // строка школьным шрифтом: номера глифов, по 4 шестнадцатеричные цифры
        var he = ops.indexOf('>', j), hx = ops.slice(j + 1, he), gs = [];
        for (var q = 0; q + 4 <= hx.length; q += 4) gs.push(parseInt(hx.substr(q, 4), 16));
        st.push(gs); j = he + 1; continue;
      }
      var m = /^[^\s()]+/.exec(ops.slice(j, j + 40)), t = m[0]; j += t.length;
      if (/^-?[\d.]+$/.test(t)) { st.push(+t); continue; }
      if (t.charAt(0) === '/') { st.push(t); continue; }
      switch (t) {
        case 'G': ctx.strokeStyle = col([st.pop(), 0, 0].map(function (x, q, a) { return a[0]; })); break;
        case 'g': fill = col([st[st.length - 1], st[st.length - 1], st.pop()]); break;
        case 'rg': var b = st.pop(), gg = st.pop(), r = st.pop(); fill = col([r, gg, b]); break;
        case 'RG': var sb = st.pop(), sg = st.pop(), sr = st.pop(); ctx.strokeStyle = col([sr, sg, sb]); break;
        case 'w': ctx.lineWidth = st.pop(); break;
        case 'm': var my = st.pop(), mx = st.pop(); begin(); ctx.moveTo(mx, H - my); break;
        case 'l': var ly = st.pop(), lx = st.pop(); ctx.lineTo(lx, H - ly); break;
        case 'c': var y3 = st.pop(), x3 = st.pop(), y2 = st.pop(), x2 = st.pop(), y1 = st.pop(), x1 = st.pop();
          ctx.bezierCurveTo(x1, H - y1, x2, H - y2, x3, H - y3); break;
        case 'h': ctx.closePath(); break;
        case 're': var rh = st.pop(), rw = st.pop(), ry = st.pop(), rx = st.pop(); begin(); ctx.rect(rx, H - ry - rh, rw, rh); break;
        case 'S': ctx.stroke(); path = false; break;
        case 'BT': tx = 0; ty = 0; skew = 0; break;
        case 'Tr': mode = st.pop(); break;
        case 'Tm': ty = st.pop(); tx = st.pop(); st.pop(); skew = st.pop(); st.length = 0; break;
        case 'Tf': size = st.pop(); var nm = st.pop(); font = nm === '/F2' ? 'I' : nm === '/F3' ? 'B' : 'R'; break;
        case 'Td': ty = st.pop(); tx = st.pop(); break;
        case 'Tj': if (typeof st[st.length - 1] === 'object') { glyphRun(st.pop()); break; }
          ctx.fillStyle = fill; ctx.font = (font === 'I' ? 'italic ' : font === 'B' ? 'bold ' : '') + size + 'px ' + fam;
          ctx.fillText(String(st.pop()), tx, H - ty); break;
        case 'ET': break;
        default: st.length = 0;
      }
    }
    ctx.restore();
  }

  /* Школьный шрифт. registerSchoolFont(байты .ttf) — сразу, без сети: true, если это шрифт TrueType. loadSchoolFont(адрес) — скачать,
     зарегистрировать, сжать для PDF и поставить гарнитуру 'FIB School' для превью; обещание: true / false (нет файла — листы без засечек). */
  function register(buf) {
    if (buf && ArrayBuffer.isView(buf)) buf = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    var f = buf && F.ttf ? F.ttf.parse(buf) : null;
    if (!f) return false;
    school = { font: f, raw: new Uint8Array(buf), z: null };
    return true;
  }
  // сжать файл шрифта (FlateDecode): PDF на треть–половину меньше; CompressionStream есть в Chrome 80+ и Node 18+, нет — шрифт ляжет несжатым
  function pack(s) {
    if (typeof CompressionStream === 'undefined' || typeof Response === 'undefined' || typeof Blob === 'undefined') return Promise.resolve();
    return new Response(new Blob([s.raw]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()
      .then(function (z) { s.z = new Uint8Array(z); }, function () { /* несжатым */ });
  }
  function face(buf) {                                         // гарнитура для холста превью
    if (typeof FontFace === 'undefined' || typeof document === 'undefined' || !document.fonts) return Promise.resolve();
    var ff = new FontFace('FIB School', buf.slice(0));
    return ff.load().then(function () { document.fonts.add(ff); }, function () { /* превью возьмёт запасной шрифт */ });
  }
  function load(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(function (buf) {
        if (!register(buf)) return false;
        return Promise.all([pack(school), face(buf)]).then(function () { return true; });
      })
      .catch(function () { return false; });
  }
  F.registerSchoolFont = register;
  F.loadSchoolFont = load;
  F.hasSchoolFont = function () { return !!school; };        // пульт страницы: клавиша School доступна, только когда шрифт есть
  F.pdfLayout = layout;
  F.drawPdfPage = drawPage;
  F.pdfBytes = pdfBytes;
})(typeof window !== 'undefined' ? window : this);
