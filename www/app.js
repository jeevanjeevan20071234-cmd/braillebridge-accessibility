/* Accessibility - BrailleBridge UI Controller (Prompt 4)
 * Languages: English (en-IN) | Tamil (ta-IN)
 * Top pages: Converter | Learn | Practice | History
 * Offline-first (Voice Input & OCR require internet).
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'braillebridge_history_v1';
  var THEME_KEY = 'braillebridge_theme_v2';
  var LANG_KEY = 'braillebridge_lang_v1';
  var MAX_HISTORY = 10;
  var THEMES = ['contrast', 'dark', 'light'];
  var ALPHABET_EN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  var VISUAL_ORDER = [1, 4, 2, 5, 3, 6];

  var I18N = {
    en: {
      htmlLang: 'en',
      speechLang: 'en-IN',
      skipLink: 'Skip to main content',
      brandTitle: 'BrailleBridge',
      brandSubtitle: 'Accessibility • Offline Braille App',
      themeLabels: { contrast: 'Black/Yellow', dark: 'Dark', light: 'Light' },
      navConverter: 'Converter',
      navLearn: 'Learn',
      navPractice: 'Practice',
      navHistory: 'History',
      tabToBraille: 'Text → Braille',
      tabToText: 'Braille → Text',
      t2bHeading: 'Text → Braille Converter',
      sourceLabel: 'Type English or Tamil text (a–z, அ–ன, 0–9, space):',
      sourcePlaceholder: 'Type text, e.g. Hello 123 or வணக்கம்',
      inputHelp: 'Big Braille dots appear below for English (a–z), Tamil (அ–ன), digits (0–9), and space. Works offline except Voice Input.',
      samples: ['Hello World', 'Access 2026', 'வணக்கம்', 'தமிழ்'],
      speakText: 'Speak Text',
      voiceInput: 'Voice Input',
      listeningStop: 'Listening… Tap to Stop',
      clear: 'Clear',
      speechSpeed: 'Speech speed:',
      brailleOutput: 'Braille Output',
      brailleEmpty: 'Type text above to see Braille output.',
      bigDots: 'Big Braille Dots (Per Letter)',
      hideDots: 'Hide dots',
      showDots: 'Show dots',
      copyBraille: 'Copy Braille',
      copyBrf: 'Copy BRF',
      downloadTxt: 'Download Braille (.txt)',
      downloadBrf: 'Download .brf',
      installApp: 'Install App',
      tactilePulse: 'Tactile Pulse',
      saveToHistory: 'Save to History',
      brfLabel: 'BRF ASCII:',
      chkIndicators: 'Include Capital (⠠) & Number (⠼) indicators',
      chkAutoSpeak: 'Auto-speak on OCR scan',
      scanImage: 'Camera OCR',
      ocrHint: 'Camera OCR reads both English & Tamil from a photo or uploaded image and fills the box automatically (needs internet once for OCR data).',
      ocrLoading: 'Loading OCR engine (English + Tamil)…',
      ocrScanning: function (pct) { return 'Reading English & Tamil text: ' + pct + '%'; },
      ocrNoText: 'No readable English or Tamil text found in that image. Try brighter lighting.',
      ocrDone: 'Image text extracted and converted to Braille!',
      ocrOffline: 'OCR needs internet the first time to load Tesseract.js (eng+tam). You can still type text offline.',
      txtDownloaded: 'Downloaded braillebridge-braille.txt ✓',
      dotsEmpty: 'Type English or Tamil text above to see big Braille dots for each letter.',
      b2tHeading: '6-Dot Braille → Text',
      b2tHelp: 'Tap the 6 big Braille dots below to build a letter or number. Your phone vibrates on every tap if supported.',
      addLetter: '+ Add Letter',
      spaceBtn: '␣ Space',
      deleteBtn: '⌫ Delete',
      b2tOutputLabel: 'English Text Output',
      b2tEmpty: 'Tap dots above and press Add Letter.',
      copyText: 'Copy Text',
      b2tTip: 'Tip: Tap dots 3-4-5-6 and press Add Letter for Numbers mode (a–j = 1–9, 0). Tap 6 for Capital. Press Space to return to letters.',
      pasteSummary: 'Or paste Unicode Braille symbols directly',
      pasteLabel: 'Paste Unicode Braille (e.g. ⠓⠑⠇⠇⠕):',
      decodePaste: 'Decode Pasted Braille',
      modeLetters: 'Mode: Letters (a–z)',
      modeNumbers: 'Mode: Numbers (1–9, 0)',
      modeCapital: 'Mode: Capital Next',
      noMatch: 'No match',
      spaceLabel: 'Space',
      activeDotsNone: 'Active dots: none (tap dots 1–6)',
      activeDotsPrefix: 'Active dots: ',
      learnHeading: 'Learn Braille (A–Z)',
      learnCount: '26 Letters • Offline',
      learnHelp: 'Each card shows the English letter, big 6-dot Braille cell, raised dot numbers (left: 1,2,3 • right: 4,5,6), and a Speak button.',
      dotsPrefix: 'Dots: ',
      speakShort: 'Speak',
      practiceHeading: 'Practice Quiz',
      quizQuestion: 'Which letter is this?',
      quizHintIdle: 'Tap “Speak Hint” to hear the raised dot numbers.',
      quizHintPrefix: 'Hint: Raised dots are ',
      nextQuestion: 'Next Question →',
      speakHint: 'Speak Hint',
      resetScore: 'Reset Score',
      scoreLabel: function (c, t) { return 'Score: Correct ' + c + ', Total ' + t; },
      quizCorrectText: function (l) { return '✓ Correct! ' + l; },
      quizWrongText: function (l) { return '✗ Wrong! Correct letter: ' + l; },
      quizCorrectSpeech: function (l) { return 'Correct! ' + l; },
      quizWrongSpeech: function (l) { return 'Wrong. The letter is ' + l; },
      historyHeading: 'History (Last 10)',
      clearHistory: 'Clear History',
      historyHelp: 'Your last 10 typed texts are saved offline on this device. Tap Open to load any item back into the Converter, or Speak to hear it.',
      historyEmpty: 'No saved history yet. Type text in Converter or tap Save to History.',
      openBtn: 'Open',
      deleteItemBtn: 'Delete',
      footerTitle: 'Accessibility — BrailleBridge | Increasing print access for blind users.',
      footerNote: 'Converter • Learn • Practice • History — Offline except Voice Input & OCR.',
      statsLabel: function (c, cells) { return c + ' chars • ' + cells + ' cells'; },
      voiceListening: 'Listening in English (en-IN)… speak clearly.',
      voiceUnsupported: 'Voice input is not supported in this browser. Please use Chrome or the Android app.',
      voiceCaptured: function (t) { return 'Captured speech: "' + t + '"'; },
      voiceError: function (e) { return 'Voice input error: ' + e + ' (Check mic permission and internet).'; },
      ttsUnsupported: 'Text-to-speech is not supported on this device.',
      enterTextFirst: 'Please enter text first.',
      defaultSample: 'Hello World'
    },
    ta: {
      htmlLang: 'ta',
      speechLang: 'ta-IN',
      skipLink: 'முக்கிய உள்ளடக்கத்திற்குச் செல்லவும்',
      brandTitle: 'பிரெய்லிபிரிட்ஜ்',
      brandSubtitle: 'அணுகல்தன்மை • ஆஃப்லைன் பிரெய்லி செயலி',
      themeLabels: { contrast: 'கருப்பு/மஞ்சள்', dark: 'இருள்', light: 'ஒளி' },
      navConverter: 'மாற்றி',
      navLearn: 'கற்க',
      navPractice: 'பயிற்சி',
      navHistory: 'வரலாறு',
      tabToBraille: 'எழுத்து → பிரெய்லி',
      tabToText: 'பிரெய்லி → எழுத்து',
      t2bHeading: 'எழுத்து → பிரெய்லி மாற்றி',
      sourceLabel: 'தமிழ் அல்லது ஆங்கில எழுத்தைத் தட்டச்சு செய்யவும் (அ–ன, a–z, 0–9):',
      sourcePlaceholder: 'எடுத்துக்காட்டு: வணக்கம் அல்லது Hello 123',
      inputHelp: 'தமிழ் (அ–ன), ஆங்கிலம் (a–z), எண்கள் (0–9) மற்றும் இடைவெளிக்கான பெரிய பிரெய்லி புள்ளிகள் கீழே காட்டப்படும். குரல் உள்ளீடு தவிர ஆஃப்லைனில் வேலை செய்யும்.',
      samples: ['வணக்கம்', 'தமிழ்', 'நன்றி', 'Hello World'],
      speakText: 'உரையைப் பேசு',
      voiceInput: 'குரல் உள்ளீடு',
      listeningStop: 'கேட்கிறது… நிறுத்த அழுத்தவும்',
      clear: 'அழி',
      speechSpeed: 'பேச்சு வேகம்:',
      brailleOutput: 'பிரெய்லி வெளியீடு',
      brailleEmpty: 'பிரெய்லி வெளியீட்டைப் பார்க்க மேலே உரையைத் தட்டச்சு செய்யவும்.',
      bigDots: 'பெரிய பிரெய்லி புள்ளிகள் (ஒவ்வொரு எழுத்துக்கும்)',
      hideDots: 'புள்ளிகளை மறை',
      showDots: 'புள்ளிகளைக் காட்டு',
      copyBraille: 'பிரெய்லி நகல்',
      copyBrf: 'BRF நகல்',
      downloadTxt: 'பிரெய்லி பதிவிறக்கு (.txt)',
      downloadBrf: '.brf பதிவிறக்கு',
      installApp: 'நிறுவுக',
      tactilePulse: 'அதிர்வு உணர்வு',
      saveToHistory: 'வரலாற்றில் சேமி',
      brfLabel: 'BRF ASCII:',
      chkIndicators: 'பெரிய எழுத்து (⠠) & எண் (⠼) குறியீடுகளைச் சேர்',
      chkAutoSpeak: 'OCR ஸ்கேன் பின் தானாகப் பேசு',
      scanImage: 'கேமரா OCR',
      ocrHint: 'கேமரா OCR புகைப்படத்திலிருந்து தமிழ் மற்றும் ஆங்கில எழுத்துக்களைப் படித்து தானாகவே பெட்டியில் நிரப்பும்.',
      ocrLoading: 'OCR இயந்திரம் ஏற்றப்படுகிறது (English + தமிழ்)…',
      ocrScanning: function (pct) { return 'தமிழ் & ஆங்கில உரை படிக்கப்படுகிறது: ' + pct + '%'; },
      ocrNoText: 'படத்தில் தெளிவான தமிழ் அல்லது ஆங்கில எழுத்துக்கள் கிடைக்கவில்லை.',
      ocrDone: 'படத்தின் உரை எடுக்கப்பட்டு பிரெய்லியாக மாற்றப்பட்டது!',
      ocrOffline: 'முதல் முறை OCR பயன்படுத்த இணையம் தேவை. உரையைத் தட்டச்சு செய்து ஆஃப்லைனில் பயன்படுத்தலாம்.',
      txtDownloaded: 'braillebridge-braille.txt பதிவிறக்கப்பட்டது ✓',
      dotsEmpty: 'ஒவ்வொரு எழுத்தின் பெரிய பிரெய்லி புள்ளிகளைப் பார்க்க மேலே உரையைத் தட்டச்சு செய்யவும்.',
      b2tHeading: '6-புள்ளி பிரெய்லி → எழுத்து',
      b2tHelp: 'ஒரு எழுத்தை அல்லது எண்ணை உருவாக்க கீழே உள்ள 6 பெரிய புள்ளிகளைத் தட்டவும். ஒவ்வொரு தட்டலிலும் தொலைபேசி அதிரும்.',
      addLetter: '+ எழுத்தைச் சேர்',
      spaceBtn: '␣ இடைவெளி',
      deleteBtn: '⌫ நீக்கு',
      b2tOutputLabel: 'உருவாக்கப்பட்ட எழுத்து வெளியீடு',
      b2tEmpty: 'புள்ளிகளைத் தட்டி "+ எழுத்தைச் சேர்" அழுத்தவும்.',
      copyText: 'உரையை நகலெடு',
      b2tTip: 'குறிப்பு: எண் முறைக்கு புள்ளிகள் 3-4-5-6 தட்டி "+ எழுத்தைச் சேர்" அழுத்தவும். மீண்டும் எழுத்து முறைக்கு இடைவெளி அழுத்தவும்.',
      pasteSummary: 'அல்லது யூனிகோட் பிரெய்லி குறியீடுகளை ஒட்டவும்',
      pasteLabel: 'யூனிகோட் பிரெய்லி ஒட்டவும் (எ.கா. ⠓⠑⠇⠇⠕):',
      decodePaste: 'பிரெய்லியை மாற்று',
      modeLetters: 'முறை: எழுத்துக்கள்',
      modeNumbers: 'முறை: எண்கள் (1–9, 0)',
      modeCapital: 'முறை: அடுத்தது பெரிய எழுத்து',
      noMatch: 'பொருத்தம் இல்லை',
      spaceLabel: 'இடைவெளி',
      activeDotsNone: 'தேர்ந்த புள்ளிகள்: ஏதுமில்லை (1–6 தட்டவும்)',
      activeDotsPrefix: 'தேர்ந்த புள்ளிகள்: ',
      learnHeading: 'தமிழ் பிரெய்லி கற்க (அ–ன)',
      learnCount: '30 எழுத்துக்கள் • ஆஃப்லைன்',
      learnHelp: 'ஒவ்வொரு அட்டையிலும் தமிழ் எழுத்து, பெரிய 6-புள்ளி பிரெய்லி, புள்ளி எண்கள் (இடது: 1,2,3 • வலது: 4,5,6) மற்றும் பேசும் பொத்தான் உள்ளது.',
      dotsPrefix: 'புள்ளிகள்: ',
      speakShort: 'பேசு',
      practiceHeading: 'பயிற்சி வினாடி-வினா',
      quizQuestion: 'இது எந்த எழுத்து?',
      quizHintIdle: 'புள்ளி எண்களைக் கேட்க "குறிப்பைப் பேசு" பொத்தானை அழுத்தவும்.',
      quizHintPrefix: 'குறிப்பு: உயர்ந்த புள்ளிகள் ',
      nextQuestion: 'அடுத்த கேள்வி →',
      speakHint: 'குறிப்பைப் பேசு',
      resetScore: 'மதிப்பெண் மீட்டமை',
      scoreLabel: function (c, t) { return 'மதிப்பெண்: சரி ' + c + ', மொத்தம் ' + t; },
      quizCorrectText: function (l) { return '✓ சரி! ' + l; },
      quizWrongText: function (l) { return '✗ தவறு! சரியான எழுத்து: ' + l; },
      quizCorrectSpeech: function (l) { return 'சரி! ' + l; },
      quizWrongSpeech: function (l) { return 'தவறு. சரியான எழுத்து ' + l; },
      historyHeading: 'வரலாறு (கடைசி 10)',
      clearHistory: 'வரலாற்றை அழி',
      historyHelp: 'கடைசியாக தட்டச்சு செய்த 10 உரைகள் ஆஃப்லைனில் சேமிக்கப்படுகின்றன.',
      historyEmpty: 'வரலாறு இல்லை. மாற்றியில் உரையைத் தட்டச்சு செய்யவும்.',
      openBtn: 'திற',
      deleteItemBtn: 'நீக்கு',
      footerTitle: 'அணுகல்தன்மை — பிரெய்லிபிரிட்ஜ் | பார்வையற்றோருக்கான எழுத்து அணுகலை உயர்த்துகிறது.',
      footerNote: 'மாற்றி • கற்க • பயிற்சி • வரலாறு — குரல் உள்ளீடு மற்றும் OCR தவிர ஆஃப்லைன்.',
      statsLabel: function (c, cells) { return c + ' எழுத்து • ' + cells + ' செல்கள்'; },
      voiceListening: 'தமிழில் கேட்கிறது (ta-IN)… தெளிவாகப் பேசவும்.',
      voiceUnsupported: 'இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை. Chrome அல்லது Android செயலியைப் பயன்படுத்தவும்.',
      voiceCaptured: function (t) { return 'கேட்ட உரை: "' + t + '"'; },
      voiceError: function (e) { return 'குரல் உள்ளீடு பிழை: ' + e + ' (மைக் அனுமதி மற்றும் இணையத்தைச் சரிபார்க்கவும்).'; },
      ttsUnsupported: 'இந்தச் சாதனத்தில் பேச்சு வசதி ஆதரிக்கப்படவில்லை.',
      enterTextFirst: 'முதலில் உரையைத் தட்டச்சு செய்யவும்.',
      defaultSample: 'வணக்கம்'
    }
  };

  var state = {
    lang: 'en', // 'en' | 'ta'
    page: 'converter',
    mode: 'toBraille',
    themeIndex: 0,
    largeText: false,
    showCells: true,
    lastResult: { unicode: '', brf: '', cells: [], stats: { characters: 0, brailleCells: 0, raisedDots: 0 } },
    activeDots: [],
    composedText: '',
    b2tNumberMode: false,
    b2tCapitalNext: false,
    quizTarget: 'A',
    quizOptions: [],
    quizAnswered: false,
    quizCorrect: 0,
    quizTotal: 0,
    recognition: null,
    isListening: false,
    deferredInstallPrompt: null
  };

  var el = {
    body: document.body,
    skipLink: document.getElementById('skip-link'),
    brandTitle: document.getElementById('brand-title'),
    brandSubtitle: document.getElementById('brand-subtitle'),
    langEn: document.getElementById('lang-en'),
    langTa: document.getElementById('lang-ta'),
    srStatus: document.getElementById('sr-status'),
    appToast: document.getElementById('app-toast'),
    btnTheme: document.getElementById('btn-theme'),
    themeLabel: document.getElementById('theme-label'),
    btnInstallPwa: document.getElementById('btn-install-pwa'),
    lblInstall: document.getElementById('lbl-install'),
    btnTextSize: document.getElementById('btn-text-size'),

    navConverter: document.getElementById('nav-converter'),
    navLearn: document.getElementById('nav-learn'),
    navPractice: document.getElementById('nav-practice'),
    navHistory: document.getElementById('nav-history'),
    pageConverter: document.getElementById('page-converter'),
    pageLearn: document.getElementById('page-learn'),
    pagePractice: document.getElementById('page-practice'),
    pageHistory: document.getElementById('page-history'),

    tabToBraille: document.getElementById('tab-to-braille'),
    tabToText: document.getElementById('tab-to-text'),
    panelToBraille: document.getElementById('panel-to-braille'),
    panelToText: document.getElementById('panel-to-text'),

    t2bHeading: document.getElementById('t2b-heading'),
    sourceInputLabel: document.getElementById('source-input-label'),
    sourceInput: document.getElementById('source-input'),
    inputHelp: document.getElementById('input-help'),
    sampleChips: document.getElementById('sample-chips'),
    statsPill: document.getElementById('stats-pill'),
    lblBrailleOutput: document.getElementById('lbl-braille-output'),
    brailleOutput: document.getElementById('braille-output'),
    lblBigDots: document.getElementById('lbl-big-dots'),
    lblBrf: document.getElementById('lbl-brf'),
    brfOutput: document.getElementById('brf-output'),
    cellGrid: document.getElementById('cell-grid'),
    btnToggleDots: document.getElementById('btn-toggle-dots'),
    btnSpeak: document.getElementById('btn-speak'),
    lblSpeak: document.getElementById('lbl-speak'),
    btnVoiceInput: document.getElementById('btn-voice-input'),
    lblVoice: document.getElementById('lbl-voice'),
    btnClear: document.getElementById('btn-clear'),
    lblClear: document.getElementById('lbl-clear'),
    lblSpeechSpeed: document.getElementById('lbl-speech-speed'),
    speechRate: document.getElementById('speech-rate'),
    rateValue: document.getElementById('rate-value'),
    btnDownloadTxt: document.getElementById('btn-download-txt'),
    lblDownloadTxt: document.getElementById('lbl-download-txt'),
    btnCopyBraille: document.getElementById('btn-copy-braille'),
    btnCopyBrf: document.getElementById('btn-copy-brf'),
    btnDownloadBrf: document.getElementById('btn-download-brf'),
    btnVibrate: document.getElementById('btn-vibrate'),
    lblPulse: document.getElementById('lbl-pulse'),
    btnSave: document.getElementById('btn-save'),
    chkIndicators: document.getElementById('chk-indicators'),
    lblChkIndicators: document.getElementById('lbl-chk-indicators'),
    chkAutoSpeak: document.getElementById('chk-auto-speak'),
    lblChkAutospeak: document.getElementById('lbl-chk-autospeak'),
    ocrFileInput: document.getElementById('ocr-file-input'),
    lblOcr: document.getElementById('lbl-ocr'),
    ocrHint: document.getElementById('ocr-hint'),
    ocrStatus: document.getElementById('ocr-status'),

    b2tHeading: document.getElementById('b2t-heading'),
    b2tHelp: document.getElementById('b2t-help'),
    b2tModeBadge: document.getElementById('b2t-mode-badge'),
    previewBraille: document.getElementById('preview-braille'),
    previewLetter: document.getElementById('preview-letter'),
    previewDots: document.getElementById('preview-dots'),
    dotBtns: document.querySelectorAll('.dot-btn'),
    btnAddLetter: document.getElementById('btn-add-letter'),
    btnAddSpace: document.getElementById('btn-add-space'),
    btnDeleteChar: document.getElementById('btn-delete-char'),
    btnClearB2t: document.getElementById('btn-clear-b2t'),
    lblB2tOutput: document.getElementById('lbl-b2t-output'),
    b2tOutput: document.getElementById('b2t-output'),
    btnSpeakB2t: document.getElementById('btn-speak-b2t'),
    lblSpeakB2t: document.getElementById('lbl-speak-b2t'),
    btnCopyB2t: document.getElementById('btn-copy-b2t'),
    b2tTip: document.getElementById('b2t-tip'),
    lblPasteSummary: document.getElementById('lbl-paste-summary'),
    lblPasteInput: document.getElementById('lbl-paste-input'),
    pasteBrailleInput: document.getElementById('paste-braille-input'),
    btnDecodePaste: document.getElementById('btn-decode-paste'),

    learnHeading: document.getElementById('learn-heading'),
    learnCountPill: document.getElementById('learn-count-pill'),
    learnHelp: document.getElementById('learn-help'),
    learnGrid: document.getElementById('learn-grid'),

    practiceHeading: document.getElementById('practice-heading'),
    quizScore: document.getElementById('quiz-score'),
    quizQuestionText: document.getElementById('quiz-question-text'),
    quizDotMatrix: document.getElementById('quiz-dot-matrix'),
    quizGlyph: document.getElementById('quiz-glyph'),
    quizDotHint: document.getElementById('quiz-dot-hint'),
    quizFeedback: document.getElementById('quiz-feedback'),
    quizOptions: document.getElementById('quiz-options'),
    btnNextQuestion: document.getElementById('btn-next-question'),
    btnQuizHint: document.getElementById('btn-quiz-hint'),
    lblQuizHint: document.getElementById('lbl-quiz-hint'),
    btnResetScore: document.getElementById('btn-reset-score'),

    historyHeading: document.getElementById('history-heading'),
    historyHelp: document.getElementById('history-help'),
    historyList: document.getElementById('history-list'),
    btnClearHistory: document.getElementById('btn-clear-history'),

    footerTitle: document.getElementById('footer-title'),
    footerNote: document.getElementById('footer-note')
  };

  var toastTimer = null;
  var autoSaveTimer = null;

  function t() {
    return I18N[state.lang] || I18N.en;
  }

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
    var label = t().themeLabels[theme] || theme;
    el.themeLabel.textContent = label;
    el.btnTheme.setAttribute('aria-label', 'Theme: ' + label);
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

  function getActiveAlphabet() {
    return state.lang === 'ta' ? window.BrailleEngine.TAMIL_LETTERS : ALPHABET_EN;
  }

  function getDotsForLetter(ch) {
    if (state.lang === 'ta') {
      return window.BrailleEngine.TAMIL_DOTS[ch] || [];
    }
    return window.BrailleEngine.LETTER_DOTS[ch.toLowerCase()] || [];
  }

  function renderSampleChips() {
    var list = t().samples;
    el.sampleChips.innerHTML = '';
    for (var i = 0; i < list.length; i++) {
      (function (sample) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chip';
        btn.textContent = sample;
        btn.setAttribute('aria-label', sample);
        btn.addEventListener('click', function () {
          el.sourceInput.value = sample;
          updateConversion();
          addHistoryItem(sample, state.lastResult.unicode, true);
          vibrate(30);
          showToast(sample);
        });
        el.sampleChips.appendChild(btn);
      })(list[i]);
    }
  }

  /* =========================================================
     LANGUAGE SWITCH (English | Tamil)
     ========================================================= */
  function applyLanguage(lang, savePref) {
    state.lang = lang === 'ta' ? 'ta' : 'en';
    var tr = t();

    document.documentElement.setAttribute('lang', tr.htmlLang);
    el.langEn.classList.toggle('active', state.lang === 'en');
    el.langTa.classList.toggle('active', state.lang === 'ta');
    el.langEn.setAttribute('aria-pressed', String(state.lang === 'en'));
    el.langTa.setAttribute('aria-pressed', String(state.lang === 'ta'));

    el.skipLink.textContent = tr.skipLink;
    el.brandTitle.textContent = tr.brandTitle;
    el.brandSubtitle.textContent = tr.brandSubtitle;
    el.themeLabel.textContent = tr.themeLabels[THEMES[state.themeIndex]] || '';

    el.navConverter.textContent = tr.navConverter;
    el.navLearn.textContent = tr.navLearn;
    el.navPractice.textContent = tr.navPractice;
    el.navHistory.textContent = tr.navHistory;

    el.tabToBraille.textContent = tr.tabToBraille;
    el.tabToText.textContent = tr.tabToText;
    el.t2bHeading.textContent = tr.t2bHeading;
    el.sourceInputLabel.textContent = tr.sourceLabel;
    el.sourceInput.placeholder = tr.sourcePlaceholder;
    el.inputHelp.textContent = tr.inputHelp;

    el.lblSpeak.textContent = tr.speakText;
    el.lblVoice.textContent = state.isListening ? tr.listeningStop : tr.voiceInput;
    el.lblClear.textContent = tr.clear;
    el.lblSpeechSpeed.textContent = tr.speechSpeed;
    el.lblBrailleOutput.textContent = tr.brailleOutput;
    el.lblBigDots.textContent = tr.bigDots;
    el.btnToggleDots.textContent = state.showCells ? tr.hideDots : tr.showDots;
    el.lblDownloadTxt.textContent = tr.downloadTxt;
    el.lblInstall.textContent = tr.installApp;
    el.btnCopyBraille.textContent = tr.copyBraille;
    el.btnCopyBrf.textContent = tr.copyBrf;
    el.btnDownloadBrf.textContent = tr.downloadBrf;
    el.lblPulse.textContent = tr.tactilePulse;
    el.btnSave.textContent = tr.saveToHistory;
    el.lblBrf.textContent = tr.brfLabel;
    el.lblChkIndicators.textContent = tr.chkIndicators;
    el.lblChkAutospeak.textContent = tr.chkAutoSpeak;
    el.lblOcr.textContent = tr.scanImage;
    el.ocrHint.textContent = tr.ocrHint;

    el.b2tHeading.textContent = tr.b2tHeading;
    el.b2tHelp.textContent = tr.b2tHelp;
    el.btnAddLetter.textContent = tr.addLetter;
    el.btnAddSpace.textContent = tr.spaceBtn;
    el.btnDeleteChar.textContent = tr.deleteBtn;
    el.btnClearB2t.textContent = tr.clear;
    el.lblB2tOutput.textContent = tr.b2tOutputLabel;
    el.lblSpeakB2t.textContent = tr.speakText;
    el.btnCopyB2t.textContent = tr.copyText;
    el.b2tTip.textContent = tr.b2tTip;
    el.lblPasteSummary.textContent = tr.pasteSummary;
    el.lblPasteInput.textContent = tr.pasteLabel;
    el.btnDecodePaste.textContent = tr.decodePaste;

    el.learnHeading.textContent = tr.learnHeading;
    el.learnCountPill.textContent = tr.learnCount;
    el.learnHelp.textContent = tr.learnHelp;

    el.practiceHeading.textContent = tr.practiceHeading;
    el.quizQuestionText.textContent = tr.quizQuestion;
    el.btnNextQuestion.textContent = tr.nextQuestion;
    el.lblQuizHint.textContent = tr.speakHint;
    el.btnResetScore.textContent = tr.resetScore;

    el.historyHeading.textContent = tr.historyHeading;
    el.btnClearHistory.textContent = tr.clearHistory;
    el.historyHelp.textContent = tr.historyHelp;

    el.footerTitle.innerHTML = '<strong>' + tr.footerTitle + '</strong>';
    el.footerNote.textContent = tr.footerNote;

    if (savePref) {
      try { localStorage.setItem(LANG_KEY, state.lang); } catch (e) { /* ignore */ }
    }

    renderSampleChips();
    updateConversion();
    renderDotKeypad();
    renderComposedText();
    renderLearnCards();
    loadNextQuestion(false);
    renderHistory();

    if (savePref) {
      vibrate(35);
      announce(state.lang === 'ta' ? 'தமிழ் மொழி தேர்ந்தெடுக்கப்பட்டது.' : 'English language selected.');
    }
  }

  /* =========================================================
     TOP NAVIGATION & SUB-MODES
     ========================================================= */
  function setPage(page) {
    state.page = page;
    var map = [
      { id: 'converter', btn: el.navConverter, panel: el.pageConverter },
      { id: 'learn', btn: el.navLearn, panel: el.pageLearn },
      { id: 'practice', btn: el.navPractice, panel: el.pagePractice },
      { id: 'history', btn: el.navHistory, panel: el.pageHistory }
    ];
    for (var i = 0; i < map.length; i++) {
      var active = map[i].id === page;
      map[i].btn.classList.toggle('active', active);
      map[i].btn.setAttribute('aria-selected', String(active));
      map[i].panel.hidden = !active;
    }
    if (page === 'history') renderHistory();
    vibrate(30);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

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
  }

  /* =========================================================
     TEXT -> BRAILLE (ENGLISH + TAMIL)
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
      empty.textContent = t().dotsEmpty;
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
        cell.label + (cell.dots.length ? ', ' + t().dotsPrefix + cell.dots.join(', ') : '')
      );

      card.appendChild(createDotMatrixElement(cell.dots));

      var lbl = document.createElement('div');
      lbl.className = 'dot-char';
      lbl.textContent = cell.source === ' ' ? 'SPACE' : (cell.source || cell.char);

      var meta = document.createElement('div');
      meta.className = 'dot-meta';
      meta.textContent = cell.dots.length ? t().dotsPrefix + cell.dots.join(',') : '—';

      card.appendChild(lbl);
      card.appendChild(meta);
      frag.appendChild(card);
    }

    el.cellGrid.appendChild(frag);
  }

  function updateConversion() {
    var text = el.sourceInput.value;
    var res = window.BrailleEngine.convertText(text, {
      includeIndicators: el.chkIndicators.checked
    });
    state.lastResult = res;
    el.brailleOutput.textContent = res.unicode || t().brailleEmpty;
    el.brfOutput.textContent = res.brf || '—';
    el.statsPill.textContent = t().statsLabel(res.stats.characters, res.stats.brailleCells);
    renderCells(text ? res.cells : []);
  }

  function scheduleAutoSaveHistory() {
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(function () {
      var trimmed = el.sourceInput.value.trim();
      if (trimmed) addHistoryItem(trimmed, state.lastResult.unicode, true);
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
    var tr = t();
    for (var i = 0; i < el.dotBtns.length; i++) {
      var btn = el.dotBtns[i];
      var dotNum = parseInt(btn.getAttribute('data-dot'), 10);
      var isOn = state.activeDots.indexOf(dotNum) !== -1;
      btn.classList.toggle('active', isOn);
      btn.setAttribute('aria-pressed', String(isOn));
      btn.setAttribute('aria-label', 'Dot ' + dotNum + ' ' + (isOn ? 'ON' : 'OFF'));
      var stateEl = btn.querySelector('.dot-state');
      if (stateEl) stateEl.textContent = isOn ? 'ON' : 'OFF';
    }

    var match = getCurrentDotMatch();
    el.previewBraille.textContent = match.unicode;
    el.previewLetter.textContent = match.type === 'unknown'
      ? tr.noMatch
      : (match.value === ' ' ? tr.spaceLabel : (match.value || match.label));
    el.previewDots.textContent = state.activeDots.length
      ? tr.activeDotsPrefix + state.activeDots.join(', ') + ' — ' + match.label
      : tr.activeDotsNone;

    if (state.b2tNumberMode) el.b2tModeBadge.textContent = tr.modeNumbers;
    else if (state.b2tCapitalNext) el.b2tModeBadge.textContent = tr.modeCapital;
    else el.b2tModeBadge.textContent = tr.modeLetters;
  }

  function renderComposedText() {
    el.b2tOutput.textContent = state.composedText.length === 0 ? t().b2tEmpty : state.composedText;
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
    announce('Dot ' + dotNum + (idx === -1 ? ' on' : ' off'));
  }

  function handleAddLetter() {
    var match = getCurrentDotMatch();
    if (match.type === 'number') {
      state.b2tNumberMode = true;
      state.b2tCapitalNext = false;
      vibrate([40, 40, 40]);
      clearActiveDots();
      showToast(t().modeNumbers);
      return;
    }
    if (match.type === 'capital') {
      state.b2tCapitalNext = true;
      state.b2tNumberMode = false;
      vibrate([40, 30, 60]);
      clearActiveDots();
      showToast(t().modeCapital);
      return;
    }
    if (match.type === 'letterIndicator') {
      state.b2tNumberMode = false;
      vibrate(40);
      clearActiveDots();
      showToast(t().modeLetters);
      return;
    }
    if (match.type === 'unknown') {
      vibrate([90, 50, 90]);
      showToast(t().noMatch);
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
    showToast(match.value);
  }

  function handleAddSpace() {
    state.composedText += ' ';
    state.b2tNumberMode = false;
    state.b2tCapitalNext = false;
    vibrate(35);
    renderComposedText();
    clearActiveDots();
  }

  function handleDeleteChar() {
    if (state.activeDots.length > 0) {
      clearActiveDots();
      vibrate(35);
      return;
    }
    if (state.composedText.length === 0) return;
    state.composedText = state.composedText.slice(0, -1);
    vibrate(45);
    renderComposedText();
  }

  function handleClearB2t() {
    state.activeDots = [];
    state.composedText = '';
    state.b2tNumberMode = false;
    state.b2tCapitalNext = false;
    vibrate([40, 40, 40]);
    renderDotKeypad();
    renderComposedText();
  }

  /* =========================================================
     TEXT-TO-SPEECH (en-IN / ta-IN WITH VOICE MATCHING)
     ========================================================= */
  function detectSpeechLang(text) {
    // If Tamil Unicode characters are present OR Tamil UI selected, use ta-IN
    if (/[\u0B80-\u0BFF]/.test(text) || state.lang === 'ta') {
      return 'ta-IN';
    }
    return 'en-IN';
  }

  function pickVoice(targetLang) {
    if (!('speechSynthesis' in window) || typeof window.speechSynthesis.getVoices !== 'function') {
      return null;
    }
    var voices = window.speechSynthesis.getVoices() || [];
    var prefix = targetLang.split('-')[0].toLowerCase();
    // Exact match first (e.g., ta-IN / en-IN)
    for (var i = 0; i < voices.length; i++) {
      if ((voices[i].lang || '').toLowerCase() === targetLang.toLowerCase()) return voices[i];
    }
    // Language prefix fallback (e.g., ta-LK / ta / en-US)
    for (var j = 0; j < voices.length; j++) {
      if ((voices[j].lang || '').toLowerCase().indexOf(prefix) === 0) return voices[j];
    }
    return null;
  }

  function speakText(text, forceLang, silentIfEmpty) {
    var content = (text || '').trim();
    if (!content) {
      if (!silentIfEmpty) showToast(t().enterTextFirst);
      return;
    }
    if (!('speechSynthesis' in window)) {
      showToast(t().ttsUnsupported);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var langCode = forceLang || detectSpeechLang(content);
      var utter = new SpeechSynthesisUtterance(content);
      utter.lang = langCode;
      utter.rate = parseFloat(el.speechRate.value) || 1.0;
      var matchedVoice = pickVoice(langCode);
      if (matchedVoice) utter.voice = matchedVoice;
      utter.onerror = function () {
        showToast(t().ttsUnsupported);
      };
      window.speechSynthesis.speak(utter);
    } catch (e) {
      showToast(t().ttsUnsupported);
    }
  }

  /* =========================================================
     VOICE INPUT (WEB SPEECH API: en-IN / ta-IN)
     ========================================================= */
  function toggleVoiceInput() {
    var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showBanner(t().voiceUnsupported);
      return;
    }

    if (state.isListening && state.recognition) {
      try { state.recognition.stop(); } catch (e) { /* ignore */ }
      return;
    }

    var rec = new SpeechRecognition();
    rec.lang = t().speechLang; // 'en-IN' or 'ta-IN'
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    state.recognition = rec;

    rec.onstart = function () {
      state.isListening = true;
      el.btnVoiceInput.classList.add('listening');
      el.lblVoice.textContent = t().listeningStop;
      vibrate(45);
      showBanner(t().voiceListening);
    };

    rec.onresult = function (event) {
      var transcript = (event.results && event.results[0] && event.results[0][0]
        ? event.results[0][0].transcript
        : '').trim();
      if (transcript) {
        el.sourceInput.value = transcript;
        updateConversion();
        addHistoryItem(transcript, state.lastResult.unicode, true);
        vibrate([40, 30, 40]);
        showBanner(t().voiceCaptured(transcript));
      }
    };

    rec.onerror = function (event) {
      showBanner(t().voiceError(event.error || 'unknown'));
      vibrate([90, 50, 90]);
    };

    rec.onend = function () {
      state.isListening = false;
      state.recognition = null;
      el.btnVoiceInput.classList.remove('listening');
      el.lblVoice.textContent = t().voiceInput;
    };

    try {
      rec.start();
    } catch (e) {
      state.isListening = false;
      el.btnVoiceInput.classList.remove('listening');
      el.lblVoice.textContent = t().voiceInput;
      showBanner(t().voiceError(e.message || 'start failed'));
    }
  }

  /* =========================================================
     LEARN BRAILLE (A–Z or அ–ன CARDS)
     ========================================================= */
  function renderLearnCards() {
    var tr = t();
    var letters = getActiveAlphabet();
    el.learnGrid.innerHTML = '';
    var frag = document.createDocumentFragment();

    for (var i = 0; i < letters.length; i++) {
      (function (letter) {
        var dots = getDotsForLetter(letter);
        var glyph = window.BrailleEngine.dotsToUnicode(dots);
        var dotsText = dots.join(',');

        var card = document.createElement('article');
        card.className = 'learn-card';
        card.setAttribute('role', 'listitem');
        card.setAttribute('aria-label', letter + ', ' + tr.dotsPrefix + dots.join(' '));

        var letterEl = document.createElement('div');
        letterEl.className = 'learn-letter';
        letterEl.textContent = letter;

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
        dotsLabel.textContent = tr.dotsPrefix + dotsText;

        var speakBtn = document.createElement('button');
        speakBtn.type = 'button';
        speakBtn.className = 'btn btn-primary learn-speak-btn';
        speakBtn.textContent = '🔊 ' + tr.speakShort + ' ' + letter;
        speakBtn.setAttribute('aria-label', tr.speakShort + ' ' + letter);
        speakBtn.addEventListener('click', function () {
          vibrate(40);
          var spoken = state.lang === 'ta'
            ? letter + '. புள்ளிகள் ' + dots.join(', ')
            : letter + '. Dots ' + dots.join(', ');
          speakText(spoken, tr.speechLang);
        });

        card.appendChild(letterEl);
        card.appendChild(visual);
        card.appendChild(dotsLabel);
        card.appendChild(speakBtn);
        frag.appendChild(card);
      })(letters[i]);
    }

    el.learnGrid.appendChild(frag);
  }

  /* =========================================================
     PRACTICE / QUIZ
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
    el.quizScore.textContent = t().scoreLabel(state.quizCorrect, state.quizTotal);
  }

  function loadNextQuestion(avoidPrevious) {
    var alpha = getActiveAlphabet();
    var pool = alpha.slice();
    if (avoidPrevious && pool.length > 1) {
      pool = pool.filter(function (l) { return l !== state.quizTarget; });
    }
    var target = pool[Math.floor(Math.random() * pool.length)];
    var distractors = shuffleArray(alpha.filter(function (l) { return l !== target; })).slice(0, 3);
    var options = shuffleArray([target].concat(distractors));

    state.quizTarget = target;
    state.quizOptions = options;
    state.quizAnswered = false;

    var dots = getDotsForLetter(target);
    var glyph = window.BrailleEngine.dotsToUnicode(dots);

    el.quizDotMatrix.innerHTML = '';
    for (var d = 0; d < VISUAL_ORDER.length; d++) {
      var dotNum = VISUAL_ORDER[d];
      var dotEl = document.createElement('span');
      dotEl.className = 'dot' + (dots.indexOf(dotNum) !== -1 ? ' raised' : '');
      el.quizDotMatrix.appendChild(dotEl);
    }
    el.quizGlyph.textContent = glyph;
    el.quizDotHint.textContent = t().quizHintIdle;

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
        btn.setAttribute('aria-label', choice);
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

    var tr = t();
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
      if (btn.getAttribute('data-choice') === state.quizTarget) btn.classList.add('correct');
    }
    if (!isCorrect && clickedBtn) clickedBtn.classList.add('wrong');

    el.quizFeedback.hidden = false;
    el.quizFeedback.className = 'quiz-feedback ' + (isCorrect ? 'correct' : 'wrong');
    el.quizFeedback.textContent = isCorrect
      ? tr.quizCorrectText(state.quizTarget)
      : tr.quizWrongText(state.quizTarget);

    updateScoreUI();
    var speech = isCorrect
      ? tr.quizCorrectSpeech(state.quizTarget)
      : tr.quizWrongSpeech(state.quizTarget);
    announce(speech);
    speakText(speech, tr.speechLang, true);
  }

  /* =========================================================
     HISTORY (LAST 10 IN localStorage)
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
    var items = loadHistory().filter(function (item) { return item.source !== clean; });
    items.unshift({
      source: clean,
      braille: braille || window.BrailleEngine.convertText(clean).unicode,
      time: new Date().toLocaleString()
    });
    saveHistoryList(items);
    if (state.page === 'history') renderHistory();
    if (!quiet) {
      vibrate(35);
      showToast('"' + clean + '" ✓');
    }
  }

  function renderHistory() {
    var tr = t();
    var items = loadHistory();
    el.historyList.innerHTML = '';
    if (!items.length) {
      var empty = document.createElement('p');
      empty.className = 'helper-text';
      empty.textContent = tr.historyEmpty;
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
      speakBtn.textContent = '🔊 ' + tr.speakShort;
      speakBtn.setAttribute('aria-label', tr.speakShort + ' ' + item.source);
      speakBtn.addEventListener('click', function () {
        vibrate(35);
        speakText(item.source);
      });

      var loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'btn btn-secondary small';
      loadBtn.textContent = tr.openBtn;
      loadBtn.setAttribute('aria-label', tr.openBtn + ' ' + item.source);
      loadBtn.addEventListener('click', function () {
        el.sourceInput.value = item.source;
        updateConversion();
        setMode('toBraille');
        setPage('converter');
      });

      var delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost small';
      delBtn.textContent = tr.deleteItemBtn;
      delBtn.setAttribute('aria-label', tr.deleteItemBtn + ' ' + item.source);
      delBtn.addEventListener('click', function () {
        var next = loadHistory();
        next.splice(idx, 1);
        saveHistoryList(next);
        renderHistory();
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
     COPY, BRF, PULSE, OCR
     ========================================================= */
  function copyText(content, label) {
    if (!content) {
      showToast(t().enterTextFirst);
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(content).then(function () {
        showToast(label + ' ✓');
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
      showToast(label + ' ✓');
    } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  function downloadBrailleTxt() {
    var source = el.sourceInput.value.trim();
    var unicode = state.lastResult.unicode;
    if (!unicode || !source) {
      showToast(t().enterTextFirst);
      return;
    }
    var lines = [
      'BrailleBridge — Braille Output',
      '==============================',
      '',
      'Input Text:',
      source,
      '',
      'Unicode Braille:',
      unicode,
      '',
      'BRF ASCII:',
      state.lastResult.brf,
      '',
      'Cells: ' + state.lastResult.stats.brailleCells + ' | Raised Dots: ' + state.lastResult.stats.raisedDots
    ];
    var blob = new Blob([lines.join('\r\n')], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'braillebridge-braille.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    vibrate(35);
    showToast(t().txtDownloaded);
  }

  function downloadBrf() {
    var content = state.lastResult.brf;
    if (!content) {
      showToast(t().enterTextFirst);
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
    showToast('braillebridge-output.brf ✓');
  }

  function playTactilePulse() {
    if (!state.lastResult.cells.length) {
      showToast(t().enterTextFirst);
      return;
    }
    if (!('vibrate' in navigator)) {
      showToast('Vibration works on Android phones.');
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
  }

  function loadTesseract() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      script.async = true;
      script.onload = function () {
        if (window.Tesseract) resolve(window.Tesseract);
        else reject(new Error(t().ocrOffline));
      };
      script.onerror = function () {
        reject(new Error(t().ocrOffline));
      };
      document.head.appendChild(script);
    });
  }

  function handleImageScan(file) {
    if (!file) return;
    showBanner(t().ocrLoading);
    loadTesseract().then(function (Tesseract) {
      return Tesseract.recognize(file, 'eng+tam', {
        logger: function (m) {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            el.ocrStatus.textContent = t().ocrScanning(Math.round(m.progress * 100));
          }
        }
      });
    }).then(function (result) {
      var extracted = (result && result.data && result.data.text ? result.data.text : '').trim();
      if (!extracted) {
        showBanner(t().ocrNoText);
        return;
      }
      el.sourceInput.value = extracted;
      updateConversion();
      addHistoryItem(extracted, state.lastResult.unicode, true);
      vibrate([45, 30, 45]);
      showBanner(t().ocrDone);
      if (el.chkAutoSpeak.checked) speakText(extracted);
    }).catch(function (err) {
      showBanner((err && err.message) ? err.message : t().ocrOffline);
    }).finally(function () {
      el.ocrFileInput.value = '';
    });
  }

  /* =========================================================
     EVENT WIRING
     ========================================================= */
  el.langEn.addEventListener('click', function () { applyLanguage('en', true); });
  el.langTa.addEventListener('click', function () { applyLanguage('ta', true); });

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

  el.btnSpeak.addEventListener('click', function () {
    vibrate(40);
    if (el.sourceInput.value.trim()) {
      addHistoryItem(el.sourceInput.value, state.lastResult.unicode, true);
    }
    speakText(el.sourceInput.value);
  });

  el.btnVoiceInput.addEventListener('click', toggleVoiceInput);

  el.btnClear.addEventListener('click', function () {
    el.sourceInput.value = '';
    hideBanner();
    updateConversion();
    vibrate(35);
    el.sourceInput.focus();
  });

  el.speechRate.addEventListener('input', function () {
    el.rateValue.textContent = parseFloat(el.speechRate.value).toFixed(1) + 'x';
  });

  el.btnToggleDots.addEventListener('click', function () {
    state.showCells = !state.showCells;
    el.btnToggleDots.textContent = state.showCells ? t().hideDots : t().showDots;
    el.btnToggleDots.setAttribute('aria-expanded', String(state.showCells));
    renderCells(el.sourceInput.value ? state.lastResult.cells : []);
  });

  el.btnDownloadTxt.addEventListener('click', downloadBrailleTxt);
  el.btnCopyBraille.addEventListener('click', function () { copyText(state.lastResult.unicode, t().copyBraille); });
  el.btnCopyBrf.addEventListener('click', function () { copyText(state.lastResult.brf, 'BRF'); });
  el.btnDownloadBrf.addEventListener('click', downloadBrf);
  el.btnVibrate.addEventListener('click', playTactilePulse);
  el.btnSave.addEventListener('click', function () {
    if (!el.sourceInput.value.trim()) {
      showToast(t().enterTextFirst);
      return;
    }
    addHistoryItem(el.sourceInput.value, state.lastResult.unicode, false);
  });

  el.ocrFileInput.addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0];
    handleImageScan(file);
  });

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
    if (state.composedText.trim()) addHistoryItem(state.composedText, '', true);
    speakText(state.composedText);
  });
  el.btnCopyB2t.addEventListener('click', function () { copyText(state.composedText, t().copyText); });

  el.btnDecodePaste.addEventListener('click', function () {
    var raw = el.pasteBrailleInput.value;
    if (!raw.trim()) return;
    var decoded = window.BrailleEngine.brailleToText(raw);
    state.composedText = decoded;
    state.b2tNumberMode = false;
    state.b2tCapitalNext = false;
    renderComposedText();
    renderDotKeypad();
    addHistoryItem(decoded, raw.trim(), true);
    vibrate(40);
  });

  el.btnNextQuestion.addEventListener('click', function () {
    vibrate(35);
    loadNextQuestion(true);
  });
  el.btnQuizHint.addEventListener('click', function () {
    var dots = getDotsForLetter(state.quizTarget);
    el.quizDotHint.textContent = t().quizHintPrefix + dots.join(', ');
    vibrate(35);
    var hintSpeech = state.lang === 'ta'
      ? 'உயர்ந்த புள்ளிகள் ' + dots.join(', ')
      : 'Raised dots are ' + dots.join(', ');
    speakText(hintSpeech, t().speechLang, true);
  });
  el.btnResetScore.addEventListener('click', function () {
    state.quizCorrect = 0;
    state.quizTotal = 0;
    updateScoreUI();
    vibrate(35);
  });

  el.btnClearHistory.addEventListener('click', function () {
    saveHistoryList([]);
    renderHistory();
    vibrate(35);
  });

  el.btnTheme.addEventListener('click', function () {
    state.themeIndex = (state.themeIndex + 1) % THEMES.length;
    applyTheme(THEMES[state.themeIndex]);
    vibrate(30);
  });

  el.btnTextSize.addEventListener('click', function () {
    state.largeText = !state.largeText;
    el.body.classList.toggle('large-text', state.largeText);
    el.btnTextSize.textContent = state.largeText ? 'A-' : 'A+';
    vibrate(30);
  });

  // PWA Install Prompt
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    el.btnInstallPwa.hidden = false;
  });

  el.btnInstallPwa.addEventListener('click', function () {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    state.deferredInstallPrompt.userChoice.then(function () {
      state.deferredInstallPrompt = null;
      el.btnInstallPwa.hidden = true;
    }).catch(function () { /* ignore */ });
  });

  window.addEventListener('appinstalled', function () {
    state.deferredInstallPrompt = null;
    el.btnInstallPwa.hidden = true;
    showToast('BrailleBridge installed!');
  });

  // Preload voices so ta-IN / en-IN voices are ready when user taps Speak
  if ('speechSynthesis' in window && typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
    window.speechSynthesis.onvoiceschanged = function () {
      window.speechSynthesis.getVoices();
    };
  }

  /* =========================================================
     INIT
     ========================================================= */
  try {
    var savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme && THEMES.indexOf(savedTheme) !== -1) {
      state.themeIndex = THEMES.indexOf(savedTheme);
    }
    var savedLang = localStorage.getItem(LANG_KEY);
    if (savedLang === 'ta' || savedLang === 'en') {
      state.lang = savedLang;
    }
  } catch (e) { /* ignore */ }

  el.sourceInput.value = I18N[state.lang].defaultSample;
  applyTheme(THEMES[state.themeIndex]);
  applyLanguage(state.lang, false);

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(function () { /* ignore */ });
  }
})();
