# Cover Page Generator (BAUST ICT)
Static website (HTML, CSS, vanilla JS). No backend, no build step. Your details stay in the browser (localStorage).

## Files
- `assets/ict-logo.png`, `assets/baust-logo.png` : the two logos used on the cover
- `js/config.js` : department page link, names/emails in Help, visit/download counter
- `js/templates.js` : cover page layout and fixed university/department names

## Run locally
Open the folder in VS Code and start **Live Server**. Opening index.html directly blocks logo export.

## Deploy (GitHub + Netlify)
1. Push this folder to a GitHub repository.
2. Netlify: Add new site > Import from Git > choose the repository.
3. Build command: leave empty. Publish directory: `.` (already set in netlify.toml). Deploy.

## Notes
- PDF/PNG/Word libraries load from CDN (cdnjs, jsDelivr), so internet is needed on first load.
- Word export follows the colour theme but uses one standard layout. PDF, PNG and Print match the preview.
- Views/Downloads use the free Abacus API (abacus.jasoncameron.dev, no account needed) and send no form data. Set `counter.namespace` to '' in config.js to turn it off. If the service is down, the numbers show as a dash.
