"""Arma la carpeta del sitio (GitHub Pages) a partir de www/ + web-extra/.
Uso: python3 web-extra/armar_sitio.py www DESTINO [assetlinks.json]"""
import json, os, shutil, sys
www, dst = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
for n in os.listdir(dst) if os.path.isdir(dst) else []:
    if n == '.git': continue
    p = os.path.join(dst, n)
    shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
shutil.copytree(www, dst, dirs_exist_ok=True)
for f in ('manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'):
    shutil.copy(os.path.join(here, f), dst)
import hashlib
idx = os.path.join(dst, 'index.html')
s0 = open(idx, encoding='utf-8').read()
head = open(os.path.join(here, 'head.html'), encoding='utf-8').read()
s0 = s0.replace('</head>', head + '</head>', 1) if '</head>' in s0 else head + s0
open(idx, 'w', encoding='utf-8').write(s0)
files = []
for r, _, fs in os.walk(dst):
    for f in fs:
        rel = os.path.relpath(os.path.join(r, f), dst).replace(os.sep, '/')
        if not rel.startswith('.') and rel != 'sw.js':
            files.append(['./' + rel, hashlib.sha1(open(os.path.join(r, f), 'rb').read()).hexdigest()[:12]])
sw = open(os.path.join(here, 'sw.js'), encoding='utf-8').read().replace('__FILES__', json.dumps(sorted(files)))
open(os.path.join(dst, 'sw.js'), 'w', encoding='utf-8').write(sw)
open(os.path.join(dst, '.nojekyll'), 'w').close()
if len(sys.argv) > 3:
    os.makedirs(os.path.join(dst, '.well-known'), exist_ok=True)
    shutil.copy(sys.argv[3], os.path.join(dst, '.well-known', 'assetlinks.json'))
print('sitio listo en', dst)
