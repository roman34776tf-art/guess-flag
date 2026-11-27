/* ============================================================
   АТЛАС — логика игры
   Без зависимостей. Все флаги лежат локально.
   ============================================================ */

(function () {
  'use strict';

  var $ = function (selector, root) {
    return (root || document).querySelector(selector);
  };
  var $$ = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };

  var FLAGS = Array.isArray(window.FLAGS) ? window.FLAGS.slice() : [];
  var COUNTRY_INDEX = [];
  var PREF_KEY = 'atlas-prefs-v1';
  var STATS_KEY = 'atlas-stats-v1';
  var THEME_KEY = 'atlas-theme';
  var MODE_LABELS = {
    error: 'До первой ошибки',
    '25': '25 флагов',
    '50': '50 флагов',
    '75': '75 флагов',
    '100': '100 флагов'
  };
  var MODE_SUMMARY = {
    error: 'Марафон',
    '25': '25 флагов',
    '50': '50 флагов',
    '75': '75 флагов',
    '100': '100 флагов'
  };
  var ANSWER_LABELS = {
    cards: 'карточки',
    input: 'ввод'
  };
  var ALIASES = {
    RU: ['россия', 'рф'],
    US: ['сша', 'америка', 'соединенные штаты', 'соединенные штаты америки', 'usa'],
    GB: ['великобритания', 'британия', 'англия', 'соединенное королевство'],
    AE: ['оаэ', 'эмираты'],
    KR: ['корея', 'южная корея', 'республика корея'],
    KP: ['кндр', 'северная корея'],
    CD: ['др конго', 'демократическая республика конго'],
    CG: ['конго', 'республика конго'],
    CZ: ['чехия', 'чешская республика'],
    CI: ['кот д ивуар', 'берег слоновой кости'],
    CV: ['кабо верде', 'зеленый мыс'],
    SZ: ['эсватини', 'свазиленд'],
    MM: ['мьянма', 'бирма'],
    TL: ['восточный тимор', 'тимор лесте'],
    BY: ['беларусь', 'белоруссия'],
    MD: ['молдова', 'молдавия'],
    KG: ['кыргызстан', 'киргизия'],
    MK: ['северная македония', 'македония'],
    BS: ['багамы', 'багамские острова'],
    SC: ['сейшелы', 'сейшельские острова'],
    DO: ['доминикана', 'доминиканская республика'],
    NL: ['нидерланды', 'голландия'],
    VA: ['ватикан'],
    PS: ['палестина', 'государство палестина'],
    LA: ['лаос'],
    BN: ['бруней'],
    FM: ['микронезия'],
    MH: ['маршалловы острова', 'маршалловы'],
    SB: ['соломоновы острова', 'соломоновы'],
    ST: ['сан томе и принсипи'],
    KN: ['сент китс и невис'],
    VC: ['сент винсент и гренадины'],
    LC: ['сент люсия'],
    TT: ['тринидад и тобаго']
  };
  var TIMER_LABELS = {
    0: 'без таймера',
    5: '5 секунд на флаг',
    10: '10 секунд на флаг',
    15: '15 секунд на флаг',
    30: '30 секунд на флаг'
  };
  var TIMER_CAPTIONS = {
    0: 'без таймера',
    5: '5 секунд',
    10: '10 секунд',
    15: '15 секунд',
    30: '30 секунд'
  };

  var screens = {
    menu: $('#screen-menu'),
    game: $('#screen-game'),
    result: $('#screen-result')
  };

  var el = {
    body: document.body,
    startBtn: $('#start-btn'),
    startSummary: $('#start-summary'),
    recordLine: $('#record-line'),
    recordText: $('#record-text'),
    resetRecord: $('#reset-record'),
    setupHelp: $('#setup-help'),
    brandHome: $('#brand-home'),
    headExit: $('#head-exit'),
    themeToggle: $('#theme-toggle'),
    themeColor: $('#theme-color'),

    gameScreen: $('#screen-game'),
    gameModeLabel: $('#game-mode-label'),
    gameQuestionLabel: $('#game-question-label'),
    gameTotalLabel: $('#game-total-label'),
    progressFill: $('#progress-fill'),
    liveCorrect: $('#live-correct'),
    liveStreak: $('#live-streak'),
    liveMistakes: $('#live-mistakes'),

    timerBox: $('#timer-box'),
    timerProgress: $('#timer-progress'),
    timerValue: $('#timer-value'),
    timerCaption: $('#timer-caption'),

    flagPanel: $('.flag-panel'),
    flagImage: $('#flag-image'),
    flagGlow: $('#flag-glow'),
    flagNumber: $('#flag-number'),
    flagStatus: $('#flag-status'),

    questionPre: $('#question-pre'),
    questionText: $('#question-text'),
    questionHint: $('#question-hint'),
    guessBlock: $('#guess-block'),
    guessForm: $('#guess-form'),
    guessInput: $('#guess-input'),
    guessToggle: $('#guess-toggle'),
    guessFeedback: $('#guess-feedback'),
    countryMenu: $('#country-menu'),
    countryList: $('#country-list'),
    revealBtn: $('#reveal-btn'),
    revealLabel: $('#reveal-label'),
    answerPanel: $('#answer-panel'),
    answerKicker: $('#answer-kicker'),
    answerName: $('#answer-name'),
    answerOfficial: $('#answer-official'),
    answerStatus: $('#answer-status'),
    answerNote: $('#answer-note'),
    continueBtn: $('#continue-btn'),
    continueLabel: $('#continue-label'),
    missBtn: $('#miss-btn'),
    answerHint: $('#answer-hint'),
    gameExit: $('#game-exit'),

    resultScreen: $('#screen-result'),
    resultTitle: $('#result-title'),
    resultSubtitle: $('#result-subtitle'),
    resultNumber: $('#result-number'),
    resultDenom: $('#result-denom'),
    resultUnit: $('#result-unit'),
    statAccuracy: $('#stat-accuracy'),
    statStreak: $('#stat-streak'),
    statMistakes: $('#stat-mistakes'),
    statTime: $('#stat-time'),
    lastFlag: $('#last-flag'),
    lastFlagImage: $('#last-flag-image'),
    lastFlagLabel: $('#last-flag-label'),
    lastFlagName: $('#last-flag-name'),
    resultRecord: $('#result-record'),
    againBtn: $('#again-btn'),
    resultMenuBtn: $('#result-menu-btn'),
    shareBtn: $('#share-btn'),

    confetti: $('#confetti-layer'),
    toast: $('#toast'),
    changelogModal: $('#changelog-modal'),
    changelogDialog: $('.changelog-dialog'),
    changelogClose: $('#changelog-close')
  };

  var state = {
    screen: 'menu',
    mode: 'error',
    timer: 0,
    answerMode: 'cards',
    menuOpen: false,
    activeOption: -1,
    filteredCountries: [],
    suppressSubmitUntil: 0,
    deck: [],
    index: 0,
    questionNo: 1,
    correct: 0,
    mistakes: 0,
    streak: 0,
    bestStreak: 0,
    revealed: false,
    resolved: false,
    outcome: 'self',
    timedOut: false,
    lastMiss: null,
    lastGuess: '',
    startedAt: 0,
    isOver: false,
    timerDuration: 0,
    timerEnd: 0,
    timerActive: false,
    timerRAF: 0,
    timerPausedAt: 0,
    timerPausedRemaining: null,
    previousBestStreak: 0,
    previousModeBest: null,
    lastFocused: null,
    changelogOpen: false,
    keyboardUser: false
  };

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- утилиты ---------- */

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* В приватном режиме localStorage может быть недоступен. */
    }
  }

  function loadStats() {
    var stats = readJSON(STATS_KEY, {});
    if (!stats.bestStreak || typeof stats.bestStreak !== 'number') stats.bestStreak = 0;
    if (!stats.scores || typeof stats.scores !== 'object') stats.scores = {};
    return stats;
  }

  function loadPrefs() {
    var prefs = readJSON(PREF_KEY, {});
    var mode = String(prefs.mode || 'error');
    var timer = Number(prefs.timer);
    var answerMode = String(prefs.answerMode || 'cards');
    if (!MODE_LABELS[mode]) mode = 'error';
    if ([0, 5, 10, 15, 30].indexOf(timer) === -1) timer = 0;
    if (answerMode !== 'cards' && answerMode !== 'input') answerMode = 'cards';
    return { mode: mode, timer: timer, answerMode: answerMode };
  }

  function savePrefs() {
    writeJSON(PREF_KEY, {
      mode: getSelectedMode(),
      timer: getSelectedTimer(),
      answerMode: getSelectedAnswerMode()
    });
  }

  function getSelectedMode() {
    var input = $('input[name="mode"]:checked');
    return input ? input.value : 'error';
  }

  function getSelectedTimer() {
    var input = $('input[name="timer"]:checked');
    return input ? Number(input.value) : 0;
  }

  function getSelectedAnswerMode() {
    var input = $('input[name="answerMode"]:checked');
    return input ? input.value : 'cards';
  }

  function setRadio(name, value) {
    var input = $('input[name="' + name + '"][value="' + value + '"]');
    if (input) input.checked = true;
    syncChoiceStyles();
  }

  function syncChoiceStyles() {
    $$('.mode-card, .timer-chip, .answer-option').forEach(function (label) {
      var input = label.querySelector('input');
      if (!input) return;
      label.classList.toggle('is-active', input.checked);
    });
  }

  function updateStartSummary() {
    if (!el.startSummary) return;
    var mode = getSelectedMode();
    var timer = getSelectedTimer();
    var answerMode = getSelectedAnswerMode();
    var timerText = timer === 0 ? 'без таймера' : timer + ' секунд на флаг';
    el.startSummary.textContent = MODE_SUMMARY[mode] + ' · ' + ANSWER_LABELS[answerMode] + ' · ' + timerText;
  }

  function updateSetupHelp() {
    if (!el.setupHelp) return;
    var text = getSelectedAnswerMode() === 'input'
      ? 'Напишите название страны. Небольшие опечатки засчитываются. В марафоне ошибка сразу завершает игру.'
      : 'После ответа: «Продолжить» — угадали, «Не угадал» — ошибка. В марафоне ошибка сразу завершает игру.';
    el.setupHelp.innerHTML = '<span aria-hidden="true">✦</span> ' + text;
  }

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme, persist) {
    var next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    if (el.themeColor) el.themeColor.setAttribute('content', next === 'dark' ? '#0d1612' : '#f3ede1');
    if (el.themeToggle) {
      var isDark = next === 'dark';
      el.themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      el.themeToggle.setAttribute('aria-label', isDark ? 'Включить светлую тему' : 'Включить тёмную тему');
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        /* ignore */
      }
    }
  }

  function hasSavedRecords(stats) {
    if (stats.bestStreak > 0) return true;
    return Object.keys(stats.scores || {}).some(function (key) {
      return Number(stats.scores[key]) > 0;
    });
  }

  function openChangelog() {
    if (!el.changelogModal || state.changelogOpen) return;
    state.lastFocused = document.activeElement;
    state.changelogOpen = true;
    el.changelogModal.hidden = false;
    document.body.classList.add('modal-open');
    window.setTimeout(function () {
      if (el.changelogClose) el.changelogClose.focus({ preventScroll: true });
    }, 40);
  }

  function closeChangelog() {
    if (!el.changelogModal || !state.changelogOpen) return;
    state.changelogOpen = false;
    el.changelogModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
      state.lastFocused.focus({ preventScroll: true });
    }
  }

  function trapChangelogFocus(event) {
    if (!state.changelogOpen || event.key !== 'Tab' || !el.changelogDialog) return;
    var focusable = $$('button, a[href], input, [tabindex]:not([tabindex="-1"])', el.changelogDialog)
      .filter(function (node) { return !node.disabled && node.offsetParent !== null; });
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function updateRecordLine() {
    if (!el.recordLine) return;
    var stats = loadStats();
    var mode = getSelectedMode();
    var modeBest = stats.scores[mode];
    var hasRecords = hasSavedRecords(stats);
    var text = 'Личный рекорд появится после первой игры.';

    if (mode === 'error' && typeof modeBest === 'number' && modeBest > 0) {
      text = 'Рекорд марафона: ' + modeBest + ' ' + plural(modeBest, 'флаг', 'флага', 'флагов') + ' подряд.';
    } else if (mode !== 'error' && typeof modeBest === 'number' && modeBest > 0) {
      text = 'Рекорд на дистанции: ' + modeBest + ' из ' + mode + '.';
    } else if (stats.bestStreak > 0) {
      text = 'Личный рекорд: ' + stats.bestStreak + ' ' + plural(stats.bestStreak, 'флаг', 'флага', 'флагов') + ' подряд.';
    }

    if (el.recordText) el.recordText.textContent = text;
    el.recordLine.classList.toggle('is-record', hasRecords);
    if (el.resetRecord) el.resetRecord.hidden = !hasRecords;
  }

  function plural(n, one, few, many) {
    var mod10 = n % 10;
    var mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function flagSrc(flag) {
    return String(flag.file).indexOf('data:') === 0 ? flag.file : 'assets/flags/' + flag.file;
  }

  function getCurrentFlag() {
    return state.deck[state.index] || null;
  }

  function normalizeAnswer(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[^a-zа-я0-9]+/gi, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;

    var previous = new Array(b.length + 1);
    var current = new Array(b.length + 1);
    var i;
    var j;

    for (j = 0; j <= b.length; j += 1) previous[j] = j;

    for (i = 1; i <= a.length; i += 1) {
      current[0] = i;
      for (j = 1; j <= b.length; j += 1) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        current[j] = Math.min(
          current[j - 1] + 1,
          previous[j] + 1,
          previous[j - 1] + cost
        );
      }
      var swap = previous;
      previous = current;
      current = swap;
    }

    return previous[b.length];
  }

  function guessCandidates(flag) {
    var list = [flag.name, flag.official].concat(ALIASES[flag.code] || []);
    var seen = {};
    return list.map(normalizeAnswer).filter(function (candidate) {
      if (!candidate || seen[candidate]) return false;
      seen[candidate] = true;
      return true;
    });
  }

  function matchGuess(value, flag) {
    var input = normalizeAnswer(value);
    if (!input) return { empty: true, ok: false, typo: false };

    var best = { distance: Infinity, candidate: '' };
    guessCandidates(flag).forEach(function (candidate) {
      var distance = levenshtein(input, candidate);
      if (distance < best.distance) {
        best = { distance: distance, candidate: candidate };
      }
    });

    if (best.distance === 0) {
      return { empty: false, ok: true, typo: false };
    }

    var length = best.candidate.length;
    var allowed = length < 5 ? 0 : length <= 8 ? 1 : length <= 14 ? 2 : 3;
    if (input.length >= 4 && best.distance <= allowed) {
      return { empty: false, ok: true, typo: true };
    }

    return { empty: false, ok: false, typo: false };
  }

  function shakeGuess() {
    if (!el.guessBlock) return;
    el.guessBlock.classList.remove('is-shaking');
    void el.guessBlock.offsetWidth;
    el.guessBlock.classList.add('is-shaking');
    window.setTimeout(function () {
      el.guessBlock.classList.remove('is-shaking');
    }, 450);
  }

  function buildCountryIndex() {
    COUNTRY_INDEX = FLAGS.map(function (flag) {
      return {
        flag: flag,
        name: flag.name,
        normName: normalizeAnswer(flag.name),
        normOfficial: normalizeAnswer(flag.official),
        aliases: (ALIASES[flag.code] || []).map(normalizeAnswer)
      };
    }).sort(function (a, b) { return a.name.localeCompare(b.name, 'ru'); });
  }

  function updateGuessHint() {
    if (!el.questionHint || state.answerMode !== 'input' || state.revealed) return;
    el.questionHint.innerHTML = document.activeElement === el.guessInput
      ? '<kbd>Enter</kbd> — проверить · <kbd>↓</kbd> — список'
      : '<kbd>Enter</kbd> — начать ввод';
  }

  function openCountryMenu() {
    if (state.answerMode !== 'input' || state.revealed || state.isOver) return;
    renderCountryOptions(el.guessInput.value);
    state.menuOpen = true;
    el.countryMenu.hidden = false;
    el.guessInput.setAttribute('aria-expanded', 'true');
    el.guessToggle.setAttribute('aria-expanded', 'true');
    updateGuessHint();
  }

  function closeCountryMenu() {
    if (!el.countryMenu) return;
    state.menuOpen = false;
    state.activeOption = -1;
    el.countryMenu.hidden = true;
    el.guessInput.setAttribute('aria-expanded', 'false');
    el.guessInput.removeAttribute('aria-activedescendant');
    el.guessToggle.setAttribute('aria-expanded', 'false');
    updateGuessHint();
  }

  function countryRank(item, query) {
    if (!query) return 0;
    if (item.normName === query) return 100;
    if (item.aliases.indexOf(query) !== -1) return 95;
    if (item.normName.indexOf(query) === 0) return 90;
    if (item.aliases.some(function (alias) { return alias.indexOf(query) === 0; })) return 80;
    if (item.normName.indexOf(query) !== -1) return 70;
    if (item.aliases.some(function (alias) { return alias.indexOf(query) !== -1; })) return 60;
    if (item.normOfficial.indexOf(query) === 0) return 50;
    if (item.normOfficial.indexOf(query) !== -1) return 40;
    return -1;
  }

  function renderCountryOptions(query) {
    var normalized = normalizeAnswer(query);
    var matches;

    if (!normalized) {
      matches = COUNTRY_INDEX.slice();
    } else {
      var primary = [];
      var fallback = [];
      COUNTRY_INDEX.forEach(function (item) {
        var rank = countryRank(item, normalized);
        if (rank >= 60) primary.push({ item: item, rank: rank });
        else if (rank >= 0) fallback.push({ item: item, rank: rank });
      });
      var source = primary.length ? primary : fallback;
      source.sort(function (a, b) {
        return b.rank - a.rank || a.item.name.localeCompare(b.item.name, 'ru');
      });
      matches = source.map(function (entry) { return entry.item; });
    }

    state.filteredCountries = matches;
    state.activeOption = -1;
    el.countryList.innerHTML = '';
    if (!matches.length) {
      var empty = document.createElement('div');
      empty.className = 'country-empty';
      empty.textContent = 'Ничего не найдено';
      el.countryList.appendChild(empty);
      return;
    }
    var fragment = document.createDocumentFragment();
    matches.forEach(function (item, index) {
      var option = document.createElement('div');
      option.className = 'country-option';
      option.id = 'country-option-' + index;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.dataset.index = String(index);
      option.textContent = item.name;
      option.addEventListener('pointerdown', function (event) { event.preventDefault(); });
      option.addEventListener('click', function () { selectCountry(item); });
      fragment.appendChild(option);
    });
    el.countryList.appendChild(fragment);
    setActiveCountry(0);
  }

  function setActiveCountry(index) {
    var count = state.filteredCountries.length;
    if (!count) return;
    if (index < 0) index = count - 1;
    if (index >= count) index = 0;
    state.activeOption = index;
    $$('.country-option', el.countryList).forEach(function (option) {
      var active = Number(option.dataset.index) === index;
      option.classList.toggle('is-active', active);
      option.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    var activeEl = $('#country-option-' + index, el.countryList);
    if (activeEl) {
      el.guessInput.setAttribute('aria-activedescendant', activeEl.id);
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }

  function selectCountry(item) {
    el.guessInput.value = item.name;
    state.suppressSubmitUntil = performance.now() + 300;
    closeCountryMenu();
    el.guessInput.focus({ preventScroll: true });
    var end = el.guessInput.value.length;
    try { el.guessInput.setSelectionRange(end, end); } catch (error) {}
  }

  function shadeHex(hex, percent) {
    var num = parseInt(hex.replace('#', ''), 16);
    var amt = Math.round(2.55 * percent);
    var r = Math.min(255, Math.max(0, (num >> 16) + amt));
    var g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
    var b = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
    return '#' + (0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1);
  }

  function randomInt(max) {
    if (max <= 0) return 0;
    if (window.crypto && window.crypto.getRandomValues) {
      var limit = Math.floor(0xffffffff / max) * max;
      var buffer = new Uint32Array(1);
      do {
        window.crypto.getRandomValues(buffer);
      } while (buffer[0] >= limit);
      return buffer[0] % max;
    }
    return Math.floor(Math.random() * max);
  }

  function shuffle(items) {
    var list = items.slice();
    for (var i = list.length - 1; i > 0; i -= 1) {
      var j = randomInt(i + 1);
      var tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function formatTime(ms) {
    var total = Math.max(0, Math.round(ms / 1000));
    var minutes = Math.floor(total / 60);
    var seconds = total % 60;
    return minutes + ':' + String(seconds).padStart(2, '0');
  }

  function showToast(message) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.classList.add('is-visible');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      el.toast.classList.remove('is-visible');
    }, 2400);
  }

  function setScreen(name) {
    if (state.changelogOpen) closeChangelog();
    state.screen = name;
    el.body.dataset.screen = name;
    Object.keys(screens).forEach(function (key) {
      if (screens[key]) screens[key].hidden = key !== name;
    });
    if (name === 'menu') {
      updateRecordLine();
      updateStartSummary();
      updateSetupHelp();
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ---------- дек и вопрос ---------- */

  function makeDeck(mode) {
    var all = shuffle(FLAGS);
    if (mode === 'error') return all;
    return all.slice(0, Number(mode));
  }

  function preloadNextFlag() {
    var next = state.deck[state.index + 1];
    if (!next) return;
    var img = new Image();
    img.src = flagSrc(next);
  }

  function startGame() {
    if (!FLAGS.length) {
      showToast('Не удалось загрузить флаги');
      return;
    }

    stopTimer();
    state.mode = getSelectedMode();
    state.timer = getSelectedTimer();
    state.answerMode = getSelectedAnswerMode();
    state.deck = makeDeck(state.mode);
    state.index = 0;
    state.questionNo = 1;
    state.correct = 0;
    state.mistakes = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.revealed = false;
    state.resolved = false;
    state.outcome = 'self';
    state.timedOut = false;
    state.lastMiss = null;
    state.lastGuess = '';
    state.startedAt = performance.now();
    state.isOver = false;
    state.previousBestStreak = loadStats().bestStreak;
    state.previousModeBest = loadStats().scores[state.mode];
    if (typeof state.previousModeBest !== 'number') state.previousModeBest = 0;

    savePrefs();
    setScreen('game');
    renderQuestion();
  }

  function renderQuestion() {
    var flag = getCurrentFlag();
    if (!flag) {
      endGame();
      return;
    }

    stopTimer();
    state.revealed = false;
    state.resolved = false;
    state.outcome = 'self';
    state.timedOut = false;
    state.lastGuess = '';

    el.flagImage.classList.remove('is-loaded');
    el.flagImage.style.animation = 'none';
    void el.flagImage.offsetWidth;
    el.flagImage.style.animation = '';
    el.flagImage.src = flagSrc(flag);
    el.flagImage.alt = 'Флаг страны';
    el.flagGlow.src = flagSrc(flag);
    el.flagNumber.textContent = String(state.questionNo).padStart(2, '0');
    el.flagStatus.textContent = flag.status;
    el.flagPanel.classList.remove('is-revealed');

    el.questionPre.hidden = false;
    el.answerPanel.hidden = true;
    el.answerPanel.classList.remove('is-correct', 'is-wrong');
    el.continueLabel.textContent = 'Продолжить';
    el.answerOfficial.hidden = false;
    el.missBtn.hidden = false;
    el.answerHint.innerHTML = '<kbd>Enter</kbd> — продолжить · <kbd>M</kbd> — не угадал';

    var isInput = state.answerMode === 'input';
    el.guessBlock.hidden = !isInput;
    el.revealBtn.classList.toggle('is-giveup', isInput);
    el.revealLabel.textContent = isInput ? 'Не знаю — показать ответ' : 'Показать страну';
    el.questionText.textContent = isInput
      ? 'Выберите страну из списка или начните вводить. Небольшие опечатки не помешают.'
      : 'Вспомните название. Когда будете готовы — откройте ответ.';
    el.questionHint.innerHTML = isInput
      ? '<kbd>Enter</kbd> — начать ввод · <kbd>↓</kbd> — список'
      : '<kbd>Пробел</kbd> или <kbd>Enter</kbd> — открыть ответ';
    if (isInput) {
      el.guessInput.value = '';
      el.guessFeedback.textContent = '';
      el.guessFeedback.classList.remove('is-error');
      el.guessBlock.classList.remove('is-shaking');
      closeCountryMenu();
    }

    updateGameChrome();
    setupTimer();
    updateLiveScore();
    preloadNextFlag();

    if (state.screen === 'game') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    if (state.answerMode === 'input' && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
      window.setTimeout(function () {
        if (state.screen === 'game' && !state.revealed) {
          el.guessInput.focus({ preventScroll: true });
        }
      }, 80);
    }
  }

  function updateGameChrome() {
    el.gameScreen.dataset.mode = state.mode;
    el.gameModeLabel.textContent = MODE_LABELS[state.mode] + (state.answerMode === 'input' ? ' · ввод' : '');
    el.gameQuestionLabel.textContent = 'Флаг ' + state.questionNo;
    el.gameTotalLabel.textContent = state.mode === 'error' ? '∞' : state.mode;

    if (state.mode === 'error') {
      el.progressFill.style.width = '';
    } else {
      var total = Number(state.mode);
      var progress = ((state.questionNo - 1) / total) * 100;
      el.progressFill.style.width = progress + '%';
    }
  }

  function updateLiveScore() {
    el.liveCorrect.textContent = state.correct;
    el.liveStreak.textContent = state.streak;
    el.liveMistakes.textContent = state.mistakes;
  }

  /* ---------- таймер ---------- */

  function setupTimer() {
    if (!el.timerBox) return;
    if (state.timer === 0) {
      el.timerBox.classList.add('is-off');
      el.timerBox.classList.remove('is-low');
      el.timerValue.textContent = '∞';
      el.timerCaption.textContent = 'без таймера';
      el.timerProgress.style.strokeDashoffset = '0';
      el.timerBox.setAttribute('aria-label', 'Таймер выключен');
      return;
    }

    el.timerBox.classList.remove('is-off', 'is-low');
    el.timerValue.textContent = state.timer;
    el.timerCaption.textContent = 'на флаг';
    el.timerProgress.style.strokeDashoffset = '0';
    el.timerBox.setAttribute('aria-label', 'Таймер: ' + state.timer + ' секунд на флаг');
    startTimer();
  }

  function startTimer() {
    if (!state.timer) return;
    state.timerDuration = state.timer * 1000;
    state.timerEnd = performance.now() + state.timerDuration;
    state.timerActive = true;
    state.timerPausedRemaining = null;
    cancelAnimationFrame(state.timerRAF);
    state.timerRAF = requestAnimationFrame(tickTimer);
  }

  function stopTimer() {
    state.timerActive = false;
    if (state.timerRAF) {
      cancelAnimationFrame(state.timerRAF);
      state.timerRAF = 0;
    }
  }

  function tickTimer(now) {
    if (!state.timerActive || state.revealed) return;
    var remaining = Math.max(0, state.timerEnd - now);
    var fraction = state.timerDuration ? remaining / state.timerDuration : 0;
    var circumference = 169.646;
    el.timerProgress.style.strokeDashoffset = String(circumference * (1 - fraction));

    var seconds = Math.ceil(remaining / 1000);
    if (el.timerValue.textContent !== String(seconds)) {
      el.timerValue.textContent = String(seconds);
    }

    el.timerBox.classList.toggle('is-low', remaining <= Math.min(5000, state.timerDuration * 0.35));

    if (remaining <= 0) {
      el.timerValue.textContent = '0';
      el.timerProgress.style.strokeDashoffset = String(circumference);
      state.timerActive = false;
      openAnswer({ outcome: 'timeout' });
      return;
    }

    state.timerRAF = requestAnimationFrame(tickTimer);
  }

  function pauseTimerForTab() {
    if (!state.timerActive || state.revealed || state.timer === 0) return;
    state.timerPausedRemaining = Math.max(0, state.timerEnd - performance.now());
    stopTimer();
  }

  function resumeTimerForTab() {
    if (state.timerPausedRemaining === null || state.revealed || state.timer === 0) return;
    var remaining = state.timerPausedRemaining;
    state.timerPausedRemaining = null;
    state.timerEnd = performance.now() + remaining;
    state.timerActive = true;
    cancelAnimationFrame(state.timerRAF);
    state.timerRAF = requestAnimationFrame(tickTimer);
  }

  /* ---------- ответ ---------- */

  function openAnswer(options) {
    if (state.revealed || state.isOver) return;
    var flag = getCurrentFlag();
    if (!flag) return;

    var outcome = (options && options.outcome) || 'self';
    var typo = !!(options && options.typo);
    var guess = options && options.guess ? String(options.guess).trim() : '';

    stopTimer();
    closeCountryMenu();
    state.revealed = true;
    state.outcome = outcome;
    state.timedOut = outcome === 'timeout';
    state.resolved = outcome !== 'self';

    if (outcome === 'correct') {
      state.correct += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.lastGuess = guess;
      updateLiveScore();
    } else if (outcome === 'wrong' || outcome === 'gaveup' || outcome === 'timeout') {
      state.mistakes += 1;
      state.streak = 0;
      state.lastMiss = flag;
      state.lastGuess = guess;
      updateLiveScore();
    }

    if (outcome === 'timeout' && state.timer > 0) {
      el.timerValue.textContent = '0';
      el.timerCaption.textContent = 'время вышло';
      el.timerBox.classList.add('is-low');
    } else if (state.timer > 0) {
      el.timerCaption.textContent = 'пауза';
    }

    el.flagImage.alt = 'Флаг: ' + flag.name;
    el.answerName.textContent = flag.name;
    var nameLength = flag.name.length;
    el.answerName.classList.toggle('is-medium', nameLength > 8 && nameLength <= 16);
    el.answerName.classList.toggle('is-long', nameLength > 16 && nameLength <= 24);
    el.answerName.classList.toggle('is-xlong', nameLength > 24);
    el.answerStatus.textContent = flag.status;

    var official = (flag.official || '').trim();
    if (official && official.toLocaleLowerCase('ru') !== flag.name.toLocaleLowerCase('ru')) {
      el.answerOfficial.hidden = false;
      el.answerOfficial.textContent = official;
    } else {
      el.answerOfficial.hidden = true;
      el.answerOfficial.textContent = '';
    }

    el.answerPanel.classList.toggle('is-correct', outcome === 'correct');
    el.answerPanel.classList.toggle('is-wrong', outcome === 'wrong' || outcome === 'timeout' || outcome === 'gaveup');

    var kicker = 'Это…';
    if (outcome === 'correct') kicker = typo ? 'Верно · с опечаткой' : 'Верно';
    else if (outcome === 'wrong') kicker = 'Не угадали';
    else if (outcome === 'gaveup') kicker = 'Правильный ответ';
    else if (outcome === 'timeout') kicker = 'Время вышло';
    el.answerKicker.innerHTML = '<span aria-hidden="true">✦</span> ' + kicker;

    if (outcome === 'self') {
      el.answerNote.textContent = state.mode === 'error'
        ? 'Продолжить = угадал · ошибка завершит марафон'
        : 'Продолжить = угадал';
      el.continueLabel.textContent = 'Продолжить';
      el.missBtn.hidden = false;
      el.answerHint.innerHTML = state.mode === 'error'
        ? '<kbd>Enter</kbd> — продолжить · <kbd>M</kbd> — завершить'
        : '<kbd>Enter</kbd> — продолжить · <kbd>M</kbd> — не угадал';
    } else {
      el.missBtn.hidden = true;
      el.continueLabel.textContent = state.mode === 'error' && outcome !== 'correct' ? 'Показать итоги' : 'Продолжить';

      if (outcome === 'correct') {
        el.answerNote.textContent = typo ? 'Небольшая опечатка прощена' : 'Точное совпадение';
      } else if (outcome === 'wrong') {
        var shownGuess = guess.length > 30 ? guess.slice(0, 29) + '…' : guess;
        el.answerNote.textContent = shownGuess ? 'Вы написали: «' + shownGuess + '»' : 'Ответ не совпал';
      } else if (outcome === 'gaveup') {
        el.answerNote.textContent = 'Ответ открыт без попытки';
      } else {
        el.answerNote.textContent = 'Ответ открылся автоматически';
      }

      el.answerHint.innerHTML = state.mode === 'error' && outcome !== 'correct'
        ? '<kbd>Enter</kbd> — показать итоги'
        : '<kbd>Enter</kbd> — продолжить';
    }

    el.questionPre.hidden = true;
    el.answerPanel.hidden = false;
    el.flagPanel.classList.add('is-revealed');

    /* Фокус помогает клавиатуре и скринридерам, но не рисует кольцо после мыши. */
    if (state.keyboardUser) {
      window.setTimeout(function () {
        if (el.continueBtn && !el.answerPanel.hidden) {
          el.continueBtn.focus({ preventScroll: true });
        }
      }, 60);
    }
  }

  function continueGame() {
    if (!state.revealed || state.isOver) return;

    if (state.outcome === 'self') {
      state.correct += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.resolved = true;
      state.outcome = 'correct';
      updateLiveScore();
    } else if (state.outcome !== 'correct' && state.mode === 'error') {
      endGame();
      return;
    }

    if (state.mode !== 'error' && state.questionNo >= Number(state.mode)) {
      endGame();
      return;
    }

    advanceQuestion();
  }

  function markMiss() {
    if (!state.revealed || state.isOver || state.outcome !== 'self') return;
    var flag = getCurrentFlag();
    state.mistakes += 1;
    state.streak = 0;
    state.lastMiss = flag;
    state.resolved = true;
    updateLiveScore();

    if (state.mode === 'error') {
      endGame();
      return;
    }

    if (state.questionNo >= Number(state.mode)) {
      endGame();
      return;
    }

    advanceQuestion();
  }

  function advanceQuestion() {
    var lastFlag = getCurrentFlag();
    state.index += 1;
    state.questionNo += 1;

    if (state.mode === 'error' && state.index >= state.deck.length) {
      state.deck = shuffle(FLAGS);
      if (state.deck.length > 1 && state.deck[0] === lastFlag) {
        var tmp = state.deck[0];
        state.deck[0] = state.deck[state.deck.length - 1];
        state.deck[state.deck.length - 1] = tmp;
      }
      state.index = 0;
    }

    renderQuestion();
  }

  /* ---------- результат ---------- */

  function endGame() {
    if (state.isOver) return;
    state.isOver = true;
    stopTimer();

    var answered = state.correct + state.mistakes;
    var accuracy = answered > 0 ? Math.round((state.correct / answered) * 100) : 0;
    var elapsed = performance.now() - state.startedAt;
    var stats = loadStats();
    var isNewStreak = state.bestStreak > stats.bestStreak;
    var previousModeBest = typeof stats.scores[state.mode] === 'number' ? stats.scores[state.mode] : 0;
    var isNewModeBest = state.correct > previousModeBest;

    stats.bestStreak = Math.max(stats.bestStreak, state.bestStreak);
    stats.scores[state.mode] = Math.max(previousModeBest, state.correct);
    writeJSON(STATS_KEY, stats);

    el.resultNumber.textContent = state.correct;
    el.resultDenom.textContent = state.mode === 'error' ? '' : '/ ' + state.mode;
    el.resultDenom.hidden = state.mode === 'error';
    el.resultUnit.textContent = state.mode === 'error' ? 'флагов подряд' : 'флагов угадано';
    el.statAccuracy.textContent = accuracy + '%';
    el.statStreak.textContent = state.bestStreak;
    el.statMistakes.textContent = state.mistakes;
    el.statTime.textContent = formatTime(elapsed);

    var title;
    if (state.mode === 'error') {
      if (state.correct === 0) title = 'Первая ошибка.';
      else if (state.correct >= 25) title = 'Сильный марафон.';
      else if (state.correct >= 10) title = 'Марафон завершён.';
      else title = 'Есть куда расти.';
    } else {
      if (accuracy === 100) title = 'Безупречно.';
      else if (accuracy >= 80) title = 'Отличный результат.';
      else if (accuracy >= 50) title = 'Хороший круг.';
      else title = 'Есть куда расти.';
    }
    el.resultTitle.textContent = title;

    if (state.mode === 'error') {
      if (state.correct === 0) {
        el.resultSubtitle.textContent = 'Первая же ошибка завершила марафон. Следующая попытка будет дальше.';
      } else {
        el.resultSubtitle.textContent = 'Вы угадали ' + state.correct + ' ' +
          plural(state.correct, 'флаг', 'флага', 'флагов') +
          ' подряд. Одна ошибка — и марафон завершён.';
      }
    } else {
      el.resultSubtitle.textContent = 'Вы угадали ' + state.correct + ' из ' + state.mode + ' флагов.';
    }

    if (state.lastMiss) {
      el.lastFlag.hidden = false;
      el.lastFlagImage.src = flagSrc(state.lastMiss);
      el.lastFlagImage.alt = 'Флаг: ' + state.lastMiss.name;
      el.lastFlagName.textContent = state.lastMiss.name;
      el.lastFlagLabel.textContent = state.mode === 'error' ? 'Где закончился марафон' : 'Последняя ошибка';
    } else {
      el.lastFlag.hidden = true;
    }

    var recordText = '';
    if (isNewModeBest && state.correct > 0) {
      recordText = 'Новый рекорд формата: ' + state.correct + (state.mode === 'error' ? '' : ' из ' + state.mode);
    } else if (isNewStreak && state.bestStreak > 0) {
      recordText = 'Новый рекорд серии: ' + state.bestStreak + ' ' + plural(state.bestStreak, 'флаг', 'флага', 'флагов') + ' подряд';
    } else if (stats.bestStreak > 0) {
      recordText = 'Личный рекорд серии: ' + stats.bestStreak;
    }
    el.resultRecord.textContent = recordText;

    setScreen('result');

    if (!reduceMotion && (accuracy >= 80 || (state.mode === 'error' && state.correct >= 15))) {
      launchConfetti();
    } else {
      el.confetti.innerHTML = '';
    }

    if (state.keyboardUser) {
      window.setTimeout(function () {
        if (el.againBtn) el.againBtn.focus({ preventScroll: true });
      }, 80);
    }
  }

  function launchConfetti() {
    if (!el.confetti) return;
    el.confetti.innerHTML = '';
    var colors = ['#b78a44', '#c25c42', '#17382d', '#ddc18d', '#f3ede1', '#e9dfcf'];
    var count = 64;

    for (var i = 0; i < count; i += 1) {
      var piece = document.createElement('span');
      piece.className = 'confetti';
      piece.style.left = randomInt(100) + '%';
      piece.style.background = colors[randomInt(colors.length)];
      piece.style.width = (4 + randomInt(6)) + 'px';
      piece.style.height = (8 + randomInt(9)) + 'px';
      piece.style.borderRadius = randomInt(2) === 0 ? '50%' : '1px';
      piece.style.setProperty('--fall-duration', (2.8 + Math.random() * 2.4).toFixed(2) + 's');
      piece.style.setProperty('--fall-delay', (Math.random() * 0.8).toFixed(2) + 's');
      piece.style.setProperty('--drift', (randomInt(220) - 110) + 'px');
      piece.style.setProperty('--spin', (randomInt(720) - 180) + 'deg');
      el.confetti.appendChild(piece);
    }

    window.setTimeout(function () {
      el.confetti.innerHTML = '';
    }, 6200);
  }

  /* ---------- меню / навигация ---------- */

  function goMenu() {
    stopTimer();
    closeCountryMenu();
    state.isOver = true;
    setScreen('menu');
    updateRecordLine();
  }

  function shareResult() {
    var stats = loadStats();
    var text = 'Атлас: ' + state.correct +
      (state.mode === 'error' ? ' флагов подряд' : ' из ' + state.mode + ' флагов') +
      ' · ' + el.statAccuracy.textContent + ' точности' +
      (stats.bestStreak ? ' · рекорд ' + stats.bestStreak : '');

    if (navigator.share) {
      navigator.share({ title: 'Атлас — флаги мира', text: text }).catch(function () {
        copyText(text);
      });
      return;
    }
    copyText(text);
  }

  function resetRecords() {
    if (!hasSavedRecords(loadStats())) return;
    writeJSON(STATS_KEY, { bestStreak: 0, scores: {} });
    updateRecordLine();
    showToast('Рекорды сброшены');
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('Результат скопирован');
      }).catch(function () {
        fallbackCopy(text);
      });
      return;
    }
    fallbackCopy(text);
  }

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast('Результат скопирован');
    } catch (e) {
      showToast('Не удалось скопировать');
    }
    document.body.removeChild(area);
  }

  /* ---------- события ---------- */

  function handleGuessSubmit(event) {
    if (event) event.preventDefault();
    if (state.answerMode !== 'input' || state.revealed || state.isOver) return;
    if (performance.now() < state.suppressSubmitUntil) return;

    closeCountryMenu();
    var value = el.guessInput.value.trim();
    if (!value) {
      el.guessFeedback.textContent = 'Введите название страны';
      el.guessFeedback.classList.add('is-error');
      shakeGuess();
      el.guessInput.focus({ preventScroll: true });
      return;
    }

    var flag = getCurrentFlag();
    if (!flag) return;

    var result = matchGuess(value, flag);
    if (result.ok) {
      el.guessFeedback.textContent = result.typo ? 'Принято с опечаткой' : '';
      el.guessFeedback.classList.remove('is-error');
      openAnswer({ outcome: 'correct', typo: result.typo, guess: value });
      return;
    }

    el.guessFeedback.textContent = 'Не совпало — смотрите ответ';
    el.guessFeedback.classList.add('is-error');
    openAnswer({ outcome: 'wrong', guess: value });
  }

  function handleRevealClick() {
    openAnswer({ outcome: state.answerMode === 'input' ? 'gaveup' : 'self' });
  }

  function bindEvents() {
    document.addEventListener('pointerdown', function () {
      state.keyboardUser = false;
    }, true);

    $$('input[name="mode"]').forEach(function (input) {
      input.addEventListener('change', function () {
        savePrefs();
        updateStartSummary();
        updateRecordLine();
      });
    });

    $$('input[name="timer"]').forEach(function (input) {
      input.addEventListener('change', function () {
        savePrefs();
        updateStartSummary();
      });
    });

    $$('input[name="answerMode"]').forEach(function (input) {
      input.addEventListener('change', function () {
        savePrefs();
        updateStartSummary();
        updateSetupHelp();
      });
    });

    if (el.guessForm) el.guessForm.addEventListener('submit', handleGuessSubmit);
    if (el.guessInput) {
      el.guessInput.addEventListener('input', function () {
        el.guessFeedback.textContent = '';
        el.guessFeedback.classList.remove('is-error');
        if (state.answerMode === 'input' && !state.revealed) {
          renderCountryOptions(el.guessInput.value);
          state.menuOpen = true;
          el.countryMenu.hidden = false;
          el.guessInput.setAttribute('aria-expanded', 'true');
          el.guessToggle.setAttribute('aria-expanded', 'true');
        }
      });
      el.guessInput.addEventListener('focus', updateGuessHint);
      el.guessInput.addEventListener('click', function () {
        if (state.answerMode === 'input' && !state.revealed && !state.menuOpen) openCountryMenu();
      });
      el.guessInput.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          if (!state.menuOpen) openCountryMenu();
          setActiveCountry(state.activeOption + 1);
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          if (!state.menuOpen) openCountryMenu();
          setActiveCountry(state.activeOption - 1);
        } else if (event.key === 'Escape' && state.menuOpen) {
          event.preventDefault();
          closeCountryMenu();
        } else if (event.key === 'Tab') {
          closeCountryMenu();
        } else if (event.key === 'Enter' && state.menuOpen) {
          event.preventDefault();
          event.stopPropagation();
          if (state.filteredCountries.length) {
            var index = state.activeOption >= 0 ? state.activeOption : 0;
            var selected = state.filteredCountries[index];
            el.guessInput.value = selected.name;
            state.suppressSubmitUntil = 0;
            state.keyboardUser = true;
            closeCountryMenu();
            handleGuessSubmit();
          }
        } else if (event.key === 'Enter') {
          event.preventDefault();
          handleGuessSubmit(event);
        }
      });
    }
    if (el.guessToggle) {
      el.guessToggle.addEventListener('click', function () {
        if (state.menuOpen) closeCountryMenu();
        else {
          el.guessInput.focus({ preventScroll: true });
          openCountryMenu();
        }
      });
    }
    document.addEventListener('pointerdown', function (event) {
      if (state.menuOpen && el.guessBlock && !el.guessBlock.contains(event.target)) closeCountryMenu();
    }, true);

    if (el.startBtn) el.startBtn.addEventListener('click', startGame);
    if (el.revealBtn) el.revealBtn.addEventListener('click', handleRevealClick);
    if (el.continueBtn) el.continueBtn.addEventListener('click', continueGame);
    if (el.missBtn) el.missBtn.addEventListener('click', markMiss);
    if (el.gameExit) el.gameExit.addEventListener('click', goMenu);
    if (el.headExit) el.headExit.addEventListener('click', goMenu);
    if (el.themeToggle) {
      el.themeToggle.addEventListener('click', function () {
        applyTheme(getTheme() === 'dark' ? 'light' : 'dark', true);
      });
    }
    $$('[data-changelog]').forEach(function (button) {
      button.addEventListener('click', openChangelog);
    });
    $$('[data-close-changelog]').forEach(function (button) {
      button.addEventListener('click', closeChangelog);
    });
    document.addEventListener('keydown', function (event) {
      if (!state.changelogOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeChangelog();
      } else {
        trapChangelogFocus(event);
      }
    });
    if (el.brandHome) {
      el.brandHome.addEventListener('click', function (event) {
        event.preventDefault();
        if (state.screen !== 'menu') goMenu();
        else window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    if (el.againBtn) el.againBtn.addEventListener('click', startGame);
    if (el.resultMenuBtn) el.resultMenuBtn.addEventListener('click', goMenu);
    if (el.shareBtn) el.shareBtn.addEventListener('click', shareResult);
    if (el.resetRecord) el.resetRecord.addEventListener('click', resetRecords);

    document.addEventListener('keydown', function (event) {
      state.keyboardUser = true;
      if (document.body.dataset.screen !== 'game') return;
      var tag = (event.target && event.target.tagName ? event.target.tagName.toLowerCase() : '');
      var isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';
      if (isTyping) return;

      if (!state.revealed) {
        if (state.answerMode === 'input') {
          if (event.key === 'Enter' && tag !== 'button') {
            event.preventDefault();
            el.guessInput.focus({ preventScroll: true });
          }
          return;
        }
        if (event.code === 'Space' || event.key === 'Enter') {
          if (tag === 'button') return;
          event.preventDefault();
          openAnswer({ outcome: 'self' });
        }
      } else if (!state.isOver) {
        if (event.key === 'm' || event.key === 'M' || event.key === 'ь' || event.key === 'Ь') {
          if (!el.missBtn.hidden) {
            event.preventDefault();
            markMiss();
          }
          return;
        }
        if (event.code === 'Space' || event.key === 'Enter' || event.key === 'ArrowRight') {
          if (tag === 'button') return;
          event.preventDefault();
          continueGame();
        }
      }
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) pauseTimerForTab();
      else resumeTimerForTab();
    });
  }

  function initialize() {
    if (!FLAGS.length) {
      if (el.startBtn) {
        el.startBtn.disabled = true;
        el.startBtn.querySelector('.start-btn-title').textContent = 'Нет данных';
      }
      showToast('Не удалось загрузить данные флагов');
      return;
    }

    buildCountryIndex();

    /* Декоративные флаги в меню. */
    $$('[data-demo-code]').forEach(function (img) {
      var flag = FLAGS.filter(function (item) { return item.code === img.dataset.demoCode; })[0];
      if (flag) img.src = flagSrc(flag);
    });

    var prefs = loadPrefs();
    setRadio('mode', prefs.mode);
    setRadio('timer', prefs.timer);
    setRadio('answerMode', prefs.answerMode);
    applyTheme(getTheme(), false);
    updateStartSummary();
    updateSetupHelp();
    updateRecordLine();
    bindEvents();
    setScreen('menu');

    if (window.matchMedia) {
      var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
      var onSchemeChange = function (event) {
        var saved = null;
        try {
          saved = localStorage.getItem(THEME_KEY);
        } catch (error) {
          saved = null;
        }
        if (!saved) applyTheme(event.matches ? 'dark' : 'light', false);
      };
      if (darkQuery.addEventListener) darkQuery.addEventListener('change', onSchemeChange);
      else if (darkQuery.addListener) darkQuery.addListener(onSchemeChange);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }
})();


