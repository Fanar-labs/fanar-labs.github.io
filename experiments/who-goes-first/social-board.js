/* Social Board · «как выбрали другие» — общий модуль проб мастерской Fanar Labs (16.12.2026).
   Стоит на «Успей на поезд» и «Бюджет внимания». Договорённость автора 15.12: мерило — выбор, время — медианой,
   в счёт идёт только первая попытка, анонимно, человек видит, как выбрали другие.

   Как работает:
   - board.variant — вариант первой попытки, выбран случайно при загрузке; board.pick() — случайный для повторов;
   - board.answer(el, {variant, choice, seconds, you}) записывает попытку, если она первая в этом браузере,
     и рисует в el карточку: «ты» рядом с первыми попытками других на этом же варианте (число, доли, медиана секунд);
   - повтор играется свободно, но не записывается; карточка так и пишет.

   Хранилище ответов — один маленький интерфейс (pool) из двух методов:
       add(exp, row) → Promise<id>          row = {variant, choice, seconds, day}
       rows(exp)     → Promise<[{id, variant, choice, seconds, day}]>
   Сейчас это localPool: localStorage этого браузера. Ничего не отправляется и не собирается у посетителей.
   Серверный адаптер (сервер FunClass или Cloudflare — место выбирает автор) встанет вместо localPool
   с теми же двумя методами: SocialBoard.create({..., pool: serverPool}). Хранится только день, вариант, выбор и секунды.
   Отметка «первая попытка уже засчитана» живёт в этом браузере при любом хранилище.

   Для проверки руками:  ?sb=demo — выдуманные ответы в памяти, ничего не сохраняется (видны пустое состояние,
   «пока мало ответов» и полная сводка); ?sb=demo&v=<вариант> — нужный вариант; ?sb=reset — забыть свои ответы. */
(function () {
  'use strict';
  const FEW = 10;
  const params = new URLSearchParams(location.search);
  const MODE = params.get('sb');

  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* приватный режим: живём без памяти */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const rowsKey = exp => 'socialboard:' + exp + ':rows';
  const mineKey = exp => 'socialboard:' + exp + ':mine';
  const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

  function localPool() {
    return {
      where: 'local',
      async add(exp, row) { const rows = ls.get(rowsKey(exp)) || []; const r = Object.assign({}, row, {id: rid()}); rows.push(r); ls.set(rowsKey(exp), rows); return r.id; },
      async rows(exp) { return ls.get(rowsKey(exp)) || []; }
    };
  }
  function memoryPool(seed) {
    const rows = seed.slice();
    return {
      where: 'demo',
      async add(exp, row) { const r = Object.assign({}, row, {id: rid()}); rows.push(r); return r.id; },
      async rows() { return rows.slice(); }
    };
  }

  /* выдуманные ответы для ?sb=demo: у первого варианта ноль, у второго мало, дальше больше */
  function demoRows(variants, keys) {
    let s = 20261216;
    const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const out = [];
    variants.forEach((v, i) => {
      const n = [0, 6, 23, 41][i % 4], p = Math.min(.9, .45 + .15 * i);
      for (let j = 0; j < n; j++) {
        const g = rnd() + rnd() + rnd() - 1.5;
        out.push({id: 'demo' + i + '-' + j, variant: v, choice: rnd() < p ? keys[0] : keys[1 + Math.floor(rnd() * (keys.length - 1))],
          seconds: Math.round(Math.exp(1.7 + .12 * i + .6 * g) * 10) / 10, day: '2026-12-16'});
      }
    });
    return out;
  }

  function median(xs) {
    const a = xs.filter(Number.isFinite).sort((x, y) => x - y), n = a.length;
    if (!n) return null;
    return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2;
  }
  function summarize(rows, keys) {
    const by = {};
    keys.forEach(k => { by[k] = 0; });
    rows.forEach(r => { if (r.choice in by) by[r.choice]++; });
    return {n: rows.length, by, median: median(rows.map(r => r.seconds))};
  }

  const TEXT = {
    en: {
      counted: 'Counted. This was your first try.',
      repeat: 'A repeat, so it is not counted. Only your first try counts.',
      you: 'You',
      others: 'Others · first tries on this screen',
      screen: 'Screen: ',
      none: 'No first tries from other people on this screen yet.',
      local: 'Answers are kept in this browser only and are not sent anywhere. So for now this page cannot show anyone else’s.',
      few: n => 'Too few answers yet: ' + n + '. The shares can still change a lot.',
      median: (m, n) => 'Median time to choose: ' + m + ' s, from ' + n + (n === 1 ? ' try.' : ' tries.'),
      sec: s => s + ' s to choose',
      mark: 'you',
      demo: 'Demo. These answers are made up to show the layout. Nothing is saved.'
    },
    ru: {
      counted: 'Засчитано: это твоя первая попытка.',
      repeat: 'Повтор, в счёт не идёт. Засчитывается только первая попытка.',
      you: 'Ты',
      others: 'Другие · первые попытки на этом варианте',
      screen: 'Вариант: ',
      none: 'Других первых попыток на этом варианте пока нет.',
      local: 'Ответы хранятся только в этом браузере и никуда не отправляются, поэтому чужих ответов эта страница пока не видит.',
      few: n => 'Пока мало ответов: ' + n + '. Доли ещё могут сильно измениться.',
      median: (m, n) => 'Медиана времени до выбора: ' + m + ' с (попыток: ' + n + ').',
      sec: s => s + ' с до выбора',
      mark: 'ты',
      demo: 'Демо: ответы выдуманы, чтобы показать вид. Ничего не сохраняется.'
    }
  };

  const CSS = '.sb{margin-top:12px;border:1px solid var(--sb-line,#cfcfcf);border-radius:var(--sb-radius,10px);background:var(--sb-bg,#fff);color:var(--sb-ink,inherit);padding:12px 13px;display:grid;gap:10px;text-align:left}' +
    '.sb p{margin:0;max-width:none}.sb-state{font-weight:750;font-size:14.5px;line-height:1.35}.sb[data-state=repeat] .sb-state{color:var(--sb-mute,#666)}' +
    '.sb-demo{font-size:13px;background:#fff6c8;border:1px dashed #b08a00;padding:3px 7px}' +
    '.sb-cols{display:grid;grid-template-columns:minmax(0,.75fr) minmax(0,1.5fr);gap:10px 16px}' +
    '.sb-h{font:700 11px/1.3 var(--sb-mono,ui-monospace,Menlo,monospace);letter-spacing:.06em;text-transform:uppercase;color:var(--sb-mute,#666);margin-bottom:5px!important}' +
    '.sb-big{font-weight:750;font-size:16px;line-height:1.3}.sb-sec{font:600 13px/1.5 var(--sb-mono,ui-monospace,Menlo,monospace);margin-top:3px!important}' +
    '.sb-scr{font-size:13px;color:var(--sb-mute,#666);margin-bottom:6px!important}' +
    '.sb-bars{list-style:none;margin:0 0 7px;padding:0;display:grid;gap:7px}.sb-bars li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 8px;font-size:14px;line-height:1.3}' +
    '.sb-bar{grid-column:1/-1;height:8px;background:var(--sb-track,#e9e6de);border-radius:4px;overflow:hidden}.sb-bar i{display:block;height:100%;background:var(--sb-accent,#2f62c4)}' +
    '.sb-me .sb-lab{font-weight:750}.sb-me .sb-lab b{font:700 11px/1 var(--sb-mono,ui-monospace,Menlo,monospace);margin-left:6px;padding:2px 5px;border:1px solid currentColor;border-radius:4px;vertical-align:1px}' +
    '.sb-num{font:600 13px/1.4 var(--sb-mono,ui-monospace,Menlo,monospace);white-space:nowrap}' +
    '.sb-med,.sb-none,.sb-few,.sb-note{font-size:13.5px;line-height:1.4}.sb-few{margin-top:6px!important;background:var(--sb-warn,#fdf1da);padding:4px 7px;border-radius:6px}.sb-note{color:var(--sb-mute,#666)}' +
    '@media(max-width:520px){.sb-cols{grid-template-columns:1fr}}';
  function style() {
    if (document.getElementById('sb-style')) return;
    const st = document.createElement('style'); st.id = 'sb-style'; st.textContent = CSS; document.head.append(st);
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

  function create(o) {
    const exp = o.exp, variants = o.variants, keys = Object.keys(o.choices), lang = o.lang === 'ru' ? 'ru' : 'en';
    const t = Object.assign({}, TEXT[lang], o.text || {});
    const demo = MODE === 'demo';
    if (MODE === 'reset') { ls.del(rowsKey(exp)); ls.del(mineKey(exp)); }
    const pool = demo ? memoryPool(demoRows(variants, keys)) : (o.pool || localPool());
    let mine = demo ? null : ls.get(mineKey(exp)), busy = false;
    const forced = demo && variants.includes(params.get('v')) ? params.get('v') : null;
    const pick = () => forced || variants[Math.floor(Math.random() * variants.length)];
    const num = x => Number.isFinite(x) ? x.toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1}) : '—';

    /* записать, если это первая попытка в этом браузере; повтор не записывается */
    async function record(variant, choice, seconds) {
      const row = {variant, choice, seconds: Math.round(seconds * 10) / 10, day: new Date().toISOString().slice(0, 10)};
      if (mine || busy) return {counted: false, row};
      busy = true;
      try {
        const id = await pool.add(exp, row);
        mine = Object.assign({}, row, {id});
        if (!demo) ls.set(mineKey(exp), mine);
        return {counted: true, row: mine};
      } finally { busy = false; }
    }
    /* первые попытки других на этом варианте: свою первую из сводки вычитаем */
    async function others(variant) {
      const rows = await pool.rows(exp);
      return rows.filter(r => r.variant === variant && !(mine && r.id === mine.id));
    }
    async function show(el, a) {
      style();
      const s = summarize(await others(a.variant), keys);
      const bars = keys.map(k => {
        const c = s.by[k], p = s.n ? Math.round(100 * c / s.n) : 0, me = k === a.choice;
        return '<li' + (me ? ' class="sb-me"' : '') + '><span class="sb-lab">' + esc(o.choices[k]) + (me ? '<b>' + t.mark + '</b>' : '') + '</span>' +
          '<span class="sb-num">' + c + ' · ' + p + '%</span><span class="sb-bar" aria-hidden="true"><i style="width:' + p + '%"></i></span></li>';
      }).join('');
      const them = s.n
        ? '<ul class="sb-bars">' + bars + '</ul><p class="sb-med">' + t.median(num(s.median), s.n) + '</p>' + (s.n < FEW ? '<p class="sb-few">' + t.few(s.n) + '</p>' : '')
        : '<p class="sb-none">' + t.none + '</p>';
      const note = demo ? '' : pool.where === 'local' ? '<p class="sb-note">' + t.local + '</p>' : '';
      el.innerHTML = '<section class="sb" data-state="' + (a.counted ? 'counted' : 'repeat') + '" aria-label="' + esc(t.others) + '">' +
        (demo ? '<p class="sb-demo">' + t.demo + '</p>' : '') +
        '<p class="sb-state">' + (a.counted ? t.counted : t.repeat) + '</p>' +
        '<div class="sb-cols"><div><p class="sb-h">' + t.you + '</p><p class="sb-big">' + esc(a.you || o.choices[a.choice]) + '</p><p class="sb-sec">' + t.sec(num(a.seconds)) + '</p></div>' +
        '<div><p class="sb-h">' + t.others + '</p>' + (o.labels && o.labels[a.variant] ? '<p class="sb-scr">' + t.screen + esc(o.labels[a.variant]) + '</p>' : '') + them + '</div></div>' +
        note + '</section>';
      return s;
    }

    return {
      exp, demo, pick,
      variant: pick(),
      get counted() { return !!mine; },
      record, others, show,
      /* одной строкой для страницы: записать (если первая) и показать */
      async answer(el, a) {
        const r = await record(a.variant, a.choice, a.seconds);
        await show(el, Object.assign({}, a, {counted: r.counted}));
        return r;
      }
    };
  }

  window.SocialBoard = {create, localPool, memoryPool, summarize, median, FEW};
})();
