from pathlib import Path
import tempfile,sys,json,subprocess,time,os,shutil
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
import build
out={}
def check(k,v):
    assert v,k
    out[k]=True
with tempfile.TemporaryDirectory(prefix='theme-check-') as path:
    root=Path(path).resolve()
    profile=root/'fake-profile/.codex/config.toml'
    profile.parent.mkdir(parents=True)
    profile.write_text('[desktop]\nappearanceTheme="system"\n')
    def run():
        p=subprocess.Popen([root/'Codex Theme Playground.app/Contents/MacOS/ThemeDesigner'])
        for i in range(180):
            if p.poll()!=None:raise RuntimeError(p.returncode)
            receipt=root/'.runtime.json'
            if receipt.exists():
                r=json.loads(receipt.read_text())
                if r['pid']==p.pid and r['phase']=='ready':return p,r
            time.sleep(.065)
        p.terminate();p.wait();raise RuntimeError('start failed '+str(r))
    def blocked(fn):
        try:fn()
        except BlockingIOError:return True
        return False
    version0=build.build(root,True,'first')
    version1=build.build(root,True,'second')
    build.activate(root,version0,True)
    p,r=run()
    try:
        check('ready',r['build']==version0)
        check('applyAndRestoreNotices',r['phase']=='ready')
        check('webToFixtureWriteReadRestore',profile.read_text().strip()=='[desktop]\nappearanceTheme="system"')
        check('duplicateRefused',subprocess.run([root/'Codex Theme Playground.app/Contents/MacOS/ThemeDesigner'],timeout=4).returncode==73)
        check('upgradeBlockedDuringUse',blocked(lambda:build.activate(root,version1,True)))
        stale=root/'old.app';shutil.copytree(root/'Codex Theme Playground.app',stale)
        check('obsoleteEntryRefused',subprocess.run([stale/'Contents/MacOS/ThemeDesigner'],timeout=4).returncode==72)
    finally:p.terminate();p.wait()
    with build.lock(root):check('concurrentSwitchBlocked',blocked(lambda:build.activate(root,version1,True)))
    for v,n in ((version1,'upgrade'),(version1,'reopen'),(version0,'rollback')):
        build.activate(root,v,True)
        p,r=run()
        try:check(n,r['build']==v and Path(r['app']).samefile(root/'Codex Theme Playground.app'))
        finally:p.terminate();p.wait()
print(json.dumps(out,indent=2))
