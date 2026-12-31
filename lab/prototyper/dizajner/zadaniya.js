// Задания ассистенту и сборщику — для дизайнера без сервера (витрина на itch.io). Перенос из server.py один в один (шаг 2 переноса,
// скелет ../schemas/2026-10-18-perenos-na-itch.svg; слово автора 18.10: «Да, принимаю скелет переноса… дальше по порядку работ»).
// Локальный дизайнер этим файлом не пользуется: у него server.py и агент с файлами. Здесь — те же тексты, а сборка и ответ
// ассистента приходят ОДНИМ вызовом: файлов нет, всё нужное — в задании, ответ — частями с метками (проба dizajner/proba/odin_vyzov.py).
// Меняешь задание в server.py — поменяй и здесь (одно дело — два места, пока витрина и локальный дизайнер живут порознь).
(function () {
  const D = window.DANNYE, P = D.p;
  const PO_IMENI = Object.fromEntries(P.map(p => [p.en, p])), IDX_P = Object.fromEntries(P.map((p, i) => [p.en, i]));
  const SLOJ_EN = { aes: "feelings", dyn: "dynamics", mech: "mechanics" };
  const MDA_IMENA = D.mda.map(m => m[0]);
  const SHAG_NAZV = ["Why play (aesthetics, MDA)", "Who the player is (players)", "Objective", "What the hands do (procedures · core mechanic)",
    "Rules", "Resources — what there is and what gets spent", "Conflict — what gets in the way",
    "Boundaries — where and within what limits", "Outcome — how it ends"];
  const SHAG_KANON = { 0: "mda", 1: "igroki", 2: "obj", 6: "conf" };
  const CHUVSTVO_P = Object.fromEntries(D.mda.map((m, j) => [m[0], new Set((D.mdaP[j] || []).map(i => P[i].en))]));
  const VAZHNYE_CHASTI = ["objectives", "procedures", "conflict", "outcome"];
  let POCHEMU = { i: {}, m: {}, k: {} };
  const poch = (vid, k) => (POCHEMU[vid] && POCHEMU[vid][k] || [""])[0];

  function kartySkeleta(sk) {
    const imena = sk && sk.karty ? sk.karty : ((sk && sk.shagi) || []).flatMap(sh => sh.p || []);
    return [...new Set(imena)].filter(n => PO_IMENI[n]).map(n => PO_IMENI[n]);
  }

  // B2 v0.3: формула страницы b2.html — если старые поля с тех пор не правили (server.zerkalo_polya / formula_b2)
  function zerkaloPolya(sk) {
    const sh = (sk.shagi || []).map(x => x && typeof x === "object" ? x : {}), kr = Array.isArray(sk.karty) ? sk.karty : sh.flatMap(x => x.p || []);
    return { ochem: sk.ochem || "", x: sh.map(x => x.x || ""), k0: (sh[0] && sh[0].k) || [], karty: [...new Set(kr.filter(n => PO_IMENI[n]))], mesta: sk.mesta || {},
      vopros: String(sk.vopros || "").slice(0, 300), upravlenie: sk.upravlenie || "" };
  }
  const normB2 = x => Array.isArray(x) ? x.map(normB2) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map(k => [k, normB2(x[k])])) : x;
  function formulaB2(sk) {
    const r = sk.rek && typeof sk.rek === "object" ? sk.rek : {};
    if (r.v !== 2 || !r.zp || typeof r.zp !== "object" || !String(r.formula || "").trim()) return null;
    return JSON.stringify(normB2(r.zp)) === JSON.stringify(normB2(zerkaloPolya(sk))) ? String(r.formula).trim() : null;
  }

  // рецепт словами — ровно то, что цех показывает в «Output» и отдаёт сборщику (server.zamysel_kratko)
  function zamyselKratko(sk) {
    if (!sk) return "No recipe yet — go by the author's message.";
    const L = [], shagi = (sk.shagi || []).concat(Array(9).fill({}));
    if (String(sk.ochem || "").trim()) L.push(`What the game is about, in the author's own words (the starting point — keep this idea): «${sk.ochem.trim()}».`);
    const pch = sk.pochemu && typeof sk.pochemu === "object" ? sk.pochemu : {};
    const t = sk.tema || "";
    if (/^ld\d+$/.test(t) && +t.slice(2) < D.temy.length) { const x = D.temy[+t.slice(2)]; L.push(`Theme (a jam prompt, not a rule): «${x.en}» (Ludum Dare ${x.ld}, ${x.god}).`); }
    else if (t === "svoya" && String(sk.temaSvoya || "").trim()) L.push(`Theme (a prompt, not a rule): «${sk.temaSvoya.trim()}».`);
    const fb = formulaB2(sk);   // B2 v0.3: формула страницы — вместо цели, главного действия и слов частей (они в ней)
    if (fb) {
      L.push("The formula of v1 — one sentence the author built on the designer's new page, read top to bottom: what the player does, " +
        "on what terms — gives what kind of fun. Build the game this sentence describes; each line comes from the cards of its part:");
      fb.split("\n").filter(s => s.trim()).forEach(s => L.push("  " + s.trim()));
      const f = sk.rek.feel && typeof sk.rek.feel === "object" ? sk.rek.feel : {};
      const vidy = f.auto || typeof f.mine === "string" ? [] : [...new Set([f.i, f.f2].filter(j => Number.isInteger(j) && j >= 0 && j < D.mda.length))];
      if (vidy.length) L.push("The kind of fun (MDA aesthetics): " + vidy.map(j => `${D.mda[j][0]} (${D.mda[j][3]})`).join("; ") + (vidy.length > 1 ? "; the question tests the first." : "."));
      if (fb.includes(" also gives: ")) L.push("«… also gives: … — pick the means» — the author ordered that feeling for that part of the game; choose yourself how play makes it.");
    }
    const chuvstva = (shagi[0].k || []).filter(j => j < D.mda.length).map(j => D.mda[j]);
    if (chuvstva.length && !fb) L.push("Goal — what the player should feel (MDA aesthetics): " + chuvstva.map(m => `${m[0]} (${m[3]})`).join("; ") + "." +
      (String(shagi[0].x || "").trim() ? ` In the author's words: ${shagi[0].x.trim()}` : ""));
    const karty = kartySkeleta(sk);
    if (karty.length) {
      L.push("Cards — patterns from the Björk & Holopainen catalog, on their MDA layers:");
      for (const sl of ["aes", "dyn", "mech"]) for (const p of karty.filter(p => p.sloy === sl)) {
        const el = (fb ? String((sk.mesta || {})[p.en] || "").split("|")[0] : "") || p.el;   // B2: часть — та, где кирпич стоит на доске
        L.push(`- ${p.en} [${SLOJ_EN[sl]}${el ? " · part of the game: " + el : ""}] — ${p.gl_en || p.gl}`);
        if (pch[p.en]) L.push(`    why it is here (from the author's words): ${pch[p.en]}`);
        if (p.nz) L.push(`    needs, to really work in play: ${p.nz}`);
        if (p.yr) L.push(`    a label (fake) when: ${p.yr}`);
      }
      const imena = new Set(karty.map(p => p.en));
      const svyazi = karty.flatMap(p => p.inst.filter(j => imena.has(P[j].en) && P[j].en !== p.en).map(j => [p.en, P[j].en, poch("i", `${IDX_P[p.en]},${j}`)]));
      if (svyazi.length) { L.push("Links between the cards in the catalog («can cause») — and why each holds; build the game so that the why is true:");
        svyazi.forEach(([a, b, f]) => L.push(`- ${a} → ${b}` + (f ? `: ${f}` : ""))); }
      const kCeli = karty.flatMap(p => chuvstva.filter(m => CHUVSTVO_P[m[0]].has(p.en)).map(m => `${p.en} → ${m[0]}`));
      if (kCeli.length) L.push("Cards that are forms of the kind of fun the author pinned (our link, read from each catalog page): " + kCeli.join("; ") + ".");
      const konf = [...new Set(karty.flatMap(p => p.conf.filter(j => imena.has(P[j].en) && P[j].en !== p.en).map(j => [p.en, P[j].en].sort().join("\u0000"))))].sort().map(s => s.split("\u0000"));
      if (konf.length) {
        const pk = (a, b) => { const [x, y] = [IDX_P[a], IDX_P[b]].sort((u, v) => u - v); return poch("k", `${x},${y}`); };
        L.push("Potentially conflicting in the catalog — and why: " + konf.map(([a, b]) => `${a} ✕ ${b}` + (pk(a, b) ? ` (${pk(a, b)})` : "")).join("; ") + ".");
      }
    }
    const meh = String(shagi[3].x || "").trim();
    if (!fb) L.push(meh ? `Core mechanic — the one action the player repeats: «${meh}».` : "Core mechanic: empty — propose one.");   // в формуле действие — её первая строка
    const upr = { mouse: "the mouse (click, drag, hover, wheel)", keyboard: "the keyboard", both: "mouse and keyboard together" }[sk.upravlenie || ""];
    L.push(upr ? `Controls — the author wants ${upr}.` : "Controls: choose by the action — the mouse for pointing, placing, choosing, dragging, " +
      "aiming; the keyboard for moving a body in real time; both when the game needs both.");
    const dop = [];
    for (const k of [1, 2, 4, 5, 6, 7, 8]) {
      const sh = shagi[k] || {}, chasti = [];
      if ((sh.k || []).length && SHAG_KANON[k]) { const spis = D[SHAG_KANON[k]]; chasti.push("canon: " + sh.k.filter(j => j < spis.length).map(j => spis[j][0]).join(", ")); }
      if (String(sh.x || "").trim() && !fb) chasti.push("in the author's words: " + sh.x.trim());   // с формулой B2 слова частей — в ней
      if (chasti.length) dop.push(`${k + 1}. ${SHAG_NAZV[k]} — ` + chasti.join(" | "));
    }
    if (dop.length) { L.push("Details the author filled in (Fullerton's formal elements):"); L.push(...dop); }
    if (String(sk.vopros || "").trim()) L.push(`The question the next version must answer (the author chose it — build the smallest thing that answers it): «${sk.vopros.trim()}».`);   // v4.22
    const ms = sk.masterskaya && typeof sk.masterskaya === "object" ? sk.masterskaya : {}, mt = ms.gotovo && ms.itog && typeof ms.itog === "object" ? ms.itog : null;
    if (mt) {   // v4.32–v4.33: вопрос к v1 по шагам — ставка, признак, yes и no; пропущенное выбирает сборщик
      const _m = k => String(mt[k] || "").trim(), vq = _m("vopros"), sq = String(sk.vopros || "").trim();
      const st = _m("stavka"), ch = _m("chuvstvo"), zn = _m("znak"), mo = _m("moment"), da = _m("da"), net = _m("net");
      if (vq && vq === sq) {
        if (st) L.push(`The author's bet for this version (made in the question workshop): «${st}».` + (ch ? ` The feeling the author aims for: ${ch}.` : ""));
        if (zn) L.push(`The author will notice it as: «${zn}».` + (da && net ? ` Yes if «${da}»; no if «${net}».` : ""));   // v0.4.52: признак — по желанию
        else if (da && net) L.push(`Yes if «${da}»; no if «${net}».`);
      } else if (!vq && !sq) {
        const chasti = [ch ? `the feeling: ${ch}` : "", zn ? `the sign: «${zn}»` : "", mo ? `the moment: «${mo}»` : "", da && net ? `yes if «${da}»; no if «${net}»` : ""].filter(Boolean);
        if (chasti.length) L.push("The author's wishes for the question of v1 (from the question workshop; choose the rest yourself and name the question in your reply): " + chasti.join("; ") + ".");
      }
      if (mo && vq === sq) L.push(`Make the moment «${mo}» happen often — several times in a few minutes of play — and make it plain when it happens, so the author can answer.`);
    }
    const per = sk.peremena && typeof sk.peremena === "object" ? sk.peremena : {};
    if (String(per.tekst || "").trim()) {   // v4.26: лист версии — что меняется в следующей версии (ход из 16, по ответу автора)
      L.push(`The change for the next version (from the author's answer to v${per.iz || "?"}` + (String(per.hod || "").trim() ? `; the move «${String(per.hod).trim()}»` : "") + `): ${String(per.tekst).trim()}`);
      const nes = (per.nesyot || []).filter(x => x && typeof x === "object" && String(x.id || "").trim()).slice(0, 8);
      if (nes.length) L.push("Start the next version from the author's tries — new default values of these knobs: " + nes.map(x => `${x.nazv || x.id} = ${x.znach}`).join("; ") + ".");
    }
    const yadro = sk.yadro && typeof sk.yadro === "object" ? sk.yadro : {}, yd = String(yadro.deystvie || "").trim(), yc = String(yadro.chuvstvo || "").trim();
    if (yd || yc) {   // v4.26: ядро вместо столпов — что каждая следующая версия сохраняет
      L.push("The core of this game — keep it in every version (do not break it; if the change would, say why): " + [yd ? `the action «${yd}»` : "", yc ? `the feeling, in the author's words «${yc}»` : ""].filter(Boolean).join("; ") + ".");
      const pr = (yadro.pravila || []).map(x => String(x).trim()).filter(Boolean).slice(0, 6);
      if (pr.length) L.push("Rules learned from versions that broke the core — keep them: " + pr.map(x => `«${x}»`).join(" · ") + ".");
    }
    const stolpy = (sk.stolpy || []).map(x => String(x).trim()).filter(Boolean).slice(0, 3);
    if (stolpy.length && !(yd || yc)) L.push("Pillars — the feelings of this game that must survive every change (do not break them; if a request would, say why): " + stolpy.map(x => `«${x}»`).join(" · ") + ".");   // старые игры со столпами (до v4.26)
    return L.join("\n");
  }

  // весь разговор игры, старые сверху (server.razgovor)
  const ZONY_SLOVAMI = { easy: "too easy", ok: "about right", hard: "too hard" };
  function polosaSlovami(nochi) {   // v4.28: пробная полоска словами — тот же текст, что server.py polosa_slovami
    const poryadok = [], zona = {};
    for (const x of nochi || []) { const e = String(x.eksp || "as built"); if (!poryadok.includes(e)) poryadok.push(e); if (x.zona) zona[e] = ZONY_SLOVAMI[x.zona] || ""; }
    const n = (nochi || []).length;
    return `${n} round${n !== 1 ? "s" : ""} on the test strip: ` + poryadok.map(e => `${e} — ${zona[e] || "not judged"}`).join("; ");
  }
  function razgovor(otzyvy, krome) {
    const out = [];
    for (const z of otzyvy || []) {
      if (z.id && z.id === krome) continue;
      if (["chat", "vpech", "otzyv", "vopros"].includes(z.vid)) {   // v0.4.45: вопрос из окна на игре — помечен словами, а не меткой
        const mt = (z.metki || []).filter(m => m !== TOLKO_OTVET_METKA);
        out.push((z.test ? "- author (test report): " : (z.metki || []).includes(TOLKO_OTVET_METKA) ? "- author (asked on the game): " : "- author: ") + mt.join(" · ") + (mt.length ? " " : "") + String(z.tekst || "").trim()); }
      else if (z.vid === "gen" && z.osnova && z.osnova !== z.versiya) out.push(`- author pressed ⚡ Generate from v${z.osnova} — a branch: back to v${z.osnova}, another road from it` + (z.izmeneniya ? ` (changed: ${z.izmeneniya})` : ""));   // v0.4.48
      else if (z.vid === "gen") out.push("- author pressed ⚡ Generate" + (z.izmeneniya ? ` (changed: ${z.izmeneniya})` : ""));
      else if (z.vid === "opyt") out.push(`- author's experiment on v${z.versiya}: «${z.vopros || ""}» — change: ${z.menyat || ""} — the feeling: ${{ ostalos: "stayed", propalo: "gone", silnee: "stronger" }[z.otmetka] || "—"}`);   // v4.23
      else if (z.vid === "itog") out.push(`- author's answer to v${z.versiya}'s question${z.vopros ? ` «${z.vopros}»` : ""}: ${{ da: "yes", net: "no", otchasti: "partly" }[z.otvet] || "—"}` +
        (z.moment ? ` — the moment: «${z.moment}»` : "") + ((z.istochniki || []).length ? ` (it came from: ${z.istochniki.join(", ")})` : "") +
        ((z.proby || []).length ? ` (his tries without a build: ${z.proby.join("; ")})` : "") + ((z.nochi || []).length ? ` (${polosaSlovami(z.nochi)})` : "") +   // v4.28
        (z.kto === "drugoj" ? " — someone who had not seen it played; the author watched" : ""));   // v4.22, v4.26
      else if (z.vid === "dalshe") out.push((z.svoj ? `- the author's own change after v${z.versiya}: ` : `- next move proposed after v${z.versiya}: «${z.hod || ""}» — `) +
        String(z.peremena || "").trim() + (z.vopros ? ` — next question «${z.vopros}»` : ""));   // v4.26
      else if (z.vid === "otvet" && out.length) out.push((z.nova ? `- you (built v${z.nova}): ` : "- you: ") + String(z.tekst || "").trim());
    }
    return out.join("\n") || "- (nothing yet)";
  }

  // ── сборка и ответ ассистента: одним вызовом, ответ — частями с метками
  const FORMA = n => `You cannot read or write files here: everything you need is in this message, and you answer in ONE message.
When you build v${n}, return exactly these parts, in this order, each starting with its marker line:
=== index.html ===
the complete page of v${n} — one file, everything inside, no network; ALL text in the game in English; keep the toy contract.
=== sudba.json ===
JSON only: {"<exact card name>": {"s": "works" | "label" | "not_built", "how": "one plain line"}, ...} — one entry per card;
add "izmeneno": true to a card whose behaviour in play this build changed.
=== notes ===
one line for your notes on this game: the version, what changed, what you decided.
=== reply ===
first line: what changed in this version in plain words (for v1 — what you built); then a blank line; then what you tell the
author in plain English: what changed and why, what you invented yourself, and what to try in play.`;

  function sborka(n, prezhnyaya, osn) {   // osn — с какой версии (v0.4.48 развилка); номер новой — следующий по линии
    osn = osn || n - 1;
    return `How to build v${n}:
- ${prezhnyaya ? `v${osn}/index.html is in full at the end of this message — copy it and change it.` + (osn !== n - 1 ? ` This is a branch: the author went back to v${osn} and takes another road from it; v${n - 1} stays as it is — do not copy it.` : "") : "Build the first one."}
- If the core mechanic is empty, propose one from the theme, the goal feeling and the cards, and say so in the reply.
- It must fit a 700×500 window.
- Before writing code, follow «Before you build — from card to mechanism» in your role: the spine and what each card must
  do in play; leave out a card you cannot make real, and say so.
- One version answers ONE question: the one in the recipe («The question the next version must answer»), or — if there is
  none — one you choose. Leave out what does not serve it. Name it in your reply on its own line: «Question this version tests: …» — at most 14 words, one condition, something the author can notice in himself while playing.
  Keep the core (or the pillars of an older game), if the recipe has them.
- Give the toy 2–5 switches (toy contract: vyklyuchateli + pereklyuchit) for the mechanics that became separate things; none for
  the base of the game. They let the author take a thing out without a new build.
- Fill the toy's upravlenie (every control: keys or a mouse action, and what it does), cel (the goal in one line, or "" if there is
  none) and vvodnaya (one line: who you are and what is happening). The stand shows them under the game; keep one short line on screen.
- For the test strip (toy contract, v4.28): veshchi — up to 10 things on screen the player acts on or watches, named exactly as the
  game names them; tyazhelee on every knob — "up" or "down", the way that makes the game harder ("" if neither); and at the end of
  every round set poslednyaya to a NEW object with stroka — one short English line of how the round went.
- After building, the label check: would removing each card change how it plays? A card that changes nothing is a label —
  fix it or drop it. A feeling card is never a label: you cannot feel it yourself — in its sudba line say what in this build should
  give it (v0.5.4: the designer shows a feeling «to check in play» until the author's round settles it).
- Check the code by eye: brackets, names, that it opens without errors.`;
  }

  function prilozheno(z) {
    const a = [];
    if (z.versiya) a.push(`about v${z.versiya}`);
    if (z.ruchki && Object.keys(z.ruchki).length) a.push("knobs: " + Object.entries(z.ruchki).map(([k, x]) => `${k}=${x}`).join(", "));
    if (z.test) a.push(`TEST REPORT — the author started and stopped a test session: ${z.test.sek} s in total, ${z.test.aktivno} s with input, ${z.test.bez_vvoda} s without any input (he was away — that is not play)`);
    if (z.itogi) a.push((z.test ? "results of that test play: " : "play results: ") + JSON.stringify(z.itogi));
    return a.length ? "Attached: " + a.join("; ") : "";
  }

  // g — игра: {nazv, istochnik, skelet, versii:[{n}], otzyvy, notes}; z — запрос (как в server.py); dogovor — DOGOVOR.md; prezhnyaya — html последней версии
  // v0.4.45 окно ассистента на игре: «send» — только ответ, тот же текст, что server.py TOLKO_OTVET
  const TOLKO_OTVET_METKA = "answer only — don't build a new version";
  const TOLKO_OTVET = "He writes from the assistant window on the game, while playing this version: answer only — do NOT build, whatever he " +
    "asks. Read the version's code if you need to: say how to play, what a thing does, why it happened, plainly and briefly. " +
    "If something is broken or missing, say in one line what you would change — he builds it himself with «⚡ fix it».";
  function zadanie(g, z, dogovor, prezhnyaya) {
    const v = (g.versii || []).map(x => x.n), posl = v.length ? v[v.length - 1] : 0, n = posl + 1, gen = z.vid === "gen";
    const osn = gen && v.includes(+z.osnova) ? +z.osnova : posl, prilozh = z.prilozhena && v.includes(+z.prilozhena) ? +z.prilozhena : osn;   // v0.4.48
    const obshchee = `Game: «${g.nazv || g.id}». Versions so far: ${v.length}${v.length ? `, latest v${posl}` : ""}.
${g.istochnik ? "Where this game comes from: " + g.istochnik : ""}

The recipe (the author assembled it in the designer):
${zamyselKratko(g.skelet)}
${g.notes ? `\nYour notes on this game so far (your memory of it):\n${g.notes}\n` : ""}`;
    const hvost = `\n\nToy contract (keep it in every version):\n${dogovor}\n` + (prezhnyaya ? `\nv${prilozh}/index.html in full:\n<<<\n${prezhnyaya}\n>>>\n` : "") + "\n" + FORMA(n);
    if (gen) return obshchee + `
The author pressed «⚡ Generate». Build v${n}.
What changed in the design since ${osn ? `v${osn}` : "— (this is the first version)"}: ${z.izmeneniya || "nothing — rebuild using the chat"}
The whole chat in this game, oldest first (the versions you built are marked in it):
${razgovor(g.otzyvy)}
${prilozheno(z)}

${sborka(n, prezhnyaya, osn)}` + hvost;
    return obshchee + `
The whole chat in this game, oldest first:
${razgovor(g.otzyvy, z.id)}

The author writes now: «${String(z.tekst || "").trim()}»
${(z.metki || []).length ? "Tags: " + z.metki.join(", ") : ""}
${prilozheno(z)}

Reply in English (even if he writes in Russian), as his game design assistant. ${(z.metki || []).includes(TOLKO_OTVET_METKA) ? TOLKO_OTVET + " Answer with the part «=== reply ===» only (its first line then is just the start of your answer)." : `If he asks to change, try or build something in
the prototype — build v${n} (rules below) and answer in the parts below. If it is a question, an impression or a thought — do
NOT build: answer with the part «=== reply ===» only (its first line then is just the start of your answer), and if a change
looks worth trying, propose it in one line and ask whether to build it.`}

${(z.metki || []).includes(TOLKO_OTVET_METKA) ? "" : sborka(n, prezhnyaya)}` + hvost;
  }

  function razobrat(t) {   // ответ частями → {html, sudba, notes, novoe, otvet}
    const metki = ["=== index.html ===", "=== sudba.json ===", "=== notes ===", "=== reply ==="], poz = metki.map(m => t.indexOf(m));
    const chast = k => { if (poz[k] < 0) return ""; const nach = poz[k] + metki[k].length;
      const dal = poz.filter((p, j) => j !== k && p > poz[k]); return t.slice(nach, dal.length ? Math.min(...dal) : t.length).trim(); };
    let html = chast(0); if (html.startsWith("```")) html = html.split("\n").slice(1).join("\n").replace(/```\s*$/, "").trim();
    let sudba = null; try { sudba = JSON.parse(chast(1).replace(/^```(json)?/, "").replace(/```\s*$/, "").trim()); } catch (e) {}
    let otvet = poz[3] >= 0 ? chast(3) : t.trim();
    const novoe = html ? otvet.split("\n")[0].trim() : "";
    if (html) otvet = otvet.split("\n").slice(1).join("\n").trim() || novoe;
    return { html: /<html|<!doctype/i.test(html) ? html : "", sudba: sudba && typeof sudba === "object" ? sudba : null, notes: chast(2), novoe, otvet };
  }

  // ── черновик из слов и три карты (server.chernovik_zadanie / chernovik_utochnit / ideya_zadanie)
  const CHERNOVIK_ROL = `You help a person start a game in a game designer. They wrote, in their own words, what their game is about.
Your job: turn their words into a draft recipe made of patterns from the Björk & Holopainen catalog (list below), so that
they can correct it. Rules:
- Keep their idea: every card must come from something in their words.
- Every choice gets a reason (at most 20 words, plain English) that starts from their words — quote two or three of them.
- If their words do not say what the player's hands do, propose a core action and mark it as proposed.
- The prototype is a small game in one browser window, for one player, unless their words say otherwise.
- Use only exact pattern names from the list. Each line of the list: name | MDA layer | part of the game.`;
  const katalogStroki = () => P.filter(p => !p.stub).map(p => `${p.en} | ${SLOJ_EN[p.sloy]} | ${p.el || ""}`).join("\n");
  const SLOY_VOPROS_EN = { aes: "nothing yet says what the player should feel — what feeling would carry their idea?",
    dyn: "nothing happens in play yet — what in play would make the player feel what the machine's feelings say?",
    mech: "no rule makes it happen yet — what rule would make the machine's dynamics happen?" };
  const VOPROS_EN = { objectives: "the game has no objective — what is the player trying to do?",
    procedures: "the hands do nothing — what does the player actually do?",
    conflict: "nothing gets in the way — nothing is at stake", outcome: "the game has no ending — when is it over?" };

  function chernovikZadanie(tekst, sk, chast, krome, kandidaty) {
    const est = kartySkeleta(sk || {}).map(p => p.en), meh = sk ? String(((sk.shagi || [])[3] || {}).x || "") : "";
    if (chast) {
      const vid = chast.startsWith("vid:") ? MDA_IMENA.indexOf(chast.slice(4)) : null, sloy = chast.startsWith("sloy:") ? chast.slice(5) : null;
      const kand = new Set(kandidaty || []), kr = new Set(krome || []), stroki = [];
      P.forEach((p, i) => {
        if (p.stub || kr.has(p.en) || est.includes(p.en)) return;
        if (sloy) { if (!kand.has(p.en)) return; }
        else if ((vid === null && p.el !== chast && p.el2 !== chast) || (vid !== null && !(p.vd || []).some(v => v[0] === vid))) return;
        const sv = [];
        for (const n of est) { const j = IDX_P[n], f = poch("i", `${i},${j}`) || poch("i", `${j},${i}`);
          if (p.inst.includes(j) || P[j].inst.includes(i)) sv.push(n + (f ? ` (${f})` : "")); }
        stroki.push(`- ${p.en} [${SLOJ_EN[p.sloy]} · ${p.el}${p.el2 ? " · also " + p.el2 : ""}] — ${p.gl_en || ""}` + (sv.length ? `\n    linked in the catalog to the machine's: ${sv.join("; ")}` : ""));
      });
      const vopros = sloy ? SLOY_VOPROS_EN[sloy] : vid === null ? (VOPROS_EN[chast] || chast) : `nothing in the machine gives the player «${chast.slice(4)}» (${D.mda[vid][3]}) — the kind of fun they pinned`;
      const sloyHvost = sloy ? ` (the layer «${SLOJ_EN[sloy]}»)` : vid === null ? ` (the part «${chast}»)` : "";
      return `${CHERNOVIK_ROL}

THEIR WORDS: «${tekst}»
THE MACHINE NOW: ${est.join(", ") || "no cards"}; core action: ${meh || "none"}.
The machine asks: ${vopros}${sloyHvost}.
Offer exactly 3 patterns from the list (fewer only if the list is shorter) that would make their idea a game here — different from each other, so
the choice means something. Prefer ones the catalog links to the machine (a wire), but never one that betrays their words.
Reason: one plain sentence from their words — what it would add.
Answer with JSON only, no prose, no code fence:
{"suggest": [{"name": "...", "why": "..."}, {"name": "...", "why": "..."}, {"name": "...", "why": "..."}]}

${sloy ? `PATTERNS ON THE FRONTIER — ${SLOJ_EN[sloy]} that can cause what is already in the machine (or the whole layer, if nothing wires in yet)` : vid === null ? `PATTERNS OF THE PART «${chast}»` : `FEELINGS THAT ARE FORMS OF «${chast.slice(4)}»`}:
${stroki.join("\n")}
`;
    }
    return `${CHERNOVIK_ROL}

THEIR WORDS: «${tekst}»

Make the draft:
- title: a short name for the game, 2–4 plain English words, no quotes (it becomes the game’s name; the player can change it);
- goal: 1–2 of the eight kinds of fun in MDA (sensation, fantasy, narrative, challenge, fellowship, discovery, expression,
  submission) and one reason;
- core: the one action the player repeats, starting with its verb (their words, or your proposal — then core_proposed is true; never write «Proposed» in the text, the flag says it);
- controls: "mouse", "keyboard", "both" or "" — by the action (mouse to point, place, drag; keyboard to move a body);
- cards: 8–10 CANDIDATE patterns that could carry their idea, each with a reason (a second step will read what each one
  means and keep the 4–7 that fit best — so cast a wide but relevant net).
Then check the parts of the game your candidates leave empty. Count procedures as filled when there is a core action. For
each of objectives, procedures, conflict, outcome that stays empty, suggest 1–2 patterns OF THAT PART that fit their words.
Answer with JSON only, no prose, no code fence:
{"title": "...", "goal": ["..."], "goal_why": "...", "core": "...", "core_proposed": true, "controls": "...",
 "cards": [{"name": "...", "why": "..."}], "gaps": {"<part>": [{"name": "...", "why": "..."}]}}

CATALOG:
${katalogStroki()}
`;
  }

  function chernovikUtochnit(tekst, o1) {
    const ok = x => x && typeof x === "object" && PO_IMENI[x.name];
    const vGaps = Object.values(o1.gaps || {}).flatMap(l => l || []);
    const imena = [...new Set([...(o1.cards || []).filter(ok).map(x => x.name), ...vGaps.filter(ok).map(x => x.name)])];
    const pochemu1 = {}; (o1.cards || []).filter(x => x && typeof x === "object").forEach(x => { pochemu1[x.name] = x.why || ""; });
    vGaps.filter(x => x && typeof x === "object").forEach(x => { if (!(x.name in pochemu1)) pochemu1[x.name] = x.why || ""; });
    const kand = imena.map(n => { const p = PO_IMENI[n];
      return `- ${n} [${SLOJ_EN[p.sloy]} · part of the game: ${p.el || "?"}] — ${p.gl_en || ""}` + (p.nz ? `\n    needs, to really work in play: ${p.nz}` : "") +
        (p.yr ? `\n    a label (fake) when: ${p.yr}` : "") + (pochemu1[n] ? `\n    first step's reason: ${pochemu1[n]}` : ""); });
    const sv = [];
    for (const a of imena) {
      for (const j of PO_IMENI[a].inst) { const b = P[j].en; if (imena.includes(b) && b !== a) { const f = poch("i", `${IDX_P[a]},${j}`); sv.push(`- ${a} → ${b}` + (f ? `: ${f}` : "")); } }
      for (const j of PO_IMENI[a].conf) { const b = P[j].en; if (imena.includes(b) && IDX_P[a] < j) sv.push(`- ${a} ✕ ${b} (they work against each other)`); }
    }
    return `${CHERNOVIK_ROL}

THEIR WORDS: «${tekst}»

A first pass chose these candidates by name: goal ${JSON.stringify(o1.goal || [])}, core action «${o1.core || ""}», controls «${o1.controls || ""}».
Now read what each candidate means and decide which really carry their idea in a small one-screen prototype.

CANDIDATES:
${kand.join("\n")}

HOW THE CANDIDATES ARE LINKED IN THE CATALOG («can cause», and why):
${sv.join("\n") || "- no links between them"}

Rules for the final recipe:
- Keep 4–7 cards. A card is a promise of something that happens in play: keep it only if this toy can make its «needs»
  true; drop a card that would be a label here.
- Prefer cards that hold together — a mechanic that can cause a dynamic that can cause the feeling they want.
- Do not add patterns that are not in the candidates. Keep their words in every reason.
- Re-check the goal, the core action (keep it if it is theirs; if proposed, make it concrete) and the controls.
- For objectives, procedures, conflict, outcome left empty by your final cards (procedures counts as filled when there is a
  core action), suggest 1–2 candidates of that part, if there are any.
- For each candidate you leave out, say in one plain line why — what it really means, so the person learns from it.
Answer with JSON only, no prose, no code fence:
{"goal": ["..."], "goal_why": "...", "core": "...", "core_proposed": true, "controls": "...",
 "cards": [{"name": "...", "why": "..."}], "gaps": {"<part>": [{"name": "...", "why": "..."}]},
 "dropped": [{"name": "...", "why": "..."}]}
`;
  }

  // петля опытов (v4.22): три вопроса для следующей версии — тот же текст, что server.py voprosy_zadanie
  function voprosyZadanie(g, sk) {
    const v = (g.versii || []), pv = v.length ? v[v.length - 1] : null, posl = pv ? pv.n : 0;
    const sud = Object.entries((pv && pv.sudba) || {}).filter(([, x]) => x && typeof x === "object").slice(0, 14).map(([k, x]) => `- ${k}: ${x.s} — ${x.how || ""}`);
    const it = [...(g.otzyvy || [])].reverse().find(z => z.vid === "itog" && z.versiya === posl);
    const hvost = razgovor(g.otzyvy).split("\n").slice(-8).join("\n");
    return `You help the author of a game prototype pick ONE question for the next version (v${posl + 1}) to answer.
A prototype answers one question as cheaply as possible: build the smallest thing, play it, decide (Houde & Hill; Zimmerman:
test, analyze, refine). A good question can be answered by playing that version for a few minutes and tests one thing: ONE condition, at
most 14 words, plain English, about something the author can notice in himself while playing — do I hesitate? do I freeze?
do I want another round? Like «Does <what the player does> give <a feeling> when <one condition>?»

Game: «${g.nazv || g.id}». Versions so far: ${v.length}.
The recipe:
${zamyselKratko(sk || g.skelet)}
${sud.length ? `What each brick became in v${posl}:\n` + sud.join("\n") : ""}
${it ? `The author's answer to v${posl}'s question${it.vopros ? ` «${it.vopros}»` : ""}: ${{ da: "yes", net: "no", otchasti: "partly" }[it.otvet] || "—"}${it.moment ? `; the moment: «${it.moment}»` : ""}${(it.istochniki || []).length ? `; it came from: ${it.istochniki.join(", ")}` : ""}` : ""}
The last messages in this game's chat:
${hvost}

Return JSON only, no other text: {"questions": [{"q": "...", "from": "..."}, {"q": "...", "from": "..."}, {"q": "...", "from": "..."}]}
— three different questions:
1) the most direct next step — from the author's last answer and moment if there is one (after «no», ask what would make it appear; after «yes», whether it holds); for the first version, from his idea and the core mechanic;
2) one that tests the pillar (or, without pillars, the core feeling) under a new condition: longer play, a second place, more pressure;
3) one about a part of the recipe that is still only a label or not built — or, for the first version, whether the core action is clear without explanation.
"from" — one short plain line: what this question comes from.`;
  }
  // петля опытов (v4.23): три опыта без сборки — тот же текст, что server.py opyty_zadanie
  function opytyZadanie(g, sk, versiya, igrushka) {
    const v = (g.versii || []), pv = v.find(x => x.n === versiya) || v[v.length - 1] || null, n = pv ? pv.n : 0;
    const sud = Object.entries((pv && pv.sudba) || {}).filter(([, x]) => x && typeof x === "object").slice(0, 14).map(([k, x]) => `- ${k}: ${x.s} — ${x.how || ""}`);
    const zv = (pv && pv.zamysel) || {}, it = [...(g.otzyvy || [])].reverse().find(z => z.vid === "itog" && z.versiya === n);
    const R = ((igrushka && igrushka.ruchki) || []).slice(0, 10), V = ((igrushka && igrushka.vyklyuchateli) || []).slice(0, 8);
    return `You help the author of a game prototype run experiments on version v${n} — WITHOUT a new build. Each experiment
changes ONE thing the version already has (a knob value or a switch); he plays and marks whether the feeling stayed, was gone
or got stronger. What kills the feeling is the core (Sid Meier: double it or cut it in half; take a piece out and see what breaks).

Game: «${g.nazv || g.id}».
The recipe:
${zamyselKratko(sk || g.skelet)}
${sud.length ? `What each brick became in v${n}:\n` + sud.join("\n") : ""}
${zv.vopros ? `The question v${n} tested: «${zv.vopros}».` : ""}
${it ? `The author's answer: ${{ da: "yes", net: "no", otchasti: "partly" }[it.otvet] || "—"}${it.moment ? `; the moment: «${it.moment}»` : ""}${(it.istochniki || []).length ? `; it came from: ${it.istochniki.join(", ")}` : ""}` : "The author has not answered yet."}
Knobs of this version (id — name — min..max — now):
${R.map(r => `- ${r.id} — ${r.nazv} — ${r.min}..${r.max} — ${r.znach}`).join("\n") || "- none"}
Switches of this version (id — name — the catalog card it makes real):
${V.map(x => `- ${x.id} — ${x.nazv} — ${x.kirpich || "(invented)"}`).join("\n") || "- none"}

Return JSON only, no other text: {"experiments": [{"q": "...", "change": {"kind": "knob", "id": "<knob id>", "value": 0.5}, "watch": "..."},
{"q": "...", "change": {"kind": "switch", "id": "<switch id>", "value": false}, "watch": "..."}, ...]} — up to three, each about a different thing:
- prefer what the author's moment points to: switch off the thing the moment seems to come from, or halve or double the number behind it;
- "q" — one plain question, at most 16 words; "watch" — what to look at while playing, at most 16 words;
- a knob value is the current value doubled or halved, within min..max; a switch takes a thing out with "value": false;
- use only the ids listed; with no switches, use knobs only.`;
  }
  const opytyIz = o => ((o && o.experiments) || []).filter(c => c && c.change && ["knob", "switch"].includes(c.change.kind) && String(c.q || "").trim()).slice(0, 3)
    .map(c => ({ q: String(c.q).trim().slice(0, 200), watch: String(c.watch || "").trim().slice(0, 200), change: { kind: c.change.kind, id: String(c.change.id || "").slice(0, 60), value: c.change.value } }));
  // разобрать любую игру (v4.25; скелет ../schemas/2026-10-20-razbor-lyuboj-igry.svg): сначала поиск в сети, потом паттерны
  // каталога с источниками — тот же текст, что server.py razbor_zadanie
  function razborZadanie(nazvanie, chuvstvo) {
    const sloi = { mech: "mechanics", dyn: "dynamics", aes: "feelings" };
    const spisok = Object.keys(sloi).map(sl => `${sloi[sl]}: ` + P.filter(p => p.sloy === sl && !p.stub).map(p => p.en).join(" · ")).join("\n");
    return `You take apart a real game for a game designer, so he can build a small grey prototype of its core.
The game: «${nazvanie}».${chuvstvo ? `\nThe author remembers this feeling from playing it: «${chuvstvo}». Look for the patterns behind THAT moment.` : ""}

1. First search the web about this game: its Wikipedia page, reviews, and above all the developers' own words (interviews,
   postmortems, talks, devlogs). Read two to four pages. Use what the pages say; anything you take from memory, mark with an
   empty "source".
2. If you cannot find this game and do not know it well, do not invent anything: answer {"known": false, "reason": "one plain line"}.
3. Otherwise your final answer is JSON only, no other text:
{"known": true,
 "about": "one plain line: what the game is",
 "goal": ["one or two of: sensation, fantasy, narrative, challenge, fellowship, discovery, expression, submission"],
 "goal_why": "one plain line",
 "core": "the one action the player repeats, in plain words",
 "cards": [{"name": "<an exact pattern name from the list below>", "why": "in «${nazvanie}» — what this pattern is in this game, one plain line", "source": "<the url of the page that says it, or empty>"}],
 "question": "the question version 1 answers, at most 14 words: does the grey core give that feeling? e.g. «Does choosing who suffers tonight still hurt in grey?»",
 "sources": [{"title": "...", "url": "..."}]}
"cards" — 4 to 8 patterns that make the core${chuvstvo ? " and the remembered moment" : ""}: the action, what presses on it, what it makes the player feel.
Use only exact names from this list (the Björk & Holopainen catalog of game design patterns):
${spisok}`;
  }
  const jsonSKnown = t => { const s = String(t || ""); let best = null;   // последний объект JSON с полем «known»
    for (let i = s.indexOf("{"); i >= 0; i = s.indexOf("{", i + 1)) { let g = 0;
      for (let j = i; j < s.length; j++) { if (s[j] === "{") g++; else if (s[j] === "}" && --g === 0) { try { const x = JSON.parse(s.slice(i, j + 1)); if (x && typeof x === "object" && "known" in x) best = x; } catch (e) {} break; } } }
    if (!best) throw new Error("no answer in JSON — try again"); return best; };
  const razborIz = o => {
    if (!o || o.known === false) return { known: false, reason: String((o && o.reason) || "").slice(0, 300) };
    const cards = [], est = new Set();
    for (const c of o.cards || []) if (c && PO_IMENI[c.name] && !est.has(c.name)) { est.add(c.name); cards.push({ name: c.name, why: String(c.why || "").trim().slice(0, 300), source: String(c.source || "").trim().slice(0, 400) }); }
    const mda = D.mda.map(m => m[0]);
    return { known: cards.length > 0, reason: cards.length ? "" : "no catalog pattern matched", about: String(o.about || "").trim().slice(0, 300),
      goal: (o.goal || []).filter(g => mda.includes(g)).slice(0, 2), goal_why: String(o.goal_why || "").trim().slice(0, 300), core: String(o.core || "").trim().slice(0, 400),
      cards: cards.slice(0, 8), question: String(o.question || "").trim().slice(0, 200),
      sources: (o.sources || []).filter(x => x && /^https?:/.test(String(x.url || ""))).slice(0, 10).map(x => ({ title: String(x.title || x.url).slice(0, 160), url: String(x.url).slice(0, 400) })) };
  };
  // v4.26 — лист версии: один ход «что меняется дальше» — тот же список и текст, что server.py HODY, dalshe_zadanie
  const HODY = [
    ["Cut it for good", "switching a thing off changed nothing or made it better — remove it for good"],
    ["Add one thing for what's missing", "his sentence names one lack — add one thing for it"],
    ["Break the order that always wins", "one way of playing always wins (the same order every time) — give it a price"],
    ["Show why it happened", "it felt random or unfair, or he did not see why — tie the result to a choice he knew he made"],
    ["Make it easier to learn", "someone else did not get it — slow the start so the first minute shows the core"],
    ["Add the next layer", "the core holds and one of a goal, pressure or an end is missing — add that one"],
    ["Put it in a new place", "the moment worked — the same core in a new situation (a second place, a longer round) to see if it holds"],
    ["Turn the failure into a rule", "a version broke the core and the cause fits in one sentence — a rule every later version keeps"],
    ["Keep what you did that wasn't planned", "he played in a way no rule asked for and it felt good — make it part of the game"],
    ["Make a smaller version", "one play is too long or too busy to judge — shorter, fewer things, one situation"],
    ["Borrow from another game", "he asks how others do it, or he is stuck — lift one part from a game that solved it"],
    ["Fix what the build got wrong", "the cause is in the code, not in his design — the game blocks what it intends"],
    ["Let someone else play", "the core is written, or held in a new place — no build: someone who has not seen it plays while he watches"],
    ["Try another core beside this one", "«no» again and again while finding the core — a new game from the same idea with another main action"],
  ];
  const HOD_IMENA = HODY.map(h => h[0]), STADII = ["Find the core", "Grow it into a game", "Ready"];
  const DRUGOJ_VOPROS = "Does someone who hasn't seen it get it without a word from me?";
  function dalsheZadanie(g, sk, versiya, kto, stadiya, neYadro) {
    const v = (g.versii || []), pv = v.find(x => x.n === versiya) || v[v.length - 1] || null, n = pv ? pv.n : 0;
    const sud = Object.entries((pv && pv.sudba) || {}).filter(([, x]) => x && typeof x === "object").slice(0, 14).map(([k, x]) => `- ${k}: ${x.s} — ${x.how || ""}`);
    const zv = (pv && pv.zamysel) || {}, K = kto === "drugoj" ? "drugoj" : "ya";
    const it = [...(g.otzyvy || [])].reverse().find(z => z.vid === "itog" && z.versiya === n && (z.kto || "ya") === K) || null;
    const rannie = (g.otzyvy || []).filter(z => z.vid === "itog" && z !== it).slice(-8);
    const s0 = sk || g.skelet || {}, sk2 = Object.fromEntries(Object.entries(s0).filter(([k]) => k !== "vopros" && k !== "peremena"));
    const st = stadiya === 0 || stadiya === 1 ? stadiya : 0, yadro = s0.yadro && typeof s0.yadro === "object" ? s0.yadro : {};
    const vopros = (it && it.vopros) || zv.vopros || "", otv = { da: "yes", net: "no", otchasti: "partly" };
    return `You help the author of a game prototype decide what changes in the next version. He played v${n} and answered its question.
One version answers one question (Zimmerman: test, analyze, refine). He picks the move himself, from a carousel: order ALL the moves
below by how well they fit — by what his sentence and his tries show, not by the yes or no alone — best first (the first is your
proposal), and for EACH move say the change concretely for THIS game, in one sentence — the ones that fit less too: he compares them.

Game: «${g.nazv || g.id}». Versions so far: ${v.length}. Stage: «${STADII[st]}».
${yadro.deystvie || yadro.chuvstvo ? `The core is written: the action «${yadro.deystvie || ""}»; the feeling «${yadro.chuvstvo || ""}».` : "The core is not written yet."}
The recipe:
${zamyselKratko(sk2)}
${sud.length ? `What each brick became in v${n}:\n` + sud.join("\n") : ""}
v${n}'s question: «${vopros || "not recorded"}».
${K === "drugoj" ? "Who played: someone who had not seen it; the author watched without helping." : "Who played: the author himself."}
${it ? `The answer: ${otv[it.otvet] || "—"}` + (it.moment ? ` — «${it.moment}»` : "") + (it.vpech ? `. His impressions: «${it.vpech}»` : "") + ((it.proby || []).length ? `. His tries without a build: ${it.proby.join("; ")}` : "") + ((it.nochi || []).length ? `. Before answering, ${polosaSlovami(it.nochi)}` : "") + "." : "The author has not answered yet."}
Earlier answers:
${rannie.map(z => `- v${z.versiya}` + (z.kto === "drugoj" ? " (someone else)" : "") + ` · ${otv[z.otvet] || "—"}` + (z.moment ? ` — «${z.moment}»` : "")).join("\n") || "- none"}
${neYadro ? "The author says the moment is not yet the same in two versions: propose a move that tests the moment again — «Put it in a new place» unless his words point elsewhere." : ""}

The moves (use the name exactly):
${HODY.map(([h, k]) => `- ${h} — ${k}`).join("\n")}

- In «Find the core» prefer moves that find where the moment comes from; after «yes» order by his words — growing it («Add the next layer»)
  and a new situation («Put it in a new place») are equal options; no version just to confirm the core.
- In «Grow it into a game» prefer «Add the next layer», «Put it in a new place», «Turn the failure into a rule», «Let someone else play».
- If someone else played and did not get it — «Make it easier to learn».
- «Fix what the build got wrong» only when his words or the brick fates show the code blocks what the game intends.
- «Let someone else play» needs no build: the author exports the page and watches.

Return JSON only, no other text: {"moves": [{"move": "...", "change": "...", "because": "...", "question": "...", "rule": ""}, ...]} —
every move of the list exactly once, best first;
- "change": one sentence, at most 30 words, concrete for this game — what the builder changes in the next version;
- "because": at most 16 words — what in the author's words or a number of the game points to this move; never invent; "" if nothing does;
- "question": the next version's question — at most 14 words, one condition, something he can notice in himself while playing;
  for «Let someone else play»: «${DRUGOJ_VOPROS}»;
- "rule": only for «Turn the failure into a rule» — the rule in at most 12 words; otherwise "".`;
  }
  function dalsheIz(o) {   // v0.4.39: все ходы по порядку — карусель лотка 5; первый — предложение, он же сверху; прежний ответ с одним ходом тоже читается
    const odin = x => { const hod = String((x && x.move) || "").trim(); if (!HOD_IMENA.includes(hod)) return null;
      return { hod, peremena: String(x.change || "").trim().slice(0, 300), potomu: String(x.because || "").trim().slice(0, 200),
        vopros: hod === "Let someone else play" ? DRUGOJ_VOPROS : String(x.question || "").trim().slice(0, 200),
        pravilo: hod === "Turn the failure into a rule" ? String(x.rule || "").trim().slice(0, 140) : "" }; };
    const hody = [], byl = new Set();
    for (const x of (o && Array.isArray(o.moves) ? o.moves : [o])) { const h = odin(x); if (h && !byl.has(h.hod)) { byl.add(h.hod); hody.push(h); } }
    if (!hody.length) throw new Error("the assistant named no move from the list");
    return Object.assign({}, hody[0], { hody });
  }
  function masterskayaZadanie(g, sk) {   // v4.32: мастерская вопроса — тот же текст, что server.py masterskaya_zadanie
    sk = sk || {}; const shagi = (sk.shagi || []).concat(Array(9).fill({}));
    const ruki = String((shagi[3] || {}).x || "").trim(), karty = (sk.karty || []).map(String).join(", ") || "none yet";
    const mda = (((shagi[0] || {}).k) || []).filter(j => Number.isInteger(j) && j >= 0 && j < D.mda.length).map(j => D.mda[j][0]).join(", ") || "none pinned";
    const ochem = String(sk.ochem || "").trim() || "not written yet";
    return `You help the author of a game prototype make the question for the FIRST version (v1), before it is built.
Read the author's idea and machine and propose, in plain English:
- "actions": 2–3 short phrases for what the player does moment to moment — each 2–6 words, starting with a verb in -ing, like «sneaking past the guard» — from the main action;
- "things": up to 10 things, beings and places named in the idea or the main action — in the author's own words, with the article, like «the key», «the guard»;
- "moments": 5 moments in play — each a short clause that can follow «When …», like «the guard turns away»; each names at least one of the things, holds one condition, and says what happens, not a feeling;
- "ward": the being or thing the player looks after — one of the things — or "" if there is none.
The idea: «${ochem}».
The main action (✋ the hands): «${ruki || "not written yet"}».
Bricks of the machine (patterns from the Björk & Holopainen catalog): ${karty}.
Kinds of fun pinned on the roof (MDA): ${mda}.
Return JSON only, no other text: {"actions": ["..."], "things": ["..."], "moments": ["..."], "ward": "..."}`;
  }
  const masterskayaIz = o => {   // v4.32: ответ ассистента для мастерской — в границах (как server.py masterskaya_iz)
    o = o && typeof o === "object" ? o : {};
    const sp = (k, n, m) => (Array.isArray(o[k]) ? o[k] : []).filter(x => typeof x === "string" && x.trim()).map(x => x.trim().slice(0, m)).slice(0, n);
    const moment = x => { x = x.replace(/^(when|while|as)\s+/i, "").replace(/[.?!]+$/, "").trim(); return /^(The|A|An)\s/.test(x) ? x[0].toLowerCase() + x.slice(1) : x; };
    const veshchi = sp("things", 12, 40), ward = String(o.ward || "").trim().slice(0, 40);
    return { actions: sp("actions", 3, 60), things: veshchi, moments: sp("moments", 6, 120).map(moment).filter(Boolean), ward: veshchi.includes(ward) ? ward : "" };
  };
  const voprosyIz = o => ((o && o.questions) || []).filter(x => x && String(x.q || "").trim()).slice(0, 3).map(x => ({ q: String(x.q).trim().slice(0, 200), from: String(x.from || "").trim().slice(0, 120) }));

  function ideyaZadanie() {
    const t = D.temy[Math.floor(Math.random() * D.temy.length)], m = D.mda[Math.floor(Math.random() * D.mda.length)];
    return [{ tema: `${t.en} (Ludum Dare ${t.ld})`, fun: m[0] }, `Invent one idea for a small game — the kind a person would type into «What is your game about?».
Seeds (use them loosely, do not name them): the jam theme «${t.en}» and the kind of fun «${m[0]}» (${m[3]}).
Write 1–2 sentences, 20–40 words, plain everyday English: who the player is, where, what happens, and the mood. Concrete and a
little surprising; no genre labels, no game-design terms, no combat unless the seeds ask for it. It must fit one browser window.
Answer with JSON only, no prose, no code fence: {"idea": "..."}`];
  }

  // ответ черновика → то, что страница получает от /api/chernovik (server.py: чистка имён, обрезка, только свои части)
  const chistitKartu = x => x && typeof x === "object" && PO_IMENI[x.name] ? { name: x.name, why: String(x.why || "").slice(0, 300) } : null;
  function chernovikOtvet(o, chast, kandidaty, shag2) {
    if (chast) {
      let s = (o.suggest || []).map(chistitKartu).filter(Boolean).slice(0, 3);
      if (kandidaty) s = s.filter(k => kandidaty.includes(k.name));
      if (chast.startsWith("vid:")) { const vj = MDA_IMENA.indexOf(chast.slice(4)); s = s.filter(k => (P[IDX_P[k.name]].vd || []).some(v => v[0] === vj)); }
      return { suggest: s };
    }
    const gaps = {};
    for (const [c, l] of Object.entries(o.gaps || {})) if (VAZHNYE_CHASTI.includes(c)) gaps[c] = (l || []).map(chistitKartu).filter(Boolean).slice(0, 2);
    return { goal: (o.goal || []).filter(g => MDA_IMENA.includes(g)).slice(0, 2), goal_why: String(o.goal_why || "").slice(0, 300),
      core: String(o.core || "").replace(/^\s*(?:\(proposed\)|proposed\s*[:—–-])\s*|\s*\(proposed\)\s*$/gi, "").slice(0, 400), core_proposed: !!o.core_proposed,
      controls: ["mouse", "keyboard", "both"].includes(o.controls) ? o.controls : "",
      cards: (o.cards || []).map(chistitKartu).filter(Boolean).slice(0, shag2 ? 9 : 7), shag2,
      dropped: shag2 ? (o.dropped || []).map(chistitKartu).filter(Boolean).slice(0, 8) : [], gaps };
  }
  const CHASTI_OK = () => [...D.elementy.map(x => x[0]), ...MDA_IMENA.map(m => "vid:" + m), "sloy:aes", "sloy:dyn", "sloy:mech"];

  window.ZADANIYA = { tolkoOtvet: z => (z.metki || []).includes(TOLKO_OTVET_METKA), zamyselKratko, razgovor, zadanie, razobrat, voprosyZadanie, voprosyIz, masterskayaZadanie, masterskayaIz, opytyZadanie, opytyIz, dalsheZadanie, dalsheIz, HODY, STADII, DRUGOJ_VOPROS, razborZadanie, razborIz, jsonSKnown, chernovikZadanie, chernovikUtochnit, ideyaZadanie, chernovikOtvet,
    CHASTI_OK, PO_IMENI, ustanovitPochemu: x => { if (x && x.i) POCHEMU = x; } };
})();
