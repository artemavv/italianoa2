// Checks of the shared core (no DOM). Run with: node tests/core.test.js
const assert = require("assert");
const { Core } = require("./load");   // the core must load without a DOM
const { Text: T, Session: S, Progress: P, Trainer, Subjects: Sub, Settings } = Core;

// ---- Text ----

// normalize: case, spaces, apostrophes, final punctuation; accents are kept.
assert.strictEqual(T.normalize("  Gliela   manda. "), "gliela manda");
assert.strictEqual(T.normalize("Te lo do?!"), "te lo do");
assert.strictEqual(T.normalize("L’ho vista"), "l'ho vista");
assert.strictEqual(T.normalize("Lo compro …"), "lo compro");
assert.strictEqual(T.normalize("dà"), "dà");
assert.notStrictEqual(T.normalize("dà"), T.normalize("da"));
assert.strictEqual(T.normalize("..."), "");

// expandOptional: words in parentheses may be left out.
assert.deepStrictEqual(T.expandOptional("la vedo (oggi)"), ["la vedo oggi", "la vedo"]);
assert.deepStrictEqual(T.expandOptional("(io) lo compro"), ["io lo compro", "lo compro"]);
assert.deepStrictEqual(T.expandOptional("(lei) gliela manda (domani)"),
  ["lei gliela manda domani", "lei gliela manda", "gliela manda domani", "gliela manda"]);
assert.deepStrictEqual(T.expandOptional("te lo do"), ["te lo do"]);
assert.deepStrictEqual(T.expandOptional("le scrive (oggi)."), ["le scrive oggi.", "le scrive."]);

// Note markup.
assert.strictEqual(T.noteHtml("**gli** + *lo* <b>"), "<strong>gli</strong> + <em>lo</em> &lt;b&gt;");
assert.strictEqual(T.notePlain("**gli** + *lo*"), "gli + lo");

// isCorrect / diffAnswer: per-letter marks against the closest accepted answer.
const fake = { accepted: ["va al cinema", "lui va al cinema"] };
assert.ok(T.isCorrect("Lui va al cinema.", fake));
assert.ok(!T.isCorrect("vado al cinema", fake));
const kinds = (typed) => T.diffAnswer(typed, fake).map((o) => o.kind);
const count = (arr, k) => arr.filter((x) => x === k).length;
const ops = T.diffAnswer("Ve al  cinma", fake);   // case and spaces are normalised
assert.strictEqual(ops.filter((o) => o.kind !== "missing").map((o) => o.ch).join(""), "ve al cinma");
assert.deepStrictEqual([count(kinds("ve al cinma"), "ok"), count(kinds("ve al cinma"), "bad"), count(kinds("ve al cinma"), "missing")], [10, 1, 1]);
assert.deepStrictEqual(kinds("va al cinema").filter((k) => k !== "ok"), []);
assert.strictEqual(count(kinds("va al cinemaa"), "bad"), 1);          // superfluous letter
assert.strictEqual(count(kinds("va"), "missing"), 10);                 // short answer
assert.strictEqual(count(kinds("lui va al cinma"), "missing"), 1);     // pronoun variant is not penalised
assert.strictEqual(count(kinds("lui va al cinma"), "bad"), 0);
assert.strictEqual(T.diffAnswer("a", { accepted: ["dà"] }).map((o) => o.kind + o.ch).join(), "missingd,bada");
assert.deepStrictEqual(T.diffAnswer("gliela manda.", { accepted: ["gliela manda"] }).filter((o) => o.kind !== "ok"), []);
// Whole words: a wrong one is all "bad"; right ones and other words are unchanged.
const whole = (typed, words) => T.diffAnswer(typed, fake, words).map((o) => (o.kind === "ok" ? o.ch : o.kind === "bad" ? "[" + o.ch + "]" : "_")).join("");
assert.strictEqual(whole("va dal cinema", ["al"]), "va [d][a][l] cinema");
assert.strictEqual(whole("va al cinma", ["al"]), "va al cin_ma");
assert.strictEqual(whole("va dal cinema", []), "va [d]al cinema");
assert.strictEqual(whole("va dal cinema", null), "va [d]al cinema");
assert.strictEqual(whole("lui va nel cinema", ["al"]), "lui va [n][e][l] cinema");
// Only the last occurrence of a word is marked as a whole.
const twice = (typed) => T.diffAnswer(typed, { accepted: ["la mamma la prepara"] }, ["la"]).map((o) => (o.kind === "bad" ? "[" + o.ch + "]" : o.ch)).join("");
assert.strictEqual(twice("le mamma le prepara"), "l[e] mamma [l][e] prepara");

assert.strictEqual(T.plural(1, "day"), "1 day");
assert.strictEqual(T.plural(3, "day"), "3 days");

// ---- Trainer.prepareItem: defaults for pack items ----

const prepared = Trainer.prepareItem({ id: "x", parts: [{ text: "Compri " }, { text: "il pane", underline: true }, { text: "?" }],
  answer: "lo compro", alternatives: ["Io lo compro."] });
assert.strictEqual(prepared.prompt, "Compri il pane?");
assert.deepStrictEqual(prepared.accepted, ["lo compro", "io lo compro"]);
assert.deepStrictEqual(Trainer.prepareItem({ id: "y", prompt: "p", answer: "a", accepted: ["A.", "a", "b"] }).accepted, ["a", "b"]);
assert.deepStrictEqual(Trainer.prepareItem({ id: "y", prompt: "p", answer: "a" }).parts, [{ text: "p" }]);
assert.deepStrictEqual(Trainer.prepareItem({ id: "y", prompt: "p", answer: "a" }).alternatives, []);

// ---- Session ----

const items = Array.from({ length: 30 }, (_, i) => ({ id: "i" + i, group: "g" + (i % 10) }));
const urgent = new Set(items.slice(0, 5).map((p) => p.id));
const picked = S.selectItems(items, 10, Math.random, (p) => urgent.has(p.id));
assert.strictEqual(picked.length, 10);
assert.strictEqual(new Set(picked.map((p) => p.id)).size, 10);
assert.ok(picked.slice(0, 5).every((p) => urgent.has(p.id)));
assert.strictEqual(S.selectItems(items.slice(0, 3), 10).length, 3);
// Distinct groups first: 10 items from 10 groups, none urgent.
assert.strictEqual(new Set(S.selectItems(items, 10).map((p) => p.group)).size, 10);
assert.strictEqual(S.clampCount(NaN), S.DEFAULT_ITEMS);
assert.strictEqual(S.clampCount(500), S.MAX_ITEMS);
assert.strictEqual(S.clampCount(0), 1);

// Repeats of a wrongly answered item.
const q = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n"].map((id) => ({ id }));
S.scheduleRepeats(q, 0);                       // "a" wrong
assert.strictEqual(q.map((x) => x.id + (x.repeat ? "*" : "")).join(""), "aba*cdea*fghijklmn");
assert.strictEqual(q.filter((x) => x.repeat).length, 2);   // two more questions
S.dropRepeats(q, 0, "a");                      // "a" learned
assert.strictEqual(q.map((x) => x.id).join(""), "abcdefghijklmn");
const q2 = [{ id: "x" }, { id: "y" }];
S.scheduleRepeats(q2, 1);                      // last item wrong: repeats go to the end
assert.strictEqual(q2.map((x) => x.id).join(""), "xyyy");
S.dropRepeats(q2, 2, "y");                     // learned on the 1st repeat: only the later one goes
assert.strictEqual(q2.map((x) => x.id).join(""), "xyy");
assert.ok(q2[2].repeat && !q2[1].repeat);

assert.strictEqual(S.percentage(0, 0), 0);
assert.strictEqual(S.percentage(2, 3), 67);

// ---- Progress ----

const NOW = 1_000_000_000_000;
const [a, b, c] = items;
const st = P.emptyState();
P.recordAnswer(st, a.id, true);
P.recordAnswer(st, a.id, false);
P.markLearned(st, a.id);
P.postpone(st, b.id, 1, NOW - 2 * P.DAY_MS); // overdue
P.postpone(st, c.id, 3, NOW);              // not due yet
const ids = (mode) => P.filter(items, st, mode, NOW).map((p) => p.id);
assert.ok(!ids("all").includes(a.id));     // learned: never offered
assert.strictEqual(ids("all").length, items.length - 1);
assert.deepStrictEqual(ids("postponed"), [b.id, c.id]);
assert.deepStrictEqual(ids("due"), [b.id]);
assert.deepStrictEqual(P.filter(items, st, "due", NOW + 3 * P.DAY_MS).map((p) => p.id), [b.id, c.id]);
P.postpone(st, a.id, 5, NOW);              // postponing un-learns
assert.ok(ids("all").includes(a.id));
P.markLearned(st, b.id);                   // learning clears the postponement
assert.strictEqual(P.get(st, b.id).due, null);
const cnt = P.counts(items, st, NOW);
assert.deepStrictEqual([cnt.learned, cnt.postponed, cnt.due, cnt.ok, cnt.fail], [1, 2, 0, 1, 1]);

// Points: one per correct answer, counted per local day.
const pts = P.emptyState();
const T0 = new Date(2026, 10, 12, 23, 59).getTime();      // 12 Nov, one minute before midnight
P.addPoint(pts, T0); P.addPoint(pts, T0);
P.addPoint(pts, T0 + 2 * 60 * 1000);                       // 13 Nov
assert.strictEqual(P.dayKey(T0), "2026-11-12");
assert.strictEqual(P.pointsToday(pts, T0), 2);
assert.strictEqual(P.pointsToday(pts, T0 + 2 * 60 * 1000), 1);
assert.strictEqual(P.pointsToday(pts, T0 + 3 * P.DAY_MS), 0);
assert.deepStrictEqual(P.sanitize(JSON.parse(JSON.stringify(pts))).points, pts.points);
assert.deepStrictEqual(P.sanitize({ items: {} }).points, {});
assert.deepStrictEqual(P.sanitize({ items: {}, points: { bad: 5, "2026-01-01": -2, "2026-01-02": "x", "2026-01-03": 4 } }).points, { "2026-01-03": 4 });

// Storage: each trainer under its own key; broken or missing storage never throws.
const KEY = "test.progress.v1";
const mem = { data: {}, getItem(k) { return k in this.data ? this.data[k] : null; }, setItem(k, v) { this.data[k] = v; } };
assert.ok(P.save(mem, KEY, st));
assert.deepStrictEqual(P.load(mem, KEY), st);
assert.deepStrictEqual(P.load(mem, "other.progress.v1"), P.emptyState());
mem.data[KEY] = "{broken";
assert.deepStrictEqual(P.load(mem, KEY), P.emptyState());
assert.deepStrictEqual(P.sanitize({ items: { x: { ok: -3, due: "soon", learned: 1 } } }).items.x,
  { ok: 0, fail: 0, learned: false, due: null });
// Start-screen choices (settings): only booleans kept; absent when never set.
assert.strictEqual(P.sanitize({ items: {} }).settings, undefined);
assert.deepStrictEqual(P.sanitize({ items: {}, settings: { waitForCheck: false, bad: "yes" } }).settings, { waitForCheck: false });
assert.ok(P.save(mem, KEY, Object.assign({}, st, { settings: { waitForCheck: true } })));
assert.deepStrictEqual(P.load(mem, KEY).settings, { waitForCheck: true });
assert.strictEqual(P.save({ setItem() { throw new Error("quota"); } }, KEY, st), false);
assert.deepStrictEqual(P.load(null, KEY), P.emptyState());

// ---- Notes by tags ----
assert.ok(T.tagMatches("combined:glie*", "combined:gliela"));
assert.ok(!T.tagMatches("combined:glie*", "combined:te lo"));
assert.ok(T.tagMatches("swap", "swap") && !T.tagMatches("swap", "swapped"));
const notes = [{ text: "A", for: ["x"] }, { text: "B", for: ["y*", "z"] }, { text: "C", for: ["w"] }];
assert.deepStrictEqual(T.notesByTags(notes, ["x", "yes"]), ["A", "B"]);
assert.deepStrictEqual(T.notesByTags(notes, ["q"]), []);
assert.deepStrictEqual(T.notesByTags(undefined, ["x"]), []);

// ---- Pack helpers: filter and tag from a table ----
const TABLE = { a: { label: "A only", tag: "tag a", cls: "blue" }, b: { label: "B only", tag: "tag b", cls: "green" } };
const ch = Trainer.choice("Kind", TABLE, "kind");
assert.strictEqual(ch.legend, "Kind");
assert.deepStrictEqual(ch.options.map((o) => [o.value, o.label]), [["mixed", "Mixed"], ["a", "A only"], ["b", "B only"]]);
assert.ok(!ch.options[0].test && ch.options[1].test({ kind: "a" }) && !ch.options[1].test({ kind: "b" }));
const tagOf = Trainer.tagFrom(TABLE, "kind");
assert.deepStrictEqual(tagOf({ kind: "b" }), { text: "tag b", cls: "green" });
assert.strictEqual(tagOf({ kind: "c" }), null);
Trainer.mount(() => { throw new Error("mount must not build the pack without a page"); });

// ---- Subjects ----
assert.deepStrictEqual(Sub.PERSONS, ["io", "tu", "lui", "noi", "voi", "loro"]);
assert.deepStrictEqual(Sub.forEntry(0).map((s) => s.en), ["I", "you", "he", "we", "y'all", "they"]);
assert.deepStrictEqual(Sub.forEntry(1).map((s) => s.en), ["I", "you", "she", "we", "y'all", "they"]);
assert.deepStrictEqual(Sub.forEntry(2)[2].en, "he");
const she = Sub.forEntry(1)[2];
assert.strictEqual(Sub.englishVerb(she, ["write", "writes"]), "writes");
assert.strictEqual(Sub.englishVerb(Sub.forEntry(0)[0], ["write", "writes"]), "write");
// An optional first person ("am"): I am, you are, he is.
const be = ["are", "is", "am"];
assert.deepStrictEqual(Sub.forEntry(0).map((s) => Sub.englishVerb(s, be)), ["am", "are", "is", "are", "are", "are"]);
assert.deepStrictEqual(Sub.withPronouns(["scrive", "va"], she), ["scrive", "lei scrive", "va", "lei va"]);
assert.ok(Sub.LIST.every((s) => Sub.PERSONS.includes(s.person) && s.pronouns.length > 0));

// ---- Site settings: on unless config.js sets them to false ----
const savedConfig = globalThis.SITE_CONFIG;
delete globalThis.SITE_CONFIG;
assert.ok(Settings.on("points"));                       // no config.js
globalThis.SITE_CONFIG = { points: false, postpone: true };
assert.ok(!Settings.on("points") && Settings.on("postpone") && Settings.on("exercise_settings"));
globalThis.SITE_CONFIG = savedConfig;

// ---- Progress: modes of the study set and the list ----
{
  const st = P.emptyState(), now = Date.now();
  P.markLearned(st, "l");
  P.postpone(st, "p", 3, now);
  P.postpone(st, "d", 1, now - 2 * P.DAY_MS);
  const ids = (mode) => P.filter(["l", "p", "d", "n"].map((id) => ({ id })), st, mode, now).map((i) => i.id).join();
  assert.strictEqual(ids("all"), "p,d,n");
  assert.strictEqual(ids("postponed"), "p,d");
  assert.strictEqual(ids("due"), "d");
  assert.strictEqual(ids("learned"), "l");
  assert.strictEqual(ids("everything"), "l,p,d,n");
}

console.log("OK: core (settings, text, session, progress, trainer helpers, subjects)");
