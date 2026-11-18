#!/bin/bash
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --user-data-dir="C:\Users\a3162\AppData\Local\Temp\claude\b2ff6dea35ed22b8\d19a3644-b8cf-4437-88a2-6adef0658c21\scratchpad\prof_log" --enable-logging=stderr --v=0 --window-size=1400,900 --virtual-time-budget=15000 --dump-dom "http://127.0.0.1:8765/hand3d.html#$1" 2>err.txt >dom.html; grep "CONSOLE" err.txt | head -10
PYTHONIOENCODING=utf-8 python -c "
import re;s=open('dom.html',encoding='utf-8').read()
m=re.search(r'id=\"checks\">(.*?)</details>',s,re.S)
print(re.sub(r'</div>','\n',re.sub(r'<(?!/div)[^>]+>','',m.group(1))) if m else 'NONE')
m=re.search(r'id=\"sweepTbl\">(.*?)</details>',s,re.S)
print(re.sub(r'</tr>','\n',re.sub(r'<(?!/tr)[^>]+>',' ',m.group(1))) if m else '')
m=re.search(r'id=\"torqueTbl\">(.*?)</details>',s,re.S)
print(re.sub(r'</tr>','\n',re.sub(r'<(?!/tr)[^>]+>',' ',m.group(1))) if m else '')
"
