# Italian pronouns

The goal of this project is to have a simple training tool to learn Italian pronouns:

* direct pronouns
* indirect pronouns
* combined pronouns

## Tool UI

User sees a "phrase" - combinations of words, with structure "verb + noum", in Italian. (English translation can be revealed by clicking a button).
User's task is to enter "responce" - a corresponding Italian combination, using a verb and a pronoun (based on the English phrase).
There is a text field to type the answer to, and "Check" button.

Examples:

(phrase) → (response)
Compri il pane? → lo compro
Vedi Maria oggi? → la vedo
Ti piace la pizza? → mi piace la pizza
Mi porti un caffè? → ti porto un caffè
Mi dai il libro? → te lo do.
Dai la penna a Luca? → gliela do
Lei manda la lettera a Maria. → Gliela manda
La nonna dà un regalo ai bambini. → Gli dà un regalo.
Paolo scrive a Giulia. → Le scrive.

the word in phrase which needs to be replaced in the response with a pronoun should be underlined.

## Extra details

This project is a second part of the wider toolset for learning Italian. Look at project_preposizioni.md for the description of the first part. The codebase of that project is placed into "Preposizioni_Codebase". Reuse from that project these features:

* buttons to enter letters with diacritics
* mark phrases as "Learned" or postpone them
* keep the scope of points for the user
* mark correct and incorrect parts in the typed answer
* display notes when relevant for the current phrase (after the answer)
* under the main area, display tables of indirect, direct, combined pronouns
* repeat incorrectly answered phrases 

Also copy other features you consider relevant for this project.

## Reusability

Since this project is a continuation of the first project, organize the codebase to be extensible with other projects in the future (training typing tools for reflexive verbs, for passive voice, for questions, etc). 
# Implementation

Everything below describes how the requirements above are implemented. Keep it up to date when behaviour changes.

## Tech stack

Plain static pages: HTML, CSS and vanilla JavaScript. No build step, no dependencies, no server-side code. Tests and tools run with Node.js (no packages needed).

`Preposizioni_Codebase/` is the first project, kept only as a reference: it is not part of this site, not in this git repository (`.gitignore`) and must not be modified. Its features were ported into the shared core, and its trainer into `trainers/preposizioni/`.

## Layout

```
index.html, home.js     landing page: list of trainers, today's points, "How to use trainers"
notepad.png             the picture at the top of the landing page
config.js               site settings (SITE_CONFIG): points, postponing, exercise settings
trainers.js             the list of trainers (title, page, storage key, description)
core/                   shared by all trainers
  settings.js           reads config.js: Core.Settings.on("points") etc.
  text.js               answer normalisation, optional words, letter-by-letter diff, note markup
  session.js            choosing the phrases of a run, repeats of wrong answers
  progress.js           saved progress and daily points (one storage key per trainer)
  trainer.js            the whole trainer UI; the pack contract is documented at its top;
                        helpers for packs (choice, tagFrom, mount)
  subjects.js           subjects of conjugated phrases (I, you, he / she, ...), shared by
                        Preposizioni, the two Coniugazione and the two Riflessivi trainers
  trainer.css           shared styles (light and dark); the fonts (--font, --title-font) are set here
  fonts/                noto-sans-*.woff2 (text, with its licence noto-sans-OFL.txt),
                        mebinac-regular.otf (titles and headers)
trainers/pronomi/       the Pronomi trainer
  index.html            page shell + reference tables (direct, indirect, combined, word order)
  data.js               phrases and notes
  pack.js               turns data.js into trainer items and starts the trainer
trainers/preposizioni/  the Preposizioni trainer (ported from Preposizioni_Codebase)
  index.html            page shell + reference tables (simple and articulated prepositions)
  data.js               verbs, phrases, nouns, notes
  pack.js               builds every phrase x verb form and starts the trainer
trainers/coniugazione/  the Coniugazione trainer (regular verbs, present tense)
  index.html            page shell + reference tables (endings, spelling changes, verb list)
  data.js               verbs, notes
  pack.js               conjugates every verb x person and starts the trainer
trainers/irregolari/    the Coniugazione trainer for irregular verbs (present tense)
  index.html            page shell + reference tables (conjugation tables, patterns, compounds, verb list)
  data.js               verbs (with their forms; compounds point at their base verb), notes
  pack.js               every verb x person (compounds built from their base) and starts the trainer
trainers/riflessivi/    the Riflessivi trainer (reflexive verbs and verbs like piacere)
  index.html            page shell + reference tables (pronouns, reflexive verbs, verbs like piacere)
  data.js               verbs, phrases (English with placeholders per person), notes
  pack.js               every phrase x person (English filled in) and starts the trainer
trainers/riflessivi_passato/  the Riflessivi trainer in the passato prossimo
  index.html            page shell + reference tables (essere + participle, participles, verbs like piacere)
  data.js               verbs (irregular participles), phrases (English with placeholders per person), notes
  pack.js               every phrase x person (who the subject is, participle agreement) and starts the trainer
trainers/lei/           the "Dare del Lei" trainer (formal address)
  index.html            page shell + reference tables (tu and Lei, Lei present, formal imperative)
  data.js               English phrases with their formal Italian, notes
  pack.js               one item per phrase and starts the trainer
trainers/articoli/      the Articoli trainer (definite and indefinite articles)
  index.html            page shell + reference tables (definite, indefinite articles, nouns that surprise)
  data.js               nouns (singular and plural with their articles), notes
  pack.js               builds every noun x article kind x number and starts the trainer
tests/                  Node tests (load.js: shared setup) + a browser test
tools/                  stamp.js (cache busting), export-csv.js
```

Scripts on a trainer page load in this order: `config.js`, `core/settings.js`, `core/text.js`, `core/session.js`, `core/progress.js`, `core/trainer.js`, `core/subjects.js`, the trainer's `data.js`, then its `pack.js` (which ends with `Core.Trainer.mount(pack)`: starts the trainer in `#trainer`). The tests check the order.

## Trainer behaviour (core, same for every trainer)

- **Landing page:** a centred picture (`notepad.png`), the centred title "Italiano → A2" (A2 in green), the trainers (Italian name in blue, a short description without examples) with today's points, and a "How to use trainers" box (always shown, not collapsible, on the background of the trainers' notes) explaining the features common to all trainers: red/green letters, spaced repetition and hotkeys, repeats of mistakes, instant acceptance, accents, translations (with small square copies of the translate icon, and of the Learned icon in the "Mark as Learned" point). Its text is written in `index.html`. Wider than a phone (over 600px), the page is 840px wide instead of 560px, the trainers are in two columns of equal cards and "How to use trainers" is as wide as the list, with a centred heading and 14px above and below each point. A trainer's "How to answer" popup covers only what is specific to it; the tests check it does not repeat the general points.
- **Start screen:** today's points, the choices: study set (all non-learned / only postponed / only due for a repeat; counts shown, empty sets disabled), number of phrases (a slider from 5 to 25, default 7, its value shown next to the label; when the chosen set has fewer phrases, the run takes them all and the label says "only N left") and the trainer's own filter (Pronomi: Mixed / Direct / Indirect / Combined; Preposizioni: Mixed / Infinitive only / Present tense only; Coniugazione: Mixed / -are / -ere / -ire verbs; Irregolari: Mixed / Essential / Modal / -go verbs / Contracted / Vowel change / Other; both Riflessivi trainers: Mixed / Reflexive verbs / Verbs like piacere; Dare del Lei: Mixed / Verbs / Reflexive verbs / Pronouns / Possessives / Courtesy phrases; Articoli has two: Article Mixed / Definite only / Indefinite only and Number Mixed / Singular only / Plural only; an item must match both; hidden with `exercise_settings: false`, see Site settings), and the trainer's options if it has any (see Answer checking). Button: Start (centred), and under it the overall progress (learned phrases, correct answers, mistakes).
- **Top bar** (every trainer screen): square gray icon buttons in the card's corners. Top left: ← back to the list of trainers (`homeHref`). Top right: a green "?" (How to answer, on every screen), then, on the start screen only, an eye (See all phrases) and an eraser (Reset progress: asks for confirmation, also erases points; start-screen options are kept), and during a run a red ✕ (Stop). In the middle, after a right answer: a big green check mark. Each icon button has its name as tooltip and screen-reader label.
- **How to answer:** the "?" button opens a modal popup with the trainer's `howTo` text and a Close button under it (Esc or a click outside also close it; focus returns to "?"). While it is open, the answer hotkeys do nothing.
- **A run:** phrases due for a repeat come first; otherwise the order is random. The prompt shows the words to work on underlined (Pronomi), or English nouns as buttons that reveal the Italian noun (Preposizioni), or the English verb as a button that reveals the Italian infinitive (both Coniugazione and both Riflessivi trainers), or an English phrase whose key word is a button that reveals the Italian word (Dare del Lei), or the bare Italian noun (Articoli). During a run the trainer's title is hidden. A square translate button at the right of the prompt shows / hides the translation when the item has one (Pronomi, Articoli); it is shown anyway after the answer. A coloured tag (pronome diretto / indiretto / pronomi combinati; modo Infinito / tempo Presente; verbo in -are / -ere / -ire; determinativo / indeterminativo · singolare / plurale) is shown above the prompt (not in Irregolari, the Riflessivi trainers and Dare del Lei: the group would give the pattern away).
- **Answer checking:** as soon as the typed text is a correct answer, the field turns green, the green check mark appears in the top bar ("Corretto!" is announced to screen readers) and "Next" appears (no auto-advance). Check / Next sit 50px under the answer area. A pack can offer the start-screen option "Accept the answer only after Enter or “Check”" (`waitForCheck`, both Coniugazione trainers, ticked by default): ticked, a correct answer is accepted only on Enter / Check, so the ending cannot be found by trial until the field turns green. A pack can also offer answer buttons (`choices`, Articoli only: "Choose the article with buttons instead of typing", ticked by default): ticked, the field, accent buttons and Check are replaced by one button per option (the options can depend on the item: Articoli shows il, lo, l', la, i, gli, le for a definite item and un, uno, un', una, dei, degli, delle for an indefinite one); a click answers with the composed text ("l'" + "amico" → "l'amico"), which is checked like a typed answer. The buttons are then locked, the chosen one outlined, right ones green and a wrong choice red; the answer is shown in the field (green) or in the letter-by-letter review. Both choices are saved with the trainer's progress. Otherwise "Check" (or Enter) replaces the field by the typed text marked letter by letter against the closest accepted answer: right letters green, wrong or extra letters red, missing letters as red underscores; then the "Correct answer:" line. Comparison ignores capitals, extra spaces, the final `.` `?` `!` and curly vs straight apostrophes; accents count. A pack can name words that are marked as a whole (`wholeWordsFor`; Pronomi and both Riflessivi trainers: the pronoun, Preposizioni: the prepositions, Dare del Lei: the formal word, La / Le / Suo / the verb form): when what was typed in place of one is wrong, all its letters are red ("dal" for "al": **dal** all red, not just the d; "la" for "lo"). Only the last occurrence of such a word in the answer counts ("la mamma **la** prepara").
- **After every answer:** a breakdown line when relevant ("**gliela** = gli / le + la", "**dei** = di + i", "**finiscono** = fin- + -isc- + -ono"), the usage notes that apply ("Note: …"), the phrase's own statistics, the Learned button (a ticked-checkbox icon in the Next row, at the right border: never offered again) and the buttons Repeat in 1 day / in 3 days / in 5 days under the notes (not with `postpone: false`, see Site settings); they go straight to the next phrase.
- **Hotkeys** (only after answering): `E` learned, `1` / `2` / `3` repeat in 1 / 3 / 5 days, `Enter` next.
- **Accent buttons** (à è é ì í ò ó ù ú) insert the letter at the cursor and keep the focus in the field.
- **Repeats in a run:** a wrongly answered phrase comes back twice, 2 and 6 places later (clamped to the end); the run grows by 2. Answers to repeats count like any other but never schedule more repeats. Marking the phrase Learned cancels its remaining repeats; postponing does not.
- **Stop** (red ✕ in the top bar) leaves the run at once (answers given so far are saved). **Result screen:** percentage, "n of m correct", overall progress; "Try again" starts a new run with the same settings (or goes to the start screen if that set is now empty), "Main page" opens the list of trainers (the landing page).
- **See all phrases:** every phrase with its translation, answer(s) and status; filter (non-learned, postponed, due, learned, everything) and search (prompt, translation, answers).

## Font

Text uses **Noto Sans** (`--font`; monospace for the hotkey labels and the green / red examples), from `core/fonts/noto-sans-{regular,bold,italic,bold-italic}.woff2`, so it looks the same on every device. They are Latin subsets of the four styles (about 30 KB each: printable ASCII, Latin-1, Latin Extended-A, common punctuation, €, and every other character the pages and data use), made with `pyftsubset` from fonttools; its licence (SIL OFL 1.1) is `core/fonts/noto-sans-OFL.txt`, which must ship with them. Noto Sans has no arrows or ≠ (← → ≠): those come from the system fonts after it. If new data uses characters outside the subset (Greek, Cyrillic, symbols), they fall back to the system font too; re-run the subset to include them. Titles and headers use **Mebinac** (`--title-font`: `h1`, `h2`, the trainer names on the main page, the reference panes' headers, and the intro lines `p.lead`: the main page's, centred, and each trainer's start-screen intro and result line, aligned left), from `core/fonts/mebinac-regular.otf`, loaded by `@font-face` in `core/trainer.css`. It has one regular weight, so bold is drawn by the browser, and it lacks a few characters (→ ≠ … – —), which come from the next fonts of `--title-font`. The tests check the file exists and loads, and which elements use it.

## Site settings (`config.js`)

`config.js` sets `SITE_CONFIG` for the landing page and every trainer (each page loads it first, then `core/settings.js`, which reads it: `Core.Settings.on(name)`). Every setting is on unless set to `false`; a missing file or key means on. After editing it, run `node tools/stamp.js`.

- `points: false`: no points are counted, and "Today's points" disappears from the landing page, the trainer cards and the start screens. Points saved earlier are kept and show again when it is set back to `true`; answers still count in the statistics.
- `postpone: false`: after an answer only **Learned** is offered (hotkeys `1` / `2` / `3` do nothing); the start screen hides the Study choice (all non-learned phrases are studied), the list has no Postponed / Due filter, statuses show no repeat date, and due phrases no longer go first in a run. The landing page's "Spaced repetition" point is replaced by "Mark as Learned" and "Hotkeys" ones. Saved repeat dates are kept and count again when it is set back to `true`.
- `exercise_settings: false`: the start screen shows none of the trainer's own filters (Mixed / Direct / …, Mixed / Infinitive only / …, Article and Number, …) and every run is "Mixed": all items of the trainer. The other start-screen choices (Study set, number of phrases, Checking, Answering) stay.

## Points and saved progress

Each correct answer is 1 point, counted per local calendar day (unless turned off, see Site settings). Progress is saved in `localStorage`, one key per trainer (`pronomi.progress.v1`, `preposizioni.progress.v1`, `coniugazione.progress.v1`, `irregolari.progress.v1`, `riflessivi.progress.v1`, `riflessivi_passato.progress.v1`, `lei.progress.v1`, `articoli.progress.v1`): per phrase id the number of correct / wrong answers, the learned flag and the due date; plus `points: {"YYYY-MM-DD": n}` and optionally `settings: {waitForCheck: bool, useChoices: bool}` (start-screen options; kept by Reset progress). The landing page adds up today's points of all trainers. Everything still works when `localStorage` is unavailable (nothing is remembered and the start screen says so).

Phrase ids default to the prompt text without brackets, so editing a prompt resets that phrase's progress; give the entry an explicit `id` to keep it. If the storage format changes, bump the key (`.v2`) or add a migration in `core/progress.js`.

## Pronomi data (`trainers/pronomi/data.js`)

```js
{ cat: "combined", it: "[Mi] dai [il libro]?", en: "Will you give me the book?",
  a: "te lo do", p: "te lo", s: "io", tags: ["swap"] }
```

- `cat`: `direct`, `indirect` or `combined`.
- `it`: the Italian prompt; `[...]` marks the underlined words (to replace with a pronoun, or a pronoun whose person/form changes).
- `en`: the English translation.
- `a`: the main answer, with the pronoun **before** the verb. `(...)` marks optional words. Convention: objects that are not replaced stay (required: "ti porto un caffè"); time and place words may be optional ("la vedo (oggi)").
- `p`: the pronoun as written in the main answer ("lo", "l'", "gli", "te lo", "gliela"). It drives the tags, the breakdown line and the checks.
- `alt`: other accepted answers: the attached form with modal verbs ("voglio comprarla"), `loro` after the verb ("mando loro un messaggio").
- `s`: optional subjects accepted at the start of the answer ("io", `["lui", "Paolo"]`).
- `tags`: extra tags for notes: `swap` (a question whose underlined mi/ti/ci/vi changes person), `piacere`, `modal`, `loro`, `group`, `article`, `direct-verb`, `a-verb`.
- `id`: optional stable id.

Answers to questions are also accepted with "sì" / "sì," in front. Statements keep their person; questions to *tu* / *voi* are answered as *io* / *noi*. After a wrong answer, a wrong pronoun (the words of `p`) is marked red as a whole; a pronoun attached to the verb ("comprarla") stays letter by letter.

**Notes:** `{ text, for: [tags] }`; `text` supports `**bold**` and `*italic*`. Every entry has the tags `<cat>` and `<cat>:<p>` (e.g. `combined:gliela`) plus its own `tags`; a tag ending in `*` matches by prefix (`combined:glie*`). All notes that apply are shown. Every entry must get at least one note.

The tests enforce the conventions (see Tests). When adding phrases, run them: they point at the exact entry and rule.

## Subjects (`core/subjects.js`)

Preposizioni, the two Coniugazione trainers and the two Riflessivi trainers share the subjects of conjugated phrases: English subject → Italian person, plus the subject pronouns accepted (optionally) before the answer: I = io, you = tu, he / she = lui (pronoun *lui* / *lei*), we = noi, y'all = voi, they = loro. He and she share a person, so they take turns between source entries (`forEntry(index)`: entry 0 gets "he", entry 1 "she", …) instead of doubling the items. `withPronouns` adds the pronoun variants to the accepted answers, `englishVerb` picks the English verb form (`en`: [base, third person], plus the first person when it differs: `["are", "is", "am"]`), `HOW_TO` holds the two "How to answer" lines about subjects.

## Preposizioni data (`trainers/preposizioni/data.js`)

Same format as in the first project (sets `PREPOSIZIONI_DATA`), except the subjects, which are in `core/subjects.js`:

- `verbs`: infinitive → `en: [base, 3rd person]` and the six present-tense forms `pres`.
- `phrases`: `{ v: "andare", it: "al cinema", en: "to the cinema" }`; `ev` overrides the English verb (fare → have / take), `alt: [{ v, it? }]` adds other accepted verbs / phrases (abitare ↔ vivere).
- `nouns`: per English phrase, the `[english, italian]` nouns that become gloss buttons (bare noun, no article).
- `notes`: `{ text, for: [{ v, it? }] }`; without `it` a note covers every phrase of the verb.

Every entry gives one infinitive item and one per person (121 entries → 847 items). Item ids are `verb|phrase|person` (`inf` for the infinitive), exactly as in the first project, and the storage key is the same, so progress saved by the old page on the same origin carries over. Changing a phrase's `v` or `it` resets its progress. The breakdown line explains articulated prepositions (al, dei, nell', …). After a wrong answer, a wrong preposition (simple or articulated, in the phrase, not the verb: *dai* is also a form of *dare*) is marked red as a whole.

The tests check: verbs complete; every noun found in both languages; possessives kept; alternatives valid; every articulated form used and explained; unique ids and prompts; notes point at existing phrases, apply somewhere, and every phrase gets at least one; phrases with an apostrophe get a note about elision (one that mentions "apostrophe" or "elide").

## Coniugazione data (`trainers/coniugazione/data.js`)

Regular verbs, *modo indicativo, tempo presente* (sets `CONIUGAZIONE_DATA`):

- `verbs`: `{ v: "scrivere", en: ["write", "writes"] }`; `isc: true` for -ire verbs with -isc- (finire). The forms are not listed: `pack.js` builds them from the infinitive's ending (`ENDINGS`), adds -isc- for io / tu / lui / loro, an `h` for -care / -gare before i (cerchi), and writes one i for -iare (studi). Only regular verbs fit; the English base form must be unique (it is the prompt).
- `notes`: `{ text, for: [tags] }`. Item tags: group (`are`, `ere`, `ire`, `isc`), person (`p:noi`), verb (`v:leggere`), spelling (`hard`, `iare`).

Every verb gives one item per person (30 verbs → 180 items). Ids are `verb|person` (`scrivere|tu`). The prompt is "You write"; the answer the verb alone (`scrivi`), optionally with the subject pronoun. Title: "Coniugazione (Presente Regolare)", English name "Regular Present Tense". The answer is accepted only on Enter / Check by default (`waitForCheck: true`).

The tests check: the forms of one verb of every pattern against a hand-written table; every form keeps its stem, never has "ii", -care / -gare keep the h; about 30 verbs from every group; unique English verbs, ids and prompts; filter, tags, breakdown; notes point at existing tags, every item gets the note on its group's endings and on its spelling change.

## Irregolari data (`trainers/irregolari/data.js`)

Verbs irregular in the *presente indicativo* (sets `IRREGOLARI_DATA`); the trainer's title is "Coniugazione (Presente Irregolare)", English name "Irregular Present Tense", storage key `irregolari.progress.v1`:

- `verbs`: `{ v: "venire", en: ["come", "comes"], family: "go", forms: ["vengo", "vieni", "viene", "veniamo", "venite", "vengono"] }`. `en` may add the first person (`["are", "is", "am"]`, with `inf: "be"`, the English infinitive for the lists). `alt` gives other correct forms by person (`dovere`: `{ io: ["debbo"], loro: ["debbono"] }`), accepted and shown as alternatives. `tags`: pattern tags for the notes (`gliere`, `urre`, `orre`, `arre`).
- Compounds: `{ v: "ottenere", en: [...], like: "tenere" }`. `pack.js` (`resolve`) builds their forms, alternatives, family and tags from the base verb by changing the prefix (the part before the infinitives' common ending: tengo → ot + tengo; apparire → scomparire: appaio → scom + paio). *rifare* is written out (*rifà* takes an accent *fa* has not).
- Families (the start-screen filter; no tag is shown): `essential` (essere, avere, andare, fare, dare, stare, sapere), `modal`, `go` (-g- in io and loro: venire, tenere, salire, -gliere, …), `contracted` (dire, bere, -urre, -orre, -arre), `vowel` (uscire, morire, sedere, udire, cuocere), `other` (piacere, tacere, apparire, parere, cucire, riempire, compiere).
- `notes`: `{ text, for: [tags] }`. Item tags: the family, the person (`p:noi`), the verb (`v:venire`), the base verb of a compound (`like:venire`), the pattern tags.

71 verbs (33 compounds) → 426 items, one per person. Ids are `verb|person`; prompts and answers as in Coniugazione ("You come" → *vieni*). The breakdown line explains compounds ("**ottengo** = ot- + tengo (tenere)"). Left out on purpose: rare or defective verbs with competing forms (*nuocere, dolere, solere, giacere, soddisfare, disfare*).

The tests check: compounds against hand-written forms (and their alternatives, family, tags); a broken compound is reported; every verb has six forms with the endings all verbs share (io -o, tu -i, noi -iamo, voi -te, loro -no), accents only on a final vowel of lui, no regular verb and none of the regular trainer's verbs; unique English verbs, ids and prompts; prompts with am / are / is; accents and alternative forms; filter, no tag, breakdown; notes point at existing tags and name their verb, every item has notes and every verb a note on its own pattern besides its family's.

## Riflessivi data (`trainers/riflessivi/data.js`)

Reflexive verbs (*mi lavo le mani*) and verbs like *piacere* (*mi piace la pizza*, *mi serve una penna*) in the present tense (sets `RIFLESSIVI_DATA`); title "Verbi riflessivi", English name "Reflexive Verbs", storage key `riflessivi.progress.v1`. The user sees an English phrase and types the Italian. (Requested as "passive verbs"; the real passive voice, *viene mangiato*, is not part of it.)

- `verbs`: by infinitive. A reflexive verb (`-rsi`): `forms` (the six forms without the pronoun), optional `alt` by person (`sedersi`: *seggo*), `irregular: true` when the forms are not the regular ones (`sedersi`, `farsi`), `isc: true` for -isc- verbs. A verb like piacere: `sg` / `pl` (*piace* / *piacciono*).
- `phrases`: `{ kind: "refl" | "ind", v, en, ev, it, itAlt?, n?, enPl?, tags?, id? }`. `en` is filled per person: `{S}` subject, `{V}` the English verb `ev` (conjugated as in `core/subjects.js`; `["are", "is", "am"]` for "be"), `{P}` possessive (*y'all's* when the phrase has no `{S}`), `{O}` object pronoun, `[words]` the verb as written ("My head [hurts]"). `{V}` and `[words]` become the button that reveals the infinitive. `enPl`: English for plural subjects ("Our heads hurt"). `it`: the Italian after the verb (may be empty), `itAlt`: other correct Italian for it (accepted, not shown). `n` (like piacere only): `sg` / `pl`, the number of the thing, which the verb agrees with.
- Answers: reflexive = reflexive pronoun (mi, ti, si, ci, vi, si) + form + `it`; also accepted with the subject pronoun (*io mi lavo*) and elided (*m'alzo*; *c'* only before e / i). Like piacere = indirect pronoun (mi, ti, gli for he, le for she, ci, vi, gli) + `sg` / `pl` form + `it`; also accepted with the stressed pronoun (*a me piace*) and, for *loro*, *piace loro*. The breakdown line names the pronoun and the agreement ("**gli piacciono** = gli (to him) + piacciono (plural: i film)"); a wrong pronoun is red as a whole.
- `notes`: `{ text, for: [tags] }`. Item tags: the kind (`refl`, `ind`), kind and person (`ind:lui`), the person (`p:noi`), the verb (`v:lavarsi`), the number (`sg`, `pl`, like piacere only) and the phrase's tags (`body`: article instead of a possessive, `general`, `inf`, `prep`, `month`).

47 phrases → 282 items, one per person (he / she take turns). Ids: `verb|it|person` (`verb|person` when `it` is empty).

The tests check: the examples of the request; answers and prompts per person (gli / le for he / she, *y'all's*, `enPl`); accepted variants and what is not accepted (*io mi piace*, *mi piacciono la pizza*); breakdown, whole-word pronoun, filter, no tag; every regular reflexive verb agrees with the regular trainer's conjugation; every verb used, valid kinds and numbers, the person shows in every English template and it has a verb button; unique ids and prompts; notes point at existing tags and name their verb, every item gets the note on its construction (and on agreement for verbs like piacere).

## Riflessivi passato data (`trainers/riflessivi_passato/data.js`)

The same two constructions in the *passato prossimo* (sets `RIFLESSIVI_PASSATO_DATA`); title "Verbi riflessivi (Passato Prossimo)", English name "Reflexive Verbs: Past Tense", storage key `riflessivi_passato.progress.v1` (folder and key with `_`: the tests derive the data's global from the folder name). Both take *essere*: reflexive = pronoun + *essere* + participle agreeing with the **subject** (*mi sono lavata le mani*); like piacere = indirect pronoun + *è* / *sono* + participle agreeing with the **thing** (*mi è piaciuta la pizza*, *mi sono piaciuti i musei*).

- `verbs`: by infinitive; `-rsi` = reflexive, any other = like piacere. The participle follows the rule (-are → -ato, -ere → -uto, -ire → -ito) unless `pp` gives it (*messo, fatto, iscritto, perso, chiesto, accorto, piaciuto, dispiaciuto*); `ppAlt`: other correct participles (*perduto*), accepted and shown as alternatives.
- `phrases`: `{ kind, v, en, enPl?, ev, it, itAlt?, obj?, g?, n?, agreesWith?, tags?, id? }`, placeholders as in Riflessivi (`{S}`, `{V}`, `{P}`, `{O}`, `[words]`). `ev` is the English past: one form for everyone (`"washed"`) or `[you / we / they, he / she, I]` (`["were wrong", "was wrong", "was wrong"]`). Like piacere: `g` / `n`, gender and number of the thing; `agreesWith`, what the participle agrees with when it is not `it`, for the breakdown line ("an infinitive"). Reflexive: `obj` (`mpl` / `fpl`), a plural direct object the participle may also agree with (*mi sono lavate le mani*: accepted, not shown); a reflexive phrase must have `{S}`.
- **Who the subject is:** the participle of a reflexive verb agrees with the subject, which English does not show, so the prompt says it after the subject: "I (man)", "You (woman)", "We (women)", "They (men)" (masculine plural also covers a mixed group). He / she show it already. The persons take turns between man and woman (entry index + person index), so every ending comes up for every person; only the shown one is accepted.
- Answers: also accepted with the subject pronoun (reflexive: *io mi sono lavato*), with `itAlt`, with the stressed pronoun (*a me è piaciuta*) and, for *loro*, *è piaciuta loro*. The breakdown line names the pronoun, *essere* and the agreement ("**mi sono lavata** = mi (myself) + sono (essere) + lavata (lavarsi: feminine singular, like the subject)"); a wrong pronoun is red as a whole, a wrong ending is one red letter.
- `notes`: `{ text, for: [tags] }`. Item tags: kind, kind and person (`ind:loro`), person, verb, kind and agreement (`refl:fpl`, `ind:msg`), `obj`, and the phrase's tags (`body`, `prep`, `month`, `inf`).

47 phrases → 282 items. Ids: `verb|it|person` (`verb|person` when `it` is empty).

The tests check: every participle against a hand-written table, and `pp` only when irregular; the examples (and what is not accepted: wrong ending, *avere*, the present, a singular object's agreement); prompts and answers per person; every reflexive prompt shows who the subject is and the participle agrees with it; every ending comes up for every person; gli / le; accepted variants; breakdown, whole-word pronoun, one red letter for a wrong ending, filter, no tag; data fields valid, every verb used in its kind, unique ids and prompts, every agreement of the thing used; notes point at existing tags and name their verb, every item gets the notes on its construction and on agreement, every irregular participle is given by a note.

## Dare del Lei data (`trainers/lei/data.js`)

Formal address to one person (sets `LEI_DATA`); title "Dare del Lei", English name "Formal Address", storage key `lei.progress.v1`. The user sees an English phrase (every "you" is formal) and types the formal Italian: "Where do you live?" → *Dove abita?*.

- `entries`: `{ cat, en, a, alt?, k, inf?, tags?, id? }`. `cat`: `verb` (present tense, third person singular), `refl` (*si*), `pron` (*La*, *Le*, *glielo*), `poss` (*Suo / Sua / Suoi / Sue*), `imp` (formal imperative and courtesy phrases: *Scusi*, *Mi dica*, *Si accomodi*, *ArrivederLa*). `en`: the English, `[word|italiano]` becomes a button that reveals the Italian word. `a`: the answer as a sentence (capital, final `.` `?` `!`); `alt`: other correct answers (shown). `k`: the formal word of the answer (verb form, *si*, *La*, *Le*, *Suo*, …): marked red as a whole when wrong, explained by the breakdown line (`WORDS` in `pack.js` for pronouns and possessives; verbs: "**abita** = abitare: third person singular, the form for Lei"; imperatives: "formal imperative (for Lei)") and picks notes (`k:le`). `inf`: the infinitive of `k`. Tags: `irr`, `isc`, `adj`, `modal`, `piacere`, `family`, `elision`, `age`, `sta`, `imp-irr`, `imp-pron`.
- Also accepted (`acceptedAnswers`): every answer without its commas; for `verb` and `refl`, with *Lei* in front or, for a question, at the end (*Lei parla inglese?*, *Dove abita Lei?*). Capitals never count (*Le* = *le*), as everywhere.
- `notes`: `{ text, for: [tags] }`; entry tags: `cat`, `k:<k in lower case>`, `v:<inf>` and its own tags.

64 entries → 64 items (one each); ids are the English prompt without the brackets.

The tests check: the examples and what is not accepted (the *tu* forms); *Lei* only for verbs; commas and capitals; whole-word marking of *ti* for *Le*, *tuo* for *Suo*, *scusa* for *scusi*; breakdown, filter, no tag, no translation; every `k` is a word of its answer; no informal form in any answer; answers are sentences; well-formed glosses and a "you" in the English (imperatives aside); regular present forms (-a / -e / -isce) unless tagged `irr`, imperatives in -i (-are) / -a (-ere, -ire) unless tagged `imp-irr`; unique ids and prompts; at least 6 entries per group and every formal pronoun and possessive practised; notes point at existing tags, every item gets a note and its group's general note.

## Articoli data (`trainers/articoli/data.js`)

Definite and indefinite articles of nouns (sets `ARTICOLI_DATA`):

- `nouns`: `{ sg: "la vespa", pl: "le vespe", en: ["wasp", "wasps"], tags? }`, each form written with its definite article (`l'amico`, no space). The gender is read from the articles (l' → the plural decides). The indefinite articles are not in the data: `pack.js` gives them by the rules (`ruleIndefinite`: un / uno / un' / una, plural dei / degli / delle). `tags` mark nouns a note explains: `ma` (il problema), `fo` (la mano), `short` (la foto), `foreign` (il film), `accent` (la città), `irr` (l'uomo).
- `notes`: `{ text, for: [tags] }`. Item tags: `<gender>:<start>` for a definite item (`m:cons`, `m:lo`, `m:vowel`, `f:cons`, `f:lo`, `f:vowel`; `lo` = s + consonant, z, gn, ps, pn, x, y), `ind:<gender>:<start>` for an indefinite one, the number (`sg`, `pl`), kind and number (`def:pl`, `ind:pl`), `h` (silent h), `alcuni` and the noun's own tags.

Every noun gives four items: definite and indefinite, singular and plural (60 nouns → 240 items). Ids: `<singular noun>|sg` / `|pl` for definite items (unchanged since the trainer had only those, so saved progress stays), `|sg|ind` / `|pl|ind` for indefinite ones (`vespa|pl|ind`). The prompt is the bare noun ("vespe"); a plural that looks the same as its singular is shown as "(alcuni) film" (always *alcuni*, whatever the gender, so the prompt does not give the gender away), and "alcuni" is not part of the answer. The tag names the kind of article and the number ("indeterminativo · plurale"), the translation is the English noun; the answer is the noun with its article ("le vespe", "delle vespe", "un'amica"). The apostrophe counts: "l' amico", "lamico", "lo amico", "un'amico", "un amica" are wrong (a curly apostrophe is accepted). The breakdown line says what the article is used for ("**un'** = feminine singular, before a vowel (una → un')").

The tests check: every definite article in the data agrees with the rules in `pack.js` (`ruleArticle`: gender, number and how the noun starts), and both rules against a hand-written table; invariable nouns carry `short` / `foreign` / `accent` and only they, and only their plurals get "(alcuni)"; masculine in -a / feminine in -o are tagged; every article and every kind of start used; unique ids, prompts and translations within each kind; exactly one answer button right per item; notes point at existing tags, every item gets the note on its rule, the indefinite plural and its special tags, and never a rule note of the other kind.

## Adding a trainer

1. Create `trainers/<name>/` with `data.js` (sets a global with the data), `pack.js` and `index.html`. Copy the Pronomi files as a starting point.
2. In `pack.js`, build the pack object described at the top of `core/trainer.js`: `title`, `titleEn` (English name, shown smaller and gray in parentheses after the title, which is blue, on the trainer's page, on a line of its own and without the parentheses when the title has more than two words; the list of trainers shows only `title`), `lead`, `howTo`, `storageKey` (`"<name>.progress.v1"`), `items` (each with a stable `id`, `parts`, `translation`, `answer`, `alternatives`, `accepted`), and optionally `filter` (one choice or an array of them), `tagFor`, `notesFor`, `breakdownFor`, `wholeWordsFor`, `waitForCheck`, `choices`, `homeHref` (default `"../../index.html"`). Shared helpers: `Core.Trainer.choice(legend, table, field)` and `Core.Trainer.tagFrom(table, field)` build a "Mixed / X only" filter and the tag from one table of categories (`{ key: { label, tag, cls } }`); `Core.Text.notesByTags(notes, item.tags)` picks the notes for tag-based notes (a pattern ending in `*` matches by prefix); `Core.Subjects` gives the subjects for conjugated phrases. Export `{ pack }` via `module.exports` (used by the tools and tests) and end the file with `Core.Trainer.mount(pack)` (starts the trainer in the browser, does nothing in Node).
3. In `index.html`, load the scripts in the order given above and put the reference tables in `<section class="panes">` under `<main class="card" id="trainer">`.
4. Add the trainer to `trainers.js` (same `storageKey` and `title` as the pack).
5. Add `tests/<name>.test.js` for its data, run `node tools/stamp.js`, then `node tests/run.js`.

## Running locally

Open `index.html` directly in a browser, or serve the folder (closer to production; needed for the browser test):

```
python3 -m http.server 8000    # then open http://localhost:8000
```

## Tests

`node tests/run.js` runs everything. The Node tests share their setup in `tests/load.js`: it loads the core in page order (without `config.js`, so every setting is on) and a trainer's data and pack (`trainer("pronomi")`), and collects data problems (`fail`) to report at the end (`done`).

- `tests/core.test.js`: site settings, normalisation, optional words, letter diff (and words marked as a whole), notes by tags, run selection, repeats, saved progress and points, study-set and list modes, the pack helpers (filter, tag, mount) and the subjects.
- `tests/pronomi.test.js`: pack logic (including a wrong pronoun marked as a whole) and the data: every entry valid; unique ids and translations; underlined words replaced; l' only before a vowel; `swap` / `modal` / `loro` tags consistent with the phrase; answer formatting; every tag has a note and every entry gets one; every pronoun and combined family covered; the AGENTS.md examples accepted as written. Each data check is also tested against a deliberately broken entry.
- `tests/preposizioni.test.js`: item building (prompts, glosses, ids, answers and alternatives, verb-form filter, tags), notes, breakdown, wrong prepositions marked as a whole, and the data checks listed above.
- `tests/articoli.test.js`: article rules (definite and indefinite), item building (prompts with "(alcuni)", ids, answers and the apostrophe, both filters, tags, answer buttons), breakdown, notes, and the data checks listed above.
- `tests/coniugazione.test.js`: conjugation, item building (prompts, glosses, ids, answers, filter, tags), breakdown, notes, and the data checks listed above.
- `tests/irregolari.test.js`: compounds, item building, breakdown, notes, and the data checks listed above.
- `tests/riflessivi.test.js`: item building (English per person, answers, accepted variants), breakdown, whole-word pronoun, notes, and the data checks listed above.
- `tests/lei.test.js`: items, accepted variants (Lei, commas, capitals), whole-word marking, breakdown, filter, notes, and the data checks listed above.
- `tests/riflessivi_passato.test.js`: participles, agreement, item building, accepted variants, breakdown, marking, notes, and the data checks listed above.
- `tests/site.test.js`: pages and their files exist, `config.js` valid, script order, storage keys match, reference tables complete (Pronomi pronouns, Preposizioni articulated grid, Coniugazione endings table and verb list, Irregolari conjugation table (every base verb, exactly its forms), compounds and verb list, Riflessivi pronouns and verb tables, Riflessivi passato essere table, participles and verbs like piacere, Dare del Lei present and imperative tables, Articoli definite and indefinite tables), `?v=` stamps up to date, CSV export.
- `tests/browser.js`: serves the project and runs `tests/browser.html` in headless Chromium / Chrome (skipped if none is installed; `CHROME=/path` picks one). It drives the real pages: top bar (square buttons in the corners, the "How to answer" popup), filters, translation, noun and verb glosses, wrong and right answers (a wrong pronoun / preposition red as a whole), repeats, hotkeys, the "only after Enter or Check" option, the irregular verbs (family filter, conjugation table, wrong answer and repeats), Riflessivi (filter, verb button, wrong pronoun red as a whole, subject pronoun and stressed form accepted), Riflessivi passato (who the subject is in the prompt, a wrong ending as one red letter, the note on agreement, subject pronoun and stressed form accepted), Dare del Lei (pronoun filter, word button, an informal *ti* red as a whole, lower case and *Lei* accepted), answer buttons (wrong and right choice, typing when unticked), points (per trainer and on the landing page), list, Learned, Stop, "Main page" (opens the list of trainers), accents, phone width. Its runs are 1–3 phrases long: the test lowers the slider's minimum on its copy of the page (`h.count(n)`). Pages are loaded with their `config.js` replaced by fixed settings (everything on), so the local `config.js` does not affect the results; a last pass runs with every setting off (no points counted or shown, only Learned offered, no filters). `tests/browser.html` can also be opened from a local server; it backs up and restores the saved progress of every trainer.

## Cache busting

After changing any `.js` or `.css` file, run `node tools/stamp.js`. It appends a content hash to every local script/stylesheet link of the landing page and every trainer page (`pack.js?v=049570cc`), so browsers never keep a stale copy. The tests fail when stamps are out of date. Never edit the `?v=` values by hand.

## CSV export

`node tools/export-csv.js` writes `<trainer>.csv` for every trainer to the project root; `node tools/export-csv.js pronomi out.csv` exports one. Columns: phrase, translation (empty for Preposizioni), correct answer(s) (" / "-separated), notes (plain text, " | "-separated). UTF-8 with BOM for Excel. Generated files, not part of the site.

## Deploying

Copy these to any static host (GitHub Pages, Netlify, nginx/Apache folder, S3, ...), keeping the folder structure:

`index.html`, `home.js`, `trainers.js`, `config.js`, `notepad.png`, `core/`, `trainers/`

Do not deploy `tests/`, `tools/`, `Preposizioni_Codebase/`, `*.csv` or the `.md` files. Before every deploy run `node tools/stamp.js`, then `node tests/run.js`.

- Saved progress is tied to the site's origin (protocol + domain + port): moving the site starts everyone with empty progress.
- `index.html` pages have no stamp themselves; make sure the host does not cache them for long (most static hosts revalidate HTML). If a browser still shows an old version, hard-reload once (Ctrl+Shift+R).
