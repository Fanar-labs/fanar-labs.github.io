  /* ══ v81 (13.12): by the author's word on v80 — dizajn/2026-12-13-bingo-v80-prohod-avtora.md.
     His words: «сделаем так, чтобы можно было удалить те рамки, которые я создал»; «ввел “19th century vintage Europe”… our pictures have nothing
     for… хотя мы обсуждали такую возможность. Экспрессионизм in blue — тоже нет». Path A of dizajn/2026-12-13-bingo-v79-prohod-avtora.md,
     «Предложения Claude» 1: the frame itself changes — its shape and colors are drawn by code.
     1. Your own frames can be removed: × on the tile, «Frame removed · Undo»; the built-in frame chosen before comes back.
     2. Ten frame styles drawn by code as vector paths (V81F): the screen draws them on canvas, the PDF as vector, the styles page as SVG.
     3. A description becomes a frame: our dictionary (English and Russian) first, ✨ only when it finds nothing; never a refusal.
     4. The frame joins the shelf with its name on the tile: «Lace · rose». ══ */

  /* V81F:begin — the frame styles; no page globals here, the styles page (dizajn/2026-12-13-bingo-v81-ramki.html) takes this block as it is */
  const V81F = (() => {
    const TAU = Math.PI * 2, PI = Math.PI;
    const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
    const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
    const f2 = v => String(Math.round(v * 100) / 100);
    const ins = (R, d) => [R[0] + d, R[1] + d, R[2] - 2 * d, R[3] - 2 * d];

    /* ── the pen: a path as an SVG string of M L C Z only, absolute — the same string for canvas, SVG and PDF ── */
    function pen() {
      let d = '', cx = 0, cy = 0, sx = 0, sy = 0;
      const P = {
        M(x, y) { d += 'M' + f2(x) + ' ' + f2(y); cx = sx = x; cy = sy = y; return P; },
        L(x, y) { d += 'L' + f2(x) + ' ' + f2(y); cx = x; cy = y; return P; },
        C(a, b, c, e, x, y) { d += 'C' + [a, b, c, e, x, y].map(f2).join(' '); cx = x; cy = y; return P; },
        Q(qx, qy, x, y) { return P.C(cx + (qx - cx) * 2 / 3, cy + (qy - cy) * 2 / 3, x + (qx - x) * 2 / 3, y + (qy - y) * 2 / 3, x, y); },
        Z() { d += 'Z'; cx = sx; cy = sy; return P; },
        raw(s) { d += s; return P; },
        arc(x, y, r, a0, a1, line) {   /* a circle's arc as cubics, a quarter at most each */
          const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / (PI / 2) - 1e-9)), h = (a1 - a0) / n, k = 4 / 3 * Math.tan(h / 4);
          const sx0 = x + Math.cos(a0) * r, sy0 = y + Math.sin(a0) * r; if (line) P.L(sx0, sy0); else P.M(sx0, sy0);
          for (let i = 0; i < n; i++) { const a = a0 + i * h, b = a + h, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
            P.C(x + r * (ca - k * sa), y + r * (sa + k * ca), x + r * (cb + k * sb), y + r * (sb - k * cb), x + r * cb, y + r * sb); }
          return P; },
        circle(x, y, r) { P.arc(x, y, r, 0, TAU); return P.Z(); },
        poly(pts, close = true) { pts.forEach((p, i) => i ? P.L(p[0], p[1]) : P.M(p[0], p[1])); return close ? P.Z() : P; },
        smooth(pts, close = true) {   /* a curve through the points (Catmull–Rom) */
          const n = pts.length; if (n < 2) return P; const g = i => close ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
          P.M(pts[0][0], pts[0][1]);
          for (let i = 0; i < (close ? n : n - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
            P.C(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); }
          return close ? P.Z() : P; },
        rect(R, r = 0, ccw = false) {   /* a rectangle, rounded corners; ccw — the other way round, to cut a hole */
          const [x, y, w, h] = R; r = Math.max(0, Math.min(r, w / 2, h / 2)); const k = r * .4477;
          if (!ccw) { P.M(x + r, y); P.L(x + w - r, y); if (r) P.C(x + w - k, y, x + w, y + k, x + w, y + r); P.L(x + w, y + h - r); if (r) P.C(x + w, y + h - k, x + w - k, y + h, x + w - r, y + h);
            P.L(x + r, y + h); if (r) P.C(x + k, y + h, x, y + h - k, x, y + h - r); P.L(x, y + r); if (r) P.C(x, y + k, x + k, y, x + r, y); }
          else { P.M(x + r, y); if (r) P.C(x + k, y, x, y + k, x, y + r); P.L(x, y + h - r); if (r) P.C(x, y + h - k, x + k, y + h, x + r, y + h); P.L(x + w - r, y + h);
            if (r) P.C(x + w - k, y + h, x + w, y + h - k, x + w, y + h - r); P.L(x + w, y + r); if (r) P.C(x + w, y + k, x + w - k, y, x + w - r, y); }
          return P.Z(); },
        get d() { return d; }
      };
      return P;
    }
    const mk = items => (P, f, s, w, cap, join) => { if (P.d) items.push({d: P.d, f: f || null, s: s || null, w: w || 0, cap: cap || 'round', join: join || 'round'}); };

    /* ── any SVG path (our pictures use arcs and relative steps) → M L C Z, absolute ── */
    function arcTo(out, x1, y1, rx, ry, phi, fa, fs, x2, y2) {
      if (x1 === x2 && y1 === y2) return; rx = Math.abs(rx); ry = Math.abs(ry); if (!rx || !ry) { out.push(['L', x2, y2]); return; }
      const r = phi * PI / 180, co = Math.cos(r), si = Math.sin(r), dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, xp = co * dx + si * dy, yp = -si * dx + co * dy;
      let l = xp * xp / (rx * rx) + yp * yp / (ry * ry); if (l > 1) { l = Math.sqrt(l); rx *= l; ry *= l; }
      const nu = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp, de = rx * rx * yp * yp + ry * ry * xp * xp; let k = Math.sqrt(Math.max(0, nu / de)); if (fa === fs) k = -k;
      const cxp = k * rx * yp / ry, cyp = -k * ry * xp / rx, cx = co * cxp - si * cyp + (x1 + x2) / 2, cy = si * cxp + co * cyp + (y1 + y2) / 2;
      const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
      const t1 = ang(1, 0, (xp - cxp) / rx, (yp - cyp) / ry); let dt = ang((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
      if (!fs && dt > 0) dt -= TAU; else if (fs && dt < 0) dt += TAU;
      const n = Math.max(1, Math.ceil(Math.abs(dt) / (PI / 2) - 1e-9)), h = dt / n, kk = 4 / 3 * Math.tan(h / 4), p = (X, Y) => [cx + co * rx * X - si * ry * Y, cy + si * rx * X + co * ry * Y];
      for (let i = 0; i < n; i++) { const a = t1 + i * h, b = a + h, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), P1 = p(ca - kk * sa, sa + kk * ca), P2 = p(cb + kk * sb, sb - kk * cb), P3 = p(cb, sb);
        out.push(['C', P1[0], P1[1], P2[0], P2[1], P3[0], P3[1]]); }
    }
    function parse(d) {
      const s = String(d || ''), out = [], NUM = /[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/y;
      let p = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, px = null, py = 0, qx = null, qy = 0;
      const sp = () => { while (p < s.length && /[\s,]/.test(s[p])) p++; };
      const num = () => { sp(); NUM.lastIndex = p; const m = NUM.exec(s); if (!m) throw 0; p = NUM.lastIndex; return +m[0]; };
      const flag = () => { sp(); const c = s[p++]; if (c !== '0' && c !== '1') throw 0; return c === '1'; };
      try { for (;;) { sp(); if (p >= s.length) break;
        if (/[a-zA-Z]/.test(s[p])) cmd = s[p++]; else if (!cmd || cmd === 'z' || cmd === 'Z') break;
        const rel = cmd >= 'a', c = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
        if (c === 'M') { x = ox + num(); y = oy + num(); sx = x; sy = y; out.push(['M', x, y]); cmd = rel ? 'l' : 'L'; px = qx = null; }
        else if (c === 'L') { x = ox + num(); y = oy + num(); out.push(['L', x, y]); px = qx = null; }
        else if (c === 'H') { x = ox + num(); out.push(['L', x, y]); px = qx = null; }
        else if (c === 'V') { y = oy + num(); out.push(['L', x, y]); px = qx = null; }
        else if (c === 'C' || c === 'S') { let a, b; if (c === 'C') { a = ox + num(); b = oy + num(); } else { a = px === null ? x : 2 * x - px; b = px === null ? y : 2 * y - py; }
          const e = ox + num(), f = oy + num(), nx = ox + num(), ny = oy + num(); out.push(['C', a, b, e, f, nx, ny]); x = nx; y = ny; px = e; py = f; qx = null; }
        else if (c === 'Q' || c === 'T') { let a, b; if (c === 'Q') { a = ox + num(); b = oy + num(); } else { a = qx === null ? x : 2 * x - qx; b = qx === null ? y : 2 * y - qy; }
          const nx = ox + num(), ny = oy + num(); out.push(['C', x + 2 / 3 * (a - x), y + 2 / 3 * (b - y), nx + 2 / 3 * (a - nx), ny + 2 / 3 * (b - ny), nx, ny]); x = nx; y = ny; qx = a; qy = b; px = null; }
        else if (c === 'A') { const rx = num(), ry = num(), rot = num(), la = flag(), sw = flag(), nx = ox + num(), ny = oy + num(); arcTo(out, x, y, rx, ry, rot, la, sw, nx, ny); x = nx; y = ny; px = qx = null; }
        else if (c === 'Z') { out.push(['Z']); x = sx; y = sy; px = qx = null; }
        else break;
      } } catch (e) {}
      return out;
    }
    const xform = (segs, k, tx, ty) => segs.map(g => g[0] === 'Z' ? 'Z' : g[0] + g.slice(1).map((v, i) => f2(i % 2 ? v * k + ty : v * k + tx)).join(' ')).join('');

    /* ── places round the card ── */
    const along = (R, step, fn) => { const [X, Y, W, H] = R, nx = Math.max(2, Math.round(W / step)), ny = Math.max(2, Math.round(H / step)); let i = 0;
      for (let k = 0; k < nx; k++) fn(X + W * k / nx, Y, 0, i++, !k);
      for (let k = 0; k < ny; k++) fn(X + W, Y + H * k / ny, PI / 2, i++, !k);
      for (let k = 0; k < nx; k++) fn(X + W - W * k / nx, Y + H, PI, i++, !k);
      for (let k = 0; k < ny; k++) fn(X, Y + H - H * k / ny, -PI / 2, i++, !k); };
    /* a point of side k (0 top, 1 right, 2 bottom, 3 left), t along it clockwise, d in from the edge */
    const side = (W, H, k, t, d) => k === 0 ? [t, d] : k === 1 ? [W - d, t] : k === 2 ? [W - t, H - d] : [d, H - t];
    const sideL = (W, H, k) => k % 2 ? H : W;
    /* the line round a rounded rectangle: its length and, for a place s on it, the point and the normal pointing in */
    function perim(R, r) {
      const [x, y, w, h] = R; r = Math.max(0, Math.min(r, w / 2, h / 2)); const a = w - 2 * r, b = h - 2 * r, q = PI * r / 2, L = 2 * a + 2 * b + 4 * q;
      const arc = (cx, cy, t) => { const c = Math.cos(t), s = Math.sin(t); return [cx + c * r, cy + s * r, -c, -s]; };
      const at = s => { s = ((s % L) + L) % L;
        if (s < a) return [x + r + s, y, 0, 1]; s -= a;
        if (s < q) return arc(x + w - r, y + r, -PI / 2 + s / r); s -= q;
        if (s < b) return [x + w, y + r + s, -1, 0]; s -= b;
        if (s < q) return arc(x + w - r, y + h - r, s / r); s -= q;
        if (s < a) return [x + w - r - s, y + h, 0, -1]; s -= a;
        if (s < q) return arc(x + r, y + h - r, PI / 2 + s / r); s -= q;
        if (s < b) return [x, y + h - r - s, 1, 0]; s -= b;
        return arc(x + r, y + r, PI + s / r); };
      return {L, at};
    }
    /* loose places in the band, d·b from the edge between lo and hi, not closer than gap to each other */
    const strew = (W, H, b, gap, rnd, fn, lo, hi) => { const got = [], N = Math.round((W + H) * 2 / gap * 9);
      for (let t = 0; t < N; t++) { const px = rnd() * W, py = rnd() * H, dd = Math.min(px, py, W - px, H - py); if (dd < lo * b || dd > hi * b) continue;
        if (got.some(g => (g[0] - px) ** 2 + (g[1] - py) ** 2 < gap * gap)) continue; got.push([px, py]); fn(px, py, got.length - 1, dd); } };
    /* the part of a line inside Ro and outside Ri (thin lines of a pattern, kept in the band) */
    function clipT(x1, y1, x2, y2, R) { const dx = x2 - x1, dy = y2 - y1, p = [-dx, dx, -dy, dy], q = [x1 - R[0], R[0] + R[2] - x1, y1 - R[1], R[1] + R[3] - y1]; let t0 = 0, t1 = 1;
      for (let i = 0; i < 4; i++) { if (p[i] === 0) { if (q[i] < 0) return null; } else { const t = q[i] / p[i]; if (p[i] < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; } } }
      return [t0, t1]; }
    function ringSeg(P, x1, y1, x2, y2, Ro, Ri) { const o = clipT(x1, y1, x2, y2, Ro); if (!o) return; const i = clipT(x1, y1, x2, y2, Ri), pt = t => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
      (!i || i[1] <= o[0] || i[0] >= o[1] ? [o] : [[o[0], i[0]], [i[1], o[1]]]).forEach(([a, b]) => { if (b - a > 1e-4) { const A = pt(a), B = pt(b); P.M(A[0], A[1]); P.L(B[0], B[1]); } }); }
    const star = (P, x, y, r, q, rot) => { const pts = []; for (let i = 0; i < 10; i++) { const a = rot - PI / 2 + i * PI / 5, k = i % 2 ? r * q : r; pts.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); } P.poly(pts, true); };
    const spark = (P, x, y, r) => { const k = r * .14; P.M(x, y - r); P.Q(x + k, y - k, x + r, y); P.Q(x + k, y + k, x, y + r); P.Q(x - k, y + k, x - r, y); P.Q(x - k, y - k, x, y - r); P.Z(); };
    const notch = (P, R, c) => { const [X, Y, W, H] = R, k = c * .5523; P.M(X + c, Y); P.L(X + W - c, Y); P.C(X + W - c, Y + k, X + W - k, Y + c, X + W, Y + c); P.L(X + W, Y + H - c);
      P.C(X + W - k, Y + H - c, X + W - c, Y + H - k, X + W - c, Y + H); P.L(X + c, Y + H); P.C(X + c, Y + H - k, X + k, Y + H - c, X, Y + H - c); P.L(X, Y + c); P.C(X + k, Y + c, X + c, Y + k, X + c, Y); return P.Z(); };
    const spiral = (cx, cy, r0, a0, dir, turn, n) => { const pts = []; for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + dir * u * turn, r = r0 * (1 - .72 * u); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return pts; };

    /* ── the colors: a palette of the description · one color of the row · black for a copier ── */
    const PAL = {
      blue: {s: 'blue', n: 'blue tones', a: '#2a5fb0', b: '#6f9fe0', c: '#e5eefa', d: '#173b78', e: '#a8c5ee', list: ['#173b78', '#2a5fb0', '#5a8fd8', '#8fb5ea', '#3f74c4']},
      warm: {s: 'warm', n: 'warm colors', a: '#d4502f', b: '#f19a35', c: '#fdeedd', d: '#9c2f1a', e: '#f6c25a', list: ['#c8402b', '#e8742a', '#f2a93b', '#d9a521', '#b8321f']},
      pastel: {s: 'pastel', n: 'pastel colors', a: '#8f7fd2', b: '#ef93b3', c: '#fbf0f5', d: '#5d5490', e: '#a6d9c4', list: ['#f2a0bb', '#9fc8f0', '#a9dcbc', '#f6cf86', '#c2acee']},
      sepia: {s: 'sepia', n: 'sepia', a: '#8a5a2b', b: '#bf8f5e', c: '#f7ecd8', d: '#5a3a1f', e: '#d9bf96', list: ['#5a3a1f', '#8a5a2b', '#a8763f', '#c49563', '#74471f']},
      earth: {s: 'earth', n: 'earth colors', a: '#6b7c36', b: '#b46a35', c: '#f2ecdc', d: '#4a3a25', e: '#c9a23f', list: ['#6b7c36', '#b46a35', '#c9a23f', '#7d5a3c', '#56704a']},
      rainbow: {s: 'rainbow', n: 'rainbow colors', a: '#3b7dd8', b: '#e8811a', c: '#fff8e8', d: '#5b3fa0', e: '#f2c230', list: ['#d9483b', '#f08c2a', '#eab623', '#3fa873', '#3b7dd8', '#8a5cc8']},
      mono: {s: 'mono', n: 'black and grey', a: '#2b2b2b', b: '#777777', c: '#f0f0f0', d: '#111111', e: '#b3b3b3', list: ['#111111', '#555555', '#888888', '#333333', '#666666']},
      gold: {s: 'gold', n: 'gold and black', a: '#b8862b', b: '#1e1e1e', c: '#fbf4e2', d: '#6e4f14', e: '#dfc070', list: ['#b8862b', '#1e1e1e', '#d2a548', '#6e4f14', '#9a7020']}
    };
    const ONE = {navy: '#1f3a6b', red: '#c8352b', burgundy: '#7c1f2e', green: '#2f8a4e', teal: '#148f94', purple: '#7a4cc0', pink: '#d9548c', rose: '#b84a72', orange: '#e0721a', yellow: '#e2ad12', brown: '#7a4e2a', silver: '#6f7780'};
    const BW = {key: 'bw', k: true, a: '#111111', b: '#5c5c5c', c: '#ffffff', d: '#111111', e: '#8c8c8c', list: ['#111111', '#5c5c5c', '#111111', '#5c5c5c', '#111111']};
    const hexOf = k => PAL[k] ? PAL[k].a : ONE[k] || (/^#[0-9a-f]{6}$/i.test(k) ? k : '');
    const single = (h, key) => ({key, one: true, a: h, b: mix(h, '#ffffff', .4), c: mix(h, '#ffffff', .88), d: mix(h, '#000000', .32), e: mix(h, '#ffffff', .6), list: [mix(h, '#000000', .3), h, mix(h, '#ffffff', .3), h, mix(h, '#ffffff', .5)]});
    const pair = (h1, h2, key) => ({key, a: h1, b: h2, c: mix(h1, '#ffffff', .88), d: mix(h1, '#000000', .35), e: mix(h2, '#ffffff', .45), list: [h1, h2, mix(h1, '#ffffff', .3), mix(h2, '#000000', .2), h1]});
    function palOf(pa) {
      if (PAL[pa]) return Object.assign({key: pa}, PAL[pa]); if (ONE[pa]) return single(ONE[pa], pa);
      const two = String(pa || '').split('+'); if (two.length === 2 && hexOf(two[0]) && hexOf(two[1])) return pair(hexOf(two[0]), hexOf(two[1]), pa);
      return Object.assign({key: 'blue'}, PAL.blue);
    }
    /* mode: '' — the frame's own colors; 'black'; or the hex of one color of the row */
    const colors = (pa, mode) => mode === 'black' ? BW : mode && mode[0] === '#' ? single(mode, mode) : palOf(pa);
    const palName = pa => PAL[pa] ? PAL[pa].n : ONE[pa] ? pa : String(pa || '').includes('+') ? String(pa).split('+').join(' and ') : 'blue tones';
    const palShort = pa => PAL[pa] ? PAL[pa].s : ONE[pa] ? pa : String(pa || '').includes('+') ? String(pa).split('+').join(' + ') : 'blue';

    /* ── the styles: each draws the band only — the middle stays white for the grid — and gives back the room inside ── */
    const ST = {};
    ST.lace = (W, H, b, C) => {   /* a scalloped edge with a hole in each scallop, a fine mesh, a row of eyelets, picots inside */
      const it = [], put = mk(it), R = [0, 0, W, H], r = b * .25, Rs = ins(R, r), Sh = ins(R, b * .96), pts = [];
      along(Rs, r * 1.7, (x, y) => pts.push([x, y]));
      const sc = pen(); pts.forEach(([x, y]) => sc.circle(x, y, r)); put(sc, C.c, C.a, b * .05);
      const bd = pen(); bd.rect(Rs, 0); bd.rect(Sh, b * .12, true); put(bd, C.c);
      const ms = pen(), Mo = ins(R, r * 1.15), Mi = ins(R, b * .9), g = b * .19;
      for (let t = -H; t < W + H; t += g) { ringSeg(ms, t, 0, t - H, H, Mo, Mi); ringSeg(ms, t, 0, t + H, H, Mo, Mi); }
      put(ms, null, C.e, b * .02, 'butt');
      const ey = pen(), dt = pen(); along(ins(R, b * .6), b * .42, (x, y, a, i) => { if (i % 2) dt.circle(x, y, b * .045); else ey.circle(x, y, b * .12); });
      put(ey, '#ffffff', C.a, b * .035); put(dt, C.a);
      const hl = pen(); pts.forEach(([x, y]) => hl.circle(x, y, r * .34)); put(hl, '#ffffff', C.a, b * .028);
      put(pen().rect(Sh, b * .12), null, C.a, b * .05);
      const pc = pen(); along(Sh, b * .3, (x, y) => pc.circle(x, y, b * .05)); put(pc, C.a);
      return {items: it, inner: ins(R, b * 1.4)};
    };
    ST.vintage = (W, H, b, C) => {   /* 19th century: a thick and a thin rule, a running scroll, corner blocks with a rosette, notched corners inside */
      const it = [], put = mk(it), R = [0, 0, W, H], Sh = ins(R, b);
      const gd = pen(); gd.rect(ins(R, b * .1), 0); gd.rect(Sh, 0, true); put(gd, C.c);
      put(pen().rect(ins(R, b * .1), 0), null, C.d, b * .11, 'butt', 'miter');
      put(pen().rect(ins(R, b * .27), 0), null, C.d, b * .03, 'butt', 'miter');
      put(notch(pen(), ins(R, b * .86), b * .3), null, C.d, b * .03);
      const sw = pen(), cu = pen(), dots = pen(), y0 = b * .565, A = b * .13, cb = b * .9;
      for (let k = 0; k < 4; k++) { const L = sideL(W, H, k), n = Math.max(2, Math.round((L - 2 * cb) / (b * .9))), u = (L - 2 * cb) / n, pts = [];
        for (let i = 0; i <= n * 8; i++) { const t = cb + u * i / 8; pts.push(side(W, H, k, t, y0 - A * Math.cos(TAU * i / 8))); }
        sw.smooth(pts, false);
        for (let i = 0; i < n; i++) { const tc = cb + u * i, th = tc + u / 2, rr = A * .95;
          if (i) cu.smooth(spiral(tc, y0 - A + rr, rr, -PI / 2, 1, PI * 1.55, 10).map(([t, d]) => side(W, H, k, t, d)), false);
          cu.smooth(spiral(th, y0 + A - rr, rr, PI / 2, -1, PI * 1.55, 10).map(([t, d]) => side(W, H, k, t, d)), false);
          const [dx, dy] = side(W, H, k, tc + u * .25, y0 + A * .55); dots.circle(dx, dy, b * .035); } }
      put(sw, null, C.a, b * .045); put(cu, null, C.a, b * .04); put(dots, C.d);
      const bl = pen(), ro = pen(), md = pen(), s0 = b * .27, s1 = b * .59;
      [[s0, s0], [W - s0 - s1, s0], [W - s0 - s1, H - s0 - s1], [s0, H - s0 - s1]].forEach(([x, y]) => { bl.rect([x, y, s1, s1], 0); const cx = x + s1 / 2, cy = y + s1 / 2, o = s1 * .19;
        [[o, 0], [-o, 0], [0, o], [0, -o]].forEach(([p, q]) => ro.circle(cx + p, cy + q, s1 * .17)); md.circle(cx, cy, s1 * .1); });
      put(bl, C.a, C.d, b * .03, 'butt', 'miter'); put(ro, C.c); put(md, C.d);
      put(notch(pen(), Sh, b * .34), null, C.d, b * .07);
      return {items: it, inner: ins(R, b * 1.42)};
    };
    ST.brush = (W, H, b, C, rnd) => {   /* expressionism: thick strokes of a loaded brush, tapered, overlapping at the corners, dry streaks */
      const it = [], put = mk(it);
      for (let k = 0; k < 4; k++) { const L = sideL(W, H, k);
        [[.38, .27, .012, .988], [.64, .19, .06 + rnd() * .12, .55 + rnd() * .2], [.46, .15, .5 + rnd() * .1, .975], [.22, .11, .2 + rnd() * .15, .5 + rnd() * .15]].forEach(([dp, hw, s0, s1], j) => {
          const col = C.list[(k * 2 + j) % C.list.length], t0 = L * s0, t1 = L * s1, N = Math.max(10, Math.round((t1 - t0) / (b * .42))), ph = rnd() * 6, up = [], dn = [], mid = [];
          for (let i = 0; i <= N; i++) { const u = i / N, t = t0 + (t1 - t0) * u, d = b * dp + Math.sin(u * 7 + ph) * b * .045 + (rnd() - .5) * b * .025;
            const wa = Math.max(.1, Math.min(1, Math.pow(u / .06, .5), Math.pow((1 - u) / .25, .7))), w = b * hw * wa * (1 + (rnd() - .5) * .3);
            up.push(side(W, H, k, t, Math.max(b * .03, d - w))); dn.push(side(W, H, k, t, Math.min(b * .97, d + w))); mid.push([t, d, w]); }
          const P = pen(); P.smooth(up.concat(dn.reverse()), true); put(P, col);
          const sk = pen(); [-.42, .32].forEach(o => { const a0 = Math.floor(N * (.12 + rnd() * .2)), a1 = Math.ceil(N * (.55 + rnd() * .35)), pts = [];
            for (let i = a0; i <= a1; i++) { const [t, d, w] = mid[i]; pts.push(side(W, H, k, t, d + o * w)); } if (pts.length > 1) sk.smooth(pts, false); });
          put(sk, null, C.k ? '#ffffff' : mix(col, '#ffffff', .42), b * .028); }); }
      const ln = pen(), Sh = ins([0, 0, W, H], b), pm = perim(Sh, b * .1), n = Math.max(12, Math.round(pm.L / (b * 1.1))), lp = [];
      for (let i = 0; i < n; i++) { const [x, y, nx, ny] = pm.at(pm.L * i / n), o = (rnd() - .5) * b * .05; lp.push([x + nx * o, y + ny * o]); }
      ln.smooth(lp, true); put(ln, null, C.d, b * .035);
      return {items: it, inner: ins([0, 0, W, H], b * 1.4)};
    };
    ST.splash = (W, H, b, C, rnd) => {   /* ink splashes: blots with lobes and drops, in the colors of the palette, a fine spray */
      const it = [], put = mk(it), dep = (x, y) => Math.min(x, y, W - x, H - y), ok = (x, y, r) => { const d = dep(x, y); return d - r > b * .03 && d + r < b * .95; };
      const blots = C.list.map(() => pen());
      strew(W, H, b, b * .62, rnd, (px, py, i, dd) => {
        const room = Math.min(dd - b * .04, b * .94 - dd), r = Math.min(room * .64, b * (.15 + rnd() * .17)), P = blots[i % blots.length]; if (r < b * .06) return;
        const n = 10 + Math.floor(rnd() * 5), pts = [];
        for (let j = 0; j < n; j++) { const a = (j + rnd() * .4) / n * TAU; let rr = r * (.72 + rnd() * .3); if (rnd() < .3) rr = r * (1.3 + rnd() * .35);
          let x = px + Math.cos(a) * rr, y = py + Math.sin(a) * rr; if (!ok(x, y, 0)) { rr = r * .8; x = px + Math.cos(a) * rr; y = py + Math.sin(a) * rr; } pts.push([x, y]); }
        P.smooth(pts, true);
        for (let q = 0; q < 4; q++) { const a = rnd() * TAU, ds = r * (1.4 + rnd() * .7), rad = r * (.1 + rnd() * .13), x = px + Math.cos(a) * ds, y = py + Math.sin(a) * ds; if (ok(x, y, rad)) P.circle(x, y, rad); }
      }, .3, .7);
      const spray = C.list.map(() => pen());
      strew(W, H, b, b * .2, rnd, (x, y, i) => { const rad = b * (.02 + rnd() * .03); if (rnd() < .45 && ok(x, y, rad)) spray[i % spray.length].circle(x, y, rad); }, .08, .9);
      blots.forEach((P, i) => put(P, C.list[i])); spray.forEach((P, i) => put(P, C.list[i]));
      put(pen().rect(ins([0, 0, W, H], b), b * .1), null, C.d, b * .03);
      return {items: it, inner: ins([0, 0, W, H], b * 1.42)};
    };
    ST.sketch = (W, H, b, C, rnd) => {   /* hand-drawn: a wobbly double line that runs past the corners, pencil hatching, a doodle in each corner */
      const it = [], put = mk(it), R = [0, 0, W, H];
      const hand = (P, a, e, j) => { const dx = e[0] - a[0], dy = e[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, o = b * .13;
        const A = [a[0] - ux * o * (.3 + rnd()), a[1] - uy * o * (.3 + rnd())], E = [e[0] + ux * o * (.3 + rnd()), e[1] + uy * o * (.3 + rnd())], n = Math.max(3, Math.round(L / (b * 2))), bow = (rnd() - .5) * b * .14, pts = [];
        for (let i = 0; i <= n; i++) { const s = i / n, off = Math.sin(s * PI) * bow + (i && i < n ? (rnd() - .5) * b * j : 0); pts.push([A[0] + (E[0] - A[0]) * s + nx * off, A[1] + (E[1] - A[1]) * s + ny * off]); }
        P.smooth(pts, false); };
      const box = (P, Q, j) => { const [x, y, w, h] = Q; hand(P, [x, y], [x + w, y], j); hand(P, [x + w, y], [x + w, y + h], j); hand(P, [x + w, y + h], [x, y + h], j); hand(P, [x, y + h], [x, y], j); };
      const o1 = pen(); box(o1, ins(R, b * .2), .06); put(o1, null, C.d, b * .05);
      const o2 = pen(); box(o2, ins(R, b * .24), .05); put(o2, null, C.d, b * .022);
      const ht = pen();
      for (let k = 0; k < 4; k++) { const L = sideL(W, H, k); for (let t = b * .95; t < L - b * 1.25; t += b * .2) { const a = side(W, H, k, t + (rnd() - .5) * b * .06, b * .36), e = side(W, H, k, t + b * .3 + (rnd() - .5) * b * .06, b * .7); ht.M(a[0], a[1]); ht.L(e[0], e[1]); } }
      put(ht, null, C.b, b * .028);
      const i1 = pen(); box(i1, ins(R, b * .84), .05); put(i1, null, C.d, b * .045);
      const sp = pen(); [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([p, q], i) => { const cx = p ? W - b * .52 : b * .52, cy = q ? H - b * .52 : b * .52; sp.smooth(spiral(cx, cy, b * .25, i * 1.3, 1, PI * 4.2, 26).reverse(), false); });
      put(sp, null, C.a, b * .035);
      return {items: it, inner: ins(R, b * 1.32)};
    };
    ST.waves = (W, H, b, C) => {   /* the sea: three layers of waves from the edge in, foam on the crests */
      const it = [], put = mk(it), R = [0, 0, W, H];
      const loop = (base, amp, per0, ph) => { const pm = perim(ins(R, base), Math.max(b * .2, b * .75 - base)), n = Math.max(4, Math.round(pm.L / per0)), per = pm.L / n, m = n * 8, pts = [];
        for (let i = 0; i < m; i++) { const s = pm.L * i / m, [x, y, nx, ny] = pm.at(s), o = amp * Math.sin(TAU * s / per + ph); pts.push([x + nx * o, y + ny * o]); } return {pts, per, pm}; };
      let top = null;
      [[.8, .1, 1.0, 0, C.e], [.55, .13, 1.15, 1.2, C.b], [.3, .12, 1.3, 2.3, C.a]].forEach(([base, amp, per, ph, col]) => {
        const w = loop(b * base, b * amp, b * per, ph), P = pen(); P.rect(R, b * .3); P.smooth(w.pts.slice().reverse(), true); put(P, col); top = [w, amp, ph]; });
      const [w, amp, ph] = top, fo = pen();
      for (let s0 = (PI / 2 - ph) / TAU * w.per; s0 < w.pm.L; s0 += w.per) { if (s0 < 0) continue; const [x, y, nx, ny] = w.pm.at(s0), o = b * (amp - .1); fo.circle(x + nx * o, y + ny * o, b * .05); }
      put(fo, '#ffffff');
      put(pen().rect(ins(R, b), b * .3), null, C.d, b * .035);
      return {items: it, inner: ins(R, b * 1.42)};
    };
    ST.deco = (W, H, b, C) => {   /* art deco: stepped corners, triple rules, sunburst fans, small diamonds */
      const it = [], put = mk(it), R = [0, 0, W, H];
      const stepped = (Q, s) => { const [x, y, w, h] = Q, P = pen(), pts = [];
        [[x + w, y, 1, 0, 0, 1], [x + w, y + h, 0, 1, -1, 0], [x, y + h, -1, 0, 0, -1], [x, y, 0, -1, 1, 0]].forEach(([cx, cy, ux, uy, vx, vy]) =>
          [[-3, 0], [-3, 1], [-2, 1], [-2, 2], [-1, 2], [-1, 3], [0, 3]].forEach(([p, q]) => pts.push([cx + ux * p * s + vx * q * s, cy + uy * p * s + vy * q * s])));
        return P.poly(pts, true); };
      put(stepped(ins(R, b * .1), b * .14), null, C.b, b * .08, 'butt', 'miter');
      put(stepped(ins(R, b * .26), b * .12), null, C.a, b * .035, 'butt', 'miter');
      put(pen().rect(ins(R, b * .9), 0), null, C.a, b * .03, 'butt', 'miter');
      const fans = pen(), rays = pen(), hubs = pen(), rim = pen(), dia = pen(), D = b * .9, OUT = [-PI / 2, 0, PI / 2, PI];
      const fan = (cx, cy, r, a0, a1, nr) => { fans.M(cx, cy); fans.arc(cx, cy, r, a0, a1, true); fans.Z(); rim.arc(cx, cy, r, a0, a1);
        for (let j = 1; j < nr; j++) { const a = a0 + (a1 - a0) * j / nr; rays.M(cx + Math.cos(a) * r * .34, cy + Math.sin(a) * r * .34); rays.L(cx + Math.cos(a) * r * .93, cy + Math.sin(a) * r * .93); }
        hubs.M(cx, cy); hubs.arc(cx, cy, r * .3, a0, a1, true); hubs.Z(); };
      for (let k = 0; k < 4; k++) { const L = sideL(W, H, k), n = Math.max(1, Math.round((L - 2 * b) / (b * 3.3)));
        for (let i = 0; i < n; i++) { const t = b + (L - 2 * b) * (i + .5) / n, [cx, cy] = side(W, H, k, t, D); fan(cx, cy, b * .5, OUT[k] - PI / 2, OUT[k] + PI / 2, 8); }
        for (let i = 1; i < n; i++) { const [cx, cy] = side(W, H, k, b + (L - 2 * b) * i / n, b * .6), r = b * .1; dia.poly([[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]], true); } }
      [[D, D, -3 * PI / 4], [W - D, D, -PI / 4], [W - D, H - D, PI / 4], [D, H - D, 3 * PI / 4]].forEach(([cx, cy, o]) => fan(cx, cy, b * .58, o - PI / 4, o + PI / 4, 4));
      put(fans, C.a); put(rays, null, '#ffffff', b * .03, 'butt'); put(hubs, C.b); put(rim, null, C.b, b * .03); put(dia, C.b);
      put(pen().rect(ins(R, b), 0), null, C.b, b * .05, 'butt', 'miter');
      return {items: it, inner: ins(R, b * 1.42)};
    };
    ST.geo = (W, H, b, C) => {   /* geometric: a band of triangles in turn, square corners with a diamond, a chain of diamonds and dots */
      const it = [], put = mk(it), R = [0, 0, W, H], o = b * .06, ii = b * .52;
      const bg = pen(); bg.rect(ins(R, o), 0); bg.rect(ins(R, ii), 0, true); put(bg, C.c);
      const tri = C.list.map(() => pen());
      for (let k = 0; k < 4; k++) { const L = sideL(W, H, k), n = Math.max(2, Math.round((L - 2 * ii) / (b * .44))), u = (L - 2 * ii) / n;
        for (let i = 0; i < n; i++) { const t = ii + i * u; tri[(i + k) % tri.length].poly([side(W, H, k, t, o), side(W, H, k, t + u, o), side(W, H, k, t + u / 2, ii)], true); } }
      tri.forEach((P, i) => put(P, C.list[i]));
      const cq = pen(), cd = pen(), s = ii - o;
      [[o, o], [W - ii, o], [W - ii, H - ii], [o, H - ii]].forEach(([x, y]) => { cq.rect([x, y, s, s], 0); const cx = x + s / 2, cy = y + s / 2, r = s * .32; cd.poly([[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]], true); });
      put(cq, C.d); put(cd, C.k ? '#ffffff' : C.c);
      put(pen().rect(ins(R, o), 0).rect(ins(R, ii), 0), null, C.d, b * .035, 'butt', 'miter');
      const dm = pen(), dd = pen();
      for (let k = 0; k < 4; k++) { const L = sideL(W, H, k), a = b * .78, e = L - b * .78, n = Math.max(2, Math.round((e - a) / (b * .4)));
        for (let i = 0; i <= n; i++) { if (k % 2 && (i === 0 || i === n)) continue; const [cx, cy] = side(W, H, k, a + (e - a) * i / n, b * .76), r = b * .12;
          if (i % 2) dd.circle(cx, cy, b * .045); else dm.poly([[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]], true); } }
      put(dm, C.a); put(dd, C.d);
      put(pen().rect(ins(R, b), 0), null, C.d, b * .05, 'butt', 'miter');
      return {items: it, inner: ins(R, b * 1.42)};
    };
    ST.leaves = (W, H, b, C) => {   /* a vine round the card: a winding stem, leaves on both sides, curls, berries in the corners */
      const it = [], put = mk(it), R = [0, 0, W, H], pm = perim(ins(R, b * .5), b * .45), n = Math.max(6, Math.round(pm.L / (b * 1.5))), per = pm.L / n, amp = b * .1;
      const pt = s => { const [x, y, nx, ny] = pm.at(s), o = amp * Math.sin(TAU * s / per); return [x + nx * o, y + ny * o, nx, ny]; };
      const stem = pen(), sp = []; for (let i = 0; i < n * 10; i++) { const p = pt(pm.L * i / (n * 10)); sp.push([p[0], p[1]]); } stem.smooth(sp, true);
      const lv = [pen(), pen(), pen()], rib = pen(), tw = pen();
      for (let i = 0; i < 2 * n; i++) { const [x, y, nx, ny] = pt((i + .5) * per / 2), sd = i % 2 ? -1 : 1, tx = ny, ty = -nx, ang = .85, Ll = b * .38, ww = b * .2;
        const dx = tx * Math.cos(ang) + nx * sd * Math.sin(ang), dy = ty * Math.cos(ang) + ny * sd * Math.sin(ang), mx = x + dx * Ll / 2, my = y + dy * Ll / 2, P = lv[i % 3];
        P.M(x, y); P.Q(mx - dy * ww, my + dx * ww, x + dx * Ll, y + dy * Ll); P.Q(mx + dy * ww, my - dx * ww, x, y); P.Z(); rib.M(x, y); rib.L(x + dx * Ll * .78, y + dy * Ll * .78); }
      for (let j = 0; j < n; j++) { const [x, y, nx, ny] = pt(j * per), sd = j % 2 ? 1 : -1, r0 = b * .14, cx = x + nx * sd * r0, cy = y + ny * sd * r0;
        tw.smooth(spiral(cx, cy, r0, Math.atan2(-ny * sd, -nx * sd), j % 2 ? 1 : -1, PI * 1.7, 12), false); }
      put(stem, null, C.d, b * .055); put(tw, null, C.d, b * .025);
      put(lv[0], C.a, C.d, b * .025); put(lv[1], C.k ? '#ffffff' : C.e, C.d, b * .025); put(lv[2], C.b, C.d, b * .025); put(rib, null, C.d, b * .02);
      const be = pen(); [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([p, q]) => { const X = p ? W : 0, Y = q ? H : 0, sx = p ? -1 : 1, sy = q ? -1 : 1;
        [[.2, .3], [.3, .2], [.33, .33]].forEach(([u, v]) => be.circle(X + sx * b * u, Y + sy * b * v, b * .065)); });
      put(be, C.b, C.d, b * .02);
      put(pen().rect(ins(R, b), b * .25), null, C.d, b * .03);
      return {items: it, inner: ins(R, b * 1.42)};
    };
    ST.stars = (W, H, b, C, rnd) => {   /* stars and confetti: stars of many sizes, sparkles, dots, curly streamers */
      const it = [], put = mk(it), bins = C.list.map(() => pen()), lines = C.list.map(() => pen());
      strew(W, H, b, b * .46, rnd, (px, py, i, dd) => {
        const room = Math.min(dd - b * .04, b * .95 - dd), j = i % bins.length, P = bins[j], kind = i % 6, rot = rnd() * TAU;
        if (kind === 0 || kind === 2 || kind === 4) star(P, px, py, Math.min(room, b * (.16 + rnd() * .16)), .45, rot);
        else if (kind === 1) spark(P, px, py, Math.min(room, b * .2));
        else if (kind === 3 || room < b * .2) P.circle(px, py, Math.min(room, b * (.05 + rnd() * .04)));
        else { const l = b * .17, ux = Math.cos(rot), uy = Math.sin(rot), nx = -uy, ny = ux; lines[j].M(px - ux * l, py - uy * l);
          lines[j].C(px - ux * l * .3 + nx * l * .8, py - uy * l * .3 + ny * l * .8, px + ux * l * .3 - nx * l * .8, py + uy * l * .3 - ny * l * .8, px + ux * l, py + uy * l); }
      }, .14, .86);
      bins.forEach((P, i) => put(P, C.list[i])); lines.forEach((P, i) => put(P, null, C.list[i], b * .05));
      put(pen().rect(ins([0, 0, W, H], b), b * .2), null, C.d, b * .03);
      return {items: it, inner: ins([0, 0, W, H], b * 1.42)};
    };
    const STY = {
      lace: {n: 'lace', s: 'Lace', pa: 'rose', hd: 'serif', sq: 'round'},
      vintage: {n: 'vintage ornament', s: 'Vintage', pa: 'sepia', hd: 'serif', sq: 'square'},
      brush: {n: 'brush strokes', s: 'Brush', pa: 'blue', hd: 'hand', sq: 'round'},
      splash: {n: 'ink splashes', s: 'Splashes', pa: 'rainbow', hd: 'hand', sq: 'round'},
      sketch: {n: 'hand-drawn', s: 'Hand-drawn', pa: 'mono', hd: 'hand', sq: 'round'},
      waves: {n: 'waves', s: 'Waves', pa: 'blue', hd: 'ball', sq: 'round'},
      deco: {n: 'art deco', s: 'Art deco', pa: 'gold', hd: 'caps', sq: 'square'},
      geo: {n: 'geometric', s: 'Geometric', pa: 'warm', hd: 'tile', sq: 'square'},
      leaves: {n: 'leaves and vines', s: 'Leaves', pa: 'earth', hd: 'ball', sq: 'round'},
      stars: {n: 'stars and confetti', s: 'Stars', pa: 'rainbow', hd: 'ball', sq: 'round'}
    };

    /* our pictures in the corners, on a white disc, over the style; ic — the paths of each picture (24 × 24) */
    function corners(items, W, H, b, C, ic) {
      if (!ic || !ic.length) return; const put = mk(items), disc = pen(), pic = pen(), s = b * .6, r = b * .43, c = b * .52;
      [[c, c], [W - c, c], [W - c, H - c], [c, H - c]].forEach(([x, y], i) => { disc.circle(x, y, r); ic[i % ic.length].forEach(d => pic.raw(xform(parse(d), s / 24, x - s / 2, y - s / 2))); });
      put(disc, '#ffffff', C.a, b * .05); put(pic, null, C.d, 1.9 * s / 24);
    }
    const CACHE = new Map();
    function build(st, W, H, b, C, ic) {   /* the frame of a card W × H, band b, in local units: {items, inner} */
      const key = [st, W.toFixed(1), H.toFixed(1), b.toFixed(2), C.key || '', ic && ic.length ? hash(ic.map(p => p.join('')).join('|')) : ''].join('|');
      let g = CACHE.get(key); if (g) return g;
      g = (ST[st] || ST.sketch)(W, H, b, C, rng(hash(st) ^ 81)); corners(g.items, W, H, b, C, ic);
      if (CACHE.size > 160) CACHE.clear(); CACHE.set(key, g); return g;
    }
    /* ── the three pens out: canvas, SVG, PDF (jsPDF) ── */
    function toCanvas(x, g, tx, ty) {
      if (!g.p2) g.p2 = g.items.map(it => new Path2D(it.d));
      x.save(); x.translate(tx, ty);
      g.items.forEach((it, i) => { const p = g.p2[i]; if (it.f) { x.fillStyle = it.f; x.fill(p); } if (it.s && it.w > 0) { x.strokeStyle = it.s; x.lineWidth = it.w; x.lineCap = it.cap; x.lineJoin = it.join; x.setLineDash([]); x.stroke(p); } });
      x.restore();
    }
    const toSvg = (g, tx = 0, ty = 0) => '<g transform="translate(' + f2(tx) + ' ' + f2(ty) + ')">' + g.items.map(it => '<path d="' + it.d + '" fill="' + (it.f || 'none') + '"' +
      (it.s && it.w > 0 ? ' stroke="' + it.s + '" stroke-width="' + f2(it.w) + '" stroke-linecap="' + it.cap + '" stroke-linejoin="' + it.join + '"' : '') + '/>').join('') + '</g>';
    function toPdf(doc, g, tx, ty) {   /* vector: the colors first, then the path, then fill or stroke */
      doc.saveGraphicsState();
      try { g.items.forEach(it => { const sg = parse(it.d), st = it.s && it.w > 0; if (!sg.length || (!it.f && !st)) return;
        if (it.f) doc.setFillColor(it.f); if (st) { doc.setDrawColor(it.s); doc.setLineWidth(it.w); doc.setLineCap(it.cap); doc.setLineJoin(it.join); }
        sg.forEach(s => { if (s[0] === 'M') doc.moveTo(s[1] + tx, s[2] + ty); else if (s[0] === 'L') doc.lineTo(s[1] + tx, s[2] + ty); else if (s[0] === 'C') doc.curveTo(s[1] + tx, s[2] + ty, s[3] + tx, s[4] + ty, s[5] + tx, s[6] + ty); else doc.close(); });
        if (it.f && st) doc.fillStroke(); else if (it.f) doc.fill(); else doc.stroke(); }); }
      finally { doc.restoreGraphicsState(); }
    }

    /* ── a description → a style, colors, pictures. Our words first; the rest is for ✨ ── */
    const SW = {
      lace: ['lace', 'lacy', 'doily', 'doilies', 'crochet', 'filigree', 'frill', 'frilly', 'ruffle', 'knit', 'knitted', 'embroidery', 'embroidered', 'кружев', 'ажур', 'вязан', 'салфет', 'вышив'],
      vintage: ['vintage', 'victorian', 'antique', 'old-fashioned', 'baroque', 'rococo', 'ornament', 'ornamental', 'ornate', 'classic', 'classical', 'retro', 'regency', 'edwardian', 'heritage', 'certificate', 'diploma', 'scroll', 'scrolls', 'flourish', 'gothic', 'medieval', 'renaissance', 'royal', 'винтаж', 'старин', 'антиквар', 'барокко', 'рококо', 'орнамент', 'виньет', 'классич', 'ретро', 'викториан', 'готич', 'средневек', 'королев', 'царск', 'грамот', 'диплом'],
      brush: ['expressionism', 'expressionist', 'expressionistic', 'brush', 'brushstroke', 'brushstrokes', 'brushy', 'stroke', 'paint', 'painted', 'painting', 'painterly', 'oil', 'impressionism', 'impressionist', 'gogh', 'munch', 'matisse', 'fauvism', 'watercolor', 'watercolour', 'gouache', 'acrylic', 'экспрессион', 'импрессион', 'кист', 'мазк', 'мазок', 'мазки', 'краск', 'живопис', 'акварел', 'гуаш', 'масло', 'маслом', 'ван гог'],
      splash: ['splash', 'splashes', 'splashy', 'splatter', 'spatter', 'ink', 'inky', 'blot', 'blots', 'blotch', 'drip', 'drips', 'pollock', 'graffiti', 'spray', 'messy', 'abstract', 'всплеск', 'брызг', 'клякс', 'чернил', 'капл', 'пятн', 'абстракц', 'абстрактн', 'граффити', 'разбрызг'],
      sketch: ['hand-drawn', 'hand drawn', 'handdrawn', 'sketch', 'sketchy', 'sketched', 'doodle', 'doodles', 'pencil', 'crayon', 'chalk', 'drawn', 'scribble', 'handmade', 'drawing', 'от руки', 'набросок', 'наброс', 'скетч', 'карандаш', 'мелок', 'мелки', 'мелом', 'рисован', 'нарисован', 'каракул', 'дудл'],
      waves: ['wave', 'wavy', 'water', 'surf', 'river', 'lake', 'tide', 'волн', 'вод', 'река', 'реки', 'озер', 'прибой'],
      deco: ['deco', 'art-deco', 'artdeco', 'gatsby', '1920s', '1930s', '20s', '30s', 'jazz', 'roaring', 'twenties', 'деко', 'гэтсби', 'гетсби', 'джаз'],
      geo: ['geometric', 'geometry', 'geometrical', 'modern', 'zigzag', 'triangle', 'bauhaus', 'mosaic', 'aztec', 'tribal', 'pattern', 'diamond', 'pyramid', 'cubism', 'cubist', 'mondrian', 'egyptian', 'геометр', 'зигзаг', 'треугол', 'современ', 'модерн', 'мозаик', 'узор', 'ромб', 'кубизм', 'египет', 'пирамид'],
      leaves: ['leaves', 'leaf', 'leafy', 'vine', 'ivy', 'plant', 'botanical', 'jungle', 'forest', 'woods', 'tree', 'nature', 'fern', 'лист', 'лоз', 'плющ', 'растен', 'ботан', 'джунгл', 'лес', 'лесн', 'дерев', 'природ', 'папорот'],
      stars: ['star', 'starry', 'confetti', 'sparkle', 'sparkly', 'glitter', 'fireworks', 'magic', 'magical', 'celebration', 'festive', 'festival', 'звезд', 'конфетти', 'салют', 'фейерверк', 'волшеб', 'блест', 'праздн']
    };
    /* themes: a style, colors and our pictures for words teachers type */
    const TH = [
      {w: ['space', 'galaxy', 'cosmos', 'cosmic', 'planets', 'astronaut', 'космос', 'космич', 'галакт', 'планет'], st: 'stars', pa: 'navy', ic: ['rocket', 'planet', 'moon']},
      {w: ['sea', 'ocean', 'nautical', 'marine', 'underwater', 'pirate', 'море', 'морск', 'океан', 'пират'], st: 'waves', pa: 'blue', ic: ['fish', 'anchor', 'sailboat']},
      {w: ['beach', 'summer', 'пляж', 'лето', 'летн'], st: 'waves', pa: 'warm', ic: ['sun', 'umbrella']},
      {w: ['autumn', 'fall', 'harvest', 'осен', 'урожай'], st: 'leaves', pa: 'warm', ic: ['acorn', 'mushroom']},
      {w: ['garden', 'spring', 'flowers', 'flower', 'floral', 'blossom', 'сад', 'весн', 'цветы', 'цветок', 'цветоч', 'цветов'], st: 'leaves', pa: 'pastel', ic: ['flower', 'butterfly']},
      {w: ['party', 'birthday', 'вечерин', 'день рождения'], st: 'stars', pa: 'rainbow', ic: ['balloon', 'gift', 'cake']},
      {w: ['christmas', 'xmas', 'new year', 'рождеств', 'новый год', 'новогод'], st: 'stars', pa: 'red+green', ic: ['christmas-tree', 'gift', 'snowflake']},
      {w: ['winter', 'snow', 'snowy', 'зим', 'снег', 'снеж'], st: 'lace', pa: 'blue', ic: ['snowflake', 'snowman']},
      {w: ['halloween', 'spooky', 'хэллоуин', 'хеллоуин'], st: 'splash', pa: 'orange+purple', ic: ['ghost', 'bat']},
      {w: ['school', 'classroom', 'школ', 'класс'], st: 'sketch', pa: 'rainbow', ic: ['pencil', 'book', 'ruler']},
      {w: ['music', 'музык'], st: 'stars', pa: 'purple', ic: ['music', 'headphones']},
      {w: ['dinosaur', 'dinosaurs', 'dino', 'динозавр'], st: 'leaves', pa: 'earth', ic: ['bone', 'egg']}
    ];
    const CW = {
      navy: ['navy', 'dark blue', 'midnight', 'темно-син', 'темно син'],
      blue: ['blue', 'bluish', 'azure', 'cobalt', 'sapphire', 'ultramarine', 'indigo', 'cool', 'cold', 'icy', 'син', 'голуб', 'лазур', 'кобальт', 'индиго', 'сапфир', 'холодн'],
      burgundy: ['burgundy', 'maroon', 'wine', 'бордо', 'бордов'],
      red: ['red', 'scarlet', 'crimson', 'ruby', 'красн', 'алый', 'алая', 'алое', 'алых', 'малинов'],
      gold: ['gold', 'golden', 'gilded', 'gilt', 'brass', 'золот', 'позолот'],
      green: ['green', 'emerald', 'jade', 'зелен', 'изумруд'],
      teal: ['teal', 'turquoise', 'aqua', 'cyan', 'бирюз', 'аквамарин'],
      purple: ['purple', 'violet', 'lilac', 'lavender', 'plum', 'mauve', 'фиолет', 'сирен', 'лилов', 'лаванд'],
      pink: ['pink', 'rose', 'rosy', 'magenta', 'fuchsia', 'розов', 'фукси'],
      orange: ['orange', 'tangerine', 'amber', 'оранж', 'рыж', 'янтар'],
      yellow: ['yellow', 'lemon', 'желт', 'лимон'],
      brown: ['brown', 'chocolate', 'coffee', 'коричн', 'шоколад'],
      mono: ['black', 'white', 'grey', 'gray', 'silver', 'monochrome', 'mono', 'black-and-white', 'charcoal', 'graphite', 'черн', 'черно-бел', 'бел', 'серый', 'серая', 'серое', 'серых', 'серым', 'серой', 'монохром', 'графит', 'серебр'],
      warm: ['warm', 'fiery', 'fire', 'sunset', 'тепл', 'огнен', 'закат'],
      pastel: ['pastel', 'pastels', 'soft', 'gentle', 'baby', 'пастел', 'нежн'],
      sepia: ['sepia', 'parchment', 'aged', 'faded', 'old', 'сепи', 'пергамент', 'состарен'],
      earth: ['earth', 'earthy', 'natural', 'terracotta', 'ochre', 'olive', 'rustic', 'land', 'земл', 'терракот', 'охр', 'оливк'],
      rainbow: ['rainbow', 'colorful', 'colourful', 'multicolor', 'multicolored', 'multicoloured', 'bright', 'vivid', 'радуг', 'радужн', 'разноцвет', 'ярк', 'пестр', 'цветн']
    };
    /* names of characters and brands: we draw none of them */
    const CHARS = ['mickey mouse', 'minnie mouse', 'mickey', 'minnie', 'disney', 'pixar', 'marvel', 'pokemon', 'pikachu', 'mario', 'luigi', 'sonic', 'minecraft', 'roblox', 'fortnite', 'spiderman', 'spider-man', 'spider man', 'batman', 'superman', 'frozen', 'elsa', 'olaf', 'barbie', 'hello kitty', 'peppa pig', 'peppa', 'paw patrol', 'bluey', 'harry potter', 'hogwarts', 'star wars', 'lego', 'snoopy', 'garfield', 'shrek', 'simpsons', 'spongebob', 'sponge bob', 'winnie the pooh', 'winnie-the-pooh', 'pooh', 'cocomelon', 'elmo', 'sesame street', 'toy story', 'moana', 'cinderella', 'avengers', 'hulk', 'iron man', 'ironman', 'captain america', 'transformers', 'scooby doo', 'scooby', 'tom and jerry', 'bugs bunny', 'looney tunes', 'smurfs', 'minions', 'minion', 'kung fu panda', 'pink panther', 'stitch', 'микки маус', 'минни маус', 'микки', 'минни', 'дисней', 'пикачу', 'покемон', 'марио', 'человек-паук', 'человек паук', 'бэтмен', 'бетмен', 'супермен', 'холодное сердце', 'эльза', 'барби', 'свинка пеппа', 'пеппа', 'щенячий патруль', 'гарри поттер', 'звездные войны', 'лего', 'шрек', 'симпсоны', 'губка боб', 'винни-пух', 'винни пух', 'маша и медведь', 'смешарики', 'фиксики', 'лунтик', 'чебурашка', 'миньоны'];
    const STOP = new Set('a an the and or in with of for on at to as by like style styled frame frames border borders card cards bingo color colors colour colours tone tones shade shades theme themed look feel vibe kind type some very more less light dark deep pale my our please make want would i me it its from into over under that this these those just only also too but not no yes и в во с со на по для из от к ко а но или как будто будь стиль стиле стилем рамка рамку рамки рамке рамкой каемка кайма тона тонах тонами цвет цвета цвете цветах цветами оттенки оттенках мне хочу хочется очень сделай сделать пусть чтобы был была было были светлый светлых светлая темный темных темная этот эта это такой такая под над про'.split(' '));
    const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[‐-―]/g, '-').replace(/[^a-z0-9а-я\- ]+/g, ' ').replace(/\s+/g, ' ').trim();
    const cyr = w => /[а-я]/.test(w);
    const hit = (tok, w) => cyr(w) ? (w.length <= 4 && !/-/.test(w) ? tok.startsWith(w) && tok.length <= w.length + (w.length <= 3 ? 3 : 4) : tok.startsWith(w))
      : tok === w || tok === w + 's' || tok === w + 'es' || (w.length >= 6 && tok.startsWith(w));
    function lev(a, b) { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; }
    /* one pass over a text: votes for the styles, the colors in order, themes, characters, the words left */
    function scan(text) {
      const toks = norm(text).split(' ').filter(Boolean), used = toks.map(() => 0), votes = {}, cols = [], ths = [], chars = [];
      const seq = (list, fn) => list.slice().sort((a, b) => b.split(' ').length - a.split(' ').length).forEach(w => { const ws = w.split(' ');
        for (let i = 0; i + ws.length <= toks.length; i++) if (ws.every((x, j) => !used[i + j] && hit(toks[i + j], x))) { for (let j = 0; j < ws.length; j++) used[i + j] = 1; fn(w, i); } });
      seq(CHARS, w => { if (!chars.includes(w)) chars.push(w); });
      toks.forEach((t, i) => {   /* a century: 19th century, 1890s, XIX век — vintage; the 1920s — deco */
        if (used[i]) return; const nx = toks[i + 1] || '';
        if (/^(1[5-9])(th|st|nd|rd)?(-century)?$/.test(t) && (/-century$/.test(t) || /^(century|centuries|cent|c)$/.test(nx)) || /^(xv|xvi|xvii|xviii|xix|1[5-9])(-?(го|й))?$/.test(t) && /^(век|века|веке|в|столет)/.test(nx)) {
          used[i] = 1; if (!/-century$/.test(t)) used[i + 1] = 1; votes.vintage = (votes.vintage || 0) + 2; }
        else if (/^1[5-8]\d0s$/.test(t)) { used[i] = 1; votes.vintage = (votes.vintage || 0) + 2; } });
      Object.keys(SW).forEach(st => seq(SW[st], () => { votes[st] = (votes[st] || 0) + 1; }));
      TH.forEach((th, k) => seq(th.w, () => { if (!ths.includes(k)) ths.push(k); }));
      const cl = []; Object.keys(CW).forEach(c => CW[c].forEach(w => cl.push([w, c])));
      cl.sort((a, b) => b[0].length - a[0].length).forEach(([w, c]) => { const ws = w.split(' ');
        for (let i = 0; i + ws.length <= toks.length; i++) if (ws.every((x, j) => !used[i + j] && hit(toks[i + j], x) && !(x === 'черн' && /^чернил/.test(toks[i + j])))) { for (let j = 0; j < ws.length; j++) used[i + j] = 1; cols.push([i, c]); } });
      const left = toks.filter((t, i) => !used[i] && !STOP.has(t) && t.length > 1 && !/^\d+$/.test(t));
      return {toks, votes, cols: cols.sort((a, b) => a[0] - b[0]).map(x => x[1]).filter((c, i, a) => a.indexOf(c) === i), ths, chars, left};
    }
    const top = votes => Object.keys(votes).sort((a, b) => votes[b] - votes[a])[0] || '';
    const MOOD = ['warm', 'pastel', 'sepia', 'earth', 'rainbow'];   /* palettes of a mood; the rest are colors and pair up: «red and gold» */
    const palFrom = cols => { if (!cols.length) return ''; if (cols.length > 1 && !MOOD.includes(cols[0]) && !MOOD.includes(cols[1])) return cols[0] + '+' + cols[1]; return cols[0]; };
    const near = left => { let best = '', bd = 9; left.forEach(t => { if (t.length < 4) return; Object.keys(SW).forEach(st => SW[st].forEach(w => { if (w.length < 4 || / /.test(w)) return;
      const d = lev(t, w), lim = w.length >= 7 ? 2 : 1; if (d <= lim && d < bd) { bd = d; best = st; } })); }); return best; };
    /* the reading of a description: {st, pa, ic, chars, left, sure}; iconOf — a word → a picture of ours, or '' */
    function read(desc, iconOf) {
      const r = scan(desc), th = r.ths.length ? TH[r.ths[0]] : null; let st = top(r.votes), sure = !!st;
      if (!st && th) { st = th.st; sure = true; }
      if (!st) { st = near(r.left); sure = !!st; }
      const pa = palFrom(r.cols) || (th && !top(r.votes) ? th.pa : '') || (th && th.pa && st === th.st ? th.pa : '');
      const ic = []; if (iconOf) r.left.forEach(t => { const k = iconOf(t); if (k && !ic.includes(k)) ic.push(k); });
      if (th) th.ic.forEach(k => { if (ic.length < 3 && !ic.includes(k)) ic.push(k); });
      return {st, pa, ic: ic.slice(0, 4), chars: r.chars, left: r.left, sure, colors: r.cols.length > 0};
    }
    /* ✨'s answer, whatever its shape: every string in it is read with the same words; a word of a line counts twice */
    function readAnswer(d, iconOf) {
      const strs = [], walk = (v, dep, wt) => { if (dep > 5 || strs.length > 160) return; if (typeof v === 'string') strs.push([v, wt]);
        else if (Array.isArray(v)) v.forEach(x => walk(x, dep + 1, wt)); else if (v && typeof v === 'object') Object.keys(v).forEach(k => { if (k !== 'ok' && k !== 'message' && k !== 'reason') walk(v[k], dep + 1, ['w', 'a', 'word', 'words', 't'].includes(k) ? 2 : 1); }); };
      walk(d, 0, 1);
      const votes = {}, cv = {}, ic = [];
      strs.forEach(([s, wt]) => { const r = scan(s); Object.keys(r.votes).forEach(k => { votes[k] = (votes[k] || 0) + r.votes[k] * wt; });
        r.ths.forEach(k => { votes[TH[k].st] = (votes[TH[k].st] || 0) + wt; }); r.cols.forEach(c => { cv[c] = (cv[c] || 0) + wt; });
        if (wt > 1 && iconOf) [norm(s)].concat(r.left).forEach(t => { const k = iconOf(t); if (k && !ic.includes(k)) ic.push(k); }); });
      const cs = Object.keys(cv).sort((a, b) => cv[b] - cv[a]);
      return {st: top(votes), pa: cs.length ? palFrom(cs.slice(0, 1)) : '', ic: ic.slice(0, 3), n: strs.length};
    }
    const NEUTRAL = ['sketch', 'geo', 'stars', 'deco', 'lace', 'vintage'];
    const closest = desc => NEUTRAL[hash(norm(desc)) % NEUTRAL.length];
    return {STY, PAL, ONE, ST, colors, palOf, palName, palShort, build, toCanvas, toSvg, toPdf, parse, read, readAnswer, closest, norm, mix};
  })();
  /* V81F:end */

  /* ── the teacher's frames: the store, the shelf, the drawing ── */
  let V81NOFR = false, V81Q = null, V81BUSY = false, V81UNDO = null, V81UT = 0, V81MSIG = '';
  const v81Ok = o => o && typeof o.id === 'string' && (o.old ? Array.isArray(o.ic) && o.ic.filter(k => ICO[k]).length >= 2 : !!V81F.STY[o.st]);
  if (!Array.isArray(S.v81frames)) S.v81frames = v79Own().map(o => ({id: o.id, n: o.n, ic: o.ic, hue: o.hue, old: 1}));   /* the frames made in v79–v80 stay */
  S.v81frames = S.v81frames.filter(v81Ok).slice(-6);
  const v81List = () => (Array.isArray(S.v81frames) ? S.v81frames : []).filter(v81Ok);
  const v81Of = id => v81List().find(o => o.id === id) || null;
  const v81Ic = o => (o.ic || []).filter(k => ICO[k]).map(k => ICO[k]);
  const v81Mode = P => P.k ? 'black' : P.one ? P.main : '';
  function v81Reg(o) {   /* a frame of the teacher's joins the designs, so the shelf, the sheets and the print draw it */
    if (o.old) { v79Reg(o); return; }
    const sy = V81F.STY[o.st], C = V81F.palOf(o.pa);
    V73.D[o.id] = {n: o.n, sh: 'own', hd: sy.hd, sq: sy.sq, v81: o, c: {main: C.a, band: C.c, head: C.d, bad: [C.a, C.d, C.a, C.d, C.a], list: C.list.slice(0, 5), tint: C.c, tint2: C.e},
      f: (x, R, b, P) => { const g = V81F.build(o.st, R[2], R[3], b, V81F.colors(o.pa, v81Mode(P)), v81Ic(o)); if (!V81NOFR) V81F.toCanvas(x, g, R[0], R[1]);
        return [R[0] + g.inner[0], R[1] + g.inner[1], g.inner[2], g.inner[3]]; }};
  }
  v81List().forEach(v81Reg);
  { const l0 = v73List; v73List = function (sh) {   /* the shelf: the built-in frames, then the teacher's (v79's list gives way to this one) */
      const L = l0.apply(this, arguments).filter(id => !(V73.D[id] && V73.D[id].sh === 'own')); return L.concat(v81List().map(o => o.id).filter(id => V73.D[id] && !L.includes(id))); }; }
  const v81IsOwn = id => !!(V73.D[id] && V73.D[id].sh === 'own');
  const v81Prev = () => { const L = v76Frames(); return S.v81prev && L.includes(S.v81prev) && !v81IsOwn(S.v81prev) ? S.v81prev : v73List(v76Shelf()).find(id => !v81IsOwn(id)) || 'plain'; };

  /* ── the shelf of frames: the built-in ones, the teacher's with a name and ×, «+ ✨ Your frame» at the end ── */
  v76Shelves = function () {
    const box = $('v76Fr'); if (!box) return; const cur = v76Fr(), L = v76Frames(), col = v79Col(0);
    const sig = JSON.stringify([L, col, S.n, hasFree(), v79Edge(0), lookNow(), v81List().map(o => o.id + o.n)]);
    if (sig !== V81MSIG || box.querySelectorAll('button[data-v]').length !== L.length || !box.querySelector('.v79aib')) { V81MSIG = sig; box.textContent = '';
      L.forEach(id => { const own = v81IsOwn(id), o = own ? v81Of(id) : null, nm = id === 'plain' ? 'Plain' : V73.D[id].n;
        const b = v57Btn('', 'v76fr-' + id, () => v76Set(() => { S.v76fr = id; if (!own) S.v81prev = id; }));
        b.dataset.v = id; b.title = own ? 'Your frame: ' + nm + (o && o.q ? ' — “' + o.q + '”' : '') : nm; b.setAttribute('aria-label', own ? 'Your frame: ' + nm : nm);
        const W = 108, H = 96, z = Math.min(3, Math.max(2, window.devicePixelRatio || 1)), cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = W * z; cv.height = H * z; x.scale(z, z); cv.setAttribute('aria-hidden', 'true');
        const opt = {d: id, col, sq: lookNow() === 'grid' ? 'square' : 'round', n: S.n, free: hasFree(), t: '', l: S.n === 5, nm: false, mini: true};
        if (id === 'plain') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.strokeStyle = v79Edge(0); x.lineWidth = 2.4; rrect(x, 3, 3, W - 6, H - 6, 6); x.stroke(); V73.card(x, 8, 8, W - 16, H - 16, opt); }
        else V73.card(x, 1, 1, W - 2, H - 2, opt);
        b.append(cv);
        if (!own) { box.append(b); return; }
        const w = el('div', 'v81ow'); w.dataset.o = id; b.classList.add('v79own', 'v81ot');
        const parts = String(nm).split(' · '), t = el('span', 'v81on'); t.lang = 'en'; t.append(el('b', '', parts[0])); if (parts[1]) t.append(el('span', '', parts[1])); b.append(t);
        const del = el('button', 'v81ox', '×'); del.type = 'button'; del.dataset.v55 = 'v81del'; del.title = 'Remove this frame'; del.setAttribute('aria-label', 'Remove your frame ' + nm);
        del.addEventListener('click', e => { e.stopPropagation(); v81Del(id); });
        w.append(b, del); box.append(w); });
      const ai = v57Btn('', 'v79ai', () => v79AiOpen(), 'v79aib'); ai.id = 'v79AiB'; ai.title = 'A frame of your own: describe its style and colors';
      ai.setAttribute('aria-expanded', String(!!($('v79AiF') && !$('v79AiF').hidden))); ai.innerHTML = '<b aria-hidden="true">+ ✨</b><span>Your frame</span>'; box.append(ai); }
    box.querySelectorAll('button[data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === cur)));
  };

  /* ── 1. remove a frame of your own; Undo for a few seconds ── */
  function v81Say(t, undo) {
    const m = $('v81Msg'); if (!m) return; clearTimeout(V81UT); m.textContent = ''; m.hidden = !t; if (!t) return;
    m.append(el('span', '', t)); if (undo) { const u = el('button', 'v81undo', 'Undo'); u.type = 'button'; u.dataset.v55 = 'v81undo'; u.addEventListener('click', e => { e.stopPropagation(); v81Undo(); }); m.append(el('span', 'v81dot', ' · '), u); }
    V81UT = setTimeout(() => { V81UNDO = null; const n = $('v81Msg'); if (n) { n.hidden = true; n.textContent = ''; } }, undo ? 8000 : 3500);
  }
  function v81Del(id) {
    const L = v81List(), i = L.findIndex(o => o.id === id); if (i < 0) return;
    const o = L[i], was = v76Fr() === id, w79 = Array.isArray(S.v79frames) ? S.v79frames.find(x => x && x.id === id) : null;
    V81UNDO = {o, i, was, w79};
    S.v81frames = L.filter(x => x.id !== id); if (w79) S.v79frames = S.v79frames.filter(x => !x || x.id !== id);
    if (was) S.v76fr = v81Prev();
    save(); v76Pv(); v81Say('Frame removed', true);
    const nx = document.querySelector('#v76Fr button[aria-pressed="true"]'); if (nx) nx.focus({preventScroll: true});
  }
  function v81Undo() {
    const u = V81UNDO; if (!u) return; V81UNDO = null;
    const L = v81List().filter(x => x.id !== u.o.id); L.splice(Math.min(u.i, L.length), 0, u.o); S.v81frames = L.slice(-6);
    if (u.w79 && Array.isArray(S.v79frames) && !S.v79frames.some(x => x && x.id === u.w79.id)) S.v79frames.push(u.w79);
    v81Reg(u.o); if (u.was) S.v76fr = u.o.id; save(); v76Pv(); v81Say('The frame is back.');
  }

  /* ── 3. a description → a frame ── */
  const v81Cap = s => String(s).split(' ').map(w => w ? w[0].toUpperCase() + w.slice(1) : w).join(' ');
  const v81PicName = k => Object.keys(PIC).find(n => PIC[n] === k) || k.replace(/-/g, ' ');
  const v81Join = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  v79AiFrame = async function (desc) {
    const say = (t, bad) => { const m = $('v79AiM'); if (m) { m.textContent = t; m.className = 'v79aim' + (bad ? ' bad' : ''); } };
    desc = String(desc || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (desc.length < 2) { say('Describe the frame first — for example: lace in blue.', true); return; }
    if (V81BUSY) return;
    const r = V81F.read(desc, v79Icon); let st = r.sure ? r.st : '', pa = r.pa, ic = r.ic.slice(), how = st ? 'ours' : '';
    if (!st && r.left.length) {   /* our words found no style: ✨ reads the description into ours */
      V81BUSY = true; const go = $('v79AiGo'); if (go) go.disabled = true; say('Making a frame of “' + desc + '”…');
      const core = r.left.join(' ').slice(0, 33), topic = (core + ' — frame style and colors').slice(0, 60);
      try { const q = await fetch('/api/lines', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({kind: 'pairs', topic, grade: (AIGR[S.who] || AIGR.g35)[0], n: 8})});
        const d = await q.json().catch(() => null);
        if (d && d.ok !== false) { const a = V81F.readAnswer(d, v79Icon); if (a.st) { st = a.st; how = 'ai'; } if (!pa && a.pa) pa = a.pa; if (!ic.length) ic = a.ic; } }
      catch (e) {}
      V81BUSY = false; if (go) go.disabled = false;
    }
    if (!st) { const o0 = v81Of(v76Fr());   /* only colors: the frame of yours that is on now takes them («in red»); else the closest style */
      if (r.colors && o0 && !o0.old) { st = o0.st; how = 'ours'; if (!ic.length) ic = (o0.ic || []).slice(); } else { st = V81F.closest(desc); how = 'near'; } }
    const sy = V81F.STY[st]; if (!pa) pa = sy.pa;
    const n = sy.s + ' · ' + V81F.palShort(pa), key = st + '|' + pa + '|' + ic.join(',');
    let o = v81List().find(x => !x.old && x.st + '|' + x.pa + '|' + (x.ic || []).join(',') === key);
    const cur = v76Fr(); if (!v81IsOwn(cur)) S.v81prev = cur;
    if (o) { S.v81frames = v81List().filter(x => x.id !== o.id).concat([o]); }
    else { o = {id: 'f81' + Date.now().toString(36), n, st, pa, ic, q: desc}; v81Reg(o); S.v81frames = v81List().concat([o]).slice(-6); }
    S.v76fr = o.id; save();
    const what = sy.n + ' in ' + V81F.palName(pa), pics = ic.length ? ', with ' + v81Join(ic.map(v81PicName)) + ' in the corners' : '';
    const head = r.chars.length ? 'We don’t draw characters, so “' + v81Cap(r.chars[0]) + '” is left out. ' : '';
    say(head + (how === 'ours' ? 'Your frame: ' + what + pics + '. It is on the cards now.'
      : how === 'ai' ? 'Closest we have: ' + what + pics + '.'
      : r.chars.length && !r.left.length && !r.colors ? 'For now: ' + what + pics + '. Add a style, for example: lace in red.'
      : 'Closest we have: ' + what + pics + '. Try a style: lace, vintage, brush strokes, waves…'));
    const f = $('v79AiF'); if (f) f.dataset.done = '1';
    v76Pv();
  };

  /* ── the window: a line for «Frame removed · Undo», the styles to try under the description ── */
  { const b0 = v76Build; v76Build = function () {
      const w = b0.apply(this, arguments), fr = w.querySelector('#v76Fr'), aiF = w.querySelector('#v79AiF'), aiI = w.querySelector('#v79AiIn'), go = w.querySelector('#v79AiGo');
      if (fr) { const m = el('p', 'v81msg'); m.id = 'v81Msg'; m.hidden = true; m.setAttribute('role', 'status'); m.setAttribute('aria-live', 'polite'); fr.after(m); }
      if (aiI) aiI.placeholder = 'Describe a frame: lace in blue, 19th century…';
      if (go) go.title = 'Our styles and colors read your words; ✨ helps when they find nothing';
      if (aiF) { const t = el('p', 'v81try'); t.append(el('span', 'v81tl', 'Styles:'));
        [['lace', 'lace'], ['vintage', 'vintage'], ['brush strokes', 'brush strokes'], ['ink splashes', 'ink splashes'], ['hand-drawn', 'hand-drawn'], ['waves', 'waves'], ['art deco', 'art deco'], ['geometric', 'geometric'], ['leaves', 'leaves'], ['stars', 'stars']].forEach(([v, l], i) => {
          if (i) t.append(el('span', 'v81ts', ' · ')); const b = el('button', 'v81tw', l); b.type = 'button'; b.dataset.v55 = 'v81try-' + v.replace(/\s+/g, '-'); b.title = 'Put “' + v + '” in the description: add a color and press Make';
          b.addEventListener('click', e => { e.stopPropagation(); const i2 = $('v79AiIn'); if (!i2) return; i2.value = v + ' in '; i2.focus({preventScroll: true}); i2.setSelectionRange(i2.value.length, i2.value.length); }); t.append(b); });
        const row = aiF.querySelector('.v79air'); if (row) row.after(t); else aiF.append(t); }
      return w; }; }

  /* ── 4. the PDF: the frame of the teacher's style as vector paths over the card's picture ── */
  { const c0 = cardImage; cardImage = function (k, Wpt, Hpt) {
      const o = V81Q && !V72 ? v81Of(v76Fr()) : null; if (!o || o.old) return c0.apply(this, arguments);
      V81NOFR = true; let u; try { u = c0.apply(this, arguments); } finally { V81NOFR = false; }
      V81Q.push({u, k, o}); return u; }; }
  function v81PdfFrame(doc, q, X, Y, w, h) {   /* the same numbers as the window's drawCard: band b, the frame's rectangle, the card's color */
    const b = Math.min(w, h) * (w > h ? .07 : .06), R = [X + b * .05, Y + b * .05, w - b * .1, h - b * .1], d = V73.D[q.o.id]; if (!d) return;
    const P = V73.pal(d, v79Col(q.k)), g = V81F.build(q.o.st, R[2], R[3], b, V81F.colors(q.o.pa, v81Mode(P)), v81Ic(q.o)); V81F.toPdf(doc, g, R[0], R[1]);
  }
  { const p0 = v76Pdf; v76Pdf = async function () {
      const NS = window.jspdf, J0 = NS && NS.jsPDF, A = J0 && J0.API, a0 = A && A.addImage, o = v81Of(v76Fr());
      if (!a0 || !o || o.old) return p0.apply(this, arguments);
      V81Q = []; A.addImage = function (data) { const r = a0.apply(this, arguments), i = V81Q ? V81Q.findIndex(x => x.u === data) : -1, q = i < 0 ? null : V81Q[i];
        if (q) { V81Q.splice(0, i + 1); try { v81PdfFrame(this, q, arguments[2], arguments[3], arguments[4], arguments[5]); } catch (e) { console.warn('v81 frame', e); } } return r; };
      /* the frames are long runs of numbers: the file packs them (deflate), else it grows by half */
      const J = function (opt) { return new J0(Object.assign({}, opt, {compress: true})); }; Object.keys(J0).forEach(k => { J[k] = J0[k]; }); NS.jsPDF = J;
      try { return await p0.apply(this, arguments); } finally { A.addImage = a0; NS.jsPDF = J0; V81Q = null; } }; }
