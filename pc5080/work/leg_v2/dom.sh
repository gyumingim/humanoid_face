#!/bin/bash
# usage: dom.sh tag "hash" [budget]
R="/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/leg_v2"
D=$(cygpath -w $R)
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --mute-audio --user-data-dir="$D\prof_$1" --enable-logging=stderr --v=0 --window-size=1400,900 --virtual-time-budget=${3:-20000} --dump-dom "http://127.0.0.1:8765/leg3d.html#$2" 2>$R/err_$1.txt >$R/dom_$1.html
python - "$R/dom_$1.html" "$R/res_$1.json" <<'PY'
import sys,re,html
s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
m=re.search(r'<pre id="RES"[^>]*>(.*?)</pre>',s,re.S)
if not m: print('NO RES'); sys.exit()
open(sys.argv[2],'w',encoding='utf-8').write(html.unescape(m.group(1))); print('ok',len(m.group(1)))
PY
grep -a "Uncaught\|Error" $R/err_$1.txt | sed 's/.*CONSOLE([0-9]*)\] //' | cut -c1-400 | head -5
