"""Smoke-check both offline editions, including their script policy."""
import base64,hashlib,subprocess,re
from pathlib import Path
for file in Path('dist').glob('*.html'):
    page=file.read_text()
    assert 'messageHandlers' not in page
    assert 'data-do="direct"' not in page
    assert 'src="http' not in page
    blocks=re.findall('<script>(.*?)</script>',page,re.S)
    assert len(blocks)==6
    for code in blocks:
        digest=base64.b64encode(hashlib.sha256(code.encode()).digest()).decode()
        assert "'sha256-"+digest+"'" in page
        subprocess.run(['node','--check','-'],input=code,text=True,check=True)
    print(file,'OK')
assert len(list(Path('dist').glob('*.html')))==2
