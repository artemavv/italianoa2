// Checks of the Coniugazione trainer for irregular verbs: forms, compounds,
// items and data. Run with: node tests/irregolari.test.js
const assert = require("assert");
const { Core, trainer, fail, done } = require("./load");
const { Text: T, Trainer } = Core;
const { pack: I, data: D } = trainer("irregolari");

const pack = I.pack(D);
const all = pack.items.map(Trainer.prepareItem);
const verbs = I.resolve(D);
const find = (verb, person) => all.find((p) => p.verb === verb && p.person === person);
const forms = (v) => I.formsOf(v).join(" ");

// ---- Compounds: built from their base verb, checked against forms written by hand ----

const COMPOUNDS = {
  ottenere:    "ottengo ottieni ottiene otteniamo ottenete ottengono",
  appartenere: "appartengo appartieni appartiene apparteniamo appartenete appartengono",
  divenire:    "divengo divieni diviene diveniamo divenite divengono",
  svenire:     "svengo svieni sviene sveniamo svenite svengono",
  risalire:    "risalgo risali risale risaliamo risalite risalgono",
  raccogliere: "raccolgo raccogli raccoglie raccogliamo raccogliete raccolgono",
  contraddire: "contraddico contraddici contraddice contraddiciamo contraddite contraddicono",
  produrre:    "produco produci produce produciamo producete producono",
  proporre:    "propongo proponi propone proponiamo proponete propongono",
  attrarre:    "attraggo attrai attrae attraiamo attraete attraggono",
  riuscire:    "riesco riesci riesce riusciamo riuscite riescono",
  possedere:   "possiedo possiedi possiede possediamo possedete possiedono",
  dispiacere:  "dispiaccio dispiaci dispiace dispiacciamo dispiacete dispiacciono",
  scomparire:  "scompaio scompari scompare scompariamo scomparite scompaiono"
};
for (const [v, expected] of Object.entries(COMPOUNDS)) assert.strictEqual(forms(v), expected, v);
// Their alternative forms follow too.
assert.deepStrictEqual(verbs.find((v) => v.v === "possedere").alt, { io: ["posseggo"], loro: ["posseggono"] });
assert.deepStrictEqual(verbs.find((v) => v.v === "scomparire").alt.io, ["scomparisco"]);
// Family and tags come from the base verb.
assert.strictEqual(verbs.find((v) => v.v === "proporre").family, "contracted");
assert.deepStrictEqual(verbs.find((v) => v.v === "accogliere").tags, ["gliere"]);
// A broken compound is reported.
assert.throws(() => I.resolve({ verbs: [{ v: "ottenere", like: "tenerx" }] }), /unknown base verb/);
assert.throws(() => I.resolve({ verbs: [{ v: "apparire", forms: ["xppaio", "", "", "", "", ""] }, { v: "scomparire", like: "apparire" }] }), /does not start with ap/);

// ---- Verbs ----

const FAMILIES = Object.keys(I.FAMILIES);
if (D.verbs.length < 60) fail(`expected the irregular verbs (about 70), found ${D.verbs.length}`);
if (new Set(D.verbs.map((v) => v.v)).size !== D.verbs.length) fail("a verb is listed twice");
for (const f of FAMILIES) if (!verbs.some((v) => v.family === f)) fail(`no verb in the family ${f}`);
const PERSONS = I.PERSONS;
for (const v of verbs) {
  const at = (p) => v.forms[PERSONS.indexOf(p)];
  if (!FAMILIES.includes(v.family)) fail(`${v.v}: unknown family "${v.family}"`);
  if (!/(are|ere|ire|rre)$/.test(v.v)) fail(`${v.v}: not an infinitive`);
  if (!Array.isArray(v.en) || v.en.length < 2 || v.en.length > 3 || v.en.some((e) => !e)) fail(`${v.v}: English should be [base, third person] or [base, third, first]`);
  if (v.en.length === 3 && !v.inf) fail(`${v.v}: an English verb with its own first person needs "inf" (the English infinitive)`);
  if (!Array.isArray(v.forms) || v.forms.length !== 6 || v.forms.some((f) => !/^[a-zàèéìòù]+$/.test(f))) { fail(`${v.v}: needs six forms`); continue; }
  // The endings every Italian verb shares, even the irregular ones.
  if (!/o$/.test(at("io"))) fail(`${v.v}: io "${at("io")}" should end in -o`);
  if (!/i$/.test(at("tu"))) fail(`${v.v}: tu "${at("tu")}" should end in -i`);
  if (!/iamo$/.test(at("noi"))) fail(`${v.v}: noi "${at("noi")}" should end in -iamo`);
  if (!/te$/.test(at("voi"))) fail(`${v.v}: voi "${at("voi")}" should end in -te`);
  if (!/no$/.test(at("loro"))) fail(`${v.v}: loro "${at("loro")}" should end in -no`);
  // An accent only on a final stressed vowel of lui (è, dà, può, rifà).
  v.forms.forEach((f, i) => {
    if (/[àèéìòù]/.test(f) && (PERSONS[i] !== "lui" || !/[àèéìòù]$/.test(f))) fail(`${v.v}: unexpected accent in "${f}"`);
  });
  for (const p of Object.keys(v.alt)) if (!PERSONS.includes(p)) fail(`${v.v}: alternative forms for an unknown person "${p}"`);
  // A regular verb has no place here.
  const regular = { are: ["o", "i", "a", "iamo", "ate", "ano"], ere: ["o", "i", "e", "iamo", "ete", "ono"], ire: ["o", "i", "e", "iamo", "ite", "ono"] };
  const m = /(are|ere|ire)$/.exec(v.v);
  if (m && v.forms.every((f, i) => f === v.v.slice(0, -3) + regular[m[1]][i])) fail(`${v.v} is regular`);
}
const english = verbs.map((v) => v.inf || v.en[0]);
english.filter((x, i) => english.indexOf(x) !== i).forEach((x) => fail(`two verbs translate as "${x}"`));
// None of the regular trainer's verbs.
const { data: R } = trainer("coniugazione");
for (const v of R.verbs) if (verbs.some((x) => x.v === v.v)) fail(`${v.v} is in both conjugation trainers`);

// ---- The static list ----

assert.strictEqual(all.length, D.verbs.length * PERSONS.length);
assert.deepStrictEqual(I.buildItems(D).map((p) => p.id), pack.items.map((p) => p.id));
assert.strictEqual(new Set(all.map((p) => p.id)).size, all.length);
const prompts = all.map((p) => p.prompt);
prompts.filter((x, i) => prompts.indexOf(x) !== i).forEach((x) => fail("duplicate prompt: " + x));

const tuVieni = find("venire", "tu");
assert.strictEqual(tuVieni.id, "venire|tu");
assert.strictEqual(tuVieni.prompt, "You come");
assert.deepStrictEqual(tuVieni.parts, [{ text: "You " }, { text: "come", gloss: "venire" }]);
assert.strictEqual(tuVieni.answer, "vieni");
assert.ok(T.isCorrect("vieni", tuVieni) && T.isCorrect("Tu vieni.", tuVieni));
assert.ok(!T.isCorrect("veni", tuVieni) && !T.isCorrect("io vieni", tuVieni));
// English "be": am / are / is.
assert.strictEqual(find("essere", "io").prompt, "I am");
assert.strictEqual(find("essere", "voi").prompt, "Y'all are");
assert.ok(/^(He|She) is$/.test(find("essere", "lui").prompt));
assert.strictEqual(find("valere", "io").prompt, "I am worth");
assert.ok(/^(He|She) can$/.test(find("potere", "lui").prompt));
// Accents count; alternative forms are accepted and shown.
assert.ok(T.isCorrect("è", find("essere", "lui")) && !T.isCorrect("e", find("essere", "lui")));
assert.ok(T.isCorrect("dà", find("dare", "lui")) && !T.isCorrect("da", find("dare", "lui")));
const ioDevo = find("dovere", "io");
assert.deepStrictEqual(ioDevo.alternatives, ["debbo"]);
assert.ok(T.isCorrect("debbo", ioDevo) && T.isCorrect("io debbo", ioDevo));
assert.deepStrictEqual(find("dovere", "tu").alternatives, []);

// Filter; no tag.
const modal = pack.filter.options.find((o) => o.value === "modal");
assert.strictEqual(all.filter(modal.test).length, 3 * PERSONS.length);
assert.strictEqual(pack.tagFor, undefined);   // no tag above the prompt
assert.deepStrictEqual(pack.filter.options.map((o) => o.value), ["mixed"].concat(FAMILIES));

// Breakdown: only for compounds.
assert.deepStrictEqual(I.breakdownFor(find("ottenere", "io")), [{ form: "ottengo", parts: "ot- + tengo (tenere)" }]);
assert.deepStrictEqual(I.breakdownFor(find("scomparire", "loro")), [{ form: "scompaiono", parts: "scom- + paiono (apparire: appaiono)" }]);
assert.deepStrictEqual(I.breakdownFor(find("venire", "io")), []);

// ---- Usage notes ----

const itemTags = new Set(all.flatMap((p) => p.tags));
for (const n of D.notes) {
  for (const t of n.for) if (!itemTags.has(t)) fail(`note "${n.text.slice(0, 40)}…" points at "${t}", which no phrase has`);
}
for (const p of all) {
  const own = pack.notesFor(p).filter((text) => !D.notes.some((n) => n.text === text && n.for.includes(p.family)));
  if (!pack.notesFor(p).length) fail(`no note for ${p.id}`);
  // Besides its family's note, every verb gets a note on its own pattern.
  else if (!own.length && p.person === "io") fail(`${p.verb}: no note on its own pattern`);
}
for (const f of FAMILIES.filter((f) => f !== "other"))
  if (!D.notes.some((n) => n.for.includes(f))) fail(`no note on the family ${f}`);
// Notes name the verb they are about.
for (const n of D.notes) for (const t of n.for.filter((t) => t.startsWith("v:")))
  if (!n.text.includes(t.slice(2))) fail(`note for ${t} does not name the verb`);

done(`OK: irregolari — ${D.verbs.length} verbs (${verbs.filter((v) => v.like).length} compounds), ${all.length} items, ${D.notes.length} notes`);
