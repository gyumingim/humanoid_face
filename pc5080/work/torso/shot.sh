#!/bin/bash
# usage: shot.sh name "hash" [w,h] [budget]
D=$(cygpath -w /c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/torso)
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --hide-scrollbars --mute-audio --no-first-run --user-data-dir="$D\prof_$1" --window-size=${3:-1400,900} --virtual-time-budget=${4:-12000} --screenshot="C:/Users/a3162/Desktop/humanoid_face/shots/torso_v1/$1.png" "http://127.0.0.1:8765/torso3d.html#$2" >/dev/null 2>&1
