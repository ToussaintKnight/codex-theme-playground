"""Local import adapter. No arbitrary path, key, command or URL from the renderer."""
import os,sys,subprocess,json,tomllib,hashlib,re,signal,tempfile,plistlib,fcntl
from pathlib import Path
from copy import deepcopy

APP=Path('/Applications/ChatGPT.app')
CLI=APP/'Contents/Resources/codex-cli/bin/codex'
THEMES=json.loads(Path(__file__).with_name('themes.json').read_text())
SIZES={'ui':('sansFontSize',11,16),'content':('pagesFontSize',12,24),'code':('codeFontSize',8,24)}
KEYS={k[0] for k in SIZES.values()}|{'appearanceTheme'}|{'appearance'+v+suffix for v in ('Light','Dark') for suffix in ('ChromeTheme','CodeThemeId')}

class Issue(Exception): pass
def require(test,msg):
    if not test: raise Issue(msg)
def accepted(t):
    def col(value):
        require(isinstance(value,str) and re.fullmatch('#[0-9A-Fa-f]{6}',value),'色值无效。')
        return value
    def name(x):
        require(isinstance(x,str) and len(x)<=520 and not re.search(r'[\x00-\x1f<>{};]|(?:url|var)\s*\(',x,re.I),'无法安全载入字体名。')
        return x
    require(type(t.get('opaqueWindows')) is bool and type(t.get('contrast')) is int and 0<=t['contrast']<=100,'请检查透明设置和对比度。')
    r={k:col(t[k]) for k in ('surface','accent','ink')}
    r.update(contrast=t['contrast'],opaqueWindows=t['opaqueWindows'])
    if 'accentSource' in t:
        require(t['accentSource'] in ('custom','chatgpt'),'未知的强调色来源。')
        r['accentSource']=t['accentSource']
    r['semanticColors']={k:col(t['semanticColors'][k]) for k in ('skill','diffAdded','diffRemoved')}
    f=r['fonts']={}
    for slot in SIZES:
        if t['fonts'].get(slot) is not None:
            f[slot]=name(t['fonts'][slot])
            face=slot+'Face'
            if face in t['fonts']:
                f[face]={k:name(t['fonts'][face][k]) for k in ('family','fullName','postscriptName')}
    return r
def lum(c):
    def linear(n):return n/12.92 if n<=.04045 else ((n+.055)/1.055)**2.4
    return sum(w*linear(int(c[i:i+2],16)/255) for w,i in zip((.2126,.7152,.0722),(1,3,5)))+.05
def names(v):
    require(v in ('light','dark'),'无效的颜色模式。')
    p='appearance'+v.title()
    return p+'ChromeTheme',p+'CodeThemeId'
def allowed(v,id):
    require(id in THEMES and v in THEMES[id],'主题与深浅模式不匹配。')
def display(desktop):
    prefs=dict(mode=desktop.get('appearanceTheme','system'))
    for k,(nk,lo,hi) in SIZES.items():
        val=desktop.get(nk,dict(ui=14,content=15,code=12)[k])
        if type(val) is int and lo<=val<=hi:prefs[k]=val
    out={'prefs':prefs}
    for v in ('light','dark'):
        tk,ck=names(v)
        if tk not in desktop:continue
        id=desktop.get(ck,'codex');allowed(v,id)
        t=accepted(desktop[tk]); t['fonts'].setdefault('ui',None);t['fonts'].setdefault('code',None)
        out[v]={'variant':v,'codeThemeId':id,'theme':t}
    return out
def edits(req):
    d=req['theme'];v=d['variant'];tk,ck=names(v);id=d['codeThemeId'];allowed(v,id)
    t=accepted(d['theme'])
    a,b=sorted((lum(t['surface']),lum(t['ink'])))
    require(b/a>=1.5,'前景与背景过于接近，已停止。')
    out={tk:t,ck:id}
    if req.get('mode') is True:out['appearanceTheme']=v
    if req.get('sizes') is not None:
        for k,(field,lo,hi) in SIZES.items():
            n=req['sizes'][k];require(type(n) is int and lo<=n<=hi,'字号越界。')
            out[field]=n
    return out
def save_atomic(path,data):
    fd,tmp=tempfile.mkstemp(dir=path.parent)
    with os.fdopen(fd,'w') as f:
        json.dump(data,f,ensure_ascii=False);f.flush();os.fsync(f.fileno())
    os.replace(tmp,path)
def keyed(d,keys):
    return {k:d.get(k) for k in keys}
def token(*args):
    return hashlib.sha256(json.dumps(args,ensure_ascii=False,sort_keys=True).encode()).hexdigest()
def batch(home,source,expected,changes):
    env={'HOME':str(home),'PATH':'/usr/bin:/bin:/usr/sbin:/sbin','CODEX_HOME':str(source.parent),'TMPDIR':tempfile.gettempdir()}
    proc=subprocess.Popen([str(CLI),'app-server','--stdio'],env=env,cwd=home,stdin=-1,stdout=-1,stderr=subprocess.DEVNULL,text=True)
    def rpc(i,method,params):
        req={'method':method,'params':params}
        if i:req['id']=i
        proc.stdin.write(json.dumps(req)+'\n');proc.stdin.flush()
        if not i:return
        for line in proc.stdout:
            x=json.loads(line)
            if x.get('id')!=i:continue
            if 'error' in x:
                if 'configVersionConflict' in str(x['error']):raise Issue('配置在确认后变动，已停止。请重新检查。')
                raise Issue('客户端配置接口未接受请求，请使用 Import theme。')
            return x['result']
        raise Issue('未收到客户端配置回执，请核对本机设置。')
    def timed(*_):raise Issue('客户端迟迟没有响应。请先核对设置，不要重复提交。')
    old=signal.signal(signal.SIGALRM,timed);signal.alarm(14)
    try:
        rpc(1,'initialize',{'clientInfo':{'name':'codex_theme_playground','version':'2.0.1'}});rpc(None,'initialized',{})
        layers=rpc(2,'config/read',{'includeLayers':True})['layers']
        layer=next((l for l in layers if l['name']['type']=='user' and l['name'].get('file')==str(source)),None)
        require(layer and layer.get('version') and not layer.get('disabledReason'),'用户配置路径不一致，请使用 Import theme。')
        require(source.read_bytes()==expected,'配置在确认后变动，已停止。请重新检查。')
        res=rpc(3,'config/batchWrite',{'filePath':str(source),'expectedVersion':layer['version'],'edits':[
            {'keyPath':'desktop.'+k,'mergeStrategy':'replace','value':v} for k,v in changes.items()]})
        require(res.get('status')=='ok' and res.get('filePath')==str(source),'未能确认写入结果，已保留恢复记录。请核对 Appearance。')
    finally:
        signal.alarm(0);signal.signal(signal.SIGALRM,old)
        try:proc.stdin.close();proc.wait(timeout=2)
        except Exception:
            proc.terminate()
            try:proc.wait(timeout=1)
            except subprocess.TimeoutExpired:proc.kill();proc.wait()
        proc.stdout.close()
def run(home,req,execute):
    home=home.resolve()
    source=home/'.codex/config.toml'
    require(source.is_file() and source.resolve()==source and source.stat().st_uid==os.getuid(),'未找到受支持的本机配置。请使用 Import theme。')
    raw=source.read_bytes();all_before=tomllib.loads(raw.decode())
    d=all_before.get('desktop',{})
    op=req['op']
    if op=='read':return display(d)
    require(op in ('apply','restore') and CLI.is_file(),'应用通道不可用，请使用 Import theme。')
    with (APP/'Contents/Info.plist').open('rb') as f:info=plistlib.load(f)
    require(info.get('CFBundleIdentifier')=='com.openai.codex','客户端身份变动，请使用 Import theme。')
    base=home/'Library/Application Support/Codex Theme Playground'
    backup=base/'restore.json';staged=base/'pending.json'
    if op=='restore':
        changes=None
        for path in (staged,backup):
            if not path.exists():continue
            rec=json.loads(path.read_text());keys=set(rec['before'])
            require(keys<=KEYS and keys==set(rec['after']),'恢复记录超出主题范围。')
            if keyed(d,keys)==rec['after']:
                changes=rec['before'];break
        require(changes is not None,'没有可恢复的应用记录，或相关设置已经另行改动。为避免覆盖，请使用原主题码。')
    else:
        changes=edits(req)
    def normalized(v):
        if isinstance(v,dict):return {k:normalized(x) for k,x in v.items()}
        if isinstance(v,str) and re.fullmatch('#[0-9A-Fa-f]{6}',v):return v.lower()
        return v
    changes={k:v for k,v in changes.items() if normalized(v)!=normalized(d.get(k))}
    require(changes,'本机设置已相同，本次未写入。若还显示旧主题，请保存工作，切回 Codex（ChatGPT 桌面端），按 ⌘Q 完全退出后再打开。')
    prev=keyed(d,changes)
    def describe(k,v):
        if v is None:return '默认值'
        if k.endswith('ChromeTheme'):
            t=accepted(v)
            title='深色' if 'Dark' in k else '浅色'
            return title+' · '+t['surface']+' / '+t['ink']+' / '+t['accent']+' · 对比 '+str(t['contrast'])+' · '+('不透明' if t['opaqueWindows'] else '半透明')
        return str(v)[:90]
    labels={'appearanceTheme':'颜色模式','sansFontSize':'界面字号','pagesFontSize':'正文字号','codeFontSize':'代码字号'}
    desc=[]
    for k,v in changes.items():
        label=labels.get(k,('深色' if 'Dark' in k else '浅色')+('代码配色' if k.endswith('Id') else '主题（含字体）'))
        desc.append(label+'　'+describe(k,d.get(k))+' → '+describe(k,v))
    stamp=token(hashlib.sha256(raw).hexdigest(),op,changes)
    if not execute:return {'stamp':stamp,'summary':'\n'.join(desc)}
    require(req.get('stamp')==stamp,'本机配置或选择已改变，已停止。请重新检查。')
    base.mkdir(mode=0o700,parents=True,exist_ok=True)
    with (base/'transaction.lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        require(source.read_bytes()==raw,'确认期间配置已变动。')
        if staged.exists() and op=='apply':
            rec=json.loads(staged.read_text())
            if keyed(d,rec['after'])==rec['after']:os.replace(staged,backup)
            elif keyed(d,rec['before'])!=rec['before']:raise Issue('上一次操作尚未核对，已保留恢复记录。请先检查本机配置。')
        good=deepcopy(all_before);desktop=good.setdefault('desktop',{})
        for k,v in changes.items():
            if v is None:desktop.pop(k,None)
            else:desktop[k]=v
        save_atomic(staged,{'before':prev,'after':changes})
        batch(home,source,raw,changes)
        after=tomllib.loads(source.read_text())
        require(after==good,'写入后出现额外改动，已保留恢复记录。请检查客户端设置。')
        os.replace(staged,backup)
    return {'saved':True,'message':('已恢复' if op=='restore' else '已保存')+str(len(changes))+' 项设置，未更改其他配置。'}
if __name__=='__main__':
    try:
        req=json.load(sys.stdin)
        result=run(Path.home(),req,len(sys.argv)==2 and sys.argv[1]=='commit')
    except Issue as ex:result={'error':str(ex)}
    except Exception:result={'error':'本机配置格式或接口不兼容。请检查 Appearance，或使用复制主题码。'}
    print(json.dumps(result,ensure_ascii=False))
