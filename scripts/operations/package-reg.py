"""Build a clean VPS source release from the current workspace, not a database dump."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(__file__).resolve().parents[2]
out = root / 'releases' / 'energoservice-reg-ru.zip'
out.parent.mkdir(exist_ok=True)
files = {}
for name in ['package.json','package-lock.json','next.config.mjs','postcss.config.mjs','tsconfig.json','.dockerignore','scripts/migration/seed.ts']:
    files[name] = root / name
for folder in ['src','public']:
    for path in (root / folder).rglob('*'):
        if path.is_file() and not path.is_symlink():
            files[path.relative_to(root).as_posix()] = path
for path in (root / 'deploy/reg-ru').iterdir():
    if path.is_file():
        files[path.name] = path
with ZipFile(out.with_suffix('.tmp'), 'w', compression=ZIP_DEFLATED, compresslevel=6) as z:
    for name, path in sorted(files.items()):
        z.write(path, 'energoservice-reg-ru/'+name)
out.with_suffix('.tmp').replace(out)
with ZipFile(out) as z:
    assert z.testzip() is None
checksum = sha256(out.read_bytes()).hexdigest()
out.with_suffix('.zip.sha256').write_text(f'{checksum}  {out.name}\n')
print(f'{out}: {out.stat().st_size:,} bytes, {len(files)} files\nSHA256 {checksum}')
