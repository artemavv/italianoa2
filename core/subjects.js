// Subjects of conjugated phrases, shared by the trainers that conjugate verbs
// (Preposizioni, Coniugazione). No DOM.
//
// A subject: { en: "she", person: "lui", pronouns: ["lei"] }
//   en        the English subject shown in the prompt
//   person    the Italian grammatical person (one of PERSONS)
//   pronouns  Italian subject pronouns that may optionally start the answer
(function (root) {
  "use strict";

  var PERSONS = ["io", "tu", "lui", "noi", "voi", "loro"];

  // He and she share a person (same verb form): they take turns (see forEach).
  var LIST = [
    { en: "I",     person: "io",   pronouns: ["io"] },
    { en: "you",   person: "tu",   pronouns: ["tu"] },
    { en: "he",    person: "lui",  pronouns: ["lui"] },
    { en: "she",   person: "lui",  pronouns: ["lei"] },
    { en: "we",    person: "noi",  pronouns: ["noi"] },
    { en: "y'all", person: "voi",  pronouns: ["voi"] },
    { en: "they",  person: "loro", pronouns: ["loro"] }
  ];

  // One subject per person, in PERSONS order, for the index-th source entry
  // (verb, phrase). Subjects sharing a person would give identical answers,
  // so they take turns between entries instead of doubling the items:
  // entry 0 gets "he", entry 1 "she", ...
  function forEntry(index) {
    return PERSONS.map(function (person) {
      var group = LIST.filter(function (s) { return s.person === person; });
      return group[index % group.length];
    });
  }

  // The English verb for the subject: en = [base, third person singular],
  // plus the first person when it differs: ["are", "is", "am"] (be).
  function englishVerb(subject, en) {
    if (subject.person === "io" && en[2]) return en[2];
    return subject.person === "lui" ? en[1] : en[0];
  }

  // Every answer, also with the subject pronoun in front ("scrivi", "tu scrivi").
  function withPronouns(answers, subject) {
    var out = [];
    answers.forEach(function (a) {
      out.push(a);
      subject.pronouns.forEach(function (p) { out.push(p + " " + a); });
    });
    return out;
  }

  // The "How to answer" lines about subjects (HTML list items).
  var HOW_TO =
    "<li>The subject pronoun is not required (<em>io, tu, lui/lei, noi, voi, loro</em>), but it is accepted if you add it.</li>" +
    "<li>Subjects: I = io, you = tu, he / she = third person singular (lui / lei, same verb form), we = noi, y'all = voi, they = loro.</li>";

  var Subjects = {
    PERSONS: PERSONS,
    LIST: LIST,
    forEntry: forEntry,
    englishVerb: englishVerb,
    withPronouns: withPronouns,
    HOW_TO: HOW_TO
  };

  root.Core = root.Core || {};
  root.Core.Subjects = Subjects;
  if (typeof module !== "undefined" && module.exports) module.exports = Subjects;
})(typeof globalThis !== "undefined" ? globalThis : window);
