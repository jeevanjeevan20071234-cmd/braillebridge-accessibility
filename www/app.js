/* Accessibility - BrailleBridge UI Controller (Prompt 3)
 * Top pages: Converter | Learn | Practice | History
 * Offline-first: Text-to-Braille, 6-dot keypad, Learn A-Z cards, Practice Quiz, Last-10 History.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'braillebridge_history_v1';
  var THEME_KEY = 'braillebridge_theme_v2';
  var MAX_HISTORY = 10;
  var THEMES = ['contrast', 'dark', 'light'];
  var THEME_LABELS = {
    contrast: 'Black/Yellow',
    dark: 'Dark',
    light: 'Light'
  };
  var ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  var VISUAL_ORDER = [1, 4, 2, 5, 3, 6];

  var state = {
    page: 'converter', // 'converter' | 'learn' | 'practice' | 'history'
    mode: 'toBraille', // 'toBraille' | 'toText'
    themeIndex: 0,
    largeText: false,
    showCells: true,
    lastResult: { unicode: '', brf: '', cells: [], stats: { characters: 0, brailleCells: 0, raisedDots: 0 } },
    // 6-dot keypad state
    activeDots: [],
    composedText: '',
    b2tNumberMode: false,
    b2tCapitalNext: false,
    // Quiz state
    quizTarget: 'A',
    quizOptions: [],
    quizAnswered: false,
    quizCorrect: 0,
    quizTotal: 0
  };

  var el = {
    body: document.body,
    srStatus: document.getElementById('sr-status'),
    appToast: document.getElementById('app-toast'),
    btnTheme: document.getElementById('btn-theme'),
    themeLabel: document.getElementById('theme-label'),
    btnTextSize: document.getElementById('btn-text-size'),

    // Top Navigation Tabs
    navConverter: document.getElementById('nav-converter'),
    navLearn: document.getElementById('nav-learn'),
    navPractice: document.getElementById('nav-practice'),
    navHistory: document.getElementById('nav-history'),
    pageConverter: document.getElementById('page-converter'),
    pageLearn: document.getElementById('page-learn'),
    pagePractice: document.getElementById('page-practice'),
    pageHistory: document.getElementById('page-history'),

    // Converter Sub-tabs
    tabToBraille: document.getElementById('tab-to-braille'),
    tabToText: document.getElementById('tab-to-text'),
    panelToBraille: document.getElementById('panel-to-braille'),
    panelToText: document.getElementById('panel-to-text'),

    // Text -> Braille
    sourceInput: document.getElementById('source-input'),
    statsPill: document.getElementById('stats-pill'),
    brailleOutput: document.getElementById('braille-output'),
    brfOutput: document.getElementById('brf-output'),
    cellGrid: document.getElementById('cell-grid'),
    btnToggleDots: document.getElementById('btn-toggle-dots'),
    btnSpeak: document.getElementById('btn-speak'),
    btnClear: document.getElementById('btn-clear'),
    speechRate: document.getElementById('speech-rate'),
    rateValue: document.getElementById('rate-value'),
    btnCopyBraille: document.getElementById('btn-copy-braille'),
    btnCopyBrf: document.getElementById('btn-copy-brf'),
    btnDownloadBrf: document.getElementById('btn-download-brf'),
    btnVibrate: document.getElementById('btn-vibrate'),
    btnSave: document.getElementById('btn-save'),
    chkIndicators: document.getElementById('chk-indicators'),
    chkAutoSpeak: document.getElementById('chk-auto-speak'),
    ocrFileInput: document.getElementById('ocr-file-input'),
    btnVoiceInput: document.getElementById('btn-voice-input'),
    ocrStatus: document.getElementById('ocr-status'),

    // 6-Dot Braille -> Text Keypad
    b2tModeBadge: document.getElementById('b2t-mode-badge'),
    previewBraille: document.getElementById('preview-braille'),
    previewLetter: document.getElementById('preview-letter'),
    previewDots: document.getElementById('preview-dots'),
    dotBtns: document.querySelectorAll('.dot-btn'),
    btnAddLetter: document.getElementById('btn-add-letter'),
    btnAddSpace: document.getElementById('btn-add-space'),
    btnDeleteChar: document.getElementById('btn-delete-char'),
    btnClearB2t: document.getElementById('btn-clear-b2t'),
    b2tOutput: document.getElementById('b2t-output'),
    btnSpeakB2t: document.getElementById('btn-speak-b2t'),
    btnCopyB2t: document.getElementById('btn-copy-b2t'),
    pasteBrailleInput: document.getElementById('paste-braille-input'),
    btnDecodePaste: document.getElementById('btn-decode-paste'),

    // Learn
    learnGrid: document.getElementById('learn-grid'),

    // Practice / Quiz
    quizScore: document.getElementById('quiz-score'),
    quizDotMatrix: document.getElementById('quiz-dot-matrix'),
    quizGlyph: document.getElementById('quiz-glyph'),
    quizDotHint: document.getElementById('quiz-dot-hint'),
    quizFeedback: document.getElementById('quiz-feedback'),
    quizOptions: document.getElementById('quiz-options'),
    btnNextQuestion: document.getElementById('btn-next-question'),
    btnQuizHint: document.getElementById('btn-quiz-hint'),
    btnResetScore: document.getElementById('btn-reset-score'),

    // History
    historyList: document.getElementById('history-list'),
    btnClearHistory: document.getElementById('btn-clear-history')
  };

  var toastTimer = null;
  var autoSaveTimer = null;

  function announce(msg) {
    if (!el.srStatus) return;
    el.srStatus.textContent = '';
    setTimeout(function () {
      el.srStatus.textContent = msg;
    }, 25);
  }

  function showToast(msg) {
    announce(msg);
    if (!el.appToast) return;
    el.appToast.hidden = false;
    el.appToast.textContent = msg;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.appToast.hidden = true;
    }, 4000);
  }

  function showBanner(msg) {
    if (el.ocrStatus) {
      el.ocrStatus.hidden = false;
      el.ocrStatus.textContent = msg;
    }
    announce(msg);
  }

  function hideBanner() {
    if (el.ocrStatus) {
      el.ocrStatus.hidden = true;
      el.ocrStatus.textContent = '';
    }
  }

  function vibrate(pattern) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (e) { /* safe fallback */ }
  }

  function applyTheme(theme) {
    el.body.setAttribute('data-theme', theme);
    var label = THEME_LABELS[theme] || 'Black/Yellow';
    el.themeLabel.textContent = label;
    el.btnTheme.setAttribute('aria-label', 'Switch color theme. Currently ' + label + '.');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) { /* ignore */ }
  }

  function createDotMatrixElement(dots, extraClass) {
    var matrix = document.createElement('div');
    matrix.className = 'dot-matrix' + (extraClass ? ' ' + extraClass : '');
    for (var d = 0; d < VISUAL_ORDER.length; d++) {
      var dotNum = VISUAL_ORDER[d];
      var dotEl = document.createElement('span');
      dotEl.className = 'dot' + (dots.indexOf(dotNum) !== -1 ? ' raised' : '');
      matrix.appendChild(dotEl);
    }
    return matrix;
  }

  /* =========================================================
     TOP NAVIGATION: Converter | Learn | Practice | History
     ========================================================= */
  function setPage(page) {
    state.page = page;
    var map = [
      { id: 'converter', btn: el.navConverter, panel: el.pageConverter, label: 'Converter page' },
      { id: 'learn', btn: el.navLearn, panel: el.pageLearn, label: 'Learn Braille A to Z page' },
      { id: 'practice', btn: el.navPractice, panel: el.pagePractice, label: 'Practice Quiz page' },
      { id: 'history', btn: el.navHistory, panel: el.pageHistory, label: 'History page' }
    ];
    for (var i = 0; i < map.length; i++) {
      var active = map[i].id === page;
      map[i].btn.classList.toggle('active', active);
      map[i].btn.setAttribute('aria-selected', String(active));
      map[i].panel.hidden = !active;
      if (active) announce(map[i].label + ' opened.');
    }
    if (page === 'history') {
      renderHistory();
    }
    vibrate(30);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* =========================================================
     CONVERTER SUB-MODE SWITCHING
     ========================================================= */
  function setMode(mode) {
    state.mode = mode;
    var isToBraille = mode === 'toBraille';
    el.tabToBraille.classList.toggle('active', isToBraille);
    el.tabToText.classList.toggle('active', !isToBraille);
    el.tabToBraille.setAttribute('aria-selected', String(isToBraille));
    el.tabToText.setAttribute('aria-selected', String(!isToBraille));
    el.panelToBraille.hidden = !isToBraille;
    el.panelToText.hidden = isToBraille;
    vibrate(30);
    announce(isToBraille ? 'Text to Braille converter selected.' : '6-dot Braille to Text keypad selected.');
  }

  /* =========================================================
     TEXT -> BRAILLE CONVERTER (BIG 6-DOT CELLS)
     ========================================================= */
  function renderCells(cells) {
    el.cellGrid.innerHTML = '';
    if (!state.showCells) {
      el.cellGrid.hidden = true;
      return;
    }
    el.cellGrid.hidden = false;

    if (!cells || cells.length === 0) {
      var empty = document.createElement('p');
      empty.className = 'helper-text';
      empty.textContent = 'Type English text above to see big Braille dots for each letter.';
      el.cellGrid.appendChild(empty);
      return;
    }

    var maxRender = Math.min(cells.length, 120);
    var frag = document.createDocumentFragment();

    for (var i = 0; i < maxRender; i++) {
      var cell = cells[i];
      if (cell.char === '\n') {
        var br = document.createElement('div');
        br.className = 'line-break-pill';
        br.setAttribute('aria-hidden', 'true');
        frag.appendChild(br);
        continue;
      }

      var card = document.createElement('div');
      card.className = 'dot-card';
      card.setAttribute('role', 'listitem');
      card.setAttribute(
        'aria-label',
        cell.label + (cell.dots.length ? ', raised dots ' + cell.dots.join(', ') : ', blank space')
      );

      var matrix = createDotMatrixElement(cell.dots);

      var lbl = document.createElement('div');
      lbl.className = 'dot-char';
      lbl.textContent = cell.source === ' ' ? 'SPACE' : (cell.source || cell.char);

      var meta = document.createElement('div');
      meta.className = 'dot-meta';
      meta.textContent = cell.dots.length ? 'Dots: ' + cell.dots.join(',') : 'No dots';

      card.appendChild(matrix);
      card.appendChild(lbl);
      card.appendChild(meta);
      frag.appendChild(card);
    }

    if (cells.length > maxRender) {
      var note = document.createElement('p');
      note.className = 'helper-text';
      note.textContent = 'Showing first ' + maxRender + ' of ' + cells.length + ' cells. Full Braille text is above.';
      frag.appendChild(note);
    }

    el.cellGrid.appendChild(frag);
  }

  function updateConversion() {
    var text = el.sourceInput.value;
    var res = window.BrailleEngine.convertText(text, {
      includeIndicators: el.chkIndicators.checked
    });
    state.lastResult = res;
    el.brailleOutput.textContent = res.unicode || 'Type text above to see Braille output.';
    el.brfOutput.textContent = res.brf || '—';
    el.statsPill.textContent = res.stats.characters + ' chars • ' + res.stats.brailleCells + ' cells';
    renderCells(text ? res.cells : []);
  }

  function scheduleAutoSaveHistory() {
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(function () {
      var trimmed = el.sourceInput.value.trim();
      if (trimmed) {
        addHistoryItem(trimmed, state.lastResult.unicode, true);
      }
    }, 1200);
  }

  /* =========================================================
     6-DOT BRAILLE -> TEXT KEYPAD
     ========================================================= */
  function getCurrentDotMatch() {
    return window.BrailleEngine.lookupDots(state.activeDots, {
      numberMode: state.b2tNumberMode,
      capitalNext: state.b2tCapitalNext
    });
  }

  function renderDotKeypad() {
    var posLabels = {
      1: 'top left',
      2: 'middle left',
      3: 'bottom left',
      4: 'top right',
      5: 'middle right',
      6: 'bottom right'
    };
    for (var i = 0; i < el.dotBtns.length; i++) {
      var btn = el.dotBtns[i];
      var dotNum = parseInt(btn.getAttribute('data-dot'), 10);
      var isOn = state.activeDots.indexOf(dotNum) !== -1;
      btn.classList.toggle('active', isOn);
      btn.setAttribute('aria-pressed', String(isOn));
      btn.setAttribute(
        'aria-label',
        'Braille Dot ' + dotNum + ', ' + (posLabels[dotNum] || '') + ', ' + (isOn ? 'raised' : 'flat')
      );
      var stateEl = btn.querySelector('.dot-state');
      if (stateEl) stateEl.textContent = isOn ? 'ON' : 'OFF';
    }

    var match = getCurrentDotMatch();
    el.previewBraille.textContent = match.unicode;
    el.previewLetter.textContent = match.type === 'unknown'
      ? 'No match'
      : (match.value === ' ' ? 'Space' : (match.value || match.label));
    el.previewDots.textContent = state.activeDots.length
      ? 'Active dots: ' + state.activeDots.join(', ') + ' — ' + match.label
      : 'Active dots: none (tap dots 1–6)';

    var modeLabel = 'Mode: ';
    if (state.b2tNumberMode) modeLabel += 'Numbers (1–9, 0)';
    else if (state.b2tCapitalNext) modeLabel += 'Capital Next';
    else modeLabel += 'Letters (a–z)';
    el.b2tModeBadge.textContent = modeLabel;
  }

  function renderComposedText() {
    el.b2tOutput.textContent = state.composedText.length === 0
      ? 'Tap dots above and press Add Letter.'
      : state.composedText;
  }

  function clearActiveDots() {
    state.activeDots = [];
    renderDotKeypad();
  }

  function toggleDot(dotNum) {
    var idx = state.activeDots.indexOf(dotNum);
    if (idx === -1) {
      state.activeDots.push(dotNum);
      state.activeDots.sort(function (a, b) { return a - b; });
      vibrate(50);
    } else {
      state.activeDots.splice(idx, 1);
      vibrate(20);
    }
    renderDotKeypad();
    var match = getCurrentDotMatch();
    announce('Dot ' + dotNum + (idx === -1 ? ' on' : ' off') + '. Current match: ' + match.label);
  }

  function handleAddLetter() {
    var match = getCurrentDotMatch();
    if (match.type === 'number') {
      state.b2tNumberMode = true;
      state.b2tCapitalNext = false;
      vibrate([40, 40, 40]);
      clearActiveDots();
      showToast('Number mode ON. Next a to j dots make 1 to 9 and 0.');
      return;
    }
    if (match.type === 'capital') {
      state.b2tCapitalNext = true;
      state.b2tNumberMode = false;
      vibrate([40, 30, 60]);
      clearActiveDots();
      showToast('Capital mode ON for next letter.');
      return;
    }
    if (match.type === 'letterIndicator') {
      state.b2tNumberMode = false;
      vibrate(40);
      clearActiveDots();
      showToast('Switched back to Letters mode.');
      return;
    }
    if (match.type === 'unknown') {
      vibrate([90, 50, 90]);
      showToast('Unknown dot pattern. Check raised dots and try again.');
      return;
    }
    if (match.type === 'space') {
      handleAddSpace();
      return;
    }
    state.composedText += match.value;
    if (match.type === 'letter') state.b2tCapitalNext = false;
    vibrate(60);
    renderComposedText();
    clearActiveDots();
    showToast('Added ' + match.label + '.');
  }

  function handleAddSpace() {
    state.composedText += ' ';
    state.b2tNumberMode = false;
    state.b2tCapitalNext = false;
    vibrate(35);
    renderComposedText();
    clearActiveDots();
    showToast('Added space.');
  }

  function handleDeleteChar() {
    if (state.activeDots.length > 0) {
      clearActiveDots();
      vibrate(35);
      showToast('Cleared active dots.');
      return;
    }
    if (state.composedText.length === 0) {
      showToast('Nothing to delete.');
      return;
    }
    state.composedText = state.composedText.slice(0, -1);
    vibrate(45);
    renderComposedText();
    showToast('Deleted last character.');
  }

  function handleClearB2t() {
    state.activeDots = [];
    state.composedText = '';
    state.b2tNumberMode = false;
    state.b2tCapitalNext = false;
    vibrate([40, 40, 40]);
    renderDotKeypad();
    renderComposedText();
    showToast('Cleared all Braille dots and English text.');
  }

  /* =========================================================
     TEXT-TO-SPEECH
     ========================================================= */
  function speakText(text, silentIfEmpty) {
    var content = (text || '').trim();
    if (!content) {
      if (!silentIfEmpty) showToast('Please enter text first before speaking.');
      return;
    }
    if (!('speechSynthesis' in window)) {
      showToast('Text-to-speech is not supported on this browser or device.');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var utter = new SpeechSynthesisUtterance(content);
      utter.lang = 'en-US';
      utter.rate = parseFloat(el.speechRate.value) || 1.0;
      utter.onstart = function () { announce('Speaking aloud.'); };
      utter.onerror = function () { showToast('Could not speak text on this device.'); };
      window.speechSynthesis.speak(utter);
    } catch (e) {
      showToast('Text-to-speech failed: ' + e.message);
    }
  }

  /* =========================================================
     PAGE 2: LEARN BRAILLE (A–Z CARDS)
     ========================================================= */
  function renderLearnCards() {
    el.learnGrid.innerHTML = '';
    var frag = document.createDocumentFragment();

    for (var i = 0; i < ALPHABET.length; i++) {
      (function (upper) {
        var lower = upper.toLowerCase();
        var dots = window.BrailleEngine.LETTER_DOTS[lower] || [];
        var glyph = window.BrailleEngine.dotsToUnicode(dots);
        var dotsText = dots.join(',');

        var card = document.createElement('article');
        card.className = 'learn-card';
        card.setAttribute('role', 'listitem');
        card.setAttribute('aria-label', 'Letter ' + upper + ', Braille dots ' + dots.join(' '));

        var letterEl = document.createElement('div');
        letterEl.className = 'learn-letter';
        letterEl.textContent = upper;

        var visual = document.createElement('div');
        visual.className = 'learn-visual';
        visual.appendChild(createDotMatrixElement(dots));

        var glyphEl = document.createElement('div');
        glyphEl.className = 'learn-glyph';
        glyphEl.setAttribute('aria-hidden', 'true');
        glyphEl.textContent = glyph;
        visual.appendChild(glyphEl);

        var dotsLabel = document.createElement('div');
        dotsLabel.className = 'learn-dots-label';
        dotsLabel.textContent = 'Dots: ' + dotsText;

        var speakBtn = document.createElement('button');
        speakBtn.type = 'button';
        speakBtn.className = 'btn btn-primary learn-speak-btn';
        speakBtn.textContent = '🔊 Speak ' + upper;
        speakBtn.setAttribute('aria-label', 'Speak letter ' + upper + ' and dots ' + dots.join(', '));
        speakBtn.addEventListener('click', function () {
          vibrate(40);
          speakText(upper + '. Dots ' + dots.join(', '));
        });

        card.appendChild(letterEl);
        card.appendChild(visual);
        card.appendChild(dotsLabel);
        card.appendChild(speakBtn);
        frag.appendChild(card);
      })(ALPHABET[i]);
    }

    el.learnGrid.appendChild(frag);
  }

  /* =========================================================
     PAGE 3: PRACTICE / QUIZ
     ========================================================= */
  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function updateScoreUI() {
    el.quizScore.textContent = 'Score: Correct ' + state.quizCorrect + ', Total ' + state.quizTotal;
  }

  function loadNextQuestion(avoidPrevious) {
    var pool = ALPHABET.slice();
    if (avoidPrevious && pool.length > 1) {
      pool = pool.filter(function (l) { return l !== state.quizTarget; });
    }
    var target = pool[Math.floor(Math.random() * pool.length)];
    var distractors = shuffleArray(ALPHABET.filter(function (l) { return l !== target; })).slice(0, 3);
    var options = shuffleArray([target].concat(distractors));

    state.quizTarget = target;
    state.quizOptions = options;
    state.quizAnswered = false;

    var dots = window.BrailleEngine.LETTER_DOTS[target.toLowerCase()] || [];
    var glyph = window.BrailleEngine.dotsToUnicode(dots);

    el.quizDotMatrix.innerHTML = '';
    for (var d = 0; d < VISUAL_ORDER.length; d++) {
      var dotNum = VISUAL_ORDER[d];
      var dotEl = document.createElement('span');
      dotEl.className = 'dot' + (dots.indexOf(dotNum) !== -1 ? ' raised' : '');
      el.quizDotMatrix.appendChild(dotEl);
    }
    el.quizGlyph.textContent = glyph;
    el.quizDotHint.textContent = 'Tap “Speak Hint” to hear the raised dot numbers.';

    el.quizFeedback.hidden = true;
    el.quizFeedback.className = 'quiz-feedback';
    el.quizFeedback.textContent = '';

    el.quizOptions.innerHTML = '';
    for (var i = 0; i < options.length; i++) {
      (function (choice) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-option-btn';
        btn.textContent = choice;
        btn.setAttribute('data-choice', choice);
        btn.setAttribute('aria-label', 'Choose letter ' + choice);
        btn.addEventListener('click', function () {
          handleQuizAnswer(choice, btn);
        });
        el.quizOptions.appendChild(btn);
      })(options[i]);
    }
    updateScoreUI();
  }

  function handleQuizAnswer(choice, clickedBtn) {
    if (state.quizAnswered) return;
    state.quizAnswered = true;
    state.quizTotal += 1;

    var isCorrect = choice === state.quizTarget;
    if (isCorrect) {
      state.quizCorrect += 1;
      vibrate([45, 30, 45]);
    } else {
      vibrate([120, 60, 120]);
    }

    var allBtns = el.quizOptions.querySelectorAll('.quiz-option-btn');
    for (var i = 0; i < allBtns.length; i++) {
      var btn = allBtns[i];
      btn.disabled = true;
      if (btn.getAttribute('data-choice') === state.quizTarget) {
        btn.classList.add('correct');
      }
    }
    if (!isCorrect && clickedBtn) {
      clickedBtn.classList.add('wrong');
    }

    var dots = window.BrailleEngine.LETTER_DOTS[state.quizTarget.toLowerCase()] || [];
    var message = isCorrect
      ? 'Correct! That is ' + state.quizTarget + ' (dots ' + dots.join(', ') + ').'
      : 'Wrong! You chose ' + choice + '. Correct answer is ' + state.quizTarget + ' (dots ' + dots.join(', ') + ').';

    el.quizFeedback.hidden = false;
    el.quizFeedback.className = 'quiz-feedback ' + (isCorrect ? 'correct' : 'wrong');
    el.quizFeedback.textContent = isCorrect ? '✓ Correct! ' + state.quizTarget : '✗ Wrong! Correct letter: ' + state.quizTarget;

    updateScoreUI();
    announce(message);
    speakText(isCorrect ? 'Correct! ' + state.quizTarget : 'Wrong. The letter is ' + state.quizTarget, true);
  }

  /* =========================================================
     PAGE 4: HISTORY (LAST 10 IN localStorage)
     ========================================================= */
  function loadHistory() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY) : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistoryList(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_HISTORY)));
    } catch (e) { /* ignore */ }
  }

  function addHistoryItem(source, braille, quiet) {
    var clean = (source || '').trim();
    if (!clean) return;
    var items = loadHistory();
    // Deduplicate if the same text already exists; move it to the top
    items = items.filter(function (item) { return item.source !== clean; });
    items.unshift({
      source: clean,
      braille: braille || window.BrailleEngine.convertText(clean).unicode,
      time: new Date().toLocaleString()
    });
    saveHistoryList(items);
    if (state.page === 'history') renderHistory();
    if (!quiet) {
      vibrate(35);
      showToast('Saved "' + clean + '" to History.');
    }
  }

  function renderHistory() {
    var items = loadHistory();
    el.historyList.innerHTML = '';
    if (!items.length) {
      var empty = document.createElement('p');
      empty.className = 'helper-text';
      empty.textContent = 'No saved history yet. Type text in Converter or tap Save to History.';
      el.historyList.appendChild(empty);
      return;
    }

    items.forEach(function (item, idx) {
      var row = document.createElement('div');
      row.className = 'history-item';
      row.setAttribute('role', 'listitem');

      var info = document.createElement('div');
      info.className = 'history-content';

      var src = document.createElement('p');
      src.className = 'history-source';
      src.textContent = item.source;

      var brl = document.createElement('p');
      brl.className = 'history-braille';
      brl.textContent = item.braille;

      var time = document.createElement('p');
      time.className = 'history-time';
      time.textContent = item.time;

      info.appendChild(src);
      info.appendChild(brl);
      info.appendChild(time);

      var btns = document.createElement('div');
      btns.className = 'history-actions';

      var speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'btn btn-primary small';
      speakBtn.textContent = '🔊 Speak';
      speakBtn.setAttribute('aria-label', 'Speak history item ' + item.source);
      speakBtn.addEventListener('click', function () {
        vibrate(35);
        speakText(item.source);
      });

      var loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'btn btn-secondary small';
      loadBtn.textContent = 'Open';
      loadBtn.setAttribute('aria-label', 'Open ' + item.source + ' in Converter');
      loadBtn.addEventListener('click', function () {
        el.sourceInput.value = item.source;
        updateConversion();
        setMode('toBraille');
        setPage('converter');
      });

      var delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost small';
      delBtn.textContent = 'Delete';
      delBtn.setAttribute('aria-label', 'Delete history item ' + item.source);
      delBtn.addEventListener('click', function () {
        var next = loadHistory();
        next.splice(idx, 1);
        saveHistoryList(next);
        renderHistory();
        showToast('Deleted item from History.');
      });

      btns.appendChild(speakBtn);
      btns.appendChild(loadBtn);
      btns.appendChild(delBtn);

      row.appendChild(info);
      row.appendChild(btns);
      el.historyList.appendChild(row);
    });
  }

  /* =========================================================
     COPY, BRF, PULSE, OCR, VOICE
     ========================================================= */
  function copyText(content, label) {
    if (!content) {
      showToast('Nothing to copy yet.');
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(content).then(function () {
        showToast(label + ' copied.');
      }).catch(function () {
        fallbackCopy(content, label);
      });
    } else {
      fallbackCopy(content, label);
    }
  }

  function fallbackCopy(content, label) {
    var ta = document.createElement('textarea');
    ta.value = content;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(label + ' copied.');
    } catch (e) {
      showToast('Could not copy automatically. Please copy manually.');
    }
    document.body.removeChild(ta);
  }

  function downloadBrf() {
    var content = state.lastResult.brf;
    if (!content) {
      showToast('Type English text first to download a .brf file.');
      return;
    }
    var blob = new Blob([content], { type: 'text/plain;charset=ascii' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'braillebridge-output.brf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('Downloaded braillebridge-output.brf.');
  }

  function playTactilePulse() {
    if (!state.lastResult.cells.length) {
      showToast('Type text first to feel a tactile pulse pattern.');
      return;
    }
    if (!('vibrate' in navigator)) {
      showToast('Vibration works on Android phones (not supported on desktop browsers).');
      return;
    }
    var pattern = [];
    var limit = Math.min(state.lastResult.cells.length, 12);
    for (var i = 0; i < limit; i++) {
      var count = state.lastResult.cells[i].dots.length;
      if (count === 0) pattern.push(0, 120);
      else pattern.push(45 + count * 25, 90);
    }
    vibrate(pattern);
    showToast('Playing tactile pulse for first ' + limit + ' cells.');
  }

  function loadTesseract() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      script.async = true;
      script.onload = function () {
        if (window.Tesseract) resolve(window.Tesseract);
        else reject(new Error('OCR library failed to load.'));
      };
      script.onerror = function () {
        reject(new Error('Offline: OCR needs internet once. You can still type text offline.'));
      };
      document.head.appendChild(script);
    });
  }

  function handleImageScan(file) {
    if (!file) return;
    showBanner('Loading OCR scanner...');
    loadTesseract().then(function (Tesseract) {
      showBanner('Scanning image... please wait.');
      return Tesseract.recognize(file, 'eng', {
        logger: function (m) {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            el.ocrStatus.textContent = 'Scanning printed text: ' + Math.round(m.progress * 100) + '%';
          }
        }
      });
    }).then(function (result) {
      var extracted = (result && result.data && result.data.text ? result.data.text : '').trim();
      if (!extracted) {
        showBanner('No readable text found. Try clearer lighting.');
        return;
      }
      el.sourceInput.value = extracted;
      updateConversion();
      addHistoryItem(extracted, state.lastResult.unicode, true);
      showBanner('Scanned text converted to Braille.');
      if (el.chkAutoSpeak.checked) speakText(extracted);
    }).catch(function (err) {
      showBanner(err.message || 'Could not scan image offline.');
    }).finally(function () {
      el.ocrFileInput.value = '';
    });
  }

  function startVoiceInput() {
    var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showBanner('Voice input is not supported on this browser.');
      return;
    }
    var rec = new SpeechRecognition();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    showBanner('Listening... speak clearly.');
    rec.onresult = function (event) {
      var transcript = event.results[0][0].transcript;
      el.sourceInput.value = transcript;
      updateConversion();
      addHistoryItem(transcript, state.lastResult.unicode, true);
      showBanner('Captured speech: "' + transcript + '"');
    };
    rec.onerror = function (event) {
      showBanner('Voice input error: ' + event.error);
    };
    rec.start();
  }

  /* =========================================================
     EVENT WIRING
     ========================================================= */
  el.navConverter.addEventListener('click', function () { setPage('converter'); });
  el.navLearn.addEventListener('click', function () { setPage('learn'); });
  el.navPractice.addEventListener('click', function () { setPage('practice'); });
  el.navHistory.addEventListener('click', function () { setPage('history'); });

  el.tabToBraille.addEventListener('click', function () { setMode('toBraille'); });
  el.tabToText.addEventListener('click', function () { setMode('toText'); });

  el.sourceInput.addEventListener('input', function () {
    updateConversion();
    scheduleAutoSaveHistory();
  });
  el.chkIndicators.addEventListener('change', updateConversion);

  document.querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      el.sourceInput.value = chip.getAttribute('data-sample') || '';
      updateConversion();
      addHistoryItem(el.sourceInput.value, state.lastResult.unicode, true);
      vibrate(30);
      showToast('Loaded sample: ' + el.sourceInput.value);
    });
  });

  el.btnSpeak.addEventListener('click', function () {
    vibrate(40);
    if (el.sourceInput.value.trim()) {
      addHistoryItem(el.sourceInput.value, state.lastResult.unicode, true);
    }
    speakText(el.sourceInput.value);
  });

  el.btnClear.addEventListener('click', function () {
    el.sourceInput.value = '';
    hideBanner();
    updateConversion();
    vibrate(35);
    showToast('Cleared text input.');
    el.sourceInput.focus();
  });

  el.speechRate.addEventListener('input', function () {
    el.rateValue.textContent = parseFloat(el.speechRate.value).toFixed(1) + 'x';
  });

  el.btnToggleDots.addEventListener('click', function () {
    state.showCells = !state.showCells;
    el.btnToggleDots.textContent = state.showCells ? 'Hide dots' : 'Show dots';
    el.btnToggleDots.setAttribute('aria-expanded', String(state.showCells));
    renderCells(el.sourceInput.value ? state.lastResult.cells : []);
  });

  el.btnCopyBraille.addEventListener('click', function () { copyText(state.lastResult.unicode, 'Braille output'); });
  el.btnCopyBrf.addEventListener('click', function () { copyText(state.lastResult.brf, 'BRF ASCII'); });
  el.btnDownloadBrf.addEventListener('click', downloadBrf);
  el.btnVibrate.addEventListener('click', playTactilePulse);
  el.btnSave.addEventListener('click', function () {
    if (!el.sourceInput.value.trim()) {
      showToast('Type English text first before saving.');
      return;
    }
    addHistoryItem(el.sourceInput.value, state.lastResult.unicode, false);
  });

  el.ocrFileInput.addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0];
    handleImageScan(file);
  });
  el.btnVoiceInput.addEventListener('click', startVoiceInput);

  // 6-Dot Keypad Listeners
  for (var i = 0; i < el.dotBtns.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        toggleDot(parseInt(btn.getAttribute('data-dot'), 10));
      });
    })(el.dotBtns[i]);
  }
  el.btnAddLetter.addEventListener('click', handleAddLetter);
  el.btnAddSpace.addEventListener('click', handleAddSpace);
  el.btnDeleteChar.addEventListener('click', handleDeleteChar);
  el.btnClearB2t.addEventListener('click', handleClearB2t);
  el.btnSpeakB2t.addEventListener('click', function () {
    vibrate(40);
    if (state.composedText.trim()) {
      addHistoryItem(state.composedText, '', true);
    }
    speakText(state.composedText);
  });
  el.btnCopyB2t.addEventListener('click', function () { copyText(state.composedText, 'English text'); });

  el.btnDecodePaste.addEventListener('click', function () {
    var raw = el.pasteBrailleInput.value;
    if (!raw.trim()) {
      showToast('Paste Unicode Braille symbols first.');
      return;
    }
    var decoded = window.BrailleEngine.brailleToText(raw);
    state.composedText = decoded;
    state.b2tNumberMode = false;
    state.b2tCapitalNext = false;
    renderComposedText();
    renderDotKeypad();
    addHistoryItem(decoded, raw.trim(), true);
    vibrate(40);
    showToast('Decoded pasted Braille: ' + decoded);
  });

  // Quiz Listeners
  el.btnNextQuestion.addEventListener('click', function () {
    vibrate(35);
    loadNextQuestion(true);
    announce('New quiz question loaded. Which letter is this?');
  });
  el.btnQuizHint.addEventListener('click', function () {
    var dots = window.BrailleEngine.LETTER_DOTS[state.quizTarget.toLowerCase()] || [];
    el.quizDotHint.textContent = 'Hint: Raised dots are ' + dots.join(', ');
    vibrate(35);
    speakText('Raised dots are ' + dots.join(', '), true);
  });
  el.btnResetScore.addEventListener('click', function () {
    state.quizCorrect = 0;
    state.quizTotal = 0;
    updateScoreUI();
    vibrate(35);
    showToast('Quiz score reset to 0.');
  });

  // History Clear
  el.btnClearHistory.addEventListener('click', function () {
    saveHistoryList([]);
    renderHistory();
    vibrate(35);
    showToast('History cleared.');
  });

  // Theme & Text Size
  el.btnTheme.addEventListener('click', function () {
    state.themeIndex = (state.themeIndex + 1) % THEMES.length;
    applyTheme(THEMES[state.themeIndex]);
    vibrate(30);
    announce('Theme changed to ' + THEME_LABELS[THEMES[state.themeIndex]]);
  });

  el.btnTextSize.addEventListener('click', function () {
    state.largeText = !state.largeText;
    el.body.classList.toggle('large-text', state.largeText);
    el.btnTextSize.textContent = state.largeText ? 'A-' : 'A+';
    vibrate(30);
    announce(state.largeText ? 'Large text enabled.' : 'Standard text size enabled.');
  });

  /* =========================================================
     INIT
     ========================================================= */
  try {
    var savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme && THEMES.indexOf(savedTheme) !== -1) {
      state.themeIndex = THEMES.indexOf(savedTheme);
      applyTheme(savedTheme);
    } else {
      applyTheme('contrast');
    }
  } catch (e) {
    applyTheme('contrast');
  }

  renderLearnCards();
  loadNextQuestion(false);
  renderHistory();
  renderDotKeypad();
  renderComposedText();
  el.sourceInput.value = 'Hello World';
  updateConversion();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(function () { /* ignore */ });
  }
})();
