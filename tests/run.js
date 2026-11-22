// Runs every test: node tests/run.js
// (each *.test.js file, then the browser tests, which are skipped when no
// Chromium / Chrome is installed). Exits with 1 if any of them fails.
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const files = fs.readdirSync(__dirname).filter((f) => f.endsWith(".test.js")).sort().concat(["browser.js"]);
let failed = 0;
for (const f of files) {
  const r = spawnSync(process.execPath, [path.join(__dirname, f)], { encoding: "utf8" });
  process.stdout.write(r.stdout);
  if (r.status !== 0) {
    failed++;
    process.stdout.write(`FAIL: ${f}\n${r.stderr}\n`);
  }
}
console.log(failed ? `\n${failed} of ${files.length} test files failed` : `\nAll ${files.length} test files passed`);
process.exit(failed ? 1 : 0);
