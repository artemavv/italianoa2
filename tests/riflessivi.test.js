// Checks of the Riflessivi trainer (reflexive verbs and verbs like piacere):
// items, accepted answers and data. Run with: node tests/riflessivi.test.js
const assert = require("assert");
const { Core, trainer, fail, done } = require("./load");
const { Text: T, Trainer } = Core;
const { pack: R, data: D } = trainer("riflessivi");
const { pack: C } = trainer("coniugazione");   // the regular endings, to check the reflexive verbs

const pack = R.pack(D);
const all = pack.items.map(Trainer.prepareItem);
const find = (id) => all.find((p) => p.id === id);
const PERSONS = R.PERSONS;

// ---- The examples of the request ----

const ioMani = find("lavarsi|le mani|io");
assert.strictEqual(ioMani.prompt, "I wash my hands");
assert.strictEqual(ioMani.answer, "mi lavo le mani");
assert.ok(T.isCorrect("mi lavo le mani", ioMani) && T.isCorrect("Io mi lavo le mani.", ioMani));
assert.ok(!T.isCorrect("lavo le mani", ioMani) && !T.isCorrect("mi lavo le mie mani", ioMani) && !T.isCorrect("ti lavo le mani", ioMani));
const ioPizza = find("piacere|la pizza|io");
assert.strictEqual(ioPizza.prompt, "I like pizza");
assert.strictEqual(ioPizza.answer, "mi piace la pizza");
assert.ok(T.isCorrect("A me piace la pizza", ioPizza));
assert.ok(!T.isCorrect("io mi piace la pizza", ioPizza) && !T.isCorrect("mi piacciono la pizza", ioPizza));
assert.strictEqual(find("servire|una penna|io").answer, "mi serve una penna");

// ---- Prompts and answers per person ----

const forms = (group) => PERSONS.map((p) => find(group + "|" + p));
assert.deepStrictEqual(forms("alzarsi|presto").map((p) => p.answer),
  ["mi alzo presto", "ti alzi presto", "si alza presto", "ci alziamo presto", "vi alzate presto", "si alzano presto"]);
assert.deepStrictEqual(forms("alzarsi|presto").map((p) => p.prompt.replace(/^(He|She) /, "X ")),
  ["I get up early", "You get up early", "X gets up early", "We get up early", "Y'all get up early", "They get up early"]);
// He -> gli, she -> le (they take turns between phrases).
for (const p of all.filter((x) => x.kind === "ind" && x.person === "lui")) {
  const she = /\b(She|she|her|Her)\b/.test(p.prompt);
  assert.strictEqual(p.pronoun, she ? "le" : "gli", p.prompt);
}
// "Our heads hurt" (enPl), the Italian keeps the singular.
assert.strictEqual(find("fare male|la testa|noi").prompt, "Our heads hurt");
assert.strictEqual(find("fare male|la testa|noi").answer, "ci fa male la testa");
assert.strictEqual(find("fare male|la testa|voi").prompt, "Y'all's heads hurt");   // no subject: "y'all's"
assert.strictEqual(find("lavarsi|le mani|voi").prompt, "Y'all wash your hands");    // with a subject: "your"
assert.ok(/^Ten euros are enough for (him|her)$/.test(find("bastare|dieci euro|lui").prompt));
assert.strictEqual(find("bastare|dieci euro|loro").answer, "gli bastano dieci euro");
// The verb is a button that reveals the infinitive, also without {V}.
assert.deepStrictEqual(find("fare male|la testa|io").parts, [{ text: "My head " }, { text: "hurts", gloss: "fare male" }]);
assert.deepStrictEqual(ioMani.parts, [{ text: "I " }, { text: "wash", gloss: "lavarsi" }, { text: " my hands" }]);

// Accepted variants: subject pronoun (reflexive only), elision, stressed
// pronoun and "piace loro" (like piacere only), itAlt, alternative forms.
const ioAlzo = find("alzarsi|presto|io");
assert.ok(T.isCorrect("m'alzo presto", ioAlzo) && T.isCorrect("io m’alzo presto", ioAlzo));
assert.ok(!T.isCorrect("m'alzo presto", find("alzarsi|presto|noi")) && !T.isCorrect("c'alziamo presto", find("alzarsi|presto|noi")));
const loroPizza = find("piacere|la pizza|loro");
assert.ok(T.isCorrect("gli piace la pizza", loroPizza) && T.isCorrect("a loro piace la pizza", loroPizza) && T.isCorrect("piace loro la pizza", loroPizza));
assert.ok(!T.isCorrect("piace loro la pizza", ioPizza));
assert.ok(T.isCorrect("mi siedo qua", find("sedersi|qui|io")) && T.isCorrect("mi seggo qui", find("sedersi|qui|io")));
assert.deepStrictEqual(find("sedersi|qui|io").alternatives, ["mi seggo qui"]);
assert.ok(T.isCorrect("mi pettino i capelli", find("pettinarsi|io")) && T.isCorrect("mi pettino", find("pettinarsi|io")));

// Breakdown, whole-word pronoun, filter, no tag.
assert.deepStrictEqual(R.breakdownFor(find("piacere|i film|lui")).map((b) => b.parts)[0].replace(/\((to him|to her)\)/, "(X)"), "gli (X) + piacciono (plural: i film)".replace("(to him)", "(X)"));
assert.deepStrictEqual(R.breakdownFor(ioMani), [{ form: "mi lavo", parts: "mi (myself) + lavo (lavarsi)" }]);
const marks = (typed, item) => T.diffAnswer(typed, item, R.wholeWordsFor(item)).map((o) => (o.kind === "bad" ? "[" + o.ch + "]" : o.kind === "missing" ? "_" : o.ch)).join("");
assert.strictEqual(marks("ti lavo le mani", ioMani), "[t][i] lavo le mani");
assert.strictEqual(all.filter(pack.filter.options.find((o) => o.value === "ind").test).length, D.phrases.filter((p) => p.kind === "ind").length * 6);
assert.strictEqual(pack.tagFor, undefined);

// ---- Data ----

const KINDS = Object.keys(R.KINDS);
for (const [v, verb] of Object.entries(D.verbs)) {
  const used = D.phrases.filter((p) => p.v === v);
  if (!used.length) fail(`verb ${v} is not used by any phrase`);
  if (/rsi$/.test(v)) {
    if (!Array.isArray(verb.forms) || verb.forms.length !== 6) { fail(`${v}: needs six forms`); continue; }
    if (used.some((p) => p.kind !== "refl")) fail(`${v}: a reflexive verb in a phrase that is not "refl"`);
    // Regular verbs follow the regular trainer's rules (endings, -isc-, spellings).
    const plain = { v: v.replace(/rsi$/, "re"), isc: !!verb.isc };
    const expected = PERSONS.map((p) => C.conjugate(plain, p));
    if (!verb.irregular && expected.join(" ") !== verb.forms.join(" ")) fail(`${v}: ${verb.forms.join(" ")} should be ${expected.join(" ")}`);
    if (verb.irregular && expected.join(" ") === verb.forms.join(" ")) fail(`${v} is marked irregular but is regular`);
  } else {
    if (!verb.sg || !verb.pl) fail(`${v}: a verb like piacere needs sg and pl`);
    if (used.some((p) => p.kind !== "ind")) fail(`${v}: used in a phrase that is not "ind"`);
  }
}
for (const p of D.phrases) {
  const where = `phrase "${p.en}"`;
  if (!KINDS.includes(p.kind)) fail(`${where}: unknown kind ${p.kind}`);
  if (!D.verbs[p.v]) fail(`${where}: unknown verb ${p.v}`);
  if (!Array.isArray(p.ev) || p.ev.length < 2) fail(`${where}: ev should be [base, third person]`);
  if (typeof p.it !== "string") fail(`${where}: it should be a string (may be empty)`);
  if (p.kind === "ind" && !["sg", "pl"].includes(p.n)) fail(`${where}: n should be "sg" or "pl"`);
  if (p.kind === "refl" && p.n) fail(`${where}: n is only for verbs like piacere`);
  // The person must show in the English, or the six prompts would be the same.
  for (const en of [p.en, p.enPl].filter(Boolean)) {
    if (!/\{[SPO]\}/.test(en)) fail(`${where}: the English shows no person ({S}, {P} or {O})`);
    if (!/\{V\}|\[[^\]]+\]/.test(en)) fail(`${where}: the English has no verb button ({V} or [..])`);
  }
}
assert.strictEqual(all.length, D.phrases.length * 6);
assert.deepStrictEqual(R.buildItems(D).map((p) => p.id), pack.items.map((p) => p.id));
assert.strictEqual(new Set(all.map((p) => p.id)).size, all.length);
const prompts = all.map((p) => p.prompt);
prompts.filter((x, i) => prompts.indexOf(x) !== i).forEach((x) => fail("duplicate prompt: " + x));
for (const k of KINDS) if (D.phrases.filter((p) => p.kind === k).length < 10) fail(`fewer than 10 phrases of kind ${k}`);
for (const n of ["sg", "pl"]) if (!D.phrases.some((p) => p.n === n)) fail(`no verb like piacere with a ${n} subject`);

// ---- Notes ----

const itemTags = new Set(all.flatMap((p) => p.tags));
for (const n of D.notes) for (const t of n.for) if (!itemTags.has(t)) fail(`note "${n.text.slice(0, 40)}…" points at "${t}", which no phrase has`);
for (const p of all) {
  const notes = pack.notesFor(p);
  const general = D.notes.find((n) => n.for.includes(p.kind)).text;
  if (!notes.includes(general)) fail(`${p.id}: lacks the note on its construction`);
  if (p.kind === "ind" && !notes.some((t) => /agrees with the thing/.test(t))) fail(`${p.id}: lacks the note on agreement`);
}
for (const n of D.notes) for (const t of n.for.filter((t) => t.startsWith("v:")))
  if (!n.text.includes(t.slice(2).split(" ")[0])) fail(`note for ${t} does not name the verb`);

done(`OK: riflessivi — ${D.phrases.length} phrases (${all.length} items), ${Object.keys(D.verbs).length} verbs, ${D.notes.length} notes`);
