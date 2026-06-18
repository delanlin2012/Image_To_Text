# Scan to Text — PDF OCR Converter

A simple website that turns **scanned PDFs** (image-based) into **editable, searchable text**.
The text recognition (OCR) runs entirely in the visitor's browser, so documents are
**never uploaded to a server** — good for student work and school data.

Supports English plus Chinese, French, Spanish, German, Italian, Japanese, Korean,
Vietnamese, Arabic, Hindi, Russian, and Portuguese (pick the languages you need on the page).
**English and Chinese (Simplified & Traditional) are pre-selected by default** — untick or
add others as needed.

**Features**
- Drag & drop one or many scanned PDFs.
- Pick the document language(s).
- **Page ranges** — OCR only the pages you need (e.g. `2-10` or `1,3,5`).
- **Combine pages into one clean document** — removes page markers and reflows paragraphs.
- Per-file export to **Copy / .txt / Word (.docx)**.
- **Download all as one Word file** when you've converted several PDFs at once.
- **Works on CDN-blocked networks** — libraries and language data can be served by the
  site itself (see "Offline / blocked-network mode" below).

---

## What's in this folder

| File | Purpose |
|------|---------|
| `public/index.html` | The actual app (the whole website is this one page) |
| `server.js` | A small Node server: serves the page + proxies language data |
| `copy-libs.js` | Build step: copies the libraries into `public/lib` |
| `fetch-langs.js` | Optional: pre-downloads language data (Static Site only) |
| `package.json` | Tells Render how to install, build and start the app |
| `.gitignore` | Keeps generated/cached files out of your repo |
| `README.md` | This file |

---

## Deploy on Render (Web Service) — recommended

This matches how you'd normally use Render, and gives you the offline-friendly mode for free.

1. Put these files in a **GitHub repository** (drag them into a new repo on github.com,
   or use Git). Keep the folder structure exactly as-is.
2. Go to **render.com** → **New** → **Web Service** → connect your repo.
3. Fill in:
   - **Runtime:** `Node`
   - **Build Command:** `npm install` *(this also copies the libraries into `public/lib`)*
   - **Start Command:** `npm start`
   - **Instance Type:** Free
4. Click **Create Web Service**. After a minute or two Render gives you a public URL
   like `https://scan-to-text.onrender.com` — that's your live website.

> Note: Render's free tier "sleeps" after inactivity, so the first visit after a quiet
> period takes ~30 seconds to wake up. That's normal.

### Alternative: Render Static Site (no server)

Because the app also runs fully client-side, you can host it as a Static Site:

1. On Render: **New** → **Static Site** → connect the same repo.
2. **Build Command:** `npm install && npm run build`
   *(add `&& npm run fetch-langs` if you need offline language data — see below)*
3. **Publish Directory:** `public`
4. **Create Static Site.**

Static Sites don't sleep. The trade-off: there's no server to proxy language data, so on
a CDN-blocked network you must pre-fetch it with `fetch-langs.js` (see below).

---

## Offline / blocked-network mode (how it works)

Many school networks block public CDNs. To handle that, the app **prefers local copies**
of its libraries and **falls back to the CDN automatically** if they're missing — so it
works in both situations with no configuration.

- `npm install` runs `copy-libs.js`, which copies PDF.js, Tesseract.js and docx into
  `public/lib`. When those files are present, the page loads them from your own site.
- **Web Service:** `server.js` also acts as a tiny proxy for Tesseract language data —
  the browser requests `/tessdata/<lang>.traineddata.gz` from your site, and the server
  fetches & caches it once. The visitor's browser never needs to reach an outside CDN.
- **Static Site:** there's no server, so run `npm run fetch-langs` to download the
  language files into `public/tessdata` first. The `LANGS` list at the top of
  `fetch-langs.js` already includes English + both Chinese scripts (`eng`, `chi_sim`,
  `chi_tra`) — edit it to match the languages you offer (each file is several MB).

If you're on a normal (unblocked) network, none of this matters — the CDN fallback just works.

---

## Using the website

1. Open the URL.
2. Tick the **language(s)** in your scanned documents.
3. **Drag in** one or more scanned PDFs (or click to browse).
4. *(Optional)* In **Pages**, enter a range like `2-10` or `1,3,5` to OCR only those
   pages. Leave it blank for the whole document.
5. Leave **"Combine pages into one clean document"** ticked for one continuous, reflowed
   document. Untick it to keep clear `----- Page N -----` separators.
6. Click **Convert to text**.
7. For each file: **Copy**, **Download .txt**, or **Download Word (.docx)**.
8. Converted several PDFs? Click **"Download all as one Word file"** to get them combined
   into a single Word document (each file as its own headed section).

The first conversion in a new language takes a few extra seconds while the language data
downloads; after that it's cached.

---

## Tips for best results

- Clear, straight scans at ~300 DPI give the most accurate text.
- Very large PDFs (many pages) take longer because each page is processed individually —
  the **Pages** range is handy for big documents.
- Handwriting and low-quality faxes will be less accurate than printed text.
- To make recognition sharper at the cost of speed, increase `RENDER_SCALE` near the top
  of the `<script>` section in `public/index.html` (e.g. from `2.0` to `2.5`).

---

## Test it locally first (2 minutes, recommended)

Because the offline-serving setup is wired up at install/build time, do one quick local run
before deploying:

```bash
npm install      # installs deps and copies libraries into public/lib
npm start        # serves on http://localhost:3000
```

Open http://localhost:3000, convert a sample scanned PDF, and try the .txt / .docx and
"Download all" buttons. If `public/lib` didn't populate for any reason, the app still works
via the CDN — you'll just see the libraries load from the internet instead.

---

*Built with [PDF.js](https://mozilla.github.io/pdf.js/),
[Tesseract.js](https://tesseract.projectnaptha.com/) and
[docx](https://docx.js.org/) — all free and open source.*
