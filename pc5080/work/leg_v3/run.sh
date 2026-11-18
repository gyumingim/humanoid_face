#!/bin/bash
# usage: run.sh file.html tag [budget]
R="/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/leg_v3"
D=$(cygpath -w $R)
U="file:///$(cygpath -m $R)/$1#fast=1&rv=$2"
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --mute-audio --allow-file-access-from-files --user-data-dir="$D\prof_$2" --enable-logging=stderr --v=0 --window-size=1400,900 --virtual-time-budget=${3:-60000} --dump-dom "$U" 2>$R/err_$2.txt >$R/dom_$2.html
python - "$R/dom_$2.html" "$R/res_$2.json" <<'PY'
import sys,re,html
s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
m=re.search(r'<pre id="RV">(.*?)</pre>',s,re.S)
if not m: print('NO RV'); sys.exit()
open(sys.argv[2],'w',encoding='utf-8').write(html.unescape(m.group(1))); print('ok',len(m.group(1)))
PY
grep -a "Uncaught\|SyntaxError" $R/err_$2.txt | sed 's/.*CONSOLE([0-9]*)\] //' | cut -c1-300 | head -5
