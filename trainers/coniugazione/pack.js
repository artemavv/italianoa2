// The Coniugazione trainer (regular verbs, present tense): builds the static
// list of phrases from data.js (every verb x each grammatical person),
// conjugating each verb from the ending of its infinitive, and describes the
// trainer for the shared UI (core/trainer.js). The functions are pure (no
// DOM) so the tests can use them; in the browser the trainer starts at the
// end of this file.
(function (root) {
  "use strict";

  var Text = root.Core.Text;

  var PERSONS = ["io", "tu", "lui", "noi", "voi", "loro"];

  // Present tense endings of the three conjugations, in PERSONS order.
  var ENDINGS = {
    are: ["o", "i", "a", "iamo", "ate", "ano"],
    ere: ["o", "i", "e", "iamo", "ete", "ono"],
    ire: ["o", "i", "e", "iamo", "ite", "ono"]
  };
  // Persons that take -isc- in verbs like finire (all but noi and voi).
  var ISC_PERSONS = { io: true, tu: true, lui: true, loro: true };

  var GROUPS = {
    are: { label: "-are verbs", tag: "verbo in -are", cls: "blue" },
    ere: { label: "-ere verbs", tag: "verbo in -ere", cls: "orange" },
    ire: { label: "-ire verbs", tag: "verbo in -ire", cls: "green" }
  };

  // The conjugation of a verb entry: "are", "ere" or "ire".
  function conjugation(verb) {
    var m = /(are|ere|ire)$/.exec(verb.v);
    if (!m) throw new Error("not a regular infinitive: " + verb.v);
    if (verb.isc && m[1] !== "ire") throw new Error("-isc- on a verb not in -ire: " + verb.v);
    return m[1];
  }

  // The spelling change of a verb, if any: "hard" (-care / -gare: cerchi),
  // "iare" (studiare: studi), or "".
  function spelling(verb) {
    if (/[cg]are$/.test(verb.v)) return "hard";
    if (/iare$/.test(verb.v)) return "iare";
    return "";
  }

  // How the present-tense form for one person is made:
  //   { stem, h, isc, ending, merged, form }
  // h: an "h" keeps c / g hard before i (cerc + h + i); isc: the -isc- infix
  // (fin + isc + o); merged: the stem's final i and the ending's initial i
  // are written once (studi + iamo -> studiamo).
  function analyze(verb, person) {
    var conj = conjugation(verb), spell = spelling(verb);
    var stem = verb.v.slice(0, -3);
    var ending = ENDINGS[conj][PERSONS.indexOf(person)];
    if (ending === undefined) throw new Error("unknown person: " + person);
    var isc = !!verb.isc && !!ISC_PERSONS[person];
    var startsWithI = ending.charAt(0) === "i";
    var h = spell === "hard" && startsWithI;
    var merged = spell === "iare" && startsWithI;
    var form = stem + (h ? "h" : "") + (isc ? "isc" : "") + (merged ? ending.slice(1) : ending);
    return { stem: stem, h: h, isc: isc, ending: ending, merged: merged, form: form };
  }

  function conjugate(verb, person) { return analyze(verb, person).form; }

  // "cerc- + h + -iamo", "fin- + -isc- + -o", "studi- + -iamo (one i only)".
  function breakdownText(a) {
    var parts = [a.stem + "-"];
    if (a.h) parts.push("h");
    if (a.isc) parts.push("-isc-");
    parts.push("-" + a.ending);
    return parts.join(" + ") + (a.merged ? " (the i is written once)" : "");
  }

  // The tags that select the notes of an item (see data.js).
  function tagsOf(verb, person) {
    var tags = [verb.isc ? "isc" : conjugation(verb), "p:" + person, "v:" + verb.v];
    if (spelling(verb)) tags.push(spelling(verb));
    return tags;
  }

  function makeItem(verb, subject) {
    var form = conjugate(verb, subject.person);
    var en = subject.person === "lui" ? verb.en[1] : verb.en[0];
    var parts = [{ text: Text.capitalize(subject.en) + " " }, { text: en, gloss: verb.v }];
    var accepted = [form].concat(subject.pronouns.map(function (p) { return p + " " + form; }));
    return {
      // Stable across releases: progress is stored under it.
      id: verb.v + "|" + subject.person,
      group: verb.v,
      parts: parts,
      prompt: parts.map(function (p) { return p.text; }).join(""),
      answer: form,
      alternatives: [],
      accepted: accepted,
      verb: verb.v,
      person: subject.person,
      conj: conjugation(verb),
      tags: tagsOf(verb, subject.person)
    };
  }

  // The static list of ALL items: one per verb and grammatical person.
  // Subjects sharing a person (he / she) take turns between verbs.
  function buildItems(data) {
    data = data || root.CONIUGAZIONE_DATA;
    var byPerson = {};
    data.subjects.forEach(function (s) { (byPerson[s.person] = byPerson[s.person] || []).push(s); });
    var all = [];
    data.verbs.forEach(function (verb, vi) {
      PERSONS.forEach(function (person) {
        var group = byPerson[person];
        all.push(makeItem(verb, group[vi % group.length]));
      });
    });
    return all;
  }

  // Texts of all notes (data.notes) that apply to the item.
  function notesFor(item, data) {
    data = data || root.CONIUGAZIONE_DATA;
    return (data.notes || []).filter(function (n) {
      return n.for.some(function (t) { return item.tags.indexOf(t) !== -1; });
    }).map(function (n) { return n.text; });
  }

  function breakdownFor(item, data) {
    data = data || root.CONIUGAZIONE_DATA;
    var verb = data.verbs.filter(function (v) { return v.v === item.verb; })[0];
    if (!verb) return [];
    var a = analyze(verb, item.person);
    return [{ form: a.form, parts: breakdownText(a) }];
  }

  var HOW_TO =
    "<ul>" +
      "<li>Write only the verb, in the present tense, for the subject shown: <em>You write</em> → <em>scrivi</em>.</li>" +
      "<li>The subject pronoun is not required (<em>io, tu, lui/lei, noi, voi, loro</em>), but it is accepted if you add it.</li>" +
      "<li>Subjects: I = io, you = tu, he / she = third person singular (lui / lei, same verb form), we = noi, y'all = voi, they = loro.</li>" +
      "<li>Click the English verb to see its Italian infinitive.</li>" +
      "<li>By default your answer is checked only when you press <em>Enter</em> or <em>Check</em>, so you can't find the ending by trying letters until the field turns green. Untick <em>Accept the answer only after Enter or “Check”</em> below to have a correct answer accepted as soon as it is typed.</li>" +
      "<li>All the verbs are regular. Some <em>-ire</em> verbs add <em>-isc-</em> (<em>finisco</em>), and <em>-care</em> / <em>-gare</em> / <em>-iare</em> verbs adjust their spelling (<em>cerchi</em>, <em>studi</em>): the notes after each answer explain it.</li>" +
    "</ul>";

  function pack(data) {
    data = data || root.CONIUGAZIONE_DATA;
    return {
      title: "Coniugazione (Presente Regolare)",
      titleEn: "Regular Present Tense",
      lead: "Translate each English subject + verb into Italian: the verb in the present tense (indicativo presente).",
      howTo: HOW_TO,
      storageKey: "coniugazione.progress.v1",
      homeHref: "../../index.html",
      items: buildItems(data),
      placeholder: "Type the Italian verb",
      waitForCheck: true,
      filter: {
        legend: "Verb group",
        options: [{ value: "mixed", label: "Mixed" }].concat(Object.keys(GROUPS).map(function (g) {
          return { value: g, label: GROUPS[g].label, test: function (item) { return item.conj === g; } };
        }))
      },
      tagFor: function (item) {
        var g = GROUPS[item.conj];
        return g ? { text: g.tag, cls: g.cls } : null;
      },
      hint: function () { return "Conjugate the verb in the present tense. The subject pronoun is not required."; },
      notesFor: function (item) { return notesFor(item, data); },
      breakdownFor: function (item) { return breakdownFor(item, data); }
    };
  }

  var Coniugazione = {
    PERSONS: PERSONS,
    ENDINGS: ENDINGS,
    GROUPS: GROUPS,
    conjugation: conjugation,
    spelling: spelling,
    analyze: analyze,
    conjugate: conjugate,
    makeItem: makeItem,
    buildItems: buildItems,
    notesFor: notesFor,
    breakdownFor: breakdownFor,
    pack: pack
  };

  root.Coniugazione = Coniugazione;
  if (typeof module !== "undefined" && module.exports) module.exports = Coniugazione;

  // In the browser: start the trainer in the page's #trainer element.
  if (typeof document !== "undefined" && document.getElementById("trainer")) {
    root.Core.Trainer.start(pack(), document.getElementById("trainer"));
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
