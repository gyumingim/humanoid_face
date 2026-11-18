#!/bin/bash
# usage: run.sh <html-in-scratch> <tag> [budget]
SP=/c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/arm_v3
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
WSP=$(cygpath -m "$SP")
"$CH" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --disable-gpu-sandbox --no-first-run --user-data-dir="$WSP/${PROF:-prof}" --window-size=1400,900 --virtual-time-budget=${3:-60000} --dump-dom "file:///$WSP/$1#panel=0&$4" > "$SP/dom_$2.html" 2> "$SP/err_$2.txt"
grep -o 'VERIFY_BEGIN.*VERIFY_END' "$SP/dom_$2.html" | sed 's/VERIFY_BEGIN//;s/VERIFY_END//;s/&amp;/\&/g;s/&lt;/</g;s/&gt;/>/g;s/&quot;/"/g' > "$SP/res_$2.json"
wc -c "$SP/res_$2.json"
