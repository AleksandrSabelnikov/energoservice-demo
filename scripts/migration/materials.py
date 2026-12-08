"""Build editorial records and photographic plates from captured originals."""
import json,re,io
from pathlib import Path
import pymupdf as pdf
from PIL import Image
D=Path("src/data")
A=json.loads((D/"assets.json").read_text());P=json.loads((D/"pages.json").read_text())
records=[]
def add(path,title,kind,body,**kw):
    records.append(dict(path=path,title=title,kind=kind,body=body.strip() or title,**kw))
def norm(s):return re.sub(r'\s+',' ',s).strip()
def opened(a):return pdf.open('public'+a['url'])
def pic(p):return A[p]["display"]
cat=next(a for k,a in A.items() if 'catalog' in k);d=opened(cat)
presentation=next(a for k,a in A.items() if '2025.pdf' in k)
for p,x in P.items():
    if p in ['/search/map.php','/news/']:continue
    title={'/':'О компании','/about/':'Инженерные компетенции','/napravleniya/':'Направления деятельности'}.get(p,x['title'])
    body=x['text'];images=x['images']; image=pic(images[0]) if images else ''
    if p=='/litsenzii/':body='Свидетельства опубликованы в презентации компании на странице 10.'
    add(x['path'],title,'news' if p.startswith('/news/') else 'page',body,image=image,dateLabel=x['date'],document=presentation['url'] if p=='/litsenzii/' else '')
families=[
 ('enip-2','ЭНИП-2','Измерения',2,11,3,2),('esm','ESM','Измерения',12,15,13,0),
 ('enmu','ENMU','Измерения',16,17,17,1),('enmi','ЭНМИ','Индикация',18,21,19,0),
 ('enmv','ЭНМВ','Ввод и вывод',22,27,23,0),('enlz','ЭНЛЗ','Защита',28,29,29,0),
 ('enks-2','ЭНКС-2','Синхронизация',30,31,31,0),('enks-3m','ЭНКС-3м','Сбор данных',32,33,33,0),
 ('enkm-3','ЭНКМ-3','Сбор данных',34,37,34,0),('smpr','СМПР','Комплексы',38,39,39,0),
 ('cabinets','Шкафы','Комплексы',40,43,42,0),('accessories','Опции и аксессуары','Комплектующие',44,47,46,0)]
manifest=[]
for slug,name,category,start,end,photo,index in families:
    image=''
    if d[photo-1].get_images():
        im=d[photo-1].get_images()[index]; source=Image.open(io.BytesIO(d.extract_image(im[0])['image'])).convert('RGBA')
        if im[1]:
            mask=Image.open(io.BytesIO(d.extract_image(im[1])['image'])).convert('L');source.putalpha(mask)
        source.thumbnail((1000,1000));image=f'/media/equipment-{slug}.webp';source.save('public'+image,quality=90)
    blocks=[norm(b[4]) for b in d[start-1].get_text('blocks') if len(norm(b[4]))>72]
    pages=[]
    for i in range(start,end+1):
        pg=d[i-1];text=pg.get_text(sort=True).strip()
        pages.append(f'Страница {i}\n{text}');manifest.append(dict(family=slug,page=i,document=cat['url']))
    add('/products/'+slug,name,'product','\n\n'.join(pages),description=next(iter(blocks),name),category=category,image=image,document=cat['url'],specifications=[{'label':'Раздел каталога','value':f'{start}–{end}'},{'label':'Группа','value':category}])
for i,(k,a) in enumerate((v for v in A.items() if v[1].get('pages'))):
    title='Каталог оборудования' if a==cat else a['title']
    kind='Каталог' if a==cat else ('Техническое решение' if '/kzr/' in k else 'Презентация')
    add(f'/documents/d{i+1:02}',title,'document',f'{a["pages"]} стр. · PDF · {a["bytes"]/1048576:.1f} МБ',document=a['url'],category=kind)
    if '/kzr/' in k:
        pd=opened(a);pg=pd[min(1,len(pd)-1)];body='\n\n'.join(norm(b[4]) for b in pg.get_text('blocks') if len(norm(b[4]))>5)
        add(f'/solutions/s{i+1:02}',title,'solution',body or title,document=a['url'],category='Техническое решение')
serv=P['/napravleniya/']
for i,line in enumerate(x for x in serv['text'].splitlines() if 'реконструкция' in x):
    add('/services/'+['rosseti','railways','industrial'][i],line,'service',serv['text'].splitlines()[1],image=pic(serv['images'][i]))
for slug,title,body in [('tp-55','ТП-55 «Старый аэропорт»','Строительство системы электроснабжения «Трансформаторная подстанция ТП-55 «Старый аэропорт».'),('metro','Станционные комплексы метрополитена','Выполнение строительно-монтажных работ по сооружению, обустройству и вводу в эксплуатацию станционных комплексов «Текстильщики», «Печатники».')]:
    add('/projects/'+slug,title,'project',body,category='По материалам новостей от 23.02.2024')
add('/projects/milodezhskaya','ВЛ 110 кВ «Милодежская 1»','project','Ремонт ВЛ 110 кВ «Милодежская 1». Замена провода, грозотроса ВЛ-110 Ленэнерго.',document=presentation['url'],category='Презентация компании · стр. 4')
add('/company','Компания','page','Строительство, поставка и монтаж электрооборудования на объектах энергетики.')
add('/company/partners','Партнёрство','page','Продукция реализуется в рамках партнёрства с изготовителем оборудования ООО «Инженерный центр «Энергосервис».',document=presentation['url'])
for obj in records:
    if obj['kind']=='product' and obj['title']=='ЭНИП-2':
        obj['specifications'] += [{'label':'Исполнения','value':'Стандарт, Компакт, УСВИ, Панель'},{'label':'ЭНИП-2 Стандарт · номинальный ток','value':'1 или 5 А'}]
(D/'materials.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
(Path('docs/migration')/'CATALOG_PAGES.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
