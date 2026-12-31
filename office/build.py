#!/usr/bin/env python3
"""Designer (Hostinger) version banata hai, usi index.html se jo GitHub par viewer hai.
Chalao: python3 office/build.py   ->  office/dist/  (ise app.tivantastudio.com/wardrobe/ par daalna hai)"""
import hashlib, io, pathlib, re, shutil, tarfile, urllib.request
O = pathlib.Path(__file__).parent; SRC = O/'src'; D = O/'dist'; LIB = O/'.lib'
ROOT = h = (O.parent/'index.html').read_text('utf-8')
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
    shutil.copy(LIB/f, D/'lib'/f)
def common():
    for u, f in LIBS.items(): sub(CDN+u, 'lib/'+f)
    global h
    rx(r'<script>if\("serviceWorker".*?</script>', '')
    h = re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>', '', h)
    h = re.sub(r'<link rel="icon"[^>]*href="icons/[^>]*>', '', h)
    sub("const LANG=(()=>{try{return localStorage", "const LANG=(()=>{try{const l=new URLSearchParams(location.search).get('l');if(l=='en'||l=='hi'){localStorage.setItem('tivanta-lang',l);history.replaceState(null,'',location.pathname+location.hash)}return localStorage")
    sub('</style>', 'header.top .lng{border:1px solid #8B5A2B}header.top .lng button{min-height:40px;padding:4px 14px;font-size:16px;font-weight:600}@media(max-width:600px){header.top .logo{order:-2}header.top .lng{order:-1;margin-left:auto}}\n</style>')
HOT = "if(window.claude?.hot?.ready)window.claude.hot.ready(start);"
# inline scripts -> files, taaki CSP mein 'unsafe-inline' na dena pade
def write(page, pre):
    global h
    n = 0
    def ext(m):
        nonlocal n
        n += 1; js = m[1]; f = f'{pre}{n}.js'
        if n == 1 and (D/'app1.js').exists() and (D/'app1.js').read_text('utf-8') == js: f = 'app1.js'
        else: (D/f).write_text(js, 'utf-8')
        return f'<script src="{f}?v={hashlib.sha256(js.encode()).hexdigest()[:10]}"></script>'
    h = re.sub(r'<script>(.*?)</script>', ext, h, flags=re.S)
    assert n == 2 and not re.search(r'\son[a-z]+="', h) and 'jsdelivr' not in h
    (D/page).write_text(h, 'utf-8')
# 1. malik ka designer
common()
sub('const VIEWER=true;', 'const VIEWER=false;')
rx(r'<aside id="panel" hidden>.*?</aside>', (SRC/'panel.html').read_text('utf-8').strip())
sub('<button id="undo" hidden></button><button id="share" hidden></button>', '<button class="dz" id="undo" title="Ctrl+Z">↶ Wapas</button><button class="dz" id="share">Design ka link</button>')
sub('<span class="t">Tivanta App</span>', '<span class="t">Wardrobe designer</span><nav class="prod"><button class="on" id="pW" aria-current="page">Wardrobe</button><button id="pMP">Material Purchase</button></nav>')
sub('</style>', '#aiBox{border:2px solid var(--or);border-radius:12px;padding:12px}textarea{font:inherit;font-size:16px;color:inherit;width:100%;border-radius:9px;border:1px solid var(--line);background:var(--bg);padding:8px 9px;resize:vertical}textarea:focus-visible{outline:3px solid var(--or);outline-offset:2px}#aiMsg p{margin:8px 0 0;font-weight:600}#aiMsg ul{margin:6px 0 0;padding-left:18px;font-size:15px}#aiMsg .aig{color:light-dark(#2E7D32,#7CC47F)}#aiMsg .aiw{color:light-dark(#A33A1B,#FF9C7A);font-weight:600}#aiSet{margin-top:10px;font-size:15px}#aiSet summary{cursor:pointer;padding:6px 0}#aiSet form{display:grid;gap:4px;margin:6px 0 10px}#aiGo:disabled{opacity:.6}#crew{border:2px solid var(--te2);border-radius:12px;padding:12px;margin-bottom:16px}#crew h3{margin-top:0}#crew ul{list-style:none;padding:0;margin:8px 0}#crew li{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:6px 0;border-top:1px solid var(--line)}#crew summary{cursor:pointer;padding:8px 0;font-weight:600}#crew .cf b{font-size:24px;letter-spacing:.04em}#crew .cf p{margin:6px 0}#cloud{margin-top:10px;border-top:1px solid var(--line);padding-top:8px}#cloud input{width:100%}#cloud ul{list-style:none;padding:0;margin:6px 0}#cloud li{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:7px 0;border-top:1px solid var(--line)}#cloud li>span:first-child{min-width:0;overflow-wrap:anywhere}#cloud small{display:block;opacity:.75}#cloud .clb{display:flex;gap:6px;align-items:center;flex:none}#cloud .clb button{padding:6px 10px}#cloud summary{cursor:pointer;padding:6px 0;font-weight:600;font-size:15px}#cloud .cl{border:2px solid var(--or);border-radius:10px;padding:10px;margin:8px 0;display:grid;gap:8px}#cloud .cl[hidden]{display:none}#cloud .cl p{margin:0;font-weight:600}#pdfs{margin-top:10px;border-top:1px solid var(--line);padding-top:8px}#pdfs h3{margin:0;font-size:16px}#pdfs ul{list-style:none;padding:0;margin:6px 0}#pdfs li{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:6px 0;border-top:1px solid var(--line);font-size:15px}#pdfs li span{min-width:0;overflow-wrap:anywhere}#pdfs li small{display:block;opacity:.75}#pdfs li button{flex:none}#pdfs a{color:inherit;font-weight:600}#pdfs summary{cursor:pointer;padding:6px 0;font-weight:600;font-size:15px}#pdfF{position:absolute;opacity:0;width:1px;height:1px}#pdfs label.btn{display:inline-block;border:1px solid var(--te2);border-radius:9px;padding:9px 14px;cursor:pointer;font-weight:600;color:inherit}#pdfF:focus-visible+label{outline:3px solid var(--or)}\n</style>')
sub('<div class="tp" id="tp-send">', '<div class="tp" id="tp-send"><div id="crew" hidden></div>')
sub(HOT, (SRC/'ai.js').read_text('utf-8')+'\n'+(SRC/'crew.js').read_text('utf-8')+'\n'+(SRC/'pdf.js').read_text('utf-8')+'\n'+(SRC/'jobs.js').read_text('utf-8')+'\n'+HOT)
write('page.html', 'app')
# 2. kaarigar ka page: sirf design aur cutting, badalne ka form isme hai hi nahin
h = ROOT; common()
rx(r"const TABS=VIEWER\?\[.*?\]\]:", "const TABS=VIEWER?[['cut','Cutting list'],['sheet','Sheet ka naksha'],['draw','Drawing']]:")
rx(r'<div id="emptyMsg">.*?</div>', '<div id="emptyMsg"></div>')
sub('</style>', '#pkQ,#dlWork,#tp-send,#tp-boq,#tp-qr,#tp-hw,#tp-idea{display:none!important}body.empty #app{display:none}#jobs{display:none;padding:18px max(16px,2vw) 40px;max-width:44em}body.empty #jobs{display:block}#jobs ul{list-style:none;padding:0;margin:12px 0;display:grid;gap:10px}#jobs li a{display:block;padding:14px 16px;border:1px solid var(--line);border-radius:12px;color:inherit;text-decoration:none;font-size:17px}#jobs li b{display:block;font-size:20px}body.empty #back{display:none}\n</style>')
sub('Aari ki katai aur trim Material Purchase mein set hoti hai. ', '')
sub('<section id="mpv"></section>', '<section id="jobs"></section>')
sub('<button id="undo" hidden></button><button id="share" hidden></button>', '<button id="undo" hidden></button><button id="share" hidden></button><button id="back"></button><button id="bye"></button>')
sub(HOT, (SRC/'work.js').read_text('utf-8')+'\n'+HOT)
write('work.html', 'work')
for f in ('auth.php', 'index.php', 'ai.php', 'crew.php', 'pdf.php', 'jobs.php'): shutil.copy(SRC/f, D/f)
shutil.copy(SRC/'htaccess', D/'.htaccess')
print('ok', sorted(p.name for p in D.rglob('*') if p.is_file()))
