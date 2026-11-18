#!/bin/bash
# usage: run.sh <tests> <outname> [budget]
R=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/review_torso_v1
cd "$R"
python - <<'EOF'
s=open('torso_copy.html',encoding='utf-8').read()
s=s.replace('</body>','<script src="review.js"></script>\n</body>')
open('torso_rv.html','w',encoding='utf-8').write(s)
EOF
D=$(cygpath -w "$R")
U="file:///$(cygpath -m "$R")/torso_rv.html#rv=$1"
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --mute-audio --allow-file-access-from-files --user-data-dir="$D\\prof_$2" --enable-logging=stderr --v=0 --window-size=1400,900 --virtual-time-budget=${3:-20000} --dump-dom "$U" 2>"err_$2.txt" >"dom_$2.html"
grep "CONSOLE" "err_$2.txt" | grep -v "GPU stall" | head -8
PYTHONIOENCODING=utf-8 python - "$2" <<'EOF'
import re,sys,json
s=open('dom_%s.html'%sys.argv[1],encoding='utf-8').read()
m=re.search(r'RVBEGIN(.*?)RVEND',s,re.S)
if not m: print('NO RESULT',len(s)); sys.exit()
import html
d=json.loads(html.unescape(m.group(1)))
json.dump(d,open('res_%s.json'%sys.argv[1],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(json.dumps(d,ensure_ascii=False,indent=1)[:int(sys.argv[2]) if len(sys.argv)>2 else 14000])
EOF
