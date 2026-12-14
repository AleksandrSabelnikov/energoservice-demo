"""Read public pages and directly linked originals. Never submit Bitrix forms."""
import csv, hashlib, io, json, re
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from concurrent.futures import ThreadPoolExecutor
import requests
from bs4 import BeautifulSoup
from PIL import Image
import fitz

BASE = "https://www.ensspb.ru"
OUT = Path("docs/migration")
DATA = Path("src/data")
for folder in [OUT/"source",DATA,Path("public/media"),Path("public/documents")]:
    folder.mkdir(exist_ok=True,parents=True)
routes={"/":"/company/about","/about/":"/company/competencies","/napravleniya/":"/services","/resheniya/":"/solutions","/litsenzii/":"/company/certificates","/podderzhka/":"/support","/news/":"/news","/contacts/":"/contacts","/politika-konfidentsialnosti/":"/privacy","/search/map.php":"/search"}
pages={}; assets={}; inventory=[]
def digest(b):return hashlib.sha256(b).hexdigest()
def norm(s):return re.sub(r"\s+", " ",s).strip()
def link(p,u):
    a=urlsplit(urljoin(BASE+p,unquote(u.strip())))
    return a.path if a.hostname in ["ensspb.ru","www.ensspb.ru"] else ""
def ajax(p):
    r=requests.get(BASE+p,timeout=(8,90)); r.raise_for_status();return r.content
def record(p,t,title,target,raw=b"",text="",images=None,docs=None,status="MIGRATED",date=""):
    inventory.append(dict(id=digest(p.encode())[:16],url=BASE+p,title=title,type=t,text=text,images="|".join(images or []),documents="|".join(docs or []),sha256=digest(raw) if raw else "",date=date,section=target.split("/")[1] if target else "",target=target,status=status,verification="NEEDS_REVIEW"))
queue=["/","/search/map.php"]
while queue:
    p=queue.pop(0)
    if p in pages:continue
    raw=ajax(p);s=BeautifulSoup(raw,"html.parser");m=s.find("main")
    title=s.title.get_text(strip=True)
    target=routes.get(p,p.rstrip("/"));key=digest(p.encode())[:16]
    (OUT/"source"/(key+".html")).write_bytes(raw)
    relimgs=[];reldocs=[]
    for el in s.select("a[href],img[src],[style*=url]"):
        vals=[el.get("href") or el.get("src") or ""]+re.findall(r"url\(['\"]?([^)'\";]+)",el.get("style",""))
        for val in vals:
            path=link(p,val)
            if not val or val.startswith("#") or not path:continue
            ext=Path(path).suffix.lower()
            if ext in [".pdf",".png",".jpg",".jpeg",".webp",".gif",".svg",".zip",".docx"]:
                title0=norm(el.get_text(" ",strip=True) or el.get("alt","")) or Path(path).name
                assets.setdefault(path,title0)
                if m in el.parents or ext==".pdf":(reldocs if ext==".pdf" else relimgs).append(path)
            elif (not ext or path=="/search/map.php") and path not in pages and path not in queue and path!=p:queue.append(path)
    for el in m.select("script,style,form,.breadcrumbs,.breadcrumb"):el.decompose()
    text="\n".join(norm(x) for x in m.stripped_strings if norm(x))
    date=(re.search(r"\b\d{2}\.\d{2}\.\d{4}\b",text) if p.startswith("/news/") else None)
    pages[p]=dict(title=title,path=target,text=text,images=list(dict.fromkeys(relimgs)),documents=list(dict.fromkeys(reldocs)),date=date.group() if date else "")
    record(p,"page",title,target,raw,text,relimgs,reldocs,date=date.group() if date else "")
def download(item):
    p,title=item; ext=Path(p).suffix.lower();doc=ext==".pdf"
    try:
        b=ajax(p)
        if doc and not b.startswith(b"%PDF"):raise ValueError("not PDF")
        filename=digest(b)[:20]+ext
        url=("/documents/" if doc else "/media/")+filename
        Path("public"+url).write_bytes(b);details={};display=url;text=""
        if doc:
            with fitz.open(stream=b,filetype="pdf") as pdf:
                details["pages"]=len(pdf)
                text="\n\f\n".join(x.get_text(sort=True) for x in pdf)
                (OUT/"source"/(filename+".txt")).write_text(text)
        else:
            im=Image.open(io.BytesIO(b));details["width"],details["height"]=im.size
            im.thumbnail((2100,1800));display="/media/"+filename+".webp";im.save("public"+display,quality=88)
        record(p,"document" if doc else "image",title,url,b,text)
        return p,dict(source=p,title=title,url=url,display=display,bytes=len(b),sha256=digest(b),**details)
    except Exception as e:
        record(p,"file",title,"",status="UNAVAILABLE");return p,dict(source=p,title=title,error=str(e))
files=dict(ThreadPoolExecutor(4).map(download,assets.items()))
for name,value in [("pages",pages),("assets",files)]:
    (DATA/(name+".json")).write_text(json.dumps(value,ensure_ascii=False,indent=2))
for name,fields in [("CONTENT_INVENTORY",list(inventory[0])),("URL_MIGRATION_MAP",["url","target","status"])]:
    with (OUT/(name+".csv")).open("w") as f:
        w=csv.DictWriter(f,fields,extrasaction="ignore");w.writeheader();w.writerows(sorted(inventory,key=lambda x:x["url"]))
print(len(pages),"pages",len(files),"files",[(k,v['error']) for k,v in files.items() if 'error'in v])
