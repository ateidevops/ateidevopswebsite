"""Preview copy: python3 build_preview.py <built site> <new output folder>
Puts every page in one folder and moves between them inside the preview frame.
Pictures and films are listed as normal files. Never ship the output to the real host."""
import sys,os,re,glob,shutil
src,out=sys.argv[1:3];os.makedirs(out);shutil.copytree(src+'/assets',out+'/assets')
for f in glob.glob(src+'/*.html')+glob.glob(src+'/work/*.html'):
  inside='/work/' in f[len(src):];name=os.path.basename(f)
  if name=='404.html':continue
  h=open(f).read();h=re.sub(r'<script>/\* links from the one-page.*?</script>\n','',h,flags=re.S)
  if inside:
    h=re.sub(r'(href=")([\w-]+\.html")',r'\1work-\2',h).replace('../','')
  h=re.sub(r'(["\'])work/([\w-]+\.html)',r'\1work-\2',h)
  h=re.sub(r'\s*<link rel="(canonical|manifest)"[^>]*>','',h)
  if name=='index.html':h=h.replace('</title>','</title>\n  <meta name="claude:search" content="Preview of the redesigned Atei Devops agency website with a page per section and per project: a television that flips through client work, eighteen case studies with films, services, process, questions and an enquiry form. Charcoal, vermilion and cream with 1970s style collage pictures. Also: marketing agency site, portfolio.">',1)
  open(out+'/'+('work-' if inside else '')+name,'w').write(h)
shutil.copy(src+'/styles.css',out)
open(out+'/script.js','w').write(open(src+'/script.js').read()+r'''
/* Preview only: opens the site's pages inside this frame, each with its own #address */
const spots = {}; let here = '', clicked = false;
const nameOf = () => { const h = location.hash.slice(1); return h.startsWith('project-') ? 'work-' + h.slice(8) : h; };
async function show() {
  const next = nameOf(); if (next === here || next === 'main' || next === 'top') return;
  let r; try { r = await fetch((next || 'index') + '.html'); if (!r.ok) throw 0; } catch { return; }
  const d = new DOMParser().parseFromString(await r.text(), 'text/html');
  here = next; document.title = d.title; document.body.replaceWith(d.body);
  init(); scrollTo({ top: clicked ? 0 : spots[here] || 0, behavior: 'instant' }); clicked = false;
}
addEventListener('scroll', () => { if (nameOf() === here) spots[here] = scrollY; }, { passive: true });
addEventListener('click', e => {
  const a = e.target.closest?.('a[href]'), m = a?.getAttribute('href').match(/^([\w-]+)\.html(\?.*)?$/);
  if (a?.getAttribute('href') === '#top') { e.preventDefault(); scrollTo({ top: 0 }); return; }
  if (!m || e.ctrlKey || e.metaKey) return;
  e.preventDefault(); clicked = true; window.previewSearch = m[2] || '';
  const to = m[1] === 'index' ? '' : m[1];
  if (to === here) { clicked = false; scrollTo({ top: 0 }); } else location.hash = to;
});
addEventListener('hashchange', show); show();
const ids = ['f-name', 'f-email', 'f-phone', 'f-service', 'f-message'], el = i => document.getElementById(i);
window.claude?.hot?.snapshot(() => ({ f: ids.map(i => el(i)?.value || '') }));
window.claude?.hot?.ready?.(d => setTimeout(() => d.f?.forEach((v, i) => { if (el(ids[i]) && !el(ids[i]).value) el(ids[i]).value = v; }), 800));
''')
