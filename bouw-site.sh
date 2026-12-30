#!/bin/bash
# Zet de website klaar. Gebruik: ./bouw-site.sh <map> <versie>
# Elke versie krijgt eigen adressen (app.js?v=...), zodat een browser nooit oude en nieuwe bestanden mengt.
set -euo pipefail
uit=$1 v=${2:0:8}
mkdir "$uit"
cp -r index.html style.css manifest.webmanifest ./*.js vendor fonts iconen "$uit"/
sed -i -E "s/(src|href)=\"([a-z\/.0-9-]+\.(js|css))\"/\1=\"\2?v=$v\"/" "$uit/index.html"
sed -i "s/const V = 'dev'/const V = '$v'/" "$uit/sw.js"
test "$(grep -c "?v=$v" "$uit/index.html")" = 9
grep -q "const V = '$v'" "$uit/sw.js"
