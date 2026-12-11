// Shared setup of the Node tests: loads the core as a trainer page does (in
// the same order, without config.js: every setting on) and, on request, one
// trainer's data and pack. Also collects data problems to report at the end.
//
//   const { ROOT, Core, trainer, fail, done } = require("./load");
//   const { pack: P, data: D } = trainer("pronomi");   // PRONOMI_DATA, pack.js
//   ...; fail("message"); ...
//   done("OK: pronomi — ...");   // prints the problems and exits 1, or the line
const path = require("path");

const ROOT = path.join(__dirname, "..");
const CORE = ["settings", "text", "session", "progress", "trainer", "subjects"];
CORE.forEach((f) => require(path.join(ROOT, "core", f + ".js")));

// trainers/<name>/data.js sets <NAME>_DATA; pack.js exports the trainer's functions.
function trainer(name) {
  const dir = path.join(ROOT, "trainers", name);
  require(path.join(dir, "data.js"));
  return { pack: require(path.join(dir, "pack.js")), data: globalThis[name.toUpperCase() + "_DATA"] };
}

const problems = [];
function fail(msg) { problems.push(msg); }
function done(okLine) {
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  console.log(okLine);
}

module.exports = { ROOT, CORE, Core: globalThis.Core, trainer, fail, done };
