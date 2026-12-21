"""Build an offline macOS candidate. Activation is a separate, mutually exclusive action."""
import sys,hashlib,json,subprocess,fcntl,os,plistlib,tempfile,shutil,time,zipfile
from pathlib import Path
from contextlib import contextmanager
from web import bundle,base

def shell(*args):
    subprocess.run(list(map(str,args)),check=True)
def ident(root,fixture=False):
    return 'io.github.codex-theme-playground'+('.review.'+hashlib.sha256(str(root).encode()).hexdigest()[:10] if fixture else '')
def sig(root,fixture=False,salt=''):
    digest=hashlib.sha256((str(root)+str(fixture)+salt).encode())
    for sub in ('data','src','tools'):
        for file in sorted((base/sub).rglob('*')):
            if file.is_file() and '__pycache__' not in str(file):
                digest.update(file.relative_to(base).as_posix().encode());digest.update(file.read_bytes())
    return digest.hexdigest()[:16]
def build(root,fixture=False,salt=''):
    tag=sig(root,fixture,salt)
    root.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='theme-builder-') as t:
        tmp=Path(t)
        (tmp/'identity.h').write_text(''.join('#define '+k+' @'+json.dumps(v,ensure_ascii=False)+'\n' for k,v in dict(APP_ROOT=str(root),BUILD_TAG=tag,WINDOW_KEY=ident(root,fixture)).items()))
        pkg=tmp/'Codex Theme Playground.app';mac=pkg/'Contents/MacOS';res=pkg/'Contents/Resources';mac.mkdir(parents=True);res.mkdir()
        bundle(res/'web')
        if fixture:
            if not root.name.startswith('theme-check-'): raise ValueError('Unsafe fixture directory')
            shutil.copyfile(base/'tests/fixture_driver.py',res/'fixture_driver.py')
        shutil.copyfile(base/'src/transfer.py',res/'transfer.py');shutil.copyfile(base/'data/themes.json',res/'themes.json')
        shell('clang','-fobjc-arc','-Wall','-O2','-framework','AppKit','-framework','WebKit','-I',tmp,*(('-DFIXTURE',) if fixture else ()),base/'src/Window.m','-o',mac/'ThemeDesigner')
        icons=tmp/'Theme.iconset';icons.mkdir()
        shell('clang','-fobjc-arc','-framework','AppKit',base/'tools/icon.m','-o',tmp/'icon')
        shell(tmp/'icon',icons)
        shell('iconutil','-c','icns',icons,'-o',res/'Theme.icns')
        info={'CFBundleIdentifier':ident(root,fixture),'CFBundleExecutable':'ThemeDesigner','CFBundleDisplayName':'Codex Theme Playground','CFBundleName':'Codex Theme Playground','CFBundleVersion':'201','CFBundleShortVersionString':'2.0.1','CFBundlePackageType':'APPL','CFBundleIconFile':'Theme','NSHighResolutionCapable':True,'NSPrincipalClass':'NSApplication','LSMinimumSystemVersion':'13.0','LSMultipleInstancesProhibited':True,'ThemeBuild':tag,'ThemeFixture':fixture}
        (mac.parent/'Info.plist').write_bytes(plistlib.dumps(info))
        shell('codesign','--force','-s','-',pkg)
        shell('codesign','--verify','--strict',pkg)
        candidates=root/'.build';candidates.mkdir(exist_ok=True)
        temp=candidates/(tag+'.tmp')
        shell('ditto','-c','-k','--keepParent',pkg,temp)
        os.replace(temp,candidates/(tag+'.zip'))
    return tag
@contextmanager
def lock(root):
    with (root/'.runtime.lock').open('a') as h:
        fcntl.flock(h,fcntl.LOCK_EX|fcntl.LOCK_NB)
        yield
def activate(root,tag,fixture=False):
    if len(tag)!=16 or not all(c in '0123456789abcdef' for c in tag):raise ValueError('Invalid version')
    candidates=root/'.build'
    with lock(root),tempfile.TemporaryDirectory(dir=candidates,prefix='stage-') as t:
        tmp=Path(t);pkg=tmp/'Codex Theme Playground.app';active=root/'Codex Theme Playground.app'
        mark=root/'.active'
        old=mark.read_text() if mark.exists() else ''
        if old==tag and active.is_dir():
            shell('codesign','--verify','--strict',active);return
        shell('ditto','-x','-k',candidates/(tag+'.zip'),tmp)
        shell('codesign','--verify','--strict',pkg)
        info=plistlib.loads((pkg/'Contents/Info.plist').read_bytes())
        if info['ThemeBuild']!=tag or info['CFBundleIdentifier']!=ident(root,fixture) or info['ThemeFixture']!=fixture:raise ValueError('Wrong scope')
        if active.exists():
            if not old or not (candidates/(old+'.zip')).exists():raise ValueError('No recovery archive')
            if plistlib.loads((active/'Contents/Info.plist').read_bytes())['ThemeBuild']!=old:raise ValueError('Unknown app')
            shell('codesign','--verify','--strict',active)
        former=tmp/'previous.bundle'
        mark.write_text('switching')
        try:
            if active.exists():os.rename(active,former)
            os.rename(pkg,active)
            mark.write_text(tag)
            shell('codesign','--verify','--strict',active)
        except BaseException:
            if active.exists() and not pkg.exists():os.rename(active,pkg)
            if former.exists():os.rename(former,active)
            mark.write_text(old)
            raise
        if old:(root/'.previous').write_text(old)
if __name__=='__main__':
    if sys.argv[1:]==['build']:print(build(base))
    elif len(sys.argv)==3 and sys.argv[1]=='activate':activate(base,sys.argv[2])
    else:sys.exit('build.py build | activate VERSION')
