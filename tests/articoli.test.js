// Checks of the Articoli trainer: article rules, items and data. Run with: node tests/articoli.test.js
const assert = require("assert");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const T = require(path.join(ROOT, "core", "text.js"));
const S = require(path.join(ROOT, "core", "session.js"));
require(path.join(ROOT, "core", "progress.js"));
const Trainer = require(path.join(ROOT, "core", "trainer.js"));
require(path.join(ROOT, "trainers", "articoli", "data.js"));
const A = require(path.join(ROOT, "trainers", "articoli", "pack.js"));
const D = globalThis.ARTICOLI_DATA;
const problems = [];
const fail = (msg) => problems.push(msg);

const pack = A.pack(D);
const all = pack.items.map(Trainer.prepareItem);
const find = (noun, number, kind = "def") => all.find((p) => p.group === noun && p.number === number && p.kind === kind);
const ALL_ARTICLES = A.ARTICLES.def.concat(A.ARTICLES.ind);

// ---- The rules ----

assert.deepStrictEqual(A.split("l'amico"), { article: "l'", noun: "amico" });
assert.deepStrictEqual(A.split("gli studenti"), { article: "gli", noun: "studenti" });
assert.deepStrictEqual(A.split("le università"), { article: "le", noun: "università" });
assert.throws(() => A.split("vespe"), /no definite article/);
assert.throws(() => A.split("l' amico"), /no definite article/);   // no space after l'
assert.strictEqual(A.join("l'", "amico"), "l'amico");
assert.strictEqual(A.join("un'", "amica"), "un'amica");
assert.strictEqual(A.join("un", "amico"), "un amico");
assert.strictEqual(A.join("le", "vespe"), "le vespe");
const starts = { libro: "cons", studente: "lo", sciopero: "lo", zaino: "lo", gnocco: "lo", psicologo: "lo",
  yogurt: "lo", amico: "vowel", hotel: "vowel", università: "vowel", sale: "cons" };
for (const [w, s] of Object.entries(starts)) assert.strictEqual(A.start(w), s, w);
// [noun, gender, definite sg, definite pl, indefinite sg, indefinite pl]
const rules = [["libro", "m", "il", "i", "un", "dei"], ["studente", "m", "lo", "gli", "uno", "degli"],
  ["amico", "m", "l'", "gli", "un", "degli"], ["hotel", "m", "l'", "gli", "un", "degli"],
  ["casa", "f", "la", "le", "una", "delle"], ["scuola", "f", "la", "le", "una", "delle"],
  ["isola", "f", "l'", "le", "un'", "delle"]];
for (const [w, g, dsg, dpl, isg, ipl] of rules) {
  assert.strictEqual(A.ruleArticle(w, g, "sg"), dsg, w);
  assert.strictEqual(A.ruleArticle(w, g, "pl"), dpl, w);
  assert.strictEqual(A.ruleIndefinite(w, g, "sg"), isg, w);
  assert.strictEqual(A.ruleIndefinite(w, g, "pl"), ipl, w);
}

// ---- Nouns ----

if (D.nouns.length < 40) fail(`expected at least 40 nouns, found ${D.nouns.length}`);
const INVARIABLE = ["short", "foreign", "accent"];
const KNOWN_TAGS = ["ma", "fo", "irr"].concat(INVARIABLE);
for (const n of D.nouns) {
  let sg, pl;
  try { sg = A.split(n.sg); pl = A.split(n.pl); } catch (e) { fail(e.message); continue; }
  if (!["il", "lo", "l'", "la"].includes(sg.article)) fail(`"${n.sg}" has a plural article`);
  if (!["i", "gli", "le"].includes(pl.article)) fail(`"${n.pl}" has a singular article`);
  const g = A.gender(n);
  if (A.ruleArticle(sg.noun, g, "sg") !== sg.article) fail(`"${n.sg}": the rules give ${A.ruleArticle(sg.noun, g, "sg")}`);
  if (A.ruleArticle(pl.noun, g, "pl") !== pl.article) fail(`"${n.pl}": the rules give ${A.ruleArticle(pl.noun, g, "pl")}`);
  if (!Array.isArray(n.en) || n.en.length !== 2 || !n.en[0] || !n.en[1]) fail(`"${n.sg}" lacks English forms`);
  for (const t of n.tags || []) if (!KNOWN_TAGS.includes(t)) fail(`"${n.sg}": unknown tag "${t}"`);
  const same = sg.noun === pl.noun;
  if (same !== (n.tags || []).some((t) => INVARIABLE.includes(t)))
    fail(`"${n.sg}": ${same ? "same in the plural, needs" : "changes in the plural, should not have"} a tag short / foreign / accent`);
  if (g === "m" && /a$/.test(sg.noun) && !(n.tags || []).length) fail(`"${n.sg}": masculine in -a needs the tag "ma"`);
  if (g === "f" && /o$/.test(sg.noun) && !(n.tags || []).length) fail(`"${n.sg}": feminine in -o needs the tag "fo"`);
}
// Every article and every kind of start appear.
const articles = new Set(all.map((p) => p.article));
for (const a of ALL_ARTICLES) if (!articles.has(a)) fail(`article "${a}" is never the answer`);
for (const t of ["m:cons", "m:lo", "m:vowel", "f:cons", "f:lo", "f:vowel", "h"])
  if (!all.some((p) => p.tags.includes(t))) fail(`no noun with the tag ${t}`);

// ---- The static list ----

// Every noun: definite and indefinite, singular and plural.
assert.strictEqual(all.length, D.nouns.length * 4);
assert.deepStrictEqual(A.buildItems(D).map((p) => p.id), pack.items.map((p) => p.id));
assert.strictEqual(new Set(all.map((p) => p.id)).size, all.length);
for (const kind of ["def", "ind"]) {
  // Within a kind, prompts and translations are unique: a plural that looks
  // like its singular is shown as "(alcuni) film".
  const ofKind = all.filter((p) => p.kind === kind);
  const prompts = ofKind.map((p) => p.prompt);
  prompts.filter((x, i) => prompts.indexOf(x) !== i).forEach((x) => fail(`duplicate ${kind} prompt: ${x}`));
  const tr = ofKind.map((p) => p.translation);
  tr.filter((x, i) => tr.indexOf(x) !== i).forEach((x) => fail(`duplicate ${kind} translation: ${x}`));
}
for (const p of all) {
  const same = p.number === "pl" && find(p.group, "sg", p.kind).noun === p.noun;
  if (same !== p.prompt.startsWith(A.PLURAL_MARK)) fail(`${p.id}: "(alcuni)" ${same ? "missing" : "where the plural differs"}`);
  if (p.prompt !== (same ? A.PLURAL_MARK : "") + p.noun) fail(`${p.id}: prompt "${p.prompt}"`);
}

// Ids: definite items keep the ids saved before indefinite articles existed.
assert.strictEqual(find("vespa", "pl").id, "vespa|pl");
assert.strictEqual(find("vespa", "pl", "ind").id, "vespa|pl|ind");

// The example of the request: "vespe" -> "le vespe".
const vespe = find("vespa", "pl");
assert.strictEqual(vespe.prompt, "vespe");
assert.deepStrictEqual(vespe.parts, [{ text: "vespe" }]);
assert.strictEqual(vespe.answer, "le vespe");
assert.strictEqual(vespe.translation, "wasps");
assert.ok(T.isCorrect("le vespe", vespe) && T.isCorrect("Le vespe.", vespe));
assert.ok(!T.isCorrect("la vespe", vespe) && !T.isCorrect("vespe", vespe));
assert.strictEqual(find("vespa", "pl", "ind").answer, "delle vespe");
assert.strictEqual(find("vespa", "sg", "ind").answer, "una vespa");

// Same form in both numbers: "(alcuni)" marks the plural, not part of the answer.
const films = find("film", "pl");
assert.strictEqual(films.prompt, "(alcuni) film");
assert.deepStrictEqual(films.parts, [{ text: "(alcuni) " }, { text: "film" }]);
assert.strictEqual(films.answer, "i film");
assert.strictEqual(find("film", "pl", "ind").answer, "dei film");
assert.strictEqual(find("film", "sg").prompt, "film");
assert.strictEqual(find("città", "pl", "ind").answer, "delle città");

// The apostrophe matters: l' / un' + noun, no space; a curly apostrophe is fine.
const amico = find("amico", "sg");
assert.strictEqual(amico.answer, "l'amico");
assert.ok(T.isCorrect("l'amico", amico) && T.isCorrect("l’amico", amico) && T.isCorrect("L'amico", amico));
for (const wrong of ["l' amico", "lamico", "lo amico", "l amico", "il amico"]) assert.ok(!T.isCorrect(wrong, amico), wrong);
assert.ok(T.isCorrect("le isole", find("isola", "pl")) && !T.isCorrect("l'isole", find("isola", "pl")));
assert.ok(T.isCorrect("le città", find("città", "pl")) && !T.isCorrect("le citta", find("città", "pl")));   // accents count
const unAmico = find("amico", "sg", "ind"), unAmica = find("amica", "sg", "ind");
assert.ok(T.isCorrect("un amico", unAmico) && !T.isCorrect("un'amico", unAmico) && !T.isCorrect("uno amico", unAmico));
assert.ok(T.isCorrect("un'amica", unAmica) && T.isCorrect("un’amica", unAmica));
for (const wrong of ["un amica", "un' amica", "una amica", "unamica"]) assert.ok(!T.isCorrect(wrong, unAmica), wrong);
assert.strictEqual(find("hotel", "sg", "ind").answer, "un hotel");
assert.strictEqual(find("yogurt", "sg", "ind").answer, "uno yogurt");
assert.strictEqual(find("scuola", "sg", "ind").answer, "una scuola");
assert.strictEqual(find("uomo", "pl", "ind").answer, "degli uomini");

// Filters (article kind, number), tags, hints.
assert.ok(Array.isArray(pack.filter) && pack.filter.length === 2);
const [kindFilter, numberFilter] = pack.filter;
assert.deepStrictEqual(kindFilter.options.map((o) => o.value), ["mixed", "def", "ind"]);
assert.deepStrictEqual(numberFilter.options.map((o) => o.value), ["mixed", "sg", "pl"]);
const opt = (f, v) => f.options.find((o) => o.value === v);
assert.strictEqual(all.filter(opt(kindFilter, "ind").test).length, D.nouns.length * 2);
assert.strictEqual(all.filter(opt(numberFilter, "pl").test).length, D.nouns.length * 2);
assert.strictEqual(all.filter((p) => opt(kindFilter, "def").test(p) && opt(numberFilter, "pl").test(p)).length, D.nouns.length);
assert.deepStrictEqual(pack.tagFor(vespe), { text: "determinativo · plurale", cls: "orange" });
assert.deepStrictEqual(pack.tagFor(amico), { text: "determinativo · singolare", cls: "blue" });
assert.deepStrictEqual(pack.tagFor(unAmico), { text: "indeterminativo · singolare", cls: "green" });
assert.deepStrictEqual(pack.tagFor(find("vespa", "pl", "ind")), { text: "indeterminativo · plurale", cls: "purple" });
assert.ok(/definite article/.test(pack.hint(vespe)) && /indefinite article/.test(pack.hint(unAmico)));
assert.strictEqual(pack.storageKey, "articoli.progress.v1");

// Answer buttons: the 7 articles of the item's kind, on by default; exactly
// one of them is right.
assert.deepStrictEqual(pack.choices.options(vespe), ["il", "lo", "l'", "la", "i", "gli", "le"]);
assert.deepStrictEqual(pack.choices.options(unAmico), ["un", "uno", "un'", "una", "dei", "degli", "delle"]);
assert.strictEqual(pack.choices.default, true);
for (const p of all) {
  const right = pack.choices.options(p).filter((o) => T.isCorrect(pack.choices.answerFor(p, o), p));
  if (right.length !== 1 || right[0] !== p.article) fail(`${p.id}: buttons ${right.join(", ")} would be accepted`);
}
assert.strictEqual(pack.choices.answerFor(amico, "l'"), "l'amico");
assert.strictEqual(pack.choices.answerFor(amico, "lo"), "lo amico");
assert.strictEqual(pack.choices.answerFor(unAmica, "un'"), "un'amica");
assert.strictEqual(pack.choices.answerFor(films, "i"), "i film");

// Selecting spreads the forms of a noun apart.
const picked = S.selectItems(all, 10, Math.random);
assert.strictEqual(new Set(picked.map((p) => p.group)).size, 10);

// ---- Breakdown and notes ----

assert.deepStrictEqual(pack.breakdownFor(amico), [{ form: "l'", parts: A.USE["l'"] }]);
for (const a of ALL_ARTICLES) if (!A.USE[a]) fail(`no explanation of "${a}"`);

const tags = new Set(all.flatMap((p) => p.tags));
for (const n of D.notes) {
  if (!n.text || !n.for || !n.for.length) fail("note without text or targets: " + n.text);
  for (const t of n.for || []) if (!tags.has(t)) fail(`note targets unknown tag "${t}": ${n.text}`);
  const plain = n.text.replace(/\*\*/g, "");
  if ((n.text.split("**").length - 1) % 2 || (plain.split("*").length - 1) % 2) fail("unbalanced markup in note: " + n.text);
}
// Every item gets the note on its rule (first tag), the indefinite plural
// note, and the note of every special tag (h, the noun's own tags).
const noteFor = (p, t) => D.notes.some((n) => n.for.includes(t) && pack.notesFor(p).includes(n.text));
for (const p of all) {
  const needed = [p.tags[0]].concat(p.tags.filter((t) => t === "ind:pl" || t === "h" || KNOWN_TAGS.includes(t)));
  for (const t of needed) if (!noteFor(p, t)) fail(`${p.id}: no note for ${t}`);
  // A definite item never gets an indefinite-rule note, and the other way round.
  const rule = D.notes.filter((n) => n.for.some((t) => /^(ind:)?[mf]:/.test(t)) && pack.notesFor(p).includes(n.text));
  if (rule.some((n) => n.for.some((t) => t.startsWith("ind:")) !== (p.kind === "ind"))) fail(`${p.id}: a rule note of the other kind`);
}
assert.strictEqual(pack.notesFor(vespe).length, 1);
assert.strictEqual(pack.notesFor(find("hotel", "pl")).length, 3);          // vowel, h, foreign
assert.strictEqual(pack.notesFor(find("hotel", "pl", "ind")).length, 4);   // + indefinite plural
assert.ok(pack.notesFor(find("scuola", "sg"))[0].includes("**la**"));
assert.ok(pack.notesFor(unAmico)[0].includes("no apostrophe"));

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`OK: articoli — ${D.nouns.length} nouns (${all.length} items, definite and indefinite), ${D.notes.length} notes`);
