// Runs tests/browser.html in headless Chromium / Chrome and reports the result.
//
//   node tests/browser.js
//
// Serves the project folder on a free local port and uses a throwaway browser
// profile, so it never touches your real saved progress. If no Chromium or
// Chrome is found, the test is skipped (set CHROME=/path/to/browser to choose one).
const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync, spawn } = require("child_process");

const ROOT = path.join(__dirname, "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".otf": "font/otf", ".woff2": "font/woff2" };

function findBrowser() {
  if (process.env.CHROME) return process.env.CHROME;
  for (const name of ["chromium", "chromium-browser", "google-chrome", "google-chrome-stable"]) {
    const r = spawnSync("which", [name], { encoding: "utf8" });
    if (r.status === 0 && r.stdout.trim()) return r.stdout.trim();
  }
  return null;
}

const browser = findBrowser();
if (!browser) {
  console.log("SKIP: browser tests (no Chromium or Chrome found; set CHROME=/path/to/browser)");
  process.exit(0);
}

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "");
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end(); return;
  }
  res.writeHead(200, { "Content-Type": (TYPES[path.extname(file)] || "application/octet-stream") + "; charset=utf-8" });
  fs.createReadStream(file).pipe(res);
});

server.listen(0, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${server.address().port}/tests/browser.html`;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "trainer-tests-"));
  const args = ["--headless", "--disable-gpu", `--user-data-dir=${profile}`,
    "--virtual-time-budget=20000", "--dump-dom", url];
  if (process.getuid && process.getuid() === 0) args.unshift("--no-sandbox");   // Chrome refuses root otherwise

  let out = "";
  const child = spawn(browser, args, { stdio: ["ignore", "pipe", "ignore"] });
  const timer = setTimeout(() => child.kill(), 60000);
  child.stdout.on("data", (d) => { out += d; });
  child.on("close", () => {
    clearTimeout(timer);
    server.close();
    fs.rmSync(profile, { recursive: true, force: true });
    const unescape = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
    const title = (out.match(/<title>([^<]*)<\/title>/) || [])[1];
    const log = unescape((out.match(/<pre id="log">([\s\S]*?)<\/pre>/) || [])[1] || "");
    const lines = log.split("\n").filter(Boolean);
    if (title !== "PASSED") {
      console.error(lines.filter((l) => !l.startsWith("PASS ")).join("\n") || "browser tests did not finish (title: " + title + ")");
      process.exit(1);
    }
    console.log(`OK: browser — ${lines.length} checks in ${path.basename(browser)}`);
  });
});
