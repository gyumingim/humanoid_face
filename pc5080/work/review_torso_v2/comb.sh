#!/bin/bash
# usage: comb.sh dump <name> [budget]   |   comb.sh shot <layout> <png-name> [budget]
R=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/review_torso_v2
SH=/c/Users/a3162/Desktop/humanoid_face/shots/torso_v2_review
cd "$R"
for m in torso arm leg; do python -c "
s=open('${m}_copy.html',encoding='utf-8').read()
s=s.replace('</body>','<script src=\"exporter.js\"></script>\n</body>')
open('${m}_ex.html','w',encoding='utf-8').write(s)
"; done
D=$(cygpath -w "$R")
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
if [ "$1" = "dump" ]; then
  U="file:///$(cygpath -m "$R")/combined.html#an=1"
  "$CH" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --mute-audio --allow-file-access-from-files --user-data-dir="$D\\prof_c$2" --enable-logging=stderr --v=0 --window-size=1400,900 --virtual-time-budget=${3:-40000} --dump-dom "$U" 2>"err_$2.txt" >"dom_$2.html"
  grep "CONSOLE" "err_$2.txt" | grep -v "GPU stall" | head -8
  PYTHONIOENCODING=utf-8 python ext.py "$2"
else
  U="file:///$(cygpath -m "$R")/combined.html#layout=$2"
  "$CH" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --mute-audio --allow-file-access-from-files --user-data-dir="$D\\prof_s$3" --enable-logging=stderr --v=0 --window-size=1400,900 --virtual-time-budget=${4:-40000} --screenshot="$(cygpath -w "$SH")\\$3.png" "$U" 2>"err_s$3.txt"
  grep "CONSOLE" "err_s$3.txt" | grep -v "GPU stall" | head -5
  ls -la "$SH/$3.png"
fi
