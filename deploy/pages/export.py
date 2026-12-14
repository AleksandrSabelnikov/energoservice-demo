"""Export the running public frontend, with relative URLs for GitHub project Pages.

Run from the repo root: python deploy/pages/export.py NEW_OUTPUT_DIRECTORY
Requires requests, beautifulsoup4 and the seeded local production build on :3137.
"""
import json, os, posixpath, re, shutil, sys
from pathlib import Path
from urllib.parse import urlsplit, urljoin, unquote
import requests
from bs4 import BeautifulSoup

root=Path(__file__).resolve().parents[2]
out=Path(sys.argv[1]).resolve()
out.mkdir(parents=True,exist_ok=False)
origin='http://127.0.0.1:3137'
http=requests.Session()
def get(url):
    r=http.get(origin+url,timeout=30);r.raise_for_status();return r
materials=[]
page=1
while True:
    batch=get('/api/materials?depth=0&sort=id&limit=100&page='+str(page)).json()
    materials.extend({k:m.get(k) for k in ('path','title','kind','body','description','image','document','category','specifications')} for m in batch['docs'] if m.get('_status')=='published')
    if not batch['hasNextPage']:break
    page+=1
paths={'/','/products','/search','/projects','/news','/documents','/request',*(m['path'] for m in materials)}
paths.update('/catalog/'+str(p['page']) for p in json.loads((root/'src/data/plates.json').read_text()))
paths.update('/products/category/'+k for k in 'measurement indication io protection time acquisition systems accessories'.split())
copied=set()
def dest(url):
    # Only public resources, never the Payload API, private attachments or admin.
    public=unquote(urlsplit(url).path)
    if '..' in public.split('/') or not public.startswith(('/media/','/video/','/fonts/','/favicon.ico','/documents/','/_next/static/')):
        raise ValueError(f'Unexpected resource {url}')
    return public.lstrip('/').replace('_next/static/','assets/next/')
def resource(url):
    target=dest(url)
    if target in copied:return target
    copied.add(target)
    file=out/target;file.parent.mkdir(exist_ok=True,parents=True)
    raw=get(url).content
    if target.endswith('.css'):
        def sub(m):
            key=m[1].strip("'\"")
            if key.startswith('data:'):return m[0]
            asset=resource(urlsplit(urljoin(origin+url,key)).path)
            return 'url('+posixpath.relpath(asset,posixpath.dirname(target))+')'
        raw=re.sub(r'url\(([^)]+)\)',sub,raw.decode()).encode()
    file.write_bytes(raw)
    return target
def local(url,directory):
    u=urlsplit(url)
    if u.scheme or u.netloc or not u.path.startswith('/'):return url
    route=u.path.rstrip('/') or '/'
    if route in paths:
        rel=posixpath.relpath(route.strip('/') or '.',directory or '.')+'/'
    else:
        rel=posixpath.relpath(resource(u.path),directory or '.')
    return rel+('?' + u.query if u.query else '')+('#'+u.fragment if u.fragment else '')
for path in sorted(paths):
    directory=path.strip('/');soup=BeautifulSoup(get(path).content,'html.parser')
    for el in soup.select('script,link[as=script],link[rel=canonical],meta[property^="og:"],meta[name^="twitter:"]'):el.decompose()
    if not soup.select_one('main h1'):raise ValueError(path)
    for el in soup.select('form.inquiry'):
        box=soup.new_tag('section',attrs={'class':'file'})
        text=soup.new_tag('p');text.string='Для консультации или запроса стоимости напишите на почту компании.';box.append(text)
        link=soup.new_tag('a',href='mailto:info@ens-cs.ru',attrs={'class':'textlink'});link.string='info@ens-cs.ru';box.append(link)
        el.replace_with(box)
    for el in soup.find_all(True):
        for attr in ('src','href','action','poster'):
            if el.has_attr(attr):el[attr]=local(el[attr],directory)
    soup.body['data-route']=path
    soup.body['data-root']=posixpath.relpath('.',directory or '.')+'/'
    script=soup.new_tag('script',src=soup.body['data-root']+'assets/pages.js',defer='')
    soup.body.append(script)
    file=out/directory/'index.html';file.parent.mkdir(exist_ok=True,parents=True)
    file.write_text(str(soup),encoding='utf-8')
for m in materials:
    for k in ('image','document'):
        if m[k] and m[k].startswith('/'):resource(m[k])
for url in ['/video/SOURCE.txt','/fonts/Manrope-LICENSE','/fonts/Plex-LICENSE','/favicon.ico']:resource(url)
(out/'assets/content.json').write_text(json.dumps(materials,ensure_ascii=False),encoding='utf-8')
shutil.copyfile(Path(__file__).with_name('pages.js'),out/'assets/pages.js')
(out/'.nojekyll').touch()
(out/'robots.txt').write_text('User-agent: *\nDisallow: /\n')
(out/'404.html').write_text('<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Страница не найдена</title><h1>Страница не найдена</h1><p>Проверьте адрес или вернитесь на предыдущую страницу.</p></html>')
print(f'{len(paths)} pages; {len(copied)} public resources in {out}')
