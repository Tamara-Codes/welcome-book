from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject
from PIL import Image, ImageDraw, ImageFilter
import subprocess, os
D=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.dirname(D)
r=PdfReader(os.path.join(D,'out.pdf')); w=PdfWriter(); mm=72/25.4
for pg in r.pages:
    H=float(pg.mediabox.top); W2,H2=154*mm,216*mm; box=[0,H-H2,W2,H]
    pg.mediabox=RectangleObject(box); pg.cropbox=RectangleObject(box); pg.bleedbox=RectangleObject(box)
    pg.trimbox=RectangleObject([3*mm,H-H2+3*mm,W2-3*mm,H-3*mm]); w.add_page(pg)
w.add_metadata({'/Title':'Letak A5 – digitalni vodič za goste (3 mm bleed)'})
out=os.path.join(OUT,'letak-a5-krk-print.pdf'); w.write(out)
subprocess.run(['pdftoppm','-r','200','-png',out,os.path.join(D,'pv')],check=True)
ims=[Image.open(os.path.join(D,f'pv-{i}.png')).convert('RGB') for i in (1,2)]
b=round(3/25.4*200); tr=[im.crop((b,b,im.width-b,im.height-b)) for im in ims]
w_,h=tr[0].size; g=round(12/25.4*200)
c=Image.new('RGB',(w_*2+g*3,h+g*2),'#d9dee3')
for i,t in enumerate(tr):
    x=g+i*(w_+g); y=g
    sh=Image.new('RGBA',(w_+60,h+60),(0,0,0,0)); ImageDraw.Draw(sh).rectangle((30,40,w_+30,h+40),fill=(20,40,60,70)); sh=sh.filter(ImageFilter.GaussianBlur(14))
    c.paste(sh,(x-30,y-30),sh); c.paste(t,(x,y))
c.save(os.path.join(OUT,'letak-a5-krk-preview.png'),optimize=True)
