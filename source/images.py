"""Run after adding or changing pictures: python3 images.py <site folder>
Writes sizes.json (picture sizes for the pages) and the share pictures in assets/share."""
import sys,json,glob,os,re
from PIL import Image
site=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__));os.chdir(site)
sizes={p:Image.open(p).size for p in glob.glob('assets/case-studies/*/*.webp')+glob.glob('assets/collage/*.webp')}
json.dump(sizes,open(here+'/sizes.json','w'),indent=0,sort_keys=True)
os.makedirs('assets/share',exist_ok=True)
wall=re.findall(r"\['([\w-]+)', \d+, '([^']+)', '([^']+)'\]",open(here+'/build.js').read())
jobs=[(i,os.path.normpath('assets/case-studies/'+f),p) for i,f,p in wall]+[('services','assets/collage/megaphone.webp','100% 50%'),('how-we-work','assets/collage/stairs.webp','50% 50%'),('about','assets/collage/city.webp','50% 50%'),('contact','assets/collage/phone.webp','50% 30%')]
for i,f,p in jobs:
  im=Image.open(f).convert('RGB');W,H=1200,630;s=max(W/im.width,H/im.height);im=im.resize((round(im.width*s+.49),round(im.height*s+.49)),Image.LANCZOS)
  x,y=[float(v.rstrip('%'))/100 for v in p.split()];l=round((im.width-W)*x);t=round((im.height-H)*y);im.crop((l,t,l+W,t+H)).save(f'assets/share/{i}.jpg',quality=80)
