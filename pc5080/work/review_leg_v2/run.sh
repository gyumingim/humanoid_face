#!/bin/bash
# usage: run.sh tag [budget_ms]
R="/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/review_leg_v2"
D=$(cygpath -w $R)
U="file:///$(cygpath -m $R)/leg3d_r.html#fast=1&rv=$1"
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --mute-audio --allow-file-access-from-files --user-data-dir="$D\prof_$1" --enable-logging=stderr --v=0 --window-size=1400,900 --virtual-time-budget=${2:-30000} --dump-dom "$U" 2>$R/err_$1.txt >$R/dom_$1.html
python $R/ext.py "$R/dom_$1.html" "$R/res_$1.json"
grep -a "Uncaught\|SyntaxError" $R/err_$1.txt | sed 's/.*CONSOLE([0-9]*)\] //' | cut -c1-400 | head -5
