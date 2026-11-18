#!/bin/bash
# usage: dom.sh "hash" [budget]
S=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/leg
D=$(cygpath -w $S)
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --user-data-dir="$D\prof_dom" --enable-logging=stderr --v=0 --window-size=1400,900 --virtual-time-budget=${2:-20000} --dump-dom "http://127.0.0.1:8765/leg3d.html#$1" 2>$S/err.txt >$S/dom.html
grep -a "CONSOLE\|Uncaught\|Error" $S/err.txt | grep -v "GPU stall\|gpu" | sed 's/.*CONSOLE([0-9]*)\] //' | cut -c1-1500 | head -40
