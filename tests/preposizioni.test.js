// Checks of the Preposizioni trainer: pack logic and data. Run with: node tests/preposizioni.test.js
const assert = require("assert");
const { Core, trainer, fail, done } = require("./load");
const { Text: T, Session: S, Trainer } = Core;
const { pack: P, data: D } = trainer("preposizioni");

const pack = P.pack(D);
const all = pack.items.map(Trainer.prepareItem);
const find = (verb, it, person) => all.find((p) => p.verb === verb && p.it === it &&
  (person ? p.id.endsWith("|" + person) : p.form === "infinitive"));

// ---- Verbs ----

const personKeys = ["io", "tu", "lui", "noi", "voi", "loro"];
for (const [k, v] of Object.entries(D.verbs)) {
  for (const p of personKeys) if (!v.pres[p]) fail(`verb ${k} lacks ${p}`);
  if (!v.en || v.en.length !== 2) fail(`verb ${k} lacks English forms`);
}

// ---- Phrases and their nouns ----

for (const p of D.phrases) {
  if (!D.verbs[p.v]) { fail(`phrase "${p.it}" uses unknown verb ${p.v}`); continue; }

  // Nouns: entry exists, every noun found in the English phrase and
  // contained in the Italian phrase.
  const pairs = D.nouns[p.en];
  if (!pairs) { fail(`no noun entry for "${p.en}"`); continue; }
  const item = P.makeItem(p, null, D);
  const found = item.parts.filter((x) => x.gloss);
  if (found.length !== pairs.length) fail(`not all nouns found in "${p.en}"`);
  for (const f of found)
    if (!p.it.toLowerCase().includes(f.gloss.toLowerCase())) fail(`noun "${f.gloss}" is not in "${p.it}"`);

  // Possessives in English must appear in Italian.
  if (/\b(my|your|his|her|our|their)\b/.test(p.en) &&
      !/\b(mi[oae]|miei|mie|tu[oae]|tuoi|tue|su[oae]|suoi|sue|nostr[oiae]|vostr[oiae]|lor[oae])\b/.test(p.it))
    fail(`"${p.en}" has a possessive but "${p.it}" does not`);

  // Alternatives: known verbs, different from the main answer.
  for (const a of p.alt || []) {
    if (!D.verbs[a.v]) fail(`alt of "${p.v} ${p.it}" uses unknown verb ${a.v}`);
    else if (a.v === p.v && (!a.it || a.it === p.it)) fail(`alt of "${p.v} ${p.it}" equals the main answer`);
  }
}
const usedEn = new Set(D.phrases.map((p) => p.en));
for (const k of Object.keys(D.nouns)) if (!usedEn.has(k)) fail(`unused noun key "${k}"`);

// Gloss parts become buttons in the prompt; the prompt text is the English phrase.
const cinema = find("andare", "al cinema", "lui");
assert.deepStrictEqual(cinema.parts.slice(1), [{ text: "to the " }, { text: "cinema", gloss: "cinema" }]);
assert.ok(/^(He|She) goes $/.test(cinema.parts[0].text));
assert.strictEqual(find("andare", "al cinema").prompt, "To go to the cinema");
assert.deepStrictEqual(P.splitNouns("breakfast at the bar", [["breakfast", "colazione"], ["bar", "bar"]]),
  [{ text: "breakfast", gloss: "colazione" }, { text: " at the " }, { text: "bar", gloss: "bar" }]);

// Every articulated preposition form appears in at least one phrase.
const words = new Set(D.phrases.flatMap((p) => P.words(p.it)));
for (const forms of Object.values(P.ARTICULATED))
  for (const f of forms) if (!words.has(f)) fail(`articulated form "${f}" is not used`);

// ---- The static list ----

// Stable unique ids, the same as in the first project (so its saved progress
// still matches), same list on every build, no duplicate answers.
assert.deepStrictEqual(P.buildItems(D).map((p) => p.id), pack.items.map((p) => p.id));
assert.strictEqual(new Set(all.map((p) => p.id)).size, all.length);
assert.strictEqual(find("andare", "al cinema").id, "andare|al cinema|inf");
assert.strictEqual(find("andare", "al cinema", "lui").id, "andare|al cinema|lui");
assert.strictEqual(find("andare", "al cinema", "lui").group, "andare|al cinema");
const persons = Core.Subjects.PERSONS.length;
assert.strictEqual(all.length, D.phrases.length * (1 + persons));
const prompts = all.map((p) => p.prompt);   // the browser test and the list tell phrases apart by prompt
prompts.filter((x, i) => prompts.indexOf(x) !== i).forEach((x) => fail("duplicate prompt: " + x));

// The verb-form filter.
assert.deepStrictEqual(pack.filter.options.map((o) => o.value), ["mixed", "infinitive", "present"]);
const opt = (v) => pack.filter.options.find((o) => o.value === v);
assert.strictEqual(all.filter(opt("infinitive").test).length, D.phrases.length);
assert.strictEqual(all.filter(opt("present").test).length, D.phrases.length * persons);
assert.strictEqual(opt("mixed").test, undefined);
assert.deepStrictEqual(pack.tagFor(find("andare", "al cinema")), { text: "modo Infinito", cls: "blue" });
assert.deepStrictEqual(pack.tagFor(cinema), { text: "tempo Presente", cls: "orange" });
assert.strictEqual(pack.storageKey, "preposizioni.progress.v1");

// ---- Answers ----

const centro = (person) => find("abitare", "in centro", person);
assert.ok(T.isCorrect("abiti in centro", centro("tu")) && T.isCorrect("vivi in centro", centro("tu")));
assert.ok(T.isCorrect("Tu vivi in centro.", centro("tu")));
assert.ok(T.isCorrect("vivere in centro", centro(null)) && T.isCorrect("abitare in centro", centro(null)));
assert.ok(!T.isCorrect("io abitare in centro", centro(null)));      // no subject with the infinitive
assert.ok(!T.isCorrect("vivo in centro", centro("tu")));
assert.deepStrictEqual(centro("tu").alternatives, ["vivi in centro"]);
assert.strictEqual(centro("tu").answer, "abiti in centro");
assert.deepStrictEqual(find("andare", "al cinema").alternatives, []);   // alternatives are optional
assert.ok(T.diffAnswer("vivi in centrp", centro("tu")).filter((o) => o.kind !== "ok").length === 1);
// He / she share a verb form; the subject pronoun accepted is the one shown.
const pronoun = cinema.prompt.startsWith("He") ? "lui" : "lei";
assert.ok(T.isCorrect(pronoun + " va al cinema", cinema));
assert.ok(!T.isCorrect((pronoun === "lui" ? "lei" : "lui") + " va al cinema", cinema));
assert.ok(!T.isCorrect("da un libro a Luca", find("dare", "un libro a Luca", "lui")));   // accents count
assert.ok(T.isCorrect("dà un libro a Luca", find("dare", "un libro a Luca", "lui")));

// Selecting spreads phrases of the same entry apart.
const picked = S.selectItems(all, 10, Math.random);
assert.strictEqual(new Set(picked.map((p) => p.group)).size, 10);

// ---- Usage notes ----

for (const n of D.notes) {
  if (!n.text || !n.for || !n.for.length) fail("note without text or targets: " + n.text);
  for (const c of n.for) {
    if (!D.verbs[c.v]) fail(`note targets unknown verb ${c.v}`);
    for (const it of c.it || [])
      if (!D.phrases.some((p) => p.v === c.v && p.it === it)) fail(`note targets unknown phrase "${c.v} ${it}"`);
    if (c.it && c.it.length === 0) fail(`note for ${c.v} has an empty phrase list`);
  }
  if (!all.some((p) => P.notesFor(p, D).includes(n.text))) fail("note applies to no phrase: " + n.text);
  const plain = n.text.replace(/\*\*/g, "");
  if ((n.text.split("**").length - 1) % 2 || (plain.split("*").length - 1) % 2) fail("unbalanced markup in note: " + n.text);
}
for (const p of D.phrases)
  if (P.notesFor(P.makeItem(p, null, D), D).length === 0) fail(`no note applies to "${p.v} ${p.it}"`);

const notesOf = (verb, it) => P.notesFor(find(verb, it), D);
assert.strictEqual(notesOf("giocare", "a calcio").length, 1);
assert.ok(notesOf("giocare", "a calcio")[0].includes("giocare"));
assert.ok(notesOf("giocare", "nel parco")[0].includes("nel parco"));   // in + article for a specific place
assert.ok(!notesOf("giocare", "nel parco")[0].includes("giocare"));   // not the sports note
assert.strictEqual(notesOf("andare", "al cinema").length, 1);
assert.strictEqual(notesOf("pensare", "al futuro").length, 1);        // verb-wide note
assert.strictEqual(notesOf("tornare", "a casa").length, 2);           // tornare note + casa note
assert.strictEqual(notesOf("aspettare", "un amico alla stazione").length, 2);
assert.ok(notesOf("aspettare", "l'autobus alla fermata").some((t) => t.includes("wait")));
// Several notes on one phrase, and notes follow the phrase in every form.
const multi = { notes: [{ text: "x", for: [{ v: "a" }] }, { text: "y", for: [{ v: "a", it: ["z"] }] }, { text: "n", for: [{ v: "b" }] }] };
assert.deepStrictEqual(P.notesFor({ verb: "a", it: "z" }, multi), ["x", "y"]);
assert.deepStrictEqual(P.notesFor({ verb: "a", it: "q" }, multi), ["x"]);
assert.deepStrictEqual(P.notesFor({ verb: "c", it: "q" }, multi), []);
assert.ok(all.filter((p) => p.verb === "pensare" && p.it === "al futuro").every((p) => pack.notesFor(p).length === 1));

// Every phrase with an apostrophe has a note that explains it (elision / apostrophe).
for (const p of D.phrases.filter((x) => x.it.includes("'")))
  if (!notesOf(p.v, p.it).some((n) => /apostrophe|elide/.test(n))) fail(`no apostrophe note for "${p.v} ${p.it}"`);

// ---- A wrong preposition is marked as a whole ----

// marks(typed, item): the review as text, wrong letters in [ ], missing as _.
const marks = (typed, item) => T.diffAnswer(typed, item, P.wholeWordsFor(item))
  .map((o) => (o.kind === "ok" ? o.ch : o.kind === "bad" ? "[" + o.ch + "]" : "_")).join("");
const alCinema = find("andare", "al cinema", "io");
assert.deepStrictEqual(P.wholeWordsFor(alCinema), ["al"]);
assert.deepStrictEqual(P.wholeWordsFor(find("parlare", "di lavoro")), ["di"]);
assert.deepStrictEqual(P.wholeWordsFor(find("uscire", "dall'ufficio")), ["dall'"]);
assert.strictEqual(marks("vado al cinema", alCinema), "vado al cinema");
assert.strictEqual(marks("vado dal cinema", alCinema), "vado [d][a][l] cinema");      // one extra letter: all red
assert.strictEqual(marks("vado alla cinema", alCinema), "vado [a][l][l][a] cinema");
assert.strictEqual(marks("vado a il cinema", alCinema), "vado [a][ ][i][l] cinema");
assert.strictEqual(marks("vado a cinema", alCinema), "vado [a]_ cinema");
assert.strictEqual(marks("vado al cinma", alCinema), "vado al cin_ma");              // other words: letter by letter
assert.strictEqual(marks("vad al cinema", alCinema), "vad_ al cinema");
assert.strictEqual(marks("uscire dal'ufficio", find("uscire", "dall'ufficio")), "uscire [d][a]_[l][']ufficio");
assert.strictEqual(marks("Tu vivi a centro", centro("tu")), "tu vivi _[a] centro");  // against the closest answer
// "dai" is also a verb form (tu dai): only the phrase's prepositions count.
assert.ok(P.wholeWordsFor(find("andare", "al cinema", "tu")).indexOf("dai") === -1);
for (const it of all) if (!P.wholeWordsFor(it).length) fail(`no preposition found in "${it.answer}"`);

// ---- Breakdown of articulated prepositions: "dei = di + i" ----

const prep = (verb, it) => P.breakdownFor(find(verb, it)).map((x) => x.form + "=" + x.parts).join();
assert.strictEqual(prep("parlare", "dei problemi"), "dei=di + i");
assert.strictEqual(prep("venire", "alla festa"), "alla=a + la");
assert.strictEqual(prep("giocare", "nel parco"), "nel=in + il");
assert.strictEqual(prep("uscire", "dall'ufficio"), "dall'=da + l'");
assert.strictEqual(prep("parlare", "di lavoro"), "");
assert.strictEqual(prep("partire", "alle otto"), "alle=a + le");
const allForms = Object.values(P.ARTICULATED).flat();
for (const p of D.phrases) {
  const expected = new Set(P.words(p.it).filter((w) => allForms.includes(w))).size;
  if (P.breakdownFor(find(p.v, p.it)).length !== expected) fail(`articulated forms not explained in "${p.it}"`);
}

done(`OK: preposizioni — ${Object.keys(D.verbs).length} verbs, ${D.phrases.length} phrases (${all.length} items), ${D.notes.length} notes, ${allForms.length} articulated forms covered`);
