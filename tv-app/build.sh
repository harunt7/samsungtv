#!/bin/bash
# Zet alle bestanden voor de tv-app klaar in de map $1. Ondertekenen gebeurt in .github/workflows/build.yml
set -euo pipefail
S=$(cd "$(dirname "$0")" && pwd); B=$1; mkdir -p "$B/service"
cp "$S/config.xml" "$S/index.html" "$S/boot.js" "$S/icon.png" "$B/"
python3 - "$S/../app/index.html" "$B/builtin.js" <<'P'
import json,sys,hashlib
h=open(sys.argv[1],encoding='utf-8').read()
open(sys.argv[2],'w',encoding='utf-8').write('window.BUILTIN_ID=%s;window.BUILTIN=%s;'%(json.dumps(hashlib.sha1(h.encode()).hexdigest()[:10]),json.dumps(h)))
P
{
  echo "'use strict';"
  echo "var started = false;"
  echo "module.exports.onStart = function () { if (started) return; started = true; main(); };"
  echo "module.exports.onRequest = function () {};"
  echo "module.exports.onStop = module.exports.onExit = function () {};"
  echo "function main() {"
  sed 's/PORT = 8099, PAIR_PORT = 8098/PORT = 8097, PAIR_PORT = 8096/' "$S/../launch.js"
  echo "}"
} > "$B/service/index.js"
grep -q "PORT = 8097" "$B/service/index.js"
