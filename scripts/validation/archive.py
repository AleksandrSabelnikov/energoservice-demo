import csv,hashlib,json
from pathlib import Path
from collections import Counter
d=Path('docs/migration');assets=json.loads(Path('src/data/assets.json').read_text())
records=list(csv.DictReader((d/'CONTENT_INVENTORY.csv').open()))
for record in records:
    if record['status']=='ARCHIVED' and record['sha256']:
        assert hashlib.sha256(Path(record['target']).read_bytes()).hexdigest()==record['sha256']
audit=[]
for url,a in assets.items():
    raw=Path('public'+a['url'])
    if hashlib.sha256(raw.read_bytes()).hexdigest()!=a['sha256']:raise ValueError(url)
    if 'width' in a:
        category=('Оборудование' if 'p_1.jpg' in url or 's_a_i' in url else 'Корпоративный материал' if url.endswith('.png') else 'Инфраструктура / иллюстрация')
        audit.append(dict(source=url,original=a['url'],webp=a['display'],width=a['width'],height=a['height'],category=category,
                          quality='Для крупного кадра' if a['width']>=1200 else 'Ограниченное разрешение',rights='RIGHTS_REVIEW',purpose='Проверить авторство до публичного релиза'))
with (d/'IMAGE_AUDIT.csv').open('w') as f:
    w=csv.DictWriter(f,audit[0]);w.writeheader();w.writerows(audit)
print('verified',len(assets),'file manifests;',len(records),'inventory records',Counter(x['type'] for x in records))
