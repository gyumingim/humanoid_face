#!/bin/bash
# usage: run.sh <tag> "<hash>" [budget]   (runs scratch $F; dump=1 appended)
F=${F:-torso_v2.html}
SP=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/torso_v2
W=$(cygpath -m $SP)
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --allow-file-access-from-files --user-data-dir="$W/prof_$1" --enable-logging=stderr --v=0 --window-size=1400,900 --virtual-time-budget=${3:-20000} --dump-dom "file:///$W/$F#panel=0&dump=1&$2" > $SP/dom_$1.html 2>$SP/err_$1.txt
grep "CONSOLE" $SP/err_$1.txt | grep -v "GPU stall\|swiftshader\|WebGL" | head -8
PYTHONIOENCODING=utf-8 python - $SP/dom_$1.html $SP/res_$1.json <<'PY'
import re,sys,json,html
s=open(sys.argv[1],encoding='utf-8').read()
m=list(re.finditer(r'DUMPBEGIN({.*?)DUMPEND',s,re.S));m=m[-1] if m else None
if not m: print('NO RESULT',len(s)); sys.exit()
d=json.loads(html.unescape(m.group(1)));json.dump(d,open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(json.dumps(d,ensure_ascii=False)[:6000])
PY
