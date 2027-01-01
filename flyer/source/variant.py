"""Build a regional copy of the flyer: only the top-right line and the QR tracking tag change.
Usage: python3 variant.py pasman "Za iznajmljivače na Pašmanu"   (needs segno, Playwright, pypdf, Pillow)
"""
import os, shutil, subprocess, sys, tempfile
import segno

slug, line = sys.argv[1], sys.argv[2]
src = os.path.dirname(os.path.abspath(__file__))
with tempfile.TemporaryDirectory() as tmp:
    work = os.path.join(tmp, 'source')
    os.mkdir(work)
    for f in ('flyer.html', 'phone.png', 'render.js', 'export.py'):
        shutil.copy(os.path.join(src, f), work)
    def edit(name, old, new):
        path = os.path.join(work, name)
        text = open(path, encoding='utf-8').read()
        assert old in text, old
        open(path, 'w', encoding='utf-8').write(text.replace(old, new))
    edit('flyer.html', 'Za iznajmljivače na Krku', line)
    edit('export.py', 'letak-a5-krk', f'letak-a5-{slug}')
    q = segno.make(f'https://www.welcomebook.eu/mila?utm_source=letak-{slug}', error='m')
    n = q.symbol_size(border=0)[0]
    qr = os.path.join(work, 'qr.svg')
    q.save(qr, scale=1, border=0, dark='#0c4a6e', xmldecl=False, svgns=True, nl=False)
    edit('qr.svg', f'width="{n}" height="{n}"',
         f'viewBox="0 0 {n} {n}" width="100%" height="100%" shape-rendering="crispEdges"')
    subprocess.run(['node', 'render.js'], cwd=work, check=True)
    subprocess.run([sys.executable, 'export.py'], cwd=work, check=True)
    for f in (f'letak-a5-{slug}-print.pdf', f'letak-a5-{slug}-preview.png'):
        shutil.copy(os.path.join(tmp, f), os.path.dirname(src))
