# Atei Devops website source

- `build.js` page layouts, work order, project types. `parts.js` longer page content. `cases.js` project text. `static/` styles, script, hosting notes.
- Pictures and films are in `../site/assets`.

Update: see the README one folder up. `node build.js <site> --html` keeps `.html` in addresses, for hosts other than Cloudflare.

Preview: build with `--html` into a copy of the site, then `python3 build_preview.py <copy> <new folder>` and update the existing preview artifact
with that folder's files (html, styles.css, script.js, plus any new pictures or films; under 64 MiB a call).
