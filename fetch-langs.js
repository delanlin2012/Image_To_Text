/*
 * fetch-langs.js  (OPTIONAL)
 * Pre-downloads Tesseract language data into public/tessdata.
 *
 * You only need this for the "Static Site" deployment (no Node server), where
 * the runtime language-data proxy in server.js isn't available. For the
 * "Web Service" deployment you can skip this entirely.
 *
 * Edit the LANGS list below to match the languages you offer on the page.
 * Note: each language file is several MB (Chinese/Japanese are larger), so only
 * include what you actually need.
 *
 * Run with:  npm run fetch-langs
 */
const fs = require("fs");
const path = require("path");

const UPSTREAM = "https://tessdata.projectnaptha.com/4.0.0";
const OUT = path.join(__dirname, "public", "tessdata");

// Keep this in sync with the languages enabled in public/index.html.
const LANGS = ["eng", "chi_sim", "chi_tra"]; // add more as needed, e.g. "fra", "spa"

(async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  for (const lang of LANGS) {
    const file = `${lang}.traineddata.gz`;
    const to = path.join(OUT, file);
    if (fs.existsSync(to)) { console.log(`[fetch-langs] already have ${file}`); continue; }
    process.stdout.write(`[fetch-langs] downloading ${file} … `);
    try {
      const r = await fetch(`${UPSTREAM}/${file}`);
      if (!r.ok) { console.log(`failed (${r.status})`); continue; }
      fs.writeFileSync(to, Buffer.from(await r.arrayBuffer()));
      console.log("done");
    } catch (e) {
      console.log("failed (" + (e.message || e) + ")");
    }
  }
  console.log("[fetch-langs] finished.");
})();
