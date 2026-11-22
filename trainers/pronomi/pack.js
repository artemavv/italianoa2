// The Pronomi trainer: turns the entries of data.js into trainer items and
// describes the trainer for the shared UI (core/trainer.js). The functions
// are pure (no DOM) so the tests can use them; in the browser the trainer
// starts at the end of this file.
(function (root) {
  "use strict";

  var Text = root.Core.Text;

  var CATEGORIES = {
    direct:   { label: "Direct pronouns",   tag: "pronome diretto",   cls: "blue" },
    indirect: { label: "Indirect pronouns", tag: "pronome indiretto", cls: "orange" },
    combined: { label: "Combined pronouns", tag: "pronomi combinati", cls: "purple" }
  };

  // The pronouns allowed as `p` for each kind.
  var DIRECT = ["mi", "ti", "lo", "la", "l'", "ci", "vi", "li", "le"];
  var INDIRECT = ["mi", "ti", "gli", "le", "ci", "vi"];

  // Combined pronouns: indirect + direct (or ne) -> combined form.
  var COMBINED = {};
  [["mi", "me "], ["ti", "te "], ["gli / le", "glie"], ["ci", "ce "], ["vi", "ve "]].forEach(function (ind) {
    ["lo", "la", "li", "le", "ne"].forEach(function (dir) {
      COMBINED[ind[1] + dir] = ind[0] + " + " + dir;
    });
  });

  // "Dai [la penna] [a Luca]?" -> parts; [..] become underlined parts.
  // Throws on unbalanced or nested brackets, or when nothing is underlined.
  function parsePrompt(text) {
    var parts = [], re = /\[([^\[\]]+)\]/g, cursor = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > cursor) parts.push({ text: text.slice(cursor, m.index) });
      parts.push({ text: m[1], underline: true });
      cursor = m.index + m[0].length;
    }
    if (cursor < text.length) parts.push({ text: text.slice(cursor) });
    var plain = parts.map(function (p) { return p.text; }).join("");
    if (/[\[\]]/.test(plain)) throw new Error("unbalanced brackets in \"" + text + "\"");
    if (!parts.some(function (p) { return p.underline; })) throw new Error("nothing underlined in \"" + text + "\"");
    return parts;
  }

  function asList(x) { return x === undefined ? [] : [].concat(x); }

  function isQuestion(text) { return /\?\s*$/.test(text); }

  // Every accepted spelling of the answers: optional words left in or out,
  // optionally preceded by one of the subjects, and for questions by "sì".
  function acceptedAnswers(entry) {
    var out = [], question = isQuestion(entry.it);
    [entry.a].concat(asList(entry.alt)).forEach(function (answer) {
      Text.expandOptional(answer).forEach(function (v) {
        [v].concat(asList(entry.s).map(function (s) { return s + " " + v; })).forEach(function (f) {
          out.push(f);
          if (question) { out.push("sì " + f); out.push("sì, " + f); }
        });
      });
    });
    return out;
  }

  function tagsOf(entry) {
    return [entry.cat, entry.cat + ":" + entry.p].concat(asList(entry.tags));
  }

  function makeItem(entry) {
    var parts = parsePrompt(entry.it);
    var prompt = parts.map(function (p) { return p.text; }).join("");
    return {
      id: entry.id || prompt,
      parts: parts,
      prompt: prompt,
      translation: entry.en,
      answer: entry.a,
      alternatives: asList(entry.alt),
      accepted: acceptedAnswers(entry),
      category: entry.cat,
      pronoun: entry.p,
      tags: tagsOf(entry)
    };
  }

  function buildItems(data) {
    data = data || root.PRONOMI_DATA;
    return data.entries.map(makeItem);
  }

  // Problems with one entry, as messages (empty when it is fine).
  function validate(entry) {
    var problems = [], where = "\"" + entry.it + "\": ";
    if (!CATEGORIES[entry.cat]) problems.push(where + "unknown category " + entry.cat);
    try { parsePrompt(entry.it); } catch (e) { problems.push(e.message); }
    if (!entry.en) problems.push(where + "no translation");
    if (!entry.a) problems.push(where + "no answer");
    var allowed = { direct: DIRECT, indirect: INDIRECT, combined: Object.keys(COMBINED) }[entry.cat];
    if (allowed && allowed.indexOf(entry.p) === -1) problems.push(where + "\"" + entry.p + "\" is not a " + entry.cat + " pronoun");
    // The pronoun must appear as written in the main answer, before the verb.
    var body = " " + Text.normalize(Text.expandOptional(entry.a || "")[0] || "") + " ";
    var p = entry.p || "";
    var found = p === "l'" ? / l'/.test(body) : body.indexOf(" " + p + " ") !== -1;
    if (!found) problems.push(where + "pronoun \"" + p + "\" is not in the answer \"" + entry.a + "\"");
    return problems;
  }

  // A tag pattern matches a tag exactly, or as a prefix when it ends in "*".
  function tagMatches(pattern, tag) {
    return pattern.charAt(pattern.length - 1) === "*"
      ? tag.indexOf(pattern.slice(0, -1)) === 0
      : tag === pattern;
  }

  // Texts of all notes that apply to the item.
  function notesFor(item, data) {
    data = data || root.PRONOMI_DATA;
    return (data.notes || []).filter(function (n) {
      return n.for.some(function (pattern) {
        return item.tags.some(function (t) { return tagMatches(pattern, t); });
      });
    }).map(function (n) { return n.text; });
  }

  // "gliela = gli / le + la", "te lo = ti + lo", "l' = lo / la before a vowel".
  function breakdownFor(item) {
    if (COMBINED[item.pronoun]) return [{ form: item.pronoun, parts: COMBINED[item.pronoun] }];
    if (item.pronoun === "l'") return [{ form: "l'", parts: "lo / la before a vowel" }];
    return [];
  }

  function hint(item) {
    var what = item.category === "combined" ? "the underlined words with pronouns" : "the underlined words with a pronoun";
    return isQuestion(item.prompt)
      ? "Answer the question: replace " + what + "."
      : "Say it again: replace " + what + ".";
  }

  var HOW_TO =
    "<ul>" +
      "<li>Read the Italian sentence and replace the <u>underlined</u> words with a pronoun: <em>Compri <u>il pane</u>?</em> → <em>lo compro</em>.</li>" +
      "<li>Questions are asked to you, so answer for yourself: <em><u>Mi</u> dai <u>il libro</u>?</em> → <em>te lo do</em>. Statements keep their subject: <em>Paolo scrive <u>a Giulia</u>.</em> → <em>le scrive</em>.</li>" +
      "<li>Keep the rest of the sentence: <em>La nonna dà un regalo <u>ai bambini</u>.</em> → <em>gli dà un regalo</em>. Words like <em>oggi</em>, <em>stasera</em> or <em>a scuola</em> may be left out: <em>Vedi <u>Maria</u> oggi?</em> → <em>la vedo</em>.</li>" +
      "<li>With <em>volere</em>, <em>potere</em>, <em>dovere</em> both word orders are accepted: <em>lo voglio comprare</em> or <em>voglio comprarlo</em>.</li>" +
      "<li>The subject is not needed, but it is accepted (<em>io lo compro</em>), and so is <em>sì</em> before an answer to a question. Capital letters, extra spaces and the final full stop or question mark don't matter.</li>" +
      "<li>Not sure what the sentence means? Click <strong>Show translation</strong>.</li>" +
      "<li>After each answer you can mark the phrase <strong>Learned</strong> (never shown again) or postpone it to be repeated in 1, 3 or 5 days. Hotkeys after an answer: <kbd>E</kbd> learned, <kbd>1</kbd> / <kbd>2</kbd> / <kbd>3</kbd> repeat in 1 / 3 / 5 days, <kbd>Enter</kbd> next phrase. Your progress is saved in this browser.</li>" +
      "<li>Accents count (<em>dà</em> ≠ <em>da</em>); use the buttons under the field.</li>" +
    "</ul>";

  function pack(data) {
    data = data || root.PRONOMI_DATA;
    return {
      title: "Pronomi",
      lead: "Answer each Italian sentence, replacing the underlined words with direct, indirect or combined pronouns.",
      howTo: HOW_TO,
      storageKey: "pronomi.progress.v1",
      homeHref: "../../index.html",
      items: buildItems(data),
      placeholder: "Type the answer with pronouns",
      filter: {
        legend: "Pronouns",
        options: [{ value: "mixed", label: "Mixed" }].concat(Object.keys(CATEGORIES).map(function (cat) {
          return { value: cat, label: CATEGORIES[cat].label + " only", test: function (item) { return item.category === cat; } };
        }))
      },
      tagFor: function (item) {
        var c = CATEGORIES[item.category];
        return c ? { text: c.tag, cls: c.cls } : null;
      },
      hint: hint,
      notesFor: function (item) { return notesFor(item, data); },
      breakdownFor: breakdownFor
    };
  }

  var Pronomi = {
    CATEGORIES: CATEGORIES,
    DIRECT: DIRECT,
    INDIRECT: INDIRECT,
    COMBINED: COMBINED,
    parsePrompt: parsePrompt,
    acceptedAnswers: acceptedAnswers,
    makeItem: makeItem,
    buildItems: buildItems,
    validate: validate,
    tagMatches: tagMatches,
    notesFor: notesFor,
    breakdownFor: breakdownFor,
    hint: hint,
    pack: pack
  };

  root.Pronomi = Pronomi;
  if (typeof module !== "undefined" && module.exports) module.exports = Pronomi;

  // In the browser: start the trainer in the page's #trainer element.
  if (typeof document !== "undefined" && document.getElementById("trainer")) {
    root.Core.Trainer.start(pack(), document.getElementById("trainer"));
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
