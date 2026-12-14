"""Publish precise catalog page facsimiles alongside selectable HTML text."""
import json
from pathlib import Path
import pymupdf
from PIL import Image
D=Path("src/data");assets=json.loads((D/"assets.json").read_text())
a=next(a for k,a in assets.items() if "catalog" in k)
pdf=pymupdf.open("public"+a["url"]);entries=[]
for i,p in enumerate(pdf,1):
    pm=p.get_pixmap(matrix=pymupdf.Matrix(1.7,1.7),alpha=False)
    target=f"/media/catalog-{i:02}.webp"
    Image.frombytes('RGB',(pm.width,pm.height),pm.samples).save("public"+target,quality=84)
    entries.append(dict(page=i,text=p.get_text(sort=True),image=target))
(D/"plates.json").write_text(json.dumps(entries,ensure_ascii=False))
