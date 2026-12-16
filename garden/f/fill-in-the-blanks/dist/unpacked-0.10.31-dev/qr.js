/* QR-код для снимка с телефона: панель показывает код, телефон открывает страницу воркера и отправляет фото страницы.
   Свой маленький кодировщик вместо библиотеки: байтовый режим, уровень коррекции L, версии 1–5 (до 106 байт — адрес с кодом
   сессии влезает в версию 4). Алгоритм — по стандарту ISO/IEC 18004 в изложении Project Nayuki (reedSolomon, формат, маски). */
(function (root) {
  'use strict';
  var F = root.FIB;
  var V = { 1: [26, 7], 2: [44, 10], 3: [70, 15], 4: [100, 20], 5: [134, 26] };    // [кодовых слов всего, из них коррекции]
  var ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30] };

  function rsMul(x, y) {
    var z = 0;
    for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; }
    return z & 0xFF;
  }
  function rsDivisor(deg) {
    var r = [], i, j, rt = 1;
    for (i = 0; i < deg - 1; i++) r.push(0);
    r.push(1);
    for (i = 0; i < deg; i++) {
      for (j = 0; j < r.length; j++) { r[j] = rsMul(r[j], rt); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
      rt = rsMul(rt, 0x02);
    }
    return r;
  }
  function rsRemainder(data, div) {
    var r = div.map(function () { return 0; });
    data.forEach(function (b) {
      var f = b ^ r.shift();
      r.push(0);
      div.forEach(function (c, i) { r[i] ^= rsMul(c, f); });
    });
    return r;
  }

  function encode(text) {
    var bytes = Array.prototype.slice.call(new TextEncoder().encode(text)), ver = 0, v;
    for (v = 1; v <= 5; v++) if (12 + bytes.length * 8 <= (V[v][0] - V[v][1]) * 8) { ver = v; break; }
    if (!ver) return null;
    var bits = [], cap = (V[ver][0] - V[ver][1]) * 8;
    var put = function (val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, 8);
    bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, cap - bits.length));
    while (bits.length % 8) bits.push(0);
    for (var pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
    var data = [];
    for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var k = 0; k < 8; k++) b = (b << 1) | bits[i + k]; data.push(b); }
    return { ver: ver, cw: data.concat(rsRemainder(data, rsDivisor(V[ver][1]))) };
  }

  // матрица модулей: true — тёмный
  function matrix(text) {
    var e = encode(text);
    if (!e) return null;
    var size = e.ver * 4 + 17, M = [], FN = [], x, y, i, dx, dy;
    for (y = 0; y < size; y++) { M.push([]); FN.push([]); for (x = 0; x < size; x++) { M[y].push(false); FN[y].push(false); } }
    var setF = function (x, y, d) { M[y][x] = d; FN[y][x] = true; };
    for (i = 0; i < size; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }            // линии синхронизации
    [[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (c) {                                   // три квадрата-искателя
      for (dy = -4; dy <= 4; dy++) for (dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = c[0] + dx, yy = c[1] + dy;
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) setF(xx, yy, d !== 2 && d !== 4);
      }
    });
    var al = ALIGN[e.ver], n = al.length, a, b;                                                  // выравнивающий квадрат
    for (a = 0; a < n; a++) for (b = 0; b < n; b++) {
      if ((a === 0 && b === 0) || (a === 0 && b === n - 1) || (a === n - 1 && b === 0)) continue;
      for (dy = -2; dy <= 2; dy++) for (dx = -2; dx <= 2; dx++) setF(al[a] + dx, al[b] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    function drawFormat(mask) {
      var data = (1 << 3) | mask, rem = data, k;                                                 // уровень L = 01
      for (k = 0; k < 10; k++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      var bits = ((data << 10) | rem) ^ 0x5412, g = function (k) { return ((bits >>> k) & 1) !== 0; };
      for (k = 0; k <= 5; k++) setF(8, k, g(k));
      setF(8, 7, g(6)); setF(8, 8, g(7)); setF(7, 8, g(8));
      for (k = 9; k < 15; k++) setF(14 - k, 8, g(k));
      for (k = 0; k < 8; k++) setF(size - 1 - k, 8, g(k));
      for (k = 8; k < 15; k++) setF(8, size - 15 + k, g(k));
      setF(8, size - 8, true);
    }
    drawFormat(0);
    var bit = 0, total = e.cw.length * 8, right, vert, j;                                        // данные змейкой снизу справа
    for (right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
        x = right - j;
        y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
        if (!FN[y][x] && bit < total) { M[y][x] = ((e.cw[bit >>> 3] >>> (7 - (bit & 7))) & 1) === 1; bit++; }
      }
    }
    function applyMask(m) {
      for (y = 0; y < size; y++) for (x = 0; x < size; x++) {
        if (FN[y][x]) continue;
        var inv = m === 0 ? (x + y) % 2 === 0 : m === 1 ? y % 2 === 0 : m === 2 ? x % 3 === 0 : m === 3 ? (x + y) % 3 === 0 :
          m === 4 ? (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0 : m === 5 ? x * y % 2 + x * y % 3 === 0 :
          m === 6 ? (x * y % 2 + x * y % 3) % 2 === 0 : ((x + y) % 2 + x * y % 3) % 2 === 0;
        if (inv) M[y][x] = !M[y][x];
      }
    }
    function penalty() {                                                                          // правила 1, 2 и 4 стандарта
      var r = 0, run, prev, dark = 0;
      for (y = 0; y < size; y++) { run = 0; prev = null; for (x = 0; x < size; x++) { if (M[y][x] === prev) { run++; if (run === 5) r += 3; else if (run > 5) r++; } else { prev = M[y][x]; run = 1; } } }
      for (x = 0; x < size; x++) { run = 0; prev = null; for (y = 0; y < size; y++) { if (M[y][x] === prev) { run++; if (run === 5) r += 3; else if (run > 5) r++; } else { prev = M[y][x]; run = 1; } } }
      for (y = 0; y < size - 1; y++) for (x = 0; x < size - 1; x++) { var c = M[y][x]; if (c === M[y][x + 1] && c === M[y + 1][x] && c === M[y + 1][x + 1]) r += 3; }
      for (y = 0; y < size; y++) for (x = 0; x < size; x++) if (M[y][x]) dark++;
      return r + (Math.ceil(Math.abs(dark * 20 - size * size * 10) / (size * size)) - 1) * 10;
    }
    var best = 0, bestScore = Infinity, m, sc;
    for (m = 0; m < 8; m++) {
      applyMask(m); drawFormat(m); sc = penalty();
      if (sc < bestScore) { bestScore = sc; best = m; }
      applyMask(m);
    }
    applyMask(best); drawFormat(best);
    return M;
  }

  function qrCanvas(text, px) {
    var M = matrix(text);
    if (!M) return null;
    var n = M.length, q = 4, s = px || 5, c = document.createElement('canvas');
    c.width = c.height = (n + 2 * q) * s;
    var g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (M[y][x]) g.fillRect((x + q) * s, (y + q) * s, s, s);
    return c;
  }

  F.qrMatrix = matrix;
  F.qrCanvas = qrCanvas;
})(typeof window !== 'undefined' ? window : this);
