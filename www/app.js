/* Accessibility - BrailleBridge UI Controller */
(function () {
  'use strict';

  var STORAGE_KEY = 'braillebridge_history_v1';
  var THEME_KEY = 'braillebridge_theme_v1';
  var THEMES = ['light', 'dark', 'contrast'];
  var THEME_LABELS = { light: 'Light', dark: 'Dark', contrast: 'High Contrast' };

  var state = {
    mode: 'toBraille', // 'toBraille' | 'toText'
    themeIndex: 0,
    largeText: false,
    showCells: true,
    lastResult: { unicode: '', brf: '', cells: [], stats: { characters: 0, brailleCells: 0, raisedDots: 0 } },
    lastReverseText: ''
  };

  var el = {
    body: document.body,
    srStatus: document.getElementById('sr-status'),
    btnTheme: document.getElementById('btn-theme'),
    themeLabel: document.getElementById('theme-label'),
    btnTextSize: document.getElementById('btn-text-size'),
    tabToBraille: document.getElementById('tab-to-braille'),
    tabToText: document.getElementById('tab-to-text'),
    inputLabel: document.getElementById('input-label'),
    sourceInput: document.getElementById('source-input'),
    ocrFileInput: document.getElementById('ocr-file-input'),
    btnVoiceInput: document.getElementById('btn-voice-input'),
    btnClear: document.getElementById('btn-clear'),
    ocrStatus: document.getElementById('ocr-status'),
    chkIndicators: document.getElementById('chk-indicators'),
    chkAutoSpeak: document.getElementById('chk-auto-speak'),
    outputHeading: document.getElementById('output-heading'),
    statsPill: document.getElementById('stats-pill'),
    brailleOutput: document.getElementById('braille-output'),
    brfOutput: document.getElementById('brf-output'),
    btnSpeak: document.getElementById('btn-speak'),
    btnCopyBraille: document.getElementById('btn-copy-braille'),
    btnCopyBrf: document.getElementById('btn-copy-brf'),
    btnDownloadBrf: document.getElementById('btn-download-brf'),
    btnVibrate: document.getElementById('btn-vibrate'),
    btnSave: document.getElementById('btn-save'),
    speechRate: document.getElementById('speech-rate'),
    rateValue: document.getElementById('rate-value'),
    btnToggleDots: document.getElementById('btn-toggle-dots'),
    cellGrid: document.getElementById('cell-grid'),
    historyList: document.getElementById('history-list'),
    btnClearHistory: document.getElementById('btn-clear-history')
  };

  function announce(msg) {
    el.srStatus.textContent = '';
    setTimeout(function () {
      el.srStatus.textContent = msg;
    }, 30);
  }

  function showBanner(msg) {
    el.ocrStatus.hidden = false;
    el.ocrStatus.textContent = msg;
    announce(msg);
  }

  function hideBanner() {
    el.ocrStatus.hidden = true;
    el.ocrStatus.textContent = '';
  }

  function applyTheme(theme) {
    el.body.setAttribute('data-theme', theme);
    el.themeLabel.textContent = THEME_LABELS[theme] || 'Light';
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) { /* ignore */ }
  }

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
      empty.textContent = 'Enter printed text above to inspect each 6-dot tactile cell.';
      el.cellGrid.appendChild(empty);
      return;
    }

    // Standard visual layout: row 1 = [1, 4], row 2 = [2, 5], row 3 = [3, 6]
    var visualOrder = [1, 4, 2, 5, 3, 6];
    var maxRender = Math.min(cells.length, 160);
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
      card.setAttribute('aria-label', cell.label + (cell.dots.length ? ', raised dots ' + cell.dots.join(' ') : ', blank'));

      var matrix = document.createElement('div');
      matrix.className = 'dot-matrix';
      for (var d = 0; d < visualOrder.length; d++) {
        var dotNum = visualOrder[d];
        var dotEl = document.createElement('span');
        dotEl.className = 'dot' + (cell.dots.indexOf(dotNum) !== -1 ? ' raised' : '');
        matrix.appendChild(dotEl);
      }

      var lbl = document.createElement('div');
      lbl.className = 'dot-char';
      lbl.textContent = cell.source === ' ' ? 'SPC' : (cell.source || cell.char);

      var meta = document.createElement('div');
      meta.className = 'dot-meta';
      meta.textContent = cell.dots.length ? 'd:' + cell.dots.join(',') : 'blank';

      card.appendChild(matrix);
      card.appendChild(lbl);
      card.appendChild(meta);
      frag.appendChild(card);
    }

    if (cells.length > maxRender) {
      var note = document.createElement('p');
      note.className = 'helper-text';
      note.textContent = 'Showing first ' + maxRender + ' of ' + cells.length + ' cells. Full output is ready for Copy / Download .brf.';
      frag.appendChild(note);
    }

    el.cellGrid.appendChild(frag);
  }

  function updateConversion() {
    var text = el.sourceInput.value;

    if (state.mode === 'toBraille') {
      el.brailleOutput.classList.remove('text-mode');
      var res = window.BrailleEngine.convertText(text, {
        includeIndicators: el.chkIndicators.checked
      });
      state.lastResult = res;
      el.brailleOutput.textContent = res.unicode || 'Type text above to see Braille output here.';
      el.brfOutput.textContent = res.brf || '—';
      el.statsPill.textContent =
        res.stats.characters + ' chars • ' +
        res.stats.brailleCells + ' cells • ' +
        res.stats.raisedDots + ' raised dots';
      renderCells(text ? res.cells : []);
    } else {
      el.brailleOutput.classList.add('text-mode');
      var decoded = window.BrailleEngine.brailleToText(text);
      state.lastReverseText = decoded;
      el.brailleOutput.textContent = decoded || 'Paste Unicode Braille (e.g., ⠓⠑⠇⠇⠕) above to decode it.';
      el.brfOutput.textContent = decoded ? 'Decoded from Grade 1 Braille' : '—';
      el.statsPill.textContent = text.length + ' Braille chars';
      renderCells([]);
    }
  }

  function setMode(mode) {
    state.mode = mode;
    var isToBraille = mode === 'toBraille';
    el.tabToBraille.classList.toggle('active', isToBraille);
    el.tabToText.classList.toggle('active', !isToBraille);
    el.tabToBraille.setAttribute('aria-selected', String(isToBraille));
    el.tabToText.setAttribute('aria-selected', String(!isToBraille));
    el.inputLabel.textContent = isToBraille
      ? 'Type, paste, or scan printed text below:'
      : 'Paste Unicode Braille symbols below (e.g., ⠓⠑⠇⠇⠕ ⠺⠕⠗⠇⠙):';
    el.sourceInput.placeholder = isToBraille
      ? 'Example: Welcome to BrailleBridge 2026!'
      : 'Example: ⠓⠑⠇⠇⠕ ⠺⠕⠗⠇⠙';
    el.outputHeading.textContent = isToBraille ? '2. Braille Output' : '2. Decoded Printed Text';
    updateConversion();
    announce(isToBraille ? 'Switched to Text to Braille mode' : 'Switched to Braille to Text mode');
  }

  function speakText(text) {
    var content = (text || '').trim();
    if (!content) {
      showBanner('Please enter or scan some text before reading aloud.');
      return;
    }
    if (!('speechSynthesis' in window)) {
      showBanner('Speech synthesis is not supported on this device/browser.');
      return;
    }
    window.speechSynthesis.cancel();
    var utter = new SpeechSynthesisUtterance(content);
    utter.lang = 'en-US';
    utter.rate = parseFloat(el.speechRate.value) || 1.0;
    utter.onstart = function () { showBanner('Reading aloud...'); };
    utter.onend = function () { hideBanner(); };
    window.speechSynthesis.speak(utter);
  }

  function copyText(content, label) {
    if (!content) {
      showBanner('Nothing to copy yet.');
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(content).then(function () {
        showBanner(label + ' copied to clipboard.');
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
      showBanner(label + ' copied to clipboard.');
    } catch (e) {
      showBanner('Could not copy automatically. Please select and copy the text manually.');
    }
    document.body.removeChild(ta);
  }

  function downloadBrf() {
    var content = state.mode === 'toBraille' ? state.lastResult.brf : '';
    if (!content) {
      showBanner('Enter printed text in Text → Braille mode to download a .brf file.');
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
    showBanner('Downloaded braillebridge-output.brf (ready for Braille embossers).');
  }

  function playTactilePulse() {
    if (state.mode !== 'toBraille' || !state.lastResult.cells.length) {
      showBanner('Enter text first to preview a tactile vibration pattern.');
      return;
    }
    if (!('vibrate' in navigator)) {
      showBanner('Haptic vibration works on Android phones (not supported in desktop browsers).');
      return;
    }
    // Pulse pattern for the first 12 cells: raised dot count determines pulse length
    var pattern = [];
    var limit = Math.min(state.lastResult.cells.length, 12);
    for (var i = 0; i < limit; i++) {
      var count = state.lastResult.cells[i].dots.length;
      if (count === 0) {
        pattern.push(0, 120);
      } else {
        pattern.push(45 + count * 25, 90);
      }
    }
    navigator.vibrate(pattern);
    showBanner('Playing tactile pulse pattern for the first ' + limit + ' Braille cells.');
  }

  // Lazy-load Tesseract.js from CDN only when user scans an image
  function loadTesseract() {
    if (window.Tesseract) {
      return Promise.resolve(window.Tesseract);
    }
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      script.async = true;
      script.onload = function () {
        if (window.Tesseract) resolve(window.Tesseract);
        else reject(new Error('OCR library failed to initialize.'));
      };
      script.onerror = function () {
        reject(new Error('Offline or blocked: cannot load OCR engine. Please type text manually or connect to internet.'));
      };
      document.head.appendChild(script);
    });
  }

  function handleImageScan(file) {
    if (!file) return;
    setMode('toBraille');
    showBanner('Loading OCR engine to read printed text from image...');
    loadTesseract().then(function (Tesseract) {
      showBanner('Scanning image... please wait a few seconds.');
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
        showBanner('No readable text found in that image. Try clearer lighting or closer framing.');
        return;
      }
      el.sourceInput.value = extracted;
      updateConversion();
      showBanner('Image scanned successfully and converted to Braille.');
      if (el.chkAutoSpeak.checked) {
        speakText(extracted);
      }
    }).catch(function (err) {
      showBanner(err.message || 'Could not scan image. You can still type or paste text offline.');
    }).finally(function () {
      el.ocrFileInput.value = '';
    });
  }

  function startVoiceInput() {
    var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showBanner('Voice input is not supported in this browser. Try Chrome or Android WebView.');
      return;
    }
    var rec = new SpeechRecognition();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    showBanner('Listening... speak the printed text clearly.');
    rec.onresult = function (event) {
      var transcript = event.results[0][0].transcript;
      el.sourceInput.value = transcript;
      setMode('toBraille');
      showBanner('Captured speech: "' + transcript + '"');
    };
    rec.onerror = function (event) {
      showBanner('Voice input error: ' + event.error);
    };
    rec.start();
  }

  // History persistence
  function loadHistory() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistoryList(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 20)));
    } catch (e) { /* ignore */ }
  }

  function renderHistory() {
    var items = loadHistory();
    el.historyList.innerHTML = '';
    if (!items.length) {
      var empty = document.createElement('p');
      empty.className = 'helper-text';
      empty.textContent = 'No saved conversions yet. Click “Save to History” to store items offline.';
      el.historyList.appendChild(empty);
      return;
    }
    items.forEach(function (item, idx) {
      var row = document.createElement('div');
      row.className = 'history-item';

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
      btns.style.display = 'flex';
      btns.style.gap = '6px';

      var loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'btn btn-secondary small';
      loadBtn.textContent = 'Open';
      loadBtn.addEventListener('click', function () {
        el.sourceInput.value = item.source;
        setMode('toBraille');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });

      var delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost small';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', function () {
        var next = loadHistory();
        next.splice(idx, 1);
        saveHistoryList(next);
        renderHistory();
      });

      btns.appendChild(loadBtn);
      btns.appendChild(delBtn);

      row.appendChild(info);
      row.appendChild(btns);
      el.historyList.appendChild(row);
    });
  }

  function saveCurrent() {
    var source = el.sourceInput.value.trim();
    if (!source || state.mode !== 'toBraille') {
      showBanner('Enter printed text in Text → Braille mode before saving.');
      return;
    }
    var items = loadHistory();
    items.unshift({
      source: source,
      braille: state.lastResult.unicode,
      time: new Date().toLocaleString()
    });
    saveHistoryList(items);
    renderHistory();
    showBanner('Saved to offline history.');
  }

  // Event wiring
  el.sourceInput.addEventListener('input', updateConversion);
  el.chkIndicators.addEventListener('change', updateConversion);

  el.tabToBraille.addEventListener('click', function () { setMode('toBraille'); });
  el.tabToText.addEventListener('click', function () { setMode('toText'); });

  document.querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      el.sourceInput.value = chip.getAttribute('data-sample') || '';
      setMode('toBraille');
      announce('Loaded sample text.');
    });
  });

  el.ocrFileInput.addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0];
    handleImageScan(file);
  });

  el.btnVoiceInput.addEventListener('click', startVoiceInput);

  el.btnClear.addEventListener('click', function () {
    el.sourceInput.value = '';
    hideBanner();
    updateConversion();
    el.sourceInput.focus();
  });

  el.btnSpeak.addEventListener('click', function () {
    var text = state.mode === 'toBraille' ? el.sourceInput.value : state.lastReverseText;
    speakText(text);
  });

  el.btnCopyBraille.addEventListener('click', function () {
    var out = state.mode === 'toBraille' ? state.lastResult.unicode : state.lastReverseText;
    copyText(out, state.mode === 'toBraille' ? 'Braille output' : 'Decoded text');
  });

  el.btnCopyBrf.addEventListener('click', function () {
    copyText(state.lastResult.brf, 'BRF ASCII');
  });

  el.btnDownloadBrf.addEventListener('click', downloadBrf);
  el.btnVibrate.addEventListener('click', playTactilePulse);
  el.btnSave.addEventListener('click', saveCurrent);

  el.speechRate.addEventListener('input', function () {
    el.rateValue.textContent = parseFloat(el.speechRate.value).toFixed(1) + 'x';
  });

  el.btnTheme.addEventListener('click', function () {
    state.themeIndex = (state.themeIndex + 1) % THEMES.length;
    applyTheme(THEMES[state.themeIndex]);
    announce('Theme changed to ' + THEME_LABELS[THEMES[state.themeIndex]]);
  });

  el.btnTextSize.addEventListener('click', function () {
    state.largeText = !state.largeText;
    el.body.classList.toggle('large-text', state.largeText);
    el.btnTextSize.textContent = state.largeText ? 'A-' : 'A+';
    announce(state.largeText ? 'Large text enabled' : 'Standard text size enabled');
  });

  el.btnToggleDots.addEventListener('click', function () {
    state.showCells = !state.showCells;
    el.btnToggleDots.textContent = state.showCells ? 'Hide cells' : 'Show cells';
    el.btnToggleDots.setAttribute('aria-expanded', String(state.showCells));
    renderCells(state.mode === 'toBraille' && el.sourceInput.value ? state.lastResult.cells : []);
  });

  el.btnClearHistory.addEventListener('click', function () {
    saveHistoryList([]);
    renderHistory();
    showBanner('History cleared.');
  });

  // Restore theme & initialize
  try {
    var savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme && THEMES.indexOf(savedTheme) !== -1) {
      state.themeIndex = THEMES.indexOf(savedTheme);
      applyTheme(savedTheme);
    }
  } catch (e) { /* ignore */ }

  renderHistory();
  el.sourceInput.value = 'Welcome to BrailleBridge!';
  updateConversion();

  // Register Service Worker for offline PWA support
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(function () { /* ignore */ });
  }
})();
