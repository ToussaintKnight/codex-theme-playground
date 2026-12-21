"""Build hash-pinned offline editions from the same UI as the optional Mac host."""
import base64, hashlib, json, re, tempfile
from pathlib import Path
from web import base,bundle

def html(zh=False):
    with tempfile.TemporaryDirectory() as folder:
        root=Path(folder)
        bundle(root)
        raw=(root/'index.html').read_text()
        raw=raw.replace('应用到 ChatGPT','导出主题')
        raw=raw.replace('<div id="drag"></div>', '<div id="drag"><b>Codex Theme Playground</b><span>OFFLINE</span></div>')
        translate={}
        if not zh:
            raw=raw.replace('lang="zh-CN"','lang="en"')
            pairs=(base/'i18n/en.txt').read_text().splitlines()
            translate=dict(line.split('|',1) for line in pairs if '|' in line)
        def local(text):
            if not translate:return text
            for k in sorted(translate,key=len,reverse=True):
                text=text.replace(k,translate[k])
            return text
        raw=local(raw)
        img=base64.b64encode((root/'materials/grain.png').read_bytes()).decode()
        def styles(m):
            css=(root/m.group(1)).read_text().replace('./grain.png','data:image/png;base64,'+img)
            return '<style>'+css+'</style>'
        raw=re.sub(r'<link rel="stylesheet" href="([^"]+)">',styles,raw)
        raw=raw.replace('</head>','<style>'+(base/'src/portable.css').read_text()+'</style></head>')
        scripts=[]
        def inline(m):
            name=m.group(1);js=(root/name).read_text()
            if name=='app.js':
                js=js.replace('window.webkit?.messageHandlers?.studio','null')
                js=js[:js.index('function applyDialog()')]+js[js.index('async function copyTheme'):]
                start=js.index('const request=');end=js.index('let state=',start)
                js=js[:start]+(base/'src/portable.js').read_text()+'\n'+js[end:]
                js=js.replace("btn('read','读取本机当前主题','outline')+","")
                js=js.replace("读取本机则同时载入已有的深浅主题、模式和字号。","")
                js=js[:js.index(" case 'read':")]+js[js.index(" case 'copy':"):]
                js=js[:js.index(" case 'direct':")]+js[js.index('\n }\n}',js.index(" case 'direct':")):]
                js=js.replace("if(launch)await request('settings')","")
                if not zh:js=js.replace('.zhName','.name')
            if name!='data.js':js=local(js)
            if name=='app.js':
                assert all(token in js for token in ('function render(', 'function applyDialog()', 'function readStore()', 'function act('))
                assert "request('apply'" not in js and 'async function commit(' not in js and "request('read')" not in js
            assert '</script' not in js.lower()
            digest=base64.b64encode(hashlib.sha256(js.encode()).digest()).decode()
            scripts.append("'sha256-"+digest+"'")
            return '<script>'+js+'</script>'
        raw=re.sub(r'<script src="([^"]+)"></script>',inline,raw)
        raw=raw.replace("script-src 'self'",'script-src '+' '.join(scripts)).replace("img-src 'self' data:","img-src data:").replace("font-src 'self'","font-src 'none'").replace("style-src 'self'","style-src")
        assert 'messageHandlers' not in raw and 'data-do="direct"' not in raw and len(scripts)==6
        return raw
if __name__=='__main__':
    out=base/'dist';out.mkdir(exist_ok=True)
    for zh in (False,True):
        target=out/('Codex-Theme-Playground'+('.zh-CN' if zh else '')+'.html')
        target.write_bytes(html(zh).encode());print(target.name,target.stat().st_size)
