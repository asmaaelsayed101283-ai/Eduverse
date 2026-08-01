EduVerse — Deployment & Troubleshooting Notes
================================================

PROJECT STRUCTURE (verified correct — do not rearrange)
---------------------------------------------------------
index.html
learning-worlds.html
units.html
lesson-engine.html
lesson1.html
gamification.html
teacher-dashboard.html
css/            (7 stylesheets)
js/             (7 scripts)
assets/images/logo/   (official logo + favicon files)

Every page uses relative paths like "css/style.css" and "js/main.js".
This ONLY works if the folder structure above is kept exactly as-is,
sitting together in the same parent folder. Do not move index.html
out of this folder by itself, and do not rename the css/ or js/
folders.

If the site looks unstyled ("plain text") when you open it
---------------------------------------------------------
This almost always means the browser never actually loaded css/style.css
or js/main.js — not that the files are broken. Before anything else:

1. Make sure you FULLY EXTRACTED the ZIP first (right-click → Extract
   All / Extract Here). Do NOT double-click index.html while it's
   still shown inside the zip archive viewer — several file
   managers "preview" a file straight out of the zip without its
   sibling folders, which breaks every relative path and can even
   make the browser render the file as plain text.
2. Open the EXTRACTED folder, then double-click index.html from there.
3. If your browser still shows raw text instead of the page: check
   that the file is really named "index.html" and not
   "index.html.txt" — some downloads/email attachments silently add
   a ".txt" extension. Rename it back to "index.html" if so.
4. Hard-refresh (Ctrl+Shift+R / Cmd+Shift+R) to rule out a stale
   cached copy from an earlier version.

Recommended: use a local server instead of double-clicking
---------------------------------------------------------
Opening HTML files directly from disk (file://) is fine for this
project, but a local server is the standard, most reliable workflow
and avoids browser-specific file:// quirks entirely:

- VS Code: install the "Live Server" extension, right-click
  index.html → "Open with Live Server".
- Or from a terminal in this folder: `python -m http.server 8000`
  then open http://localhost:8000

Deploying
---------------------------------------------------------
- Netlify: drag this ENTIRE folder (or this ZIP) onto the Netlify
  deploy page. index.html must end up at the SITE ROOT — if you
  unzip first, drag the folder's contents (not a parent folder that
  wraps them).
- GitHub Pages: push these files to the repo root (or /docs) and
  enable Pages for that branch/folder.

Verification performed on this build
---------------------------------------------------------
Every file in this project was checked before packaging:
- All HTML files parse correctly (valid doctype/head/body, all
  <link>/<script> paths point to files that actually exist).
- All CSS files have balanced braces/comments (no stray unclosed
  rule that could silently break the rest of a stylesheet).
- All JS files pass a Node.js syntax check, individually and in
  every combination of scripts that load together on the same page.
- No file has a byte-order-mark or line-ending issue.
- The whole project was served over a real local HTTP server and
  every CSS/JS/image request returned HTTP 200 with the correct
  content type — confirming the paths work exactly as Netlify or
  Live Server would serve them.
