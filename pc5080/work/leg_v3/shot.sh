#!/bin/bash
# usage: shot.sh name "hash"
R="/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/leg_v3"
D=$(cygpath -w $R)
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --hide-scrollbars --mute-audio --no-first-run --user-data-dir="$D\prof_s$1" --window-size=1400,900 --virtual-time-budget=12000 --screenshot="C:/Users/a3162/Desktop/humanoid_face/shots/leg_v3/$1.png" "http://127.0.0.1:8765/leg3d.html#fast=1&panel=0&$2" >/dev/null 2>&1
echo done $1
