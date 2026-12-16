// Обзорный ролик серии «как устроен Game Prototyper» (раскадровка, третья версия 26.10). Тайминги и все слова — здесь.
// Слова — для чужого зрителя, только короткие заголовки шагов, без поясняющей прозы (слово автора 26.10: «зачем это читать? человек видит
// окошко… самоочевидно»; «first by name, then by… — слишком много прозы»). Что можно показать — показываем.
// Данные шагов — один настоящий прогон идеи про вора через сборку v0.5 (dannye/progon.js; запись — zapisat-progon.mjs).
window.TAKTY = {
  "vremya": { "dver": 0, "s1": 4.0, "s2": 9.5, "s2b": 16.5, "s3": 25.5, "s4": 32.5, "s4b": 39.5, "s5": 47.0, "s6": 51.5, "s7": 61.5, "s7b": 67.0, "s8": 73.0, "konec": 78.5, "dur": 81.0 },
  // темп движений внутри шагов (слово автора 26.10: «очень быстро… не успеваешь понять и прочесть»): 1 — как было, 1.4 — медленнее
  "temp": 1.4,
  "karta": ["your idea", "blocks", "board", "sentence", "build", "play & answer"],
  "slova": {
    "dver": ["Game Prototyper", "turns your game idea into a small game you can play"],
    "s1": "Your idea",
    "s2": "From the catalog to {n} blocks",
    "s2b": "Blocks that fit your words",
    "s3": "The blocks on a board",
    "s4": "The game in one sentence",
    "s4b": "A question to check in play",
    "s5": "Build the first version",
    "s6": "Play, then answer",
    "s7": "Pick what changes",
    "s7b": "Back to the sentence",
    "s8": "Version 2",
    "konec": "Game Prototyper · on itch.io"
  },
  "koloda": ["623 game design patterns", "Staffan Björk & Jussi Holopainen"],
  "koloda_n": 623,
  // одна причина выброшенного — дословный кусок настоящей (прогон E): сцена покажет, только если кусок в ней есть
  "otbros_pokaz": { "name": "Evade", "frag": "Overlaps with Stealth and Line of Sight" },
  "prizrakov": 1,
  "raund": 3.8,
  // форма ответа после раунда — упрощена словом автора 26.10: вопрос · yes / no / partly · одно поле · «Send answer» · ↻ (ещё раунд)
  // кнопка окна ответа ведёт дальше, а не «отправляет» (слово автора 26.10: «как будто вся цель куда-то отправить наш опыт… Нет»)
  "otvet_knopka": "Next →",
  // три числа шага 2б (слово автора 26.10: «краткая форма 623 → 12 → 7»): подписи под числами
  "tri_chisla": ["patterns", "match by name", "fit your game"],
  // короткие подписи «что сейчас происходит» — 1–4 слова у самого действия (слово автора 26.10: «как будто нас бросают в понимание»)
  "metki": { "slova": "from your words", "oborot": "what it is", "chasti": "parts of a game", "svyaz": "can cause", "stroki": "rows become lines",
    "vopros": "line + feeling → question", "sborka": "built from the sentence", "igraesh": "you play", "otvet": "your answer",
    "hod": "what changes", "svet": "the move touches this", "v2": "version 2" },
  // ответ — ПРИМЕР, не опыт игрока (в форме прогона поле пустое); подходит к вопросу формы «…give challenge after a failed try?»
  "otvet_primer": "Caught twice — then I waited in a dark corner for the lamp to pass",
  "sloi": { "mech": 461, "dyn": 119, "aes": 44 }
};
