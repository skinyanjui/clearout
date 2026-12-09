#!/bin/sh
cd /home/claude/clearout2
cat src/1-core.js src/2-views.js src/3-flow.js src/4-app.js > /tmp/app.js
node --check /tmp/app.js || exit 1
mkdir -p dist
python3 - <<'PY'
s=open('/home/claude/clearout2/index.html').read()
js=open('/tmp/app.js').read()
assert '</script' not in js.lower()
open('/home/claude/clearout2/dist/index.html','w').write(s.replace('/*__APP__*/',js))
PY
echo built $(wc -c < dist/index.html) bytes
