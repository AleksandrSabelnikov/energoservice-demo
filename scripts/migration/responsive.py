from pathlib import Path
from PIL import Image,ImageOps
import json
a=json.loads(Path('src/data/assets.json').read_text())
hero=Image.open('public'+next(v['url'] for k,v in a.items() if k.endswith('about_banner.jpg')))
for width,height,name in [(520,840,'mobile'),(900,900,'tablet')]:
    ImageOps.fit(hero,(width,height),centering=(.5,.55)).save(f'public/media/hero-{name}.webp',quality=73)
logo=Image.open('public'+next(v['url'] for k,v in a.items() if k.endswith('logo.png'))).convert('RGBA')
# Crop the original emblem at the left of the wordmark; no redrawing.
logo.crop((0,0,logo.height,logo.height)).resize((64,64)).save('public/favicon.ico',sizes=[(16,16),(32,32),(48,48),(64,64)])
