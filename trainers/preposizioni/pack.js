// The Preposizioni trainer: builds the static list of phrases from data.js
// (every entry x infinitive / each grammatical person) and describes the
// trainer for the shared UI (core/trainer.js). Ported from the first project
// (logic.js there). The functions are pure (no DOM) so the tests can use
// them; in the browser the trainer starts at the end of this file.
(function (root) {
  "use strict";

  var Text = root.Core.Text, Trainer = root.Core.Trainer, Subjects = root.Core.Subjects;

  var FORMS = {
    infinitive: { label: "Infinitive only",   tag: "modo Infinito",  cls: "blue" },
    present:    { label: "Present tense only", tag: "tempo Presente", cls: "orange" }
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
    var prefix, answer, alternatives = [];

    if (subject === null) {
      prefix = "to " + ev[0] + " ";
      answer = entry.v + " " + entry.it;
      (entry.alt || []).forEach(function (a) { alternatives.push(a.v + " " + (a.it || entry.it)); });
    } else {
      prefix = subject.en + " " + Subjects.englishVerb(subject, ev) + " ";
      answer = verb.pres[subject.person] + " " + entry.it;
      (entry.alt || []).forEach(function (a) {
        alternatives.push(data.verbs[a.v].pres[subject.person] + " " + (a.it || entry.it));
      });
    }
    // The subject pronoun may optionally prefix any answer in the present.
    var answers = [answer].concat(alternatives);
    var accepted = subject === null ? answers : Subjects.withPronouns(answers, subject);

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
      // The Italian phrases of every accepted answer (for wholeWordsFor).
      phrases: [entry.it].concat((entry.alt || []).map(function (a) { return a.it || entry.it; })),
      form: subject === null ? "infinitive" : "present"
    };
  }

  // The static list of ALL items: for every data entry, one infinitive item
  // and one per grammatical person (he / she take turns between entries).
  function buildItems(data) {
    data = data || root.PREPOSIZIONI_DATA;
    var all = [];
    data.phrases.forEach(function (entry, pi) {
      all.push(makeItem(entry, null, data));
      Subjects.forEntry(pi).forEach(function (subject) { all.push(makeItem(entry, subject, data)); });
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

  // The prepositions, simple and articulated: a wrong one is marked red as a
  // whole after the answer, not letter by letter.
  var PREPOSITIONS = ["a", "di", "da", "in", "con", "su", "per", "tra", "fra"].concat(Object.keys(BREAKDOWN));

  function words(it) {
    return it.toLowerCase().match(/[a-zàèéìòù]+'?/g) || [];
  }

  // The prepositions in the item's Italian phrase(s), marked as a whole after
  // a wrong answer (only their last occurrence: "dai" is also a verb form).
  function wholeWordsFor(item) {
    var found = [];
    (item.phrases || [item.it]).forEach(function (it) {
      words(it).forEach(function (w) { if (PREPOSITIONS.indexOf(w) !== -1 && found.indexOf(w) === -1) found.push(w); });
    });
    return found;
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
      Subjects.HOW_TO +
      "<li>A clicked noun is translated without the article (<em>cinema</em>, not <em>il cinema</em>): choosing the article is part of the exercise.</li>" +
    "</ul>";

  function pack(data) {
    data = data || root.PREPOSIZIONI_DATA;
    return {
      title: "Preposizioni",
      titleEn: "Prepositions",
      lead: "Translate each English phrase into Italian: verb + preposition + noun. Write the exact phrase, including the article.",
      howTo: HOW_TO,
      storageKey: "preposizioni.progress.v1",
      items: buildItems(data),
      placeholder: "Type the Italian phrase",
      filter: Trainer.choice("Verb form", FORMS, "form"),
      tagFor: Trainer.tagFrom(FORMS, "form"),
      notesFor: function (item) { return notesFor(item, data); },
      breakdownFor: breakdownFor,
      wholeWordsFor: wholeWordsFor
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
    wholeWordsFor: wholeWordsFor,
    words: words,
    pack: pack
  };

  root.Preposizioni = Preposizioni;
  if (typeof module !== "undefined" && module.exports) module.exports = Preposizioni;

  Trainer.mount(pack);
})(typeof globalThis !== "undefined" ? globalThis : window);
