#!/bin/bash
# usage: run.sh A|B [budget]
SP=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/review_arm_v3
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
WSP=$(cygpath -m "$SP")
"$CH" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --disable-gpu-sandbox --no-first-run --user-data-dir="$WSP/prof$1" --window-size=1400,900 --virtual-time-budget=${2:-60000} --dump-dom "file:///$WSP/r$1.html#panel=0" > "$SP/dom_$1.html" 2> "$SP/err_$1.txt"
grep -o 'REVIEW_BEGIN.*REVIEW_END' "$SP/dom_$1.html" | sed 's/REVIEW_BEGIN//;s/REVIEW_END//;s/&amp;/\&/g;s/&lt;/</g;s/&gt;/>/g;s/&quot;/"/g' > "$SP/res_$1.json"
wc -c "$SP/res_$1.json"
