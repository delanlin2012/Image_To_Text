/*
 * copy-libs.js
 * Copies the front-end libraries from node_modules into public/lib so the site
 * can serve them itself (works on networks that block public CDNs).
 * Runs automatically after `npm install` (postinstall) and via `npm run build`.
 *
 * If a file can't be found, it's skipped with a warning — the web app will
 * simply fall back to loading that library from the CDN at runtime.
 */
const fs = require("fs");
const path = require("path");

const OUT = path.join(__dirname, "public", "lib");
fs.mkdirSync(OUT, { recursive: true });

// [ source relative to node_modules, destination filename in public/lib ]
const FILES = [
  ["pdfjs-dist/build/pdf.min.js", "pdf.min.js"],
  ["pdfjs-dist/build/pdf.worker.min.js", "pdf.worker.min.js"],
  ["tesseract.js/dist/tesseract.min.js", "tesseract.min.js"],
  ["tesseract.js/dist/worker.min.js", "tesseract-worker.min.js"],
  ["tesseract.js-core/tesseract-core.wasm.js", "tesseract-core.wasm.js"],
  ["tesseract.js-core/tesseract-core.wasm", "tesseract-core.wasm"],
  ["tesseract.js-core/tesseract-core-simd.wasm.js", "tesseract-core-simd.wasm.js"],
  ["tesseract.js-core/tesseract-core-simd.wasm", "tesseract-core-simd.wasm"],
  ["docx/build/index.js", "docx.js"],
];

let copied = 0;
let missing = 0;
for (const [src, dest] of FILES) {
  const from = path.join(__dirname, "node_modules", src);
  const to = path.join(OUT, dest);
  try {
    fs.copyFileSync(from, to);
    copied++;
  } catch (e) {
    missing++;
    console.warn(`[copy-libs] skipped (not found): ${src}`);
  }
}
console.log(`[copy-libs] copied ${copied} file(s) into public/lib` +
  (missing ? ` (${missing} skipped — those libraries will load from the CDN)` : ""));
