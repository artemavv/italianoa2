// Site settings, shared by the landing page and every trainer. Edit, then
// run `node tools/stamp.js` (so browsers load the new copy) and reload.
globalThis.SITE_CONFIG = {
  // Points: each correct answer counts one point for the day, shown as
  // "Today's points" on the landing page, on every trainer card and on each
  // trainer's start screen. false: no points are counted and none are shown.
  // Points saved earlier are kept and show again when this is set back to true.
  points: false,

  // Postponing: after each answer, besides "Learned", offer "Repeat in 1 / 3 /
  // 5 days" (hotkeys 1 / 2 / 3), and on the start screen the choice to study
  // only postponed or only due phrases. false: a phrase can only be marked
  // "Learned" (or left as it is with "Next"). Saved repeat dates are kept and
  // count again when this is set back to true.
  postpone: false,

  // Exercise settings: each trainer's own choices on the start screen, such as
  // "Mixed" / "Infinitive only" / "Present tense only" (Preposizioni) or
  // "Mixed" / "Definite only" / "Indefinite only" (Articoli). false: no such
  // choice is shown and every run is "Mixed" (all phrases of the trainer).
  // Other start-screen options (Study set, number of phrases, "Checking",
  // "Answering") are not affected.
  exercise_settings: false
};
