// Голос автору (v0.4.41; слово автора 21.10: «даваай А»; разведка и практики — ../itch/OBRATNAYA-SVYAZ.md): посетитель копии на itch
// пишет автору прямо из окна инструмента — без аккаунта, без имени и почты. Три входа:
//   · тихая ссылка «✉ tell the author» у номера версии — всегда;
//   · один вопрос после первой сохранённой заметки к версии — один раз на браузер (петля пройдена целиком; не на входе, не в игре);
//   · строка после ошибки сборки или ответа — не чаще раза за заход; пределы дня и месяца ошибкой не считаются.
// Текст уходит воркеру автора (вызов «golos», без ИИ) вместе с версией инструмента, моментом и случайным номером посетителя (тот же,
// что у дневного запаса); оттуда его дословно забирает в GOLOSA.md скрипт ../itch/golosa.py. Без воркера (локальная копия) — молчит.
// Новая машина (B2, 27.10; слово автора: «переименуем… скорее на пиктограммку… под кнопку генерации или после игры в первую версию —
// выбери»): тихая ссылка — значок 💬 справа на строке под ⚡ Build. Выбран низ под ⚡: интерфейс до первой версии утверждён, а после неё
// ещё нет; значок видят и те, кто до сборки не дошёл, — числа сенсоров (sensory.js) скажут где, голос — почему. После v1 он там же:
// следующая версия собирается той же кнопкой. Страница перерисовывает низ — значок возвращается сам (MutationObserver), b2.html не тронут.
(function () {
  const V = window.VITRINA;
  if (!V || !V.worker) return;
  const DEVLOG = "https://egorfanar.itch.io/game-prototyper/devlog";
  const POSETITEL = "dizajner.posetitel", SPROSIL = "dizajner.golos.vopros";
  const dos = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const hr = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const versiya = () => { try { return VERSIYA_DIZAJNERA; } catch (e) {}   // константа старой машины; в дев-сборке — с «-dev»
    return String(V.versiya || ((document.querySelector("header .mock") || {}).textContent || "")).trim(); };   // B2: номер копии в шапке
  const NIZ = document.getElementById("niz");   // низ правой колонки B2: предложение, вопрос и ⚡ Build
  let KARTA = null, OSH_BYLA = false;
  const KUDA = "Goes to the author of Game Prototyper. No name, no email.";

  const st = document.createElement("style");
  st.textContent = `
  .golosRyad { display:flex; align-items:baseline; gap:8px; white-space:nowrap; }
  .golosKn { border:0; background:none; padding:0; font-size:10.5px; color:var(--faint); cursor:pointer; }
  .golosKn:hover { color:var(--acc); text-decoration:underline; }
  #golosKarta { position:fixed; right:16px; top:92px; z-index:19;   /* под шапкой и строкой шагов справа: после заметки там закрытые лотки 1–2, лоток 5 внизу виден */ width:min(360px, calc(100vw - 32px)); box-sizing:border-box;
    background:var(--card); border:1px solid var(--line2); border-radius:10px; padding:12px 14px; box-shadow:0 8px 30px rgba(0,0,0,.45); font-size:13.5px; }
  #golosKarta .gzV { font-weight:600; font-size:14.5px; line-height:1.35; margin:0 22px 8px 0; }
  #golosKarta .gzOsh { font-size:12px; color:var(--faint); margin:-3px 0 8px; overflow-wrap:anywhere; }
  #golosKarta textarea { width:100%; box-sizing:border-box; min-height:66px; resize:vertical; background:var(--field); border:1px solid var(--line2);
    border-radius:6px; padding:7px 8px; font:inherit; color:var(--ink, inherit); }
  #golosKarta .gzR { display:flex; align-items:center; gap:10px; margin-top:8px; }
  #golosKarta .gzSend { background:var(--acc-bg, var(--accbg)); border:1px solid var(--acc); border-radius:6px; padding:4px 14px; cursor:pointer; }
  #golosKarta .gzSt { font-size:12px; color:var(--dim); }
  #golosKarta .gzK { font-size:11.5px; color:var(--faint); margin-top:8px; }
  #golosKarta .gzX { position:absolute; top:6px; right:8px; border:0; background:none; color:var(--faint); cursor:pointer; font-size:14px; }
  #golosKarta a { color:var(--acc); }
  #golosKarta.b2 { z-index:50; }   /* B2: поверх низа правой колонки (#niz — 20, поднятый — 45) */
  #niz .build { position:relative; } #niz .build .sb { padding:0 24px; }
  #niz .build button.golosIk { position:absolute; right:-4px; bottom:-4px; width:auto; margin:0; padding:1px 5px; border:0; border-radius:6px;
    background:none; font-size:14px; font-weight:400; line-height:1.25; cursor:pointer; filter:grayscale(1); opacity:.55; }
  #niz .build button.golosIk:hover, #niz .build button.golosIk.on { filter:none; opacity:1; background:rgba(255,255,255,.07); }`;
  document.head.appendChild(st);

  // B2: значок 💬 под ⚡ Build — справа на строке под кнопкой; страница перерисовывает этот блок — значок встаёт обратно
  const TIP = "Tell the author|What got in the way, what you expected, what you would change — a few words go to the author of Game Prototyper. No name, no email.";
  if (NIZ) {
    const postavit = () => { const b = NIZ.querySelector(".build"); if (!b || b.querySelector(".golosIk")) return;
      const kn = document.createElement("button"); kn.type = "button"; kn.className = "golosIk" + (KARTA && KARTA.dataset.ot === "ikonka" ? " on" : "");
      kn.textContent = "💬"; kn.dataset.tip = TIP; kn.setAttribute("aria-label", "Tell the author");
      kn.addEventListener("click", e => { e.stopPropagation(); if (KARTA && KARTA.dataset.ot === "ikonka") return zakryt();
        otkryt({ moment: "ssylka", vopros: "What should the author of Game Prototyper know?", podskazka: "what got in the way, what you expected, what you would change", ot: "ikonka" }); });
      b.appendChild(kn); };
    new MutationObserver(postavit).observe(NIZ, { childList: true, subtree: true });
    postavit();
  }

  // тихая ссылка — в строке номера версии под названием (номер страница пишет сама — его элемент только переезжает в строку)
  const sp = document.getElementById("versiyaDiz");
  if (sp) {
    const ryad = document.createElement("span"); ryad.className = "golosRyad";
    sp.parentNode.insertBefore(ryad, sp); ryad.appendChild(sp);
    const kn = document.createElement("button"); kn.className = "golosKn"; kn.textContent = "✉ tell the author";
    kn.title = "Write to the author of Game Prototyper: what got in the way, what you expected, what you would change. " +
      "Your words go only to the author, with the tool's version — no name, no email.";
    kn.addEventListener("click", () => otkryt({ moment: "ssylka", vopros: "What should the author of Game Prototyper know?",
      podskazka: "what got in the way, what you expected, what you would change" }));
    ryad.appendChild(kn);
  }

  const ikonka = () => NIZ && NIZ.querySelector(".build .golosIk");
  function zakryt() { if (KARTA) { KARTA.remove(); KARTA = null; } const i = ikonka(); if (i) i.classList.remove("on"); }
  function otkryt(o) {
    zakryt();
    const k = KARTA = document.createElement("div"); k.id = "golosKarta"; k.setAttribute("role", "dialog"); k.setAttribute("aria-label", "A question about Game Prototyper");
    if (NIZ) k.className = "b2";
    const ik = ikonka(), kotva = ik && ik.getBoundingClientRect(), blok = ik && ik.closest(".build");
    if ((o.ot === "ikonka" || o.moment === "oshibka") && kotva && kotva.width) {   // B2: карточка — над ⚡ Build (кнопка видна), правым краем к значку
      k.dataset.ot = o.ot || ""; k.style.top = "auto"; k.style.bottom = Math.round(innerHeight - (blok ? blok.getBoundingClientRect().top : kotva.top) + 8) + "px";
      k.style.right = Math.max(8, Math.round(innerWidth - kotva.right)) + "px";
      if (o.ot === "ikonka") ik.classList.add("on");
    }
    k.innerHTML = `<button class="gzX" title="Close — nothing is sent">✕</button><div class="gzV">${esc(o.vopros)}</div>` +
      (o.oshibka ? `<div class="gzOsh">It said: ${esc(String(o.oshibka).slice(0, 200))}</div>` : "") +
      `<textarea maxlength="2000" placeholder="${esc(o.podskazka || "a sentence or two is enough")}"></textarea>` +
      `<div class="gzR"><button class="gzSend">Send</button><span class="gzSt"></span></div><div class="gzK">${KUDA}</div>`;
    document.body.appendChild(k);
    const ta = k.querySelector("textarea"), kn = k.querySelector(".gzSend"), s = k.querySelector(".gzSt");
    k.querySelector(".gzX").addEventListener("click", zakryt);
    let idet = false;
    const poslat = async () => {
      if (idet) return; idet = true; ta.readOnly = true; kn.textContent = "Sending…"; s.textContent = "";
      try {
        const kontekst = Object.assign({}, o.kontekst || {});
        const r = await fetch(V.worker, { method: "POST", headers: { "Content-Type": "application/json", "X-Visitor": dos(POSETITEL) || "" },
          body: JSON.stringify({ tip: "golos", tekst: ta.value.trim(), moment: o.moment, vopros: o.vopros, versiya: versiya(), kontekst }),
          signal: AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.ok) throw new Error(d.oshibka || `the server answered ${r.status}`);
        k.innerHTML = `<button class="gzX" title="Close">✕</button><div class="gzV">Thank you — it reached the author.</div>` +
          `<div class="gzK" style="margin-top:0">What changes after notes like this goes to the <a href="${DEVLOG}" target="_blank" rel="noopener">devlog</a>.</div>`;
        k.querySelector(".gzX").addEventListener("click", zakryt);
        setTimeout(() => { if (KARTA === k) zakryt(); }, 12000);
      } catch (e) {
        idet = false; ta.readOnly = false; kn.textContent = "Send";
        s.textContent = "not sent: " + (e.name === "TimeoutError" ? "no answer — try again in a minute" : e.message);
      }
    };
    kn.addEventListener("click", poslat);
    ta.addEventListener("keydown", e => {   // Enter — отправить, Shift+Enter — новая строка; Esc — закрыть, ничего не отправляя
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); poslat(); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); zakryt(); }
      e.stopPropagation();   // буквы в поле — не горячие клавиши доски
    });
    ta.focus({ preventScroll: true });
  }

  // моменты шлёт страница: index.html — после сохранённой заметки (listSohranit), dvizhok.js — когда сборка или ответ не вышли
  window.addEventListener("dizajner-golos", e => {
    const d = e.detail || {};
    if (d.moment === "zametka") {
      if (dos(SPROSIL) || KARTA) return;
      hr(SPROSIL, new Date().toISOString().slice(0, 10));   // спрошено — больше не спрашиваем, ответил он или закрыл
      const n = d.versiya || 1;
      setTimeout(() => otkryt({ moment: "zametka", vopros: `What was hardest to understand on the way to v${n}?`, kontekst: { igra_v: n } }), 700);
    } else if (d.moment === "oshibka") {
      if (OSH_BYLA || KARTA) return;
      OSH_BYLA = true;
      otkryt({ moment: "oshibka", vopros: d.vid === "gen" ? "The build didn't come out. What were you trying to make?" : "Something went wrong. What were you trying to do?",
        oshibka: d.oshibka, kontekst: { oshibka: String(d.oshibka || "").slice(0, 300), vid: d.vid || "" } });
    }
  });
})();
