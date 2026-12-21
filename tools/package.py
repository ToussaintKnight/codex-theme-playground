"""Package the exact Git tree and both offline HTML files. Run from a clean checkout."""
from pathlib import Path
import hashlib,subprocess,sys,zipfile,time
root=Path(__file__).resolve().parents[1]
def git(*args):
    return subprocess.check_output(['git',*args],cwd=root)
if git('status','--porcelain'):
    sys.exit('Commit or remove working tree changes before packaging.')
name='Codex-Theme-Playground'
dist=root/'dist'
version=(root/'VERSION').read_text().strip()
html=[dist/(name+suffix+'.html') for suffix in ('','.zh-CN')]
for cmd in ([sys.executable,'-B','tools/portable.py'],['node','tests/model.cjs'],['node','tools/demo.cjs'],['node','tests/demo.cjs'],[sys.executable,'-B','tests/check.py']):
    subprocess.run(cmd,cwd=root,check=True)
stamp=time.gmtime(int(git('show','-s','--format=%ct','HEAD')))[:6]
archive=dist/(name+'-'+version+'.zip')
tree=git('ls-tree','-r','-z','--name-only','HEAD').decode().split('\0')
with zipfile.ZipFile(archive,'w') as z:
    def add(path,contents):
        entry=zipfile.ZipInfo(name+'-'+version+'/'+path,stamp)
        entry.external_attr=0o100644<<16
        z.writestr(entry,contents,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
    for file in html:add(file.name,file.read_bytes())
    add('START-HERE.txt',('Codex Theme Playground '+version+'\n\nOpen the English or Chinese HTML file locally. See source/README.md for usage, security notes and terms.\n双击带 zh-CN 的 HTML 文件。详细操作及使用范围请看 source/README.zh-CN.md。\n\nSource commit '+git('rev-parse','HEAD').decode()).encode())
    for item in tree:
        if item:add('source/'+item,git('show','HEAD:'+item))
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert len(z.namelist())==len([x for x in tree if x])+3
assets=[*html,archive]
(dist/'SHA256SUMS').write_text(''.join(hashlib.sha256(x.read_bytes()).hexdigest()+'  '+x.name+'\n' for x in assets))
print(archive.name,archive.stat().st_size,'bytes')
