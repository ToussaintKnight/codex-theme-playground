"""Launcher compiled into disposable host fixtures only. Does not accept a home override."""
import json,sys
from pathlib import Path
import transfer
root=Path(__file__).resolve().parents[3]
assert root.name.startswith('theme-check-')
home=root/'fake-profile'
assert home.resolve()!=Path.home().resolve()
try:
    request=json.load(sys.stdin)
    print(json.dumps(transfer.run(home,request,sys.argv[1]=='commit')))
except transfer.Issue as exc:
    print(json.dumps({'error':str(exc)}))
