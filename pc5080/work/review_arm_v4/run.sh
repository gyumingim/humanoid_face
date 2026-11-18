#!/bin/bash
# usage: run.sh A|B|C [budget]
SP=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/review_arm_v4
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
WSP=$(cygpath -m "$SP")
"$CH" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --disable-gpu-sandbox --no-first-run --user-data-dir="$WSP/prof$1" --window-size=1400,900 --virtual-time-budget=${2:-60000} --dump-dom "file:///$WSP/r$1.html#panel=0" > "$SP/dom_$1.html" 2> "$SP/err_$1.txt"
python - "$SP/dom_$1.html" "$SP/res_$1.json" <<'PY'
import sys,re,html
s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
m=re.search(r'REVIEW_BEGIN(.*?)REVIEW_END',s,re.S)
open(sys.argv[2],'w',encoding='utf-8').write(html.unescape(m.group(1)) if m else '')
PY
wc -c "$SP/res_$1.json"
