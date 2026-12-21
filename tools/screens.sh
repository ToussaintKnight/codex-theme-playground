#!/bin/bash
# Render live UI states using the offscreen test host.
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
clang -fobjc-arc -framework AppKit -framework WebKit tests/View.m -o "$tmp/view"
python3 -B tools/portable.py
for pair in "0 34 settings dark" "1 34 library dark" "2 03 diff dark" "3 06 diff light" "4 05 diff dark" "5 05 export dark"; do
  set -- $pair
  cat >"$tmp/show.js" <<CODE
state.mode='$4'; state['$4']=M.palette(state['$4'],DATA.palettes.find(p=>p.id==='$2')); render();
if('$3'==='library')showColors('palette');
if(['diff','export'].includes('$3'))navigatorTo('preview','code');
if('$3'==='export')applyDialog();
await document.fonts.ready;
return {ready:document.body.dataset.ready,errors:window.__errors};
CODE
  "$tmp/view" "$PWD/dist/Codex-Theme-Playground.html" "$tmp/show.js" "$tmp/frame$1" 1180 742
  python3 -c 'import sys,json;v=json.load(open(sys.argv[1]));assert v["ready"]=="true" and not v["errors"]' "$tmp/frame$1-0.json"
  sips --resampleWidth 1100 "$tmp/frame$1.png" --out "$tmp/out$1.png" >/dev/null
done
mkdir -p docs/assets
cp "$tmp/out1.png" docs/assets/gallery.png
cp "$tmp/out3.png" docs/assets/light.png
cp "$tmp/out4.png" docs/assets/dark.png
ffmpeg -hide_banner -loglevel error -y -framerate 1/2 -i "$tmp/out%d.png" -filter_complex "[0:v]split[x][y];[x]palettegen=stats_mode=full[p];[y][p]paletteuse=dither=bayer:bayer_scale=4" -loop 0 -final_delay 215 docs/assets/preview.gif
