"""Use the published material itself for a solution plate. No invented schematics."""
import json
from pathlib import Path
import pymupdf
from PIL import Image
materials=json.loads(Path('src/data/materials.json').read_text())
figures={}
for m in materials:
    if m['kind']!='solution':continue
    with pymupdf.open('public'+m['document']) as d:
        pg=min(2,len(d)-1)
        p=d[pg].get_pixmap(matrix=pymupdf.Matrix(1.5,1.5),alpha=False)
        im=Image.frombytes('RGB',(p.width,p.height),p.samples);im.thumbnail((1350,1100))
        url='/media/'+m['path'].split('/')[-1]+'-source.webp';im.save('public'+url,quality=84)
        figures[m['path']]=dict(image=url,page=pg+1)
Path('src/data/figures.json').write_text(json.dumps(figures,indent=2))
