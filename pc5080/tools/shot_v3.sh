#!/bin/bash
# usage: shot_v3.sh name "hash" [w h]   -> shots/v3/name.png   (headless, no visible window)
W=${3:-1400}; H=${4:-900}
rm -rf "C:/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/face_v3/prof"
OUT="C:/Users/a3162/Desktop/humanoid_face/shots/v3/$1.png"
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --hide-scrollbars --user-data-dir="C:/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/face_v3/prof" --window-size=$W,$H --virtual-time-budget=${VT:-12000} --screenshot="$OUT" "http://127.0.0.1:8765/${PAGE:-draft3d.html}#$2" 2>/dev/null
echo "$OUT"
