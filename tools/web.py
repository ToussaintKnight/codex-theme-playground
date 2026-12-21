from pathlib import Path
import json,shutil,sys
base=Path(__file__).resolve().parent.parent
def bundle(target):
    target.mkdir(parents=True,exist_ok=True)
    for name in ('index.html','style.css','app.js','model.js','ui.js'):
        shutil.copyfile(base/'src'/name,target/name)
    shutil.copytree(base/'src/materials',target/'materials',dirs_exist_ok=True)
    raw={name:json.loads((base/'data'/(name+'.json')).read_text()) for name in ('palettes','themes','fonts')}
    (target/'data.js').write_text('const DATA='+json.dumps(raw,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';\n')
if __name__=='__main__':bundle(Path(sys.argv[1]))
