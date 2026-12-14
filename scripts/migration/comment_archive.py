"""Reconcile commented-out source links separately from published materials."""
import csv,hashlib,io,json,re
from pathlib import Path
from urllib.parse import urljoin,unquote
import requests,pymupdf
from bs4 import BeautifulSoup,Comment
from PIL import Image
out=Path('docs/migration');archive=out/'withdrawn';archive.mkdir(exist_ok=True)
def hash_(b):return hashlib.sha256(b).hexdigest()
with (out/'CONTENT_INVENTORY.csv').open() as f:rows=list(csv.DictReader(f));keys=list(rows[0])
known={r['url'] for r in rows};extras=[]
for src in (out/'source').glob('*.html'):
    soup=BeautifulSoup(src.read_text(),'html.parser')
    for comment in soup.find_all(string=lambda v:isinstance(v,Comment)):
        for el in BeautifulSoup(comment,'html.parser').select('[src],[href]'):
            path=unquote(el.get('src') or el.get('href') or '')
            if not path.startswith('/upload/') or not re.search(r'\.(pdf|jpg|png)$',path,re.I):continue
            url=urljoin('https://www.ensspb.ru',path)
            if url in known:continue
            known.add(url);r=dict.fromkeys(keys,'');r.update(id=hash_(path.encode())[:16],url=url,title=el.get_text(' ',strip=True) or Path(path).name,type='withdrawn',section='archive',status='ARCHIVED',verification='RIGHTS_REVIEW')
            res=requests.get(url,timeout=45)
            if res.ok and (res.content.startswith(b'%PDF') or res.headers.get('Content-Type','').startswith('image/')):
                r['sha256']=hash_(res.content);name=r['sha256'][:20]+Path(path).suffix;r['target']=str(archive/name);Path(r['target']).write_bytes(res.content)
                if path.endswith('.pdf'):
                    with pymupdf.open(stream=res.content,filetype='pdf') as d:r['text']='\n'.join(p.get_text() for p in d)
            else:r.update(status='UNAVAILABLE',text=f'HTTP {res.status_code}')
            extras.append(r)
rows+=extras
for name,fields in [('CONTENT_INVENTORY',keys),('URL_MIGRATION_MAP',['url','target','status'])]:
    with (out/(name+'.csv')).open('w') as f:
        w=csv.DictWriter(f,fields,extrasaction='ignore');w.writeheader();w.writerows(sorted(rows,key=lambda x:x['url']))
print([(r['title'],r['status']) for r in rows if r['type']=='withdrawn'])
