// The Articoli trainer (definite and indefinite articles): turns the nouns of
// data.js into trainer items (each noun in the singular and the plural, with
// the definite and the indefinite article) and describes the trainer for the
// shared UI (core/trainer.js). The answer is the noun with its article
// ("vespe" -> "le vespe" / "delle vespe"), typed or chosen with the article
// buttons. The functions are pure (no DOM) so the tests can use them; in the
// browser the trainer starts at the end of this file.
(function (root) {
  "use strict";

  // Answer buttons: the articles of the item's kind.
  var ARTICLES = {
    def: ["il", "lo", "l'", "la", "i", "gli", "le"],
    ind: ["un", "uno", "un'", "una", "dei", "degli", "delle"]
  };

  var KINDS = {
    def: { label: "Definite only",   tag: "determinativo" },
    ind: { label: "Indefinite only", tag: "indeterminativo" }
  };
  var NUMBERS = {
    sg: { label: "Singular only", tag: "singolare" },
    pl: { label: "Plural only",   tag: "plurale" }
  };
  var TAG_CLS = { "def|sg": "blue", "def|pl": "orange", "ind|sg": "green", "ind|pl": "purple" };

  // Marks a plural noun that looks the same as its singular (il film, i film).
  var PLURAL_MARK = "(alcuni) ";

  // What an article is used for (the breakdown line after the answer).
  var USE = {
    "il":    "masculine singular, before a consonant",
    "lo":    "masculine singular, before s + consonant, z, gn, ps, y",
    "l'":    "singular (masculine or feminine), before a vowel",
    "la":    "feminine singular",
    "i":     "masculine plural, before a consonant",
    "gli":   "masculine plural, before a vowel or s + consonant, z, gn, ps, y",
    "le":    "feminine plural",
    "un":    "masculine singular, before a consonant or a vowel (no apostrophe)",
    "uno":   "masculine singular, before s + consonant, z, gn, ps, y",
    "un'":   "feminine singular, before a vowel (una → un')",
    "una":   "feminine singular, before a consonant",
    "dei":   "masculine plural, before a consonant (di + i)",
    "degli": "masculine plural, before a vowel or s + consonant, z, gn, ps, y (di + gli)",
    "delle": "feminine plural (di + le)"
  };

  // "l'amico" -> { article: "l'", noun: "amico" }; "la vespa" -> { "la", "vespa" }.
  // Only definite articles: the data is written with them.
  function split(text) {
    var m = /^(l')(\S.*)$/.exec(text) || /^(il|lo|la|i|gli|le) (\S.*)$/.exec(text);
    if (!m) throw new Error("no definite article in \"" + text + "\"");
    return { article: m[1], noun: m[2] };
  }

  // The noun with its article, as written: no space after an apostrophe
  // ("l'amico", "un'isola"), one space otherwise ("le vespe", "un amico").
  function join(article, noun) {
    return /'$/.test(article) ? article + noun : article + " " + noun;
  }

  // How a noun starts, for the article: "vowel" (h is silent: hotel),
  // "lo" (s + consonant, z, gn, ps, pn, x, y) or "cons".
  function start(noun) {
    var w = noun.toLowerCase().replace(/^h/, "");
    if (/^[aeiouàèéìòù]/.test(w)) return "vowel";
    if (/^(s[^aeiouàèéìòù]|z|gn|ps|pn|x|y)/.test(w)) return "lo";
    return "cons";
  }

  // The definite article by the rules: gender "m" / "f", number "sg" / "pl".
  function ruleArticle(noun, gender, number) {
    var s = start(noun);
    if (gender === "f") return number === "pl" ? "le" : (s === "vowel" ? "l'" : "la");
    if (number === "pl") return s === "cons" ? "i" : "gli";
    return s === "vowel" ? "l'" : s === "lo" ? "lo" : "il";
  }

  // The indefinite article by the rules; the plural is di + the definite
  // article (dei, degli, delle).
  function ruleIndefinite(noun, gender, number) {
    var s = start(noun);
    if (gender === "f") return number === "pl" ? "delle" : (s === "vowel" ? "un'" : "una");
    if (number === "pl") return s === "cons" ? "dei" : "degli";
    return s === "lo" ? "uno" : "un";
  }

  // The gender of a data entry, read from its articles (l' is either: the
  // plural decides).
  function gender(entry) {
    var a = split(entry.sg).article;
    if (a === "il" || a === "lo") return "m";
    if (a === "la") return "f";
    return split(entry.pl).article === "le" ? "f" : "m";
  }

  // kind: "def" / "ind"; number: "sg" / "pl".
  function makeItem(entry, kind, number) {
    var g = gender(entry);
    var sgNoun = split(entry.sg).noun;
    var noun = split(entry[number]).noun;
    var article = kind === "def" ? split(entry[number]).article : ruleIndefinite(noun, g, number);
    var same = number === "pl" && noun === sgNoun;
    var parts = (same ? [{ text: PLURAL_MARK }] : []).concat([{ text: noun }]);
    var tags = [(kind === "ind" ? "ind:" : "") + g + ":" + start(noun), number, kind + ":" + number];
    if (/^h/i.test(noun)) tags.push("h");
    if (same) tags.push("alcuni");
    return {
      // Stable across releases: progress is stored under it (definite items
      // keep the ids they had before indefinite articles were added).
      id: sgNoun + "|" + number + (kind === "ind" ? "|ind" : ""),
      group: sgNoun,
      parts: parts,
      prompt: parts.map(function (p) { return p.text; }).join(""),
      translation: entry.en[number === "sg" ? 0 : 1],
      answer: join(article, noun),
      alternatives: [],
      accepted: [join(article, noun)],
      noun: noun,
      article: article,
      gender: g,
      kind: kind,
      number: number,
      tags: tags.concat(entry.tags || [])
    };
  }

  // The static list of ALL items: every noun in the singular and the plural,
  // with the definite and the indefinite article.
  function buildItems(data) {
    data = data || root.ARTICOLI_DATA;
    var all = [];
    ["def", "ind"].forEach(function (kind) {
      data.nouns.forEach(function (entry) {
        all.push(makeItem(entry, kind, "sg"));
        all.push(makeItem(entry, kind, "pl"));
      });
    });
    return all;
  }

  function notesFor(item, data) {
    data = data || root.ARTICOLI_DATA;
    return (data.notes || []).filter(function (n) {
      return n.for.some(function (t) { return item.tags.indexOf(t) !== -1; });
    }).map(function (n) { return n.text; });
  }

  function breakdownFor(item) {
    return [{ form: item.article, parts: USE[item.article] }];
  }

  var HOW_TO =
    "<ul>" +
      "<li>Give the noun with the article named in the tag above the answer: <em>determinativo</em> (definite: <em>vespe</em> → <em>le vespe</em>) or <em>indeterminativo</em> (indefinite: <em>vespe</em> → <em>delle vespe</em>, <em>vespa</em> → <em>una vespa</em>).</li>" +
      "<li>The plural of the indefinite article is <em>dei, degli, delle</em> (<em>some</em>).</li>" +
      "<li>The tag also says whether the noun is singular or plural. A plural noun that looks the same as its singular is shown with <em>(alcuni)</em> in front: <em>(alcuni) film</em> → <em>i film</em>. Don't type <em>alcuni</em> in the answer.</li>" +
      "<li>By default you answer by clicking one of the article buttons. Untick <em>Choose the article with buttons</em> below to type the whole answer instead.</li>" +
      "<li>When typing, the apostrophe matters: <em>l'</em> and <em>un'</em> are followed directly by the noun, with no space (<em>l'amica</em>, <em>un'amica</em>), and the masculine <em>un</em> takes no apostrophe (<em>un amico</em>).</li>" +
    "</ul>";

  function pack(data) {
    data = data || root.ARTICOLI_DATA;
    var choice = function (legend, table, field) {
      return {
        legend: legend,
        options: [{ value: "mixed", label: "Mixed" }].concat(Object.keys(table).map(function (k) {
          return { value: k, label: table[k].label, test: function (item) { return item[field] === k; } };
        }))
      };
    };
    return {
      title: "Articoli",
      titleEn: "Articles",
      lead: "Give each Italian noun its definite or indefinite article: vespe → le vespe, delle vespe.",
      howTo: HOW_TO,
      storageKey: "articoli.progress.v1",
      homeHref: "../../index.html",
      items: buildItems(data),
      placeholder: "Type the article and the noun",
      filter: [choice("Article", KINDS, "kind"), choice("Number", NUMBERS, "number")],
      tagFor: function (item) {
        return { text: KINDS[item.kind].tag + " · " + NUMBERS[item.number].tag, cls: TAG_CLS[item.kind + "|" + item.number] };
      },
      hint: function (item) {
        return item.kind === "def"
          ? "The definite article (il, lo, l', la, i, gli, le) + the noun."
          : "The indefinite article (un, uno, un', una; plural dei, degli, delle) + the noun.";
      },
      notesFor: function (item) { return notesFor(item, data); },
      breakdownFor: breakdownFor,
      choices: {
        label: "Choose the article with buttons instead of typing",
        options: function (item) { return ARTICLES[item.kind]; },
        answerFor: function (item, article) { return join(article, item.noun); },
        default: true
      }
    };
  }

  var Articoli = {
    ARTICLES: ARTICLES,
    USE: USE,
    PLURAL_MARK: PLURAL_MARK,
    split: split,
    join: join,
    start: start,
    ruleArticle: ruleArticle,
    ruleIndefinite: ruleIndefinite,
    gender: gender,
    makeItem: makeItem,
    buildItems: buildItems,
    notesFor: notesFor,
    breakdownFor: breakdownFor,
    pack: pack
  };

  root.Articoli = Articoli;
  if (typeof module !== "undefined" && module.exports) module.exports = Articoli;

  // In the browser: start the trainer in the page's #trainer element.
  if (typeof document !== "undefined" && document.getElementById("trainer")) {
    root.Core.Trainer.start(pack(), document.getElementById("trainer"));
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
