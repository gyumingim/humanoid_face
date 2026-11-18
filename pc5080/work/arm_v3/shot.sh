#!/bin/bash
# usage: shot.sh name "hash"
SP=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/arm_v3
OUT=/c/Users/a3162/Desktop/humanoid_face/shots/hand_v3; mkdir -p $OUT
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"; WSP=$(cygpath -m "$SP")
"$CH" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --disable-gpu-sandbox --no-first-run --user-data-dir="$WSP/prof2" --window-size=1400,900 --virtual-time-budget=${3:-12000} --screenshot="$(cygpath -m $OUT)/$1.png" "file:///$WSP/v3.html#$2" 2>/dev/null
