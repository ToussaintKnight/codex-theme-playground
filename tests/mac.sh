#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp src/transfer.py data/themes.json "$tmp/"
python3 -B tests/transfer_test.py "$tmp" >"$tmp/config.json"
python3 -B tests/runtime.py >"$tmp/runtime.json"
clang -fobjc-arc -framework AppKit -framework WebKit tests/View.m -o "$tmp/view"
python3 -B tools/web.py "$tmp/web"
"$tmp/view" "$tmp/web/index.html" "$PWD/tests/interactions.js" "$tmp/desktop" 1280 790
for w in "960 680" "640 510"; do
  set -- $w
  "$tmp/view" "$tmp/web/index.html" "$PWD/tests/restart-notice.js" "$tmp/notice-$1" "$1" "$2" --outcomes
done
python3 -B tools/portable.py
for lang in "" ".zh-CN"; do
  for width in 1240 820 390; do
    "$tmp/view" "$PWD/dist/Codex-Theme-Playground$lang.html" "$PWD/tests/portable.js" "$tmp/offline$lang-$width" "$width" 755
  done
done
node tools/demo.cjs
node tests/demo.cjs
for page in index zh-CN; do
  for width in 1250 390 320; do
    "$tmp/view" "$PWD/dist/site/$page.html" "$PWD/tests/demo.js" "$tmp/demo-$page-$width" "$width" 844
  done
done
python3 - "$tmp" <<'PY'
from pathlib import Path
import json,sys
d=Path(sys.argv[1])
get=lambda name:json.loads((d/name).read_text())
for name in ('config.json','runtime.json'):
    result=get(name)
    assert all(result.values()),result
    print(name,len(result))
for name in ('desktop-0.json','desktop-1.json'):
    result=get(name)
    assert result.get('checks') and not result['errors'] and not result.get('fail'),result
    print(name,len(result['checks']))
for name in ('notice-640-0.json','notice-960-0.json'):
    view=get(name)
    assert not view['errors'] and len(view['checks'])>=17
    assert [i['op'] for i in view['bridge']]==['copy','apply','apply','restore','apply']
    print(name,len(view['checks']))
files=list(d.glob('offline*.json'))
assert len(files)==6
for file in files:
    r=get(file)
    assert not r.get('fail') and not r['errors'] and r['copyable'] and r['railFit'],(file,r)
    print(file.name,'OK')
files=list(d.glob('demo-*.json'))
assert len(files)==6
for file in files:
    r=get(file)
    assert not r['errors'] and not r['bridge'] and len(r['checks'])>=16,(file,r)
    print(file.name,len(r['checks']),'demo checks')
PY
