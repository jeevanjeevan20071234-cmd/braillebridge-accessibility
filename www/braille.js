/* BrailleBridge - Grade 1 English Braille & BRF Engine
 * Converts printed text into Unicode Braille (U+2800..U+283F),
 * Braille Ready Format (BRF ASCII), and 6-dot tactile cell data.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BrailleEngine = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var BRAILLE_BASE = 0x2800;

  // Official North American Braille ASCII table indexed by 6-bit dot mask (dots 1..6)
  var BRF_TABLE = " A1B'K2L@CIF/MSP\"E3H9O6R^DJG>NTQ,*5<-U8V.%[$+X!&;:4\\0Z7(_?W]#Y)=";

  // Dot-number arrays for standard Grade 1 English Braille (a-z)
  var LETTER_DOTS = {
    a: [1],
    b: [1, 2],
    c: [1, 4],
    d: [1, 4, 5],
    e: [1, 5],
    f: [1, 2, 4],
    g: [1, 2, 4, 5],
    h: [1, 2, 5],
    i: [2, 4],
    j: [2, 4, 5],
    k: [1, 3],
    l: [1, 2, 3],
    m: [1, 3, 4],
    n: [1, 3, 4, 5],
    o: [1, 3, 5],
    p: [1, 2, 3, 4],
    q: [1, 2, 3, 4, 5],
    r: [1, 2, 3, 5],
    s: [2, 3, 4],
    t: [2, 3, 4, 5],
    u: [1, 3, 6],
    v: [1, 2, 3, 6],
    w: [2, 4, 5, 6],
    x: [1, 3, 4, 6],
    y: [1, 3, 4, 5, 6],
    z: [1, 3, 5, 6]
  };

  // Standard Bharati Braille (Tamil) dot-number patterns
  // 12 Vowels (உயிரெழுத்துக்கள்) + 18 Consonants (மெய்யெழுத்துக்கள் அடிப்படை)
  var TAMIL_DOTS = {
    'அ': [1],
    'ஆ': [3, 4, 5],
    'இ': [2, 4],
    'ஈ': [3, 5],
    'உ': [1, 3, 6],
    'ஊ': [1, 2, 5, 6],
    'எ': [2, 6],
    'ஏ': [1, 5],
    'ஐ': [3, 4],
    'ஒ': [1, 3, 4, 6],
    'ஓ': [1, 3, 5],
    'ஔ': [2, 4, 6],
    'க': [1, 3],
    'ங': [3, 4, 6],
    'ச': [1, 4],
    'ஞ': [2, 5],
    'ட': [2, 3, 4, 5, 6],
    'ண': [3, 4, 5, 6],
    'த': [2, 3, 4, 5],
    'ந': [1, 3, 4, 5],
    'ப': [1, 2, 3, 4],
    'ம': [1, 3, 4],
    'ய': [1, 3, 4, 5, 6],
    'ர': [1, 2, 3, 5],
    'ல': [1, 2, 3],
    'வ': [1, 2, 3, 6],
    'ழ': [1, 2, 3, 5, 6],
    'ள': [4, 5, 6],
    'ற': [1, 2, 4, 5, 6],
    'ன': [5, 6]
  };

  // Ordered list of the 30 core Tamil letters for Learn/Quiz views
  var TAMIL_LETTERS = [
    'அ', 'ஆ', 'இ', 'ஈ', 'உ', 'ஊ', 'எ', 'ஏ', 'ஐ', 'ஒ', 'ஓ', 'ஔ',
    'க', 'ங', 'ச', 'ஞ', 'ட', 'ண', 'த', 'ந', 'ப', 'ம', 'ய', 'ர',
    'ல', 'வ', 'ழ', 'ள', 'ற', 'ன'
  ];

  // Tamil vowel signs (matras), pulli (்), and aytham (ஃ) for full Tamil words
  var TAMIL_SIGNS = {
    '\u0BBE': { dots: [3, 4, 5], label: 'Tamil vowel sign aa (ா)' },
    '\u0BBF': { dots: [2, 4], label: 'Tamil vowel sign i (ி)' },
    '\u0BC0': { dots: [3, 5], label: 'Tamil vowel sign ii (ீ)' },
    '\u0BC1': { dots: [1, 3, 6], label: 'Tamil vowel sign u (ு)' },
    '\u0BC2': { dots: [1, 2, 5, 6], label: 'Tamil vowel sign uu (ூ)' },
    '\u0BC6': { dots: [2, 6], label: 'Tamil vowel sign e (ெ)' },
    '\u0BC7': { dots: [1, 5], label: 'Tamil vowel sign ee (ே)' },
    '\u0BC8': { dots: [3, 4], label: 'Tamil vowel sign ai (ை)' },
    '\u0BCA': { dots: [1, 3, 4, 6], label: 'Tamil vowel sign o (ொ)' },
    '\u0BCB': { dots: [1, 3, 5], label: 'Tamil vowel sign oo (ோ)' },
    '\u0BCC': { dots: [2, 4, 6], label: 'Tamil vowel sign au (ௌ)' },
    '\u0BCD': { dots: [4], label: 'Tamil pulli (்)' },
    '\u0B83': { dots: [6], label: 'Tamil aytham (ஃ)' }
  };

  // Indicators (prefix cells)
  var CAPITAL_DOTS = [6];            // ⠠
  var NUMBER_DOTS = [3, 4, 5, 6];    // ⠼
  var LETTER_IND_DOTS = [5, 6];      // ⠰ (cancels numeric mode before a-j)

  // Digits reuse a-j after the number indicator
  var DIGIT_TO_LETTER = {
    '1': 'a',
    '2': 'b',
    '3': 'c',
    '4': 'd',
    '5': 'e',
    '6': 'f',
    '7': 'g',
    '8': 'h',
    '9': 'i',
    '0': 'j'
  };

  // Common 6-dot Grade 1 punctuation (single-cell & multi-cell)
  var PUNCT_DOTS = {
    ',': [[2]],
    ';': [[2, 3]],
    ':': [[2, 5]],
    '.': [[2, 5, 6]],
    '!': [[2, 3, 5]],
    '?': [[2, 3, 6]],
    "'": [[3]],
    '-': [[3, 6]],
    '/': [[3, 4]],
    '(': [[5], [1, 2, 6]],
    ')': [[5], [3, 4, 5]],
    '"': [[2, 3, 6]],
    '@': [[4], [1]],
    '&': [[4], [1, 2, 3, 4, 6]],
    '#': [[4, 5, 6], [1, 4, 5, 6]],
    '+': [[5], [2, 3, 5]],
    '=': [[5], [2, 3, 5, 6]],
    '*': [[5], [3, 5]],
    '%': [[4, 6], [3, 5, 6]],
    '$': [[4], [2, 3, 4]]
  };

  function dotsToMask(dots) {
    var mask = 0;
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      if (d >= 1 && d <= 6) {
        mask |= 1 << (d - 1);
      }
    }
    return mask;
  }

  function dotsToUnicode(dots) {
    return String.fromCharCode(BRAILLE_BASE + dotsToMask(dots));
  }

  function dotsToBrf(dots) {
    return BRF_TABLE.charAt(dotsToMask(dots));
  }

  function makeCell(dots, sourceChar, label) {
    return {
      char: dotsToUnicode(dots),
      brf: dotsToBrf(dots),
      dots: dots.slice(),
      mask: dotsToMask(dots),
      source: sourceChar,
      label: label
    };
  }

  /**
   * Convert printed text to Grade 1 Braille.
   * Options:
   *   includeIndicators (boolean, default true): add capital (⠠) and number (⠼) signs
   * Returns { unicode, brf, cells, stats }
   */
  function convertText(input, options) {
    var text = typeof input === 'string' ? input : '';
    var opts = options || {};
    var includeIndicators = opts.includeIndicators !== false;

    var unicode = '';
    var brf = '';
    var cells = [];
    var inNumberMode = false;
    var quoteOpen = true;
    var raisedDotsCount = 0;
    var totalCells = 0;

    function pushCell(dots, source, label) {
      var cell = makeCell(dots, source, label);
      cells.push(cell);
      unicode += cell.char;
      brf += cell.brf;
      if (source !== '\n') {
        totalCells += 1;
        raisedDotsCount += dots.length;
      }
    }

    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);

      if (ch === '\r') {
        continue;
      }

      if (ch === '\n') {
        inNumberMode = false;
        unicode += '\n';
        brf += '\n';
        cells.push({ char: '\n', brf: '\n', dots: [], mask: 0, source: '\n', label: 'New line' });
        continue;
      }

      if (ch === ' ' || ch === '\t') {
        inNumberMode = false;
        pushCell([], ' ', 'Space');
        continue;
      }

      // Digits 0-9
      if (DIGIT_TO_LETTER[ch]) {
        if (includeIndicators && !inNumberMode) {
          pushCell(NUMBER_DOTS, '#', 'Number sign');
          inNumberMode = true;
        }
        var dLetter = DIGIT_TO_LETTER[ch];
        pushCell(LETTER_DOTS[dLetter], ch, 'Digit ' + ch);
        continue;
      }

      // Decimal point or comma inside a number keeps numeric mode active
      if (inNumberMode && (ch === '.' || ch === ',')) {
        var nextCh = text.charAt(i + 1);
        if (DIGIT_TO_LETTER[nextCh]) {
          var sepDots = ch === '.' ? [2, 5, 6] : [2];
          pushCell(sepDots, ch, ch === '.' ? 'Decimal point' : 'Numeric comma');
          continue;
        }
      }

      // Tamil letters (Bharati Braille)
      if (TAMIL_DOTS[ch]) {
        inNumberMode = false;
        pushCell(TAMIL_DOTS[ch], ch, 'Tamil ' + ch);
        continue;
      }

      // Tamil vowel signs, pulli (்), and aytham (ஃ)
      if (TAMIL_SIGNS[ch]) {
        inNumberMode = false;
        pushCell(TAMIL_SIGNS[ch].dots, ch, TAMIL_SIGNS[ch].label);
        continue;
      }

      // Letters A-Z / a-z
      var lower = ch.toLowerCase();
      if (LETTER_DOTS[lower]) {
        var isUpper = ch !== lower && ch === ch.toUpperCase();
        // Cancel numeric mode if a-j immediately follows a digit
        if (includeIndicators && inNumberMode && lower >= 'a' && lower <= 'j') {
          pushCell(LETTER_IND_DOTS, '', 'Letter indicator');
        }
        inNumberMode = false;

        if (includeIndicators && isUpper) {
          pushCell(CAPITAL_DOTS, '', 'Capital sign');
        }
        pushCell(LETTER_DOTS[lower], ch, (isUpper ? 'Capital ' : 'Letter ') + lower.toUpperCase());
        continue;
      }

      // Smart quote open/close
      if (ch === '"') {
        inNumberMode = false;
        var qDots = quoteOpen ? [2, 3, 6] : [3, 5, 6];
        pushCell(qDots, ch, quoteOpen ? 'Opening quote' : 'Closing quote');
        quoteOpen = !quoteOpen;
        continue;
      }

      // Punctuation
      inNumberMode = false;
      if (PUNCT_DOTS[ch]) {
        var seq = PUNCT_DOTS[ch];
        for (var p = 0; p < seq.length; p++) {
          pushCell(seq[p], ch, seq.length > 1 ? 'Symbol ' + ch + ' (' + (p + 1) + '/' + seq.length + ')' : 'Punctuation ' + ch);
        }
        continue;
      }

      // Unsupported character fallback: keep visible as blank spacer cell
      pushCell([], ch, 'Unmapped (' + ch + ')');
    }

    return {
      unicode: unicode,
      brf: brf,
      cells: cells,
      stats: {
        characters: text.replace(/\r/g, '').length,
        brailleCells: totalCells,
        raisedDots: raisedDotsCount
      }
    };
  }

  /**
   * Reverse helper: convert Unicode Braille back to plain text (best-effort Grade 1).
   */
  function brailleToText(brailleStr) {
    var maskToLetter = {};
    var keys = Object.keys(LETTER_DOTS);
    for (var i = 0; i < keys.length; i++) {
      maskToLetter[dotsToMask(LETTER_DOTS[keys[i]])] = keys[i];
    }
    var letterToDigit = { a: '1', b: '2', c: '3', d: '4', e: '5', f: '6', g: '7', h: '8', i: '9', j: '0' };
    var maskToPunct = {
      2: ',',
      6: ';',
      18: ':',
      50: '.',
      22: '!',
      38: '?',
      4: "'",
      36: '-',
      12: '/'
    };

    var out = '';
    var capNext = false;
    var numMode = false;
    var capMask = dotsToMask(CAPITAL_DOTS);
    var numMask = dotsToMask(NUMBER_DOTS);
    var letterIndMask = dotsToMask(LETTER_IND_DOTS);

    for (var j = 0; j < brailleStr.length; j++) {
      var ch = brailleStr.charAt(j);
      var code = brailleStr.charCodeAt(j);
      if (ch === '\n' || ch === '\r') {
        out += ch;
        capNext = false;
        numMode = false;
        continue;
      }
      if (code < BRAILLE_BASE || code > BRAILLE_BASE + 63) {
        out += ch;
        capNext = false;
        numMode = false;
        continue;
      }
      var mask = code - BRAILLE_BASE;
      if (mask === 0) {
        out += ' ';
        capNext = false;
        numMode = false;
      } else if (mask === capMask) {
        capNext = true;
      } else if (mask === numMask) {
        numMode = true;
      } else if (mask === letterIndMask) {
        numMode = false;
      } else if (maskToLetter[mask]) {
        var ltr = maskToLetter[mask];
        if (numMode && letterToDigit[ltr]) {
          out += letterToDigit[ltr];
        } else {
          out += capNext ? ltr.toUpperCase() : ltr;
          capNext = false;
        }
      } else if (maskToPunct[mask]) {
        out += maskToPunct[mask];
        capNext = false;
        if (mask !== 50 && mask !== 2) {
          numMode = false;
        }
      } else {
        out += '?';
        capNext = false;
        numMode = false;
      }
    }
    return out;
  }

  /**
   * Look up a single 6-dot Braille cell (array of dot numbers 1..6).
   * Used by the interactive 6-dot Braille-to-Text keypad.
   */
  function lookupDots(dots, options) {
    var opts = options || {};
    var normalized = [];
    if (Array.isArray(dots)) {
      for (var i = 0; i < dots.length; i++) {
        var d = parseInt(dots[i], 10);
        if (d >= 1 && d <= 6 && normalized.indexOf(d) === -1) {
          normalized.push(d);
        }
      }
      normalized.sort(function (a, b) { return a - b; });
    }

    var mask = dotsToMask(normalized);
    var unicode = dotsToUnicode(normalized);
    var brf = dotsToBrf(normalized);

    if (mask === 0) {
      return {
        mask: 0, unicode: unicode, brf: brf, dots: [],
        type: 'space', value: ' ', label: 'Space (no dots)'
      };
    }

    if (mask === dotsToMask(CAPITAL_DOTS)) {
      return {
        mask: mask, unicode: unicode, brf: brf, dots: normalized,
        type: 'capital', value: '', label: 'Capital indicator'
      };
    }

    if (mask === dotsToMask(NUMBER_DOTS)) {
      return {
        mask: mask, unicode: unicode, brf: brf, dots: normalized,
        type: 'number', value: '', label: 'Number indicator'
      };
    }

    if (mask === dotsToMask(LETTER_IND_DOTS)) {
      return {
        mask: mask, unicode: unicode, brf: brf, dots: normalized,
        type: 'letterIndicator', value: '', label: 'Letter indicator'
      };
    }

    var letterToDigit = { a: '1', b: '2', c: '3', d: '4', e: '5', f: '6', g: '7', h: '8', i: '9', j: '0' };
    var keys = Object.keys(LETTER_DOTS);
    for (var k = 0; k < keys.length; k++) {
      var ltr = keys[k];
      if (dotsToMask(LETTER_DOTS[ltr]) === mask) {
        if (opts.numberMode && letterToDigit[ltr]) {
          var digit = letterToDigit[ltr];
          return {
            mask: mask, unicode: unicode, brf: brf, dots: normalized,
            type: 'digit', value: digit, label: 'Number ' + digit
          };
        }
        var outChar = opts.capitalNext ? ltr.toUpperCase() : ltr;
        return {
          mask: mask, unicode: unicode, brf: brf, dots: normalized,
          type: 'letter', value: outChar, label: (opts.capitalNext ? 'Capital ' : 'Letter ') + ltr.toUpperCase()
        };
      }
    }

    var maskToPunct = {
      2: ',',
      6: ';',
      18: ':',
      50: '.',
      22: '!',
      38: '?',
      4: "'",
      36: '-',
      12: '/'
    };
    if (maskToPunct[mask]) {
      return {
        mask: mask, unicode: unicode, brf: brf, dots: normalized,
        type: 'punct', value: maskToPunct[mask], label: 'Punctuation ' + maskToPunct[mask]
      };
    }

    return {
      mask: mask, unicode: unicode, brf: brf, dots: normalized,
      type: 'unknown', value: '', label: 'Unknown Braille pattern (dots ' + normalized.join(', ') + ')'
    };
  }

  return {
    convertText: convertText,
    brailleToText: brailleToText,
    lookupDots: lookupDots,
    dotsToMask: dotsToMask,
    dotsToUnicode: dotsToUnicode,
    dotsToBrf: dotsToBrf,
    LETTER_DOTS: LETTER_DOTS,
    DIGIT_TO_LETTER: DIGIT_TO_LETTER,
    TAMIL_DOTS: TAMIL_DOTS,
    TAMIL_LETTERS: TAMIL_LETTERS,
    TAMIL_SIGNS: TAMIL_SIGNS
  };
});
