# Atei Devops website

- `site/` the finished website. Cloudflare serves this folder.
- `source/` what the pages are made from: `cases.js` project text, `parts.js` longer page content, `build.js` layouts, `static/` styles and script.
- `worker.js` emails enquiries to info@ (Cloudflare Email Sending, from forms.ateidevops.co.ke) and sends films in parts so they play in Safari. `wrangler.jsonc` is the Cloudflare setup.

## Change something

Edit the files in `source/`, then run `node source/build.js site` and commit. Do not edit the pages in `site/` by hand, because the build replaces them.
After adding pictures to `site/assets`, run `python3 source/images.py site` first.

## Cloudflare

Workers & Pages, Create, import this repository. Keep the name `ateidevopswebsite`, leave the build command empty, and use `npx wrangler deploy` as the deploy command. Every push to `main` then goes live.

## Search

Pages name https://ateidevops.co.ke/ as their address. After the domain is connected, submit `sitemap.xml` in Google Search Console.
