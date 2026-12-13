// The "Dare del Lei" trainer: formal address. The user sees an English
// phrase and types the formal Italian ("Where do you live?" -> "Dove
// abita?"). Turns the entries of data.js into trainer items and describes
// the trainer for the shared UI (core/trainer.js). The functions are pure
// (no DOM) so the tests can use them; in the browser the trainer starts at
// the end of this file.
(function (root) {
  "use strict";

  var Text = root.Core.Text, Trainer = root.Core.Trainer;

  var CATEGORIES = {
    verb: { label: "Verbs (parla)" },
    refl: { label: "Reflexive verbs (si chiama)" },
    pron: { label: "Pronouns (La, Le)" },
    poss: { label: "Possessives (Suo, Sua)" },
    imp:  { label: "Courtesy phrases (Scusi)" }
  };

  // What the formal words mean (the breakdown line), by k in lower case.
  var WORDS = {
    si:          "yourself: the reflexive pronoun of Lei, as for 'he / she'",
    la:          "you: the formal direct object, the same word as la ('her')",
    le:          "to you: the formal indirect object, the same word as le ('to her')",
    glielo:      "Le + lo: it to you",
    suo:         "your (formal): masculine singular, like the thing owned",
    sua:         "your (formal): feminine singular, like the thing owned",
    suoi:        "your (formal): masculine plural, like the things owned",
    sue:         "your (formal): feminine plural, like the things owned",
    arrivederla: "arrivederci with La (you, formal) in place of ci"
  };

  // "Where do you [live|abitare]?" -> parts; [word|italiano] becomes a
  // button that reveals the Italian word.
  function promptParts(en) {
    var parts = [], re = /\[([^\]|]+)\|([^\]]+)\]/g, cursor = 0, m;
    while ((m = re.exec(en))) {
      if (m.index > cursor) parts.push({ text: en.slice(cursor, m.index) });
      parts.push({ text: m[1], gloss: m[2] });
      cursor = m.index + m[0].length;
    }
    if (cursor < en.length) parts.push({ text: en.slice(cursor) });
    return parts;
  }

  var isQuestion = function (s) { return /\?\s*$/.test(s); };

  // Every accepted spelling: the answers, also without commas; for verbs
  // and reflexive verbs also with "Lei" in front or, for questions, at the
  // end ("Lei parla inglese?", "Dove abita Lei?").
  function acceptedAnswers(entry) {
    var out = [];
    var add = function (s) { if (out.indexOf(s) === -1) out.push(s); };
    [entry.a].concat(entry.alt || []).forEach(function (answer) {
      var forms = [answer];
      if (entry.cat === "verb" || entry.cat === "refl") {
        forms.push("Lei " + answer.charAt(0).toLowerCase() + answer.slice(1));
        if (isQuestion(answer)) forms.push(answer.replace(/\s*\?\s*$/, " Lei?"));
      }
      forms.forEach(function (f) { add(f); add(f.replace(/,/g, "")); });
    });
    return out;
  }

  function tagsOf(entry) {
    return [entry.cat, "k:" + entry.k.toLowerCase()]
      .concat(entry.inf ? ["v:" + entry.inf] : [], entry.tags || []);
  }

  // "abita = abitare: third person singular, the form for Lei",
  // "Scusi = scusare: formal imperative", "Le = to you: ...".
  function breakdownOf(entry) {
    var k = entry.k, means = WORDS[k.toLowerCase()];
    if (means) return { form: k, parts: means };
    if (entry.cat === "imp") return { form: k, parts: entry.inf + ": formal imperative (for Lei)" };
    return { form: k, parts: entry.inf + ": third person singular, the form for Lei" };
  }

  function makeItem(entry) {
    var parts = promptParts(entry.en);
    var prompt = parts.map(function (p) { return p.text; }).join("");
    return {
      id: entry.id || prompt,
      parts: parts,
      prompt: prompt,
      answer: entry.a,
      alternatives: entry.alt || [],
      accepted: acceptedAnswers(entry),
      category: entry.cat,
      key: entry.k,
      tags: tagsOf(entry),
      breakdown: [breakdownOf(entry)]
    };
  }

  function buildItems(data) {
    return (data || root.LEI_DATA).entries.map(makeItem);
  }

  function notesFor(item, data) {
    return Text.notesByTags((data || root.LEI_DATA).notes, item.tags);
  }

  function breakdownFor(item) { return item.breakdown || []; }

  // The formal word is marked as a whole when wrong ("ti" for "Le").
  function wholeWordsFor(item) { return [item.key.toLowerCase()]; }

  var HOW_TO =
    "<ul>" +
      "<li>Translate the English phrase into Italian, speaking formally to one person (<em>dare del Lei</em>): <em>Where do you live?</em> → <em>Dove abita?</em>, <em>I'll write to you</em> → <em>Le scrivo</em>.</li>" +
      "<li>Every 'you' is formal: the verb in the third person singular (<em>parla</em>), <em>si</em>, <em>La</em>, <em>Le</em>, <em>Suo / Sua</em>, and the formal imperative (<em>Scusi!</em>).</li>" +
      "<li>Click an English word with a dotted underline to see the Italian word.</li>" +
      "<li><em>Lei</em> is not needed, but it is accepted: <em>Lei parla inglese?</em>, <em>Dove abita Lei?</em> Capitals don't matter: <em>Le</em> = <em>le</em>.</li>" +
    "</ul>";

  function pack(data) {
    data = data || root.LEI_DATA;
    return {
      title: "Dare del Lei",
      titleEn: "Formal Address",
      lead: "Translate each English phrase into formal Italian, as you would speak to a stranger, a shop assistant or a teacher: Where do you live? → Dove abita?",
      howTo: HOW_TO,
      storageKey: "lei.progress.v1",
      items: buildItems(data),
      placeholder: "Type the formal Italian",
      filter: Trainer.choice("Practise", CATEGORIES, "category"),
      notesFor: function (item) { return notesFor(item, data); },
      breakdownFor: breakdownFor,
      wholeWordsFor: wholeWordsFor
    };
  }

  var Lei = {
    CATEGORIES: CATEGORIES,
    WORDS: WORDS,
    promptParts: promptParts,
    acceptedAnswers: acceptedAnswers,
    makeItem: makeItem,
    buildItems: buildItems,
    notesFor: notesFor,
    breakdownFor: breakdownFor,
    wholeWordsFor: wholeWordsFor,
    pack: pack
  };

  root.Lei = Lei;
  if (typeof module !== "undefined" && module.exports) module.exports = Lei;

  Trainer.mount(pack);
})(typeof globalThis !== "undefined" ? globalThis : window);
