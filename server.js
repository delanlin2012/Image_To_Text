// Static web server for the "Scan to Text" OCR app.
// Render sets the PORT environment variable automatically.
//
// It also lazily proxies & caches Tesseract language data so the browser only
// ever talks to THIS site — handy on school networks that block public CDNs.
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, "public");
const TESSDATA_CACHE = path.join(PUBLIC, "tessdata");
const UPSTREAM = "https://tessdata.projectnaptha.com/4.0.0";

// 1) Serve the app and any pre-fetched assets (public/lib, public/tessdata).
app.use(express.static(PUBLIC));

// 2) Language-data proxy: /tessdata/<lang>.traineddata.gz
//    If not already cached on disk, fetch it once from the upstream source,
//    save it, and serve it. Subsequent requests are served statically above.
app.get("/tessdata/:file", async (req, res) => {
  const file = req.params.file;
  if (!/^[a-z_]+\.traineddata\.gz$/.test(file)) {
    return res.status(400).send("Invalid language file name.");
  }
  const local = path.join(TESSDATA_CACHE, file);
  if (fs.existsSync(local)) return res.sendFile(local);

  try {
    const upstream = await fetch(`${UPSTREAM}/${file}`);
    if (!upstream.ok) return res.status(502).send("Could not fetch language data.");
    const buf = Buffer.from(await upstream.arrayBuffer());
    fs.mkdirSync(TESSDATA_CACHE, { recursive: true });
    fs.writeFileSync(local, buf);
    res.set("Content-Type", "application/gzip");
    res.send(buf);
  } catch (e) {
    res.status(502).send("Could not fetch language data.");
  }
});

// 3) Fallback: serve the app for any other route.
app.get("*", (_req, res) => res.sendFile(path.join(PUBLIC, "index.html")));

app.listen(PORT, () => console.log(`Scan to Text running on port ${PORT}`));
