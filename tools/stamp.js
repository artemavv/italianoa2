// Cache busting for the static pages: appends ?v=<hash of the file's content>
// to every local script/stylesheet link of every page (the landing page and
// each trainer page listed in trainers.js), so a browser never keeps serving
// an old copy of a file that changed.
//
//   node tools/stamp.js     rewrite the pages (run after changing any .js/.css)
//
// tests/site.test.js fails when the stamps are out of date.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.join(__dirname, "..");
const LINK = /((?:src|href)=")([^"?:]+\.(?:js|css))(?:\?v=[0-9a-f]*)?(")/g;

// Pages to stamp, relative to ROOT.
function pages() {
  require(path.join(ROOT, "trainers.js"));
  return ["index.html"].concat(globalThis.TRAINERS.map((t) => t.href));
}

// The page's HTML with up-to-date stamps. Links are relative to the page.
function stamp(html, pageDir) {
  return html.replace(LINK, (all, pre, file, post) => {
    const hash = crypto.createHash("md5").update(fs.readFileSync(path.join(pageDir, file))).digest("hex").slice(0, 8);
    return `${pre}${file}?v=${hash}${post}`;
  });
}

module.exports = { stamp, pages, ROOT };

if (require.main === module) {
  for (const page of pages()) {
    const file = path.join(ROOT, page);
    const before = fs.readFileSync(file, "utf8");
    const after = stamp(before, path.dirname(file));
    if (after !== before) fs.writeFileSync(file, after);
    console.log(page + (after !== before ? ": updated" : ": already up to date"));
  }
}
