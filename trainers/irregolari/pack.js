// The Coniugazione trainer for irregular verbs (present tense): builds the
// static list of phrases from data.js (every verb x each grammatical person)
// and describes the trainer for the shared UI (core/trainer.js). The forms
// are written in the data; compounds take them from the verb they are built
// on (ottenere: like tenere). The functions are pure (no DOM) so the tests can
// use them; in the browser the trainer starts at the end of this file.
(function (root) {
  "use strict";

  var Text = root.Core.Text, Trainer = root.Core.Trainer, Subjects = root.Core.Subjects;

  var PERSONS = Subjects.PERSONS;

  // The verb groups of the start-screen filter. No tag above the prompt:
  // the group would give the pattern away.
  var FAMILIES = {
    essential:  { label: "Essential (essere, avere, fare…)" },
    modal:      { label: "Modal (potere, volere, dovere)" },
    go:         { label: "-go verbs (vengo, scelgo…)" },
    contracted: { label: "Contracted (dire, tradurre, porre…)" },
    vowel:      { label: "Vowel change (esco, muoio…)" },
    other:      { label: "Other (piaccio, appaio…)" }
  };

  // The longest common ending of two words.
  function commonEnding(a, b) {
    var n = 0;
    while (n < a.length && n < b.length && a.charAt(a.length - 1 - n) === b.charAt(b.length - 1 - n)) n++;
    return a.slice(a.length - n);
  }

  // A compound's prefix and its base's: ottenere / tenere -> { prefix: "ot",
  // basePrefix: "" }; scomparire / apparire -> { prefix: "scom", basePrefix: "ap" }.
  function prefixes(verb, base) {
    var shared = commonEnding(verb.v, base.v);
    return { prefix: verb.v.slice(0, verb.v.length - shared.length), basePrefix: base.v.slice(0, base.v.length - shared.length) };
  }

  // The verb entries with everything filled in: a compound gets its base's
  // forms (prefix changed), alternatives, family and tags. Throws on a broken
  // entry (unknown base, a base form that does not start with its prefix).
  function resolve(data) {
    data = data || root.IRREGOLARI_DATA;
    var byName = {};
    data.verbs.forEach(function (v) { byName[v.v] = v; });
    return data.verbs.map(function (v) {
      if (!v.like) return Object.assign({ alt: {}, tags: [] }, v);
      var base = byName[v.like];
      if (!base || base.like) throw new Error(v.v + ": unknown base verb " + v.like);
      var p = prefixes(v, base);
      var change = function (form) {
        if (form.indexOf(p.basePrefix) !== 0) throw new Error(v.v + ": " + form + " does not start with " + p.basePrefix);
        return p.prefix + form.slice(p.basePrefix.length);
      };
      var alt = {};
      Object.keys(base.alt || {}).forEach(function (person) { alt[person] = base.alt[person].map(change); });
      return Object.assign({}, v, {
        forms: base.forms.map(change),
        alt: alt,
        family: v.family || base.family,
        tags: (base.tags || []).concat(v.tags || []),
        prefix: p.prefix,
        basePrefix: p.basePrefix
      });
    });
  }

  function tagsOf(verb, person) {
    var tags = [verb.family, "p:" + person, "v:" + verb.v];
    if (verb.like) tags.push("like:" + verb.like);
    return tags.concat(verb.tags);
  }

  // verb: a resolved entry (see resolve).
  function makeItem(verb, subject) {
    var i = PERSONS.indexOf(subject.person), form = verb.forms[i];
    var alternatives = verb.alt[subject.person] || [];
    var parts = [{ text: Text.capitalize(subject.en) + " " }, { text: Subjects.englishVerb(subject, verb.en), gloss: verb.v }];
    var item = {
      // Stable across releases: progress is stored under it.
      id: verb.v + "|" + subject.person,
      group: verb.v,
      parts: parts,
      prompt: parts.map(function (p) { return p.text; }).join(""),
      answer: form,
      alternatives: alternatives,
      accepted: Subjects.withPronouns([form].concat(alternatives), subject),
      verb: verb.v,
      person: subject.person,
      family: verb.family,
      tags: tagsOf(verb, subject.person)
    };
    // A compound: "ottengo = ot- + tengo (tenere)",
    // "scompaio = scom- + paio (apparire: appaio)".
    if (verb.like) {
      var rest = form.slice(verb.prefix.length);
      item.breakdown = [{ form: form, parts: verb.prefix + "- + " + rest + " (" + verb.like + (verb.basePrefix ? ": " + verb.basePrefix + rest : "") + ")" }];
    }
    return item;
  }

  // The static list of ALL items: one per verb and grammatical person.
  // Subjects sharing a person (he / she) take turns between verbs.
  function buildItems(data) {
    var all = [];
    resolve(data).forEach(function (verb, vi) {
      Subjects.forEntry(vi).forEach(function (subject) { all.push(makeItem(verb, subject)); });
    });
    return all;
  }

  // The six forms of a verb, by infinitive (for the tests and the reference tables).
  function formsOf(v, data) {
    var verb = resolve(data).filter(function (x) { return x.v === v; })[0];
    return verb ? verb.forms : null;
  }

  function notesFor(item, data) {
    return Text.notesByTags((data || root.IRREGOLARI_DATA).notes, item.tags);
  }

  function breakdownFor(item) { return item.breakdown || []; }

  var HOW_TO =
    "<ul>" +
      "<li>Write only the verb, in the present tense, for the subject shown: <em>You come</em> → <em>vieni</em>.</li>" +
      Subjects.HOW_TO +
      "<li>Click the English verb to see its Italian infinitive.</li>" +
      "<li>By default your answer is checked only when you press <em>Enter</em> or <em>Check</em>, so you can't find the form by trying letters until the field turns green. Untick <em>Accept the answer only after Enter or “Check”</em> on the start screen to have a correct answer accepted as soon as it is typed.</li>" +
      "<li>Mind the accented forms: <em>è</em>, <em>dà</em>, <em>può</em>, <em>rifà</em>. Where two forms are correct (<em>devo</em> / <em>debbo</em>, <em>siedo</em> / <em>seggo</em>), either is accepted.</li>" +
      "<li>Compound verbs follow the verb they are built on: <em>ottenere</em> like <em>tenere</em> (<em>ottengo</em>), <em>proporre</em> like <em>porre</em> (<em>propongo</em>).</li>" +
    "</ul>";

  function pack(data) {
    data = data || root.IRREGOLARI_DATA;
    return {
      title: "Coniugazione (Presente Irregolare)",
      titleEn: "Irregular Present Tense",
      lead: "Translate each English subject + verb into Italian: an irregular verb in the present tense (indicativo presente).",
      howTo: HOW_TO,
      storageKey: "irregolari.progress.v1",
      items: buildItems(data),
      placeholder: "Type the Italian verb",
      waitForCheck: true,
      filter: Trainer.choice("Verb group", FAMILIES, "family"),
      notesFor: function (item) { return notesFor(item, data); },
      breakdownFor: breakdownFor
    };
  }

  var Irregolari = {
    PERSONS: PERSONS,
    FAMILIES: FAMILIES,
    resolve: resolve,
    formsOf: formsOf,
    makeItem: makeItem,
    buildItems: buildItems,
    notesFor: notesFor,
    breakdownFor: breakdownFor,
    pack: pack
  };

  root.Irregolari = Irregolari;
  if (typeof module !== "undefined" && module.exports) module.exports = Irregolari;

  Trainer.mount(pack);
})(typeof globalThis !== "undefined" ? globalThis : window);
