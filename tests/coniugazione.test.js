// Checks of the Coniugazione trainer: conjugation, items and data. Run with: node tests/coniugazione.test.js
const assert = require("assert");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const T = require(path.join(ROOT, "core", "text.js"));
const S = require(path.join(ROOT, "core", "session.js"));
require(path.join(ROOT, "core", "progress.js"));
const Trainer = require(path.join(ROOT, "core", "trainer.js"));
require(path.join(ROOT, "trainers", "coniugazione", "data.js"));
const C = require(path.join(ROOT, "trainers", "coniugazione", "pack.js"));
const D = globalThis.CONIUGAZIONE_DATA;
const problems = [];
const fail = (msg) => problems.push(msg);

const pack = C.pack(D);
const all = pack.items.map(Trainer.prepareItem);
const find = (verb, person) => all.find((p) => p.verb === verb && p.person === person);
const verb = (v) => D.verbs.find((x) => x.v === v);
const forms = (v) => C.PERSONS.map((p) => C.conjugate(verb(v), p)).join(" ");

// ---- Conjugation: one verb of every pattern, written out by hand ----

const EXPECTED = {
  parlare:    "parlo parli parla parliamo parlate parlano",
  abitare:    "abito abiti abita abitiamo abitate abitano",
  studiare:   "studio studi studia studiamo studiate studiano",
  mangiare:   "mangio mangi mangia mangiamo mangiate mangiano",
  cominciare: "comincio cominci comincia cominciamo cominciate cominciano",
  cercare:    "cerco cerchi cerca cerchiamo cercate cercano",
  giocare:    "gioco giochi gioca giochiamo giocate giocano",
  pagare:     "pago paghi paga paghiamo pagate pagano",
  scrivere:   "scrivo scrivi scrive scriviamo scrivete scrivono",
  leggere:    "leggo leggi legge leggiamo leggete leggono",
  mettere:    "metto metti mette mettiamo mettete mettono",
  dormire:    "dormo dormi dorme dormiamo dormite dormono",
  aprire:     "apro apri apre apriamo aprite aprono",
  finire:     "finisco finisci finisce finiamo finite finiscono",
  capire:     "capisco capisci capisce capiamo capite capiscono",
  preferire:  "preferisco preferisci preferisce preferiamo preferite preferiscono"
};
for (const [v, expected] of Object.entries(EXPECTED)) assert.strictEqual(forms(v), expected, v);

assert.throws(() => C.conjugation({ v: "porre" }), /not a regular infinitive/);
assert.throws(() => C.conjugation({ v: "vedere", isc: true }), /-isc-/);
assert.throws(() => C.analyze(verb("parlare"), "lei"), /unknown person/);

// ---- Verbs ----

// About 30 basic verbs, from every group.
if (D.verbs.length < 25 || D.verbs.length > 40) fail(`expected about 30 verbs, found ${D.verbs.length}`);
for (const g of ["are", "ere", "ire"])
  if (!D.verbs.some((v) => C.conjugation(v) === g && !v.isc)) fail(`no verb in -${g}`);
if (!D.verbs.some((v) => v.isc)) fail("no -isc- verb");
if (new Set(D.verbs.map((v) => v.v)).size !== D.verbs.length) fail("a verb is listed twice");
for (const v of D.verbs) {
  try { C.conjugation(v); } catch (e) { fail(e.message); continue; }
  if (!Array.isArray(v.en) || v.en.length !== 2 || !v.en[0] || !v.en[1]) fail(`verb ${v.v} lacks English forms`);
  // Every form keeps the stem and never doubles the i.
  for (const p of C.PERSONS) {
    const f = C.conjugate(v, p);
    if (!f.startsWith(v.v.slice(0, -3))) fail(`${v.v} ${p}: "${f}" lost the stem`);
    if (/ii/.test(f)) fail(`${v.v} ${p}: "${f}" doubles the i`);
    if (/[cg]i/.test(f.slice(v.v.length - 4)) && C.spelling(v) === "hard") fail(`${v.v} ${p}: "${f}" lacks the h`);
  }
}
const english = D.verbs.map((v) => v.en[0]);
english.filter((x, i) => english.indexOf(x) !== i).forEach((x) => fail(`two verbs translate as "${x}"`));

// ---- The static list ----

assert.strictEqual(all.length, D.verbs.length * C.PERSONS.length);
assert.deepStrictEqual(C.buildItems(D).map((p) => p.id), pack.items.map((p) => p.id));
assert.strictEqual(new Set(all.map((p) => p.id)).size, all.length);
const prompts = all.map((p) => p.prompt);   // the browser test and the list tell phrases apart by prompt
prompts.filter((x, i) => prompts.indexOf(x) !== i).forEach((x) => fail("duplicate prompt: " + x));

// The example of the request: "you write" -> scrivi.
const tuScrivi = find("scrivere", "tu");
assert.strictEqual(tuScrivi.id, "scrivere|tu");
assert.strictEqual(tuScrivi.group, "scrivere");
assert.strictEqual(tuScrivi.prompt, "You write");
assert.deepStrictEqual(tuScrivi.parts, [{ text: "You " }, { text: "write", gloss: "scrivere" }]);
assert.strictEqual(tuScrivi.answer, "scrivi");
assert.ok(T.isCorrect("scrivi", tuScrivi) && T.isCorrect("Tu scrivi.", tuScrivi));
assert.ok(!T.isCorrect("scrive", tuScrivi) && !T.isCorrect("io scrivi", tuScrivi));
assert.strictEqual(find("scrivere", "voi").prompt, "Y'all write");
assert.strictEqual(find("cercare", "noi").prompt, "We look for");
assert.ok(/^(He|She) writes$/.test(find("scrivere", "lui").prompt));
// He / she take turns; the subject pronoun accepted is the one shown.
const he = all.filter((p) => p.person === "lui" && p.prompt.startsWith("He ")).length;
assert.ok(he > 0 && he < D.verbs.length, "he and she both appear");
const third = find("scrivere", "lui");
const pronoun = third.prompt.startsWith("He") ? "lui" : "lei";
assert.ok(T.isCorrect(pronoun + " scrive", third));
assert.ok(!T.isCorrect((pronoun === "lui" ? "lei" : "lui") + " scrive", third));
assert.ok(T.diffAnswer("scrivo", tuScrivi).filter((o) => o.kind !== "ok").length === 1);

// The verb-group filter (-isc- verbs count as -ire), tags and hint.
assert.deepStrictEqual(pack.filter.options.map((o) => o.value), ["mixed", "are", "ere", "ire"]);
const opt = (v) => pack.filter.options.find((o) => o.value === v);
assert.strictEqual(opt("mixed").test, undefined);
const count = (g) => D.verbs.filter((v) => C.conjugation(v) === g).length * C.PERSONS.length;
for (const g of ["are", "ere", "ire"]) assert.strictEqual(all.filter(opt(g).test).length, count(g), g);
assert.ok(opt("ire").test(find("finire", "io")));
assert.deepStrictEqual(pack.tagFor(tuScrivi), { text: "verbo in -ere", cls: "orange" });
assert.deepStrictEqual(pack.tagFor(find("finire", "io")), { text: "verbo in -ire", cls: "green" });
assert.deepStrictEqual(pack.tagFor(find("parlare", "io")), { text: "verbo in -are", cls: "blue" });
assert.ok(/present tense/.test(pack.hint(tuScrivi)));
assert.strictEqual(pack.storageKey, "coniugazione.progress.v1");
assert.strictEqual(pack.waitForCheck, true);   // "only after Enter or Check", ticked by default

// Selecting spreads the persons of one verb apart.
const picked = S.selectItems(all, 10, Math.random);
assert.strictEqual(new Set(picked.map((p) => p.group)).size, 10);

// ---- Breakdown: stem + ending ----

const bd = (v, p) => pack.breakdownFor(find(v, p)).map((x) => x.form + " = " + x.parts).join();
assert.strictEqual(bd("scrivere", "tu"), "scrivi = scriv- + -i");
assert.strictEqual(bd("cercare", "noi"), "cerchiamo = cerc- + h + -iamo");
assert.strictEqual(bd("cercare", "io"), "cerco = cerc- + -o");
assert.strictEqual(bd("finire", "loro"), "finiscono = fin- + -isc- + -ono");
assert.strictEqual(bd("finire", "noi"), "finiamo = fin- + -iamo");
assert.strictEqual(bd("studiare", "tu"), "studi = studi- + -i (the i is written once)");
for (const p of all) {
  const b = pack.breakdownFor(p);
  if (b.length !== 1 || b[0].form !== p.answer) fail(`breakdown of ${p.id} does not match its answer`);
}

// ---- Notes ----

const tags = new Set(all.flatMap((p) => p.tags));
for (const n of D.notes) {
  if (!n.text || !n.for || !n.for.length) fail("note without text or targets: " + n.text);
  for (const t of n.for || []) if (!tags.has(t)) fail(`note targets unknown tag "${t}": ${n.text}`);
  const plain = n.text.replace(/\*\*/g, "");
  if ((n.text.split("**").length - 1) % 2 || (plain.split("*").length - 1) % 2) fail("unbalanced markup in note: " + n.text);
}
// Every phrase gets the note on its own group's endings, and spelling changes are explained.
const notesOf = (v, p) => pack.notesFor(find(v, p));
for (const p of all) {
  const ns = pack.notesFor(p).join(" ");
  const group = p.tags[0];
  const expect = { are: "**-are**", ere: "**-ere**", ire: "**-ire** (third", isc: "**-isc-**" }[group];
  if (!ns.includes(expect)) fail(`${p.id}: no note on the ${group} endings`);
  if (p.tags.includes("hard") && !ns.includes("**h**")) fail(`${p.id}: no note on the h of -care / -gare`);
  if (p.tags.includes("iare") && !ns.includes("**-iare**")) fail(`${p.id}: no note on -iare`);
}
assert.strictEqual(notesOf("scrivere", "tu").length, 1);
assert.strictEqual(notesOf("cercare", "tu").length, 3);       // -are, h, cercare
assert.ok(notesOf("parlare", "noi").some((t) => t.includes("**-iamo**")));
assert.ok(notesOf("parlare", "loro").some((t) => t.includes("stressed")));
assert.ok(notesOf("leggere", "io").some((t) => t.includes("*Leggere*")));
assert.ok(!notesOf("finire", "io").some((t) => t.includes("(third conjugation)")));   // the -isc- note covers it

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`OK: coniugazione — ${D.verbs.length} verbs (${all.length} items), ${D.notes.length} notes`);
