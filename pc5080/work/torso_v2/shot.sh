#!/bin/bash
# usage: shot.sh <name> "<hash>"  → shots/torso_v2/<name>.png
SP=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/torso_v2
D=$(cygpath -w $SP); W=$(cygpath -m $SP)
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --hide-scrollbars --mute-audio --no-first-run --allow-file-access-from-files --user-data-dir="$D\prof_s_$1" --window-size=1400,900 --virtual-time-budget=${3:-12000} --screenshot="C:/Users/a3162/Desktop/humanoid_face/shots/torso_v2/$1.png" "file:///$W/torso_v2.html#$2" >/dev/null 2>&1
echo "$1 exit $?"
