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
index.html, home.js     landing page: list of trainers, today's points, "How training works"
trainers.js             the list of trainers (title, page, storage key, description)
core/                   shared by all trainers
  text.js               answer normalisation, optional words, letter-by-letter diff, note markup
  session.js            choosing the phrases of a run, repeats of wrong answers
  progress.js           saved progress and daily points (one storage key per trainer)
  trainer.js            the whole trainer UI; the pack contract is documented at its top
  trainer.css           shared styles (light and dark)
trainers/pronomi/       the Pronomi trainer
  index.html            page shell + reference tables (direct, indirect, combined, word order)
  data.js               phrases and notes
  pack.js               turns data.js into trainer items and starts the trainer
trainers/preposizioni/  the Preposizioni trainer (ported from Preposizioni_Codebase)
  index.html            page shell + reference tables (simple and articulated prepositions)
  data.js               verbs, phrases, nouns, notes
  pack.js               builds every phrase x verb form and starts the trainer
tests/                  Node tests + a browser test
tools/                  stamp.js (cache busting), export-csv.js
```

Scripts on a trainer page load in this order: `core/text.js`, `core/session.js`, `core/progress.js`, `core/trainer.js`, the trainer's `data.js`, then its `pack.js` (which starts the trainer in `#trainer`). The tests check the order.

## Trainer behaviour (core, same for every trainer)

- **Landing page:** the trainers with today's points, and a collapsible "How training works" box (collapsed by default) explaining the features common to all trainers: spaced repetition and hotkeys, repeats of mistakes, red/green letters, instant acceptance, accents, translations. A trainer's "How to answer" box covers only what is specific to it; the tests check it does not repeat the general points.
- **Start screen:** a collapsible "How to answer" box (collapsed by default), today's points, overall progress (learned phrases, correct answers, mistakes), and the choices: study set (all non-learned / only postponed / only due for a repeat; counts shown, empty sets disabled), number of phrases (default 7, max 50, capped at what is available) and the trainer's own filter (Pronomi: Mixed / Direct / Indirect / Combined; Preposizioni: Mixed / Infinitive only / Present tense only). Buttons: Start, See all phrases, Reset progress (asks for confirmation, also erases points).
- **A run:** phrases due for a repeat come first; otherwise the order is random. The prompt shows the words to work on underlined (Pronomi), or English nouns as buttons that reveal the Italian noun (Preposizioni). "Show translation" reveals the translation when the trainer has one (Pronomi); it is shown anyway after the answer. A hint line and a coloured tag (pronome diretto / indiretto / pronomi combinati; modo Infinito / tempo Presente) are shown above the field.
- **Answer checking:** as soon as the typed text is a correct answer, the field turns green and "Next" appears (no auto-advance). Otherwise "Check" (or Enter) replaces the field by the typed text marked letter by letter against the closest accepted answer: right letters green, wrong or extra letters red, missing letters as red underscores; then the "Correct answer:" line. Comparison ignores capitals, extra spaces, the final `.` `?` `!` and curly vs straight apostrophes; accents count.
- **After every answer:** a breakdown line when relevant ("**gliela** = gli / le + la", "**dei** = di + i"), the usage notes that apply ("Note: …"), the phrase's own statistics, and the buttons Learned (never offered again) / Repeat in 1 day / in 3 days / in 5 days, which go straight to the next phrase.
- **Hotkeys** (only after answering): `E` learned, `1` / `2` / `3` repeat in 1 / 3 / 5 days, `Enter` next.
- **Accent buttons** (à è é ì í ò ó ù ú) insert the letter at the cursor and keep the focus in the field.
- **Repeats in a run:** a wrongly answered phrase comes back twice, 2 and 6 places later (clamped to the end); the run grows by 2. Answers to repeats count like any other but never schedule more repeats. Marking the phrase Learned cancels its remaining repeats; postponing does not.
- **Stop** leaves the run at once (answers given so far are saved). **Result screen:** percentage, "n of m correct", overall progress; "Try again" starts a new run with the same settings (or goes to the start screen if that set is now empty), "Main page" goes back.
- **See all phrases:** every phrase with its translation, answer(s) and status; filter (non-learned, postponed, due, learned, everything) and search (prompt, translation, answers).

## Points and saved progress

Each correct answer is 1 point, counted per local calendar day. Progress is saved in `localStorage`, one key per trainer (`pronomi.progress.v1`, `preposizioni.progress.v1`): per phrase id the number of correct / wrong answers, the learned flag and the due date; plus `points: {"YYYY-MM-DD": n}`. The landing page adds up today's points of all trainers. Everything still works when `localStorage` is unavailable (nothing is remembered and the start screen says so).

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

Answers to questions are also accepted with "sì" / "sì," in front. Statements keep their person; questions to *tu* / *voi* are answered as *io* / *noi*.

**Notes:** `{ text, for: [tags] }`; `text` supports `**bold**` and `*italic*`. Every entry has the tags `<cat>` and `<cat>:<p>` (e.g. `combined:gliela`) plus its own `tags`; a tag ending in `*` matches by prefix (`combined:glie*`). All notes that apply are shown. Every entry must get at least one note.

The tests enforce the conventions (see Tests). When adding phrases, run them: they point at the exact entry and rule.

## Preposizioni data (`trainers/preposizioni/data.js`)

Same format as in the first project (sets `PREPOSIZIONI_DATA`):

- `verbs`: infinitive → `en: [base, 3rd person]` and the six present-tense forms `pres`.
- `phrases`: `{ v: "andare", it: "al cinema", en: "to the cinema" }`; `ev` overrides the English verb (fare → have / take), `alt: [{ v, it? }]` adds other accepted verbs / phrases (abitare ↔ vivere).
- `nouns`: per English phrase, the `[english, italian]` nouns that become gloss buttons (bare noun, no article).
- `subjects`: English subject → Italian person, plus the subject pronouns optionally accepted before the answer. He / she share a person and take turns between entries.
- `notes`: `{ text, for: [{ v, it? }] }`; without `it` a note covers every phrase of the verb.

Every entry gives one infinitive item and one per person (121 entries → 847 items). Item ids are `verb|phrase|person` (`inf` for the infinitive), exactly as in the first project, and the storage key is the same, so progress saved by the old page on the same origin carries over. Changing a phrase's `v` or `it` resets its progress. The breakdown line explains articulated prepositions (al, dei, nell', …).

The tests check: verbs complete; every noun found in both languages; possessives kept; alternatives valid; every articulated form used and explained; unique ids and prompts; notes point at existing phrases, apply somewhere, and every phrase gets at least one; phrases with an apostrophe get a note about elision (one that mentions "apostrophe" or "elide").

## Adding a trainer

1. Create `trainers/<name>/` with `data.js` (sets a global with the data), `pack.js` and `index.html`. Copy the Pronomi files as a starting point.
2. In `pack.js`, build the pack object described at the top of `core/trainer.js`: `title`, `lead`, `howTo`, `storageKey` (`"<name>.progress.v1"`), `homeHref: "../../index.html"`, `items` (each with a stable `id`, `parts`, `translation`, `answer`, `alternatives`, `accepted`), and optionally `filter`, `tagFor`, `hint`, `notesFor`, `breakdownFor`. Export `{ pack }` via `module.exports` (used by the tools and tests) and call `Core.Trainer.start(pack(), document.getElementById("trainer"))` in the browser.
3. In `index.html`, load the scripts in the order given above and put the reference tables in `<section class="panes">` under `<main class="card" id="trainer">`.
4. Add the trainer to `trainers.js` (same `storageKey` as the pack).
5. Add `tests/<name>.test.js` for its data, run `node tools/stamp.js`, then `node tests/run.js`.

## Running locally

Open `index.html` directly in a browser, or serve the folder (closer to production; needed for the browser test):

```
python3 -m http.server 8000    # then open http://localhost:8000
```

## Tests

`node tests/run.js` runs everything:

- `tests/core.test.js`: normalisation, optional words, letter diff, run selection, repeats, saved progress and points.
- `tests/pronomi.test.js`: pack logic and the data: every entry valid; unique ids and translations; underlined words replaced; l' only before a vowel; `swap` / `modal` / `loro` tags consistent with the phrase; answer formatting; every tag has a note and every entry gets one; every pronoun and combined family covered; the AGENTS.md examples accepted as written. Each data check is also tested against a deliberately broken entry.
- `tests/preposizioni.test.js`: item building (prompts, glosses, ids, answers and alternatives, verb-form filter, tags, hints), notes, breakdown, and the data checks listed above.
- `tests/site.test.js`: pages and their files exist, script order, storage keys match, reference tables complete (Pronomi pronouns, Preposizioni articulated grid), `?v=` stamps up to date, CSV export.
- `tests/browser.js`: serves the project and runs `tests/browser.html` in headless Chromium / Chrome (skipped if none is installed; `CHROME=/path` picks one). It drives the real pages: filters, translation, noun glosses, wrong and right answers, repeats, hotkeys, points (per trainer and on the landing page), list, Learned, Stop, accents, phone width. `tests/browser.html` can also be opened from a local server; it backs up and restores the saved progress of both trainers.

## Cache busting

After changing any `.js` or `.css` file, run `node tools/stamp.js`. It appends a content hash to every local script/stylesheet link of the landing page and every trainer page (`pack.js?v=049570cc`), so browsers never keep a stale copy. The tests fail when stamps are out of date. Never edit the `?v=` values by hand.

## CSV export

`node tools/export-csv.js` writes `<trainer>.csv` for every trainer to the project root; `node tools/export-csv.js pronomi out.csv` exports one. Columns: phrase, translation (empty for Preposizioni), correct answer(s) (" / "-separated), notes (plain text, " | "-separated). UTF-8 with BOM for Excel. Generated files, not part of the site.

## Deploying

Copy these to any static host (GitHub Pages, Netlify, nginx/Apache folder, S3, ...), keeping the folder structure:

`index.html`, `home.js`, `trainers.js`, `core/`, `trainers/`

Do not deploy `tests/`, `tools/`, `Preposizioni_Codebase/`, `*.csv` or the `.md` files. Before every deploy run `node tools/stamp.js`, then `node tests/run.js`.

- Saved progress is tied to the site's origin (protocol + domain + port): moving the site starts everyone with empty progress.
- `index.html` pages have no stamp themselves; make sure the host does not cache them for long (most static hosts revalidate HTML). If a browser still shows an old version, hard-reload once (Ctrl+Shift+R).
