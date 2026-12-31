// «Сервер внутри страницы» — дизайнер без server.py (витрина на itch.io; шаг 3 переноса, скелет ../schemas/2026-10-18-perenos-na-itch.svg,
// слово автора 18.10: «дешёвые шаги бесплатно, сборка — маленький запас через мой воркер с дневным потолком, дальше — свой ключ»).
// Страница по-прежнему зовёт post("/api/…"); здесь на те же адреса отвечает браузер: свои игры посетителя — в его IndexedDB,
// две игры снимка (window.VITRINA.igry) — примеры только для чтения. ИИ — одним вызовом (проба dizajner/proba/odin-vyzov/OTCHET.md):
// свой ключ посетителя → api.anthropic.com прямо из браузера; иначе — воркер автора (запас и потолки считает он); на машине
// автора для проверки — /api/odin локального сервера (один вызов через подписку). Задания — zadaniya.js (перенос из server.py).
(function () {
  const V = window.VITRINA;
  if (!V || !V.dvizhok) return;
  const Z = window.ZADANIYA;
  const MODEL = V.model || "claude-sonnet-5-5";   // модель для своего ключа посетителя; воркер берёт свою из настроек
  const KLYUCH = "dizajner.klyuch", POSETITEL = "dizajner.posetitel";
  // v0.4.46 (слово автора 21.10: «когда я работаю с локали, а не с итча, — я не хочу ограничений»): копия, открытая с локального сервера
  // автора, зовёт ИИ через него — подписка, без дневного запаса воркера и мимо своего ключа; путь страницы и задания — те же, что на itch
  const MESTNO = ["127.0.0.1", "localhost"].includes(location.hostname) && location.port === "8851";
  const hr = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const dos = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  if (!dos(POSETITEL)) hr(POSETITEL, Math.random().toString(36).slice(2) + Date.now().toString(36));
  const PRIMERY = new Set((V.igry || []).map(g => g.id));
  const DUMAET = new Set();
  let ZAPAS = null;   // что сказал воркер: {shagi, sborki, den} — сколько осталось сегодня

  // ── хранилище: IndexedDB «game-designer» — igry (запись игры) и stranicy (html версии, ключ «id#n»)
  let BAZA = null;
  const baza = () => BAZA || (BAZA = new Promise((ok, net) => {
    const r = indexedDB.open("game-designer", 1);
    r.onupgradeneeded = () => { r.result.createObjectStore("igry", { keyPath: "id" }); r.result.createObjectStore("stranicy"); };
    r.onsuccess = () => ok(r.result); r.onerror = () => net(r.error);
  }));
  const tx = async (st, rezhim, fn) => { const db = await baza(); return new Promise((ok, net) => {
    const t = db.transaction(st, rezhim), s = t.objectStore(st), r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => net(t.error); }); };
  const vseSvoi = () => tx("igry", "readonly", s => s.getAll()).then(l => l || []);
  const svoya = id => tx("igry", "readonly", s => s.get(id));
  const zapisat = g => tx("igry", "readwrite", s => s.put(g));
  const stranica = (id, n) => tx("stranicy", "readonly", s => s.get(`${id}#${n}`));

  const otvet = (o, kod) => new Response(JSON.stringify(o), { status: kod || (o.oshibka ? 400 : 200), headers: { "Content-Type": "application/json" } });
  const vremya = () => { const d = new Date(), z = n => String(n).padStart(2, "0");   // местное время, как пишет сервер
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`; };
  const nid = () => Math.random().toString(16).slice(2, 12);
  const slug = s => (String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "game") + "-" + Math.random().toString(36).slice(2, 6);
  let TEKSTY = null;   // роль ассистента и договор игрушки — файлы рядом со страницей
  const teksty = async () => TEKSTY || (TEKSTY = { rol: await (await fetch("assistant.md")).text(), dogovor: await (await fetch("../igrushki/DOGOVOR.md")).text() });
  let POCH_OK = false;
  const pochemu = async () => { if (POCH_OK) return; try { Z.ustanovitPochemu(await (await fetch("../kombinator/pochemu.json")).json()); } catch (e) {} POCH_OK = true; };

  // ── ИИ: свой ключ · воркер автора · локальный сервер (только на машине автора)
  async function vyzov(tip, system, prompt, sborka) {
    const klyuch = !MESTNO && dos(KLYUCH);
    if (klyuch) {
      const telo = { model: MODEL, max_tokens: sborka ? 32000 : tip === "razbor" ? 6000 : 4000, system, messages: [{ role: "user", content: prompt }] };
      if (tip === "razbor") telo.tools = [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }];   // v4.25: разбор игры — с поиском в сети
      if (sborka) { telo.thinking = { type: "adaptive" }; telo.output_config = { effort: "medium" }; }   // v4.20: прежний {type: "enabled", budget_tokens} модель отвергает
      let r;
      try { r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", body: JSON.stringify(telo),
        headers: { "content-type": "application/json", "x-api-key": klyuch, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" } }); }
      catch (e) { return { oshibka: "could not reach Anthropic — check the connection" }; }
      let d = await r.json().catch(() => ({}));
      if (!r.ok) return { oshibka: r.status === 401 ? "your key was not accepted — check it in ⚙ AI" : (d.error && d.error.message) || `Anthropic answered ${r.status}` };
      for (let k = 0; k < 2 && d.stop_reason === "pause_turn"; k++) {   // долгий поиск — ход на паузе: отправить как есть и дождаться конца
        const bylo = d; telo.messages = [telo.messages[0], { role: "assistant", content: bylo.content }];
        try { r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", body: JSON.stringify(telo),
          headers: { "content-type": "application/json", "x-api-key": klyuch, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" } }); }
        catch (e) { break; }
        d = await r.json().catch(() => ({})); if (!r.ok) break; d.content = (bylo.content || []).concat(d.content || []);
      }
      const ist = [], byl = new Set(), dob = (url, title) => { if (url && !byl.has(url) && ist.length < 12) { byl.add(url); ist.push({ url, title: title || url }); } };
      for (const c of d.content || []) { for (const ci of c.citations || []) dob(ci.url, ci.title); if (c.type === "web_search_tool_result" && Array.isArray(c.content)) for (const x of c.content) dob(x.url, x.title); }
      return { tekst: (d.content || []).filter(c => c.type === "text").map(c => c.text).join(""), usage: d.usage, svoj: true, istochniki: ist };
    }
    const kuda = MESTNO ? "/api/odin" : V.worker || (["127.0.0.1", "localhost"].includes(location.hostname) ? "/api/odin" : null);
    if (!kuda) return { oshibka: "the AI is not connected in this copy" };
    let r;
    try { r = await fetch(kuda, { method: "POST", headers: { "Content-Type": "application/json", "X-Visitor": dos(POSETITEL) || "" },
      body: JSON.stringify({ tip, system, prompt, sborka: !!sborka }) }); }
    catch (e) { return { oshibka: "the AI did not answer — the connection failed; try again in a minute" }; }
    const d = await r.json().catch(() => ({}));
    if (d.zapas) { ZAPAS = d.zapas; window.dispatchEvent(new Event("dizajner-zapas")); }
    if (!r.ok || d.oshibka) return { oshibka: d.oshibka || `the AI answered ${r.status}`, kod: d.kod };
    return { tekst: d.tekst || "", usage: d.usage, cena: d.cena, istochniki: d.istochniki || [] };
  }
  const jsonIz = t => { const s = String(t || ""); const i = s.indexOf("{"); if (i < 0) throw new Error("no JSON in the answer");
    let glub = 0; for (let j = i; j < s.length; j++) { if (s[j] === "{") glub++; else if (s[j] === "}" && --glub === 0) return JSON.parse(s.slice(i, j + 1)); } throw new Error("the answer was cut off"); };

  // ── игры: примеры снимка + свои
  async function igry() {
    const svoi = await vseSvoi();
    const primery = JSON.parse(JSON.stringify(V.igry || [])).map(g => Object.assign(g, { primer: true, dumaet: false }));
    return primery.concat(svoi.sort((a, b) => (a.sozdana || "").localeCompare(b.sozdana || "")).map(g => Object.assign({}, g, { dumaet: DUMAET.has(g.id) })));
  }

  async function chernovik(g, d) {
    const tekst = String(d.tekst || "").trim().slice(0, 2000);
    if (d.rezhim === "ideya") {
      const [zatr, zad] = Z.ideyaZadanie(), o = await vyzov("ideya", "", zad);
      if (o.oshibka) return otvet({ oshibka: o.oshibka }, 502);
      try { const x = jsonIz(o.tekst); return otvet({ idea: String(x.idea || "").trim().slice(0, 500), seeds: zatr }); } catch (e) { return otvet({ oshibka: e.message }, 502); }
    }
    if (d.rezhim === "dalshe") {   // v4.26: лист версии — один ход «что меняется дальше» (один дешёвый шаг, у воркера — из бесплатных)
      const o = await vyzov("karty", "", Z.dalsheZadanie(g, d.skelet || g.skelet, d.versiya, d.kto, d.stadiya, !!d.ne_yadro));
      if (o.oshibka) return otvet({ oshibka: o.oshibka }, 502);
      let out; try { out = Z.dalsheIz(jsonIz(o.tekst)); } catch (e) { return otvet({ oshibka: e.message }, 502); }
      g.otzyvy.push({ vremya: vremya(), vid: "dalshe", id: nid(), versiya: d.versiya, kto: d.kto === "drugoj" ? "drugoj" : "ya", ...out }); await zapisat(g);
      return otvet(out);
    }
    if (d.rezhim === "opyty") {   // v4.23: три опыта без сборки — один дешёвый шаг
      const o = await vyzov("karty", "", Z.opytyZadanie(g, d.skelet || g.skelet, d.versiya, d.igrushka || {}));
      if (o.oshibka) return otvet({ oshibka: o.oshibka }, 502);
      try { return otvet({ experiments: Z.opytyIz(jsonIz(o.tekst)) }); } catch (e) { return otvet({ oshibka: e.message }, 502); }
    }
    if (d.rezhim === "masterskaya") {   // v4.32: мастерская вопроса — действие, вещи, моменты для вопроса к v1 (один дешёвый шаг)
      const o = await vyzov("karty", "", Z.masterskayaZadanie(g, d.skelet || g.skelet));
      if (o.oshibka) return otvet({ oshibka: o.oshibka }, 502);
      try { return otvet(Z.masterskayaIz(jsonIz(o.tekst))); } catch (e) { return otvet({ oshibka: e.message }, 502); }
    }
    if (d.rezhim === "voprosy") {   // v4.22: три вопроса для следующей версии — один дешёвый шаг (у воркера — из бесплатных шагов)
      const o = await vyzov("karty", "", Z.voprosyZadanie(g, d.skelet || g.skelet));
      if (o.oshibka) return otvet({ oshibka: o.oshibka }, 502);
      try { return otvet({ questions: Z.voprosyIz(jsonIz(o.tekst)) }); } catch (e) { return otvet({ oshibka: e.message }, 502); }
    }
    const chast = Z.CHASTI_OK().includes(d.chast) ? d.chast : null;
    if (d.chast && !chast) return otvet({ oshibka: `unknown part: ${String(d.chast).slice(0, 40)}` });
    if (!tekst) return otvet({ oshibka: "write what your game is about first" });
    await pochemu();
    const kandidaty = chast && chast.startsWith("sloy:") ? (d.kandidaty || []).map(String).filter(x => Z.PO_IMENI[x]).slice(0, 120) : null;
    const sk = d.skelet && typeof d.skelet === "object" ? d.skelet : null, t0 = Date.now();
    const o1 = await vyzov(chast ? "karty" : "chernovik", "", Z.chernovikZadanie(tekst, sk, chast, (d.krome || []).map(String).slice(0, 40), kandidaty));
    if (o1.oshibka) return otvet({ oshibka: o1.oshibka, kod: o1.kod }, 502);
    let o, shag2 = false;
    try { o = jsonIz(o1.tekst); } catch (e) { return otvet({ oshibka: e.message }, 502); }
    const zagolovok = chast ? "" : String(o.title || "").replace(/["«»“”]/g, "").trim().slice(0, 60);   // имя игры (v4.12) — из первого шага
    if (!chast) {   // второй шаг черновика — как у сервера: не вышло — остаётся первый
      const o2 = await vyzov("chernovik", "", Z.chernovikUtochnit(tekst, o));
      if (!o2.oshibka) { try { const x = jsonIz(o2.tekst); if ((x.cards || []).some(k => k && Z.PO_IMENI[k.name])) { o = x; shag2 = true; } } catch (e) {} }
    }
    const out = Z.chernovikOtvet(o, chast, kandidaty, shag2); if (!chast) out.title = zagolovok;
    if (g && !g.primer) { g.otzyvy.push({ vremya: vremya(), vid: "chernovik", id: nid(), tekst, chast, otvet: out, sek: Math.round((Date.now() - t0) / 1000) }); await zapisat(g); }
    return otvet(out);
  }

  async function rabotnik(g, z) {   // ответ ассистента или сборка — в фоне, как поток у сервера; страница видит dumaet и версии
    DUMAET.add(g.id);
    const t0 = Date.now(), snimok = JSON.parse(JSON.stringify(g.skelet || null));   // v0.4.52: рецепт в миг вызова — из чего собрана версия
    try {
      const { rol, dogovor } = await teksty(); await pochemu();
      const posl = g.versii.length ? g.versii[g.versii.length - 1].n : 0, est = n => g.versii.some(x => x.n === n);
      // v0.4.48: сборка — от выбранной версии (развилка); вопрос из окна на игре — с кодом той версии, о которой спросили
      const osn = z.vid === "gen" && est(+z.osnova) ? +z.osnova : posl, prilozh = z.vid === "gen" ? osn : Z.tolkoOtvet(z) && est(+z.versiya) ? +z.versiya : posl;
      const prezhnyaya = prilozh ? await stranica(g.id, prilozh) : null;
      const zad = Z.zadanie(g, Object.assign({}, z, { prilozhena: prilozh }), dogovor, prezhnyaya);
      const o = await vyzov(z.vid === "gen" ? "sborka" : "otvet", rol, zad, true);
      const svezh = await svoya(g.id) || g;
      if (o.oshibka) { svezh.otzyvy.push({ vremya: vremya(), vid: "otvet", k: z.id, tekst: "Not built: " + o.oshibka, sek: Math.round((Date.now() - t0) / 1000) });
        if (!["potolok", "zapas", "mesyac", "pauza"].includes(o.kod))   // v0.4.41: не вышло не из-за предела — строка «голос автору» (golos.js)
          window.dispatchEvent(new CustomEvent("dizajner-golos", { detail: { moment: "oshibka", oshibka: o.oshibka, vid: z.vid } })); }
      else {
        const r = Z.razobrat(o.tekst);
        let nova = null;
        if (r.html) {
          nova = posl + 1;
          await tx("stranicy", "readwrite", s => s.put(r.html, `${g.id}#${nova}`));
          svezh.versii.push({ n: nova, novoe: r.novoe, zamysel: snimok, sudba: r.sudba, osnova: posl ? osn : null });
          if (r.notes) svezh.notes = ((svezh.notes || "") + "\n" + r.notes).trim().slice(-6000);
        }
        svezh.otzyvy.push({ vremya: vremya(), vid: "otvet", k: z.id, tekst: r.otvet || (nova ? `Built v${nova}.` : ""), nova, sek: Math.round((Date.now() - t0) / 1000) });
      }
      await zapisat(svezh);
    } catch (e) {
      const svezh = await svoya(g.id) || g;
      svezh.otzyvy.push({ vremya: vremya(), vid: "otvet", k: z.id, tekst: "Something went wrong: " + String(e.message || e).slice(0, 300) });
      await zapisat(svezh);
      window.dispatchEvent(new CustomEvent("dizajner-golos", { detail: { moment: "oshibka", oshibka: String(e.message || e).slice(0, 300), vid: z.vid } }));   // v0.4.41
    } finally { DUMAET.delete(g.id); }
  }

  const PRIMER = "this is an example game — its machine is yours to play with on screen. Press ＋ Start at the top to start your own game: there the assistant drafts, builds and talks.";
  async function post(adres, d) {
    d = d || {};
    if (adres === "/api/razbor") {   // v4.25: разобрать любую игру — поиск в сети и паттерны каталога с источниками (у воркера — свой запас)
      const nazv = String(d.nazvanie || "").trim().slice(0, 120); if (!nazv) return otvet({ oshibka: "type the game's name" });
      const o = await vyzov("razbor", "", Z.razborZadanie(nazv, String(d.chuvstvo || "").trim().slice(0, 300)));
      if (o.oshibka) return otvet({ oshibka: o.oshibka }, 502);
      try { const x = Z.razborIz(Z.jsonSKnown(o.tekst));
        if (x.known) { const est = new Set(x.sources.map(s => s.url)); for (const s of o.istochniki || []) if (!est.has(s.url) && x.sources.length < 10) { x.sources.push(s); est.add(s.url); } }
        return otvet(x); } catch (e) { return otvet({ oshibka: e.message }, 502); }
    }
    if (adres === "/api/novaya") {
      if (d.rod === "mir") return otvet({ oshibka: "worlds are not in this copy yet — they run in the local version" });
      const id = slug(d.nazv || "New game");
      await zapisat({ id, nazv: String(d.nazv || "").trim().slice(0, 80) || "New game", istochnik: d.istochnik ? String(d.istochnik).slice(0, 500) : undefined,
        skelet: d.skelet || null, otzyvy: [], notes: "", versii: [], sozdana: vremya() });
      return otvet({ id });
    }
    const g = PRIMERY.has(d.igra) ? Object.assign(JSON.parse(JSON.stringify(V.igry.find(x => x.id === d.igra))), { primer: true }) : await svoya(d.igra);
    if (!g) return otvet({ oshibka: "no such game" });
    if (adres === "/api/zadanie") {
      const { rol, dogovor } = await teksty(); await pochemu();
      const sk = d.skelet && typeof d.skelet === "object" ? d.skelet : g.skelet, g2 = Object.assign({}, g, { skelet: sk });
      const posl = g.versii.length ? g.versii[g.versii.length - 1].n : 0;
      return otvet({ recept: Z.zamyselKratko(sk), zadanie: Z.zadanie(g2, { vid: "gen", izmeneniya: d.izmeneniya || "", versiya: d.versiya, ruchki: d.ruchki || {} }, dogovor, posl ? "(the full page of the latest version goes here)" : null), rol });
    }
    if (adres === "/api/chernovik") return chernovik(g, d);
    if (g.primer) return adres === "/api/skelet" ? otvet({ ok: true }) : otvet({ oshibka: PRIMER });
    if (adres === "/api/skelet") {
      g.skelet = d.skelet || g.skelet;
      if (d.mehanika != null) g.mehanika = d.mehanika; if (d.patterny) g.patterny = d.patterny;
      await zapisat(g); return otvet({ ok: true });
    }
    if (adres === "/api/imya") {   // новое имя (v4.12): id игры не меняется
      const nazv = String(d.nazv || "").trim().slice(0, 80); if (!nazv) return otvet({ oshibka: "the name is empty" });
      g.nazv = nazv; await zapisat(g); return otvet({ ok: true });
    }
    if (adres === "/api/udalit") {
      if (DUMAET.has(g.id)) return otvet({ oshibka: "the assistant is working on this game right now — wait until it finishes" }, 409);
      await tx("igry", "readwrite", s => s.delete(g.id));
      await tx("stranicy", "readwrite", s => { for (const v of g.versii) s.delete(`${g.id}#${v.n}`); });
      return otvet({ ok: true });
    }
    if (adres === "/api/chat" || adres === "/api/gen") {
      const gen = adres === "/api/gen";
      if (DUMAET.has(g.id)) return otvet({ oshibka: "the assistant is still working on this game — wait for its answer" }, 409);
      const z = { vremya: vremya(), vid: gen ? "gen" : "chat", id: nid(), tekst: String(d.tekst || "").slice(0, 4000), versiya: d.versiya,
        izmeneniya: gen ? String(d.izmeneniya || "").slice(0, 2000) : null, osnova: gen && Number.isInteger(d.osnova) ? d.osnova : null, metki: (d.metki || []).map(m => String(m).slice(0, 40)).slice(0, 10),
        ruchki: d.ruchki || {}, itogi: d.itogi || null };
      if (d.test && typeof d.test === "object") z.test = { sek: +d.test.sek || 0, aktivno: +d.test.aktivno || 0, bez_vvoda: +d.test.bez_vvoda || 0 };
      if (!gen && !z.tekst.trim() && !z.metki.length) return otvet({ oshibka: "empty message" });
      g.otzyvy.push(z); await zapisat(g);
      rabotnik(g, z);
      return otvet({ ok: true, id: z.id });
    }
    if (adres === "/api/otzyv" && d.vid === "opyt") {   // v4.23: опыт без сборки и отметка чувства — в журнал игры
      const izm = d.izmenenie && typeof d.izmenenie === "object" ? d.izmenenie : {};
      g.otzyvy.push({ vremya: vremya(), vid: "opyt", id: nid(), versiya: d.versiya, vopros: String(d.vopros || "").trim().slice(0, 200), menyat: String(d.menyat || "").trim().slice(0, 200),
        smotret: String(d.smotret || "").trim().slice(0, 200), izmenenie: { kind: izm.kind, id: izm.id, value: izm.value }, otmetka: ["ostalos", "propalo", "silnee"].includes(d.otmetka) ? d.otmetka : null });
      await zapisat(g); return otvet({ ok: true });
    }
    if (adres === "/api/otzyv" && d.vid === "itog") {   // v4.22: ответ на вопрос версии и момент — в журнал игры
      g.otzyvy.push({ vremya: vremya(), vid: "itog", id: nid(), versiya: d.versiya, vopros: String(d.vopros || "").trim().slice(0, 300), otvet: ["da", "net", "otchasti"].includes(d.otvet) ? d.otvet : null,
        moment: String(d.moment || "").trim().slice(0, 400), vpech: String(d.vpech || "").trim().slice(0, 600), istochniki: (d.istochniki || []).map(x => String(x).slice(0, 60)).slice(0, 8),
        proby: (d.proby || []).map(x => String(x).slice(0, 120)).slice(0, 8), kto: d.kto === "drugoj" ? "drugoj" : "ya",   // v4.26
        vid_voprosa: ["spark", "choice", "clear"].includes(d.vid_voprosa) ? d.vid_voprosa : "",   // v4.28: вид вопроса и ночи полосы — как server.py
        nochi: (d.nochi || []).filter(x => x && typeof x === "object").map(x => ({ eksp: String(x.eksp || "").slice(0, 160), itog: String(x.itog || "").slice(0, 200), zona: ["easy", "ok", "hard"].includes(x.zona) ? x.zona : "" })).slice(0, 12) });
      await zapisat(g); return otvet({ ok: true });
    }
    if (adres === "/api/otzyv" && d.vid === "dalshe") {   // v4.26: своя перемена автора вместо предложенного хода
      const peremena = String(d.peremena || "").trim().slice(0, 300); if (!peremena) return otvet({ oshibka: "write the change first" }, 400);
      g.otzyvy.push({ vremya: vremya(), vid: "dalshe", id: nid(), versiya: d.versiya, kto: d.kto === "drugoj" ? "drugoj" : "ya", svoj: true, hod: "", peremena, potomu: "",
        vopros: String(d.vopros || "").trim().slice(0, 200), pravilo: "" });
      await zapisat(g); return otvet({ ok: true });
    }
    if (adres === "/api/otzyv") { g.otzyvy.push({ vremya: vremya(), vid: d.vid === "zakaz" ? "zakaz" : "otzyv", versiya: d.versiya, metki: d.metki || [], tekst: String(d.tekst || "").slice(0, 4000), ruchki: d.ruchki || {}, itogi: d.itogi || null }); await zapisat(g); return otvet({ ok: true }); }
    return otvet({ oshibka: "not in this copy: " + adres }, 404);
  }

  // ── страница версии своей игры — из хранилища, адресом blob: (то же происхождение — стенд читает IGRUSHKA, как у файла)
  const URLS = {};
  let PAUZA = null;   // v4.21: вставка паузы стенда (dizajner/pauza.js) — первым скриптом, как у сервера (server.py s_pauzoj)
  async function sPauzoj(h) {
    if (PAUZA == null) { try { PAUZA = await (await fetch("pauza.js")).text(); } catch (e) { PAUZA = ""; } }
    if (!PAUZA) return h;
    const teg = `<script data-stend="pauza">${PAUZA}<\/script>`, m = /<meta[^>]*charset[^>]*>/i.exec(h) || /<head[^>]*>/i.exec(h);
    return m ? h.slice(0, m.index + m[0].length) + teg + h.slice(m.index + m[0].length) : teg + h;
  }
  async function url(id, n) {
    const k = `${id}#${n}`; if (URLS[k]) return URLS[k];
    const h = await stranica(id, n);
    return (URLS[k] = URL.createObjectURL(new Blob([h ? await sPauzoj(h) : "<p style='font:14px sans-serif'>this version is missing in your browser</p>"], { type: "text/html;charset=utf-8" })));
  }

  // ── выгрузка и загрузка игры файлом: работа посетителя не должна жить только в хранилище браузера
  async function vygruzit(id) {
    const g = await svoya(id); if (!g) return null;
    const stranicy = {}; for (const v of g.versii) stranicy[v.n] = await stranica(id, v.n);
    const b = new Blob([JSON.stringify({ format: "game-designer/1", igra: g, stranicy })], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `${g.nazv || g.id}.game-designer.json`.replace(/[^\w.\- ]+/g, "_"); a.click();
    return true;
  }
  async function zagruzit(fajl) {
    const d = JSON.parse(await fajl.text());
    if (d.format !== "game-designer/1" || !d.igra) throw new Error("this is not a game file of the designer");
    const g = d.igra; if (PRIMERY.has(g.id) || await svoya(g.id)) g.id = slug(g.nazv || "game");
    await zapisat(g);
    await tx("stranicy", "readwrite", s => { for (const [n, h] of Object.entries(d.stranicy || {})) s.put(h, `${g.id}#${n}`); });
    return g.id;
  }

  // B2 (страница b2.html, v1.0): один дешёвый вызов ИИ — строка части, кирпичи своих слов; тот же путь, что у карт машины (свой ключ · воркер · подписка автора)
  const odin = (system, prompt) => vyzov("karty", String(system || ""), String(prompt || ""));
  window.DVIZHOK = { post, odin, igry, url, sPauzoj, vygruzit, zagruzit, svoya: id => !PRIMERY.has(id), dumaet: id => DUMAET.has(id),
    klyuch: () => !!dos(KLYUCH), estVorker: () => !!V.worker || ["127.0.0.1", "localhost"].includes(location.hostname), zadatKlyuch: k => hr(KLYUCH, k ? String(k).trim() : null), zapas: () => ZAPAS, mestno: () => MESTNO };
})();
