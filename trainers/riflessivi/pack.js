// The Riflessivi trainer: reflexive verbs (mi lavo le mani) and verbs like
// piacere (mi piace la pizza) in the present tense. Builds the static list of
// phrases from data.js (every phrase x each grammatical person, the English
// filled in for the subject) and describes the trainer for the shared UI
// (core/trainer.js). The functions are pure (no DOM) so the tests can use
// them; in the browser the trainer starts at the end of this file.
(function (root) {
  "use strict";

  var Text = root.Core.Text, Trainer = root.Core.Trainer, Subjects = root.Core.Subjects;

  var PERSONS = Subjects.PERSONS;

  var KINDS = {
    refl: { label: "Reflexive verbs (mi lavo)" },
    ind:  { label: "Verbs like piacere (mi piace)" }
  };

  // Per English subject (core/subjects.js): the reflexive pronoun, the
  // indirect pronoun and its stressed form, the English possessive and object
  // pronoun, and what the Italian pronouns mean (for the breakdown line).
  var BY_SUBJECT = {
    "I":     { refl: "mi", ind: "mi",  stressed: "a me",   poss: "my",    obj: "me",    reflMeans: "myself",     indMeans: "to me" },
    "you":   { refl: "ti", ind: "ti",  stressed: "a te",   poss: "your",  obj: "you",   reflMeans: "yourself",   indMeans: "to you" },
    "he":    { refl: "si", ind: "gli", stressed: "a lui",  poss: "his",   obj: "him",   reflMeans: "himself",    indMeans: "to him" },
    "she":   { refl: "si", ind: "le",  stressed: "a lei",  poss: "her",   obj: "her",   reflMeans: "herself",    indMeans: "to her" },
    "we":    { refl: "ci", ind: "ci",  stressed: "a noi",  poss: "our",   obj: "us",    reflMeans: "ourselves",  indMeans: "to us" },
    "y'all": { refl: "vi", ind: "vi",  stressed: "a voi",  poss: "your",  obj: "y'all", reflMeans: "yourselves", indMeans: "to y'all", possAlone: "y'all's" },
    "they":  { refl: "si", ind: "gli", stressed: "a loro", poss: "their", obj: "them",  reflMeans: "themselves", indMeans: "to them" }
  };

  var PLURAL = { noi: true, voi: true, loro: true };

  // The prompt as parts: placeholders filled for the subject; the verb ({V}
  // or [words]) is a button that reveals the Italian infinitive. enPl, if
  // given, is the English for plural subjects ("Our heads hurt").
  function promptParts(phrase, subject) {
    var s = BY_SUBJECT[subject.en], parts = [];
    var en = phrase.enPl && PLURAL[subject.person] ? phrase.enPl : phrase.en;
    var hasSubject = en.indexOf("{S}") !== -1;
    var push = function (text, gloss) {
      var last = parts[parts.length - 1];
      if (!gloss && last && !last.gloss) last.text += text;
      else parts.push(gloss ? { text: text, gloss: gloss } : { text: text });
    };
    en.split(/(\{[SVPO]\}|\[[^\]]+\])/).forEach(function (token) {
      if (!token) return;
      if (token === "{S}") push(subject.en);
      else if (token === "{V}") push(Subjects.englishVerb(subject, phrase.ev), phrase.v);
      else if (token === "{P}") push(!hasSubject && s.possAlone ? s.possAlone : s.poss);
      else if (token === "{O}") push(s.obj);
      else if (token.charAt(0) === "[") push(token.slice(1, -1), phrase.v);
      else push(token);
    });
    parts[0].text = Text.capitalize(parts[0].text);
    return parts;
  }

  // "mi" + "alzo" -> "m'alzo" (accepted, not shown): mi, ti, si, vi before
  // a vowel; ci only before e / i.
  function elided(pronoun, verb) {
    if (pronoun === "ci") return /^[eiè]/.test(verb) ? "c'" + verb : null;
    return /^[aeiouàèéìòù]/.test(verb) ? pronoun.charAt(0) + "'" + verb : null;
  }

  var join = function (words) { return words.filter(Boolean).join(" "); };

  function makeItem(phrase, subject, data) {
    var s = BY_SUBJECT[subject.en], verb = data.verbs[phrase.v];
    var person = subject.person, its = [phrase.it].concat(phrase.itAlt || []);
    var parts = promptParts(phrase, subject);
    var pronoun, answer, alternatives = [], accepted = [], breakdown;

    if (phrase.kind === "refl") {
      pronoun = s.refl;
      var forms = [verb.forms[PERSONS.indexOf(person)]].concat((verb.alt || {})[person] || []);
      answer = join([pronoun, forms[0], phrase.it]);
      alternatives = forms.slice(1).map(function (f) { return join([pronoun, f, phrase.it]); });
      var plain = [];
      forms.forEach(function (f) {
        its.forEach(function (it) {
          plain.push(join([pronoun, f, it]));
          var e = elided(pronoun, f);
          if (e) plain.push(join([e, it]));
        });
      });
      accepted = Subjects.withPronouns(plain, subject);   // io mi lavo ...
      breakdown = { form: pronoun + " " + forms[0], parts: pronoun + " (" + s.reflMeans + ") + " + forms[0] + " (" + phrase.v + ")" };
    } else {
      pronoun = s.ind;
      var v3 = verb[phrase.n];
      answer = join([pronoun, v3, phrase.it]);
      its.forEach(function (it) {
        accepted.push(join([pronoun, v3, it]), join([s.stressed, v3, it]));   // a me piace ...
        if (person === "loro") accepted.push(join([v3, "loro", it]));         // piace loro ...
      });
      breakdown = { form: pronoun + " " + v3, parts: pronoun + " (" + s.indMeans + ") + " + v3 + " (" + (phrase.n === "pl" ? "plural" : "singular") + (phrase.it ? ": " + phrase.it : "") + ")" };
    }

    var base = phrase.id || (phrase.it ? phrase.v + "|" + phrase.it : phrase.v);
    return {
      // Stable across releases: progress is stored under it.
      id: base + "|" + person,
      group: base,
      parts: parts,
      prompt: parts.map(function (p) { return p.text; }).join(""),
      answer: answer,
      alternatives: alternatives,
      accepted: accepted,
      kind: phrase.kind,
      verb: phrase.v,
      person: person,
      pronoun: pronoun,
      tags: [phrase.kind, phrase.kind + ":" + person, "p:" + person, "v:" + phrase.v]
        .concat(phrase.n ? [phrase.n] : [], phrase.tags || []),
      breakdown: [breakdown]
    };
  }

  // The static list of ALL items: one per phrase and grammatical person.
  // He / she take turns between phrases (core/subjects.js).
  function buildItems(data) {
    data = data || root.RIFLESSIVI_DATA;
    var all = [];
    data.phrases.forEach(function (phrase, i) {
      Subjects.forEntry(i).forEach(function (subject) { all.push(makeItem(phrase, subject, data)); });
    });
    return all;
  }

  function notesFor(item, data) {
    return Text.notesByTags((data || root.RIFLESSIVI_DATA).notes, item.tags);
  }

  // "mi lavo = mi (myself) + lavo (lavarsi)",
  // "gli piacciono = gli (to him) + piacciono (plural: i film)".
  function breakdownFor(item) { return item.breakdown || []; }

  // The pronoun is marked as a whole when wrong (red, not letter by letter).
  function wholeWordsFor(item) { return [item.pronoun]; }

  var HOW_TO =
    "<ul>" +
      "<li>Translate the English phrase into Italian: <em>I wash my hands</em> → <em>mi lavo le mani</em>; <em>I like pizza</em> → <em>mi piace la pizza</em>.</li>" +
      "<li>Click the English verb to see the Italian infinitive (<em>lavarsi</em>, <em>piacere</em>).</li>" +
      "<li>Reflexive verbs: the pronoun matches the subject (<em>mi lavo, ti lavi, si lava</em>). The subject pronoun is not needed, but it is accepted: <em>io mi lavo</em>.</li>" +
      "<li>Verbs like <em>piacere</em>: the thing is the subject, so the verb agrees with it (<em>mi piace la pizza</em>, <em>mi piacciono i film</em>). The stressed form is accepted too: <em>a me piace la pizza</em>.</li>" +
      "<li>Subjects: I = io, you = tu, he / she = lui / lei, we = noi, y'all = voi, they = loro. <em>Y'all's</em> means 'your' (plural).</li>" +
    "</ul>";

  function pack(data) {
    data = data || root.RIFLESSIVI_DATA;
    return {
      title: "Riflessivi e verbi come piacere",
      titleEn: "Reflexive Verbs and Verbs Like Piacere",
      lead: "Translate each English phrase into Italian, with a reflexive verb (mi lavo le mani) or a verb like piacere (mi piace la pizza).",
      howTo: HOW_TO,
      storageKey: "riflessivi.progress.v1",
      items: buildItems(data),
      placeholder: "Type the Italian phrase",
      filter: Trainer.choice("Verbs", KINDS, "kind"),
      notesFor: function (item) { return notesFor(item, data); },
      breakdownFor: breakdownFor,
      wholeWordsFor: wholeWordsFor
    };
  }

  var Riflessivi = {
    PERSONS: PERSONS,
    KINDS: KINDS,
    BY_SUBJECT: BY_SUBJECT,
    promptParts: promptParts,
    makeItem: makeItem,
    buildItems: buildItems,
    notesFor: notesFor,
    breakdownFor: breakdownFor,
    wholeWordsFor: wholeWordsFor,
    pack: pack
  };

  root.Riflessivi = Riflessivi;
  if (typeof module !== "undefined" && module.exports) module.exports = Riflessivi;

  Trainer.mount(pack);
})(typeof globalThis !== "undefined" ? globalThis : window);
