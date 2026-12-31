#!/usr/bin/env python3
"""Designer (Hostinger) version banata hai, usi index.html se jo GitHub par viewer hai.
Chalao: python3 office/build.py   ->  office/dist/  (ise app.tivantastudio.com/wardrobe/ par daalna hai)"""
import hashlib, io, pathlib, re, shutil, tarfile, urllib.request
O = pathlib.Path(__file__).parent; SRC = O/'src'; D = O/'dist'; LIB = O/'.lib'
h = (O.parent/'index.html').read_text('utf-8')
def sub(a, b):
    global h
    assert h.count(a) == 1, (h.count(a), a[:80])
    h = h.replace(a, b)
def rx(p, b):
    global h
    h, n = re.subn(p, lambda m: b, h, flags=re.S); assert n == 1, (n, p)
CDN = 'https://cdn.jsdelivr.net/npm/'
LIBS = {'three@0.128.0/build/three.min.js': 'three.min.js', 'qrcode-generator@1.4.4/qrcode.js': 'qrcode.js', 'jspdf@2.5.1/dist/jspdf.umd.min.js': 'jspdf.umd.min.js',
        'pdfjs-dist@3.11.174/build/pdf.min.js': 'pdf.min.js', 'pdfjs-dist@3.11.174/build/pdf.worker.min.js': 'pdf.worker.min.js'}
shutil.rmtree(D, ignore_errors=True); (D/'lib').mkdir(parents=True); LIB.mkdir(exist_ok=True)
for u, f in LIBS.items():
    if not (LIB/f).exists():
        pkg, rest = u.split('/', 1); n, v = pkg.rsplit('@', 1)
        t = urllib.request.urlopen(f'https://registry.npmjs.org/{n}/-/{n}-{v}.tgz').read()
        (LIB/f).write_bytes(tarfile.open(fileobj=io.BytesIO(t)).extractfile('package/'+rest).read())
    shutil.copy(LIB/f, D/'lib'/f); sub(CDN+u, 'lib/'+f)
sub('const VIEWER=true;', 'const VIEWER=false;')
rx(r'<aside id="panel" hidden>.*?</aside>', (SRC/'panel.html').read_text('utf-8').strip())
sub('<button id="undo" hidden></button><button id="share" hidden></button>', '<button class="dz" id="undo" title="Ctrl+Z">↶ Wapas</button><button class="dz" id="share">Design ka link</button>')
sub('<span class="t">Tivanta App</span>', '<span class="t">Wardrobe designer</span><nav class="prod"><button class="on" id="pW" aria-current="page">Wardrobe</button><button id="pMP">Material Purchase</button></nav>')
rx(r'<script>if\("serviceWorker".*?</script>', '')
h = re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>', '', h)
h = re.sub(r'<link rel="icon"[^>]*href="icons/[^>]*>', '', h)
sub('</style>', '#aiBox{border:2px solid var(--or);border-radius:12px;padding:12px}textarea{font:inherit;font-size:16px;color:inherit;width:100%;border-radius:9px;border:1px solid var(--line);background:var(--bg);padding:8px 9px;resize:vertical}textarea:focus-visible{outline:3px solid var(--or);outline-offset:2px}#aiMsg p{margin:8px 0 0;font-weight:600}#aiMsg ul{margin:6px 0 0;padding-left:18px;font-size:15px}#aiMsg .aig{color:light-dark(#2E7D32,#7CC47F)}#aiMsg .aiw{color:light-dark(#A33A1B,#FF9C7A);font-weight:600}#aiSet{margin-top:10px;font-size:15px}#aiSet summary{cursor:pointer;padding:6px 0}#aiSet form{display:grid;gap:4px;margin:6px 0 10px}#aiGo:disabled{opacity:.6}\n</style>')
sub("if(window.claude?.hot?.ready)window.claude.hot.ready(start);", (SRC/'ai.js').read_text('utf-8')+"\nif(window.claude?.hot?.ready)window.claude.hot.ready(start);")
sub("const LANG=(()=>{try{return localStorage", "const LANG=(()=>{try{const l=new URLSearchParams(location.search).get('l');if(l=='en'||l=='hi'){localStorage.setItem('tivanta-lang',l);history.replaceState(null,'',location.pathname+location.hash)}return localStorage")
sub('</style>', 'header.top .lng{border:1px solid #8B5A2B}header.top .lng button{min-height:40px;padding:4px 14px;font-size:16px;font-weight:600}@media(max-width:600px){header.top .logo{order:-2}header.top .lng{order:-1;margin-left:auto}}\n</style>')
# inline scripts -> files, taaki CSP mein 'unsafe-inline' na dena pade
n = 0
def ext(m):
    global n
    n += 1; js = m[1]; f = f'app{n}.js'; (D/f).write_text(js, 'utf-8')
    return f'<script src="{f}?v={hashlib.sha256(js.encode()).hexdigest()[:10]}"></script>'
h = re.sub(r'<script>(.*?)</script>', ext, h, flags=re.S)
assert n == 2 and not re.search(r'\son[a-z]+="', h) and 'jsdelivr' not in h
(D/'page.html').write_text(h, 'utf-8')
for f in ('auth.php', 'index.php', 'ai.php'): shutil.copy(SRC/f, D/f)
shutil.copy(SRC/'htaccess', D/'.htaccess')
print('ok', sorted(p.name for p in D.rglob('*') if p.is_file()))
