#!/bin/bash
# usage: dom.sh "hash" [budget] [chars]
cd /c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/torso
D=$(cygpath -w "$(pwd)")
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --user-data-dir="$D\prof_dom" --enable-logging=stderr --v=0 --window-size=1400,900 --virtual-time-budget=${2:-15000} --dump-dom "http://127.0.0.1:8765/torso3d.html#$1" 2>err.txt >dom.html; grep "CONSOLE" err.txt | grep -v "GPU stall" | head -12
PYTHONIOENCODING=utf-8 python -c "
import re;s=open('dom.html',encoding='utf-8').read()
for sec in ['checks','auditOut','torqueTbl','linTbl','massTbl','stressTbl','wireTbl','dimTbl']:
  m=re.search(r'id=\"'+sec+r'\">(.*?)</div>\s*(?=<div id=|</details>)',s,re.S)
  if m:
    t=re.sub(r'</(div|tr)>','\n',m.group(1));t=re.sub(r'<[^>]+>',' ',t);t=re.sub(r'[ \t]+',' ',t)
    print('##',sec);print(t.strip()[:${3:-2500}])
"
