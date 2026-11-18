#!/bin/bash
# extract inline scripts of torso_v3.html and syntax-check with node
cd /c/Users/a3162/AppData/Local/Temp/claude/b2ff6dea35ed22b8/d19a3644-b8cf-4437-88a2-6adef0658c21/scratchpad/torso_v3
python - <<'PY'
import re
s=open('torso_v3.html',encoding='utf-8').read()
js=re.findall(r'<script>(.*?)</script>',s,re.S)
open('_chk.js','w',encoding='utf-8').write('\n'.join(js))
PY
node --check _chk.js && echo SYNTAX_OK
