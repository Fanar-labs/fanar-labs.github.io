// Сенсоры копии на itch (слово автора 27.10: «повесить сенсоры на сам билд… доходит ли до сбора»; «давай всё равно до версии 1 пока
// повесим — до нажатия кнопки генерации первой версии всё более-менее понятно и утверждено»). Разведка, правила и как читать числа —
// ../itch/OBRATNAYA-SVYAZ.md §6. Считает шаги до первой собранной версии и щелчки по пути; после неё — только «открыл» (вернулся ли).
// Наружу уходят имена шагов, секунды, имена кнопок и точки щелчков; слова человека (идея, строки, заметки), имя игры и IP — никогда.
// Номер — свой, не номер дневного запаса ИИ (не сводить, CNIL), и живёт не дольше 13 месяцев. «not counted» в шапке и Global Privacy
// Control — молчит. Пачка — раз в 30 с и при уходе, воркеру автора (вызов «sled»), оттуда — ../itch/sledy.py. Без воркера — молчит.
// Стыки — без правки страницы и движка: обёртки DVIZHOK.post / odin / igry, щелчки — на window до всех обработчиков страницы.
// На машине автора (копия с его сервера 127.0.0.1:8851) — молчит: его работа — не посетитель, а стенд проверок копии блокирует всё, что
// уходит наружу. Проверить цепочку с настоящим воркером у себя — ?sledy=1 в адресе (держится до закрытия вкладки).
(function () {
  const V = window.VITRINA, DV = window.DVIZHOK;
  if (!V || !V.worker || !DV) return;
  try { if (/[?&]sledy=1\b/.test(location.search)) sessionStorage.setItem("sensory.dev", "1"); } catch (e) {}
  const dev = (() => { try { return sessionStorage.getItem("sensory.dev") === "1"; } catch (e) { return false; } })();
  if (DV.mestno && DV.mestno() && !dev) return;
  const NOMER = "sensory.nomer", NET = "sensory.net", SEANS = "sensory.seans", ZHDU = "sensory.zhdu";
  const hran = ss => { try { return ss ? sessionStorage : localStorage; } catch (e) { return null; } };
  const dos = (k, ss) => { try { return hran(ss).getItem(k); } catch (e) { return null; } };
  const hr = (k, v, ss) => { try { v == null ? hran(ss).removeItem(k) : hran(ss).setItem(k, v); } catch (e) {} };
  const izJson = s => { try { return JSON.parse(s || "null"); } catch (e) { return null; } };
  const sluch = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const r3 = x => Math.round(x * 1000) / 1000, sek = ms => Math.round(ms / 100) / 10;
  const GPC = navigator.globalPrivacyControl === true;
  let vykl = GPC || dos(NET) === "1";
  const f0 = window.fetch.bind(window);   // до подмены страницей (там /api/* отвечает движок); пачка идёт мимо — к воркеру

  // ── посетитель и сеанс. Посетитель — случайный номер, день первого захода, число заходов; через 13 месяцев — новый.
  // Сеанс — вкладка: живёт в sessionStorage и переживает перезагрузку (своя игра открывается перезагрузкой страницы)
  const segodnya = new Date().toISOString().slice(0, 10);
  let P = null, S = null;
  function zavesti() {
    P = izJson(dos(NOMER));
    if (!P || !P.n || !(Date.now() - Date.parse(P.s) < 395 * 864e5)) P = { n: sluch(), s: segodnya, z: 0 };
    S = izJson(dos(SEANS, true));
    if (!S || !S.id) { S = { id: sluch(), t0: Date.now(), str: 0 }; P.z = (P.z || 0) + 1; }
    S.str++; hr(SEANS, JSON.stringify(S), true); hr(NOMER, JSON.stringify(P));
  }
  if (!vykl) zavesti();

  // ── очередь и отправка
  const OCH = [];
  const vremya = () => sek(Date.now() - S.t0);   // секунды от начала сеанса
  const sob = (e, o) => { if (vykl || !S) return; OCH.push(Object.assign({ t: vremya(), e }, o || {})); if (OCH.length >= 60) poslat(); };
  const versiya = () => String(V.versiya || ((document.querySelector("header .mock") || {}).textContent || "")).trim().slice(0, 40);
  function poslat(uhod) {
    if (vykl) { OCH.length = 0; return; }
    if (!OCH.length) return;
    const b = JSON.stringify({ tip: "sled", nomer: P.n, sessiya: S.id, versiya: versiya(), sobytiya: OCH.splice(0, 100) });
    if (uhod && navigator.sendBeacon) { try { if (navigator.sendBeacon(V.worker, new Blob([b], { type: "text/plain" }))) return; } catch (e) {} }
    try { f0(V.worker, { method: "POST", body: b, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {}); } catch (e) {}
  }
  setInterval(() => poslat(), 30000);

  // ── где человек: экран и часть страницы
  const ekran = () => document.querySelector(".sttabs") ? "start" : (document.getElementById("run") && !document.getElementById("run").hidden) ? "run" : "mashina";
  const OBLASTI = ["header", "#plusMenu", "#golosKarta", "#levo", "#sred", "#niz", "#pravo", "#run"];
  const oblast = el => { for (const s of OBLASTI) if (el.closest(s)) return s.replace(/^#/, ""); return ""; };
  const SO_ZNACH = new Set(["stv", "stgo", "stprimer", "ekran"]);   // у этих data-… значения — слова страницы, не человека; у прочих — только имя
  const KNOPKI = "button, a, input, textarea, select, [data-stv], [data-stgo], [data-stprim], [data-stprimer], [data-stsv], [data-kub], [data-igk], " +
    "[data-otkr], [data-ekran], [data-row], [data-line], .cell, .brick";
  function imyaEl(t) {   // имя кнопки для карты: id, data-атрибут или тег с классом — никогда не текст и не подсказка (в них бывают слова человека)
    const x = t.closest && t.closest(KNOPKI);
    if (!x) return { k: "", x: null };
    if (x.id && /^[A-Za-z][\w-]{0,30}$/.test(x.id)) return { k: "#" + x.id, x };
    for (const a of x.attributes) {
      if (!a.name.startsWith("data-") || a.name === "data-tip") continue;
      const n = a.name.slice(5);
      if (/^[a-z0-9-]{1,20}$/.test(n)) return { k: `[${n}${SO_ZNACH.has(n) && /^[a-z0-9-]{1,12}$/.test(a.value) ? "=" + a.value : ""}]`, x };
    }
    return { k: x.tagName.toLowerCase() + (x.classList[0] && /^[\w-]{1,30}$/.test(x.classList[0]) ? "." + x.classList[0] : ""), x };
  }
  const brauzer = () => { const u = navigator.userAgent;
    return /Edg\//.test(u) ? "edge" : /Firefox\/|FxiOS/.test(u) ? "firefox" : /Chrome\/|CriOS/.test(u) ? "chrome" : /Safari\//.test(u) ? "safari" : "drugoj"; };
  const ios = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

  // ── состояние пути: есть ли уже своя собранная версия (тогда — только «открыл»), сколько правок до ⚡, ждём ли сборку
  let POSLE_V1 = false, OTKRYL = false, PRAVOK = 0, T_IGRY = Date.now();
  const ZNAL = {};   // какие пределы уже отмечены в этом сеансе
  function otkryl(l) {
    if (OTKRYL) return; OTKRYL = true;
    const svoi = (l || []).filter(g => !g.primer);
    POSLE_V1 = svoi.some(g => (g.versii || []).length);
    let n = 0; const zhdat = () => {   // страница ставит IGRA_B2 сразу после первого списка игр — подождать её, до 3 с
      if (!("IGRA_B2" in window) && n++ < 60) return setTimeout(zhdat, 50);
      const G = window.IGRA_B2;
      sob("otkryl", { ek: ekran(), igra: !G ? "net" : G.primer ? "primer" : "svoya", pervyj: window.PERVYJ_B2 ? 1 : 0, zahod: P.z,
        dnej: Math.max(0, Math.round((Date.parse(segodnya) - Date.parse(P.s)) / 864e5)), str: S.str, okno: [innerWidth, innerHeight],
        ekr: [screen.width, screen.height], dpr: r3(devicePixelRatio || 1), kas: matchMedia("(pointer: coarse)").matches ? 1 : 0, br: brauzer(),
        ios: ios() ? 1 : 0, klyuch: DV.klyuch() ? 1 : 0, svoih: svoi.length, v1: POSLE_V1 ? 1 : 0 });
    };
    zhdat();
  }

  // почему версия не собралась — по строке «Not built: …» журнала игры; наружу — только вид причины, не текст
  function prichina(g, zh) {
    const o = [...(g.otzyvy || [])].reverse().find(z => z.vid === "otvet"), t = String((o && o.tekst) || "");
    if (!o || (zh.vid && !(g.otzyvy || []).slice(zh.vid).some(z => z.vid === "otvet"))) return zh.str !== S.str ? "prervana" : "bez_otveta";
    if (/^Not built: /.test(t)) {
      if (/free builds are used up/i.test(t)) return "zapas";
      if (/used up for everyone/i.test(t) && /Today/i.test(t)) return "potolok";
      if (/This month/i.test(t)) return "mesyac";
      if (/paused/i.test(t)) return "pauza";
      if (/not connected/i.test(t)) return "net_ii";
      if (/connection failed|did not answer/i.test(t)) return "svyaz";
      return "oshibka";
    }
    return /^Something went wrong/.test(t) ? "sboj" : "bez_versii";
  }
  function smotret(l) {   // каждый список игр: первый — «открыл»; дальше — не появилась ли версия, которую ждём
    otkryl(l);
    const zh = izJson(dos(ZHDU, true)); if (!zh) return;
    const g = (l || []).find(x => x.id === zh.id);
    if (!g) { hr(ZHDU, null, true); return; }
    const n = (g.versii || []).length;
    if (n > zh.bylo) { sob("sobrana", { sek: sek(Date.now() - zh.t0), str: S.str - zh.str }); hr(ZHDU, null, true); POSLE_V1 = true; return; }
    if (!g.dumaet && Date.now() - zh.t0 > 4000) { sob("ne_sobrana", { kod: prichina(g, zh), sek: sek(Date.now() - zh.t0) }); hr(ZHDU, null, true); }
  }

  // ── обёртки движка: «/api/…» копии без сервера идут через DVIZHOK.post (страница подменяет fetch), строки ассистента — DVIZHOK.odin
  const post0 = DV.post, odin0 = DV.odin, igry0 = DV.igry;
  DV.igry = async () => { const l = await igry0(); try { if (!vykl) smotret(l); } catch (e) {} return l; };
  DV.odin = async (s, p) => { const t0 = Date.now(), o = await odin0(s, p);
    if (!POSLE_V1) sob("stroka", { ok: o && !o.oshibka ? 1 : 0, sek: sek(Date.now() - t0), ...(o && o.kod ? { kod: o.kod } : {}) }); return o; };
  DV.post = async (adres, d) => {
    const t0 = Date.now(), r = await post0(adres, d);
    if (!vykl && !POSLE_V1) try { posle(adres, d || {}, r.clone(), Date.now() - t0).catch(() => {}); } catch (e) {}
    return r;
  };
  async function posle(adres, d, r, ms) {
    if (adres === "/api/skelet") { PRAVOK++; return; }
    if (!/^\/api\/(novaya|chernovik|razbor|gen)$/.test(adres)) return;
    const o = await r.json().catch(() => ({})), ok = r.ok && !o.oshibka ? 1 : 0, kod = o.kod ? { kod: String(o.kod).slice(0, 12) } : {};
    if (adres === "/api/novaya") { const st = (d.skelet && d.skelet.start) || {};
      sob("sozdana", { ok, start: ["ideya", "igra", "pusto"].includes(st.vid) ? st.vid : "", razbor: st.razbor ? 1 : 0 }); return; }
    if (adres === "/api/razbor") { sob("razbor", { ok, sek: sek(ms), izvestna: o.known ? 1 : 0, ...kod }); return; }
    if (adres === "/api/chernovik") {
      if (!d.rezhim) sob(d.chast ? "chast" : "chernovik", { ok, sek: sek(ms), ...kod });
      else if (d.rezhim === "ideya") sob("ideya_ii", { ok, sek: sek(ms) });
      return;
    }
    if (d.versiya) return;   // /api/gen с версией — уже вторая и дальше: за порогом v1
    sob("sborka", { ok, pravok: PRAVOK, sek_igry: sek(Date.now() - T_IGRY), ...kod });
    if (ok) { const g = await DV.svoya(d.igra) ? (await igry0()).find(x => x.id === d.igra) : null;
      if (g) hr(ZHDU, JSON.stringify({ id: d.igra, t0: Date.now(), bylo: (g.versii || []).length, vid: (g.otzyvy || []).length, str: S.str }), true); }
  }

  // ── щелчки: карта и шаги, которые видно по щелчку. На window и в фазе захвата — раньше обработчиков страницы (те гасят всплытие)
  addEventListener("click", e => {   // !OTKRYL — список игр ещё не пришёл: неизвестно, до v1 ли посетитель (проба автора 29.10: щелчок до списка попал в счёт)
    if (vykl || POSLE_V1 || !OTKRYL || !e.isTrusted) return;
    const t = e.target, { k, x } = imyaEl(t), W = innerWidth || 1, H = innerHeight || 1;
    const o = { ek: ekran(), ob: oblast(t), el: k, x: r3(e.clientX / W), y: r3(e.clientY / H) };
    if (x) { const b = x.getBoundingClientRect(); if (b.width && b.height) { o.ex = r3((e.clientX - b.left) / b.width); o.ey = r3((e.clientY - b.top) / b.height); } }
    sob("klik", o);
    const ds = (x && x.dataset) || {};
    if (ds.stv) sob("nachalo", { k: ds.stv });
    else if (ds.stgo) { const v = document.querySelector(".sttab.on"); sob("pusk", { k: ds.stgo === "gen" ? "srazu" : "mashina", vkladka: (v && v.dataset.stv) || "" }); }
    else if (ds.kub != null) sob("kub");
    else if (ds.stprim) sob("demo", { k: "igrat" });
    else if (ds.stprimer) sob("demo", { k: ds.stprimer === "run" ? "bolshe" : "kak" });
    else if (ds.stsv) sob("demo", { k: "svernut" });
    else if (ds.ekran) sob("ekran", { k: ds.ekran });
  }, true);

  // ── окно, пределы ИИ, уход
  let RT = null;
  addEventListener("resize", () => { clearTimeout(RT); RT = setTimeout(() => { if (!POSLE_V1) sob("okno", { okno: [innerWidth, innerHeight] }); }, 1000); });
  addEventListener("dizajner-zapas", () => {   // воркер сказал, сколько осталось сегодня: отметить каждый кончившийся предел один раз за сеанс
    const z = DV.zapas() || {};
    for (const [k, kon] of [["shagi", z.shagi === 0], ["sborki", z.sborki === 0], ["vse", !!z.konchilos]]) if (kon && !ZNAL[k]) { ZNAL[k] = 1; sob("predel", { k }); }
  });
  const T_STR = Date.now();
  addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { sob("skryl"); poslat(true); } else sob("vernulsya"); });
  addEventListener("pagehide", () => { sob("ushel", { ek: ekran(), sek_str: sek(Date.now() - T_STR) }); poslat(true); });

  // ── строка в шапке: что считается, и выключатель «not counted» (CNIL: сказать и дать отказаться)
  const st = document.createElement("style");
  st.textContent = `header .sensKn { border:0; background:none; padding:2px 4px; font-size:11px; color:var(--faint); cursor:pointer; white-space:nowrap; }
  header .sensKn:hover { color:var(--dim); text-decoration:underline; } header .sensKn.gpc { cursor:default; text-decoration:none; }`;
  document.head.appendChild(st);
  const shapka = document.querySelector("header .mock");
  if (shapka) {
    const kn = document.createElement("button"); kn.id = "sensKn"; kn.className = "sensKn" + (GPC ? " gpc" : "");
    const ris = () => { kn.textContent = vykl ? "not counted" : "steps counted";
      kn.dataset.tip = GPC ? "Not counted|Your browser asks sites not to track (Global Privacy Control) — this copy counts nothing."
        : vykl ? "Not counted|Counting is off in this browser. Click to count again."
        : "What this copy counts|Your steps up to the first build and the clicks on the way — so the author sees where it gets hard. No names, nothing you type, no IP address.|Click — stop counting in this browser."; };
    kn.addEventListener("click", () => {
      if (GPC) return;
      vykl = !vykl; hr(NET, vykl ? "1" : null);
      if (vykl) { OCH.length = 0; hr(NOMER, null); hr(SEANS, null, true); hr(ZHDU, null, true); S = P = null; }   // отказался — номер стирается
      else { if (!S) zavesti(); OTKRYL = false; DV.igry().catch(() => {}); }   // включил снова — «открыл» сразу, не со следующей страницы
      ris();
    });
    ris(); shapka.after(kn);
  }
})();
