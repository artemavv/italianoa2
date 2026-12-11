// Checks of the Pronomi trainer: pack logic and data. Run with: node tests/pronomi.test.js
const assert = require("assert");
const { Core, trainer, fail, done } = require("./load");
const { Text: T, Trainer } = Core;
const { pack: P, data: D } = trainer("pronomi");

// ---- Prompt parsing ----

assert.deepStrictEqual(P.parsePrompt("Dai [la penna] [a Luca]?"), [
  { text: "Dai " }, { text: "la penna", underline: true }, { text: " " }, { text: "a Luca", underline: true }, { text: "?" }
]);
assert.deepStrictEqual(P.parsePrompt("[Mi] dai il libro?")[0], { text: "Mi", underline: true });
assert.throws(() => P.parsePrompt("Compri il pane?"), /nothing underlined/);
assert.throws(() => P.parsePrompt("Compri [il pane?"), /unbalanced/);
assert.throws(() => P.parsePrompt("Compri [[il] pane]?"), /unbalanced/);

// ---- Items: accepted answers, ids, tags ----

const entry = { cat: "direct", it: "Vedi [Maria] oggi?", en: "x", a: "la vedo (oggi)", p: "la", s: "io",
  alt: ["la incontro (oggi)"], tags: ["extra"] };
const item = Trainer.prepareItem(P.makeItem(entry));
assert.strictEqual(item.id, "Vedi Maria oggi?");
assert.strictEqual(item.prompt, "Vedi Maria oggi?");
assert.strictEqual(item.answer, "la vedo (oggi)");
assert.deepStrictEqual(item.alternatives, ["la incontro (oggi)"]);
for (const ok of ["la vedo oggi", "La vedo.", "io la vedo", "Io la vedo oggi!", "la incontro", "io la incontro oggi"])
  assert.ok(T.isCorrect(ok, item), "should accept: " + ok);
for (const bad of ["lo vedo", "vedo Maria", "la vedi", "oggi la vedo", "tu la vedo"])
  assert.ok(!T.isCorrect(bad, item), "should reject: " + bad);
assert.deepStrictEqual(item.tags, ["direct", "direct:la", "extra"]);
assert.strictEqual(P.makeItem(Object.assign({ id: "fixed" }, entry)).id, "fixed");
// Several subjects; no subject at all.
const paolo = P.makeItem({ cat: "indirect", it: "Paolo scrive [a Giulia].", en: "x", a: "le scrive", p: "le", s: ["lui", "Paolo"] });
assert.deepStrictEqual(paolo.accepted, ["le scrive", "lui le scrive", "Paolo le scrive"]);
// Questions also accept "sì" / "sì," before the answer; statements don't.
assert.deepStrictEqual(P.makeItem({ cat: "indirect", it: "[Ti] piace?", en: "x", a: "mi piace", p: "mi" }).accepted,
  ["mi piace", "sì mi piace", "sì, mi piace"]);
for (const ok of ["Sì, la vedo.", "sì la vedo oggi", "sì, io la vedo", "Sì, la incontro"])
  assert.ok(T.isCorrect(ok, item), "should accept: " + ok);
assert.ok(!T.isCorrect("si, la vedo", item));                     // accents count
assert.ok(!T.isCorrect("sì, le scrive", Trainer.prepareItem(paolo)));

// ---- Tag patterns and notes ----

assert.ok(T.tagMatches("combined:glie*", "combined:gliela"));
assert.ok(!T.tagMatches("combined:glie*", "combined:te lo"));
assert.ok(T.tagMatches("swap", "swap"));
assert.ok(!T.tagMatches("swap", "swapped"));
const notesData = { notes: [{ text: "a", for: ["direct"] }, { text: "b", for: ["direct:l*", "x"] }, { text: "c", for: ["indirect"] }] };
assert.deepStrictEqual(P.notesFor(item, notesData), ["a", "b"]);
assert.deepStrictEqual(P.notesFor({ tags: ["indirect", "indirect:gli"] }, notesData), ["c"]);

// ---- Breakdown of combined pronouns ----

const bd = (p) => P.breakdownFor({ pronoun: p }).map((x) => x.form + " = " + x.parts).join();
assert.strictEqual(bd("gliela"), "gliela = gli / le + la");
assert.strictEqual(bd("te lo"), "te lo = ti + lo");
assert.strictEqual(bd("ce ne"), "ce ne = ci + ne");
assert.strictEqual(bd("l'"), "l' = lo / la before a vowel");
assert.strictEqual(bd("lo"), "");
assert.strictEqual(Object.keys(P.COMBINED).length, 25);

// ---- A wrong pronoun is marked as a whole ----

const marks = (typed, it) => T.diffAnswer(typed, it, P.wholeWordsFor(it))
  .map((o) => (o.kind === "ok" ? o.ch : o.kind === "bad" ? "[" + o.ch + "]" : "_")).join("");
const mk = (e) => Trainer.prepareItem(P.makeItem(Object.assign({ en: "x" }, e)));
const pane = mk({ cat: "direct", it: "Compri [il pane]?", a: "lo compro", p: "lo" });
assert.deepStrictEqual(P.wholeWordsFor(pane), ["lo"]);
assert.strictEqual(marks("lo compro", pane), "lo compro");
assert.strictEqual(marks("la compro", pane), "[l][a] compro");          // one wrong letter: all red
assert.strictEqual(marks("lo compra", pane), "lo compr[a]");            // the verb: letter by letter
const penna = mk({ cat: "combined", it: "Dai [la penna] [a Luca]?", a: "gliela do", p: "gliela" });
assert.strictEqual(marks("gliele do", penna), "[g][l][i][e][l][e] do");
assert.strictEqual(marks("gli la do", penna), "[g][l][i][ ][l][a] do");
const libro = mk({ cat: "combined", it: "[Mi] dai [il libro]?", a: "te lo do", p: "te lo", tags: ["swap"] });
assert.deepStrictEqual(P.wholeWordsFor(libro), ["te", "lo"]);
assert.strictEqual(marks("me lo do", libro), "[m][e] lo do");           // each word on its own
const ascolta = mk({ cat: "direct", it: "Ascolti [il professore]?", a: "l'ascolto", p: "l'" });
assert.strictEqual(marks("lo ascolto", ascolta), "[l][o][ ]ascolto");
// Only the pronoun counts, not the same word as an article before it.
const torta = mk({ cat: "direct", it: "La mamma prepara [la torta].", a: "la prepara", p: "la", s: ["lei", "la mamma"] });
assert.strictEqual(marks("la mamma le prepara", torta), "la mamma [l][e] prepara");
assert.strictEqual(marks("le mamma la prepara", torta), "l[e] mamma la prepara");
for (const e of D.entries || D.phrases || []) { /* every entry's pronoun is found in its answer: */
  const it = mk(e);
  if (!P.wholeWordsFor(it).every((w) => T.normalize(it.answer).split(/(?<=')|\s+/).includes(w))) fail(`pronoun "${e.p}" not found as words in "${e.a}"`);
}

// ---- validate() catches bad entries ----

const good = { cat: "combined", it: "Dai [la penna] [a Luca]?", en: "x", a: "gliela do", p: "gliela" };
assert.deepStrictEqual(P.validate(good), []);
assert.strictEqual(P.validate(Object.assign({}, good, { p: "glielo" })).length, 1);       // not in the answer
assert.strictEqual(P.validate(Object.assign({}, good, { p: "lo", a: "lo do" })).length, 1); // not a combined pronoun
assert.strictEqual(P.validate(Object.assign({}, good, { cat: "other" })).length, 1);
assert.strictEqual(P.validate(Object.assign({}, good, { it: "Dai la penna?" })).length, 1);
assert.deepStrictEqual(P.validate({ cat: "direct", it: "Aspetti [l'autobus]?", en: "x", a: "l'aspetto", p: "l'" }), []);
assert.deepStrictEqual(P.validate({ cat: "direct", it: "Vedi [Maria] oggi?", en: "x", a: "la vedo (oggi)", p: "la" }), []);

// ---- The pack ----

const pack = P.pack(D);
assert.strictEqual(pack.storageKey, "pronomi.progress.v1");
assert.deepStrictEqual(pack.filter.options.map((o) => o.value), ["mixed", "direct", "indirect", "combined"]);
const items = pack.items.map(Trainer.prepareItem);
for (const cat of ["direct", "indirect", "combined"]) {
  const opt = pack.filter.options.find((o) => o.value === cat);
  assert.ok(items.filter(opt.test).length > 0 && items.filter(opt.test).every((i) => i.category === cat));
}
assert.deepStrictEqual(pack.tagFor(items[0]), { text: "pronome diretto", cls: "blue" });

// ---- Data ----

for (const e of D.entries) P.validate(e).forEach(fail);
const ids = items.map((i) => i.id);
if (new Set(ids).size !== ids.length) fail("duplicate ids: " + ids.filter((x, i) => ids.indexOf(x) !== i).join(", "));
for (const n of D.notes) {
  if (!n.text || !n.for || !n.for.length) fail("note without text or tags: " + n.text);
  if (!items.some((i) => P.notesFor(i, D).includes(n.text))) fail("note applies to no entry: " + n.text);
  const plain = n.text.replace(/\*\*/g, "");
  if ((n.text.split("**").length - 1) % 2 || (plain.split("*").length - 1) % 2) fail("unbalanced markup in note: " + n.text);
}

// ---- Data conventions (each check is shown to catch a broken entry below) ----

const isQ = (s) => /\?\s*$/.test(s);
const VOWEL = "aeiouhàèéìòù";
const notePatterns = D.notes.flatMap((n) => n.for);

function conventionProblems(e) {
  const out = [], where = `"${e.it}": `;
  let item;
  try { item = P.makeItem(e); } catch (err) { return [where + err.message]; }
  const answers = [e.a].concat(e.alt || []);
  const main = " " + T.normalize(T.expandOptional(e.a)[0]) + " ";
  const tags = e.tags || [];

  // Shape of the prompt, translation and answers.
  if (!/^\[?[A-ZÀ-Ý]/.test(e.it)) out.push(where + "prompt should start with a capital letter");
  if (!/[.?]$/.test(e.it)) out.push(where + "prompt should end with . or ?");
  if (e.en && isQ(e.it) !== isQ(e.en)) out.push(where + "prompt and translation differ (question vs statement)");
  for (const a of answers) {
    if (a !== a.trim() || /\s{2}/.test(a)) out.push(where + `extra spaces in "${a}"`);
    if (/[.?!]$/.test(a)) out.push(where + `answer "${a}" should not end with punctuation`);
    if (a.charAt(0) !== a.charAt(0).toLowerCase()) out.push(where + `answer "${a}" should start in lowercase`);
    if ((a.match(/\(/g) || []).length !== (a.match(/\)/g) || []).length ||
        T.expandOptional(a).some((v) => /[()]/.test(v))) out.push(where + `unbalanced parentheses in "${a}"`);
  }

  // The underlined words are replaced: none of them stays in the answer.
  for (const part of item.parts.filter((p) => p.underline))
    if (main.includes(" " + T.normalize(part.text) + " ")) out.push(where + `underlined "${part.text}" is still in the answer`);

  // lo / la become l' before a vowel; l' is only used before a vowel.
  if ((e.p === "lo" || e.p === "la") && new RegExp(" " + e.p + " [" + VOWEL + "]").test(main))
    out.push(where + `"${e.p}" before a vowel should be "l'"`);
  if (e.p === "l'" && !new RegExp(" l'[" + VOWEL + "]").test(main)) out.push(where + `"l'" must be followed by a vowel`);

  // A question with an underlined mi / ti / ci / vi changes person: tag "swap".
  // Statements keep their person, so they never have it.
  const pronounUnderlined = item.parts.some((p) => p.underline && /^(mi|ti|ci|vi)$/i.test(p.text));
  if (tags.includes("swap") && !isQ(e.it)) out.push(where + `"swap" on a statement`);
  if (isQ(e.it) && pronounUnderlined && !tags.includes("swap")) out.push(where + `question with an underlined pronoun needs the "swap" tag`);

  // Modal verbs: an alternative with the pronoun attached to the infinitive
  // (which drops its final -e). Attached forms appear only with modals.
  const attached = "r" + e.p.replace(/ /g, "");
  const hasAttached = (e.alt || []).some((a) => a.split(" ").some((w) => w.endsWith(attached)));
  if (tags.includes("modal") && !hasAttached) out.push(where + `"modal" needs an alternative like "...${attached}"`);
  if (!tags.includes("modal") && hasAttached) out.push(where + `pronoun attached to an infinitive: add the "modal" tag`);

  // "loro" after the verb is the alternative to gli (to them).
  const hasLoro = (e.alt || []).some((a) => / loro /.test(" " + a + " "));
  if (hasLoro && !tags.includes("loro")) out.push(where + `alternative with "loro": add the "loro" tag`);
  if (tags.includes("loro") && (!hasLoro || e.p !== "gli")) out.push(where + `"loro" tag needs p "gli" and an alternative with "loro"`);

  // Subjects are optional extras, not part of the answer itself.
  for (const s of [].concat(e.s || []))
    if (main.startsWith(" " + T.normalize(s) + " ")) out.push(where + `answer already starts with the subject "${s}"`);

  // Tags have a note; at least one note applies.
  for (const t of tags)
    if (!notePatterns.some((p) => T.tagMatches(p, t))) out.push(where + `tag "${t}" has no note (typo?)`);
  if (P.notesFor(item, D).length === 0) out.push(where + "no note applies");
  return out;
}

for (const e of D.entries) conventionProblems(e).forEach(fail);

// The checks catch what they are meant to catch.
const base = { cat: "direct", it: "Compri [il pane]?", en: "Are you buying the bread?", a: "lo compro", p: "lo", s: "io" };
assert.deepStrictEqual(conventionProblems(base), []);
const broken = (patch, expect) => {
  const found = conventionProblems(Object.assign({}, base, patch));
  assert.ok(found.some((m) => m.includes(expect)), `expected "${expect}" for ${JSON.stringify(patch)}, got ${JSON.stringify(found)}`);
};
broken({ it: "compri [il pane]?" }, "capital letter");
broken({ it: "Compri [il pane]" }, "end with . or ?");
broken({ en: "You buy the bread." }, "question vs statement");
broken({ a: "lo  compro" }, "extra spaces");
broken({ a: "lo compro." }, "punctuation");
broken({ a: "Lo compro" }, "lowercase");
broken({ a: "lo compro (oggi" }, "unbalanced parentheses");
broken({ a: "lo compro il pane" }, "still in the answer");
broken({ it: "Aspetti [l'autobus]?", a: "lo aspetto" }, "should be \"l'\"");
broken({ p: "l'", a: "l'compro" }, "followed by a vowel");
broken({ it: "Marco [mi] chiama.", a: "mi chiama", p: "mi", tags: ["swap"] }, "\"swap\" on a statement");
broken({ it: "[Mi] chiami?", a: "ti chiamo", p: "ti" }, "needs the \"swap\" tag");
broken({ tags: ["modal"] }, "needs an alternative");
broken({ alt: ["voglio comprarlo"] }, "add the \"modal\" tag");
broken({ cat: "indirect", it: "Scrivi [ai nonni]?", a: "gli scrivo", p: "gli", alt: ["scrivo loro"] }, "add the \"loro\" tag");
broken({ tags: ["loro"] }, "\"loro\" tag needs");
broken({ a: "io lo compro" }, "already starts with the subject");
broken({ tags: ["swpa"] }, "has no note");
broken({ it: "Compri il pane?" }, "nothing underlined");

// Every note tag matches at least one entry (catches typos in notes).
for (const pattern of notePatterns)
  if (!items.some((i) => i.tags.some((t) => T.tagMatches(pattern, t)))) fail(`note tag "${pattern}" matches no entry`);

// No two entries share a translation (usually a copy-paste slip).
const ens = D.entries.map((e) => e.en);
ens.filter((x, i) => ens.indexOf(x) !== i).forEach((x) => fail("duplicate translation: " + x));

// Coverage: every pronoun is practised, and every combined family.
for (const [cat, list] of [["direct", P.DIRECT], ["indirect", P.INDIRECT]])
  for (const p of list) if (!D.entries.some((e) => e.cat === cat && e.p === p)) fail(`no ${cat} entry uses "${p}"`);
for (const p of ["glielo", "gliela", "glieli", "gliele"])
  if (!D.entries.some((e) => e.p === p)) fail(`no entry uses "${p}"`);
for (const pre of ["me", "te", "ce", "ve"])
  if (!D.entries.some((e) => e.cat === "combined" && e.p.startsWith(pre + " "))) fail(`no combined entry with "${pre} ..."`);
for (const cat of ["direct", "indirect", "combined"]) {
  const list = D.entries.filter((e) => e.cat === cat);
  if (list.length < 30) fail(`only ${list.length} ${cat} entries`);
  if (!list.some((e) => isQ(e.it)) || !list.some((e) => !isQ(e.it))) fail(`${cat}: needs both questions and statements`);
  if (!list.some((e) => (e.tags || []).includes("modal"))) fail(`${cat}: no entry with a modal verb`);
}

// The examples from AGENTS.md are all answered as specified there.
const examples = [
  ["Compri il pane?", "lo compro"],
  ["Vedi Maria oggi?", "la vedo"],
  ["Ti piace la pizza?", "mi piace la pizza"],
  ["Mi porti un caffè?", "ti porto un caffè"],
  ["Mi dai il libro?", "te lo do."],
  ["Dai la penna a Luca?", "gliela do"],
  ["Lei manda la lettera a Maria.", "Gliela manda"],
  ["La nonna dà un regalo ai bambini.", "Gli dà un regalo."],
  ["Paolo scrive a Giulia.", "Le scrive."]
];
for (const [prompt, answer] of examples) {
  const it = items.find((i) => i.prompt === prompt);
  if (!it) fail("missing example: " + prompt);
  else if (!T.isCorrect(answer, it)) fail(`example "${prompt}" does not accept "${answer}"`);
}
// Combined entries get their breakdown, and the swap note where tagged.
assert.strictEqual(P.breakdownFor(items.find((i) => i.prompt === "Mi dai il libro?"))[0].parts, "ti + lo");
assert.ok(P.notesFor(items.find((i) => i.prompt === "Mi dai il libro?"), D).some((t) => /\*\*mi\*\*.*becomes \*\*ti\*\*/.test(t)));

const byCat = (c) => D.entries.filter((e) => e.cat === c).length;
done(`OK: pronomi — ${D.entries.length} entries (direct ${byCat("direct")}, indirect ${byCat("indirect")}, combined ${byCat("combined")}), ${D.notes.length} notes`);
