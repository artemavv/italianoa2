// Checks of the "Dare del Lei" trainer (formal address): items, accepted
// answers, marking and data. Run with: node tests/lei.test.js
const assert = require("assert");
const { Core, trainer, fail, done } = require("./load");
const { Text: T, Trainer } = Core;
const { pack: L, data: D } = trainer("lei");

const pack = L.pack(D);
const all = pack.items.map(Trainer.prepareItem);
const find = (id) => all.find((p) => p.id === id);
const marks = (typed, item) => T.diffAnswer(typed, item, L.wholeWordsFor(item)).map((o) => (o.kind === "bad" ? "[" + o.ch + "]" : o.kind === "missing" ? "_" : o.ch)).join("");

// ---- Items ----

const live = find("Where do you live?");
assert.strictEqual(live.answer, "Dove abita?");
assert.deepStrictEqual(live.parts, [{ text: "Where do you " }, { text: "live", gloss: "abitare" }, { text: "?" }]);
for (const ok of ["Dove abita?", "dove abita", "Lei dove abita?", "Dove abita Lei?", "Dove vive?"]) assert.ok(T.isCorrect(ok, live), ok);
for (const wrong of ["Dove abiti?", "Tu dove abiti?", "Dove abitate?"]) assert.ok(!T.isCorrect(wrong, live), wrong);
// "Lei" only for verbs and reflexive verbs; commas never count; capitals never count.
assert.ok(T.isCorrect("Lei come si chiama?", find("What is your name?")));
assert.ok(!T.isCorrect("Lei le scrivo", find("I'll write to you.")));
assert.ok(T.isCorrect("le scrivo", find("I'll write to you.")) && T.isCorrect("LE SCRIVO.", find("I'll write to you.")));
assert.ok(T.isCorrect("Si accomodi prego", find("Please, sit down.")) && T.isCorrect("Prego si accomodi", find("Please, sit down.")));
assert.ok(T.isCorrect("Posso aiutarla?", find("Can I help you?")) && T.isCorrect("L'aspetto", find("I'm waiting for you.")));
assert.ok(!T.isCorrect("Ti ringrazio", find("I thank you.")) && !T.isCorrect("Scusa!", find("Excuse me!")) && !T.isCorrect("Qual è il tuo indirizzo?", find("What is your address?")));
assert.ok(T.isCorrect("È italiana?", find("Are you Italian?")) && T.isCorrect("Arrivederci", find("Goodbye!")));

// The formal word is marked as a whole; the rest letter by letter.
assert.strictEqual(marks("ti scrivo", find("I'll write to you.")), "[t][i] scrivo");
assert.strictEqual(marks("la scrivo", find("I'll write to you.")), "[l][a] scrivo");
assert.strictEqual(marks("Qual è il tuo indirizzo?", find("What is your address?")), "qual è il [t][u][o] indirizzo");
assert.strictEqual(marks("Scusa!", find("Excuse me!")), "[s][c][u][s][a]");

// Breakdown, filter, no tag, no translation.
assert.deepStrictEqual(L.breakdownFor(live), [{ form: "abita", parts: "abitare: third person singular, the form for Lei" }]);
assert.deepStrictEqual(L.breakdownFor(find("Excuse me!")), [{ form: "Scusi", parts: "scusare: formal imperative (for Lei)" }]);
assert.deepStrictEqual(L.breakdownFor(find("I'll write to you.")), [{ form: "Le", parts: L.WORDS.le }]);
for (const cat of Object.keys(L.CATEGORIES))
  assert.strictEqual(all.filter(pack.filter.options.find((o) => o.value === cat).test).length, D.entries.filter((e) => e.cat === cat).length);
assert.strictEqual(pack.tagFor, undefined);
assert.ok(all.every((p) => !p.translation));

// ---- Data ----

const INFORMAL = /\b(tu|ti|te|tuo|tua|tuoi|tue|sei|hai|stai|vai|fai|puoi|vuoi|sai|vieni|scusa|senti|dimmi|ciao)\b/i;
const word = (w) => new RegExp("(^|[^a-zàèéìòù])" + w.toLowerCase() + "($|[^a-zàèéìòù])");
for (const e of D.entries) {
  const where = `"${e.en}"`;
  if (!L.CATEGORIES[e.cat]) fail(`${where}: unknown cat ${e.cat}`);
  if (!e.a || !e.k) fail(`${where}: needs a and k`);
  if (!word(e.k).test(e.a.toLowerCase())) fail(`${where}: k "${e.k}" is not a word of the answer "${e.a}"`);
  for (const a of [e.a].concat(e.alt || [])) {
    if (INFORMAL.test(a)) fail(`${where}: "${a}" has an informal form`);
    if (!/[.?!]$/.test(a)) fail(`${where}: "${a}" should be a sentence ending in . ? or !`);
    if (a.charAt(0) !== a.charAt(0).toUpperCase()) fail(`${where}: "${a}" should start with a capital`);
  }
  // English: well-formed glosses, and a "you" unless it is an imperative.
  if (/[\[\]|]/.test(e.en.replace(/\[[^\]|]+\|[^\]]+\]/g, ""))) fail(`${where}: broken [word|italiano]`);
  if (e.cat !== "imp" && !/\byou(r)?\b/i.test(e.en)) fail(`${where}: the English has no "you" / "your"`);
  if (e.k.toLowerCase() !== "arrivederla" && !e.inf && e.cat !== "poss") fail(`${where}: needs inf`);
  if (["refl", "pron", "poss"].includes(e.cat) && !L.WORDS[e.k.toLowerCase()]) fail(`${where}: no meaning for "${e.k}" in WORDS`);
  // The verb form follows the rules unless tagged irregular.
  if (e.cat === "verb" && !(e.tags || []).includes("irr")) {
    const stem = e.inf.slice(0, -3), end = e.inf.slice(-3);
    const expected = (e.tags || []).includes("isc") ? stem + "isce" : stem + (end === "are" ? "a" : "e");
    if (e.k !== expected) fail(`${where}: ${e.k} should be ${expected} (or tag it "irr")`);
  }
  if (e.cat === "imp" && e.inf && !(e.tags || []).includes("imp-irr")) {
    const ending = /arsi$|are$/.test(e.inf) ? "i" : "a";
    if (!e.k.toLowerCase().endsWith(ending)) fail(`${where}: the formal imperative of ${e.inf} ends in -${ending} (or tag it "imp-irr")`);
  }
}
assert.strictEqual(new Set(all.map((p) => p.id)).size, all.length);
const prompts = all.map((p) => p.prompt);
prompts.filter((x, i) => prompts.indexOf(x) !== i).forEach((x) => fail("duplicate prompt: " + x));
for (const cat of Object.keys(L.CATEGORIES)) if (D.entries.filter((e) => e.cat === cat).length < 6) fail(`fewer than 6 entries of ${cat}`);
for (const k of ["La", "Le", "Suo", "Sua", "Suoi", "Sue", "si"]) if (!D.entries.some((e) => e.k === k)) fail(`no entry practises ${k}`);

// ---- Notes ----

const itemTags = new Set(all.flatMap((p) => p.tags));
for (const n of D.notes) for (const t of n.for) if (!itemTags.has(t)) fail(`note "${n.text.slice(0, 40)}…" points at "${t}", which no entry has`);
const noteOn = (re) => D.notes.find((n) => re.test(n.text)).text;
const GENERAL = {
  verb: noteOn(/third person singular\*\*, for a man or a woman/), refl: noteOn(/reflexive pronoun for \*Lei\*/),
  poss: noteOn(/formal 'your'/), imp: noteOn(/formal imperative \(for \*Lei\*\)/)
};
for (const p of all) {
  const notes = pack.notesFor(p);
  if (!notes.length) fail(`${p.id}: no note`);
  if (GENERAL[p.category] && !notes.includes(GENERAL[p.category])) fail(`${p.id}: lacks the general note on ${p.category}`);
  if (p.category === "pron" && !notes.some((t) => /\*\*(La|Le)\*\*|glielo/.test(t))) fail(`${p.id}: lacks the note on its pronoun`);
}

done(`OK: lei — ${D.entries.length} entries (${Object.keys(L.CATEGORIES).map((c) => c + " " + D.entries.filter((e) => e.cat === c).length).join(", ")}), ${D.notes.length} notes`);
