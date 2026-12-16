//@@ install
(function () {
  const root = document.querySelector('.gk-in');
  const drawer = $('col');
  const titleDialog = $('v44SettingsDialog');
  const cellDialog = $('v44CellDialog');
  const hasFinalQuestion = () => !!(S.fin && String(S.fin.q || '').trim());
  const grades = [
    ['k2', 'K–2', 'Kindergarten–grade 2'],
    ['35', '3–5', 'Grades 3–5'],
    ['68', '6–8', 'Grades 6–8'],
    ['912', '9–12', 'Grades 9–12']
  ];
  let editing = null;
  const renameContextMath = c => {
    if (c && typeof c.name === 'string') c.name = c.name.replace(/word problems?$/i, 'Math in context');
  };
  const useGenBase = useGen;
  useGen = function (key) {
    useGenBase(key);
    S.cats.forEach(renameContextMath);
  };
  const setKindBase = setKind;
  setKind = function (category, kind) {
    setKindBase(category, kind);
    renameContextMath(category);
  };
  if (isGen()) S.cats.forEach(renameContextMath);
  const tipBase = tip;
  tip = function (text, undo) {
    tipBase(text, undo);
    $('v44Restore').hidden = !undoSnap;
  };

  function openQuestions(focusId) {
    root.classList.add('questions-open');
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Questions and answers');
    const target = focusId ? $(focusId) : drawer.querySelector('button:not(:disabled), input:not(:disabled), textarea:not(:disabled)');
    if (target) requestAnimationFrame(() => target.focus({preventScroll: true}));
  }

  function closeQuestions() {
    if (!root.classList.contains('questions-open')) return;
    root.classList.remove('questions-open');
    drawer.setAttribute('role', 'complementary');
    drawer.removeAttribute('aria-modal');
    $('v44Questions').focus({preventScroll: true});
  }

  function rowFor(ci, r) {
    return document.querySelector('#qlist .qr[data-k="' + ci + '-' + r + '"]');
  }

  function openTitleDialog() {
    if (live) return;
    $('v44TitleInput').value = S.title || '';
    const finalToggle = $('v44FinalOn');
    const hasFinal = hasFinalQuestion();
    finalToggle.checked = hasFinal && S.finalOn !== false;
    finalToggle.disabled = !hasFinal;
    $('v44FinalHelp').textContent = hasFinal
      ? 'Optional. Turn it off to end after the last square.'
      : 'Add a final question in Questions to include this round.';
    titleDialog.showModal();
    $('v44TitleInput').focus();
    $('v44TitleInput').select();
  }

  function saveTitle() {
    $('titleIn').value = $('v44TitleInput').value;
    $('titleIn').dispatchEvent(new Event('input', {bubbles: true}));
  }

  function syncFinal() {
    S.finalOn = $('v44FinalOn').checked;
    const row = $('qlist').querySelector('.qcat.fin');
    if (row) row.hidden = !S.finalOn;
    afterChange();
    buildList();
  }

  function openCell(ci, r) {
    if (live) return;
    editing = {ci, r};
    selTile(ci, r);
    const c = cat(ci), t = tile(ci, r), row = rowFor(ci, r);
    $('v44CellHead').textContent = (c.name || 'Category ' + (ci + 1)) + ' · ' + val(r);
    $('v44CellQuestion').value = t.q;
    $('v44CellAnswer').value = t.a;
    $('v44CellNew').textContent = isGen() ? 'Another math problem' : S.ait ? 'Another question on this topic' : 'Another question';
    $('v44CellNew').disabled = !row || !row.querySelector('.die') || row.querySelector('.die').disabled;
    cellDialog.showModal();
    $('v44CellQuestion').focus();
  }

  function updateCell() {
    if (!editing) return;
    const {ci, r} = editing, t = tile(ci, r), row = rowFor(ci, r);
    t.q = $('v44CellQuestion').value;
    t.a = $('v44CellAnswer').value;
    delete t.g;
    delete t.ai;
    if (row) {
      setRow(row, t);
      qbtns(ci, r, row);
    }
    mine();
    afterChange();
  }

  async function makeAnotherCellQuestion() {
    if (!editing) return;
    const {ci, r} = editing, row = rowFor(ci, r), die = row && row.querySelector('.die');
    if (!die || die.disabled) return;
    $('v44CellNew').disabled = true;
    await rollLine(ci, r, row, die);
    const t = tile(ci, r);
    $('v44CellQuestion').value = t.q;
    $('v44CellAnswer').value = t.a;
    $('v44CellNew').disabled = !row.querySelector('.die') || row.querySelector('.die').disabled;
  }

  function updateSourceButtons() {
    $('v44Math').setAttribute('aria-pressed', String(isGen()));
    $('v44Topic').setAttribute('aria-pressed', String(!isGen() && !!S.ait));
    $('v44Own').setAttribute('aria-pressed', String(!isGen() && !S.ait && !S.sample));
    $('v44Ready').setAttribute('aria-pressed', String(!!S.sample && !isGen()));
    $('v44Questions').textContent = 'Questions · ' + filled() + '/' + (S.nc * S.nr);
    $('v44Restore').hidden = !undoSnap;
  }

  renderSegs = function () {
    const list = isGen()
      ? BANDS.map(([v, label, note]) => [v, 'Grades ' + label, note])
      : grades;
    seg('whoSeg', list, S.band, v => {
      if (v === S.band) return;
      if (isGen()) {
        const old = snap();
        S.band = v;
        S.who = BAND_WHO[v] || 'teens';
        useGen('gen-' + v);
        buildList();
        afterChange();
        tip('Fresh math problems for grades ' + bandName() + '.', old && !old.sample ? old : null);
      } else {
        S.band = v;
        S.who = v === 'k2' || v === '35' ? 'kids' : 'teens';
        source('who');
      }
    });
    $('whoSeg').setAttribute('aria-label', 'Grade band');
    $('whenLbl').textContent = WHEN_SHORT[S.when] || 'Any day';
    $('sizeLbl').textContent = S.nc + ' × ' + S.nr + ' · ' + val(0) + '–' + val(S.nr - 1);
    updateSourceButtons();
    drawDice();
    if (PAN) {
      const p = $(PANELS[PAN][0]), a = document.activeElement;
      if (!(a && a.tagName === 'INPUT' && p.contains(a))) {
        const i = [...p.querySelectorAll('button, input')].indexOf(a);
        drawPanel(); place();
        if (i >= 0) {
          const n = p.querySelectorAll('button, input')[i];
          if (n) n.focus({preventScroll: true});
        }
      }
    }
  };

  cellClick = function (ci, r) { openCell(ci, r); };
  closeCell = function () {
    if (cellDialog.open) cellDialog.close();
    editing = null;
  };
  drawDice = function () {
    const d = $('dice'), ai = !isGen() && !!S.ait && !!window.FunclassAI;
    if (d.dataset.ai !== String(ai)) {
      d.dataset.ai = String(ai);
      d.innerHTML = ai ? window.FunclassAI.dice : DIE_ICON;
      d.classList.toggle('ai', ai);
    }
    d.title = isGen() ? 'Fresh math problems for grades ' + bandName() + ' (Space)'
      : ai ? 'New questions on “' + S.ait + '” (Space)'
      : 'New questions for the same topic (Space)';
    d.setAttribute('aria-label', d.title);
    const help = $('diceHelp');
    if (help) help.textContent = isGen() ? 'Fresh problems for this grade.'
      : S.ait ? 'Fresh questions on “' + S.ait + '”.'
      : 'New questions from the same ready board.';
  };

  $('v44Math').addEventListener('click', () => {
    closeCell();
    closeQuestions();
    if (isGen()) return;
    const previousBand = S.band;
    const unsupportedGrade = !BANDS.some(b => b[0] === previousBand);
    const old = filled() || hasFin() ? snap() : null;
    S.subj = 'math';
    if (!BANDS.some(b => b[0] === S.band)) S.band = '68';
    S.who = BAND_WHO[S.band] || 'teens';
    useGen('gen-' + S.band);
    buildList();
    afterChange();
    closeQuestions();
    setView('board');
    tip('A fresh set of grade-level math problems is ready.', old);
    if (unsupportedGrade) $('v44Status').textContent = 'Math problems currently cover grades K–8; showing grades 6–8.';
  });

  $('v44Topic').addEventListener('click', () => {
    closeCell();
    $('paster').hidden = true;
    if (!$('aiTopic')) return;
    openQuestions('aiTopic');
    $('v44Status').textContent = 'The current board stays until you write the topic questions.';
  });

  $('v44Own').addEventListener('click', () => {
    closeCell();
    openQuestions();
    if ($('paster').hidden) $('pasteBtn').click();
    requestAnimationFrame(() => $('pasteTxt').focus({preventScroll: true}));
    $('v44Status').textContent = 'Paste your questions or edit them one at a time.';
  });

  $('v44Ready').addEventListener('click', () => {
    closeCell();
    const old = filled() || hasFin() ? snap() : null;
    S.subj = '';
    S.ait = '';
    S.who = S.band === 'k2' || S.band === '35' ? 'kids' : S.band === '912' ? 'adults' : 'teens';
    useSample(sampleKey(S.who, S.when));
    buildList();
    afterChange();
    closeQuestions();
    setView('board');
    tip('A ready board is loaded for grades ' + bandName() + '.', old);
  });

  $('v44Questions').addEventListener('click', () => {
    if (root.classList.contains('questions-open')) closeQuestions();
    else openQuestions();
  });
  $('v44CloseQuestions').addEventListener('click', closeQuestions);
  $('pTitle').addEventListener('click', openTitleDialog);
  $('v44TitleInput').addEventListener('input', saveTitle);
  $('v44FinalOn').addEventListener('change', syncFinal);
  $('v44SettingsDone').addEventListener('click', () => titleDialog.close());
  $('v44TitleCancel').addEventListener('click', () => titleDialog.close());
  $('v44CellQuestion').addEventListener('input', updateCell);
  $('v44CellAnswer').addEventListener('input', updateCell);
  $('v44CellNew').addEventListener('click', makeAnotherCellQuestion);
  $('v44CellDone').addEventListener('click', () => cellDialog.close());
  $('v44CellAll').addEventListener('click', () => {
    if (!editing) return;
    const {ci, r} = editing;
    closeCell();
    openQuestions();
    requestAnimationFrame(() => goRow(ci, r));
  });
  $('v44Restore').addEventListener('click', () => $('tipB').click());
  $('aiHost').addEventListener('submit', () => {
    if (isGen()) { S.ati = S.title; S.subj = ''; }
  }, true);
  $('buildBtn').addEventListener('click', () => { S.subj = ''; S.ait = ''; }, true);
  $('buildBtn').addEventListener('click', () => {
    if ($('pasteMsg').classList.contains('ok')) {
      closeQuestions();
      setView('board');
    }
  });
  const putBoardBase = putBoard;
  putBoard = function (data, topic) {
    const result = putBoardBase(data, topic);
    closeQuestions();
    setView('board');
    return result;
  };
  cellDialog.addEventListener('close', () => { editing = null; });
  titleDialog.addEventListener('close', () => { $('pTitle').focus({preventScroll: true}); });
  document.addEventListener('keydown', e => {
    if (!root.classList.contains('questions-open')) return;
    if (e.key === 'Escape') {
      e.preventDefault(); e.stopImmediatePropagation(); closeQuestions(); return;
    }
    if (e.key === 'Tab') {
      const focusable = [...drawer.querySelectorAll('button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled)')]
        .filter(el => el.getClientRects().length);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }, true);
  document.addEventListener('pointerdown', e => {
    const target = e.target instanceof Element ? e.target : null;
    if (root.classList.contains('questions-open') && target && !drawer.contains(target) && !target.closest('.v44-bar')) closeQuestions();
  });
  $('col').setAttribute('aria-label', 'Questions and answers');
  const renderBase = render;
  render = function () {
    renderBase();
    updateSourceButtons();
    $('v44Status').textContent = isGen()
      ? 'Math problems · grades ' + bandName() + ' · ' + S.nc + ' types'
      : S.ait ? 'Topic questions ready · ' + S.ait
      : S.sample ? 'Ready board · ' + S.title
      : 'Your questions · edit any square';
  };
  updateSourceButtons();
})();
