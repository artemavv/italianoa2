// The Preposizioni trainer: builds the static list of phrases from data.js
// (every entry x infinitive / each grammatical person) and describes the
// trainer for the shared UI (core/trainer.js). Ported from the first project
// (logic.js there). The functions are pure (no DOM) so the tests can use
// them; in the browser the trainer starts at the end of this file.
(function (root) {
  "use strict";

  var Text = root.Core.Text;

  var FORMS = {
    infinitive: { label: "Infinitive only",   tag: "modo Infinito",  cls: "blue",
      hint: "Use the infinitive, then the preposition (with the article if Italian has one) and the noun." },
    present:    { label: "Present tense only", tag: "tempo Presente", cls: "orange",
      hint: "Conjugate the verb for the subject. The subject pronoun is not required." }
  };

  // Split an English phrase into plain-text parts and noun parts
  // ({ text, gloss }), following the order of the [english, italian] pairs.
  function splitNouns(text, pairs) {
    var parts = [], cursor = 0;
    pairs.forEach(function (pair) {
      var m = new RegExp("\\b" + Text.escapeRegExp(pair[0]) + "\\b").exec(text.slice(cursor));
      if (!m) return;
      var idx = cursor + m.index;
      if (idx > cursor) parts.push({ text: text.slice(cursor, idx) });
      parts.push({ text: text.substr(idx, pair[0].length), gloss: pair[1] });
      cursor = idx + pair[0].length;
    });
    if (cursor < text.length) parts.push({ text: text.slice(cursor) });
    return parts;
  }

  // One item from a data entry. subject === null means infinitive.
  // Alternative answers (entry.alt: [{ v, it? }]) are other correct Italian
  // renderings, conjugated for the same person and accepted like the main one.
  function makeItem(entry, subject, data) {
    var verb = data.verbs[entry.v];
    var ev = entry.ev || verb.en;
    var prefix, answer, alternatives = [], accepted;

    if (subject === null) {
      prefix = "to " + ev[0] + " ";
      answer = entry.v + " " + entry.it;
      (entry.alt || []).forEach(function (a) { alternatives.push(a.v + " " + (a.it || entry.it)); });
    } else {
      prefix = subject.en + " " + (subject.person === "lui" ? ev[1] : ev[0]) + " ";
      answer = verb.pres[subject.person] + " " + entry.it;
      (entry.alt || []).forEach(function (a) {
        alternatives.push(data.verbs[a.v].pres[subject.person] + " " + (a.it || entry.it));
      });
    }
    // The subject pronoun may optionally prefix any answer in the present.
    accepted = [];
    [answer].concat(alternatives).forEach(function (a) {
      accepted.push(a);
      if (subject !== null) subject.pronouns.forEach(function (p) { accepted.push(p + " " + a); });
    });

    var parts = [{ text: Text.capitalize(prefix) }].concat(
      splitNouns(entry.en, (data.nouns && data.nouns[entry.en]) || [])
    );

    return {
      // Stable across releases (progress is stored under it), and the same
      // as in the first project, so its saved progress still matches.
      id: entry.v + "|" + entry.it + "|" + (subject === null ? "inf" : subject.person),
      group: entry.v + "|" + entry.it,
      parts: parts,
      prompt: parts.map(function (p) { return p.text; }).join(""),
      answer: answer,
      alternatives: alternatives,
      accepted: accepted,
      verb: entry.v,
      it: entry.it,
      form: subject === null ? "infinitive" : "present"
    };
  }

  // The static list of ALL items: for every data entry, one infinitive item
  // and one per grammatical person. Subjects sharing a person (he / she)
  // would give identical answers, so they take turns between entries
  // instead of doubling the list.
  function buildItems(data) {
    data = data || root.PREPOSIZIONI_DATA;
    var byPerson = [], index = {};
    data.subjects.forEach(function (s) {
      if (!(s.person in index)) { index[s.person] = byPerson.length; byPerson.push([]); }
      byPerson[index[s.person]].push(s);
    });

    var all = [];
    data.phrases.forEach(function (entry, pi) {
      all.push(makeItem(entry, null, data));
      byPerson.forEach(function (group) {
        all.push(makeItem(entry, group[pi % group.length], data));
      });
    });
    return all;
  }

  // Texts of all usage notes (data.notes) that apply to the item's verb and
  // Italian phrase. Several notes may apply.
  function notesFor(item, data) {
    data = data || root.PREPOSIZIONI_DATA;
    return (data.notes || []).filter(function (n) {
      return n.for.some(function (c) {
        return c.v === item.verb && (!c.it || c.it.indexOf(item.it) !== -1);
      });
    }).map(function (n) { return n.text; });
  }

  // Articulated prepositions (preposition + definite article): "dei" = "di + i".
  var ARTICLES = ["il", "lo", "l'", "la", "i", "gli", "le"];
  var ARTICULATED = {
    a:  ["al", "allo", "all'", "alla", "ai", "agli", "alle"],
    di: ["del", "dello", "dell'", "della", "dei", "degli", "delle"],
    da: ["dal", "dallo", "dall'", "dalla", "dai", "dagli", "dalle"],
    in: ["nel", "nello", "nell'", "nella", "nei", "negli", "nelle"],
    su: ["sul", "sullo", "sull'", "sulla", "sui", "sugli", "sulle"]
  };
  var BREAKDOWN = {};
  Object.keys(ARTICULATED).forEach(function (prep) {
    ARTICULATED[prep].forEach(function (form, i) { BREAKDOWN[form] = prep + " + " + ARTICLES[i]; });
  });

  function words(it) {
    return it.toLowerCase().match(/[a-zàèéìòù]+'?/g) || [];
  }

  // Articulated prepositions in the item's Italian phrase, in order:
  // [{ form: "dei", parts: "di + i" }]. Empty when it has none.
  function breakdownFor(item) {
    var seen = {}, found = [];
    words(item.it).forEach(function (w) {
      if (BREAKDOWN[w] && !seen[w]) { seen[w] = true; found.push({ form: w, parts: BREAKDOWN[w] }); }
    });
    return found;
  }

  var HOW_TO =
    "<ul>" +
      "<li>Write the whole phrase: <em>verb + preposition + noun</em>, exactly as Italian has it. Include the article when Italian uses one (<em>al cinema</em>, <em>con un amico</em>) and leave it out when it doesn't (<em>a scuola</em>, <em>a casa</em>).</li>" +
      "<li><strong>Infinitive</strong> phrases (\"To go…\") need the infinitive: <em>andare al cinema</em>.</li>" +
      "<li><strong>Present tense</strong> phrases (\"She goes…\") need the verb conjugated for that subject: <em>va al cinema</em>.</li>" +
      "<li>The subject pronoun is not required (<em>io, tu, lui/lei, noi, voi, loro</em>), but it is accepted if you add it.</li>" +
      "<li>Subjects: I = io, you = tu, he / she = third person singular (lui / lei, same verb form), we = noi, y'all = voi, they = loro.</li>" +
      "<li>Stuck on a noun? Click the underlined English noun in the phrase to see it in Italian (without the article).</li>" +
      "<li>After each answer you can mark the phrase <strong>Learned</strong> (never shown again) or postpone it to be repeated in 1, 3 or 5 days. Hotkeys after an answer: <kbd>E</kbd> learned, <kbd>1</kbd> / <kbd>2</kbd> / <kbd>3</kbd> repeat in 1 / 3 / 5 days, <kbd>Enter</kbd> next phrase. Your progress is saved in this browser.</li>" +
      "<li>Accents count (<em>dà</em> ≠ <em>da</em>); use the buttons under the field. Capital letters and extra spaces don't matter.</li>" +
    "</ul>";

  function pack(data) {
    data = data || root.PREPOSIZIONI_DATA;
    return {
      title: "Preposizioni",
      lead: "Translate each English phrase into Italian: verb + preposition + noun. Write the exact phrase, including the article.",
      howTo: HOW_TO,
      storageKey: "preposizioni.progress.v1",
      homeHref: "../../index.html",
      items: buildItems(data),
      placeholder: "Type the Italian phrase",
      filter: {
        legend: "Verb form",
        options: [{ value: "mixed", label: "Mixed" }].concat(Object.keys(FORMS).map(function (f) {
          return { value: f, label: FORMS[f].label, test: function (item) { return item.form === f; } };
        }))
      },
      tagFor: function (item) {
        var f = FORMS[item.form];
        return f ? { text: f.tag, cls: f.cls } : null;
      },
      hint: function (item) { return FORMS[item.form] ? FORMS[item.form].hint : ""; },
      notesFor: function (item) { return notesFor(item, data); },
      breakdownFor: breakdownFor
    };
  }

  var Preposizioni = {
    FORMS: FORMS,
    ARTICULATED: ARTICULATED,
    splitNouns: splitNouns,
    makeItem: makeItem,
    buildItems: buildItems,
    notesFor: notesFor,
    breakdownFor: breakdownFor,
    words: words,
    pack: pack
  };

  root.Preposizioni = Preposizioni;
  if (typeof module !== "undefined" && module.exports) module.exports = Preposizioni;

  // In the browser: start the trainer in the page's #trainer element.
  if (typeof document !== "undefined" && document.getElementById("trainer")) {
    root.Core.Trainer.start(pack(), document.getElementById("trainer"));
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
