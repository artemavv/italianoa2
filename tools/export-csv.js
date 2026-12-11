// Exports the phrases of a trainer to a CSV file with four columns: the
// prompt, its translation, the correct answer(s) and all the usage notes for
// it as plain text (markup removed; several notes joined with " | ").
// Opens in Excel / LibreOffice / Google Sheets (UTF-8 with BOM).
//
//   node tools/export-csv.js                     every trainer -> <name>.csv
//   node tools/export-csv.js pronomi [out.csv]   one trainer (default pronomi.csv)
//
// The files are written to the project root and are not part of the site.
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
["text", "session", "progress", "trainer", "subjects"].forEach((f) => require(path.join(ROOT, "core", f + ".js")));
const Text = globalThis.Core.Text;

const cell = (s) => (/[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);
const NOTE_SEPARATOR = " | ";

// A trainer folder (trainers/<name>/) loads its data.js, then its pack.js,
// whose module exports pack().
function loadPack(name) {
  const dir = path.join(ROOT, "trainers", name);
  require(path.join(dir, "data.js"));
  return require(path.join(dir, "pack.js")).pack();
}

function buildCsv(pack) {
  const lines = [["Phrase", "Translation", "Correct answer", "Notes"]].concat(
    pack.items.map((item) => [
      item.prompt,
      item.translation || "",
      [item.answer].concat(item.alternatives || []).join(" / "),
      (pack.notesFor ? pack.notesFor(item) : []).map(Text.notePlain).join(NOTE_SEPARATOR)
    ])
  );
  return lines.map((l) => l.map(cell).join(",")).join("\r\n") + "\r\n";
}

function trainerNames() {
  require(path.join(ROOT, "trainers.js"));
  return globalThis.TRAINERS.map((t) => path.basename(path.dirname(t.href)));
}

module.exports = { buildCsv, loadPack, trainerNames };

if (require.main === module) {
  const [name, out] = process.argv.slice(2);
  const names = name ? [name] : trainerNames();
  for (const n of names) {
    if (!trainerNames().includes(n)) {
      console.error(`Unknown trainer "${n}". Known: ${trainerNames().join(", ")}`);
      process.exit(1);
    }
    const file = path.resolve(name && out ? out : path.join(ROOT, n + ".csv"));
    fs.writeFileSync(file, "﻿" + buildCsv(loadPack(n)), "utf8");
    console.log("Wrote " + file);
  }
}
