#!/bin/bash
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --user-data-dir="C:\Users\a3162\AppData\Local\Temp\claude\b2ff6dea35ed22b8\d19a3644-b8cf-4437-88a2-6adef0658c21\scratchpad\prof_log2" --enable-logging=stderr --v=0 --window-size=1400,900 --virtual-time-budget=${2:-20000} --dump-dom "http://127.0.0.1:8765/hand3d.html#$1" 2>err2.txt >dom2.html; grep "CONSOLE" err2.txt | grep -v "GPU stall" | head -8
PYTHONIOENCODING=utf-8 python -c "
import re;s=open('dom2.html',encoding='utf-8').read()
for sec in ['checks','auditOut','cableTbl','forceTbl','wristTbl','torqueTbl','stressTbl']:
  m=re.search(r'id=\"'+sec+r'\">(.*?)</div>\s*(?=<div id=|</details>)',s,re.S)
  if m:
    t=re.sub(r'</(div|tr)>','\n',m.group(1));t=re.sub(r'<[^>]+>',' ',t);t=re.sub(r'[ \t]+',' ',t)
    print('##',sec);print(t.strip()[:${3:-2500}])
"
