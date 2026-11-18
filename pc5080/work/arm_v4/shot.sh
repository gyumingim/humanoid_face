#!/bin/bash
# usage: shot.sh name "hash" [url-base]
SP=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/arm_v4
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
WSP=$(cygpath -m "$SP")
OUT="C:/Users/a3162/Desktop/humanoid_face/shots/hand_v4/$1.png"
BASE=${3:-file:///$WSP/v4.html}
"$CH" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --disable-gpu-sandbox --no-first-run --user-data-dir="$WSP/profS" --window-size=1400,900 --virtual-time-budget=12000 --screenshot="$OUT" "$BASE#$2" > /dev/null 2>&1
ls -la "$OUT" | awk '{print $5}'
