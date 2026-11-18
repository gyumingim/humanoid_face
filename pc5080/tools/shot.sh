#!/bin/bash
# usage: shot.sh name "hash" [w h]
W=${3:-1400}; H=${4:-900}
OUT="C:/Users/a3162/Desktop/humanoid_face/shots/v2/$1.png"
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --hide-scrollbars --user-data-dir="C:/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/chrome_prof" --window-size=$W,$H --virtual-time-budget=${VT:-20000} --screenshot="$OUT" "http://127.0.0.1:8765/draft3d.html#$2" 2>/dev/null
echo "$OUT"
