// The Riflessivi trainer in the past: reflexive verbs (mi sono lavato le
// mani) and verbs like piacere (mi è piaciuta la pizza) in the passato
// prossimo. Builds the static list of phrases from data.js (every phrase x
// each grammatical person, the English filled in for the subject) and
// describes the trainer for the shared UI (core/trainer.js). The functions
// are pure (no DOM) so the tests can use them; in the browser the trainer
// starts at the end of this file.
(function (root) {
  "use strict";

  var Text = root.Core.Text, Trainer = root.Core.Trainer, Subjects = root.Core.Subjects;

  var PERSONS = Subjects.PERSONS;

  var KINDS = {
    refl: { label: "Reflexive verbs (mi sono lavato)" },
    ind:  { label: "Verbs like piacere (mi è piaciuto)" }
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
    "y'all": { refl: "vi", ind: "vi",  stressed: "a voi",  poss: "your",  obj: "y'all", reflMeans: "yourselves", indMeans: "to y'all" },
    "they":  { refl: "si", ind: "gli", stressed: "a loro", poss: "their", obj: "them",  reflMeans: "themselves", indMeans: "to them" }
  };

  // essere in the present: the auxiliary of both constructions.
  var ESSERE = { io: "sono", tu: "sei", lui: "è", noi: "siamo", voi: "siete", loro: "sono" };
  var PLURAL = { noi: true, voi: true, loro: true };

  // Who the subject is, shown after it in the prompt ("I (woman)"): the
  // participle agrees with it. He / she show it already.
  var WHO = { msg: "man", fsg: "woman", mpl: "men", fpl: "women" };
  var AGREEMENT = { msg: "masculine singular", fsg: "feminine singular", mpl: "masculine plural", fpl: "feminine plural" };
  var ENDING = { msg: "o", fsg: "a", mpl: "i", fpl: "e" };

  // The past participle: pp when irregular, else by the rule
  // (-are -> -ato, -ere -> -uto, -ire -> -ito).
  function participle(v, verb) {
    if (verb && verb.pp) return verb.pp;
    var base = v.replace(/rsi$/, "re");
    return base.slice(0, -3) + { are: "ato", ere: "uto", ire: "ito" }[base.slice(-3)];
  }

  // "lavato" + "fpl" -> "lavate": the participle agrees like an adjective.
  function agree(pp, gn) { return pp.slice(0, -1) + ENDING[gn]; }

  // The English verb for the subject: ev is one form for everyone
  // ("washed") or [you / we / they, he / she, I] ("were", "was", "was").
  function englishVerb(subject, ev) {
    return Subjects.englishVerb(subject, typeof ev === "string" ? [ev, ev] : ev);
  }

  // Gender and number of the subject of a reflexive phrase: he / she show
  // it; the other persons take turns between man and woman, so that every
  // ending comes up (entry index + person index).
  function subjectAgreement(subject, index) {
    var n = PLURAL[subject.person] ? "pl" : "sg";
    var female = subject.person === "lui" ? subject.en === "she" : (index + PERSONS.indexOf(subject.person)) % 2 === 1;
    return (female ? "f" : "m") + n;
  }

  // The prompt as parts: placeholders filled for the subject (with who it
  // is, for a reflexive verb); the verb ({V} or [words]) is a button that
  // reveals the Italian infinitive. enPl, if given, is the English for
  // plural subjects ("our jackets").
  function promptParts(phrase, subject, who) {
    var s = BY_SUBJECT[subject.en], parts = [];
    var en = phrase.enPl && PLURAL[subject.person] ? phrase.enPl : phrase.en;
    var push = function (text, gloss) {
      var last = parts[parts.length - 1];
      if (!gloss && last && !last.gloss) last.text += text;
      else parts.push(gloss ? { text: text, gloss: gloss } : { text: text });
    };
    en.split(/(\{[SVPO]\}|\[[^\]]+\])/).forEach(function (token) {
      if (!token) return;
      if (token === "{S}") push(subject.en + (who ? " (" + who + ")" : ""));
      else if (token === "{V}") push(englishVerb(subject, phrase.ev), phrase.v);
      else if (token === "{P}") push(s.poss);
      else if (token === "{O}") push(s.obj);
      else if (token.charAt(0) === "[") push(token.slice(1, -1), phrase.v);
      else push(token);
    });
    parts[0].text = Text.capitalize(parts[0].text);
    return parts;
  }

  var join = function (words) { return words.filter(Boolean).join(" "); };

  function makeItem(phrase, subject, index, data) {
    var s = BY_SUBJECT[subject.en], verb = data.verbs[phrase.v];
    var person = subject.person, aux = ESSERE[person];
    var its = [phrase.it].concat(phrase.itAlt || []);
    var pps = [participle(phrase.v, verb)].concat(verb.ppAlt || []);
    var pronoun, gn, who, answer, alternatives, accepted = [], breakdown;

    if (phrase.kind === "refl") {
      pronoun = s.refl;
      gn = subjectAgreement(subject, index);
      who = person === "lui" ? null : WHO[gn];
      var forms = pps.map(function (pp) { return agree(pp, gn); });
      answer = join([pronoun, aux, forms[0], phrase.it]);
      alternatives = forms.slice(1).map(function (f) { return join([pronoun, aux, f, phrase.it]); });
      var plain = [];
      forms.forEach(function (f) { its.forEach(function (it) { plain.push(join([pronoun, aux, f, it])); }); });
      // Agreement with a direct object: "mi sono lavate le mani".
      if (phrase.obj) pps.forEach(function (pp) { plain.push(join([pronoun, aux, agree(pp, phrase.obj), phrase.it])); });
      accepted = Subjects.withPronouns(plain, subject);   // io mi sono lavato ...
      breakdown = {
        form: join([pronoun, aux, forms[0]]),
        parts: pronoun + " (" + s.reflMeans + ") + " + aux + " (essere) + " + forms[0] + " (" + phrase.v + ": " + AGREEMENT[gn] + ", like the subject)"
      };
    } else {
      pronoun = s.ind;
      gn = phrase.g + phrase.n;
      var aux3 = phrase.n === "pl" ? "sono" : "è";
      var verbForms = pps.map(function (pp) { return aux3 + " " + agree(pp, gn); });
      answer = join([pronoun, verbForms[0], phrase.it]);
      alternatives = verbForms.slice(1).map(function (f) { return join([pronoun, f, phrase.it]); });
      verbForms.forEach(function (f) {
        its.forEach(function (it) {
          accepted.push(join([pronoun, f, it]), join([s.stressed, f, it]));   // a me è piaciuta ...
          if (person === "loro") accepted.push(join([f, "loro", it]));        // è piaciuta loro ...
        });
      });
      breakdown = {
        form: join([pronoun, verbForms[0]]),
        parts: pronoun + " (" + s.indMeans + ") + " + aux3 + " (essere) + " + agree(pps[0], gn) +
          " (" + AGREEMENT[gn] + (phrase.agreesWith ? ", for " + phrase.agreesWith : phrase.it ? ", like " + phrase.it : "") + ")"
      };
    }

    var parts = promptParts(phrase, subject, who);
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
      agreement: gn,
      pronoun: pronoun,
      tags: [phrase.kind, phrase.kind + ":" + person, "p:" + person, "v:" + phrase.v, phrase.kind + ":" + gn]
        .concat(phrase.obj ? ["obj"] : [], phrase.tags || []),
      breakdown: [breakdown]
    };
  }

  // The static list of ALL items: one per phrase and grammatical person.
  // He / she take turns between phrases (core/subjects.js).
  function buildItems(data) {
    data = data || root.RIFLESSIVI_PASSATO_DATA;
    var all = [];
    data.phrases.forEach(function (phrase, i) {
      Subjects.forEntry(i).forEach(function (subject) { all.push(makeItem(phrase, subject, i, data)); });
    });
    return all;
  }

  function notesFor(item, data) {
    return Text.notesByTags((data || root.RIFLESSIVI_PASSATO_DATA).notes, item.tags);
  }

  // "mi sono lavata = mi (myself) + sono (essere) + lavata (lavarsi: feminine
  // singular, like the subject)", "gli è piaciuta = gli (to him) + è (essere)
  // + piaciuta (feminine singular, like la pizza)".
  function breakdownFor(item) { return item.breakdown || []; }

  // The pronoun is marked as a whole when wrong (red, not letter by letter).
  function wholeWordsFor(item) { return [item.pronoun]; }

  var HOW_TO =
    "<ul>" +
      "<li>Translate the English phrase into Italian, in the <em>passato prossimo</em>: <em>I (man) washed my hands</em> → <em>mi sono lavato le mani</em>; <em>I liked the pizza</em> → <em>mi è piaciuta la pizza</em>.</li>" +
      "<li>Click the English verb to see the Italian infinitive (<em>lavarsi</em>, <em>piacere</em>).</li>" +
      "<li>Reflexive verbs: pronoun + <em>essere</em> + participle, which agrees with the subject. The word in brackets says who the subject is: <em>I (woman)</em> → <em>mi sono lavata</em>, <em>we (men)</em> → <em>ci siamo lavati</em> (also for a mixed group). The subject pronoun is accepted: <em>io mi sono lavata</em>.</li>" +
      "<li>Verbs like <em>piacere</em>: also <em>essere</em>, but the participle agrees with the thing: <em>mi è piaciuta la pizza</em>, <em>mi sono piaciuti i musei</em>. The stressed form is accepted too: <em>a me è piaciuta la pizza</em>.</li>" +
      "<li>Subjects: I = io, you = tu, he / she = lui / lei, we = noi, y'all = voi, they = loro.</li>" +
    "</ul>";

  function pack(data) {
    data = data || root.RIFLESSIVI_PASSATO_DATA;
    return {
      title: "Verbi riflessivi (Passato Prossimo)",
      titleEn: "Reflexive Verbs: Past Tense",
      lead: "Translate each English phrase into Italian in the passato prossimo, with a reflexive verb (mi sono lavato le mani) or a verb like piacere (mi è piaciuta la pizza).",
      howTo: HOW_TO,
      storageKey: "riflessivi_passato.progress.v1",
      items: buildItems(data),
      placeholder: "Type the Italian phrase",
      filter: Trainer.choice("Verbs", KINDS, "kind"),
      notesFor: function (item) { return notesFor(item, data); },
      breakdownFor: breakdownFor,
      wholeWordsFor: wholeWordsFor
    };
  }

  var RiflessiviPassato = {
    PERSONS: PERSONS,
    KINDS: KINDS,
    BY_SUBJECT: BY_SUBJECT,
    ESSERE: ESSERE,
    participle: participle,
    agree: agree,
    promptParts: promptParts,
    makeItem: makeItem,
    buildItems: buildItems,
    notesFor: notesFor,
    breakdownFor: breakdownFor,
    wholeWordsFor: wholeWordsFor,
    pack: pack
  };

  root.RiflessiviPassato = RiflessiviPassato;
  if (typeof module !== "undefined" && module.exports) module.exports = RiflessiviPassato;

  Trainer.mount(pack);
})(typeof globalThis !== "undefined" ? globalThis : window);
