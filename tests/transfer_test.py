"""Create disposable local profiles. Never use the active profile as a write target."""
import tempfile,sys,json,tomllib,importlib.util,shutil
from pathlib import Path
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('x',Path(sys.argv[1]).resolve()/'transfer.py')
x=importlib.util.module_from_spec(spec);spec.loader.exec_module(x)
out={}
def check(k,ok):
    assert ok,k
    out[k]=True
def reject(k,f):
    try:f()
    except (x.Issue,KeyError,ValueError):check(k,True)
    else:raise AssertionError(k)
with tempfile.TemporaryDirectory(prefix='studio-fixture-') as tmp:
    home=Path(tmp).resolve()
    assert home!=Path.home().resolve() and home.name.startswith('studio-fixture-')
    codex=home/'.codex';codex.mkdir()
    path=codex/'config.toml'
    path.write_text("""# Keep this comment
[desktop]
appearanceTheme = "system"
appearanceDarkCodeThemeId = "codex"
appearanceLightCodeThemeId = "github"
sansFontSize = 12
[desktop.appearanceDarkChromeTheme]
accent = "#181818"
contrast = 55
opaqueWindows = true
surface = "#171717"
ink = "#eeeeee"
[desktop.appearanceDarkChromeTheme.fonts]
ui = "Georgia"
code = "Menlo"
[desktop.appearanceDarkChromeTheme.fonts.codeFace]
family = "Menlo"
fullName = "Menlo"
postscriptName = "Menlo-Regular"
[desktop.appearanceDarkChromeTheme.semanticColors]
diffAdded = "#00ff00"
diffRemoved = "#df2222"
skill = "#aaaaaa"
[desktop.appearanceLightChromeTheme]
accent = "#211000"
[projects."/tmp/test-alpha"]
trust_level = "untrusted"
""")
    original=path.read_bytes();data=lambda:tomllib.loads(path.read_text())
    initial=data()
    d=json.loads((root/'tests/previous.txt').read_text().split(':',1)[1])
    q={'op':'apply','theme':d,'sizes':{'ui':16,'content':15,'code':15},'mode':True}
    dry=lambda r:x.run(home,r,False)
    go=lambda r:x.run(home,r|{'stamp':dry(r)['stamp']},True)
    reply=dry(q)
    check('dryRunDoesNotWrite',path.read_bytes()==original and not (home/'Library').exists())
    path.write_bytes(original+b'\n# changed\n')
    reject('staleReviewStopped',lambda:x.run(home,q|reply,True))
    check('noWriteAfterConflict',path.read_bytes().endswith(b'# changed\n'))
    reject('wrongMode',lambda:dry(q|{'theme':d|{'codeThemeId':'proof'}}))
    reject('zeroContrast',lambda:dry(q|{'theme':d|{'theme':d['theme']|{'ink':d['theme']['surface']}}}))
    reject('oversize',lambda:dry(q|{'sizes':dict(ui=99,content=0,code=15)}))
    check('directSave',go(q)['saved'])
    t=data()['desktop']
    check('sixKeysWritten',t['appearanceDarkChromeTheme']['accent']=='#93BCA0' and t['appearanceDarkCodeThemeId']=='rose-pine' and t['appearanceTheme']=='dark' and [t[k] for k in ('sansFontSize','pagesFontSize','codeFontSize')]==[16,15,15])
    check('oppositeModeKept',t['appearanceLightChromeTheme']==initial['desktop']['appearanceLightChromeTheme'])
    check('staleFaceCleared',t['appearanceDarkChromeTheme']['fonts']=={'ui':'Georgia'})
    check('commentsAndUnrelatedKeys',data()['projects']==initial['projects'] and '# Keep this comment' in path.read_text() and '# changed' in path.read_text())
    check('appearanceOnlyBackup','projects' not in (home/'Library/Application Support/Codex Theme Playground/restore.json').read_text())
    reject('duplicateNoWrite',lambda:dry(q))
    try:dry(q)
    except x.Issue as issue:
        check('repeatHint','本次未写入' in str(issue) and '⌘Q' in str(issue) and '完全退出' in str(issue))
    else:raise AssertionError('repeatHint')
    restore={'op':'restore'}
    path.write_text(path.read_text().replace('sansFontSize = 16','sansFontSize = 14'))
    reject('restoreRespectsLaterEdit',lambda:dry(restore))
    path.write_text(path.read_text().replace('sansFontSize = 14','sansFontSize = 16'))
    check('restoreWholeProfile',go(restore)['saved'] and data()==initial)
    q={'op':'apply','theme':d|{'theme':d['theme']|{'other':'ignored'}}}
    check('onlyTheme',go(q)['saved'] and data()['desktop']['sansFontSize']==12 and data()['desktop']['appearanceTheme']=='system')
    check('ignoreExtra', 'other' not in data()['desktop']['appearanceDarkChromeTheme'])
    check('restoreAgain',go(restore)['saved'] and data()==initial)
    path.write_text('# blank\n[desktop]\nusePointerCursors=true\n')
    before=data()
    check('firstCustomTheme',go(q)['saved'] and data()['desktop']['usePointerCursors'])
    check('restoreAbsentKeys',go(restore)['saved'] and data()==before)
print(json.dumps(out,indent=2))
