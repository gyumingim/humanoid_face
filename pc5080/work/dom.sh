#!/bin/bash
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
PROF="C:\Users\a3162\AppData\Local\Temp\claude\b2ff6dea35ed22b8\d19a3644-b8cf-4437-88a2-6adef0658c21\scratchpad\prof_dom"
"$CH" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --user-data-dir="$PROF" --window-size=1400,900 --virtual-time-budget=15000 --dump-dom "http://127.0.0.1:8765/hand3d.html#$1" 2>/dev/null
