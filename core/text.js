// Text helpers shared by all trainers (no DOM): answer normalisation,
// optional-word expansion, letter-by-letter comparison, notes (markup and
// choosing them by tags).
(function (root) {
  "use strict";

  function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  // Lowercase, trim, collapse whitespace, unify apostrophes and drop final
  // punctuation (so "Gliela manda." = "gliela manda").
  // Accents are kept: they are part of the spelling.
  function normalize(s) {
    return String(s)
      .replace(/[‘’ʼ`´]/g, "'")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\s*[.!?…]+$/, "")
      .trim()
      .toLowerCase();
  }

  function shuffle(arr, rnd) {
    rnd = rnd || Math.random;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Note texts use **bold** and *italic*; everything else is plain text.
  function noteHtml(text) {
    return escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>");
  }

  // The same markup removed, for plain-text exports.
  function notePlain(text) {
    return String(text).replace(/\*\*/g, "").replace(/\*/g, "");
  }

  // Optional words in an answer are written in parentheses:
  //   "la vedo (oggi)"  ->  ["la vedo oggi", "la vedo"]
  // Every combination of present / absent groups is returned, the full text
  // first. Parentheses do not nest.
  function expandOptional(text) {
    var pieces = String(text).split(/(\([^()]*\))/);
    var results = [""];
    pieces.forEach(function (piece) {
      var m = /^\(([^()]*)\)$/.exec(piece);
      var next = [];
      results.forEach(function (r) {
        if (m) { next.push(r + m[1]); next.push(r); } else next.push(r + piece);
      });
      results = next;
    });
    var seen = {}, out = [];
    results.forEach(function (r) {
      r = r.replace(/\s+/g, " ").replace(/\s+([.!?,])/g, "$1").trim();
      if (r && !seen[r]) { seen[r] = true; out.push(r); }
    });
    return out;
  }

  // The answer as shown to the user: optional words keep their parentheses.
  function displayAnswer(text) {
    return String(text).replace(/\s+/g, " ").trim();
  }

  // Character-level edit alignment of `typed` against `target`.
  // Returns { cost, ops } where ops is a list of
  //   { kind: "ok",      ch }  typed letter that is right
  //   { kind: "bad",     ch }  typed letter that is wrong or superfluous
  //   { kind: "missing", ch }  letter that should be there but was not typed
  // `at` is the index in `target` of the letter an op stands for (none for
  // superfluous letters).
  function align(typed, target) {
    var n = typed.length, m = target.length, i, j;
    var d = [];
    for (i = 0; i <= n; i++) {
      d.push([]);
      for (j = 0; j <= m; j++) {
        if (i === 0) d[i][j] = j;
        else if (j === 0) d[i][j] = i;
        else d[i][j] = Math.min(
          d[i - 1][j - 1] + (typed[i - 1] === target[j - 1] ? 0 : 1),
          d[i - 1][j] + 1,
          d[i][j - 1] + 1
        );
      }
    }
    var ops = [];
    i = n; j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && typed[i - 1] === target[j - 1] && d[i][j] === d[i - 1][j - 1]) {
        ops.push({ kind: "ok", ch: typed[i - 1], at: j - 1 }); i--; j--;
      } else if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + 1) {
        ops.push({ kind: "bad", ch: typed[i - 1], at: j - 1 }); i--; j--;
      } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
        ops.push({ kind: "bad", ch: typed[i - 1] }); i--;
      } else {
        ops.push({ kind: "missing", ch: target[j - 1], at: j - 1 }); j--;
      }
    }
    return { cost: d[n][m], ops: ops.reverse() };
  }

  // item.accepted: the normalised accepted answers.
  function isCorrect(input, item) {
    return item.accepted.indexOf(normalize(input)) !== -1;
  }

  // Compare what the user typed with the closest accepted answer (so that
  // optional words or an optional subject pronoun are not counted against
  // the user). `wholeWords` (optional): words of the answer marked as a
  // whole: when what was typed in place of one is wrong, all of it is "bad"
  // (a wrong preposition is red, not just its wrong letters). Only the last
  // occurrence of each word counts: "la mamma la prepara" (the pronoun is
  // the second "la"), "dai dai Marco"... (the preposition after the verb).
  function diffAnswer(input, item, wholeWords) {
    var typed = normalize(input), best = null;
    item.accepted.forEach(function (target) {
      var a = align(typed, target);
      if (best === null || a.cost < best.cost) best = { cost: a.cost, ops: a.ops, target: target };
    });
    if (wholeWords && wholeWords.length) markWholeWords(best.ops, best.target, wholeWords);
    return best.ops;
  }

  // The spans [start, end) of the last occurrence in `target` of each of
  // `words` (none for a word that is not there).
  function wordSpans(target, words) {
    var last = {}, re = /[a-zàáèéìíòóùú]+'?/g, m;
    while ((m = re.exec(target)) !== null) {
      if (words.indexOf(m[0]) !== -1) last[m[0]] = [m.index, m.index + m[0].length];
    }
    return Object.keys(last).map(function (w) { return last[w]; });
  }

  function markWholeWords(ops, target, words) {
    var norm = words.map(normalize);
    wordSpans(target, norm).forEach(function (span) {
      var first = -1, last = -1, k;
      ops.forEach(function (op, n) {
        if (op.at !== undefined && op.at >= span[0] && op.at < span[1]) {
          if (first === -1) first = n;
          last = n;
        }
      });
      if (first === -1) return;
      // Superfluous letters stuck to the word belong to it ("dal" for "al").
      var extra = function (op) { return op.at === undefined && op.ch !== " "; };
      while (first > 0 && extra(ops[first - 1])) first--;
      while (last < ops.length - 1 && extra(ops[last + 1])) last++;
      var group = ops.slice(first, last + 1);
      if (group.every(function (op) { return op.kind === "ok"; })) return;
      for (k = first; k <= last; k++) if (ops[k].kind === "ok") ops[k].kind = "bad";
    });
  }

  // A note tag pattern: exact, or a prefix when it ends in "*"
  // ("combined:glie*" matches "combined:gliela").
  function tagMatches(pattern, tag) {
    return pattern.charAt(pattern.length - 1) === "*"
      ? tag.indexOf(pattern.slice(0, -1)) === 0
      : tag === pattern;
  }

  // Texts of the notes ({ text, for: [tag patterns] }) that apply to an item
  // with these tags: a note applies when one of its patterns matches a tag.
  function notesByTags(notes, tags) {
    return (notes || []).filter(function (n) {
      return n.for.some(function (pattern) {
        return tags.some(function (t) { return tagMatches(pattern, t); });
      });
    }).map(function (n) { return n.text; });
  }

  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

  var Text = {
    capitalize: capitalize,
    normalize: normalize,
    shuffle: shuffle,
    escapeRegExp: escapeRegExp,
    escapeHtml: escapeHtml,
    noteHtml: noteHtml,
    notePlain: notePlain,
    expandOptional: expandOptional,
    displayAnswer: displayAnswer,
    align: align,
    isCorrect: isCorrect,
    diffAnswer: diffAnswer,
    tagMatches: tagMatches,
    notesByTags: notesByTags,
    plural: plural
  };

  root.Core = root.Core || {};
  root.Core.Text = Text;
  if (typeof module !== "undefined" && module.exports) module.exports = Text;
})(typeof globalThis !== "undefined" ? globalThis : window);
