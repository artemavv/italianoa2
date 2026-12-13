// Checks of the pages and the list of trainers. Run with: node tests/site.test.js
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { ROOT, CORE, fail, done } = require("./load");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

require(path.join(ROOT, "trainers.js"));
const TRAINERS = globalThis.TRAINERS;

// Local scripts, stylesheets and images of a page, in order (cache-busting ?v= stripped).
function assets(rel) {
  const html = read(rel), out = [];
  const re = /<(?:script[^>]*\ssrc|link[^>]*\shref|img[^>]*\ssrc)="([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) if (!/^(https?:)?\/\//.test(m[1])) out.push(m[1].replace(/\?.*$/, ""));
  return out;
}
const resolve = (page, ref) => path.relative(ROOT, path.join(ROOT, path.dirname(page), ref));

// The trainer pages: everything listed in trainers.js.
assert.ok(Array.isArray(TRAINERS) && TRAINERS.length > 0, "trainers.js lists no trainer");
const pages = ["index.html"].concat(TRAINERS.map((t) => t.href));

// Every page exists and every local asset it loads exists.
for (const page of pages) {
  if (!fs.existsSync(path.join(ROOT, page))) { fail(`missing page ${page}`); continue; }
  for (const ref of assets(page))
    if (!fs.existsSync(path.join(ROOT, resolve(page, ref)))) fail(`${page}: missing ${ref}`);
}

// Files the shared stylesheet loads (fonts) exist.
for (const m of read("core/trainer.css").matchAll(/url\("?([^")]+)"?\)/g))
  if (!/^(data:|https?:)/.test(m[1]) && !fs.existsSync(path.join(ROOT, "core", m[1]))) fail(`core/trainer.css: missing ${m[1]}`);

// The site settings: config.js sets SITE_CONFIG; every page loads it first.
{
  const before = globalThis.SITE_CONFIG;
  delete require.cache[path.join(ROOT, "config.js")];
  require(path.join(ROOT, "config.js"));
  const config = globalThis.SITE_CONFIG;
  globalThis.SITE_CONFIG = before;
  if (!config || typeof config !== "object") fail("config.js: should set globalThis.SITE_CONFIG");
  else for (const key of ["points", "postpone", "exercise_settings"])
    if (typeof config[key] !== "boolean") fail(`config.js: ${key} should be true or false`);
}

// Trainer pages: the site settings and the core first (in dependency order),
// then data, then the pack (which starts the trainer), with a #trainer
// element to start in.
const CORE_ORDER = ["config.js"].concat(CORE.map((f) => `core/${f}.js`));   // as tests/load.js
for (const t of TRAINERS) {
  const loaded = assets(t.href).map((ref) => resolve(t.href, ref)).filter((f) => f.endsWith(".js"));
  const dir = path.dirname(t.href);
  const expected = CORE_ORDER.concat([dir + "/data.js", dir + "/pack.js"]);
  if (JSON.stringify(loaded) !== JSON.stringify(expected))
    fail(`${t.href}: scripts should be ${expected.join(", ")} (found ${loaded.join(", ")})`);
  if (!/id="trainer"/.test(read(t.href))) fail(`${t.href}: no element with id="trainer"`);
  if (!assets(t.href).some((ref) => resolve(t.href, ref) === "core/trainer.css")) fail(`${t.href}: core/trainer.css not loaded`);

  // The landing page reads points under the pack's storage key.
  const pack = read(dir + "/pack.js");
  if (!pack.includes(`storageKey: "${t.storageKey}"`)) fail(`trainers.js: storageKey of ${t.title} differs from its pack`);
  if (!t.title || !t.text) fail(`trainers.js: ${t.href} needs a title and a text`);
  if (!pack.includes(`title: "${t.title}"`)) fail(`trainers.js: title of ${t.title} differs from its pack`);
}
const keys = TRAINERS.map((t) => t.storageKey);
if (new Set(keys).size !== keys.length) fail("trainers.js: two trainers share a storage key");
for (const k of keys) if (!/^[a-z_]+\.progress\.v\d+$/.test(k)) fail(`storage key "${k}" should look like "name.progress.v1"`);

// The landing page explains the general features once; the trainers'
// "How to answer" boxes do not repeat them.
{
  const home = read("index.html");
  for (const topic of ["Spaced repetition", "re-do your mistakes", "Red and green letters", "Auto-accept", "Note the accents", "Translated words"])
    if (!home.includes(topic)) fail(`index.html: "How to use trainers" lacks "${topic}"`);
  for (const t of TRAINERS) {
    const howTo = read(path.dirname(t.href) + "/pack.js").match(/var HOW_TO =([\s\S]*?);\n/);
    if (!howTo) { fail(`${t.href}: no HOW_TO in pack.js`); continue; }
    for (const general of ["Hotkeys", "Learned</strong>", "Accents count", "Capital letters"])
      if (howTo[1].includes(general)) fail(`${t.title}: "How to answer" repeats "${general}" (explained on the main page)`);
  }
}

// The landing page loads what home.js needs.
assert.deepStrictEqual(assets("index.html").filter((f) => f.endsWith(".js")), ["config.js", "core/settings.js", "core/progress.js", "trainers.js", "home.js"]);

// Pronomi reference tables: the combined grid lists every combined form
// the pack knows, and the direct / indirect tables every pronoun.
{
  require(path.join(ROOT, "trainers", "pronomi", "data.js"));
  const P = require(path.join(ROOT, "trainers", "pronomi", "pack.js"));
  const html = read("trainers/pronomi/index.html");
  const cells = (summary) => {
    const start = html.indexOf(summary);
    const body = html.slice(start, html.indexOf("</details>", start));
    return (body.match(/<td>([^<]*)<\/td>/g) || []).map((c) => c.replace(/<\/?td>/g, ""));
  };
  const grid = cells("Combined pronouns");
  for (const form of Object.keys(P.COMBINED)) if (!grid.includes(form)) fail(`combined grid lacks "${form}"`);
  const direct = cells("Direct pronouns").join(" ");
  for (const p of ["mi", "ti", "lo", "la", "l'", "ci", "vi", "li", "le"]) if (!new RegExp("(^|[ (])" + p + "([ )]|$)").test(direct)) fail(`direct table lacks "${p}"`);
  const indirect = cells("Indirect pronouns").join(" ");
  for (const p of P.INDIRECT.concat(["loro"])) if (!new RegExp("(^|[ /])" + p + "([ /]|$)").test(indirect)) fail(`indirect table lacks "${p}"`);
  for (const s of ["Direct pronouns", "Indirect pronouns", "Combined pronouns", "Where the pronoun goes"])
    if (!html.includes("<summary>" + s)) fail(`reference pane "${s}" is missing`);
}

// Preposizioni reference tables: the articulated grid has every form the
// pack explains, in its row (preposition) and column (article).
{
  require(path.join(ROOT, "trainers", "preposizioni", "data.js"));
  const P = require(path.join(ROOT, "trainers", "preposizioni", "pack.js"));
  const html = read("trainers/preposizioni/index.html");
  for (const [prep, forms] of Object.entries(P.ARTICULATED)) {
    const row = `<tr><th scope="row">${prep}</th>` + forms.map((f) => `<td>${f}</td>`).join("") + "</tr>";
    if (!html.includes(row)) fail(`articulated grid: row "${prep}" should be ${forms.join(" ")}`);
  }
  for (const s of ["Simple prepositions", "Articulated prepositions"])
    if (!html.includes("<summary>" + s)) fail(`reference pane "${s}" is missing`);
}

// Coniugazione reference tables: the endings table shows the forms the pack
// builds for its example verbs, and the verb list has every verb of the data.
{
  require(path.join(ROOT, "trainers", "coniugazione", "data.js"));
  const C = require(path.join(ROOT, "trainers", "coniugazione", "pack.js"));
  const D = globalThis.CONIUGAZIONE_DATA;
  const html = read("trainers/coniugazione/index.html");
  const examples = ["parlare", "scrivere", "dormire", "finire"].map((v) => D.verbs.find((x) => x.v === v));
  const labels = { io: "io", tu: "tu", lui: "lui / lei", noi: "noi", voi: "voi", loro: "loro" };
  for (const p of C.PERSONS) {
    const m = html.match(new RegExp(`<tr><th scope="row">${labels[p]}</th>(.*?)</tr>`));
    const cells = m ? (m[1].match(/<td>.*?<\/td>/g) || []).map((c) => c.replace(/<[^>]+>/g, "")) : [];
    const expected = examples.map((v) => C.conjugate(v, p));
    if (JSON.stringify(cells) !== JSON.stringify(expected)) fail(`endings table, ${p}: ${cells.join(" ")} should be ${expected.join(" ")}`);
  }
  const start = html.indexOf("<summary>The verbs of this trainer");
  const list = start < 0 ? "" : html.slice(start, html.indexOf("</details>", start));
  for (const v of D.verbs) if (!list.includes(`<em>${v.v}</em> (${v.en[0]})`)) fail(`verb list lacks ${v.v}`);
  for (const s of ["Present tense endings", "Spelling changes", "The verbs of this trainer"])
    if (!html.includes("<summary>" + s)) fail(`reference pane "${s}" is missing`);
}

// Irregolari reference tables: the conjugation table shows exactly the
// forms of every base verb (not the compounds), the compounds pane lists
// every compound under its base, the verb list has every verb.
{
  require(path.join(ROOT, "trainers", "irregolari", "data.js"));
  const I = require(path.join(ROOT, "trainers", "irregolari", "pack.js"));
  const verbs = I.resolve();
  const html = read("trainers/irregolari/index.html");
  const table = (html.match(/<table class="grid conjugations">([\s\S]*?)<\/table>/) || [])[1] || "";
  const rows = {};
  for (const m of table.matchAll(/<tr><th scope="row">(\w+)<\/th>(.*?)<\/tr>/g)) rows[m[1]] = (m[2].match(/<td>(.*?)<\/td>/g) || []).map((c) => c.replace(/<[^>]+>/g, ""));
  for (const v of verbs.filter((x) => !x.like)) {
    if (!rows[v.v]) fail(`conjugation table lacks ${v.v}`);
    else if (rows[v.v].join(" ") !== v.forms.join(" ")) fail(`conjugation table, ${v.v}: ${rows[v.v].join(" ")} should be ${v.forms.join(" ")}`);
  }
  if (Object.keys(rows).length !== verbs.filter((x) => !x.like).length) fail("conjugation table: a row for a verb that is not a base verb of the data");
  const pane = (title) => { const s = html.indexOf("<summary>" + title); return s < 0 ? "" : html.slice(s, html.indexOf("</details>", s)); };
  for (const v of verbs.filter((x) => x.like)) {
    const row = pane("Compound verbs").match(new RegExp(`<th scope="row">${v.like}</th><td>(.*?)</td>`));
    if (!row || !row[1].includes(`<em>${v.v}</em>`)) fail(`compounds pane lacks ${v.v} under ${v.like}`);
  }
  for (const v of verbs) if (!pane("The verbs of this trainer").includes(`<em>${v.v}</em> (${v.inf || v.en[0]})`)) fail(`verb list lacks ${v.v}`);
  for (const s of ["Conjugation tables", "Patterns", "Compound verbs", "The verbs of this trainer"])
    if (!html.includes("<summary>" + s)) fail(`reference pane "${s}" is missing`);
}

// Riflessivi reference tables: the pronouns table agrees with the pack's
// pronouns, the verb tables show exactly the forms of the data.
{
  require(path.join(ROOT, "trainers", "riflessivi", "data.js"));
  const R = require(path.join(ROOT, "trainers", "riflessivi", "pack.js"));
  const D = globalThis.RIFLESSIVI_DATA;
  const html = read("trainers/riflessivi/index.html");
  const table = (cls) => (html.match(new RegExp(`<table class="[^"]*${cls}[^"]*">([\\s\\S]*?)</table>`)) || [])[1] || "";
  const rows = (cls) => {
    const out = {};
    for (const m of table(cls).matchAll(/<tr><th scope="row">([^<]+)<\/th>(.*?)<\/tr>/g)) out[m[1]] = (m[2].match(/<td>(.*?)<\/td>/g) || []).map((c) => c.replace(/<[^>]+>/g, ""));
    return out;
  };
  const subjects = { io: "I", tu: "you", lui: "he", lei: "she", noi: "we", voi: "y'all", loro: "they" };
  const lavarsi = D.verbs.lavarsi.forms, person = { io: 0, tu: 1, lui: 2, lei: 2, noi: 3, voi: 4, loro: 5 };
  const pron = rows("pronouns");
  for (const [row, en] of Object.entries(subjects)) {
    const s = R.BY_SUBJECT[en];
    const expected = [s.refl + " " + lavarsi[person[row]], s.ind + " piace", s.stressed + " piace"];
    if (JSON.stringify(pron[row]) !== JSON.stringify(expected)) fail(`pronouns table, ${row}: ${pron[row]} should be ${expected.join(", ")}`);
  }
  const refl = rows("reflexive"), ind = rows("like-piacere");
  for (const [v, verb] of Object.entries(D.verbs)) {
    if (verb.forms) {
      const expected = verb.forms.map((f, i) => ["mi", "ti", "si", "ci", "vi", "si"][i] + " " + f).join(", ");
      if (!refl[v] || refl[v][0] !== expected) fail(`reflexive verbs table, ${v}: ${refl[v]} should be ${expected}`);
    } else if (!ind[v] || ind[v].join() !== [verb.sg, verb.pl].join()) fail(`verbs like piacere table, ${v}: ${ind[v]} should be ${verb.sg}, ${verb.pl}`);
  }
  for (const s of ["Pronouns", "Reflexive verbs", "Verbs like piacere"])
    if (!html.includes("<summary>" + s)) fail(`reference pane "${s}" is missing`);
}

// Riflessivi (passato prossimo) reference tables: the essere table, the
// participles and the verbs like piacere show exactly what the pack builds.
{
  require(path.join(ROOT, "trainers", "riflessivi_passato", "data.js"));
  const R = require(path.join(ROOT, "trainers", "riflessivi_passato", "pack.js"));
  const D = globalThis.RIFLESSIVI_PASSATO_DATA;
  const html = read("trainers/riflessivi_passato/index.html");
  const table = (cls) => (html.match(new RegExp(`<table class="[^"]*${cls}[^"]*">([\\s\\S]*?)</table>`)) || [])[1] || "";
  const rows = (cls) => {
    const out = {};
    for (const m of table(cls).matchAll(/<tr><th scope="row">([^<]+)<\/th>(.*?)<\/tr>/g)) out[m[1]] = (m[2].match(/<td>(.*?)<\/td>/g) || []).map((c) => c.replace(/<[^>]+>/g, ""));
    return out;
  };
  const passato = rows("passato");
  const PERSON_ROWS = { io: "io", tu: "tu", lui: "lui / lei", noi: "noi", voi: "voi", loro: "loro" };
  const pron = { io: "mi", tu: "ti", lui: "si", noi: "ci", voi: "vi", loro: "si" };
  for (const [person, row] of Object.entries(PERSON_ROWS)) {
    const n = ["noi", "voi", "loro"].includes(person) ? "pl" : "sg";
    const expected = ["m", "f"].map((g) => [pron[person], R.ESSERE[person], R.agree("lavato", g + n)].join(" "));
    if (JSON.stringify(passato[row]) !== JSON.stringify(expected)) fail(`passato table, ${row}: ${passato[row]} should be ${expected.join(", ")}`);
  }
  const pps = rows("participles"), ind = rows("like-piacere");
  for (const [v, verb] of Object.entries(D.verbs)) {
    const pp = R.participle(v, verb);
    if (/rsi$/.test(v)) {
      const expected = pp + (verb.ppAlt ? " (also " + verb.ppAlt.join(", ") + ")" : "");
      if (!pps[v] || pps[v][0] !== expected) fail(`participles table, ${v}: ${pps[v]} should be ${expected}`);
      if (pps[v] && table("participles").includes(`<strong>${pp}</strong>`) !== !!verb.pp) fail(`participles table, ${v}: bold only when irregular`);
    } else {
      const expected = ["è " + R.agree(pp, "msg") + " / " + R.agree(pp, "fsg"), "sono " + R.agree(pp, "mpl") + " / " + R.agree(pp, "fpl")];
      if (!ind[v] || ind[v].join() !== expected.join()) fail(`verbs like piacere table, ${v}: ${ind[v]} should be ${expected.join(", ")}`);
    }
  }
  for (const v of Object.keys(pps).concat(Object.keys(ind))) if (!D.verbs[v]) fail(`reference table lists ${v}, which is not in the data`);
  for (const s of ["Passato prossimo with essere", "Participles", "Verbs like piacere"])
    if (!html.includes("<summary>" + s)) fail(`reference pane "${s}" is missing`);
}

// Dare del Lei reference tables: the present and imperative tables list
// exactly the verbs of the data, with the forms the entries practise.
{
  require(path.join(ROOT, "trainers", "lei", "data.js"));
  const D = globalThis.LEI_DATA;
  const html = read("trainers/lei/index.html");
  const rows = (cls) => {
    const out = new Map(), table = (html.match(new RegExp(`<table class="[^"]*${cls}[^"]*">([\\s\\S]*?)</table>`)) || [])[1] || "";
    for (const m of table.matchAll(/<tr><th scope="row">([^<]+)<\/th><td>(.*?)<\/td><\/tr>/g)) out.set(m[1], m[2]);
    return out;
  };
  for (const [cls, cat] of [["present", "verb"], ["imperative", "imp"]]) {
    const expected = new Map();
    for (const e of D.entries) if (e.cat === cat && e.inf && !expected.has(e.inf)) expected.set(e.inf, (/rsi$/.test(e.inf) ? "si " : "") + e.k.toLowerCase());
    const shown = rows(cls);
    for (const [inf, form] of expected) if (shown.get(inf) !== form) fail(`Lei ${cls} table, ${inf}: ${shown.get(inf)} should be ${form}`);
    for (const inf of shown.keys()) if (!expected.has(inf)) fail(`Lei ${cls} table lists ${inf}, which no entry practises`);
  }
  for (const s of ["Tu and Lei", "Verbs: the Lei form", "The formal imperative"])
    if (!html.includes("<summary>" + s)) fail(`reference pane "${s}" is missing`);
}

// Articoli reference tables: every cell's article is the one the pack's
// rules give for that gender, number and noun (definite and indefinite).
{
  require(path.join(ROOT, "trainers", "articoli", "data.js"));
  const A = require(path.join(ROOT, "trainers", "articoli", "pack.js"));
  const html = read("trainers/articoli/index.html");
  const pane = (summary) => {
    const i = html.indexOf("<summary>" + summary);
    return i < 0 ? "" : html.slice(i, html.indexOf("</details>", i));
  };
  for (const [summary, rule] of [["Definite articles", A.ruleArticle], ["Indefinite articles", A.ruleIndefinite]]) {
    const body = pane(summary);
    if (!body) { fail(`reference pane "${summary}" is missing`); continue; }
    let cells = 0;
    for (const [g, gl] of [["m", "masculine"], ["f", "feminine"]]) {
      for (const [n, nl] of [["sg", "singular"], ["pl", "plural"]]) {
        const m = body.match(new RegExp(`<tr><th scope="row">${gl} ${nl}</th>(.*?)</tr>`));
        for (const c of (m ? m[1].match(/<td>.*?<\/td>/g) : null) || []) {
          const [, article, noun] = c.match(/<strong>(.*?)<\/strong> ?(.*?)<\/td>/) || [];
          cells++;
          if (rule(noun || "", g, n) !== article) fail(`${summary} table: "${article} ${noun}" (${gl} ${nl})`);
        }
      }
    }
    if (cells !== 12) fail(`${summary} table: expected 12 cells, found ${cells}`);
  }
  if (!pane("Nouns that surprise")) fail(`reference pane "Nouns that surprise" is missing`);
}

// Cache busting: every page's local links carry the current content hashes.
{
  const { stamp, pages: stampedPages } = require(path.join(ROOT, "tools", "stamp.js"));
  assert.deepStrictEqual(stampedPages(), pages);
  for (const page of pages) {
    const html = read(page);
    if (stamp(html, path.dirname(path.join(ROOT, page))) !== html) fail(`${page} has stale ?v= stamps: run \`node tools/stamp.js\``);
    const links = html.match(/(?:src|href)="[^"?:]+\.(?:js|css)[^"]*"/g) || [];
    links.filter((l) => !/\?v=[0-9a-f]{8}"$/.test(l)).forEach((l) => fail(`${page}: ${l} lacks a ?v= stamp`));
  }
}

// CSV export: one row per phrase, notes as plain text, quoting where needed.
{
  const { buildCsv, loadPack, trainerNames } = require(path.join(ROOT, "tools", "export-csv.js"));
  assert.deepStrictEqual(trainerNames(), TRAINERS.map((t) => path.basename(path.dirname(t.href))));
  const pack = loadPack("pronomi");
  const csv = buildCsv(pack);
  const rows = csv.split("\r\n").filter(Boolean);
  assert.strictEqual(rows[0], "Phrase,Translation,Correct answer,Notes");
  assert.strictEqual(rows.length, pack.items.length + 1);
  assert.ok(rows.includes('Compri il pane?,Are you buying the bread?,lo compro,"The direct object pronoun lo replaces a masculine singular noun (il pane → lo), while la replaces a feminine singular noun (la pasta → la). Their plural forms are li for masculine nouns and le for feminine nouns."'));
  assert.ok(rows.some((r) => r.startsWith("Vuoi comprare la torta?,Do you want to buy the cake?,la voglio comprare / voglio comprarla,")));
  assert.ok(!/\*/.test(csv), "notes in the CSV should have no markup");

  // Preposizioni: no translation column content, alternatives joined.
  const prep = loadPack("preposizioni");
  const prepRows = buildCsv(prep).split("\r\n").filter(Boolean);
  assert.strictEqual(prepRows.length, prep.items.length + 1);
  assert.ok(prepRows.some((r) => r.startsWith("To live in the city centre,,abitare in centro / vivere in centro,")));

  // Coniugazione: one row per verb and person.
  const conj = loadPack("coniugazione");
  const conjRows = buildCsv(conj).split("\r\n").filter(Boolean);
  assert.strictEqual(conjRows.length, conj.items.length + 1);
  assert.ok(conjRows.some((r) => r.startsWith("You write,,scrivi,\"Verbs in -ere")));

  // Irregolari: one row per verb and person, alternatives joined.
  const irr = loadPack("irregolari");
  const irrRows = buildCsv(irr).split("\r\n").filter(Boolean);
  assert.strictEqual(irrRows.length, irr.items.length + 1);
  assert.ok(irrRows.some((r) => r.startsWith("You come,,vieni,")));
  assert.ok(irrRows.some((r) => r.startsWith("I must,,devo / debbo,")));

  // Riflessivi: one row per phrase and person.
  const rifl = loadPack("riflessivi");
  const riflRows = buildCsv(rifl).split("\r\n").filter(Boolean);
  assert.strictEqual(riflRows.length, rifl.items.length + 1);
  assert.ok(riflRows.some((r) => r.startsWith("I wash my hands,,mi lavo le mani,")));

  // Riflessivi (passato prossimo): one row per phrase and person, other participles joined.
  const rp = loadPack("riflessivi_passato");
  const rpRows = buildCsv(rp).split("\r\n").filter(Boolean);
  assert.strictEqual(rpRows.length, rp.items.length + 1);
  assert.ok(rpRows.some((r) => r.startsWith("I (man) washed my hands,,mi sono lavato le mani,")));
  assert.ok(rpRows.some((r) => /^I \(woman\) got lost in the city,,mi sono persa in città \/ mi sono perduta in città,/.test(r)));

  // Dare del Lei: one row per entry, alternatives joined.
  const lei = loadPack("lei");
  const leiRows = buildCsv(lei).split("\r\n").filter(Boolean);
  assert.strictEqual(leiRows.length, lei.items.length + 1);
  assert.ok(leiRows.some((r) => r.startsWith("Where do you live?,,Dove abita? / Dove vive?,")));

  // Articoli: one row per noun and number, with the translation.
  const art = loadPack("articoli");
  const artRows = buildCsv(art).split("\r\n").filter(Boolean);
  assert.strictEqual(artRows.length, art.items.length + 1);
  assert.ok(artRows.some((r) => r.startsWith("vespe,wasps,le vespe,")));
}

done(`OK: site — ${pages.length} pages, ${TRAINERS.length} trainer(s)`);
