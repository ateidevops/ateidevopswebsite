/* Builds the whole website: node build.js <site folder>
   Writes one HTML page per section and per project, plus sitemap.xml and robots.txt.
   The pictures and films stay in <site folder>/assets. */
const fs = require('fs'), path = require('path');
const out = process.argv[2], BASE = 'https://ateidevops.co.ke/';
const CASES = eval(fs.readFileSync(path.join(__dirname, 'cases.js'), 'utf8') + ';CASES');
const PARTS = require('./parts.js'), SIZES = require('./sizes.json');
// Cloudflare serves work.html at /work, so links and addresses leave .html out. Add --html for hosts that need it (and for the preview).
const KEEP = process.argv.includes('--html');
const clean = t => KEEP ? t : t.replace(/(https:\/\/ateidevops\.co\.ke\/|["'])((?:\.\.\/)*)((?:work\/)?[\w-]+)\.html(?=["'?#<])/g,
  (_, a, up, n) => n !== 'index' ? a + up + n : a + (up || (a.length > 1 ? '' : './')));
const TODAY = new Date().toISOString().slice(0, 10);

/* Work wall: [case id, columns out of 12, cover image, image focus] */
const dir = 'assets/case-studies/';
const WALL = [
  ['new-portfolios', 7, 'new-portfolios/cover.webp', '50% 35%'],
  ['jishikie', 5, 'jishikie-social/jishikie-cover.webp', '0 0'],
  ['tech-connect', 4, 'tech-connect/tcf-poster-main.webp', '50% 45%'],
  ['planetchat', 8, 'planetchat/planetchat-cover.webp', '50% 40%'],
  ['vituit', 4, 'vituit/vituit-new-week.webp', '50% 40%'],
  ['omaya', 4, 'omaya/omaya-localised-campaign.webp', '50% 0'],
  ['jade', 4, 'jade/jade-social-portfolio.webp', '50% 0'],
  ['jade-launches', 7, 'jade-launches/jade-launch-cover.webp', '50% 0'],
  ['jishikie-event', 5, 'jishikie-event/branded-photo-frame.webp', '50% 45%'],
  ['pinnacle', 4, '../collage/pinnacle-cover.webp', '50% 50%'],
  ['endwave', 8, 'endwave/homepage-hero.webp', '0 12%'],
  ['calvary', 7, 'calvary/calvary-screening-welfare.webp', '50% 40%'],
  ['ultralinks', 5, 'ultralinks/ultralinks-brand-world.webp', '50% 50%'],
  ['netpay', 4, 'community-management/netpay-channel.webp', '50% 4%'],
  ['wakanet', 8, 'wakanet/wakanet-website.webp', '0 50%'],
  ['mindflow', 4, 'mindflow/mindflow-wellness-campaign.webp', '50% 85%'],
  ['xianwei', 4, 'xianwei/xianwei-cover.webp', '0 0'],
  ['community', 4, 'community-management/nespak-milestone.webp', '0 50%'],
];
const TYPES = {
  'All projects': WALL.map(w => w[0]),
  'Films': ['new-portfolios', 'jishikie', 'planetchat', 'jade-launches'],
  'Websites': ['endwave', 'wakanet', 'ultralinks'],
  'Social media': ['jishikie', 'vituit', 'omaya', 'jade', 'calvary', 'mindflow', 'xianwei', 'community', 'wakanet'],
  'Branding': ['ultralinks', 'pinnacle', 'tech-connect'],
  'Campaigns': ['new-portfolios', 'jade-launches', 'planetchat', 'netpay', 'pinnacle', 'mindflow'],
  'Events': ['tech-connect', 'jishikie-event'],
};
const get = id => CASES.find(c => c.id === id);
const esc = s => s.replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const size = src => { const s = SIZES[path.posix.normalize(src)]; return s ? ` width="${s[0]}" height="${s[1]}"` : ''; };
const img = (r, src, alt, more = ' loading="lazy"') => `<img src="${r}${path.posix.normalize(src)}" alt="${esc(alt)}"${size(src)}${more}>`;
const coverOf = id => dir + WALL.find(w => w[0] === id)[2];
const kind = c => c.label.split(' · ')[1] || c.label;
const url = (r, id) => `${r}work/${id}.html`;

/* ---------- shared layout ---------- */
const NAV = [['work.html', 'Our work'], ['services.html', 'Services'], ['how-we-work.html', 'How we work'], ['about.html', 'About'], ['contact.html', 'Start a project']];
const ORG = { '@type': 'ProfessionalService', '@id': BASE + '#agency', name: 'Atei Devops', url: BASE, logo: BASE + 'assets/android-chrome-512x512.png', image: BASE + 'assets/og-image.jpg', telephone: '+254795203468', email: 'info@ateidevops.co.ke', address: { '@type': 'PostalAddress', addressLocality: 'Nairobi', addressCountry: 'KE' } };
const pages = [];
function page({ file, title, description, share = 'assets/og-image.jpg', body, data = [], index = true, bare = false }) {
  const r = '../'.repeat(file.split('/').length - 1), link = BASE + (file === 'index.html' ? '' : file);
  const crumbs = file === 'index.html' ? [] : [{ '@type': 'BreadcrumbList', itemListElement: [['Home', BASE], ...(file.startsWith('work/') ? [['Our work', BASE + 'work.html']] : []), [title.split(' | ')[0], link]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }];
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="${index ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' : 'noindex'}">
  <meta name="theme-color" content="#2b2a28">
  ${index ? `<link rel="canonical" href="${link}">` : ''}
  <link rel="icon" href="${r}assets/favicon.ico" sizes="any">
  <link rel="icon" href="${r}assets/favicon-32x32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="${r}assets/apple-touch-icon.png" sizes="180x180">
  <link rel="manifest" href="${r}assets/site.webmanifest">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="en_KE">
  <meta property="og:url" content="${link}">
  <meta property="og:site_name" content="Atei Devops">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${BASE}${share}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caprasimo&family=Fraunces:opsz,wght,SOFT@144,360,60&family=Host+Grotesk:wght@400;600;800&display=swap">
  <link rel="stylesheet" href="${r}styles.css">
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [ORG, ...crumbs, ...data] }).replace(/</g, '\\u003c')}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="dark" id="top">
  <div class="wrap bar">
    <a class="logo" href="${r}index.html" aria-label="Atei Devops home">atei<span>devops</span></a>
    <button id="menu" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" aria-label="Main navigation">
      ${NAV.map(([f, n]) => `<a href="${r}${f}"${f === 'contact.html' ? ' class="hot"' : ''}${f === file ? ' aria-current="page"' : ''}>${n}</a>`).join('')}
    </nav>
  </div>
</header>
<main id="main">
${body(r)}
${bare ? '' : ring(r)}
</main>
<footer class="dark">
  <div class="wrap">
    <p>An integrated marketing, creative and technology agency helping brands get seen, remembered and chosen.</p>
    <a class="giant" href="${r}index.html" aria-label="Atei Devops home">atei devops</a>
    <nav class="foot" aria-label="Footer">${[...NAV.slice(0, 4), ['questions.html', 'Questions'], ['contact.html', 'Contact']].map(([f, n]) => `<a href="${r}${f}">${n}</a>`).join('')}</nav>
    <div class="legal"><span>© 2027 Atei Devops</span><a href="https://jadeempire.co.ke/" target="_blank" rel="noreferrer">This is a Jade Empire Company</a><a href="#top">Back to top</a></div>
  </div>
</footer>
<script src="${r}script.js"></script>
</body>
</html>
`;
  fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
  fs.writeFileSync(path.join(out, file), clean(html));
  if (index) pages.push(link);
}

/* ---------- pieces used on several pages ---------- */
const scene = (r, cls, pic, alt, inner) => `<section class="scene ${cls}">
  ${img(r, `assets/collage/${pic}.webp`, alt)}
  <div class="wrap">${inner}</div>
</section>`;
const PHONE = 'Retro collage of a giant red rotary telephone sitting in Kenyan tea fields';
const ring = (r, tag = 'h2', button = true) => scene(r, 'ring', 'phone', PHONE, `<${tag}>Give us a ring. <a href="tel:+254795203468">+254 795 203 468</a></${tag}>${button ? `<a class="btn cream" href="${r}contact.html">Or send us your brief</a>` : ''}`);
const tally = r => `<section class="dark tally" aria-label="Atei Devops in numbers">
  <div class="wrap"><p><b>150+</b>projects shipped</p><p><b>40+</b>global clients</p><p><b>98%</b>satisfaction rate</p><p><b>3×</b><a href="${url(r, 'netpay')}">monthly leads for NetPay Billing</a></p></div>
</section>`;
const CITY = 'Retro collage of the Nairobi skyline standing in the surf under a huge red sun';
const STAIRS = 'Retro collage of a matatu driving up a red spiral staircase in the desert under a full moon';
const SHOUT = 'Retro collage of a woman shouting into a chrome megaphone as orange flowers burst out';
const names = r => `<section class="dark names">
  <div class="wrap"><h2>Brands we have made noise for</h2><p id="names">${CASES.filter(c => !['community', 'jishikie-event', 'new-portfolios', 'planetchat', 'jade-launches', 'tech-connect'].includes(c.id))
    .map(c => `<a href="${url(r, c.id)}">${c.name}</a>`)
    .concat(['NESPAK', 'PlanetChat', 'Planet POS', 'PlanetHost', 'Tikosasa', 'Aunty Madiroo', 'Nopaltech', 'Taraji Media', 'Stanpixels', 'and more…'].map(n => `<span>${n}</span>`)).join('<i>/</i>')}</p></div>
</section>`;
const tile = (r, [id, w, src, pos], wide) => `<a href="${url(r, id)}" data-types="${Object.keys(TYPES).filter(t => TYPES[t].includes(id)).join('|')}" class="${wide || w > 6 || ['jade', 'community'].includes(id) ? 'wide' : ''}" style="--w:${w};--p:${pos}">
      <span class="shot">${img(r, dir + src, '')}</span>
      <strong>${get(id).name}</strong><small>${kind(get(id))}</small></a>`;
const list = rows => `<dl>${rows.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`;

/* ---------- home ---------- */
page({
  file: 'index.html',
  title: 'Atei Devops | Creative, Marketing & Digital Agency in Kenya',
  description: 'Atei Devops is a full-service marketing, creative and digital agency in Nairobi. See our work in branding, social media, video, websites and campaigns.',
  data: [{ '@type': 'WebSite', name: 'Atei Devops', url: BASE, publisher: { '@id': BASE + '#agency' } }],
  body: r => `<script>/* links from the one-page version of this site */
{ const old = location.hash.slice(1), to = { work: 'work', services: 'services', process: 'how-we-work', about: 'about', questions: 'questions', contact: 'contact' }[old] || (old.startsWith('project-') && 'work/' + old.slice(8)); if (to) location.replace(to${KEEP ? " + '.html'" : ''}); }</script>
<section class="dark hero">
  <h1 class="wrap"><span class="sans">Ideas that move people.</span> <span class="serif hot">Marketing that grows business.</span></h1>
  <figure class="tv">
    <div class="set">
      ${img(r, 'assets/collage/tv.webp', 'Retro collage of a giant wooden television standing on the savannah while giraffes and people look up at it', ' fetchpriority="high"')}
      <a id="screen" href="${url(r, WALL[0][0])}" aria-label="Open ${get(WALL[0][0]).name}">${img(r, coverOf(WALL[0][0]), '', '')}</a>
    </div>
    <figcaption><a id="now" href="${url(r, WALL[0][0])}" aria-live="polite">${get(WALL[0][0]).name}</a><button class="btn cream" id="channel">Change the channel</button></figcaption>
  </figure>
  <script type="application/json" id="channels">${JSON.stringify(WALL.map(([id]) => [get(id).name, url(r, id), r + path.posix.normalize(coverOf(id))]))}</script>
</section>
<section id="work">
  <div class="wrap">
    <h2 class="giant">atei works</h2>
    <div class="wall">${WALL.slice(0, 9).map((w, i) => tile(r, w, i === 8)).join('')}</div>
    <a class="btn fill more-work" href="work.html">See all ${WALL.length} projects</a>
  </div>
</section>
${scene(r, 'say', 'megaphone', SHOUT, `<h2 class="serif">Say it louder.</h2><a class="btn cream" href="services.html">See what we do</a>`)}
${scene(r, 'climb', 'stairs', STAIRS, `<h2 class="serif">From messy brief to measurable growth.</h2><a class="btn" href="how-we-work.html">How we work</a>`)}
${names(r)}
${scene(r, 'city', 'city', CITY, `<h2>Nairobi born. <span class="serif">Clients across Africa, Europe and North America.</span></h2><a class="btn cream" href="about.html">About us</a>`)}
${tally(r)}`,
});

/* ---------- work ---------- */
page({
  file: 'work.html', share: `assets/share/${WALL[0][0]}.jpg`,
  title: 'Our work: branding, social media, film and website projects | Atei Devops',
  description: `${WALL.length} projects by Atei Devops in Nairobi: websites, social media, launch films, branding, campaigns and events for Kenyan businesses.`,
  data: [{ '@type': 'ItemList', itemListElement: WALL.map(([id], i) => ({ '@type': 'ListItem', position: i + 1, name: get(id).name, url: BASE + url('', id) })) }],
  body: r => `<section id="work">
  <div class="wrap">
    <h1 class="giant">atei works</h1>
    <div class="filters" id="filters" role="group" aria-label="Show projects by type" hidden>${Object.keys(TYPES).map((t, i) => `<button data-type="${t}" aria-pressed="${!i}">${t} <small>${TYPES[t].length}</small></button>`).join('')}</div>
    <div class="wall" id="wall">${WALL.map(w => tile(r, w)).join('')}</div>
  </div>
</section>`,
});

/* ---------- services ---------- */
const DOTS = ['#f2483a', '#eba13a', '#fdefe6', '#8fae6b', '#9db7c9'];
function drawDials(html) {
  return html.split('<div class="dial-row">').map((row, k) => {
    if (!k--) return row;
    const n = (row.match(/data-service/g) || []).length;
    const at = (tick, d) => { const a = tick * Math.PI / 18; return [135 + d * Math.sin(a), 135 - d * Math.cos(a)].map(x => x.toFixed(1)); };
    let art = '';
    for (let t = 0; t < 36; t++) { const [a, b] = at(t, 104), [c, d] = at(t, 134); art += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`; }
    for (let i = 0; i < n; i++) { const [x, y] = at(Math.round((i + .4 + k * .3) * 36 / n), i % 2 ? 114 : 125); art += `<circle cx="${x}" cy="${y}" r="8" fill="${DOTS[(i + k * 2) % DOTS.length]}"/>`; }
    return '<div class="dial-row">' + row.replace('</h3></div>', `</h3><svg viewBox="0 0 270 270" aria-hidden="true">${art}</svg></div>`);
  }).join('');
}
page({
  file: 'services.html', share: 'assets/share/services.jpg',
  title: 'Marketing, branding, media and web services in Nairobi | Atei Devops',
  description: 'Branding and creative, media planning and buying, strategy, digital and social, websites and analytics. Hire Atei Devops for one service or the full mix.',
  data: [{ '@type': 'OfferCatalog', name: 'Atei Devops services', itemListElement: [...PARTS.duel.matchAll(/<summary>(.*?)<\/summary><p><b>.*?<\/b> (.*?)<\/p>/g)].map(m => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: m[1].replace('&amp;', '&'), description: m[2], provider: { '@id': BASE + '#agency' } } })) }],
  body: r => `<section class="red" id="services">
  <div class="wrap">
    <h1>What does your brand need most?</h1>
    ${PARTS.duel}
  </div>
</section>
${scene(r, 'say', 'megaphone', SHOUT, `<h2 class="serif">Say it louder.</h2><a class="btn cream" href="https://wa.me/254795203468" target="_blank" rel="noreferrer">Book a free consultation</a>`)}
<section class="dark dials"><div class="wrap">${drawDials(PARTS.dials)}</div></section>`,
});

/* ---------- how we work ---------- */
page({
  file: 'how-we-work.html', share: 'assets/share/how-we-work.jpg',
  title: 'How we work: from brief to measurable growth | Atei Devops',
  description: 'Five steps from messy brief to measurable growth: discover, define, create, activate and optimize. See how Atei Devops runs a project in Nairobi.',
  body: r => `${scene(r, 'climb', 'stairs', STAIRS, '<h1 class="serif">From messy brief to measurable growth.</h1>')}
<section class="red steps" aria-label="Our five steps">${PARTS.steps}</section>
<section class="ask-more"><div class="wrap"><h2>Still wondering how it works?</h2><a class="btn" href="questions.html">Read the common questions</a></div></section>`,
});

/* ---------- about ---------- */
page({
  file: 'about.html', share: 'assets/share/about.jpg',
  title: 'About Atei Devops, a marketing and creative agency in Nairobi',
  description: 'Nairobi born, working with clients across Africa, Europe and North America. Meet Atei Devops: 150+ projects shipped and 40+ clients.',
  data: [{ '@type': 'AboutPage', url: BASE + 'about.html', about: { '@id': BASE + '#agency' } }],
  body: r => `${scene(r, 'city', 'city', CITY, '<h1>Nairobi born. <span class="serif">Clients across Africa, Europe and North America.</span></h1>')}
${tally(r)}
<section id="about">
  <div class="wrap">
    <h2>Small enough to care. <span class="hot">Built to make noise.</span></h2>
    <p class="lead">Atei Devops is a full-service marketing, creative and digital agency in Nairobi, helping ambitious brands become visible, memorable and measurable.</p>
    ${PARTS.vs}
  </div>
</section>
${names(r)}`,
});

/* ---------- questions ---------- */
page({
  file: 'questions.html',
  title: 'Common questions about hiring us | Atei Devops',
  description: 'Can you hire us for one service? Do we work outside Kenya? How do we measure a campaign? Short answers from Atei Devops in Nairobi.',
  data: [{ '@type': 'FAQPage', mainEntity: [...PARTS.faq.matchAll(/<summary>(.*?)<\/summary><p>(.*?)<\/p>/g)].map(m => ({ '@type': 'Question', name: m[1], acceptedAnswer: { '@type': 'Answer', text: m[2] } })) }],
  body: () => `<section id="questions">
  <div class="wrap">
    <h1 class="ask">Before you ask…</h1>
    ${PARTS.faq}
    <p class="more">Still curious? <a href="https://wa.me/254795203468" target="_blank" rel="noreferrer">WhatsApp us</a> and talk to a real person.</p>
  </div>
</section>`,
});

/* ---------- contact ---------- */
page({
  file: 'contact.html', share: 'assets/share/contact.jpg', bare: true,
  title: 'Contact Atei Devops: start a project in Nairobi',
  description: 'Call or WhatsApp +254 795 203 468, email info@ateidevops.co.ke or send your brief. We reply within 24 hours.',
  data: [{ '@type': 'ContactPage', url: BASE + 'contact.html', about: { '@id': BASE + '#agency' } }],
  body: r => `${ring(r, 'h1', false)}
<section class="red" id="contact">
  <div class="wrap two">
    <div>
      <h2><span class="sans">Ready to turn your idea</span> <span class="serif">into growth?</span></h2>
      <p>Tell us what you’re building. We reply within 24 hours.</p>
      <p class="reach"><a href="https://wa.me/254795203468" target="_blank" rel="noreferrer">WhatsApp us</a><a href="mailto:info@ateidevops.co.ke">info@ateidevops.co.ke</a></p>
    </div>
    ${PARTS.form}
  </div>
</section>`,
});

/* ---------- one page per project ---------- */
function project(c, r) {
  const steps = c.approach || [], pictures = steps.filter(a => a.image), words = steps.filter(a => !a.image);
  const f = c.film, tall = s => r + s;
  const film = f ? `<figure class="wrap c-film"><video controls playsinline preload="none" aria-label="${esc(f.title)}" poster="${r}${f.poster.src}" src="${r}${f.landscape}" data-tall="${tall(f.portrait)}" data-tall-poster="${tall(f.posterPortrait.src)}">${f.captions ? `<track kind="captions" srclang="en" label="English" src="${r}${f.captions}">` : ''}</video><figcaption>${f.note}</figcaption></figure>` : '';
  const piece = m => `<figure class="${m.wide ? 'wide' : ''}"${m.ratio ? ` style="width:calc(300px*${m.ratio})"` : ''}>${m.video
    ? `<video controls playsinline preload="none" poster="${r}${m.src}" src="${r}${m.video}" aria-label="${esc(m.caption)}"></video>`
    : img(r, m.src, m.caption)}<figcaption>${m.caption}</figcaption></figure>`;
  /* A widescreen film at the start of a group gets its own full-width spot above the row */
  const gallery = g => { const lead = g.items[0].wide && g.items[0].video; return `<section class="c-media"><div class="wrap"><h2>${g.title}</h2>${g.text ? `<p>${g.text}</p>` : ''}${lead ? piece(g.items[0]).replace('wide', 'lead') : ''}</div>
  <div class="c-row" tabindex="0" role="group" aria-label="${esc(g.title)}">${g.items.slice(lead ? 1 : 0).map(piece).join('')}</div></section>`; };
  const step = a => `<section${a.image ? '' : ' class="solo"'}><div><h3>${a.title}</h3>${a.text ? `<p>${a.text}</p>` : ''}${a.list ? list(a.list) : ''}</div>${a.image ? `<figure>${img(r, a.image.src, a.image.alt)}<figcaption>${a.caption}</figcaption></figure>` : ''}</section>`;
  return `<nav class="pick" aria-label="All projects"><a href="${r}work.html">All projects</a>${WALL.map(([id]) => `<a href="${id}.html"${id === c.id ? ' aria-current="page"' : ''}>${get(id).name}</a>`).join('')}</nav>
<article>
  <div class="wrap c-head"><h1>${c.name}</h1><p>${c.intro}</p></div>
  ${film}
  ${c.images.length ? `<div class="reel" tabindex="0" role="group" aria-label="Images from the ${esc(c.name)} project">${c.images.map((m, i) => img(r, m.src, m.alt, i > 1 ? ' loading="lazy"' : '')).join('')}</div>` : ''}
  <div class="c-out"><div class="wrap"><p>${c.outcome.replaceAll(' · ', '<br>')}</p>${c.outcomeText ? `<p class="c-more">${c.outcomeText}</p>` : ''}</div></div>
  ${(c.media || []).map(gallery).join('')}
  ${pictures.length ? `<div class="wrap c-steps">${pictures.map(step).join('')}${c.fullPage ? `<details><summary>See the full homepage</summary>${img(r, c.fullPage.src, c.fullPage.alt)}</details>` : ''}</div>` : ''}
  <div class="wrap"><details class="story"><summary>Read the full story</summary>
    ${c.facts ? `<div class="c-facts">${list(c.facts)}</div>` : ''}
    <div class="c-text"><div><h2>The challenge</h2><p>${c.challenge}</p></div><div><h2>What we did</h2><p>${c.solution}</p></div></div>
    ${words.length ? `<div class="c-steps">${words.map(step).join('')}</div>` : ''}
    <div class="c-serv"><h2>Services</h2><ul>${c.services.map(s => `<li>${s}</li>`).join('')}</ul></div></details>
    <div class="c-go">${c.url ? `<a class="btn" href="${c.url}" target="_blank" rel="noreferrer">${c.urlLabel || 'View full project'}</a>` : ''}<a class="btn fill" href="${r}contact.html">Start a project like this</a></div></div>
</article>
<section class="dark others"><div class="wrap"><h2>See something else</h2><div class="thumbs">${WALL.filter(w => w[0] !== c.id).map(([id, , , pos]) => `<a href="${id}.html" style="--p:${pos}"><span class="shot">${img(r, coverOf(id), '')}</span><strong>${get(id).name}</strong></a>`).join('')}</div></div></section>`;
}
const what = c => { const k = kind(c).toLowerCase(); return k.length + c.name.length > 58 ? k.split(',')[0] : k; };
for (const c of CASES) page({
  file: `work/${c.id}.html`, share: `assets/share/${c.id}.jpg`, bare: true,
  title: `${c.name}: ${what(c)} | Atei Devops`,
  description: c.intro.length > 90 ? c.intro : `${c.intro} See the work and the results from Atei Devops in Nairobi.`,
  data: [{ '@type': 'CreativeWork', name: c.name, headline: c.name, description: c.intro, url: BASE + url('', c.id), image: BASE + `assets/share/${c.id}.jpg`, creator: { '@id': BASE + '#agency' }, keywords: c.services.join(', ') }],
  body: r => project(c, r),
});

page({
  file: '404.html', index: false, title: 'Page not found | Atei Devops', description: 'This page has moved or never existed.',
  body: () => `<section class="lost"><div class="wrap"><h1>This page wandered off.</h1><div class="c-go"><a class="btn" href="index.html">Go to the home page</a><a class="btn fill" href="work.html">See our work</a></div></div></section>`,
});
/* 404 pages are shown at any address, so its links start from the site root */
{ const f = path.join(out, '404.html'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/<head>/, '<head>\n  <base href="/">').replace('href="#top"', KEEP ? 'href="index.html"' : 'href="./"')); }

fs.writeFileSync(path.join(out, 'sitemap.xml'), clean(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>${p}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}\n</urlset>\n`));
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
for (const f of fs.readdirSync(path.join(__dirname, 'static'))) fs.copyFileSync(path.join(__dirname, 'static', f), path.join(out, f));
console.log(pages.length, 'pages in the sitemap');
