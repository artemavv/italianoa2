// Checks of the Riflessivi trainer in the past (passato prossimo of reflexive
// verbs and verbs like piacere): items, agreement, accepted answers and data.
// Run with: node tests/riflessivi_passato.test.js
const assert = require("assert");
const { Core, trainer, fail, done } = require("./load");
const { Text: T, Trainer } = Core;
const { pack: R, data: D } = trainer("riflessivi_passato");

const pack = R.pack(D);
const all = pack.items.map(Trainer.prepareItem);
const find = (id) => all.find((p) => p.id === id);
const PERSONS = R.PERSONS;
const ENDING = { msg: "o", fsg: "a", mpl: "i", fpl: "e" };
const WHO = { msg: "man", fsg: "woman", mpl: "men", fpl: "women" };

// ---- Participles ----

// Every participle, written out by hand (bold: irregular).
const PARTICIPLES = {
  lavarsi: "lavato", alzarsi: "alzato", svegliarsi: "svegliato", vestirsi: "vestito", divertirsi: "divertito",
  sentirsi: "sentito", sedersi: "seduto", riposarsi: "riposato", prepararsi: "preparato", annoiarsi: "annoiato",
  arrabbiarsi: "arrabbiato", sposarsi: "sposato", fermarsi: "fermato", addormentarsi: "addormentato",
  mettersi: "messo", farsi: "fatto", pettinarsi: "pettinato", truccarsi: "truccato", iscriversi: "iscritto",
  trasferirsi: "trasferito", laurearsi: "laureato", abituarsi: "abituato", occuparsi: "occupato",
  lamentarsi: "lamentato", perdersi: "perso", rilassarsi: "rilassato", sbagliarsi: "sbagliato",
  chiedersi: "chiesto", dimenticarsi: "dimenticato", ricordarsi: "ricordato", accorgersi: "accorto",
  innamorarsi: "innamorato", vergognarsi: "vergognato",
  piacere: "piaciuto", servire: "servito", mancare: "mancato", bastare: "bastato", dispiacere: "dispiaciuto", sembrare: "sembrato"
};
for (const [v, verb] of Object.entries(D.verbs)) {
  if (!(v in PARTICIPLES)) { fail(`${v}: add its participle to the table in this test`); continue; }
  if (R.participle(v, verb) !== PARTICIPLES[v]) fail(`${v}: participle ${R.participle(v, verb)} should be ${PARTICIPLES[v]}`);
  // pp only for irregular participles: the rule would give something else.
  if (verb.pp && R.participle(v, {}) === verb.pp) fail(`${v}: pp ${verb.pp} is regular, leave it out`);
  for (const alt of verb.ppAlt || []) if (!/o$/.test(alt)) fail(`${v}: ppAlt ${alt} should end in -o`);
}
assert.strictEqual(R.participle("vestirsi", {}), "vestito");
assert.strictEqual(R.participle("sedersi", {}), "seduto");
assert.deepStrictEqual(["msg", "fsg", "mpl", "fpl"].map((gn) => R.agree("lavato", gn)), ["lavato", "lavata", "lavati", "lavate"]);

// ---- The examples ----

const ioMani = find("lavarsi|le mani|io");
assert.strictEqual(ioMani.prompt, "I (man) washed my hands");
assert.strictEqual(ioMani.answer, "mi sono lavato le mani");
assert.ok(T.isCorrect("mi sono lavato le mani", ioMani) && T.isCorrect("Io mi sono lavato le mani.", ioMani));
assert.ok(T.isCorrect("mi sono lavate le mani", ioMani), "agreement with the object is accepted");
for (const wrong of ["mi sono lavata le mani", "mi ho lavato le mani", "ho lavato le mani", "mi lavo le mani", "mi sono lavato le mie mani", "ti sei lavato le mani"])
  assert.ok(!T.isCorrect(wrong, ioMani), wrong);
const ioPizza = find("piacere|la pizza|io");
assert.strictEqual(ioPizza.prompt, "I liked the pizza");
assert.strictEqual(ioPizza.answer, "mi è piaciuta la pizza");
assert.ok(T.isCorrect("A me è piaciuta la pizza", ioPizza));
for (const wrong of ["mi è piaciuto la pizza", "mi sono piaciuta la pizza", "io mi è piaciuta la pizza", "mi ha piaciuto la pizza"])
  assert.ok(!T.isCorrect(wrong, ioPizza), wrong);
assert.strictEqual(find("piacere|i musei|io").answer, "mi sono piaciuti i musei");
assert.strictEqual(find("piacere|le canzoni|tu").answer, "ti sono piaciute le canzoni");
assert.strictEqual(find("piacere|ballare|noi").answer, "ci è piaciuto ballare");

// ---- Prompts and answers per person ----

const forms = (group) => PERSONS.map((p) => find(group + "|" + p));
assert.deepStrictEqual(forms("alzarsi|presto").map((p) => p.prompt.replace(/^(He|She) /, "X ")),
  ["I (man) got up early", "You (woman) got up early", "X got up early", "We (women) got up early", "Y'all (men) got up early", "They (women) got up early"]);
assert.deepStrictEqual(forms("alzarsi|presto").map((p) => p.answer.replace(/^si è alzat[oa]/, "si è alzatX")),
  ["mi sono alzato presto", "ti sei alzata presto", "si è alzatX presto", "ci siamo alzate presto", "vi siete alzati presto", "si sono alzate presto"]);
// Every reflexive item: who the subject is shows (brackets, or he / she) and the participle agrees with it.
for (const p of all.filter((x) => x.kind === "refl")) {
  const who = p.person === "lui" ? (/\b[Ss]he\b/.test(p.prompt) ? "fsg" : "msg") : Object.keys(WHO).find((gn) => p.prompt.includes("(" + WHO[gn] + ")"));
  if (p.person === "lui" && /\(/.test(p.prompt)) fail(`${p.id}: he / she need no brackets`);
  if (who !== p.agreement) fail(`${p.id}: the prompt "${p.prompt}" does not show ${p.agreement}`);
  if ((p.agreement.endsWith("pl")) !== ["noi", "voi", "loro"].includes(p.person)) fail(`${p.id}: number does not match the person`);
  const pp = p.answer.split(" ")[2];
  if (!pp.endsWith(ENDING[p.agreement])) fail(`${p.id}: participle ${pp} does not agree with ${p.agreement}`);
}
// Every ending comes up for every person that can take it.
for (const person of PERSONS) {
  const gns = new Set(all.filter((p) => p.kind === "refl" && p.person === person).map((p) => p.agreement));
  const expected = ["noi", "voi", "loro"].includes(person) ? ["mpl", "fpl"] : ["msg", "fsg"];
  for (const gn of expected) if (!gns.has(gn)) fail(`no reflexive ${person} item with ${gn}`);
}
// He -> gli, she -> le for verbs like piacere (they take turns between phrases).
for (const p of all.filter((x) => x.kind === "ind" && x.person === "lui")) {
  const she = /\b(She|she|her|Her)\b/.test(p.prompt);
  assert.strictEqual(p.pronoun, she ? "le" : "gli", p.prompt);
}
assert.strictEqual(find("mettersi|la giacca|noi").prompt, "We (men) put on our jackets");   // enPl, the Italian keeps the singular
assert.strictEqual(find("mettersi|la giacca|noi").answer, "ci siamo messi la giacca");
assert.ok(/^Ten euros were enough for (him|her)$/.test(find("bastare|dieci euro|lui").prompt));
assert.strictEqual(find("bastare|dieci euro|loro").answer, "gli sono bastati dieci euro");
assert.strictEqual(find("sbagliarsi|io").prompt, "I (woman) was wrong");
assert.strictEqual(find("sbagliarsi|tu").prompt, "You (man) were wrong");
// The verb is a button that reveals the infinitive, also without {V}.
assert.deepStrictEqual(ioMani.parts, [{ text: "I (man) " }, { text: "washed", gloss: "lavarsi" }, { text: " my hands" }]);
assert.deepStrictEqual(find("sembrare|strano|io").parts, [{ text: "It " }, { text: "seemed", gloss: "sembrare" }, { text: " strange to me" }]);

// Accepted variants: subject pronoun (reflexive only), other participles,
// itAlt, stressed pronoun and "è piaciuta loro" (like piacere only).
const perso = find("perdersi|in città|io");
assert.deepStrictEqual(perso.alternatives, [perso.answer.replace("pers", "perdut")]);
assert.ok(T.isCorrect(perso.answer.replace("pers", "perdut"), perso));
assert.ok(T.isCorrect("mi sono seduto qua", find("sedersi|qui|io")) || T.isCorrect("mi sono seduta qua", find("sedersi|qui|io")));
assert.ok(T.isCorrect(find("pettinarsi|io").answer + " i capelli", find("pettinarsi|io")));
const loroPizza = find("piacere|la pizza|loro");
assert.ok(["gli è piaciuta la pizza", "a loro è piaciuta la pizza", "è piaciuta loro la pizza"].every((a) => T.isCorrect(a, loroPizza)));
assert.ok(!T.isCorrect("è piaciuta loro la pizza", ioPizza));
assert.ok(!T.isCorrect("mi sono messa la giacca", find("mettersi|la giacca|tu")), "no agreement with a singular object");

// Breakdown, whole-word pronoun, filter, no tag.
assert.deepStrictEqual(R.breakdownFor(ioMani), [{ form: "mi sono lavato", parts: "mi (myself) + sono (essere) + lavato (lavarsi: masculine singular, like the subject)" }]);
assert.deepStrictEqual(R.breakdownFor(ioPizza), [{ form: "mi è piaciuta", parts: "mi (to me) + è (essere) + piaciuta (feminine singular, like la pizza)" }]);
assert.strictEqual(R.breakdownFor(find("piacere|ballare|io"))[0].parts, "mi (to me) + è (essere) + piaciuto (masculine singular, for an infinitive)");
assert.strictEqual(R.breakdownFor(find("dispiacere|io"))[0].parts, "mi (to me) + è (essere) + dispiaciuto (masculine singular)");
const marks = (typed, item) => T.diffAnswer(typed, item, R.wholeWordsFor(item)).map((o) => (o.kind === "bad" ? "[" + o.ch + "]" : o.kind === "missing" ? "_" : o.ch)).join("");
assert.strictEqual(marks("ti sono lavato le mani", ioMani), "[t][i] sono lavato le mani");
assert.strictEqual(marks("mi sono lavata le mani", ioMani), "mi sono lavat[a] le mani");
assert.strictEqual(all.filter(pack.filter.options.find((o) => o.value === "ind").test).length, D.phrases.filter((p) => p.kind === "ind").length * 6);
assert.strictEqual(pack.tagFor, undefined);

// ---- Data ----

const KINDS = Object.keys(R.KINDS);
for (const [v] of Object.entries(D.verbs)) {
  const used = D.phrases.filter((p) => p.v === v);
  if (!used.length) fail(`verb ${v} is not used by any phrase`);
  const kind = /rsi$/.test(v) ? "refl" : "ind";
  if (used.some((p) => p.kind !== kind)) fail(`${v}: used in a phrase that is not "${kind}"`);
}
for (const p of D.phrases) {
  const where = `phrase "${p.en}"`;
  if (!KINDS.includes(p.kind)) fail(`${where}: unknown kind ${p.kind}`);
  if (!D.verbs[p.v]) fail(`${where}: unknown verb ${p.v}`);
  if (!(typeof p.ev === "string" || (Array.isArray(p.ev) && p.ev.length === 3))) fail(`${where}: ev should be one form or [you / we / they, he / she, I]`);
  if (typeof p.it !== "string") fail(`${where}: it should be a string (may be empty)`);
  if (p.kind === "ind" && (!["m", "f"].includes(p.g) || !["sg", "pl"].includes(p.n))) fail(`${where}: g should be "m" / "f" and n "sg" / "pl"`);
  if (p.kind === "refl" && (p.g || p.n)) fail(`${where}: g and n are only for verbs like piacere`);
  if (p.agreesWith && p.kind !== "ind") fail(`${where}: agreesWith is only for verbs like piacere`);
  if (p.obj && (p.kind !== "refl" || !["mpl", "fpl"].includes(p.obj))) fail(`${where}: obj is only for a plural object of a reflexive verb`);
  for (const en of [p.en, p.enPl].filter(Boolean)) {
    // The person must show in the English, or the six prompts would be the same;
    // a reflexive verb needs {S}, which carries who the subject is.
    if (!/\{[SPO]\}/.test(en)) fail(`${where}: the English shows no person ({S}, {P} or {O})`);
    if (p.kind === "refl" && !en.includes("{S}")) fail(`${where}: a reflexive phrase needs {S} (it shows who the participle agrees with)`);
    if (!/\{V\}|\[[^\]]+\]/.test(en)) fail(`${where}: the English has no verb button ({V} or [..])`);
  }
}
assert.strictEqual(all.length, D.phrases.length * 6);
assert.deepStrictEqual(R.buildItems(D).map((p) => p.id), pack.items.map((p) => p.id));
assert.strictEqual(new Set(all.map((p) => p.id)).size, all.length);
const prompts = all.map((p) => p.prompt);
prompts.filter((x, i) => prompts.indexOf(x) !== i).forEach((x) => fail("duplicate prompt: " + x));
for (const k of KINDS) if (D.phrases.filter((p) => p.kind === k).length < 10) fail(`fewer than 10 phrases of kind ${k}`);
for (const gn of ["msg", "fsg", "mpl", "fpl"]) if (!D.phrases.some((p) => p.kind === "ind" && p.g + p.n === gn)) fail(`no verb like piacere with a ${gn} thing`);

// ---- Notes ----

const itemTags = new Set(all.flatMap((p) => p.tags));
for (const n of D.notes) for (const t of n.for) if (!itemTags.has(t)) fail(`note "${n.text.slice(0, 40)}…" points at "${t}", which no phrase has`);
for (const p of all) {
  const notes = pack.notesFor(p);
  const construction = D.notes.find((n) => n.for.includes(p.kind)).text;
  if (!notes.includes(construction)) fail(`${p.id}: lacks the note on its construction`);
  const agreement = p.kind === "refl" ? /agrees with the subject/ : /agrees with the thing/;
  if (!notes.some((t) => agreement.test(t))) fail(`${p.id}: lacks the note on agreement`);
}
for (const n of D.notes) for (const t of n.for.filter((t) => t.startsWith("v:")))
  if (!n.text.includes(t.slice(2))) fail(`note for ${t} does not name the verb`);
// Every irregular participle has a note that gives it.
for (const [v, verb] of Object.entries(D.verbs).filter(([, verb]) => verb.pp))
  if (!D.notes.some((n) => n.for.includes("v:" + v) && n.text.includes(verb.pp))) fail(`${v}: no note gives its participle ${verb.pp}`);

done(`OK: riflessivi_passato — ${D.phrases.length} phrases (${all.length} items), ${Object.keys(D.verbs).length} verbs, ${D.notes.length} notes`);
