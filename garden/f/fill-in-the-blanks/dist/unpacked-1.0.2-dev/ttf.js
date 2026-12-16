/* Шрифт TrueType для листа: из файла .ttf читаем ровно то, что нужно писателю PDF (pdfout.js), — размер «em», высоту над и под
   строкой, номер глифа для знака и ширину глифа. Таблицы: head, hhea, hmtx, maxp, cmap (формат 4 и 12), OS/2, post, name.
   Шрифты с контурами CFF (.otf) и коллекции (.ttc) не берём: в PDF они встраиваются иначе. Библиотек нет — таблицы читаем сами. */
(function (root) {
  'use strict';
  var F = root.FIB;

  // имя шрифта для PDF (PostScript-имя, name ID 6): только печатные знаки ASCII без служебных для PDF
  function psName(v, o) {
    var cnt = v.getUint16(o + 2), so = o + v.getUint16(o + 4);
    for (var i = 0; i < cnt; i++) {
      var r = o + 6 + 12 * i, pid = v.getUint16(r), len = v.getUint16(r + 8), off = so + v.getUint16(r + 10), s = '', k;
      if (v.getUint16(r + 6) !== 6) continue;
      if (pid === 0 || pid === 3) for (k = 0; k + 1 < len; k += 2) s += String.fromCharCode(v.getUint16(off + k));
      else for (k = 0; k < len; k++) s += String.fromCharCode(v.getUint8(off + k));
      s = s.replace(/[^\x21-\x7E]|[\/\[\]()<>{}%#]/g, '');
      if (s) return s;
    }
    return '';
  }

  // таблица знаков → функция «код знака → номер глифа»: берём формат 12 (весь Юникод), иначе формат 4 (основная плоскость)
  function cmapOf(v, cm) {
    var best = 0, rank = 0, i;
    for (i = 0; i < v.getUint16(cm + 2); i++) {
      var p = v.getUint16(cm + 4 + 8 * i), e = v.getUint16(cm + 6 + 8 * i), so = cm + v.getUint32(cm + 8 + 8 * i), fm = v.getUint16(so);
      var rk = fm === 12 && (p === 0 || p === 3 && e === 10) ? 3 : fm === 4 && (p === 0 || p === 3 && e === 1) ? 2 : 0;
      if (rk > rank) { rank = rk; best = so; }
    }
    if (rank === 3) {
      var ng = v.getUint32(best + 12);
      return function (c) {                                    // группы идут по возрастанию — ищем делением пополам
        var lo = 0, hi = ng - 1;
        while (lo <= hi) {
          var mid = (lo + hi) >> 1, g = best + 16 + 12 * mid;
          if (c < v.getUint32(g)) hi = mid - 1;
          else if (c > v.getUint32(g + 4)) lo = mid + 1;
          else return v.getUint32(g + 8) + c - v.getUint32(g);
        }
        return 0;
      };
    }
    if (rank === 2) {
      var sc = v.getUint16(best + 6) >> 1, ends = best + 14, starts = ends + 2 * sc + 2, deltas = starts + 2 * sc, ros = deltas + 2 * sc;
      return function (c) {
        if (c > 0xFFFF) return 0;
        var lo = 0, hi = sc - 1;
        while (lo < hi) { var mid = (lo + hi) >> 1; if (v.getUint16(ends + 2 * mid) < c) lo = mid + 1; else hi = mid; }
        var s = v.getUint16(starts + 2 * lo);
        if (c < s || c > v.getUint16(ends + 2 * lo)) return 0;
        var d = v.getUint16(deltas + 2 * lo), ro = v.getUint16(ros + 2 * lo);
        if (!ro) return (c + d) & 0xFFFF;
        var g = v.getUint16(ros + 2 * lo + ro + 2 * (c - s));
        return g ? (g + d) & 0xFFFF : 0;
      };
    }
    return null;
  }

  function read(buf) {
    var v = new DataView(buf), T = {}, i, ver = v.getUint32(0);
    if (ver !== 0x00010000 && ver !== 0x74727565) return null;  // только TrueType; 'OTTO' (CFF) и 'ttcf' (коллекция) — мимо
    for (i = 0; i < v.getUint16(4); i++) {
      var r = 12 + 16 * i;
      T[String.fromCharCode(v.getUint8(r), v.getUint8(r + 1), v.getUint8(r + 2), v.getUint8(r + 3))] = { o: v.getUint32(r + 8), n: v.getUint32(r + 12) };
    }
    if (!T.head || !T.hhea || !T.hmtx || !T.maxp || !T.cmap || !T.glyf || !T.loca) return null;
    var head = T.head.o, hhea = T.hhea.o, hm = T.hmtx.o, look = cmapOf(v, T.cmap.o);
    if (!look) return null;
    var nG = v.getUint16(T.maxp.o + 4), nH = v.getUint16(hhea + 34) || 1;
    // высота над и под строкой: из hhea (так меряют браузеры на Mac); OS/2 — если шрифт велит брать «типографские» или hhea пустая
    var asc = v.getInt16(hhea + 4), desc = v.getInt16(hhea + 6), cap = 0, os = T['OS/2'];
    if (os && os.n >= 78) {
      if (v.getUint16(os.o + 62) & 128) { asc = v.getInt16(os.o + 68); desc = v.getInt16(os.o + 70); }
      if (!asc) { asc = v.getUint16(os.o + 74); desc = -v.getUint16(os.o + 76); }
      if (v.getUint16(os.o) >= 2 && os.n >= 90) cap = v.getInt16(os.o + 88);
    }
    var cache = {};
    return {
      unitsPerEm: v.getUint16(head + 18),
      ascent: asc, descent: desc, capHeight: cap || Math.round(asc * 0.7),
      bbox: [v.getInt16(head + 36), v.getInt16(head + 38), v.getInt16(head + 40), v.getInt16(head + 42)],
      italicAngle: T.post ? v.getInt32(T.post.o + 4) / 65536 : 0,
      numGlyphs: nG,
      name: T.name ? psName(v, T.name.o) : '',
      glyphId: function (c) {                                  // 0 — знака в шрифте нет
        var g = cache[c];
        if (g === undefined) { g = look(c); if (!(g < nG)) g = 0; cache[c] = g; }
        return g;
      },
      advance: function (g) { return v.getUint16(hm + 4 * (g < nH ? g : nH - 1)); }   // ширина глифа в единицах шрифта
    };
  }

  // разбор файла; не шрифт TrueType или файл битый — null
  F.ttf = { parse: function (buf) { try { return read(buf); } catch (e) { return null; } } };
})(typeof window !== 'undefined' ? window : this);
