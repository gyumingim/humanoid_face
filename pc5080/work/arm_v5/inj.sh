#!/bin/bash
# usage: inj.sh <src.html> <script.js> <tag> [budget] [hash]  -> runs headless, writes res_<tag>.json
SP=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/arm_v5
cd $SP
sed "s#<body>#<body><script>window.ERRS=[];addEventListener('error',e=>ERRS.push(e.message+' @'+e.lineno));</script>#" "$1" | sed "s#</body>#<script src=\"$2\"></script></body>#" > "t_$3.html"
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
WSP=$(cygpath -m "$SP")
"$CH" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --disable-gpu-sandbox --no-first-run --user-data-dir="$WSP/prof_$3" --window-size=1400,900 --virtual-time-budget=${4:-60000} --dump-dom "file:///$WSP/t_$3.html#panel=0&$5" > "dom_$3.html" 2> "err_$3.txt"
python - "dom_$3.html" "res_$3.json" <<'PY'
import sys,re,html
s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
m=re.search(r'VERIFY_BEGIN(.*?)VERIFY_END',s,re.S)
open(sys.argv[2],'w',encoding='utf-8').write(html.unescape(m.group(1)) if m else 'NO_RESULT')
PY
wc -c "res_$3.json"
