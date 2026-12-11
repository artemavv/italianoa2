// The shared trainer UI: start screen, training run, list of all items and
// result screen. A trainer page loads config.js and core/settings.js (site
// settings), core/text.js, core/session.js, core/progress.js, this file and
// core/subjects.js, then its own data and pack, which ends with
//
//   Core.Trainer.mount(pack);   // = start(pack(), the page's #trainer element)
//
// Helpers for packs (end of this file): choice() and tagFrom() build a
// filter and tagFor from a table of categories.
//
// The pack describes one trainer:
//   title        heading of the card ("Pronomi")
//   titleEn      optional English name, shown in blue in parentheses after
//                the title ("Pronouns" -> "Pronomi (Pronouns)")
//   lead         one-line plain-text introduction on the start screen
//   howTo        HTML (trusted, written by the pack author) for the
//                "How to answer" box on the start screen (collapsed
//                until the user opens it)
//   storageKey   localStorage key of the saved progress ("pronomi.progress.v1")
//   items        the static list of ALL items (see below), built once
//   filter       optional choice on the start screen, e.g. pronoun type:
//                { legend, options: [{ value, label, test(item) }] }
//                (options without `test` match every item; the first is default)
//                or an array of such choices (an item must match all of
//                them); their radio groups are named "filter", "filter2", ...
//   tagFor(item)       optional { text, cls } label shown above the prompt;
//                      cls is one of "blue", "orange", "green", "purple"
//   hint(item)         optional plain-text hint under the prompt
//   notesFor(item)     optional list of note texts (**bold**, *italic*),
//                      shown after the answer, each labelled "Note:"
//   breakdownFor(item) optional [{ form, parts }], shown after the answer as
//                      "form = parts" (e.g. "gliela = gli + la")
//   placeholder        optional placeholder of the answer field
//   waitForCheck       optional; when set (true / false), the start screen
//                      offers the option "Accept the answer only after Enter
//                      or Check", ticked when true. Ticked, a correct answer
//                      is not accepted while typing, only on Enter / Check.
//                      Without it, a correct answer is accepted at once.
//                      The user's choice is saved with the progress.
//   choices            optional answer buttons instead of typing:
//                      { label, options: ["il", "lo", ...], answerFor(item, option), default }
//                      (options can also be a function(item) returning the list)
//                      The start screen offers `label` as a checkbox (ticked
//                      when `default` is true; the user's choice is saved).
//                      Ticked, the quiz shows one button per option instead
//                      of the text field; clicking one answers with
//                      answerFor(item, option), checked like a typed answer.
//   accents            optional letters for the accent buttons
//   homeHref           link back to the list of trainers; default
//                      "../../index.html" (trainers/<name>/index.html), null: none
//
// An item:
//   id           stable across releases: saved progress is stored under it
//   group        optional; items sharing a group are spread apart in a run
//   parts        the prompt as [{ text, underline?, gloss? }]: underlined
//                parts are the words to work on; a part with a gloss is a
//                button that reveals the gloss after it
//   prompt       the prompt as plain text (list screen and search)
//   translation  optional; revealed by the "Show translation" button and
//                after the answer
//   answer       main answer as shown to the user
//   alternatives optional other answers shown to the user
//   accepted     optional list of every accepted answer (normalised here);
//                defaults to [answer].concat(alternatives)
(function (root) {
  "use strict";

  var Core = root.Core;
  var Text = Core.Text, Session = Core.Session, Progress = Core.Progress, Settings = Core.Settings;

  var DEFAULT_ACCENTS = ["à", "è", "é", "ì", "í", "ò", "ó", "ù", "ú"];
  var TAG_CLASSES = { blue: 1, orange: 1, green: 1, purple: 1 };

  function esc(s) { return Text.escapeHtml(s); }

  var DEFAULT_HOME = "../../index.html";

  // The pack's filters as an array (pack.filter is one choice or several).
  function filtersOf(pack) { return pack.filter ? [].concat(pack.filter) : []; }
  function filterName(i) { return i === 0 ? "filter" : "filter" + (i + 1); }

  // Fill in defaults so the UI can rely on every field.
  function prepareItem(item) {
    var alternatives = item.alternatives || [];
    var accepted = item.accepted || [item.answer].concat(alternatives);
    var seen = {}, norm = [];
    accepted.forEach(function (a) {
      var n = Text.normalize(a);
      if (n && !seen[n]) { seen[n] = true; norm.push(n); }
    });
    var parts = item.parts || [{ text: item.prompt }];
    return Object.assign({}, item, {
      parts: parts,
      prompt: item.prompt || parts.map(function (p) { return p.text; }).join(""),
      alternatives: alternatives,
      accepted: norm
    });
  }

  function markup(pack, opts) {
    var points = opts.points, postpone = opts.postpone;
    var filters = opts.filters;
    var accents = pack.accents || DEFAULT_ACCENTS;
    var home = pack.homeHref === undefined ? DEFAULT_HOME : pack.homeHref;
    return "" +
      '<h1>' + esc(pack.title) + (pack.titleEn ? ' <span class="title-en">(' + esc(pack.titleEn) + ')</span>' : "") + '</h1>' +
      (home ? '<p class="home"><a href="' + esc(home) + '">← All trainers</a></p>' : "") +

      '<section id="screen-start">' +
        (pack.lead ? '<p class="lead">' + esc(pack.lead) + '</p>' : "") +
        (pack.howTo ? '<details class="notes how-to" id="how-to"><summary>How to answer</summary>' + pack.howTo + '</details>' : "") +
        (points ? '<p class="today">Today\'s points: <strong id="today-points">0</strong></p>' : "") +
        '<p id="overview" class="overview"></p>' +
        '<form id="start-form">' +
          '<fieldset class="field" id="study-set"' + (postpone ? "" : " hidden") + '><legend>Study</legend>' +
            '<label class="radio"><input type="radio" name="set" value="all" checked> All non-learned phrases <span class="n" id="n-all"></span></label>' +
            '<label class="radio"><input type="radio" name="set" value="postponed"> Only postponed phrases <span class="n" id="n-postponed"></span></label>' +
            '<label class="radio"><input type="radio" name="set" value="due"> Only phrases due for a repeat <span class="n" id="n-due"></span></label>' +
          '</fieldset>' +
          '<label class="field"><span>Number of phrases</span>' +
            '<input id="count" type="number" min="1" max="' + Session.MAX_ITEMS + '" value="' +
              Session.DEFAULT_ITEMS + '" inputmode="numeric"></label>' +
          filters.map(function (filter, fi) { return '<fieldset class="field"><legend>' + esc(filter.legend) + '</legend>' +
            filter.options.map(function (o, i) {
              return '<label class="radio"><input type="radio" name="' + filterName(fi) + '" value="' + esc(o.value) + '"' +
                (i === 0 ? " checked" : "") + '> ' + esc(o.label) + '</label>';
            }).join("") + '</fieldset>'; }).join("") +
          (pack.waitForCheck !== undefined ? '<fieldset class="field"><legend>Checking</legend>' +
            '<label class="radio"><input type="checkbox" id="wait-check"' + (pack.waitForCheck ? " checked" : "") +
            '> Accept the answer only after Enter or “Check”</label></fieldset>' : "") +
          (pack.choices ? '<fieldset class="field"><legend>Answering</legend>' +
            '<label class="radio"><input type="checkbox" id="use-choices"' + (pack.choices.default ? " checked" : "") +
            '> ' + esc(pack.choices.label) + '</label></fieldset>' : "") +
          '<div class="buttons">' +
            '<button id="start" type="submit" class="primary">Start</button>' +
            '<button id="show-list" type="button" class="secondary">See all phrases</button>' +
            '<button id="reset" type="button" class="secondary">Reset progress</button>' +
          '</div>' +
          '<p id="start-note" class="hint" role="status" aria-live="polite"></p>' +
        '</form>' +
      '</section>' +

      '<section id="screen-quiz" hidden>' +
        '<div class="meta">' +
          '<span id="progress">1 / 7</span>' +
          '<span class="meta-right">' +
            '<span id="tag" class="tag" hidden></span>' +
            '<button id="stop" type="button" class="secondary small">Stop</button>' +
          '</span>' +
        '</div>' +
        '<p id="phrase" class="phrase"></p>' +
        '<div class="translation-row">' +
          '<button id="show-translation" type="button" class="link" aria-expanded="false">Show translation</button>' +
          '<span id="translation" class="translation" hidden></span>' +
        '</div>' +
        '<p id="hint" class="hint"></p>' +
        '<form id="answer-form" autocomplete="off">' +
          '<label class="sr-only" for="answer">Your answer</label>' +
          '<input id="answer" type="text" lang="it" autocomplete="off" autocapitalize="off"' +
            ' autocorrect="off" spellcheck="false" placeholder="' + esc(pack.placeholder || "Type your answer") + '">' +
          '<div id="review" class="review" hidden>' +
            '<p id="marked" class="marked"></p>' +
            '<p id="correct-line" class="correct-line"></p>' +
          '</div>' +
          (pack.choices ? '<div id="choices" class="choices" role="group" aria-label="Choose the answer" hidden></div>' : "") +
          '<div class="accents" id="accents" role="group" aria-label="Accented letters">' +
            accents.map(function (a) { return '<button type="button" class="accent">' + esc(a) + '</button>'; }).join("") +
          '</div>' +
          '<div class="buttons">' +
            '<button id="check" type="submit" class="primary">Check</button>' +
            '<button id="next" type="button" class="primary" hidden>Next</button>' +
          '</div>' +
        '</form>' +
        '<p id="feedback" class="feedback" role="status" aria-live="polite"></p>' +
        '<p id="breakdown" class="breakdown" hidden></p>' +
        '<div id="notes" class="notes-box" hidden></div>' +
        '<div id="mark" class="mark" role="group" aria-label="What next for this phrase?" hidden>' +
          '<p id="mark-status" class="mark-status"></p>' +
          '<div class="mark-buttons">' +
            '<button type="button" class="secondary" data-action="learned">Learned <kbd>E</kbd></button>' +
            (postpone ? Progress.POSTPONE_DAYS.map(function (d, i) {
              return '<button type="button" class="secondary" data-action="postpone" data-days="' + d + '">' +
                (i === 0 ? "Repeat in " : "in ") + Text.plural(d, "day") + ' <kbd>' + (i + 1) + '</kbd></button>';
            }).join("") : "") +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section id="screen-list" hidden>' +
        '<div class="list-head">' +
          '<button id="list-back" type="button" class="secondary">← Back</button>' +
          '<span id="list-count" class="n" role="status" aria-live="polite"></span>' +
        '</div>' +
        '<div class="list-filters">' +
          '<label class="sr-only" for="list-filter">Show</label>' +
          '<select id="list-filter">' +
            '<option value="all">Non-learned</option>' +
            (postpone ? '<option value="postponed">Postponed</option>' +
              '<option value="due">Due for a repeat</option>' : "") +
            '<option value="learned">Learned</option>' +
            '<option value="everything">Everything</option>' +
          '</select>' +
          '<label class="sr-only" for="list-search">Search</label>' +
          '<input id="list-search" type="search" placeholder="Search phrases and answers" autocomplete="off" spellcheck="false">' +
        '</div>' +
        '<table class="list-table">' +
          '<thead><tr><th>Phrase</th><th>Answer</th><th>Status</th></tr></thead>' +
          '<tbody id="list-body"></tbody>' +
        '</table>' +
      '</section>' +

      '<section id="screen-result" hidden>' +
        '<p class="score" id="score">0%</p>' +
        '<p class="lead" id="score-detail"></p>' +
        '<p class="overview" id="score-overall"></p>' +
        '<div class="buttons">' +
          '<button id="restart" type="button" class="primary">Try again</button>' +
          '<button id="main-page" type="button" class="secondary">Main page</button>' +
        '</div>' +
      '</section>';
  }

  function start(pack, container) {
    // Site settings (core/settings.js). postpone off: only "Learned" is
    // offered, saved due dates are kept but ignored. exercise_settings off:
    // no filters, every run is "Mixed" (all items).
    var points = Settings.on("points"), postpone = Settings.on("postpone");
    var filters = Settings.on("exercise_settings") ? filtersOf(pack) : [];
    container.innerHTML = markup(pack, { points: points, postpone: postpone, filters: filters });

    var $ = function (id) { return container.querySelector("#" + id); };
    var screens = { start: $("screen-start"), quiz: $("screen-quiz"), result: $("screen-result"), list: $("screen-list") };
    var els = {
      startForm: $("start-form"), count: $("count"), start: $("start"), reset: $("reset"),
      overview: $("overview"), startNote: $("start-note"), todayPoints: $("today-points"), stop: $("stop"),
      progress: $("progress"), tag: $("tag"), phrase: $("phrase"), hint: $("hint"),
      showTranslation: $("show-translation"), translation: $("translation"),
      answerForm: $("answer-form"), answer: $("answer"), accents: $("accents"),
      review: $("review"), marked: $("marked"), correctLine: $("correct-line"),
      showList: $("show-list"), listBack: $("list-back"), listFilter: $("list-filter"),
      listSearch: $("list-search"), listBody: $("list-body"), listCount: $("list-count"),
      check: $("check"), next: $("next"), feedback: $("feedback"),
      mark: $("mark"), markStatus: $("mark-status"), notes: $("notes"), breakdown: $("breakdown"),
      score: $("score"), scoreDetail: $("score-detail"), scoreOverall: $("score-overall"),
      restart: $("restart"), mainPage: $("main-page"),
      choices: $("choices"), useChoices: $("use-choices"), waitCheck: $("wait-check")
    };

    // The static list of all items, built once by the pack, before any training.
    var ALL = pack.items.map(prepareItem);
    var KEY = pack.storageKey;

    // Saved progress. localStorage may be unavailable (private mode, blocked
    // site data): the trainer still works, it just cannot remember anything.
    var store = null;
    try { store = root.localStorage; } catch (e) { store = null; }
    var progress = Progress.load(store, KEY);
    var storageOk = store !== null;

    var state = { items: [], index: 0, correct: 0, answered: false };

    function persist() {
      if (!Progress.save(store, KEY, progress)) storageOk = false;
    }

    function show(name) {
      Object.keys(screens).forEach(function (k) { screens[k].hidden = (k !== name); });
    }

    function setFeedback(html, cls) {
      els.feedback.className = "feedback" + (cls ? " " + cls : "");
      els.feedback.innerHTML = html;
    }

    function current() { return state.items[state.index]; }

    // Items matching the pack's filter choices on the start screen (all of them).
    function filtered() {
      var tests = [];
      filters.forEach(function (filter, i) {
        var value = els.startForm.elements[filterName(i)].value;
        var opt = filter.options.filter(function (o) { return o.value === value; })[0];
        if (opt && opt.test) tests.push(opt.test);
      });
      return ALL.filter(function (p) { return tests.every(function (t) { return t(p); }); });
    }

    // Usage notes for the item, shown after the answer (right or wrong).
    function renderNotes(p) {
      var notes = pack.notesFor ? pack.notesFor(p) : [];
      els.notes.innerHTML = notes.map(function (t) {
        return '<p class="note"><span class="note-label">Note:</span> ' + Text.noteHtml(t) + "</p>";
      }).join("");
      els.notes.hidden = notes.length === 0;
    }

    // Short reminder of what a word in the answer is made of
    // ("gliela = gli + la"), shown after the answer, above the usage notes.
    function renderBreakdown(p) {
      var found = pack.breakdownFor ? pack.breakdownFor(p) : [];
      els.breakdown.innerHTML = found.map(function (f) {
        return "<strong>" + esc(f.form) + "</strong> = " + esc(f.parts);
      }).join(" · ");
      els.breakdown.hidden = found.length === 0;
    }

    function overallText() {
      var c = Progress.counts(ALL, progress, Date.now());
      var text = "Learned " + c.learned + " of " + c.total + " phrases · " +
        Text.plural(c.ok, "correct answer") + ", " + Text.plural(c.fail, "mistake") + " in total.";
      if (!storageOk) text += " Progress cannot be saved in this browser.";
      return text;
    }

    // ---- Start screen ----

    var SET_LABELS = { all: "n-all", postponed: "n-postponed", due: "n-due" };

    // Refresh the counts next to the study options and keep the form consistent.
    function refreshStart() {
      var now = Date.now();
      var c = Progress.counts(filtered(), progress, now);
      var radios = els.startForm.elements.set;

      var firstEnabled = null;
      Array.prototype.forEach.call(radios, function (r) {
        var n = c[r.value];
        $(SET_LABELS[r.value]).textContent = "(" + n + ")";
        r.disabled = n === 0;
        r.parentNode.classList.toggle("empty", n === 0);
        if (n > 0 && firstEnabled === null) firstEnabled = r;
      });

      var selected = radios.value;
      if (!selected || c[selected] === 0) {
        if (firstEnabled) firstEnabled.checked = true;
        selected = firstEnabled ? firstEnabled.value : "";
      }

      var available = selected ? c[selected] : 0;
      els.count.max = Math.max(1, Math.min(Session.MAX_ITEMS, available));
      var raw = parseInt(els.count.value, 10);
      if (!isNaN(raw) && raw > Number(els.count.max)) els.count.value = els.count.max;

      els.start.disabled = available === 0;
      els.startNote.textContent = available === 0
        ? "Nothing to study here: every phrase of this selection is learned."
        : "";
      els.overview.textContent = overallText();
      if (points) els.todayPoints.textContent = Progress.pointsToday(progress, now);
    }

    function startQuiz() {
      var now = Date.now();
      var setMode = els.startForm.elements.set.value;
      var pool = Progress.filter(filtered(), progress, setMode, now);
      if (pool.length === 0) return false;

      var raw = parseInt(els.count.value, 10);
      var count = Math.min(Session.clampCount(raw), pool.length);
      els.count.value = count;

      // Items that are due for a repeat go first.
      state.items = Session.selectItems(pool, count, null, function (p) {
        return postpone && Progress.isDue(Progress.get(progress, p.id), now);
      });
      state.index = 0;
      state.correct = 0;
      show("quiz");
      showItem();
      return true;
    }

    // ---- Quiz screen ----

    // Render the prompt: underlined parts are the words to work on; a part
    // with a gloss is a button that toggles the gloss right after it.
    function renderPrompt(p) {
      els.phrase.textContent = "";
      p.parts.forEach(function (part) {
        var node;
        if (part.gloss) {
          node = document.createElement("button");
          node.type = "button";
          node.className = "noun" + (part.underline ? " target" : "");
          node.textContent = part.text;
          node.setAttribute("aria-expanded", "false");
          node.title = "Click to see the translation of this word";
          var gloss = document.createElement("span");
          gloss.className = "gloss";
          gloss.textContent = " → " + part.gloss;
          gloss.hidden = true;
          node.addEventListener("click", function () {
            gloss.hidden = !gloss.hidden;
            node.setAttribute("aria-expanded", String(!gloss.hidden));
          });
          els.phrase.appendChild(node);
          els.phrase.appendChild(gloss);
          return;
        }
        if (part.underline) {
          node = document.createElement("u");
          node.className = "target";
          node.textContent = part.text;
        } else {
          node = document.createTextNode(part.text);
        }
        els.phrase.appendChild(node);
      });
    }

    function setTranslation(visible) {
      var p = current();
      els.translation.hidden = !visible;
      els.showTranslation.setAttribute("aria-expanded", String(visible));
      els.showTranslation.textContent = visible ? "Hide translation" : "Show translation";
      els.translation.textContent = p && p.translation ? p.translation : "";
    }

    // "3 / 9" and the Next/Finish label. The queue grows when a wrong answer
    // schedules repeats, so this is refreshed then too.
    function updateCounter() {
      els.progress.textContent = (state.index + 1) + " / " + state.items.length;
      els.next.textContent = (state.index === state.items.length - 1) ? "Finish" : "Next";
    }

    function showItem() {
      var p = current();
      state.answered = false;

      updateCounter();
      var tag = pack.tagFor ? pack.tagFor(p) : null;
      els.tag.hidden = !tag;
      if (tag) {
        els.tag.textContent = tag.text;
        els.tag.className = "tag" + (TAG_CLASSES[tag.cls] ? " " + tag.cls : "");
      }
      renderPrompt(p);
      els.showTranslation.parentNode.hidden = !p.translation;
      setTranslation(false);
      var hint = pack.hint ? pack.hint(p) : "";
      els.hint.textContent = hint || "";
      els.hint.hidden = !hint;

      els.answer.value = "";
      els.mark.hidden = true;
      els.notes.hidden = true;
      els.breakdown.hidden = true;
      setFeedback("");
      if (usingChoices()) {
        var options = pack.choices.options;
        els.choices.innerHTML = (typeof options === "function" ? options(p) : options).map(function (o) {
          return '<button type="button" class="choice" data-option="' + esc(o) + '">' + esc(o) + '</button>';
        }).join("");
        showAnswerArea("choices");
        choiceButtons()[0].focus();
      } else {
        showAnswerArea("typing");
        els.answer.focus();
      }
    }

    // What the answer area shows:
    //   "typing"   the text field, accent buttons and Check
    //   "choices"  the answer buttons (pack.choices) instead
    //   "correct"  after a right answer: the field, green, and Next (the
    //              answer buttons stay, locked, when they were used)
    //   "review"   after a wrong answer: the typed text letter by letter,
    //              the correct answer, and Next
    function showAnswerArea(view) {
      var answered = view === "correct" || view === "review";
      var buttons = usingChoices();
      els.answer.hidden = view !== "typing" && view !== "correct";
      els.answer.readOnly = answered;
      els.answer.className = view === "correct" ? "correct" : "";
      els.accents.hidden = buttons || view === "review";
      els.review.hidden = view !== "review";
      if (els.choices) els.choices.hidden = !buttons;
      els.check.hidden = buttons || answered;
      els.next.hidden = !answered;
    }

    // ---- Answer buttons (pack.choices) ----

    function usingChoices() { return !!(els.useChoices && els.useChoices.checked); }
    function choiceButtons() { return Array.prototype.slice.call(els.choices.querySelectorAll("button.choice")); }

    // A click on an answer button answers with that option: the buttons are
    // locked, the chosen one marked right or wrong, the right ones green, and
    // the answer is shown and checked like a typed one.
    function choose(option) {
      if (state.answered) return;
      var p = current();
      var value = pack.choices.answerFor(p, option);
      var right = Text.isCorrect(value, p);
      choiceButtons().forEach(function (b) {
        var good = Text.isCorrect(pack.choices.answerFor(p, b.getAttribute("data-option")), p);
        b.disabled = true;
        b.className = "choice" + (good ? " right" : "") + (b.getAttribute("data-option") === option ? " chosen" + (good ? "" : " wrong") : "");
      });
      els.answer.value = value;
      if (right) markCorrect(); else markWrong();
    }

    // "Due for a repeat" / "Postponed until 12/14/2026" / "" (never
    // postponed, or postponing turned off).
    function repeatText(it, now) {
      if (!postpone || !Progress.isPostponed(it)) return "";
      return Progress.isDue(it, now) ? "Due for a repeat" : "Postponed until " + new Date(it.due).toLocaleDateString();
    }

    // The answers as shown to the user: main answer first.
    function allAnswers(p) {
      return [p.answer].concat(p.alternatives).map(Text.displayAnswer);
    }

    function statusText(p) {
      var it = Progress.get(progress, p.id);
      var repeat = repeatText(it, Date.now());
      return Text.plural(it.ok, "correct answer") + ", " + Text.plural(it.fail, "mistake") + " so far." +
        (repeat ? " " + repeat + "." : "");
    }

    // After an answer (right or wrong): record it and offer the marks.
    function afterAnswer(correct) {
      var p = current();
      state.answered = true;
      Progress.recordAnswer(progress, p.id, correct);
      // A wrong answer brings the item back later in this run (repeats
      // themselves do not schedule more repeats).
      if (!correct && !p.repeat) {
        Session.scheduleRepeats(state.items, state.index);
        updateCounter();
      }
      if (correct && points) Progress.addPoint(progress, Date.now());
      persist();
      if (p.translation) setTranslation(true);
      els.markStatus.textContent = statusText(p);
      renderBreakdown(p);
      renderNotes(p);
      els.mark.hidden = false;
    }

    function markCorrect() {
      state.correct++;
      showAnswerArea("correct");
      setFeedback("Corretto!", "ok");
      afterAnswer(true);
      els.next.focus();
    }

    // Replace the text field by the typed text, letter by letter: right letters
    // green, wrong or superfluous ones red, missing ones as a red underscore.
    function renderReview(typed, p) {
      els.marked.textContent = "";
      var shown = [];
      Text.diffAnswer(typed, p).forEach(function (op) {
        var span = document.createElement("span");
        span.className = op.kind;
        span.textContent = op.kind === "missing" ? "_" : op.ch;
        els.marked.appendChild(span);
        if (op.kind !== "missing") shown.push(op.ch);
      });
      els.marked.setAttribute("role", "img");
      els.marked.setAttribute("aria-label", "Your answer: " + shown.join(""));
      els.correctLine.innerHTML = (p.alternatives.length ? "Correct answers: " : "Correct answer: ") +
        allAnswers(p).map(function (t) { return "<strong>" + esc(t) + "</strong>"; }).join(" or ");
    }

    function markWrong() {
      renderReview(els.answer.value, current());
      showAnswerArea("review");
      setFeedback("");
      afterAnswer(false);
      els.next.focus();
    }

    function advance() {
      state.index++;
      if (state.index >= state.items.length) showResult();
      else showItem();
    }

    function showResult() {
      var total = state.items.length;
      els.score.textContent = Session.percentage(state.correct, total) + "%";
      els.scoreDetail.textContent = state.correct + " of " + total + " correct";
      els.scoreOverall.textContent = overallText();
      show("result");
      els.restart.focus();
    }

    // ---- Events ----

    // Green immediately as soon as the typed text is a correct answer
    // (unless the start screen's "only after Enter or Check" is ticked).
    els.answer.addEventListener("input", function () {
      if (state.answered) return;
      if (els.waitCheck && els.waitCheck.checked) return;
      if (Text.isCorrect(els.answer.value, current())) markCorrect();
    });

    // "Check" button / Enter key.
    els.answerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (state.answered) return;
      var value = els.answer.value;
      if (Text.normalize(value) === "") {
        setFeedback("Type your answer first.", "bad");
        return;
      }
      if (Text.isCorrect(value, current())) markCorrect();
      else markWrong();
    });

    els.showTranslation.addEventListener("click", function () {
      setTranslation(els.translation.hidden);
    });

    // Learned / postpone buttons: apply, save and go straight to the next item.
    function applyMark(days) {   // days === null: learned
      var id = current().id;
      if (days === null) {
        Progress.markLearned(progress, id);
        Session.dropRepeats(state.items, state.index, id);
      } else Progress.postpone(progress, id, days, Date.now());
      persist();
      advance();
    }

    els.mark.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-action]");
      if (!btn || !state.answered) return;
      applyMark(btn.dataset.action === "learned" ? null : Number(btn.dataset.days));
    });

    // Hotkeys, available once the item has been answered.
    // 1 / 2 / 3: postpone (same order as the buttons), E: learned, Enter: next.
    var HOTKEY_DAYS = {};
    if (postpone) Progress.POSTPONE_DAYS.forEach(function (d, i) { HOTKEY_DAYS[String(i + 1)] = d; });
    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (screens.quiz.hidden || !state.answered) return;
      var key = e.key.toLowerCase();
      if (key === "enter") {
        // A focused button handles Enter itself (e.g. "Next").
        if (e.target.closest && e.target.closest("button")) return;
        e.preventDefault();
        advance();
      } else if (key === "e") {
        e.preventDefault();
        applyMark(null);
      } else if (HOTKEY_DAYS[key]) {
        e.preventDefault();
        applyMark(HOTKEY_DAYS[key]);
      }
    });

    // Accent buttons: insert the letter at the cursor position. mousedown is
    // prevented so the text field keeps focus (and the cursor) on desktop.
    els.accents.addEventListener("mousedown", function (e) { e.preventDefault(); });
    // Same for the gloss buttons in the prompt and the translation button.
    els.phrase.addEventListener("mousedown", function (e) { e.preventDefault(); });
    els.showTranslation.addEventListener("mousedown", function (e) { e.preventDefault(); });
    els.accents.addEventListener("click", function (e) {
      var btn = e.target.closest("button.accent");
      if (!btn || state.answered) return;
      var input = els.answer;
      var s = input.selectionStart, end = input.selectionEnd;
      input.focus();
      input.setRangeText(btn.textContent, s, end, "end");
      // Run the same instant-correct check as normal typing.
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });

    els.next.addEventListener("click", advance);

    function goToMainPage(focus) {
      state.answered = false;
      refreshStart();
      show("start");
      (focus || els.start).focus();
    }

    // Stop: leave the training at once and go back to the main screen.
    // Answers given so far are already saved.
    els.stop.addEventListener("click", function () { goToMainPage(); });

    els.startForm.addEventListener("change", function (e) {
      if (e.target.type === "radio") refreshStart();
    });

    // A start-screen checkbox whose state is remembered in progress.settings
    // (the saved choice, if any, overrides the pack's default).
    function rememberedCheckbox(box, name) {
      if (!box) return;
      if (progress.settings && typeof progress.settings[name] === "boolean") box.checked = progress.settings[name];
      box.addEventListener("change", function () {
        progress.settings = progress.settings || {};
        progress.settings[name] = box.checked;
        persist();
      });
    }

    if (els.choices) {
      els.choices.addEventListener("click", function (e) {
        var b = e.target.closest("button.choice");
        if (b && !b.disabled) choose(b.getAttribute("data-option"));
      });
    }

    // "Accept the answer only after Enter or Check" and "answer with buttons".
    rememberedCheckbox(els.waitCheck, "waitForCheck");
    rememberedCheckbox(els.useChoices, "useChoices");

    els.startForm.addEventListener("submit", function (e) {
      e.preventDefault();
      startQuiz();
    });

    els.reset.addEventListener("click", function () {
      if (!root.confirm("Erase all saved progress (learned phrases, " + (postpone ? "postponed phrases, " : "") + "statistics" + (points ? " and points" : "") + ")?")) return;
      var settings = progress.settings;
      progress = Progress.emptyState();
      if (settings) progress.settings = settings;   // choices, not progress
      persist();
      refreshStart();
    });

    // "Try again": a new run with the same settings (study set, filter and
    // number of items). If nothing is left to study with them (e.g. the
    // chosen set is now empty), go to the main page instead.
    els.restart.addEventListener("click", function () {
      var setBefore = els.startForm.elements.set.value;
      refreshStart();   // may switch the set when the chosen one is empty
      if (els.startForm.elements.set.value !== setBefore || !startQuiz()) goToMainPage();
    });

    els.mainPage.addEventListener("click", function () { goToMainPage(); });

    // ---- Full list of items ----

    function statusLabel(it, now) {
      return it.learned ? "Learned" : repeatText(it, now);
    }

    function renderList() {
      var now = Date.now();
      var which = els.listFilter.value;
      var q = Text.normalize(els.listSearch.value);
      var has = function (t) { return Text.normalize(t).indexOf(q) !== -1; };
      var rows = Progress.filter(ALL, progress, which, now).filter(function (p) {
        return !q || has(p.prompt) || (p.translation && has(p.translation)) || allAnswers(p).some(has);
      });

      var frag = document.createDocumentFragment();
      rows.forEach(function (p) {
        var tr = document.createElement("tr");
        var td = document.createElement("td");
        td.textContent = p.prompt;
        if (p.translation) {
          var tr2 = document.createElement("span");
          tr2.className = "list-translation";
          tr2.textContent = p.translation;
          td.appendChild(tr2);
        }
        tr.appendChild(td);
        td = document.createElement("td");
        td.textContent = allAnswers(p).join(" / ");
        tr.appendChild(td);
        td = document.createElement("td");
        td.className = "st";
        td.textContent = statusLabel(Progress.get(progress, p.id), now);
        tr.appendChild(td);
        frag.appendChild(tr);
      });
      els.listBody.textContent = "";
      els.listBody.appendChild(frag);
      els.listCount.textContent = "Showing " + rows.length + " of " + ALL.length;
    }

    els.showList.addEventListener("click", function () {
      renderList();
      show("list");
      root.scrollTo(0, 0);
    });
    els.listFilter.addEventListener("change", renderList);
    els.listSearch.addEventListener("input", renderList);
    els.listBack.addEventListener("click", function () { goToMainPage(els.showList); });

    refreshStart();
  }

  // ---- Helpers for packs ----

  // A start-screen filter from a table of categories: "Mixed", then one
  // option per key of `table` (label: table[key].label) matching the items
  // whose `field` equals the key.
  //   choice("Verb group", { are: { label: "-are verbs" }, ... }, "conj")
  function choice(legend, table, field) {
    return {
      legend: legend,
      options: [{ value: "mixed", label: "Mixed" }].concat(Object.keys(table).map(function (key) {
        return { value: key, label: table[key].label, test: function (item) { return item[field] === key; } };
      }))
    };
  }

  // A pack's tagFor from the same table: table[item[field]] gives the tag's
  // text (`tag`) and colour (`cls`).
  function tagFrom(table, field) {
    return function (item) {
      var t = table[item[field]];
      return t ? { text: t.tag, cls: t.cls } : null;
    };
  }

  // The end of every pack.js: in a browser page with a #trainer element,
  // start the trainer there (in Node, for tests and tools, do nothing).
  function mount(makePack) {
    var el = typeof document !== "undefined" && document.getElementById("trainer");
    if (el) start(makePack(), el);
  }

  var Trainer = { start: start, prepareItem: prepareItem, choice: choice, tagFrom: tagFrom, mount: mount };

  root.Core.Trainer = Trainer;
  if (typeof module !== "undefined" && module.exports) module.exports = Trainer;
})(typeof globalThis !== "undefined" ? globalThis : window);
