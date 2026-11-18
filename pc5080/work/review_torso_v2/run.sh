#!/bin/bash
# usage: run.sh <hash-tests> <outname> [budget]
R=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/review_torso_v2
cd "$R"
python -c "
s=open('torso_copy.html',encoding='utf-8').read()
s=s.replace('</body>','<script src=\"review2.js\"></script>\n</body>')
open('torso_rv.html','w',encoding='utf-8').write(s)
"
D=$(cygpath -w "$R")
U="file:///$(cygpath -m "$R")/torso_rv.html#rv=$1"
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --mute-audio --allow-file-access-from-files --user-data-dir="$D\\prof_$2" --enable-logging=stderr --v=0 --window-size=1400,900 --virtual-time-budget=${3:-20000} --dump-dom "$U" 2>"err_$2.txt" >"dom_$2.html"
grep "CONSOLE" "err_$2.txt" | grep -v "GPU stall" | head -8
PYTHONIOENCODING=utf-8 python ext.py "$2"
